export const PERMIT_MS=7*86400000, CHALLENGE_MS=120000, RESERVATION_MS=3600000;
export function quotaStatus(rows, now, install, network, globalCap) {
  const start=Math.floor(now/86400000)*86400000;
  const live=rows.filter(r=>r.created>=start||r.expires>now);
  if(live.filter(r=>r.install===install).length>=3) return 'installation';
  if(live.filter(r=>r.network===network).length>=12) return 'network';
  if(live.length>=globalCap) return 'global';
  return null;
}
