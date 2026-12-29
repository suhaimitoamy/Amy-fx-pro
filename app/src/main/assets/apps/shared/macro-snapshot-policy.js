const MINUTE = 60000;

export function macroSnapshotTime(snap) {
  const sourceTime = Date.parse(snap?.updatedAt);
  return Number.isFinite(sourceTime) && sourceTime > 0
    ? sourceTime
    : Number.isFinite(snap?._fetchedAt) && snap._fetchedAt > 0 ? snap._fetchedAt : 0;
}

// Identical freshness rules for Home and the Kompas engine.
export function recentQuotes(snap, now) {
  const valid = {};
  const fetched = macroSnapshotTime(snap);
  if (!Number.isFinite(now) || !fetched || now - fetched > 15 * MINUTE || fetched > now + MINUTE) return valid;
  for (const key of ['dxy', 'us10y', 'vix', 'gold', 'silver']) {
    const q = snap?.quotes?.[key];
    if (!Number.isFinite(q?.price) || q.price <= 0 || q.prevClose === null) continue;
    if (key === 'us10y' ? !Number.isFinite(q.changeBps) && !(Number.isFinite(q.prevClose) && q.prevClose > 0) : !Number.isFinite(q.changePct)) continue;
    if (Number.isFinite(q.marketTime) && q.marketTime > now - 30 * MINUTE && q.marketTime <= now + MINUTE) valid[key] = q;
  }
  return valid;
}

export function cachedMacroSnapshot(snap, now) {
  if (!snap?.quotes) return null;
  return { ...snap, _sourceMode: Object.keys(recentQuotes(snap, now)).length ? 'cache' : 'stale' };
}
