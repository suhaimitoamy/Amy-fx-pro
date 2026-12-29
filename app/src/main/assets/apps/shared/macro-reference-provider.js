export const REFERENCE_KEY = 'amy_kompas_reference_biquote_ofr_v1';
const BQ='https://biquote.io', OFR='https://data.financialresearch.gov/v1/series/timeseries';
const SYMBOLS=['DXY','XAUUSD','XAGUSD'], DAY=86400000, MIN=60000;
const QUOTE_TTL=90*1000, D1_TTL=5*MIN, OFR_TTL=6*60*MIN;
let pending=null;
const positive=n=>typeof n==='number'&&Number.isFinite(n)&&n>0;
const validTime=(ms,now)=>Number.isFinite(ms)&&ms>0&&ms<=now+5000;
const dayStart=ms=>Math.floor(ms/DAY)*DAY;
const blank=()=>({ticks:{},daily:{},yield:null});
function cleanTick(q,symbol,now){
  const time=Date.parse(q?.timestamp), last=Date.parse(q?.lastQuoteAt);
  if(q?.symbol!==symbol||!positive(q.mid)||!positive(q.bid)||!positive(q.ask)||q.ask<q.bid||
    Math.abs(q.mid-(q.bid+q.ask)/2)>0.005||!validTime(time,now)||last!==time||
    typeof q.source!=='string'||!q.source.trim()||typeof q.stale!=='boolean'||
    !Number.isFinite(q.quoteAgeSeconds)||q.quoteAgeSeconds<0||
    !['open','closed'].includes(q.marketState))return null;
  return {symbol,price:q.mid,time,source:q.source,marketState:q.marketState,stale:q.stale,quoteAgeSeconds:q.quoteAgeSeconds,fetchedAt:now};
}
function cleanDaily(payload,symbol,now){
  if(payload?.symbol!==symbol||payload?.interval!=='1d'||!Array.isArray(payload.bars))return null;
  const bars=payload.bars.map(b=>({...b,time:Date.parse(b.openTime)})).sort((a,b)=>a.time-b.time);
  if(bars.length<2||bars.some(b=>!validTime(b.time,now)||b.time!==dayStart(b.time)||![b.open,b.high,b.low,b.close].every(positive)||
    b.high<Math.max(b.open,b.close,b.low)||b.low>Math.min(b.open,b.close)||typeof b.isOpen!=='boolean')||
    new Set(bars.map(b=>b.time)).size!==bars.length)return null;
  const [prev,cur]=bars.slice(-2);
  if(!cur.isOpen||cur.time!==dayStart(now)||prev.isOpen||cur.time-prev.time!==DAY)return null;
  return {symbol,day:new Date(cur.time).toISOString().slice(0,10),prevDay:new Date(prev.time).toISOString().slice(0,10),
    currentClose:cur.close,previousClose:prev.close,changePct:100*(cur.close/prev.close-1),fetchedAt:now};
}
function cleanYield(rows,now){
  if(!Array.isArray(rows))return null;
  const date=new Date(now).toISOString().slice(0,10);
  const byDate=new Map();
  for(const row of rows){
    if(!Array.isArray(row)||typeof row[0]!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(row[0])||
      !Number.isFinite(Date.parse(row[0]+'T00:00:00Z'))||row[0]>date||typeof row[1]!=='number'||!Number.isFinite(row[1]))continue;
    const old=byDate.get(row[0]);if(old!==undefined&&old!==row[1])return null;
    byDate.set(row[0],row[1]);
  }
  const ordered=[...byDate].sort((a,b)=>a[0].localeCompare(b[0]));
  if(!ordered.length)return null;
  const [day,value]=ordered.at(-1),prior=ordered.at(-2);
  return {day,value,previousDay:prior?.[0]??null,changeBps:prior?(value-prior[1])*100:null,fetchedAt:now};
}
export function readMacroReference(storage=globalThis.localStorage){
  try {const v=JSON.parse(storage?.getItem(REFERENCE_KEY)||'null');return v?.ticks&&v?.daily?{...v,liveSymbols:[]}:blank();} catch{return blank();}
}
async function getJson(url,fetcher){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),7500);
  try{const r=await fetcher(url,{cache:'no-store',signal:c.signal});return r.ok?await r.json():null;}catch{return null;}finally{clearTimeout(t);}
}
export function loadMacroReference({storage=globalThis.localStorage,fetcher=globalThis.fetch,clock=Date.now,force=false}={}){
  if(pending)return pending;
  pending=(async()=>{
    const existing=readMacroReference(storage), start=clock();
    const ticks={...existing.ticks},daily={...existing.daily};let treasury=existing.yield,liveSymbols=[];
    const jobs=[];
    jobs.push(getJson(BQ+'/api/latest?symbols=DXY&symbols=XAUUSD&symbols=XAGUSD',fetcher).then(raw=>{
      const now=clock();
      for(const symbol of SYMBOLS){const q=cleanTick(raw?.[symbol],symbol,now);if(q&&(!ticks[symbol]||q.time>=ticks[symbol].time)){ticks[symbol]=q;liveSymbols.push(symbol);}}
    }));
    for(const symbol of SYMBOLS){
      if(!force&&daily[symbol]&&start-daily[symbol].fetchedAt<D1_TTL)continue;
      jobs.push(getJson(BQ+'/api/'+symbol+'/ohlc?interval=1d&limit=5',fetcher).then(raw=>{
        const d=cleanDaily(raw,symbol,clock());if(d)daily[symbol]=d;
      }));
    }
    if(force||!treasury||start-treasury.fetchedAt>=OFR_TTL){
      const since=new Date(start-30*DAY).toISOString().slice(0,10);
      jobs.push(getJson(OFR+'?mnemonic=TYLD-TCMR-10Yr-A&start_date='+since,fetcher).then(raw=>{
        const y=cleanYield(raw,clock());if(y&&(!treasury||y.day>=treasury.day))treasury=y;
      }));
    }
    await Promise.allSettled(jobs);
    const data={ticks,daily,yield:treasury};
    try{storage?.setItem(REFERENCE_KEY,JSON.stringify(data));}catch{}
    return {...data,liveSymbols};
  })().finally(()=>{pending=null});
  return pending;
}
export function quoteReference(snap,symbol,now=Date.now()){
  const q=snap?.ticks?.[symbol];
  if(!q||q.symbol!==symbol||!positive(q.price)||!validTime(q.time,now))return null;
  const direct=validTime(q.fetchedAt,now)&&now-q.fetchedAt<=QUOTE_TTL&&snap.liveSymbols?.includes(symbol);
  const fresh=!q.stale&&q.marketState==='open'&&q.quoteAgeSeconds<=90&&now-q.time<=QUOTE_TTL;
  const state=q.marketState==='closed'&&direct?'Pasar tutup':fresh&&direct?'Live indikatif':fresh?'Cache':'Harga terakhir';
  const d=snap?.daily?.[symbol];
  const daily=fresh&&direct&&d&&d.symbol===symbol&&d.day===new Date(q.time).toISOString().slice(0,10)&&d.day===new Date(now).toISOString().slice(0,10)&&
    validTime(d.fetchedAt,now)&&now-d.fetchedAt<=D1_TTL&&Number.isFinite(d.changePct)?d:null;
  return {...q,state,daily};
}
export function yieldReference(snap,now=Date.now()){
  const y=snap?.yield;
  return y&&typeof y.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(y.day)&&y.day<=new Date(now).toISOString().slice(0,10)&&typeof y.value==='number'&&Number.isFinite(y.value)?y:null;
}
export function referenceHome(snap,now=Date.now()){
  const d=quoteReference(snap,'DXY',now),y=yieldReference(snap,now);
  const parts=[];
  if(d)parts.push('DXY '+d.price.toFixed(2)+' · '+d.state);
  if(y)parts.push('10Y '+y.value.toFixed(2)+'% · '+y.day);
  if(!parts.length){const gold=quoteReference(snap,'XAUUSD',now);if(gold)parts.push('Gold '+gold.price.toFixed(2)+' · '+gold.state);}
  return {label:parts.length?'Data makro referensi':'Data makro belum tersedia',tone:'is-muted',sub:parts.join(' · ')||'Ketuk untuk buka Kompas'};
}
export {cleanTick,cleanDaily,cleanYield};
