import test from 'node:test';
import assert from 'node:assert/strict';

import {
  getNyHour,
  classifyGoldKillzone,
  evaluateCausalWhipsawRegime,
  computeM15Atr14,
  computeAdaptivePoiBounds,
  evaluatePoiQualityGate,
  detectMarketRegime,
  requiresHybridRejection,
  resolveM15Direction,
  formatPdlPdhRange,
  resolveSsotTelemetry,
  formatTp1Subtitle,
  selectScalperDualLayerPoi,
  evaluateScalperPoiVerdict,
  MAPPING_SESSION_MODES,
  normalizeSessionMode,
  isAsiaDirectionalRegime
} from '../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-accuracy.js';
import {
  resolveGoldSessionState,
  sessionCountdownPill
} from '../app/src/main/assets/apps/mapping/js/engine/market-session-clock.js';
import {
  keyLevelHistory,
  keyLevels,
  analyzeAmy,
  dashboardEngine
} from '../lib/scalper-engine/amy-ict.mjs';
import {
  goldSession,
  goldSessionDetail,
  evaluateEconomicCalendar
} from '../lib/scalper-engine/market-context.mjs';
import {
  evaluateMappingNewsLock
} from '../app/src/main/assets/apps/mapping/js/engine/cockpit-bridge-helpers.js';

function buildUniformBars(startUnixSec, count, stepSec, basePrice = 3550) {
  const bars = [];
  for (let i = 0; i < count; i += 1) {
    const openTime = startUnixSec + i * stepSec;
    const wave = Math.sin(i / 5) * 4;
    const open = +(basePrice + wave).toFixed(2);
    const close = +(open + (i % 2 === 0 ? 1.4 : -0.9)).toFixed(2);
    const high = +(Math.max(open, close) + 2.2).toFixed(2);
    const low = +(Math.min(open, close) - 2.1).toFixed(2);
    bars.push({
      open_time: openTime,
      close_time: openTime + stepSec,
      open,
      high,
      low,
      close,
      is_closed: true
    });
  }
  return bars;
}

test('1. SSOT Telemetry prevents dual-engine contradiction when NextGen opposes backend M15', () => {
  const ctx = {
    price: 3580.25,
    m15: {
      structure: 'BULLISH',
      control: 'BUYER',
      lastBreak: { type: 'MSS', side: 'BUY', level: 3565.77 }
    },
    amy: {
      dashboard: {
        biasDir: 1,
        bsl: 3602.5,
        ssl: 3543.08,
        dolDir: 1,
        dolTarget: 3602.5,
        sweepStatus: 0
      },
      levels: {
        pdh: 3610.0,
        pdl: 3530.0,
        asiaHigh: 3596.4,
        asiaLow: 3555.2
      }
    }
  };
  // Simulated opposing NextGen M15 state (which previously leaked Bear BOS & SSL into Hero)
  const conflictingNextGen = {
    tf: 'M15',
    structure: { lastEvent: { label: 'BOS', direction: 'BEARISH', level: 3591.41 } },
    dol: {
      dir: -1,
      poolsBelow: [{ name: 'SSL', level: 3543.08 }],
      poolsAbove: [{ name: 'BSL', level: 3602.5 }]
    }
  };

  assert.equal(resolveM15Direction(ctx), 1);
  const tel = resolveSsotTelemetry(ctx, conflictingNextGen, 3580.25);

  assert.equal(tel.breakDir, 1);
  assert.match(tel.breakText, /^MSS Bull @ \$3565\.77$/);
  assert.equal(tel.breakTone, 'is-bull');
  assert.equal(tel.dolSide, 'BUY');
  assert.match(tel.dolText, /^↑ Asia High \$3596\.40 \(\+\$16\.15\)$/);
  assert.equal(tel.dolTone, 'is-bull');
});

test('1b. SSOT Telemetry ignores non-M15 NextGen state (e.g. when user views H1 or M5 chart)', () => {
  const ctx = {
    price: 3580.0,
    m15: { structure: 'BEARISH', control: 'SELLER' },
    amy: {
      dashboard: { biasDir: -1, ssl: 3550.0, bsl: 3610.0 },
      levels: { pdl: 3540.0, pdh: 3620.0 }
    }
  };
  const h1NextGen = {
    tf: 'H1',
    structure: { lastEvent: { label: 'BOS', direction: 'BULLISH', level: 3570.0 } },
    liquidity: { latestSweep: { pool: 'H1 SSL', level: 3545.0, reactionSide: 'BUY' } }
  };

  const tel = resolveSsotTelemetry(ctx, h1NextGen, 3580.0);
  assert.equal(tel.breakText, 'Menunggu Break');
  assert.equal(tel.sweepText, 'Belum ada sweep');
  assert.equal(tel.dolSide, 'SELL');
  assert.match(tel.dolText, /^↓ SSL M15 \$3550\.00/);
});

test('2. KeyLevels M5/M15 fallback computes NY Midnight Open and Asia High/Low when M1 is absent', () => {
  // 2026-04-15 is EDT (UTC-4):
  // 2026-04-14 20:00 NY = 2026-04-15T00:00:00Z (Asia starts)
  // 2026-04-15 00:00 NY = 2026-04-15T04:00:00Z (Midnight Open, Asia locks)
  // 2026-04-15 03:30 NY = 2026-04-15T07:30:00Z (London Killzone)
  const asiaStartUtc = Math.floor(Date.parse('2026-04-15T00:00:00Z') / 1000);
  const m5Bars = buildUniformBars(asiaStartUtc, 90, 300, 3560); // 7.5 hours of M5 bars -> ends 07:30Z
  // Stamp known extremes inside Asia (bars 0..47) and known open at Midnight Open (bar 48 = 04:00Z)
  m5Bars[10].high = 3599.5;
  m5Bars[22].low = 3521.25;
  m5Bars[48].open = 3568.8;
  m5Bars[48].high = Math.max(m5Bars[48].high, 3569.5);
  m5Bars[48].low = Math.min(m5Bars[48].low, 3567.0);

  const m15Bars = buildUniformBars(asiaStartUtc, 30, 900, 3560);
  const nowSec = m5Bars[m5Bars.length - 1].close_time + 60; // 1 min after last closed M5 bar

  const hist = keyLevelHistory(m5Bars);
  assert.equal(hist.length, m5Bars.length);
  const lastSnap = hist[hist.length - 1];
  assert.equal(lastSnap.midnightStatus, 'FIXED');
  assert.equal(lastSnap.midnightOpen, 3568.8);
  assert.equal(lastSnap.asiaStatus, 'LOCKED');
  assert.equal(lastSnap.asiaHigh, 3599.5);
  assert.equal(lastSnap.asiaLow, 3521.25);

  // KeyLevels with empty m1 falls back cleanly to m5
  const levelsFromM5 = keyLevels({ m1: [], m5: m5Bars, m15: m15Bars, d1: [], nowSeconds: nowSec });
  assert.equal(levelsFromM5.midnightOpen, 3568.8);
  assert.equal(levelsFromM5.midnightStatus, 'FIXED');
  assert.equal(levelsFromM5.midnightSource, 'M5');
  assert.equal(levelsFromM5.asiaHigh, 3599.5);
  assert.equal(levelsFromM5.asiaLow, 3521.25);
  assert.equal(levelsFromM5.asiaStatus, 'LOCKED');
  assert.equal(levelsFromM5.asiaSource, 'M5');

  // KeyLevels with empty m1 and m5 falls back cleanly to m15
  m15Bars[16].open = 3571.1; // 16 * 15m = 4h -> 04:00Z = 00:00 NY
  m15Bars[16].high = Math.max(m15Bars[16].high, 3572.0);
  m15Bars[16].low = Math.min(m15Bars[16].low, 3570.0);
  const levelsFromM15 = keyLevels({ m1: [], m5: [], m15: m15Bars, d1: [], nowSeconds: nowSec });
  assert.equal(levelsFromM15.midnightOpen, 3571.1);
  assert.equal(levelsFromM15.midnightSource, 'M15');
  assert.equal(levelsFromM15.asiaStatus, 'LOCKED');
  assert.equal(levelsFromM15.asiaSource, 'M15');
});

test('2b. analyzeAmy exposes H1 in chartCandles alongside M15 and M5', () => {
  const startUtc = Math.floor(Date.parse('2026-04-10T00:00:00Z') / 1000);
  const h1 = buildUniformBars(startUtc, 120, 3600, 3540);
  const m15 = buildUniformBars(startUtc + 100 * 3600, 80, 900, 3550);
  const m5 = buildUniformBars(startUtc + 115 * 3600, 60, 300, 3555);
  const nowSec = m5[m5.length - 1].close_time + 30;

  const res = analyzeAmy({ h1, m15, m5, m1: [], d1: [], nowSeconds: nowSec });
  assert.equal(res.chartCandles.H1.length, 120);
  assert.equal(res.chartCandles.M15.length, 80);
  assert.equal(res.chartCandles.M5.length, 60);
});

test('3. formatPdlPdhRange always renders Low – High with accurate EQ', () => {
  const normal = formatPdlPdhRange(3510.2, 3590.8);
  assert.equal(normal.rangeText, '$3510.20 – $3590.80');
  assert.equal(normal.eqText, '$3550.50');

  const swapped = formatPdlPdhRange(3590.8, 3510.2);
  assert.equal(swapped.rangeText, '$3510.20 – $3590.80');
  assert.equal(swapped.eqText, '$3550.50');

  const missing = formatPdlPdhRange(null, 3590.8);
  assert.equal(missing.rangeText, 'Belum tersedia');
  assert.equal(missing.eqText, '—');
});

test('4. Honest TP1 subtitle & strict Scalper POI Verdict grading', () => {
  const synthSub = formatTp1Subtitle({ v: 3592.0, synthetic: true }, { v: 3610.0 }, 1.6);
  assert.match(synthSub, /Proyeksi R:R 1:1\.6 \(Non-Struktural\)/);
  assert.match(synthSub, /DOL \$3610\.00/);

  const realSub = formatTp1Subtitle({ v: 3596.4, name: 'Asia High', synthetic: false }, null, 2.1);
  assert.equal(realSub, 'DOL Asia High (1:2.1)');

  // Ideal 5/5 A+ setup with real structural TP1 and SL <= $7.5
  const ideal = evaluateScalperPoiVerdict({
    side: 'BUY',
    h1Dir: 1,
    m15Dir: 1,
    m5Dir: 1,
    zone: { low: 3570, high: 3576, inRightHalf: true, inOte: true, fresh: true, kind: 'FVG' },
    livePrice: 3577.5,
    slGuard: { dist: 5.2, status: 'ideal' },
    rr1: 2.0,
    tp1: { v: 3588, name: 'BSL M15', synthetic: false }
  });
  assert.equal(ideal.score, 5);
  assert.equal(ideal.cls, 'is-ready');
  assert.match(ideal.grade, /GRADE A\+ · SIAP EKSEKUSI/);

  // 5/5 setup when live price is $14.3 above BUY zone -> standby TUNGGU PULLBACK (not SIAP EKSEKUSI)
  const pullbackAPlus = evaluateScalperPoiVerdict({
    side: 'BUY',
    h1Dir: 1,
    m15Dir: 1,
    m5Dir: 1,
    zone: { low: 3555.93, high: 3566.68, inRightHalf: true, inOte: false, fresh: true, kind: 'FVG' },
    livePrice: 3581.02,
    slGuard: { dist: 5.78, status: 'ideal' },
    rr1: 1.7,
    tp1: { v: 3571.03, name: 'EQ Leg Aktif', synthetic: false }
  });
  assert.equal(pullbackAPlus.score, 5);
  assert.equal(pullbackAPlus.cls, 'is-wait');
  assert.match(pullbackAPlus.grade, /GRADE A\+ · TUNGGU PULLBACK \(-\$14\.3\)/);

  // Synthetic TP1 cannot pass check #5 as green DOL -> drops from 5/5 to 4/5 with warning
  const synthVerdict = evaluateScalperPoiVerdict({
    side: 'BUY',
    h1Dir: 1,
    m15Dir: 1,
    m5Dir: 1,
    zone: { low: 3570, high: 3576, inRightHalf: true, inOte: true, fresh: true, kind: 'FVG' },
    livePrice: 3577.5,
    slGuard: { dist: 5.2, status: 'ideal' },
    rr1: 1.6,
    tp1: { v: 3585, synthetic: true }
  });
  assert.equal(synthVerdict.score, 4);
  assert.equal(synthVerdict.checks[4].ok, false);
  assert.equal(synthVerdict.checks[4].warn, true);
  assert.match(synthVerdict.checks[4].label, /^Proyeksi 1:1\.6$/);

  // Wide SL ($8.8 > $7.5) is flagged as SL Lebar, not green
  const wideSl = evaluateScalperPoiVerdict({
    side: 'BUY',
    h1Dir: 1,
    m15Dir: 1,
    m5Dir: 1,
    zone: { low: 3570, high: 3576, inRightHalf: true, fresh: true, kind: 'OB' },
    livePrice: 3577.0,
    slGuard: { dist: 8.8, status: 'wide' },
    rr1: 1.8,
    tp1: { v: 3592, name: 'PDH', synthetic: false }
  });
  assert.equal(wideSl.checks[4].ok, false);
  assert.match(wideSl.checks[4].label, /SL Lebar \(\$8\.8\)/);

  // Far zone (> $18 away) is capped to PANTAU JAUH
  const farZone = evaluateScalperPoiVerdict({
    side: 'SELL',
    h1Dir: -1,
    m15Dir: -1,
    m5Dir: -1,
    zone: { low: 3620, high: 3628, inRightHalf: true, fresh: true, kind: 'OB' },
    livePrice: 3590.0,
    slGuard: { dist: 5.0, status: 'ideal' },
    rr1: 2.2,
    tp1: { v: 3570, name: 'SSL', synthetic: false }
  });
  assert.equal(farZone.isZoneFar, true);
  assert.match(farZone.grade, /PANTAU JAUH/);

  // Counter-M15 without M5 MSS is capped to WAIT (never Grade A)
  const counterM15 = evaluateScalperPoiVerdict({
    side: 'SELL',
    h1Dir: -1,
    m15Dir: 1,
    m5Dir: 1,
    zone: { low: 3585, high: 3590, inRightHalf: true, fresh: true, kind: 'FVG' },
    livePrice: 3584.0,
    slGuard: { dist: 4.5, status: 'ideal' },
    rr1: 2.0,
    tp1: { v: 3570, name: 'SSL', synthetic: false }
  });
  assert.match(counterM15.grade, /WAIT · COUNTER M15/);
});

test('5. Backend goldSessionDetail and frontend resolveGoldSessionState match 100% across all ICT windows', () => {
  // Using April 2026 (EDT = UTC-4)
  const cases = [
    { name: 'Saturday Weekend', iso: '2026-04-18T14:00:00Z', expectedCode: 'PASAR TUTUP', isClosed: true, isKillzone: false },
    { name: 'Friday 17:15 NY Weekend Start', iso: '2026-04-17T21:15:00Z', expectedCode: 'PASAR TUTUP', isClosed: true, isKillzone: false },
    { name: 'Daily Rollover 17:30 NY (Wed)', iso: '2026-04-15T21:30:00Z', expectedCode: 'PASAR TUTUP', isClosed: true, isKillzone: false },
    { name: 'London Killzone 03:15 NY', iso: '2026-04-15T07:15:00Z', expectedCode: 'LONDON', isClosed: false, isKillzone: true },
    { name: 'London-NY Pre-Open 06:00 NY', iso: '2026-04-15T10:00:00Z', expectedCode: 'LONDON-NY PRE-OPEN', isClosed: false, isKillzone: false },
    { name: 'NY Killzone 08:30 NY', iso: '2026-04-15T12:30:00Z', expectedCode: 'NEW YORK', isClosed: false, isKillzone: true },
    { name: 'NY Afternoon 13:30 NY', iso: '2026-04-15T17:30:00Z', expectedCode: 'NEW YORK SIANG', isClosed: false, isKillzone: false },
    { name: 'Asia Session 21:00 NY', iso: '2026-04-16T01:00:00Z', expectedCode: 'ASIA', isClosed: false, isKillzone: false },
    { name: 'Transition 01:00 NY', iso: '2026-04-15T05:00:00Z', expectedCode: 'TRANSISI', isClosed: false, isKillzone: false }
  ];

  for (const tc of cases) {
    const ms = Date.parse(tc.iso);
    const sec = Math.floor(ms / 1000);
    const backend = goldSessionDetail(sec);
    const frontend = resolveGoldSessionState(ms);
    const pill = sessionCountdownPill(ms);

    assert.equal(backend.code, tc.expectedCode, `backend code mismatch for ${tc.name}`);
    assert.equal(goldSession(sec), tc.expectedCode, `goldSession mismatch for ${tc.name}`);
    assert.equal(frontend.code, backend.code, `frontend/backend code mismatch for ${tc.name}`);
    assert.equal(frontend.label, backend.label, `frontend/backend label mismatch for ${tc.name}`);
    assert.equal(frontend.isClosed, tc.isClosed, `isClosed mismatch for ${tc.name}`);
    assert.equal(frontend.isKillzone, tc.isKillzone, `isKillzone mismatch for ${tc.name}`);
    assert.equal(pill.code, tc.expectedCode, `pill code mismatch for ${tc.name}`);
    assert.ok(pill.text.length > 0 && !pill.text.includes('['), `pill text clean for ${tc.name}`);
  }
});

test('6. Dual-Layer Scalper POI picks close M5/M15 continuation over distant deep EQ zone and exposes M15 backup', () => {
  const livePrice = 3594.34;
  const res = selectScalperDualLayerPoi({
    side: 'BUY',
    livePrice,
    m15Dir: 1,
    eqVal: 3555.35, // deep macro EQ
    activeLeg: { trend: 'BEAR', high: 3626.87, low: 3515.19, eq: 3571.03 }, // opposing leg must be ignored for BUY!
    impulseHigh: 3595.51,
    impulseLow: 3566.72,
    m15Fvgs: [
      { lo: 3555.93, hi: 3566.68, ce: 3561.31, tested: false }, // deep old zone (-$27.66)
      { lo: 3577.07, hi: 3580.89, ce: 3578.98, tested: false }  // fresh M15 FVG (-$13.45)
    ],
    m5Fvgs: [
      { lo: 3584.87, hi: 3591.70, ce: 3588.28, tested: false }  // fresh M5 refinement FVG (-$2.64)
    ]
  });

  assert.ok(res.primary, 'must return primary POI');
  assert.equal(res.primary.tf, 'M5');
  assert.equal(res.primary.low, 3584.87);
  assert.equal(res.primary.high, 3591.70);
  assert.ok(res.primary.dist < 3.0, 'primary distance should be actionable scalper reach');

  assert.ok(res.backup, 'must return M15 backup POI');
  assert.equal(res.backup.tf, 'M15');
  assert.equal(res.backup.low, 3577.07);
  assert.equal(res.backup.high, 3580.89);

  // When M15 and M5 are at similar close distance, M15 structural preference still wins
  const tieRes = selectScalperDualLayerPoi({
    side: 'BUY',
    livePrice: 3585.0,
    m15Dir: 1,
    eqVal: 3582.0,
    m15Fvgs: [{ lo: 3578.0, hi: 3581.5, ce: 3579.75, tested: false }], // $3.5 away
    m5Fvgs: [{ lo: 3579.0, hi: 3582.0, ce: 3580.5, tested: false }]    // $3.0 away
  });
  assert.equal(tieRes.primary.tf, 'M15');
});

test('7. dashboardEngine never produces zero-height Order Block on marubozu displacement candles', () => {
  const start = Math.floor(Date.parse('2026-04-15T08:00:00Z') / 1000);
  const bars = [];
  for (let i = 0; i < 25; i += 1) {
    const t = start + i * 900;
    const isDisp = i === 24;
    const open = isDisp ? 3580.89 : 3570 + i * 0.4;
    const close = isDisp ? 3594.34 : open + (i === 22 ? -0.6 : 0.5);
    const low = isDisp ? open : Math.min(open, close) - 0.5; // marubozu: low === open on displacement bar
    const high = Math.max(open, close) + 0.5;
    bars.push({ open_time: t, close_time: t + 900, open, high, low, close, is_closed: true });
  }
  const eng = dashboardEngine(bars);
  assert.ok(eng.zones.bullOb, 'bullOb should be created on strong displacement');
  assert.ok(eng.zones.bullOb.high > eng.zones.bullOb.low, 'bullOb must never be zero-height');
});

test('8. dashboardEngine advances continuation BOS, protectedLow, invalidLevel, and rangeLow across multi-leg rally without duplicates', () => {
  const start = Math.floor(Date.parse('2026-04-15T06:00:00Z') / 1000);
  // Multi-leg bullish wave:
  // Swing low 1 (~3560) -> Swing high 1 (~3580) -> Pullback low 2 (~3570) -> Break >3580 (MSS)
  // -> Swing high 2 (~3620) -> Pullback low 3 (~3600) -> Break >3620 (BOS) -> Rally to 3645
  const closes = [
    3566, 3564, 3562, 3560, 3563, 3567, 3572, // trough at idx 3 (3560)
    3576, 3580, 3577, 3574, 3571, 3570, 3573, // peak at idx 8 (3580), trough at idx 12 (3570)
    3577, 3583, 3588, 3595, 3605, 3614, 3620, // break >3580 at idx 15, peak at idx 20 (3620)
    3615, 3609, 3604, 3600, 3605, 3611, 3618, // trough at idx 24 (3600)
    3625, 3632, 3638, 3645                    // continuation BOS >3620 at idx 28
  ];
  const bars = closes.map((cl, i) => {
    const t = start + i * 900;
    const prevCl = i > 0 ? closes[i - 1] : cl;
    const open = prevCl;
    const high = Math.max(open, cl) + 0.4;
    const low = Math.min(open, cl) - 0.4;
    return { open_time: t, close_time: t + 900, open, high, low, close: cl, is_closed: true };
  });

  const eng = dashboardEngine(bars);
  const cur = eng.current;
  assert.equal(cur.biasDir, 1, 'bias must remain BULLISH');
  assert.ok(eng.events.length >= 2, `expected MSS + continuation BOS, got ${eng.events.length}`);
  const lastEv = cur.lastBreak;
  assert.equal(lastEv.kind, 'BOS', 'latest break must be continuation BOS');
  assert.equal(lastEv.side, 'BUY');
  assert.ok(lastEv.level >= 3619, `BOS level should reflect second swing high (~3620), got ${lastEv.level}`);
  assert.ok(cur.invalidLevel >= 3598, `invalidLevel must advance to higher pullback low (~3600), got ${cur.invalidLevel}`);
  assert.ok(cur.rangeLow >= 3598, `rangeLow must advance with protectedLow (~3600), got ${cur.rangeLow}`);
  assert.ok(cur.rangeHigh >= 3645, `rangeHigh must track live high (>=3645), got ${cur.rangeHigh}`);

  // Ensure no two break events share the exact same pivot origin (from) + side
  const keys = eng.events.map(e => `${e.side}:${e.from}`);
  assert.equal(new Set(keys).size, keys.length, 'must never fire duplicate BOS on the same swing pivot');
});

test('9. sessionCountdownPill matches resolveGoldSessionState on weekend closures and London Killzone without 1h drift', () => {
  // Saturday 09:00 WITA = Saturday 01:00 UTC (2026-04-18T01:00:00Z)
  const satMorningWita = Date.parse('2026-04-18T01:00:00Z');
  const satPill = sessionCountdownPill(satMorningWita);
  assert.equal(satPill.isClosed, true);
  assert.equal(satPill.status, 'CLOSED');
  assert.equal(satPill.activeSession, 'CLOSED');
  assert.match(satPill.text, /Pasar Tutup/i);
  assert.doesNotMatch(satPill.text, /Asia Aktif/i);

  // Wednesday 02:30 NY EDT = 06:30 UTC (2026-04-15T06:30:00Z) -> 2h 30m left in London Killzone (02:00-05:00 NY)
  const londonEarly = Date.parse('2026-04-15T06:30:00Z');
  const londonState = resolveGoldSessionState(londonEarly);
  const londonPill = sessionCountdownPill(londonEarly);
  assert.equal(londonState.code, 'LONDON');
  assert.equal(londonPill.code, 'LONDON');
  assert.equal(londonPill.status, 'ACTIVE');
  assert.equal(londonPill.remainingMs, londonState.remainingMs);
  assert.match(londonPill.text, /London Killzone Aktif \(Sisa 2j 30m\)/);
});

test('10. Backend evaluateEconomicCalendar and Frontend evaluateMappingNewsLock share symmetrical ±30m lock and +31m..+90m warn windows', () => {
  const nowMs = Date.parse('2026-04-15T12:00:00Z');
  const nowSec = Math.floor(nowMs / 1000);

  const mkEvent = (offsetMin) => {
    const iso = new Date(nowMs + offsetMin * 60_000).toISOString();
    return [{ country: 'USD', impact: 'High', title: 'Core CPI m/m', date: iso, dateIso: iso }];
  };

  // -25m (after release) -> BOTH LOCK
  assert.equal(evaluateEconomicCalendar(mkEvent(-25), nowSec).status, 'NEWS_LOCK');
  assert.equal(evaluateMappingNewsLock(mkEvent(-25), nowMs).level, 'LOCK');

  // +25m (before release) -> BOTH LOCK
  assert.equal(evaluateEconomicCalendar(mkEvent(25), nowSec).status, 'NEWS_LOCK');
  assert.equal(evaluateMappingNewsLock(mkEvent(25), nowMs).level, 'LOCK');

  // +45m -> BOTH WARN / UPCOMING
  assert.equal(evaluateEconomicCalendar(mkEvent(45), nowSec).status, 'UPCOMING');
  assert.equal(evaluateMappingNewsLock(mkEvent(45), nowMs).level, 'WARN');

  // +110m -> BOTH SAFE (outside +90m window)
  assert.equal(evaluateEconomicCalendar(mkEvent(110), nowSec).status, 'SAFE');
  assert.equal(evaluateMappingNewsLock(mkEvent(110), nowMs).level, 'SAFE');
});

test('11. Shared SSOT POI Quality Gate blocks micro traps, Asia/London M5 chop, counter-trend M5/FVG, and sub-1.2R verdict', () => {
  const londonMs = Date.UTC(2026, 10, 27, 8, 0, 0);   // 16:00 WITA (London)
  const nyMs = Date.UTC(2026, 10, 27, 13, 0, 0);      // 21:00 WITA (NY Distribution)
  const asiaMs = Date.UTC(2026, 10, 27, 2, 0, 0);     // 10:00 WITA (Asia Accumulation)
  const rolloverMs = Date.UTC(2026, 10, 26, 21, 0, 0); // 05:00 WITA (Rollover)

  // Micro $0.68 M5 OB trap MUST be rejected by SSOT gate
  assert.equal(evaluatePoiQualityGate({ tf: 'M5', kind: 'OB', side: 'BUY', width: 0.68, m15Dir: 1, nowMs: nyMs }).allowed, false);
  // Asia blocks M5 always; blocks M15 backfill unless allowAsiaDisplay=true
  assert.equal(evaluatePoiQualityGate({ tf: 'M5', kind: 'OB', side: 'BUY', width: 2.5, m15Dir: 1, nowMs: asiaMs }).reason, 'ASIA_M5_BLOCKED');
  assert.equal(evaluatePoiQualityGate({ tf: 'M15', kind: 'OB', side: 'BUY', width: 4.5, m15Dir: 1, nowMs: asiaMs }).reason, 'ASIA_ACCUMULATION_BLOCKED');
  assert.equal(evaluatePoiQualityGate({ tf: 'M15', kind: 'OB', side: 'BUY', width: 4.5, m15Dir: 1, nowMs: asiaMs, allowAsiaDisplay: true }).allowed, true);
  // London Manipulation (03:00 EST) blocks M5 always & blocks M15 backfill unless allowOffKillzoneDisplay=true
  assert.equal(evaluatePoiQualityGate({ tf: 'M5', kind: 'OB', side: 'BUY', width: 2.5, m15Dir: 1, nowMs: londonMs }).reason, 'LONDON_M5_BLOCKED');
  assert.equal(evaluatePoiQualityGate({ tf: 'M15', kind: 'OB', side: 'BUY', width: 4.5, m15Dir: 1, nowMs: londonMs }).reason, 'LONDON_MANIPULATION_BLOCKED');
  assert.equal(evaluatePoiQualityGate({ tf: 'M15', kind: 'OB', side: 'BUY', width: 4.5, m15Dir: 1, nowMs: londonMs, allowOffKillzoneDisplay: true }).allowed, true);
  // NY COMEX Prime (08:00 EST) allows both M15 and M5
  assert.equal(evaluatePoiQualityGate({ tf: 'M15', kind: 'OB', side: 'BUY', width: 4.5, m15Dir: 1, nowMs: nyMs }).allowed, true);
  assert.equal(evaluatePoiQualityGate({ tf: 'M5', kind: 'OB', side: 'BUY', width: 2.5, m15Dir: 1, nowMs: nyMs }).allowed, true);
  // Dead Rollover blocks all
  assert.equal(evaluatePoiQualityGate({ tf: 'M15', kind: 'OB', side: 'BUY', width: 4.5, m15Dir: 1, nowMs: rolloverMs }).allowed, false);
  // Counter-trend M5 & M15 FVG/OB/iFVG blocked; structural M15 BB allowed only when H1 is not counter
  assert.equal(evaluatePoiQualityGate({ tf: 'M5', kind: 'OB', side: 'SELL', width: 2.5, m15Dir: 1, h1Dir: 0, nowMs: nyMs }).allowed, false);
  assert.equal(evaluatePoiQualityGate({ tf: 'M15', kind: 'FVG', side: 'SELL', width: 3.5, m15Dir: 1, h1Dir: 0, nowMs: nyMs }).allowed, false);
  assert.equal(evaluatePoiQualityGate({ tf: 'M15', kind: 'OB', side: 'SELL', width: 3.5, m15Dir: 1, h1Dir: 0, nowMs: nyMs }).allowed, false);
  assert.equal(evaluatePoiQualityGate({ tf: 'M15', kind: 'iFVG', side: 'SELL', width: 3.5, m15Dir: 1, h1Dir: 0, nowMs: nyMs }).allowed, false);
  assert.equal(evaluatePoiQualityGate({ tf: 'M15', kind: 'BB', side: 'SELL', width: 3.5, m15Dir: 1, h1Dir: 0, nowMs: nyMs }).allowed, true);
  // Counter-H1 MUST block ALL zones (including OB, FVG, BB, iFVG)
  assert.equal(evaluatePoiQualityGate({ tf: 'M15', kind: 'BB', side: 'SELL', width: 3.5, m15Dir: -1, h1Dir: 1, nowMs: nyMs }).reason, 'COUNTER_H1_BLOCKED');
  assert.equal(evaluatePoiQualityGate({ tf: 'M15', kind: 'FVG', side: 'BUY', width: 3.5, m15Dir: 1, h1Dir: -1, nowMs: nyMs }).reason, 'COUNTER_H1_BLOCKED');

  // selectScalperDualLayerPoi MUST reject $0.68 micro M5 OB and pick clean M15 OB instead (live cockpit allows off-killzone planning visibility)
  const sel = selectScalperDualLayerPoi({
    side: 'BUY',
    livePrice: 3681.5,
    m15Dir: 1,
    h1Dir: 1,
    nowMs: londonMs,
    m5Obs: [{ lo: 3677.82, hi: 3678.50, ce: 3678.16, tested: false, label: '+OB M5 Micro' }],
    m15Obs: [{ lo: 3655.0, hi: 3664.75, ce: 3659.88, tested: false, label: '+OB M15' }]
  });
  assert.ok(sel.primary);
  assert.equal(sel.primary.tf, 'M15', 'Must skip $0.68 M5 micro trap and pick valid M15 OB');

  // selectScalperDualLayerPoi MUST reject counter-H1 candidates
  const counterH1Sel = selectScalperDualLayerPoi({
    side: 'BUY',
    livePrice: 3681.5,
    m15Dir: 1,
    h1Dir: -1,
    nowMs: londonMs,
    m15Obs: [{ lo: 3655.0, hi: 3664.75, ce: 3659.88, tested: false, label: '+OB M15' }]
  });
  assert.equal(counterH1Sel.primary, null, 'Counter-H1 zones must be blocked by SSOT v7 gate');

  // evaluateScalperPoiVerdict MUST mark Counter-H1 as SKIP
  const counterVerdict = evaluateScalperPoiVerdict({
    side: 'BUY',
    h1Dir: -1,
    m15Dir: 1,
    m5Dir: 1,
    zone: sel.primary,
    livePrice: 3666.0,
    slGuard: { dist: 6.4, status: 'ideal' },
    rr1: 2.0,
    tp1: { v: 3679.0, name: 'PDH', synthetic: false }
  });
  assert.equal(counterVerdict.skip, true);
  assert.equal(counterVerdict.cls, 'is-skip');
  assert.match(counterVerdict.grade, /SKIP · COUNTER TREN H1/);

  // evaluateScalperPoiVerdict MUST mark R:R < 1.2 (e.g. 1:0.3) as SKIP
  const badRr = evaluateScalperPoiVerdict({
    side: 'BUY',
    h1Dir: 1,
    m15Dir: 1,
    m5Dir: 1,
    zone: sel.primary,
    livePrice: 3666.0,
    slGuard: { dist: 6.4, status: 'ideal' },
    rr1: 0.3,
    tp1: { v: 3668.0, name: 'Minor High', synthetic: false }
  });
  assert.equal(badRr.skip, true);
  assert.equal(badRr.cls, 'is-skip');
  assert.match(badRr.grade, /SKIP · R:R TERLALU KECIL/);
});

test('12. Mapping POI Engine v8: detectMarketRegime, requiresHybridRejection, and Runner TP3 subtitle', () => {
  // Trending up candles with H1 BULL -> TRENDING
  const trendingBars = Array.from({ length: 30 }, (_, i) => ({
    high: 4000 + i * 2 + 1.5,
    low: 4000 + i * 2 - 1.5,
    close: 4000 + i * 2 + 0.8
  }));
  const trendReg = detectMarketRegime(trendingBars, 1);
  assert.equal(trendReg.regime, 'TRENDING');
  assert.equal(trendReg.label, 'Trending');

  // Sideways choppy candles oscillating across EQ >= 4 times -> SIDEWAYS even if H1 != 0
  const choppyBars = Array.from({ length: 30 }, (_, i) => ({
    high: 4020,
    low: 4000,
    close: i % 2 === 0 ? 4015 : 4005
  }));
  const chopReg = detectMarketRegime(choppyBars, 1);
  assert.equal(chopReg.regime, 'SIDEWAYS');
  assert.ok(chopReg.eqCrosses >= 4);
  assert.match(chopReg.label, /Sideways/);

  // Neutral H1 -> SIDEWAYS
  assert.equal(detectMarketRegime(trendingBars, 0).regime, 'SIDEWAYS');

  // v9 Walk-Forward Proven Hybrid Rejection: M5 always true (NY-only); M15 always clean LIMIT_CE (London & NY)
  const asiaMs = Date.UTC(2026, 10, 20, 2, 0, 0);   // 10:00 WITA
  const londonMs = Date.UTC(2026, 10, 20, 7, 30, 0); // 15:30 WITA
  const nyMs = Date.UTC(2026, 10, 20, 14, 0, 0);     // 22:00 WITA
  assert.equal(requiresHybridRejection({ tf: 'M5', nowMs: nyMs }), true);
  assert.equal(requiresHybridRejection({ tf: 'M15', nowMs: londonMs }), false);
  assert.equal(requiresHybridRejection({ tf: 'M15', nowMs: asiaMs }), false);
  assert.equal(requiresHybridRejection({ tf: 'M15', nowMs: nyMs }), false);

  // Runner TP3 subtitle support (backwards compatible)
  const withRunner = formatTp1Subtitle({ v: 4020, name: 'BSL M15', synthetic: false }, { v: 4035 }, 1.8, { v: 4050 });
  assert.match(withRunner, /DOL BSL M15 \(1:1\.8\)/);
  assert.match(withRunner, /DOL \$4035\.00/);
  assert.match(withRunner, /Runner 3\.5R \$4050\.00/);
});

test('13. Audit Fixes: partial BEP TP1 backed by structural DOL scores 5/5, UPCOMING news caps A+, and M5 Rejection surfaces in grade', () => {
  const nyMs = Date.UTC(2026, 10, 20, 14, 0, 0);     // 22:00 WITA (NY)
  const londonMs = Date.UTC(2026, 10, 20, 7, 30, 0); // 15:30 WITA (London - M15 Limit CE)

  // Partial BEP TP1 (synthetic: true) backed by real structural DOL TP2 must NOT be falsely penalized
  const bepWithDol = evaluateScalperPoiVerdict({
    side: 'BUY',
    h1Dir: 1,
    m15Dir: 1,
    m5Dir: 1,
    zone: { tf: 'M15', low: 3570, high: 3576, inRightHalf: true, inOte: true, fresh: true, kind: 'FVG' },
    livePrice: 3577.5,
    slGuard: { dist: 6.5, status: 'ideal' },
    rr1: 1.8,
    tp1: { v: 3585, synthetic: true, hasStructuralDol: true },
    tp2: { v: 3602, name: 'PDH', synthetic: false },
    nowMs: nyMs
  });
  assert.equal(bepWithDol.score, 5);
  assert.equal(bepWithDol.checks[4].ok, true);
  assert.match(bepWithDol.checks[4].label, /BEP 1:1\.8 · DOL/);
  assert.equal(bepWithDol.cls, 'is-ready');

  // High-Impact USD news <30m (UPCOMING) must prevent green check #5 and downgrade from A+ SIAP EKSEKUSI
  const upcomingNews = evaluateScalperPoiVerdict({
    side: 'BUY',
    h1Dir: 1,
    m15Dir: 1,
    m5Dir: 1,
    zone: { tf: 'M15', low: 3570, high: 3576, inRightHalf: true, inOte: true, fresh: true, kind: 'FVG' },
    livePrice: 3577.5,
    slGuard: { dist: 6.5, status: 'ideal' },
    rr1: 2.0,
    tp1: { v: 3588, name: 'BSL M15', synthetic: false },
    sessionGuard: { blocked: false, halfLot: true },
    newsStatus: 'UPCOMING',
    nowMs: nyMs
  });
  assert.equal(upcomingNews.score, 4);
  assert.equal(upcomingNews.checks[4].ok, false);
  assert.equal(upcomingNews.checks[4].warn, true);
  assert.match(upcomingNews.grade, /WASPADA NEWS USD/);

  // v10: London M15 keeps LIMIT_CE mode for planning but waits for NY COMEX Prime (08:00-12:59 NY)
  const londonM15 = evaluateScalperPoiVerdict({
    side: 'BUY',
    h1Dir: 1,
    m15Dir: 1,
    m5Dir: 1,
    zone: { tf: 'M15', low: 3570, high: 3576, inRightHalf: true, inOte: true, fresh: true, kind: 'FVG' },
    livePrice: 3577.5,
    slGuard: { dist: 6.5, status: 'ideal' },
    rr1: 2.0,
    tp1: { v: 3588, name: 'BSL M15', synthetic: false },
    nowMs: londonMs
  });
  assert.equal(londonM15.entryMode, 'LIMIT_CE');
  assert.equal(londonM15.isOffKillzone, true);
  assert.equal(londonM15.cls, 'is-wait');
  assert.match(londonM15.grade, /MANIPULASI LONDON/);

  const nyM5Rej = evaluateScalperPoiVerdict({
    side: 'BUY',
    h1Dir: 1,
    m15Dir: 1,
    m5Dir: 1,
    zone: { tf: 'M5', low: 3572, high: 3575, inRightHalf: true, inOte: true, fresh: true, kind: 'FVG' },
    livePrice: 3576.0,
    slGuard: { dist: 5.5, status: 'ideal' },
    rr1: 2.0,
    tp1: { v: 3587, name: 'BSL M15', synthetic: false },
    nowMs: nyMs
  });
  assert.equal(nyM5Rej.entryMode, 'REJECTION');
  assert.match(nyM5Rej.grade, /REJECTION CLOSE/);
});

test('14. Mapping POI Engine v9: Scale-invariant ATR14 bounds ($4,500+ Gold) & Asia Accumulation WAIT guard', () => {
  // Build 20 high-volatility $4,500 Gold M15 bars (~$11 TR each)
  const highVolBars = Array.from({ length: 20 }, (_, i) => ({
    open: 4500 + i * 2,
    high: 4506 + i * 2,
    low: 4495 + i * 2,
    close: 4502 + i * 2
  }));
  const atr = computeM15Atr14(highVolBars);
  assert.ok(atr >= 10 && atr <= 12.5, `Expected ATR14 ~$11, got ${atr}`);

  const bounds = computeAdaptivePoiBounds(atr, 'M15');
  assert.ok(bounds.maxWidth >= 24.0, `High-vol M15 maxWidth must scale >= $24, got ${bounds.maxWidth}`);
  assert.ok(bounds.slMaxIdeal >= 28.0, `High-vol SL maxIdeal must scale >= $28, got ${bounds.slMaxIdeal}`);

  const nyMs = Date.UTC(2026, 10, 20, 14, 0, 0);   // 22:00 WITA (NY)
  const asiaMs = Date.UTC(2026, 10, 20, 2, 0, 0);  // 10:00 WITA (Asia Accumulation)

  // $16 wide M15 FVG with $20 SL at ATR $11 MUST be accepted & score 5/5 (never falsely rejected as bloated/wide SL!)
  const gateHighVol = evaluatePoiQualityGate({ tf: 'M15', kind: 'FVG', side: 'BUY', width: 16.0, m15Dir: 1, h1Dir: 1, nowMs: nyMs, atr14: atr });
  assert.equal(gateHighVol.allowed, true);

  const highVolVerdict = evaluateScalperPoiVerdict({
    side: 'BUY',
    h1Dir: 1,
    m15Dir: 1,
    m5Dir: 1,
    zone: { tf: 'M15', low: 4500, high: 4516, inRightHalf: true, inOte: true, fresh: true, kind: 'FVG' },
    livePrice: 4520,
    slGuard: { dist: 20.0, status: 'ideal' },
    rr1: 1.8,
    tp1: { v: 4556, name: 'PDH', synthetic: false },
    nowMs: nyMs,
    atr14: atr
  });
  assert.equal(highVolVerdict.score, 5);
  assert.equal(highVolVerdict.cls, 'is-ready');

  // Asia Accumulation (10:00 WITA) MUST flag isAsiaAccumulation=true & WAIT grade (while keeping mapped POI visible)
  const asiaVerdict = evaluateScalperPoiVerdict({
    side: 'BUY',
    h1Dir: 1,
    m15Dir: 1,
    m5Dir: 1,
    zone: { tf: 'M15', low: 4500, high: 4510, inRightHalf: true, inOte: true, fresh: true, kind: 'FVG' },
    livePrice: 4512,
    slGuard: { dist: 16.0, status: 'ideal' },
    rr1: 1.8,
    tp1: { v: 4545, name: 'PDH', synthetic: false },
    nowMs: asiaMs,
    atr14: atr
  });
  assert.equal(asiaVerdict.isAsiaAccumulation, true);
  assert.equal(asiaVerdict.skip, true);
  assert.equal(asiaVerdict.cls, 'is-wait');
  assert.match(asiaVerdict.grade, /AKUMULASI ASIA/);
});

test('15. Mapping POI Engine v10: DST-exact America/New_York COMEX Prime (08-12 NY) & Causal VOLATILE_WHIPSAW Shield', () => {
  // Summer EDT (UTC-4): July 15, 2026
  const summerPreNy = Date.UTC(2026, 6, 15, 11, 15, 0);   // 07:15 EDT -> PRE_NY_TRAP
  const summerComex = Date.UTC(2026, 6, 15, 12, 30, 0);   // 08:30 EDT -> NY_COMEX
  const summerPost = Date.UTC(2026, 6, 15, 17, 0, 0);     // 13:00 EDT -> POST_COMEX
  const summerRoll = Date.UTC(2026, 6, 15, 21, 0, 0);     // 17:00 EDT -> ROLLOVER_DEAD

  assert.equal(getNyHour(summerPreNy), 7);
  assert.equal(getNyHour(summerComex), 8);
  assert.equal(getNyHour(summerPost), 13);
  assert.equal(classifyGoldKillzone(summerPreNy), 'PRE_NY_TRAP');
  assert.equal(classifyGoldKillzone(summerComex), 'NY_COMEX');
  assert.equal(classifyGoldKillzone(summerPost), 'POST_COMEX');
  assert.equal(classifyGoldKillzone(summerRoll), 'ROLLOVER_DEAD');

  // Winter EST (UTC-5): Nov 20, 2026 (DST shifts UTC by +1h, NY stays locked at 08:00-12:59!)
  const winterPreNy = Date.UTC(2026, 10, 20, 12, 15, 0);  // 07:15 EST -> PRE_NY_TRAP
  const winterComex = Date.UTC(2026, 10, 20, 13, 30, 0);  // 08:30 EST -> NY_COMEX
  const winterPost = Date.UTC(2026, 10, 20, 18, 0, 0);    // 13:00 EST -> POST_COMEX
  const winterRoll = Date.UTC(2026, 10, 20, 22, 0, 0);    // 17:00 EST -> ROLLOVER_DEAD

  assert.equal(getNyHour(winterPreNy), 7);
  assert.equal(getNyHour(winterComex), 8);
  assert.equal(getNyHour(winterPost), 13);
  assert.equal(classifyGoldKillzone(winterPreNy), 'PRE_NY_TRAP');
  assert.equal(classifyGoldKillzone(winterComex), 'NY_COMEX');
  assert.equal(classifyGoldKillzone(winterPost), 'POST_COMEX');
  assert.equal(classifyGoldKillzone(winterRoll), 'ROLLOVER_DEAD');

  // Gate blocks Pre-NY Trap & Post-COMEX in strict mode, allows NY COMEX Prime
  assert.equal(evaluatePoiQualityGate({ tf: 'M15', kind: 'FVG', side: 'BUY', width: 4.0, m15Dir: 1, h1Dir: 1, nowMs: winterPreNy }).reason, 'PRE_NY_TRAP_BLOCKED');
  assert.equal(evaluatePoiQualityGate({ tf: 'M15', kind: 'FVG', side: 'BUY', width: 4.0, m15Dir: 1, h1Dir: 1, nowMs: winterPost }).reason, 'POST_COMEX_BLOCKED');
  assert.equal(evaluatePoiQualityGate({ tf: 'M15', kind: 'FVG', side: 'BUY', width: 4.0, m15Dir: 1, h1Dir: 1, nowMs: winterComex }).allowed, true);

  // Causal Whipsaw detector: calm trend -> safe; sudden extreme oscillating spike -> VOLATILE_WHIPSAW
  const calmTrend = Array.from({ length: 65 }, (_, i) => ({
    open: 3600 + i * 2.0,
    high: 3602.5 + i * 2.0,
    low: 3599.5 + i * 2.0,
    close: 3602.0 + i * 2.0
  }));
  const calmReg = evaluateCausalWhipsawRegime(calmTrend);
  assert.equal(calmReg.ready, true);
  assert.equal(calmReg.isVolatileWhipsaw, false);
  assert.ok(calmReg.er >= 0.7, `Clean trend must have high ER, got ${calmReg.er}`);

  const whipsawBars = Array.from({ length: 50 }, (_, i) => ({
    open: 3600 + (i % 2 ? 0.5 : -0.5),
    high: 3602,
    low: 3598,
    close: 3600 + (i % 2 ? -0.5 : 0.5)
  }));
  // Append 15 violent oscillating wide-range spikes (ATR explodes to >= 85th pct, net displacement ~0 -> ER < 0.32)
  for (let i = 0; i < 15; i += 1) {
    const up = i % 2 === 0;
    whipsawBars.push({
      open: up ? 3592 : 3608,
      high: 3616,
      low: 3584,
      close: up ? 3608 : 3592
    });
  }
  const whipReg = evaluateCausalWhipsawRegime(whipsawBars);
  assert.equal(whipReg.ready, true);
  assert.equal(whipReg.isVolatileWhipsaw, true, `Expected VOLATILE_WHIPSAW (atrPct=${whipReg.atrPercentile}, er=${whipReg.er})`);
  assert.equal(whipReg.regime, 'VOLATILE_WHIPSAW');

  // Gate & Verdict must hard-block VOLATILE_WHIPSAW even during NY COMEX Prime
  const whipGate = evaluatePoiQualityGate({
    tf: 'M15', kind: 'FVG', side: 'BUY', width: 4.5, m15Dir: 1, h1Dir: 1,
    nowMs: winterComex, quantRegime: whipReg
  });
  assert.equal(whipGate.allowed, false);
  assert.equal(whipGate.reason, 'VOLATILE_WHIPSAW_BLOCKED');

  const whipVerdict = evaluateScalperPoiVerdict({
    side: 'BUY', h1Dir: 1, m15Dir: 1, m5Dir: 1,
    zone: { tf: 'M15', low: 3595, high: 3600, inRightHalf: true, inOte: true, fresh: true, kind: 'FVG' },
    livePrice: 3601, slGuard: { dist: 7.0, status: 'ideal' }, rr1: 2.0,
    tp1: { v: 3615, name: 'PDH', synthetic: false },
    nowMs: winterComex,
    quantRegime: whipReg
  });
  assert.equal(whipVerdict.isVolatileWhipsaw, true);
  assert.equal(whipVerdict.skip, true);
  assert.equal(whipVerdict.cls, 'is-skip');
  assert.match(whipVerdict.grade, /VOLATIL WHIPSAW/);

  // Pre-NY Trap & Post-COMEX verdicts produce explicit WAIT messages
  const preNyVerdict = evaluateScalperPoiVerdict({
    side: 'BUY', h1Dir: 1, m15Dir: 1, m5Dir: 1,
    zone: { tf: 'M15', low: 3595, high: 3600, inRightHalf: true, inOte: true, fresh: true, kind: 'FVG' },
    livePrice: 3601, slGuard: { dist: 7.0, status: 'ideal' }, rr1: 2.0,
    tp1: { v: 3615, name: 'PDH', synthetic: false },
    nowMs: winterPreNy
  });
  assert.equal(preNyVerdict.killzone, 'PRE_NY_TRAP');
  assert.equal(preNyVerdict.cls, 'is-wait');
  assert.match(preNyVerdict.grade, /TRANSISI PRE-NY/);

  const postComexVerdict = evaluateScalperPoiVerdict({
    side: 'BUY', h1Dir: 1, m15Dir: 1, m5Dir: 1,
    zone: { tf: 'M15', low: 3595, high: 3600, inRightHalf: true, inOte: true, fresh: true, kind: 'FVG' },
    livePrice: 3601, slGuard: { dist: 7.0, status: 'ideal' }, rr1: 2.0,
    tp1: { v: 3615, name: 'PDH', synthetic: false },
    nowMs: winterPost
  });
  assert.equal(postComexVerdict.killzone, 'POST_COMEX');
  assert.equal(postComexVerdict.cls, 'is-wait');
  assert.match(postComexVerdict.grade, /PASCA-COMEX/);
});

test('16. Session Mode Switch (NY_COMEX | ASIA_NY): unlocks Directional Asia M15 while blocking Asia Sideways, Whipsaw & Asia M5', () => {
  assert.equal(normalizeSessionMode('ASIA_NY'), MAPPING_SESSION_MODES.ASIA_NY);
  assert.equal(normalizeSessionMode('asia_ny'), MAPPING_SESSION_MODES.ASIA_NY);
  assert.equal(normalizeSessionMode('NY_COMEX'), MAPPING_SESSION_MODES.NY_COMEX);
  assert.equal(normalizeSessionMode('unknown'), MAPPING_SESSION_MODES.NY_COMEX);
  assert.equal(normalizeSessionMode(null), MAPPING_SESSION_MODES.NY_COMEX);

  const asiaMs = Date.UTC(2026, 10, 20, 2, 0, 0); // 10:00 WITA / 21:00 EST -> ASIA_ACCUMULATION
  const trendRegime = { ready: true, regime: 'TREND_EXPANSION', isVolatileWhipsaw: false, er: 0.52, atrPercentile: 62 };
  const balancedRegime = { ready: true, regime: 'BALANCED', isVolatileWhipsaw: false, er: 0.31, atrPercentile: 55 };
  const sidewaysRegime = { ready: true, regime: 'MEAN_REVERSION', isVolatileWhipsaw: false, er: 0.14, atrPercentile: 40 };
  const whipsawRegime = { ready: true, regime: 'VOLATILE_WHIPSAW', isVolatileWhipsaw: true, er: 0.18, atrPercentile: 92 };

  // Helper check: Directional Asia requires TREND_EXPANSION (strong breakout) or BALANCED with non-zero H1
  assert.equal(isAsiaDirectionalRegime(trendRegime, 1), true);
  assert.equal(isAsiaDirectionalRegime(balancedRegime, -1), true);
  assert.equal(isAsiaDirectionalRegime(balancedRegime, 0), false);
  assert.equal(isAsiaDirectionalRegime(trendRegime, 0), true);
  assert.equal(isAsiaDirectionalRegime(sidewaysRegime, 1), false);
  assert.equal(isAsiaDirectionalRegime(whipsawRegime, 1), false);

  // 1) Default NY_COMEX mode still blocks Asia M15 even when trending
  assert.equal(
    evaluatePoiQualityGate({
      tf: 'M15', kind: 'FVG', side: 'BUY', width: 4.5, m15Dir: 1, h1Dir: 1,
      nowMs: asiaMs, quantRegime: trendRegime, sessionMode: MAPPING_SESSION_MODES.NY_COMEX
    }).reason,
    'ASIA_ACCUMULATION_BLOCKED'
  );

  // 2) ASIA_NY mode allows Directional Asia M15 (TREND_EXPANSION & BALANCED)
  assert.equal(
    evaluatePoiQualityGate({
      tf: 'M15', kind: 'FVG', side: 'BUY', width: 4.5, m15Dir: 1, h1Dir: 1,
      nowMs: asiaMs, quantRegime: trendRegime, sessionMode: MAPPING_SESSION_MODES.ASIA_NY
    }).allowed,
    true
  );
  assert.equal(
    evaluatePoiQualityGate({
      tf: 'M15', kind: 'OB', side: 'SELL', width: 5.0, m15Dir: -1, h1Dir: -1,
      nowMs: asiaMs, quantRegime: balancedRegime, sessionMode: MAPPING_SESSION_MODES.ASIA_NY
    }).allowed,
    true
  );

  // 3) ASIA_NY mode still strictly blocks Asia Sideways (MEAN_REVERSION or BALANCED w/ h1Dir=0), Whipsaw, and Asia M5
  assert.equal(
    evaluatePoiQualityGate({
      tf: 'M15', kind: 'FVG', side: 'BUY', width: 4.5, m15Dir: 1, h1Dir: 1,
      nowMs: asiaMs, quantRegime: sidewaysRegime, sessionMode: MAPPING_SESSION_MODES.ASIA_NY
    }).reason,
    'ASIA_SIDEWAYS_BLOCKED'
  );
  assert.equal(
    evaluatePoiQualityGate({
      tf: 'M15', kind: 'FVG', side: 'BUY', width: 4.5, m15Dir: 1, h1Dir: 0,
      nowMs: asiaMs, quantRegime: balancedRegime, sessionMode: MAPPING_SESSION_MODES.ASIA_NY
    }).reason,
    'ASIA_SIDEWAYS_BLOCKED'
  );
  assert.equal(
    evaluatePoiQualityGate({
      tf: 'M15', kind: 'FVG', side: 'BUY', width: 4.5, m15Dir: 1, h1Dir: 1,
      nowMs: asiaMs, quantRegime: whipsawRegime, sessionMode: MAPPING_SESSION_MODES.ASIA_NY
    }).reason,
    'VOLATILE_WHIPSAW_BLOCKED'
  );
  assert.equal(
    evaluatePoiQualityGate({
      tf: 'M5', kind: 'OB', side: 'BUY', width: 2.5, m15Dir: 1, h1Dir: 1,
      nowMs: asiaMs, quantRegime: trendRegime, sessionMode: MAPPING_SESSION_MODES.ASIA_NY
    }).reason,
    'ASIA_M5_BLOCKED'
  );

  // 4) evaluateScalperPoiVerdict in ASIA_NY mode:
  //    a) Directional Asia M15 unlocks full Grade A+ (isAsiaDirectionalActive=true, isOffKillzone=false, skip=false)
  const asiaReadyVerdict = evaluateScalperPoiVerdict({
    side: 'BUY',
    h1Dir: 1,
    m15Dir: 1,
    m5Dir: 1,
    zone: { tf: 'M15', low: 4500, high: 4506, inRightHalf: true, inOte: true, fresh: true, kind: 'FVG' },
    livePrice: 4507,
    slGuard: { dist: 8.0, status: 'ideal' },
    rr1: 2.0,
    tp1: { v: 4523, name: 'PDH', synthetic: false },
    nowMs: asiaMs,
    quantRegime: trendRegime,
    sessionMode: MAPPING_SESSION_MODES.ASIA_NY
  });
  assert.equal(asiaReadyVerdict.isAsiaDirectionalActive, true);
  assert.equal(asiaReadyVerdict.isOffKillzone, false);
  assert.equal(asiaReadyVerdict.skip, false);
  assert.equal(asiaReadyVerdict.cls, 'is-ready');
  assert.match(asiaReadyVerdict.grade, /GRADE A\+/);

  //    b) Sideways Asia in ASIA_NY mode yields WAIT · ASIA SIDEWAYS
  const asiaChopVerdict = evaluateScalperPoiVerdict({
    side: 'BUY',
    h1Dir: 1,
    m15Dir: 1,
    m5Dir: 1,
    zone: { tf: 'M15', low: 4500, high: 4506, inRightHalf: true, inOte: true, fresh: true, kind: 'FVG' },
    livePrice: 4507,
    slGuard: { dist: 8.0, status: 'ideal' },
    rr1: 2.0,
    tp1: { v: 4523, name: 'PDH', synthetic: false },
    nowMs: asiaMs,
    quantRegime: sidewaysRegime,
    sessionMode: MAPPING_SESSION_MODES.ASIA_NY
  });
  assert.equal(asiaChopVerdict.isAsiaDirectionalActive, false);
  assert.equal(asiaChopVerdict.isAsiaSidewaysWait, true);
  assert.equal(asiaChopVerdict.isOffKillzone, true);
  assert.equal(asiaChopVerdict.skip, true);
  assert.equal(asiaChopVerdict.cls, 'is-wait');
  assert.match(asiaChopVerdict.grade, /ASIA SIDEWAYS/);

  //    c) Causal regime evaluator produces BALANCED when H1!=0 & 0.25<=ER<0.42, and MEAN_REVERSION when H1=0
  const moderateDrift = Array.from({ length: 65 }, (_, i) => {
    const base = 3600 + i * 0.6 + (i % 2 === 0 ? 1.0 : -1.0);
    return { open: base - 0.3, high: base + 1.5, low: base - 1.5, close: base };
  });
  assert.equal(evaluateCausalWhipsawRegime(moderateDrift, 1).regime, 'BALANCED');
  assert.equal(evaluateCausalWhipsawRegime(moderateDrift, 0).regime, 'MEAN_REVERSION');
});

