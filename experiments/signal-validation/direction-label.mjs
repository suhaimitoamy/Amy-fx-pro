const SCALE = 1_000_000;
function units(value) {
  if (!Number.isFinite(value)) return null;
  const n = Math.round(value * SCALE);
  return Number.isSafeInteger(n) ? n : null;
}

const validOHLC = b => b && [b.open, b.high, b.low, b.close].every(v => units(v) !== null && units(v) > 0)
  && b.low > 0 && b.low <= Math.min(b.open, b.close) && b.high >= Math.max(b.open, b.close);

function consecutiveWindow(bars, start, period, count) {
  const end = start + period * count;
  const rows = bars.filter(b => b && b.time >= start && b.time < end);
  if (rows.length !== count) return null;
  return rows.every((b, i) => b.time === start + i * period && validOHLC(b)) ? rows : null;
}

export function priorRange(m5, decisionTime) {
  if (!Array.isArray(m5) || !Number.isSafeInteger(decisionTime) || decisionTime % 300 !== 0) return null;
  const rows = consecutiveWindow(m5, decisionTime - 15 * 300, 300, 14);
  if (!rows) return null;
  const total = rows.reduce((s, b) => s + (units(b.high) - units(b.low)), 0);
  const distance = Math.round(total / 14);
  return Number.isSafeInteger(total) && distance > 0 ? distance / SCALE : null;
}

export function directionLabel({ decisionTime, decisionClose, distance, m1 } = {}) {
  if (!Number.isSafeInteger(decisionTime) || decisionTime % 300 !== 0
      || !Number.isFinite(decisionClose) || !Number.isFinite(distance)
      || distance <= 0 || decisionClose <= distance || !Array.isArray(m1)) {
    return { outcome: 'INVALID', reason: 'INPUT' };
  }
  const bars = consecutiveWindow(m1, decisionTime, 60, 15);
  if (!bars) return { outcome: 'INVALID', reason: 'HORIZON_GAP_OR_INVALID' };
  const p = units(decisionClose), d = units(distance);
  const upUnits = p + d, downUnits = p - d;
  if (p === null || d === null || d <= 0 || downUnits <= 0 || !Number.isSafeInteger(upUnits)) {
    return { outcome: 'INVALID', reason: 'INPUT' };
  }
  const upper = upUnits / SCALE, lower = downUnits / SCALE;
  for (const b of bars) {
    const up = units(b.high) >= upUnits, down = units(b.low) <= downUnits;
    if (up || down) return { outcome: up && down ? 'AMBIGUOUS' : up ? 'UP' : 'DOWN', hitOpenTime: b.time, upper, lower };
  }
  return { outcome: 'TIMEOUT', hitOpenTime: null, upper, lower };
}
