import { wita } from './intel-model.js';

const minute = 60000;
const dateFormat = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Makassar', day: 'numeric', month: 'long', year: 'numeric'
});
const clean = value => String(value ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim();
const numeric = value => /^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)\s*(?:%|[KMBT]|bps?)?$/i.test(clean(value)) ? clean(value) : '';
const stamp = ms => Number.isFinite(ms) ? dateFormat.format(ms) + ' · ' + wita(ms) + ' WITA' : 'Tidak diketahui';

export function calendarShareText(displayed, record, now, verified) {
  if (displayed?.source !== 'biquote' || record?.source !== 'biquote' || !displayed.providerReleaseId) return '';
  const matches = (record.events || []).filter(e => e.source === 'biquote' && e.providerReleaseId === displayed.providerReleaseId);
  if (matches.length !== 1 || matches[0].id !== displayed.id || matches[0].date !== displayed.date) return '';
  const ev = matches[0], ts = Date.parse(ev.date);
  if (!Number.isFinite(ts) || !clean(ev.title)) return '';
  const exact = ev.timeMode === 'exact';
  const actual = ev.origin === 'matched' || ev.actualSource === 'news_feed' ? '' : numeric(ev.actual);
  const actualValue = ts <= now && Number(record.fetchedAt) >= ts ? actual : '';
  const near = record.events.some(e => e.country === 'USD' && e.impact === 'high' && e.timeMode === 'exact' && Math.abs(Date.parse(e.date) - now) <= 30 * minute);
  const fresh = verified(record, now, near ? minute : 15 * minute) && record.coverageStart <= ts && ts < record.coverageEnd && !(exact && ts <= now && record.fetchedAt < ts);
  return [
    'AMY FX PRO | Kalender Ekonomi',
    clean(ev.title) + ' (' + clean(ev.country) + ')',
    exact ? stamp(ts) : dateFormat.format(ts) + ' · Jam belum pasti (WITA)',
    'Dampak: ' + ({high:'Tinggi',medium:'Sedang',low:'Rendah'}[ev.impact] || 'Lainnya'),
    'Actual: ' + (actualValue || (exact && ts > now ? 'Belum rilis' : 'Belum tersedia di kalender')),
    'Forecast: ' + (numeric(ev.forecast) || '—'),
    'Previous: ' + (numeric(ev.previous) || '—'),
    ...(ev.pendingVerification ? ['Revisi belum terverifikasi'] : []),
    ...(!fresh ? ['Data tersimpan · Belum terverifikasi'] : []),
    'Sumber: Biquote · Data per ' + stamp(Number(record.fetchedAt))
  ].join('\n');
}

export async function copyCalendarText(text, target = globalThis) {
  if (target.AmyPlatform?.copyText) {
    try { if (await target.AmyPlatform.copyText(text)) return true; } catch (_) {}
  }
  try {
    if (target.navigator?.clipboard?.writeText) {
      await target.navigator.clipboard.writeText(text);
      return true;
    }
  } catch (_) {}
  let area;
  try {
    area = target.document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    (target.document.querySelector('dialog[open]') || target.document.body).appendChild(area);
    area.select();
    return Boolean(target.document.execCommand('copy'));
  } catch (_) { return false; }
  finally { area?.remove(); }
}

export async function shareCalendarText(text, target = globalThis) {
  if (typeof target.Android?.shareCalendarText === 'function') {
    target.Android.shareCalendarText(text);
    return 'chooser';
  }
  if (target.AmyPlatform?.share) return await target.AmyPlatform.share({text}) ? 'handled' : 'cancelled-or-unavailable';
  if (typeof target.navigator?.share === 'function') {
    try {
      await target.navigator.share({text});
      return 'handled';
    } catch (error) {
      if (error?.name === 'AbortError') return 'cancelled-or-unavailable';
    }
  }
  return await copyCalendarText(text, target) ? 'copied' : 'unavailable';
}
