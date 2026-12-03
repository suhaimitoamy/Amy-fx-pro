import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  ADAPTIVE_ENGINE_VERSION,
  ADAPTIVE_TRAIL_MODES,
  ADAPTIVE_MANUAL_MODES,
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

  const runRes = analyzeAdaptivePlaybook({
    h1Candles: h1,
    m15Candles: m15,
    m5Candles: m5Run,
    livePrice: 3624.5,
    nowMs: nowSec * 1000,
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

  const h1Bear = toIsoBars(makeTrendingBars(70, nowSec - 70 * 3600, 3600, 3760, -1.6, 2.0));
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

test('Phone & Web/API notification pipeline (api/scalper-setups, dashboard-v2, DriverSetupSyncWorker, NotificationGate, MainActivity) aligns with Adaptive Multi-Playbook v13', () => {
  const apiSrc = fs.readFileSync('api/scalper-setups.js', 'utf8');
  assert.match(apiSrc, /analyzeAdaptivePlaybook/);
  assert.match(apiSrc, /adaptivePlaybook/);

  const dashSrc = fs.readFileSync('app/src/main/assets/apps/mapping/js/ict-workspace/dashboard-v2.js', 'utf8');
  assert.match(dashSrc, /dispatchAdaptivePlaybookNotifications/);
  assert.match(dashSrc, /evaluateAdaptiveNotificationEvents/);

  const workerSrc = fs.readFileSync('app/src/main/java/com/amyelitesuite/DriverSetupSyncWorker.kt', 'utf8');
  assert.match(workerSrc, /processAdaptivePlaybookAlerts/);
  assert.match(workerSrc, /Terkonfirmasi M5/);
  assert.match(workerSrc, /Siaga di Lokasi/);
  assert.match(workerSrc, /Perisai Whipsaw Aktif/);

  const gateSrc = fs.readFileSync('app/src/main/java/com/amyelitesuite/AmyFxNotificationGate.java', 'utf8');
  assert.match(gateSrc, /terkonfirmasi m5/);
  assert.match(gateSrc, /pullback m15/);

  const actSrc = fs.readFileSync('app/src/main/java/com/amyelitesuite/MainActivity.kt', 'utf8');
  assert.match(actSrc, /terkonfirmasi m5/);
  assert.match(actSrc, /siaga di lokasi/);
});
