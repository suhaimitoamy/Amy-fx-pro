import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  PATTERN_ENGINE_VERSION,
  extractWindowFeatures,
  computePatternSimilarity,
  findMatchingHistoricalPatterns,
  computePatternEvidenceSummary,
  buildDeterministicPatternBrief,
  buildComparisonChartModel
} from '../app/src/main/assets/apps/mapping/js/ict-workspace/pattern-recognition-engine.js';

function makeSeries(basePrice, deltas, startTs = 1710000000) {
  const out = [];
  let p = basePrice;
  for (let i = 0; i < deltas.length; i++) {
    const d = deltas[i];
    const o = p;
    const c = o + d;
    const h = Math.max(o, c) + 0.6;
    const l = Math.min(o, c) - 0.5;
    out.push({ time: startTs + i * 900, open: o, high: h, low: l, close: c });
    p = c;
  }
  return out;
}

test('Pattern engine exports version and invariant normalization across XAUUSD price regimes ($1,850 vs $4,500)', () => {
  assert.equal(PATTERN_ENGINE_VERSION, 'v1.0');
  const deltas = [1.2, 0.8, 1.5, -0.4, 1.1, 0.9, -0.7, 1.3, 0.6, -1.2, -1.5, -0.9, 0.4, -1.1, -0.8, 0.3, -0.9, -1.4, -0.5, 0.7];
  const lowGold = makeSeries(1850, deltas);
  const highGold = makeSeries(4500, deltas);

  const fLow = extractWindowFeatures(lowGold, { session: 'NY', h1Bias: -1, drPct: 68 });
  const fHigh = extractWindowFeatures(highGold, { session: 'NY', h1Bias: -1, drPct: 68 });
  assert.ok(fLow && fHigh);
  assert.equal(fLow.zClose.length, 20);

  // Build synthetic library candidate from lowGold
  const bp = lowGold[19].close;
  const cand = {
    id: 'M15_20220501_2100',
    tf: 'M15',
    day: '2022-05-01',
    ses: 'NY',
    h1: -1,
    dr: 68,
    er: fLow.er,
    atr: fLow.atr,
    bp,
    pb: lowGold.map(b => [b.open - bp, b.high - bp, b.low - bp, b.close - bp]),
    fb: [[0, 1, -2.5, -2.2]],
    o15: [-1, -1.1, 0.2, 1.4],
    o30: [-1, -1.5, 0.2, 1.8],
    o60: [-1, -2.0, 0.3, 2.2]
  };

  const sim = computePatternSimilarity(fHigh, cand);
  assert.ok(sim.score >= 95, `Expected scale-invariant similarity >= 95%, got ${sim.score}`);
});

test('Pattern retrieval enforces 1-day deduplication and strict CONTEXT vs ALL filter', () => {
  const deltas = [0.8, 1.0, 0.7, 1.2, 0.6, 0.9, -0.4, -0.9, -1.1, -0.8, -0.6, 0.4, 0.8, 1.1, 0.5, -0.3, -0.8, -1.2, -0.7, -0.9];
  const queryCandles = makeSeries(3200, deltas);
  const qf = extractWindowFeatures(queryCandles, { session: 'LONDON', h1Bias: -1, drPct: 72 });
  const bp = queryCandles[19].close;
  const basePb = queryCandles.map(b => [b.open - bp, b.high - bp, b.low - bp, b.close - bp]);

  const lib = [
    // Duplicate same day should be collapsed to 1 match
    { id: 'A1', tf: 'M15', day: '2024-03-10', wita: '2024-03-10 15:00', ses: 'LONDON', h1: -1, dr: 70, er: qf.er, atr: qf.atr, bp: 2180, pb: basePb, fb: [[0, 0.5, -3, -2.5]], o15: [-1, -1.1, 0.1, 1.3], o30: [-1, -1.4, 0.1, 1.6], o60: [-1, -1.9, 0.2, 2.0] },
    { id: 'A2', tf: 'M15', day: '2024-03-10', wita: '2024-03-10 15:15', ses: 'LONDON', h1: -1, dr: 71, er: qf.er, atr: qf.atr, bp: 2181, pb: basePb, fb: [[0, 0.5, -3, -2.5]], o15: [-1, -1.1, 0.1, 1.3], o30: [-1, -1.4, 0.1, 1.6], o60: [-1, -1.9, 0.2, 2.0] },
    // Different session & H1 bias -> excluded under CONTEXT, included under ALL
    { id: 'B1', tf: 'M15', day: '2024-03-14', wita: '2024-03-14 22:00', ses: 'NY', h1: 1, dr: 70, er: qf.er, atr: qf.atr, bp: 2160, pb: basePb, fb: [[0, 2.8, -0.4, 2.4]], o15: [1, 1.2, 1.4, 0.2], o30: [1, 1.5, 1.8, 0.3], o60: [1, 2.1, 2.5, 0.4] }
  ];

  const ctxRes = findMatchingHistoricalPatterns({
    candles: queryCandles,
    libraryPatterns: lib,
    tf: 'M15',
    horizon: '15m',
    filterMode: 'CONTEXT',
    context: { session: 'LONDON', h1Bias: -1, drPct: 72 }
  });
  assert.equal(ctxRes.matches.length, 1);
  assert.equal(ctxRes.matches[0].pattern.id, 'A1');

  const allRes = findMatchingHistoricalPatterns({
    candles: queryCandles,
    libraryPatterns: lib,
    tf: 'M15',
    horizon: '15m',
    filterMode: 'ALL',
    context: { session: 'LONDON', h1Bias: -1, drPct: 72 }
  });
  assert.equal(allRes.matches.length, 2);
});

test('Statistical evidence summary enforces exact count invariant & minimum sample guard (N < 15)', () => {
  const sampleMatches = Array.from({ length: 37 }, (_, i) => ({
    similarity: 74,
    pattern: { id: `P${i}`, h1: i < 24 ? -1 : 1, dr: i < 24 ? 72 : 25, er: i < 24 ? 0.55 : 0.18 },
    outcome: i < 24 ? [-1, -0.8, 0.2, 1.1] : [1, 0.7, 0.9, 0.2]
  }));

  const summary37 = computePatternEvidenceSummary({ matches: sampleMatches, horizon: '15m', currentAtr: 4.0 });
  assert.equal(summary37.total, 37);
  assert.equal(summary37.upCount + summary37.downCount + summary37.flatCount, summary37.total);
  assert.equal(summary37.downCount, 24);
  assert.equal(summary37.upCount, 13);
  assert.equal(summary37.lowSample, false);
  assert.equal(summary37.verdictKind, 'TEND_DOWN');
  assert.ok(summary37.invalidationDrivers.length >= 1);

  const brief = buildDeterministicPatternBrief({
    summary: summary37,
    queryFeat: { session: 'NY', h1Bias: -1, drPct: 72, er: 0.5, atr: 4.2 },
    tf: 'M15',
    horizon: '15m'
  });
  assert.match(brief.leadSentence, /Ditemukan 37 pola historis/);
  assert.match(brief.leadSentence, /24 pola/);
  assert.match(brief.leadSentence, /13 pola/);

  // Low sample guard N = 9 < 15
  const smallSummary = computePatternEvidenceSummary({ matches: sampleMatches.slice(0, 9), horizon: '15m', currentAtr: 4.0 });
  assert.equal(smallSummary.lowSample, true);
  assert.equal(smallSummary.verdictKind, 'LOW_SAMPLE');
});

test('Real xauusd-patterns-v1.json library exists, covers 2022-2026 M15+M5, and builds comparison chart model', () => {
  const jsonPath = path.resolve('app/src/main/assets/apps/mapping/data/xauusd-patterns-v1.json');
  assert.ok(fs.existsSync(jsonPath), 'xauusd-patterns-v1.json must exist');
  const lib = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
  assert.ok(Array.isArray(lib.patterns) && lib.patterns.length >= 2500);
  const m15 = lib.patterns.filter(p => p.tf === 'M15');
  const m5 = lib.patterns.filter(p => p.tf === 'M5');
  assert.ok(m15.length >= 1500 && m5.length >= 1000);

  const live = makeSeries(3300, [1.1, 0.7, -0.5, 1.3, 0.9, -0.6, 1.0, 0.8, -0.4, 0.5, -0.9, -1.2, -0.6, 0.3, -1.0, -0.8, 0.4, -0.7, -1.1, -0.4]);
  const res = findMatchingHistoricalPatterns({
    candles: live,
    libraryPatterns: lib.patterns,
    tf: 'M15',
    horizon: '15m',
    filterMode: 'ALL'
  });
  assert.ok(res.matches.length >= 10, `Expected real dataset matches >= 10, got ${res.matches.length}`);

  const chartModel = buildComparisonChartModel({
    currentCandles: live,
    matchItem: res.matches[0],
    horizon: '15m'
  });
  assert.equal(chartModel.currentBars.length, 20);
  assert.equal(chartModel.twinPastCount, 20);
  assert.ok(chartModel.twinFutureCount >= 1);
  assert.ok(Number.isFinite(chartModel.twinBounds.min) && chartModel.twinBounds.max > chartModel.twinBounds.min);
});

test('Mapping HTML integrates Tab 3 Pola Historis while leaving Chart Gold panel intact', () => {
  const html = fs.readFileSync(path.resolve('app/src/main/assets/apps/mapping/index.html'), 'utf-8');
  assert.match(html, /id="tab-workspace-pattern"[^>]*data-workspace-tab="PATTERNS"/);
  assert.match(html, /id="cockpit-view-patterns"[^>]*role="tabpanel"/);
  assert.match(html, /id="btn-open-patterns-tab"/);
  assert.match(html, /id="pat-svg-current"/);
  assert.match(html, /id="pat-svg-twin"/);
  assert.match(html, /class="[^"]*gold-price-panel[^"]*"/);
});

