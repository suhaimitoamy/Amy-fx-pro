import {calendarRows, mergeReleases} from '../market-intel/intel-model.js';

export const INTEL_SOURCE = 'biquote';
export const CALENDAR_KEY = 'amy_economic_calendar_v1';
export const NEWS_KEY = 'amyfx.assistant.news.v1';
const BASE = 'https://biquote.io';
const DAY = 86400000, MINUTE = 60000;
const CALENDAR_FRESHNESS_POLICY = 'network-only-v2';
const calendarOffline=()=>globalThis.navigator?.onLine===false;
const COUNTRIES = 'US,EU,GB,JP,CA,AU,NZ,CH,CN';
const currencies = {US:'USD',EU:'EUR',GB:'GBP',JP:'JPY',CA:'CAD',AU:'AUD',NZ:'NZD',CH:'CHF',CN:'CNY'};
let calendarJob=null, newsJob=null, calendarAttempt=0, newsAttempt=0;
let calendarMemory=null, newsMemory=null;
const text=v=>String(v??'').trim();
const bounded=(v,n)=>text(v).slice(0,n);
function storageRead(storage,key){try{return JSON.parse(storage?.getItem(key)||'null');}catch{return null;}}
function storageWrite(storage,key,value){try{storage?.setItem(key,JSON.stringify(value));}catch{}}
export function safeIntelUrl(value){
 try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch{return '';}
}
export function formatBiquoteValue(value,raw){
 if(value===null||value===undefined||value===''||!Number.isFinite(Number(value)))return '';
 const n=Number(value),digits=Math.max(0,Math.min(6,Number.isInteger(raw?.digits)?raw.digits:3));
 const suffix=({thousands:'K',millions:'M',billions:'B',trillions:'T'})[raw?.multiplier]||'';
 const unit=raw?.unit==='percent'?'%':raw?.unit==='basis_points'?'bps':'';
 return n.toFixed(digits)+suffix+unit;
}
export function normalizeBiquoteCalendar(rows,now=Date.now()){
 if(!Array.isArray(rows))throw Error('Kontrak kalender Biquote tidak valid');
 const mapped=rows.flatMap(r=>{
   const date=Date.parse(r?.time), country=currencies[r?.countryCode], title=bounded(r?.name,180);
   if(r?.source!==INTEL_SOURCE||!r.id||!r.eventId||!country||!title||!Number.isFinite(date)||
      !['high','medium','low'].includes(r.importance)||!['exact','date','notime','tentative'].includes(r.timeMode))return [];
   const fmt=v=>formatBiquoteValue(v,r);
   return [{title,date:new Date(date).toISOString(),dateIso:new Date(date).toISOString(),timestampMs:date,
     country,currency:country,impact:r.importance,actual:date<=now?fmt(r.actual):'',forecast:fmt(r.forecast),previous:fmt(r.previous),
     revisedPrevious:fmt(r.revisedPrevious),providerRevision:Number.isInteger(r.revision)?r.revision:null,
     type:r.type,timeMode:r.timeMode,providerReleaseId:String(r.id),providerEventId:String(r.eventId),period:r.period||null,
     unit:r.unit||null,multiplier:r.multiplier||null,source:INTEL_SOURCE,sourceUrl:safeIntelUrl(r.sourceUrl)}];
 });
 if(rows.length&&!mapped.length)throw Error('Tidak ada row kalender valid');
 return calendarRows(mapped);
}
export function calendarEndpoint(now=Date.now()){
 const start=Math.floor(now/DAY)*DAY-7*DAY,end=Math.floor(now/DAY)*DAY+8*DAY;
 const p=new URLSearchParams({from:new Date(start).toISOString(),to:new Date(end).toISOString(),countries:COUNTRIES,importance:'medium',limit:'500'});
 return BASE+'/api/calendar?'+p;
}
export function readBiquoteCalendar(storage=globalThis.localStorage){
 const saved=storageRead(storage,CALENDAR_KEY);
 const r=saved?.source===INTEL_SOURCE&&Array.isArray(saved.events)?saved:null;
 return !calendarMemory||r&&(r.fetchedAt>calendarMemory.fetchedAt||
    r.fetchedAt===calendarMemory.fetchedAt&&Number(r.lastFetchFailedAt||0)>Number(calendarMemory.lastFetchFailedAt||0))?r:calendarMemory;
}
function calendarTTL(record,now){
 return record?.events?.some(e=>e.country==='USD'&&e.impact==='high'&&e.timeMode==='exact'&&Math.abs(Date.parse(e.date)-now)<=30*MINUTE)?MINUTE:15*MINUTE;
}
export function calendarVerified(record,now=Date.now(),maxAge=60*MINUTE){
 return !calendarOffline()&&record?.source===INTEL_SOURCE&&record.calendarFreshnessPolicy===CALENDAR_FRESHNESS_POLICY&&
    Number.isFinite(record.fetchedAt)&&record.fetchedAt>0&&now-record.fetchedAt>=0&&now-record.fetchedAt<maxAge&&
    !(record.lastFetchFailedAt>=record.fetchedAt)&&record.coverageStart<=now&&record.coverageEnd>now;
}
function failedCalendar(prior,storage,now){
 if(prior){
   calendarMemory={...prior,lastFetchFailedAt:now};storageWrite(storage,CALENDAR_KEY,calendarMemory);
   return {...calendarMemory,state:'failed'};
 }
 return {events:[],source:INTEL_SOURCE,fetchedAt:0,state:'failed'};
}
export async function loadBiquoteCalendar({storage=globalThis.localStorage,fetcher=globalThis.fetch,now=Date.now(),force=false}={}){
 const prior=readBiquoteCalendar(storage);
 if(calendarOffline()){calendarAttempt=0;return failedCalendar(prior,storage,now);}
 if(!force&&calendarVerified(prior,now,calendarTTL(prior,now)))return {...prior,state:'ready'};
 if(calendarJob)return calendarJob;
 if(calendarAttempt&&now>=calendarAttempt&&now-calendarAttempt<MINUTE)return prior?{...prior,state:calendarVerified(prior,now,calendarTTL(prior,now))?'ready':'failed'}:{events:[],source:INTEL_SOURCE,state:'failed',fetchedAt:0};
 calendarAttempt=now;
 calendarJob=(async()=>{
   try{
     const response=await fetcher(calendarEndpoint(now),{signal:AbortSignal.timeout(12000),cache:'no-store'});
     if(!response.ok)throw Error('Kalender HTTP '+response.status);
     const raw=await response.json(),rows=normalizeBiquoteCalendar(raw,now);
     if(calendarOffline())throw Error('Kalender offline');
     if(raw.length>=500)throw Error('Cakupan kalender terpotong');
     const start=Math.floor(now/DAY)*DAY-7*DAY,end=Math.floor(now/DAY)*DAY+8*DAY;
     // Preserve actual release history; drop disappeared unpublished/rescheduled events within refreshed range.
     const kept=(prior?.events||[]).filter(e=>e.actual||Date.parse(e.date)<start);
     const events=mergeReleases(kept,rows,now);
     const record={source:INTEL_SOURCE,calendarFreshnessPolicy:CALENDAR_FRESHNESS_POLICY,coverageStart:start,coverageEnd:end,events,fetchedAt:now,savedAt:now,_fetchedAt:now};
     calendarMemory=record;storageWrite(storage,CALENDAR_KEY,record);return {...record,state:'ready'};
   }catch{return failedCalendar(prior,storage,now);}
 })().finally(()=>{calendarJob=null;});
 return calendarJob;
}
export function exactCalendarEvents(record,now=Date.now(),maxAge=60*MINUTE){
 if(!calendarVerified(record,now,maxAge))return [];
 const events=record.events||[];
 // A tentative USD high-impact release on today's local date is not evidence that risk is absent.
 if(events.some(e=>e.country==='USD'&&e.impact==='high'&&e.timeMode!=='exact'&&Math.floor((Date.parse(e.date)+8*3600000)/DAY)===Math.floor((now+8*3600000)/DAY)))return [];
 return events.filter(e=>e.source===INTEL_SOURCE&&e.timeMode==='exact'&&e.type!=='holiday');
}
function storyId(value){
 let h=2166136261;
 for(const c of value){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}
 return 'biq-'+(h>>>0).toString(36);
}
export function normalizeBiquoteNews(rows,now=Date.now(),edition=''){
 if(!Array.isArray(rows))throw Error('Kontrak berita Biquote tidak valid');
 const items=rows.flatMap(r=>{
   const time=Date.parse(r?.publishedDate),headline=bounded(r?.title,300),link=safeIntelUrl(r?.url);
   if(!headline||!link||!Number.isFinite(time)||time>now+MINUTE||/hacker news/i.test(text(r.publisher)))return [];
   const iso=new Date(time).toISOString();
   return [{id:storyId(link+'|'+iso+'|'+headline),title:headline,text:headline,textOriginal:headline,source:INTEL_SOURCE,publisher:bounded(r.publisher,100),language:/^[a-z]{2,3}(?:-[a-z0-9]+)*$/i.test(String(r.language||''))?String(r.language).split('-')[0].toLowerCase():'',edition:['en-US','id-ID'].includes(edition)?edition:'',time:iso,link,impact:'',provenance:{source:INTEL_SOURCE,link}}];
 });
 if(rows.length&&!items.length)throw Error('Berita Biquote tidak tersedia');
 return [...new Map(items.map(e=>[e.id,e])).values()].sort((a,b)=>Date.parse(b.time)-Date.parse(a.time));
}
export function readBiquoteNews(storage=globalThis.localStorage){
 const saved=storageRead(storage,NEWS_KEY);
 const r=saved?.source===INTEL_SOURCE&&Array.isArray(saved.items)?saved:null;
 return !newsMemory||r?.fetchedAt>newsMemory.fetchedAt?r:newsMemory;
}
export async function loadBiquoteNews({storage=globalThis.localStorage,fetcher=globalThis.fetch,now=Date.now(),force=false}={}){
 const prior=readBiquoteNews(storage);
 if(!force&&prior?.fetchedAt&&now-prior.fetchedAt>=0&&now-prior.fetchedAt<MINUTE)return {...prior,news:prior.items,state:'ready'};
 if(newsJob)return newsJob;
 if(newsAttempt&&now>=newsAttempt&&now-newsAttempt<MINUTE)return prior?{...prior,news:prior.items,state:'failed'}:{items:[],news:[],source:INTEL_SOURCE,state:'failed'};
 newsAttempt=now;
 newsJob=(async()=>{
   try{
     const paths=['/api/news/market?symbol=XAUUSD&language=en&country=US&maxResults=50','/api/news/market?language=en&country=US&maxResults=50'];
     const feeds=await Promise.allSettled(paths.map(async path=>{
       const response=await fetcher(BASE+path,{cache:'no-store',signal:AbortSignal.timeout(12000)});
       if(!response.ok)throw Error('Berita HTTP '+response.status);
       return normalizeBiquoteNews(await response.json(),now,'en-US');
     }));
     const good=feeds.filter(f=>f.status==='fulfilled'),items=[...new Map(good.flatMap(f=>f.value).map(item=>[item.id,item])).values()].sort((a,b)=>Date.parse(b.time)-Date.parse(a.time)).slice(0,100);
     if(!items.length)throw Error('Berita kosong');
     const r={source:INTEL_SOURCE,updated:new Date(now).toISOString(),fetchedAt:now,items,partial:good.length!==paths.length};
     newsMemory=r;storageWrite(storage,NEWS_KEY,r);return {...r,news:items,state:'ready'};
   }catch{return prior?{...prior,news:prior.items,state:'failed'}:{items:[],news:[],source:INTEL_SOURCE,state:'failed'};}
 })().finally(()=>{newsJob=null;});
 return newsJob;
}
export function resetBiquoteIntelForTests(){calendarMemory=null;newsMemory=null;calendarAttempt=0;newsAttempt=0;}
