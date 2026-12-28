import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validBiquoteQuote,MARKET_SOURCE_ID} from '../app/src/main/assets/apps/shared/biquote-feed.js';

const epoch=Date.parse('2026-12-28T13:19:00Z');
const quote=(now,price=3590.4,source='arwenprime.com')=>({symbol:'XAUUSD',source,marketState:'open',stale:false,timestamp:new Date(now).toISOString(),mid:price});

test('explicit Biquote sources are accepted and provenance stays honest',()=>{
 for(const source of ['ScoreCM.com','arwenprime.com']){
  const v=validBiquoteQuote(quote(epoch-500,3590.4,source),epoch);
  assert.equal(v?.source,MARKET_SOURCE_ID);assert.equal(v?.providerSource,source);
 }
 for(const value of [quote(epoch,3590.4,'MetaTrader 5 (Broker 1)'),quote(epoch,3590.4,'other'),{...quote(epoch),symbol:'EURUSD'},{...quote(epoch),stale:true},{...quote(epoch),marketState:'closed'},quote(epoch-91000),quote(epoch+6000),quote(epoch,-1)])assert.equal(validBiquoteQuote(value,epoch),null);
 const kotlin=fs.readFileSync('app/src/main/java/com/amyelitesuite/TwelveDataPriceBridge.kt','utf8');
 assert.match(kotlin,/APPROVED_QUOTE_SOURCES=setOf\("ScoreCM.com","arwenprime.com"\)/);assert.match(kotlin,/providerSource !in APPROVED_QUOTE_SOURCES/);assert.match(kotlin,/put\("providerSource",providerSource\)/);
 assert.doesNotMatch(kotlin,/APPROVED_QUOTE_SOURCES=.*Broker 1/);
});

test('silent or rejected socket ticks start bounded REST and reconnect; one active stream, fresh ticks recover',async()=>{
 const originals={DateNow:Date.now,setTimeout:globalThis.setTimeout,clearTimeout:globalThis.clearTimeout,setInterval:globalThis.setInterval,clearInterval:globalThis.clearInterval,window:globalThis.window,document:globalThis.document,WebSocket:globalThis.WebSocket,fetch:globalThis.fetch};
 let now=epoch,id=0,restCount=0,pendingRest=null;
 const timers=new Map(),schedule=(fn,ms,repeat)=>{timers.set(++id,{fn,due:now+ms,repeat,ms});return id};
 Date.now=()=>now;globalThis.setTimeout=(fn,ms)=>schedule(fn,ms,false);globalThis.setInterval=(fn,ms)=>schedule(fn,ms,true);
 globalThis.clearInterval=globalThis.clearTimeout=i=>timers.delete(i);
 globalThis.window=new EventTarget();globalThis.document=new EventTarget();document.hidden=false;
 const sockets=[];globalThis.WebSocket=class{
  constructor(url){this.url=url;this.readyState=1;this.sent=[];sockets.push(this);}
  send(text){this.sent.push(JSON.parse(text.slice(0,-1)));}
  close(){if(this.readyState===3)return;this.readyState=3;this.onclose?.();}
  emit(data){this.onmessage?.({data:JSON.stringify(data)+'\x1e'});}
 };
 globalThis.fetch=async (url,{signal})=>{restCount++;assert.match(url,/^https:\/\/biquote\.io\/api\/XAUUSD\?allowStale=false$/);if(restCount===1)return new Promise((resolve,reject)=>{pendingRest={resolve,signal};signal.addEventListener('abort',()=>reject(Error('aborted')),{once:true});});return {ok:true,json:async()=>quote(now,3591)};};
 async function flush(){for(let i=0;i<10;i++)await Promise.resolve();}
 async function advance(ms){const end=now+ms;while(true){const next=[...timers.entries()].sort((a,b)=>a[1].due-b[1].due)[0];if(!next||next[1].due>end)break;const [k,t]=next;now=t.due;if(t.repeat)t.due+=t.ms;else timers.delete(k);t.fn();await flush();}now=end;await flush();}
 try{
  const {subscribeBiquotePrice}=await import('../app/src/main/assets/apps/shared/biquote-stream.js?recovery');
  const seen=[],stop=subscribeBiquotePrice(t=>seen.push(t));
  const s=sockets[0];s.onopen();s.emit({});s.emit({type:1,target:'ReceiveTick',arguments:[quote(now,3590.4,'foreign')]});
  assert.equal(seen.length,0);
  await advance(15000);assert.equal(restCount,1);assert.ok(pendingRest);
  s.emit({type:1,target:'ReceiveTick',arguments:[quote(now-20000,3590.1)]});
  assert.equal(pendingRest.signal.aborted,false,'late WSS must not cancel a useful REST request');
  await advance(1000);pendingRest.resolve({ok:true,json:async()=>quote(now,3591)});await flush();
  assert.equal(seen.at(-1).transport,'rest');assert.equal(seen.at(-1).providerSource,'arwenprime.com');
  s.emit({type:1,target:'ReceiveTick',arguments:[quote(now-2000,3590.2)]});
  assert.equal(seen.at(-1).price,3591,'backward WSS must not supersede fresh REST');
  await advance(10000);assert.equal(restCount,2);
  await advance(6000);assert.equal(sockets.length,2);assert.equal(s.readyState,3);
  const next=sockets[1];next.onopen();next.emit({});next.emit({type:1,target:'ReceiveTick',arguments:[quote(now,3592)]});assert.equal(seen.at(-1).transport,'ws');assert.equal(seen.at(-1).price,3592);
  const count=restCount;await advance(10000);next.emit({type:1,target:'ReceiveTick',arguments:[quote(now,3593)]});await advance(10000);assert.equal(restCount,count);assert.equal(sockets.length,2);
  next.emit({type:1,target:'ReceiveTick',arguments:[quote(now-30000,3599)]});assert.equal(seen.at(-1).price,3593);
  stop();await advance(120000);assert.equal(restCount,count);assert.equal(timers.size,0);assert.equal(sockets.filter(x=>x.readyState===1).length,0);
 }finally{Date.now=originals.DateNow;for(const [k,v] of Object.entries(originals)){if(k==='DateNow')continue;if(v===undefined)delete globalThis[k];else globalThis[k]=v;}}
});
