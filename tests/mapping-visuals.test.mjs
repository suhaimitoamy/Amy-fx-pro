import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveHeroBiasHeadline,
  resolveMarketActionCue,
  resolvePrimaryDecisionReason,
  formatLotCtaPreview,
  computeWilderRsi,
  computeBiasCompassModel,
  renderBiasCompassSvg,
  computeDealingLadderModel,
  renderDealingLadderSvg,
  computePoiExecutionRailModel,
  renderPoiExecutionRailHtml,
  renderConfluenceSegmentsHtml
} from '../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-visuals.js';
import { calculateLotAndRisk } from '../app/src/main/assets/apps/mapping/js/ict-workspace/lot-calculator.js';
import {
  normalizeLightweightCandles,
  computeDealingRangeZones,
  computeDealingRangePosition,
  resolveChartSize
} from '../app/src/main/assets/apps/mapping/js/ict-workspace/dealing-range-chart.js';

function makeCandles(closes) {
  return closes.map((c, idx) => ({
    time: 1_760_000_000 + idx * 900,
    open: idx === 0 ? c : closes[idx - 1],
    high: Math.max(c, idx === 0 ? c : closes[idx - 1]) + 1.2,
    low: Math.min(c, idx === 0 ? c : closes[idx - 1]) - 1.2,
    close: c
  }));
}

test('computeWilderRsi: matches Wilder RMA across trending up, trending down, and balanced series', () => {
  const rising = makeCandles(Array.from({ length: 24 }, (_, i) => 3600 + i * 2.5));
  const up = computeWilderRsi(rising, 14);
  assert.equal(up.value, 100);
  assert.equal(up.period, 14);

  const falling = makeCandles(Array.from({ length: 24 }, (_, i) => 3700 - i * 2.5));
  const down = computeWilderRsi(falling, 14);
  assert.equal(down.value, 0);

  // Mixed realistic Gold closes
  const mixed = makeCandles([
    3640, 3643, 3641, 3645, 3648, 3646, 3650, 3652, 3649, 3653,
    3651, 3655, 3658, 3656, 3660, 3662, 3659, 3664, 3667
  ]);
  const res = computeWilderRsi(mixed, 14);
  assert.ok(Number.isFinite(res.value) && res.value > 55 && res.value < 85, `Expected bullish RSI, got ${res.value}`);
  assert.ok(Number.isFinite(res.prev));
  assert.ok(Number.isFinite(res.delta));

  // Insufficient candles returns null safely
  const shortRes = computeWilderRsi(makeCandles([3600, 3602, 3605]), 14);
  assert.equal(shortRes.value, null);
});

test('computeBiasCompassModel: preserves 3-TF alignment weights and computes Wilder RSI(14) gauge state', () => {
  const fullBull = computeBiasCompassModel({
    h1Dir: 1,
    m15Dir: 1,
    m5Dir: 1,
    adrPct: 64,
    adrText: '$82.0 / $128.0 (64% · Sehat)',
    rsiValue: 64.5,
    rsiPrev: 62.0
  });
  assert.equal(fullBull.score, 100);
  assert.equal(fullBull.tone, 'bull');
  assert.equal(fullBull.alignmentLabel, 'Selaras Bullish · 3/3 TF');
  assert.equal(fullBull.adr.state, 'fresh');
  assert.equal(fullBull.rsi.available, true);
  assert.equal(fullBull.rsi.value, 64.5);
  assert.equal(fullBull.rsi.zone, 'bull');
  assert.equal(fullBull.rsi.deltaText, '↑ 2.5');
  assert.ok(fullBull.rsi.needleAngle > 0 && fullBull.rsi.needleAngle < 45);

  const overbought = computeBiasCompassModel({
    h1Dir: 1,
    m15Dir: 1,
    m5Dir: 0,
    rsiValue: 78.2,
    adrPct: 98
  });
  assert.equal(overbought.score, 85);
  assert.equal(overbought.rsi.zone, 'overbought');
  assert.equal(overbought.rsi.shortLabel, 'Overbought');
  assert.equal(overbought.adr.state, 'warm');

  const oversold = computeBiasCompassModel({
    h1Dir: -1,
    m15Dir: -1,
    m5Dir: -1,
    rsiValue: 22.4,
    adrPct: 125
  });
  assert.equal(oversold.score, -100);
  assert.equal(oversold.rsi.zone, 'oversold');
  assert.equal(oversold.rsi.shortLabel, 'Oversold');
  assert.ok(oversold.rsi.needleAngle < -35);
  assert.equal(oversold.adr.state, 'exhausted');
});

test('renderBiasCompassSvg: renders unmistakable RSI(14) M15 gauge with 0-30-50-70-100 scale and explicit label', () => {
  const model = computeBiasCompassModel({
    h1Dir: 1,
    m15Dir: 1,
    m5Dir: 0,
    rsiValue: 63.8,
    rsiPrev: 61.2,
    rsiTf: 'M15'
  });
  const svg = renderBiasCompassSvg(model);
  assert.match(svg, /<svg class="bias-compass-svg rsi-gauge-svg"/);
  assert.match(svg, /63\.8/);
  assert.match(svg, /RSI\(14\) · M15/);
  assert.match(svg, /OVERSOLD/);
  assert.match(svg, /OVERBOUGHT/);
  assert.match(svg, />30</);
  assert.match(svg, />50</);
  assert.match(svg, />70</);
});

test('computeDealingLadderModel: projects real candlesticks, M15/PDL-PDH modes, distances, OTE zones, and POI bands', () => {
  const m15Candles = makeCandles([
    3615, 3622, 3618, 3628, 3635, 3630, 3642, 3648, 3645, 3655,
    3662, 3658, 3668, 3675, 3670
  ]);
  const m15 = computeDealingLadderModel({
    rLow: 3600,
    rHigh: 3700,
    eq: 3650,
    livePrice: 3670,
    pdl: 3550,
    pdh: 3750,
    mode: 'M15',
    candlesM15: m15Candles,
    buyPoi: { side: 'BUY', kind: 'FVG', tf: 'M15', low: 3630, high: 3638, ce: 3634 },
    sellPoi: { side: 'SELL', kind: 'OB', tf: 'M15', low: 3682, high: 3690, ce: 3686 }
  });
  assert.equal(m15.valid, true);
  assert.equal(m15.mode, 'M15');
  assert.equal(m15.pct, 70);
  assert.equal(m15.zoneKey, 'ote_sell');
  assert.equal(m15.rangeWidth, 100);
  assert.equal(m15.distToHigh, 30);
  assert.equal(m15.distToLow, -70);
  assert.equal(m15.candles.length, 15);
  assert.equal(m15.candles[m15.candles.length - 1].isLast, true);
  assert.equal(m15.poiMarkers.length, 2);
  assert.ok(m15.coords.liveY < m15.coords.eqY, 'Premium live price must sit above EQ on chart');
  assert.ok(m15.coords.topY < m15.coords.botY, 'BSL topY must sit above SSL botY');
  assert.ok(m15.coords.topY > m15.coords.plotTop, 'Chart must preserve headroom above BSL for sweep visualization');

  const major = computeDealingLadderModel({
    rLow: 3600,
    rHigh: 3700,
    eq: 3650,
    livePrice: 3650,
    pdl: 3550,
    pdh: 3750,
    mode: 'MAJOR',
    candlesH1: m15Candles
  });
  assert.equal(major.mode, 'MAJOR');
  assert.equal(major.topName, 'PDH');
  assert.equal(major.botName, 'PDL');
  assert.equal(major.candleTf, 'H1');
  assert.equal(major.rangeWidth, 200);
  assert.equal(major.pct, 50);
  assert.equal(major.zoneKey, 'eq');

  // Extreme breakout above high stays safely clamped within SVG viewport
  const breakout = computeDealingLadderModel({
    rLow: 3600,
    rHigh: 3700,
    livePrice: 3740,
    isBullBreakout: true
  });
  assert.equal(breakout.pct, 100);
  assert.ok(breakout.coords.liveY >= breakout.coords.plotTop - 6 && breakout.coords.liveY <= breakout.coords.plotBot + 6);
});

test('renderDealingLadderSvg: outputs institutional chart SVG with candlesticks, OTE bands, EQ hatch, POI overlay, and TV price axis', () => {
  const sampleCandles = makeCandles([
    3624, 3630, 3628, 3636, 3642, 3639, 3648, 3652, 3649, 3656, 3654.41
  ]);
  const model = computeDealingLadderModel({
    rLow: 3617.16,
    rHigh: 3680.12,
    eq: 3648.64,
    livePrice: 3654.41,
    pdl: 3556.04,
    pdh: 3684.87,
    candlesM15: sampleCandles,
    buyPoi: { side: 'BUY', kind: 'FVG', tf: 'M15', low: 3645.13, high: 3650.46, ce: 3647.80 }
  });
  const svg = renderDealingLadderSvg(model, 'bsl');
  assert.match(svg, /<svg class="dealing-ladder-svg dealing-chart-svg"/);
  assert.match(svg, /class="dl-candles-layer"/);
  assert.match(svg, /class="dl-candle /);
  assert.match(svg, /data-dr-zone="bsl"/);
  assert.match(svg, /data-dr-zone="ote_sell"/);
  assert.match(svg, /data-dr-zone="eq"/);
  assert.match(svg, /data-dr-zone="ote_buy"/);
  assert.match(svg, /data-dr-zone="ssl"/);
  assert.match(svg, /\$3654\.41/);
  assert.match(svg, /BUY FVG \$3648/);
  assert.match(svg, /79%/);
  assert.match(svg, /21%/);
});

test('normalizeLightweightCandles: sorts strictly ascending, deduplicates timestamps, normalizes ms, and applies live tick', () => {
  const raw = [
    { open_time: 1760001800, open: 3650, high: 3655, low: 3648, close: 3652 },
    { open_time: 1760000900, open: 3645, high: 3651, low: 3644, close: 3650 },
    // Duplicate timestamp — later entry wins
    { open_time: 1760001800, open: 3650, high: 3656, low: 3649, close: 3654 },
    // Millisecond timestamp normalized to seconds
    { time: 1760002700000, open: 3654, high: 3658, low: 3651, close: 3655 },
    // Invalid row filtered out
    { time: 0, open: -1, high: 0, low: 0, close: 0 }
  ];
  const out = normalizeLightweightCandles(raw, 100, 3660.25);
  assert.equal(out.length, 3);
  assert.deepEqual(out.map(c => c.time), [1760000900, 1760001800, 1760002700]);
  assert.equal(out[1].close, 3654);
  assert.equal(out[2].close, 3660.25);
  assert.equal(out[2].high, 3660.25);
});

test('computeDealingRangeZones: computes exact OTE Sell/Buy, No-Trade EQ, and autoscale padding', () => {
  const z = computeDealingRangeZones({
    low: 3600,
    high: 3700,
    eq: 3650,
    topName: 'BSL',
    botName: 'SSL'
  });
  assert.equal(z.valid, true);
  assert.equal(z.oteSellHigh, 3679);
  assert.equal(z.oteSellLow, 3662);
  assert.equal(z.noTradeHigh, 3652.5);
  assert.equal(z.noTradeLow, 3647.5);
  assert.equal(z.oteBuyHigh, 3638);
  assert.equal(z.oteBuyLow, 3621);
  assert.equal(z.autoscaleMin, 3588);
  assert.equal(z.autoscaleMax, 3712);

  const invalid = computeDealingRangeZones({ low: 3700, high: 3600 });
  assert.equal(invalid.valid, false);
});

test('computeDealingRangePosition: computes exact price position, zone classification, and dynamic boundary states', () => {
  const oteSell = computeDealingRangePosition({ low: 3600, high: 3700, eq: 3650, livePrice: 3670 });
  assert.equal(oteSell.valid, true);
  assert.equal(oteSell.roundedPct, 70);
  assert.equal(oteSell.zoneKey, 'ote_sell');
  assert.equal(oteSell.tone, 'sell');
  assert.equal(oteSell.outOfRange, 'INSIDE');
  assert.equal(oteSell.shortPctText, '70%');
  assert.equal(oteSell.markerPctLabel, '70%');
  assert.equal(oteSell.verticalBottomPct, 70);
  assert.equal(oteSell.boundaryState.topStatus, 'INTACT');
  assert.equal(oteSell.boundaryState.botStatus, 'INTACT');
  assert.deepEqual(oteSell.topBoundaryHighlight, {
    status: 'INTACT',
    breached: false,
    pct: 100,
    price: 3700,
    label: 'BSL'
  });
  assert.deepEqual(oteSell.bottomBoundaryHighlight, {
    status: 'INTACT',
    breached: false,
    pct: 0,
    price: 3600,
    label: 'SSL'
  });

  const eqPos = computeDealingRangePosition({ low: 3600, high: 3700, eq: 3650, livePrice: 3650.5 });
  assert.equal(eqPos.zoneKey, 'no_trade_eq');
  assert.equal(eqPos.tone, 'eq');

  const oteBuy = computeDealingRangePosition({ low: 3600, high: 3700, eq: 3650, livePrice: 3630 });
  assert.equal(oteBuy.zoneKey, 'ote_buy');
  assert.equal(oteBuy.tone, 'buy');
  assert.equal(oteBuy.roundedPct, 30);
  assert.equal(oteBuy.verticalBottomPct, 30);

  const bullBreak = computeDealingRangePosition({
    low: 3600,
    high: 3700,
    eq: 3650,
    livePrice: 3706.5,
    topName: 'PDH',
    botName: 'PDL',
    isBslSwept: true,
    isBullBreakout: true
  });
  assert.equal(bullBreak.outOfRange, 'ABOVE');
  assert.equal(bullBreak.clampedPct, 100);
  assert.equal(bullBreak.verticalBottomPct, 100);
  assert.equal(bullBreak.overflowUsd, 6.5);
  assert.equal(bullBreak.shortPctText, '>100% (+$6.50)');
  assert.equal(bullBreak.markerPctLabel, '>100%');
  assert.equal(bullBreak.zoneKey, 'breakout_bull');
  assert.equal(bullBreak.boundaryState.topStatus, 'BREAK');
  assert.equal(bullBreak.topBoundaryHighlight.breached, true);
  assert.equal(bullBreak.topBoundaryHighlight.status, 'BREAK');
  assert.match(bullBreak.zoneLabel, /Breakout di atas PDH/);

  const bearBreak = computeDealingRangePosition({
    low: 3600,
    high: 3700,
    eq: 3650,
    livePrice: 3594.25,
    isSslSwept: true,
    isBearBreakdown: true
  });
  assert.equal(bearBreak.outOfRange, 'BELOW');
  assert.equal(bearBreak.clampedPct, 0);
  assert.equal(bearBreak.verticalBottomPct, 0);
  assert.equal(bearBreak.overflowUsd, 5.75);
  assert.equal(bearBreak.shortPctText, '<0% (-$5.75)');
  assert.equal(bearBreak.markerPctLabel, '<0%');
  assert.equal(bearBreak.zoneKey, 'breakdown_bear');
  assert.equal(bearBreak.boundaryState.botStatus, 'BREAK');
  assert.equal(bearBreak.bottomBoundaryHighlight.breached, true);

  assert.equal(computeDealingRangePosition({ low: 3700, high: 3600, livePrice: 3650 }).valid, false);
});

test('resolveChartSize: floors subpixel dimensions, ignores empty boxes, and deduplicates identical sizes', () => {
  assert.deepEqual(resolveChartSize(444.92, 318.4, 0, 0), { width: 444, height: 318, changed: true });
  assert.deepEqual(resolveChartSize(444.15, 318.9, 444, 318), { width: 444, height: 318, changed: false });
  assert.deepEqual(resolveChartSize(398.2, 352.0, 444, 318), { width: 398, height: 352, changed: true });
  assert.deepEqual(resolveChartSize(0, 318, 444, 318), { width: 0, height: 0, changed: false });
  assert.deepEqual(resolveChartSize(NaN, -10, 444, 318), { width: 0, height: 0, changed: false });
});
test('resolveHeroBiasHeadline: accurately reflects H1 Neutral vs 3/3 TF alignment without contradiction', () => {
  const m15m5BullH1Neutral = resolveHeroBiasHeadline({ h1Dir: 0, m15Dir: 1, m5Dir: 1 });
  assert.equal(m15m5BullH1Neutral.cls, 'bias-bullish');
  assert.equal(m15m5BullH1Neutral.text, 'Bullish M15 + M5 · H1 Netral');
  assert.doesNotMatch(m15m5BullH1Neutral.text, /H1 \+ M15 Selaras/i);

  const fullBull = resolveHeroBiasHeadline({ h1Dir: 1, m15Dir: 1, m5Dir: 1 });
  assert.equal(fullBull.cls, 'bias-bullish');
  assert.equal(fullBull.text, 'Bullish Tren Kuat · 3/3 TF Selaras');

  const fullBear = resolveHeroBiasHeadline({ h1Dir: -1, m15Dir: -1, m5Dir: -1 });
  assert.equal(fullBear.cls, 'bias-bearish');
  assert.equal(fullBear.text, 'Bearish Tren Kuat · 3/3 TF Selaras');

  const h1m15Bear = resolveHeroBiasHeadline({ h1Dir: -1, m15Dir: -1, m5Dir: 0 });
  assert.equal(h1m15Bear.cls, 'bias-bearish');
  assert.equal(h1m15Bear.text, 'Bearish Dominan · H1 + M15 Selaras');

  const pullback = resolveHeroBiasHeadline({ h1Dir: -1, m15Dir: 1, m5Dir: 0 });
  assert.equal(pullback.cls, 'bias-pullback');
  assert.match(pullback.text, /Pullback Naik M15/);

  const neutral = resolveHeroBiasHeadline({ h1Dir: 0, m15Dir: 0, m5Dir: 0 });
  assert.equal(neutral.cls, 'bias-neutral');
});

test('computePoiExecutionRailModel: maps BUY and SELL Risk->Entry->Reward geometry and live cursor states accurately', () => {
  // BUY waiting pullback above zone
  const buyWait = computePoiExecutionRailModel({
    side: 'BUY',
    entryLow: 3630,
    entryHigh: 3636,
    entryCe: 3633,
    sl: 3623,
    tp1: 3653,
    tp2: 3673,
    livePrice: 3642
  });
  assert.equal(buyWait.valid, true);
  assert.equal(buyWait.side, 'BUY');
  assert.equal(buyWait.rr1, 2.0);
  assert.equal(buyWait.rr2, 4.0);
  assert.equal(buyWait.liveState, 'WAIT_PULLBACK');
  assert.equal(buyWait.liveTone, 'wait');
  assert.ok(buyWait.slPct < buyWait.cePct && buyWait.cePct < buyWait.tp1Pct && buyWait.tp1Pct < buyWait.tp2Pct);
  assert.ok(buyWait.livePct > buyWait.cePct && buyWait.livePct < buyWait.tp1Pct);

  // BUY inside entry band
  const buyInZone = computePoiExecutionRailModel({
    side: 'BUY',
    entryLow: 3630,
    entryHigh: 3636,
    entryCe: 3633,
    sl: 3623,
    tp1: 3653,
    livePrice: 3633.5
  });
  assert.equal(buyInZone.liveState, 'IN_ZONE');
  assert.equal(buyInZone.liveTone, 'active');

  // BUY TP1 hit
  const buyTp1 = computePoiExecutionRailModel({
    side: 'BUY',
    entryLow: 3630,
    entryHigh: 3636,
    entryCe: 3633,
    sl: 3623,
    tp1: 3653,
    tp2: 3673,
    livePrice: 3658
  });
  assert.equal(buyTp1.liveState, 'TP1_HIT');
  assert.equal(buyTp1.liveTone, 'profit');

  // BUY SL breached (overflow left)
  const buySl = computePoiExecutionRailModel({
    side: 'BUY',
    entryLow: 3630,
    entryHigh: 3636,
    entryCe: 3633,
    sl: 3623,
    tp1: 3653,
    livePrice: 3619
  });
  assert.equal(buySl.liveState, 'SL_BREACHED');
  assert.equal(buySl.liveTone, 'danger');
  assert.equal(buySl.liveOverflow, 'BELOW_SL');

  // SELL mirrored: SL above Entry, TP1/TP2 below Entry, still progresses left (SL) -> right (TP2)
  const sellInZone = computePoiExecutionRailModel({
    side: 'SELL',
    entryLow: 3680,
    entryHigh: 3686,
    entryCe: 3683,
    sl: 3693,
    tp1: 3663,
    tp2: 3643,
    livePrice: 3682.5
  });
  assert.equal(sellInZone.valid, true);
  assert.equal(sellInZone.side, 'SELL');
  assert.equal(sellInZone.liveState, 'IN_ZONE');
  assert.equal(sellInZone.rr1, 2.0);
  assert.equal(sellInZone.rr2, 4.0);
  assert.ok(sellInZone.slPct < sellInZone.cePct && sellInZone.cePct < sellInZone.tp1Pct && sellInZone.tp1Pct < sellInZone.tp2Pct);

  // Invalid geometry (SL on wrong side of entry)
  const bad = computePoiExecutionRailModel({
    side: 'BUY',
    entryLow: 3630,
    entryHigh: 3636,
    entryCe: 3633,
    sl: 3650,
    tp1: 3660
  });
  assert.equal(bad.valid, false);
});

test('renderPoiExecutionRailHtml & renderConfluenceSegmentsHtml: output proportional rail and 5-segment confluence bars', () => {
  const model = computePoiExecutionRailModel({
    side: 'BUY',
    entryLow: 3630,
    entryHigh: 3636,
    entryCe: 3633,
    sl: 3623,
    tp1: 3653,
    tp2: 3673,
    livePrice: 3642
  });
  const html = renderPoiExecutionRailHtml(model);
  assert.match(html, /class="poi-rail-head"/);
  assert.match(html, /R:R 1:2\.0 · DOL 1:4\.0/);
  assert.match(html, /class="poi-rail-cursor is-wait/);
  assert.match(html, /\$3642\.00/);
  assert.match(html, /\$3623\.00/);
  assert.match(html, /\$3673\.00/);
  assert.equal(renderPoiExecutionRailHtml({ valid: false }), '');

  const bars = renderConfluenceSegmentsHtml([
    { ok: true },
    { ok: true },
    { ok: false, warn: true },
    { ok: false },
    { ok: true }
  ]);
  assert.equal((bars.match(/poi-conf-seg is-pass/g) || []).length, 3);
  assert.equal((bars.match(/poi-conf-seg is-warn/g) || []).length, 1);
  assert.equal((bars.match(/poi-conf-seg is-fail/g) || []).length, 1);
});

test('computePoiExecutionRailModel: unfilled setup (triggered=false) past TP1/TP2 reports WAIT_PULLBACK instead of Kawal BEP', () => {
  const unfilledBuy = computePoiExecutionRailModel({
    side: 'BUY',
    entryLow: 3630,
    entryHigh: 3636,
    entryCe: 3633,
    sl: 3623,
    tp1: 3653,
    tp2: 3673,
    livePrice: 3658,
    triggered: false
  });
  assert.equal(unfilledBuy.liveState, 'WAIT_PULLBACK');
  assert.equal(unfilledBuy.liveTone, 'wait');
  assert.match(unfilledBuy.liveStatusText, /Belum Tersentuh/);
  assert.doesNotMatch(unfilledBuy.liveStatusText, /Kawal BEP/);

  const filledBuy = computePoiExecutionRailModel({
    side: 'BUY',
    entryLow: 3630,
    entryHigh: 3636,
    entryCe: 3633,
    sl: 3623,
    tp1: 3653,
    tp2: 3673,
    livePrice: 3658,
    triggered: true
  });
  assert.equal(filledBuy.liveState, 'TP1_HIT');
  assert.equal(filledBuy.liveTone, 'profit');
  assert.match(filledBuy.liveStatusText, /Kawal BEP/);
});

test('resolveMarketActionCue: produces calm 1-sentence guidance aligned with trend and dealing range', () => {
  const bearDisc = resolveMarketActionCue({ h1Dir: -1, m15Dir: -1, m5Dir: -1, isDiscountZone: true });
  assert.match(bearDisc, /retracement ke Premium POI/i);

  const bullDisc = resolveMarketActionCue({ h1Dir: 1, m15Dir: 1, m5Dir: 1, isDiscountZone: true });
  assert.match(bullDisc, /Fokus BUY di area Discount/i);

  const neutral = resolveMarketActionCue({ h1Dir: 0, m15Dir: 0, m5Dir: 0 });
  assert.match(neutral, /tahan entry/i);
});

test('resolvePrimaryDecisionReason: prioritizes hard locks, counter-trend skip, pullback wait, and ready states', () => {
  const locked = resolvePrimaryDecisionReason({
    side: 'BUY',
    newsLock: { level: 'LOCK', message: 'CPI USD aktif' },
    zone: { low: 3600, high: 3605, kind: 'OB', tf: 'M15' }
  });
  assert.equal(locked.state, 'HOLD');
  assert.match(locked.badge, /NEWS LOCK/);
  assert.match(locked.reason, /CPI USD/);

  const counterSkip = resolvePrimaryDecisionReason({
    side: 'BUY',
    verdict: { skip: true, cls: 'is-skip', checks: [] },
    zone: { low: 3600, high: 3605, kind: 'OB', tf: 'M15' },
    isCounterTrend: true
  });
  assert.equal(counterSkip.state, 'HOLD');
  assert.match(counterSkip.badge, /LAWAN TREN/);

  const readyPullback = resolvePrimaryDecisionReason({
    side: 'SELL',
    verdict: { skip: false, cls: 'is-ready-sell', checks: [] },
    zone: { low: 3660, high: 3665, kind: 'FVG', tf: 'M15' },
    livePrice: 3654,
    isInPlay: false
  });
  assert.equal(readyPullback.state, 'WAIT');
  assert.match(readyPullback.badge, /TUNGGU PULLBACK/);
  assert.match(readyPullback.reason, /\$6\.00/);

  const readyInPlay = resolvePrimaryDecisionReason({
    side: 'BUY',
    verdict: { skip: false, cls: 'is-ready', checks: [] },
    zone: { low: 3630, high: 3635, kind: 'OB', tf: 'M15' },
    livePrice: 3632.5,
    isInPlay: true,
    needRej: true
  });
  assert.equal(readyInPlay.state, 'READY');
  assert.match(readyInPlay.badge, /REJECTION/);

  const asiaWait = resolvePrimaryDecisionReason({
    side: 'BUY',
    verdict: { skip: true, isAsiaAccumulation: true, killzone: 'ASIA_ACCUMULATION', cls: 'is-wait', checks: [] },
    zone: { low: 3630, high: 3635, kind: 'OB', tf: 'M15' },
    livePrice: 3632.5
  });
  assert.equal(asiaWait.state, 'WAIT');
  assert.match(asiaWait.badge, /AKUMULASI ASIA/);

  const whipsawHold = resolvePrimaryDecisionReason({
    side: 'BUY',
    verdict: { skip: true, isVolatileWhipsaw: true, cls: 'is-skip', checks: [] },
    zone: { low: 3630, high: 3635, kind: 'OB', tf: 'M15' },
    livePrice: 3632.5
  });
  assert.equal(whipsawHold.state, 'HOLD');
  assert.match(whipsawHold.badge, /PASAR WHIPSAW/);

  const londonWait = resolvePrimaryDecisionReason({
    side: 'BUY',
    verdict: { skip: true, isOffKillzone: true, killzone: 'LONDON_MANIPULATION', cls: 'is-wait', checks: [] },
    zone: { low: 3630, high: 3635, kind: 'OB', tf: 'M15' },
    livePrice: 3632.5
  });
  assert.equal(londonWait.state, 'WAIT');
  assert.match(londonWait.badge, /MANIPULASI LONDON/);

  const preNyWait = resolvePrimaryDecisionReason({
    side: 'BUY',
    verdict: { skip: true, isOffKillzone: true, killzone: 'PRE_NY_TRAP', cls: 'is-wait', checks: [] },
    zone: { low: 3630, high: 3635, kind: 'OB', tf: 'M15' },
    livePrice: 3632.5
  });
  assert.equal(preNyWait.state, 'WAIT');
  assert.match(preNyWait.badge, /TRANSISI PRE-NY/);

  const postComexWait = resolvePrimaryDecisionReason({
    side: 'BUY',
    verdict: { skip: true, isOffKillzone: true, killzone: 'POST_COMEX', cls: 'is-wait', checks: [] },
    zone: { low: 3630, high: 3635, kind: 'OB', tf: 'M15' },
    livePrice: 3632.5
  });
  assert.equal(postComexWait.state, 'WAIT');
  assert.match(postComexWait.badge, /PASCA-COMEX/);

  const asiaSidewaysWait = resolvePrimaryDecisionReason({
    side: 'BUY',
    verdict: { skip: true, isAsiaAccumulation: true, isAsiaSidewaysWait: true, isOffKillzone: true, killzone: 'ASIA_ACCUMULATION', cls: 'is-wait', checks: [] },
    zone: { low: 3630, high: 3635, kind: 'OB', tf: 'M15' },
    livePrice: 3632.5
  });
  assert.equal(asiaSidewaysWait.state, 'WAIT');
  assert.match(asiaSidewaysWait.badge, /ASIA SIDEWAYS/);

  const asiaDirectionalReady = resolvePrimaryDecisionReason({
    side: 'BUY',
    verdict: { skip: false, isAsiaAccumulation: true, isAsiaDirectionalActive: true, isOffKillzone: false, killzone: 'ASIA_ACCUMULATION', cls: 'is-ready', checks: [] },
    zone: { low: 3630, high: 3635, kind: 'FVG', tf: 'M15' },
    livePrice: 3632.5,
    isInPlay: true
  });
  assert.equal(asiaDirectionalReady.state, 'READY');
  assert.match(asiaDirectionalReady.badge, /SIAP EKSEKUSI/);
});

test('formatLotCtaPreview: shows truthful lot + dollar risk, 0.00 lot on lock/skip, and over-risk warning on small accounts', () => {
  const normal = formatLotCtaPreview({
    plan: { side: 'BUY', entry: 3650, sl: 3642, tp1: 3666, suggestedRiskPct: 1.5 },
    balanceUsd: 5000,
    baseRiskPct: 1.5,
    calculateLotFn: calculateLotAndRisk
  });
  assert.equal(normal.tone, 'ready');
  assert.equal(normal.blocked, false);
  assert.match(normal.text, /^0\.09 lot · \$72$/);

  const locked = formatLotCtaPreview({
    plan: { side: 'SELL', entry: 3660, sl: 3668, tp1: 3644, suggestedRiskPct: 0 },
    balanceUsd: 5000,
    baseRiskPct: 1.5,
    newsLocked: true,
    calculateLotFn: calculateLotAndRisk
  });
  assert.equal(locked.tone, 'hold');
  assert.equal(locked.blocked, true);
  assert.equal(locked.text, '0.00 lot · Tahan');

  const overRisk = formatLotCtaPreview({
    plan: { side: 'BUY', entry: 3650, sl: 3642, tp1: 3666, suggestedRiskPct: 1.0 },
    balanceUsd: 100,
    baseRiskPct: 1.0,
    calculateLotFn: calculateLotAndRisk
  });
  assert.equal(overRisk.tone, 'warn');
  assert.match(overRisk.text, /0\.01 lot · Over-risk \(8\.0%\)/);
});

test('Regression: computeDealingRangePosition breakout/boundary consistency and resolvePrimaryDecisionReason LOCKED dailyGuard', () => {
  const autoBreak = computeDealingRangePosition({ low: 3600, high: 3700, eq: 3650, livePrice: 3705 });
  assert.equal(autoBreak.zoneKey, 'breakout_bull');
  assert.equal(autoBreak.boundaryState.topStatus, 'BREAK', 'topStatus must match breakout_bull when rawPct > 102');

  const autoBreakDown = computeDealingRangePosition({ low: 3600, high: 3700, eq: 3650, livePrice: 3595 });
  assert.equal(autoBreakDown.zoneKey, 'breakdown_bear');
  assert.equal(autoBreakDown.boundaryState.botStatus, 'BREAK', 'botStatus must match breakdown_bear when rawPct < -2');

  const locked = resolvePrimaryDecisionReason({
    side: 'BUY',
    dailyGuard: { status: 'LOCKED', detail: '2 SL harian tercapai ($150)' },
    zone: { low: 3630, high: 3635, kind: 'OB', tf: 'M15' }
  });
  assert.equal(locked.state, 'HOLD');
  assert.match(locked.badge, /DAILY GUARD/);
  assert.match(locked.reason, /2 SL harian tercapai/);
});



