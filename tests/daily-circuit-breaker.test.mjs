import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DAILY_GUARD_SNAPSHOT_KEY,
  readDailyCircuitBreaker,
  computeDynamicRiskSizing
} from '../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-quant-engine.js';

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); }
  };
}

// Fixed WITA date: 2026-11-30 10:00 WITA = 2026-11-30T02:00:00Z
const NOW_WITA_MS = Date.parse('2026-11-30T02:00:00Z');

test('readDailyCircuitBreaker: reads live WITA snapshot when dayKey matches today', () => {
  const store = createMemoryStorage({
    [DAILY_GUARD_SNAPSHOT_KEY]: {
      status: 'LOCKED',
      dayKey: '2026-11-30',
      lossCount: 2,
      maxLosses: 2,
      remainingLosses: 0,
      netUsd: -150,
      dailyLossUsd: 150,
      maxLossUsd: 150,
      headline: 'Batas SL Harian Tercapai'
    }
  });
  const res = readDailyCircuitBreaker(store, NOW_WITA_MS);
  assert.equal(res.status, 'LOCKED');
  assert.equal(res.locked, true);
  assert.equal(res.lossCount, 2);
  assert.equal(res.netUsd, -150);
});

test('readDailyCircuitBreaker: resets automatically when persisted snapshot is from yesterday WITA', () => {
  const store = createMemoryStorage({
    [DAILY_GUARD_SNAPSHOT_KEY]: {
      status: 'LOCKED',
      dayKey: '2026-11-29',
      lossCount: 3,
      maxLosses: 2,
      netUsd: -220
    }
  });
  const res = readDailyCircuitBreaker(store, NOW_WITA_MS);
  assert.equal(res.status, 'SAFE');
  assert.equal(res.locked, false);
  assert.equal(res.dayKey, '2026-11-30');
});

test('readDailyCircuitBreaker: computes fallback from journals while excluding backtest-lab', () => {
  const store = createMemoryStorage({
    amy_daily_loss_guard_v1: { enabled: true, maxLosses: 2, maxLossUsd: 200 },
    'tradingLibraryManager.journals.v1': [
      {
        id: 'backtest-lab',
        trades: [
          { closedAt: '2026-11-30T01:00:00Z', result: 'LOSS', pnl: -500 },
          { closedAt: '2026-11-30T01:15:00Z', result: 'LOSS', pnl: -500 }
        ]
      },
      {
        id: 'real-main',
        trades: [
          { closedAt: '2026-11-30T01:20:00Z', result: 'LOSS', pnl: -60 }
        ]
      }
    ]
  });
  const res = readDailyCircuitBreaker(store, NOW_WITA_MS);
  assert.equal(res.status, 'WARNING');
  assert.equal(res.warning, true);
  assert.equal(res.lossCount, 1);
  assert.equal(res.remainingLosses, 1);
  assert.equal(res.netUsd, -60);
});

test('readDailyCircuitBreaker: respects OFF configuration', () => {
  const store = createMemoryStorage({
    amy_daily_loss_guard_v1: { enabled: false, maxLosses: 2, maxLossUsd: 0 }
  });
  const res = readDailyCircuitBreaker(store, NOW_WITA_MS);
  assert.equal(res.status, 'OFF');
  assert.equal(res.locked, false);
});

test('computeDynamicRiskSizing: locks sizing at 0x on LOCKED guard and caps at 0.5x on WARNING guard', () => {
  const baseArgs = {
    baseRiskPct: 1.5,
    side: 'BUY',
    kind: 'FVG',
    regime: { ready: true, regime: 'TREND_EXPANSION' },
    edge: { hasData: true, shrunkExpR: 0.45, sampleSize: 20 },
    sessionGuard: { blocked: false, label: 'London Killzone' },
    verdict: { skip: false, grade: 'A+', score: 5 }
  };

  const locked = computeDynamicRiskSizing({
    ...baseArgs,
    dailyGuard: { status: 'LOCKED', lossCount: 2, maxLosses: 2 }
  });
  assert.equal(locked.multiplier, 0);
  assert.equal(locked.suggestedRiskPct, 0);
  assert.equal(locked.lockedByGuard, true);
  assert.match(locked.shortLabel, /Cooling-Off/i);

  const warning = computeDynamicRiskSizing({
    ...baseArgs,
    dailyGuard: { status: 'WARNING', lossCount: 1, maxLosses: 2, remainingLosses: 1 }
  });
  assert.equal(warning.multiplier, 0.5);
  assert.equal(warning.suggestedRiskPct, 0.75);
  assert.ok(warning.reasons.some(r => /Daily Guard/i.test(r)));

  const safe = computeDynamicRiskSizing({
    ...baseArgs,
    dailyGuard: { status: 'SAFE', lossCount: 0, maxLosses: 2 }
  });
  assert.equal(safe.multiplier, 1);
  assert.equal(safe.suggestedRiskPct, 1.5);
});
