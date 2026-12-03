import test from 'node:test';
import assert from 'node:assert/strict';

import {
  HISTORY_STORAGE_KEY,
  BACKFILL_ENGINE_VERSION,
  GOLD_SL_MIN_USD,
  GOLD_SL_MAX_USD,
  SEVEN_DAYS_MS,
  MAX_RETENTION_MS,
  witaDateKey,
  formatWitaClock,
  computeGoldSlPrice,
  computePoiRecordPnl,
  computePoiPortfolioLedger,
  createEmptyHistoryState,
  loadHistoryState,
  saveHistoryState,
  evaluateZoneLifecycleOnCandles,
  detectCausalJudasAndSweepSetups,
  selectActiveLiveJudasOrSweep,
  backfillFromCandles,
  backfillMultiDayWalkForward,
  recordLivePoiProgress,
  mergeHistoryState,
  mergeRemoteHistoryState,
  summarizePoiDayFromRecords,
  buildPoiCalendarMonth,
  getDayPoiRecords,
  filterByRange,
  summarizePoiStats,
  classifyWitaSession,
  summarizePoiBreakdown
} from '../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-history-engine.js';
import { resolveSyncedProfileAccount } from '../app/src/main/assets/apps/mapping/js/ict-workspace/lot-calculator.js';

const BASE_SEC = Math.floor(Date.UTC(2026, 3, 15, 7, 0, 0) / 1000); // 15:00 WITA (London Killzone)
const NOW_MS = (BASE_SEC + 10 * 900) * 1000;

function makeBar(idx, open, high, low, close, stepSec = 900) {
  const openTime = BASE_SEC + idx * stepSec;
  return {
    openTime,
    closeTime: openTime + stepSec,
    open_time: openTime,
    close_time: openTime + stepSec,
    open,
    high,
    low,
    close
  };
}

test('evaluateZoneLifecycleOnCandles: BUY zone touched -> bounces -> TP1 -> TP2', () => {
  const candles = [
    makeBar(0, 3000, 3004, 2999, 3003), // formation candle (must be ignored)
    makeBar(1, 3005, 3007, 3004, 3006), // away from zone
    makeBar(2, 3004, 3005, 3000.5, 3003), // touches BUY zone [3000, 3002]
    makeBar(3, 3003, 3007, 3002, 3006.5), // hits TP1 (3006)
    makeBar(4, 3006.5, 3012, 3006, 3011)  // hits TP2 (3010)
  ];

  const res = evaluateZoneLifecycleOnCandles(
    { side: 'BUY', tf: 'M15', kind: 'FVG', low: 3000, high: 3002, ce: 3001, sl: 2999.6, tp1: 3006, tp2: 3010, formedIndex: 0 },
    candles,
    30 * 3600 * 1000,
    NOW_MS
  );

  assert.ok(res);
  assert.equal(res.status, 'TP2_HIT');
  assert.equal(res.touchedAt, candles[2].openTime * 1000);
  assert.equal(res.resolvedAt, candles[4].closeTime * 1000);
  assert.ok(res.maxFavorable >= 11);
});

test('evaluateZoneLifecycleOnCandles: conservative SL-first on ambiguous candle', () => {
  const candles = [
    makeBar(0, 3020, 3022, 3018, 3019), // formation candle
    makeBar(1, 3015, 3016, 3014, 3015), // below SELL zone
    // Same candle touches SELL zone [3018, 3020], breaks SL (3020.4), and also sweeps down to TP1 (3012)
    makeBar(2, 3018.5, 3021.2, 3011.0, 3013.0)
  ];

  const res = evaluateZoneLifecycleOnCandles(
    { side: 'SELL', tf: 'M5', kind: 'OB', low: 3018, high: 3020, ce: 3019, sl: 3020.4, tp1: 3012, tp2: 3008, formedIndex: 0 },
    candles,
    30 * 3600 * 1000,
    NOW_MS
  );

  assert.ok(res);
  assert.equal(res.status, 'SL_HIT');
});

test('evaluateZoneLifecycleOnCandles: ignores touches on or before formedIndex', () => {
  const candles = [
    makeBar(0, 3001, 3002, 3000, 3001.5), // formation bar overlaps zone
    makeBar(1, 3006, 3008, 3005, 3007),   // never returns to [3000, 3002]
    makeBar(2, 3007, 3009, 3006, 3008)
  ];

  const res = evaluateZoneLifecycleOnCandles(
    { side: 'BUY', tf: 'M15', kind: 'OB', low: 3000, high: 3002, formedIndex: 0 },
    candles,
    30 * 3600 * 1000,
    NOW_MS
  );

  assert.equal(res, null);
});

test('backfillFromCandles: extracts BREAK, SWEEP, KEY_LEVEL, and POI_TOUCH/OUTCOME from M15/M5 candles', () => {
  // Use NY COMEX Prime (2026-04-15 13:00Z = 09:00 EDT) for v10 active backfill reconstruction
  const nyBaseSec = Math.floor(Date.UTC(2026, 3, 15, 13, 0, 0) / 1000);
  const nyNowMs = (nyBaseSec + 10 * 900) * 1000;
  const makeNyBar = (idx, open, high, low, close) => {
    const openTime = nyBaseSec + idx * 900;
    return { openTime, closeTime: openTime + 900, open_time: openTime, close_time: openTime + 900, open, high, low, close };
  };
  const m15Candles = [
    makeNyBar(0, 3000, 3004, 2999, 3003),
    makeNyBar(1, 3003, 3010, 3002, 3009),
    makeNyBar(2, 3009, 3010, 3000.6, 3004), // touches BUY FVG [3000, 3002] CE 3001 (Ask 3000.9 <= 3001) & hits Asia Low / PDL
    makeNyBar(3, 3004, 3015, 3003, 3014), // hits TP1 + PDH (3011.5)
    makeNyBar(4, 3014, 3024, 3013, 3023)  // hits TP2 (2.5R on 82p SL)
  ];

  const ctx = {
    amy: {
      events: [
        { time: m15Candles[1].openTime, side: 'BUY', kind: 'BOS', level: 3005.5 }
      ],
      levels: {
        pdh: 3011.5,
        pdl: 2998.0,
        asiaHigh: 3010.0,
        asiaLow: 3001.5,
        midnightOpen: 3004.0
      }
    }
  };

  const ngM15 = {
    poi: {
      fvg: [
        { side: 'BUY', bot: 3000, top: 3002, startTime: m15Candles[0].openTime, formedIndex: 0 }
      ],
      ob: []
    },
    liquidity: {
      sweeps: [
        { time: m15Candles[2].openTime, level: 3001.5, pool: 'SSL', reactionSide: 'BUY', broken: false }
      ]
    }
  };

  const result = backfillFromCandles({
    m15Candles,
    m5Candles: [],
    ctx,
    ngM15,
    ngM5: null,
    nowMs: nyNowMs,
    lookbackHours: 30
  });

  assert.ok(result.poiRecords.length >= 1, 'should reconstruct at least 1 touched POI');
  assert.equal(result.poiRecords[0].status, 'TP2_HIT');
  const slDist = Math.abs(result.poiRecords[0].ce - result.poiRecords[0].sl);
  assert.ok(slDist >= GOLD_SL_MIN_USD && slDist <= GOLD_SL_MAX_USD, `Expected SL in 60-100p ($6-$10), got $${slDist}`);

  const categories = new Set(result.timelineEvents.map(e => e.category));
  assert.ok(categories.has('BREAK'), 'should record BOS/MSS event');
  assert.ok(categories.has('SWEEP'), 'should record liquidity sweep');
  assert.ok(categories.has('KEY_LEVEL'), 'should record PDH / Asia / MO key level hit');
  assert.ok(categories.has('POI_TOUCH'), 'should record POI touch event');
  assert.ok(categories.has('POI_OUTCOME'), 'should record POI outcome event');
});

test('computeGoldSlPrice & computePoiPortfolioLedger: enforces 60-100p SL and strictly negative SL PnL / positive TP PnL', () => {
  // M5 & M15 SL distances strictly inside 60-100 pips ($6.00 - $10.00)
  const slM5Sell = computeGoldSlPrice('SELL', 3520.0, 3521.55, 3520.78, 'M5');
  const distM5 = Number((slM5Sell - 3520.78).toFixed(2));
  assert.ok(distM5 >= 6.0 && distM5 <= 8.0, `M5 SL dist should be 60-80p, got $${distM5}`);

  const slM15Buy = computeGoldSlPrice('BUY', 3529.7, 3531.82, 3530.76, 'M15');
  const distM15 = Number((3530.76 - slM15Buy).toFixed(2));
  assert.ok(distM15 >= 7.0 && distM15 <= 10.0, `M15 SL dist should be 70-100p, got $${distM15}`);

  // Signed PnL: SL_HIT MUST be strictly negative, TP1/TP2 strictly positive, TESTING = 0
  const slRec = { id: 'p-sl', side: 'SELL', tf: 'M5', ce: 3520.0, sl: 3527.0, tp1: 3509.5, tp2: 3502.5, status: 'SL_HIT', touchedAt: NOW_MS - 3600_000, resolvedAt: NOW_MS - 3000_000 };
  const tpRec = { id: 'p-tp2', side: 'BUY', tf: 'M15', ce: 3500.0, sl: 3492.0, tp1: 3512.0, tp2: 3520.0, status: 'TP2_HIT', touchedAt: NOW_MS - 1800_000, resolvedAt: NOW_MS - 600_000 };
  const openRec = { id: 'p-open', side: 'BUY', tf: 'M15', ce: 3530.0, sl: 3522.0, tp1: 3542.0, tp2: 3550.0, status: 'TESTING', touchedAt: NOW_MS };

  const singleSl = computePoiRecordPnl(slRec, 75);
  assert.equal(singleSl.isLoss, true);
  assert.equal(singleSl.pips, -70);
  assert.equal(singleSl.pnlUsd, -75);

  const ledger = computePoiPortfolioLedger([openRec, tpRec, slRec], { baseBalanceUsd: 5000, riskPct: 1.5 });
  // Step 1: SL_HIT on $5000 * 1.5% = -$75.00 -> $4925.00
  // Step 2: TP2_HIT (+2.5R) on $4925 * 1.5% = $73.88 * 2.5 = +$184.70 -> $5109.70
  assert.equal(ledger.perRecord.get('p-sl').pnlUsd, -75);
  assert.ok(ledger.perRecord.get('p-sl').pips < 0);
  assert.equal(ledger.perRecord.get('p-tp2').pnlUsd, 184.7);
  assert.ok(ledger.perRecord.get('p-tp2').pips > 0);
  assert.equal(ledger.perRecord.get('p-open').pnlUsd, 0);
  assert.equal(ledger.endingBalanceUsd, 5109.7);
  assert.equal(ledger.netPnlUsd, 109.7);
});

test('recordLivePoiProgress: tracks TESTING -> REACTING -> TP1_HIT -> TP2_HIT and ignores sub-$0.50 noise', () => {
  const plan = {
    side: 'BUY',
    tf: 'M5',
    kind: 'OB',
    area: { low: 3000, high: 3002, ce: 3001 },
    sl: 2999.2,
    tp1: 3006.0,
    tp2: 3010.0
  };

  let state = createEmptyHistoryState();

  // 1. Touch inside zone (Ask 3000.6 + 0.30 = 3000.90 <= CE 3001.0)
  let r = recordLivePoiProgress({ state, plans: [plan], livePrice: 3000.6, nowMs: NOW_MS });
  assert.equal(r.changed, true);
  assert.equal(r.state.poiRecords.length, 1);
  assert.equal(r.state.poiRecords[0].status, 'TESTING');
  state = r.state;

  // 2. Small noisy tick -> no unnecessary state write
  r = recordLivePoiProgress({ state, plans: [plan], livePrice: 3000.9, nowMs: NOW_MS + 5000 });
  assert.equal(r.changed, false);

  // 3. Strong bounce (+$3.0 from CE) -> REACTING
  r = recordLivePoiProgress({ state, plans: [plan], livePrice: 3004.0, nowMs: NOW_MS + 15000 });
  assert.equal(r.changed, true);
  assert.equal(r.state.poiRecords[0].status, 'REACTING');
  state = r.state;

  // 4. Hits TP1
  r = recordLivePoiProgress({ state, plans: [plan], livePrice: 3006.2, nowMs: NOW_MS + 30000 });
  assert.equal(r.changed, true);
  assert.equal(r.state.poiRecords[0].status, 'TP1_HIT');
  state = r.state;

  // 5. Hits TP2
  r = recordLivePoiProgress({ state, plans: [plan], livePrice: 3010.5, nowMs: NOW_MS + 45000 });
  assert.equal(r.changed, true);
  assert.equal(r.state.poiRecords[0].status, 'TP2_HIT');
  assert.ok(r.state.timelineEvents.some(e => e.category === 'POI_OUTCOME' && e.title.includes('TP2')));
});

test('recordLivePoiProgress: records SL_HIT when live price breaches SL', () => {
  const plan = {
    side: 'SELL',
    tf: 'M15',
    kind: 'FVG',
    area: { low: 3020, high: 3022, ce: 3021 },
    sl: 3022.5,
    tp1: 3015.0,
    tp2: 3010.0
  };

  let state = createEmptyHistoryState();
  state = recordLivePoiProgress({ state, plans: [plan], livePrice: 3021.0, nowMs: NOW_MS }).state;
  const slRes = recordLivePoiProgress({ state, plans: [plan], livePrice: 3023.0, nowMs: NOW_MS + 10000 });

  assert.equal(slRes.changed, true);
  assert.equal(slRes.state.poiRecords[0].status, 'SL_HIT');
  assert.ok(slRes.state.timelineEvents.some(e => e.category === 'POI_OUTCOME' && e.title.includes('Jebol SL')));
});

test('mergeHistoryState: preserves LIVE over BACKFILL, never downgrades status, and prunes >7 days', () => {
  const id = 'POI:M15:FVG:BUY:3000.0-3002.0';
  const staleTs = NOW_MS - MAX_RETENTION_MS - 3600 * 1000;

  const persisted = {
    version: 1,
    poiRecords: [
      { id, side: 'BUY', tf: 'M15', kind: 'FVG', low: 3000, high: 3002, ce: 3001, touchedAt: NOW_MS - 60000, status: 'TP1_HIT', maxFavorable: 6.5, source: 'LIVE' },
      { id: 'POI:OLD', side: 'SELL', tf: 'M15', kind: 'OB', low: 2900, high: 2905, ce: 2902.5, touchedAt: staleTs, status: 'SL_HIT', maxFavorable: 0, source: 'LIVE' }
    ],
    timelineEvents: [
      { id: 'EV:OLD', ts: staleTs, category: 'BREAK', side: 'BUY', title: 'Old BOS', detail: 'expired', price: 2900, source: 'BACKFILL' }
    ]
  };

  const backfilled = {
    version: 1,
    poiRecords: [
      { id, side: 'BUY', tf: 'M15', kind: 'FVG', low: 3000, high: 3002, ce: 3001, touchedAt: NOW_MS - 60000, status: 'TESTING', maxFavorable: 2.0, source: 'BACKFILL' }
    ],
    timelineEvents: [
      { id: 'EV:NEW', ts: NOW_MS - 30000, category: 'SWEEP', side: 'BUY', title: 'Sweep SSL', detail: 'fresh', price: 3000, source: 'BACKFILL' }
    ]
  };

  const merged = mergeHistoryState(persisted, backfilled, NOW_MS);
  assert.equal(merged.poiRecords.length, 1, 'should prune >7d old POI record');
  assert.equal(merged.poiRecords[0].status, 'TP1_HIT', 'must not downgrade TP1_HIT to TESTING');
  assert.equal(merged.poiRecords[0].source, 'LIVE', 'must keep LIVE source');
  assert.equal(merged.poiRecords[0].maxFavorable, 6.5);
  assert.equal(merged.timelineEvents.length, 1, 'should prune >7d old timeline event');
  assert.equal(merged.timelineEvents[0].id, 'EV:NEW');
});

test('filterByRange & summarizePoiStats: accurately separates TODAY (WITA) vs 7D and calculates respectRate', () => {
  const yesterdayMs = NOW_MS - 26 * 3600 * 1000;
  const records = [
    { id: '1', touchedAt: NOW_MS - 1000, status: 'TP2_HIT' },
    { id: '2', touchedAt: NOW_MS - 2000, status: 'TP1_HIT' },
    { id: '3', touchedAt: NOW_MS - 3000, status: 'SL_HIT' },
    { id: '4', touchedAt: NOW_MS - 4000, status: 'REACTING' },
    { id: '5', touchedAt: yesterdayMs, status: 'SL_HIT' }
  ];

  const todayStats = summarizePoiStats(records, 'TODAY', NOW_MS);
  assert.equal(todayStats.total, 4);
  assert.equal(todayStats.tp2Count, 1);
  assert.equal(todayStats.tp1Count, 1);
  assert.equal(todayStats.slCount, 1);
  assert.equal(todayStats.reactingCount, 1);
  // Resolved today = TP2(1) + TP1(1) + SL(1) = 3 => 2/3 = 67%
  assert.equal(todayStats.respectRate, 67);

  const weekStats = summarizePoiStats(records, '7D', NOW_MS);
  assert.equal(weekStats.total, 5);
  // Resolved 7D = 2 win / 4 resolved = 50%
  assert.equal(weekStats.respectRate, 50);

  const todayOnly = filterByRange(records, 'touchedAt', 'TODAY', NOW_MS);
  assert.equal(todayOnly.length, 4);
  assert.ok(witaDateKey(NOW_MS).length === 10);
  assert.ok(formatWitaClock(NOW_MS, false).includes('WITA'));
});

test('loadHistoryState & saveHistoryState: round-trips cleanly and handles corrupt JSON', () => {
  const store = new Map();
  const mockStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v))
  };

  const sample = {
    version: 1,
    poiRecords: [{ id: 'P1', touchedAt: NOW_MS, status: 'TESTING' }],
    timelineEvents: [{ id: 'E1', ts: NOW_MS, category: 'BREAK' }]
  };
  saveHistoryState(mockStorage, sample);
  const loaded = loadHistoryState(mockStorage);
  assert.equal(loaded.poiRecords.length, 1);
  assert.equal(loaded.timelineEvents.length, 1);

  store.set(HISTORY_STORAGE_KEY, '{corrupt-json');
  const recovered = loadHistoryState(mockStorage);
  assert.deepEqual(recovered, createEmptyHistoryState());
});

test('180-day retention keeps >7d details, filters 7D strictly to 7 days, and permanently rolls up >180d into dailyArchive', () => {
  const dayMs = 24 * 3600 * 1000;
  const tsToday = NOW_MS - 3600 * 1000;
  const ts45DaysAgo = NOW_MS - 45 * dayMs;
  const ts200DaysAgo = NOW_MS - 200 * dayMs;

  const persisted = {
    version: 2,
    poiRecords: [
      { id: 'P:TODAY', side: 'BUY', tf: 'M15', kind: 'FVG', low: 3100, high: 3102, ce: 3101, touchedAt: tsToday, status: 'TP2_HIT', maxFavorable: 10 },
      { id: 'P:45D', side: 'SELL', tf: 'M5', kind: 'OB', low: 3050, high: 3052, ce: 3051, touchedAt: ts45DaysAgo, status: 'TP1_HIT', maxFavorable: 6 },
      { id: 'P:200D', side: 'BUY', tf: 'M15', kind: 'FVG', low: 2950, high: 2952, ce: 2951, touchedAt: ts200DaysAgo, status: 'SL_HIT', maxFavorable: 1 }
    ],
    timelineEvents: [],
    dailyArchive: {}
  };

  assert.equal(MAX_RETENTION_MS, 180 * dayMs);
  assert.equal(SEVEN_DAYS_MS, 7 * dayMs);

  const merged = mergeHistoryState(persisted, createEmptyHistoryState(), NOW_MS);
  // 45d record must stay in poiRecords; 200d record pruned from poiRecords but preserved in permanent dailyArchive
  assert.equal(merged.poiRecords.length, 2);
  assert.ok(merged.poiRecords.some(r => r.id === 'P:45D'));
  assert.equal(merged.poiRecords.some(r => r.id === 'P:200D'), false);

  const oldDateKey = witaDateKey(ts200DaysAgo);
  assert.ok(merged.dailyArchive[oldDateKey], '200d old date must be archived permanently');
  assert.equal(merged.dailyArchive[oldDateKey].total, 1);
  assert.equal(merged.dailyArchive[oldDateKey].sl, 1);
  assert.equal(merged.dailyArchive[oldDateKey].respectRate, 0);

  // filterByRange('7D') must strictly include only <=7d records, NOT 45d record
  const sevenDayItems = filterByRange(merged.poiRecords, 'touchedAt', '7D', NOW_MS);
  assert.equal(sevenDayItems.length, 1);
  assert.equal(sevenDayItems[0].id, 'P:TODAY');
});

test('buildPoiCalendarMonth & getDayPoiRecords: builds 8-column month grid, weekly MGG rollups, M15/M5 split, day filters, and archived-only day', () => {
  // Date in April 2026: 2026-04-15 (Wednesday)
  const day15 = Date.UTC(2026, 3, 15, 5, 0, 0); // 13:00 WITA
  const day16 = Date.UTC(2026, 3, 16, 5, 0, 0);
  const archivedDate = '2026-04-02';

  const state = {
    version: 2,
    poiRecords: [
      { id: 'D15-1', side: 'BUY', tf: 'M15', kind: 'FVG', low: 3000, high: 3002, ce: 3001, touchedAt: day15, status: 'TP2_HIT' },
      { id: 'D15-2', side: 'SELL', tf: 'M15', kind: 'OB', low: 3010, high: 3012, ce: 3011, touchedAt: day15 + 60000, status: 'TP1_HIT' },
      { id: 'D15-3', side: 'BUY', tf: 'M5', kind: 'FVG', low: 3005, high: 3006, ce: 3005.5, touchedAt: day15 + 120000, status: 'SL_HIT' },
      { id: 'D16-1', side: 'SELL', tf: 'M5', kind: 'FVG', low: 3020, high: 3022, ce: 3021, touchedAt: day16, status: 'SL_HIT' }
    ],
    timelineEvents: [],
    dailyArchive: {
      [archivedDate]: {
        date: archivedDate,
        total: 5,
        tp2: 2,
        tp1: 2,
        sl: 1,
        reacting: 0,
        testing: 0,
        m15Total: 3,
        m15Wins: 3,
        m15Sl: 0,
        m5Total: 2,
        m5Wins: 1,
        m5Sl: 1,
        fvgTotal: 3,
        obTotal: 2
      }
    }
  };

  const cal = buildPoiCalendarMonth(state, 2026, 3, day16);
  assert.equal(cal.label, 'April 2026');
  assert.equal(cal.monthSummary.activeDays, 3);
  assert.equal(cal.monthSummary.total, 9); // 3 + 1 + 5
  assert.equal(cal.monthSummary.wins, 6);  // 2 + 0 + 4
  assert.equal(cal.monthSummary.sl, 3);    // 1 + 1 + 1
  assert.equal(cal.monthSummary.respectRate, 67);
  assert.equal(cal.monthSummary.m15RespectRate, 100); // 5/5 wins on M15
  assert.equal(cal.monthSummary.m5RespectRate, 25);   // 1 win / 4 resolved on M5

  // Each week has 7 days + weekSummary (with Net R & profitability tone)
  for (const w of cal.weeks) {
    assert.equal(w.days.length, 7);
    assert.ok(w.weekSummary);
  }
  assert.ok(cal.monthSummary.netR > 0, 'Profitable month must report positive netR');

  // Verify sub-50% WR day that is Net R positive (1 TP2 +2.5R, 2 SL -2.0R => +0.5R) gets tone 'win'
  const day17 = Date.UTC(2026, 3, 17, 5, 0, 0);
  const sub50ProfitState = {
    version: 2,
    poiRecords: [
      { id: 'S1', side: 'BUY', tf: 'M15', kind: 'FVG', low: 3000, high: 3002, ce: 3001, sl: 2994, tp1: 3011.5, tp2: 3018.5, touchedAt: day17, status: 'TP2_HIT' },
      { id: 'S2', side: 'BUY', tf: 'M15', kind: 'FVG', low: 3000, high: 3002, ce: 3001, sl: 2994, tp1: 3011.5, tp2: 3018.5, touchedAt: day17 + 60000, status: 'SL_HIT' },
      { id: 'S3', side: 'BUY', tf: 'M15', kind: 'FVG', low: 3000, high: 3002, ce: 3001, sl: 2994, tp1: 3011.5, tp2: 3018.5, touchedAt: day17 + 120000, status: 'SL_HIT' }
    ],
    timelineEvents: [],
    dailyArchive: {}
  };
  const sub50Cal = buildPoiCalendarMonth(sub50ProfitState, 2026, 3, day17);
  const cell17 = sub50Cal.weeks.flatMap(w => w.days).find(c => c.date === '2026-04-17');
  assert.equal(cell17.summary.respectRate, 33);
  assert.equal(cell17.summary.netR, 0.5);
  assert.equal(cell17.tone, 'win', 'Net R > 0 day must be green (win) even when WR is 33%');
  const week17 = sub50Cal.weeks.find(w => w.days.some(c => c.date === '2026-04-17'));
  assert.equal(week17.weekSummary.tone, 'win', 'Net R > 0 week must be green (win)');

  // Drill-down filtering on 2026-04-15
  const all15 = getDayPoiRecords(state, '2026-04-15', 'ALL');
  assert.equal(all15.allCount, 3);
  assert.equal(all15.isArchivedOnly, false);
  assert.equal(getDayPoiRecords(state, '2026-04-15', 'M15').items.length, 2);
  assert.equal(getDayPoiRecords(state, '2026-04-15', 'M5').items.length, 1);
  assert.equal(getDayPoiRecords(state, '2026-04-15', 'TP').items.length, 2);
  assert.equal(getDayPoiRecords(state, '2026-04-15', 'SL').items.length, 1);

  // Archived-only day returns summary with isArchivedOnly = true
  const archDay = getDayPoiRecords(state, archivedDate, 'ALL');
  assert.equal(archDay.isArchivedOnly, true);
  assert.equal(archDay.summary.total, 5);
  assert.equal(archDay.summary.respectRate, 80);

  // Union merge across devices keeps both local and remote days
  const remoteState = {
    version: 2,
    poiRecords: [
      { id: 'REMOTE-1', side: 'BUY', tf: 'M15', kind: 'FVG', low: 3030, high: 3032, ce: 3031, touchedAt: day16 + 30000, status: 'TP2_HIT' }
    ],
    timelineEvents: [],
    dailyArchive: {
      '2025-11-10': { date: '2025-11-10', total: 4, tp2: 3, tp1: 0, sl: 1 }
    }
  };
  const combined = mergeRemoteHistoryState(state, remoteState, day16);
  assert.equal(combined.poiRecords.length, 5);
  assert.ok(combined.dailyArchive['2025-11-10']);
  assert.ok(combined.dailyArchive[archivedDate]);
});

test('summarizePoiBreakdown & classifyWitaSession group POIs accurately by Zone Kind and WITA session', () => {
  const asiaTs = Date.UTC(2026, 3, 15, 2, 0, 0);   // 10:00 WITA (Asia)
  const londonTs = Date.UTC(2026, 3, 15, 8, 0, 0); // 16:00 WITA (London)
  const nyTs = Date.UTC(2026, 3, 15, 13, 30, 0);   // 21:30 WITA (NY)

  assert.equal(classifyWitaSession(asiaTs), 'Asia');
  assert.equal(classifyWitaSession(londonTs), 'London');
  assert.equal(classifyWitaSession(nyTs), 'NY');

  const records = [
    { id: 'B1', side: 'BUY', tf: 'M15', kind: 'OB', low: 3000, high: 3002, ce: 3001, sl: 2993, tp1: 3013, tp2: 3021, touchedAt: londonTs, resolvedAt: londonTs + 60000, status: 'TP2_HIT' },
    { id: 'B2', side: 'SELL', tf: 'M5', kind: 'FVG', low: 3020, high: 3022, ce: 3021, sl: 3028, tp1: 3010, tp2: 3003, touchedAt: londonTs + 120000, resolvedAt: londonTs + 180000, status: 'TP1_HIT' },
    { id: 'B3', side: 'BUY', tf: 'M5', kind: 'FVG', low: 3010, high: 3012, ce: 3011, sl: 3004, tp1: 3021, tp2: 3029, touchedAt: asiaTs, resolvedAt: asiaTs + 60000, status: 'SL_HIT' },
    { id: 'B4', side: 'SELL', tf: 'M15', kind: 'iFVG', low: 3030, high: 3032, ce: 3031, sl: 3039, tp1: 3019, tp2: 3011, touchedAt: nyTs, status: 'TESTING' }
  ];

  const ledger = computePoiPortfolioLedger(records, { baseBalanceUsd: 5000, riskPct: 1.5 });
  const bd = summarizePoiBreakdown(records, 'ALL', nyTs + 60000, ledger);

  assert.equal(bd.total, 4);
  assert.equal(bd.resolved, 3);
  const obRow = bd.byKind.find(r => r.key === 'OB');
  const fvgRow = bd.byKind.find(r => r.key === 'FVG');
  const ifvgRow = bd.byKind.find(r => r.key === 'iFVG');
  assert.equal(obRow.respectRate, 100);
  assert.equal(obRow.netPips, 200);
  assert.equal(fvgRow.respectRate, 50);
  assert.equal(ifvgRow.active, 1);
  assert.equal(ifvgRow.respectRate, null);

  const londonRow = bd.bySession.find(r => r.key === 'London');
  const asiaRow = bd.bySession.find(r => r.key === 'Asia');
  assert.equal(londonRow.respectRate, 100);
  assert.equal(asiaRow.respectRate, 0);
  assert.ok(asiaRow.netPips < 0);
  assert.equal(bd.bestKind?.key, 'OB');
  assert.equal(bd.bestSession?.key, 'London');
});

test('resolveSyncedProfileAccount syncs Lot Calculator with Profile balance, cashflows, and Riwayat POI PnL', () => {
  const store = new Map();
  const mockStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v))
  };

  store.set('amy_default_balance', '4000');
  store.set('amy_default_risk', '2');
  store.set('amy_sim_cashflows_v1', JSON.stringify([{ type: 'DEPOSIT', amountUsd: 1000 }]));
  store.set(HISTORY_STORAGE_KEY, JSON.stringify({
    version: 2,
    poiRecords: [
      { id: 'SYNC-SL', side: 'BUY', tf: 'M15', kind: 'OB', low: 3000, high: 3002, ce: 3001, sl: 2993, tp1: 3013, tp2: 3021, touchedAt: NOW_MS - 60000, resolvedAt: NOW_MS, status: 'SL_HIT' }
    ]
  }));

  const synced = resolveSyncedProfileAccount(mockStorage);
  assert.equal(synced.source, 'profile-synced');
  assert.equal(synced.riskPct, 2);
  assert.equal(synced.poiClosedCount, 1);
  // Base $4000 + Deposit $1000 = $5000; 2% SL = -$100 => $4900 active balance
  assert.equal(synced.balanceUsd, 4900);
});

test('recordLivePoiProgress checks SL_HIT before maxFavorable and classifyWitaSession adjusts for EST vs EDT DST', () => {
  const baseState = {
    version: 2,
    engineVersion: 2,
    poiRecords: [{
      id: 'LIVE-SL-CHECK',
      side: 'BUY',
      tf: 'M15',
      kind: 'FVG',
      low: 3500,
      high: 3504,
      ce: 3502,
      sl: 3494,
      tp1: 3514,
      tp2: 3522,
      touchedAt: NOW_MS - 60_000,
      status: 'TESTING',
      maxFavorable: 0
    }],
    timelineEvents: [],
    dailyArchive: {}
  };

  // Price gaps directly below SL ($3490 < $3494) -> must mark SL_HIT without inflating maxFavorable
  const res = recordLivePoiProgress({
    state: baseState,
    plans: [],
    livePrice: 3490,
    nowMs: NOW_MS
  });
  const rec = res.state.poiRecords.find(r => r.id === 'LIVE-SL-CHECK');
  assert.equal(rec.status, 'SL_HIT');
  assert.equal(rec.maxFavorable, 0);

  // DST test: 11:30 UTC in July (EDT = UTC-4 -> 07:30 NY = NY) vs January (EST = UTC-5 -> 06:30 NY = London)
  assert.equal(classifyWitaSession(Date.UTC(2026, 6, 15, 11, 30, 0)), 'NY');
  assert.equal(classifyWitaSession(Date.UTC(2026, 0, 15, 11, 30, 0)), 'London');
});

test('evaluateZoneLifecycleOnCandles: eliminates OB/FVG look-ahead bias, rejects unfilled edge-only grazes, and captures valid-side gap blowout SL', () => {
  // 1) OB Look-Ahead guard: origin at idx 0 (startTime = bar 0), BOS confirmed at idx 2 (formedTime = bar 2).
  // Bar 1 overlaps the OB before BOS; bar 2 blasts to TP2; bar 3 stays high (zone is still FRESH after BOS!).
  const obCandles = [
    makeBar(0, 3604, 3605, 3600, 3601), // origin candle: OB [3600, 3605], CE = 3602.5
    makeBar(1, 3601, 3606, 3600.5, 3605.5), // BEFORE BOS confirmation -> MUST NOT count as touch!
    makeBar(2, 3605.5, 3628, 3605, 3627),   // BOS confirmation bar (formedIndex=2, formedTime=bar 2)
    makeBar(3, 3627, 3632, 3625, 3630)      // Never returns to OB after confirmation
  ];
  const obRes = evaluateZoneLifecycleOnCandles(
    {
      side: 'BUY',
      tf: 'M15',
      kind: 'OB',
      low: 3600,
      high: 3605,
      ce: 3602.5,
      startTime: obCandles[0].openTime,
      formedIndex: 2,
      formedTime: obCandles[2].openTime
    },
    obCandles,
    48 * 3600 * 1000,
    NOW_MS
  );
  assert.equal(obRes, null, 'Fresh OB never retested AFTER BOS confirmation must NEVER be recorded as a look-ahead WIN');

  // 2) Unfilled outer-edge graze without touching 50% CE must NOT count as WIN
  const edgeOnlyCandles = [
    makeBar(0, 3600, 3606, 3599, 3605),     // confirmation bar
    makeBar(1, 3608, 3610, 3607, 3609),     // above BUY zone [3600, 3606], CE = 3603
    makeBar(2, 3609, 3609.5, 3605.2, 3608), // grazes upper edge (3605.2 <= 3606), NEVER touches CE (3603)!
    makeBar(3, 3608, 3635, 3607.5, 3634)    // rockets past TP2 without ever filling CE
  ];
  const edgeOnlyRes = evaluateZoneLifecycleOnCandles(
    {
      side: 'BUY',
      tf: 'M15',
      kind: 'iFVG',
      low: 3600,
      high: 3606,
      ce: 3603,
      formedIndex: 0,
      formedTime: edgeOnlyCandles[0].openTime
    },
    edgeOnlyCandles,
    48 * 3600 * 1000,
    NOW_MS
  );
  assert.equal(edgeOnlyRes, null, 'Edge-only graze that never touches 50% CE must NOT inflate Win Rate');

  // 3) Valid-side gap blowout straight through zone & SL must honestly record SL_HIT (not return null)
  const gapSlCandles = [
    makeBar(0, 3600, 3603, 3599, 3602.5),  // confirmation bar
    makeBar(1, 3606, 3608, 3605, 3607),    // valid side above BUY zone [3600, 3603], CE=3601.5, SL~3593.5
    makeBar(2, 3598, 3599, 3590, 3591)     // news gap straight below zone & past SL!
  ];
  const gapSlRes = evaluateZoneLifecycleOnCandles(
    {
      side: 'BUY',
      tf: 'M15',
      kind: 'FVG',
      low: 3600,
      high: 3603,
      ce: 3601.5,
      formedIndex: 0,
      formedTime: gapSlCandles[0].openTime
    },
    gapSlCandles,
    48 * 3600 * 1000,
    NOW_MS
  );
  assert.ok(gapSlRes, 'Valid-side gap blowout through SL must be recorded');
  assert.equal(gapSlRes.status, 'SL_HIT');
  assert.equal(gapSlRes.ceTouched, true);
  assert.equal(gapSlRes.maxFavorable, 0);

  // 4) Live tracker must NOT award TP1_HIT when only outer edge was touched (ceTouched: false)
  const livePlan = {
    side: 'BUY',
    tf: 'M15',
    kind: 'OB',
    area: { low: 3600, high: 3606, ce: 3603 },
    sl: 3594,
    tp1: 3616,
    tp2: 3625
  };
  let liveState = createEmptyHistoryState();
  // Price grazes upper edge ($3605.5, above CE $3603)
  liveState = recordLivePoiProgress({ state: liveState, plans: [livePlan], livePrice: 3605.5, nowMs: NOW_MS }).state;
  assert.equal(liveState.poiRecords[0].ceTouched, false);
  // Price rallies to TP1 ($3617) without ever touching CE -> must remain TESTING (no phantom WIN!)
  liveState = recordLivePoiProgress({ state: liveState, plans: [livePlan], livePrice: 3617.0, nowMs: NOW_MS + 60_000 }).state;
  assert.equal(liveState.poiRecords[0].status, 'TESTING');
});

test('backfillMultiDayWalkForward walks multi-day candles, populates dailyArchive, preserves LIVE, and enforces v7 H1 trend', () => {
  // Build 4 days of synthetic M15 candles (~384 bars) starting Nov 10 2026 00:00 UTC
  const startSec = Math.floor(Date.UTC(2026, 10, 10, 0, 0, 0) / 1000);
  const m15Candles = [];
  for (let i = 0; i < 384; i += 1) {
    const t = startSec + i * 900;
    const base = 4000 + Math.sin(i / 12) * 18 + i * 0.08;
    m15Candles.push({
      time: t,
      open: Number((base - 0.5).toFixed(2)),
      high: Number((base + 3.2).toFixed(2)),
      low: Number((base - 3.2).toFixed(2)),
      close: Number((base + 0.6).toFixed(2))
    });
  }
  const h1Candles = [];
  for (let i = 0; i < 96; i += 1) {
    const t = startSec + i * 3600;
    const base = 4000 + i * 0.32;
    h1Candles.push({
      time: t,
      open: base - 1,
      high: base + 5,
      low: base - 4,
      close: base + 1.5
    });
  }

  // Deterministic fake indicator calculator emitting a bullish FVG on valid London hours + counter-H1 SELL trap
  const fakeCalc = (slice, { tf }) => {
    if (tf === 'H1') {
      return {
        structure: {
          trendByTime: slice.map(c => ({ time: c.time, trend: 'BULL' }))
        },
        poi: {},
        liquidity: { sweeps: [] }
      };
    }
    const zones = [];
    // Pick a bar ~20 bars from the end during London/NY session
    for (let idx = Math.max(5, slice.length - 56); idx < slice.length - 8; idx += 12) {
      const b = slice[idx];
      // Bullish FVG aligned with H1 BULLISH that gets touched & hits TP
      const lo = Number((b.low - 1.5).toFixed(2));
      const hi = Number((b.low + 1.5).toFixed(2));
      zones.push({
        side: 'BUY',
        low: lo,
        high: hi,
        ce: Number(((lo + hi) / 2).toFixed(2)),
        formedIndex: idx,
        formedTime: b.time
      });
      // Counter-H1 SELL FVG that v7 MUST block
      zones.push({
        side: 'SELL',
        low: Number((b.high - 1.0).toFixed(2)),
        high: Number((b.high + 2.0).toFixed(2)),
        ce: Number((b.high + 0.5).toFixed(2)),
        formedIndex: idx,
        formedTime: b.time
      });
    }
    return {
      structure: {
        trendByTime: slice.map(c => ({ time: c.time, trend: 'BULL' }))
      },
      poi: { historyFvg: zones, fvg: zones, historyOb: [], ob: [], historyIfvg: [], ifvg: [], historyBb: [], bb: [] },
      liquidity: { sweeps: [] }
    };
  };

  // Make subsequent bars dip to touch the zone CE and rally +12 USD to TP1
  for (let i = 10; i < m15Candles.length - 4; i += 24) {
    const dip = m15Candles[i].low - 0.5;
    m15Candles[i + 1].low = Math.min(m15Candles[i + 1].low, dip + 4.5);
    m15Candles[i + 1].close = dip + 5.0;
    m15Candles[i + 2].low = dip;
    m15Candles[i + 2].high = dip + 4.0;
    m15Candles[i + 3].high = dip + 14.0;
    m15Candles[i + 3].close = dip + 13.0;
  }

  const endMs = m15Candles[m15Candles.length - 1].time * 1000;
  const existingState = {
    version: 2,
    poiRecords: [
      {
        id: 'POI:M15:OB:BUY:3990.0-3993.0',
        side: 'BUY',
        tf: 'M15',
        kind: 'OB',
        low: 3990,
        high: 3993,
        ce: 3991.5,
        sl: 3983.5,
        tp1: 4003.5,
        tp2: 4011.5,
        touchedAt: endMs - 12 * 3600 * 1000,
        lastTouchAt: endMs - 12 * 3600 * 1000,
        status: 'TP1_HIT',
        source: 'LIVE'
      },
      {
        id: 'POI:M15:FVG:SELL:4010.0-4012.0',
        side: 'SELL',
        tf: 'M15',
        kind: 'FVG',
        low: 4010,
        high: 4012,
        ce: 4011,
        sl: 4019,
        tp1: 3999,
        tp2: 3991,
        touchedAt: endMs - 36 * 3600 * 1000,
        lastTouchAt: endMs - 36 * 3600 * 1000,
        status: 'SL_HIT',
        source: 'BACKFILL',
        engineVersion: 6
      }
    ],
    timelineEvents: [],
    dailyArchive: {}
  };

  const res = backfillMultiDayWalkForward({
    m15Candles,
    h1Candles,
    calculateIndicators: fakeCalc,
    days: 30,
    stepHours: 12,
    nowMs: endMs,
    existingState
  });

  assert.ok(res.state.poiRecords.some(r => r.id === 'POI:M15:OB:BUY:3990.0-3993.0' && r.source === 'LIVE'), 'Must preserve LIVE POI records');
  assert.ok(!res.state.poiRecords.some(r => r.id === 'POI:M15:FVG:SELL:4010.0-4012.0'), 'Must purge stale pre-v7 BACKFILL records inside window');
  assert.ok(res.state.poiRecords.every(r => r.source === 'LIVE' || r.side === 'BUY'), 'v7 H1 BULLISH filter must block all counter-H1 SELL backfill records');
  assert.ok(res.daysCovered >= 2, `Expected >=2 covered days, got ${res.daysCovered}`);
  assert.ok(Object.keys(res.state.dailyArchive).length >= 2, 'dailyArchive must be rebuilt across walked days');
  assert.ok(res.rangeStartKey && res.rangeEndKey && res.rangeStartKey <= res.rangeEndKey);
});

test('Mapping POI Engine v10: Hybrid Rejection skips falling knives, enforces Honest BEP stop-out, and scales SL via ATR14', () => {
  assert.equal(BACKFILL_ENGINE_VERSION, 10);
  const t0 = Math.floor(Date.UTC(2026, 10, 20, 13, 0, 0) / 1000); // 21:00 WITA (NY Distribution)
  const makeBar = (idx, o, h, l, c) => ({
    openTime: t0 + idx * 900,
    closeTime: t0 + (idx + 1) * 900,
    open: o,
    high: h,
    low: l,
    close: c
  });

  const buyZone = { side: 'BUY', tf: 'M15', kind: 'FVG', low: 4000, high: 4004, ce: 4002, formedIndex: 0 };

  // Case A: Falling knife (slices straight through CE and closes bearish without rejecting) -> skipped!
  const knifeCandles = [
    makeBar(0, 4008, 4010, 4006, 4009),
    makeBar(1, 4009, 4010, 4005, 4007),
    makeBar(2, 4007, 4007.5, 3999, 3999.5), // bearish close below CE
    makeBar(3, 3999.5, 4000, 3992, 3993)    // hits SL without ever rejecting
  ];
  const knifeRes = evaluateZoneLifecycleOnCandles(
    buyZone,
    knifeCandles,
    48 * 3600 * 1000,
    (t0 + 5 * 900) * 1000,
    { requireRejection: true }
  );
  assert.equal(knifeRes, null, 'Hybrid Rejection must skip falling-knife breakdown with no bullish close');

  // Case B: Clean bullish rejection close above CE -> tight SL anchored to rejection wick - $2.00 (min 45p) -> hits TP2
  const rejCandles = [
    makeBar(0, 4008, 4010, 4006, 4009),
    makeBar(1, 4009, 4010, 4005, 4007),
    makeBar(2, 4003.0, 4005.0, 4000.5, 4004.0), // wick touches CE 4002, closes bullish at 4004 > CE
    makeBar(3, 4004.0, 4018.5, 4003.5, 4017.5)  // rallies +$14.5 (> 2.5R on tight SL $5.5) -> TP2_HIT
  ];
  const rejRes = evaluateZoneLifecycleOnCandles(
    buyZone,
    rejCandles,
    48 * 3600 * 1000,
    (t0 + 5 * 900) * 1000,
    { requireRejection: true }
  );
  assert.ok(rejRes, 'Clean rejection close must produce a valid v9 record');
  assert.equal(rejRes.entryMode, 'REJECTION');
  assert.equal(rejRes.ce, 4004);
  assert.equal(rejRes.sl, 3998.5); // wick 4000.5 - 2.0 = 3998.5 (risk $5.50 = 55p, within 45p-100p)
  assert.equal(rejRes.status, 'TP2_HIT');
  assert.ok(rejRes.tp3 > rejRes.tp2, 'Must populate Runner TP3 (3.5R)');

  // Case C: Honest BEP stop-out (v9 bugfix): TP1 hit -> price retraces to CE (BEP) -> later surges past TP2 MUST stay TP1_HIT!
  const bepCandles = [
    makeBar(0, 4008, 4010, 4006, 4009),
    makeBar(1, 4009, 4010, 4005, 4007),
    makeBar(2, 4004, 4005, 4001.5, 4004.5), // touches CE 4002
    makeBar(3, 4004.5, 4014.0, 4004.0, 4013.5), // hits TP1 (4012.5)
    makeBar(4, 4013.5, 4014.0, 4001.0, 4003.0), // retraces back through CE 4002 -> BEP stopped!
    makeBar(5, 4003.0, 4030.0, 4003.0, 4029.0)  // later surges past TP2 -> must NOT upgrade to TP2_HIT
  ];
  const bepRes = evaluateZoneLifecycleOnCandles(
    { ...buyZone, sl: 3995.0, tp1: 4012.5, tp2: 4020.0 },
    bepCandles,
    48 * 3600 * 1000,
    (t0 + 6 * 900) * 1000
  );
  assert.ok(bepRes);
  assert.equal(bepRes.status, 'TP1_HIT', 'Honest BEP must stop runner at TP1_HIT when price retraces to CE');
  assert.equal(bepRes.bepStopped, true);

  // Case D: Scale-invariant ATR14 SL at $4,500+ Gold (ATR $10.5 -> SL scales proportionally > $15)
  const highVolSl = computeGoldSlPrice('BUY', 4500, 4512, 4506, 'M15', NaN, { atr14: 10.5 });
  const highVolRisk = 4506 - highVolSl;
  assert.ok(highVolRisk >= 15.0 && highVolRisk <= 29.5, `ATR $10.5 SL must scale cleanly ($15-$29.5), got $${highVolRisk}`);
});

test('Mapping POI Engine v10: detectCausalJudasAndSweepSetups restricts Judas & Sweep to DST-exact NY COMEX (08:00-09:59 NY) and blocks Pre-NY/London/counter-H1', () => {
  // Winter EST (UTC-5): Asia 18:00-01:45 EST (23:00Z prev - 06:45Z), London+Pre-NY 02:00-07:45 EST (07:00Z-12:45Z), NY COMEX Open 08:00 EST (13:00Z = 21:00 WITA)
  const asiaStartSec = Math.floor(Date.UTC(2026, 10, 19, 23, 0, 0) / 1000); // 2026-11-20 07:00 WITA / 18:00 EST
  const bars = [];
  // 28 Asia M15 bars (07:00-13:45 WITA) inside range [4000, 4020]
  for (let i = 0; i < 28; i += 1) {
    const t = asiaStartSec + i * 900;
    const isPeak = i === 10;
    const isTrough = i === 18;
    bars.push({
      openTime: t,
      closeTime: t + 900,
      open: 4010,
      high: isPeak ? 4020 : 4015,
      low: isTrough ? 4000 : 4005,
      close: 4011
    });
  }
  // 28 London + Pre-NY Trap M15 bars (06:00Z-12:45Z / 01:00-07:45 EST): quiet consolidation inside Asia range
  for (let i = 28; i < 56; i += 1) {
    const t = asiaStartSec + i * 900;
    bars.push({ openTime: t, closeTime: t + 900, open: 4012, high: 4018.5, low: 4006, close: 4014 });
  }
  // Bar 56 (13:00Z = 08:00 EST NY COMEX Open / 21:00 WITA): approaches Asia High
  const n0 = asiaStartSec + 56 * 900;
  bars.push({ openTime: n0, closeTime: n0 + 900, open: 4015, high: 4019.5, low: 4014, close: 4018.5 });
  // Bar 57 (13:15Z = 08:15 EST NY COMEX Judas): sweeps above Asia High 4020 -> 4023.0 and closes bearish inside at 4018.0
  const n1 = asiaStartSec + 57 * 900;
  bars.push({ openTime: n1, closeTime: n1 + 900, open: 4019.5, high: 4023.0, low: 4017.5, close: 4018.0 });
  // Bar 58 (13:30Z = 08:30 EST): drops cleanly past ATR-adaptive TP2
  const n2 = asiaStartSec + 58 * 900;
  bars.push({ openTime: n2, closeTime: n2 + 900, open: 4018.0, high: 4018.5, low: 3978.0, close: 3980.0 });

  const nowMs = (n2 + 1800) * 1000;
  const h1Bear = [{ time: asiaStartSec, trend: 'BEAR' }];
  const h1Bull = [{ time: asiaStartSec, trend: 'BULL' }];

  const bearSetups = detectCausalJudasAndSweepSetups({
    m15Candles: bars,
    h1TrendSeries: h1Bear,
    nowMs,
    lookbackMs: 48 * 3600 * 1000
  });
  const judasSell = bearSetups.find(r => r.kind === 'JUDAS' && r.side === 'SELL');
  assert.ok(judasSell, 'H1 BEAR must detect NY COMEX Judas SELL after Asia High sweep & reclaim at 08:15 EST');
  assert.equal(judasSell.status, 'TP2_HIT');
  assert.equal(judasSell.entryMode, 'REJECTION');

  // Same sweep under H1 BULL must be strictly blocked (never counter-H1 Judas!)
  const bullSetups = detectCausalJudasAndSweepSetups({
    m15Candles: bars,
    h1TrendSeries: h1Bull,
    nowMs,
    lookbackMs: 48 * 3600 * 1000
  });
  assert.equal(bullSetups.filter(r => r.kind === 'JUDAS' && r.side === 'SELL').length, 0, 'Counter-H1 NY Judas SELL must be blocked');

  // Verify calendar & breakdown track JUDAS & SWEEP buckets accurately
  const mockSweep = { ...judasSell, id: 'POI:M15:SWEEP:SELL:1', kind: 'SWEEP' };
  const daySum = summarizePoiDayFromRecords([judasSell, mockSweep], '2026-11-20');
  assert.equal(daySum.judasTotal, 1);
  assert.equal(daySum.sweepTotal, 1);

  const bd = summarizePoiBreakdown([judasSell, mockSweep], 'ALL', nowMs);
  assert.ok(bd.byKind.some(k => k.key === 'JUDAS' && k.total === 1));
  assert.ok(bd.byKind.some(k => k.key === 'SWEEP' && k.total === 1));
});

test('Mapping POI Engine v8: selectActiveLiveJudasOrSweep filters stale/resolved setups, prioritizes JUDAS, and flags chase warnings', () => {
  const refMs = Date.UTC(2026, 10, 20, 8, 0, 0); // 16:00 WITA
  const baseSweep = {
    id: 'POI:M15:SWEEP:BUY:1',
    side: 'BUY',
    tf: 'M15',
    kind: 'SWEEP',
    label: 'SSL Sweep Reversal',
    low: 4000,
    high: 4003,
    ce: 4004,
    sl: 3998,
    tp1: 4013,
    tp2: 4019,
    tp3: 4025,
    touchedAt: refMs - 15 * 60 * 1000,
    status: 'TESTING'
  };
  const baseJudas = {
    ...baseSweep,
    id: 'POI:M15:JUDAS:BUY:2',
    kind: 'JUDAS',
    label: 'London Judas · Sweep Asia Low',
    touchedAt: refMs - 30 * 60 * 1000
  };
  const resolvedOld = { ...baseJudas, id: 'POI:M15:JUDAS:BUY:3', status: 'TP2_HIT' };
  const staleSweep = { ...baseSweep, id: 'POI:M15:SWEEP:BUY:4', touchedAt: refMs - 5 * 3600 * 1000 };

  // 1. Prioritizes fresh active JUDAS over SWEEP, ignores TP2_HIT and stale
  const picked = selectActiveLiveJudasOrSweep([resolvedOld, staleSweep, baseSweep, baseJudas], {
    lastCandleMs: refMs,
    livePrice: 4004.5
  });
  assert.ok(picked);
  assert.equal(picked.kind, 'JUDAS');
  assert.equal(picked.entryState, 'READY');
  assert.equal(picked.slPips, 60);

  // 2. Chase warning when price already moved > 0.65 * risk ($3.9) in favor
  const chased = selectActiveLiveJudasOrSweep([baseSweep], {
    lastCandleMs: refMs,
    livePrice: 4009.5
  });
  assert.equal(chased.entryState, 'CHASE_WARN');
  assert.match(chased.stateLabel, /Jangan Kejar/);

  // 3. Live SL breach returns null (never show dead trade!)
  const dead = selectActiveLiveJudasOrSweep([baseSweep], {
    lastCandleMs: refMs,
    livePrice: 3997.0
  });
  assert.equal(dead, null);
});

test('Audit Fixes: computeGoldSlPrice preserveStructural keeps SL outside invalidation and rollover candles mark broken swings swept', () => {
  // 1) Explicit structural SL at $3665.20 (12.80 below CE $3678.00):
  // Default clamps to $10.00 ($3668.00), while preserveStructural keeps honest $3665.20 outside Protected Low!
  const clampedSl = computeGoldSlPrice('BUY', 3676.0, 3680.0, 3678.0, 'M15', 3665.20);
  assert.equal(clampedSl, 3668.0);
  const honestSl = computeGoldSlPrice('BUY', 3676.0, 3680.0, 3678.0, 'M15', 3665.20, { preserveStructural: true });
  assert.equal(honestSl, 3665.2);

  // 2) Swing High formed before rollover (03:00 WITA), broken during dead rollover (05:00 WITA),
  // must NOT trigger a phantom Sweep Reversal after 07:00 WITA on a second touch
  const startSec = Math.floor(Date.UTC(2026, 10, 19, 17, 0, 0) / 1000); // 01:00 WITA
  const bars = [];
  for (let i = 0; i < 32; i += 1) {
    const t = startSec + i * 900; // 01:00 WITA -> 08:45 WITA
    // Pivot high at i=6 (02:30 WITA) = 4020
    let o = 4010, h = 4012, l = 4008, c = 4010;
    if (i === 6) { o = 4015; h = 4020; l = 4014; c = 4016; }
    // Rollover candle at i=16 (05:00 WITA) breaks decisively above 4020 -> 4024
    if (i === 16) { o = 4015; h = 4024; l = 4014; c = 4022; }
    // Post-rollover candle at i=25 (07:15 WITA) pokes 4021 and closes bearish below 4020
    if (i === 25) { o = 4019.5; h = 4021.0; l = 4016; c = 4017.0; }
    bars.push({ openTime: t, closeTime: t + 900, open: o, high: h, low: l, close: c });
  }
  const h1Bear = [{ time: startSec, trend: 'BEAR' }];
  const sweeps = detectCausalJudasAndSweepSetups({
    m15Candles: bars,
    h1TrendSeries: h1Bear,
    nowMs: (startSec + 32 * 900) * 1000,
    lookbackMs: 48 * 3600 * 1000
  });
  const phantom = sweeps.filter(r => r.kind === 'SWEEP' && r.side === 'SELL' && r.low <= 4020.5 && r.high >= 4020.0);
  assert.equal(phantom.length, 0, 'Swing High already swept during dead rollover must not re-fire post-07:00 WITA');
});

test('Regression: causal closeTime filtering, unconditional sw.swept in NY_COMEX, CE fill timestamp + Ask spread, and day-scoped makePoiId', () => {
  // 1) makePoiId includes day key when timeRef is supplied so same-price POIs on different days do not collide
  const tDay1 = Date.UTC(2026, 4, 1, 8, 0, 0);
  const tDay2 = Date.UTC(2026, 4, 5, 8, 0, 0);
  const b1 = [
    { openTime: Math.floor(tDay1 / 1000), closeTime: Math.floor(tDay1 / 1000) + 900, open: 3604, high: 3606, low: 3600, close: 3605 },
    { openTime: Math.floor(tDay1 / 1000) + 900, closeTime: Math.floor(tDay1 / 1000) + 1800, open: 3605, high: 3606, low: 3600.5, close: 3604 },
    { openTime: Math.floor(tDay1 / 1000) + 1800, closeTime: Math.floor(tDay1 / 1000) + 2700, open: 3604, high: 3616, low: 3603, close: 3615 }
  ];
  const b2 = [
    { openTime: Math.floor(tDay2 / 1000), closeTime: Math.floor(tDay2 / 1000) + 900, open: 3604, high: 3606, low: 3600, close: 3605 },
    { openTime: Math.floor(tDay2 / 1000) + 900, closeTime: Math.floor(tDay2 / 1000) + 1800, open: 3605, high: 3606, low: 3600.5, close: 3604 },
    { openTime: Math.floor(tDay2 / 1000) + 1800, closeTime: Math.floor(tDay2 / 1000) + 2700, open: 3604, high: 3616, low: 3603, close: 3615 }
  ];
  const r1 = evaluateZoneLifecycleOnCandles({ side: 'BUY', tf: 'M15', kind: 'FVG', low: 3600, high: 3603, ce: 3601.5, formedIndex: 0 }, b1, 48 * 3600 * 1000, tDay1 + 7200_000);
  const r2 = evaluateZoneLifecycleOnCandles({ side: 'BUY', tf: 'M15', kind: 'FVG', low: 3600, high: 3603, ce: 3601.5, formedIndex: 0 }, b2, 48 * 3600 * 1000, tDay2 + 7200_000);
  assert.ok(r1 && r2);
  assert.notEqual(r1.id, r2.id, 'Same-price POIs on different days must produce distinct IDs');

  // 2) LIMIT_CE uses ceFillIdx timestamp for touchedAt and requires Ask (low + spreadUsd <= ce) on BUY Limit
  const tCe = Math.floor(Date.UTC(2026, 4, 1, 13, 0, 0) / 1000);
  const mk = (idx, o, h, l, c) => ({ openTime: tCe + idx * 900, closeTime: tCe + (idx + 1) * 900, open: o, high: h, low: l, close: c });
  const ceCandles = [
    mk(0, 3600, 3604, 3599, 3603),
    mk(1, 3605, 3606, 3602.5, 3604.5), // outer-edge touch only [3600, 3603], CE=3601.5 NOT touched
    mk(2, 3604.5, 3605, 3601.3, 3604), // low 3601.3 + spread 0.30 = 3601.6 > CE 3601.5 -> Ask did NOT fill!
    mk(3, 3604, 3604.5, 3601.0, 3603.5), // low 3601.0 + spread 0.30 = 3601.3 <= CE 3601.5 -> fills HERE (idx 3)!
    mk(4, 3603.5, 3616, 3603, 3615)
  ];
  const ceRes = evaluateZoneLifecycleOnCandles({ side: 'BUY', tf: 'M15', kind: 'FVG', low: 3600, high: 3603, ce: 3601.5, formedIndex: 0 }, ceCandles, 48 * 3600 * 1000, (tCe + 6 * 900) * 1000);
  assert.ok(ceRes);
  assert.equal(ceRes.touchedAt, ceCandles[3].openTime * 1000, 'LIMIT_CE touchedAt must be ceFillIdx timestamp (Ask <= CE), not outer-edge bar');

  // 3) Unconditional sw.swept in NY_COMEX: Swing High broken while h1Dir===1 must NOT refire later if H1 turns BEAR
  const nyBase = Math.floor(Date.UTC(2026, 10, 20, 10, 0, 0) / 1000); // 05:00 EST
  const swBars = [];
  for (let i = 0; i < 36; i += 1) {
    const t = nyBase + i * 900;
    let o = 4000, h = 4002, l = 3998, c = 4000;
    if (i === 5) { o = 4008; h = 4015; l = 4007; c = 4009; } // Pivot High at 06:15 EST (confirmed at i=8)
    if (i === 14) { o = 4010; h = 4018; l = 4009; c = 4017; } // 08:30 EST (NY_COMEX) breaks 4015 while H1 is BULL
    if (i === 24) { o = 4014; h = 4016; l = 4010; c = 4011; } // 11:00 EST (NY_COMEX) pokes 4015 after H1 flipped BEAR
    swBars.push({ openTime: t, closeTime: t + 900, open: o, high: h, low: l, close: c });
  }
  const h1Flip = [
    { time: nyBase - 3600, closeTime: nyBase, trend: 'BULL' },
    { time: swBars[20].openTime - 3600, closeTime: swBars[20].openTime, trend: 'BEAR' }
  ];
  const swRes = detectCausalJudasAndSweepSetups({ m15Candles: swBars, h1TrendSeries: h1Flip, nowMs: (nyBase + 36 * 900) * 1000, lookbackMs: 48 * 3600 * 1000 });
  const staleRefire = swRes.filter(r => r.kind === 'SWEEP' && r.side === 'SELL' && r.touchedAt === swBars[24].closeTime * 1000);
  assert.equal(staleRefire.length, 0, 'Swing High already swept during H1 BULL in NY_COMEX must not refire when H1 turns BEAR');
});







