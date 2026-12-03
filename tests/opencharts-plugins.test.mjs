import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

await import('../app/src/main/assets/apps/shared/opencharts-plugins.js');
const Plugins = globalThis.AmyOpenChartsPlugins;

test('hitTestDrawings detects zone corners, edges, body, horizontal lines, trendlines, and target100 TP/SL', () => {
  const entries = [
    { id: 'zone-1', type: 'zone', x1: 100, y1: 100, x2: 200, y2: 180 },
    { id: 'line-1', type: 'line', y1: 240 },
    { id: 'trend-1', type: 'trendline', x1: 50, y1: 300, x2: 150, y2: 350 },
    { id: 't100-1', type: 'target100', x1: 260, x2: 405, yEntry: 200, yTp: 130, ySl: 235 }
  ];

  const cornerHit = Plugins.hitTestDrawings(entries, { x: 101, y: 102 }, 1);
  assert.equal(cornerHit?.id, 'zone-1');
  assert.equal(cornerHit?.region.kind, 'handle');

  const edgeHit = Plugins.hitTestDrawings(entries, { x: 150, y: 101 }, 1);
  assert.equal(edgeHit?.id, 'zone-1');
  assert.equal(edgeHit?.region.cursor, 'ns-resize');

  const bodyHit = Plugins.hitTestDrawings(entries, { x: 150, y: 140 }, 1);
  assert.equal(bodyHit?.id, 'zone-1');
  assert.equal(bodyHit?.region.kind, 'body');

  const lineHit = Plugins.hitTestDrawings(entries, { x: 80, y: 244 }, 1);
  assert.equal(lineHit?.id, 'line-1');

  const trendHit = Plugins.hitTestDrawings(entries, { x: 100, y: 326 }, 1);
  assert.equal(trendHit?.id, 'trend-1');
  assert.equal(trendHit?.region.kind, 'body');

  const tpHit = Plugins.hitTestDrawings(entries, { x: 330, y: 132 }, 1);
  assert.equal(tpHit?.id, 't100-1');
  assert.equal(tpHit?.region.field, 'tp');
});

test('detectLineAlertCrossings detects horizontal and sloped trendline crossings with cooldown', () => {
  const fired = new Map();
  const drawings = [
    { id: 'h1', type: 'horizontal', price: 2650.0, alertEnabled: true },
    { id: 't1', type: 'trendline', time: 1000, price: 2640.0, time2: 2000, price2: 2660.0, alertEnabled: true },
    { id: 'off', type: 'horizontal', price: 2650.0, alertEnabled: false }
  ];

  // At t=1500, trendline price is 2650.0; price moves 2648 -> 2652
  const first = Plugins.detectLineAlertCrossings(drawings, 2648, 2652, 1500, fired);
  assert.deepEqual(first.map(x => x.drawing.id), ['h1', 't1']);

  // Within 30s cooldown -> suppressed
  const second = Plugins.detectLineAlertCrossings(drawings, 2652, 2648, 1510, fired);
  assert.equal(second.length, 0);

  // After cooldown -> refires
  const third = Plugins.detectLineAlertCrossings(drawings, 2652, 2648, 1535, fired);
  assert.equal(third.length, 2);
});

test('SessionBreaksPrimitive detects NY 17:00 Gold daily reset and incremental updates', () => {
  const listeners = new Set();
  const bars = [
    { time: Date.parse('2026-10-20T20:45:00Z') / 1000, close: 2700 }, // 16:45 NY
    { time: Date.parse('2026-10-20T21:00:00Z') / 1000, close: 2701 }, // 17:00 NY (new Gold day!)
    { time: Date.parse('2026-10-20T21:15:00Z') / 1000, close: 2702 }
  ];
  const mockSeries = {
    data: () => bars,
    subscribeDataChanged: fn => listeners.add(fn),
    unsubscribeDataChanged: fn => listeners.delete(fn)
  };
  const mockChart = {
    timeScale: () => ({ timeToCoordinate: t => t })
  };

  const prim = new Plugins.SessionBreaksPrimitive({ sessionStart: 'ny-1700', visible: true });
  prim.attached({ chart: mockChart, series: mockSeries, requestUpdate() {} });
  assert.deepEqual(prim._breakTimes, [bars[1].time]);

  // Incremental next-day break
  const nextDayBar = { time: Date.parse('2026-10-21T21:00:00Z') / 1000, close: 2710 };
  bars.push(nextDayBar);
  listeners.forEach(fn => fn('update'));
  assert.equal(prim._breakTimes.length, 2);
  assert.equal(prim._breakTimes[1], nextDayBar.time);

  prim.detached();
  assert.equal(listeners.size, 0);
});

test('SessionBreaksPrimitive wita-killzones aligns with DST-aware NY ICT windows and excludes 17:00-18:00 NY rollover', () => {
  const prim = new Plugins.SessionBreaksPrimitive({ sessionStart: 'wita-killzones', visible: true });

  // Summer EDT (UTC-4): 17:00 NY = 21:00 UTC, 20:00 NY = 00:00 UTC, 02:00 NY = 06:00 UTC, 07:00 NY = 11:00 UTC
  const edtRollover = Date.parse('2026-07-15T21:15:00Z') / 1000; // 17:15 NY
  const edtOffPreAsia = Date.parse('2026-07-15T22:30:00Z') / 1000; // 18:30 NY
  const edtAsia = Date.parse('2026-07-16T01:00:00Z') / 1000; // 21:00 NY
  const edtLondon = Date.parse('2026-07-16T06:30:00Z') / 1000; // 02:30 NY
  const edtNy = Date.parse('2026-07-16T12:00:00Z') / 1000; // 08:00 NY
  assert.match(prim._sessionKey(edtRollover), /:ROLLOVER$/);
  assert.match(prim._sessionKey(edtOffPreAsia), /:OFF$/);
  assert.match(prim._sessionKey(edtAsia), /:ASIA$/);
  assert.match(prim._sessionKey(edtLondon), /:LONDON$/);
  assert.match(prim._sessionKey(edtNy), /:NY$/);

  // Winter EST (UTC-5): 17:00 NY = 22:00 UTC, 20:00 NY = 01:00 UTC, 02:00 NY = 07:00 UTC, 07:00 NY = 12:00 UTC
  const estRollover = Date.parse('2026-01-15T22:15:00Z') / 1000; // 17:15 NY
  const estAsia = Date.parse('2026-01-16T01:30:00Z') / 1000; // 20:30 NY
  const estLondon = Date.parse('2026-01-16T07:30:00Z') / 1000; // 02:30 NY
  const estNy = Date.parse('2026-01-16T12:30:00Z') / 1000; // 07:30 NY
  assert.match(prim._sessionKey(estRollover), /:ROLLOVER$/);
  assert.match(prim._sessionKey(estAsia), /:ASIA$/);
  assert.match(prim._sessionKey(estLondon), /:LONDON$/);
  assert.match(prim._sessionKey(estNy), /:NY$/);
});

test('DeltaTooltipPrimitive calculates Gold Pips, USD diff, and bar count on 2-point touch', () => {
  const elListeners = new Map();
  let activeRange = null;
  const mockBars = [
    { time: 1790000000, open: 2700, high: 2702, low: 2699, close: 2700.0 },
    { time: 1790000900, open: 2700, high: 2705, low: 2700, close: 2704.0 },
    { time: 1790001800, open: 2704, high: 2712, low: 2703, close: 2710.0 }
  ];
  const mockEl = {
    addEventListener: (t, fn) => elListeners.set(t, fn),
    removeEventListener: (t) => elListeners.delete(t),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 400, height: 340 })
  };
  const mockChart = {
    chartElement: () => mockEl,
    priceScale: () => ({ width: () => 0 }),
    timeScale: () => ({ width: () => 340, coordinateToLogical: x => Math.round(x / 100) })
  };
  const mockSeries = {
    dataByIndex: idx => mockBars[idx] || null,
    priceToCoordinate: p => 300 - (p - 2690) * 5
  };

  const delta = new Plugins.DeltaTooltipPrimitive({
    onActiveRange: r => { activeRange = r; }
  });
  delta.attached({ chart: mockChart, series: mockSeries, requestUpdate() {} });

  // Simulate 2-finger touch at x=0 (idx 0, $2700) and x=200 (idx 2, $2710)
  const touches = [
    { clientX: 0, clientY: 150 },
    { clientX: 200, clientY: 100 }
  ];
  elListeners.get('touchstart')({
    targetTouches: { length: 2, item: i => touches[i] }
  });

  assert.equal(delta._tooltipData.deltaTopLine, '+100.0 Pips');
  assert.match(delta._tooltipData.deltaBottomLine, /\+\$10\.00/);
  assert.match(delta._tooltipData.deltaBottomLine, /2 bar/);
  assert.equal(activeRange.pips, 100);

  elListeners.get('touchend')({ targetTouches: { length: 0 } });
  assert.equal(activeRange, null);

  delta.detached();
  assert.equal(elListeners.size, 0);
});

test('chart-view, price-alert-manager, manual-drawing-tool, and chart-engine wire OpenCharts plugins safely', () => {
  const chartView = fs.readFileSync('app/src/main/assets/apps/mapping/js/ict-workspace/chart-view.js', 'utf8');
  const alertMgr = fs.readFileSync('app/src/main/assets/apps/mapping/js/ict-workspace/price-alert-manager.js', 'utf8');
  const drawTool = fs.readFileSync('app/src/main/assets/manual-drawing-tool.js', 'utf8');
  const replayEngine = fs.readFileSync('app/src/main/assets/apps/academy/trading-practice/assets/js/chart-engine.js', 'utf8');

  assert.match(chartView, /AmyOpenChartsPlugins/);
  assert.match(chartView, /updateAlertPrice/);
  assert.match(alertMgr, /export function updateAlertPrice/);
  assert.match(drawTool, /hitTestDrawings/);
  assert.match(drawTool, /move-zone/);
  assert.match(drawTool, /move-line/);
  assert.match(replayEngine, /attachOpenChartsPlugins/);
});
