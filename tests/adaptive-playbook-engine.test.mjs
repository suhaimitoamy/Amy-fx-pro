import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  ADAPTIVE_ENGINE_VERSION,
  ADAPTIVE_TRAIL_MODES,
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
    // Alternating wave to produce clean causal swings while maintaining net trend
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

test('Adaptive engine version and 3 User Killzones + NY DST/EST Rollover guard', () => {
  assert.equal(ADAPTIVE_ENGINE_VERSION, 11);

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

test('Step-Trailing Ladder computes exact R_STEP (2.5R BEP / 4R Lock +1.5R) and FIXED_USD (80p BEP / 150p Lock +50p) milestones', () => {
  // BUY Entry 3000, M5 Swing SL 2996 -> Risk = $4.00 (40 pips)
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
  assert.equal(rStep.maxRunnerPrice, 3036); // +9R = +$36
  assert.equal(rStep.steps[0].stage, 'BEP');
  assert.equal(rStep.steps[0].triggerPrice, 3010); // +2.5R = +$10
  assert.equal(rStep.steps[0].lockPrice, 3000);
  assert.equal(rStep.steps[1].triggerPrice, 3016); // +4.0R = +$16
  assert.equal(rStep.steps[1].lockPrice, 3006); // +1.5R = +$6

  // SELL Entry 3000, M5 Swing SL 3004 -> FIXED_USD mode
  const fixed = computeStepTrailingLadder({
    side: 'SELL',
    entry: 3000,
    sl: 3004,
    trailMode: ADAPTIVE_TRAIL_MODES.FIXED_USD,
    isRunner: true
  });
  assert.equal(fixed.valid, true);
  assert.equal(fixed.steps[0].triggerPips, 80);
  assert.equal(fixed.steps[0].triggerPrice, 2992); // -$8
  assert.equal(fixed.steps[0].lockPrice, 3000);
  assert.equal(fixed.steps[1].triggerPips, 150);
  assert.equal(fixed.steps[1].triggerPrice, 2985); // -$15
  assert.equal(fixed.steps[1].lockPrice, 2995); // lock +50p (-$5 for SELL)
  assert.equal(fixed.steps[2].triggerPips, 200);
  assert.equal(fixed.steps[2].triggerPrice, 2980); // -$20
  assert.equal(fixed.steps[2].lockPrice, 2990); // lock +100p (-$10 for SELL)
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

test('analyzeAdaptivePlaybook classifies EXPANSION trend + tight M5 Swing SL and RANGING edge cleanly', () => {
  const nowSec = Math.floor(Date.UTC(2026, 4, 14, 1, 30, 0) / 1000); // 09:30 WITA Asia KZ
  const h1Bull = makeTrendingBars(80, nowSec - 80 * 3600, 3600, 2900, 2.5, 3.0);
  const m15Bull = makeTrendingBars(120, nowSec - 120 * 900, 900, 3050, 1.4, 1.6);
  const m5Bull = makeTrendingBars(90, nowSec - 90 * 300, 300, 3170, 0.7, 1.0);

  const bullRes = analyzeAdaptivePlaybook({
    h1Candles: h1Bull,
    m15Candles: m15Bull,
    m5Candles: m5Bull,
    livePrice: m5Bull[m5Bull.length - 1].close,
    nowMs: nowSec * 1000,
    trailMode: ADAPTIVE_TRAIL_MODES.R_STEP
  });
  assert.equal(bullRes.killzone.id, 'ASIA_KZ');
  assert.equal(bullRes.regime.code, 'EXPANSION');
  assert.equal(bullRes.structure.h1.dir, 1);
  assert.equal(bullRes.structure.m15.dir, 1);
  assert.equal(bullRes.playbooks.length, 4);
  assert.ok(Number.isFinite(bullRes.executionPlan.sl));
  assert.ok(bullRes.executionPlan.trailing.valid);

  // Ranging market at bottom edge of dealing range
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
  assert.equal(typeof audit.summary.netR, 'number');
  assert.equal(typeof audit.summary.pf, 'number');
  // Verify every returned trade has valid causal entry/exit timestamps (exitT >= t)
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
  assert.match(trigRes.alerts[0].body, /BEP \+2\.5R \$2710\.00/);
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

  // 4. Price reaches BEP +2.5R ($2710) -> ADAPTIVE_BEP
  const bepRes = evaluateAdaptiveNotificationEvents({
    state: {
      trailMode: ADAPTIVE_TRAIL_MODES.R_STEP,
      killzone: { inKillzone: true },
      activePlaybook: { id: 'EXPANSION_PULLBACK', shortName: 'Pullback M15', status: 'STANDBY', isRunner: true },
      executionPlan: { side: 'BUY', entry: 2700, sl: 2696, trailing: ladder }
    },
    activeSetup: dupRes.nextActiveSetup,
    livePrice: 2710.1,
    nowMs: nowMs + 120_000
  });
  assert.equal(bepRes.alerts.length, 1);
  assert.equal(bepRes.alerts[0].type, 'ADAPTIVE_BEP');
  assert.match(bepRes.alerts[0].title, /\+2\.5R BEP Tercapai/);
  assert.equal(bepRes.nextActiveSetup.bepHit, true);

  // 5. Price reaches +4R Lock +1.5R ($2716) -> ADAPTIVE_LOCK
  const lockRes = evaluateAdaptiveNotificationEvents({
    state: {
      trailMode: ADAPTIVE_TRAIL_MODES.R_STEP,
      killzone: { inKillzone: true },
      activePlaybook: { id: 'EXPANSION_PULLBACK', shortName: 'Pullback M15', status: 'STANDBY', isRunner: true },
      executionPlan: { side: 'BUY', entry: 2700, sl: 2696, trailing: ladder }
    },
    activeSetup: bepRes.nextActiveSetup,
    livePrice: 2716.2,
    nowMs: nowMs + 180_000
  });
  assert.equal(lockRes.alerts.length, 1);
  assert.equal(lockRes.alerts[0].type, 'ADAPTIVE_LOCK');
  assert.match(lockRes.alerts[0].title, /\+4\.0R Lock \+1\.5R/);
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

test('Phone notification pipeline (api/scalper-setups, dashboard-v2, DriverSetupSyncWorker, NotificationGate, MainActivity) aligns with Adaptive Multi-Playbook v11', () => {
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
