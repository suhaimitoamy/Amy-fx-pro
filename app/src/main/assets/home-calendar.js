import { dayKey, dayLabel, wita } from './apps/market-intel/intel-model.js';
import { calendarEndpoint, loadBiquoteCalendar, readBiquoteCalendar, calendarVerified } from './apps/shared/biquote-intel.js';

export const CACHE_KEY = 'amy_economic_calendar_v1';
const MAX_AGE = 15 * 60_000;
export function calendarUrl(_host = '', now = Date.now()) { return calendarEndpoint(now); }
export function readCalendar(storage) { return readBiquoteCalendar(storage); }
export function describeAgenda(cache, now = Date.now(), state = 'ready') {
  const relevant = (cache?.events || []).filter(e => e.country === 'USD' && e.impact === 'high' && e.timeMode==='exact' && e.type!=='holiday');
  const verified=state==='ready'&&calendarVerified(cache,now,MAX_AGE);
  const lock = verified&&relevant.find(e => {const diff=Date.parse(e.date)-now; return diff >= -30*60_000 && diff <= 30*60_000;});
  const next = relevant.find(e => Date.parse(e.date) >= now);
  const event = lock || next;
  const stale = cache && !verified;
  if (!event) return {title:stale?'Data kalender belum diperbarui':state==='loading'?'Memuat kalender…':state==='failed'?'Kalender tidak tersedia':'Belum ada agenda penting dalam data tersedia',detail:'',day:null,lock:false};
  const ts=Date.parse(event.date);
  const mins=Math.max(0,Math.ceil((ts-now)/60_000));
  const eta=mins>=1440? `${Math.floor(mins/1440)} hari lagi`:mins>=60?`${Math.floor(mins/60)}j ${mins%60}m lagi`:`${mins}m lagi`;
  return {title:`${lock?'News Lock · ':''}USD · ${event.title}`,detail:`${dayLabel(ts)} · ${wita(ts)} WITA · ${stale?'Data belum diperbarui':lock?'Dampak tinggi':`Dampak tinggi · ${eta}`}`,day:dayKey(ts),lock:Boolean(lock)};
}
export async function refreshCalendar(storage, hostname, fetcher=fetch, now=Date.now()) {
  const result=await loadBiquoteCalendar({storage,fetcher,now});
  return {cache:result.fetchedAt?result:null,state:result.state};
}
