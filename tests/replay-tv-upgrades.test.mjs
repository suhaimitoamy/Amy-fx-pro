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
