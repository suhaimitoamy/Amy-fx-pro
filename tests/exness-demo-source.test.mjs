import test from 'node:test';
import assert from 'node:assert/strict';
import {createMarketSourceController,normalizeBrokerCandles,sourceKey} from '../app/src/main/assets/apps/shared/market-source-controller.js';
import {createExnessDemoClient} from '../app/src/main/assets/apps/shared/exness-demo-client.js';
const ex={sourceId:'exness-demo',environment:'demo',isDemo:true,accountRef:'holder',streamId:'xau',instrument:'XAUUSD',timeframes:['M1'],connected:true};
const bi={sourceId:'biquote',environment:'reference',instrument:'XAUUSD',timeframes:['M1'],connected:true};
const side={open:100,high:101,low:99,close:100};
const row=t=>({time:t,bid:side,ask:{open:100.2,high:101.2,low:99.2,close:100.2}});
test('exclusive boundary explicitly excluded, active separated',()=>{
  let r=normalizeBrokerCandles([row(60),row(120),row(180)],{tf:'M1',from:60,to:180,now:195});
  assert.equal(r.candles.length,2);assert.equal(r.activeCandle.time,180);assert.equal(r.boundaryCount,1);
});
test('gaps preserved; no generated replacement',()=>{
  let r=normalizeBrokerCandles([row(60),row(180)],{tf:'M1',from:60,to:300,now:300});
  assert.equal(r.candles.length,2);assert.equal(r.gap,true);
});
test('duplicate and bad OHLC rejected',()=>{
  assert.throws(()=>normalizeBrokerCandles([row(60),row(60)],{tf:'M1',from:60,to:180,now:180}));
  let bad={...row(60),bid:{...side,low:110}};
  assert.throws(()=>normalizeBrokerCandles([bad],{tf:'M1',from:60,to:180,now:180}));
});
test('real account, separate source and price keys',()=>{
  assert.throws(()=>sourceKey({...ex,isDemo:false},'M1'));
  assert.notEqual(sourceKey(ex,'M1'),sourceKey(bi,'M1'));
  assert.notEqual(sourceKey(ex,'M1','bid'),sourceKey(ex,'M1','ask'));
});
test('public build never contacts broker',async()=>{
  const a=createExnessDemoClient({privateBuild:false,origin:'https://app.example',fetcher:()=>{throw Error('called') }});
  assert.equal((await a.getStatus()).connected,false);
  await assert.rejects(()=>a.getCapabilities());
});
test('client validates real account as denied',async()=>{
  let called=0;
  const a=createExnessDemoClient({privateBuild:true,origin:'https://app.example',fetcher:async()=>({ok:true,headers:{get:()=> 'application/json'},json:async()=>({...ex,isDemo:false})})});
  await assert.rejects(()=>a.getStatus(),/Akun bukan demo/);
});
test('old request discarded after source change; no fallback',async()=>{
  let resolve;const slow=new Promise(r=>resolve=r);
  const c=createMarketSourceController({biquote:{getCapabilities:async()=>bi,getStatus:async()=>bi,loadCandles:()=>slow},'exness-demo':{getCapabilities:async()=>ex,getStatus:async()=>ex,loadCandles:async()=>{throw Error('server down')}}});
  await c.select('biquote');const pending=c.loadCandles('M1');await Promise.resolve();await c.select('exness-demo');
  resolve({...bi,generation:1,timeframe:'M1',priceType:'bid',candles:[{...side,closed:true,time:60}],lastClosedAt:120});
  await assert.rejects(pending);await assert.rejects(()=>c.loadCandles('M1'),/server down/);assert.equal(c.getSnapshot().sourceId,'exness-demo');
});
test('provenance mismatch rejected',async()=>{
  const a={getCapabilities:async()=>ex,getStatus:async()=>ex,loadCandles:async()=>({...ex,sourceId:'biquote',timeframe:'M1',priceType:'bid',generation:1,candles:[]})};
  const c=createMarketSourceController({'exness-demo':a});await c.select('exness-demo');await assert.rejects(()=>c.loadCandles('M1'));
});
import {buildExnessObservation,nativeFrameHealth,eligibleBucket} from '../app/src/main/assets/apps/shared/exness-demo-context.js';
import {normalizeDemoDeal} from '../app/src/main/assets/apps/shared/demo-journal-store.js';
import {createDemoTradeState} from '../app/src/main/assets/apps/shared/exness-demo-trade-state.js';
const fullSession=[{trade_mode:'enabled',week_start_time:'Sun, 00:00:00',week_end_time:'Sat, 23:59:59'}];
test('native H4 health skips closed session buckets and rejects unexplained gaps',()=>{
  const epoch=Date.parse('2026-12-29T12:00:10Z')/1000,base=Math.floor(epoch/14400)*14400;
  const rows=Array.from({length:20},(_,i)=>({time:base-(20-i)*14400,closed:true}));
  assert.equal(nativeFrameHealth(rows,'H4',epoch,fullSession).valid,true);
  assert.equal(nativeFrameHealth(rows.filter((_,i)=>i!==14),'H4',epoch,fullSession).reason,'gap');
  assert.equal(eligibleBucket(epoch,1,fullSession),true);
});
test('Mapping rejects cross-account, active or mixed source inputs',()=>{
 const now=Date.parse('2026-12-29T12:00:10Z'),make=(tf,period)=>{
  const end=Math.floor(now/1000/period)*period;
  return {...ex,generation:1,timeframe:tf,priceType:'bid',candles:Array.from({length:100},(_,i)=>({time:end-(100-i)*period,open:100+i*.01,high:101+i*.01,low:99+i*.01,close:100.2+i*.01,closed:true}))};
 };
 const all={H4:make('H4',14400),H1:make('H1',3600),M15:make('M15',900),M5:make('M5',300)};
 const quote={...ex,generation:1,bid:101,ask:101.2,timestamp:now-300};
 const out=buildExnessObservation(all,{quote,sessions:fullSession,now});
 assert.equal(out.sourceId,'exness-demo');assert.equal(out.executionPlan,null);
 assert.throws(()=>buildExnessObservation({...all,H1:{...all.H1,accountRef:'other'}},{quote,sessions:fullSession,now}),/Sumber Mapping tidak sama/);
 assert.throws(()=>buildExnessObservation({...all,H4:{...all.H4,candles:[{...all.H4.candles[0],closed:false}]}},{quote,sessions:fullSession,now}),/Candle aktif/);
});
test('journal demo validates only closed demo deals and isolates account/deal keys',()=>{
 const r={...ex,dealId:'1',positionId:'2',type:'close',direction:'sell',closedAt:'2026-12-29T04:59:41Z',volume:'0.01',price:'3605.047',profit:'-0.37',currency:'USD',commission:'0',swap:'0'};
 assert.equal(normalizeDemoDeal(r).net,-0.37);assert.notEqual(normalizeDemoDeal(r).id,normalizeDemoDeal({...r,accountRef:'other'}).id);
 assert.throws(()=>normalizeDemoDeal({...r,type:'open'}));assert.throws(()=>normalizeDemoDeal({...r,isDemo:false}));
});
test('trade read-only disabled, explicit confirmation and unknown no duplicate',async()=>{
 let calls=0;const now=()=>10000,t=createDemoTradeState({now,id:()=> 'test-id',submit:async()=>{calls++;throw Error('network')},reconcile:async i=>({clientRequestId:i.clientRequestId,status:'reconciled'})});
 const q={...ex,bid:3605,ask:3605.2,timestamp:9900};
 assert.throws(()=>t.draft('buy',0.01,3604.8,null,{...ex,capabilities:{trade:false}},q,[]));
 const s={...ex,capabilities:{trade:true}};
 t.draft('buy',.01,3604.8,null,s,q,[]);await assert.rejects(()=>t.confirm(false));assert.equal(calls,0);
 assert.equal((await t.confirm(true)).state,'UNKNOWN');assert.throws(()=>t.draft('buy',.01,3604.8,null,s,q,[]));assert.equal(calls,1);
 assert.equal((await t.reconcile()).state,'RECONCILED');
});
test('fixture identity cannot impersonate actual broker',async()=>{
 const fixture={...ex,sourceId:'exness-demo-fixture-v1',isFixture:true,accountRef:'fixture-only',streamId:'fixture-only'};
 const fetcher=async()=>({ok:true,headers:{get:()=> 'application/json'},json:async()=>fixture});
 const actual=createExnessDemoClient({privateBuild:true,origin:'http://127.0.0.1:8789',fetcher});
 await assert.rejects(actual.getStatus(),/Akun bukan demo/);
 const privateFixture=createExnessDemoClient({privateBuild:true,fixture:true,origin:'http://127.0.0.1:8789',fetcher});
 assert.equal((await privateFixture.getStatus()).sourceId,'exness-demo-fixture-v1');
 const r={...fixture,dealId:'1',positionId:'2',type:'close',direction:'sell',closedAt:'2026-12-29T04:59:41Z',volume:'0.01',price:'3605.047',profit:'-0.37',currency:'USD',commission:'0',swap:'0'};
 assert.throws(()=>normalizeDemoDeal(r));assert.equal(normalizeDemoDeal(r,{fixture:true}).isFixture,true);
 assert.throws(()=>normalizeDemoDeal({...r,commission:undefined},{fixture:true}));
});
test('auth blocked stops quote poll with no automatic retry',async()=>{
 let calls=0,stopped;const statusReceived=new Promise(r=>stopped=r);
 const client=createExnessDemoClient({privateBuild:true,origin:'http://127.0.0.1:8789',fetcher:async(url)=>{
  if(url.pathname.endsWith('/status'))return {ok:true,headers:{get:()=> 'application/json'},json:async()=>ex};
  calls++;return {ok:false,status:401,json:async()=>({status:'AUTH_BLOCKED'})};
 }});
 await client.getStatus();const close=await client.subscribeQuotes({generation:1,onQuote:()=>assert.fail('no quote'),onStatus:stopped});
 assert.equal((await statusReceived).status,'AUTH_BLOCKED');await new Promise(r=>setTimeout(r,2100));assert.equal(calls,1);close();
});
test('explicit native broker session policy applies only to observation mode',()=>{
 const now=Date.parse('2026-12-27T15:00:10Z'),make=(tf,period)=>{const end=Math.floor(now/1000/period)*period;return {...ex,generation:1,timeframe:tf,priceType:'bid',candles:Array.from({length:100},(_,i)=>({time:end-(100-i)*period,open:100+i*.01,high:101+i*.01,low:99+i*.01,close:100.2+i*.01,closed:true}))};};
 const all={H4:make('H4',14400),H1:make('H1',3600),M15:make('M15',900),M5:make('M5',300)};
 const out=buildExnessObservation(all,{quote:{...ex,generation:1,bid:101,ask:101.2,timestamp:now-300},sessions:fullSession,now});
 assert.equal(out.marketOpen,true);assert.equal(out.decision.fresh,true);assert.notEqual(out.decision.code,'CLOSED');assert.equal(out.executionPlan,null);
});
