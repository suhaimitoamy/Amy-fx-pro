function resolveApiBase() {
  const host = typeof location !== 'undefined' ? String(location.hostname || '') : '';
  const isLocal = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host);
  return isLocal ? '/api' : 'https://amy-fx.vercel.app/api';
}
const API_BASE = resolveApiBase();
const REFRESH_INTERVAL = 60 * 1000;

// ─── State ───────────────────────────────────────────────
let currentTab = 'news';
let pendingNewsId = '';
let newsFetchSequence = 0;
let isCalendarLive = false;
let latestNewsItems = [];
let currentNewsFilter = 'gold';
let currentNewsSource = 'sm';
let newsSources, translationTools, newsTranslator, newsObserver;
let localizedNewsItems=[], localizedNewsQueued=null, localizedNewsAt=0, localizedNewsOnline=false,localizedNewsPartial=false;
let smNewsItems=[], smNewsAt=0, smNewsOnline=false, smNewsState='idle', smNewsCheckedAt=0;
let translationMessage='', biquoteNewsStatus='', newsSystemNotice='';
const NEWS_EDITION_REFRESH = 5 * 60 * 1000;
const SM_NEWS_CACHE_KEY = 'amyfx.news.sm.v1';
let calendarEvents = [];
let currentCalendarFilter = 'gold';

const CALENDAR_CACHE_KEY = 'amy_economic_calendar_v1';
const RELEASE_CACHE_KEY = 'amy.market.release_history.v1';
const NEWS_CACHE_KEY = 'amyfx.assistant.news.v1';
let macroProvider;

// ─── Shared Helpers ──────────────────────────────────────
function newsId(item) {
  return String(item?.id || `${item?.time || ''}:${item?.textOriginal || item?.text || ''}`);
}

function newsTargetUrl(id) {
  return `file:///android_asset/apps/market-intel/index.html#news=${encodeURIComponent(id)}`;
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : _;
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : _;
    })
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ');
}

function cleanNewsContent(value) {
  return decodeHtmlEntities(value)
    .replace(/\r\n?/g, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\u200b|\u200c|\u200d|\ufeff/g, '')
    .replace(/https?:\/\/(?:t\.me|telegram\.me|telegram\.dog)\/\S+/gi, '')
    .replace(/Please open Telegram to view this post/gi, '')
    .replace(/VIEW IN TELEGRAM/gi, '')
    .replace(/Buka Telegram untuk melihat postingan ini/gi, '')
    .replace(/LIHAT DI TELEGRAM/gi, '')
    .replace(/@?SM[\s_-]*News[\s_-]*(?:24h?|24[\s_-]*jam)?/gi, '')
    .replace(/Follow\s+For\s+Real-Time\s+Company\s+Profit\s+Reports!?/gi, '')
    .replace(/Ikuti\s+Untuk\s+Laporan\s+Laba\s+Perusahaan\s+Real-Time!?/gi, '')
    .replace(/^\s*(?:Updates\s+From|Explore\s+Results\s+On|Info\s+Terbaru\s+dari|Telusuri\s+Hasil\s+Pada)\b.*$/gim, '')
    .replace(/^\s*(?:sumber|source|via)\s*[:·].*$/gim, '')
    .replace(/^\s*[|·]\s*/gm, '')
    .replace(/[_\u2014\u2013\-]{5,}/g, '')
    .replace(/(?:[\u{1F300}-\u{1FAFF}\u2600-\u27BF]\s*\d+\s*)+$/gmu, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function isStockNoise(textLower) {
  return (
    textLower.includes('earnings report') ||
    textLower.includes('laporan laba') ||
    textLower.includes('eps |') ||
    textLower.includes('market cap:') ||
    textLower.includes('min left for the new york session') ||
    textLower.includes('menit lagi menjelang sesi new york') ||
    textLower.includes('us30 companies') ||
    textLower.includes('perusahaan us30') ||
    textLower.includes('usnas100') ||
    /\bipo\b/i.test(textLower)
  );
}

const GOLD_CORE_KEYWORDS = [
  'gold', 'xau', 'emas', 'bullion', 'fed', 'fomc', 'powell', 'warsh',
  'inflation', 'inflasi', 'cpi', 'pce', 'ppi', 'treasury', 'yield', 'obligasi',
  'dxy', 'dollar', 'dolar', 'nfp', 'payroll', 'jobless', 'unemployment', 'klaim pengangguran',
  'war', 'wars', 'perang', 'geopolit', 'iran', 'israel', 'hormuz', 'russia', 'rusia', 'ukraine', 'ukraina',
  'putin', 'gencatan senjata', 'ceasefire', 'nuklir', 'nuclear', 'serangan', 'attack', 'attacks', 'strike', 'strikes',
  'rudal', 'missile', 'missiles', 'safe haven', 'central bank', 'bank sentral', 'suku bunga', 'interest rate',
  'rate cut', 'rate hike', 'tariff', 'tariffs', 'tarif', 'sanctions', 'sanksi', 'oil', 'minyak', 'brent', 'opec',
  'gdp', 'pdb', 'retail sales', 'pmi', 'recession', 'resesi', 'sofr', 'financing rate'
];

function isNewsRelevantForGold(item) {
  if (!item) return false;
  const text = `${item.text || ''} ${item.textOriginal || ''}`.toLowerCase();
  const words = ' ' + text.replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  const hasCoreKeyword = GOLD_CORE_KEYWORDS.some(kw => words.includes(' ' + kw + ' ')) ||
    /\bgeopolit(?:ik|ical|ics)\b/i.test(text);
  if (isStockNoise(text) && !hasCoreKeyword) return false;
  if (hasCoreKeyword) return true;
  if (/\b(?:merry christmas|selamat natal|happy new year|selamat tahun baru|season.s greetings)\b/i.test(text)) return false;
  return item.relevant === true && !isStockNoise(text);
}

function classifyNewsCategory(item) {
  const t = `${item?.text || ''} ${item?.textOriginal || ''}`.toLowerCase();
  if (/\b(fed|fomc|powell|warsh|suku bunga|interest rate|rate cut|rate hike|bank sentral|central bank|sofr|yield|treasury|obligasi)\b/i.test(t)) {
    return { label: 'The Fed & Yield', cls: 'cat-fed' };
  }
  if (/\b(cpi|pce|ppi|inflasi|inflation|nfp|payroll|jobless|unemployment|klaim|gdp|pdb|retail sales|pmi|philly fed)\b/i.test(t)) {
    return { label: 'Data Makro AS', cls: 'cat-macro' };
  }
  if (/\b(iran|israel|hormuz|russia|rusia|ukraine|ukraina|putin|war|perang|nuklir|nuclear|rudal|missile|ceasefire|gencatan|geopolit|serangan|attack|retaliat|pentagon|crimea|krimea|tariff|tarif|sanksi|sanctions)\b/i.test(t)) {
    return { label: 'Geopolitik', cls: 'cat-geo' };
  }
  if (/\b(oil|minyak|brent|wti|opec|energi|energy)\b/i.test(t)) {
    return { label: 'Energi', cls: 'cat-energy' };
  }
  if (/\b(gold|xau|emas|bullion|dxy|dollar|dolar|safe haven)\b/i.test(t)) {
    return { label: 'Gold & USD', cls: 'cat-gold' };
  }
  return { label: 'Pasar Global', cls: 'cat-global' };
}

function getNewsImpactLevel(item) {
  if (String(item?.impact || '').toLowerCase() === 'high') return 'high';
  const t = `${item?.text || ''} ${item?.textOriginal || ''}`.toLowerCase();
  if (/\b(fomc|powell|cpi|nfp|payroll|pce|ppi|rate cut|rate hike|war|perang|nuklir|nuclear|rudal|missile|hormuz|retaliat|ceasefire|gencatan|recession|resesi|tariff|tarif|sanctions|sanksi)\b/i.test(t)) {
    return 'high';
  }
  return 'medium';
}

function prepareNewsItem(item) {
  const prepared = { ...item, provenance:item.provenance||{source:item.source,id:item.id,link:item.link} };
  prepared.textOriginal = cleanNewsContent(prepared.textOriginal);
  prepared.text = cleanNewsContent(prepared.text) || prepared.textOriginal || 'Berita terbaru XAU/USD.';
  if (['SM_News_24h','telegram'].includes(prepared.source)) prepared.feedText = cleanNewsContent(prepared.feedText ?? prepared.text);
  prepared.impact = getNewsImpactLevel(prepared);
  prepared.relevant = isNewsRelevantForGold(prepared);
  prepared.text = model.terms(prepared.text);
  prepared.link = model.sourceLink(prepared.link,prepared.source);
  return prepared;
}

window.openEvidenceNews = function(id) {
  activateTab('news');
  if (!focusNewsItem(id)) {
    setNewsFilter('all');
    focusNewsItem(id);
  }
};

window.openEvidenceCalendar = function() {
  activateTab('calendar');
};

function readNewsRoute() {
  try {
    const hash = (location.hash || '').replace(/^#/, '');
    const params = new URLSearchParams(hash.includes('=') ? hash : location.search);
    return params.get('news') || '';
  } catch (_) {
    return '';
  }
}
function truncate(text, max) {
  const s = String(text || '');
  return s.length > max ? `${s.slice(0, max)}…` : s;
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);
}

function parseCalendarNumber(str) {
  const match = String(str ?? '').trim().match(/^([-+]?\d+(?:[.,]\d+)?)\s*([%KMB]?)$/i);
  if (!match) return null;
  return Number(match[1].replace(',', '.'));
}

function analyzeMacroEvent(ev) {
  if (!ev) return null;
  const title = String(ev.title || '').trim();
  const fVal = parseCalendarNumber(ev.forecast);
  const pVal = parseCalendarNumber(ev.previous);
  const aVal = parseCalendarNumber(ev.actual);
  const isReleased = aVal !== null;
  const category = /claims/i.test(title) ? 'claims' : /unemployment rate/i.test(title) ? 'labor' :
    /non-?farm|payroll|nfp|\badp\b/i.test(title) ? 'jobs' : /cpi|ppi|pce|inflation/i.test(title) ? 'inflation' : 'other';
  const inverseUsd = category === 'claims' || category === 'labor';
  const value = isReleased ? aVal : fVal;
  const ref = isReleased ? fVal ?? pVal : pVal;
  const delta = value === null || ref === null ? 0 : value - ref;
  const pressure = delta * (inverseUsd ? -1 : 1);
  const bias = !pressure || category === 'other' ? 'NEUTRAL' : pressure > 0 ? 'BEARISH_PRESSURE' : 'BULLISH_BOUNCE';
  const scenarioDesc = category === 'other' || !delta ? '' :
    `${title} ${delta > 0 ? 'di atas' : 'di bawah'} Forecast. Dalam model Kompas, selisih ini ${pressure > 0 ? 'menekan' : 'mendukung'} emas. Bandingkan dengan reaksi DXY dan US 10Y.`;
  return { title, category, bias, scenarioDesc, fVal, pVal, aVal, isReleased, inverseUsd };
}
// ─── Referensi Makro (tanpa skor) ───
async function fetchMacroReference(force=false) {
  if(!macroProvider)return null;
  return macroProvider.loadMacroReference({storage:localStorage,force});
}
function getCachedCalendar() {
  try {
    const raw = localStorage.getItem(CALENDAR_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function saveCalendarToCache(events, fetchedAt = Date.now()) {
  try {
    if (Array.isArray(events) && events.length > 0) {
      const savedAt=Date.now();
      localStorage.setItem(RELEASE_CACHE_KEY,JSON.stringify({savedAt,events}));
      const record=intel?.readBiquoteCalendar(localStorage);
      if(record?.source==='biquote') localStorage.setItem(CALENDAR_CACHE_KEY, JSON.stringify({...record,events,savedAt:fetchedAt,_fetchedAt:fetchedAt}));
    }
  } catch (_) {}
}


const byId = id => document.getElementById(id);
const sheet = document.querySelector('.mi-sheet');
const minute = 60000;
const savedKey = 'amyfx.intel.saved.v1';
const readKey = 'amyfx.intel.read.v1';
const panels = ['news', 'calendar', 'sentiment'];
const scrollOffsets = {};
const inflight = new Map();
const lastAttempt = {};
let model, intel, calendarShare, macro, kompas, selectedDay, today, queued, openSheet, timer;
let calendarShareBusy = false;
let saved = [], read = [], lastSync = 0, calendarAt = 0, newsOnline = false, calendarPending = true;
let showHistory = false, lastLockRow = '';
const sheetTrail = [];
const icons = {
  back: 'M20 12H4m7-7-7 7 7 7', arrow: 'M4 12h16m-7-7 7 7-7 7',
  next: 'm9 5 7 7-7 7', down: 'm5 9 7 7 7-7',
  refresh: 'M20 5v6h-6M4 19v-6h6M4.6 8A8 8 0 0 1 20 11M4 13a8 8 0 0 0 15.4 3',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  lock: 'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM7 10V7a5 5 0 0 1 10 0v3m-5 4v3',
  saved: 'M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5Z', close: 'M5 5l14 14M5 19 19 5',
  calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2',
  sliders: 'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 6a2 2 0 1 1 4 0 2 2 0 1 1-4 0Zm6 6a2 2 0 1 1 4 0 2 2 0 1 1-4 0ZM7 18a2 2 0 1 1 4 0 2 2 0 1 1-4 0Z',
  chart: 'M3 11h3v7H3zM4.5 8v3m0 7v3M10 6h3v8h-3zM11.5 3v3m0 8v3M17 9h3v8h-3zM18.5 6v3m0 8v3',
  external: 'M14 4h6v6M20 4l-9 9m-1-8H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5',
  share: 'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm12 7a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8.5 10.5l7-4M8.5 13.5l7 4',
  diamond: 'm12 3 9 9-9 9-9-9Z'
};
const icon = (name, filled = false) => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
const attr = (action, value = '') => `data-action="${action}" data-value="${escapeHtml(value)}"`;
const empty = text => `<p class="mi-empty">${escapeHtml(text)}</p>`;
const cta = text => `<span class="mi-cta">${text} ${icon('arrow')}</span>`;
const dateLine = date => `${model.dayLabel(Date.parse(date))} · ${model.wita(Date.parse(date))} WITA`;
const artwork = art => `<span aria-hidden="true" class="mi-art ${art}"></span>`;
const labelImpact = ev => ({ high: 'Tinggi', medium: 'Sedang', low: 'Rendah', holiday: 'Libur' }[ev.impact] || 'Lainnya');
const eventById = id => calendarEvents.find(ev => ev.id === id);
const article = id => [...latestNewsItems, ...localizedNewsItems, ...smNewsItems, ...saved].find(item => newsId(item) === id);
const isSaved = id => saved.some(n => newsId(n) === id);

function stored(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch (_) { return null; }
}

function persist(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)); return true; }
  catch (_) { return false; }
}

function syncBadge(ts, live) {
  let syncTone = 'offline';
  let text = 'Offline';
  if (ts && Date.now() - ts > 86400000) {
    text = 'Cache usang';
  } else if (live && ts) {
    syncTone = 'live';
    text = 'Sinkron ' + model.wita(ts);
  } else if (ts) {
    syncTone = 'cache';
    text = 'Cache ' + model.wita(ts);
  } else if (inflight.size) text = 'Memuat…';
  return `<small class="km-sync tone-${escapeHtml(syncTone)}" title="WITA">${text}</small>`;
}

function lockRange(ev) {
  const ts = Date.parse(ev.date);
  return `${model.wita(ts - 30 * minute)} – ${model.wita(ts + 30 * minute)} WITA`;
}

function renderLock() {
  const lock = model.newsLock(isCalendarLive ? calendarEvents : [], Date.now());
  const ev = lock.event;
  let row = '';
  if (ev) {
    const title = lock.locked ? 'News Lock' : 'Menjelang rilis';
    const caption = currentTab !== 'calendar' && lock.minsUntil > 0
      ? `${escapeHtml(model.calendarTitle(ev))} dalam ${lock.minsUntil} menit` : lockRange(ev);
    row = `<button class="mi-lock" ${attr('event', ev.id)}>${icon(lock.locked ? 'lock' : 'clock')}<span><b>${title}</b> · ${caption}${isCalendarLive ? '' : ' · Tentatif'}</span>${icon('next')}</button>`;
  } else if (!isCalendarLive && !calendarPending) {
    row = `<button class="mi-lock" ${attr('agenda')}>${icon('clock')}<span>Jadwal belum terverifikasi</span>${icon('next')}</button>`;
  }
  if (row !== lastLockRow) {
    lastLockRow = row;
    byId('mi-lock').innerHTML = row;
  }
}

function filters(kind, value, options, extra, title) {
  return `<div class="mi-filters">${options.map(([key, name]) =>
    `<button ${attr(kind, key)} aria-pressed="${value === key}">${name}</button>`).join('')}
    <button class="mi-icon" ${attr(extra)} aria-label="${title}" aria-pressed="${value === extra}">${icon(extra, value === extra)}</button></div>`;
}

function resolveCalendarActual(ev, now = Date.now()) {
  return model.calendarActual(ev, latestNewsItems, now);
}

function retainCalendarPreliminary(news = latestNewsItems, now = Date.now()) {
  const retained = model.retainPreliminary(calendarEvents, news, now);
  if (retained === calendarEvents) return;
  calendarEvents = retained;
  saveCalendarToCache(calendarEvents, calendarAt);
}

function calendarRenderRecord() {
  return intel?.readBiquoteCalendar?.(localStorage);
}

function calendarRenderEvent(ev, now, record) {
  return model.calendarDisplayEvent(ev, now, isCalendarLive, record, intel?.calendarVerified);
}

function calendarGrid(ev, now = Date.now(), record = calendarRenderRecord()) {
  ev = calendarRenderEvent(ev, now, record);
  const actual = resolveCalendarActual(ev, now);
  const label = actual.preliminary ? 'Actual <small>(SM News)</small>' : 'Actual';
  const rendered = actual.value ? (actual.preliminary ? escapeHtml(actual.value) : escapeHtml(ev.actual)) : '—';
  const usdResult = actual.preliminary ? '' : model.calendarUsdResult(ev, now, isCalendarLive, record, intel?.calendarVerified);
  return `<span class="mi-grid">
    <span>${label}<strong>${rendered}</strong></span>
    <span>Forecast<strong>${escapeHtml(ev.forecast || '—')}</strong></span>
    <span>Previous<strong>${escapeHtml(ev.previous || '—')}</strong>${ev.revisedPrevious?' <small>Revisi '+escapeHtml(ev.revisedPrevious)+'</small>':''}</span>
  </span>${usdResult ? `<span class="mi-usd-result" title="Perbandingan Actual dengan Forecast, bukan prediksi harga">${escapeHtml(usdResult)}</span>` : ''}`;
}

function missingCalendarActual(ev, now, record) {
  return model.calendarMissingActualLabel(ev, now, isCalendarLive, record, intel?.calendarVerified);
}

function agendaRow(ev, record = calendarRenderRecord()) {
  const now = Date.now();
  ev = calendarRenderEvent(ev, now, record);
  const due = Date.parse(ev.date) <= now;
  const actual = due ? resolveCalendarActual(ev, now) : { value: '', preliminary: false };
  const result = due
    ? actual.value
      ? ' · ' + escapeHtml(actual.value) + (actual.preliminary ? ' (SM News)' : '')
      : ' · ' + escapeHtml(missingCalendarActual(ev, now, record))
    : '';
  return `<button class="mi-row" ${attr('event', ev.id)}><span class="mi-tile">${icon('calendar')}</span>
    <span class="mi-grow"><b>${escapeHtml(model.calendarTitle(ev))}</b><small><i class="mi-dot ${escapeHtml(ev.impact)}"></i>${escapeHtml(ev.country)} · ${labelImpact(ev)}${result}</small>${due ? calendarGrid(ev, now, record) : ''}</span>
    <b>${ev.timeMode&&ev.timeMode!=='exact'?'Tentatif':model.wita(Date.parse(ev.date))}</b>${icon('next')}</button>`;
}

function calendarHero(ev, now, record = calendarRenderRecord()) {
  if (!ev) return '';
  ev = calendarRenderEvent(ev, now, record);
  const ts = Date.parse(ev.date);
  const scheduled = isCalendarLive && ts > now && (!ev.timeMode||ev.timeMode==='exact');
  const actual = resolveCalendarActual(ev, now);
  const wait = !scheduled && !actual.value;
  return `<button class="mi-hero mi-agenda" ${attr('event', ev.id)}>${artwork('watch')}
    <span class="mi-kicker">${escapeHtml(ev.country)} &nbsp;/&nbsp; Dampak ${labelImpact(ev)}${!isCalendarLive?' · Tersimpan':ev.source === 'telegram_news_feed'||ev.timeMode&&ev.timeMode!=='exact' ? ' · Tentatif' : ''}</span>
    <strong class="mi-title">${escapeHtml(model.calendarTitle(ev))}</strong>
    <span class="mi-count"><strong ${scheduled ? `data-count="${ts}"` : ''}>${!isCalendarLive?'Jadwal belum terverifikasi':ev.timeMode&&ev.timeMode!=='exact'?'Jadwal tentatif':scheduled ? model.countdown(ev.date, now) : wait ? escapeHtml(missingCalendarActual(ev, now, record)) : actual.preliminary ? 'Laporan awal · SM News' : 'Dirilis'}</strong>
    <span>${icon('clock')} ${ev.timeMode&&ev.timeMode!=='exact'?'Jam belum pasti':model.wita(ts)+' WITA'}</span></span>
    ${calendarGrid(ev, now, record)}</button>`;
}

function dayTitle(key) {
  return (key === today ? 'Hari ini, ' : key === today + 1 ? 'Besok, ' : key === today - 1 ? 'Kemarin, ' : '') + model.dayLabel(model.startOfDay(key));
}

function renderCalendar() {
  const now = Date.now();
  const type = currentCalendarFilter;
  const record = calendarRenderRecord();
  const filtered = calendarEvents.filter(ev => model.dayKey(Date.parse(ev.date)) === selectedDay &&
    (type === 'all' || (type === 'gold' ? ev.country === 'USD' && ['high','medium'].includes(ev.impact) : ev.impact === type))).map(ev => calendarRenderEvent(ev, now, record));
  filtered.sort((a,b) => (new Date(a.date).getTime() || 0) - (new Date(b.date).getTime() || 0));
  const upcoming = filtered.filter(ev => Date.parse(ev.date) > now);
  const past = filtered.filter(ev => Date.parse(ev.date) <= now);
  const pending = past.slice().reverse().find(ev => (!ev.timeMode||ev.timeMode==='exact') && !ev.actual && now - Date.parse(ev.date) <= 30 * minute && ev.impact === 'high');
  const hero = pending || upcoming.find(ev => ev.country === 'USD' && ev.impact === 'high') || upcoming[0] || past.at(-1);
  const next = calendarEvents.find(ev => model.dayKey(Date.parse(ev.date)) > selectedDay &&
    (type === 'gold' ? ev.country === 'USD' && ['medium','high'].includes(ev.impact) : type === 'all' || type === ev.impact));
  const retry = !isCalendarLive && !calendarPending ? `<div class="mi-warn">${calendarEvents.length ? 'Jadwal tentatif atau tersimpan.' : 'Kalender belum tersedia.'}
    <button type="button" class="cal-retry-btn" onclick="loadCalendar(true)">Coba Lagi</button></div>` : '';
  byId('panel-calendar').innerHTML = `${calendarHero(hero, now, record)}
    <div class="mi-day"><button ${attr('day', selectedDay - 1)} aria-label="Hari sebelumnya">${icon('back')}</button>
    <button ${attr('dates')}>${dayTitle(selectedDay)} ${icon('down')}</button>
    <button ${attr('day', selectedDay + 1)} aria-label="Hari berikutnya">${icon('arrow')}</button></div>
    ${filters('cal-filter', type, [['gold','Fokus Gold'], ['high','Tinggi'], ['all','Semua']], 'sliders', 'Filter dampak')}
    ${retry}<div class="mi-sub"><h2>Agenda ${type === 'gold' ? 'USD' : type === 'medium' ? 'sedang' : 'ekonomi'}</h2>${syncBadge(calendarAt, isCalendarLive)}</div>
    ${upcoming.map(ev => agendaRow(ev, record)).join('') || (!past.length ? empty(calendarPending ? 'Memuat agenda…' : !calendarEvents.length ? 'Coba lagi saat koneksi tersedia.' : 'Tidak ada agenda di filter ini.') : '')}
    ${past.length ? `<details id="mi-past" ${showHistory || !upcoming.length || past.some(ev=>now-Date.parse(ev.date)<86400000) ? 'open' : ''}><summary>Sudah lewat · ${past.length}</summary>${past.slice().reverse().map(ev => agendaRow(ev, record)).join('')}</details>` : ''}
    ${!upcoming.length && next ? `<button class="mi-link" ${attr('day',model.dayKey(Date.parse(next.date)))}>Agenda berikutnya · ${model.dayLabel(Date.parse(next.date))} ${icon('arrow')}</button>` : ''}`;
  byId('mi-past')?.addEventListener('toggle', e => { if (e.target.isConnected) showHistory = e.target.open; });
}
const factorInfo = {
  dxy: ['DXY', 'Indeks dolar', 'Harga tengah bid/ask DXY dari Biquote bersifat indikatif, bukan nilai indeks resmi. Perubahan D1 berasal dari satu seri candle harian UTC dan bukan perubahan tick terhadap penutupan broker.'],
  us10y: ['US 10Y', 'Treasury Yield', 'Referensi yield Treasury 10 tahun dari OFR, berdasarkan observasi harian AS. Ini bukan kutipan intraday; tanggal observasi dapat tertinggal dari hari ini. Satu bp setara 0,01 poin persentase.'],
  vix: ['VIX', 'Volatilitas', 'Sumber VIX yang dapat diverifikasi belum tersedia. Nilai tidak diisi dengan perkiraan dan tidak dihitung.'],
  metals: ['XAU / XAG', 'Gold / Silver', 'Harga tengah bid/ask emas dan perak dari Biquote bersifat indikatif. Persentase D1 yang tersedia merupakan perubahan dalam seri candle UTC, bukan harga penutupan broker yang terverifikasi.']
};
const nyDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' });
function mappingSnapshot() {
  const ctx = window.AmyMarketContext || stored('amyfx.biquote.market-context.v1');
  const age = Date.now() - Number(ctx?.source?.M15) * 1000;
  return ctx?.m15 && ctx.fresh !== false && !ctx.degraded && age >= 0 && age <= 30 * minute ? ctx : null;
}

function computeCompass() {
  const nowMs = Date.now();
  const usd = isCalendarLive ? calendarEvents.filter(ev => ev.country === 'USD' && ev.source !== 'telegram_news_feed') : [];
  const liveCtx = mappingSnapshot();
  const engine = window.AmyKompasEngine;
  const newsLock = model.newsLock(isCalendarLive ? calendarEvents : [], nowMs);
  const state = engine.computeKompasState({
    nowMs, macroQuotes: {}, liveCtx,
    usdTodayEvents: usd.filter(ev => nyDay.format(Date.parse(ev.date)) === nyDay.format(nowMs)),
    usdUpcomingEvents: usd.filter(ev => Date.parse(ev.date) > nowMs),
    goldNews: latestNewsItems.filter(isNewsRelevantForGold), newsLock
  });
  return { ...state, newsLock, hasM15: Boolean(liveCtx) };
}

function macroLabel(k) {
  if (k.isNewsLockWindow && k.nextHighDiffMin > 0) return 'Menunggu rilis';
  if (k.activeFactorCount < 2) return 'Data terbatas';
  return k.score >= 24 ? 'Mendukung emas' : k.score <= -24 ? 'Menekan emas' : 'Campuran';
}

function reasoning(k) {
  const facts = [];
  const [dxy, yield10] = k.factors;
  if (dxy.available) facts.push('DXY ' + (dxy.changePct < 0 ? 'melemah' : dxy.changePct > 0 ? 'menguat' : 'datar'));
  if (yield10.available) facts.push('US 10Y ' + (yield10.changeBps > 0 ? 'naik' : yield10.changeBps < 0 ? 'turun' : 'datar'));
  if (!facts.length && !k.activeFactorCount) return ['dxy','us10y','metals'].some(key=>referenceRows(key).length) ? 'Harga referensi tersedia. Belum cukup bukti untuk skor makro.' : 'Data makro belum tersedia.';
  if (!facts.length) return `${k.activeFactorCount} faktor tersedia.`;
  return facts.join(dxy.direction * yield10.direction < 0 ? ', tetapi ' : ', ') + '.';
}

function effect(direction, available) {
  const tone = direction > 0 ? 'bull' : direction < 0 ? 'bear' : 'flat';
  return `<span class="mi-pill ${available ? tone : 'missing'}">${!available ? 'Belum ada' : direction > 0 ? 'Mendukung' : direction < 0 ? 'Menekan' : 'Netral'}</span>`;
}

function referenceRows(key,now=Date.now()){
  if(!macroProvider)return [];
  if(key==='us10y'){
    const q=macroProvider.yieldReference(macro,now);
    return q?[{label:'US 10Y',value:q.value.toFixed(2)+'%',state:'Referensi harian · '+q.day,source:'U.S. Treasury / OFR',detail:Number.isFinite(q.changeBps)?'Perubahan harian '+(q.changeBps>0?'+':'')+q.changeBps.toFixed(1)+' bp (vs '+q.previousDay+')':'Perubahan harian belum tersedia'}]:[];
  }
  const symbols=key==='dxy'?['DXY']:key==='metals'?['XAUUSD','XAGUSD']:[];
  return symbols.map(symbol=>{
    const q=macroProvider.quoteReference(macro,symbol,now);
    if(!q)return null;
    const label=symbol==='XAUUSD'?'Gold':symbol==='XAGUSD'?'Silver':'DXY indikatif';
    const when=dateLine(new Date(q.time).toISOString());
    const d=q.daily;
    return {label,value:q.price.toFixed(symbol==='XAGUSD'?3:2),state:q.state+' · '+when,source:'Biquote · '+q.source,
      detail:d?'D1 Biquote UTC (referensi) '+(d.changePct>0?'+':'')+d.changePct.toFixed(2)+'% · '+d.day+' vs '+d.prevDay:'Pembanding D1 belum terverifikasi'};
  }).filter(Boolean);
}
function renderCompass() {
  const k = kompas = computeCompass();
  const release = k.primaryReleased;
  const alignment = !k.hasM15 ? 'Belum ada data M15 terbaru' : `Struktur ${k.tech.m15Label}` +
    (k.activeFactorCount >= 2 && Math.abs(k.score) >= 24 && k.tech.m15Dir ? (k.score * k.tech.m15Dir > 0 ? ' · Selaras' : ' · Berlawanan') : '');
  byId('panel-sentiment').innerHTML = `<div class="km-shell" aria-label="KOMPAS MAKRO XAU/USD">
    <button class="mi-hero km-hero" ${attr('basis')}>${artwork('compass')}
      <span class="mi-kicker">Makro emas</span>
      <strong class="mi-title">${macroLabel(k)}</strong>
      <span class="mi-summary">${reasoning(k)}</span>${cta('Lihat dasar penilaian')}</button>
    ${!isCalendarLive ? '<div class="mi-warn">Jadwal kalender belum terverifikasi.</div>' : ''}
    <div class="mi-sub"><h2>Penggerak emas</h2><small class="km-sync tone-cache">Referensi</small></div>
    ${k.factors.map(f => {
      const rows=referenceRows(f.key);
      return `<button class="mi-row mi-factor" ${attr('factor',f.key)}>
      <span class="mi-grow"><b>${factorInfo[f.key][0]}</b><small>${rows.map(r=>escapeHtml(r.label+' '+r.state)).join('<br>')||'Belum tersedia'}</small></span>
      <b>${rows.map(r=>escapeHtml(r.value)).join(' / ')||'—'}</b><span class="mi-pill missing">${rows.length?'Referensi':'Belum ada'}</span>${icon('next')}</button>`;
    }).join('')}
    ${release ? `<button class="mi-row" ${attr('event', release.ev.id)}><span class="mi-grow"><b>${escapeHtml(model.calendarTitle(release.ev))}</b><small>Rilis USD · ${escapeHtml(release.ev.actual)}</small></span>${effect(release.evalRes.direction, true)}${icon('next')}</button>` : ''}
    <a class="mi-map" aria-label="Mapping XAU/USD" href="../mapping/index.html">${icon('chart')}<span class="mi-grow"><b>Mapping M15</b><small>${alignment}</small></span>${cta('Buka chart')}</a>
    </div>`;
}

function sparkline(values) {
  const points = values.filter(Number.isFinite).slice(-10);
  if (points.length < 2) return '';
  const lo = Math.min(...points), hi = Math.max(...points);
  const xy = points.map((v,i) => [5 + i * 290 / (points.length - 1), hi === lo ? 34 : 60 - 52 * (v - lo) / (hi - lo)]);
  return `<svg class="mi-spark" aria-hidden="true" viewBox="0 0 300 68">
    <polyline points="${xy.map(pair => pair.join(',')).join(' ')}" fill="none" stroke="currentColor" stroke-width="1.6"/>
    ${xy.map(([x,y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="currentColor"/>`).join('')}</svg>
    <small>${points.length} titik harga terakhir</small>`;
}

function detailLine(name, value) {
  return `<div class="mi-pair"><span>${escapeHtml(name)}</span><b>${escapeHtml(value)}</b></div>`;
}
const primary = (action, label, id = '', glyph = 'arrow') =>
  `<button class="mi-primary" ${attr(action, id)}>${icon(glyph)} ${escapeHtml(label)}</button>`;

function factorSheet(key) {
  const [name,title,copy]=factorInfo[key];
  const rows=referenceRows(key);
  return `<h3>${title}</h3><p>${name} · Harga referensi, tanpa skor arah.</p>
    ${rows.map(r=>detailLine(r.label,r.value)+detailLine('Status',r.state)+detailLine('Sumber',r.source)+`<p>${escapeHtml(r.detail)}</p>`).join('')||empty('Data belum tersedia.')}
    <h4>Cara membaca</h4><p>${copy}</p>
    <p>Referensi tidak dihitung karena sumber pembanding intraday belum terverifikasi sepenuhnya. Data harian US10Y bukan harga live.</p>
    ${detailLine('Bobot aktif',0)}
    ${primary('compass','Kembali ke Kompas')}`;
}
function basisSheet() {
  const k = kompas;
  return `<h3>${macroLabel(k)}</h3><p>${reasoning(k)}</p>
    ${detailLine('Skor makro', k.activeFactorCount >= 2 ? k.score + ' / 100' : '—')}
    ${detailLine('Faktor aktif', k.activeFactorCount)}
    <h4>Bobot dan pengaruh</h4>
    ${k.factors.map(f => detailLine(factorInfo[f.key][0], f.weight ? `${f.weight} × ${f.direction}` : 'Tidak dihitung')).join('')}
    ${k.primaryReleased ? detailLine(model.calendarTitle(k.primaryReleased.ev), `${k.primaryReleased.ev.impact === 'high' ? 30 : 18} × ${k.primaryReleased.evalRes.direction}`) : ''}
    <p>Harga DXY dan logam hanya referensi indikatif; data US10Y adalah observasi harian. VIX belum tersedia. Tidak ada skor arah sampai setidaknya dua faktor terbukti layak dihitung.</p>
    <p>Satu rilis USD prioritas dari hari perdagangan New York dapat ikut dihitung. Berita dan laporan awal tidak masuk skor.</p>
    ${primary('compass','Kembali ke Kompas')}`;
}

function eventSheet(ev) {
  const now = Date.now(), record = calendarRenderRecord();
  ev = calendarRenderEvent(ev, now, record);
  const ts = Date.parse(ev.date);
  const due = ts <= now;
  const actual = due ? resolveCalendarActual(ev, now) : { value: '', preliminary: false, item: null };
  const released = due && Boolean(actual.value);
  const link = actual.item || model.related(ev, latestNewsItems)[0];
  const lock = ev.country === 'USD' && ev.impact === 'high' && (!ev.timeMode||ev.timeMode==='exact');
  const diff = released ? model.difference({ ...ev, actual: actual.value }) : '';
  const analysis = due && ev.actual && ev.country === 'USD' && ev.forecast ? analyzeMacroEvent(ev) : null;
  const status = released
    ? (actual.preliminary ? `${diff ? diff + ' · ' : ''}Laporan awal SM News` : diff || 'Actual tersedia')
    : due
      ? missingCalendarActual(ev, now, record)
      : ev.timeMode&&ev.timeMode!=='exact'?'Jadwal tentatif':model.countdown(ev.date, now);
  return `<h3>${escapeHtml(model.calendarTitle(ev))}</h3>
    <p>${icon('clock')} ${ev.timeMode&&ev.timeMode!=='exact'?model.dayLabel(ts)+' · Jam belum pasti':dateLine(ev.date)} · Dampak ${labelImpact(ev)}</p>
    <div class="mi-box">${calendarGrid(ev, now, record)}<div class="mi-result" ${due||ev.timeMode&&ev.timeMode!=='exact' ? '' : `data-count="${ts}"`}>${escapeHtml(status)}</div></div>
    ${ev.revisions?.length ? '<p>Actual pertama '+escapeHtml(ev.firstActual)+' · Revisi '+ev.revisions.map(r=>escapeHtml(r.value)+' ('+dateLine(r.at)+')').join(' · ')+'</p>':''}
    ${ev.initialForecast && ev.initialForecast!==ev.forecast?'<p>Forecast awal '+escapeHtml(ev.initialForecast)+'</p>':''}
    ${link ? `<button class="mi-link" ${attr('story', newsId(link))}>Baca berita terkait ${icon('arrow')}</button>` : ''}
    ${analysis?.isReleased && analysis.scenarioDesc && diff && diff !== 'Sesuai Forecast' ? `<h4>Konteks XAU/USD</h4><p>${escapeHtml(model.terms(analysis.scenarioDesc))}</p>` : ''}
    ${lock ? `<div class="mi-lock">${icon('lock')} News Lock · ${lockRange(ev)}</div>` : ''}
    <small>${ev.source === 'biquote' ? 'Kalender ekonomi · Biquote' : ev.source === 'telegram_news_feed' ? 'Jadwal tentatif dari feed berita' : 'Kalender ekonomi tersimpan'}${isCalendarLive ? '' : ' · Belum terverifikasi'}</small>
    ${calendarShare && currentTab === 'calendar' && ev.source === 'biquote' && ev.providerReleaseId ? `
      ${primary('share-calendar','Bagikan agenda',ev.id,'share')}
      <button type="button" class="mi-link" ${attr('copy-calendar',ev.id)}>Salin teks</button>
      <p id="mi-calendar-share-status" role="status">Pilih WhatsApp, grup, lalu tekan Kirim.</p>` : ''}
    ${primary('compass','Buka Kompas','', 'chart')}`;
}

function storySheet(item) {
  const links = calendarEvents.filter(ev => model.related(ev, [item]).length)
    .sort((a,b) => Math.abs(Date.parse(a.date) - Date.parse(item.time)) - Math.abs(Date.parse(b.date) - Date.parse(item.time)));
  const ev = links[0];
  const lines = newsDisplayText(item).split(/\n+/);
  const headline = lines.shift();
  if (headline.length > 115) {
    lines.unshift(headline);
  }
  return `<h3 lang="${newsDisplayLang(item)}">${escapeHtml(headline.length > 115 ? truncate(headline,95) : headline)}</h3><p>${icon('clock')} ${dateLine(item.time)}</p>
    ${lines.map(line => `<p lang="${newsDisplayLang(item)}">${escapeHtml(line)}</p>`).join('')}
    ${newsFallbackBadge(item)}
    ${ev ? primary('event', `${model.calendarTitle(ev)} · ${dateLine(ev.date)}`, ev.id,'calendar') : primary('compass', 'Buka Kompas')}`;
}

function renderSheet(reset = false) {
  if (!openSheet) return;
  const { type, id } = openSheet;
  const content = byId('mi-content');
  const oldScroll = content.scrollTop;
  const opened = content.querySelector('details[open]');
  let title = '', body = '', extra = '';
  if (type === 'story') {
    const item = openSheet.item;
    title = classifyNewsCategory(item).label;
    body = storySheet(item);
    extra = `<button ${attr('bookmark', id)} aria-pressed="${isSaved(id)}" aria-label="Simpan berita">${icon('saved',isSaved(id))}</button>`;
  } else if (type === 'event') {
    const ev = eventById(id);
    title = ev ? 'Rilis ' + ev.country : 'Agenda';
    body = ev ? eventSheet(ev) : empty('Agenda sudah berubah. Periksa kalender terbaru.');
  } else if (type === 'basis' || type === 'factor') {
    title = 'Dasar penilaian';
    body = type === 'basis' ? basisSheet() : factorSheet(id);
  } else if (type === 'search') {
    title = 'Cari di Market Intel';
    body = `<input id="mi-search" type="search" placeholder="Core CPI, DXY, The Fed…" aria-label="Kata kunci" maxlength="100" autocomplete="off" value="${escapeHtml(openSheet.query || '')}"><div id="mi-results"></div>`;
  } else if (type === 'dates') {
    title = 'Pilih hari · WITA';
    body = Array.from({ length: 7 }, (_, index) => {
      const day = selectedDay - 3 + index;
      const count = calendarEvents.filter(e => model.dayKey(Date.parse(e.date)) === day).length;
      return `<button class="mi-row" ${attr('day', day)} aria-pressed="${day === selectedDay}">${dayTitle(day)} <small>${count} agenda</small></button>`;
    }).join('') + primary('day','Kembali ke hari ini',today,'calendar');
  } else if (type === 'news-source-settings' || type === 'news-language-settings') {
    const source = type === 'news-source-settings';
    title = source ? 'Sumber berita' : 'Bahasa berita';
    body = '<div id="news-source-controls" class="mi-news-settings" aria-label="Pengaturan berita">' + sourceControls(source ? 'source' : 'language') + '</div>';
  } else if (type === 'sliders') {
    title = 'Filter kalender';
    body = [['gold','Fokus Gold · USD tinggi dan sedang'],['high','Dampak tinggi'],['medium','Dampak sedang'],['all','Semua agenda']].map(([value, text]) =>
      `<button class="mi-row" ${attr('cal-filter', value)} aria-pressed="${value === currentCalendarFilter}">${text}${icon('next')}</button>`).join('');
  }
  byId('mi-heading').textContent = title;
  byId('mi-extra').innerHTML = extra;
  content.innerHTML = body;
  if (type === 'search') searchItems(openSheet.query || '');
  if (!sheet.open) sheet.showModal();
  if (reset && type === 'search') byId('mi-search').focus();
  if (!reset && opened && content.querySelector('details')) content.querySelector('details').open = true;
  content.scrollTop = reset ? openSheet.scroll || 0 : oldScroll;
}

function searchItems(value) {
  openSheet.query = value;
  const q = model.terms(value).toLowerCase();
  const found = q ? calendarEvents.filter(ev => model.calendarMatchesSearch(ev, q)) : [];
  const feed = q ? combinedNews(saved,latestNewsItems,localizedNewsItems)
    .filter(n => (newsDisplayText(n) + ' ' + n.textOriginal).toLowerCase().includes(q)) : [];
  const factors = Object.entries(factorInfo).filter(([, names]) => q && names.slice(0,2).join(' ').toLowerCase().includes(q));
  byId('mi-results').innerHTML = !q ? empty('Cari berita, agenda ekonomi atau penggerak emas.') :
    factors.map(([key,[name,title]]) => `<button class="mi-row" ${attr('factor',key)}>${name} · ${title}${icon('next')}</button>`).join('') +
    found.map(ev => `<button class="mi-row" ${attr('event',ev.id)}><span>${escapeHtml(model.calendarTitle(ev))}<small>${escapeHtml(ev.country)} · ${dateLine(ev.date)}</small></span>${icon('next')}</button>`).join('') +
    feed.map(n => `<button class="mi-row" ${attr('story',newsId(n))}><span><span lang="${newsDisplayLang(n)}">${escapeHtml(truncate(newsDisplayText(n),105))}</span><small>${dateLine(n.time)} · ${escapeHtml(newsDisplayLanguage(n))} ${newsBrand(n)}</small></span>${icon('next')}</button>`).join('') || empty('Tidak ada hasil.');
}

function showSheet(type, id) {
  const item = type === 'story' ? article(id) : null;
  if (type === 'story' && !item) return;
  if (openSheet) {
    openSheet.scroll = byId('mi-content').scrollTop;
    sheetTrail.push(openSheet);
    if (sheetTrail.length > 8) sheetTrail.shift();
  }
  openSheet = { type, id, item };
  if (item) {
    read = [id, ...read.filter(key => key !== id)].slice(0, 150);
    persist(readKey, read);
    document.querySelectorAll('[data-news-id]').forEach(row => {
      if (row.dataset.newsId === id) row.classList.add('seen');
    });
  }
  if (type === 'factor' || type === 'basis') kompas = computeCompass();
  renderSheet(true);
  if (item) translateVisibleNews(item);
  if (['story','factor','basis'].includes(type)) refresh();
  if (type === 'event' && currentTab === 'calendar') {
    const now = Date.now();
    const near = calendarEvents.some(ev => ev.country === 'USD' && ev.impact === 'high' && ev.timeMode === 'exact' && Math.abs(Date.parse(ev.date) - now) <= 30 * minute);
    if (now - (lastAttempt.calendar || 0) >= (near || !isCalendarLive ? minute : 15 * minute)) loadCalendar();
  }
}

function closeSheet() {
  sheetTrail.length = 0;
  openSheet = null;
  sheet.close();
}

function backSheet() {
  if (!openSheet) return false;
  if (sheetTrail.length) {
    openSheet = sheetTrail.pop();
    renderSheet(true);
  } else closeSheet();
  return true;
}

function focusNewsItem(id) {
  if (!id || !article(id)) return false;
  pendingNewsId = '';
  if(newsSystemNotice==='Berita yang dicari tidak ada dalam 50 berita terakhir.'||newsSystemNotice==='Berita SM News yang dicari tidak ada dalam daftar terbaru.')newsSystemNotice='';
  showSheet('story',id);
  return true;
}

function routeNews() {
  if(location.hash==='#kompas'){pendingNewsId='';activateTab('sentiment');return;}
  const calendarRoute = /^#calendar(?:=(\d+))?$/.exec(location.hash || '');
  if (calendarRoute) {
    pendingNewsId = '';
    const day = calendarRoute[1] ? Number(calendarRoute[1]) : today;
    if(Number.isSafeInteger(day) && day >= today - 35 && day <= today + 370) selectedDay = day;
    activateTab('calendar');
    return;
  }
  pendingNewsId = readNewsRoute();
  if (pendingNewsId) {
    activateTab('news');
    if (focusNewsItem(pendingNewsId)) return;
    if (/^\d+$/.test(pendingNewsId)) {
      const target=pendingNewsId;
      currentNewsSource='sm';
      Promise.resolve(loadSmNews()).then(()=>{if(pendingNewsId===target&&!focusNewsItem(target)&&['ready','empty'].includes(smNewsState)){newsSystemNotice='Berita SM News yang dicari tidak ada dalam daftar terbaru.';pendingNewsId='';renderNews();}});
      return;
    }
    if (inflight.has('news')) inflight.get('news').then(() => { if (pendingNewsId) loadNews(); });
    else loadNews();
  }
}

function setNewsFilter(filter) {
  currentNewsFilter = filter;
  renderNews();
  window.scrollTo(0, 0);
}

function activateTab(tab) {
  if (!panels.includes(tab)) return;
  closeSheet();
  scrollOffsets[currentTab] = window.scrollY;
  currentTab = tab;
  document.querySelectorAll('.mi-tabs button').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.tab === tab)));
  panels.forEach(key => { byId('panel-' + key).hidden = key !== tab; });
  paint();
  window.scrollTo(0, scrollOffsets[tab] || 0);
  refresh();
}

async function handleCalendarShare(id, copy = false) {
  if (!calendarShare || calendarShareBusy || currentTab !== 'calendar' || openSheet?.type !== 'event' || openSheet.id !== id) return;
  const notice = message => {
    const status = byId('mi-calendar-share-status');
    if (status) status.textContent = message;
    if (typeof window.AmyPlatform?.toast === 'function') window.AmyPlatform.toast(message);
    else if (typeof window.Android?.showAppToast === 'function') window.Android.showAppToast(message);
  };
  const text = calendarShare.calendarShareText(eventById(id), intel.readBiquoteCalendar(localStorage), Date.now(), intel.calendarVerified);
  if (!text) { notice('Agenda sudah berubah. Buka kembali kalender.'); return; }
  calendarShareBusy = true;
  try {
    if (copy) {
      notice(await calendarShare.copyCalendarText(text) ? 'Teks disalin. Tempel di WhatsApp.' : 'Gagal menyalin. Coba Bagikan agenda.');
    } else {
      const result = await calendarShare.shareCalendarText(text);
      if (result === 'copied') notice('Teks disalin. Tempel di WhatsApp.');
      if (result === 'unavailable') notice('Tidak dapat membuka pilihan berbagi. Coba Salin teks.');
    }
  } catch (_) { notice('Tidak dapat berbagi. Coba Salin teks.'); }
  finally { calendarShareBusy = false; }
}

function bind() {
  document.querySelectorAll('[data-icon]').forEach(btn => { btn.innerHTML = icon(btn.dataset.icon); });
  window.__amyfxPageBackHandler = backSheet;
  sheet.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      e.preventDefault();
      backSheet();
    }
  });
  sheet.addEventListener('cancel', e => { e.preventDefault(); backSheet(); });
  sheet.addEventListener('click', e => { if (e.target === sheet && e.clientY < sheet.getBoundingClientRect().top) closeSheet(); });
  sheet.addEventListener('input', e => { if (e.target.id === 'mi-search') searchItems(e.target.value); });
  window.addEventListener('hashchange', routeNews);
  byId('market-intel').addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.tab) return activateTab(btn.dataset.tab);
    const { action, value } = btn.dataset;
    switch (action) {
      case 'refresh': refresh(true); break;
      case 'news-filter': setNewsFilter(value); break;
      case 'news-source':
        if(['all','biquote','sm'].includes(value)){currentNewsSource=value;renderNews();window.scrollTo(0,0);refresh();}
        break;
      case 'news-sm-retry':
        if(currentNewsSource==='sm'&&!document.hidden){
          if(!loadSmNews()){btn.textContent='Tunggu hingga satu menit sejak percobaan terakhir';}
        }
        break;
      case 'news-translate': enableNewsTranslation(); break;
      case 'news-language':
        if(newsTranslator){
          if(value==='original')newsTranslator.setPreference({original:true});
          else newsTranslator.preferIndonesia().then(()=>{if(currentTab==='news')renderNews();}).catch(()=>{});
          renderNews(); if(openSheet?.type==='story')renderSheet();
        }
        break;
      case 'saved': setNewsFilter(currentNewsFilter === 'saved' ? 'gold' : 'saved'); break;
      case 'new':
        latestNewsItems=queued||latestNewsItems; queued=null;
        localizedNewsItems=localizedNewsQueued||localizedNewsItems; localizedNewsQueued=null;
        setNewsFilter(currentNewsFilter); break;
      case 'bookmark': {
        const item = article(value) || openSheet?.item;
        if (!item) break;
        const next = isSaved(value) ? saved.filter(n => newsId(n) !== value) : [item, ...saved];
        if (persist(savedKey, next)) {
          if(newsSystemNotice==='Penyimpanan penuh')newsSystemNotice='';
          saved = next;
          renderSheet();
          if (currentTab === 'news') renderNews();
        } else if(openSheet)byId('mi-heading').textContent='Penyimpanan penuh';
        else {
          newsSystemNotice='Penyimpanan penuh';
          renderNewsStatus();
        }
        break;
      }
      case 'share-calendar': handleCalendarShare(value); break;
      case 'copy-calendar': handleCalendarShare(value,true); break;
      case 'close': closeSheet(); break;
      case 'agenda': activateTab('calendar'); break;
      case 'compass': activateTab('sentiment'); break;
      case 'cal-filter': case 'day':
        closeSheet();
        if (action === 'day') selectedDay = Number(value);
        else currentCalendarFilter = value;
        showHistory = false;
        renderCalendar();
        window.scrollTo(0, 0);
        break;
      case 'search': case 'story': case 'event': case 'dates': case 'factor': case 'basis': case 'sliders': case 'news-source-settings': case 'news-language-settings':
        showSheet(action, value);
    }
  });
}

function paint() {
  byId('mi-notice').hidden = currentTab !== 'news';
  renderLock();
  if (currentTab === 'news') renderNews();
  if (currentTab === 'calendar') renderCalendar();
  if (currentTab === 'sentiment') renderCompass();
  if (openSheet && openSheet.type !== 'search') {
    if (['factor','basis'].includes(openSheet.type)) kompas = computeCompass();
    renderSheet();
  } else if (openSheet) searchItems(openSheet.query || '');
}

function request(key, job) {
  if (inflight.has(key)) return inflight.get(key);
  lastAttempt[key] = Date.now();
  const btn = document.querySelector('[data-action="refresh"]');
  btn.setAttribute('aria-busy', 'true');
  const run = Promise.resolve().then(job).finally(() => {
    inflight.delete(key);
    btn.setAttribute('aria-busy', String(Boolean(inflight.size)));
    paint();
  });
  inflight.set(key, run);
  return run;
}

function loadNews() {
  return request('news', async () => {
    const currentSequence = ++newsFetchSequence;
    const fetchLimit = 50;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const data = await intel.loadBiquoteNews({force:true});
      if (data.state!=='ready' || !Array.isArray(data.news)) throw new Error('Feed Offline');
      const sortedNews = [...new Map(data.news.filter(n => n?.text || n?.textOriginal).map(prepareNewsItem)
        .filter(n => n.text.length >= 12).map(n => [newsId(n), n])).values()]
        .sort((a,b) => Date.parse(b.time) - Date.parse(a.time));
      if (!sortedNews.length) throw new Error('Feed kosong');
      if (currentSequence !== newsFetchSequence) return;
      biquoteNewsStatus = data.partial?'Sebagian feed berita Biquote belum diperbarui.':'';
      newsOnline = true;
      lastSync = Date.parse(data.updated) || Date.now();
      const relevantNews = sortedNews.filter(isNewsRelevantForGold);
      try {
        const now=Date.now();
        const isFreshNotice=item=>{const at=Date.parse(item?.time);return Number.isFinite(at)&&at<=now&&now-at<90*minute;};
        const latestRelevant = relevantNews.find(isFreshNotice);
        const latestNews = sortedNews.find(isFreshNotice);

        if (latestNews) {
          const currentNewsId = newsId(latestNews);
          const previousNoticeAt = Number(localStorage.getItem('amyfx.biquote.news.lastNoticeAt')||0);
          const candidate=latestRelevant;
          const candidateAt=Date.parse(candidate?.time);
          // Cold start establishes baseline, never sends historical headlines as new notifications.
          if(previousNoticeAt>0&&Number.isFinite(candidateAt)&&candidateAt<=now&&candidateAt>previousNoticeAt&&now-candidateAt<90*minute){
            const targetId=newsId(candidate),title=getNewsImpactLevel(candidate)==='high'?'Breaking News Penting XAU/USD':'Breaking News XAU/USD';
            const msg=candidate.text||candidate.textOriginal;
            if(await newsTranslator?.notify(candidate,title)){}
            else if(window.Android?.showNotificationWithUrl)window.Android.showNotificationWithUrl(title,candidate.textOriginal||msg,newsTargetUrl(targetId));
            else if(typeof Notification!=='undefined'&&Notification.permission==='granted')new Notification(title,{body:msg,tag:`amy-news-${targetId}`});
          }
          if(Number.isFinite(candidateAt)&&candidateAt<=now&&now-candidateAt<90*minute)localStorage.setItem('amyfx.biquote.news.lastNoticeAt',String(Math.max(previousNoticeAt,candidateAt)));
          localStorage.setItem('amy_last_news_id', currentNewsId);
        }

        window.AmyFXIntel?.write('news', {
          updated: data.updated,
          capturedAt: data.updated,
          source: 'BIQUOTE_NEWS',
          items: relevantNews.slice(0, 10)
        });
      } catch (_) {
        // A blocked notification or storage write must not hide a successful feed.
      }

      if (currentSequence === newsFetchSequence) {
        try {
          localStorage.setItem(NEWS_CACHE_KEY, JSON.stringify({
            source:'biquote',fetchedAt:data.fetchedAt,updated:data.updated,
            items:sortedNews.slice(0,100),partial:data.partial===true
          }));
        } catch (_) {}

        retainCalendarPreliminary(sortedNews);
        const hasNew = latestNewsItems.length && sortedNews.some(n => !latestNewsItems.some(old => newsId(old) === newsId(n)));
        if (hasNew && !pendingNewsId && (queued || openSheet || currentTab === 'news' && window.scrollY > 64)) queued = sortedNews;
        else { latestNewsItems = sortedNews; queued = null; }
        if (pendingNewsId && !/^\d+$/.test(pendingNewsId) && fetchLimit === 50 && !focusNewsItem(pendingNewsId)) {
          newsSystemNotice = 'Berita yang dicari tidak ada dalam 50 berita terakhir.';
          pendingNewsId = '';
        }
      }
    } catch (_) {
      newsOnline = false;
      // The rendered list might now belong to SM News; use Biquote's
      // own cached records, not another source's DOM, to describe the outage.
      biquoteNewsStatus = latestNewsItems.length||localizedNewsItems.length
        ? 'Berita Biquote belum diperbarui • Menampilkan berita tersimpan'
        : 'Berita Biquote belum tersedia. Ketuk sinkronkan untuk mencoba lagi.';
    } finally {
      clearTimeout(timeout);
    }
  });
}

function loadLocalizedNews() {
  return request('news-id', async()=>{
    const data=await newsSources.loadIndonesianNews().catch(()=>({state:'failed',items:[],fetchedAt:localizedNewsAt}));
    localizedNewsOnline=data.state==='ready';
    localizedNewsPartial=data.partial===true;
    localizedNewsAt=Number(data.fetchedAt)||0;
    if(!localizedNewsOnline||!Array.isArray(data.items))return;
    const next=data.items.map(prepareNewsItem);
    const newIds=next.some(n=>!localizedNewsItems.some(old=>newsId(old)===newsId(n)));
    if(localizedNewsItems.length&&newIds&&(openSheet||currentTab==='news'&&window.scrollY>64))localizedNewsQueued=next;
    else {localizedNewsItems=next;localizedNewsQueued=null;}
  });
}

function loadSmNews() {
  if(inflight.has('news-sm'))return inflight.get('news-sm');
  if(lastAttempt['news-sm']&&Date.now()-lastAttempt['news-sm']<REFRESH_INTERVAL)return;
  smNewsState='loading';
  const task = request('news-sm', async () => {
    // Primary: Cloudflare Worker SEA-LION (/api/news-sm). Android falls back to direct local proxy if needed.
    const isAndroidHost = typeof location !== 'undefined' && location.hostname === 'appassets.androidplatform.net';
    const workerSmUrl = 'https://amy-news-translation.suhaimitoamy.workers.dev/api/news-sm?limit=30';
    const candidates = isAndroidHost
      ? [workerSmUrl, '/api/news-sm-direct?limit=30']
      : [workerSmUrl];
    try {
      let data = null;
      let lastError = null;
      for (const endpoint of candidates) {
        try {
          const res = await fetch(endpoint, {
            cache: 'no-store',
            signal: AbortSignal.timeout(10000)
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const payload = await res.json();
          if (Array.isArray(payload?.news) && !payload.error) {
            data = payload;
            break;
          }
          throw new Error('Feed SM News kosong');
        } catch (err) {
          lastError = err;
        }
      }
      if (!data) throw lastError || new Error('Feed SM News kosong');
      const raw = Array.isArray(data?.news) ? data.news : [];
      const prepared = [...new Map(
        raw
          .filter(n => (n?.text || n?.textOriginal) && (!n.source || ['SM_News_24h','telegram'].includes(n.source)) && Number.isFinite(Date.parse(n.time)))
          .map(n => prepareNewsItem({
            ...n,
            source: n.source || 'SM_News_24h',
            textOriginal: n.textOriginal || n.text || ''
          }))
          .filter(n => n.text.length >= 12)
          .map(n => [newsId(n), n])
      ).values()].sort((a, b) => Date.parse(b.time) - Date.parse(a.time));
      if (raw.length && !prepared.length) throw new Error('Feed SM News tidak valid');
      if(data.backend==='android_direct_temp_cache'){
        // Native direct proxy can return the previous response as HTTP 200.
        // Treat it as cache, not fresh data or a new notification candidate.
        const cachedAt=Date.parse(data.updated)||0;
        if(prepared.length && cachedAt && cachedAt>=smNewsAt){
          smNewsItems=prepared;
          smNewsAt=cachedAt;
          persist(SM_NEWS_CACHE_KEY,{updated:data.updated,fetchedAt:cachedAt,items:prepared.slice(0,50)});
        }
        throw new Error('Feed SM News tersimpan');
      }
      smNewsItems = prepared;
      smNewsOnline = true;
      smNewsCheckedAt = Date.now();
      smNewsState = prepared.length ? 'ready' : 'empty';
      if(pendingNewsId&&/^\d+$/.test(pendingNewsId)&&!focusNewsItem(pendingNewsId)){
        newsSystemNotice='Berita SM News yang dicari tidak ada dalam daftar terbaru.';
        pendingNewsId='';
      }
      if(!prepared.length)return; // Keep the last valid cache for an offline fallback.
      smNewsAt = Date.parse(data?.updated) || smNewsCheckedAt;
      persist(SM_NEWS_CACHE_KEY, { updated: data?.updated || new Date().toISOString(), fetchedAt: smNewsAt, items: prepared.slice(0, 50) });
      try {
        const smNoticeKey = 'amyfx.sm.news.lastNoticeId';
        const now=Date.now();
        const freshPrepared=prepared.filter(n=>{const at=Date.parse(n.time);return Number.isFinite(at)&&at<=now&&now-at<90*minute;});
        const highestId = freshPrepared.reduce((max, n) => {
          const num = Number.parseInt(String(n.id || '0'), 10);
          return Number.isFinite(num) && num > max ? num : max;
        }, 0);
        const prevNoticeId = Number.parseInt(String(localStorage.getItem(smNoticeKey) || '0'), 10) || 0;
        const candidate = freshPrepared.find(isNewsRelevantForGold);
        const candidateId = Number.parseInt(String(candidate?.id || '0'), 10) || 0;
        const candidateAt = Date.parse(candidate?.time);
        // Cold start seeds baseline ID without spamming historical SM News headlines.
        if (prevNoticeId > 0 && candidate && candidateId > prevNoticeId && (Number.isFinite(candidateAt) && candidateAt <= now && now - candidateAt < 90 * minute)) {
          const targetId = newsId(candidate);
          const title = getNewsImpactLevel(candidate) === 'high' ? 'Breaking News Penting XAU/USD' : 'Breaking News XAU/USD';
          const msg = candidate.text || candidate.textOriginal;
          if(await newsTranslator?.notify(candidate,title)){}
          else if (window.Android?.showNotificationWithUrl) window.Android.showNotificationWithUrl(title, candidate.textOriginal||msg, newsTargetUrl(targetId));
          else if (typeof Notification !== 'undefined' && Notification.permission === 'granted') new Notification(title, { body: msg, tag: `amy-sm-news-${targetId}` });
        }
        if (highestId > prevNoticeId) localStorage.setItem(smNoticeKey, String(highestId));
      } catch (_) {
        // Blocked notification or storage write must not hide a successful SM News feed.
      }
    } catch (_) {
      smNewsOnline = false;
      smNewsState = 'failed';
      if (!smNewsItems.length) {
        const cached = stored(SM_NEWS_CACHE_KEY);
        if (Array.isArray(cached?.items) && cached.items.length) {
          smNewsItems = cached.items.map(prepareNewsItem);
          smNewsAt = Number(cached.fetchedAt) || Date.parse(cached.updated) || 0;
        }
      }
    }
  });
  if(currentNewsSource==='sm'&&currentTab==='news')renderNews();
  return task;
}

function loadCalendar(force = false) {
  return request('calendar', async () => {
    calendarPending=true;
    const data=await intel.loadBiquoteCalendar({force});
    calendarPending=false;
    isCalendarLive=data.state==='ready'&&intel.calendarVerified(data,Date.now(),15*minute);
    if(data.fetchedAt){
      calendarAt=data.fetchedAt;
      calendarEvents=data.events;
      retainCalendarPreliminary(latestNewsItems,calendarAt);
      saveCalendarToCache(calendarEvents,calendarAt);
    }
  });
}

function refresh(force = false) {
  if (document.hidden) return;
  const due = (key, age) => force || Date.now() - (lastAttempt[key] || 0) >= age;
  const near = calendarEvents.some(ev => ev.country === 'USD' && ev.impact === 'high' && (!ev.timeMode||ev.timeMode==='exact') && Math.abs(Date.parse(ev.date) - Date.now()) <= 30 * minute);
  if (due('news', REFRESH_INTERVAL)) loadNews();
  if(newsSources&&currentTab==='news'&&currentNewsSource!=='sm'&&due('news-id',NEWS_EDITION_REFRESH))loadLocalizedNews();
  if (currentTab === 'news' && currentNewsSource === 'sm' && due('news-sm', REFRESH_INTERVAL)) loadSmNews();
  if (due('calendar', near || !isCalendarLive ? minute : 15 * minute)) loadCalendar(force);
  if ((currentTab === 'sentiment' || ['factor','basis'].includes(openSheet?.type)) && due('macro', minute)) {
    request('macro', async () => { macro=await fetchMacroReference(force); });
  }
}

function tick() {
  const now = Date.now();
  const day = model.dayKey(now);
  let expired = false;
  if(isCalendarLive&&!intel.calendarVerified(intel.readBiquoteCalendar(localStorage),now,15*minute)){
    isCalendarLive=false;calendarPending=false;expired=true;
  }
  if (day !== today) {
    if (selectedDay === today) selectedDay = day;
    today = day;
    expired = true;
  }
  document.querySelectorAll('[data-count]').forEach(el => {
    const ts = Number(el.dataset.count);
    if (ts <= now) {
      el.removeAttribute('data-count');
      expired = true;
    } else el.textContent = model.countdown(new Date(ts),now);
  });
  if (expired) paint();
  else renderLock();
  refresh();
}

function visibility() {
  clearInterval(timer);
  if (document.hidden) return;
  if (timer) paint();
  tick();
  timer = setInterval(tick,1000);
}

document.addEventListener('DOMContentLoaded', async () => {
  try {
    [model,intel] = await Promise.all([import('./intel-model.js'),import('../shared/biquote-intel.js')]);
    // Optional modules cannot prevent the released Biquote news/calendar from
    // mounting if one asset is unavailable during a PWA cache transition.
    const extensions=await Promise.allSettled([import('./news-sources.js'),import('./news-translation.js'),import('./calendar-share.js'),import('../shared/macro-reference-provider.js')]);
    calendarShare=extensions[2].status==='fulfilled'?extensions[2].value:null;
    macroProvider=extensions[3].status==='fulfilled'?extensions[3].value:null;
    newsSources=extensions[0].status==='fulfilled'?extensions[0].value:null;
    translationTools=extensions[1].status==='fulfilled'?extensions[1].value:null;
    if(translationTools)try{newsTranslator=new translationTools.LocalNewsTranslator();}catch{}
    const localEdition=newsSources?.readIndonesianNews(localStorage);
    localizedNewsItems=Array.isArray(localEdition?.items)?localEdition.items.filter(Boolean).map(prepareNewsItem):[];
    localizedNewsAt=Number(localEdition?.fetchedAt)||0;
    localizedNewsPartial=localEdition?.partial===true;
    if(localizedNewsAt)lastAttempt['news-id']=localizedNewsAt;
    const cache = intel.readBiquoteCalendar(localStorage);
    const history=stored(RELEASE_CACHE_KEY);
    const past=model.calendarRows(Array.isArray(history?.events)?history.events.filter(e=>e.source==='biquote'):[]);
    const current=model.calendarRows(Array.isArray(cache?.events)?cache.events:[]);
    calendarEvents=model.mergeReleases(past,current.length?current:past,Date.now());
    calendarAt=Number(cache?.savedAt||cache?._fetchedAt||history?.savedAt)||0;
    if(intel.calendarVerified(cache,Date.now(),15*minute)) {
      calendarPending = false; isCalendarLive=true; lastAttempt.calendar = calendarAt;
    }
    const news = intel.readBiquoteNews(localStorage);
    latestNewsItems = Array.isArray(news?.items) ? news.items.filter(Boolean).map(prepareNewsItem) : [];
    const smCache = stored(SM_NEWS_CACHE_KEY);
    if (Array.isArray(smCache?.items) && smCache.items.length) {
      smNewsItems = smCache.items.filter(Boolean).map(prepareNewsItem);
      smNewsAt = Number(smCache.fetchedAt) || Date.parse(smCache.updated) || 0;
      smNewsState='cache';
    }
    retainCalendarPreliminary();
    lastSync = Date.parse(news?.updated) || 0;
    const bookmarks = stored(savedKey), seen = stored(readKey);
    saved = Array.isArray(bookmarks) ? bookmarks.filter(Boolean).map(prepareNewsItem) : [];
    read = Array.isArray(seen) ? seen : [];
    macro = macroProvider?.readMacroReference(localStorage);
    selectedDay = today = model.dayKey(Date.now());
    bind();
    routeNews();
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('offline',()=>{isCalendarLive=false;calendarPending=false;lastAttempt.calendar=0;paint();loadCalendar();});
    window.addEventListener('online',()=>{lastAttempt.calendar=0;loadCalendar();});
    visibility();
    paint();
    // Cached translations are available immediately. Resume an opted-in, ready
    // device model without downloading on a cold page load.
    newsTranslator?.initialize().then(()=>{if(currentTab==='news')renderNews();}).catch(()=>{});
  } catch (err) {
    byId('mi-notice').textContent = 'Market Intel gagal dimuat. Buka ulang halaman.';
    console.error(err);
  }
});

function spotlight(news) {
  const now = Date.now();
  const recent = news.filter(n => now - Date.parse(n.time) <= 90 * minute && Date.parse(n.time) <= now);
  const breaking = recent.find(n => n.impact === 'high' && n.relevant && classifyNewsCategory(n).cls !== 'cat-geo');
  const important = isCalendarLive?calendarEvents.filter(ev => ev.country === 'USD' && ev.impact === 'high' && (!ev.timeMode||ev.timeMode==='exact')):[];
  const released = important.filter(ev => ev.actual && Date.parse(ev.date) <= now && now - Date.parse(ev.date) <= 90 * minute).at(-1);
  const geo = recent.find(n => classifyNewsCategory(n).cls === 'cat-geo');
  const agenda = important.find(ev => Date.parse(ev.date) > now && Date.parse(ev.date) - now <= 86400000);
  const event = currentNewsFilter === 'gold' && !breaking && (released || (!geo && agenda));
  const item = breaking || geo || news.find(n=>Date.parse(n.time)<=now&&now-Date.parse(n.time)<=86400000);
  if (!event && !item) return '';
  const category = event ? 'event' : classifyNewsCategory(item).cls;
  const art = ({ 'cat-gold':'gold','cat-geo':'globe','cat-energy':'globe','cat-global':'globe','cat-macro':'coins' })[category] || 'capitol';
  const title = event ? model.calendarTitle(event) + (event.actual && Date.parse(event.date) <= now ? ' · ' + event.actual : '') : newsDisplayText(item);
  const caption = event ? 'Rilis ' + dateLine(event.date) : dateLine(item.time);
  const bookmark = event ? '' : `<button class="mi-bookmark" ${attr('bookmark',newsId(item))} aria-label="Simpan sorotan" aria-pressed="${isSaved(newsId(item))}">${icon('saved', isSaved(newsId(item)))}</button>`;
  return `<div class="mi-feature"><button class="mi-hero mi-news" ${event ? attr('event',event.id) : attr('story',newsId(item))}>
    ${artwork(art)}<span class="mi-kicker">${icon('diamond',true)} Sorotan</span>
    <strong class="mi-title"${event?'':' data-news-title="'+escapeHtml(newsId(item))+'" lang="'+newsDisplayLang(item)+'"'}>${escapeHtml(title)}</strong>
    <span class="mi-summary">${caption}${event?'':' · '+escapeHtml(newsSourceName(item))+' · <span data-news-lang="'+escapeHtml(newsId(item))+'">'+escapeHtml(newsDisplayLanguage(item))+'</span><span data-news-brand="'+escapeHtml(newsId(item))+'">'+newsBrand(item)+'</span>'}</span>${cta(event ? 'Lihat agenda' : 'Baca berita')}</button>${bookmark}</div>`;
}

function combinedNews(...feeds) {
  return newsSources?newsSources.mergeNewsItems(...feeds):feeds.flat();
}
function newsSourceName(item) {
  if(item.source==='biquote')return ['Biquote',item.publisher].filter(Boolean).join(' · ');
  if(item.source==='SM_News_24h'||item.source==='telegram')return 'SM News 24 · Telegram';
  return 'Arsip sumber asli';
}
function displayedNewsTranslation(item) {
  if(newsTranslator?.preference.original)return null;
  return newsTranslator?.cached(item)||translationTools?.feedTranslation(item)||null;
}
function newsPresentation(item){
  const translated=displayedNewsTranslation(item);
  if(translated?.engine==='feed')return {text:translated.text,lang:'id-x-mtfrom-en',description:'Bahasa Indonesia · dari feed',badge:'ID · dari feed'};
  if(translated)return {text:translated.text,lang:'id-x-mtfrom-en',description:translated.engine==='android'?'Terjemahan otomatis · Google Translate':translated.engine==='worker'?'Terjemahan otomatis · SEA-LION':'Terjemahan otomatis · Browser',badge:'Terjemahan otomatis'};
  const lang=translationTools?.originalNewsLanguage?.(item)||'und';
  const text=item.textOriginal||item.text||'';
  if(lang==='id')return {text,lang,description:'Bahasa Indonesia · asli',badge:'ID · asli'};
  if(lang==='en')return {text,lang,description:'Bahasa Inggris · asli',badge:'EN · asli'};
  return {text,lang:'und',description:'Bahasa sumber · asli',badge:'Teks asli'};
}
function newsDisplayText(item){return newsPresentation(item).text;}
function newsDisplayLanguage(item){return newsPresentation(item).description;}
function newsListLanguage(item){return newsPresentation(item).badge;}
function newsDisplayLang(item){return newsPresentation(item).lang;}
function newsFallbackText(item){
  if(!newsTranslator||newsTranslator.preference.original||newsPresentation(item).lang!=='en')return '';
  return newsTranslator.state==='unsupported'?'Terjemahan perangkat belum tersedia':'Belum diterjemahkan';
}
function newsFallbackBadge(item){
  const label=newsFallbackText(item);
  return '<small data-news-fallback="'+escapeHtml(newsId(item))+'"'+(label?'':' hidden')+'>'+escapeHtml(label)+'</small>';
}
// Official, complete full-colour attribution sample from Google's Translation
// attribution documentation, bundled locally; never fetch a logo at runtime.
function googleTranslationBadge(){
  return '<img class="mi-translation-badge" src="./powered-by-google-translate.png" alt="Powered by Google Translate" width="213" height="45">';
}
function newsBrand(item,linked=false){
  if(displayedNewsTranslation(item)?.engine!=='android')return '';
  return linked?'<a href="https://translate.google.com/" rel="noopener noreferrer">'+googleTranslationBadge()+'</a>':googleTranslationBadge();
}
function newsSourceStatus(ts,online,key,partial=false){
  if(!ts)return `<small class="km-sync tone-offline">${inflight.has(key)?'Memuat…':'Belum tersedia'}</small>`;
  if(partial&&online)return `<small class="km-sync tone-cache">Sebagian · ${model.wita(ts)}</small>`;
  return syncBadge(ts,online);
}
function smStatusBadge(){
  if(smNewsState==='empty')return syncBadge(smNewsCheckedAt,true);
  if(smNewsState==='loading')return '<small class="km-sync tone-cache">Memuat…</small>';
  if(Number.isFinite(smNewsAt) && smNewsAt>0 && !smNewsOnline)return '<small class="km-sync tone-cache" title="WITA">Cache '+escapeHtml(dateLine(new Date(smNewsAt).toISOString()))+'</small>';
  if(smNewsState==='failed')return '<small class="km-sync tone-offline">Layanan tidak tersedia</small>';
  return newsSourceStatus(smNewsAt,smNewsOnline,'news-sm');
}
function smFeedNotice(mode, filteredItems){
  if(mode==='saved')return '';
  const archive=Number.isFinite(smNewsAt)&&smNewsAt>0&&smNewsItems.length;
  const checked=archive?' · '+dateLine(new Date(smNewsAt).toISOString()):'';
  let title='';
  if(smNewsState==='loading')title=archive?'Memperbarui SM News… Menampilkan arsip terakhir'+checked:'Memuat SM News…';
  else if(smNewsState==='failed'||smNewsState==='cache'){
    title=archive?'SM News belum dapat diperbarui. Menampilkan arsip terakhir'+checked:'Layanan SM News belum tersedia di aplikasi.';
  }else if(smNewsState==='empty')title='Layanan SM News berhasil dimuat, tetapi belum ada berita.';
  else if(smNewsState==='idle')title='Memuat SM News…';
  else if(!filteredItems.length)title='Tidak ada berita SM News di filter ini.';
  if(!title)return '';
  const failed=smNewsState==='failed'||smNewsState==='cache';
  const retry=failed?'<button class="mi-link" '+attr('news-sm-retry')+'>Coba lagi (maks. sekali per menit)</button>':'';
  const link=failed?'<a class="mi-link" href="'+(newsSources?.SM_NEWS_LINK||'https://t.me/s/SM_News_24h')+'" rel="noopener noreferrer">Buka kanal SM News '+icon('external')+'</a>':'';
  return '<div class="mi-warn" role="status">'+escapeHtml(title)+retry+link+'</div>';
}
function sourceControls(section = 'all') {
  const sources=[['all','Semua sumber'],['biquote','Biquote'],['sm','SM News']];
  const pref=newsTranslator?.preference, state=newsTranslator?.state||'unsupported';
  const buttonLabel=newsTranslator?.client?.engine==='android'?'Terjemahkan dengan Google Translate':'Aktifkan terjemahan perangkat';
  const ready=state==='ready';
  const controls=`<div class="mi-language-row">
    <button ${attr('news-language','indonesia')} aria-pressed="${!pref?.original}">Utamakan Indonesia</button>
    <button ${attr('news-language','original')} aria-pressed="${!!pref?.original}">Bahasa asli</button>
    ${!ready&&state!=='unsupported'?`<button ${attr('news-translate')} ${state==='loading'?'disabled':''}>${state==='loading'?'Menyiapkan…':buttonLabel}</button>`:''}
    <small class="mi-news-lang-help">${escapeHtml(translationMessage||(newsTranslator?.hasServerTranslation?'Terjemahan Biquote memakai server SEA-LION gratis. Jika terjemahan tidak tersedia, judul asli tetap tampil.':state==='unsupported'?'Penerjemah perangkat belum didukung. Jika terjemahan tidak tersedia, judul asli tetap tampil.':ready?'Terjemahan lokal aktif. Jika terjemahan tidak tersedia, judul asli tetap tampil.':'Model bahasa diunduh sekali; gunakan Wi-Fi. Jika terjemahan tidak tersedia, judul asli tetap tampil.'))}</small>
    ${newsTranslator?.client?.engine==='android'?`<details class="mi-translation-info"><summary>Informasi terjemahan lokal Google</summary>
      <a href="https://translate.google.com/" rel="noopener noreferrer">${googleTranslationBadge()}</a>
      <small>Terjemahan otomatis dapat keliru. Teks asli adalah rujukan resmi. Google menyangkal seluruh jaminan terkait terjemahan, termasuk akurasi, keandalan, kelayakan diperdagangkan, kesesuaian untuk tujuan tertentu, serta tidak adanya pelanggaran hak.</small>
      <small lang="en">This service may contain translations powered by Google. Google disclaims all warranties related to the translations, express or implied, including any warranties of accuracy, reliability, and any implied warranties of merchantability, fitness for a particular purpose and noninfringement.</small></details>`:''}
  </div>`;
  const biquote=currentNewsSource==='sm'?'':`<div class="mi-source-status"><span>Biquote · Global ${newsSourceStatus(lastSync,newsOnline,'news')}</span><span>Biquote · Edisi Indonesia ${newsSourceStatus(localizedNewsAt,localizedNewsOnline,'news-id',localizedNewsPartial)}</span></div>`;
  const sm=currentNewsSource==='biquote'?'':`<div class="mi-sm-source"><span><strong>SM News · Telegram</strong> ${smStatusBadge()}<small>Sumber langsung · tidak tercampur dengan urutan Biquote.</small></span>
    <a href="${newsSources?.SM_NEWS_LINK||'https://t.me/s/SM_News_24h'}" rel="noopener noreferrer">Buka kanal ${icon('external')}</a></div>`;
  const sourcePicker = `<div role="group" aria-label="Sumber berita" class="mi-source-picker">${sources.map(([id,label])=>`<button ${attr('news-source',id)} aria-pressed="${currentNewsSource===id}">${label}</button>`).join('')}</div>${biquote}${sm}`;
  return section === 'language' ? controls : section === 'source' ? sourcePicker : sourcePicker + controls;
}
function newsToolbar(mode) {
  const sources = {all:'Semua sumber',biquote:'Biquote',sm:'SM News'};
  const language = newsTranslator?.preference.original ? 'Asli' : 'Utamakan Indonesia';
  return '<div class="mi-news-toolbar">' +
    filters('news-filter',mode,[['gold','Fokus Gold'],['high','Penting'],['all','Semua']], 'saved','Berita tersimpan') +
    `<div class="mi-news-options"><button ${attr('news-source-settings')} aria-label="Sumber berita, ${sources[currentNewsSource]}">Sumber <b>${sources[currentNewsSource]}</b>${icon('next')}</button><button ${attr('news-language-settings')} aria-label="Bahasa pilihan, ${language}">Bahasa <b>${language}</b>${icon('next')}</button></div></div>`;
}
async function enableNewsTranslation() {
  if(!newsTranslator)return;
  translationMessage='';const job=newsTranslator.enable();renderNews();
  const ready=await job;
  translationMessage=ready?'Terjemahan lokal aktif.':'Model belum siap atau jaringan tidak mendukung. Gunakan Wi-Fi, lalu coba lagi; berita asli tetap tampil.';
  if(currentTab==='news')renderNews();
}
function applyNewsTranslation(item,row) {
  if(!row||newsTranslator?.preference.original)return;
  const id=newsId(item);
  document.querySelectorAll('[data-news-title]').forEach(el=>{
    if(el.dataset.newsTitle===id){el.textContent=newsDisplayText(item);el.lang=newsDisplayLang(item);}
  });
  document.querySelectorAll('[data-news-lang]').forEach(el=>{
    if(el.dataset.newsLang===id){el.textContent=el.dataset.newsCompact==='true'?newsListLanguage(item):newsDisplayLanguage(item);el.title=newsDisplayLanguage(item);}
  });
  document.querySelectorAll('[data-news-fallback]').forEach(el=>{
    if(el.dataset.newsFallback===id){const label=newsFallbackText(item);el.textContent=label;el.hidden=!label;}
  });
  document.querySelectorAll('[data-news-brand]').forEach(el=>{
    if(el.dataset.newsBrand===id)el.innerHTML=newsBrand(item);
  });
  if(openSheet?.type==='story'&&openSheet.id===id)renderSheet();
}
function translateVisibleNews(item) {
  if(!newsTranslator||currentTab!=='news'||newsTranslator.preference.original)return;
  if(newsTranslator.cached(item))return;
  newsTranslator.translate(item).then(row=>applyNewsTranslation(item,row));
}
function observeVisibleNews(items) {
  newsObserver?.disconnect();newsObserver=null;
  const localReady=newsTranslator?.state==='ready'&&newsTranslator?.preference.enabled;
  const serverReady=Boolean(newsTranslator?.hasServerTranslation);
  if(!newsTranslator||newsTranslator.preference.original||(!localReady&&!serverReady))return;
  // Translate first visible titles and then lazily enqueue as the reader scrolls.
  const byArticleId=new Map(items.map(item=>[newsId(item),item]));
  if(typeof IntersectionObserver==='function'){
    newsObserver=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){
        const item=byArticleId.get(entry.target.dataset.newsTitle);
        if(item)translateVisibleNews(item);
        newsObserver?.unobserve(entry.target);
      }
    },{rootMargin:'100px'});
    document.querySelectorAll('[data-news-title]').forEach(el=>newsObserver.observe(el));
  }else items.slice(0,10).forEach(translateVisibleNews);
}
function renderNewsStatus(){
  const status=byId('news-status');
  if(!status)return;
  // Global action feedback (e.g. full storage or missing deep-link) still
  // belongs here. Feed failures belong only to the source currently shown.
  const message=newsSystemNotice||(currentNewsSource==='sm'?'':biquoteNewsStatus);
  status.textContent=message;
  status.hidden=!message;
}
function renderNews() {
  const mode=currentNewsFilter;
  const isSmSource = currentNewsSource === 'sm';
  const list=mode==='saved'
    ? (isSmSource ? saved.filter(n => n.source === 'SM_News_24h' || n.source === 'telegram') : saved)
    : (isSmSource ? smNewsItems : combinedNews(latestNewsItems,localizedNewsItems));
  const items=list.filter(n=>(currentNewsSource!=='biquote'||n.source==='biquote')&&(mode==='saved'||mode==='all'||(mode==='gold'?n.relevant:n.impact==='high')));
  if (openSheet?.type==='news-source-settings'||openSheet?.type==='news-language-settings') {
    renderSheet();
  }
  const hero=byId('news-spotlight');
  if(hero)hero.innerHTML=isSmSource||mode==='saved'?'':spotlight(items);
  renderNewsStatus();
  if(isSmSource){
    newsObserver?.disconnect();newsObserver=null;
    byId('mi-notice').innerHTML='';
    const smGroups=new Map();
    for(const item of items){
      const key=model.dayKey(Date.parse(item.time));
      if(!smGroups.has(key))smGroups.set(key,[]);
      smGroups.get(key).push(item);
    }
    const smHtml=[...smGroups.entries()].sort(([a],[b])=>b-a).map(([day,group])=>
      `<div class="mi-sub"><h2>${dayTitle(day)}</h2></div>
      <div class="mi-timeline">${group.map(item=>{
        const id=newsId(item);
        return `<button class="mi-row mi-article ${read.includes(id)?'seen':''}" data-news-id="${escapeHtml(id)}" title="${escapeHtml(newsSourceName(item))}" ${attr('story',id)}>
          <span class="mi-grow"><small>${model.wita(Date.parse(item.time))} &nbsp;·&nbsp; ${classifyNewsCategory(item).label} ${isSaved(id)?icon('saved',true):''}</small>
          <b data-news-title="${escapeHtml(id)}" lang="${newsDisplayLang(item)}">${escapeHtml(newsDisplayText(item))}</b>
          ${newsFallbackBadge(item)}
          <span data-news-brand="${escapeHtml(id)}">${newsBrand(item)}</span></span>${icon('next')}</button>`;
      }).join('')}</div>`).join('');
    byId('news-list').innerHTML=
      newsToolbar(mode)+
      smFeedNotice(mode,items)+
      (smHtml||(mode==='saved'?empty('Belum ada berita tersimpan.'):'')||
        (smNewsItems.length&&!items.length&&smNewsState!=='ready'?empty('Arsip SM News tidak memiliki berita di filter ini.'):''));
    observeVisibleNews(items);
    return;
  }
  const groups=new Map();
  for(const item of combinedNews(items)){
    const key=model.dayKey(Date.parse(item.time));
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(item);
  }
  const seenIds=new Set(combinedNews(latestNewsItems,localizedNewsItems).map(newsId));
  const count=combinedNews(queued||[],localizedNewsQueued||[]).filter(n=>!seenIds.has(newsId(n))).length;
  byId('mi-notice').innerHTML=count?`<button ${attr('new')}>${count} berita baru ↑</button>`:'';
  const html=[...groups.entries()].sort(([a],[b])=>b-a).map(([day,group])=>
    `<div class="mi-sub"><h2>${dayTitle(day)}</h2></div>
    <div class="mi-timeline">${group.map(item=>{
      const id=newsId(item);
      return `<button class="mi-row mi-article ${read.includes(id)?'seen':''}" data-news-id="${escapeHtml(id)}" title="${escapeHtml(newsSourceName(item))}" ${attr('story',id)}>
        <span class="mi-grow"><small>${model.wita(Date.parse(item.time))} &nbsp;·&nbsp; ${classifyNewsCategory(item).label} ${isSaved(id)?icon('saved',true):''}</small>
        <b data-news-title="${escapeHtml(id)}" lang="${newsDisplayLang(item)}">${escapeHtml(newsDisplayText(item))}</b>
        ${newsFallbackBadge(item)}
        <span data-news-brand="${escapeHtml(id)}">${newsBrand(item)}</span></span>${icon('next')}</button>`;
    }).join('')}</div>`).join('');
  const oldOnly=mode!=='saved'&&items.length&&!items.some(n=>Date.parse(n.time)<=Date.now()&&Date.now()-Date.parse(n.time)<=86400000);
  byId('news-list').innerHTML=newsToolbar(mode)+(oldOnly?'<div class="mi-warn">Belum ada berita baru dalam 24 jam pada filter ini. Berikut arsip yang tersedia.</div>':'')+
    (html||empty(mode==='saved'?'Belum ada berita tersimpan.':!items.length&&(inflight.has('news')||inflight.has('news-id'))?'Memuat berita…':'Tidak ada berita di filter ini.'));
  observeVisibleNews(items);
}
