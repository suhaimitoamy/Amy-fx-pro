// Price alerts establish a reached level, not whether price reclaimed it on candle close.
// Recognize both current presets and legacy notes without changing saved alarms.
export function liquidityAlarmLabel(note) {
  if (/SSL/i.test(note)) return '⚡ SSL';
  if (/BSL/i.test(note)) return '⚡ BSL';
  if (/Asia High/i.test(note)) return 'Asia High';
  if (/Asia Low/i.test(note)) return 'Asia Low';
  if (/Sweep/i.test(note)) return 'Level liquidity';
  return '';
}

export function displayPriceAlarmNote(note) {
  return liquidityAlarmLabel(note) || String(note || '');
}
