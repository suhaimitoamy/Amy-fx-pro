import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  ADAPTIVE_ENGINE_VERSION,
  ADAPTIVE_TRAIL_MODES,
  ADAPTIVE_MANUAL_MODES,
  getNyClockInfo,
  classifyUserKillzone,
  computeStepTrailingLadder,
  aggregateBarsByPeriod,
  analyzeAdaptivePlaybook,
  backfillAdaptivePlaybookTrades,
  evaluateAdaptiveNotificationEvents
} from '../app/src/main/assets/apps/mapping/js/ict-workspace/adaptive-playbook-engine.js';

function makeTrendingBars(count, startTsSec, stepSec, startPrice, driftPerBar, waveAmp = 1.2) {
  const bars = [];
  let price = startPrice;
  for (let i = 0; i < count; i += 1) {
    const wave = Math.sin(i * 0.9) * waveAmp;
    const o = price;
    const c = Number((o + driftPerBar + wave * 0.4).toFixed(2));
    const h = Number((Math.max(o, c) + Math.abs(wave) * 0.6 + 0.8).toFixed(2));
    const l = Number((Math.min(o, c) - Math.abs(wave) * 0.5 - 0.6).toFixed(2));
    bars.push({ time: startTsSec + i * stepSec, open: o, high: h, low: l, close: c });
    price = c;
  }
  return bars;
}

function makeRangingBars(count, startTsSec, stepSec, centerPrice, amp = 8.0) {
  const bars = [];
  for (let i = 0; i < count; i += 1) {
    const phase = Math.sin(i * 0.55);
    const prevPhase = Math.sin((i - 1) * 0.55);
    const o = Number((centerPrice + prevPhase * amp).toFixed(2));
    const c = Number((centerPrice + phase * amp).toFixed(2));
    const h = Number((Math.max(o, c) + 1.4).toFixed(2));
    const l = Number((Math.min(o, c) - 1.4).toFixed(2));
    bars.push({ time: startTsSec + i * stepSec, open: o, high: h, low: l, close: c });
  }
  return bars;
}

test('Adaptive engine version (v13) and 3 User Killzones + Pre-Asia Transition + NY DST/EST Rollover guard', () => {
  assert.equal(ADAPTIVE_ENGINE_VERSION, 13);

  // 08:31 WITA = 00:31 UTC -> TRANSITION (Pre-Asia, NOT Asia Killzone!)
  const preAsiaMs = Date.UTC(2026, 4, 14, 0, 31, 0);
  const preAsia = classifyUserKillzone(preAsiaMs);
  assert.equal(preAsia.id, 'TRANSITION');
  assert.equal(preAsia.inKillzone, false);
  assert.equal(preAsia.isTransition, true);

  // 09:15 WITA = 01:15 UTC -> ASIA_KZ
  const asiaMs = Date.UTC(2026, 4, 14, 1, 15, 0);
  const asia = classifyUserKillzone(asiaMs);
  assert.equal(asia.id, 'ASIA_KZ');
  assert.equal(asia.inKillzone, true);

  // 14:15 WITA = 06:15 UTC -> LONDON_KZ
  const londonMs = Date.UTC(2026, 4, 14, 6, 15, 0);
  const london = classifyUserKillzone(londonMs);
  assert.equal(london.id, 'LONDON_KZ');
  assert.equal(london.inKillzone, true);

  // 22:15 WITA in summer (May, EDT=UTC-4) = 14:15 UTC = 10:15 NY -> NY_KZ
  const nySummerMs = Date.UTC(2026, 4, 14, 14, 15, 0);
  const nySummer = classifyUserKillzone(nySummerMs);
  assert.equal(nySummer.id, 'NY_KZ');
  assert.equal(nySummer.inKillzone, true);

  // 23:15 WITA in winter (Jan, EST=UTC-5) = 15:15 UTC = 10:15 NY -> NY_KZ
  const nyWinterMs = Date.UTC(2026, 0, 14, 15, 15, 0);
  const nyWinter = classifyUserKillzone(nyWinterMs);
  assert.equal(nyWinter.id, 'NY_KZ');
  assert.equal(nyWinter.inKillzone, true);

  // 17:15 NY (summer EDT = 21:15 UTC) -> ROLLOVER
  const rolloverMs = Date.UTC(2026, 4, 14, 21, 15, 0);
  const rollover = classifyUserKillzone(rolloverMs);
  assert.equal(rollover.id, 'ROLLOVER');
  assert.equal(rollover.isRollover, true);
  assert.equal(rollover.inKillzone, false);
});

test('Step-Trailing Ladder computes exact R_STEP (1.2R BEP / 2.2R Lock +1R), FIXED_USD, and caps BEP <= swingTp', () => {
  const rStep = computeStepTrailingLadder({
    side: 'BUY',
    entry: 3000,
    sl: 2996,
    trailMode: ADAPTIVE_TRAIL_MODES.R_STEP,
    isRunner: true
  });
  assert.equal(rStep.valid, true);
  assert.equal(rStep.riskUsd, 4);
  assert.equal(rStep.riskPips, 40);
  assert.equal(rStep.maxRunnerPrice, 3036);
  // 1.2R on $4 risk = +$4.80 -> $3004.80
  assert.equal(rStep.steps[0].triggerPrice, 3004.8);
  assert.equal(rStep.steps[0].lockPrice, 3000);
  // 2.2R on $4 risk = +$8.80 -> $3008.80, Lock +1.0R -> $3004.00
  assert.equal(rStep.steps[1].triggerPrice, 3008.8);
  assert.equal(rStep.steps[1].lockPrice, 3004);

  // When swingTp is closer than 1.2R (e.g. SELL entry 3640, SL 3650 ($10 risk), swingTp 3631 ($9 away = 0.9R)),
  // BEP MUST be strictly capped <= swingTp distance (never farther than TP1!)
  const cappedR = computeStepTrailingLadder({
    side: 'SELL',
    entry: 3640,
    sl: 3650,
    trailMode: ADAPTIVE_TRAIL_MODES.R_STEP,
    isRunner: true,
    swingTp: 3631
  });
  assert.equal(cappedR.valid, true);
  assert.ok(cappedR.steps[0].triggerPrice >= 3631, `BEP ${cappedR.steps[0].triggerPrice} must not sit beyond swingTp 3631`);

  const fixed = computeStepTrailingLadder({
    side: 'SELL',
    entry: 3000,
    sl: 3004,
    trailMode: ADAPTIVE_TRAIL_MODES.FIXED_USD,
    isRunner: true
  });
  assert.equal(fixed.valid, true);
  assert.equal(fixed.steps[0].triggerPips, 80);
  assert.equal(fixed.steps[0].triggerPrice, 2992);
  assert.equal(fixed.steps[1].triggerPips, 150);
  assert.equal(fixed.steps[1].triggerPrice, 2985);
  assert.equal(fixed.steps[1].lockPrice, 2995);
  assert.equal(fixed.steps[2].triggerPrice, 2980);
  assert.equal(fixed.steps[2].lockPrice, 2990);

  // Fixed USD BEP also strictly capped <= swingTp distance
  const cappedFixed = computeStepTrailingLadder({
    side: 'SELL',
    entry: 3000,
    sl: 3005,
    trailMode: ADAPTIVE_TRAIL_MODES.FIXED_USD,
    isRunner: true,
    swingTp: 2994.5
  });
  assert.ok(cappedFixed.steps[0].triggerPrice >= 2994.5, `Fixed BEP ${cappedFixed.steps[0].triggerPrice} must not sit beyond swingTp 2994.5`);
});

test('H4 aggregation from H1 candles preserves OHLC integrity', () => {
  const base = Date.UTC(2026, 4, 10, 0, 0, 0) / 1000;
  const h1 = makeTrendingBars(16, base, 3600, 3100, 1.5, 2.0);
  const h4 = aggregateBarsByPeriod(h1, 14400);
  assert.equal(h4.length, 4);
  assert.equal(h4[0].o, h1[0].open);
  assert.equal(h4[0].c, h1[3].close);
  assert.equal(h4[0].h, Math.max(h1[0].high, h1[1].high, h1[2].high, h1[3].high));
  assert.equal(h4[0].l, Math.min(h1[0].low, h1[1].low, h1[2].low, h1[3].low));
});

test('Strict NO-SETUP = NO-ENTRY rule in Auto mode when HTF/LTF conflict (no forced BUY at DR 100%)', () => {
  const nowSec = Math.floor(Date.UTC(2026, 4, 14, 10, 0, 0) / 1000); // Non-killzone active session
  const h1Bear = makeTrendingBars(80, nowSec - 80 * 3600, 3600, 3720, -1.5, 2.0);
  const m15Bull = makeTrendingBars(80, nowSec - 80 * 900, 900, 3540, 0.9, 1.4);
  const m5Bull = makeTrendingBars(60, nowSec - 60 * 300, 300, 3590, 0.4, 0.9);
  const live = 3618.5;

  // Chart Gold NextGen payload: Dealing Range 3560–3620, OB Bear 3622–3626, FVG Bull 3602–3606, Fresh PDH 3630 & PDL 3555
  const mockNgM15 = {
    structure: { trend: 'BULL' },
    dealingRange: { rangeLow: 3560, rangeHigh: 3620, eq: 3590 },
    keyLevels: { pdh: 3630, pdl: 3555, pdhConsumed: false, pdlConsumed: false, asiaHigh: 3624, asiaLow: 3595, asiaHighConsumed: false, asiaLowConsumed: false },
    liquidity: { bsl: [], ssl: [], sweeps: [], latestSweep: null },
    dol: { poolsAbove: [{ level: 3630, name: 'PDH' }], poolsBelow: [{ level: 3595, name: 'Asia Low' }] },
    poi: {
      ob: [{ side: 'SELL', top: 3626, bot: 3622, ce: 3624, mitigated: false, lifecycle: 'FRESH' }],
      fvg: [{ side: 'BUY', top: 3606, bot: 3602, ce: 3604, mitigated: false, lifecycle: 'FRESH' }],
      bb: [],
      ifvg: []
    }
  };
  const mockNgH1 = { structure: { trend: 'BEAR' }, poi: { ob: [], fvg: [], bb: [], ifvg: [] } };

  const res = analyzeAdaptivePlaybook({
    h1Candles: h1Bear,
    m15Candles: m15Bull,
    m5Candles: m5Bull,
    livePrice: live,
    nowMs: nowSec * 1000,
    ngM15: mockNgM15,
    ngH1: mockNgH1,
    manualSide: ADAPTIVE_MANUAL_MODES.AUTO
  });

  // 1. Must sync 100% with Chart Gold Dealing Range & zones
  assert.equal(res.zoneSource, 'CHART_GOLD');
  assert.equal(res.regime.drSource, 'CHART_GOLD_DR');
  assert.equal(res.regime.drLow, 3560);
  assert.equal(res.regime.drHigh, 3620);
  assert.equal(res.regime.drPct, 98);

  // 2. Must NOT force BUY when H4/H1 Bearish vs M15 Bullish and no active sweep/run
  assert.equal(res.executionPlan.hasSetup, false);
  assert.equal(res.executionPlan.side, null);
  assert.ok(Number.isNaN(res.executionPlan.entry));
  assert.ok(Number.isNaN(res.executionPlan.sl));
  assert.ok(Number.isNaN(res.executionPlan.swingTp));
  assert.equal(res.executionPlan.trailing.valid, false);

  // 3. Must expose exact Chart Gold watch zones for upper & lower boundaries
  assert.match(res.watchZones.upper.summary, /OB M15 \$3622\.00–\$3626\.00/);
  assert.match(res.watchZones.lower.summary, /FVG M15 \$3602\.00–\$3606\.00/);
});

test('Manual BUY / SELL mode calculates unbroken M5 trigger, real structural SL, Fresh Liquidity TP, and honest warning', () => {
  const nowSec = Math.floor(Date.UTC(2026, 4, 14, 10, 0, 0) / 1000);
  const h1Bear = makeTrendingBars(60, nowSec - 60 * 3600, 3600, 3700, -1.2, 2.0);
  const m15Flat = makeRangingBars(60, nowSec - 60 * 900, 900, 3600, 10.0);
  const m5Wave = makeRangingBars(50, nowSec - 50 * 300, 300, 3600, 4.0);
  const live = 3600.0;

  const mockNgM15 = {
    structure: { trend: 'BEAR' },
    dealingRange: { rangeLow: 3580, rangeHigh: 3620, eq: 3600 },
    keyLevels: {
      pdh: 3618, pdhConsumed: false,
      pdl: 3582, pdlConsumed: false,
      asiaHigh: 3612, asiaHighConsumed: true, // CONSUMED -> MUST BE IGNORED AS TP!
      asiaLow: 3588, asiaLowConsumed: false
    },
    liquidity: { bsl: [], ssl: [], sweeps: [], latestSweep: null },
    dol: { poolsAbove: [], poolsBelow: [] },
    poi: { ob: [], fvg: [], bb: [], ifvg: [] }
  };

  // Manual BUY
  const buyManual = analyzeAdaptivePlaybook({
    h1Candles: h1Bear,
    m15Candles: m15Flat,
    m5Candles: m5Wave,
    livePrice: live,
    nowMs: nowSec * 1000,
    ngM15: mockNgM15,
    manualSide: ADAPTIVE_MANUAL_MODES.BUY,
    trailMode: ADAPTIVE_TRAIL_MODES.FIXED_USD
  });

  assert.equal(buyManual.executionPlan.hasSetup, true);
  assert.equal(buyManual.executionPlan.mode, 'BUY');
  assert.equal(buyManual.executionPlan.side, 'BUY');
  // Unbroken M5 Trigger High MUST be strictly above live price (never a stale broken swing below price!)
  assert.ok(buyManual.executionPlan.entry > live, `Expected unbroken trigger ${buyManual.executionPlan.entry} > ${live}`);
  assert.ok(buyManual.executionPlan.sl < buyManual.executionPlan.entry);
  assert.ok(buyManual.executionPlan.trailing.valid);
  // Consumed Asia High (3612) must NOT be chosen; Fresh PDH (3618) must be used!
  assert.notEqual(buyManual.executionPlan.swingTp, 3612);
  assert.match(buyManual.executionPlan.alignmentNote || '', /melawan (?:H4\/)?H1 Bearish/i);

  // Manual SELL
  const sellManual = analyzeAdaptivePlaybook({
    h1Candles: h1Bear,
    m15Candles: m15Flat,
    m5Candles: m5Wave,
    livePrice: live,
    nowMs: nowSec * 1000,
    ngM15: mockNgM15,
    manualSide: ADAPTIVE_MANUAL_MODES.SELL,
    trailMode: ADAPTIVE_TRAIL_MODES.FIXED_USD
  });

  assert.equal(sellManual.executionPlan.hasSetup, true);
  assert.equal(sellManual.executionPlan.side, 'SELL');
  assert.ok(sellManual.executionPlan.entry < live, `Expected unbroken trigger ${sellManual.executionPlan.entry} < ${live}`);
  assert.ok(sellManual.executionPlan.sl > sellManual.executionPlan.entry);
  assert.ok(Number.isFinite(sellManual.executionPlan.swingTp) && sellManual.executionPlan.swingTp < sellManual.executionPlan.entry);
});

test('Distinguishes Liquidity Sweep (Judas Reversal) vs Liquidity Run (Expansion anti-fade)', () => {
  const nowSec = Math.floor(Date.UTC(2026, 4, 14, 6, 15, 0) / 1000); // London KZ
  const h1 = makeTrendingBars(60, nowSec - 60 * 3600, 3600, 3500, 1.0, 1.5);
  const m15 = makeTrendingBars(60, nowSec - 60 * 900, 900, 3580, 0.5, 1.2);

  // Case A: Wick sweeps PDH (3620) up to 3622.5 and closes back inside at 3618.2 -> SWEEP SELL
  const m5Sweep = makeRangingBars(30, nowSec - 30 * 300, 300, 3614, 2.5);
  m5Sweep.push({ time: nowSec - 300, open: 3617.5, high: 3622.5, low: 3616.8, close: 3618.2 });
  m5Sweep.push({ time: nowSec, open: 3618.2, high: 3619.0, low: 3616.2, close: 3617.0 });

  const sweepRes = analyzeAdaptivePlaybook({
    h1Candles: h1,
    m15Candles: m15,
    m5Candles: m5Sweep,
    livePrice: 3617.0,
    nowMs: nowSec * 1000,
    pdh: 3620,
    pdl: 3560
  });
  assert.equal(sweepRes.liquidityEvent.kind, 'SWEEP');
  assert.equal(sweepRes.liquidityEvent.side, 'SELL');
  assert.equal(sweepRes.liquidityEvent.levelName, 'PDH');

  // Case B: Strong bullish body closes decisively ABOVE PDH (3620 -> 3624.5) -> LIQUIDITY RUN BUY
  const m5Run = makeRangingBars(30, nowSec - 30 * 300, 300, 3615, 2.0);
  m5Run.push({ time: nowSec - 300, open: 3617.0, high: 3619.5, low: 3616.5, close: 3619.2 });
  m5Run.push({ time: nowSec, open: 3619.2, high: 3625.0, low: 3619.0, close: 3624.5 });

  const premature = analyzeAdaptivePlaybook({h1Candles:h1,m15Candles:m15,m5Candles:m5Run,
    nowMs: (nowSec + 299)*1000, livePrice:3624.5,pdh:3620,pdl:3560});
  assert.notEqual(premature.liquidityEvent.kind,'RUN');
  const runRes = analyzeAdaptivePlaybook({
    h1Candles: h1,
    m15Candles: m15,
    m5Candles: m5Run,
    livePrice: 3624.5,
    nowMs: (nowSec + 300) * 1000,
    pdh: 3620,
    pdl: 3560
  });
  assert.equal(runRes.liquidityEvent.kind, 'RUN');
  assert.equal(runRes.liquidityEvent.side, 'BUY');
  assert.match(runRes.liquidityEvent.warning || '', /Jangan lawan arus/i);
  assert.equal(runRes.executionPlan.hasSetup, true);
  assert.equal(runRes.executionPlan.side, 'BUY');
});

test('analyzeAdaptivePlaybook classifies RANGING edge cleanly and arms BUY at bottom Dealing Range', () => {
  const nowSec = Math.floor(Date.UTC(2026, 4, 14, 1, 30, 0) / 1000);
  const m15Range = makeRangingBars(90, nowSec - 90 * 900, 900, 3100, 10.0);
  const m5Range = makeRangingBars(60, nowSec - 60 * 300, 300, 3091.5, 1.2);
  const rangeRes = analyzeAdaptivePlaybook({
    h1Candles: m15Range,
    m15Candles: m15Range,
    m5Candles: m5Range,
    livePrice: 3091.0,
    nowMs: nowSec * 1000,
    trailMode: ADAPTIVE_TRAIL_MODES.FIXED_USD
  });
  assert.equal(rangeRes.regime.code, 'RANGING');
  assert.ok(rangeRes.regime.drPos <= 0.24);
  const rangePb = rangeRes.playbooks.find(p => p.id === 'RANGE_EDGE');
  assert.ok(rangePb);
  assert.ok(['ARMED', 'TRIGGERED'].includes(rangePb.status));
  assert.equal(rangePb.side, 'BUY');
  assert.equal(rangeRes.executionPlan.hasSetup, true);
  assert.equal(rangeRes.trailMode, ADAPTIVE_TRAIL_MODES.FIXED_USD);
});

test('backfillAdaptivePlaybookTrades runs causally without throwing and summarizes closed trades cleanly', () => {
  const startSec = Math.floor(Date.UTC(2026, 4, 10, 0, 0, 0) / 1000);
  const h1 = makeTrendingBars(120, startSec, 3600, 2900, 1.8, 3.0);
  const m15 = makeTrendingBars(480, startSec, 900, 2900, 0.45, 2.2);
  const m5 = makeTrendingBars(1440, startSec, 300, 2900, 0.15, 1.4);

  const audit = backfillAdaptivePlaybookTrades({
    h1Candles: h1,
    m15Candles: m15,
    m5Candles: m5,
    trailMode: ADAPTIVE_TRAIL_MODES.R_STEP
  });
  assert.equal(audit.trailMode, ADAPTIVE_TRAIL_MODES.R_STEP);
  assert.ok(Array.isArray(audit.trades));
  assert.equal(typeof audit.summary.total, 'number');
  for (const tr of audit.trades) {
    assert.ok(tr.exitT >= tr.t, 'Exit timestamp must never precede entry timestamp');
    assert.ok(Number.isFinite(tr.pnlR));
    assert.ok(tr.riskUsd > 0);
  }
});

test('evaluateAdaptiveNotificationEvents emits ARMED, TRIGGERED, BEP, Lock, and SL notifications matching Adaptive Playbook v11', () => {
  const nowMs = Date.UTC(2026, 11, 1, 13, 0, 0);
  const ladder = computeStepTrailingLadder({
    side: 'BUY',
    entry: 2700,
    sl: 2696,
    trailMode: ADAPTIVE_TRAIL_MODES.R_STEP,
    isRunner: true,
    swingTp: 2710
  });

  // 1. ARMED state -> Siaga di Lokasi
  const armedRes = evaluateAdaptiveNotificationEvents({
    state: {
      trailMode: ADAPTIVE_TRAIL_MODES.R_STEP,
      killzone: { inKillzone: true },
      activePlaybook: {
        id: 'EXPANSION_PULLBACK',
        shortName: 'Pullback M15',
        status: 'ARMED',
        isRunner: true,
        detail: 'Harga di FVG M15 ($2697.00–$2700.00)'
      },
      executionPlan: {
        side: 'BUY',
        entry: 2700,
        sl: 2696,
        riskUsd: 4,
        riskPips: 40,
        trailing: ladder
      }
    },
    activeSetup: null,
    livePrice: 2699.2,
    nowMs
  });
  assert.equal(armedRes.alerts.length, 1);
  assert.equal(armedRes.alerts[0].type, 'ADAPTIVE_ARMED');
  assert.match(armedRes.alerts[0].title, /Pullback M15 · Siaga di Lokasi \(BUY\)/);
  assert.equal(armedRes.nextActiveSetup, null);

  // 2. TRIGGERED state -> Terkonfirmasi M5 + creates activeSetup
  const trigRes = evaluateAdaptiveNotificationEvents({
    state: {
      trailMode: ADAPTIVE_TRAIL_MODES.R_STEP,
      killzone: { inKillzone: true },
      activePlaybook: {
        id: 'EXPANSION_PULLBACK',
        shortName: 'Pullback M15',
        status: 'TRIGGERED',
        isRunner: true,
        detail: 'Break M5 atas'
      },
      executionPlan: {
        side: 'BUY',
        entry: 2700,
        sl: 2696,
        riskUsd: 4,
        riskPips: 40,
        maxRunnerPrice: 2736,
        trailing: ladder
      }
    },
    activeSetup: null,
    livePrice: 2700.2,
    nowMs
  });
  assert.equal(trigRes.alerts.length, 1);
  assert.equal(trigRes.alerts[0].type, 'ADAPTIVE_TRIGGERED');
  assert.match(trigRes.alerts[0].title, /Pullback M15 · Terkonfirmasi M5 \(BUY\)/);
  assert.match(trigRes.alerts[0].body, /SL Ketat \$2696\.00/);
  assert.match(trigRes.alerts[0].body, /BEP \+1\.2R \$2704\.80/);
  assert.ok(trigRes.nextActiveSetup);

  // 3. Re-evaluating same triggered setup emits no duplicate
  const dupRes = evaluateAdaptiveNotificationEvents({
    state: {
      trailMode: ADAPTIVE_TRAIL_MODES.R_STEP,
      killzone: { inKillzone: true },
      activePlaybook: { id: 'EXPANSION_PULLBACK', shortName: 'Pullback M15', status: 'TRIGGERED', isRunner: true },
      executionPlan: { side: 'BUY', entry: 2700, sl: 2696, riskUsd: 4, riskPips: 40, trailing: ladder }
    },
    activeSetup: trigRes.nextActiveSetup,
    livePrice: 2702.0,
    nowMs: nowMs + 60_000
  });
  assert.equal(dupRes.alerts.length, 0);

  // 4. Price reaches BEP +1.2R ($2704.80) -> ADAPTIVE_BEP
  const bepRes = evaluateAdaptiveNotificationEvents({
    state: {
      trailMode: ADAPTIVE_TRAIL_MODES.R_STEP,
      killzone: { inKillzone: true },
      activePlaybook: { id: 'EXPANSION_PULLBACK', shortName: 'Pullback M15', status: 'STANDBY', isRunner: true },
      executionPlan: { side: 'BUY', entry: 2700, sl: 2696, trailing: ladder }
    },
    activeSetup: dupRes.nextActiveSetup,
    livePrice: 2705.0,
    nowMs: nowMs + 120_000
  });
  assert.equal(bepRes.alerts.length, 1);
  assert.equal(bepRes.alerts[0].type, 'ADAPTIVE_BEP');
  assert.match(bepRes.alerts[0].title, /\+1\.2R BEP Tercapai/);
  assert.equal(bepRes.nextActiveSetup.bepHit, true);

  // 5. Price reaches +2.2R Lock +1.0R ($2708.80) -> ADAPTIVE_LOCK
  const lockRes = evaluateAdaptiveNotificationEvents({
    state: {
      trailMode: ADAPTIVE_TRAIL_MODES.R_STEP,
      killzone: { inKillzone: true },
      activePlaybook: { id: 'EXPANSION_PULLBACK', shortName: 'Pullback M15', status: 'STANDBY', isRunner: true },
      executionPlan: { side: 'BUY', entry: 2700, sl: 2696, trailing: ladder }
    },
    activeSetup: bepRes.nextActiveSetup,
    livePrice: 2709.0,
    nowMs: nowMs + 180_000
  });
  assert.equal(lockRes.alerts.length, 1);
  assert.equal(lockRes.alerts[0].type, 'ADAPTIVE_LOCK');
  assert.match(lockRes.alerts[0].title, /\+2\.2R Lock \+1\.0R/);
  assert.equal(lockRes.nextActiveSetup.lock1Hit, true);

  // 6. Fresh setup hitting SL Ketat before BEP -> ADAPTIVE_SL & clears activeSetup
  const slRes = evaluateAdaptiveNotificationEvents({
    state: {
      trailMode: ADAPTIVE_TRAIL_MODES.R_STEP,
      killzone: { inKillzone: true },
      activePlaybook: { id: 'EXPANSION_PULLBACK', shortName: 'Pullback M15', status: 'STANDBY', isRunner: true },
      executionPlan: { side: 'BUY', entry: 2700, sl: 2696, trailing: ladder }
    },
    activeSetup: trigRes.nextActiveSetup,
    livePrice: 2695.9,
    nowMs: nowMs + 90_000
  });
  assert.equal(slRes.alerts.length, 1);
  assert.equal(slRes.alerts[0].type, 'ADAPTIVE_SL');
  assert.equal(slRes.nextActiveSetup, null);
});

test('v13 Regression: Manual SELL in H4/H1 Bear + M15 Bull + DR 47% (Discount) + 08:31 WITA anchors to Chart Gold POI, flags CONFLICT, never claims Selaras konteks, and parses ISO datetime candles', () => {
  // 08:31 WITA = 00:31 UTC (Pre-Asia Transition)
  const nowSec = Math.floor(Date.UTC(2026, 4, 14, 0, 31, 0) / 1000);
  // Supply ISO datetime-keyed candles (as stored in window.amyfxLastCandles) to verify normalizeBars() hydration
  const toIsoBars = (bars) => bars.map(b => ({
    datetime: new Date(b.time * 1000).toISOString(),
    open: b.open,
    high: b.high,
    low: b.low,
    close: b.close
  }));

  const h1Bear = toIsoBars(makeTrendingBars(70, Math.floor(nowSec / 3600) * 3600 - 70 * 3600, 3600, 3760, -1.6, 2.0));
  const m15Bull = toIsoBars(makeTrendingBars(70, nowSec - 70 * 900, 900, 3580, 0.9, 1.5));
  const m5Wave = toIsoBars(makeRangingBars(50, nowSec - 50 * 300, 300, 3643, 3.0));
  const live = 3644.5;

  // Chart Gold NextGen payload mirroring screenshot scenario:
  // DR 3580–3716 => live 3644.5 is ~47% (DISCOUNT < 48%), M15 Bullish, H1 Bearish,
  // Chart Gold has SELL iFVG at $3645.44–$3648.69 (CE $3647.06) and BUY iFVG below at $3622.69–$3634.26
  const mockNgM15 = {
    structure: { trend: 'BULL' },
    dealingRange: { rangeLow: 3580, rangeHigh: 3716, eq: 3648 },
    keyLevels: {
      pdh: 3695, pdhConsumed: false,
      pdl: 3594, pdlConsumed: false,
      asiaHigh: 3662.9, asiaHighConsumed: false,
      asiaLow: 3626.34, asiaLowConsumed: false
    },
    liquidity: { bsl: [], ssl: [{ level: 3626.34, name: 'SSL M15' }], sweeps: [], latestSweep: null },
    dol: { poolsAbove: [{ level: 3662.9, name: 'Asia High' }], poolsBelow: [{ level: 3626.34, name: 'SSL M15' }] },
    poi: {
      ob: [],
      fvg: [],
      bb: [],
      ifvg: [
        { side: 'SELL', top: 3648.69, bot: 3645.44, ce: 3647.06, mitigated: false, lifecycle: 'FRESH' },
        { side: 'BUY', top: 3634.26, bot: 3622.69, ce: 3628.48, mitigated: false, lifecycle: 'FRESH' }
      ]
    }
  };
  const mockNgH1 = { structure: { trend: 'BEAR' }, poi: { ob: [], fvg: [], bb: [], ifvg: [] } };
  // Also simulate contradicting ngM5 = BEAR to verify m5BullBreak false-positive guard
  const mockNgM5 = { structure: { trend: 'BEAR' }, poi: { ob: [], fvg: [], bb: [], ifvg: [] } };

  const sellRes = analyzeAdaptivePlaybook({
    h1Candles: h1Bear,
    m15Candles: m15Bull,
    m5Candles: m5Wave,
    livePrice: live,
    nowMs: nowSec * 1000,
    ngM15: mockNgM15,
    ngH1: mockNgH1,
    ngM5: mockNgM5,
    manualSide: ADAPTIVE_MANUAL_MODES.SELL,
    trailMode: ADAPTIVE_TRAIL_MODES.R_STEP
  });

  // 1. ISO datetime candles hydrated properly (valid data, not insufficient)
  assert.equal(sellRes.version, 13);
  assert.ok(sellRes.structure.h4.bars > 0, `Expected hydrated H4 bars from ISO datetime H1 candles, got ${sellRes.structure.h4.bars}`);
  // 2. Dealing Range aligned to Chart Gold 50% EQ -> 47% is DISCOUNT
  assert.equal(sellRes.regime.drZone, 'DISCOUNT');
  // 3. Session at 08:31 WITA is TRANSITION, not ASIA_KZ
  assert.equal(sellRes.killzone.id, 'TRANSITION');
  assert.equal(sellRes.killzone.inKillzone, false);
  // 4. False-positive m5BullBreak guarded when ngM5 trend is BEAR
  assert.equal(sellRes.structure.m5.bullBreak, false);
  // 5. Entry anchors to Chart Gold SELL iFVG POI CE ($3647.06), NOT chasing breakout low below $3640!
  assert.equal(sellRes.executionPlan.entryType, 'POI_PULLBACK');
  assert.ok(
    sellRes.executionPlan.entry >= 3645.44 && sellRes.executionPlan.entry <= 3648.69,
    `Expected SELL POI CE inside $3645.44–$3648.69, got ${sellRes.executionPlan.entry}`
  );
  // Structural SL must sit cleanly above POI top ($3648.69) with tight risk (not 250p!)
  assert.ok(sellRes.executionPlan.sl > 3648.69, `Expected SL above POI top 3648.69, got ${sellRes.executionPlan.sl}`);
  assert.ok(sellRes.executionPlan.riskPips < 120, `Expected tight POI SL, got ${sellRes.executionPlan.riskPips}p`);
  // 6. Honest conflict warning: MUST flag CONFLICT, mention M15 Bullish & Diskon, and NEVER say "Selaras konteks"
  assert.equal(sellRes.executionPlan.alignmentLevel, 'CONFLICT');
  assert.ok(Array.isArray(sellRes.executionPlan.warnings) && sellRes.executionPlan.warnings.length >= 2);
  assert.match(sellRes.executionPlan.alignmentNote || '', /M15 Bullish/i);
  assert.match(sellRes.executionPlan.alignmentNote || '', /Diskon/i);
  assert.doesNotMatch(sellRes.executionPlan.alignmentNote || '', /Selaras konteks/i);
  // 7. BEP must never sit beyond swingTp (TP1)
  if (Number.isFinite(sellRes.executionPlan.swingTp) && sellRes.executionPlan.trailing?.steps?.[0]) {
    assert.ok(
      sellRes.executionPlan.trailing.steps[0].triggerPrice >= sellRes.executionPlan.swingTp,
      `BEP ${sellRes.executionPlan.trailing.steps[0].triggerPrice} must be <= TP1 distance (${sellRes.executionPlan.swingTp})`
    );
  }
});

test('Phone & Web/API notification pipeline (api/scalper-setups, dashboard-v2, DriverSetupSyncWorker, NotificationGate, MainActivity) uses closed M5 liquidity decisions and retains the old API payload', () => {
  const apiSrc = fs.readFileSync('api/scalper-setups.js', 'utf8');
  assert.match(apiSrc, /analyzeAdaptivePlaybook/);
  assert.match(apiSrc, /adaptivePlaybook/);

  const dashSrc = fs.readFileSync('app/src/main/assets/apps/mapping/js/ict-workspace/dashboard-v2.js', 'utf8');
  assert.match(apiSrc,/context\.liquidityMap/);
  assert.match(dashSrc,/renderMap\(/);
  assert.match(dashSrc,/bindMapScreen/);
  const workerSrc = fs.readFileSync('app/src/main/java/com/amyelitesuite/GoldWatchService.kt', 'utf8');
  assert.match(workerSrc,/pref\.contains\(key\)/);
  assert.match(workerSrc,/optString\("news"\)!="SAFE"/);
  assert.match(workerSrc,/optJSONObject\("liquidityMap"\)/);
  assert.match(workerSrc,/optLong\("expiresAt"\)\s*<=\s*now/);
  assert.match(workerSrc,/WAIT_RETRACEMENT/);
  assert.match(workerSrc,/ENTRY_READY/);
  assert.doesNotMatch(workerSrc,/processAdaptivePlaybookAlerts|active_adaptive_setup_json/);

  const gateSrc = fs.readFileSync('app/src/main/java/com/amyelitesuite/AmyFxNotificationGate.java', 'utf8');
  assert.match(gateSrc, /terkonfirmasi m5/);
  assert.match(gateSrc, /pullback m15/);

  const actSrc = fs.readFileSync('app/src/main/java/com/amyelitesuite/MainActivity.kt', 'utf8');
  assert.match(actSrc, /terkonfirmasi m5/);
  assert.match(actSrc, /siaga di lokasi/);
});

test('Regression 1: Closed-candle discipline ignores forming M5 bar (isClosed: false / closedOnly) for breaks, RUN, and SWEEP', () => {
  const nowSec = Math.floor(Date.UTC(2026, 4, 14, 6, 15, 0) / 1000); // London KZ
  const h1 = makeTrendingBars(60, nowSec - 60 * 3600, 3600, 3500, 1.0, 1.2);
  const m15 = makeTrendingBars(60, nowSec - 60 * 900, 900, 3580, 0.5, 1.0);
  const m5Base = makeRangingBars(30, nowSec - 30 * 300, 300, 3615, 1.8);

  // Case A: Unclosed forming M5 bar marked isClosed: false attempts a huge PDH RUN + break
  const m5WithUnclosed = [
    ...m5Base,
    { time: nowSec, open: 3616.0, high: 3626.0, low: 3615.5, close: 3625.0, isClosed: false }
  ];
  const resA = analyzeAdaptivePlaybook({
    h1Candles: h1,
    m15Candles: m15,
    m5Candles: m5WithUnclosed,
    livePrice: 3625.0,
    nowMs: nowSec * 1000,
    pdh: 3620,
    pdl: 3560
  });
  assert.equal(resA.liquidityEvent.kind, 'NONE');
  assert.equal(resA.structure.m5.bullBreak, false);

  // Case B: closedOnly: true ignores live unfinished bar whose t + 300 > nowSec
  const m5WithFormingTs = [
    ...m5Base,
    { time: nowSec - 120, open: 3617.0, high: 3623.0, low: 3616.0, close: 3618.0 } // open 2m ago, closes at nowSec + 180
  ];
  const resB = analyzeAdaptivePlaybook({
    h1Candles: h1,
    m15Candles: m15,
    m5Candles: m5WithFormingTs,
    livePrice: 3618.0,
    nowMs: nowSec * 1000,
    pdh: 3620,
    pdl: 3560,
    closedOnly: true
  });
  assert.equal(resB.liquidityEvent.kind, 'NONE');
  assert.equal(resB.structure.m5.bullBreak, false);
});

test('Regression 2: Fallback FVG requires displacement & contiguity (rejects weekend/rollover gap) and OB requires BOS/MSS + body range', () => {
  // Friday 16:45 NY (20:45 UTC in May EDT) -> Sunday 18:00 NY (22:00 UTC) weekend gap
  const friClosePreSec = Math.floor(Date.UTC(2026, 4, 15, 20, 45, 0) / 1000);
  const sunOpenSec = Math.floor(Date.UTC(2026, 4, 17, 22, 0, 0) / 1000);
  const h1 = makeTrendingBars(50, sunOpenSec - 50 * 3600, 3600, 3600, 0.2, 1.0);
  const m15 = makeRangingBars(20, friClosePreSec - 20 * 900, 900, 3600, 1.0);
  // Weekend gap FVG lookalike across Fri -> Sun
  m15.push({ time: friClosePreSec, open: 3600, high: 3602, low: 3599, close: 3601 });
  m15.push({ time: sunOpenSec, open: 3608, high: 3615, low: 3607, close: 3614 });
  m15.push({ time: sunOpenSec + 900, open: 3614, high: 3617, low: 3613, close: 3616 });
  // Follow with flat small candles so no real OB/FVG forms afterwards
  for (let i = 2; i <= 10; i += 1) {
    m15.push({ time: sunOpenSec + i * 900, open: 3616, high: 3616.4, low: 3615.6, close: 3616.1 });
  }
  const m5 = makeRangingBars(30, sunOpenSec + 10 * 900 - 30 * 300, 300, 3616, 0.4);
  const res = analyzeAdaptivePlaybook({
    h1Candles: h1,
    m15Candles: m15,
    m5Candles: m5,
    livePrice: 3616.1,
    nowMs: (sunOpenSec + 11 * 900) * 1000
  });
  assert.equal(res.zoneSource, 'LOCAL_FALLBACK');
  // Must NOT create a phantom FVG across the weekend gap
  assert.equal(res.watchZones.lower.poi, null);

  // Now verify OB uses body range and only forms on a genuine BOS/MSS (not a 2-bar engulfing inside flat range)
  const nowSec = Math.floor(Date.UTC(2026, 4, 14, 10, 0, 0) / 1000);
  const h1Bull = makeTrendingBars(60, nowSec - 60 * 3600, 3600, 3450, 2.5, 1.0);
  // Build M15 with an established swing high at 3610, followed by a bearish origin candle (body 3602..3605, wicks 3599..3606),
  // then a BOS close at 3613 > 3610 (without forming an FVG by keeping next candle overlapping 3605)
  const m15Bos = [];
  const startM15 = nowSec - 30 * 900;
  for (let i = 0; i < 20; i += 1) {
    const base = 3600 + Math.sin(i * 0.6) * 2;
    m15Bos.push({ time: startM15 + i * 900, open: base, high: base + 1.5, low: base - 1.5, close: base + 0.5 });
  }
  // Distinct swing high at index 20 = 3610
  m15Bos.push({ time: startM15 + 20 * 900, open: 3604, high: 3610, low: 3603, close: 3606 });
  m15Bos.push({ time: startM15 + 21 * 900, open: 3606, high: 3607, low: 3602, close: 3603 });
  m15Bos.push({ time: startM15 + 22 * 900, open: 3603, high: 3606, low: 3601, close: 3604 });
  // Bearish origin OB candle at index 23: body [3602, 3605], wicks [3599, 3606]
  m15Bos.push({ time: startM15 + 23 * 900, open: 3605, high: 3606, low: 3599, close: 3602 });
  // BOS break candle at index 24: closes at 3613 > 3610 (low 3601 overlaps index 22 high 3606 -> no FVG!)
  m15Bos.push({ time: startM15 + 24 * 900, open: 3602, high: 3614, low: 3601, close: 3613 });
  // Retest candles dipping to 3605.5 (<= 3606 so no FVG forms at index 25, while staying above OB lo 3602)
  m15Bos.push({ time: startM15 + 25 * 900, open: 3613, high: 3614, low: 3605.5, close: 3609 });
  m15Bos.push({ time: startM15 + 26 * 900, open: 3609, high: 3611, low: 3607, close: 3610 });

  const m5Bos = makeRangingBars(30, startM15 + 26 * 900 - 30 * 300, 300, 3609, 0.8);
  const resOb = analyzeAdaptivePlaybook({
    h1Candles: h1Bull,
    m15Candles: m15Bos,
    m5Candles: m5Bos,
    livePrice: 3609.0,
    nowMs: (startM15 + 27 * 900) * 1000
  });
  assert.ok(resOb.watchZones.lower.poi, 'Expected OB formed on M15 BOS');
  assert.equal(resOb.watchZones.lower.poi.kind, 'OB');
  // Body range [3602, 3605] rather than wick range [3599, 3606]
  assert.equal(resOb.watchZones.lower.poi.lo, 3602);
  assert.equal(resOb.watchZones.lower.poi.hi, 3605);
});

test('Regression 3: detectLiquidityEvent respects consumed flags and invalidates SWEEP on subsequent M5 close beyond lv.price', () => {
  const nowSec = Math.floor(Date.UTC(2026, 4, 14, 6, 15, 0) / 1000);
  const h1 = makeTrendingBars(60, nowSec - 60 * 3600, 3600, 3500, 1.0, 1.2);
  const m15 = makeTrendingBars(60, nowSec - 60 * 900, 900, 3580, 0.5, 1.0);
  const m5Base = makeRangingBars(30, nowSec - 30 * 300, 300, 3614, 2.0);

  // Case A: PDH sweep occurs, but next M5 bar closes ABOVE lv.price (3620.8 > 3620) even though below sweep high (3622.5)
  const m5BrokenSweep = [
    ...m5Base,
    { time: nowSec - 300, open: 3617.5, high: 3622.5, low: 3616.8, close: 3618.2 },
    { time: nowSec, open: 3618.2, high: 3621.2, low: 3618.0, close: 3620.8 }
  ];
  const brokenRes = analyzeAdaptivePlaybook({
    h1Candles: h1,
    m15Candles: m15,
    m5Candles: m5BrokenSweep,
    livePrice: 3620.8,
    nowMs: (nowSec + 300) * 1000,
    pdh: 3620,
    pdl: 3560
  });
  assert.notEqual(brokenRes.liquidityEvent.kind, 'SWEEP', 'Subsequent close past lv.price must invalidate SWEEP');

  // Case B: pdhConsumed = true prevents re-firing RUN/SWEEP on PDH
  const m5SweepPdh = [
    ...m5Base,
    { time: nowSec - 300, open: 3617.5, high: 3622.5, low: 3616.8, close: 3618.2 },
    { time: nowSec, open: 3618.2, high: 3619.0, low: 3616.2, close: 3617.0 }
  ];
  const consumedRes = analyzeAdaptivePlaybook({
    h1Candles: h1,
    m15Candles: m15,
    m5Candles: m5SweepPdh,
    livePrice: 3617.0,
    nowMs: nowSec * 1000,
    ngM15: {
      structure: { trend: 'BULL' },
      dealingRange: { rangeLow: 3560, rangeHigh: 3625, eq: 3592.5 },
      keyLevels: { pdh: 3620, pdl: 3560, pdhConsumed: true, pdlConsumed: false, asiaHighConsumed: false, asiaLowConsumed: false },
      liquidity: { bsl: [], ssl: [], sweeps: [], latestSweep: null },
      poi: { ob: [], fvg: [], bb: [], ifvg: [] }
    }
  });
  assert.equal(consumedRes.liquidityEvent.kind, 'NONE');

  // Case C: backfillAdaptivePlaybookTrades must mark PDH/ASIA_H consumed on same day so JUDAS_SWEEP does not refire repeatedly
  const dayStartSec = Math.floor(Date.UTC(2026, 4, 14, 0, 0, 0) / 1000);
  // Build Day 1 (range 3580..3620) + Day 2 (repeated sweeps above PDH 3620 during London KZ)
  const bfM5 = [];
  let bp = 3600;
  // Day 1 (May 13 17:00 NY = May 13 21:00 UTC to May 14 21:00 UTC)
  const d1Start = Math.floor(Date.UTC(2026, 4, 13, 21, 0, 0) / 1000);
  for (let i = 0; i < 288; i += 1) {
    const t = d1Start + i * 300;
    const wave = Math.sin(i * 0.4) * 14;
    const o = bp;
    const c = Number((3600 + wave).toFixed(2));
    const h = Number((Math.min(3620, Math.max(o, c) + 2.0)).toFixed(2));
    const l = Number((Math.max(3580, Math.min(o, c) - 2.0)).toFixed(2));
    bfM5.push({ time: t, open: o, high: h, low: l, close: c });
    bp = c;
  }
  // Day 2: bearish trend context (Asia + London), with 3 separate wicks above PDH 3620 followed by M5 bear breaks
  const d2Start = d1Start + 288 * 300;
  for (let i = 0; i < 144; i += 1) {
    const t = d2Start + i * 300;
    let o = 3616;
    let c = 3615;
    let h = 3617.5;
    let l = 3614;
    if (i >= 80 && i <= 110 && i % 10 === 0) {
      // Sweep above 3620, close back inside at 3617
      o = 3617; h = 3622.5; l = 3616.5; c = 3617.2;
    } else if (i >= 80 && i <= 110 && i % 10 === 1) {
      // Bearish break candle
      o = 3617.2; h = 3617.5; l = 3611.0; c = 3611.5;
    } else if (i >= 80 && i <= 110 && i % 10 === 2) {
      // Bounce back up
      o = 3611.5; h = 3617.5; l = 3611.2; c = 3617.0;
    }
    bfM5.push({ time: t, open: o, high: h, low: l, close: c });
  }
  const agg = (bars, sec) => aggregateBarsByPeriod(bars, sec).map(b => ({ time: b.t, open: b.o, high: b.h, low: b.l, close: b.c }));
  const bfAudit = backfillAdaptivePlaybookTrades({ h1Candles: agg(bfM5, 3600), m15Candles: agg(bfM5, 900), m5Candles: bfM5 });
  const judasPdhCount = bfAudit.trades.filter(tr => tr.playbook === 'JUDAS_SWEEP' && tr.side === 'SELL').length;
  assert.ok(judasPdhCount <= 1, `Expected at most 1 JUDAS_SWEEP SELL on same day PDH, got ${judasPdhCount}`);
});

test('Regression 4: backfillAdaptivePlaybookTrades clears lastH4Sh/Sl & lastH1Sh/Sl on break so h4Dir/h1Dir can reverse without freezing', () => {
  // Multi-day H1/M15/M5: first rallies strongly (h4Dir=1, h1Dir=1), then reverses strongly bearish (h4Dir=-1, h1Dir=-1)
  const startSec = Math.floor(Date.UTC(2026, 4, 4, 0, 0, 0) / 1000);
  const m5 = [];
  let p = 3300;
  for (let hIdx = 0; hIdx < 320; hIdx += 1) {
    const phase = hIdx < 160 ? 1 : -1;
    // Macro H4 pullbacks every 40 hours (4h pullback vs 36h trend) so H4/H1 swings form and ER stays EXPANSION
    const inH4Pb = (hIdx % 40) >= 20 && (hIdx % 40) <= 23;
    const s = inH4Pb ? -phase : phase;
    for (let q = 0; q < 12; q += 1) {
      let d = s * 0.9;
      if (hIdx % 4 === 1 && (q === 3 || q === 4 || q === 5)) d = -s * 1.4;
      else if (hIdx % 4 === 1 && q === 6) d = s * 5.2;
      const o = p;
      const c = Number((o + d).toFixed(2));
      const extra = (hIdx % 4 === 1 && q === 2) ? 0.5 : 0.25;
      m5.push({
        time: startSec + (hIdx * 12 + q) * 300,
        open: o,
        high: Number((Math.max(o, c) + extra).toFixed(2)),
        low: Number((Math.min(o, c) - extra).toFixed(2)),
        close: c
      });
      p = c;
    }
  }
  const agg = (bars, sec) => aggregateBarsByPeriod(bars, sec).map(b => ({ time: b.t, open: b.o, high: b.h, low: b.l, close: b.c }));
  const m15 = agg(m5, 900);
  const h1 = agg(m5, 3600);

  // Without a structural target the monotone highs/lows cannot be traded.
  // Use fixed external levels known before the first bar, in both directions.
  const audit = backfillAdaptivePlaybookTrades({ h1Candles: h1, m15Candles: m15, m5Candles: m5,
    indicatorsAt: () => ({pdh:5400,pdl:2100,unifiedDr:{high:5400,low:2100}}) });
  const htfBuys = audit.trades.filter(t => t.side === 'BUY' && t.playbook !== 'RANGE_EDGE').length;
  const htfSells = audit.trades.filter(t => t.side === 'SELL' && t.playbook !== 'RANGE_EDGE').length;
  assert.ok(htfBuys > 0, `Expected HTF-aligned BUY trades in bullish phase, got ${htfBuys}`);
  assert.ok(htfSells > 0, `Expected HTF-aligned SELL trades after bearish reversal (h4Dir/h1Dir must not freeze at +1), got ${htfSells}`);
});

test('Regression 5: Equal Highs/Lows (EQH/EQL) are preserved by swing tie-breaking', () => {
  const nowSec = Math.floor(Date.UTC(2026, 4, 14, 10, 0, 0) / 1000);
  const h1 = makeTrendingBars(60, nowSec - 60 * 3600, 3600, 3550, 0.8, 1.0);
  const m15 = makeRangingBars(60, nowSec - 60 * 900, 900, 3600, 8.0);

  // Build M5 with exact Equal High at 3612.00 (bars 20 & 21) and Equal Low at 3592.00 (bars 25 & 26)
  const m5Eq = makeRangingBars(20, nowSec - 32 * 300, 300, 3600, 1.5);
  const t0 = nowSec - 12 * 300;
  m5Eq.push(
    { time: t0 + 0 * 300, open: 3606, high: 3612.0, low: 3605, close: 3610 }, // EQH left
    { time: t0 + 1 * 300, open: 3610, high: 3612.0, low: 3607, close: 3608 }, // EQH right (must be detected!)
    { time: t0 + 2 * 300, open: 3608, high: 3609, low: 3602, close: 3603 },
    { time: t0 + 3 * 300, open: 3603, high: 3604, low: 3598, close: 3599 },
    { time: t0 + 4 * 300, open: 3599, high: 3600, low: 3595, close: 3596 },
    { time: t0 + 5 * 300, open: 3596, high: 3597, low: 3592.0, close: 3594 }, // EQL left
    { time: t0 + 6 * 300, open: 3594, high: 3596, low: 3592.0, close: 3595 }, // EQL right (must be detected!)
    { time: t0 + 7 * 300, open: 3595, high: 3599, low: 3594, close: 3598 },
    { time: t0 + 8 * 300, open: 3598, high: 3602, low: 3597, close: 3601 }
  );

  const res = analyzeAdaptivePlaybook({
    h1Candles: h1,
    m15Candles: m15,
    m5Candles: m5Eq,
    livePrice: 3601.0,
    nowMs: (t0 + 9 * 300) * 1000
  });
  assert.ok(res.freshPools.above.some(p => p.price === 3612), 'EQH 3612 must be preserved in freshPools.above');
  assert.ok(res.freshPools.below.some(p => p.price === 3592), 'EQL 3592 must be preserved in freshPools.below');
});

test('Regression 6: m5BullBreak/m5BearBreak fallback OR-clause is reachable when lastM5 closes past recent prior local high/low', () => {
  const nowSec = Math.floor(Date.UTC(2026, 4, 14, 10, 0, 0) / 1000);
  const h1 = makeTrendingBars(60, nowSec - 60 * 3600, 3600, 3540, 1.0, 1.0);
  const m15 = makeTrendingBars(60, nowSec - 60 * 900, 900, 3580, 0.5, 0.8);

  // Build M5 where bars[-3].h = 3610.0 is NOT yet a 2-right-bar confirmed fractal (only 2 bars follow),
  // prevM5 closes at 3608.5 <= 3610.0, and lastM5 closes strongly at 3612.5 > 3610.0
  const m5 = makeRangingBars(25, nowSec - 28 * 300, 300, 3604, 1.5);
  m5.push(
    { time: nowSec - 900, open: 3605.0, high: 3610.0, low: 3604.5, close: 3608.0 }, // i = n-3 (no 2 right bars < 3610)
    { time: nowSec - 600, open: 3608.0, high: 3609.2, low: 3606.5, close: 3608.5 }, // prevM5
    { time: nowSec - 300, open: 3608.5, high: 3613.2, low: 3608.0, close: 3612.5 }  // lastM5 breaks 3610.0
  );
  const resBull = analyzeAdaptivePlaybook({
    h1Candles: h1,
    m15Candles: m15,
    m5Candles: m5,
    livePrice: 3612.5,
    nowMs: nowSec * 1000
  });
  assert.equal(resBull.structure.m5.bullBreak, true, 'Fallback trigger must allow m5BullBreak on lastM5 closing above prior local high');

  // Symmetric bearish fallback trigger
  const h1Bear = makeTrendingBars(60, nowSec - 60 * 3600, 3600, 3700, -1.0, 1.0);
  const m15Bear = makeTrendingBars(60, nowSec - 60 * 900, 900, 3640, -0.5, 0.8);
  const m5Bear = makeRangingBars(25, nowSec - 28 * 300, 300, 3606, 1.5);
  m5Bear.push(
    { time: nowSec - 900, open: 3605.0, high: 3605.5, low: 3600.0, close: 3602.0 },
    { time: nowSec - 600, open: 3602.0, high: 3603.5, low: 3600.8, close: 3601.5 },
    { time: nowSec - 300, open: 3601.5, high: 3602.0, low: 3597.0, close: 3597.5 }
  );
  const resBear = analyzeAdaptivePlaybook({
    h1Candles: h1Bear,
    m15Candles: m15Bear,
    m5Candles: m5Bear,
    livePrice: 3597.5,
    nowMs: nowSec * 1000
  });
  assert.equal(resBear.structure.m5.bearBreak, true, 'Fallback trigger must allow m5BearBreak on lastM5 closing below prior local low');
});

test('Regression 7: DST-aware America/New_York killzones for London (02-05 NY), NY (07-11 NY), Asia (20-00 NY), and getNyClockInfo rollover', () => {
  // Winter (EST = UTC-5): Jan 14, 2026
  // 08:15 UTC = 16:15 WITA = 03:15 EST -> LONDON_KZ (02:00-05:00 NY)
  const londonWinter = classifyUserKillzone(Date.UTC(2026, 0, 14, 8, 15, 0));
  assert.equal(londonWinter.id, 'LONDON_KZ');
  assert.equal(londonWinter.inKillzone, true);

  // 12:15 UTC = 20:15 WITA = 07:15 EST -> NY_KZ (07:00-11:00 NY)
  const nyOpenWinter = classifyUserKillzone(Date.UTC(2026, 0, 14, 12, 15, 0));
  assert.equal(nyOpenWinter.id, 'NY_KZ');
  assert.equal(nyOpenWinter.inKillzone, true);

  // 01:15 UTC = 09:15 WITA = 20:15 EST -> ASIA_KZ (20:00-00:00 NY)
  const asiaWinter = classifyUserKillzone(Date.UTC(2026, 0, 14, 1, 15, 0));
  assert.equal(asiaWinter.id, 'ASIA_KZ');
  assert.equal(asiaWinter.inKillzone, true);

  // 04:15 UTC = 12:15 WITA = 23:15 EST -> ASIA_KZ (still 20:00-00:00 NY)
  const asiaLateWinter = classifyUserKillzone(Date.UTC(2026, 0, 14, 4, 15, 0));
  assert.equal(asiaLateWinter.id, 'ASIA_KZ');
  assert.equal(asiaLateWinter.inKillzone, true);

  // getNyClockInfo 17:00 NY trading-day rollover check
  const preRollover = getNyClockInfo(Date.UTC(2026, 4, 14, 20, 30, 0)); // 16:30 EDT May 14
  const postRollover = getNyClockInfo(Date.UTC(2026, 4, 14, 21, 30, 0)); // 17:30 EDT May 14
  assert.equal(preRollover.nyDayKey, '2026-05-14');
  assert.equal(postRollover.nyDayKey, '2026-05-15');
});

test('Weekend closure guard distinguishes Fri >= 17:00 NY..Sun < 17:00 NY from weekday Daily Rollover', () => {
  // Friday 17:05 NY (May 15 2026 EDT = 21:05 UTC) -> WEEKEND_CLOSED (NOT ROLLOVER!)
  const friCloseMs = Date.UTC(2026, 4, 15, 21, 5, 0);
  const friKz = classifyUserKillzone(friCloseMs);
  assert.equal(friKz.id, 'WEEKEND_CLOSED');
  assert.equal(friKz.isWeekendClosed, true);
  assert.equal(friKz.isRollover, false);

  // Saturday 12:00 NY (May 16 2026 EDT = 16:00 UTC) -> WEEKEND_CLOSED
  const satMs = Date.UTC(2026, 4, 16, 16, 0, 0);
  const satKz = classifyUserKillzone(satMs);
  assert.equal(satKz.id, 'WEEKEND_CLOSED');
  assert.equal(satKz.isWeekendClosed, true);
  assert.equal(satKz.isRollover, false);

  // Sunday 16:55 NY (May 17 2026 EDT = 20:55 UTC) -> WEEKEND_CLOSED
  const sunBeforeOpenMs = Date.UTC(2026, 4, 17, 20, 55, 0);
  const sunBeforeKz = classifyUserKillzone(sunBeforeOpenMs);
  assert.equal(sunBeforeKz.id, 'WEEKEND_CLOSED');
  assert.equal(sunBeforeKz.isWeekendClosed, true);

  // Sunday 17:05 NY (May 17 2026 EDT = 21:05 UTC) -> Market reopens (ROLLOVER hour, not weekend closed)
  const sunOpenMs = Date.UTC(2026, 4, 17, 21, 5, 0);
  const sunOpenKz = classifyUserKillzone(sunOpenMs);
  assert.equal(sunOpenKz.isWeekendClosed, false);
  assert.equal(sunOpenKz.id, 'ROLLOVER');

  const baseSec = Math.floor(satMs / 1000);
  const h1 = makeTrendingBars(60, baseSec - 60 * 3600, 3600, 4400, 1.4, 1.5);
  const m15 = makeTrendingBars(60, baseSec - 60 * 900, 900, 4440, 0.7, 1.2);
  const m5 = makeRangingBars(40, baseSec - 40 * 300, 300, 4494, 1.5);
  const weekendRes = analyzeAdaptivePlaybook({
    h1Candles: h1,
    m15Candles: m15,
    m5Candles: m5,
    livePrice: 4494,
    nowMs: satMs,
    manualSide: ADAPTIVE_MANUAL_MODES.AUTO
  });
  assert.equal(weekendRes.activePlaybook.id, 'WEEKEND_SHIELD');
  assert.match(weekendRes.verdictTitle, /Pasar Sedang Tutup/i);
  assert.doesNotMatch(weekendRes.verdictTitle, /Rollover/i);
  assert.equal(weekendRes.executionPlan.hasSetup, false);
});

test('unifiedDr single source of truth & alignmentCategory clearly separate WAIT_LOCATION from COUNTER_TREND', () => {
  const nowSec = Math.floor(Date.UTC(2026, 4, 14, 10, 0, 0) / 1000);
  const h1Bull = makeTrendingBars(70, nowSec - 70 * 3600, 3600, 4350, 1.6, 1.8);
  const m15Bull = makeTrendingBars(70, nowSec - 70 * 900, 900, 4430, 0.8, 1.3);
  const m5Wave = makeRangingBars(50, nowSec - 50 * 300, 300, 4494, 1.5);
  // DR 4400..4500, live 4494 => exact 94% Premium (even if ngM15 has slightly wider DR)
  const unifiedDr = { rLow: 4400, rHigh: 4500 };
  const mockNgM15 = {
    structure: { trend: 'BULL' },
    dealingRange: { rangeLow: 4380, rangeHigh: 4505, eq: 4442.5 },
    keyLevels: { pdh: 4502, pdhConsumed: false, pdl: 4398, pdlConsumed: false },
    liquidity: { bsl: [], ssl: [], sweeps: [], latestSweep: null },
    dol: { poolsAbove: [{ level: 4502, name: 'PDH' }], poolsBelow: [{ level: 4460, name: 'SSL M15' }] },
    poi: {
      ob: [{ side: 'BUY', top: 4445, bot: 4438, ce: 4441.5, mitigated: false, lifecycle: 'FRESH' }],
      fvg: [],
      bb: [],
      ifvg: []
    }
  };
  const mockNgH1 = { structure: { trend: 'BULL' }, poi: { ob: [], fvg: [], bb: [], ifvg: [] } };

  // Manual BUY when H4/H1/M15 all BULL and price at 94% Premium -> WAIT_LOCATION (NOT Melawan!)
  const buyWaitLoc = analyzeAdaptivePlaybook({
    h1Candles: h1Bull,
    m15Candles: m15Bull,
    m5Candles: m5Wave,
    livePrice: 4494,
    nowMs: nowSec * 1000,
    ngM15: mockNgM15,
    ngH1: mockNgH1,
    unifiedDr,
    manualSide: ADAPTIVE_MANUAL_MODES.BUY
  });
  assert.equal(buyWaitLoc.regime.drSource, 'UNIFIED_DR');
  assert.equal(buyWaitLoc.regime.drPct, 94);
  assert.equal(buyWaitLoc.regime.drZone, 'PREMIUM');
  assert.equal(buyWaitLoc.executionPlan.alignmentCategory, 'WAIT_LOCATION');
  assert.equal(buyWaitLoc.executionPlan.hasTrendConflict, false);
  assert.equal(buyWaitLoc.executionPlan.hasLocationMismatch, true);
  assert.match(buyWaitLoc.verdictTitle, /Tunggu Harga Turun/i);
  assert.doesNotMatch(buyWaitLoc.verdictTitle, /Melawan|Berlawanan/i);

  // Manual SELL against H4/H1/M15 BULL -> COUNTER_TREND (Melawan Arah Tren Utama)
  const sellCounter = analyzeAdaptivePlaybook({
    h1Candles: h1Bull,
    m15Candles: m15Bull,
    m5Candles: m5Wave,
    livePrice: 4494,
    nowMs: nowSec * 1000,
    ngM15: mockNgM15,
    ngH1: mockNgH1,
    unifiedDr,
    manualSide: ADAPTIVE_MANUAL_MODES.SELL
  });
  assert.equal(sellCounter.executionPlan.alignmentCategory, 'COUNTER_TREND');
  assert.equal(sellCounter.executionPlan.hasTrendConflict, true);
  assert.match(sellCounter.verdictTitle, /Melawan Arah Tren Utama/i);
});

test('Mapping cockpit HTML preserves Chart Gold parity, removes duplicate POI setup card, and replaces R-Step with M5 position tracking', () => {
  const html = fs.readFileSync('app/src/main/assets/apps/mapping/index.html', 'utf8');
  assert.match(html, /class="price-map gold-price-panel"/);
  assert.doesNotMatch(html, /card-poi-cockpit|cockpit-mode-tabs|lm-legacy/);
  assert.doesNotMatch(html,/id="btn-trail-mode-(fixed|rstep)"/);
  assert.match(html,/id="lm-order" hidden/);
  assert.match(html,/id="lm-start"/);
  assert.match(html,/id="lm-stop"/);
  assert.match(html,/id="gold-chart-workspace".*id="lm-status".*id="map-story".*id="lm-order".*id="nav-details"/s);
});
