import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function createSandbox(files) {
  const ctx = {
    console,
    Math,
    Date,
    Number,
    String,
    Array,
    Object,
    Boolean,
    RegExp,
    JSON,
    Map,
    Set,
    Promise,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  for (const relPath of files) {
    const code = fs.readFileSync(relPath, 'utf8');
    vm.runInNewContext(code, ctx, { filename: relPath });
  }
  return ctx;
}

test('AmyPracticeCore.mergeCandleSeries stitches multi-month packs chronologically and deduplicates overlap', () => {
  const ctx = createSandbox(['app/src/main/assets/apps/academy/trading-practice/assets/js/practice-core.js']);
  const core = ctx.AmyPracticeCore;
  assert.equal(typeof core.mergeCandleSeries, 'function');

  const feb = [
    { time: 1738368000, open: 2800, high: 2802, low: 2799, close: 2801 },
    { time: 1738368060, open: 2801, high: 2805, low: 2800, close: 2804 }
  ];
  const jan = [
    { time: 1738367940, open: 2798, high: 2800, low: 2797, close: 2799 },
    { time: 1738368000, open: 2799, high: 2801, low: 2798, close: 2800 } // overlap boundary
  ];

  // Pass out-of-order packs [feb, jan] — mergeCandleSeries must sort and keep newer bar on duplicate timestamp
  const merged = core.mergeCandleSeries([jan, feb]);
  assert.equal(merged.length, 3);
  assert.deepEqual(merged.map((c) => c.time), [1738367940, 1738368000, 1738368060]);
  assert.equal(merged[1].close, 2801, 'Newer pack bar wins on duplicate boundary timestamp');
});

test('AmyPracticeTrades: BUY STOP and SELL STOP validate geometry and trigger on breakout', () => {
  const ctx = createSandbox([
    'app/src/main/assets/apps/academy/trading-practice/assets/js/practice-core.js',
    'app/src/main/assets/apps/academy/trading-practice/assets/js/trade-engine.js'
  ]);
  const trades = ctx.AmyPracticeTrades;

  // BUY STOP must be placed ABOVE current price
  assert.throws(() => {
    trades.create({
      bias: 'BUY',
      orderType: 'STOP',
      entry: 2635,
      stopLoss: 2630,
      takeProfit: 2645,
      lot: 0.10,
      currentPrice: 2640,
      tradeTime: 1000
    });
  }, /BUY STOP/i);

  // Valid BUY STOP above current price 2640
  const buyStop = trades.create({
    bias: 'BUY',
    orderType: 'STOP',
    entry: 2645,
    stopLoss: 2640,
    takeProfit: 2655,
    lot: 0.10,
    currentPrice: 2640,
    tradeTime: 1000,
    spreadUsd: 0
  });
  assert.equal(buyStop.orderType, 'STOP');
  assert.equal(buyStop.entryStatus, 'WAITING_FILL');

  // Candle stays below 2645 -> remains WAITING_FILL
  const c1 = { time: 1060, open: 2641, high: 2644.5, low: 2640.5, close: 2643 };
  let eval1 = trades.evaluate(buyStop, [c1]);
  assert.equal(eval1.entryStatus, 'WAITING_FILL');
  assert.equal(eval1.result, 'OPEN');

  // Breakout candle crosses 2645 -> fills BUY STOP, then next candle hits TP 2655 -> WIN +2R
  const c2 = { time: 1120, open: 2643, high: 2647, low: 2642, close: 2646 };
  const c3 = { time: 1180, open: 2646, high: 2656, low: 2645.5, close: 2655.5 };
  let eval2 = trades.evaluate(buyStop, [c1, c2]);
  assert.equal(eval2.entryStatus, 'ACTIVE');
  assert.equal(eval2.result, 'OPEN');

  let eval3 = trades.evaluate(eval2, [c1, c2, c3]);
  assert.equal(eval3.result, 'WIN');
  assert.equal(eval3.r, 2);

  // Valid SELL STOP below current price 2640
  const sellStop = trades.create({
    bias: 'SELL',
    orderType: 'STOP',
    entry: 2635,
    stopLoss: 2640,
    takeProfit: 2625,
    lot: 0.10,
    currentPrice: 2640,
    tradeTime: 1000,
    spreadUsd: 0
  });
  const s1 = { time: 1060, open: 2639, high: 2639.5, low: 2634, close: 2634.5 };
  const s2 = { time: 1120, open: 2634.5, high: 2635, low: 2624, close: 2624.5 };
  const sEval = trades.evaluate(sellStop, [s1, s2]);
  assert.equal(sEval.entryStatus, 'ACTIVE');
  assert.equal(sEval.result, 'WIN');
  assert.equal(sEval.r, 2);
});

test('AmyPracticeTrades.evaluate resolves ambiguous HTF candle accurately via M1 subCandles', () => {
  const ctx = createSandbox([
    'app/src/main/assets/apps/academy/trading-practice/assets/js/practice-core.js',
    'app/src/main/assets/apps/academy/trading-practice/assets/js/trade-engine.js'
  ]);
  const trades = ctx.AmyPracticeTrades;

  const openBuy = trades.create({
    bias: 'BUY',
    orderType: 'MARKET',
    entry: 2640,
    stopLoss: 2635,
    takeProfit: 2650,
    lot: 0.10,
    currentPrice: 2640,
    tradeTime: 3600,
    spreadUsd: 0
  });

  // Single H1 bar sweeps BOTH TP (2652) and SL (2633)
  const ambiguousH1 = [
    { time: 3600, open: 2640, high: 2641, low: 2639, close: 2640 },
    { time: 7200, open: 2640, high: 2652, low: 2633, close: 2638 }
  ];

  // Without subCandles, pessimistic fallback picks LOSS
  const fallback = trades.evaluate(openBuy, ambiguousH1);
  assert.equal(fallback.result, 'LOSS');

  // With M1 subCandles where TP (2650) is hit at 7260 BEFORE SL (2635) at 7320 -> WIN!
  const subTpFirst = [
    { time: 7200, open: 2640, high: 2646, low: 2639, close: 2645 },
    { time: 7260, open: 2645, high: 2652, low: 2644, close: 2651 },
    { time: 7320, open: 2651, high: 2651, low: 2633, close: 2638 }
  ];
  const resTpFirst = trades.evaluate(openBuy, ambiguousH1, { subCandles: subTpFirst, trustedSeries: true });
  assert.equal(resTpFirst.result, 'WIN');
  assert.equal(resTpFirst.closedAt, 7260);
  assert.ok(resTpFirst.r > 1.9 && resTpFirst.r <= 2.05, 'TP hit before SL produces positive ~2R win');

  // With M1 subCandles where SL (2635) is hit at 7260 BEFORE TP (2650) at 7320 -> LOSS!
  const subSlFirst = [
    { time: 7200, open: 2640, high: 2641, low: 2636, close: 2637 },
    { time: 7260, open: 2637, high: 2638, low: 2633, close: 2634 },
    { time: 7320, open: 2634, high: 2652, low: 2634, close: 2651 }
  ];
  const resSlFirst = trades.evaluate(openBuy, ambiguousH1, { subCandles: subSlFirst, trustedSeries: true });
  assert.equal(resSlFirst.result, 'LOSS');
  assert.equal(resSlFirst.closedAt, 7260);
  assert.equal(resSlFirst.r, -1);
});

test('AmyPracticeTrades.modifyLevels supports trailing SL, TP adjustment, pending entry edit, and preserves initialRiskPrice', () => {
  const ctx = createSandbox([
    'app/src/main/assets/apps/academy/trading-practice/assets/js/practice-core.js',
    'app/src/main/assets/apps/academy/trading-practice/assets/js/trade-engine.js'
  ]);
  const trades = ctx.AmyPracticeTrades;

  const activeBuy = trades.create({
    bias: 'BUY',
    orderType: 'MARKET',
    entry: 2640,
    stopLoss: 2635,
    takeProfit: 2650,
    lot: 0.10,
    currentPrice: 2640,
    tradeTime: 1000,
    spreadUsd: 0
  });

  // Trail SL into profit (2642) when live price is 2646, raise TP to 2660
  const origRisk = activeBuy.initialRiskPrice;
  const trailed = trades.modifyLevels(activeBuy, { stopLoss: 2642, takeProfit: 2660 }, 2646);
  assert.equal(trailed.stopLoss, 2642);
  assert.equal(trailed.takeProfit, 2660);
  assert.equal(trailed.breakevenMoved, true);
  assert.equal(trailed.initialRiskPrice, origRisk, 'Initial risk distance preserved for accurate R calculation');
  assert.equal(trailed.initialStopLoss, 2635);

  // Reject moving BUY SL above current live price 2646
  assert.throws(() => {
    trades.modifyLevels(activeBuy, { stopLoss: 2648 }, 2646);
  });

  // Pending LIMIT order allows editing Entry, SL, and TP
  const pendingBuy = trades.create({
    bias: 'BUY',
    orderType: 'LIMIT',
    entry: 2630,
    stopLoss: 2625,
    takeProfit: 2645,
    lot: 0.10,
    currentPrice: 2640,
    tradeTime: 1000,
    spreadUsd: 0
  });
  const editedPending = trades.modifyLevels(pendingBuy, { entry: 2632, stopLoss: 2627, takeProfit: 2647 }, 2640);
  assert.equal(editedPending.entry, 2632);
  assert.equal(editedPending.stopLoss, 2627);
  assert.equal(editedPending.takeProfit, 2647);
});

test('AmyReplayEngine supports Intra-Bar M1 stepping on M15 chart with zero future leak', async () => {
  const ctx = createSandbox([
    'app/src/main/assets/apps/academy/trading-practice/assets/js/practice-core.js',
    'app/src/main/assets/apps/academy/trading-practice/assets/js/replay-engine.js'
  ]);
  const core = ctx.AmyPracticeCore;
  const { ReplayController } = ctx.AmyReplayEngine;

  // Build 120 M1 candles (2 hours = eight M15 bars)
  const startTs = 1735689600;
  const m1 = [];
  for (let i = 0; i < 120; i += 1) {
    const open = 2640 + i * 0.5;
    const close = open + 0.5;
    m1.push({ time: startTs + i * 60, open, high: close + 0.2, low: open - 0.1, close });
  }

  const provider = {
    async getTimeline({ timeframe }) {
      const agg = core.aggregateCandles(m1, timeframe);
      return agg.map((c) => c.time);
    },
    async getCandles({ timeframe, cursor }) {
      const cut = m1.filter((c) => c.time <= cursor);
      return {
        candles: core.aggregateCandles(cut, timeframe),
        source: 'Test M1',
        sampleOnly: false
      };
    }
  };

  let lastPayload = null;
  const controller = new ReplayController({
    provider,
    symbol: 'XAUUSD',
    timeframe: 'M15',
    stepTimeframe: 'M1',
    onChange: (p) => { lastPayload = p; }
  });

  // Start at startTs + 30*60 (exact boundary of 3rd M15 bar)
  await controller.start(startTs + 30 * 60);
  assert.equal(lastPayload.isIntraBar, true);
  assert.equal(lastPayload.effectiveStepTimeframe, 'M1');
  const barAt30 = lastPayload.candles[lastPayload.candles.length - 1];
  assert.equal(barAt30.time, startTs + 30 * 60);
  assert.equal(barAt30.close, m1[30].close, 'Forming M15 candle shows ONLY minute 30 close (zero future leak)');

  // Step +1 in M1 mode -> cursor advances 60s, STILL same M15 bucket, close updates to m1[31].close
  await controller.move(1);
  assert.equal(controller.cursor, startTs + 31 * 60);
  const barAt31 = lastPayload.candles[lastPayload.candles.length - 1];
  assert.equal(barAt31.time, startTs + 30 * 60, 'Still inside same forming M15 bar');
  assert.equal(barAt31.close, m1[31].close, 'Forming candle updates progressively to minute 31');
  assert.ok(barAt31.high < m1[44].high, 'Never leaks future minutes of the M15 bar');

  // Switch back to AUTO -> steps full M15 bar (900s)
  await controller.setStepTimeframe('AUTO');
  assert.equal(lastPayload.isIntraBar, false);
  const beforeAuto = controller.cursor;
  await controller.move(1);
  assert.ok(controller.cursor > beforeAuto);
});

test('AmyReplayIndicators: filterVisibleTradeMarkers (zero future leak) and detectTradeEvents (Auto-Pause)', () => {
  const ctx = createSandbox(['app/src/main/assets/apps/academy/trading-practice/assets/js/replay-indicators.js']);
  const ind = ctx.AmyReplayIndicators;

  const trades = [
    { id: 't1', bias: 'BUY', entryStatus: 'ACTIVE', result: 'WIN', tradeTime: 1000, entryActivatedAt: 1000, fillPrice: 2640, closedAt: 2000, exitPrice: 2650, r: 2, pnlUsd: 100, lot: 0.1 },
    { id: 't2', bias: 'SELL', entryStatus: 'ACTIVE', result: 'OPEN', tradeTime: 3000, entryActivatedAt: 3000, fillPrice: 2655, lot: 0.1 },
    { id: 't3', bias: 'BUY', entryStatus: 'PENDING', result: 'OPEN', tradeTime: 1200, entry: 2635, lot: 0.1 }
  ];

  // At cursor = 1500: t1 entry is visible, t1 exit (2000) is HIDDEN (no future leak!), t2 (3000) hidden, pending t3 hidden
  const mAt1500 = ind.filterVisibleTradeMarkers(trades, 1500);
  assert.equal(mAt1500.length, 1);
  assert.equal(mAt1500[0].id, 't1');
  assert.equal(mAt1500[0].closed, false);
  assert.equal(mAt1500[0].exitTime, null);

  // At cursor = 2500: t1 entry + exit visible, t2 still hidden
  const mAt2500 = ind.filterVisibleTradeMarkers(trades, 2500);
  assert.equal(mAt2500.length, 1);
  assert.equal(mAt2500[0].closed, true);
  assert.equal(mAt2500[0].result, 'WIN');
  assert.equal(mAt2500[0].r, 2);

  // detectTradeEvents
  const fillEv = ind.detectTradeEvents({ result: 'OPEN', entryStatus: 'PENDING' }, { result: 'OPEN', entryStatus: 'ACTIVE' });
  assert.equal(fillEv.type, 'FILLED');
  const tpEv = ind.detectTradeEvents({ result: 'OPEN', entryStatus: 'ACTIVE' }, { result: 'WIN', entryStatus: 'ACTIVE' });
  assert.equal(tpEv.type, 'TP');
  const slEv = ind.detectTradeEvents({ result: 'OPEN', entryStatus: 'ACTIVE' }, { result: 'LOSS', entryStatus: 'ACTIVE' });
  assert.equal(slEv.type, 'SL');
  const noneEv = ind.detectTradeEvents({ result: 'OPEN', entryStatus: 'ACTIVE' }, { result: 'OPEN', entryStatus: 'ACTIVE' });
  assert.equal(noneEv, null);
});

test('HTML & JS contract: all TV upgrade DOM hooks exist, Item #5 excluded, zero native dialogs', () => {
  const html = fs.readFileSync('app/src/main/assets/apps/academy/trading-practice/candle-replay.html', 'utf8');
  const requiredNewIds = [
    'replayGrid',
    'replaySplitToggle',
    'toggleOrderPanelBtn',
    'secondaryChartPane',
    'chartSecondary',
    'tfSecondaryBar',
    'stepTfSelect',
    'autoPauseToggle',
    'tvEventToast',
    'tvChartContextMenu',
    'qtSlInput',
    'qtTpInput',
    'historyDrawer'
  ];
  for (const id of requiredNewIds) {
    assert.ok(html.includes(`id="${id}"`), `Missing DOM id="${id}" in candle-replay.html`);
  }
  assert.ok(html.includes('data-order-type="STOP"'), 'Missing STOP order button in Order Ticket');

  // Verify Item #5 strictly excluded (no RSI/ATR/Volume sub-panes or ICT NextGen overlay checkboxes)
  assert.equal(/data-indicator="(rsi|atr|volume|fvg|ob|bos)"/i.test(html), false, 'Item #5 indicators must NOT be added');

  // Verify zero native browser dialogs across upgraded JS files
  const files = [
    'app/src/main/assets/apps/academy/trading-practice/assets/js/practice-core.js',
    'app/src/main/assets/apps/academy/trading-practice/assets/js/replay-indicators.js',
    'app/src/main/assets/apps/academy/trading-practice/assets/js/trade-engine.js',
    'app/src/main/assets/apps/academy/trading-practice/assets/js/data-provider.js',
    'app/src/main/assets/apps/academy/trading-practice/assets/js/replay-engine.js',
    'app/src/main/assets/apps/academy/trading-practice/assets/js/chart-engine.js',
    'app/src/main/assets/apps/academy/trading-practice/assets/js/candle-replay.js'
  ];
  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    assert.equal(/\b(window\.)?(alert|confirm|prompt)\s*\(/.test(src), false, `Disallowed native dialog in ${file}`);
  }
});

test('AmyReplayEngine: M15 play -> pause -> switch M5 & M1 -> play advances lower-TF bars monotonically with non-empty candles', async () => {
  const ctx = createSandbox([
    'app/src/main/assets/apps/academy/trading-practice/assets/js/practice-core.js',
    'app/src/main/assets/apps/academy/trading-practice/assets/js/replay-engine.js'
  ]);
  const core = ctx.AmyPracticeCore;
  const { ReplayController } = ctx.AmyReplayEngine;

  // Build 1,800 M1 candles (30 hours = 120 M15 bars, 360 M5 bars)
  const startTs = 1735754400;
  const m1 = [];
  for (let i = 0; i < 1800; i += 1) {
    const open = 2640 + Math.sin(i / 15) * 4;
    const close = open + ((i % 2 === 0) ? 0.35 : -0.2);
    m1.push({
      time: startTs + i * 60,
      open,
      high: Math.max(open, close) + 0.25,
      low: Math.min(open, close) - 0.25,
      close
    });
  }

  const provider = {
    async getTimeline({ timeframe }) {
      const agg = core.aggregateCandles(m1, timeframe, { sourceTimeframe: 'M1', trustedSeries: true });
      return agg.map((c) => (c.lastSourceTime == null ? c.time : c.lastSourceTime));
    },
    async getCandles({ timeframe, cursor }) {
      const candles = core.visibleCandles(m1, cursor, timeframe, 'M1', { trustedSeries: true });
      return { sourceId: 'test:M1', source: 'Test M1', sampleOnly: false, candles };
    }
  };

  let lastPayload = null;
  const rc = new ReplayController({
    provider,
    symbol: 'XAUUSD',
    timeframe: 'M15',
    speedMs: 120,
    onChange(payload) { lastPayload = payload; }
  });

  // 1. Start on M15 and play 2 bars
  await rc.start();
  const initialM15Cursor = rc.cursor;
  assert.equal(lastPayload.timeframe, 'M15');
  assert.equal(lastPayload.candles.length, 81);

  rc.play();
  await new Promise((r) => setTimeout(r, 260));
  rc.pause();
  assert.ok(rc.cursor > initialM15Cursor, 'M15 playback must advance cursor');
  const pausedM15Cursor = rc.cursor;

  // 2. Switch to M5 -> keeps cursor continuity, then Play advances M5 bars!
  await rc.setTimeframe('M5');
  assert.equal(rc.timeframe, 'M5');
  assert.equal(rc.cursor, pausedM15Cursor, 'Switching M15 -> M5 preserves active timestamp');
  assert.ok(lastPayload.candles.length > 240, 'M5 returns non-empty visible history up to cursor');
  const m5CountBefore = lastPayload.candles.length;

  rc.play();
  await new Promise((r) => setTimeout(r, 260));
  rc.pause();
  assert.ok(rc.cursor > pausedM15Cursor, 'M5 Play after pause must advance cursor');
  assert.ok(lastPayload.candles.length > m5CountBefore, 'M5 Play must append new M5 candles');
  const pausedM5Cursor = rc.cursor;

  // 3. Switch to M1 -> keeps cursor continuity, returns non-empty M1 candles, then Play advances M1 bars!
  await rc.setTimeframe('M1');
  assert.equal(rc.timeframe, 'M1');
  assert.equal(rc.cursor, pausedM5Cursor, 'Switching M5 -> M1 preserves active timestamp');
  assert.ok(lastPayload.candles.length > 1200, 'M1 returns non-empty visible history up to cursor');
  const m1CountBefore = lastPayload.candles.length;

  rc.play();
  await new Promise((r) => setTimeout(r, 260));
  rc.pause();
  assert.ok(rc.cursor > pausedM5Cursor, 'M1 Play after pause must advance cursor');
  assert.ok(lastPayload.candles.length > m1CountBefore, 'M1 Play must append new M1 candles');

  rc.destroy();
});

test('AmyReplayEngine.setTimeframe is transactional when target TF is unavailable on source pack', async () => {
  const ctx = createSandbox([
    'app/src/main/assets/apps/academy/trading-practice/assets/js/practice-core.js',
    'app/src/main/assets/apps/academy/trading-practice/assets/js/replay-engine.js'
  ]);
  const { ReplayController } = ctx.AmyReplayEngine;

  const provider = {
    async getTimeline({ timeframe }) {
      if (timeframe === 'M1') throw new Error('Pack M15 tidak dapat dipakai untuk M1.');
      return [1000, 1900, 2800, 3700];
    },
    async getCandles({ cursor }) {
      return {
        sourceId: 'pack:m15-only',
        source: 'M15 Pack',
        sampleOnly: false,
        candles: [1000, 1900, 2800, 3700].filter((t) => t <= cursor).map((t) => ({
          time: t, open: 2650, high: 2655, low: 2648, close: 2652
        }))
      };
    }
  };

  const rc = new ReplayController({ provider, timeframe: 'M15' });
  await rc.start(1900);
  assert.equal(rc.timeframe, 'M15');

  await assert.rejects(() => rc.setTimeframe('M1'), /tidak dapat dipakai untuk M1/i);
  assert.equal(rc.timeframe, 'M15', 'Failed switch must NOT corrupt controller.timeframe');
  assert.equal(rc.cursor, 1900, 'Failed switch must preserve cursor');

  const moved = await rc.move(1);
  assert.equal(moved.cursor, 2800, 'Controller continues advancing cleanly on M15 after rejected M1 switch');
});

test('AmyCandleChart viewport framing helpers anchor M1/M5 cleanly around cursor and prevent blank ranges', () => {
  const ctx = createSandbox(['app/src/main/assets/apps/academy/trading-practice/assets/js/chart-engine.js']);
  const { computeCursorVisibleRange, guardVisibleLogicalRange } = ctx.AmyCandleChart;

  // Large M1 dataset (15,000 bars) on mobile (preferred ~50 bars) -> focuses last 50 bars with right margin, never crushes 15,000 bars
  const m1Range = Object.assign({}, computeCursorVisibleRange(15000, 50, 5));
  assert.deepEqual(m1Range, { from: 14954, to: 15004 });
  assert.equal(m1Range.to - m1Range.from, 50);

  // Small initial M15 dataset (40 bars <= preferred 60) -> shows all bars from -1 to 39 + 5
  const smallRange = Object.assign({}, computeCursorVisibleRange(40, 60, 5));
  assert.deepEqual(smallRange, { from: -1, to: 44 });

  // Guard recovers when old M1 range (from: 1200, to: 1260) is applied to 80-bar M15 series (would be blank!)
  const recovered = Object.assign({}, guardVisibleLogicalRange({ from: 1200, to: 1260 }, 1260, 80, false, 60, 5));
  assert.deepEqual(recovered, { from: 24, to: 84 });

  // Guard recovers crushed over-zoomed-out range (span 1500 on 5000 M1 bars)
  const uncrushed = Object.assign({}, guardVisibleLogicalRange({ from: 3500, to: 5000 }, 5000, 5000, true, 55, 5));
  assert.deepEqual(uncrushed, { from: 4949, to: 5004 });

  // Guard preserves normal manual panned range when followReplay is false and candles are still on screen
  const kept = Object.assign({}, guardVisibleLogicalRange({ from: 100, to: 160 }, 300, 300, false, 60, 5));
  assert.deepEqual(kept, { from: 100, to: 160 });
});

test('AmyPracticeCore.findNextKillzoneCursor aligns NY Killzone start at 07:00 NY (DST-aware)', () => {
  const ctx = createSandbox(['app/src/main/assets/apps/academy/trading-practice/assets/js/practice-core.js']);
  const core = ctx.AmyPracticeCore;

  // Winter EST (Jan 15 2025, UTC-5): 06:00 NY = 11:00 UTC, 07:00 NY = 12:00 UTC, 08:00 NY = 13:00 UTC
  const est0600 = Date.UTC(2025, 0, 15, 11, 0) / 1000;
  const est0700 = Date.UTC(2025, 0, 15, 12, 0) / 1000;
  const est0800 = Date.UTC(2025, 0, 15, 13, 0) / 1000;
  assert.equal(core.classifyIctSession(est0700), 'New York');
  assert.equal(core.findNextKillzoneCursor([est0600, est0700, est0800], est0600, 'New York'), est0700);

  // Summer EDT (Jul 15 2025, UTC-4): 06:00 NY = 10:00 UTC, 07:00 NY = 11:00 UTC, 08:00 NY = 12:00 UTC
  const edt0600 = Date.UTC(2025, 6, 15, 10, 0) / 1000;
  const edt0700 = Date.UTC(2025, 6, 15, 11, 0) / 1000;
  const edt0800 = Date.UTC(2025, 6, 15, 12, 0) / 1000;
  assert.equal(core.classifyIctSession(edt0700), 'New York');
  assert.equal(core.findNextKillzoneCursor([edt0600, edt0700, edt0800], edt0600, 'NY'), edt0700);
});


test('Jump to Killzone skips the observed June 5 2023 missing NY window', () => {
  const ctx = createSandbox(['app/src/main/assets/apps/academy/trading-practice/assets/js/practice-core.js']);
  const core = ctx.AmyPracticeCore;
  // Relevant real M15 timestamp excerpt from the June 2023 archive; import clock
  // values are interpreted as UTC, exactly as the application currently does.
  const timeline = [
    '2023-06-05T10:45:00Z', // NY 06:45: before the killzone
    '2023-06-05T14:00:00Z', // NY 10:00: London Close, must not select
    '2023-06-05T14:15:00Z',
    '2023-06-06T11:00:00Z', // NY 07:00: first qualifying timestamp
    '2023-06-06T11:15:00Z'
  ].map(t => Date.parse(t) / 1000);
  assert.equal(core.classifyIctSession(timeline[1]), 'London Close');
  assert.equal(core.findNextKillzoneCursor(timeline, timeline[0], 'New York'), timeline[3]);
  assert.equal(core.findNextKillzoneCursor(timeline.slice(0, 3), timeline[0], 'NY'), null);
});

test('Jump to Killzone uses half-open London/NY hours in EST and EDT, preserving the last minute', () => {
  const ctx = createSandbox(['app/src/main/assets/apps/academy/trading-practice/assets/js/practice-core.js']);
  const core = ctx.AmyPracticeCore;
  for (const [seasonDate, utcOffset] of [['2025-01-15', 5], ['2025-07-15', 4]]) {
    const day = Date.parse(seasonDate + 'T00:00:00Z') / 1000;
    const ny = (hour, minute = 0, offset = 0) => day + offset * 86400 + (hour + utcOffset) * 3600 + minute * 60;
    for (const [target, start, end] of [['London', 2, 5], ['NY', 7, 10]]) {
      const before = ny(start - 1, 59);
      const first = ny(start);
      const last = ny(end - 1, 59);
      const boundary = ny(end);
      const after = ny(end, 15);
      const tomorrow = ny(start, 0, 1);
      const msg = seasonDate + ' ' + target;
      assert.equal(core.findNextKillzoneCursor([before, first, last, boundary], before, target), first, msg);
      assert.equal(core.findNextKillzoneCursor([before, last, boundary, after], before, target), last, msg);
      assert.equal(core.findNextKillzoneCursor([before, boundary, after, tomorrow], before, target), tomorrow, msg);
      assert.equal(core.findNextKillzoneCursor([first, last, boundary, after, tomorrow], first, target), tomorrow, msg);
      assert.equal(core.findNextKillzoneCursor([before, boundary, after], before, target), null, msg);
    }
  }
});

test('Jump to Asia keeps 23:59 NY eligible, excludes midnight and skips the current active window', () => {
  const ctx = createSandbox(['app/src/main/assets/apps/academy/trading-practice/assets/js/practice-core.js']);
  const core = ctx.AmyPracticeCore;
  const timeline = [
    '2025-07-15T23:59:00Z', // 19:59 NY
    '2025-07-16T00:00:00Z', // 20:00 NY
    '2025-07-16T03:59:00Z', // 23:59 NY
    '2025-07-16T04:00:00Z', // 00:00 NY
    '2025-07-17T00:00:00Z'  // next Asia opening
  ].map(t => Date.parse(t) / 1000);
  assert.equal(core.findNextKillzoneCursor(timeline, timeline[0], 'Asia'), timeline[1]);
  assert.equal(core.findNextKillzoneCursor(timeline.filter(t => t !== timeline[1]), timeline[0], 'Asia'), timeline[2]);
  assert.equal(core.findNextKillzoneCursor(timeline, timeline[1], 'Asia'), timeline[4]);
  assert.equal(core.findNextKillzoneCursor([timeline[0], timeline[3]], timeline[0], 'Asia'), null);
  assert.equal(core.findNextKillzoneCursor([], timeline[0], 'Asia'), null);
});

test('ReplayController Killzone jump and seek use the same intrabar timeline', async () => {
  const ctx = createSandbox([
    'app/src/main/assets/apps/academy/trading-practice/assets/js/practice-core.js',
    'app/src/main/assets/apps/academy/trading-practice/assets/js/replay-engine.js'
  ]);
  const core = ctx.AmyPracticeCore;
  const { ReplayController } = ctx.AmyReplayEngine;
  const ts = value => Date.parse(value) / 1000;
  // In EDT, New York Killzone on July 15 runs 11:00–14:00 UTC.
  const start = ts('2025-07-15T08:00:00Z');
  const before = ts('2025-07-15T10:59:00Z');
  const open = ts('2025-07-15T11:00:00Z');
  const coarseOpen = ts('2025-07-15T12:00:00Z');
  const closed = ts('2025-07-15T14:15:00Z');
  const nextOpen = ts('2025-07-16T11:00:00Z');

  for (const [timeline, expected] of [
    [[start, before, open, coarseOpen, closed], open],
    // A coarse 12:00 bucket exists, but its first source candle is outside the
    // killzone (14:15). The jump must skip it and select the next valid M1 step.
    [[start, before, closed, nextOpen, ts('2025-07-16T12:00:00Z')], nextOpen]
  ]) {
    const m1 = timeline.map((time, i) => ({
      time, open: 2000 + i, high: 2002 + i, low: 1999 + i, close: 2001 + i
    }));
    const provider = {
      async getTimeline({ timeframe }) {
        return core.aggregateCandles(m1, timeframe, { sourceTimeframe: 'M1' }).map(c => c.time);
      },
      async getCandles({ timeframe, cursor }) {
        return {
          sourceId: 'historical-M1',
          candles: core.visibleCandles(m1, cursor, timeframe, 'M1')
        };
      }
    };
    const controller = new ReplayController({ provider, timeframe: 'H4', stepTimeframe: 'M1' });
    await controller.start(before);
    assert.ok(controller.timeline.includes(coarseOpen));
    assert.equal(controller.activeTimeline().includes(open), expected === open);
    const jumped = await controller.jumpToKillzone('NY');
    assert.equal(jumped.cursor, expected);
    assert.equal(jumped.effectiveStepTimeframe, 'M1');
    assert.equal(core.classifyIctSession(jumped.cursor), 'New York');
    assert.equal(controller.cursor, expected);
    assert.ok(jumped.candles.every(c => c.time <= expected && (c.lastSourceTime ?? c.time) <= expected));
  }
});
