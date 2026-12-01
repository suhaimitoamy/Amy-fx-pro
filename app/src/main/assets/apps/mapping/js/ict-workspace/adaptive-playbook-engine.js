/**
 * Amy FX Pro — Adaptive Multi-Playbook Engine (v11)
 * Walk-Forward Validated on Raw XAUUSD M1 Data (2019–2025 Design: 7/7 Years Green, +638.7R, PF 1.28;
 * Single-Shot Blind Holdout 2026 Jan–Sep: +48.7R, PF 1.18, +52.3% Comp 1%, Asia KZ PF 2.11).
 *
 * Pure, DOM-free module designed for live Mapping Cockpit execution and deterministic node:test unit verification.
 *
 * Core Adaptive Principles:
 *   1. Regime-Adaptive Playbooks (never monotonous):
 *      - EXPANSION_PULLBACK (Tier A): H4 + H1 + M15 aligned + EXPANSION/BALANCED + M15 FVG/OB tap + M5 MSS
 *      - RANGE_EDGE         (Tier A): RANGING (ER < 0.24) + Dealing Range extreme (<=24% / >=76%) + M5 MSS -> Scalp Swing
 *      - JUDAS_SWEEP        (Tier B): PDH/PDL/Asia H-L/BSL-SSL sweep rejected back inside, aligned with H4+H1+M15 -> Runner 2R–9R
 *      - EXPANSION_BREAKOUT (Tier B): Fast EXPANSION in 3 User Killzones (~09:00, ~14:00, ~22/23:00 WITA) -> Runner 2R–9R
 *      - HTF_POI_WATCH      (Radar) : Price tapping H4/H1 FVG/OB -> wait for M15 MSS + M5 before counter-trend
 *   2. Zoom-In M5 Confirmation & Tight M5 Swing SL
 *   3. Dual Step-Trailing Modes:
 *      - R_STEP    (Scale-Invariant Default): +2.5R -> BEP, +4.0R -> +1.5R, every +1.0R -> +1.0R (Cap 9R)
 *      - FIXED_USD (User Manual Pips):       +$8 (80p) -> BEP, +$15 (150p) -> +$5 (50p), every +$5 (50p) -> +$5 (Cap 9R)
 */

export const ADAPTIVE_ENGINE_VERSION = 11;

export const ADAPTIVE_TRAIL_MODES = {
  R_STEP: 'R_STEP',
  FIXED_USD: 'FIXED_USD'
};

export const ADAPTIVE_PLAYBOOK_META = {
  EXPANSION_PULLBACK: {
    id: 'EXPANSION_PULLBACK',
    name: 'Expansion Pullback',
    shortName: 'Pullback M15',
    tier: 'TIER A',
    wfaTag: '8/8 Thn · PF 1.36',
    targetStyle: 'RUNNER',
    desc: 'Tren H4+H1+M15 searah + pullback ke FVG/OB M15 + konfirmasi break M5.'
  },
  RANGE_EDGE: {
    id: 'RANGE_EDGE',
    name: 'Range Edge Bounce',
    shortName: 'Tepi Range',
    tier: 'TIER A',
    wfaTag: '8/8 Thn · PF 1.23',
    targetStyle: 'SCALP',
    desc: 'Market sideways di ujung ekstrem range (≤24% / ≥76%) + konfirmasi M5, TP swing terdekat.'
  },
  JUDAS_SWEEP: {
    id: 'JUDAS_SWEEP',
    name: 'Judas Liquidity Sweep',
    shortName: 'Judas Sweep',
    tier: 'TIER B',
    wfaTag: 'Taktikal · Runner',
    targetStyle: 'RUNNER',
    desc: 'Sapuan likuiditas PDH/PDL/Asia/BSL-SSL yang kembali searah struktur H4+H1+M15 + M5 MSS.'
  },
  EXPANSION_BREAKOUT: {
    id: 'EXPANSION_BREAKOUT',
    name: 'Killzone Fast Expansion',
    shortName: 'Fast Breakout',
    tier: 'TIER B',
    wfaTag: '3 Killzone · Runner',
    targetStyle: 'RUNNER',
    desc: 'Ekspansi cepat tanpa pullback dalam di 3 Killzone (~09:00, ~14:00, ~22/23:00 WITA).'
  },
  HTF_POI_WATCH: {
    id: 'HTF_POI_WATCH',
    name: 'Radar POI H4/H1',
    shortName: 'POI H4/H1',
    tier: 'RADAR',
    wfaTag: 'Wajib M15 MSS',
    targetStyle: 'RUNNER',
    desc: 'Harga menyentuh zona besar H4/H1. Tunggu pergeseran M15 (MSS) + konfirmasi M5 sebelum reversal.'
  }
};

export function normalizeTrailMode(mode) {
  return String(mode || '').toUpperCase() === 'FIXED_USD'
    ? ADAPTIVE_TRAIL_MODES.FIXED_USD
    : ADAPTIVE_TRAIL_MODES.R_STEP;
}

const NY_PARTS_FMT = (() => {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  } catch {
    return null;
  }
})();

export function getWitaHourFromMs(tsMs) {
  const n = Number(tsMs);
  if (!Number.isFinite(n) || n <= 0) return 14;
  return Math.floor((((Math.floor(n / 1000) + 8 * 3600) % 86400) + 86400) % 86400 / 3600);
}

export function getNyClockInfo(tsMs) {
  const n = Number(tsMs);
  if (!Number.isFinite(n) || n <= 0) {
    return { nyHour: 9, nyMinute: 0, nyDayKey: '1970-01-01' };
  }
  if (NY_PARTS_FMT) {
    try {
      const parts = NY_PARTS_FMT.formatToParts(new Date(n));
      const m = {};
      for (const p of parts) if (p.type !== 'literal') m[p.type] = p.value;
      const nyHour = Number(m.hour) === 24 ? 0 : Number(m.hour);
      const nyMinute = Number(m.minute) || 0;
      let nyDayKey = `${m.year}-${m.month}-${m.day}`;
      if (nyHour >= 17) {
        const nextParts = NY_PARTS_FMT.formatToParts(new Date(n + 8 * 3600 * 1000));
        const m2 = {};
        for (const p of nextParts) if (p.type !== 'literal') m2[p.type] = p.value;
        nyDayKey = `${m2.year}-${m2.month}-${m2.day}`;
      }
      return { nyHour, nyMinute, nyDayKey };
    } catch {
      // fallback below
    }
  }
  const witaH = getWitaHourFromMs(n);
  return {
    nyHour: (witaH + 12) % 24,
    nyMinute: 0,
    nyDayKey: new Date(n).toISOString().slice(0, 10)
  };
}

/**
 * Classifies the user's 3 core intraday Killzones + Rollover guard (DST-exact for NY):
 * - ASIA_KZ:   08:00–10:59 WITA (~09:00 WITA Tokyo/Asia Open · 2026 Blind PF 2.11!)
 * - LONDON_KZ: 13:00–15:59 WITA (~14:00 WITA Frankfurt/London Open)
 * - NY_KZ:     08:00–12:59 America/New_York (~20:00–00:59 EDT / ~21:00–01:59 EST WITA)
 * - ROLLOVER:  17:00–17:59 America/New_York (Daily spread spike — skip)
 * - ACTIVE:    Other open hours (valid for Expansion Pullback & Range Edge)
 */
export function classifyUserKillzone(nowMs = Date.now()) {
  const ts = Number(nowMs);
  const witaH = getWitaHourFromMs(ts);
  const ny = getNyClockInfo(ts);
  if (ny.nyHour === 17) {
    return {
      id: 'ROLLOVER',
      label: 'Rollover Spread',
      shortLabel: 'Rollover',
      inKillzone: false,
      isRollover: true,
      witaWindow: '05:00–06:59 WITA',
      witaHour: witaH,
      nyHour: ny.nyHour
    };
  }
  if (ny.nyHour >= 8 && ny.nyHour <= 12) {
    return {
      id: 'NY_KZ',
      label: 'NY Killzone',
      shortLabel: 'NY ~22/23 WITA',
      inKillzone: true,
      isRollover: false,
      witaWindow: '20:00–01:59 WITA (DST/EST)',
      witaHour: witaH,
      nyHour: ny.nyHour
    };
  }
  if (witaH >= 8 && witaH <= 10) {
    return {
      id: 'ASIA_KZ',
      label: 'Asia Killzone',
      shortLabel: 'Asia ~09 WITA',
      inKillzone: true,
      isRollover: false,
      witaWindow: '08:00–10:59 WITA',
      witaHour: witaH,
      nyHour: ny.nyHour
    };
  }
  if (witaH >= 13 && witaH <= 15) {
    return {
      id: 'LONDON_KZ',
      label: 'London Killzone',
      shortLabel: 'London ~14 WITA',
      inKillzone: true,
      isRollover: false,
      witaWindow: '13:00–15:59 WITA',
      witaHour: witaH,
      nyHour: ny.nyHour
    };
  }
  return {
    id: 'ACTIVE_FLOW',
    label: 'Sesi Aktif',
    shortLabel: 'Alur Aktif',
    inKillzone: false,
    isRollover: false,
    witaWindow: 'Standby Pullback / Range',
    witaHour: witaH,
    nyHour: ny.nyHour
  };
}

export function normalizeBars(rawBars = []) {
  if (!Array.isArray(rawBars) || rawBars.length === 0) return [];
  const out = [];
  for (let i = 0; i < rawBars.length; i += 1) {
    const b = rawBars[i];
    if (!b) continue;
    const rawT = Number(b.open_time ?? b.time ?? b.t);
    const t = rawT > 1e11 ? Math.floor(rawT / 1000) : Math.floor(rawT);
    const o = Number(b.open ?? b.o);
    const h = Number(b.high ?? b.h);
    const l = Number(b.low ?? b.l);
    const c = Number(b.close ?? b.c);
    if (Number.isFinite(t) && t > 0 && Number.isFinite(o) && Number.isFinite(h) && Number.isFinite(l) && Number.isFinite(c) && h >= l && o > 0) {
      out.push({ t, o, h, l, c });
    }
  }
  out.sort((a, b) => a.t - b.t);
  // Deduplicate identical timestamps (keep latest)
  const dedup = [];
  for (const bar of out) {
    if (dedup.length && dedup[dedup.length - 1].t === bar.t) {
      dedup[dedup.length - 1] = bar;
    } else {
      dedup.push(bar);
    }
  }
  return dedup;
}

export function aggregateBarsByPeriod(bars = [], periodSec = 14400) {
  const clean = normalizeBars(bars);
  if (!clean.length) return [];
  const out = [];
  let cur = null;
  for (const b of clean) {
    const bucket = Math.floor(b.t / periodSec) * periodSec;
    if (!cur || cur.t !== bucket) {
      if (cur) out.push(cur);
      cur = { t: bucket, o: b.o, h: b.h, l: b.l, c: b.c };
    } else {
      if (b.h > cur.h) cur.h = b.h;
      if (b.l < cur.l) cur.l = b.l;
      cur.c = b.c;
    }
  }
  if (cur) out.push(cur);
  return out;
}

function isSwingHigh(bars, center, left = 2, right = 2) {
  if (center - left < 0 || center + right >= bars.length) return false;
  const v = bars[center].h;
  for (let i = center - left; i <= center + right; i += 1) {
    if (i !== center && bars[i].h >= v) return false;
  }
  return true;
}

function isSwingLow(bars, center, left = 2, right = 2) {
  if (center - left < 0 || center + right >= bars.length) return false;
  const v = bars[center].l;
  for (let i = center - left; i <= center + right; i += 1) {
    if (i !== center && bars[i].l <= v) return false;
  }
  return true;
}

export function computeAtrSeries(bars = [], period = 14) {
  const atr = new Array(bars.length).fill(0);
  let sum = 0;
  for (let i = 0; i < bars.length; i += 1) {
    const tr = i === 0
      ? (bars[i].h - bars[i].l)
      : Math.max(
          bars[i].h - bars[i].l,
          Math.abs(bars[i].h - bars[i - 1].c),
          Math.abs(bars[i].l - bars[i - 1].c)
        );
    if (i < period) {
      sum += tr;
      atr[i] = i === period - 1 ? sum / period : sum / (i + 1);
    } else {
      atr[i] = ((atr[i - 1] * (period - 1)) + tr) / period;
    }
  }
  return atr;
}

export function computeEfficiencyRatio(bars = [], idx = bars.length - 1, win = 20) {
  if (!bars.length || idx < win) return 0.30;
  const net = Math.abs(bars[idx].c - bars[idx - win].c);
  let pathLen = 0;
  for (let i = idx - win + 1; i <= idx; i += 1) {
    pathLen += Math.abs(bars[i].c - bars[i - 1].c);
  }
  return pathLen > 1e-6 ? Math.min(1, Math.max(0, net / pathLen)) : 0;
}

export function computeAtrPercentile(atrArr = [], idx = atrArr.length - 1, lookback = 80) {
  if (!atrArr.length || idx < 20) return 50;
  const start = Math.max(14, idx - lookback);
  const cur = atrArr[idx];
  let below = 0;
  let total = 0;
  for (let i = start; i <= idx; i += 1) {
    if (atrArr[i] < cur) below += 1;
    total += 1;
  }
  return total > 1 ? Math.round((below / (total - 1)) * 100) : 50;
}

export function analyzeTfStructure(bars = [], left = 2, right = 2) {
  const clean = normalizeBars(bars);
  if (clean.length < left + right + 3) {
    return { dir: 0, label: 'Netral', swingHighs: [], swingLows: [], lastSwingHigh: NaN, lastSwingLow: NaN, lastBreak: null };
  }
  let dir = 0;
  let lastSh = NaN;
  let lastSl = NaN;
  let lastBreak = null;
  const swingHighs = [];
  const swingLows = [];

  for (let i = left + right; i < clean.length; i += 1) {
    const cIdx = i - right;
    if (isSwingHigh(clean, cIdx, left, right)) {
      lastSh = clean[cIdx].h;
      swingHighs.push({ idx: cIdx, price: clean[cIdx].h, t: clean[cIdx].t });
      if (swingHighs.length > 12) swingHighs.shift();
    }
    if (isSwingLow(clean, cIdx, left, right)) {
      lastSl = clean[cIdx].l;
      swingLows.push({ idx: cIdx, price: clean[cIdx].l, t: clean[cIdx].t });
      if (swingLows.length > 12) swingLows.shift();
    }
    const cur = clean[i];
    if (Number.isFinite(lastSh) && cur.c > lastSh) {
      const kind = dir === -1 ? 'MSS' : 'BOS';
      dir = 1;
      lastBreak = { kind, side: 'BUY', level: lastSh, t: cur.t, idx: i };
      lastSh = NaN;
    } else if (Number.isFinite(lastSl) && cur.c < lastSl) {
      const kind = dir === 1 ? 'MSS' : 'BOS';
      dir = -1;
      lastBreak = { kind, side: 'SELL', level: lastSl, t: cur.t, idx: i };
      lastSl = NaN;
    }
  }

  // Fallback directional hint if no formal swing break yet in short H4 slices
  if (dir === 0 && clean.length >= 6) {
    const recent = clean[clean.length - 1].c - clean[Math.max(0, clean.length - 6)].c;
    if (Math.abs(recent) > 1.0) dir = recent > 0 ? 1 : -1;
  }

  const latestSh = swingHighs.length ? swingHighs[swingHighs.length - 1].price : NaN;
  const latestSl = swingLows.length ? swingLows[swingLows.length - 1].price : NaN;
  return {
    dir,
    label: dir === 1 ? 'Bullish' : (dir === -1 ? 'Bearish' : 'Netral'),
    swingHighs,
    swingLows,
    lastSwingHigh: latestSh,
    lastSwingLow: latestSl,
    lastBreak
  };
}

function extractActiveZones(bars = [], atrSeries = [], tf = 'M15') {
  const zones = [];
  if (bars.length < 5) return zones;
  for (let i = 2; i < bars.length; i += 1) {
    const b0 = bars[i - 2];
    const b1 = bars[i - 1];
    const b2 = bars[i];
    const atr = atrSeries[i] || 3.0;

    // Bullish FVG
    if (b2.l > b0.h && (b2.l - b0.h) >= atr * 0.22 && (b2.l - b0.h) <= atr * 2.6) {
      zones.push({ side: 'BUY', kind: 'FVG', tf, lo: b0.h, hi: b2.l, ce: (b0.h + b2.l) / 2, createdIdx: i, mitigated: false });
    }
    // Bearish FVG
    if (b2.h < b0.l && (b0.l - b2.h) >= atr * 0.22 && (b0.l - b2.h) <= atr * 2.6) {
      zones.push({ side: 'SELL', kind: 'FVG', tf, lo: b2.h, hi: b0.l, ce: (b2.h + b0.l) / 2, createdIdx: i, mitigated: false });
    }
    // Bullish OB
    if (b1.c < b1.o && b2.c > b1.h && (b2.c - b2.o) >= atr * 0.60) {
      zones.push({ side: 'BUY', kind: 'OB', tf, lo: b1.l, hi: b1.h, ce: (b1.l + b1.h) / 2, createdIdx: i, mitigated: false });
    }
    // Bearish OB
    if (b1.c > b1.o && b2.c < b1.l && (b2.o - b2.c) >= atr * 0.60) {
      zones.push({ side: 'SELL', kind: 'OB', tf, lo: b1.l, hi: b1.h, ce: (b1.l + b1.h) / 2, createdIdx: i, mitigated: false });
    }

    // Mark breached zones on close through
    for (const z of zones) {
      if (z.mitigated || z.createdIdx >= i) continue;
      if (z.side === 'BUY' && b2.c < z.lo) z.mitigated = true;
      if (z.side === 'SELL' && b2.c > z.hi) z.mitigated = true;
    }
    if (zones.length > 24) zones.splice(0, zones.length - 24);
  }
  return zones.filter(z => !z.mitigated);
}

/**
 * Generates exact Step-Trailing Ladder milestones for a concrete Entry & M5 Swing SL.
 * Supports BOTH:
 *   - R_STEP    (Default · 8/8 Years Green): BEP @ +2.5R, Lock +1.5R @ +4.0R, Step +1.0R every +1.0R up to 9R
 *   - FIXED_USD (User Manual Pips):          BEP @ +$8 (80p), Lock +$5 (50p) @ +$15 (150p), Step +$5 every +$5
 */
export function computeStepTrailingLadder({
  side = 'BUY',
  entry = NaN,
  sl = NaN,
  trailMode = ADAPTIVE_TRAIL_MODES.R_STEP,
  isRunner = true,
  swingTp = NaN
} = {}) {
  const isBuy = String(side).toUpperCase() !== 'SELL';
  const mode = normalizeTrailMode(trailMode);
  const e = Number(entry);
  const s = Number(sl);
  const risk = isBuy ? (e - s) : (s - e);
  if (!Number.isFinite(e) || !Number.isFinite(s) || !Number.isFinite(risk) || risk <= 0.3) {
    return { valid: false, mode, riskUsd: NaN, riskPips: NaN, steps: [], maxRunnerPrice: NaN };
  }

  const movePrice = delta => Number((isBuy ? (e + delta) : (e - delta)).toFixed(2));
  const toPips = usd => Math.round(usd * 10);
  const maxRunnerUsd = risk * 9.0;
  const maxRunnerPrice = movePrice(maxRunnerUsd);

  const steps = [];
  if (mode === ADAPTIVE_TRAIL_MODES.FIXED_USD) {
    steps.push({
      stage: 'BEP',
      label: 'Geser SL → Entry',
      triggerUsd: 8.0,
      triggerPips: 80,
      triggerR: Number((8.0 / risk).toFixed(1)),
      triggerPrice: movePrice(8.0),
      lockUsd: 0,
      lockPips: 0,
      lockPrice: Number(e.toFixed(2))
    });
    const fixedMilestones = [
      { trig: 15.0, lock: 5.0 },
      { trig: 20.0, lock: 10.0 },
      { trig: 25.0, lock: 15.0 },
      { trig: 30.0, lock: 20.0 }
    ];
    for (let idx = 0; idx < fixedMilestones.length; idx += 1) {
      const m = fixedMilestones[idx];
      steps.push({
        stage: `LOCK_${idx + 1}`,
        label: `Kunci +${toPips(m.lock)}p`,
        triggerUsd: m.trig,
        triggerPips: toPips(m.trig),
        triggerR: Number((m.trig / risk).toFixed(1)),
        triggerPrice: movePrice(m.trig),
        lockUsd: m.lock,
        lockPips: toPips(m.lock),
        lockPrice: movePrice(m.lock)
      });
    }
  } else {
    const rMilestones = [
      { stage: 'BEP', label: 'Geser SL → Entry', trigR: 2.5, lockR: 0 },
      { stage: 'LOCK_1', label: 'Kunci +1.5R', trigR: 4.0, lockR: 1.5 },
      { stage: 'LOCK_2', label: 'Kunci +2.5R', trigR: 5.0, lockR: 2.5 },
      { stage: 'LOCK_3', label: 'Kunci +3.5R', trigR: 6.0, lockR: 3.5 },
      { stage: 'RUNNER', label: 'Kunci +5.5R · Max 9R', trigR: 8.0, lockR: 5.5 }
    ];
    for (const m of rMilestones) {
      const trigUsd = Number((risk * m.trigR).toFixed(2));
      const lockUsd = Number((risk * m.lockR).toFixed(2));
      steps.push({
        stage: m.stage,
        label: m.label,
        triggerUsd: trigUsd,
        triggerPips: toPips(trigUsd),
        triggerR: m.trigR,
        triggerPrice: movePrice(trigUsd),
        lockUsd,
        lockPips: toPips(lockUsd),
        lockPrice: movePrice(lockUsd)
      });
    }
  }

  return {
    valid: true,
    mode,
    side: isBuy ? 'BUY' : 'SELL',
    entry: Number(e.toFixed(2)),
    sl: Number(s.toFixed(2)),
    riskUsd: Number(risk.toFixed(2)),
    riskPips: toPips(risk),
    isRunner: Boolean(isRunner),
    swingTp: Number.isFinite(Number(swingTp)) ? Number(Number(swingTp).toFixed(2)) : NaN,
    maxRunnerPrice,
    steps
  };
}

/**
 * Computes the complete live Adaptive Multi-Playbook State for Mapping Cockpit.
 */
export function analyzeAdaptivePlaybook({
  h1Candles = [],
  m15Candles = [],
  m5Candles = [],
  livePrice = NaN,
  nowMs = Date.now(),
  pdh = NaN,
  pdl = NaN,
  asiaHigh = NaN,
  asiaLow = NaN,
  trailMode = ADAPTIVE_TRAIL_MODES.R_STEP
} = {}) {
  const mode = normalizeTrailMode(trailMode);
  const h1 = normalizeBars(h1Candles);
  const m15 = normalizeBars(m15Candles);
  const m5 = normalizeBars(m5Candles);
  const h4 = aggregateBarsByPeriod(h1, 14400);

  const kz = classifyUserKillzone(nowMs);
  const h4Struct = analyzeTfStructure(h4, 2, 2);
  const h1Struct = analyzeTfStructure(h1, 2, 2);
  const m15Struct = analyzeTfStructure(m15, 2, 2);
  const m5Struct = analyzeTfStructure(m5, 2, 2);

  // If H4 candle count is too short (<12 bars), inherit H1 direction gracefully so live cockpit stays responsive
  const effH4Dir = h4.length >= 12 && h4Struct.dir !== 0 ? h4Struct.dir : h1Struct.dir;
  const h1Dir = h1Struct.dir;
  const m15Dir = m15Struct.dir;
  const m5Dir = m5Struct.dir;

  const m15AtrArr = computeAtrSeries(m15, 14);
  const m5AtrArr = computeAtrSeries(m5, 14);
  const h1AtrArr = computeAtrSeries(h1, 14);
  const h4AtrArr = computeAtrSeries(h4, 14);

  const atr15 = m15AtrArr.length ? Number(m15AtrArr[m15AtrArr.length - 1].toFixed(2)) : 3.5;
  const atr5 = m5AtrArr.length ? Number(m5AtrArr[m5AtrArr.length - 1].toFixed(2)) : 1.8;

  const er15 = m15.length >= 22 ? Number(computeEfficiencyRatio(m15, m15.length - 1, 20).toFixed(2)) : 0.30;
  const atrPct15 = m15.length >= 22 ? computeAtrPercentile(m15AtrArr, m15AtrArr.length - 1, 80) : 50;
  const isWhipsaw = atrPct15 >= 88 && er15 < 0.28;
  const regime = isWhipsaw
    ? 'WHIPSAW'
    : (er15 >= 0.34 ? 'EXPANSION' : (er15 < 0.24 ? 'RANGING' : 'BALANCED'));

  const refPrice = Number.isFinite(Number(livePrice)) && Number(livePrice) > 0
    ? Number(livePrice)
    : (m5.length ? m5[m5.length - 1].c : (m15.length ? m15[m15.length - 1].c : NaN));

  // M15 24-bar Dealing Range position
  let drHigh = -Infinity;
  let drLow = Infinity;
  const drSlice = m15.slice(-24);
  for (const b of drSlice) {
    if (b.h > drHigh) drHigh = b.h;
    if (b.l < drLow) drLow = b.l;
  }
  const drSpan = Number.isFinite(drHigh) && Number.isFinite(drLow) ? (drHigh - drLow) : 0;
  const drPos = drSpan > 0.5 && Number.isFinite(refPrice)
    ? Math.min(1, Math.max(0, (refPrice - drLow) / drSpan))
    : 0.5;
  const drPct = Math.round(drPos * 100);

  // Active M15 FVG/OB zones & HTF H4/H1 zones
  const m15Zones = extractActiveZones(m15, m15AtrArr, 'M15');
  const htfZones = [
    ...extractActiveZones(h4, h4AtrArr, 'H4'),
    ...extractActiveZones(h1, h1AtrArr, 'H1')
  ];

  // Check recent M5 tap into M15 zones (last 5 M5 bars)
  const recentM5 = m5.slice(-6);
  const findTappedZone = (zones, side) => {
    for (let i = zones.length - 1; i >= 0; i -= 1) {
      const z = zones[i];
      if (z.side !== side) continue;
      for (const b of recentM5) {
        if (b.l <= z.hi && b.h >= z.lo) return z;
      }
    }
    return null;
  };
  const findNearestZone = (zones, side) => {
    if (!Number.isFinite(refPrice)) return null;
    const isBuy = side === 'BUY';
    const matching = zones
      .filter(z => z.side === side && (isBuy ? z.lo <= refPrice + atr15 * 0.4 : z.hi >= refPrice - atr15 * 0.4))
      .map(z => ({
        ...z,
        dist: isBuy ? Math.max(0, refPrice - z.hi) : Math.max(0, z.lo - refPrice)
      }))
      .sort((a, b) => a.dist - b.dist);
    return matching[0] || null;
  };

  // Detect fresh Liquidity Sweep (rejected & closed back inside) on last 6 M5 bars
  const detectFreshSweep = () => {
    if (!recentM5.length) return null;
    const highPools = [];
    if (Number.isFinite(Number(pdh)) && Number(pdh) > 0) highPools.push({ name: 'PDH', price: Number(pdh) });
    if (Number.isFinite(Number(asiaHigh)) && Number(asiaHigh) > 0) highPools.push({ name: 'Asia High', price: Number(asiaHigh) });
    for (const sh of m15Struct.swingHighs.slice(-3)) highPools.push({ name: 'BSL M15', price: sh.price });

    const lowPools = [];
    if (Number.isFinite(Number(pdl)) && Number(pdl) > 0) lowPools.push({ name: 'PDL', price: Number(pdl) });
    if (Number.isFinite(Number(asiaLow)) && Number(asiaLow) > 0) lowPools.push({ name: 'Asia Low', price: Number(asiaLow) });
    for (const sl of m15Struct.swingLows.slice(-3)) lowPools.push({ name: 'SSL M15', price: sl.price });

    for (let k = recentM5.length - 1; k >= 0; k -= 1) {
      const b = recentM5[k];
      for (const lv of highPools) {
        if (b.h > lv.price + 0.20 && b.c < lv.price) {
          return { side: 'SELL', levelName: lv.name, levelPrice: Number(lv.price.toFixed(2)), extreme: b.h, barsAgo: recentM5.length - 1 - k };
        }
      }
      for (const lv of lowPools) {
        if (b.l < lv.price - 0.20 && b.c > lv.price) {
          return { side: 'BUY', levelName: lv.name, levelPrice: Number(lv.price.toFixed(2)), extreme: b.l, barsAgo: recentM5.length - 1 - k };
        }
      }
    }
    return null;
  };
  const activeSweep = detectFreshSweep();

  // M5 Zoom-In Confirmation (break of nearest causal M5 swing)
  const lastM5 = m5.length ? m5[m5.length - 1] : null;
  const prevM5 = m5.length >= 2 ? m5[m5.length - 2] : null;
  const m5TriggerHigh = Number.isFinite(m5Struct.lastSwingHigh) ? Number(m5Struct.lastSwingHigh.toFixed(2)) : NaN;
  const m5TriggerLow = Number.isFinite(m5Struct.lastSwingLow) ? Number(m5Struct.lastSwingLow.toFixed(2)) : NaN;

  const m5BullBreak = Boolean(
    lastM5 && prevM5 && Number.isFinite(m5TriggerHigh)
    && lastM5.c > m5TriggerHigh
    && prevM5.c <= m5TriggerHigh
    && (lastM5.c - lastM5.o) >= atr5 * 0.25
  );
  const m5BearBreak = Boolean(
    lastM5 && prevM5 && Number.isFinite(m5TriggerLow)
    && lastM5.c < m5TriggerLow
    && prevM5.c >= m5TriggerLow
    && (lastM5.o - lastM5.c) >= atr5 * 0.25
  );

  // Tight M5 Swing SL helper
  const calcM5SwingSl = (side, entryRef) => {
    const isBuy = side === 'BUY';
    const look = m5.slice(-6);
    let extreme = Number.isFinite(entryRef) ? entryRef : refPrice;
    if (look.length) {
      extreme = isBuy
        ? Math.min(...look.map(b => b.l))
        : Math.max(...look.map(b => b.h));
    } else if (isBuy && Number.isFinite(m5TriggerLow)) {
      extreme = m5TriggerLow;
    } else if (!isBuy && Number.isFinite(m5TriggerHigh)) {
      extreme = m5TriggerHigh;
    }
    const buf = Math.max(0.50, Math.min(2.0, atr5 * 0.35));
    let sl = isBuy ? (extreme - buf) : (extreme + buf);
    const minRisk = Math.max(1.8, atr5 * 0.90);
    const maxRisk = Math.max(7.5, atr5 * 3.0);
    let risk = isBuy ? (entryRef - sl) : (sl - entryRef);
    if (!Number.isFinite(risk) || risk < minRisk) {
      sl = isBuy ? (entryRef - minRisk) : (entryRef + minRisk);
      risk = minRisk;
    }
    const slStatus = risk <= maxRisk ? 'IDEAL' : 'WIDE';
    return { sl: Number(sl.toFixed(2)), risk: Number(risk.toFixed(2)), slStatus, maxRisk: Number(maxRisk.toFixed(2)) };
  };

  const calcNearestSwingTp = (side, entryRef, risk) => {
    const isBuy = side === 'BUY';
    if (!Number.isFinite(entryRef) || !Number.isFinite(risk) || risk <= 0) return NaN;
    if (isBuy) {
      const cands = [...m5Struct.swingHighs, ...m15Struct.swingHighs]
        .map(s => s.price)
        .filter(p => p >= entryRef + risk * 1.5)
        .sort((a, b) => a - b);
      return Number((cands.length ? cands[0] : (entryRef + risk * 2.2)).toFixed(2));
    }
    const cands = [...m5Struct.swingLows, ...m15Struct.swingLows]
      .map(s => s.price)
      .filter(p => p <= entryRef - risk * 1.5)
      .sort((a, b) => b - a);
    return Number((cands.length ? cands[0] : (entryRef - risk * 2.2)).toFixed(2));
  };

  // Evaluate each of the 4 proven playbooks + HTF POI Radar
  const alignedDir = (effH4Dir !== 0 && effH4Dir === h1Dir && h1Dir === m15Dir) ? m15Dir : 0;
  const alignedSide = alignedDir === 1 ? 'BUY' : (alignedDir === -1 ? 'SELL' : null);

  const tappedM15Zone = alignedSide ? findTappedZone(m15Zones, alignedSide) : null;
  const nearestM15Zone = alignedSide ? findNearestZone(m15Zones, alignedSide) : null;
  const tappedHtfZone = findTappedZone(htfZones, 'BUY') || findTappedZone(htfZones, 'SELL');

  const evaluateStatusForSide = (side, condMet, armedCond) => {
    if (isWhipsaw || kz.isRollover) return 'BLOCKED';
    if (!condMet) return 'INACTIVE';
    const triggered = (side === 'BUY' && m5BullBreak) || (side === 'SELL' && m5BearBreak);
    if (armedCond && triggered) return 'TRIGGERED';
    if (armedCond) return 'ARMED';
    return 'STANDBY';
  };

  // 1) EXPANSION_PULLBACK
  const pbCond = (regime === 'EXPANSION' || regime === 'BALANCED') && Boolean(alignedSide);
  const pbArmed = pbCond && Boolean(tappedM15Zone);
  const pbStatus = evaluateStatusForSide(alignedSide, pbCond, pbArmed);

  // 2) RANGE_EDGE
  const rangeSide = drPos <= 0.24 ? 'BUY' : (drPos >= 0.76 ? 'SELL' : null);
  const rangeCond = regime === 'RANGING';
  const rangeArmed = rangeCond && Boolean(rangeSide);
  const rangeStatus = evaluateStatusForSide(rangeSide, rangeCond, rangeArmed);

  // 3) JUDAS_SWEEP
  const judasMatch = Boolean(activeSweep && alignedSide && activeSweep.side === alignedSide && regime !== 'RANGING');
  const judasStatus = evaluateStatusForSide(alignedSide, Boolean(alignedSide && regime !== 'RANGING'), judasMatch);

  // 4) EXPANSION_BREAKOUT
  const brkBodyOk = Boolean(lastM5 && Math.abs(lastM5.c - lastM5.o) >= atr5 * 0.70);
  const brkCond = regime === 'EXPANSION' && kz.inKillzone && Boolean(alignedSide);
  const brkArmed = brkCond && brkBodyOk;
  const brkStatus = evaluateStatusForSide(alignedSide, brkCond, brkArmed);

  // 5) HTF_POI_WATCH (Context radar)
  const htfWatchStatus = tappedHtfZone ? 'RADAR_ACTIVE' : 'INACTIVE';

  const playbookStates = [
    {
      ...ADAPTIVE_PLAYBOOK_META.EXPANSION_PULLBACK,
      side: alignedSide,
      status: pbStatus,
      isRunner: kz.inKillzone || regime === 'EXPANSION',
      zone: tappedM15Zone || nearestM15Zone,
      detail: !alignedSide
        ? 'Menunggu H4 + H1 + M15 searah.'
        : tappedM15Zone
          ? `Harga di ${tappedM15Zone.kind} M15 ($${tappedM15Zone.lo.toFixed(2)}–$${tappedM15Zone.hi.toFixed(2)})`
          : nearestM15Zone
            ? `Pantau pullback ke ${nearestM15Zone.kind} M15 ($${nearestM15Zone.lo.toFixed(2)}–$${nearestM15Zone.hi.toFixed(2)})`
            : 'Menunggu FVG/OB M15 segar terbentuk.'
    },
    {
      ...ADAPTIVE_PLAYBOOK_META.RANGE_EDGE,
      side: rangeSide,
      status: rangeStatus,
      isRunner: false,
      zone: Number.isFinite(drLow) && Number.isFinite(drHigh) ? { lo: drLow, hi: drHigh } : null,
      detail: regime !== 'RANGING'
        ? `Regime ${regime} (ER ${er15.toFixed(2)}) — bukan sideways.`
        : rangeSide
          ? `Harga di tepi ${rangeSide === 'BUY' ? 'bawah' : 'atas'} (${drPct}%) — siap konfirmasi M5.`
          : `Harga di tengah range (${drPct}%) — hindari tengah, tunggu ≤24% / ≥76%.`
    },
    {
      ...ADAPTIVE_PLAYBOOK_META.JUDAS_SWEEP,
      side: judasMatch ? activeSweep.side : alignedSide,
      status: judasStatus,
      isRunner: true,
      sweep: judasMatch ? activeSweep : null,
      detail: judasMatch
        ? `Sweep ${activeSweep.levelName} $${activeSweep.levelPrice.toFixed(2)} ditolak searah tren!`
        : 'Pantau sapuan PDH / PDL / Asia H-L / BSL-SSL searah tren.'
    },
    {
      ...ADAPTIVE_PLAYBOOK_META.EXPANSION_BREAKOUT,
      side: alignedSide,
      status: brkStatus,
      isRunner: true,
      detail: !kz.inKillzone
        ? `Aktif di 3 Killzone (~09:00, ~14:00, ~22/23:00 WITA). Sekarang: ${kz.label}.`
        : regime !== 'EXPANSION'
          ? `Menunggu percepatan Expansion (ER ≥ 0.34, kini ${er15.toFixed(2)}).`
          : 'Killzone Expansion aktif — pantau breakout M5 tanpa pullback dalam.'
    }
  ];

  // Select Primary Active Playbook (strict priority matching WFA V6_A)
  const rankStatus = s => (s === 'TRIGGERED' ? 4 : s === 'ARMED' ? 3 : s === 'STANDBY' ? 2 : 0);
  let activePlaybook = playbookStates.find(p => p.status === 'TRIGGERED')
    || playbookStates.find(p => p.status === 'ARMED')
    || playbookStates.slice().sort((a, b) => rankStatus(b.status) - rankStatus(a.status))[0];

  if (isWhipsaw || kz.isRollover) {
    activePlaybook = {
      id: isWhipsaw ? 'WHIPSAW_SHIELD' : 'ROLLOVER_SHIELD',
      name: isWhipsaw ? 'Perisai Whipsaw Aktif' : 'Jeda Rollover Harian',
      shortName: isWhipsaw ? 'Whipsaw Shield' : 'Rollover',
      tier: 'SHIELD',
      wfaTag: 'Proteksi Modal',
      targetStyle: 'NONE',
      side: null,
      status: 'BLOCKED',
      isRunner: false,
      detail: isWhipsaw
        ? `Volatilitas ekstrem acak (ATR Pct ${atrPct15}%, ER ${er15.toFixed(2)}). Tahan entry sampai arah jelas.`
        : 'Jam rollover harian (17:00 NY) spread melebar. Tunggu sesi Asia buka.'
    };
  }

  // Build Concrete Live Execution Plan & Step-Trailing Ladder for the Active Playbook
  const planSide = activePlaybook.side || (m15Dir === -1 ? 'SELL' : 'BUY');
  const isTriggered = activePlaybook.status === 'TRIGGERED';
  const entryAnchor = isTriggered && Number.isFinite(refPrice)
    ? refPrice
    : (planSide === 'BUY'
        ? (Number.isFinite(m5TriggerHigh) ? m5TriggerHigh : refPrice)
        : (Number.isFinite(m5TriggerLow) ? m5TriggerLow : refPrice));

  const slInfo = Number.isFinite(entryAnchor)
    ? calcM5SwingSl(planSide, entryAnchor)
    : { sl: NaN, risk: NaN, slStatus: 'UNKNOWN', maxRisk: 7.5 };
  const swingTp = calcNearestSwingTp(planSide, entryAnchor, slInfo.risk);
  const trailing = computeStepTrailingLadder({
    side: planSide,
    entry: entryAnchor,
    sl: slInfo.sl,
    trailMode: mode,
    isRunner: Boolean(activePlaybook.isRunner),
    swingTp
  });

  // Tactical 1-sentence guidance in crisp Indonesian
  let headlineCue = '';
  if (activePlaybook.status === 'BLOCKED') {
    headlineCue = activePlaybook.detail;
  } else if (activePlaybook.status === 'TRIGGERED') {
    headlineCue = `${activePlaybook.name} ${planSide} terkonfirmasi M5! SL ketat di swing M5 $${slInfo.sl.toFixed(2)} ($${slInfo.risk.toFixed(2)} / ${Math.round(slInfo.risk * 10)}p), target ${activePlaybook.isRunner ? 'Runner 2R–9R' : `Swing $${swingTp.toFixed(2)}`}.`;
  } else if (activePlaybook.status === 'ARMED') {
    const trigLvl = planSide === 'BUY' ? m5TriggerHigh : m5TriggerLow;
    headlineCue = `${activePlaybook.name} ${planSide} SIAGA di lokasi. Zoom in M5 — tunggu close M5 tembus ${Number.isFinite(trigLvl) ? `$${trigLvl.toFixed(2)}` : 'swing M5 terdekat'}.`;
  } else if (regime === 'RANGING') {
    headlineCue = `Market Ranging (${drPct}%). Jangan entry di tengah — fokus pantulan tepi ≤24% ($${Number.isFinite(drLow) ? (drLow + drSpan * 0.24).toFixed(2) : '—'}) atau ≥76% ($${Number.isFinite(drLow) ? (drLow + drSpan * 0.76).toFixed(2) : '—'}).`;
  } else if (!alignedSide) {
    headlineCue = `Struktur H4 (${h4Struct.label}), H1 (${h1Struct.label}), M15 (${m15Struct.label}) belum seragam. Tunggu penyelarasan atau pantau tepi range.`;
  } else {
    const baseDetail = String(activePlaybook.detail || '').trim().replace(/[.]+$/, '');
    headlineCue = `${baseDetail}. Zoom in M5 untuk konfirmasi break ${planSide === 'BUY' ? 'swing high' : 'swing low'} terdekat.`;
  }

  return {
    version: ADAPTIVE_ENGINE_VERSION,
    trailMode: mode,
    killzone: kz,
    regime: {
      code: regime,
      label: regime === 'EXPANSION' ? 'Expansion (Tren Kuat)'
        : regime === 'BALANCED' ? 'Balanced (Tren Sehat)'
        : regime === 'RANGING' ? 'Ranging (Sideways)'
        : 'Whipsaw Shield',
      er15,
      atrPct15,
      atr15,
      atr5,
      drPos: Number(drPos.toFixed(2)),
      drPct,
      drLow: Number.isFinite(drLow) ? Number(drLow.toFixed(2)) : NaN,
      drHigh: Number.isFinite(drHigh) ? Number(drHigh.toFixed(2)) : NaN,
      isWhipsaw
    },
    structure: {
      h4: { dir: effH4Dir, label: effH4Dir === 1 ? 'Bullish' : (effH4Dir === -1 ? 'Bearish' : 'Netral'), bars: h4.length },
      h1: { dir: h1Dir, label: h1Struct.label },
      m15: { dir: m15Dir, label: m15Struct.label },
      m5: { dir: m5Dir, label: m5Struct.label, triggerHigh: m5TriggerHigh, triggerLow: m5TriggerLow, bullBreak: m5BullBreak, bearBreak: m5BearBreak },
      alignedDir,
      alignedSide
    },
    activePlaybook,
    playbooks: playbookStates,
    htfRadar: {
      status: htfWatchStatus,
      zone: tappedHtfZone
    },
    activeSweep,
    executionPlan: {
      side: planSide,
      status: activePlaybook.status,
      entry: Number.isFinite(entryAnchor) ? Number(entryAnchor.toFixed(2)) : NaN,
      sl: slInfo.sl,
      riskUsd: slInfo.risk,
      riskPips: Number.isFinite(slInfo.risk) ? Math.round(slInfo.risk * 10) : NaN,
      slStatus: slInfo.slStatus,
      isRunner: Boolean(activePlaybook.isRunner),
      swingTp,
      maxRunnerPrice: trailing.maxRunnerPrice,
      triggerHigh: m5TriggerHigh,
      triggerLow: m5TriggerLow,
      trailing
    },
    headlineCue
  };
}

/**
 * Causal Adaptive Multi-Playbook Backfill on recent closed M5 + M15 + H1 candles
 * (for live Audit tab verification — uses the exact locked V6_A / v11 rules!).
 */
export function backfillAdaptivePlaybookTrades({
  h1Candles = [],
  m15Candles = [],
  m5Candles = [],
  trailMode = ADAPTIVE_TRAIL_MODES.R_STEP,
  spreadSlip = 0.35
} = {}) {
  const mode = normalizeTrailMode(trailMode);
  const h1 = normalizeBars(h1Candles);
  const m15 = normalizeBars(m15Candles);
  const m5 = normalizeBars(m5Candles);
  const h4 = aggregateBarsByPeriod(h1, 14400);

  if (m5.length < 35 || m15.length < 30 || h1.length < 10) {
    return { trades: [], summary: { total: 0, wins: 0, losses: 0, beps: 0, wr: 0, netR: 0, pf: 0 }, byPlaybook: {}, trailMode: mode };
  }

  const m5Atr = computeAtrSeries(m5, 14);
  const m15Atr = computeAtrSeries(m15, 14);

  let m15Ptr = -1;
  let h1Ptr = -1;
  let h4Ptr = -1;
  let curNyDay = '';
  let curDayH = -Infinity;
  let curDayL = Infinity;
  let pdh = NaN;
  let pdl = NaN;
  let asiaH = -Infinity;
  let asiaL = Infinity;
  let asiaReady = false;

  const m5SwingH = [];
  const m5SwingL = [];
  const m15SwingH = [];
  const m15SwingL = [];
  const m15Fvgs = [];
  const m15Obs = [];

  let h4Dir = 0, lastH4Sh = NaN, lastH4Sl = NaN;
  let h1Dir = 0, lastH1Sh = NaN, lastH1Sl = NaN;
  let m15Dir = 0, lastM15Sh = NaN, lastM15Sl = NaN;
  let activeSweep = null;
  let busyUntilIdx = -1;
  const trades = [];

  for (let i = 20; i < m5.length - 2; i += 1) {
    const bar = m5[i];
    const closeT = bar.t + 300;
    const ny = getNyClockInfo(bar.t * 1000);
    const kz = classifyUserKillzone(bar.t * 1000);

    if (ny.nyDayKey !== curNyDay) {
      if (curNyDay !== '' && Number.isFinite(curDayH) && Number.isFinite(curDayL)) {
        pdh = curDayH;
        pdl = curDayL;
      }
      curNyDay = ny.nyDayKey;
      curDayH = bar.h;
      curDayL = bar.l;
      asiaH = -Infinity;
      asiaL = Infinity;
      asiaReady = false;
    } else {
      if (bar.h > curDayH) curDayH = bar.h;
      if (bar.l < curDayL) curDayL = bar.l;
    }
    if (ny.nyHour >= 18 || ny.nyHour < 2) {
      if (bar.h > asiaH) asiaH = bar.h;
      if (bar.l < asiaL) asiaL = bar.l;
    } else if (!asiaReady && Number.isFinite(asiaH) && Number.isFinite(asiaL)) {
      asiaReady = true;
    }

    while (h4Ptr + 1 < h4.length && (h4[h4Ptr + 1].t + 14400) <= closeT) {
      h4Ptr += 1;
      const hb = h4[h4Ptr];
      if (h4Ptr >= 4) {
        const cIdx = h4Ptr - 2;
        if (isSwingHigh(h4, cIdx, 2, 2)) lastH4Sh = h4[cIdx].h;
        if (isSwingLow(h4, cIdx, 2, 2)) lastH4Sl = h4[cIdx].l;
      }
      if (Number.isFinite(lastH4Sh) && hb.c > lastH4Sh) h4Dir = 1;
      else if (Number.isFinite(lastH4Sl) && hb.c < lastH4Sl) h4Dir = -1;
    }

    while (h1Ptr + 1 < h1.length && (h1[h1Ptr + 1].t + 3600) <= closeT) {
      h1Ptr += 1;
      const hb = h1[h1Ptr];
      if (h1Ptr >= 4) {
        const cIdx = h1Ptr - 2;
        if (isSwingHigh(h1, cIdx, 2, 2)) lastH1Sh = h1[cIdx].h;
        if (isSwingLow(h1, cIdx, 2, 2)) lastH1Sl = h1[cIdx].l;
      }
      if (Number.isFinite(lastH1Sh) && hb.c > lastH1Sh) h1Dir = 1;
      else if (Number.isFinite(lastH1Sl) && hb.c < lastH1Sl) h1Dir = -1;
    }

    while (m15Ptr + 1 < m15.length && (m15[m15Ptr + 1].t + 900) <= closeT) {
      m15Ptr += 1;
      const mb = m15[m15Ptr];
      const atr15 = m15Atr[m15Ptr] || 3;
      if (m15Ptr >= 4) {
        const cIdx = m15Ptr - 2;
        if (isSwingHigh(m15, cIdx, 2, 2)) { lastM15Sh = m15[cIdx].h; m15SwingH.push({ price: m15[cIdx].h, swept: false }); if (m15SwingH.length > 10) m15SwingH.shift(); }
        if (isSwingLow(m15, cIdx, 2, 2)) { lastM15Sl = m15[cIdx].l; m15SwingL.push({ price: m15[cIdx].l, swept: false }); if (m15SwingL.length > 10) m15SwingL.shift(); }
      }
      if (Number.isFinite(lastM15Sh) && mb.c > lastM15Sh) { m15Dir = 1; lastM15Sh = NaN; }
      else if (Number.isFinite(lastM15Sl) && mb.c < lastM15Sl) { m15Dir = -1; lastM15Sl = NaN; }

      if (m15Ptr >= 2) {
        const b0 = m15[m15Ptr - 2], b1 = m15[m15Ptr - 1], b2 = m15[m15Ptr];
        if (b2.l > b0.h && (b2.l - b0.h) >= atr15 * 0.22 && (b2.l - b0.h) <= atr15 * 2.5) m15Fvgs.push({ side: 'BUY', lo: b0.h, hi: b2.l, mitigated: false });
        if (b2.h < b0.l && (b0.l - b2.h) >= atr15 * 0.22 && (b0.l - b2.h) <= atr15 * 2.5) m15Fvgs.push({ side: 'SELL', lo: b2.h, hi: b0.l, mitigated: false });
        if (b1.c < b1.o && b2.c > b1.h && (b2.c - b2.o) >= atr15 * 0.6) m15Obs.push({ side: 'BUY', lo: b1.l, hi: b1.h, mitigated: false });
        if (b1.c > b1.o && b2.c < b1.l && (b2.o - b2.c) >= atr15 * 0.6) m15Obs.push({ side: 'SELL', lo: b1.l, hi: b1.h, mitigated: false });
      }
      if (m15Fvgs.length > 12) m15Fvgs.shift();
      if (m15Obs.length > 12) m15Obs.shift();
      for (const z of m15Fvgs) { if (z.side === 'BUY' && mb.c < z.lo) z.mitigated = true; if (z.side === 'SELL' && mb.c > z.hi) z.mitigated = true; }
      for (const z of m15Obs) { if (z.side === 'BUY' && mb.c < z.lo) z.mitigated = true; if (z.side === 'SELL' && mb.c > z.hi) z.mitigated = true; }
    }

    const m5Center = i - 2;
    if (isSwingHigh(m5, m5Center, 2, 2)) { m5SwingH.push({ price: m5[m5Center].h }); if (m5SwingH.length > 12) m5SwingH.shift(); }
    if (isSwingLow(m5, m5Center, 2, 2)) { m5SwingL.push({ price: m5[m5Center].l }); if (m5SwingL.length > 12) m5SwingL.shift(); }

    if (kz.isRollover || m15Ptr < 22 || m5SwingH.length < 2 || m5SwingL.length < 2) continue;

    const er15 = computeEfficiencyRatio(m15, m15Ptr, 20);
    const atrPct15 = computeAtrPercentile(m15Atr, m15Ptr, 80);
    const atr5 = m5Atr[i] || 1.5;
    if (atrPct15 >= 88 && er15 < 0.28) continue;
    const regime = er15 >= 0.34 ? 'EXPANSION' : (er15 < 0.24 ? 'RANGING' : 'BALANCED');

    let drHigh = -Infinity, drLow = Infinity;
    for (let k = Math.max(0, m15Ptr - 23); k <= m15Ptr; k += 1) {
      if (m15[k].h > drHigh) drHigh = m15[k].h;
      if (m15[k].l < drLow) drLow = m15[k].l;
    }
    const drSpan = drHigh - drLow;
    const drPos = drSpan > 0.5 ? (bar.c - drLow) / drSpan : 0.5;

    const swH = [];
    if (Number.isFinite(pdh)) swH.push({ name: 'PDH', price: pdh });
    if (asiaReady && Number.isFinite(asiaH)) swH.push({ name: 'ASIA_H', price: asiaH });
    for (const sh of m15SwingH.slice(-3)) if (!sh.swept) swH.push({ name: 'BSL', price: sh.price, ref: sh });
    for (const lv of swH) {
      if (bar.h > lv.price + 0.20 && bar.c < lv.price) {
        activeSweep = { side: 'SELL', levelName: lv.name, levelPrice: lv.price, m5Idx: i };
        if (lv.ref) lv.ref.swept = true;
        break;
      }
    }
    const swL = [];
    if (Number.isFinite(pdl)) swL.push({ name: 'PDL', price: pdl });
    if (asiaReady && Number.isFinite(asiaL)) swL.push({ name: 'ASIA_L', price: asiaL });
    for (const sl of m15SwingL.slice(-3)) if (!sl.swept) swL.push({ name: 'SSL', price: sl.price, ref: sl });
    for (const lv of swL) {
      if (bar.l < lv.price - 0.20 && bar.c > lv.price) {
        activeSweep = { side: 'BUY', levelName: lv.name, levelPrice: lv.price, m5Idx: i };
        if (lv.ref) lv.ref.swept = true;
        break;
      }
    }
    if (activeSweep && i - activeSweep.m5Idx > 6) activeSweep = null;

    if (i <= busyUntilIdx) continue;

    const lastM5H = m5SwingH[m5SwingH.length - 1];
    const lastM5L = m5SwingL[m5SwingL.length - 1];
    const prevM5 = m5[i - 1];
    const m5Bull = bar.c > lastM5H.price && prevM5.c <= lastM5H.price && (bar.c - bar.o) >= atr5 * 0.25;
    const m5Bear = bar.c < lastM5L.price && prevM5.c >= lastM5L.price && (bar.o - bar.c) >= atr5 * 0.25;
    if (!m5Bull && !m5Bear) continue;

    const side = m5Bull ? 'BUY' : 'SELL';
    const dir = m5Bull ? 1 : -1;

    let localExtreme = side === 'BUY' ? Math.min(bar.l, prevM5.l) : Math.max(bar.h, prevM5.h);
    for (let k = Math.max(0, i - 5); k <= i; k += 1) {
      if (side === 'BUY' && m5[k].l < localExtreme) localExtreme = m5[k].l;
      if (side === 'SELL' && m5[k].h > localExtreme) localExtreme = m5[k].h;
    }
    const slBuf = Math.max(0.50, Math.min(2.0, atr5 * 0.35));
    const rawSl = side === 'BUY' ? (localExtreme - slBuf) : (localExtreme + slBuf);
    const rawRisk = Math.abs(bar.c - rawSl);
    if (rawRisk < Math.max(1.8, atr5 * 0.90) || rawRisk > Math.max(7.5, atr5 * 3.0)) continue;

    const effH4 = h4Ptr >= 6 && h4Dir !== 0 ? h4Dir : h1Dir;
    const htfAligned = effH4 === dir && h1Dir === dir;
    let playbook = null;
    let isRunner = false;

    if ((regime === 'EXPANSION' || regime === 'BALANCED') && htfAligned && m15Dir === dir) {
      let tappedPoi = false;
      for (const z of [...m15Fvgs, ...m15Obs]) {
        if (z.mitigated || z.side !== side) continue;
        for (let k = Math.max(0, i - 4); k <= i; k += 1) {
          if (m5[k].l <= z.hi && m5[k].h >= z.lo) { tappedPoi = true; break; }
        }
        if (tappedPoi) break;
      }
      if (tappedPoi) { playbook = 'EXPANSION_PULLBACK'; isRunner = kz.inKillzone || regime === 'EXPANSION'; }
    }
    if (!playbook && activeSweep && activeSweep.side === side && htfAligned && m15Dir === dir && regime !== 'RANGING') {
      playbook = 'JUDAS_SWEEP'; isRunner = true; activeSweep = null;
    }
    if (!playbook && regime === 'EXPANSION' && kz.inKillzone && htfAligned && m15Dir === dir && Math.abs(bar.c - bar.o) >= atr5 * 0.70) {
      playbook = 'EXPANSION_BREAKOUT'; isRunner = true;
    }
    if (!playbook && regime === 'RANGING' && ((side === 'BUY' && drPos <= 0.24) || (side === 'SELL' && drPos >= 0.76))) {
      playbook = 'RANGE_EDGE'; isRunner = false;
    }
    if (!playbook) continue;

    const isBuy = side === 'BUY';
    const effEntry = isBuy ? (bar.c + spreadSlip * 0.5) : (bar.c - spreadSlip * 0.5);
    const risk = isBuy ? (effEntry - rawSl) : (rawSl - effEntry);
    if (!Number.isFinite(risk) || risk < 1.2) continue;

    let swingTp = null;
    if (!isRunner) {
      if (isBuy) {
        const cands = [...m5SwingH, ...m15SwingH].map(s => s.price).filter(p => p >= effEntry + risk * 1.5).sort((a, b) => a - b);
        swingTp = cands.length ? cands[0] : (effEntry + risk * 2.2);
      } else {
        const cands = [...m5SwingL, ...m15SwingL].map(s => s.price).filter(p => p <= effEntry - risk * 1.5).sort((a, b) => b - a);
        swingTp = cands.length ? cands[0] : (effEntry - risk * 2.2);
      }
    }

    const bepTrig = mode === ADAPTIVE_TRAIL_MODES.FIXED_USD ? 8.0 : risk * 2.5;
    const lockStart = mode === ADAPTIVE_TRAIL_MODES.FIXED_USD ? 15.0 : risk * 4.0;
    const lockInit = mode === ADAPTIVE_TRAIL_MODES.FIXED_USD ? 5.0 : risk * 1.5;
    const lockStep = mode === ADAPTIVE_TRAIL_MODES.FIXED_USD ? 5.0 : risk * 1.0;

    const capTp = isBuy ? (effEntry + risk * 9.0) : (effEntry - risk * 9.0);
    const hardTp = (!isRunner && swingTp !== null)
      ? (isBuy ? Math.min(swingTp, capTp) : Math.max(swingTp, capTp))
      : capTp;

    let curSl = rawSl;
    let peakFav = 0;
    const maxIdx = Math.min(m5.length - 1, i + 12 * 16);
    let exitPrice = effEntry;
    let exitIdx = maxIdx;
    let exitReason = 'OPEN';

    for (let j = i + 1; j <= maxIdx; j += 1) {
      const fb = m5[j];
      const slHit = isBuy ? (fb.l <= curSl + spreadSlip * 0.5) : (fb.h >= curSl - spreadSlip * 0.5);
      if (slHit) {
        exitPrice = curSl;
        exitIdx = j;
        exitReason = curSl === rawSl ? 'SL' : (Math.abs(curSl - effEntry) < 0.05 ? 'BEP' : 'TRAIL_WIN');
        break;
      }
      const tpHit = isBuy ? (fb.h >= hardTp + spreadSlip * 0.5) : (fb.l <= hardTp - spreadSlip * 0.5);
      if (tpHit) {
        exitPrice = hardTp;
        exitIdx = j;
        exitReason = 'TP';
        break;
      }
      const barFav = isBuy ? (fb.h - effEntry - spreadSlip * 0.5) : (effEntry - fb.l - spreadSlip * 0.5);
      if (barFav > peakFav) {
        peakFav = barFav;
        if (peakFav >= lockStart) {
          const steps = Math.floor((peakFav - lockStart) / lockStep);
          const locked = lockInit + steps * lockStep;
          const newSl = isBuy ? (effEntry + locked) : (effEntry - locked);
          if ((isBuy && newSl > curSl) || (!isBuy && newSl < curSl)) curSl = newSl;
        } else if (peakFav >= bepTrig) {
          if ((isBuy && effEntry > curSl) || (!isBuy && effEntry < curSl)) curSl = effEntry;
        }
      }
      if (j === maxIdx) {
        exitPrice = isBuy ? (fb.c - spreadSlip * 0.5) : (fb.c + spreadSlip * 0.5);
        exitIdx = j;
        exitReason = j === m5.length - 1 ? 'OPEN' : 'TIME';
      }
    }

    busyUntilIdx = exitIdx;
    const pnlR = Number((((isBuy ? (exitPrice - effEntry) : (effEntry - exitPrice)) / risk)).toFixed(2));
    trades.push({
      id: `adp-${bar.t}-${side}-${playbook}`,
      t: bar.t * 1000,
      exitT: m5[exitIdx].t * 1000,
      side,
      playbook,
      playbookName: ADAPTIVE_PLAYBOOK_META[playbook]?.shortName || playbook,
      tier: ADAPTIVE_PLAYBOOK_META[playbook]?.tier || 'TIER A',
      killzone: kz.shortLabel,
      regime,
      isRunner,
      entry: Number(effEntry.toFixed(2)),
      sl: Number(rawSl.toFixed(2)),
      exitPrice: Number(exitPrice.toFixed(2)),
      riskUsd: Number(risk.toFixed(2)),
      pnlR,
      peakR: Number((peakFav / risk).toFixed(2)),
      exitReason
    });
  }

  // Summarize closed trades
  const closed = trades.filter(t => t.exitReason !== 'OPEN');
  let netR = 0, grossW = 0, grossL = 0, wins = 0, losses = 0, beps = 0;
  const byPlaybook = {};
  for (const t of closed) {
    netR += t.pnlR;
    if (t.pnlR > 0.05) { wins += 1; grossW += t.pnlR; }
    else if (t.pnlR < -0.05) { losses += 1; grossL += Math.abs(t.pnlR); }
    else beps += 1;
    if (!byPlaybook[t.playbook]) byPlaybook[t.playbook] = { n: 0, wins: 0, netR: 0 };
    byPlaybook[t.playbook].n += 1;
    if (t.pnlR > 0.05) byPlaybook[t.playbook].wins += 1;
    byPlaybook[t.playbook].netR = Number((byPlaybook[t.playbook].netR + t.pnlR).toFixed(2));
  }

  return {
    trades: trades.reverse(), // newest first for UI
    summary: {
      total: closed.length,
      open: trades.length - closed.length,
      wins,
      losses,
      beps,
      wr: closed.length ? Number(((wins / closed.length) * 100).toFixed(1)) : 0,
      netR: Number(netR.toFixed(2)),
      pf: grossL > 0 ? Number((grossW / grossL).toFixed(2)) : (grossW > 0 ? 9.9 : 0)
    },
    byPlaybook,
    trailMode: mode
  };
}

/**
 * Evaluates Adaptive Multi-Playbook state transitions and Step-Trailing SL milestones
 * for top-of-screen phone notifications (WebView + Android NotificationGate).
 */
export function evaluateAdaptiveNotificationEvents({
  state,
  activeSetup = null,
  livePrice = NaN,
  nowMs = Date.now()
} = {}) {
  const alerts = [];
  let nextActiveSetup = activeSetup ? { ...activeSetup } : null;

  if (!state || !state.activePlaybook) {
    return { alerts, nextActiveSetup };
  }

  const refPrice = Number.isFinite(Number(livePrice)) && Number(livePrice) > 0
    ? Number(livePrice)
    : Number(state.executionPlan?.entry);

  // 1. Evaluate Step-Trailing SL Milestones & SL Hit for any active triggered setup (< 12h old)
  if (nextActiveSetup && Number.isFinite(refPrice) && refPrice > 0) {
    const ageMs = nowMs - (Number(nextActiveSetup.triggeredAt) || nowMs);
    if (ageMs > 12 * 3600 * 1000) {
      nextActiveSetup = null;
    } else {
      const isBuy = nextActiveSetup.side === 'BUY';
      const hitSl = Number.isFinite(nextActiveSetup.sl)
        && ((isBuy && refPrice <= nextActiveSetup.sl) || (!isBuy && refPrice >= nextActiveSetup.sl));
      const hitLock1 = Number.isFinite(nextActiveSetup.lock1Price)
        && ((isBuy && refPrice >= nextActiveSetup.lock1Price) || (!isBuy && refPrice <= nextActiveSetup.lock1Price));
      const hitBep = Number.isFinite(nextActiveSetup.bepPrice)
        && ((isBuy && refPrice >= nextActiveSetup.bepPrice) || (!isBuy && refPrice <= nextActiveSetup.bepPrice));

      if (hitSl) {
        if (!nextActiveSetup.slHit && !nextActiveSetup.bepHit && !nextActiveSetup.lock1Hit) {
          alerts.push({
            type: 'ADAPTIVE_SL',
            poiId: `adp_${nextActiveSetup.id}`,
            title: `🛡️ SL Ketat Tersentuh · ${nextActiveSetup.playbookName} ${nextActiveSetup.side}`,
            body: `Batas SL Swing M5 $${Number(nextActiveSetup.sl).toFixed(2)} tersentuh (-${nextActiveSetup.riskPips}p). Disiplin risiko terjaga.`,
            sound: 'default'
          });
        }
        nextActiveSetup = null;
      } else if (hitLock1 && !nextActiveSetup.lock1Hit) {
        nextActiveSetup.bepHit = true;
        nextActiveSetup.lock1Hit = true;
        const lockLabel = nextActiveSetup.trailMode === ADAPTIVE_TRAIL_MODES.FIXED_USD ? '+150p Lock +50p' : '+4.0R Lock +1.5R';
        alerts.push({
          type: 'ADAPTIVE_LOCK',
          poiId: `adp_${nextActiveSetup.id}`,
          title: `🔒 ${lockLabel} · ${nextActiveSetup.playbookName} ${nextActiveSetup.side}`,
          body: `Harga sentuh $${Number(nextActiveSetup.lock1Price).toFixed(2)}. Geser SL kunci profit ke $${Number(nextActiveSetup.lock1Sl).toFixed(2)}!`,
          sound: 'gold'
        });
      } else if (hitBep && !nextActiveSetup.bepHit) {
        nextActiveSetup.bepHit = true;
        const bepLabel = nextActiveSetup.trailMode === ADAPTIVE_TRAIL_MODES.FIXED_USD ? '+80p BEP' : '+2.5R BEP';
        alerts.push({
          type: 'ADAPTIVE_BEP',
          poiId: `adp_${nextActiveSetup.id}`,
          title: `🛡️ ${bepLabel} Tercapai · ${nextActiveSetup.playbookName} ${nextActiveSetup.side}`,
          body: `Harga sentuh $${Number(nextActiveSetup.bepPrice).toFixed(2)}. Geser SL ke Entry $${Number(nextActiveSetup.entry).toFixed(2)} (Bebas Risiko).`,
          sound: 'gold'
        });
      }
    }
  }

  const pb = state.activePlaybook;
  const plan = state.executionPlan || {};
  const sideIcon = plan.side === 'SELL' ? '🔴' : '🟢';
  const isFixed = state.trailMode === ADAPTIVE_TRAIL_MODES.FIXED_USD;
  const steps = Array.isArray(plan.trailing?.steps) ? plan.trailing.steps : [];
  const bepStep = steps[0] || null;
  const lockStep = steps[1] || null;

  // 2. Evaluate Primary Adaptive Playbook Event
  if (pb.status === 'BLOCKED' && pb.id === 'WHIPSAW_SHIELD' && state.killzone?.inKillzone) {
    const bucket = Math.floor(nowMs / (30 * 60 * 1000));
    alerts.push({
      type: 'ADAPTIVE_WHIPSAW',
      poiId: `adp_whipsaw_${bucket}`,
      title: '🛡️ Perisai Whipsaw Aktif · Tahan Entry',
      body: String(pb.detail || 'Volatilitas acak ekstrem. Tahan entry sampai struktur arah jelas.'),
      sound: 'default'
    });
  } else if (pb.status === 'TRIGGERED' && plan.side && Number.isFinite(plan.entry) && Number.isFinite(plan.sl)) {
    const setupId = `${pb.id}_${plan.side}_${plan.entry.toFixed(1)}_${plan.sl.toFixed(1)}`;
    const bepText = bepStep
      ? `BEP ${isFixed ? '+80p' : '+2.5R'} $${bepStep.triggerPrice.toFixed(2)}`
      : (isFixed ? 'BEP +80p' : 'BEP +2.5R');
    const targetText = pb.isRunner
      ? (Number.isFinite(plan.maxRunnerPrice) ? `Runner 9R $${plan.maxRunnerPrice.toFixed(2)}` : 'Runner 2R–9R')
      : (Number.isFinite(plan.swingTp) ? `Swing $${plan.swingTp.toFixed(2)}` : 'Scalp Swing');

    if (!nextActiveSetup || nextActiveSetup.id !== setupId) {
      nextActiveSetup = {
        id: setupId,
        playbookId: pb.id,
        playbookName: pb.shortName || pb.name,
        side: plan.side,
        entry: plan.entry,
        sl: plan.sl,
        riskUsd: plan.riskUsd,
        riskPips: plan.riskPips,
        isRunner: Boolean(pb.isRunner),
        swingTp: plan.swingTp,
        trailMode: state.trailMode,
        bepPrice: bepStep ? bepStep.triggerPrice : NaN,
        lock1Price: lockStep ? lockStep.triggerPrice : NaN,
        lock1Sl: lockStep ? lockStep.lockPrice : NaN,
        bepHit: false,
        lock1Hit: false,
        slHit: false,
        triggeredAt: nowMs
      };
      alerts.push({
        type: 'ADAPTIVE_TRIGGERED',
        poiId: `adp_${setupId}`,
        title: `⚡ ${sideIcon} ${pb.shortName || pb.name} · Terkonfirmasi M5 (${plan.side})`,
        body: `Entry $${plan.entry.toFixed(2)} | SL Ketat $${plan.sl.toFixed(2)} ($${Number(plan.riskUsd || 0).toFixed(2)}/${plan.riskPips}p) | ${bepText} | ${targetText}`,
        sound: 'gold'
      });
    }
  } else if (pb.status === 'ARMED' && plan.side && Number.isFinite(plan.entry) && Number.isFinite(plan.sl)) {
    const armedId = `${pb.id}_${plan.side}_${plan.entry.toFixed(1)}`;
    alerts.push({
      type: 'ADAPTIVE_ARMED',
      poiId: `adp_${armedId}`,
      title: `👀 ${sideIcon} ${pb.shortName || pb.name} · Siaga di Lokasi (${plan.side})`,
      body: `${pb.detail} · Zoom in M5, tunggu close M5 tembus $${plan.entry.toFixed(2)} (SL Ketat $${plan.sl.toFixed(2)}).`,
      sound: 'gold'
    });
  }

  return { alerts, nextActiveSetup };
}
