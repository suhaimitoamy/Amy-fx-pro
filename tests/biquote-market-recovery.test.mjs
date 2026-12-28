import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {normalizeBiquoteBars,validBiquoteQuote,loadBiquoteCandles,resetBiquoteMemoryCache,MARKET_SOURCE_ID,candleCacheKey} from '../app/src/main/assets/apps/shared/biquote-feed.js';
import {assembleLocalMarketContext} from '../app/src/main/assets/apps/mapping/js/ict-workspace/local-market-context.js';
const path='app/src/main/assets/apps/mapping/js/ict-workspace/local-context-engine/';
const now=Date.parse('2026-12-23T17:20:15Z');
function fixture(tf,step,count=160){
 const last=Math.floor((now/1000-3)/step)*step-step;
 return {symbol:'XAUUSD',interval:tf,bars:[
  {openTime:new Date((last+step)*1000).toISOString(),open:3630,high:3635,low:3629,close:3634,isOpen:true},
  ...Array.from({length:count},(_,i)=>({openTime:new Date((last-i*step)*1000).toISOString(),open:3600+i*.1,high:3602+i*.1,low:3599+i*.1,close:3601+i*.1,isOpen:false}))]};
}
test('shared browser copies are exact engine source except import paths',()=>{
 assert.equal(fs.readFileSync(path+'amy-ict.mjs','utf8'),fs.readFileSync('lib/scalper-engine/amy-ict.mjs','utf8'));
 const old=fs.readFileSync('lib/scalper-engine/market-context.mjs','utf8').replace('../../app/src/main/assets/apps/mapping/js/engine/market-session-clock.js','../../engine/market-session-clock.js').replace('../../app/src/main/assets/apps/shared/market-time.js','../../../../shared/market-time.js');
 assert.equal(fs.readFileSync(path+'market-context.mjs','utf8'),old);
});
test('candles preserve exact OHLC and reject open, misaligned, unknown source and conflicting bars',()=>{
 const input=fixture('5m',300,3),normal=normalizeBiquoteBars(input,'M5',now);
 assert.equal(normal.bars.length,3);assert.equal(normal.activeCandle.close,3634);
 assert.equal(normal.bars.at(-1).close,input.bars[1].close);
 const conflict={...input,bars:[...input.bars,{...input.bars[1],close:3600.5}]};assert.throws(()=>normalizeBiquoteBars(conflict,'M5',now),/konflik/);
 assert.throws(()=>normalizeBiquoteBars({...input,symbol:'XAUUSDT'},'M5',now),/Kontrak/);
 assert.equal(normalizeBiquoteBars({...input,bars:[{...input.bars[1],isOpen:undefined}]},'M5',now).bars.length,0);
});
test('live quote requires same broker and real timestamp; stale/future/other feed rejected',()=>{
 const tick={symbol:'XAUUSD',source:'ScoreCM.com',timestamp:new Date(now-1000).toISOString(),mid:3634,marketState:'open'};
 assert.equal(validBiquoteQuote(tick,now).source,MARKET_SOURCE_ID);
 assert.equal(validBiquoteQuote({...tick,source:'other'},now),null);
 assert.equal(validBiquoteQuote({...tick,stale:true},now),null);
 assert.equal(validBiquoteQuote({...tick,timestamp:new Date(now+10000).toISOString()},now),null);
});
test('direct provider uses a single fetch and never imports old Twelve Data bars',async()=>{
 resetBiquoteMemoryCache();
 const prior=globalThis.localStorage;let calls=0;const s=new Map();
 globalThis.localStorage={getItem:k=>s.get(k)||null,setItem:(k,v)=>s.set(k,v)};
 s.set(candleCacheKey('M5'),JSON.stringify({sourceId:'twelvedata',at:now,bars:[{time:now/1000,open:9999,high:9999,low:9999,close:9999}]}));
 try{
   const fetcher=async url=>{calls++;assert.match(url,/^https:\/\/biquote\.io\/api\/XAUUSD\/ohlc/);return {ok:true,json:async()=>fixture('5m',300,3)}};
   const data=await Promise.all(Array.from({length:4},()=>loadBiquoteCandles('M5',{now,fetcher,limit:10})));
   assert.equal(calls,1);assert.ok(data.every(d=>d.sourceId===MARKET_SOURCE_ID&&d.values.length===3&&d.values.every(b=>Number(b.close)<4000)));
 }finally{resetBiquoteMemoryCache();if(prior===undefined)delete globalThis.localStorage;else globalThis.localStorage=prior;}
});
test('local context remains observation-only, with honest limited warmup and no assumed calendar',()=>{
 const series={};
 for(const [tf,interval,step] of [['H1','1h',3600],['H4','4h',14400],['M15','15m',900],['M5','5m',300]]){
  series[tf]={sourceId:MARKET_SOURCE_ID,chartBars:normalizeBiquoteBars(fixture(interval,step),tf,now).bars,staleFallback:false};
 }
 const data=assembleLocalMarketContext(series,{now,calendar:[]}),c=data.context;
 assert.equal(data.mode,'market_context');assert.equal(c.sourceId,MARKET_SOURCE_ID);assert.equal(c.observationOnly,true);
 assert.equal(c.historyLimited,true);assert.equal(c.plan,null);assert.equal(c.primary,null);
 assert.equal(c.event,null);assert.equal(c.execution.entryReady,false);assert.deepEqual(data.active,[]);assert.equal(c.news.status,'UNVERIFIED');
 assert.equal(c.calendarRules.sundayOpenNY,18);
});
