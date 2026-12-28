import {isGoldHoliday,closedHour} from './market-time.js';
export const MARKET_SOURCE_ID='biquote-scorecm-v1';
export const MARKET_SOURCE_LABEL='Biquote · ScoreCM · Indikatif';
export const BIQUOTE_ORIGIN='https://biquote.io';
const periods={M1:['1m',60,300],M5:['5m',300,288],M15:['15m',900,192],M30:['30m',1800,192],H1:['1h',3600,168],H4:['4h',14400,180],D1:['1d',86400,500]};
const cache=new Map(),inflight=new Map();
export const candleCacheKey=tf=>'amyfx.biquote.candles.v1.'+tf;
const asTime=v=>Date.parse(v)/1000;
const valid=(r,p)=>Number.isFinite(r.time)&&r.time>0&&r.time%p===0&&[r.open,r.high,r.low,r.close].every(Number.isFinite)&&r.low>0&&r.low<=Math.min(r.open,r.close)&&r.high>=Math.max(r.open,r.close);
function internalBar(r){return {time:asTime(r.openTime),open:Number(r.open),high:Number(r.high),low:Number(r.low),close:Number(r.close),backfilled:r.backfilled===true,isOpen:r.isOpen};}
export function normalizeBiquoteBars(payload,tf,now=Date.now()){
 const cfg=periods[tf];if(!cfg||payload?.symbol!=='XAUUSD'||payload.interval!==cfg[0]||!Array.isArray(payload.bars))throw Error('Kontrak candle Biquote tidak valid');
 const p=cfg[1],seen=new Map();let activeCandle=null;
 for(const item of payload.bars){
   const b=internalBar(item);if(!valid(b,p)||b.time>Math.floor(now/1000))continue;
   if(p<86400&&isGoldHoliday(b.time,p))continue;
   if(item.isOpen===true){if(b.time+p>now/1000&&b.time===Math.floor(now/1000/p)*p)activeCandle=b;continue;}
   if(item.isOpen!==false||b.time+p>now/1000-3)continue;
   const old=seen.get(b.time);if(old&&['open','high','low','close'].some(k=>old[k]!==b[k]))throw Error('Candle Biquote konflik');
   seen.set(b.time,b);
 }
 return {bars:[...seen.values()].sort((a,b)=>a.time-b.time),activeCandle,period:p};
}
function readStore(tf){
 try{const r=JSON.parse(globalThis.localStorage?.getItem(candleCacheKey(tf))||'null');return r?.sourceId===MARKET_SOURCE_ID&&Array.isArray(r.bars)?r:null;}catch{return null}
}
function saveStore(tf,row){
 try{globalThis.localStorage?.setItem(candleCacheKey(tf),JSON.stringify(row));}catch{}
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
function outcome(tf,rec,limit,now,error=false){
 const p=periods[tf][1],b=rec?.bars||[],latest=b.at(-1)?.time||0;
 const stale=error||!latest||latest<expectedClosed(tf,now);
 const bars=b.slice(-limit),active=rec?.activeCandle;
 return {status:'ok',meta:{symbol:'XAU/USD',interval:tf,provider:MARKET_SOURCE_ID},source:stale?MARKET_SOURCE_ID+'-stale':MARKET_SOURCE_ID,sourceId:MARKET_SOURCE_ID,amyfxCacheState:stale?'STALE_FALLBACK':'PROVIDER',staleFallback:stale,degraded:stale,values:bars.slice().reverse().map(v=>providerBar(v)),activeCandle:!stale&&active?.time+p>now/1000?providerBar(active,false):null,chartBars:bars,latestOpenTime:latest,fetchedAt:rec?.at||0,availableCount:b.length,historyLimited:b.length<800,staleAgeMs:Math.max(0,now-(rec?.at||0)),cachedTime:rec?.at||0,isExpired:now-(rec?.at||0)>48*3600000,outdated:now-(rec?.at||0)>48*3600000};
}
export async function loadBiquoteCandles(tf,{signal,limit=300,fetcher=globalThis.fetch,now=Date.now()}={}){
 const cfg=periods[tf];if(!cfg)throw Error('Timeframe sumber tidak tersedia');
 if(signal?.aborted)throw Object.assign(Error('Aborted'),{name:'AbortError'});
 const prior=cache.get(tf)||readStore(tf),p=cfg[1],ttl=Math.min(60000,p*1000/2);
 if(prior&&now-prior.at<ttl&&prior.bars?.length&&prior.bars.at(-1).time>=expectedClosed(tf,now))return outcome(tf,prior,limit,now);
 let job=inflight.get(tf);
 if(!job){
   job=(async()=>{
      const url=BIQUOTE_ORIGIN+'/api/XAUUSD/ohlc?interval='+cfg[0]+'&limit='+cfg[2];
      const response=await fetcher(url,{signal:AbortSignal.timeout(15000),cache:'no-store'});
      if(!response.ok)throw Error('Market HTTP '+response.status);
      const normal=normalizeBiquoteBars(await response.json(),tf,now);
      if(!normal.bars.length)throw Error('Candle kosong');
      const old=(prior?.sourceId===MARKET_SOURCE_ID?prior.bars:[])||[];
      const bars=[...new Map([...old,...normal.bars].filter(b=>valid(b,p)).map(b=>[b.time,b])).values()].sort((a,b)=>a.time-b.time).slice(-2400);
      const rec={sourceId:MARKET_SOURCE_ID,at:now,bars,activeCandle:normal.activeCandle};
      cache.set(tf,rec);saveStore(tf,rec);return rec;
   })().finally(()=>inflight.delete(tf));inflight.set(tf,job);
 }
 try{
   const rec=await job;
   if(signal?.aborted)throw Object.assign(Error('Aborted'),{name:'AbortError'});
   return outcome(tf,rec,limit,now);
 }catch(e){
   if(e?.name==='AbortError'&&signal?.aborted)throw e;
   if(prior?.bars?.length)return outcome(tf,prior,limit,now,true);
   throw e;
 }
}
export function resetBiquoteMemoryCache(){cache.clear();inflight.clear();}
export function readBiquoteCandles(tf,limit=300){
 const prior=cache.get(tf)||readStore(tf);return prior?.bars?.length?outcome(tf,prior,limit,Date.now(),true):null;
}
export function validBiquoteQuote(t,now=Date.now()){
 if(t?.symbol!=='XAUUSD'||t.stale===true||(t.marketState&&t.marketState!=='open')||t.source!=='ScoreCM.com')return null;
 const ts=Date.parse(t.timestamp),price=Number(t.mid);if(!Number.isFinite(ts)||ts>now+5000||now-ts>90000||!Number.isFinite(price)||price<=0)return null;
 return {event:'price',symbol:'XAU/USD',price,timestamp:ts,source:MARKET_SOURCE_ID,bid:Number(t.bid),ask:Number(t.ask)};
}
// Keep previous feed cache and archived analysis untouched under their existing keys.
export function isolateOldMarketFeed(storage=globalThis.localStorage){
 try{storage?.setItem('amyfx.live.feed.source',MARKET_SOURCE_ID);}catch{}
}
if(typeof window!=='undefined')isolateOldMarketFeed();
