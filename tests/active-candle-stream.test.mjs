import {isGoldHoliday} from '../app/src/main/assets/apps/shared/market-time.js';
import {nextLiveBar} from '../app/src/main/assets/apps/mapping/js/ict-workspace/live-bar.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const read = f => readFileSync('app/src/main/assets/' + f, 'utf8');

test('chart-view updateActiveCandle tracks live price ticks into forming bar and resets on draw', () => {
  const updates = [];
  const setDatas = [];
  const chart = {
    applyOptions() {},
    addCandlestickSeries: () => ({
      setData: v => setDatas.push(v),
      update: v => updates.push({ ...v }),
      createPriceLine: () => ({}),
      removePriceLine: () => {}
    }),
    timeScale: () => ({ fitContent() {}, rightOffset: 0 }),
    priceScale: () => ({ applyOptions() {} }),
    remove() {}
  };

  const context = {isGoldHoliday,
    window: {
      LightweightCharts: { createChart: () => chart },
      addEventListener() {},
      removeEventListener() {}
    },
    document: {
      documentElement: { dataset: { amyfxTheme: 'light' } }
    },
    createIctCanvas: () => ({ update() {}, invalidate() {}, destroy() {} }),
    nextLiveBar:(prev,price,stamp,period,last,seed)=>nextLiveBar(prev,price,stamp,period,last,seed,stamp),
    Date
  };

  const source = read('apps/mapping/js/ict-workspace/chart-view.js')
    .replace(/^import .*;\n/gm, '')
    .replace(/export function/g, 'function')
    .replace(/export const/g, 'const');
  vm.runInNewContext(source, context);

  const view = context.createPriceChart({});

  // 1. Initial draw with closed candle at 14:00 (M15 duration = 900s)
  const initialClosedTime = Date.parse('2026-10-19T14:00:00Z')/1000; // Mon Oct 19 2026 14:00:00 GMT
  const candles = [
    { time: initialClosedTime - 900, open: 4170, high: 4175, low: 4168, close: 4172 },
    { time: initialClosedTime, open: 4172, high: 4178, low: 4171, close: 4175 }
  ];

  view.draw({ tf: 'M15', candles, plan: null });
  assert.equal(setDatas.length, 1);
  assert.equal(updates.length, 0);

  // A late tick inside the already closed bar cannot fabricate a future bar.
  view.updateActiveCandle(4177.50, (initialClosedTime + 300)*1000);
  assert.equal(updates.length, 0);
  const tickTimeMs = (initialClosedTime + 900) * 1000;
  view.updateActiveCandle(4177.50, tickTimeMs);

  assert.equal(updates.length, 1);
  const bar1 = updates[0];
  assert.equal(bar1.time, initialClosedTime + 900); // 14:15
  assert.equal(bar1.open, 4177.50); // First tick after a gap
  assert.equal(bar1.high, 4177.50);
  assert.equal(bar1.low, 4177.50);
  assert.equal(bar1.close, 4177.50);

  // 3. Higher price tick arrives at 14:16 -> High expands
  view.updateActiveCandle(4182.00, tickTimeMs + 60000);
  assert.equal(updates.length, 2);
  const bar2 = updates[1];
  assert.equal(bar2.high, 4182.00);
  assert.equal(bar2.close, 4182.00);

  // 4. Lower price tick arrives at 14:17 -> Low expands
  view.updateActiveCandle(4173.00, tickTimeMs + 120000);
  assert.equal(updates.length, 3);
  const bar3 = updates[2];
  assert.equal(bar3.high, 4182.00);
  assert.equal(bar3.low, 4173.00);
  assert.equal(bar3.close, 4173.00);

  // 5. Next candle closed and officially confirmed via draw()
  const nextClosedCandles = [
    ...candles,
    { time: initialClosedTime + 900, open: 4175, high: 4182, low: 4173, close: 4180 }
  ];
  view.draw({ tf: 'M15', candles: nextClosedCandles, plan: null });
  assert.equal(setDatas.length, 2);

  // 6. After draw(), new active bar starts for the subsequent period
  const newTickTimeMs = (initialClosedTime + 1800) * 1000; // 14:30
  view.updateActiveCandle(4181.50, newTickTimeMs);
  assert.equal(updates.length, 4);
  const bar4 = updates[3];
  assert.equal(bar4.time, initialClosedTime + 1800); // 14:30 bucket
  assert.equal(bar4.open, 4181.50); // First tick of the new bucket
  assert.equal(bar4.close, 4181.50);
});

test('chart-view updateActiveCandle suppresses active candle synthesis during weekend closure', () => {
  const updates = [];
  const chart = {
    applyOptions() {},
    addCandlestickSeries: () => ({
      setData() {},
      update: v => updates.push({ ...v }),
      createPriceLine: () => ({}),
      removePriceLine: () => {}
    }),
    timeScale: () => ({ fitContent() {} }),
    priceScale: () => ({ applyOptions() {} }),
    remove() {}
  };

  const context = {isGoldHoliday,
    window: { LightweightCharts: { createChart: () => chart }, addEventListener() {}, removeEventListener() {} },
    document: { documentElement: { dataset: {} } },
    createIctCanvas: () => ({ update() {}, invalidate() {}, destroy() {} }),
    nextLiveBar:(prev,price,stamp,period,last,seed)=>nextLiveBar(prev,price,stamp,period,last,seed,stamp),
    Date
  };

  const source = read('apps/mapping/js/ict-workspace/chart-view.js')
    .replace(/^import .*;\n/gm, '')
    .replace(/export function/g, 'function')
    .replace(/export const/g, 'const');
  vm.runInNewContext(source, context);

  const view = context.createPriceChart({});
  view.draw({
    tf: 'M15',
    candles: [{ time: 1000, open: 4170, high: 4175, low: 4168, close: 4172 }]
  });

  // Saturday 12:00 NY (Weekend Closure) -> 1792252800
  // Sat Oct 17 2026 16:00:00 UTC = Sat 12:00 EDT
  const saturdayTimestampMs = 1792252800 * 1000;
  view.updateActiveCandle(4175.00, saturdayTimestampMs);

  assert.equal(updates.length, 0, 'Must not synthesize or update active candle on weekend');
});

test('chart-view rejects live samples in the Christmas closure and accepts the next open session', () => {
  const updates=[];
  const chart={applyOptions(){},addCandlestickSeries:()=>({setData(){},update:v=>updates.push({...v}),createPriceLine:()=>({}),removePriceLine(){}}),timeScale:()=>({fitContent(){}}),priceScale:()=>({applyOptions(){}}),remove(){}};
  const context={isGoldHoliday,window:{LightweightCharts:{createChart:()=>chart},addEventListener(){},removeEventListener(){}},document:{documentElement:{dataset:{}}},createIctCanvas:()=>({update(){},invalidate(){},destroy(){}}),nextLiveBar:(prev,price,stamp,period,last,seed)=>nextLiveBar(prev,price,stamp,period,last,seed,stamp),Date};
  vm.runInNewContext(read('apps/mapping/js/ict-workspace/chart-view.js').replace(/^import .*;\n/gm,'').replace(/export function/g,'function').replace(/export const/g,'const'),context);
  const view=context.createPriceChart({});
  view.draw({tf:'M15',candles:[{time:Date.parse('2026-12-24T18:30Z')/1000,open:100,high:102,low:99,close:101}]});
  view.updateActiveCandle(105,Date.parse('2026-12-24T18:45Z'));
  view.updateActiveCandle(106,Date.parse('2026-12-25T12:00Z'));
  assert.equal(updates.length,0);
  view.updateActiveCandle(107,Date.parse('2026-12-27T22:00Z'));
  assert.equal(updates.length,1);assert.equal(updates[0].time,Date.parse('2026-12-27T22:00Z')/1000);
});
