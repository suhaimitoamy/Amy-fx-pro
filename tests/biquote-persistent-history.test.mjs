import test from 'node:test';
import assert from 'node:assert/strict';
import {loadBiquoteCandles,resetBiquoteMemoryCache,mergeBiquoteRecords,biquoteWarmupCoverage,normalizeBiquoteBars,candleCacheKey,MARKET_SOURCE_ID,BIQUOTE_HISTORY_CAP} from '../app/src/main/assets/apps/shared/biquote-feed.js';
import {closedHour,isGoldHoliday} from '../app/src/main/assets/apps/shared/market-time.js';
const now=Date.parse('2026-12-23T17:20:15Z'),sec=now/1000;
const periods={M5:[300,'5m',288,800],M15:[900,'15m',192,600],H1:[3600,'1h',168,720]};
const timeRows=(tf,n,at=now)=>{
 const [p]=periods[tf],rows=[];
 for(let t=Math.floor((at/1000-3)/p)*p-p;rows.length<n;t-=p){
  if(closedHour(t,{sundayOpenNY:18})||isGoldHoliday(t,p))continue;
  rows.unshift({time:t,open:3600,high:3602,low:3599,close:3601,isOpen:false});
 }
 return rows;
};
const rec=(tf,bars,at=now)=>({tf,sourceId:MARKET_SOURCE_ID,at,bars});
const payload=(tf,bars)=>({symbol:'XAUUSD',interval:periods[tf][1],bars:bars.map(({time,...b})=>({...b,openTime:new Date(time*1000).toISOString()}))});
test('same-source history merges exact provider values and retains latest 2400, never pads or mixes',()=>{
 const tf='M5',all=timeRows(tf,2600),overlap=all.slice(-288),prior=rec(tf,all.slice(0,2450),now-60000);
 const corrected={...overlap[0],close:3601.25},fresh=rec(tf,[corrected,...overlap.slice(1)]);
 const result=mergeBiquoteRecords(tf,prior,fresh,now);
 assert.equal(result.bars.length,BIQUOTE_HISTORY_CAP);
 assert.equal(new Set(result.bars.map(b=>b.time)).size,BIQUOTE_HISTORY_CAP);
 assert.equal(result.bars.find(b=>b.time===corrected.time).close,3601.25);
 assert.equal(result.bars[0].time,all.at(-BIQUOTE_HISTORY_CAP).time);
 assert.equal(mergeBiquoteRecords(tf,{...prior,sourceId:'twelvedata'},fresh,now).bars.length,288);
 assert.equal(mergeBiquoteRecords(tf,{...prior,tf:'H1'},fresh,now).bars.length,288);
 assert.equal(mergeBiquoteRecords(tf,fresh,prior,now).bars.find(b=>b.time===corrected.time).close,3601.25);
});
test('persisted data rejects open/future/synthetic/misaligned/mixed-source and confirmed closed slots',()=>{
 const tf='M5',old=timeRows(tf,10);
 const bad=[{...old[0],isOpen:true},{...old[1],time:Math.floor(sec/300)*300},{...old[2],synthetic:true},{...old[3],time:old[3].time+1},{...old[4],provider:'twelvedata'},{...old[5],time:Date.parse('2026-12-20T12:00:00Z')/1000},{...old[6],isOpen:undefined},{...old[7],high:0}];
 assert.deepEqual(mergeBiquoteRecords(tf,rec(tf,bad),rec(tf,[old[8]]),now).bars,[old[8]]);
 const dirty=payload(tf,[{...old[0],synthetic:true},{...old[1],sourceId:'other'},old[2]]);
 assert.equal(normalizeBiquoteBars(dirty,tf,now).bars.length,1);
});
test('warmup remains honest through provider cap, missing trading slots, and known closure breaks',()=>{
 for(const tf of Object.keys(periods)){
  const [p,,rolling,target]=periods[tf],rows=timeRows(tf,target);
  assert.equal(biquoteWarmupCoverage(tf,rows.slice(-rolling),now).historyLimited,true);
  assert.equal(biquoteWarmupCoverage(tf,rows,now).historyLimited,false);
  const missing=rows.filter((_,i)=>i!==rows.length-10);
  assert.equal(biquoteWarmupCoverage(tf,missing,now).historyGap,true);
  assert.equal(biquoteWarmupCoverage(tf,missing,now).consecutiveClosedCount,9);
  assert.ok(rows.some((r,i)=>i&&r.time-rows[i-1].time>p));
 }
});
test('actual shared entry point falls back to accumulated localStorage and fetch cap unchanged',async()=>{
 const first=globalThis.localStorage,store=new Map();globalThis.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};
 try{
 for(const tf of Object.keys(periods)){
  resetBiquoteMemoryCache();let [,,rolling,target]=periods[tf],rows=timeRows(tf,target);
  store.set(candleCacheKey(tf),JSON.stringify(rec(tf,rows.slice(0,-rolling+1),now-120000)));
  const data=await loadBiquoteCandles(tf,{limit:2400,now,fetcher:async url=>{assert.match(url,new RegExp('limit='+rolling+'$'));return {ok:true,json:async()=>payload(tf,rows.slice(-rolling))};}});
  assert.equal(data.availableCount,target);
  assert.equal(data.historyLimited,false);
  assert.equal(data.chartBars.length,target);
  assert.equal(data.staleFallback,false);
  resetBiquoteMemoryCache();
  const stale=await loadBiquoteCandles(tf,{limit:2400,now:now+120000,fetcher:async()=>{throw Error('offline')}});
  assert.equal(stale.availableCount,target);assert.equal(stale.staleFallback,true);
 }
 }finally{resetBiquoteMemoryCache();if(first===undefined)delete globalThis.localStorage;else globalThis.localStorage=first;}
});
// IDB request/transaction fixture. The same shared feed entrypoint exercises
// IndexedDB write, atomic read/merge/put and independent localStorage reset.
function indexedDBFixture(){
 const values=new Map();let onversionchange=null,serial=Promise.resolve();
 const db={objectStoreNames:{contains:()=>true},close(){},get onversionchange(){return onversionchange},set onversionchange(f){onversionchange=f},
 transaction(_store,mode){
  const tx={abort(){tx.onabort?.();},objectStore(){return {
   get(key){const request={}; const task=async()=>{await Promise.resolve();request.result=values.has(key)?structuredClone(values.get(key)):undefined;request.onsuccess?.();await Promise.resolve();tx.oncomplete?.();};
    serial=serial.then(task);return request;},
   put(row,key){assert.equal(mode,'readwrite');values.set(key,structuredClone(row));}
  }}};
  return tx;
 }};
 return {values,settled:()=>serial,open(){const req={result:db};queueMicrotask(()=>req.onsuccess?.());return req;}};
}
const tick=()=>new Promise(resolve=>setTimeout(resolve,10));
test('IndexedDB accumulation persists after clearing localStorage and resetting memory; no active candle writes',async()=>{
 const originalStorage=globalThis.localStorage,originalDB=globalThis.indexedDB;
 const storage=new Map(),fixture=indexedDBFixture();globalThis.localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
 globalThis.indexedDB=fixture;
 try{
  const tf='M5',rows=timeRows(tf,800);
  for(const [idx,range] of [[0,[0,288]],[1,[256,544]],[2,[512,800]]]){
   resetBiquoteMemoryCache();
   const source=rows.slice(...range),at=now-(2-idx)*120000;
   const response=await loadBiquoteCandles(tf,{now:at,limit:2400,fetcher:async()=>({ok:true,json:async()=>payload(tf,source)})});
   assert.ok(response.availableCount>=288);
   await tick();await fixture.settled();await tick();
   // Ensure next startup must hydrate from durable IndexedDB, not localStorage.
   storage.clear();
  }
  const persisted=fixture.values.get(candleCacheKey(tf));
  assert.equal(persisted.sourceId,MARKET_SOURCE_ID);assert.equal(persisted.bars.length,800);
  assert.equal(persisted.activeCandle,null);assert.ok(persisted.bars.every(b=>b.isOpen===false));
  resetBiquoteMemoryCache();
  const offline=await loadBiquoteCandles(tf,{now:now+120000,limit:2400,fetcher:async()=>{throw Error('offline')}});
  assert.equal(offline.availableCount,800);assert.equal(offline.historyLimited,false);assert.equal(offline.staleFallback,true);
  assert.deepEqual(offline.chartBars.map(b=>b.time),rows.map(b=>b.time));
 }finally{
 resetBiquoteMemoryCache();if(originalStorage===undefined)delete globalThis.localStorage;else globalThis.localStorage=originalStorage;
 if(originalDB===undefined)delete globalThis.indexedDB;else globalThis.indexedDB=originalDB;
 }
});
