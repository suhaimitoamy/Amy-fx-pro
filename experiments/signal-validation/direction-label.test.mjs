import test from 'node:test';
import assert from 'node:assert/strict';
import { directionLabel, priorRange } from './direction-label.mjs';

const t = 1_800_000_000;
const candle = (time, high = 100.5, low = 99.5) => ({ time, open: 100, close: 100, high, low });
const horizon = () => Array.from({length: 15}, (_, i) => candle(t + i * 60));
const evaluate = m1 => directionLabel({ decisionTime: t, decisionClose: 100, distance: 1, m1 });

test('up then down: first hit wins, inclusive boundary', () => {
  const b = horizon(); b[2].high = 101; b[8].low = 99;
  assert.deepEqual(evaluate(b), {outcome:'UP',hitOpenTime:t+120,upper:101,lower:99});
});
test('down then up: first hit wins', () => {
  const b = horizon(); b[0].low = 99; b[4].high = 102;
  assert.equal(evaluate(b).outcome, 'DOWN');
});
test('same-minute crossing of both boundaries is ambiguous', () => {
  const b = horizon(); b[6].low = 99; b[6].high = 101;
  assert.equal(evaluate(b).outcome, 'AMBIGUOUS');
});
test('no hit, later or earlier bars do not revise result', () => {
  const b = horizon();
  assert.equal(evaluate(b).outcome, 'TIMEOUT');
  assert.deepEqual(evaluate([candle(t-60,200,1),...b,candle(t+900,200,1)]), evaluate(b));
});
test('last minute included; horizon end excluded', () => {
  const b = horizon(); b[14].high = 101;
  assert.equal(evaluate(b).hitOpenTime,t+840);
});
test('gap is invalid even if earlier bar hit; duplicate or out of order is invalid', () => {
  const b = horizon(); b[0].high = 101;
  assert.equal(evaluate(b.filter((_,i)=>i!==12)).outcome,'INVALID');
  assert.equal(evaluate([...b,b[12]]).outcome,'INVALID');
  [b[1],b[2]]=[b[2],b[1]]; assert.equal(evaluate(b).outcome,'INVALID');
});
test('bad OHLC or nonpositive distance is invalid', () => {
  const b=horizon(); b[0].high=98;
  assert.equal(evaluate(b).outcome,'INVALID');
  assert.equal(directionLabel({decisionTime:t,decisionClose:100,distance:0,m1:horizon()}).outcome,'INVALID');
});
test('reference range uses exactly fourteen previous M5s, never decision or future candle', () => {
  const b=Array.from({length:14},(_,i)=>candle(t-4500+i*300));
  assert.equal(priorRange(b,t),1);
  assert.equal(priorRange([...b,candle(t-300,300,1),candle(t,300,1)],t),1);
  assert.equal(priorRange(b.slice(1),t),null);
  assert.equal(priorRange([...b,b[0]],t),null);
});

test('six-decimal fixed price units preserve exact hit without accepting a near miss', () => {
  const bars = Array.from({length: 15}, (_, i) => ({time:t+i*60,open:2700.001,close:2700.001,high:2700.101999,low:2700}));
  const label = () => directionLabel({decisionTime:t,decisionClose:2700.001,distance:0.101,m1:bars});
  assert.equal(label().outcome,'TIMEOUT');
  bars[2].high=2700.102;
  assert.equal(label().outcome,'UP');
  assert.equal(label().upper,2700.102);
  bars[2].high=2700.101999;
  bars[3].low=2699.900;
  assert.equal(label().outcome,'DOWN');
  assert.equal(label().lower,2699.9);
});
