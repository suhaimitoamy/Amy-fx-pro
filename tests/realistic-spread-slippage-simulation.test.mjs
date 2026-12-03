import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const tradeEngineSource = readFileSync('app/src/main/assets/apps/academy/trading-practice/assets/js/trade-engine.js', 'utf8');

function setupEngine() {
  const context = {
    console,
    AmyPracticeCore: {
      finite: v => Number.isFinite(Number(v)) ? Number(v) : null,
      normalizeCandles: list => Array.isArray(list) ? list : []
    },
    AmyPracticeStorage: {
      identifier: prefix => `${prefix}-${Date.now()}`
    }
  };
  context.window = context;
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(tradeEngineSource, context);
  return context.AmyPracticeTrades;
}

test('Item 2.40: calculateExecutionFriction dynamically adjusts spread and slippage', () => {
  const engine = setupEngine();

  // Calm bar (range = 2.0) -> baseline spread 2.0 pips ($0.20), micro-slippage 0.5 pips ($0.05)
  const calmCandle = { high: 2652, low: 2650 };
  const calmBuy = engine.calculateExecutionFriction('BUY', 2650.00, calmCandle, { isMarket: true });
  assert.equal(calmBuy.spreadPips, 2.0);
  assert.equal(calmBuy.slippagePips, 0.5);
  // ASK fill: 2650.00 + (0.20 / 2) + 0.05 = 2650.15
  assert.equal(calmBuy.fillPrice, 2650.15);
  assert.equal(calmBuy.frictionCost, 0.15);

  // Volatile bar (range = 7.0) -> widened spread 4.5 pips ($0.45), spike slippage 1.5 pips ($0.15)
  const volatileCandle = { high: 2657, low: 2650 };
  const volatileBuy = engine.calculateExecutionFriction('BUY', 2650.00, volatileCandle, { isMarket: true });
  assert.equal(volatileBuy.spreadPips, 4.5);
  assert.equal(volatileBuy.slippagePips, 1.5);
  // ASK fill: 2650.00 + (0.45 / 2) + 0.15 = 2650.38 (rounded)
  assert.equal(volatileBuy.fillPrice, 2650.38);

  // SELL execution fills at BID
  const calmSell = engine.calculateExecutionFriction('SELL', 2650.00, calmCandle, { isMarket: true });
  // BID fill: 2650.00 - (0.20 / 2) - 0.05 = 2649.85
  assert.equal(calmSell.fillPrice, 2649.85);
});

test('Item 2.40: trade-engine records realistic fillPrice and adjusted realized R', () => {
  const engine = setupEngine();

  // BUY market trade placed at 2650.00, SL 2640.00 (Risk planned = 10.0), TP 2670.00 (Reward planned = 20.0 -> plannedR = 2.0)
  const order = engine.create({
    bias: 'BUY',
    entry: 2650.00,
    stopLoss: 2640.00,
    takeProfit: 2670.00,
    tradeTime: 1000,
    currentPrice: 2650.00,
    orderType: 'MARKET',
    currentCandle: { high: 2652, low: 2650 }
  });

  // Verify fillPrice reflects ASK execution (2650.15)
  assert.equal(order.fillPrice, 2650.15);
  assert.equal(order.spreadPips, 2.0);
  assert.equal(order.slippagePips, 0.5);

  // Target hit on candle 2
  const nextBar = { time: 1060, open: 2655, high: 2671, low: 2652, close: 2670 };
  const evaluated = engine.evaluate(order, [nextBar]);

  assert.equal(evaluated.result, 'WIN');
  // Realized R: Risk = 2650.15 - 2640.00 = 10.15. Reward = 2670.00 - 2650.15 = 19.85.
  // 19.85 / 10.15 = 1.96 R (realistic, slightly lower than idealized 2.0 R due to spread & slippage!)
  assert.equal(evaluated.r, 1.96);
});

test('Bid/Ask spread is stored on LIMIT/STOP/MARKET and enforced on triggers and SL/TP exits', () => {
  const engine = setupEngine();

  // 1. BUY LIMIT stores spreadUsd/spreadPoints and triggers on Ask (low + spreadPoints <= entry), exits on Bid
  const buyLimit = engine.create({
    bias: 'BUY',
    orderType: 'LIMIT',
    entry: 2650.00,
    stopLoss: 2645.00,
    takeProfit: 2660.00,
    tradeTime: 1000,
    currentPrice: 2655.00,
    spreadUsd: 0.34
  });
  assert.equal(buyLimit.spreadUsd, 0.34);
  assert.equal(buyLimit.spreadPoints, 0.34);
  assert.equal(buyLimit.spreadPips, 3.4);

  // Bid low 2649.80 -> Ask low = 2650.14 > 2650.00 -> must NOT fill yet
  const nearMiss = { time: 1060, open: 2653.00, high: 2654.00, low: 2649.80, close: 2652.00 };
  const waitEval = engine.evaluate(buyLimit, [nearMiss]);
  assert.equal(waitEval.entryStatus, 'WAITING_FILL');

  // Bid low 2649.66 -> Ask low = 2650.00 <= 2650.00 -> fills at entry 2650.00
  const askFillBar = { time: 1120, open: 2652.00, high: 2652.50, low: 2649.66, close: 2651.50 };
  const filledBuy = engine.evaluate(buyLimit, [nearMiss, askFillBar]);
  assert.equal(filledBuy.entryStatus, 'ACTIVE');
  assert.equal(filledBuy.fillPrice, 2650.00);

  // BUY TP exits on Bid (high >= 2660.00)
  const tpBar = { time: 1180, open: 2651.50, high: 2660.00, low: 2651.00, close: 2659.50 };
  const wonBuy = engine.evaluate(filledBuy, [nearMiss, askFillBar, tpBar]);
  assert.equal(wonBuy.result, 'WIN');
  assert.equal(wonBuy.exitPrice, 2660.00);

  // 2. BUY STOP stores spreadUsd/spreadPoints and triggers on Ask (high + spreadPoints >= entry)
  const buyStop = engine.create({
    bias: 'BUY',
    orderType: 'STOP',
    entry: 2655.00,
    stopLoss: 2650.00,
    takeProfit: 2665.00,
    tradeTime: 1000,
    currentPrice: 2652.00,
    spreadUsd: 0.30
  });
  assert.equal(buyStop.spreadUsd, 0.30);
  assert.equal(buyStop.spreadPoints, 0.30);

  // Bid high 2654.75 -> Ask high = 2655.05 >= 2655.00 -> triggers BUY STOP
  const stopTriggerBar = { time: 1060, open: 2652.00, high: 2654.75, low: 2651.50, close: 2654.50 };
  const activeStop = engine.evaluate(buyStop, [stopTriggerBar]);
  assert.equal(activeStop.entryStatus, 'ACTIVE');
  assert.equal(activeStop.fillPrice, 2655.00);

  // 3. SELL LIMIT triggers on Bid, but SL & TP exit on Ask (candle + spreadPoints)
  const sellLimit = engine.create({
    bias: 'SELL',
    orderType: 'LIMIT',
    entry: 2660.00,
    stopLoss: 2665.00,
    takeProfit: 2650.00,
    tradeTime: 1000,
    currentPrice: 2655.00,
    spreadUsd: 0.34
  });
  assert.equal(sellLimit.spreadUsd, 0.34);
  assert.equal(sellLimit.spreadPoints, 0.34);

  // Bid high reaches 2660.00 -> fills SELL LIMIT at 2660.00
  const sellFillBar = { time: 1060, open: 2656.00, high: 2660.00, low: 2655.50, close: 2658.00 };
  // Bid low 2650.00 -> Ask low = 2650.34 > 2650.00 -> TP NOT hit yet!
  const sellTpMissBar = { time: 1120, open: 2658.00, high: 2659.00, low: 2650.00, close: 2651.00 };
  const stillOpenSell = engine.evaluate(sellLimit, [sellFillBar, sellTpMissBar]);
  assert.equal(stillOpenSell.entryStatus, 'ACTIVE');
  assert.equal(stillOpenSell.result, 'OPEN');

  // Bid high 2664.70 -> Ask high = 2665.04 >= 2665.00 -> SL hit on Ask!
  const sellSlBar = { time: 1180, open: 2655.00, high: 2664.70, low: 2654.50, close: 2664.00 };
  const lostSell = engine.evaluate(sellLimit, [sellFillBar, sellTpMissBar, sellSlBar]);
  assert.equal(lostSell.result, 'LOSS');
  assert.equal(lostSell.exitPrice, 2665.00);
});
