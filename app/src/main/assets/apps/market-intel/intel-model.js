import { evaluateMappingNewsLock } from '../mapping/js/engine/cockpit-bridge-helpers.js';

const MINUTE = 60000;
const clock = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Makassar', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const day = new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Makassar', day: 'numeric', month: 'short' });
export const wita = ms => Number.isFinite(ms) ? clock.format(ms) : '—';
export const dayLabel = ms => Number.isFinite(ms) ? day.format(ms) : 'Tanpa tanggal';
export const dayKey = ms => Math.floor((ms + 480 * MINUTE) / 86400000);
export const startOfDay = key => key * 86400000 - 480 * MINUTE;

const glossary = [
  [/\b(?:indeks harga|pengeluaran) konsumsi pribadi inti\b/gi, 'Core PCE'],
  [/\bindeks harga produsen inti\b/gi, 'Core PPI'],
  [/\b(?:inti )?belanja konsumsi pribadi inti\b/gi, 'Core PCE'],
  [/\b(?:indeks harga konsumen|IHK)(?: AS)? inti\b/gi, 'Core CPI'],
  [/\b(?:inflasi )?(CPI|PCE|PPI|retail sales|durable goods orders)(?: AS)? inti\b/gi, (_, term) => 'Core ' + (term.length === 3 ? term.toUpperCase() : term)],
  [/\b(?:inti|core) (cpi|pce|ppi)\b/gi, (_, term) => 'Core ' + term.toUpperCase()],
  [/\b(?:indeks harga konsumen|IHK)\b/gi, 'CPI'],
  [/\bindeks harga produsen\b/gi, 'PPI'],
  [/\b(?:tingkat |suku )?bunga (?:dana fed|federal funds)\b/gi, 'Fed Funds Rate'],
  [/\b(?:penggajian|tenaga kerja|lapangan kerja) non[- ]?pertanian\b/gi, 'Non-Farm Payrolls'],
  [/\bklaim (?:awal )?(?:tunjangan )?pengangguran (?:awal|pertama)\b/gi, 'Initial Jobless Claims'],
  [/\bklaim awal (?:tunjangan )?pengangguran\b/gi, 'Initial Jobless Claims'],
  [/\bklaim (?:tunjangan )?pengangguran\b/gi, 'Jobless Claims'],
  [/\btingkat pengangguran\b/gi, 'Unemployment Rate'],
  [/\bpenjualan (?:eceran|ritel) inti\b/gi, 'Core Retail Sales'],
  [/\bpenjualan (?:eceran|ritel)\b/gi, 'Retail Sales'],
  [/\b(?:pdb|produk domestik bruto)\b/gi, 'GDP'],
  [/\b(?:imbal hasil|yield) treasury (?:AS )?10 tahun\b/gi, 'US 10Y Treasury Yield']
];
export function terms(value) {
  return glossary.reduce((s, [pattern, label]) => s.replace(pattern, label), String(value ?? '')).trim();
}

export function sourceLink(value) {
  return typeof value === 'string' && /^https:\/\/(?:t\.me|telegram\.me)\/SM_News_24h\/\d+$/i.test(value || '') ? value : '';
}

const topics = [
  ['CPI', /\bCPI\b|consumer price index/i], ['PPI', /\bPPI\b|producer price index/i],
  ['PCE', /\bPCE\b|personal consumption expenditures/i],
  ['NFP', /\bNFP\b|non[- ]?farm (?:employment change|payrolls?)/i],
  ['Jobless Claims', /(?:jobless|unemployment) claims/i], ['Unemployment Rate', /unemployment rate/i],
  ['Retail Sales', /retail sales/i], ['GDP', /\bGDP\b/i], ['FOMC', /\bFOMC\b|fed(?:eral)? funds rate/i]
];

export function topic(text) {
  return topics.find(([, pattern]) => pattern.test(terms(text)))?.[0] || '';
}

export function related(ev, news) {
  const tag = topic(ev.title);
  if (ev.country !== 'USD' || !tag) return [];
  return news.filter(item => {
    const ms = Date.parse(item.time);
    const text = item.textOriginal || item.text;
    return !/\b(?:EUR|GBP|JPY|CAD|AUD|UK|Eurozone|China|Japan|Germany|Canada)\b/i.test(text) &&
      Math.abs(ms - Date.parse(ev.date)) < 86400000 && topic(text) === tag &&
      /\bcore\b/i.test(ev.title) === /\bcore\b/i.test(text) &&
      ![/\bm[/o]m\b/i, /\by[/o]y\b/i, /\bq[/o]q\b/i].some(rx => rx.test(text) && !rx.test(ev.title));
  });
}

export function preliminary(ev, items, now) {
  const ts = Date.parse(ev.date);
  if (ev.actual || now < ts || !Number.isFinite(ts)) return null;
  for (const item of related(ev, items)) {
    const time = Date.parse(item.time);
    if (time < ts || time > Math.min(now, ts + 45 * MINUTE)) continue;
    const text = item.textOriginal || item.text;
    const period = ev.title.match(/\b([myq])\/\1\b/i);
    if (period && !new RegExp(period[1] + '[/o]' + period[1], 'i').test(text)) continue;
    if ((text.match(/\bactual\b/gi) || []).length !== 1 || topics.filter(([, r]) => r.test(text)).length !== 1) continue;
    const number = text.match(/\bactual\s*[:=]?\s*([-+]?\d+(?:[.,]\d+)?\s*[%KMB]?)(?![\d.,a-z])/i);
    if (number && !/^\d{4}$/.test(number[1].trim())) return { value: number[1].trim(), item };
  }
  return null;
}

export function calendarRows(rows) {
  const unique = new Map();
  for (const raw of rows) {
    if (!raw?.title || !raw.date || !Number.isFinite(Date.parse(raw.date))) continue;
    const country = String(raw.country || raw.currency || '').toUpperCase().replace(/^US$/, 'USD');
    const impact = String(raw.impact || '').toLowerCase();
    const ev = { ...raw, title: terms(raw.title), country, impact: /^(high|tinggi|red)$/.test(impact) ? 'high' :
      /^(medium|sedang|orange)$/.test(impact) ? 'medium' : impact };
    ev.id = [Date.parse(ev.date), country, ev.title].join('|');
    for (const key of ['actual', 'forecast', 'previous']) {
      const value = String(ev[key] ?? '').trim();
      ev[key] = /^(?:[-—–]+|n\/a|null|pending)$/i.test(value) ? '' : value;
    }
    if (ev.actualSource === 'news_feed' || ev.source === 'telegram_news_feed') ev.actual = '';
    if (ev.actual || !unique.has(ev.id)) unique.set(ev.id, ev);
  }
  return [...unique.values()].sort((a,b) => Date.parse(a.date) - Date.parse(b.date));
}

export function newsLock(events, now) {
  const state = evaluateMappingNewsLock(events, now);
  const event = events.find(e => e.title === state.title && e.country === 'USD' && e.impact === 'high' &&
    Math.round((Date.parse(e.date) - now) / MINUTE) === state.minsUntil);
  return { ...state, event };
}

export function countdown(date, now) {
  const diff = Math.ceil((Date.parse(date) - now) / 1000);
  if (!(diff > 0)) return 'Menunggu hasil';
  return [Math.floor(diff / 3600), Math.floor(diff / 60) % 60, diff % 60].map(n => String(n).padStart(2, '0')).join(':');
}

export function difference(ev) {
  const read = str => String(str).trim().match(/^([-+]?\d+(?:[.,]\d+)?)\s*([%KMB]?)$/i);
  const a = read(ev.actual), f = read(ev.forecast);
  if (!a || !f || a[2] !== f[2]) return '';
  const diff = +(Number(a[1].replace(',', '.')) - Number(f[1].replace(',', '.'))).toFixed(6);
  if (!diff) return 'Sesuai Forecast';
  return (diff > 0 ? '+' : '') + diff.toLocaleString('id-ID', { maximumFractionDigits: 6 }) +
    (a[2] === '%' ? ' poin persentase' : a[2]) + ' dari Forecast';
}

export function recentQuotes(snap, now) {
  const valid = {};
  const fetched = Date.parse(snap?.updatedAt) || snap?._fetchedAt;
  if (!fetched || now - fetched > 15 * MINUTE || fetched > now + MINUTE) return valid;
  for (const [key, q] of Object.entries(snap.quotes || {})) {
    if (!Number.isFinite(q?.price) || q.price <= 0 || q.prevClose === null) continue;
    if (key === 'us10y' ? !Number.isFinite(q.changeBps) && !(q.prevClose > 0) : !Number.isFinite(q.changePct)) continue;
    if (q.marketTime > now - 30 * MINUTE && q.marketTime <= now + MINUTE) valid[key] = q;
  }
  return valid;
}

export function distinctStories(items) {
  const seen = new Set();
  return items.filter(item => {
    const text = String(item.textOriginal || item.text).replace(/\s+/g, ' ').trim().toLowerCase();
    const key = dayKey(Date.parse(item.time)) + '|' + text;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
