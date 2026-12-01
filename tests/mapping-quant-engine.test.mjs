import test from 'node:test';
import assert from 'node:assert/strict';

import {
  computeQuantRegime,
  computeEmpiricalEdge,
  computeDynamicRiskSizing,
  computeQuantHealthScorecard,
  computeMacroGoldBridge,
  evaluateMacroAlignment
} from '../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-quant-engine.js';
import { calculateLotAndRisk } from '../app/src/main/assets/apps/mapping/js/ict-workspace/lot-calculator.js';

function makeTrendCandles(count = 40, startPrice = 2600, step = 1.6, spread = 2.0) {
  const out = [];
  let p = startPrice;
  const baseTs = Date.UTC(2026, 10, 20, 8, 0, 0);
  for (let i = 0; i < count; i += 1) {
    const open = p;
    const close = p + step;
    const high = Math.max(open, close) + spread * 0.35;
    const low = Math.min(open, close) - spread * 0.25;
    out.push({
      open,
      high,
      low,
      close,
      volume: 120 + (i % 5) * 20,
      time: Math.floor((baseTs + i * 15 * 60 * 1000) / 1000)
    });
    p = close;
  }
  return out;
}

function makeChopCandles(count = 40, center = 2650, amp = 3.5) {
  const out = [];
  const baseTs = Date.UTC(2026, 10, 20, 8, 0, 0);
  for (let i = 0; i < count; i += 1) {
    const dir = i % 2 === 0 ? 1 : -1;
    const open = center - dir * (amp * 0.4);
    const close = center + dir * (amp * 0.45);
    const high = Math.max(open, close) + amp * 0.35;
    const low = Math.min(open, close) - amp * 0.35;
    out.push({
      open,
      high,
      low,
      close,
      volume: 100,
      time: Math.floor((baseTs + i * 15 * 60 * 1000) / 1000)
    });
  }
  return out;
}

function makePoiRecord({
  id,
  kind = 'FVG',
  tf = 'M15',
  status = 'TP1_HIT',
  touchedAt = Date.UTC(2026, 10, 20, 14, 0, 0), // NY session (09:00 NY / 22:00 WITA)
  ce = 2650,
  sl = 2644,
  tp1 = 2662,
  tp2 = 2668
}) {
  return {
    id,
    kind,
    tf,
    side: 'BUY',
    status,
    touchedAt,
    resolvedAt: touchedAt + 3600 * 1000,
    low: ce - 2,
    high: ce + 2,
    ce,
    sl,
    tp1,
    tp2
  };
}

test('computeQuantRegime classifies clean monotonic trend as TREND_EXPANSION with high ER', () => {
  const bars = makeTrendCandles(48, 2600, 1.8, 2.0);
  const res = computeQuantRegime(bars, { h1Dir: 1 });
  assert.equal(res.ready, true);
  assert.equal(res.regime, 'TREND_EXPANSION');
  assert.ok(res.er >= 0.85, `Expected ER >= 0.85, got ${res.er}`);
  assert.equal(res.erDir, 1);
  assert.ok(res.atrUsd > 0);
});

test('computeQuantRegime classifies oscillating chop as MEAN_REVERSION with low ER', () => {
  const bars = makeChopCandles(48, 2650, 4.0);
  const res = computeQuantRegime(bars, { h1Dir: 0 });
  assert.equal(res.ready, true);
  assert.equal(res.regime, 'MEAN_REVERSION');
  assert.ok(res.er < 0.25, `Expected ER < 0.25, got ${res.er}`);
});

test('computeQuantRegime detects EXTREME volatility spike and OVEREXTENDED_HIGH Z-Score', () => {
  const bars = makeChopCandles(60, 2650, 2.0);
  // Inject a sudden volatility burst on the final 16 bars
  for (let i = bars.length - 16; i < bars.length; i += 1) {
    const dir = i % 2 === 0 ? 1 : -1;
    bars[i].high = 2650 + 14;
    bars[i].low = 2650 - 14;
    bars[i].close = 2650 + dir * 2;
  }
  const extreme = computeQuantRegime(bars, { h1Dir: 1, livePrice: 2690 });
  assert.equal(extreme.volState, 'EXTREME');
  assert.ok(extreme.atrPercentile >= 85, `Expected atrPercentile >= 85, got ${extreme.atrPercentile}`);
  assert.equal(extreme.regime, 'VOLATILE_WHIPSAW');
  assert.equal(extreme.stretchState, 'OVEREXTENDED_HIGH');
  assert.ok(extreme.zScore >= 1.85, `Expected zScore >= 1.85, got ${extreme.zScore}`);
});

test('computeQuantRegime safely handles empty or tiny candle arrays', () => {
  const res = computeQuantRegime([], { h1Dir: 0 });
  assert.equal(res.ready, false);
  assert.equal(res.regime, 'MEAN_REVERSION');
  assert.equal(res.er, null);
});

test('computeEmpiricalEdge applies Bayesian shrinkage and hierarchical scope fallback', () => {
  const nyTs = Date.UTC(2026, 10, 20, 14, 0, 0); // NY session
  const asiaTs = Date.UTC(2026, 10, 20, 2, 0, 0); // Asia session

  // Only 2 exact wins in Asia M5 OB — shrinkage must prevent naive 100% WR
  const tinyRecords = [
    makePoiRecord({ id: 'a1', kind: 'OB', tf: 'M5', status: 'TP1_HIT', touchedAt: asiaTs }),
    makePoiRecord({ id: 'a2', kind: 'OB', tf: 'M5', status: 'TP1_HIT', touchedAt: asiaTs + 1000 }),
    ...Array.from({ length: 12 }, (_, i) =>
      makePoiRecord({
        id: `ny-${i}`,
        kind: 'FVG',
        tf: 'M15',
        status: i < 8 ? 'TP1_HIT' : 'SL_HIT',
        touchedAt: nyTs - i * 24 * 3600 * 1000
      })
    )
  ];

  const exactNy = computeEmpiricalEdge(tinyRecords, { kind: 'FVG', tf: 'M15', session: 'NY' });
  assert.equal(exactNy.matchedScope, 'EXACT');
  assert.equal(exactNy.sampleSize, 12);
  assert.equal(exactNy.wins, 8);
  assert.equal(exactNy.losses, 4);
  assert.ok(exactNy.shrunkExpR > 0.3, `Expected positive shrunkExpR, got ${exactNy.shrunkExpR}`);
  assert.equal(exactNy.confidence, 'MEDIUM');

  const sparseOb = computeEmpiricalEdge(tinyRecords, { kind: 'OB', tf: 'M5', session: 'Asia' });
  assert.ok(sparseOb.shrunkWrPct < 80, `Bayesian shrinkage should dampen small-sample 100% WR, got ${sparseOb.shrunkWrPct}%`);
});

test('computeDynamicRiskSizing scales risk cleanly across healthy, volatile, chase, negative-edge, and blocked states', () => {
  const healthyRegime = { ready: true, regime: 'TREND_EXPANSION', volState: 'NORMAL', atrPercentile: 52, zScore: 0.45 };
  const goodEdge = { sampleSize: 24, shrunkExpR: 0.48 };

  const full = computeDynamicRiskSizing({
    baseRiskPct: 1.5,
    side: 'BUY',
    kind: 'FVG',
    regime: healthyRegime,
    edge: goodEdge,
    sessionGuard: { blocked: false, halfLot: false },
    verdict: { skip: false }
  });
  assert.equal(full.multiplier, 1.0);
  assert.equal(full.suggestedRiskPct, 1.5);
  assert.equal(full.tone, 'is-pos');

  // Extreme volatility halves risk
  const volHalf = computeDynamicRiskSizing({
    baseRiskPct: 1.5,
    side: 'BUY',
    kind: 'FVG',
    regime: { ...healthyRegime, volState: 'EXTREME', atrPercentile: 92 },
    edge: goodEdge
  });
  assert.equal(volHalf.multiplier, 0.5);
  assert.equal(volHalf.suggestedRiskPct, 0.75);

  // v10 WFA fix: Trend continuation at Z-score >= +1.85 keeps full 1.0x sizing (7yr WFA proved +0.186R PF 1.35)
  const continuationFull = computeDynamicRiskSizing({
    baseRiskPct: 1.5,
    side: 'BUY',
    kind: 'FVG',
    regime: { ...healthyRegime, zScore: 2.3 },
    edge: goodEdge
  });
  assert.equal(continuationFull.multiplier, 1.0);
  assert.equal(continuationFull.suggestedRiskPct, 1.5);

  // v10 WFA Shield: VOLATILE_WHIPSAW forces 0x Skip immediately
  const whipsawZero = computeDynamicRiskSizing({
    baseRiskPct: 1.5,
    side: 'BUY',
    kind: 'FVG',
    regime: { ...healthyRegime, regime: 'VOLATILE_WHIPSAW', volState: 'EXTREME', atrPercentile: 91, er: 0.18 },
    edge: goodEdge
  });
  assert.equal(whipsawZero.multiplier, 0);
  assert.equal(whipsawZero.suggestedRiskPct, 0);
  assert.equal(whipsawZero.tone, 'is-neg');
  assert.match(whipsawZero.label, /Whipsaw/i);

  // Negative historical edge with >= 8 samples drops to 0.25x
  const negEdge = computeDynamicRiskSizing({
    baseRiskPct: 1.5,
    side: 'BUY',
    kind: 'FVG',
    regime: healthyRegime,
    edge: { sampleSize: 14, shrunkExpR: -0.22 }
  });
  assert.equal(negEdge.multiplier, 0.25);
  assert.equal(negEdge.suggestedRiskPct, 0.38);
  assert.equal(negEdge.tone, 'is-neg');

  // Blocked session returns 0x Skip
  const blocked = computeDynamicRiskSizing({
    baseRiskPct: 1.5,
    side: 'BUY',
    kind: 'FVG',
    regime: healthyRegime,
    edge: goodEdge,
    sessionGuard: { blocked: true, label: 'News Lock' }
  });
  assert.equal(blocked.multiplier, 0);
  assert.equal(blocked.suggestedRiskPct, 0);

  // Verify lot calculator consumes suggested risk cleanly
  const lotFull = calculateLotAndRisk({ balance: 5000, riskPercent: full.suggestedRiskPct, entry: 2650, sl: 2644, tp1: 2662 });
  const lotHalf = calculateLotAndRisk({ balance: 5000, riskPercent: volHalf.suggestedRiskPct, entry: 2650, sl: 2644, tp1: 2662 });
  assert.ok(lotHalf.lot < lotFull.lot, `Expected half-risk lot (${lotHalf.lot}) < full-risk lot (${lotFull.lot})`);
});

test('computeQuantHealthScorecard computes accurate Expectancy, Profit Factor, Max Drawdown, SQN, and Drift', () => {
  const baseTs = Date.UTC(2026, 10, 1, 14, 0, 0);
  // Pattern: W(+2R), L(-1R), L(-1R), L(-1R) [DD = 3.0R], W(+2R), W(+2R), W(+2R), W(+2R), W(+2R), L(-1R)
  const seq = ['TP1_HIT', 'SL_HIT', 'SL_HIT', 'SL_HIT', 'TP1_HIT', 'TP1_HIT', 'TP1_HIT', 'TP1_HIT', 'TP1_HIT', 'SL_HIT'];
  const records = seq.map((st, idx) =>
    makePoiRecord({
      id: `q-${idx}`,
      kind: idx % 2 === 0 ? 'FVG' : 'OB',
      status: st,
      touchedAt: baseTs + idx * 3600 * 1000,
      ce: 2650,
      sl: 2645, // $5 risk
      tp1: 2660 // $10 reward => exact 2.0R
    })
  );

  const card = computeQuantHealthScorecard(records, { range: 'ALL' });
  assert.equal(card.closedCount, 10);
  assert.equal(card.wins, 6);
  assert.equal(card.losses, 4);
  assert.equal(card.winRatePct, 60);
  // Gross Win = 6 * 2R = 12R; Gross Loss = 4 * 1R = 4R; Total = +8R
  assert.equal(card.totalR, 8);
  assert.equal(card.expectancyR, 0.8);
  assert.equal(card.profitFactor, 3);
  assert.equal(card.maxDrawdownR, 3);
  assert.ok(card.sqn !== null && card.sqn > 1.5, `Expected healthy SQN > 1.5, got ${card.sqn}`);
  assert.equal(card.healthTone, 'is-pos');

  const empty = computeQuantHealthScorecard([], { range: 'ALL' });
  assert.equal(empty.closedCount, 0);
  assert.equal(empty.healthLabel, 'Belum Ada Data');
});

test('computeMacroGoldBridge prefers fresh Kompas bridge and falls back cleanly to /api/macro-snapshot quotes', () => {
  const now = Date.UTC(2026, 10, 29, 10, 0, 0);

  // 1. Fresh Kompas bridge wins over snapshot
  const fromKompas = computeMacroGoldBridge({
    kompasBridge: {
      score: -68,
      tone: 'bear',
      activeFactorCount: 4,
      dxyChangePct: 0.48,
      us10yChangeBps: 5.2,
      updatedAt: now - 5 * 60 * 1000
    },
    macroSnapshot: {
      quotes: { dxy: { price: 105, changePct: -0.3 } },
      _fetchedAt: now
    },
    nowMs: now
  });
  assert.equal(fromKompas.available, true);
  assert.equal(fromKompas.source, 'KOMPAS');
  assert.equal(fromKompas.score, -68);
  assert.equal(fromKompas.goldBias, 'BEAR_GOLD');
  assert.match(fromKompas.telemetryLine, /DXY \+0\.48%/);

  // 2. Fallback to raw snapshot quotes when Kompas is absent or stale
  const fromSnapshot = computeMacroGoldBridge({
    kompasBridge: { score: -80, activeFactorCount: 3, updatedAt: now - 120 * 60 * 1000 }, // stale (>45m)
    macroSnapshot: {
      quotes: {
        dxy: { price: 104.2, changePct: -0.35 },    // +1 * 35
        us10y: { price: 4.18, changeBps: -4.5 },    // +1 * 30
        vix: { price: 21.4, changePct: 7.0 }        // +1 * 15
      },
      _fetchedAt: now - 2 * 60 * 1000
    },
    nowMs: now
  });
  assert.equal(fromSnapshot.available, true);
  assert.equal(fromSnapshot.source, 'SNAPSHOT');
  assert.equal(fromSnapshot.score, 100);
  assert.equal(fromSnapshot.goldBias, 'BULL_GOLD');
  assert.match(fromSnapshot.telemetryLine, /DXY -0\.35%/);

  // 3. Offline when neither is available
  const offline = computeMacroGoldBridge({ nowMs: now });
  assert.equal(offline.available, false);
  assert.equal(offline.source, 'OFFLINE');
});

test('evaluateMacroAlignment and computeDynamicRiskSizing scale lot risk on Macro Headwind and preserve 1.0x on Tailwind', () => {
  const strongBearGold = { available: true, score: -72, isNewsLock: false, telemetryLine: 'DXY +0.55% · 10Y +6.0bps' };
  const mildBearGold = { available: true, score: -35, isNewsLock: false, telemetryLine: 'DXY +0.22%' };
  const healthyRegime = { ready: true, regime: 'TREND_EXPANSION', volState: 'NORMAL', atrPercentile: 50, zScore: 0.2 };
  const goodEdge = { sampleSize: 20, shrunkExpR: 0.42 };

  // BUY against strong Bearish Gold macro => STRONG_HEADWIND => 0.5x risk cap
  const buyStrongHeadwind = evaluateMacroAlignment(strongBearGold, 'BUY');
  assert.equal(buyStrongHeadwind.state, 'STRONG_HEADWIND');
  assert.equal(buyStrongHeadwind.riskCap, 0.5);
  assert.equal(buyStrongHeadwind.tone, 'is-neg');

  const buyRiskCapped = computeDynamicRiskSizing({
    baseRiskPct: 2.0,
    side: 'BUY',
    kind: 'FVG',
    regime: healthyRegime,
    edge: goodEdge,
    macroAlignment: buyStrongHeadwind
  });
  assert.equal(buyRiskCapped.multiplier, 0.5);
  assert.equal(buyRiskCapped.suggestedRiskPct, 1.0);
  assert.match(buyRiskCapped.reasons[0], /Makro USD lawan kuat/i);

  // BUY against mild headwind => 0.75x
  const buyMildHeadwind = evaluateMacroAlignment(mildBearGold, 'BUY');
  assert.equal(buyMildHeadwind.state, 'HEADWIND');
  assert.equal(buyMildHeadwind.riskCap, 0.75);
  const buyMildRisk = computeDynamicRiskSizing({
    baseRiskPct: 2.0,
    side: 'BUY',
    kind: 'FVG',
    regime: healthyRegime,
    edge: goodEdge,
    macroAlignment: buyMildHeadwind
  });
  assert.equal(buyMildRisk.multiplier, 0.75);
  assert.equal(buyMildRisk.suggestedRiskPct, 1.5);

  // SELL with strong Bearish Gold macro => TAILWIND => 1.0x full risk
  const sellTailwind = evaluateMacroAlignment(strongBearGold, 'SELL');
  assert.equal(sellTailwind.state, 'TAILWIND');
  assert.equal(sellTailwind.riskCap, 1.0);
  assert.equal(sellTailwind.tone, 'is-pos');
  const sellFullRisk = computeDynamicRiskSizing({
    baseRiskPct: 2.0,
    side: 'SELL',
    kind: 'FVG',
    regime: healthyRegime,
    edge: goodEdge,
    macroAlignment: sellTailwind
  });
  assert.equal(sellFullRisk.multiplier, 1.0);
  assert.equal(sellFullRisk.suggestedRiskPct, 2.0);

  // Macro NEWS_LOCK must enforce 0x risk lock (never 0.5x)
  const newsLockAlign = evaluateMacroAlignment({ available: true, score: 40, isNewsLock: true, telemetryLine: 'CPI USD' }, 'BUY');
  assert.equal(newsLockAlign.state, 'NEWS_LOCK');
  assert.equal(newsLockAlign.riskCap, 0);
  const newsLockedRisk = computeDynamicRiskSizing({
    baseRiskPct: 2.0,
    side: 'BUY',
    kind: 'FVG',
    regime: healthyRegime,
    edge: goodEdge,
    macroAlignment: newsLockAlign
  });
  assert.equal(newsLockedRisk.multiplier, 0);
  assert.equal(newsLockedRisk.suggestedRiskPct, 0);
});

test('calculateLotAndRisk exposes true clamped 0.01-lot over-risk, honors 0% risk (0.00 LOT), and rejects wrong-side TP', () => {
  // Small account $100 with 1% risk ($1 target) on $8 SL -> 0.01 lot risks $8 (8% actual > 1% target!)
  const smallAcc = calculateLotAndRisk({
    balance: 100,
    riskPercent: 1.0,
    entry: 3650,
    sl: 3642,
    tp1: 3666,
    tp2: 3674,
    side: 'BUY'
  });
  assert.equal(smallAcc.lot, 0.01);
  assert.equal(smallAcc.clampedToMinLot, true);
  assert.equal(smallAcc.overRisk, true);
  assert.equal(smallAcc.actualRiskAmount, 8);
  assert.equal(smallAcc.actualRiskPct, 8);

  // Explicit 0% risk (SKIP / Cooling-Off) must output 0.00 LOT and $0.00 actual risk
  const zeroRisk = calculateLotAndRisk({
    balance: 5000,
    riskPercent: 0,
    entry: 3650,
    sl: 3642,
    tp1: 3666,
    side: 'BUY'
  });
  assert.equal(zeroRisk.lot, 0);
  assert.equal(zeroRisk.actualRiskAmount, 0);
  assert.equal(zeroRisk.overRisk, false);

  // Wrong-side TP (BUY with TP below Entry, or SELL with TP above Entry) must flag invalid & yield 0 profit
  const badBuyTp = calculateLotAndRisk({
    balance: 5000,
    riskPercent: 1.0,
    entry: 3650,
    sl: 3642,
    tp1: 3635,
    tp2: 3668,
    side: 'BUY'
  });
  assert.equal(badBuyTp.tp1Invalid, true);
  assert.equal(badBuyTp.tp1Profit, 0);
  assert.equal(badBuyTp.rr1, 0);
  assert.equal(badBuyTp.tp2Invalid, false);
  assert.ok(badBuyTp.tp2Profit > 0);
});


