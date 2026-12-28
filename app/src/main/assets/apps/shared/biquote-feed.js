import {isGoldHoliday,closedHour} from './market-time.js';
import {readBiquoteHistory,mergeBiquoteHistory} from './biquote-history-store.js';
export const MARKET_SOURCE_ID='biquote-scorecm-v1';
export const MARKET_SOURCE_LABEL='Biquote · Indikatif';
// The historical source ID is a compatibility namespace, not a broker assertion.
const approvedQuoteSources=new Set(['ScoreCM.com','arwenprime.com']);
export const BIQUOTE_ORIGIN='https://biquote.io';
const periods={M1:['1m',60,300],M5:['5m',300,288],M15:['15m',900,192],M30:['30m',1800,192],H1:['1h',3600,168],H4:['4h',14400,180],D1:['1d',86400,500]};
const cache=new Map(),inflight=new Map(),hydrations=new Map();
let memoryEpoch=0;
export const BIQUOTE_HISTORY_CAP=2400;
const warmup={M5:800,M15:600,H1:720};
export const candleCacheKey=tf=>'amyfx.biquote.candles.v1.'+tf;
const asTime=v=>Date.parse(v)/1000;
const valid=(r,p)=>!!r&&Number.isFinite(r.time)&&r.time>0&&r.time%p===0&&[r.open,r.high,r.low,r.close].every(Number.isFinite)&&r.low>0&&r.low<=Math.min(r.open,r.close)&&r.high>=Math.max(r.open,r.close);
const closedSlot=(t,p)=>p<86400&&isGoldHoliday(t,p)||p<=3600&&closedHour(t,{sundayOpenNY:18});
const closedBar=(b,p,now)=>valid(b,p)&&b.isOpen===false&&b.time+p<=now/1000-3&&!closedSlot(b.time,p)&&b.synthetic!==true&&b.amyfxSyntheticCurrent!==true&&(!b.sourceId||b.sourceId===MARKET_SOURCE_ID)&&(!b.provider||b.provider===MARKET_SOURCE_ID);
function internalBar(r){return {time:asTime(r.openTime),open:Number(r.open),high:Number(r.high),low:Number(r.low),close:Number(r.close),backfilled:r.backfilled===true,isOpen:r.isOpen};}
export function normalizeBiquoteBars(payload,tf,now=Date.now()){
 const cfg=periods[tf];if(!cfg||payload?.symbol!=='XAUUSD'||payload.interval!==cfg[0]||!Array.isArray(payload.bars))throw Error('Kontrak candle Biquote tidak valid');
 const p=cfg[1],seen=new Map();let activeCandle=null;
 for(const item of payload.bars){
   if(!item||item.synthetic===true||item.amyfxSyntheticCurrent===true||item.sourceId&&item.sourceId!==MARKET_SOURCE_ID)continue;
   const b=internalBar(item);if(!valid(b,p)||b.time>Math.floor(now/1000))continue;
   if(closedSlot(b.time,p))continue;
   if(item.isOpen===true){if(b.time+p>now/1000&&b.time===Math.floor(now/1000/p)*p)activeCandle=b;continue;}
   if(item.isOpen!==false||b.time+p>now/1000-3)continue;
   const old=seen.get(b.time);if(old&&['open','high','low','close'].some(k=>old[k]!==b[k]))throw Error('Candle Biquote konflik');
   seen.set(b.time,b);
 }
 return {bars:[...seen.values()].sort((a,b)=>a.time-b.time),activeCandle,period:p};
}
function validRecord(tf,r,now){
 const p=periods[tf]?.[1];
 if(!p||r?.sourceId!==MARKET_SOURCE_ID||!Array.isArray(r.bars)||!Number.isFinite(r.at)||r.at<0||r.at>now+5000||r.tf!=null&&r.tf!==tf)return null;
 const bars=[...new Map(r.bars.filter(b=>closedBar(b,p,now)).map(b=>[b.time,b])).values()].sort((a,b)=>a.time-b.time).slice(-BIQUOTE_HISTORY_CAP);
 const active=r.activeCandle;
 return {sourceId:MARKET_SOURCE_ID,tf,at:r.at,bars,activeCandle:valid(active,p)&&active.isOpen===true&&!closedSlot(active.time,p)&&active.time<=now/1000&&active.time+p>now/1000?active:null};
}
export function mergeBiquoteRecords(tf,a,b,now=Date.now()){
 const records=[validRecord(tf,a,now),validRecord(tf,b,now)].filter(Boolean).sort((x,y)=>x.at-y.at);
 if(!records.length)return null;
 const latest=records.at(-1),bars=[...new Map(records.flatMap(r=>r.bars).map(bar=>[bar.time,bar])).values()].sort((x,y)=>x.time-y.time).slice(-BIQUOTE_HISTORY_CAP);
 return {...latest,bars};
}
function readStore(tf,now){
 try{return validRecord(tf,JSON.parse(globalThis.localStorage?.getItem(candleCacheKey(tf))||'null'),now);}catch{return null}
}
function saveStore(tf,row){
 try{globalThis.localStorage?.setItem(candleCacheKey(tf),JSON.stringify(row));}catch{}
}
function hydrate(tf,now){
 if(hydrations.has(tf))return hydrations.get(tf);
 const epoch=memoryEpoch;
 const promise=readBiquoteHistory(candleCacheKey(tf)).then(row=>{
  if(epoch!==memoryEpoch)return null;
  const rec=mergeBiquoteRecords(tf,row,cache.get(tf)||readStore(tf,now),now);
  if(rec?.bars.length){cache.set(tf,rec);saveStore(tf,rec);}
  return rec;
 }).catch(()=>null);
 hydrations.set(tf,promise);return promise;
}
function durableSave(tf,rec,now){
 const epoch=memoryEpoch;
 // The active candle is intentionally excluded from the durable database.
 mergeBiquoteHistory(candleCacheKey(tf),{...rec,activeCandle:null},
   (old,row)=>({...mergeBiquoteRecords(tf,old,row,now),activeCandle:null})).then(row=>{
   if(epoch!==memoryEpoch||!row?.bars?.length)return;
   const merged=mergeBiquoteRecords(tf,row,cache.get(tf),now);
   if(merged?.bars.length){cache.set(tf,merged);saveStore(tf,merged);}
 }).catch(()=>{});
}
function providerBar(b,closed=true){return {datetime:new Date(b.time*1000).toISOString(),open:String(b.open),high:String(b.high),low:String(b.low),close:String(b.close),is_closed:closed,backfilled:!!b.backfilled,provider:MARKET_SOURCE_ID};}
function expectedClosed(tf,now){
 const p=periods[tf][1];let t=Math.floor((now/1000-3)/p)*p-p;
 if(p>=86400)return t;
 // Skip only known calendar breaks and weekend/holiday closures, not arbitrary missing bars.
 for(let n=0;n<Math.ceil(5*86400/p);n++,t-=p){
   if(!isGoldHoliday(t,p)&&!closedHour(t,{sundayOpenNY:18}))return t;
 }
 return t;
}
// Walk only the recent warmup window. Known scheduled closures are skipped;
// a missing tradable slot within available history is never repaired or padded.
export function biquoteWarmupCoverage(tf,bars,now){
 const p=periods[tf][1],target=warmup[tf]||800;
 if(!bars.length)return {historyLimited:true,historyGap:false,consecutiveClosedCount:0};
 if(p>3600)return {historyLimited:bars.length<target,historyGap:false,consecutiveClosedCount:bars.length};
 const seen=new Set(bars.map(b=>b.time)),first=bars[0].time,last=bars.at(-1).time;
 let count=0,consecutive=0,gap=false;
 for(let t=last,checks=0;t>=first&&count<target&&checks<target*3+Math.ceil(14*86400/p);t-=p,checks++){
  if(closedSlot(t,p))continue;
  count++;
  if(!seen.has(t))gap=true;else if(!gap)consecutive++;
 }
 return {historyLimited:bars.length<target||gap||consecutive<target,historyGap:gap,consecutiveClosedCount:consecutive};
}
function outcome(tf,rec,limit,now,error=false){
 const p=periods[tf][1],b=rec?.bars||[],latest=b.at(-1)?.time||0;
 const stale=error||!latest||latest<expectedClosed(tf,now);
 const bars=b.slice(-limit),active=rec?.activeCandle,coverage=biquoteWarmupCoverage(tf,b,now);
 return {status:'ok',meta:{symbol:'XAU/USD',interval:tf,provider:MARKET_SOURCE_ID},source:stale?MARKET_SOURCE_ID+'-stale':MARKET_SOURCE_ID,sourceId:MARKET_SOURCE_ID,amyfxCacheState:stale?'STALE_FALLBACK':'PROVIDER',staleFallback:stale,degraded:stale,values:bars.slice().reverse().map(v=>providerBar(v)),activeCandle:!stale&&active?.time+p>now/1000?providerBar(active,false):null,chartBars:bars,latestOpenTime:latest,fetchedAt:rec?.at||0,availableCount:b.length,...coverage,staleAgeMs:Math.max(0,now-(rec?.at||0)),cachedTime:rec?.at||0,isExpired:now-(rec?.at||0)>48*3600000,outdated:now-(rec?.at||0)>48*3600000};
}
export async function loadBiquoteCandles(tf,{signal,limit=300,fetcher=globalThis.fetch,now=Date.now()}={}){
 const cfg=periods[tf];if(!cfg)throw Error('Timeframe sumber tidak tersedia');
 if(signal?.aborted)throw Object.assign(Error('Aborted'),{name:'AbortError'});
 const pendingHistory=hydrate(tf,now),epoch=memoryEpoch;
 const prior=validRecord(tf,cache.get(tf),now)||readStore(tf,now),p=cfg[1],ttl=Math.min(60000,p*1000/2);
 if(prior&&now-prior.at<ttl&&prior.bars?.length&&prior.bars.at(-1).time>=expectedClosed(tf,now))return outcome(tf,prior,limit,now);
 let job=inflight.get(tf);
 if(!job){
   job=(async()=>{
      const url=BIQUOTE_ORIGIN+'/api/XAUUSD/ohlc?interval='+cfg[0]+'&limit='+cfg[2];
      const response=await fetcher(url,{signal:AbortSignal.timeout(15000),cache:'no-store'});
      if(!response.ok)throw Error('Market HTTP '+response.status);
      const normal=normalizeBiquoteBars(await response.json(),tf,now);
      if(!normal.bars.length)throw Error('Candle kosong');
      const rec=mergeBiquoteRecords(tf,cache.get(tf)||prior,{sourceId:MARKET_SOURCE_ID,tf,at:now,bars:normal.bars,activeCandle:normal.activeCandle},now);
      if(epoch===memoryEpoch){cache.set(tf,rec);saveStore(tf,rec);durableSave(tf,rec,now);}return rec;
   })().finally(()=>{if(inflight.get(tf)===job)inflight.delete(tf);});inflight.set(tf,job);
 }
 try{
   const fetched=await job,rec=mergeBiquoteRecords(tf,fetched,cache.get(tf),now)||fetched;
   if(signal?.aborted)throw Object.assign(Error('Aborted'),{name:'AbortError'});
   return outcome(tf,rec,limit,now);
 }catch(e){
   if(e?.name==='AbortError'&&signal?.aborted)throw e;
   // A failed network request can wait briefly for durable fallback. Successful
   // provider response never waits on the database.
   const durable=await Promise.race([pendingHistory,new Promise(resolve=>setTimeout(()=>resolve(null),450))]);
   if(signal?.aborted)throw Object.assign(Error('Aborted'),{name:'AbortError'});
   const fallback=mergeBiquoteRecords(tf,prior,cache.get(tf)||durable,now);
   if(fallback?.bars?.length)return outcome(tf,fallback,limit,now,true);
   throw e;
 }
}
export function resetBiquoteMemoryCache(){memoryEpoch++;cache.clear();inflight.clear();hydrations.clear();}
export function readBiquoteCandles(tf,limit=300){
 if(!periods[tf])return null;
 const now=Date.now();hydrate(tf,now);
 const prior=validRecord(tf,cache.get(tf),now)||readStore(tf,now);return prior?.bars?.length?outcome(tf,prior,limit,now,true):null;
}
export function validBiquoteQuote(t,now=Date.now()){
 if(t?.symbol!=='XAUUSD'||t.stale===true||(t.marketState&&t.marketState!=='open')||!approvedQuoteSources.has(t.source))return null;
 const ts=Date.parse(t.timestamp),price=Number(t.mid);if(!Number.isFinite(ts)||ts>now+5000||now-ts>90000||!Number.isFinite(price)||price<=0)return null;
 return {event:'price',symbol:'XAU/USD',price,timestamp:ts,source:MARKET_SOURCE_ID,providerSource:t.source,bid:Number(t.bid),ask:Number(t.ask)};
}
// Keep previous feed cache and archived analysis untouched under their existing keys.
export function isolateOldMarketFeed(storage=globalThis.localStorage){
 try{storage?.setItem('amyfx.live.feed.source',MARKET_SOURCE_ID);}catch{}
}
if(typeof window!=='undefined')isolateOldMarketFeed();
