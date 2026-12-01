import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import '../app/src/main/assets/apps/shared/discipline-leak-audit.js';

const {
  classifyJournalDiscipline,
  computeDisciplineLeakAudit
} = globalThis.AmyDisciplineAudit;

const NOW = Date.parse('2026-11-29T10:00:00Z');
const DAY = 86400000;

describe('Audit Kebocoran Disiplin — classifyJournalDiscipline', () => {
  it('classifies clean Mapping SOP trade as COMPLIANT without early exit', () => {
    const res = classifyJournalDiscipline({
      source: 'mapping-poi',
      setup: 'ICT FVG M15 · A',
      result: 'Win',
      riskReward: 2.0,
      followedPlan: 'Ya',
      mistake: 'Tidak ada',
      emotion: 'Tenang',
      evaluation: '[Rencana POI Mapping] Kelayakan: A',
      meta: { entry: 2650, sl: 2645, tp1: 2657.5, tp2: 2662.5 },
      createdAt: NOW - DAY
    });

    assert.equal(res.status, 'COMPLIANT');
    assert.equal(res.isViolation, false);
    assert.equal(res.isEarlyExit, false);
    assert.equal(res.isMappingLinked, true);
    assert.equal(res.deltaR, 2);
  });

  it('flags FOMO / Skip violation and attributes concrete cause', () => {
    const res = classifyJournalDiscipline({
      setup: 'ICT OB M15',
      result: 'Loss',
      riskReward: 1.5,
      followedPlan: 'Tidak',
      mistake: 'FOMO kejar harga padahal Kelayakan: SKIP',
      emotion: 'FOMO',
      createdAt: NOW - 2 * DAY
    });

    assert.equal(res.status, 'VIOLATION');
    assert.equal(res.isViolation, true);
    assert.equal(res.deltaR, -1);
    assert.equal(res.causeKey, 'Entry Saat Status Skip');
  });

  it('detects early exit on winning trade that closed well below planned TP1 without false-flagging SOP violation', () => {
    const res = classifyJournalDiscipline({
      setup: 'ICT FVG M15',
      result: 'Win',
      pnlMoney: 40,
      riskMoney: 100, // 0.40R realized vs planned 1.50R
      followedPlan: 'Ya',
      mistake: 'Cut profit terlalu cepat',
      emotion: 'Fear takut balik',
      meta: { entry: 2650, sl: 2645, tp1: 2657.5 }, // planned 1.5R
      createdAt: NOW - DAY
    });

    assert.equal(res.isViolation, false);
    assert.equal(res.isEarlyExit, true);
    assert.equal(res.causeKey, 'Cut Profit Dini');
    assert.equal(res.deltaR, 0.4);
    assert.equal(res.plannedRR, 1.5);
    assert.equal(res.missedR, 1.1);
  });
});

describe('Audit Kebocoran Disiplin — computeDisciplineLeakAudit (Mapping vs Jurnal)', () => {
  const samplePois = [
    { status: 'TP2_HIT', ce: 2650, sl: 2645, tp1: 2657.5, tp2: 2662.5, resolvedAt: NOW - 3 * DAY }, // +2.5R
    { status: 'TP1_HIT', ce: 2660, sl: 2655, tp1: 2667.5, tp2: 2672.5, resolvedAt: NOW - 2 * DAY }, // +1.5R
    { status: 'SL_HIT', ce: 2670, sl: 2665, tp1: 2677.5, tp2: 2682.5, resolvedAt: NOW - 2 * DAY },  // -1.0R
    { status: 'TP1_HIT', ce: 2655, sl: 2650, tp1: 2662.5, tp2: 2667.5, resolvedAt: NOW - 1 * DAY }  // +1.5R
  ]; // Mapping benchmark: 4 POIs, 3W/1L (75% WR), total +4.5R => Exp +1.13R/trd

  it('computes honest empty state when no closed journal trades exist', () => {
    const res = computeDisciplineLeakAudit({
      journalEntries: [{ result: '', setup: 'ICT FVG' }],
      poiRecords: samplePois,
      nowMs: NOW
    });
    assert.equal(res.empty, true);
    assert.equal(res.status, 'EMPTY');
    assert.equal(res.mappingBenchmark.available, true);
    assert.equal(res.mappingBenchmark.count, 4);
  });

  it('separates SOP-compliant vs violation trades, computes execution gap vs Mapping, and ranks top leak causes', () => {
    const journalEntries = [
      // 3 disciplined wins (+2R, +1.5R, +0.4R early exit)
      { result: 'Win', riskReward: 2.0, followedPlan: 'Ya', setup: 'ICT FVG M15', createdAt: NOW - 4 * DAY },
      { result: 'Win', riskReward: 1.5, followedPlan: 'Ya', setup: 'ICT OB M15', createdAt: NOW - 3 * DAY },
      { result: 'Win', pnlMoney: 40, riskMoney: 100, followedPlan: 'Ya', emotion: 'Takut balik cut profit', meta: { entry: 2650, sl: 2645, tp1: 2657.5 }, createdAt: NOW - 2 * DAY },
      // 1 disciplined loss (-1R)
      { result: 'Loss', riskReward: 2.0, followedPlan: 'Ya', mistake: 'Tidak ada', setup: 'ICT FVG M15', createdAt: NOW - 2 * DAY },
      // 2 FOMO violation losses (-1R, -1R)
      { result: 'Loss', riskReward: 1.5, followedPlan: 'Tidak', mistake: 'FOMO kejar harga', createdAt: NOW - 1 * DAY },
      { result: 'Loss', riskReward: 1.5, followedPlan: 'Tidak', mistake: 'FOMO masuk telat', createdAt: NOW - 1 * DAY },
      // 1 Revenge violation loss (-1R)
      { result: 'Loss', riskReward: 1.5, followedPlan: 'Tidak', mistake: 'Revenge trade setelah loss', createdAt: NOW - 12 * 3600000 }
    ];

    const res = computeDisciplineLeakAudit({
      journalEntries,
      poiRecords: samplePois,
      range: '30d',
      nowMs: NOW
    });

    assert.equal(res.empty, false);
    assert.equal(res.journalOverall.count, 7);
    assert.equal(res.compliant.count, 4);
    assert.equal(res.violation.count, 3);
    assert.equal(res.journalOverall.complianceRatePct, 57); // 4/7
    assert.equal(res.earlyExit.count, 1);
    assert.equal(res.earlyExit.estimatedMissedR, 1.1);
    assert.equal(res.violation.lostR, 3);
    assert.equal(res.totalLeakedR, 4.1);
    assert.equal(res.status, 'BOCOR_BERAT');

    // Mapping benchmark vs Journal execution gap
    assert.equal(res.mappingBenchmark.available, true);
    assert.equal(res.mappingBenchmark.expectancyR, 1.13);
    assert.equal(res.executionGap.available, true);
    assert.ok(res.executionGap.expDiffR < -0.5, 'Journal expectancy should lag Mapping benchmark due to discipline leaks');
    assert.equal(res.executionGap.tone, 'is-neg');

    // Top causes ranked by leaked R
    assert.ok(res.topCauses.length >= 2);
    assert.equal(res.topCauses[0].key, 'FOMO / Kejar Harga');
    assert.equal(res.topCauses[0].leakedR, 2);
  });

  it('reports DISIPLIN solid when all trades follow SOP with zero leaks', () => {
    const cleanEntries = [
      { result: 'Win', riskReward: 2.0, followedPlan: 'Ya', mistake: 'Tidak ada', createdAt: NOW - 2 * DAY },
      { result: 'Win', riskReward: 1.8, followedPlan: 'Ya', mistake: '-', createdAt: NOW - DAY },
      { result: 'Loss', riskReward: 2.0, followedPlan: 'Ya', mistake: 'Aman', createdAt: NOW - 6 * 3600000 }
    ];
    const res = computeDisciplineLeakAudit({
      journalEntries: cleanEntries,
      poiRecords: samplePois,
      range: '7d',
      nowMs: NOW
    });
    assert.equal(res.status, 'DISIPLIN');
    assert.equal(res.journalOverall.complianceRatePct, 100);
    assert.equal(res.totalLeakedR, 0);
    assert.equal(res.topCauses.length, 0);
  });
});
