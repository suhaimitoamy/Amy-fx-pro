import { calendarRows, mergeReleases, dayKey, dayLabel, wita } from './apps/market-intel/intel-model.js';

export const CACHE_KEY = 'amy_economic_calendar_v1';
const MAX_AGE = 15 * 60_000;
let pending = null, lastAttempt = 0;
export function calendarUrl(host = '') {
  return /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host) ? '/api/calendar' : 'https://amy-fx.vercel.app/api/calendar';
}
function normalized(raw) {
  const rows = Array.isArray(raw) ? raw : raw?.events;
  if (!Array.isArray(rows)) return null;
  return calendarRows(rows.filter(r => r && r.source !== 'telegram_news_feed' && r.actualSource !== 'news_feed' &&
    typeof r.date === 'string' && /(?:Z|[+-]\d{2}:?\d{2})$/i.test(r.date)));
}
export function readCalendar(storage) {
  try {
    const raw = JSON.parse(storage.getItem(CACHE_KEY) || 'null');
    const rows = normalized(raw);
    if (!rows) return null;
    return { events: rows, fetchedAt: Number(raw.savedAt || raw._fetchedAt || 0) };
  } catch (_) { return null; }
}
export function describeAgenda(cache, now = Date.now(), state = 'ready') {
  const relevant = (cache?.events || []).filter(e => e.country === 'USD' && e.impact === 'high');
  const lock = relevant.find(e => {const diff=Date.parse(e.date)-now; return diff >= -30*60_000 && diff <= 30*60_000;});
  const next = relevant.find(e => Date.parse(e.date) >= now);
  const event = lock || next;
  const stale = cache && (!cache.fetchedAt || now-cache.fetchedAt >= MAX_AGE);
  if (!event) return {title:stale?'Data kalender belum diperbarui':state==='loading'?'Memuat kalender…':state==='failed'?'Kalender tidak tersedia':'Belum ada agenda penting dalam data tersedia',detail:'',day:null,lock:false};
  const ts=Date.parse(event.date);
  const mins=Math.max(0,Math.ceil((ts-now)/60_000));
  const eta=mins>=1440? `${Math.floor(mins/1440)} hari lagi`:mins>=60?`${Math.floor(mins/60)}j ${mins%60}m lagi`:`${mins}m lagi`;
  return {title:`${lock?'News Lock · ':''}USD · ${event.title}`,detail:`${dayLabel(ts)} · ${wita(ts)} WITA · ${stale?'Data belum diperbarui':lock?'Dampak tinggi':`Dampak tinggi · ${eta}`}`,day:dayKey(ts),lock:Boolean(lock)};
}
export async function refreshCalendar(storage, hostname, fetcher=fetch, now=Date.now()) {
  const cached=readCalendar(storage);
  if(cached && now-cached.fetchedAt<MAX_AGE && cached.fetchedAt>0) return {cache:cached,state:'ready'};
  if(pending)return pending;
  if(now-lastAttempt<60_000 && lastAttempt>0)return {cache:cached,state:'failed'};
  lastAttempt=now;
  pending=(async()=>{
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),7000);
    try {
      const response=await fetcher(calendarUrl(hostname),{signal:ctrl.signal,cache:'no-store'});
      if(!response.ok)throw new Error('Calendar unavailable');
      const raw=await response.json(), rows=normalized(raw);
      if(!rows || (Array.isArray(raw?.events??raw) && (raw?.events??raw).length>0 && !rows.length)) throw new Error('No verified schedule');
      const events=mergeReleases(cached?.events||[],rows,now);
      const record={events,savedAt:now,_fetchedAt:now};
      try{storage.setItem(CACHE_KEY,JSON.stringify(record));}catch(_){}
      return {cache:{events,fetchedAt:now},state:'ready'};
    } catch(_) {return {cache:cached,state:'failed'};}
    finally {clearTimeout(timer);}
  })().finally(()=>{pending=null;});
  return pending;
}
