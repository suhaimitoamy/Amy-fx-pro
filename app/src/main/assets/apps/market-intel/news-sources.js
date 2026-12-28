// Display-only, independent news sources. Do not feed translations or localised
// headlines into calendar, notifications, market context or trading logic.
import {normalizeBiquoteNews} from '../shared/biquote-intel.js';

export const SM_NEWS_LINK = 'https://t.me/s/SM_News_24h';
export const SM_NEWS_CHANNEL = 'https://t.me/SM_News_24h';
export const ID_NEWS_KEY = 'amyfx.news.biquote.id.v1';
const TTL=5*60*1000;
let pending=null,lastAttempt=0;
const read=(storage,key)=>{try{return JSON.parse(storage?.getItem(key)||'null');}catch{return null;}};
const write=(storage,key,value)=>{try{storage?.setItem(key,JSON.stringify(value));}catch{}};

export function articleIdentity(item) {
  // Conservative: same source, publisher, URL, timestamp and original title.
  // An amended headline or a distinct publisher remains visible.
  return JSON.stringify([item.source||'unknown',item.publisher||'',item.link||'',item.time||'',item.textOriginal||item.text||'']);
}
export function mergeNewsItems(...feeds) {
  const dedup=new Map();
  for(const item of feeds.flat()) {
    if(!item||!Number.isFinite(Date.parse(item.time)))continue;
    const key=articleIdentity(item),old=dedup.get(key);
    if(!old||(!old.language&&item.language))dedup.set(key,item);
  }
  return [...dedup.values()].sort((a,b)=>Date.parse(b.time)-Date.parse(a.time));
}
function validIdRecord(raw,now){
  if(raw?.source!=='biquote' || raw.edition!=='id-ID' || !Array.isArray(raw.items) || !Number.isFinite(raw.fetchedAt) || raw.fetchedAt>now)return null;
  const items=raw.items.filter(item=>{
    if(!item||item.source!=='biquote'||typeof item.id!=='string'||typeof item.textOriginal!=='string'||!item.textOriginal.trim()||item.textOriginal.length>300||!Number.isFinite(Date.parse(item.time)))return false;
    try{const url=new URL(item.link);return url.protocol==='https:'&&!url.username&&!url.password;}catch{return false;}
  }).slice(0,100);
  return {...raw,items};
}
export function readIndonesianNews(storage=globalThis.localStorage,now=Date.now()){
  return validIdRecord(read(storage,ID_NEWS_KEY),now);
}
export async function loadIndonesianNews({storage=globalThis.localStorage,fetcher=globalThis.fetch,now=Date.now(),force=false}={}){
  const prior=readIndonesianNews(storage,now);
  if(!force&&prior&&now-prior.fetchedAt<TTL)return {...prior,state:'ready'};
  if(pending)return pending;
  if(lastAttempt&&now>=lastAttempt&&now-lastAttempt<TTL)return {...(prior||{items:[],fetchedAt:0}),state:'failed'};
  lastAttempt=now;
  pending=(async()=>{
    try{
      // Public, documented editions. No private proxy, translation server or Telegram requests.
      const paths=['/api/news/market?symbol=XAUUSD&language=id&country=ID&maxResults=50','/api/news/market?language=id&country=ID&maxResults=50'];
      const feeds=await Promise.allSettled(paths.map(async path=>{
        const response=await fetcher('https://biquote.io'+path,{cache:'no-store',signal:AbortSignal.timeout(12000)});
        if(!response.ok)throw Error('Berita HTTP '+response.status);
        // Keep only returned headline links, never copy descriptions or full article text.
        return normalizeBiquoteNews(await response.json(),now,'id-ID').map(item=>({...item,id:'edition-id-'+item.id+'-'+encodeURIComponent(item.publisher||'')}));
      }));
      const good=feeds.filter(result=>result.status==='fulfilled'),items=mergeNewsItems(...good.map(result=>result.value)).slice(0,100);
      if(!items.length)throw Error('Edisi Indonesia kosong');
      const partial=good.length!==paths.length;
      const result={source:'biquote',edition:'id-ID',items:partial?mergeNewsItems(items,prior?.items||[]).slice(0,100):items,fetchedAt:now,partial};
      write(storage,ID_NEWS_KEY,result);
      return {...result,state:'ready'};
    }catch{return {...(prior||{source:'biquote',edition:'id-ID',items:[],fetchedAt:0}),state:'failed'};}
  })().finally(()=>{pending=null;});
  return pending;
}
export function resetIndonesianNewsForTests(){pending=null;lastAttempt=0;}
