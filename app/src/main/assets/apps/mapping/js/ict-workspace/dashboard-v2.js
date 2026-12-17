import { renderReview } from './mapping-review.js';
import { createIndicatorReader } from './mapping-inputs.js';
/**
 * ICT DASHBOARD V3 — Amy FX Pro Modern Glass Cockpit
 * Menggerakkan:
 *   1. Hero Ringkas (Live Price, Bias 3-TF Horizontal, Telemetri Break/Sweep/DOL)
 *   2. Dealing Range Horizontal Gauge (Discount / EQ 50% / Premium + PDH/PDL)
 *   3. Peta Skenario Prioritas + No-Trade Zone
 *   4. Panel Eksekusi POI Terpadu dengan Tab Switch BUY / SELL + Hitung Lot
 */

import {
  computeM15Atr14,
  computeAdaptivePoiBounds,
  evaluatePoiQualityGate,
  detectMarketRegime,
  requiresHybridRejection,
  resolveM15Direction,
  formatPdlPdhRange,
  resolveSsotTelemetry,
  formatTp1Subtitle,
  selectScalperDualLayerPoi,
  evaluateScalperPoiVerdict,
  MAPPING_SESSION_MODES,
  normalizeSessionMode
} from './mapping-accuracy.js';
import { calculateNextGenIndicators } from './nextgen-indicators.js';
import { resolveGoldSessionState } from '../engine/market-session-clock.js';
import {
  ADAPTIVE_TRAIL_MODES,
  ADAPTIVE_MANUAL_MODES,
  ADAPTIVE_PLAYBOOK_META,
  normalizeTrailMode,
  normalizeManualSide,
  analyzeAdaptivePlaybook,
  backfillAdaptivePlaybookTrades,
  evaluateAdaptiveNotificationEvents
} from './adaptive-playbook-engine.js';
import {
  initPatternCockpitView,
  setPatternTabActive,
  notifyPatternMarketUpdated
} from './pattern-cockpit-view.js';
import {
  BACKFILL_ENGINE_VERSION,
  GOLD_SL_MIN_USD,
  GOLD_TIGHT_SL_MIN_USD,
  GOLD_SPREAD_USD,
  computeGoldSlBuffer,
  computeGoldSlPrice,
  computePoiRecordPnl,
  computePoiPortfolioLedger,
  loadHistoryState,
  saveHistoryState,
  backfillFromCandles,
  detectCausalJudasAndSweepSetups,
  selectActiveLiveJudasOrSweep,
  backfillMultiDayWalkForward,
  recordLivePoiProgress,
  collectFreshBackfillAlerts,
  mergeHistoryState,
  filterByRange,
  summarizePoiStats,
  summarizePoiBreakdown,
  buildPoiCalendarMonth,
  getDayPoiRecords,
  getWitaYearMonth,
  witaDateKey,
  formatWitaClock,
  createEmptyHistoryState
} from './mapping-history-engine.js';
import {
  buildMappingJournalPrefill,
  evaluateMappingNewsLock
} from '../engine/cockpit-bridge-helpers.js';
import {
  resolveHeroBiasHeadline,
  resolveMarketActionCue,
  resolvePrimaryDecisionReason,
  formatLotCtaPreview,
  computeBiasCompassModel,
  renderBiasCompassSvg,
  computeDealingLadderModel,
  renderDealingLadderSvg,
  computePoiExecutionRailModel,
  renderPoiExecutionRailHtml,
  renderConfluenceSegmentsHtml
} from './mapping-visuals.js';
import { calculateLotAndRisk, resolveSyncedProfileAccount } from './lot-calculator.js';
import { createDealingRangeChart, computeDealingRangePosition } from './dealing-range-chart.js';
import {
  computeQuantRegime,
  computeEmpiricalEdge,
  computeDynamicRiskSizing,
  computeQuantHealthScorecard,
  computeMacroGoldBridge,
  evaluateMacroAlignment,
  readDailyCircuitBreaker
} from './mapping-quant-engine.js';

(function () {
  'use strict';

  /* ── Helpers ── */
  const $ = id => document.getElementById(id);
  const fmt = v => (Number.isFinite(Number(v)) && Number(v) > 0) ? Number(v).toFixed(2) : '—';
  const fmtRange = (lo, hi) => (fmt(lo) !== '—' && fmt(hi) !== '—') ? `$${fmt(lo)} – $${fmt(hi)}` : '—';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = v => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : NaN; };

  /* ── Active Setup Session Memory (Agar Setup Tidak Menguap Saat Disentuh) ── */
  let activeSellSession = null;
  let activeBuySession = null;

  /* ── Tab Switch BUY / SELL & Latest Plan Cache (untuk Hitung Lot, Alarm Entry, Chart Sync) ── */
  let activePoiTab = 'BUY';
  let userLockedTab = false;
  let latestBuyPlan = null;
  let latestSellPlan = null;
  let latestBuyRailArgs = null;
  let latestSellRailArgs = null;
  let latestLiveSweepPlan = null;
  let latestLiveSweepSignal = null;
  let latestBuyOverlay = null;
  let latestCalendarNewsLock = { level: 'SAFE', locked: false, label: '', message: '' };

  function syncPoiExecutionRail(side, args) {
    const isSell = String(side).toUpperCase() === 'SELL';
    const railEl = $(isSell ? 'sell-plan-rail' : 'buy-plan-rail');
    if (!railEl) return;
    if (!args) {
      railEl.hidden = true;
      railEl.innerHTML = '';
      return;
    }
    const model = computePoiExecutionRailModel(args);
    if (!model.valid) {
      railEl.hidden = true;
      railEl.innerHTML = '';
      return;
    }
    railEl.hidden = false;
    railEl.innerHTML = renderPoiExecutionRailHtml(model);
  }
  let backupBuyOverlay = null;
  let latestSellOverlay = null;
  let backupSellOverlay = null;
  let lastPublishedPlanSig = '';
  const dualLayerCache = { m15Key: '', m15Ng: null, m5Key: '', m5Ng: null, h1Key: '', h1Ng: null };
  const KOMPAS_BRIDGE_KEY = 'amy_kompas_macro_bridge_v1';
  const MACRO_SNAPSHOT_KEY = 'amy_macro_snapshot_v1';
  let macroBridgeLastFetchMs = 0;
  let macroBridgeFetchInFlight = false;

  function readMacroBridgeState(nowMs = Date.now()) {
    let kompasBridge = null;
    let macroSnapshot = null;
    try {
      const rawKompas = localStorage.getItem(KOMPAS_BRIDGE_KEY);
      if (rawKompas) kompasBridge = JSON.parse(rawKompas);
    } catch (_) {}
    try {
      const rawSnap = localStorage.getItem(MACRO_SNAPSHOT_KEY);
      if (rawSnap) macroSnapshot = JSON.parse(rawSnap);
    } catch (_) {}
    return computeMacroGoldBridge({ kompasBridge, macroSnapshot, nowMs });
  }

  async function refreshMacroBridgeFromApi(force = false) {
    if (macroBridgeFetchInFlight) return;
    const nowMs = Date.now();
    if (!force && macroBridgeLastFetchMs > 0 && (nowMs - macroBridgeLastFetchMs) < 180_000) return;
    const current = readMacroBridgeState(nowMs);
    if (!force && current.available && !current.stale && (nowMs - current.updatedAt) < 180_000) {
      macroBridgeLastFetchMs = nowMs;
      return;
    }
    macroBridgeFetchInFlight = true;
    macroBridgeLastFetchMs = nowMs;
    try {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), 7000) : null;
      try {
        const res = await fetch('/api/macro-snapshot', { cache: 'no-store', signal: ctrl?.signal });
        if (res.ok) {
          const data = await res.json();
          if (data && data.quotes) {
            const payload = { ...data, _fetchedAt: Date.now() };
            try { localStorage.setItem(MACRO_SNAPSHOT_KEY, JSON.stringify(payload)); } catch (_) {}
            if (window.amyfxLastContext) renderPOICards(window.amyfxLastContext);
          }
        }
      } finally {
        if (timer) clearTimeout(timer);
      }
    } catch (_) {
      // Non-blocking: keep cached or offline state silently
    } finally {
      macroBridgeFetchInFlight = false;
    }
  }

  /* ── Interactive Visual Instruments State (RSI Gauge + Lightweight Charts Dealing Range) ── */
  let selectedCompassTf = 'M15';
  let latestCompassModel = null;
  let drLadderMode = 'M15';
  let selectedDrZone = null;
  let latestLadderInputs = null;
  let latestLadderPois = { buy: null, sell: null };
  let latestDrDefaultStatus = { cls: 'zone-eq', text: 'Menghitung posisi zona…' };
  let dealingRangeChart = null;

  /* ── Riwayat Reaksi & Hasil POI State (180 Hari Detail + Arsip Kalender Permanen + Cloud Sync) ── */
  const historyStorage = typeof window !== 'undefined' ? window.localStorage : null;
  let mappingHistoryState = loadHistoryState(historyStorage);
  let activeHistoryTab = 'POI';
  let activeHistoryRange = 'TODAY';
  let historyShowAll = false;
  let lastHistoryBackfillKey = '';
  const HISTORY_RESET_FLOOR_KEY = 'amyfx.mapping.reset_floor.v1';
  let historyResetFloorMs = 0;
  try {
    const savedFloor = Number(historyStorage?.getItem(HISTORY_RESET_FLOOR_KEY) || 0);
    if (Number.isFinite(savedFloor) && savedFloor > 0) historyResetFloorMs = savedFloor;
  } catch (_) {}
  const initialYm = getWitaYearMonth(Date.now());
  let historyCalendarYear = initialYm.year;
  let historyCalendarMonth = initialYm.month;
  let selectedCalendarDate = witaDateKey(Date.now());
  let calendarDayFilter = 'ALL';
  let calendarDayShowAll = false;
  let historyClearArmedUntil = 0;
  let historyClearArmTimer = null;
  let historyBackfill30dBusy = false;
  let historyHydratedOnce = false;
  let latestTrackableZones = [];

  function toNgCandles(rows, tf = '') {
    if (!Array.isArray(rows) || rows.length < 15) return [];
    const upper = String(tf || '').toUpperCase();
    const stepSec = upper === 'M5' ? 300 : (upper === 'H1' ? 3600 : (upper === 'M15' ? 900 : 0));
    const nowSec = Math.floor(Date.now() / 1000);
    return rows
      .map(c => {
        const time = Number(c.open_time ?? c.time);
        const rawClose = Number(c.close_time ?? c.closeTime);
        const closeTime = Number.isFinite(rawClose) && rawClose > time
          ? rawClose
          : (stepSec > 0 && time > 0 ? time + stepSec : undefined);
        let isClosed = c.isClosed;
        if (c.amyfxSyntheticCurrent === true || c.isClosed === false) {
          isClosed = false;
        } else if (isClosed === undefined && Number.isFinite(closeTime) && closeTime > nowSec) {
          isClosed = false;
        }
        return {
          time,
          ...(Number.isFinite(closeTime) ? { closeTime } : {}),
          open: Number(c.open),
          high: Number(c.high),
          low: Number(c.low),
          close: Number(c.close),
          ...(isClosed !== undefined ? { isClosed } : {})
        };
      })
      .filter(c => Number.isFinite(c.time) && Number.isFinite(c.open) && Number.isFinite(c.high) && Number.isFinite(c.low) && Number.isFinite(c.close));
  }

  function extractVisualCandles(amy, tf = 'M15', livePrice = NaN) {
    const upper = String(tf || 'M15').toUpperCase();
    const stepSec = upper === 'M5' ? 300 : (upper === 'H1' ? 3600 : 900);
    const nowSec = Math.floor(Date.now() / 1000);
    const rawFromAmy = amy?.chartCandles?.[upper];
    let rows = Array.isArray(rawFromAmy) && rawFromAmy.length >= 6 ? rawFromAmy : null;
    if (!rows && typeof window !== 'undefined') {
      const chartTf = String(window.amyfxLastIndicators?.tf || document.getElementById('timeframe')?.value || 'M15').toUpperCase();
      if (upper === 'M5' && Array.isArray(window.amyfxLastCandlesM5) && window.amyfxLastCandlesM5.length >= 6) {
        rows = window.amyfxLastCandlesM5;
      } else if (chartTf === upper && Array.isArray(window.amyfxLastCandles) && window.amyfxLastCandles.length >= 6) {
        rows = window.amyfxLastCandles;
      }
    }
    if (!rows) return [];
    const normalized = rows
      .map((c, idx) => {
        const time = Number(c.open_time ?? c.time) || idx;
        const rawClose = Number(c.close_time ?? c.closeTime);
        const closeTime = Number.isFinite(rawClose) && rawClose > time ? rawClose : (time > 1e8 ? time + stepSec : NaN);
        return {
          time,
          closeTime,
          open: Number(c.open),
          high: Number(c.high),
          low: Number(c.low),
          close: Number(c.close),
          isClosed: c.isClosed === false || c.amyfxSyntheticCurrent === true
            ? false
            : (c.isClosed === true ? true : (Number.isFinite(closeTime) ? closeTime <= nowSec : true))
        };
      })
      .filter(c => Number.isFinite(c.open) && Number.isFinite(c.high) && Number.isFinite(c.low) && Number.isFinite(c.close) && c.open > 0);
    if (normalized.length && Number.isFinite(livePrice) && livePrice > 0) {
      const last = normalized[normalized.length - 1];
      if (last.isClosed === false) {
        const updated = { ...last, close: livePrice, isClosed: false };
        if (livePrice > updated.high) updated.high = livePrice;
        if (livePrice < updated.low) updated.low = livePrice;
        normalized[normalized.length - 1] = updated;
      }
    }
    return normalized;
  }

  function getDualLayerNextGen(amy, chartNg) {
    const rawM15 = amy?.chartCandles?.M15;
    const chartIsM15 = chartNg && (!chartNg.tf || String(chartNg.tf).toUpperCase() === 'M15');
    const chartCandles = typeof window !== 'undefined' && Array.isArray(window.amyfxLastCandles)
      ? window.amyfxLastCandles
      : null;
    const chartMatchesRawM15 = chartIsM15 && (
      !Array.isArray(rawM15) || rawM15.length < 20 ||
      (chartCandles && chartCandles.length === rawM15.length
        && Number(chartCandles[chartCandles.length - 1]?.time) === Number(rawM15[rawM15.length - 1]?.open_time ?? rawM15[rawM15.length - 1]?.time))
    );
    let ngM15 = chartMatchesRawM15 ? chartNg : null;
    if (!ngM15 && Array.isArray(rawM15) && rawM15.length >= 20) {
      const lastBar = rawM15[rawM15.length - 1];
      const key = `${rawM15.length}:${lastBar?.open_time}:${lastBar?.close}:${Boolean(amy)}`;
      if (dualLayerCache.m15Key !== key) {
        dualLayerCache.m15Ng = calculateNextGenIndicators(toNgCandles(rawM15, 'M15'), { tf: 'M15', context: amy ? { amy } : null });
        dualLayerCache.m15Key = key;
      }
      ngM15 = dualLayerCache.m15Ng;
    }

    const rawM5 = Array.isArray(amy?.chartCandles?.M5) && amy.chartCandles.M5.length >= 20
      ? amy.chartCandles.M5
      : (typeof window !== 'undefined' && Array.isArray(window.amyfxLastCandlesM5) && window.amyfxLastCandlesM5.length >= 20
          ? window.amyfxLastCandlesM5
          : null);
    const chartIsM5 = chartNg && String(chartNg.tf || '').toUpperCase() === 'M5';
    const chartMatchesRawM5 = chartIsM5 && (
      !Array.isArray(rawM5) || rawM5.length < 20 ||
      (chartCandles && chartCandles.length === rawM5.length
        && Number(chartCandles[chartCandles.length - 1]?.time) === Number(rawM5[rawM5.length - 1]?.open_time ?? rawM5[rawM5.length - 1]?.time))
    );
    let ngM5 = chartMatchesRawM5 ? chartNg : null;
    if (!ngM5 && Array.isArray(rawM5) && rawM5.length >= 20) {
      const lastBar = rawM5[rawM5.length - 1];
      const key = `${rawM5.length}:${lastBar?.open_time ?? lastBar?.time}:${lastBar?.close}:${Boolean(amy)}`;
      if (dualLayerCache.m5Key !== key) {
        dualLayerCache.m5Ng = calculateNextGenIndicators(toNgCandles(rawM5, 'M5'), { tf: 'M5', context: amy ? { amy } : null });
        dualLayerCache.m5Key = key;
      }
      ngM5 = dualLayerCache.m5Ng;
    }
    const rawH1 = Array.isArray(amy?.chartCandles?.H1) && amy.chartCandles.H1.length >= 20
      ? amy.chartCandles.H1
      : null;
    const chartIsH1 = chartNg && String(chartNg.tf || '').toUpperCase() === 'H1';
    const chartMatchesRawH1 = chartIsH1 && (
      !Array.isArray(rawH1) || rawH1.length < 20 ||
      (chartCandles && chartCandles.length === rawH1.length
        && Number(chartCandles[chartCandles.length - 1]?.time) === Number(rawH1[rawH1.length - 1]?.open_time ?? rawH1[rawH1.length - 1]?.time))
    );
    let ngH1 = chartMatchesRawH1 ? chartNg : null;
    if (!ngH1 && Array.isArray(rawH1) && rawH1.length >= 20) {
      const lastBar = rawH1[rawH1.length - 1];
      const key = `${rawH1.length}:${lastBar?.open_time ?? lastBar?.time}:${lastBar?.close}:${Boolean(amy)}`;
      if (dualLayerCache.h1Key !== key) {
        dualLayerCache.h1Ng = calculateNextGenIndicators(toNgCandles(rawH1, 'H1'), { tf: 'H1', context: amy ? { amy } : null });
        dualLayerCache.h1Key = key;
      }
      ngH1 = dualLayerCache.h1Ng;
    }
    return { ngM15, ngM5, ngH1 };
  }

  /* ── Jam WITA (Pill Sesi Header dimiliki 100% oleh market-session-clock.js agar bebas bentrok timer) ── */
  const WITA_CLOCK_FMT = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Makassar',
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  function getWITA() {
    return WITA_CLOCK_FMT.format(new Date()) + ' WITA';
  }

  function startClock() {
    const syncClock = () => {
      const e = $('hero-clock');
      if (e) e.textContent = getWITA();
    };
    syncClock();
    setInterval(() => {
      if (!document.hidden) syncClock();
    }, 1000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) syncClock();
    });
  }

  /* ── Single Source of Truth Sync: POI Scalper Pro -> Chart Gold & Hero Entry Distance ── */
  function publishActiveScalperPlan() {
    const preferred = activePoiTab === 'SELL'
      ? (latestSellOverlay || latestBuyOverlay)
      : (latestBuyOverlay || latestSellOverlay);
    window.amyfxScalperPlan = preferred || null;
    const sig = preferred
      ? `${preferred.side}:${preferred.area?.low}:${preferred.area?.high}:${preferred.tp1}:${preferred.tp2}:${preferred.sl}`
      : 'NONE';
    if (sig !== lastPublishedPlanSig) {
      lastPublishedPlanSig = sig;
      window.dispatchEvent(new CustomEvent('amyfx:scalper-plan-updated', { detail: preferred || null }));
    }
    updateEntryDistanceTelemetry(Number(window.amyfxCurrentPrice) || 0);
  }

  function updateEntryDistanceTelemetry(livePrice) {
    const el = $('hero-entry-dist-val');
    if (!el) return;
    const plan = window.amyfxScalperPlan;
    if (!plan || !plan.area || !Number.isFinite(plan.area.low) || !Number.isFinite(plan.area.high)) {
      el.textContent = 'Menunggu POI Valid';
      el.className = 'hero-ict-val';
      return;
    }
    const p = Number(livePrice) || Number(window.amyfxCurrentPrice) || 0;
    const isSell = plan.side === 'SELL';
    const sideLabel = isSell ? 'Supply Sell' : 'Demand Buy';
    const kindLabel = plan.kind || 'OB';
    if (p <= 0) {
      el.textContent = `${kindLabel} ${sideLabel} $${fmt(plan.area.low)}–$${fmt(plan.area.high)}`;
      el.className = 'hero-ict-val is-gold';
      return;
    }
    if (p >= plan.area.low - 0.15 && p <= plan.area.high + 0.15) {
      el.textContent = `Di Dalam Zona ${kindLabel} ${plan.side}!`;
      el.className = 'hero-ict-val is-gold';
      return;
    }
    const edge = isSell ? plan.area.low : plan.area.high;
    const diff = edge - p;
    const sign = diff >= 0 ? '+' : '-';
    const absD = Math.abs(diff);
    el.textContent = `${sign}$${absD.toFixed(2)} ke ${kindLabel} ${plan.side} ($${fmt(edge)})`;
    el.className = `hero-ict-val ${absD <= 3.5 ? 'is-gold' : (isSell ? 'is-bear' : 'is-bull')}`;
  }

  /* ── 1-Klik Alarm Entry Helpers ── */
  function findActiveAlarmNear(targetPrice) {
    if (!Number.isFinite(targetPrice) || typeof window.AmyPriceAlertManager?.getAlerts !== 'function') return null;
    const alerts = window.AmyPriceAlertManager.getAlerts();
    return alerts.find(a => a.status === 'ACTIVE' && Math.abs(Number(a.targetPrice) - targetPrice) <= 0.25) || null;
  }

  function syncEntryAlarmButtons() {
    const configs = [
      { btnId: 'btn-alarm-buy', lblId: 'btn-alarm-buy-label', plan: latestBuyPlan, overlay: latestBuyOverlay, side: 'BUY' },
      { btnId: 'btn-alarm-sell', lblId: 'btn-alarm-sell-label', plan: latestSellPlan, overlay: latestSellOverlay, side: 'SELL' }
    ];
    for (const c of configs) {
      const btn = $(c.btnId);
      const lbl = $(c.lblId);
      if (!btn || !lbl) continue;
      const target = c.overlay?.alarmPrice ?? c.plan?.entry;
      const existing = Number.isFinite(target) ? findActiveAlarmNear(target) : null;
      if (existing) {
        btn.classList.add('is-armed');
        lbl.textContent = `Alarm $${Number(existing.targetPrice).toFixed(2)}`;
        btn.title = 'Alarm sudah aktif — klik untuk kelola daftar alarm';
      } else {
        btn.classList.remove('is-armed');
        lbl.textContent = 'Alarm Entry';
        btn.title = Number.isFinite(target)
          ? `Pasang alarm 1-klik di $${target.toFixed(2)} (batas Entry ${c.side})`
          : `Buka pengaturan alarm harga ${c.side}`;
      }
    }
  }

  function triggerQuickEntryAlarm(side) {
    const mgr = window.AmyPriceAlertManager;
    if (!mgr) return;
    const isSell = side === 'SELL';
    const ov = isSell ? latestSellOverlay : latestBuyOverlay;
    const plan = isSell ? latestSellPlan : latestBuyPlan;
    const target = ov?.alarmPrice ?? plan?.entry;

    if (!Number.isFinite(target) || target <= 0) {
      mgr.openAddAlertDialog?.(undefined, { note: `Entry ${side} XAU/USD` });
      return;
    }

    const existing = findActiveAlarmNear(target);
    if (existing) {
      mgr.openAddAlertDialog?.(target, { tab: 'list' });
      return;
    }

    try {
      mgr.unlockAlertAudio?.();
      const st = mgr.getNotificationStatus?.();
      if (st && !st.native && st.permission === 'default') {
        mgr.requestNotificationPermission?.();
      }
      const note = `Entry ${ov?.kind || 'POI'} ${side} · CE $${fmt(ov?.area?.ce || target)}`;
      const created = mgr.addAlert(target, { direction: 'AUTO', note });
      syncEntryAlarmButtons();
      mgr.showInAppBanner?.({
        targetPrice: created.targetPrice,
        direction: created.direction,
        note: `Alarm 1-Klik Terpasang · ${note}`
      }, Number(window.amyfxCurrentPrice) || created.targetPrice);
    } catch (_) {
      mgr.openAddAlertDialog?.(target, { note: `Entry ${side} XAU/USD` });
    }
  }

  /* ── Workspace Mode Switcher: Eksekusi Live | Riwayat & Audit | Pola Historis ── */
  let activeWorkspaceTab = 'EXECUTION';
  function setActiveWorkspaceTab(mode) {
    const rawMode = String(mode || '').toUpperCase();
    const target = rawMode === 'AUDIT' ? 'AUDIT' : (rawMode === 'PATTERNS' ? 'PATTERNS' : 'EXECUTION');
    activeWorkspaceTab = target;
    const isExec = target === 'EXECUTION';
    const isAudit = target === 'AUDIT';
    const isPatterns = target === 'PATTERNS';

    const execBtn = $('tab-workspace-exec');
    const auditBtn = $('tab-workspace-audit');
    const patBtn = $('tab-workspace-pattern');
    const execPanel = $('cockpit-view-execution');
    const auditPanel = $('cockpit-view-audit');
    const patPanel = $('cockpit-view-patterns');

    if (execBtn) {
      execBtn.classList.toggle('is-active', isExec);
      execBtn.setAttribute('aria-selected', isExec ? 'true' : 'false');
    }
    if (auditBtn) {
      auditBtn.classList.toggle('is-active', isAudit);
      auditBtn.setAttribute('aria-selected', isAudit ? 'true' : 'false');
    }
    if (patBtn) {
      patBtn.classList.toggle('is-active', isPatterns);
      patBtn.setAttribute('aria-selected', isPatterns ? 'true' : 'false');
    }
    if (execPanel) execPanel.hidden = !isExec;
    if (auditPanel) auditPanel.hidden = !isAudit;
    if (patPanel) patPanel.hidden = !isPatterns;
    if (isAudit && window.amyfxLastContext) renderAdaptiveAuditPanel(window.amyfxLastContext);

    setPatternTabActive(isPatterns);

    if (isExec && typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        renderDealingLadderView();
      });
    }
  }

  /* ── Adaptive Step-Trailing Mode Switcher: Auto R-Step 2.5R (Default 8/8 Thn) | Manual Pips 80/150 ── */
  const TRAIL_MODE_STORAGE_KEY = 'amy_adaptive_trail_mode_v1';
  let activeTrailMode = (() => {
    try {
      return normalizeTrailMode(localStorage.getItem(TRAIL_MODE_STORAGE_KEY));
    } catch (_) {
      return ADAPTIVE_TRAIL_MODES.R_STEP;
    }
  })();
  const readClosedIndicators = createIndicatorReader();
  let auditWorker = null;
  let latestAdaptiveState = null;
  let latestAdaptiveAudit = null;
  let latestAdaptiveAuditSig = '';

  let activeManualMode = ADAPTIVE_MANUAL_MODES.AUTO;

  function setActiveManualMode(mode, { rerender = true } = {}) {
    const target = normalizeManualSide(mode);
    const changed = target !== activeManualMode;
    activeManualMode = target;

    const btnMap = [
      { id: 'btn-adp-mode-auto', val: ADAPTIVE_MANUAL_MODES.AUTO },
      { id: 'btn-adp-mode-buy', val: ADAPTIVE_MANUAL_MODES.BUY },
      { id: 'btn-adp-mode-sell', val: ADAPTIVE_MANUAL_MODES.SELL }
    ];
    for (const item of btnMap) {
      const el = $(item.id);
      if (!el) continue;
      const isAct = activeManualMode === item.val;
      el.classList.toggle('is-active', isAct);
      el.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    }

    if (changed && rerender) {
      if (window.amyfxLastContext) {
        renderAdaptivePlaybookDeck(window.amyfxLastContext);
      } else {
        renderAdaptivePlaybookDeck({});
      }
    }
  }

  function setActiveTrailMode(mode, { persist = true, rerender = true } = {}) {
    const target = normalizeTrailMode(mode);
    const changed = target !== activeTrailMode;
    activeTrailMode = target;
    const isFixed = target === ADAPTIVE_TRAIL_MODES.FIXED_USD;

    const rstepBtn = $('btn-trail-mode-rstep');
    const fixedBtn = $('btn-trail-mode-fixed');
    if (rstepBtn) {
      rstepBtn.classList.toggle('is-active', !isFixed);
      rstepBtn.setAttribute('aria-pressed', !isFixed ? 'true' : 'false');
    }
    if (fixedBtn) {
      fixedBtn.classList.toggle('is-active', isFixed);
      fixedBtn.setAttribute('aria-pressed', isFixed ? 'true' : 'false');
    }

    if (persist) {
      try {
        localStorage.setItem(TRAIL_MODE_STORAGE_KEY, activeTrailMode);
      } catch (_) {}
    }

    if (changed && rerender) {
      latestAdaptiveAuditSig = '';
      if (window.amyfxLastContext) {
        renderAdaptivePlaybookDeck(window.amyfxLastContext);
        renderAdaptiveAuditPanel(window.amyfxLastContext);
      } else {
        renderAdaptivePlaybookDeck({});
      }
    }
  }

  function syncAdaptiveAlarmButton() {
    const btn = $('btn-adp-alarm');
    if (!btn) return;
    const plan = latestAdaptiveState?.executionPlan;
    const target = Number.isFinite(plan?.entry) ? plan.entry : NaN;
    const existing = Number.isFinite(target) ? findActiveAlarmNear(target) : null;
    if (existing) {
      btn.classList.add('is-armed');
      btn.textContent = `Alarm $${Number(existing.targetPrice).toFixed(2)}`;
      btn.title = 'Alarm sudah aktif — klik untuk kelola';
    } else {
      btn.classList.remove('is-armed');
      btn.textContent = 'Pasang Alarm';
      btn.title = Number.isFinite(target)
        ? `Pasang alarm 1-klik di harga $${target.toFixed(2)}`
        : 'Pasang alarm target harga';
    }
  }

  function getAdaptiveCandleSets(ctx) {
    const amy = ctx?.amy || window.amyfxLastAmy || window.amyfxLastContext?.amy || {};
    const h1Candles = Array.isArray(amy?.chartCandles?.H1) ? amy.chartCandles.H1 : [];
    const m15Candles = Array.isArray(amy?.chartCandles?.M15) && amy.chartCandles.M15.length
      ? amy.chartCandles.M15
      : (Array.isArray(window.amyfxLastCandles) && String(window.amyfxLastIndicators?.tf || 'M15').toUpperCase() === 'M15' ? window.amyfxLastCandles : []);
    const m5Candles = Array.isArray(amy?.chartCandles?.M5) && amy.chartCandles.M5.length
      ? amy.chartCandles.M5
      : (Array.isArray(window.amyfxLastCandlesM5) ? window.amyfxLastCandlesM5 : []);
    return { amy, h1Candles, m15Candles, m5Candles };
  }

  function analyzeSwingStructureSequence(candles) {
    const list = Array.isArray(candles) ? candles.slice(-80) : [];
    const highs = [];
    const lows = [];
    for (let i = 2; i < list.length - 2; i += 1) {
      const c = list[i];
      const h = Number(c?.high ?? c?.h);
      const l = Number(c?.low ?? c?.l);
      if (!Number.isFinite(h) || !Number.isFinite(l)) continue;
      const isSwH = h >= Number(list[i - 1]?.high ?? list[i - 1]?.h)
        && h >= Number(list[i - 2]?.high ?? list[i - 2]?.h)
        && h >= Number(list[i + 1]?.high ?? list[i + 1]?.h)
        && h >= Number(list[i + 2]?.high ?? list[i + 2]?.h);
      const isSwL = l <= Number(list[i - 1]?.low ?? list[i - 1]?.l)
        && l <= Number(list[i - 2]?.low ?? list[i - 2]?.l)
        && l <= Number(list[i + 1]?.low ?? list[i + 1]?.l)
        && l <= Number(list[i + 2]?.low ?? list[i + 2]?.l);
      if (isSwH) highs.push(h);
      if (isSwL) lows.push(l);
    }
    if (highs.length < 2 || lows.length < 2) {
      return {
        dir: 0,
        pattern: 'Memindai Swing',
        trendLabel: 'NETRAL',
        mssPrice: NaN,
        mssLabel: 'Tunggu BOS/MSS',
        lastHigh: highs[highs.length - 1] ?? NaN,
        lastLow: lows[lows.length - 1] ?? NaN
      };
    }
    const prevH = highs[highs.length - 2];
    const lastH = highs[highs.length - 1];
    const prevL = lows[lows.length - 2];
    const lastL = lows[lows.length - 1];
    if (lastH > prevH && lastL > prevL) {
      return {
        dir: 1,
        pattern: 'HH · HL',
        trendLabel: 'BULLISH',
        mssPrice: lastL,
        mssLabel: 'Batas MSS Bear (HL)',
        lastHigh: lastH,
        lastLow: lastL
      };
    }
    if (lastH < prevH && lastL < prevL) {
      return {
        dir: -1,
        pattern: 'LH · LL',
        trendLabel: 'BEARISH',
        mssPrice: lastH,
        mssLabel: 'Batas MSS Bull (LH)',
        lastHigh: lastH,
        lastLow: lastL
      };
    }
    return {
      dir: 0,
      pattern: 'Transisi / Range',
      trendLabel: 'KONSOLIDASI',
      mssPrice: NaN,
      mssLabel: 'Tunggu BOS/MSS',
      lastHigh: lastH,
      lastLow: lastL
    };
  }

  function resolveDealingRangeDolCycle({ drState, m15Seq }) {
    const rHigh = drState?.rHigh;
    const rLow = drState?.rLow;
    const rawPct = Number(drState?.rawPct);
    const highTxt = Number.isFinite(rHigh) ? `$${fmt(rHigh)}` : 'BSL';
    const lowTxt = Number.isFinite(rLow) ? `$${fmt(rLow)}` : 'SSL';

    if (drState?.isBullBreakout) {
      return {
        cycle: 'ERL → ERL Baru',
        cls: 'zone-breakout',
        text: `Siklus DOL: Breakout ERL Atas (${highTxt}) → Mengincar ERL/PDH berikutnya`
      };
    }
    if (drState?.isBearBreakdown) {
      return {
        cycle: 'ERL → ERL Baru',
        cls: 'zone-breakdown',
        text: `Siklus DOL: Breakdown ERL Bawah (${lowTxt}) → Mengincar ERL/PDL berikutnya`
      };
    }
    if (drState?.isBslSwept || (Number.isFinite(rawPct) && rawPct >= 62)) {
      return {
        cycle: 'ERL → IRL',
        cls: 'zone-premium',
        text: `Siklus DOL: ERL Atas (${highTxt}) → Mengincar IRL (FVG/OB Discount)`
      };
    }
    if (drState?.isSslSwept || (Number.isFinite(rawPct) && rawPct <= 38)) {
      return {
        cycle: 'ERL → IRL',
        cls: 'zone-discount',
        text: `Siklus DOL: ERL Bawah (${lowTxt}) → Mengincar IRL (FVG/OB Premium)`
      };
    }
    if (m15Seq?.dir === 1) {
      return {
        cycle: 'IRL → ERL',
        cls: 'zone-discount',
        text: `Siklus DOL: IRL → Mengincar ERL Atas (BSL ${highTxt})`
      };
    }
    if (m15Seq?.dir === -1) {
      return {
        cycle: 'IRL → ERL',
        cls: 'zone-premium',
        text: `Siklus DOL: IRL → Mengincar ERL Bawah (SSL ${lowTxt})`
      };
    }
    return {
      cycle: 'ERL ↔ IRL',
      cls: 'zone-eq',
      text: `Siklus DOL: Equilibrium (No-Trade) · Tunggu sweep ERL (${lowTxt} / ${highTxt})`
    };
  }

  function renderAdaptivePlaybookDeck(ctx, overrideLivePrice = NaN) {
    const deck = $('card-adaptive-cockpit');
    if (!deck) return;

    const { amy, h1Candles, m15Candles, m5Candles } = getAdaptiveCandleSets(ctx);
    const nowMs = Date.now();
    const tickOK = nowMs-window.amyfxTickAt < 90000;
    const livePrice = tickOK ? (num(overrideLivePrice) || num(window.amyfxCurrentPrice)) :
      (num(ctx?.price) || num(amy?.livePrice) || num(m5Candles.at(-1)?.close));
    const inputs = {h1Candles,m15Candles,m5Candles,nowMs,daily:ctx?.mappingDaily};
    const state = analyzeAdaptivePlaybook({
      ...inputs, ...readClosedIndicators(inputs), livePrice, closedOnly:true,
      newsStatus:ctx?.news?.status, degraded:ctx?.fresh!==true || ctx?.degraded || ctx?.staleFallback,
      manualSide: activeManualMode, trailMode: activeTrailMode
    });
    renderReview(state,ctx);
    if (state.decision.code !== 'MANUAL' && state.activePlaybook.status==='BLOCKED') {
      state.executionPlan.hasSetup = false;
      state.executionPlan.side = null;
    }
    latestAdaptiveState = state;
    try { window.AmyAdaptivePlaybook = state; } catch (_) {}

    // 1. Calm 1-Line Context Summary in Plain Indonesian
    const regShort = state.regime.code === 'EXPANSION' ? 'Tren Kuat'
      : state.regime.code === 'RANGING' ? 'Sideways'
      : state.regime.code === 'WHIPSAW' ? 'Pasar Liar'
      : 'Tren Sehat';
    const m15Seq = analyzeSwingStructureSequence(m15Candles);
    const m15TrendText = m15Seq.dir !== 0
      ? `M15: ${m15Seq.trendLabel} (${m15Seq.pattern})${Number.isFinite(m15Seq.mssPrice) ? ` · Batas MSS $${fmt(m15Seq.mssPrice)}` : ''}`
      : (state.structure.h4.dir === state.structure.h1.dir && state.structure.h1.dir === state.structure.m15.dir && state.structure.h1.dir !== 0
        ? (state.structure.h1.dir === 1 ? 'Struktur Bullish (HH · HL)' : 'Struktur Bearish (LH · LL)')
        : `M15: ${m15Seq.pattern} (H1 ${state.structure.h1.label} · M15 ${state.structure.m15.label})`);
    const drZoneLbl = state.regime.drZone === 'DISCOUNT' ? 'Discount'
      : (state.regime.drZone === 'PREMIUM' ? 'Premium' : 'Equilibrium (No-Trade)');
    const ctxLineEl = $('adp-calm-context-line');
    if (ctxLineEl) {
      ctxLineEl.textContent = `${m15TrendText} · DR ${state.regime.drPct}% (${drZoneLbl})`;
    }
    const sessLineEl = $('adp-calm-session-line');
    if (sessLineEl) {
      if (state.killzone.isWeekendClosed) {
        sessLineEl.textContent = 'Pasar Tutup (Akhir Pekan)';
        sessLineEl.className = 'adp-calm-sess';
      } else {
        sessLineEl.textContent = state.killzone.inKillzone
          ? `${state.killzone.label} (${state.killzone.shortLabel})`
          : state.killzone.label;
        sessLineEl.className = `adp-calm-sess${state.killzone.inKillzone ? ' is-kz' : ''}`;
      }
    }

    const regEl = $('adp-regime-badge');
    if (regEl) {
      regEl.textContent = regShort;
      regEl.className = `adp-regime-inline is-${state.regime.code.toLowerCase()}`;
    }
    const metEl = $('adp-regime-metrics');
    if (metEl) {
      metEl.textContent = `ER ${state.regime.er15.toFixed(2)} · ATR% ${state.regime.atrPct15}% · M5 ATR $${state.regime.atr5.toFixed(2)} · Posisi ${state.regime.drPct}%`;
    }

    // 2. 3 User Killzones Inline Text
    const kzMap = [
      { id: 'adp-kz-asia', code: 'ASIA_KZ' },
      { id: 'adp-kz-london', code: 'LONDON_KZ' },
      { id: 'adp-kz-ny', code: 'NY_KZ' }
    ];
    for (const item of kzMap) {
      const el = $(item.id);
      if (!el) continue;
      const isNow = state.killzone.id === item.code;
      el.classList.toggle('is-active', isNow);
      el.setAttribute('aria-current', isNow ? 'true' : 'false');
    }

    // 3. 4-TF Structural Stack (inside disclosure)
    const setTfCell = (cellId, valId, dir) => {
      const cell = $(cellId);
      const val = $(valId);
      const tone = dir === 1 ? 'is-bull' : (dir === -1 ? 'is-bear' : 'is-neutral');
      if (cell) cell.className = `adp-tf-item ${tone}`;
      if (val) val.textContent = dir === 1 ? 'Naik' : (dir === -1 ? 'Turun' : 'Netral');
    };
    setTfCell('adp-tf-h4', 'adp-tf-h4-val', state.structure.h4.dir);
    if (!state.structure.h4.dir && $('adp-tf-h4-val')) $('adp-tf-h4-val').textContent='Belum terkonfirmasi';
    setTfCell('adp-tf-h1', 'adp-tf-h1-val', state.structure.h1.dir);
    setTfCell('adp-tf-m15', 'adp-tf-m15-val', state.structure.m15.dir);
    setTfCell('adp-tf-m5', 'adp-tf-m5-val', state.structure.m5.dir);

    // 4. Primary Verdict Hero (Plain-Indonesian & Zero Contradictions)
    const pb = state.activePlaybook;
    const plan = state.executionPlan;
    const isManual = plan.mode === ADAPTIVE_MANUAL_MODES.BUY || plan.mode === ADAPTIVE_MANUAL_MODES.SELL;
    const hasSetup = Boolean(plan.hasSetup && plan.side);

    const strip = $('adp-decision-strip');
    const isCounterTrend = isManual && plan.alignmentCategory === 'COUNTER_TREND';
    const isWaitLocation = isManual && (plan.alignmentCategory === 'WAIT_LOCATION' || plan.alignmentCategory === 'MARKET_CLOSED' || plan.alignmentLevel === 'CAUTION');
    const stSlug = isManual
      ? (isCounterTrend ? 'blocked' : (isWaitLocation ? 'armed' : 'manual'))
      : String(pb.status || 'STANDBY').toLowerCase();
    if (strip) {
      strip.className = `adp-verdict-hero is-${stSlug}${plan.side === 'BUY' ? ' is-buy' : (plan.side === 'SELL' ? ' is-sell' : '')}`;
    }
    const stTag = $('adp-status-tag');
    if (stTag) {
      stTag.textContent = state.verdictStatusLabel || (hasSetup ? 'Siaga' : 'Tahan');
      stTag.className = `adp-status-text is-${stSlug}`;
    }
    const pbNameEl = $('adp-playbook-name');
    if (pbNameEl) {
      pbNameEl.textContent = state.verdictTitle || pb.name || 'Memantau Kondisi Pasar';
    }
    const tierEl = $('adp-tier-tag');
    if (tierEl) tierEl.textContent = `${pb.tier}${pb.wfaTag ? ` · ${pb.wfaTag}` : ''}`;
    const sideEl = $('adp-side-tag');
    if (sideEl) {
      sideEl.textContent = plan.side || (state.killzone?.isWeekendClosed ? 'Tutup' : 'Tahan');
      sideEl.className = `adp-side-text ${plan.side === 'BUY' ? 'is-buy' : (plan.side === 'SELL' ? 'is-sell' : 'is-neutral')}`;
    }
    const tgtModeEl = $('adp-target-mode-tag');
    if (tgtModeEl) {
      tgtModeEl.textContent = state.verdictKicker || (hasSetup ? 'Sinkron dengan Chart Gold' : 'Pantau area atas & bawah');
    }
    const cueEl = $('adp-headline-cue');
    if (cueEl) cueEl.textContent = state.headlineCue;

    // 4B. Chart Gold Watch Zones Bar (Shown ONLY when Auto has NO active setup)
    const watchBox = $('adp-watch-zones');
    if (watchBox) {
      const showWatch = !isManual && !hasSetup;
      watchBox.hidden = !showWatch;
      if (state.watchZones) {
        const upEl = $('adp-watch-upper');
        const loEl = $('adp-watch-lower');
        if (upEl) upEl.textContent = state.watchZones.upper?.summary || '—';
        if (loEl) loEl.textContent = state.watchZones.lower?.summary || '—';
      }
    }

    // 5. Zoom-In M5 / POI Pullback Details (Disclosure A + Metric #1 sub)
    const m5StateEl = $('adp-m5-state-label');
    if (m5StateEl) {
      if (!hasSetup) {
        m5StateEl.textContent = state.killzone?.isWeekendClosed
          ? 'Pasar tutup — pantau saat buka'
          : 'Menunggu peluang valid';
        m5StateEl.className = 'adp-metric-sub';
      } else if (plan.entryType === 'POI_PULLBACK' && plan.entryZone) {
        const z = plan.entryZone;
        m5StateEl.textContent = `${plan.side === 'BUY' ? 'Tunggu turun ke' : 'Tunggu naik ke'} ${z.kind} ${z.tf} ($${z.lo.toFixed(2)}–$${z.hi.toFixed(2)})`;
        m5StateEl.className = `adp-metric-sub ${isCounterTrend ? 'is-gold' : (plan.side === 'BUY' ? 'is-buy' : 'is-sell')}`;
      } else if (plan.entryType === 'M5_CONFIRMED') {
        m5StateEl.textContent = `Candle M5 sudah menembus ${plan.side === 'SELL' ? 'bawah' : 'atas'} ✓`;
        m5StateEl.className = `adp-metric-sub ${plan.side === 'SELL' ? 'is-sell' : 'is-buy'}`;
      } else {
        m5StateEl.textContent = `Tunggu candle M5 tutup di ${plan.side === 'SELL' ? 'bawah' : 'atas'} level`;
        m5StateEl.className = 'adp-metric-sub';
      }
    }
    const m5HiEl = $('adp-m5-high');
    if (m5HiEl) m5HiEl.textContent = Number.isFinite(state.structure.m5.triggerHigh) ? `$${state.structure.m5.triggerHigh.toFixed(2)}` : '—';
    const m5LoEl = $('adp-m5-low');
    if (m5LoEl) m5LoEl.textContent = Number.isFinite(state.structure.m5.triggerLow) ? `$${state.structure.m5.triggerLow.toFixed(2)}` : '—';

    const swEl = $('adp-sweep-state');
    if (swEl) {
      if (state.activeRun) {
        swEl.textContent = `Dorongan Kuat ${state.activeRun.levelName} $${state.activeRun.levelPrice.toFixed(2)} (${state.activeRun.side})`;
        swEl.className = `adp-num ${state.activeRun.side === 'BUY' ? 'is-buy' : 'is-sell'}`;
      } else if (state.activeSweep) {
        swEl.textContent = `Sapuan ${state.activeSweep.levelName} $${state.activeSweep.levelPrice.toFixed(2)} (${state.activeSweep.side})`;
        swEl.className = `adp-num ${state.activeSweep.side === 'BUY' ? 'is-buy' : 'is-sell'}`;
      } else {
        swEl.textContent = 'Belum ada sapuan / dorongan';
        swEl.className = 'adp-num is-muted';
      }
    }
    const radarEl = $('adp-htf-radar');
    if (radarEl) {
      if (state.htfRadar.status === 'RADAR_ACTIVE' && state.htfRadar.zone) {
        const z = state.htfRadar.zone;
        radarEl.textContent = `Sentuh ${z.tf} ${z.kind} ${z.side} ($${z.lo.toFixed(1)}–$${z.hi.toFixed(1)})`;
        radarEl.className = 'adp-num is-gold';
      } else {
        radarEl.textContent = 'Bebas hambatan zona H4/H1';
        radarEl.className = 'adp-num is-muted';
      }
    }

    // 6. 3 Main Execution Numbers (strictly muted dashes when NO SETUP in Auto mode!)
    const threeNumsWrap = $('adp-three-nums');
    if (threeNumsWrap) threeNumsWrap.classList.toggle('is-no-trade', !hasSetup);

    const riskBadge = $('adp-risk-badge');
    if (riskBadge) {
      if (hasSetup && Number.isFinite(plan.riskUsd)) {
        const slTag = plan.slStatus === 'WIDE'
          ? 'SL Lebar · Kecilkan Lot'
          : (plan.slStatus === 'MODERATE' ? 'Jarak Sedang' : 'SL Ketat');
        riskBadge.textContent = `Jarak SL $${plan.riskUsd.toFixed(2)} (${plan.riskPips}p) · ${slTag}`;
        riskBadge.className = `adp-metric-sub ${plan.slStatus === 'WIDE' ? 'is-gold' : ''}`;
      } else if (hasSetup) {
        riskBadge.textContent = 'Belum ada batas SL M5';
        riskBadge.className = 'adp-metric-sub is-gold';
      } else {
        riskBadge.textContent = 'Menunggu setup valid';
        riskBadge.className = 'adp-metric-sub';
      }
    }
    const entryEl = $('adp-plan-entry');
    if (entryEl) {
      entryEl.textContent = hasSetup && Number.isFinite(plan.entry) ? `$${plan.entry.toFixed(2)}` : '—';
      entryEl.className = `adp-metric-val ${!hasSetup ? 'is-muted' : (plan.side === 'BUY' ? 'is-buy' : 'is-sell')}`;
    }
    const slEl = $('adp-plan-sl');
    if (slEl) {
      slEl.textContent = hasSetup && Number.isFinite(plan.sl) ? `$${plan.sl.toFixed(2)}` : '—';
      slEl.className = `adp-metric-val ${hasSetup && Number.isFinite(plan.sl) ? 'is-sell' : 'is-muted'}`;
    }
    const swingTpEl = $('adp-plan-swing-tp');
    let rrText = '';
    if (swingTpEl) {
      if (hasSetup && Number.isFinite(plan.swingTp) && Number.isFinite(plan.entry) && Number.isFinite(plan.riskUsd) && plan.riskUsd > 0) {
        const rr = Math.abs(plan.swingTp - plan.entry) / plan.riskUsd;
        rrText = `${rr.toFixed(1)}R (${plan.swingTpLabel || 'Likuiditas'})`;
        swingTpEl.textContent = `$${plan.swingTp.toFixed(2)}`;
        swingTpEl.className = 'adp-metric-val is-buy';
      } else if (hasSetup && plan.swingTpLabel) {
        rrText = plan.swingTpLabel;
        swingTpEl.textContent = 'Trailing';
        swingTpEl.className = 'adp-metric-val is-muted';
      } else {
        swingTpEl.textContent = '—';
        swingTpEl.className = 'adp-metric-val is-muted';
      }
    }
    const bepStep = hasSetup && plan.trailing?.valid ? plan.trailing.steps[0] : null;
    const targetBepSub = $('adp-target-bep-sub');
    if (targetBepSub) {
      if (!hasSetup) {
        targetBepSub.textContent = 'BEP — · Target lanjut —';
      } else {
        const bepPart = bepStep ? `BEP $${bepStep.triggerPrice.toFixed(2)}` : 'BEP —';
        const hasDistinctRunner = plan.runnerDol
          && !(Number.isFinite(plan.swingTp) && Math.abs(plan.runnerDol.price - plan.swingTp) < 0.5);
        const runPart = hasDistinctRunner
          ? `Lanjut ${plan.runnerDol.name} $${plan.runnerDol.price.toFixed(0)}`
          : (Number.isFinite(plan.maxRunnerPrice) ? `Maks 9R $${plan.maxRunnerPrice.toFixed(0)}` : '');
        targetBepSub.textContent = [rrText, bepPart, runPart].filter(Boolean).join(' · ') || '—';
      }
    }
    const runnerEl = $('adp-plan-runner-tp');
    if (runnerEl) runnerEl.textContent = hasSetup && Number.isFinite(plan.maxRunnerPrice) ? `Maks Runner 9R $${plan.maxRunnerPrice.toFixed(2)}` : '—';

    // 7. Step-Trailing Protection Ladder (inside Disclosure A) + Summary preview
    const trailCap = $('adp-trail-mode-caption');
    if (trailCap) {
      trailCap.textContent = state.trailMode === ADAPTIVE_TRAIL_MODES.FIXED_USD
        ? 'Mode Pips (+80p geser BEP · +150p kunci +50p)'
        : 'Mode R-Step (+1.2R geser BEP ≤ TP1 · +2.2R kunci +1R)';
    }
    const discTrailMeta = $('adp-disc-trail-meta');
    if (discTrailMeta) {
      const modeLbl = state.trailMode === ADAPTIVE_TRAIL_MODES.FIXED_USD ? 'Pips 80/150' : 'R-Step 1.2R';
      discTrailMeta.textContent = bepStep
        ? `${modeLbl} · BEP $${bepStep.triggerPrice.toFixed(2)}`
        : modeLbl;
    }
    const trailBody = $('adp-trail-tbody');
    if (trailBody) {
      const steps = hasSetup && plan.trailing?.valid ? plan.trailing.steps : [];
      if (!steps.length) {
        trailBody.innerHTML = '<tr><td colspan="3" class="adp-trail-empty">Belum ada rencana aktif — pilih BUY/SELL di atas untuk simulasi.</td></tr>';
      } else {
        trailBody.innerHTML = steps.map(s => {
          const trigMeta = state.trailMode === ADAPTIVE_TRAIL_MODES.FIXED_USD
            ? `+${s.triggerPips}p`
            : `+${s.triggerR}R`;
          const stageText = s.stage === 'BEP'
            ? 'BEP'
            : (state.trailMode === ADAPTIVE_TRAIL_MODES.FIXED_USD ? `+${s.lockPips}p` : s.label.replace(/^Kunci\s+/, '').replace(/\s*·\s*Max 9R/, ''));
          const lockMeta = s.stage === 'BEP'
            ? 'Entry'
            : (state.trailMode === ADAPTIVE_TRAIL_MODES.FIXED_USD ? `+${s.lockPips}p` : `+$${s.lockUsd.toFixed(0)}`);
          return `<tr class="${s.stage === 'BEP' ? 'is-bep-row' : ''}">`
            + `<td class="adp-tr-stage">${stageText}</td>`
            + `<td class="adp-tr-num">$${s.triggerPrice.toFixed(2)} <em>${trigMeta}</em></td>`
            + `<td class="adp-tr-lock">$${s.lockPrice.toFixed(2)} <em>${lockMeta}</em></td>`
            + `</tr>`;
        }).join('');
      }
    }

    // 8. 4-Playbook Hairline List (inside Disclosure B) + Summary preview
    const activeCount = state.reviewedPlaybooks.filter(p => p.status === 'TRIGGERED' || p.status === 'ARMED').length;
    const discPbMeta = $('adp-disc-pb-meta');
    if (discPbMeta) {
      discPbMeta.textContent = activeCount > 0
        ? `${activeCount} Siaga · ${regShort} (ER ${state.regime.er15.toFixed(2)})`
        : `${regShort} · ER ${state.regime.er15.toFixed(2)}`;
    }
    const deepPreviewEl = $('mapping-deep-preview');
    if (deepPreviewEl) {
      deepPreviewEl.textContent = `Posisi Harga ${state.regime.drPct}% · Arah H1/M15/M5 · Grafik Dealing Range`;
    }

    const matrixEl = $('adp-playbook-matrix');
    if (matrixEl) {
      const statusText = s => {
        if (s === 'TRIGGERED') return 'Aktif M5';
        if (s === 'ARMED') return 'Siaga';
        if (s === 'STANDBY') return 'Pantau';
        if (s === 'BLOCKED') return 'Tahan';
        return 'Off';
      };
      matrixEl.innerHTML = state.reviewedPlaybooks.map(p => {
        const cls = String(p.status || 'INACTIVE').toLowerCase();
        const isPrimary = pb.id === p.id;
        return `<div class="adp-pb-row is-${cls}${isPrimary ? ' is-primary' : ''}">`
          + `<div class="adp-pb-row-left">`
          + `<strong class="adp-pb-title">${p.shortName}</strong>`
          + `<span class="adp-pb-desc">${p.detail}</span>`
          + `</div>`
          + `<span class="adp-pb-status is-${cls}">${statusText(p.status)}${p.side ? ` · ${p.side}` : ''}</span>`
          + `</div>`;
      }).join('');
    }

    syncAdaptiveAlarmButton();
    dispatchAdaptivePlaybookNotifications(state, livePrice);
  }

  function renderAdaptiveAuditPanel(ctx) {
    const card = $('card-adaptive-audit');
    if (!card || activeWorkspaceTab !== 'AUDIT') return;

    const { h1Candles, m15Candles, m5Candles } = getAdaptiveCandleSets(ctx);

    const data = {h1Candles,m15Candles,m5Candles,daily:ctx?.mappingDaily,trailMode:activeTrailMode};
    const sig = JSON.stringify(data);
    if (sig !== latestAdaptiveAuditSig) {
      latestAdaptiveAuditSig = sig;
      latestAdaptiveAudit = null;
      auditWorker?.terminate();
      const fallback = () => {
        if (sig !== latestAdaptiveAuditSig) return;
        latestAdaptiveAudit = backfillAdaptivePlaybookTrades({...data,indicatorsAt:createIndicatorReader()});
        renderAdaptiveAuditPanel(ctx);
      };
      try {
        const worker = new Worker(new URL('./mapping-replay-worker.js',import.meta.url),{type:'module'});
        auditWorker = worker;
        worker.onmessage = event => {
          worker.terminate();
          if (sig !== latestAdaptiveAuditSig) return;
          latestAdaptiveAudit = event.data;
          renderAdaptiveAuditPanel(ctx);
        };
        worker.onerror = () => {worker.terminate();fallback();};
        worker.postMessage(data);
      } catch { fallback(); }
    }
    if (!latestAdaptiveAudit) return;
    const res = latestAdaptiveAudit;
    const s = res.summary;

    const modeBadge = $('adp-audit-mode-badge');
    if (modeBadge) {
      modeBadge.textContent = activeTrailMode === ADAPTIVE_TRAIL_MODES.FIXED_USD
        ? 'Mode Pips 80/150 · Replay'
        : 'R-Step 1.2R · Replay';
    }

    const totEl = $('adp-audit-total');
    if (totEl) totEl.textContent = s.open > 0 ? `${s.total} (+${s.open} aktif)` : String(s.total);
    const wrEl = $('adp-audit-wr');
    if (wrEl) wrEl.textContent = s.total ? `${s.wr.toFixed(1)}%` : '—';
    const netEl = $('adp-audit-netr');
    if (netEl) {
      netEl.textContent = s.total ? `${s.netR >= 0 ? '+' : ''}${s.netR.toFixed(2)}R` : '—';
      netEl.className = s.total ? (s.netR > 0 ? 'is-buy' : (s.netR < 0 ? 'is-sell' : '')) : '';
    }
    const pfEl = $('adp-audit-pf');
    if (pfEl) {
      pfEl.textContent = s.total ? s.pf.toFixed(2) : '—';
      pfEl.className = s.total ? (s.pf >= 1.15 ? 'is-buy' : (s.pf < 1 ? 'is-sell' : '')) : '';
    }

    const stripEl = $('adp-audit-pb-strip');
    if (stripEl) {
      const order = ['EXPANSION_PULLBACK', 'RANGE_EDGE', 'JUDAS_SWEEP', 'EXPANSION_BREAKOUT'];
      stripEl.innerHTML = order.map(key => {
        const meta = ADAPTIVE_PLAYBOOK_META[key];
        const stat = res.byPlaybook[key] || { n: 0, wins: 0, netR: 0 };
        const netStr = stat.n ? (100*stat.wins/stat.n).toFixed(0)+'% menang · '+stat.expectancy.toFixed(2)+'R/setup · DD '+stat.maxDD.toFixed(2)+'R' : '—';
        const tone = stat.n ? (stat.netR > 0 ? 'is-buy' : (stat.netR < 0 ? 'is-sell' : '')) : '';
        return `<span class="adp-audit-pb-inline">${meta.shortName} <b class="${tone}">${stat.n}x (${netStr})</b></span>`;
      }).join('<span class="adp-sep" aria-hidden="true">·</span>');
    }

    const tbody = $('adp-audit-tbody');
    if (tbody) {
      if (!res.trades.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="adp-trail-empty">Belum ada setup terpicu pada buffer candle M5/M15/H1 saat ini.</td></tr>';
      } else {
        tbody.innerHTML = res.trades.slice(0, 15).map(tr => {
          const clock = formatWitaClock(tr.t);
          const sideCls = tr.side === 'BUY' ? 'is-buy' : 'is-sell';
          const pnlCls = tr.exitReason === 'OPEN' ? 'is-gold' : (tr.pnlR > 0.05 ? 'is-buy' : (tr.pnlR < -0.05 ? 'is-sell' : 'is-muted'));
          const reasonMap = {
            TP: 'TP',
            TRAIL_WIN: 'Trail ✓',
            BEP: 'BEP',
            SL: 'SL',
            TIME: 'Tutup',
            OPEN: 'Aktif'
          };
          const resLabel = tr.exitReason === 'OPEN'
            ? 'Aktif'
            : `${tr.pnlR >= 0 ? '+' : ''}${tr.pnlR.toFixed(2)}R · ${reasonMap[tr.exitReason] || tr.exitReason}`;
          return `<tr>`
            + `<td class="adp-td-mono">${clock}</td>`
            + `<td><strong>${tr.playbookName}</strong><span class="adp-td-sub">${tr.killzone}</span></td>`
            + `<td class="adp-td-side ${sideCls}">${tr.side}</td>`
            + `<td class="adp-td-mono">$${tr.entry.toFixed(2)}<span class="adp-td-sub">SL $${tr.sl.toFixed(2)}</span></td>`
            + `<td class="adp-td-mono">+${tr.peakR.toFixed(1)}R</td>`
            + `<td class="adp-td-res ${pnlCls}">${resLabel}</td>`
            + `</tr>`;
        }).join('');
      }
    }

    const auditCountEl = $('workspace-audit-count');
    if (auditCountEl && res.trades.length > 0 && auditCountEl.hidden) {
      auditCountEl.textContent = String(res.trades.length);
      auditCountEl.hidden = false;
    }
  }

  /* ── Session Mode Switcher: NY COMEX (Default v10) | Asia + NY (Directional Asia M15) ── */
  const SESSION_MODE_STORAGE_KEY = 'amy_mapping_session_mode_v1';
  let activeSessionMode = (() => {
    try {
      return normalizeSessionMode(localStorage.getItem(SESSION_MODE_STORAGE_KEY));
    } catch (_) {
      return MAPPING_SESSION_MODES.NY_COMEX;
    }
  })();

  function setActiveSessionMode(mode, { persist = true, rerender = true } = {}) {
    const target = normalizeSessionMode(mode);
    const changed = target !== activeSessionMode;
    activeSessionMode = target;
    const isAsiaNy = target === MAPPING_SESSION_MODES.ASIA_NY;

    const nyBtn = $('btn-session-mode-ny');
    const asiaNyBtn = $('btn-session-mode-asia-ny');
    if (nyBtn) {
      nyBtn.classList.toggle('is-active', !isAsiaNy);
      nyBtn.setAttribute('aria-pressed', !isAsiaNy ? 'true' : 'false');
    }
    if (asiaNyBtn) {
      asiaNyBtn.classList.toggle('is-active', isAsiaNy);
      asiaNyBtn.setAttribute('aria-pressed', isAsiaNy ? 'true' : 'false');
    }

    if (persist) {
      try {
        localStorage.setItem(SESSION_MODE_STORAGE_KEY, activeSessionMode);
      } catch (_) {}
    }

    if (changed && rerender) {
      // Refresh 48h BACKFILL records for the newly chosen session mode while preserving ALL LIVE records
      const cutoff48h = Date.now() - 48 * 3600 * 1000;
      if (mappingHistoryState && Array.isArray(mappingHistoryState.poiRecords)) {
        mappingHistoryState = {
          ...mappingHistoryState,
          poiRecords: mappingHistoryState.poiRecords.filter(
            r => !(r?.source === 'BACKFILL' && Number(r.touchedAt || 0) >= cutoff48h)
          ),
          timelineEvents: (mappingHistoryState.timelineEvents || []).filter(
            e => !(e?.source === 'BACKFILL' && (e.category === 'POI_TOUCH' || e.category === 'POI_OUTCOME') && Number(e.ts || 0) >= cutoff48h)
          )
        };
      }
      lastHistoryBackfillKey = '';
      if (window.amyfxLastContext) {
        renderPOICards(window.amyfxLastContext);
      } else {
        renderMappingHistory();
      }
    }
  }

  /* ── Tab Switcher BUY / SELL ── */
  function setActivePoiTab(side, isManual) {
    const target = String(side).toUpperCase() === 'SELL' ? 'SELL' : 'BUY';
    if (isManual) userLockedTab = true;
    activePoiTab = target;

    const buyBtn = $('tab-poi-buy');
    const sellBtn = $('tab-poi-sell');
    const buyPanel = $('card-poi-buy');
    const sellPanel = $('card-poi-sell');

    const isBuy = target === 'BUY';
    if (buyBtn) {
      buyBtn.classList.toggle('is-active', isBuy);
      buyBtn.setAttribute('aria-selected', isBuy ? 'true' : 'false');
    }
    if (sellBtn) {
      sellBtn.classList.toggle('is-active', !isBuy);
      sellBtn.setAttribute('aria-selected', !isBuy ? 'true' : 'false');
    }
    if (buyPanel) buyPanel.hidden = !isBuy;
    if (sellPanel) sellPanel.hidden = isBuy;

    if (isManual) publishActiveScalperPlan();
  }

  function renderBiasCompassView() {
    const model = latestCompassModel || computeBiasCompassModel();
    const dialWrap = $('hero-bias-compass-svg');
    if (dialWrap) {
      dialWrap.innerHTML = renderBiasCompassSvg(model, selectedCompassTf);
    }
    const captionEl = $('hero-compass-caption');
    if (captionEl) {
      captionEl.textContent = model.alignmentLabel;
      captionEl.className = `hero-align-meta is-${model.tone}`;
    }
    const segByKey = new Map(model.segments.map(s => [s.key, s]));
    const tabsRoot = $('hero-tf-tabs');
    if (tabsRoot) {
      tabsRoot.querySelectorAll('[data-compass-tf]').forEach(btn => {
        const tfKey = btn.getAttribute('data-compass-tf');
        const seg = segByKey.get(tfKey);
        const active = tfKey === selectedCompassTf;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
        const dirEl = $(`hero-tf-dir-${tfKey}`);
        if (dirEl && seg) {
          const dirClass = seg.dir === 1 ? 'bias-bull' : (seg.dir === -1 ? 'bias-bear' : 'bias-neutral');
          const dirTxt = seg.dir === 1 ? 'Bull' : (seg.dir === -1 ? 'Bear' : 'Netral');
          dirEl.className = `hero-tf-tab-dir ${dirClass}`;
          dirEl.textContent = dirTxt;
        }
      });
    }
    const detailEl = $('hero-tf-detail');
    if (detailEl) {
      const sel = segByKey.get(selectedCompassTf) || model.segments[1];
      if (sel) {
        const dirClass = sel.dir === 1 ? 'bias-bull' : (sel.dir === -1 ? 'bias-bear' : 'bias-neutral');
        const dirTxt = sel.dir === 1 ? 'Bullish' : (sel.dir === -1 ? 'Bearish' : 'Netral');
        detailEl.innerHTML = `<span class="hero-tf-detail-key">${esc(sel.key)} · ${esc(sel.role)}</span><span class="hero-tf-detail-sep" aria-hidden="true">·</span><span class="hero-tf-detail-dir ${dirClass}">${dirTxt}</span><span class="hero-tf-detail-sep" aria-hidden="true">—</span><span class="hero-tf-detail-desc">${esc(sel.desc)}</span>`;
      }
    }
  }

  function ensureDealingRangeChart() {
    if (dealingRangeChart) return dealingRangeChart;
    const host = $('dr-chart');
    if (!host || typeof window === 'undefined' || !window.LightweightCharts) return null;
    dealingRangeChart = createDealingRangeChart(host, {
      onCrosshairChange(info) {
        const hud = $('dr-chart-hud');
        if (!hud || !info) return;
        const pctPart = info.pct !== null ? ` · ${info.pct}%` : '';
        const modeTag = info.mode === 'MAJOR' ? 'PDL–PDH' : info.tf;
        hud.textContent = `${modeTag} · O ${fmt(info.open)}  H ${fmt(info.high)}  L ${fmt(info.low)}  C ${fmt(info.close)}${pctPart}`;
      }
    });
    return dealingRangeChart;
  }

  let latestDrPositionArgs = null;

  function syncDealingPositionMeter(args) {
    if (!args) return;
    latestDrPositionArgs = args;
    const meter = $('dr-position-meter');
    if (!meter) return;
    const pos = computeDealingRangePosition(args);
    if (!pos.valid) return;

    meter.dataset.zoneTone = pos.tone;
    meter.dataset.outOfRange = pos.outOfRange;
    meter.dataset.topBoundary = pos.topBoundaryHighlight.status;
    meter.dataset.bottomBoundary = pos.bottomBoundaryHighlight.status;

    const zoneEl = $('dr-pos-zone');
    if (zoneEl) {
      zoneEl.textContent = pos.shortZoneLabel || pos.zoneLabel;
      zoneEl.className = `dr-pos-zone is-${pos.tone}`;
      zoneEl.title = pos.zoneLabel;
    }

    const readoutEl = $('dr-pos-readout');
    if (readoutEl) {
      readoutEl.textContent = `$${fmt(pos.livePrice)}`;
      readoutEl.className = `dr-pos-readout is-${pos.tone}`;
      readoutEl.title = `$${fmt(pos.livePrice)} · ${pos.shortPctText}`;
    }

    const marker = $('dr-pos-marker');
    if (marker) {
      marker.style.bottom = `${pos.verticalBottomPct}%`;
      marker.className = `dr-vpos-marker is-${pos.tone}${pos.outOfRange !== 'INSIDE' ? ' is-overflow' : ''}`;
    }

    const markerPctEl = $('dr-pos-marker-pct');
    if (markerPctEl) {
      markerPctEl.textContent = pos.markerPctLabel;
    }

    const track = $('dr-pos-track');
    if (track) {
      track.setAttribute(
        'aria-label',
        `Current Price Position $${fmt(pos.livePrice)} (${pos.shortPctText}) — ${pos.zoneLabel}, range ${pos.botName} $${fmt(pos.low)} to ${pos.topName} $${fmt(pos.high)}`
      );
    }

    const capHigh = $('dr-pos-cap-high');
    if (capHigh) {
      capHigh.className = `dr-vpos-cap dr-vpos-cap--high${pos.topBoundaryHighlight.breached ? ' is-breached' : ''}`;
    }
    const capLow = $('dr-pos-cap-low');
    if (capLow) {
      capLow.className = `dr-vpos-cap dr-vpos-cap--low${pos.bottomBoundaryHighlight.breached ? ' is-breached' : ''}`;
    }

    const highLbl = $('dr-pos-high-lbl');
    if (highLbl) {
      const topSuffix = pos.topBoundaryHighlight.breached ? ` ${pos.topBoundaryHighlight.status}` : '';
      highLbl.textContent = `100% ${pos.topName}${topSuffix}`;
    }
    const highPriceEl = $('dr-pos-high-price');
    if (highPriceEl) {
      highPriceEl.textContent = `$${fmt(pos.high)}`;
    }

    const lowLbl = $('dr-pos-low-lbl');
    if (lowLbl) {
      const botSuffix = pos.bottomBoundaryHighlight.breached ? ` ${pos.bottomBoundaryHighlight.status}` : '';
      lowLbl.textContent = `0% ${pos.botName}${botSuffix}`;
    }
    const lowPriceEl = $('dr-pos-low-price');
    if (lowPriceEl) {
      lowPriceEl.textContent = `$${fmt(pos.low)}`;
    }

    const eqLbl = $('dr-pos-eq-lbl');
    if (eqLbl) {
      eqLbl.textContent = '50%';
      eqLbl.title = `EQ 50% · $${fmt(pos.eq)}`;
    }

    const placePoiPin = (elId, poi) => {
      const pin = $(elId);
      if (!pin) return;
      const ce = Number(poi?.ce ?? ((Number(poi?.low) + Number(poi?.high)) / 2));
      if (!Number.isFinite(ce) || ce < pos.low || ce > pos.high) {
        pin.hidden = true;
        return;
      }
      const poiPct = Math.max(2, Math.min(98, ((ce - pos.low) / pos.span) * 100));
      pin.style.bottom = `${poiPct.toFixed(1)}%`;
      pin.title = `${poi.side || ''} ${poi.kind || 'POI'} CE $${fmt(ce)}`.trim();
      pin.hidden = false;
    };
    placePoiPin('dr-pos-poi-buy', args.buyPoi);
    placePoiPin('dr-pos-poi-sell', args.sellPoi);
  }

  function renderDealingLadderView() {
    const inputs = latestLadderInputs || {};
    const model = computeDealingLadderModel({
      ...inputs,
      mode: drLadderMode,
      buyPoi: latestLadderPois.buy,
      sellPoi: latestLadderPois.sell
    });

    const drChartInst = ensureDealingRangeChart();
    if (drChartInst) {
      const candles = model.mode === 'MAJOR'
        ? (Array.isArray(inputs.candlesH1) && inputs.candlesH1.length >= 6 ? inputs.candlesH1 : (inputs.candlesM15 || []))
        : (Array.isArray(inputs.candlesM15) && inputs.candlesM15.length >= 6 ? inputs.candlesM15 : []);
      drChartInst.update({
        candles,
        tf: model.candleTf,
        mode: model.mode,
        low: model.low,
        high: model.high,
        eq: model.eq,
        topName: model.topName,
        botName: model.botName,
        isBslSwept: model.isBslSwept,
        isSslSwept: model.isSslSwept,
        isBullBreakout: model.isBullBreakout,
        isBearBreakdown: model.isBearBreakdown,
        buyPoi: latestLadderPois.buy,
        sellPoi: latestLadderPois.sell,
        livePrice: model.livePrice
      });
    } else {
      const wrap = $('dr-ladder-svg') || $('dr-chart');
      if (wrap) wrap.innerHTML = renderDealingLadderSvg(model, selectedDrZone);
    }

    const btnM15 = $('dr-mode-m15');
    const btnMajor = $('dr-mode-major');
    if (btnM15) {
      const isM15 = model.mode === 'M15';
      btnM15.classList.toggle('is-active', isM15);
      btnM15.setAttribute('aria-pressed', isM15 ? 'true' : 'false');
    }
    if (btnMajor) {
      const isMajor = model.mode === 'MAJOR';
      btnMajor.classList.toggle('is-active', isMajor);
      btnMajor.setAttribute('aria-pressed', isMajor ? 'true' : 'false');
      btnMajor.disabled = !model.hasMajor;
    }

    const pctTag = $('dr-pct-tag');
    if (pctTag) pctTag.textContent = `${model.pct}%`;

    syncDealingPositionMeter({
      low: model.low,
      high: model.high,
      eq: model.eq,
      livePrice: model.livePrice,
      topName: model.topName,
      botName: model.botName,
      isBslSwept: model.isBslSwept,
      isSslSwept: model.isSslSwept,
      isBullBreakout: model.isBullBreakout,
      isBearBreakdown: model.isBearBreakdown,
      buyPoi: latestLadderPois.buy,
      sellPoi: latestLadderPois.sell
    });

    // Populate clean 3-column Dealing Range telemetry strip
    const widthLblEl = $('dr-metric-width-lbl');
    const widthValEl = $('dr-metric-width');
    const highLblEl = $('dr-metric-high-lbl');
    const highValEl = $('dr-metric-high-val');
    const lowLblEl = $('dr-metric-low-lbl');
    const lowValEl = $('dr-metric-low-val');

    if (widthLblEl) widthLblEl.textContent = model.mode === 'MAJOR' ? 'Lebar PDL–PDH' : 'Lebar Range';
    if (widthValEl) {
      widthValEl.textContent = Number.isFinite(model.rangeWidth) ? `$${model.rangeWidth.toFixed(2)}` : '—';
    }
    if (highLblEl) highLblEl.textContent = `Ke ${model.topName}`;
    if (highValEl) {
      if (!Number.isFinite(model.distToHigh)) {
        highValEl.textContent = '—';
        highValEl.className = 'dr-metric-num';
      } else if (model.distToHigh <= 0) {
        const over = Math.abs(model.distToHigh).toFixed(2);
        highValEl.textContent = model.isBullBreakout ? `Break +$${over}` : `Tersapu +$${over}`;
        highValEl.className = 'dr-metric-num is-gold';
      } else {
        highValEl.textContent = `+$${model.distToHigh.toFixed(2)}`;
        highValEl.className = 'dr-metric-num is-sell';
      }
    }
    if (lowLblEl) lowLblEl.textContent = `Ke ${model.botName}`;
    if (lowValEl) {
      if (!Number.isFinite(model.distToLow)) {
        lowValEl.textContent = '—';
        lowValEl.className = 'dr-metric-num';
      } else if (model.distToLow >= 0) {
        const under = Math.abs(model.distToLow).toFixed(2);
        lowValEl.textContent = model.isBearBreakdown ? `Break -$${under}` : `Tersapu -$${under}`;
        lowValEl.className = 'dr-metric-num is-gold';
      } else {
        lowValEl.textContent = `-$${Math.abs(model.distToLow).toFixed(2)}`;
        lowValEl.className = 'dr-metric-num is-buy';
      }
    }

    const badge = $('dr-status-badge');
    if (badge) {
      if (selectedDrZone) {
        const z = model.zones.find(item => item.key === selectedDrZone);
        if (z) {
          const zCls = selectedDrZone === 'bsl' || selectedDrZone === 'ote_sell'
            ? 'zone-premium'
            : (selectedDrZone === 'ssl' || selectedDrZone === 'ote_buy' ? 'zone-discount' : 'zone-eq');
          badge.className = `dr-status-badge ${zCls} is-inspecting`;
          badge.textContent = z.hint;
          return;
        }
      }
      if (model.mode === 'MAJOR' && model.valid) {
        const mCls = model.zoneTone === 'bull' ? 'zone-discount' : (model.zoneTone === 'bear' ? 'zone-premium' : 'zone-eq');
        badge.className = `dr-status-badge ${mCls}`;
        badge.textContent = `PDL–PDH (${model.pct}%) · ${model.zoneLabel}`;
      } else if (latestDrDefaultStatus.text) {
        badge.className = `dr-status-badge ${latestDrDefaultStatus.cls}`;
        badge.textContent = latestDrDefaultStatus.text;
      }
    }
  }

  function bindCockpitInteractions() {
    document.querySelectorAll('[data-workspace-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-workspace-tab');
        setActiveWorkspaceTab(mode);
      });
    });

    document.querySelectorAll('[data-session-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-session-mode');
        setActiveSessionMode(mode, { persist: true, rerender: true });
      });
    });

    document.querySelectorAll('[data-trail-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-trail-mode');
        setActiveTrailMode(mode, { persist: true, rerender: true });
      });
    });

    const deepDrawer = $('mapping-deep-analysis-drawer');
    if (deepDrawer) {
      deepDrawer.addEventListener('toggle', () => {
        if (deepDrawer.open && typeof requestAnimationFrame === 'function') {
          requestAnimationFrame(() => {
            renderDealingLadderView();
            if (window.amyfxLastContext) updateDealingRange(window.amyfxLastContext);
          });
        }
      });
    }

    document.querySelectorAll('[data-poi-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const side = btn.getAttribute('data-poi-tab');
        setActivePoiTab(side, true);
      });
    });

    // Interactive 3-TF Bias Compass: click/keyboard on TF tabs or concentric SVG arcs
    const selectCompassTf = tf => {
      if (!['H1', 'M15', 'M5'].includes(tf)) return;
      selectedCompassTf = tf;
      renderBiasCompassView();
    };
    const tfTabsEl = $('hero-tf-tabs');
    if (tfTabsEl) {
      tfTabsEl.addEventListener('click', ev => {
        const btn = ev.target?.closest?.('[data-compass-tf]');
        if (btn) selectCompassTf(btn.getAttribute('data-compass-tf'));
      });
    }
    const compassDialEl = $('hero-bias-compass-svg');
    if (compassDialEl) {
      const handleDialPick = ev => {
        const ring = ev.target?.closest?.('[data-bc-tf]');
        if (ring) selectCompassTf(ring.getAttribute('data-bc-tf'));
      };
      compassDialEl.addEventListener('click', handleDialPick);
      compassDialEl.addEventListener('keydown', ev => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          const ring = ev.target?.closest?.('[data-bc-tf]');
          if (ring) {
            ev.preventDefault();
            selectCompassTf(ring.getAttribute('data-bc-tf'));
          }
        }
      });
    }

    // Interactive Dealing Range Chart: M15 | PDL–PDH mode switch + Reset Focus button
    const setDrMode = mode => {
      drLadderMode = mode === 'MAJOR' ? 'MAJOR' : 'M15';
      selectedDrZone = null;
      renderDealingLadderView();
    };
    const btnDrM15 = $('dr-mode-m15');
    if (btnDrM15) btnDrM15.addEventListener('click', () => setDrMode('M15'));
    const btnDrMajor = $('dr-mode-major');
    if (btnDrMajor) btnDrMajor.addEventListener('click', () => setDrMode('MAJOR'));
    const btnDrReset = $('dr-chart-reset');
    if (btnDrReset) btnDrReset.addEventListener('click', () => {
      ensureDealingRangeChart()?.resetView();
    });

    const openLotFor = plan => {
      if (!plan || !Number.isFinite(plan.entry) || !Number.isFinite(plan.sl)) {
        window.dispatchEvent(new CustomEvent('amyfx:open-lot-calc', { detail: {} }));
        return;
      }
      window.dispatchEvent(new CustomEvent('amyfx:open-lot-calc', { detail: plan }));
    };

    const btnLotBuy = $('btn-lot-buy');
    if (btnLotBuy) btnLotBuy.addEventListener('click', () => openLotFor(latestBuyPlan));

    const btnLotSell = $('btn-lot-sell');
    if (btnLotSell) btnLotSell.addEventListener('click', () => openLotFor(latestSellPlan));

    const btnAlarmBuy = $('btn-alarm-buy');
    if (btnAlarmBuy) btnAlarmBuy.addEventListener('click', () => triggerQuickEntryAlarm('BUY'));

    const btnAlarmSell = $('btn-alarm-sell');
    if (btnAlarmSell) btnAlarmSell.addEventListener('click', () => triggerQuickEntryAlarm('SELL'));

    const triggerQuickJournal = side => {
      const isSell = side === 'SELL';
      const plan = isSell ? latestSellPlan : latestBuyPlan;
      const overlay = isSell ? latestSellOverlay : latestBuyOverlay;
      const gradeEl = $(isSell ? 'sell-verdict-grade' : 'buy-verdict-grade');
      const biasEl = $('hero-bias-banner') || $('hero-bias-pill');
      const sessionEl = $('cockpit-session-pill');
      const payload = buildMappingJournalPrefill(
        plan || { side },
        overlay,
        {
          side,
          grade: gradeEl?.textContent?.trim() || '',
          bias: biasEl?.textContent?.trim() || '',
          session: sessionEl?.textContent?.trim() || '',
          nowMs: Date.now()
        }
      );
      try {
        localStorage.setItem('amy_mapping_journal_prefill_v1', JSON.stringify(payload));
        if (window.Android?.triggerHaptic) window.Android.triggerHaptic(35);
      } catch (_) {}
      window.location.href = '../journal/index.html?prefill=mapping';
    };

    const btnJournalBuy = $('btn-journal-buy');
    if (btnJournalBuy) btnJournalBuy.addEventListener('click', () => triggerQuickJournal('BUY'));

    const btnJournalSell = $('btn-journal-sell');
    if (btnJournalSell) btnJournalSell.addEventListener('click', () => triggerQuickJournal('SELL'));

    const btnLotSweep = $('btn-lot-sweep');
    if (btnLotSweep) btnLotSweep.addEventListener('click', () => openLotFor(latestLiveSweepPlan));

    const btnAdpModeAuto = $('btn-adp-mode-auto');
    if (btnAdpModeAuto) btnAdpModeAuto.addEventListener('click', () => setActiveManualMode(ADAPTIVE_MANUAL_MODES.AUTO));
    const btnAdpModeBuy = $('btn-adp-mode-buy');
    if (btnAdpModeBuy) btnAdpModeBuy.addEventListener('click', () => setActiveManualMode(ADAPTIVE_MANUAL_MODES.BUY));
    const btnAdpModeSell = $('btn-adp-mode-sell');
    if (btnAdpModeSell) btnAdpModeSell.addEventListener('click', () => setActiveManualMode(ADAPTIVE_MANUAL_MODES.SELL));

    const btnAdpLot = $('btn-adp-lot');
    if (btnAdpLot) {
      btnAdpLot.addEventListener('click', () => {
        const p = latestAdaptiveState?.executionPlan;
        if (!p || !p.hasSetup || !Number.isFinite(p.entry) || !Number.isFinite(p.sl)) {
          openLotFor(null);
          return;
        }
        openLotFor({
          side: p.side,
          entry: p.entry,
          sl: p.sl,
          tp1: Number.isFinite(p.swingTp) ? p.swingTp : undefined,
          tp2: Number.isFinite(p.maxRunnerPrice) ? p.maxRunnerPrice : undefined,
          label: `${p.mode === 'AUTO' ? (latestAdaptiveState?.activePlaybook?.shortName || 'Adaptive') : `Manual ${p.side}`} · ${p.slAnchorLabel || 'Swing M5'}`
        });
      });
    }

    const btnAdpAlarm = $('btn-adp-alarm');
    if (btnAdpAlarm) {
      btnAdpAlarm.addEventListener('click', () => {
        const mgr = window.AmyPriceAlertManager;
        const p = latestAdaptiveState?.executionPlan;
        const target = Number.isFinite(p?.entry) ? p.entry : NaN;
        if (!mgr) return;
        if (!Number.isFinite(target) || target <= 0) {
          mgr.openAddAlertDialog?.(undefined, { note: `Trigger M5 ${p?.side || 'XAUUSD'}` });
          return;
        }
        const existing = findActiveAlarmNear(target);
        if (existing) {
          mgr.openAddAlertDialog?.(target, { tab: 'list' });
          return;
        }
        try {
          mgr.unlockAlertAudio?.();
          const pbLabel = latestAdaptiveState?.activePlaybook?.shortName || 'Adaptive M5';
          const note = `${pbLabel} ${p.side} · Trigger M5 $${target.toFixed(2)}`;
          const created = mgr.addAlert(target, { direction: 'AUTO', note });
          syncAdaptiveAlarmButton();
          mgr.showInAppBanner?.({
            targetPrice: created.targetPrice,
            direction: created.direction,
            note: `Alarm M5 Terpasang · ${note}`
          }, Number(window.amyfxCurrentPrice) || created.targetPrice);
        } catch (_) {
          mgr.openAddAlertDialog?.(target, { note: `Trigger M5 ${p?.side || 'XAUUSD'}` });
        }
      });
    }

    const btnAdpJournal = $('btn-adp-journal');
    if (btnAdpJournal) {
      btnAdpJournal.addEventListener('click', () => {
        const st = latestAdaptiveState;
        const p = st?.executionPlan;
        const side = p?.side || 'BUY';
        const payload = buildMappingJournalPrefill(
          p ? {
            side,
            entry: p.entry,
            sl: p.sl,
            tp1: p.swingTp,
            tp2: p.maxRunnerPrice
          } : { side },
          {
            side,
            tf: 'M5',
            kind: st?.activePlaybook?.id || 'ADAPTIVE_V11',
            label: `${st?.activePlaybook?.name || 'Adaptive Playbook'} (${st?.regime?.code || 'BALANCED'})`,
            sl: p?.sl,
            tp1: p?.swingTp,
            tp2: p?.maxRunnerPrice
          },
          {
            side,
            grade: `${st?.activePlaybook?.tier || 'TIER A'} · ${st?.activePlaybook?.shortName || 'Adaptive'}`,
            bias: `H4:${st?.structure?.h4?.label || '—'} · H1:${st?.structure?.h1?.label || '—'} · M15:${st?.structure?.m15?.label || '—'}`,
            session: st?.killzone?.label || '',
            nowMs: Date.now()
          }
        );
        try {
          localStorage.setItem('amy_mapping_journal_prefill_v1', JSON.stringify(payload));
          if (window.Android?.triggerHaptic) window.Android.triggerHaptic(35);
        } catch (_) {}
        window.location.href = '../journal/index.html?prefill=mapping';
      });
    }

    const btnJournalSweep = $('btn-journal-sweep');
    if (btnJournalSweep) {
      btnJournalSweep.addEventListener('click', () => {
        if (!latestLiveSweepSignal || !latestLiveSweepPlan) return;
        const sig = latestLiveSweepSignal;
        const biasEl = $('hero-bias-banner') || $('hero-bias-pill');
        const sessionEl = $('cockpit-session-pill');
        const payload = buildMappingJournalPrefill(
          latestLiveSweepPlan,
          {
            side: sig.side,
            tf: 'M15',
            kind: sig.kind,
            label: sig.label || sig.kind,
            area: { low: sig.low, high: sig.high, ce: sig.ce },
            sl: sig.sl,
            tp1: sig.tp1,
            tp2: sig.tp2
          },
          {
            side: sig.side,
            grade: `${sig.kind === 'JUDAS' ? 'LONDON JUDAS' : 'SWEEP REVERSAL'} · M15`,
            bias: biasEl?.textContent?.trim() || '',
            session: sessionEl?.textContent?.trim() || '',
            nowMs: Date.now()
          }
        );
        try {
          localStorage.setItem('amy_mapping_journal_prefill_v1', JSON.stringify(payload));
          if (window.Android?.triggerHaptic) window.Android.triggerHaptic(35);
        } catch (_) {}
        window.location.href = '../journal/index.html?prefill=mapping';
      });
    }

    // News Lock banner synced with Market Intel USD High-Impact calendar
    const applyNewsLockBanner = events => {
      const banner = $('poi-news-lock-banner');
      const tagEl = $('poi-news-lock-tag');
      const msgEl = $('poi-news-lock-msg');
      const status = evaluateMappingNewsLock(events, Date.now());
      const prevLevel = latestCalendarNewsLock?.level || 'SAFE';
      latestCalendarNewsLock = status;
      if (banner && tagEl && msgEl) {
        if (status.level === 'SAFE') {
          banner.hidden = true;
          banner.classList.remove('is-lock', 'is-warn');
        } else {
          banner.hidden = false;
          banner.classList.toggle('is-lock', status.level === 'LOCK');
          banner.classList.toggle('is-warn', status.level === 'WARN');
          tagEl.textContent = status.level === 'LOCK' ? 'NEWS LOCK' : 'WASPADA BERITA';
          msgEl.textContent = status.message;
        }
      }
      if (prevLevel !== status.level && window.amyfxLastContext) {
        renderPOICards(window.amyfxLastContext);
      }
    };

    const refreshNewsLockStatus = async () => {
      try {
        const raw = localStorage.getItem('amy_economic_calendar_v1');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed?.events) && parsed.events.length) {
            applyNewsLockBanner(parsed.events);
          }
        }
      } catch (_) {}

      try {
        if (typeof location !== 'undefined') {
          const host = String(location.hostname || '').toLowerCase();
          const isLocalWeb = !String(location.protocol || '').startsWith('file') && host !== 'appassets.androidplatform.net';
          const calendarUrl = isLocalWeb ? `${location.origin}/api/calendar` : 'https://amy-fx.vercel.app/api/calendar';
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 4500);
          const res = await fetch(calendarUrl, { signal: controller.signal, cache: 'no-store' });
          clearTimeout(timer);
          if (res.ok) {
            const data = await res.json();
            const list = Array.isArray(data?.events) ? data.events : (Array.isArray(data) ? data : []);
            if (list.length) {
              applyNewsLockBanner(list);
              try {
                localStorage.setItem('amy_economic_calendar_v1', JSON.stringify({ savedAt: Date.now(), events: list }));
              } catch (_) {}
            }
          }
        }
      } catch (_) {}
    };

    void refreshNewsLockStatus();
    setInterval(() => {
      if (!document.hidden) void refreshNewsLockStatus();
    }, 60_000);

    // Riwayat Reaksi & Hasil POI interactions
    document.querySelectorAll('[data-history-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-history-tab');
        setActiveHistoryTab(tab);
      });
    });

    document.querySelectorAll('[data-history-range]').forEach(btn => {
      btn.addEventListener('click', () => {
        const range = btn.getAttribute('data-history-range');
        setActiveHistoryRange(range);
      });
    });

    const btnHistoryMore = $('btn-history-toggle-all');
    if (btnHistoryMore) {
      btnHistoryMore.addEventListener('click', () => {
        historyShowAll = !historyShowAll;
        renderMappingHistory();
      });
    }

    const btnHistoryClear = $('btn-history-clear');
    if (btnHistoryClear) {
      btnHistoryClear.addEventListener('click', () => {
        const now = Date.now();
        if (now > historyClearArmedUntil) {
          historyClearArmedUntil = now + 4500;
          btnHistoryClear.textContent = 'Ketuk lagi untuk hapus';
          btnHistoryClear.classList.add('is-armed');
          if (historyClearArmTimer) clearTimeout(historyClearArmTimer);
          historyClearArmTimer = setTimeout(() => {
            historyClearArmedUntil = 0;
            btnHistoryClear.textContent = 'Reset Riwayat';
            btnHistoryClear.classList.remove('is-armed');
          }, 4600);
          return;
        }
        if (historyClearArmTimer) clearTimeout(historyClearArmTimer);
        historyClearArmedUntil = 0;
        btnHistoryClear.textContent = 'Reset Riwayat';
        btnHistoryClear.classList.remove('is-armed');
        historyResetFloorMs = now;
        try { historyStorage?.setItem(HISTORY_RESET_FLOOR_KEY, String(now)); } catch (_) {}
        historyShowAll = false;
        calendarDayShowAll = false;
        selectedCalendarDate = '';
        mappingHistoryState = createEmptyHistoryState();
        saveHistoryState(historyStorage, mappingHistoryState);
        try { window.dispatchEvent(new CustomEvent('amyfx:poi-history-updated')); } catch (_) {}
        renderMappingHistory();
      });
    }

    const btnCalPrev = $('btn-poi-cal-prev');
    if (btnCalPrev) {
      btnCalPrev.addEventListener('click', () => shiftHistoryCalendarMonth(-1));
    }
    const btnCalNext = $('btn-poi-cal-next');
    if (btnCalNext) {
      btnCalNext.addEventListener('click', () => shiftHistoryCalendarMonth(1));
    }

    const btnCalBackfill30d = $('btn-poi-cal-backfill-30d');
    if (btnCalBackfill30d) {
      btnCalBackfill30d.addEventListener('click', () => {
        runCalendar30DayBackfill();
      });
    }

    // Reload local POI history whenever GitHub Cloud Sync pulls fresh data
    window.addEventListener('amyfx:cloud-sync-pulled', () => {
      mappingHistoryState = loadHistoryState(historyStorage);
      renderMappingHistory();
    });
  }

  function normalizeTwelveDataValues(values, interval = '') {
    if (!Array.isArray(values)) return [];
    const iv = String(interval || '').toLowerCase();
    const fallbackStep = iv === '5min' || iv === 'm5' ? 300 : (iv === '15min' || iv === 'm15' ? 900 : (iv === '1h' || iv === 'h1' ? 3600 : 0));
    const byTime = new Map();
    for (const v of values) {
      if (!v || v.amyfxSyntheticCurrent) continue;
      let sec = Number(v.open_time ?? v.time);
      if (!Number.isFinite(sec) || sec <= 0) {
        const rawDt = String(v.datetime || '').trim();
        if (!rawDt) continue;
        const iso = rawDt.includes('T')
          ? (/(?:Z|[+-]\d{2}:?\d{2})$/i.test(rawDt) ? rawDt : `${rawDt}Z`)
          : `${rawDt.replace(' ', 'T')}Z`;
        sec = Math.floor(Date.parse(iso) / 1000);
      }
      const open = Number(v.open);
      const high = Number(v.high);
      const low = Number(v.low);
      const close = Number(v.close);
      if (!Number.isFinite(sec) || !Number.isFinite(open) || !Number.isFinite(high) || !Number.isFinite(low) || !Number.isFinite(close)) {
        continue;
      }
      const rawClose = Number(v.close_time ?? v.closeTime);
      const closeTime = Number.isFinite(rawClose) && rawClose > sec
        ? rawClose
        : (fallbackStep > 0 ? sec + fallbackStep : undefined);
      byTime.set(sec, {
        open_time: sec,
        time: sec,
        ...(Number.isFinite(closeTime) ? { close_time: closeTime, closeTime } : {}),
        open,
        high,
        low,
        close
      });
    }
    return Array.from(byTime.values()).sort((a, b) => a.time - b.time);
  }

  async function fetchHistoryCandles(interval, outputsize) {
    const query = `symbol=XAU/USD&interval=${encodeURIComponent(interval)}&outputsize=${encodeURIComponent(outputsize)}`;
    const endpoints = [];
    if (typeof window !== 'undefined' && (window.location?.protocol === 'http:' || window.location?.protocol === 'https:')) {
      endpoints.push(`${window.location.origin}/api/twelvedata?${query}`);
    }
    const vercelUrl = `https://amy-fx.vercel.app/api/twelvedata?${query}`;
    if (!endpoints.includes(vercelUrl)) endpoints.push(vercelUrl);

    let lastErr = null;
    for (const url of endpoints) {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const payload = await res.json();
        const rows = normalizeTwelveDataValues(payload?.values, interval);
        if (rows.length >= 25) return rows;
        lastErr = new Error('Data candle tidak cukup');
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error('Gagal menarik candle historis');
  }

  async function runCalendar30DayBackfill() {
    if (historyBackfill30dBusy) return;
    historyBackfill30dBusy = true;

    const btn = $('btn-poi-cal-backfill-30d');
    const statusEl = $('poi-cal-backfill-status');
    const setStatus = (text, tone = '') => {
      if (!statusEl) return;
      statusEl.textContent = text;
      statusEl.classList.remove('is-success', 'is-error');
      if (tone) statusEl.classList.add(tone);
    };

    if (btn) {
      btn.disabled = true;
      btn.classList.add('is-loading');
      btn.textContent = 'Menarik 30 Hari…';
    }
    setStatus('Menarik candle 30 hari (H1 · M15 · M5)…');

    try {
      const [m15Candles, m5Candles, h1Candles] = await Promise.all([
        fetchHistoryCandles('15min', 2800),
        fetchHistoryCandles('5min', 5000).catch(() => []),
        fetchHistoryCandles('1h', 900)
      ]);

      setStatus(`Menghitung simulasi v${BACKFILL_ENGINE_VERSION} (${m15Candles.length} candle M15)…`);
      await new Promise(resolve => setTimeout(resolve, 25));

      const result = backfillMultiDayWalkForward({
        m15Candles,
        m5Candles,
        h1Candles,
        calculateIndicators: (slice, opts) => calculateNextGenIndicators(slice, opts),
        days: 30,
        stepHours: 12,
        nowMs: Date.now(),
        existingState: mappingHistoryState,
        sessionMode: activeSessionMode
      });

      // Explicitly pulling 30-day history clears any prior Reset Riwayat floor
      historyResetFloorMs = 0;
      try { historyStorage?.removeItem(HISTORY_RESET_FLOOR_KEY); } catch (_) {}

      mappingHistoryState = result.state;
      saveHistoryState(historyStorage, mappingHistoryState);
      try { window.dispatchEvent(new CustomEvent('amyfx:poi-history-updated')); } catch (_) {}
      try { window.AmyGitHubSync?.scheduleAutoSync?.('mapping-history', { delayMs: 5000 }); } catch (_) {}

      if (result.rangeEndKey) {
        const [yrStr, moStr] = result.rangeEndKey.split('-');
        const yr = Number(yrStr);
        const mo = Number(moStr) - 1;
        if (Number.isFinite(yr) && Number.isFinite(mo) && mo >= 0 && mo <= 11) {
          historyCalendarYear = yr;
          historyCalendarMonth = mo;
        }
        selectedCalendarDate = result.rangeEndKey;
      }

      renderMappingHistory();
      setStatus(`Selesai · ${result.totalCount} POI (${result.daysCovered} hari aktif) tersimpan`, 'is-success');
    } catch (err) {
      setStatus(`Gagal tarik riwayat (${err?.message || 'koneksi terputus'}) · coba lagi`, 'is-error');
    } finally {
      historyBackfill30dBusy = false;
      if (btn) {
        btn.disabled = false;
        btn.classList.remove('is-loading');
        btn.textContent = 'Tarik Riwayat 30 Hari';
      }
    }
  }

  function shiftHistoryCalendarMonth(offset) {
    const next = new Date(Date.UTC(historyCalendarYear, historyCalendarMonth + offset, 1));
    historyCalendarYear = next.getUTCFullYear();
    historyCalendarMonth = next.getUTCMonth();
    calendarDayFilter = 'ALL';
    calendarDayShowAll = false;
    selectedCalendarDate = '';
    renderMappingHistory();
  }

  /* ── Riwayat Reaksi & Hasil POI Rendering & Sync ── */
  function setActiveHistoryTab(tab) {
    const upper = String(tab).toUpperCase();
    activeHistoryTab = upper === 'TIMELINE' ? 'TIMELINE' : (upper === 'CALENDAR' ? 'CALENDAR' : 'POI');
    historyShowAll = false;
    const isPoi = activeHistoryTab === 'POI';
    const isTl = activeHistoryTab === 'TIMELINE';
    const isCal = activeHistoryTab === 'CALENDAR';

    const tabPoi = $('tab-history-poi');
    const tabTl = $('tab-history-timeline');
    const tabCal = $('tab-history-calendar');
    const panelPoi = $('panel-history-poi');
    const panelTl = $('panel-history-timeline');
    const panelCal = $('panel-history-calendar');
    const rangeSwitch = $('history-range-switch');

    if (tabPoi) {
      tabPoi.classList.toggle('is-active', isPoi);
      tabPoi.setAttribute('aria-selected', isPoi ? 'true' : 'false');
    }
    if (tabTl) {
      tabTl.classList.toggle('is-active', isTl);
      tabTl.setAttribute('aria-selected', isTl ? 'true' : 'false');
    }
    if (tabCal) {
      tabCal.classList.toggle('is-active', isCal);
      tabCal.setAttribute('aria-selected', isCal ? 'true' : 'false');
    }
    if (panelPoi) panelPoi.hidden = !isPoi;
    if (panelTl) panelTl.hidden = !isTl;
    if (panelCal) panelCal.hidden = !isCal;
    if (rangeSwitch) rangeSwitch.hidden = isCal;

    renderMappingHistory();
  }

  function setActiveHistoryRange(range) {
    activeHistoryRange = String(range).toUpperCase() === '7D' ? '7D' : 'TODAY';
    historyShowAll = false;
    const isToday = activeHistoryRange === 'TODAY';

    const btnToday = $('history-range-today');
    const btn7d = $('history-range-7d');
    if (btnToday) {
      btnToday.classList.toggle('is-active', isToday);
      btnToday.setAttribute('aria-pressed', isToday ? 'true' : 'false');
    }
    if (btn7d) {
      btn7d.classList.toggle('is-active', !isToday);
      btn7d.setAttribute('aria-pressed', !isToday ? 'true' : 'false');
    }

    renderMappingHistory();
  }

  function formatPoiOutcomeBadge(rec) {
    switch (rec?.status) {
      case 'TP2_HIT':
        return { text: 'TP2 DOL ★', cls: 'is-tp2' };
      case 'TP1_HIT':
        return { text: 'TP1 BEP ✓', cls: 'is-tp1' };
      case 'REACTING':
        return { text: `Memantul +$${Number(rec.maxFavorable || 0).toFixed(1)}`, cls: 'is-react' };
      case 'SL_HIT':
        return { text: 'Jebol SL ✕', cls: 'is-sl' };
      default:
        return { text: 'Disentuh', cls: 'is-test' };
    }
  }

  function formatTimelineCategory(ev) {
    const sideUpper = String(ev?.side || '').toUpperCase();
    const isBuy = sideUpper === 'BUY';
    const isSell = sideUpper === 'SELL';
    const sideTone = isBuy ? 'is-buy' : isSell ? 'is-sell' : 'is-gold';

    switch (ev?.category) {
      case 'POI_TOUCH':
        return { label: 'POI', tagCls: isBuy ? 'is-buy' : isSell ? 'is-sell' : 'is-cat', itemCls: sideTone };
      case 'POI_OUTCOME':
        return { label: 'HASIL', tagCls: isBuy ? 'is-buy' : isSell ? 'is-sell' : 'is-cat', itemCls: sideTone };
      case 'SWEEP':
        return { label: 'SWEEP', tagCls: 'is-gold', itemCls: 'is-gold' };
      case 'BREAK':
        return { label: 'STRUKTUR', tagCls: isBuy ? 'is-buy' : isSell ? 'is-sell' : 'is-cat', itemCls: sideTone };
      case 'KEY_LEVEL':
        return { label: 'LEVEL', tagCls: 'is-gold', itemCls: 'is-gold' };
      default:
        return { label: 'EVENT', tagCls: 'is-cat', itemCls: 'is-gold' };
    }
  }

  function readProfileAccountParams() {
    let baseBalanceUsd = 5000;
    let riskPct = 1.5;
    let currency = 'IDR';
    let usdIdrRate = 16500;
    let cashflowTotalUsd = 0;
    try {
      const b = Number(localStorage.getItem('amy_default_balance'));
      if (Number.isFinite(b) && b > 0) baseBalanceUsd = b;
      const r = Number(localStorage.getItem('amy_default_risk'));
      if (Number.isFinite(r) && r > 0) riskPct = Math.max(0.1, Math.min(25, r));
      const cur = String(localStorage.getItem('amy_account_currency') || '').toUpperCase();
      if (cur === 'USD' || cur === 'IDR') currency = cur;
      const rate = Number(localStorage.getItem('amy_usd_idr_rate'));
      if (Number.isFinite(rate) && rate >= 1000) usdIdrRate = rate;
      const rawCf = localStorage.getItem('amy_sim_cashflows_v1');
      if (rawCf) {
        const list = JSON.parse(rawCf);
        if (Array.isArray(list)) {
          cashflowTotalUsd = list.reduce((acc, item) => {
            const amt = Number(item?.amountUsd || 0);
            if (!Number.isFinite(amt) || amt === 0) return acc;
            const kind = String(item?.type || '').toUpperCase();
            if (amt < 0) return acc + amt;
            return acc + (kind === 'WITHDRAW' ? -amt : amt);
          }, 0);
        }
      }
    } catch (_) {}
    const initialCapitalUsd = Math.max(0, Math.round((baseBalanceUsd + cashflowTotalUsd) * 100) / 100);
    return { baseBalanceUsd, initialCapitalUsd, riskPct, currency, usdIdrRate };
  }

  function formatPoiMoney(usdAmount, profileParams, { signed = true } = {}) {
    const val = Math.round((Number(usdAmount) || 0) * 100) / 100;
    const abs = Math.abs(val);
    const sign = val < 0 ? '-' : (signed && val > 0 ? '+' : '');
    if (profileParams?.currency === 'IDR') {
      const rate = Number(profileParams?.usdIdrRate) >= 1000 ? Number(profileParams.usdIdrRate) : 16500;
      const idr = Math.round(abs * rate);
      return `${sign}Rp${idr.toLocaleString('id-ID')}`;
    }
    return `${sign}$${abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function formatSignedPipsLabel(pips) {
    const val = Math.round((Number(pips) || 0) * 10) / 10;
    const sign = val < 0 ? '-' : (val > 0 ? '+' : '');
    const abs = Math.abs(val);
    return `${sign}${Number.isInteger(abs) ? abs : abs.toFixed(1)}p`;
  }

  function renderPoiRecordCard(rec, includeDate = false, ledger = null, profileParams = null) {
    const params = profileParams || readProfileAccountParams();
    const isSell = rec.side === 'SELL';
    const sideCls = isSell ? 'is-sell' : 'is-buy';
    const badge = formatPoiOutcomeBadge(rec);
    const clock = formatWitaClock(rec.touchedAt, includeDate);
    const tp2Part = Number.isFinite(Number(rec.tp2)) && Number(rec.tp2) > 0 ? ` · TP2 $${fmt(rec.tp2)}` : '';
    const fallbackRisk = Math.round(((params.initialCapitalUsd * params.riskPct) / 100) * 100) / 100;
    const pnl = ledger?.perRecord?.get(rec.id) || computePoiRecordPnl(rec, fallbackRisk);
    const slPipsTag = pnl.slPips > 0 ? ` (${pnl.slPips}p)` : '';

    let pnlText = '';
    let pnlCls = 'is-open';
    if (pnl.isLoss) {
      pnlCls = 'is-loss';
      pnlText = `${formatSignedPipsLabel(pnl.pips)} · ${formatPoiMoney(pnl.pnlUsd, params, { signed: true })}`;
    } else if (pnl.isWin) {
      pnlCls = 'is-win';
      pnlText = `${formatSignedPipsLabel(pnl.pips)} · ${formatPoiMoney(pnl.pnlUsd, params, { signed: true })}`;
    } else {
      const maxFav = Number(rec.maxFavorable) || 0;
      pnlText = maxFav > 0 ? `Reaksi +$${maxFav.toFixed(1)}` : `Sentuh $${fmt(rec.touchPrice)}`;
    }

    const tCount = Number(rec.touchCount) || 1;
    const touchBadgeText = `${tCount}×${rec.ceTouched ? ' · CE' : ''}`;
    return `
      <div class="history-item ${sideCls}">
        <div class="history-item-top">
          <div class="history-item-left">
            <span class="history-side-tag ${sideCls}">${esc(rec.side)}</span>
            <span class="history-item-title">${esc(rec.kind)} ${esc(rec.tf)} · $${fmt(rec.low)}–$${fmt(rec.high)}</span>
          </div>
          <div class="history-item-left">
            <span class="history-touch-tag${rec.ceTouched ? ' is-ce' : ''}" title="Riwayat sentuhan zona">${esc(touchBadgeText)}</span>
            <span class="history-outcome-badge ${badge.cls}">${esc(badge.text)}</span>
            <span class="history-item-time">${esc(clock)}</span>
          </div>
        </div>
        <div class="history-item-meta">
          <span>CE $${fmt(rec.ce)} · SL $${fmt(rec.sl)}${slPipsTag} · TP1 $${fmt(rec.tp1)}${tp2Part}</span>
          <span class="history-item-pnl ${pnlCls}">${esc(pnlText)}</span>
        </div>
      </div>
    `;
  }

  function renderPoiCalendarPanel(calData, poiLedger = null, profileParams = null) {
    const labelEl = $('poi-cal-month-label');
    const subMetaEl = $('poi-cal-sub-meta');
    const gridWrapEl = $('poi-cal-grid-wrap');
    const detailEl = $('poi-cal-day-detail');
    if (!gridWrapEl || !detailEl) return;

    const ms = calData.monthSummary;
    if (labelEl) labelEl.textContent = calData.label;
    if (subMetaEl) {
      const parts = [];
      if (ms.fvgTotal > 0) parts.push(`FVG ${ms.fvgTotal}`);
      if (ms.obTotal > 0) parts.push(`OB ${ms.obTotal}`);
      if (ms.ifvgTotal > 0) parts.push(`iFVG ${ms.ifvgTotal}`);
      if (ms.bbTotal > 0) parts.push(`BB ${ms.bbTotal}`);
      if (ms.judasTotal > 0) parts.push(`Judas ${ms.judasTotal}`);
      if (ms.sweepTotal > 0) parts.push(`Sweep ${ms.sweepTotal}`);
      const zoneSplit = parts.length > 0 ? ` · ${parts.join(' · ')}` : '';
      subMetaEl.textContent = ms.activeDays > 0
        ? `${ms.activeDays} hari aktif${zoneSplit}`
        : 'Belum ada data bulan ini · arsip 180 hari detail';
    }

    // Auto-select a sensible date in the active month if none selected or outside current month
    const monthActiveCells = calData.weeks
      .flatMap(w => w.days)
      .filter(c => !c.empty && c.hasData);
    const hasSelectedInMonth = Boolean(
      selectedCalendarDate &&
      selectedCalendarDate.startsWith(calData.monthPrefix) &&
      monthActiveCells.some(c => c.date === selectedCalendarDate)
    );
    if (!hasSelectedInMonth) {
      const todayCell = monthActiveCells.find(c => c.isToday);
      selectedCalendarDate = todayCell
        ? todayCell.date
        : (monthActiveCells.length > 0 ? monthActiveCells[monthActiveCells.length - 1].date : '');
    }

    const dayLabels = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB', 'MGG'];
    const headerHtml = dayLabels.map(lbl => `<div class="poi-cal-head">${lbl}</div>`).join('');
    const rowsHtml = calData.weeks.map(week => {
      const cellsHtml = week.days.map(cell => {
        if (cell.empty) return '<div class="poi-cal-cell is-empty" aria-hidden="true"></div>';
        if (!cell.hasData) {
          const emptyCls = [
            'poi-cal-cell',
            cell.isWeekend ? 'is-weekend' : 'is-nodata',
            cell.isToday ? 'is-today' : ''
          ].filter(Boolean).join(' ');
          return `<div class="${emptyCls}"><strong class="poi-cal-day-num">${cell.day}</strong><span class="poi-cal-rate"></span></div>`;
        }
        const s = cell.summary;
        const toneCls = cell.tone === 'win' ? 'is-win' : (cell.tone === 'loss' ? 'is-loss' : 'is-neutral');
        const isSelected = cell.date === selectedCalendarDate;
        const formatCompactR = val => {
          const n = Math.round((Number(val) || 0) * 10) / 10;
          if (n === 0) return '0R';
          const sign = n > 0 ? '+' : '-';
          const abs = Math.abs(n);
          return `${sign}${abs >= 10 ? Math.round(abs) : (Number.isInteger(abs) ? abs : abs.toFixed(1))}R`;
        };
        const rateTxt = s.resolved > 0 ? formatCompactR(s.netR) : `${s.total}p`;
        const subTxt = s.resolved > 0 ? `${s.wins}/${s.sl}` : `${s.total}p`;
        const wrStr = s.respectRate !== null ? `WR ${s.respectRate}%` : 'Aktif';
        const ariaText = `${cell.date}: ${s.total} POI, Net ${rateTxt}, ${wrStr}, ${s.wins} TP, ${s.sl} SL`;
        return `
          <button type="button"
            class="poi-cal-cell ${toneCls} is-clickable${cell.isToday ? ' is-today' : ''}${isSelected ? ' is-selected' : ''}"
            data-poi-cal-date="${esc(cell.date)}"
            aria-pressed="${isSelected ? 'true' : 'false'}"
            aria-label="${esc(ariaText)}"
            title="${esc(ariaText)}">
            <strong class="poi-cal-day-num">${cell.day}</strong>
            <span class="poi-cal-rate">${esc(rateTxt)}</span>
            <span class="poi-cal-sub">${esc(subTxt)}</span>
          </button>
        `;
      }).join('');

      const ws = week.weekSummary;
      const wToneCls = ws.tone === 'win' ? 'is-win' : (ws.tone === 'loss' ? 'is-loss' : (ws.tone === 'neutral' ? 'is-neutral' : ''));
      const formatWeekR = val => {
        const n = Math.round((Number(val) || 0) * 10) / 10;
        if (n === 0) return '0R';
        const sign = n > 0 ? '+' : '-';
        const abs = Math.abs(n);
        return `${sign}${abs >= 10 ? Math.round(abs) : (Number.isInteger(abs) ? abs : abs.toFixed(1))}R`;
      };
      const wRateTxt = ws.total > 0 && ws.resolved > 0 ? formatWeekR(ws.netR) : (ws.total > 0 ? `${ws.total}p` : '—');
      const wSubTxt = ws.total > 0 ? `${ws.wins}/${ws.sl}` : '';
      const wWrStr = ws.respectRate !== null ? `WR ${ws.respectRate}%` : 'Aktif';
      const weekCellHtml = `
        <div class="poi-cal-cell poi-cal-week ${wToneCls}" title="Rekap mingguan: Net ${esc(wRateTxt)} · ${wWrStr} · ${ws.total} POI (${ws.wins} TP / ${ws.sl} SL)">
          <span class="poi-cal-week-rate">${esc(wRateTxt)}</span>
          ${wSubTxt ? `<span class="poi-cal-week-sub">${esc(wSubTxt)}</span>` : ''}
        </div>
      `;
      return cellsHtml + weekCellHtml;
    }).join('');

    gridWrapEl.innerHTML = `<div class="poi-cal-grid" role="grid" aria-label="Kalender bulanan hasil POI">${headerHtml}${rowsHtml}</div>`;

    gridWrapEl.querySelectorAll('[data-poi-cal-date]').forEach(btn => {
      btn.addEventListener('click', () => {
        const picked = btn.getAttribute('data-poi-cal-date') || '';
        if (!picked) return;
        selectedCalendarDate = picked;
        calendarDayFilter = 'ALL';
        calendarDayShowAll = false;
        renderMappingHistory();
      });
    });

    // Day Drill-Down
    if (!selectedCalendarDate) {
      const archiveDates = Object.keys(mappingHistoryState.dailyArchive || {}).sort();
      const latestDate = archiveDates.length > 0 ? archiveDates[archiveDates.length - 1] : '';
      const jumpBtnHtml = latestDate && !latestDate.startsWith(calData.monthPrefix)
        ? `<button type="button" class="poi-cal-jump-btn" id="btn-poi-cal-jump-latest" data-jump-date="${esc(latestDate)}">Lihat bulan terakhir berdata (${esc(latestDate.slice(0, 7))})</button>`
        : '';
      detailEl.innerHTML = `
        <div class="history-empty poi-cal-empty">
          <div>Belum ada catatan POI pada ${esc(calData.label)}. Data terekam otomatis setiap hari saat Mapping Cockpit dibuka dan tersinkron ke Cloud Sync.</div>
          ${jumpBtnHtml}
        </div>
      `;
      const jumpBtn = $('btn-poi-cal-jump-latest');
      if (jumpBtn) {
        jumpBtn.addEventListener('click', () => {
          const dt = jumpBtn.getAttribute('data-jump-date') || '';
          const parts = dt.split('-').map(Number);
          if (parts.length === 3 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
            historyCalendarYear = parts[0];
            historyCalendarMonth = parts[1] - 1;
            selectedCalendarDate = dt;
            calendarDayFilter = 'ALL';
            calendarDayShowAll = false;
            renderMappingHistory();
          }
        });
      }
      return;
    }

    const dayData = getDayPoiRecords(mappingHistoryState, selectedCalendarDate, calendarDayFilter);
    const sum = dayData.summary;
    const rateTxt = sum && sum.respectRate !== null ? `Respect ${sum.respectRate}%` : 'Belum selesai';
    const dayNetRTxt = sum && sum.resolved > 0
      ? ` · Net ${sum.netR > 0 ? '+' : ''}${Number(sum.netR || 0).toFixed(1)}R`
      : '';
    const metaLine = sum
      ? `${sum.total} POI · ${rateTxt}${dayNetRTxt} · ${sum.wins} TP · ${sum.sl} SL${(sum.reacting + sum.testing) > 0 ? ` · ${sum.reacting + sum.testing} Aktif` : ''}`
      : 'Tidak ada data';

    const filters = [
      { id: 'ALL', label: `Semua (${dayData.allCount})` },
      { id: 'M15', label: 'M15' },
      { id: 'M5', label: 'M5' },
      { id: 'TP', label: 'TP' },
      { id: 'SL', label: 'SL' }
    ];

    const filterBarHtml = !dayData.isArchivedOnly && dayData.allCount > 0
      ? `
        <div class="poi-cal-filter-row" role="group" aria-label="Filter POI harian">
          ${filters.map(f => `
            <button type="button" class="poi-cal-filter-btn${calendarDayFilter === f.id ? ' is-active' : ''}" data-cal-day-filter="${f.id}" aria-pressed="${calendarDayFilter === f.id ? 'true' : 'false'}">${esc(f.label)}</button>
          `).join('')}
        </div>
      `
      : '';

    let bodyHtml = '';
    if (dayData.isArchivedOnly && sum) {
      const m15Res = sum.m15Wins + sum.m15Sl;
      const m15Pct = m15Res > 0 ? `${Math.round((sum.m15Wins / m15Res) * 100)}%` : '—';
      const m5Res = sum.m5Wins + sum.m5Sl;
      const m5Pct = m5Res > 0 ? `${Math.round((sum.m5Wins / m5Res) * 100)}%` : '—';
      bodyHtml = `
        <div class="poi-cal-archive-card">
          <div class="poi-cal-archive-note">Arsip ringkasan harian permanen (detail kartu penuh disimpan untuk 180 hari terakhir).</div>
          <div class="poi-cal-archive-grid">
            <div class="poi-cal-archive-stat"><span>Total POI</span><strong>${sum.total}</strong></div>
            <div class="poi-cal-archive-stat"><span>Respect</span><strong>${sum.respectRate !== null ? `${sum.respectRate}%` : '—'}</strong></div>
            <div class="poi-cal-archive-stat"><span>TP2 / TP1</span><strong>${sum.tp2} / ${sum.tp1}</strong></div>
            <div class="poi-cal-archive-stat"><span>Jebol SL</span><strong>${sum.sl}</strong></div>
            <div class="poi-cal-archive-stat"><span>M15 (${sum.m15Total})</span><strong>${m15Pct}</strong></div>
            <div class="poi-cal-archive-stat"><span>M5 (${sum.m5Total})</span><strong>${m5Pct}</strong></div>
          </div>
          <div class="poi-cal-archive-foot">Komposisi zona: FVG ${sum.fvgTotal} · OB ${sum.obTotal}${sum.ifvgTotal ? ` · iFVG ${sum.ifvgTotal}` : ''}${sum.bbTotal ? ` · BB ${sum.bbTotal}` : ''}${sum.judasTotal ? ` · Judas ${sum.judasTotal}` : ''}${sum.sweepTotal ? ` · Sweep ${sum.sweepTotal}` : ''}</div>
        </div>
      `;
    } else if (dayData.items.length === 0) {
      bodyHtml = `<div class="history-empty">Tidak ada POI yang cocok dengan filter <strong>${esc(calendarDayFilter)}</strong> pada tanggal ini.</div>`;
    } else {
      const visible = calendarDayShowAll ? dayData.items : dayData.items.slice(0, 6);
      const moreHtml = dayData.items.length > 6
        ? `<button type="button" class="history-more-btn poi-cal-more-btn" id="btn-poi-cal-day-more">${calendarDayShowAll ? 'Ringkas (6)' : `Tampilkan semua (${dayData.items.length})`}</button>`
        : '';
      bodyHtml = `<div class="history-list">${visible.map(rec => renderPoiRecordCard(rec, false, poiLedger, profileParams)).join('')}</div>${moreHtml}`;
    }

    detailEl.innerHTML = `
      <div class="poi-cal-detail-head">
        <div class="poi-cal-detail-title-group">
          <strong class="poi-cal-detail-date">${esc(dayData.dateLabel)}</strong>
          <span class="poi-cal-detail-meta">${esc(metaLine)}</span>
        </div>
        ${filterBarHtml}
      </div>
      ${bodyHtml}
    `;

    detailEl.querySelectorAll('[data-cal-day-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        calendarDayFilter = btn.getAttribute('data-cal-day-filter') || 'ALL';
        calendarDayShowAll = false;
        renderMappingHistory();
      });
    });

    const dayMoreBtn = $('btn-poi-cal-day-more');
    if (dayMoreBtn) {
      dayMoreBtn.addEventListener('click', () => {
        calendarDayShowAll = !calendarDayShowAll;
        renderMappingHistory();
      });
    }
  }

  function renderMappingHistory() {
    const nowMs = Date.now();
    const includeDate = activeHistoryRange === '7D';
    const scopeLabel = activeHistoryRange === '7D' ? '7 Hari' : 'Hari Ini';

    const profileParams = readProfileAccountParams();
    const poiLedger = computePoiPortfolioLedger(mappingHistoryState.poiRecords, {
      baseBalanceUsd: profileParams.initialCapitalUsd,
      riskPct: profileParams.riskPct
    });
    const poiStats = summarizePoiStats(mappingHistoryState.poiRecords, activeHistoryRange, nowMs);
    const timelineItems = filterByRange(mappingHistoryState.timelineEvents, 'ts', activeHistoryRange, nowMs);
    const calData = buildPoiCalendarMonth(mappingHistoryState, historyCalendarYear, historyCalendarMonth, nowMs);

    const poiCountEl = $('history-poi-count');
    const tlCountEl = $('history-timeline-count');
    const calCountEl = $('history-calendar-count');
    if (poiCountEl) poiCountEl.textContent = String(poiStats.total);
    if (tlCountEl) tlCountEl.textContent = String(timelineItems.length);
    if (calCountEl) calCountEl.textContent = String(calData.totalRecordedDays);

    const auditCountEl = $('workspace-audit-count');
    if (auditCountEl) {
      if (poiStats.total > 0) {
        auditCountEl.textContent = `· ${poiStats.total}`;
        auditCountEl.hidden = false;
      } else {
        auditCountEl.textContent = '';
        auditCountEl.hidden = true;
      }
    }

    // Scorecard bar
    const scoreMainEl = $('history-score-main');
    const scoreChipsEl = $('history-score-chips');
    if (scoreMainEl && scoreChipsEl) {
      if (activeHistoryTab === 'POI') {
        if (poiStats.total === 0) {
          scoreMainEl.textContent = `Belum ada zona POI tersentuh (${scopeLabel.toLowerCase()}) — pantau rencana aktif di atas.`;
          scoreChipsEl.innerHTML = '';
        } else {
          const rateTxt = poiStats.respectRate !== null ? ` · Respect ${poiStats.respectRate}%` : '';
          scoreMainEl.textContent = `${scopeLabel}: ${poiStats.total} POI Fill CE${rateTxt}`;
          let scopeNetUsd = 0;
          let scopeResolved = 0;
          for (const rec of poiStats.items) {
            const p = poiLedger.perRecord.get(rec.id);
            if (p && p.isRealized) {
              scopeNetUsd += p.pnlUsd;
              scopeResolved += 1;
            }
          }
          scopeNetUsd = Math.round(scopeNetUsd * 100) / 100;
          const chips = [
            `<span class="history-chip is-respect">TP1/TP2: ${poiStats.tp1Count + poiStats.tp2Count}</span>`,
            `<span class="history-chip is-sl">Jebol SL: ${poiStats.slCount}</span>`,
            `<span class="history-chip is-active">Aktif: ${poiStats.reactingCount + poiStats.testingCount}</span>`
          ];
          if (scopeResolved > 0) {
            const netCls = scopeNetUsd > 0 ? 'is-respect' : (scopeNetUsd < 0 ? 'is-sl' : '');
            chips.push(`<span class="history-chip ${netCls}">Net: ${esc(formatPoiMoney(scopeNetUsd, profileParams, { signed: true }))}</span>`);
            chips.push(`<span class="history-chip">Saldo: ${esc(formatPoiMoney(poiLedger.endingBalanceUsd, profileParams, { signed: false }))}</span>`);
          }
          scoreChipsEl.innerHTML = chips.join('');
        }
      } else if (activeHistoryTab === 'TIMELINE') {
        if (timelineItems.length === 0) {
          scoreMainEl.textContent = `Belum ada jejak kejadian market (${scopeLabel.toLowerCase()}).`;
          scoreChipsEl.innerHTML = '';
        } else {
          const poiEv = timelineItems.filter(e => e.category === 'POI_TOUCH' || e.category === 'POI_OUTCOME').length;
          const sweepEv = timelineItems.filter(e => e.category === 'SWEEP').length;
          const breakEv = timelineItems.filter(e => e.category === 'BREAK').length;
          const levelEv = timelineItems.filter(e => e.category === 'KEY_LEVEL').length;
          scoreMainEl.textContent = `${scopeLabel}: ${timelineItems.length} Kejadian Market Tercatat`;
          const chips = [];
          if (poiEv > 0) chips.push(`<span class="history-chip is-respect">POI: ${poiEv}</span>`);
          if (sweepEv > 0) chips.push(`<span class="history-chip is-active">Sweep: ${sweepEv}</span>`);
          if (breakEv > 0) chips.push(`<span class="history-chip">Struktur: ${breakEv}</span>`);
          if (levelEv > 0) chips.push(`<span class="history-chip">Level: ${levelEv}</span>`);
          scoreChipsEl.innerHTML = chips.join('');
        }
      } else {
        const ms = calData.monthSummary;
        if (ms.total === 0) {
          scoreMainEl.textContent = `${calData.label}: Belum ada POI tercatat`;
          scoreChipsEl.innerHTML = '';
        } else {
          const rateTxt = ms.respectRate !== null ? ` · Respect ${ms.respectRate}%` : '';
          scoreMainEl.textContent = `${calData.label}: ${ms.total} POI${rateTxt}`;
          const chips = [];
          if (ms.resolved > 0) {
            const netRVal = Number(ms.netR) || 0;
            const netRCls = netRVal > 0 ? 'is-respect' : (netRVal < 0 ? 'is-sl' : '');
            const netRLabel = `${netRVal > 0 ? '+' : ''}${netRVal.toFixed(1)}R`;
            chips.push(`<span class="history-chip ${netRCls}">Net ${netRLabel}</span>`);
          }
          chips.push(`<span class="history-chip is-respect">TP1/TP2: ${ms.wins}</span>`);
          chips.push(`<span class="history-chip is-sl">Jebol SL: ${ms.sl}</span>`);
          if (ms.m15Total > 0 || ms.m5Total > 0) {
            const m15Txt = ms.m15RespectRate !== null ? `M15 ${ms.m15RespectRate}%` : `M15 ${ms.m15Total}`;
            const m5Txt = ms.m5RespectRate !== null ? `M5 ${ms.m5RespectRate}%` : `M5 ${ms.m5Total}`;
            chips.push(`<span class="history-chip">${m15Txt} · ${m5Txt}</span>`);
          }
          scoreChipsEl.innerHTML = chips.join('');
        }
      }
    }

    // Panel 1: Hasil POI
    const poiListEl = $('history-poi-list');
    if (poiListEl) {
      if (poiStats.items.length === 0) {
        poiListEl.innerHTML = `<div class="history-empty">Belum ada POI yang disentuh pada rentang ${esc(scopeLabel.toLowerCase())}. Saat harga menyentuh zona Demand/Supply aktif, status dan hasilnya tercatat otomatis di sini.</div>`;
      } else {
        const visible = historyShowAll ? poiStats.items : poiStats.items.slice(0, 5);
        poiListEl.innerHTML = visible.map(rec => renderPoiRecordCard(rec, includeDate, poiLedger, profileParams)).join('');
      }
    }

    const quantCardEl = $('history-quant-scorecard');
    if (quantCardEl) {
      const scopedQuant = computeQuantHealthScorecard(mappingHistoryState.poiRecords, { range: activeHistoryRange, nowMs });
      const useArchive = scopedQuant.closedCount < 5;
      const qCard = useArchive
        ? computeQuantHealthScorecard(mappingHistoryState.poiRecords, { range: 'ALL', nowMs })
        : scopedQuant;
      if (qCard.closedCount === 0) {
        quantCardEl.hidden = true;
        quantCardEl.innerHTML = '';
      } else {
        const expSign = qCard.expectancyR > 0 ? '+' : '';
        const expCls = qCard.expectancyR > 0 ? 'is-pos' : (qCard.expectancyR < 0 ? 'is-neg' : '');
        const pfTxt = qCard.profitFactor === null ? '—' : (qCard.profitFactor >= 9.99 ? '9.99+' : qCard.profitFactor.toFixed(2));
        const pfCls = qCard.profitFactor !== null ? (qCard.profitFactor >= 1.35 ? 'is-pos' : (qCard.profitFactor < 1.0 ? 'is-neg' : 'is-warn')) : '';
        const ddTxt = qCard.maxDrawdownR > 0 ? `-${qCard.maxDrawdownR.toFixed(1)}R` : '0.0R';
        const ddCls = qCard.maxDrawdownR >= 6 ? 'is-neg' : (qCard.maxDrawdownR >= 3.5 ? 'is-warn' : '');
        const sqnPart = qCard.sqn !== null ? ` · SQN ${qCard.sqn.toFixed(1)}` : '';
        const scopeTag = useArchive ? `Arsip ${qCard.closedCount} trade` : `${scopeLabel} · ${qCard.closedCount} trade`;
        const driftPart = qCard.closedCount >= 16 ? ` · Tren ${qCard.driftLabel}` : '';
        quantCardEl.hidden = false;
        quantCardEl.innerHTML = `
          <div class="pqh-head">
            <span class="pqh-title">Kesehatan Sistem (Quant)</span>
            <span class="pqh-scope">${esc(scopeTag)} · WR ${qCard.winRatePct}%${esc(driftPart)}</span>
          </div>
          <div class="pqh-grid">
            <div class="pqh-cell">
              <span class="pqh-label">Expectancy</span>
              <span class="pqh-val ${expCls}">${expSign}${qCard.expectancyR.toFixed(2)}R</span>
            </div>
            <div class="pqh-cell">
              <span class="pqh-label">Profit Factor</span>
              <span class="pqh-val ${pfCls}">${pfTxt}</span>
            </div>
            <div class="pqh-cell">
              <span class="pqh-label">Max Drawdown</span>
              <span class="pqh-val ${ddCls}">${ddTxt}</span>
            </div>
            <div class="pqh-cell">
              <span class="pqh-label">Status Edge</span>
              <span class="pqh-val ${qCard.healthTone}">${esc(qCard.healthLabel)}${esc(sqnPart)}</span>
            </div>
          </div>
        `;
      }
    }

    const breakdownEl = $('history-poi-breakdown');
    if (breakdownEl) {
      const bd = summarizePoiBreakdown(mappingHistoryState.poiRecords, activeHistoryRange, nowMs, poiLedger);
      if (bd.total === 0) {
        breakdownEl.hidden = true;
        breakdownEl.innerHTML = '';
      } else {
        const fmtPips = v => {
          const n = Number(v) || 0;
          if (n > 0) return `+${n.toFixed(0)}p`;
          if (n < 0) return `${n.toFixed(0)}p`;
          return '0p';
        };
        const renderBdRows = (rows) => rows.slice(0, 5).map(r => {
          const wrTxt = r.respectRate !== null ? `${r.respectRate}%` : '—';
          const pipsCls = r.netPips > 0 ? 'is-pos' : (r.netPips < 0 ? 'is-neg' : '');
          const wrCls = r.respectRate === null ? '' : (r.respectRate >= 55 ? 'is-pos' : (r.respectRate < 45 ? 'is-neg' : 'is-warn'));
          const barWidth = r.respectRate !== null ? Math.max(0, Math.min(100, Number(r.respectRate) || 0)) : 0;
          return `
            <div class="poi-bd-row">
              <span class="poi-bd-key">${esc(r.key)}</span>
              <span class="poi-bd-cnt">${r.wins}W/${r.losses}L${r.active ? ` · ${r.active}A` : ''}</span>
              <span class="poi-bd-meter" aria-hidden="true"><span class="poi-bd-meter-fill ${wrCls}" style="width:${barWidth}%"></span></span>
              <span class="poi-bd-wr ${wrCls}">${wrTxt}</span>
              <span class="poi-bd-pips ${pipsCls}">${fmtPips(r.netPips)}</span>
            </div>
          `;
        }).join('');

        breakdownEl.hidden = false;
        breakdownEl.innerHTML = `
          <div class="poi-bd-grid">
            <div class="poi-bd-col">
              <div class="poi-bd-head">
                <span>Performa Jenis Zona</span>
                <span>Respect · Pips</span>
              </div>
              <div class="poi-bd-rows">${renderBdRows(bd.byKind)}</div>
            </div>
            <div class="poi-bd-col">
              <div class="poi-bd-head">
                <span>Performa Sesi (WITA)</span>
                <span>Respect · Pips</span>
              </div>
              <div class="poi-bd-rows">${renderBdRows(bd.bySession)}</div>
            </div>
          </div>
        `;
      }
    }

    // Panel 2: Timeline Market
    const tlListEl = $('history-timeline-list');
    if (tlListEl) {
      if (timelineItems.length === 0) {
        tlListEl.innerHTML = `<div class="history-empty">Belum ada kejadian market pada rentang ${esc(scopeLabel.toLowerCase())}.</div>`;
      } else {
        const visible = historyShowAll ? timelineItems : timelineItems.slice(0, 5);
        tlListEl.innerHTML = visible.map(ev => {
          const cat = formatTimelineCategory(ev);
          const clock = formatWitaClock(ev.ts, includeDate);
          const priceStr = Number.isFinite(Number(ev.price)) && Number(ev.price) > 0 ? `$${fmt(ev.price)}` : '';
          return `
            <div class="history-item ${cat.itemCls}">
              <div class="history-item-top">
                <div class="history-item-left">
                  <span class="history-side-tag ${cat.tagCls}">${esc(cat.label)}</span>
                  <span class="history-item-title">${esc(ev.title)}</span>
                </div>
                <span class="history-item-time">${esc(clock)}</span>
              </div>
              <div class="history-item-meta">
                <span>${esc(ev.detail)}</span>
                ${priceStr ? `<span>${esc(priceStr)}</span>` : ''}
              </div>
            </div>
          `;
        }).join('');
      }
    }

    // Panel 3: Kalender Reaksi & POI Bulanan
    if (activeHistoryTab === 'CALENDAR') {
      renderPoiCalendarPanel(calData, poiLedger, profileParams);
    }

    // Footer controls (Expand/Collapse + Reset)
    const activeList = activeHistoryTab === 'POI' ? poiStats.items : (activeHistoryTab === 'TIMELINE' ? timelineItems : []);
    const totalStored = (mappingHistoryState.poiRecords?.length || 0)
      + (mappingHistoryState.timelineEvents?.length || 0)
      + Object.keys(mappingHistoryState.dailyArchive || {}).length;
    const footerEl = $('history-footer-row');
    const moreBtn = $('btn-history-toggle-all');
    if (footerEl) {
      footerEl.hidden = activeList.length === 0 && totalStored === 0;
    }
    if (moreBtn) {
      if (activeHistoryTab !== 'CALENDAR' && activeList.length > 5) {
        moreBtn.hidden = false;
        moreBtn.textContent = historyShowAll ? 'Ringkas (5)' : `Tampilkan semua (${activeList.length})`;
      } else {
        moreBtn.hidden = true;
      }
    }
  }

  let latestHistoryM15Dir = 0;
  let latestHistoryH1Dir = 0;
  let latestHistoryQuantRegime = null;
  let latestHistoryAtr14 = NaN;

  function resolveH1Direction(ctx, ngH1 = null) {
    if (String(ctx?.h1?.health || '').toUpperCase() === 'INVALIDATED') return 0;
    const h1BiasStr = String(ctx?.h1?.bias || '').toUpperCase();
    if (h1BiasStr.includes('BEAR') || ctx?.h1?.trend?.dir === -1 || ctx?.h1Dir === -1) return -1;
    if (h1BiasStr.includes('BULL') || ctx?.h1?.trend?.dir === 1 || ctx?.h1Dir === 1) return 1;
    const ngTrend = String(ngH1?.structure?.trend || '').toUpperCase();
    if (ngTrend === 'BEAR') return -1;
    if (ngTrend === 'BULL') return 1;
    return 0;
  }

  function filterTrackableLivePlans(plans, m15Dir = latestHistoryM15Dir, h1Dir = latestHistoryH1Dir, nowMs = Date.now()) {
    const effAtr = Number.isFinite(latestHistoryAtr14) && latestHistoryAtr14 > 0
      ? latestHistoryAtr14
      : (Number.isFinite(latestHistoryQuantRegime?.atrUsd) && latestHistoryQuantRegime.atrUsd > 0 ? latestHistoryQuantRegime.atrUsd : NaN);
    return plans.filter(p => {
      if (!p || !p.area || p.skip) return false;
      const lo = Number(p.area.low);
      const hi = Number(p.area.high);
      if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi <= lo) return false;
      const gate = evaluatePoiQualityGate({
        tf: p.tf || 'M15',
        kind: p.kind || 'FVG',
        side: p.side || 'BUY',
        width: hi - lo,
        m15Dir,
        h1Dir,
        nowMs,
        atr14: effAtr,
        quantRegime: latestHistoryQuantRegime,
        sessionMode: activeSessionMode
      });
      return gate.allowed;
    });
  }

  function collectTrackableNgPlans(ngM15, ngM5) {
    const out = [];
    const effAtr = Number.isFinite(latestHistoryAtr14) && latestHistoryAtr14 > 0 ? latestHistoryAtr14 : NaN;
    const collect = (ng, tf) => {
      if (!ng?.poi) return;
      const pushZones = (arr, kind) => {
        if (!Array.isArray(arr)) return;
        for (const z of arr.slice(-8)) {
          if (!z || z.broken || z.lifecycle === 'BROKEN') continue;
          const rawSide = String(z.side || z.direction || '').toUpperCase();
          const side = (rawSide === 'SELL' || rawSide === 'BEARISH') ? 'SELL' : 'BUY';
          const lo = num(z.bot ?? z.low);
          const hi = num(z.top ?? z.high);
          if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi <= lo) continue;
          const ce = num(z.ce) || (lo + hi) / 2;
          out.push({
            side,
            tf,
            kind,
            formedTime: z.formedTime || z.startTime || null,
            area: { low: lo, high: hi, ce },
            sl: computeGoldSlPrice(side, lo, hi, ce, tf, NaN, Number.isFinite(effAtr) ? { atr14: effAtr } : {})
          });
        }
      };
      pushZones(ng.poi.bb, 'BB');
      pushZones(ng.poi.ifvg, 'iFVG');
      pushZones(ng.poi.ob, 'OB');
      pushZones(ng.poi.fvg, 'FVG');
    };
    collect(ngM15, 'M15');
    collect(ngM5, 'M5');
    return out;
  }

  function syncMappingHistoryFromContext(ctx, ngM15, ngM5, ngH1, livePrice) {
    const amy = ctx?.amy || ctx;
    const m15Candles = amy?.chartCandles?.M15 || [];
    const m5Candles = amy?.chartCandles?.M5 || [];
    const h1Candles = amy?.chartCandles?.H1 || [];
    const brainSeq = window.AmyExecutionBrain?.m15Seq || analyzeSwingStructureSequence(m15Candles);
    const baseM15Dir = resolveM15Direction(ctx);
    latestHistoryM15Dir = baseM15Dir !== 0 ? baseM15Dir : (brainSeq?.dir || 0);
    latestHistoryH1Dir = resolveH1Direction(ctx, ngH1);
    const lastM15 = m15Candles[m15Candles.length - 1];
    const lastM5 = m5Candles[m5Candles.length - 1];
    const lastH1 = h1Candles[h1Candles.length - 1];
    const backfillKey = `v${BACKFILL_ENGINE_VERSION}:${activeSessionMode}:${m15Candles.length}:${lastM15?.open_time || 0}:${m5Candles.length}:${lastM5?.open_time || 0}:${h1Candles.length}:${lastH1?.open_time || 0}:${historyResetFloorMs}`;
    const nowMs = Date.now();
    const sessState = resolveGoldSessionState(nowMs);
    const marketOpen = !sessState.isClosed && sessState.status !== 'OFFLINE';
    const hadBaseline = (mappingHistoryState?.poiRecords?.length || 0) > 0 || historyHydratedOnce;

    let stateChanged = false;
    if (backfillKey !== lastHistoryBackfillKey && (m15Candles.length >= 10 || m5Candles.length >= 10)) {
      lastHistoryBackfillKey = backfillKey;
      const rawBackfill = backfillFromCandles({
        m15Candles,
        m5Candles,
        ctx,
        ngM15,
        ngM5,
        ngH1,
        nowMs,
        lookbackHours: 48,
        sessionMode: activeSessionMode
      });
      const filteredBackfill = historyResetFloorMs > 0
        ? {
            version: rawBackfill.version || 2,
            engineVersion: rawBackfill.engineVersion || BACKFILL_ENGINE_VERSION,
            lookbackStartMs: Math.max(rawBackfill.lookbackStartMs || 0, historyResetFloorMs),
            poiRecords: rawBackfill.poiRecords.filter(r => r.touchedAt >= historyResetFloorMs),
            timelineEvents: rawBackfill.timelineEvents.filter(e => e.ts >= historyResetFloorMs)
          }
        : rawBackfill;
      let mergedState = mergeHistoryState(mappingHistoryState, filteredBackfill, nowMs);
      if (hadBaseline && marketOpen) {
        const bfAlertsRes = collectFreshBackfillAlerts(mappingHistoryState, mergedState, nowMs);
        if (bfAlertsRes.changed) mergedState = bfAlertsRes.state;
        if (bfAlertsRes.alerts && bfAlertsRes.alerts.length > 0) {
          dispatchPoiNotifications(bfAlertsRes.alerts);
        }
      }
      mappingHistoryState = mergedState;
      historyHydratedOnce = true;
      stateChanged = true;
    }

    const combinedPlans = [
      latestBuyOverlay,
      backupBuyOverlay,
      latestSellOverlay,
      backupSellOverlay,
      ...collectTrackableNgPlans(ngM15, ngM5)
    ];
    const activePlans = filterTrackableLivePlans(combinedPlans, latestHistoryM15Dir, latestHistoryH1Dir, nowMs);
    latestTrackableZones = activePlans;
    if (marketOpen && Number.isFinite(livePrice) && livePrice > 0 && activePlans.length > 0) {
      const liveRes = recordLivePoiProgress({
        state: mappingHistoryState,
        plans: activePlans,
        livePrice,
        nowMs
      });
      if (liveRes.changed) {
        mappingHistoryState = liveRes.state;
        stateChanged = true;
      }
      if (liveRes.alerts && liveRes.alerts.length > 0) {
        dispatchPoiNotifications(liveRes.alerts);
      }
    }

    if (stateChanged) {
      saveHistoryState(historyStorage, mappingHistoryState);
      try { window.dispatchEvent(new CustomEvent('amyfx:poi-history-updated')); } catch (_) {}
      try {
        window.AmyGitHubSync?.scheduleAutoSync?.('mapping-history', { delayMs: 15000 });
      } catch (_) {}
    }
    renderMappingHistory();
  }

  function hasRecentlyNotifiedPoi(poiKey) {
    if (!poiKey) return false;
    try {
      const raw = localStorage.getItem('amyfx.poi.notified.v1');
      const map = raw ? JSON.parse(raw) : {};
      const ts = Number(map[poiKey] || 0);
      return ts > 0 && (Date.now() - ts) < 6 * 3600 * 1000;
    } catch (_) {
      return false;
    }
  }

  function markPoiNotified(poiKey) {
    if (!poiKey) return;
    try {
      const raw = localStorage.getItem('amyfx.poi.notified.v1');
      const map = raw ? JSON.parse(raw) : {};
      map[poiKey] = Date.now();
      const recent = Object.fromEntries(
        Object.entries(map).sort((a, b) => Number(b[1]) - Number(a[1])).slice(0, 120)
      );
      localStorage.setItem('amyfx.poi.notified.v1', JSON.stringify(recent));
    } catch (_) {}
  }

  function loadActiveAdaptiveSetup() {
    try {
      const raw = localStorage.getItem('amyfx.adaptive.active_setup.v1');
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function saveActiveAdaptiveSetup(setup) {
    try {
      if (!setup) localStorage.removeItem('amyfx.adaptive.active_setup.v1');
      else localStorage.setItem('amyfx.adaptive.active_setup.v1', JSON.stringify(setup));
    } catch (_) {}
  }

  function dispatchAdaptivePlaybookNotifications(state, livePrice) {
    const nowMs = Date.now();
    const sessState = resolveGoldSessionState(nowMs);
    if (sessState.isClosed || sessState.status === 'OFFLINE') return;
    if (!state.decision?.fresh) return;
    const prevSetup = loadActiveAdaptiveSetup();
    const { alerts, nextActiveSetup } = evaluateAdaptiveNotificationEvents({
      state,
      activeSetup: prevSetup,
      livePrice,
      nowMs
    });
    saveActiveAdaptiveSetup(nextActiveSetup);
    if (Array.isArray(alerts) && alerts.length > 0) {
      dispatchPoiNotifications(alerts);
    }
  }

  function dispatchPoiNotifications(alerts) {
    if (!Array.isArray(alerts) || alerts.length === 0) return;
    for (const a of alerts) {
      if (!a || !a.title || !a.body) continue;
      // When Adaptive Multi-Playbook v11 is active, suppress conflicting legacy POI popups
      if (latestAdaptiveState && !String(a.type || '').startsWith('ADAPTIVE_')) continue;
      const dedupeKey = a.poiId && a.type ? `${a.poiId}:${a.type}` : `${a.title}|${a.body}`;
      if (hasRecentlyNotifiedPoi(dedupeKey)) continue;
      markPoiNotified(dedupeKey);

      const targetUrl = typeof location !== 'undefined' ? `${location.href.split('#')[0]}#Dashboard` : '';
      try {
        if (typeof window !== 'undefined' && window.Android?.showNotificationWithUrl) {
          window.Android.showNotificationWithUrl(a.title, a.body, targetUrl);
        } else if (typeof window !== 'undefined' && window.Android?.showNotification) {
          window.Android.showNotification(a.title, a.body);
        } else if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          try {
            new Notification(a.title, { body: a.body, tag: `amy-poi-${dedupeKey}` });
          } catch (_) {
            navigator.serviceWorker?.ready?.then(reg => {
              reg?.showNotification?.(a.title, { body: a.body, tag: `amy-poi-${dedupeKey}` });
            }).catch(() => {});
          }
        }
        window.AmyPriceAlertManager?.showInAppBanner?.({
          targetPrice: Number(window.amyfxCurrentPrice) || 0,
          direction: a.title.includes('SELL') ? 'CROSS_BELOW' : 'CROSS_ABOVE',
          note: a.title
        }, Number(window.amyfxCurrentPrice) || 0);
        if (a.sound === 'gold' && typeof window !== 'undefined' && window.Android?.playNotificationSound) {
          window.Android.playNotificationSound('gold');
        }
      } catch (err) {
        console.warn('[DashboardV2] Gagal mengirim notifikasi POI:', err);
      }
    }
  }

  function tickMappingHistory(livePrice) {
    if (!Number.isFinite(livePrice) || livePrice <= 0) return;
    const basePlans = filterTrackableLivePlans([latestBuyOverlay, backupBuyOverlay, latestSellOverlay, backupSellOverlay]);
    const activePlans = latestTrackableZones.length ? latestTrackableZones : basePlans;
    const liveRes = recordLivePoiProgress({
      state: mappingHistoryState,
      plans: activePlans,
      livePrice,
      nowMs: Date.now()
    });
    if (liveRes.changed) {
      mappingHistoryState = liveRes.state;
      saveHistoryState(historyStorage, mappingHistoryState);
      try { window.dispatchEvent(new CustomEvent('amyfx:poi-history-updated')); } catch (_) {}
      try { window.AmyGitHubSync?.scheduleAutoSync?.('mapping-history', { delayMs: 15000 }); } catch (_) {}
      renderMappingHistory();
    }
    if (liveRes.alerts && liveRes.alerts.length > 0) {
      dispatchPoiNotifications(liveRes.alerts);
    }
  }

  /* ── Live price sync ── */
  function applyHeroPrice(price) {
    if (!Number.isFinite(price) || price <= 0) return;
    const el = $('hero-price');
    if (el) el.textContent = '$' + price.toFixed(2);
    const sp = $('scenario-price');
    if (sp) sp.textContent = '$' + price.toFixed(2);
    updateEntryDistanceTelemetry(price);
  }

  /* ── Range Harian vs ADR (Real Calculation from H1/M15 Candles & PDH/PDL) ── */
  function computeDailyAdrTelemetry(ctx, livePrice) {
    const amy = ctx?.amy || ctx;
    const ng = window.amyfxLastIndicators || null;
    const h1Candles = Array.isArray(amy?.chartCandles?.H1) ? amy.chartCandles.H1 : [];
    const m15Candles = Array.isArray(amy?.chartCandles?.M15) ? amy.chartCandles.M15 : [];
    const sourceCandles = h1Candles.length >= 24 ? h1Candles : m15Candles;

    // Gold trading day key: rollover 17:00 America/New_York (add +7h to NY time so 17:00 rolls into next date)
    const dayKeyOf = sec => {
      const shiftedMs = (sec * 1000) + (7 * 3600 * 1000);
      try {
        return new Intl.DateTimeFormat('en-CA', {
          timeZone: 'America/New_York',
          year: 'numeric',
          month: '2-digit',
          day: '2-digit'
        }).format(new Date(shiftedMs));
      } catch (_) {
        return new Date(shiftedMs).toISOString().slice(0, 10);
      }
    };

    const buckets = new Map();
    for (const c of sourceCandles) {
      const t = Number(c.open_time ?? c.time);
      const hi = Number(c.high);
      const lo = Number(c.low);
      if (!Number.isFinite(t) || !Number.isFinite(hi) || !Number.isFinite(lo) || hi <= 0 || lo <= 0) continue;
      const key = dayKeyOf(t);
      const prev = buckets.get(key);
      if (!prev) buckets.set(key, { key, high: hi, low: lo, count: 1 });
      else {
        if (hi > prev.high) prev.high = hi;
        if (lo < prev.low) prev.low = lo;
        prev.count += 1;
      }
    }

    const days = [...buckets.values()].sort((a, b) => a.key.localeCompare(b.key));
    const today = days.length ? days[days.length - 1] : null;
    if (today && Number.isFinite(livePrice) && livePrice > 0) {
      if (livePrice > today.high) today.high = livePrice;
      if (livePrice < today.low) today.low = livePrice;
    }

    const todayRange = today ? (today.high - today.low) : NaN;
    const priorComplete = days.slice(0, -1).filter(d => (d.high - d.low) > 2);
    let refAdr = NaN;
    let refLabel = '';

    if (priorComplete.length >= 2) {
      const recent = priorComplete.slice(-5);
      refAdr = recent.reduce((s, d) => s + (d.high - d.low), 0) / recent.length;
      refLabel = `ADR ${recent.length}h`;
    } else {
      const pdh = num(amy?.levels?.pdh || ng?.keyLevels?.pdh);
      const pdl = num(amy?.levels?.pdl || ng?.keyLevels?.pdl);
      if (Number.isFinite(pdh) && Number.isFinite(pdl) && pdh > pdl) {
        refAdr = pdh - pdl;
        refLabel = 'PD';
      }
    }

    if (!Number.isFinite(todayRange) || todayRange <= 0) {
      return { text: 'Data harian belum lengkap', tone: '', pct: NaN };
    }
    if (!Number.isFinite(refAdr) || refAdr <= 0) {
      return { text: `Range $${todayRange.toFixed(1)}`, tone: '', pct: NaN };
    }

    const pct = Math.round((todayRange / refAdr) * 100);
    if (pct >= 120) {
      return { text: `$${todayRange.toFixed(1)} / $${refAdr.toFixed(1)} (${pct}% · Ekstrem)`, tone: 'is-bear', pct };
    }
    if (pct >= 90) {
      return { text: `$${todayRange.toFixed(1)} / $${refAdr.toFixed(1)} (${pct}% · Jenuh)`, tone: 'is-gold', pct };
    }
    return { text: `$${todayRange.toFixed(1)} / $${refAdr.toFixed(1)} (${pct}% · Sehat)`, tone: 'is-bull', pct };
  }

  /* ── Single Source of Truth: Dealing Range & EQ (Hero · Gauge · POI · Chart Badge) ── */
  function resolveUnifiedDealingRange(ctx, livePrice) {
    const amy = ctx?.amy || ctx;
    const dashboard = amy?.dashboard;
    const ng = window.amyfxLastIndicators || null;
    const ngIsM15 = !ng?.tf || String(ng.tf).toUpperCase() === 'M15';

    const sources = [
      ctx?.m15?.dealingRange,
      ngIsM15 ? ng?.dealingRange : null,
      amy?.levels?.dealingRange,
      ctx?.dealingRange,
      dashboard
    ];

    const candidates = [];
    for (const src of sources) {
      if (!src) continue;
      const hi = num(src.rangeHigh ?? src.high ?? src.rHigh);
      const lo = num(src.rangeLow ?? src.low ?? src.rLow);
      if (Number.isFinite(hi) && Number.isFinite(lo) && hi > lo) {
        const spanCheck = hi - lo;
        const outsideDist = Number.isFinite(livePrice) && livePrice > 0
          ? (livePrice > hi ? (livePrice - hi) : (livePrice < lo ? (lo - livePrice) : 0))
          : 0;
        const isStale = outsideDist > Math.max(15, spanCheck * 0.25);
        candidates.push({ hi, lo, eqFallback: num(src.eq ?? src.equilibrium), outsideDist, isStale });
      }
    }

    // Prefer first non-stale Dealing Range; if all are outside live price, pick the one closest to livePrice
    const chosen = candidates.find(c => !c.isStale)
      || (candidates.length ? [...candidates].sort((a, b) => a.outsideDist - b.outsideDist)[0] : null);
    let rHigh = chosen ? chosen.hi : NaN;
    let rLow = chosen ? chosen.lo : NaN;
    let eqFallback = chosen ? chosen.eqFallback : NaN;

    const span = (Number.isFinite(rHigh) && Number.isFinite(rLow) && rHigh > rLow) ? (rHigh - rLow) : NaN;
    const eq = Number.isFinite(span) ? (rLow + rHigh) / 2 : eqFallback;
    const isSslSwept = livePrice > 0 && Number.isFinite(rLow) && livePrice < rLow;
    const isBslSwept = livePrice > 0 && Number.isFinite(rHigh) && livePrice > rHigh;

    let rawPct = 50;
    let pct = 50;
    if (Number.isFinite(span) && span > 0 && Number.isFinite(livePrice) && livePrice > 0) {
      rawPct = ((livePrice - rLow) / span) * 100;
      pct = Math.min(100, Math.max(0, Math.round(rawPct)));
    }

    const isDiscount = rawPct < 47.5;
    const isPremium = rawPct > 52.5;
    const isEq = !isDiscount && !isPremium;
    const noTradeLow = Number.isFinite(span) ? rLow + span * 0.475 : (Number.isFinite(eq) ? eq - 2.0 : NaN);
    const noTradeHigh = Number.isFinite(span) ? rLow + span * 0.525 : (Number.isFinite(eq) ? eq + 2.0 : NaN);

    let m15Dir = 0;
    const m15Struct = String(ctx?.m15?.structure || '').toUpperCase();
    const m15Control = String(ctx?.m15?.control || '').toUpperCase();
    if (m15Struct.includes('BEAR') || m15Control.includes('SELLER') || dashboard?.biasDir === -1) m15Dir = -1;
    else if (m15Struct.includes('BULL') || m15Control.includes('BUYER') || dashboard?.biasDir === 1) m15Dir = 1;
    const lastEv = (ngIsM15 ? ng?.structure?.lastEvent : null) || null;
    const lastEvBear = Boolean(lastEv && (String(lastEv.direction || lastEv.side || '').toUpperCase().includes('BEAR') || lastEv.dir === -1));
    const lastEvBull = Boolean(lastEv && (String(lastEv.direction || lastEv.side || '').toUpperCase().includes('BULL') || lastEv.dir === 1));
    const sslDiff = isSslSwept ? (rLow - livePrice) : 0;
    const bslDiff = isBslSwept ? (livePrice - rHigh) : 0;
    const isBearBreakdown = isSslSwept && (m15Dir === -1 && (sslDiff > 3.0 || lastEvBear));
    const isBullBreakout = isBslSwept && (m15Dir === 1 && (bslDiff > 3.0 || lastEvBull));

    if (Number.isFinite(rHigh) && Number.isFinite(rLow) && rHigh > rLow) {
      const location = isBearBreakdown ? 'BREAKDOWN' : (isBullBreakout ? 'BREAKOUT' : (isDiscount ? 'DISCOUNT' : (isPremium ? 'PREMIUM' : 'EQUILIBRIUM')));
      window.amyfxLastDealingRange = {
        rangeHigh: rHigh,
        rangeLow: rLow,
        high: rHigh,
        low: rLow,
        eq,
        equilibrium: eq,
        location,
        pct,
        rawPct,
        m15Dir,
        lastEvBear,
        lastEvBull,
        isBearBreakdown,
        isBullBreakout
      };

      const badgeEl = $('chart-dealing-range-badge');
      if (badgeEl && livePrice > 0) {
        if (isBearBreakdown) {
          badgeEl.textContent = `BREAKDOWN · ${pct}%`;
          badgeEl.className = 'dr-badge dr-breakdown';
        } else if (isBullBreakout) {
          badgeEl.textContent = `BREAKOUT · ${pct}%`;
          badgeEl.className = 'dr-badge dr-breakout';
        } else if (isDiscount) {
          badgeEl.textContent = `ZONA DISKON · ${pct}%`;
          badgeEl.className = 'dr-badge dr-discount';
        } else if (isPremium) {
          badgeEl.textContent = `ZONA PREMIUM · ${pct}%`;
          badgeEl.className = 'dr-badge dr-premium';
        } else {
          badgeEl.textContent = `EQUILIBRIUM · ${pct}%`;
          badgeEl.className = 'dr-badge dr-neutral';
        }
      }
    }

    return {
      rHigh,
      rLow,
      eq,
      span,
      rawPct,
      pct,
      m15Dir,
      sslDiff,
      bslDiff,
      isSslSwept,
      isBslSwept,
      isBearBreakdown,
      isBullBreakout,
      isDiscount,
      isPremium,
      isEq,
      noTradeLow,
      noTradeHigh
    };
  }

  /* ── Telemetry Merger: Break · Sweep · DOL (Single Source of Truth M15) ── */
  function resolveLiveTelemetry(ctx, livePrice) {
    return resolveSsotTelemetry(ctx, window.amyfxLastIndicators || null, livePrice);
  }

  /* ── 1. Hero Ringkas: Bias 3-TF + Telemetri Break/Sweep/DOL ── */
  function updateHeroCard(ctx) {
    if (!ctx) return;
    const amy = ctx.amy || ctx;
    const dashboard = amy?.dashboard;

    const livePrice = Number(window.amyfxCurrentPrice) || Number(ctx.price) || Number(dashboard?.candle?.close) || 0;
    if (livePrice > 0) applyHeroPrice(livePrice);

    const drState = resolveUnifiedDealingRange(ctx, livePrice);
    const rHigh = drState.rHigh;
    const rLow  = drState.rLow;
    const eqVal = drState.eq;

    const eqEl = $('hero-eq');
    if (eqEl) {
      eqEl.textContent = Number.isFinite(eqVal) ? `EQ $${fmt(eqVal)}` : 'EQ —';
    }

    // H1
    let h1Dir = 0, h1Desc = 'Struktur netral — tunggu break';
    const h1BiasStr = String(ctx.h1?.bias || '').toUpperCase();
    const h1Health = String(ctx.h1?.health || '').toUpperCase();
    const h1BreakType = String(ctx.h1?.lastBreak?.type || '').toUpperCase() || 'Break';
    const h1Pattern = (ctx.h1?.highPattern && ctx.h1?.lowPattern) ? ` (${ctx.h1.highPattern}/${ctx.h1.lowPattern})` : '';
    if (h1Health === 'INVALIDATED') {
      h1Dir = 0;
      h1Desc = `Struktur batal — tunggu break baru${h1Pattern}`;
    } else if (h1BiasStr.includes('BEAR') || ctx.h1?.trend?.dir === -1 || ctx.h1Dir === -1) {
      h1Dir = -1;
      h1Desc = h1Health === 'WEAKENING'
        ? `${h1BreakType} Bear melemah${h1Pattern}`
        : `${h1BreakType} Bear terkonfirmasi${h1Pattern}`;
    } else if (h1BiasStr.includes('BULL') || ctx.h1?.trend?.dir === 1 || ctx.h1Dir === 1) {
      h1Dir = 1;
      h1Desc = h1Health === 'WEAKENING'
        ? `${h1BreakType} Bull melemah${h1Pattern}`
        : `${h1BreakType} Bull terkonfirmasi${h1Pattern}`;
    }

    // M15
    const { m15Candles: heroM15Candles, h1Candles: heroH1Candles } = getAdaptiveCandleSets(ctx);
    const m15Seq = analyzeSwingStructureSequence(heroM15Candles);
    const h1Seq = analyzeSwingStructureSequence(heroH1Candles);
    let m15Dir = 0, m15Desc = `Konsolidasi (${m15Seq.pattern}) — tunggu BOS/MSS`;
    const m15Struct = String(ctx.m15?.structure || '').toUpperCase();
    const m15Control = String(ctx.m15?.control || '').toUpperCase();
    const dashBiasDir = dashboard?.biasDir;
    if (m15Struct.includes('BEAR') || m15Control.includes('SELLER') || dashBiasDir === -1 || m15Seq.dir === -1) {
      m15Dir = -1;
      m15Desc = `Bearish (${m15Seq.dir === -1 ? m15Seq.pattern : 'LH · LL'}) · Seller kontrol`;
    } else if (m15Struct.includes('BULL') || m15Control.includes('BUYER') || dashBiasDir === 1 || m15Seq.dir === 1) {
      m15Dir = 1;
      m15Desc = `Bullish (${m15Seq.dir === 1 ? m15Seq.pattern : 'HH · HL'}) · Buyer kontrol`;
    }

    // M5 — Evaluasi independen dari sinyal/trigger M5 (jangan dipaksa mengikuti M15)
    let m5Dir = 0, m5Desc = 'Choppy — tunggu trigger';
    const m5Status = String(ctx.m5?.status || '').toUpperCase();
    const m5DirStr = String(ctx.m5?.direction || ctx.m5?.side || '').toUpperCase();
    const trig = amy?.trigger || {};
    const trigBull = Boolean(trig.bullBreak || trig.bullDisp || trig.bullMss || m5DirStr.includes('BULL') || m5DirStr === 'BUY');
    const trigBear = Boolean(trig.bearBreak || trig.bearDisp || trig.bearMss || m5DirStr.includes('BEAR') || m5DirStr === 'SELL');
    const m5Mss = ctx.m5?.mss;
    if (m5Status === 'CONFIRMED' || m5Mss || trigBull || trigBear) {
      if (trigBull && !trigBear) {
        m5Dir = 1;
        m5Desc = (m5Mss || trig.bullMss) ? 'Rebound · MSS Bullish M5' : 'Momentum beli · Displacement naik';
      } else if (trigBear && !trigBull) {
        m5Dir = -1;
        m5Desc = (m5Mss || trig.bearMss) ? 'Pembalikan · MSS Bearish M5' : 'Tekanan jual · Displacement turun';
      } else if (m5Status === 'CONFIRMED' && ctx.primary?.side) {
        const pSide = String(ctx.primary.side).toUpperCase();
        if (pSide === 'BUY') {
          m5Dir = 1;
          m5Desc = 'Konfirmasi M5 · Setup Buy aktif';
        } else if (pSide === 'SELL') {
          m5Dir = -1;
          m5Desc = 'Konfirmasi M5 · Setup Sell aktif';
        }
      }
    }

    const demandRef = num(ctx.m15?.poi?.side === 'BUY' ? ctx.m15?.poi?.low : null) || num(rLow) || num(dashboard?.ssl);
    const demandHi  = num(ctx.m15?.poi?.side === 'BUY' ? ctx.m15?.poi?.high : null) || num(rLow);
    const supplyRef = num(ctx.m15?.poi?.side === 'SELL' ? ctx.m15?.poi?.high : null) || num(rHigh) || num(dashboard?.bsl);
    const supplyLo  = num(ctx.m15?.poi?.side === 'SELL' ? ctx.m15?.poi?.low : null) || num(rHigh);

    const demandLabel = (Number.isFinite(demandRef) && Number.isFinite(demandHi) && Math.abs(demandHi - demandRef) >= 0.01)
      ? `$${fmt(demandRef)}–$${fmt(demandHi)}`
      : (Number.isFinite(demandRef) ? `$${fmt(demandRef)}` : 'Demand');
    const supplyLabel = (Number.isFinite(supplyLo) && Number.isFinite(supplyRef) && Math.abs(supplyLo - supplyRef) >= 0.01)
      ? `$${fmt(supplyLo)}–$${fmt(supplyRef)}`
      : (Number.isFinite(supplyRef) ? `$${fmt(supplyRef)}` : 'Supply');

    const pipsToDemand = (livePrice > 0 && Number.isFinite(demandRef)) ? Math.max(0, ((livePrice - demandRef) * 10)).toFixed(1) : null;
    const pipsToSupply = (livePrice > 0 && Number.isFinite(supplyRef)) ? Math.max(0, ((supplyRef - livePrice) * 10)).toFixed(1) : null;

    // Banner Utama Bias + Struktur HH/HL vs LH/LL + 1-Line Action Cue
    const bannerEl = $('hero-bias-banner');
    const seqEl = $('hero-structure-sequence');
    const actionCueEl = $('hero-action-cue');
    const isPremiumZone = drState.isPremium;
    const isDiscountZone = drState.isDiscount;
    if (bannerEl) {
      const resolvedHero = resolveHeroBiasHeadline({
        h1Dir,
        m15Dir,
        m5Dir,
        isPremiumZone,
        isDiscountZone
      });
      bannerEl.className = `hero-direction-headline ${resolvedHero.cls}`;
      bannerEl.textContent = resolvedHero.text;
    }
    if (seqEl) {
      const m15MssTxt = Number.isFinite(m15Seq.mssPrice) ? ` · ${m15Seq.mssLabel} $${fmt(m15Seq.mssPrice)}` : '';
      const h1Txt = h1Seq.dir !== 0 ? `${h1Seq.trendLabel} (${h1Seq.pattern})` : h1Seq.pattern;
      seqEl.textContent = `Struktur M15: ${m15Seq.trendLabel} (${m15Seq.pattern})${m15MssTxt} · H1: ${h1Txt}`;
    }
    if (actionCueEl) {
      actionCueEl.textContent = resolveMarketActionCue({
        h1Dir,
        m15Dir,
        m5Dir,
        isPremiumZone,
        isDiscountZone
      });
    }

    // 3-TF Interactive Bias Compass + Compat Sync
    const tfRows = [
      { tf: 'H1 · HTF', dir: h1Dir, desc: h1Desc },
      { tf: 'M15 · MTF', dir: m15Dir, desc: m15Desc },
      { tf: 'M5 · LTF', dir: m5Dir, desc: m5Desc }
    ];

    const tbody = $('hero-tf-tbody');
    if (tbody) {
      tbody.innerHTML = tfRows.map(r => {
        const dirLabel = r.dir === 1 ? 'BULL' : r.dir === -1 ? 'BEAR' : 'NETRAL';
        const dirClass = r.dir === 1 ? 'bias-bull' : r.dir === -1 ? 'bias-bear' : 'bias-neutral';
        return `<tr><td>${esc(r.tf)}</td><td class="${dirClass}">${dirLabel}</td><td>${esc(r.desc)}</td></tr>`;
      }).join('');
    }

    // Telemetri Break · Sweep · DOL
    const telemetry = resolveLiveTelemetry(ctx, livePrice);
    const breakEl = $('hero-break-val');
    if (breakEl) {
      breakEl.textContent = telemetry.breakText;
      breakEl.className = `hero-ict-val ${telemetry.breakTone}`.trim();
    }
    const sweepEl = $('hero-sweep-val');
    if (sweepEl) {
      sweepEl.textContent = telemetry.sweepText;
      sweepEl.className = `hero-ict-val ${telemetry.sweepTone}`.trim();
    }
    const dolCycle = resolveDealingRangeDolCycle({ drState, m15Seq });
    try {
      window.AmyExecutionBrain = {
        updatedAt: Date.now(),
        m15Seq,
        h1Seq,
        drPct: drState?.pct,
        drZone: drState?.isDiscount ? 'DISCOUNT' : (drState?.isPremium ? 'PREMIUM' : 'EQUILIBRIUM'),
        dolCycle
      };
    } catch (_) {}
    const dolEl = $('hero-dol-val');
    if (dolEl) {
      let dolDisplay = `${dolCycle.cycle} · ${telemetry.dolText}`;
      const eqNum = Number(eqVal);
      if (dolCycle.cycle === 'ERL → IRL' && Number.isFinite(eqNum) && livePrice > 0) {
        const diff = Math.abs(eqNum - livePrice).toFixed(2);
        const arrow = eqNum >= livePrice ? '↑' : '↓';
        const sign = eqNum >= livePrice ? '+' : '-';
        dolDisplay = `ERL → IRL · ${arrow} IRL/EQ $${fmt(eqNum)} (${sign}$${diff})`;
      } else if (dolCycle.cycle === 'IRL → ERL' && livePrice > 0) {
        if (m15Seq.dir === -1 && Number.isFinite(rLow) && rLow < livePrice) {
          dolDisplay = `IRL → ERL · ↓ SSL $${fmt(rLow)} (-$${(livePrice - rLow).toFixed(2)})`;
        } else if (m15Seq.dir === 1 && Number.isFinite(rHigh) && rHigh > livePrice) {
          dolDisplay = `IRL → ERL · ↑ BSL $${fmt(rHigh)} (+$${(rHigh - livePrice).toFixed(2)})`;
        }
      }
      dolEl.textContent = dolDisplay;
      dolEl.className = `hero-ict-val ${telemetry.dolTone}`.trim();
    }

    // Telemetri ADR / Range Harian (Real-time dari Candle H1/M15 & PDH/PDL)
    const adr = computeDailyAdrTelemetry(ctx, livePrice);
    const adrEl = $('hero-adr-val');
    if (adrEl) {
      adrEl.textContent = adr.text;
      adrEl.className = `hero-ict-val ${adr.tone}`.trim();
    }

    const m15VisualCandles = extractVisualCandles(amy, 'M15', livePrice);
    latestCompassModel = computeBiasCompassModel({
      h1Dir,
      m15Dir,
      m5Dir,
      h1Desc,
      m15Desc,
      m5Desc,
      adrPct: adr.pct,
      adrText: adr.text,
      adrTone: adr.tone,
      rsiTf: 'M15',
      rsiPeriod: 14,
      candles: m15VisualCandles
    });
    renderBiasCompassView();

    const adrBarFill = $('hero-adr-bar-fill');
    if (adrBarFill) {
      adrBarFill.style.width = `${latestCompassModel.adr.barPct}%`;
      adrBarFill.className = `hero-adr-fill is-${latestCompassModel.adr.state}`;
    }

    updateEntryDistanceTelemetry(livePrice);
  }

  /* ── 2. Dealing Range Horizontal Gauge (Single Source of Truth + Anti-Falling Knife) ── */
  function updateDealingRange(ctx) {
    if (!ctx) return;
    const amy = ctx.amy || ctx;
    const dashboard = amy?.dashboard;
    const ng = window.amyfxLastIndicators || null;
    const livePrice = Number(window.amyfxCurrentPrice) || Number(ctx.price) || Number(dashboard?.candle?.close) || 0;
    const drState = resolveUnifiedDealingRange(ctx, livePrice);

    const {
      rHigh,
      rLow,
      eq: eqVal,
      pct,
      rawPct,
      m15Dir,
      sslDiff,
      bslDiff,
      isSslSwept,
      isBslSwept,
      isBearBreakdown,
      isBullBreakout,
      noTradeLow,
      noTradeHigh
    } = drState;
    if (!Number.isFinite(rHigh) || !Number.isFinite(rLow) || rHigh <= rLow) return;

    const pctTag = $('dr-pct-tag');
    if (pctTag) pctTag.textContent = `${pct}%`;

    const bslEl = $('dr-bsl-val');
    if (bslEl) bslEl.textContent = isBslSwept ? `$${fmt(rHigh)} · ${isBullBreakout ? 'Break' : 'Swept'}` : '$' + fmt(rHigh);
    const eqEl = $('dr-eq-val');
    if (eqEl) eqEl.textContent = Number.isFinite(eqVal) ? `$${fmt(eqVal)}` : '—';
    const sslEl = $('dr-ssl-val');
    if (sslEl) sslEl.textContent = isSslSwept ? `$${fmt(rLow)} · ${isBearBreakdown ? 'Break' : 'Swept'}` : '$' + fmt(rLow);

    // Horizontal gauge fill & dot
    const fill = $('dr-bar-fill');
    const dot  = $('dr-bar-dot');
    if (fill) fill.style.width = `${pct}%`;
    if (dot)  dot.style.left = `${pct}%`;

    // Range Mayor (PDL–PDH urutan Low ke High agar konsisten dengan label)
    const ngIsM15 = !ng?.tf || String(ng.tf).toUpperCase() === 'M15';
    const rawPdh = Number(amy?.levels?.pdh || (ngIsM15 ? ng?.keyLevels?.pdh : NaN) || ctx.h1?.swingHigh);
    const rawPdl = Number(amy?.levels?.pdl || (ngIsM15 ? ng?.keyLevels?.pdl : NaN) || ctx.h1?.swingLow);
    const majorRangeEl = $('dr-major-range');
    const majorEqEl = $('dr-major-eq');
    const majorFmt = formatPdlPdhRange(rawPdl, rawPdh);
    const pdl = majorFmt.low;
    const pdh = majorFmt.high;
    if (majorRangeEl) majorRangeEl.textContent = majorFmt.rangeText;
    if (majorEqEl) majorEqEl.textContent = majorFmt.eqText;

    // Status badge ringkas (bedakan Sweep dangkal vs Breakdown/Breakout valid!)
    let cls = 'zone-eq', text = '';
    if (isBearBreakdown) {
      cls = 'zone-breakdown';
      text = `Breakdown Bearish (${pct}%) · SSL $${fmt(rLow)} ditembus (-$${sslDiff.toFixed(2)})`;
    } else if (isBullBreakout) {
      cls = 'zone-breakout';
      text = `Breakout Bullish (${pct}%) · BSL $${fmt(rHigh)} ditembus (+$${bslDiff.toFixed(2)})`;
    } else if (isSslSwept) {
      cls = 'zone-discount';
      text = `Extreme Discount (${pct}%) · SSL $${fmt(rLow)} tersapu`;
    } else if (isBslSwept) {
      cls = 'zone-premium';
      text = `Extreme Premium (${pct}%) · BSL $${fmt(rHigh)} tersapu`;
    } else if (rawPct > 75) {
      cls = 'zone-premium';
      text = `Extreme Premium (${pct}%) · Fokus konfirmasi Sell`;
    } else if (rawPct > 52.5) {
      cls = 'zone-premium';
      text = `Zona Premium (${pct}%) · Fokus Premium POI (OB/FVG) / Sell`;
    } else if (rawPct < 25) {
      cls = m15Dir === -1 ? 'zone-breakdown' : 'zone-discount';
      text = m15Dir === -1
        ? `Extreme Discount (${pct}%) · Bearish, tunggu retracement Premium POI`
        : `Extreme Discount (${pct}%) · Siaga reaksi Discount POI (OB/FVG)`;
    } else if (rawPct < 47.5) {
      cls = 'zone-discount';
      text = m15Dir === -1
        ? `Zona Discount (${pct}%) · Bearish, tunggu retracement Premium POI`
        : `Zona Discount (${pct}%) · Fokus Discount POI (OB/FVG) / Buy`;
    } else {
      cls = 'zone-eq';
      text = `Equilibrium (${pct}%) · Area tengah (No-Trade Zone)`;
    }
    latestDrDefaultStatus = { cls, text };

    const { m15Candles: drM15Candles } = getAdaptiveCandleSets(ctx);
    const drM15Seq = analyzeSwingStructureSequence(drM15Candles);
    const dolCycleInfo = resolveDealingRangeDolCycle({ drState, m15Seq: drM15Seq });
    const dolCycleEl = $('dr-dol-cycle-badge');
    if (dolCycleEl) {
      dolCycleEl.className = `dr-status-badge ${dolCycleInfo.cls}`;
      dolCycleEl.textContent = dolCycleInfo.text;
    }

    // Update Mini Institutional Chart-Canvas Dealing Range
    latestLadderInputs = {
      rLow,
      rHigh,
      eq: eqVal,
      livePrice,
      pdl,
      pdh,
      candlesM15: extractVisualCandles(amy, 'M15', livePrice),
      candlesH1: extractVisualCandles(amy, 'H1', livePrice),
      isBslSwept,
      isSslSwept,
      isBullBreakout,
      isBearBreakdown
    };
    renderDealingLadderView();

    // No-Trade Zone EQ (dipindah dari Peta Skenario ke dalam Dealing Range)
    const noTradeEl = $('no-trade-label');
    if (noTradeEl && Number.isFinite(noTradeLow) && Number.isFinite(noTradeHigh)) {
      const bLow  = noTradeLow.toFixed(2);
      const bHigh = noTradeHigh.toFixed(2);
      const inside = livePrice >= noTradeLow && livePrice <= noTradeHigh;
      noTradeEl.classList.toggle('is-inside-eq', inside);
      noTradeEl.textContent = inside
        ? `Di Dalam No-Trade EQ: $${bLow} – $${bHigh}`
        : `No-Trade EQ: $${bLow} – $${bHigh}`;
    }
  }

  /* ── 3. Panel Eksekusi POI (BUY / SELL Tab Switch) + Skenario ── */
  function renderPOICards(ctx) {
    if (!ctx) return;
    const amy = ctx.amy || ctx;
    const dashboard = amy?.dashboard;
    const { ngM15, ngM5, ngH1 } = getDualLayerNextGen(amy, window.amyfxLastIndicators || null);
    const ng = ngM15 || window.amyfxLastIndicators || null;
    const livePrice = Number(window.amyfxCurrentPrice) || Number(ctx.price) || Number(dashboard?.candle?.close) || 0;

    // Subtitle badge berdasarkan bias
    const sellBadgeEl = $('poi-sell-badge');
    const buyBadgeEl  = $('poi-buy-badge');
    let m15Dir = 0;
    const m15Struct = String(ctx.m15?.structure || '').toUpperCase();
    const m15Control = String(ctx.m15?.control || '').toUpperCase();
    if (m15Struct.includes('BEAR') || m15Control.includes('SELLER') || dashboard?.biasDir === -1) m15Dir = -1;
    else if (m15Struct.includes('BULL') || m15Control.includes('BUYER') || dashboard?.biasDir === 1) m15Dir = 1;

    // Single Source of Truth H1 direction (identical with History Tracker)
    const h1Dir = resolveH1Direction(ctx, ngH1);

    if (sellBadgeEl && buyBadgeEl) {
      sellBadgeEl.className = 'poi-badge poi-badge--sell';
      buyBadgeEl.className = 'poi-badge poi-badge--buy';
      if (h1Dir === -1 && m15Dir === 1) {
        sellBadgeEl.textContent = 'High Probability HTF · Reversal Premium POI / PDH';
        buyBadgeEl.textContent  = 'Retracement · Jemput di Discount POI M15';
      } else if (h1Dir === 1 && m15Dir === -1) {
        sellBadgeEl.textContent = 'Retracement · Premium POI (OB / FVG)';
        buyBadgeEl.textContent  = 'High Probability HTF · Reversal Discount POI / SSL';
      } else if (m15Dir === 1) {
        sellBadgeEl.textContent = 'Target ERL Atas · Premium POI / PDH';
        buyBadgeEl.textContent  = 'Sejalan Bias M15 · Discount POI (OB / FVG)';
      } else if (m15Dir === -1) {
        sellBadgeEl.textContent = 'Sejalan Bias M15 · Premium POI (OB / FVG)';
        buyBadgeEl.textContent  = 'Counter-Trend · Discount POI Ekstrem Saja';
      } else {
        sellBadgeEl.textContent = 'Target ERL Atas · Premium POI';
        buyBadgeEl.textContent  = 'Target ERL Bawah · Discount POI';
      }
    }

    // Helper validasi zona aktif (ketat: buang BROKEN, INVALIDATED, FAILED, mitigated, breaker, removed, status=4)
    const isActiveZone = z => {
      if (!z) return false;
      if (z.mitigated === true || z.breaker === true || z.removed === true || z.status === 4) return false;
      const lc = String(z.lifecycle || z.status || '').toUpperCase();
      return lc !== 'BROKEN' && lc !== 'INVALIDATED' && lc !== 'FAILED';
    };

    // Kumpulkan FVG dari NextGen (chart) + AmyICT (backend)
    const fvgs = [
      ...(Array.isArray(ng?.poi?.fvg) ? ng.poi.fvg : []),
      ...(Array.isArray(amy?.visuals?.fvg) ? amy.visuals.fvg : []),
      ...(Array.isArray(amy?.levels?.fvgs) ? amy.levels.fvgs : []),
      ...(Array.isArray(amy?.fvgs) ? amy.fvgs : [])
    ];
    const zoneOf = f => {
      const lo = num(f.bot ?? f.low ?? f.gapLow ?? f.zoneLow);
      const hi = num(f.top ?? f.high ?? f.gapHigh ?? f.zoneHigh);
      const ce = num(f.ce ?? f.consequentEncroachment) || (lo + hi) / 2;
      const touchCount = Number.isFinite(Number(f.touchCount)) ? Number(f.touchCount) : (f.tested ? 1 : 0);
      return {
        lo,
        hi,
        ce,
        tested: Boolean(f.tested || touchCount > 0),
        touchCount,
        ceTouched: Boolean(f.ceTouched),
        lastTouchTime: Number(f.lastTouchTime) || null,
        touches: Array.isArray(f.touches) ? f.touches : [],
        lifecycle: String(f.lifecycle || (touchCount > 0 ? 'TESTED' : 'FRESH')).toUpperCase()
      };
    };
    const dedupeZones = arr => arr.filter((z, i) => arr.findIndex(y => Math.abs(y.lo - z.lo) < 0.25 && Math.abs(y.hi - z.hi) < 0.25) === i);

    const bearFVGs = dedupeZones(fvgs.filter(f => {
      const s = String(f.side || f.direction || f.type || '').toUpperCase();
      return (s === 'SELL' || s === 'BEARISH' || f.dir === -1) && isActiveZone(f);
    }).map(zoneOf).filter(z => Number.isFinite(z.lo) && Number.isFinite(z.hi) && z.hi > z.lo));

    const bullFVGs = dedupeZones(fvgs.filter(f => {
      const s = String(f.side || f.direction || f.type || '').toUpperCase();
      return (s === 'BUY' || s === 'BULLISH' || f.dir === 1) && isActiveZone(f);
    }).map(zoneOf).filter(z => Number.isFinite(z.lo) && Number.isFinite(z.hi) && z.hi > z.lo));

    // Kumpulkan Order Blocks (OB) dari seluruh sumber engine (Chart NextGen diprioritaskan agar sinkron 100%)
    const rawObs = [
      ...(Array.isArray(ng?.poi?.ob) ? ng.poi.ob : []),
      ...(Array.isArray(amy?.visuals?.ob) ? amy.visuals.ob : []),
      ...(Array.isArray(amy?.obs) ? amy.obs : []),
      ...(Array.isArray(ctx.orderBlocks) ? ctx.orderBlocks : []),
      ...(Array.isArray(ctx.m15?.orderBlocks) ? ctx.m15.orderBlocks : [])
    ];

    const m15Poi = ctx.m15?.poi;
    if (m15Poi && Number.isFinite(num(m15Poi.low)) && Number.isFinite(num(m15Poi.high)) && isActiveZone(m15Poi)) {
      rawObs.push({
        side: String(m15Poi.side || (m15Poi.dir === 1 ? 'BUY' : 'SELL')).toUpperCase(),
        direction: String(m15Poi.direction || (m15Poi.dir === 1 ? 'BULLISH' : 'BEARISH')).toUpperCase(),
        bot: num(m15Poi.low),
        top: num(m15Poi.high),
        ce: num(m15Poi.ce) || (num(m15Poi.low) + num(m15Poi.high)) / 2,
        label: `M15 ${m15Poi.kind || 'POI'}`,
        lifecycle: 'ACTIVE'
      });
    }

    const supStr = String(dashboard?.dashboard_rows?.['7_supply_mtf'] || dashboard?.supply || '');
    const supMatch = supStr.match(/Supply\s*\[(.*?)\]\s*([\d.]+)[-\s]+([\d.]+)/i);
    if (supMatch) {
      const sLo = num(supMatch[2]), sHi = num(supMatch[3]);
      if (Number.isFinite(sLo) && Number.isFinite(sHi) && sHi > sLo) {
        rawObs.push({ side: 'SELL', direction: 'BEARISH', bot: sLo, top: sHi, ce: (sLo + sHi) / 2, label: `Supply [${supMatch[1] || 'OB'}] M15`, lifecycle: 'ACTIVE' });
      }
    }

    const demStr = String(dashboard?.dashboard_rows?.['8_demand_mtf'] || dashboard?.demand || '');
    const demMatch = demStr.match(/Demand\s*\[(.*?)\]\s*([\d.]+)[-\s]+([\d.]+)/i);
    if (demMatch) {
      const dLo = num(demMatch[2]), dHi = num(demMatch[3]);
      if (Number.isFinite(dLo) && Number.isFinite(dHi) && dHi > dLo) {
        rawObs.push({ side: 'BUY', direction: 'BULLISH', bot: dLo, top: dHi, ce: (dLo + dHi) / 2, label: `Demand [${demMatch[1] || 'OB'}] M15`, lifecycle: 'ACTIVE' });
      }
    }

    const obZoneOf = o => {
      const lo = num(o.bot ?? o.low ?? o.zoneLow);
      const hi = num(o.top ?? o.high ?? o.zoneHigh);
      const ce = num(o.ce ?? o.meanThreshold) || (lo + hi) / 2;
      const sideUpper = String(o.side || o.direction || o.type || '').toUpperCase();
      const label = o.label || ((sideUpper === 'BUY' || sideUpper === 'BULLISH') ? '+OB Demand M15' : '-OB Supply M15');
      const touchCount = Number.isFinite(Number(o.touchCount)) ? Number(o.touchCount) : (o.tested ? 1 : 0);
      return {
        lo,
        hi,
        ce,
        label,
        tested: Boolean(o.tested || touchCount > 0),
        touchCount,
        ceTouched: Boolean(o.ceTouched),
        lastTouchTime: Number(o.lastTouchTime) || null,
        touches: Array.isArray(o.touches) ? o.touches : [],
        lifecycle: String(o.lifecycle || (touchCount > 0 ? 'TESTED' : 'FRESH')).toUpperCase(),
        raw: o
      };
    };

    const isBearOb = o => {
      const s = String(o.side || o.direction || o.bias || o.type || '').toUpperCase();
      return (s === 'SELL' || s === 'BEARISH' || s === '-OB' || o.dir === -1) && isActiveZone(o);
    };
    const isBullOb = o => {
      const s = String(o.side || o.direction || o.bias || o.type || '').toUpperCase();
      return (s === 'BUY' || s === 'BULLISH' || s === '+OB' || o.dir === 1) && isActiveZone(o);
    };

    const uniqueBearOBs = dedupeZones(rawObs.filter(isBearOb).map(obZoneOf).filter(z => Number.isFinite(z.lo) && Number.isFinite(z.hi) && z.hi > z.lo));
    const uniqueBullOBs = dedupeZones(rawObs.filter(isBullOb).map(obZoneOf).filter(z => Number.isFinite(z.lo) && Number.isFinite(z.hi) && z.hi > z.lo));
    const viableBearOBs = uniqueBearOBs.filter(z => z.hi >= livePrice - 1.5);
    const viableBullOBs = uniqueBullOBs.filter(z => z.lo <= livePrice + 1.5);

    // Lapisan Refinement M5 (Scalper Dual-Layer: FVG & OB M5 aktif langsung dari candle M5 server)
    const m5RawFvgs = Array.isArray(ngM5?.poi?.fvg) ? ngM5.poi.fvg : [];
    const m5BearFVGs = dedupeZones(m5RawFvgs.filter(f => {
      const s = String(f.side || f.direction || f.type || '').toUpperCase();
      return (s === 'SELL' || s === 'BEARISH' || f.dir === -1) && isActiveZone(f);
    }).map(zoneOf).filter(z => Number.isFinite(z.lo) && Number.isFinite(z.hi) && z.hi > z.lo));

    const m5BullFVGs = dedupeZones(m5RawFvgs.filter(f => {
      const s = String(f.side || f.direction || f.type || '').toUpperCase();
      return (s === 'BUY' || s === 'BULLISH' || f.dir === 1) && isActiveZone(f);
    }).map(zoneOf).filter(z => Number.isFinite(z.lo) && Number.isFinite(z.hi) && z.hi > z.lo));

    const m5RawObs = Array.isArray(ngM5?.poi?.ob) ? ngM5.poi.ob : [];
    const m5BearOBs = dedupeZones(m5RawObs.filter(isBearOb).map(o => ({ ...obZoneOf(o), label: o.label || '-OB Supply M5' })).filter(z => Number.isFinite(z.lo) && Number.isFinite(z.hi) && z.hi > z.lo));
    const m5BullOBs = dedupeZones(m5RawObs.filter(isBullOb).map(o => ({ ...obZoneOf(o), label: o.label || '+OB Demand M5' })).filter(z => Number.isFinite(z.lo) && Number.isFinite(z.hi) && z.hi > z.lo));

    // Lapisan Zona Flip Institusional: Inverse FVG (iFVG) & Breaker Block (BB) — M15 & M5
    const extractTypedZones = (list, sideTarget, defaultLabel) => dedupeZones(
      (Array.isArray(list) ? list : [])
        .filter(z => {
          const s = String(z.side || z.direction || z.type || '').toUpperCase();
          const matchSide = sideTarget === 'SELL'
            ? (s === 'SELL' || s === 'BEARISH' || z.dir === -1)
            : (s === 'BUY' || s === 'BULLISH' || z.dir === 1);
          return matchSide && isActiveZone(z);
        })
        .map(z => ({ ...zoneOf(z), label: z.label || defaultLabel }))
        .filter(z => Number.isFinite(z.lo) && Number.isFinite(z.hi) && z.hi > z.lo)
    );
    const bearIFVGs = extractTypedZones(ng?.poi?.ifvg, 'SELL', '-iFVG Supply M15');
    const bullIFVGs = extractTypedZones(ng?.poi?.ifvg, 'BUY', '+iFVG Demand M15');
    const bearBBs = extractTypedZones(ng?.poi?.bb, 'SELL', '-BB Breaker M15');
    const bullBBs = extractTypedZones(ng?.poi?.bb, 'BUY', '+BB Breaker M15');
    const m5BearIFVGs = extractTypedZones(ngM5?.poi?.ifvg, 'SELL', '-iFVG Supply M5');
    const m5BullIFVGs = extractTypedZones(ngM5?.poi?.ifvg, 'BUY', '+iFVG Demand M5');
    const m5BearBBs = extractTypedZones(ngM5?.poi?.bb, 'SELL', '-BB Breaker M5');
    const m5BullBBs = extractTypedZones(ngM5?.poi?.bb, 'BUY', '+BB Breaker M5');

    // Evaluasi M5 independen (selaras 100% dengan Hero Card)
    let m5Dir = 0;
    const m5Status = String(ctx.m5?.status || '').toUpperCase();
    const m5DirStr = String(ctx.m5?.direction || ctx.m5?.side || '').toUpperCase();
    const trig = amy?.trigger || {};
    const trigBull = Boolean(trig.bullBreak || trig.bullDisp || trig.bullMss || m5DirStr.includes('BULL') || m5DirStr === 'BUY');
    const trigBear = Boolean(trig.bearBreak || trig.bearDisp || trig.bearMss || m5DirStr.includes('BEAR') || m5DirStr === 'SELL');
    const m5Mss = ctx.m5?.mss;
    if (m5Status === 'CONFIRMED' || m5Mss || trigBull || trigBear) {
      if (trigBull && !trigBear) m5Dir = 1;
      else if (trigBear && !trigBull) m5Dir = -1;
      else if (m5Status === 'CONFIRMED' && ctx.primary?.side) {
        const pSide = String(ctx.primary.side).toUpperCase();
        if (pSide === 'BUY') m5Dir = 1;
        else if (pSide === 'SELL') m5Dir = -1;
      }
    }

    // Filter Sesi Killzone & Berita High-Impact USD untuk Scalper (Single Source: market-session-clock.js + /api/calendar + Kompas Bridge)
    const nowCardMs = Date.now();
    const sessionState = resolveGoldSessionState(nowCardMs);
    const macroBridge = readMacroBridgeState(nowCardMs);
    const rawCtxNews = String(ctx.news?.status || '').toUpperCase();
    const calLockLevel = String(latestCalendarNewsLock?.level || 'SAFE').toUpperCase();
    const newsStatus = (rawCtxNews === 'NEWS_LOCK' || calLockLevel === 'LOCK' || Boolean(macroBridge?.isNewsLock))
      ? 'NEWS_LOCK'
      : ((rawCtxNews === 'UPCOMING' || calLockLevel === 'WARN') ? 'UPCOMING' : rawCtxNews);
    let sessionGuard = { label: 'Sesi Aktif · Selektif M5', tone: 'is-caution', ok: true, halfLot: false, blocked: false };
    if (sessionState.isClosed) {
      sessionGuard = { label: sessionState.label, tone: 'is-danger', ok: false, halfLot: false, blocked: true };
    } else if (newsStatus === 'NEWS_LOCK') {
      sessionGuard = { label: 'News USD Aktif · Tahan Entry', tone: 'is-danger', ok: false, halfLot: true, blocked: true };
    } else if (newsStatus === 'UPCOMING') {
      sessionGuard = { label: 'News USD <30m · Kurangi Lot 50%', tone: 'is-caution', ok: true, halfLot: true, blocked: false };
    } else if (sessionState.isKillzone) {
      sessionGuard = { label: `${sessionState.label} · Ideal Scalping`, tone: 'is-killzone', ok: true, halfLot: false, blocked: false };
    } else if (sessionState.code === 'LONDON-NY PRE-OPEN' || sessionState.code === 'NEW YORK SIANG') {
      sessionGuard = { label: `${sessionState.label} · Selektif M5`, tone: 'is-caution', ok: true, halfLot: false, blocked: false };
    } else {
      sessionGuard = { label: `${sessionState.label} · Luar Killzone (Lot 50%)`, tone: 'is-caution', ok: false, halfLot: true, blocked: false };
    }

    const heroSessionEl = $('hero-session-news-val');
    if (heroSessionEl) {
      heroSessionEl.textContent = sessionGuard.label;
      heroSessionEl.className = `hero-condition-val ${sessionGuard.tone}`;
    }

    // Kandidat Likuiditas Riil (Single Source: NextGen DOL + keyLevels + Protected Swings + Dashboard)
    const drState = resolveUnifiedDealingRange(ctx, livePrice);
    const { rHigh, rLow, eq: eqVal, pct, rawPct, isDiscount, isPremium, noTradeLow, noTradeHigh } = drState;
    const ngKey = ng?.keyLevels || {};
    const chartTrend = String(ng?.structure?.trend || '').toUpperCase();
    const protectedHigh = num(ng?.structure?.protectedHigh);
    const protectedLow = num(ng?.structure?.protectedLow);
    const ngPoolsAbove = Array.isArray(ng?.dol?.poolsAbove) ? ng.dol.poolsAbove.map(p => ({ name: p.name, k: 'H', v: num(p.level ?? p.price) })) : [];
    const ngPoolsBelow = Array.isArray(ng?.dol?.poolsBelow) ? ng.dol.poolsBelow.map(p => ({ name: p.name, k: 'L', v: num(p.level ?? p.price) })) : [];

    // Active BOS Leg & OTE (61.8% – 78.6%) — hanya pakai NextGen activeLeg jika searah SSOT M15!
    let activeLeg = null;
    const ngLegTrend = String(ng?.activeLeg?.trend || '').toUpperCase();
    const ngLegMatchesM15 = (m15Dir === 1 && ngLegTrend === 'BULL') || (m15Dir === -1 && ngLegTrend === 'BEAR') || m15Dir === 0;
    if (ng?.activeLeg && ngLegMatchesM15 && Number.isFinite(num(ng.activeLeg.high)) && Number.isFinite(num(ng.activeLeg.low))) {
      const aHigh = ngLegTrend === 'BULL' && livePrice > 0 ? Math.max(ng.activeLeg.high, livePrice) : ng.activeLeg.high;
      const aLow = ngLegTrend === 'BEAR' && livePrice > 0 ? Math.min(ng.activeLeg.low, livePrice) : ng.activeLeg.low;
      if (aHigh > aLow) {
        const span = aHigh - aLow;
        const aEq = (aHigh + aLow) / 2;
        const o1 = ngLegTrend === 'BEAR' ? aLow + span * 0.618 : aHigh - span * 0.786;
        const o2 = ngLegTrend === 'BEAR' ? aLow + span * 0.786 : aHigh - span * 0.618;
        activeLeg = { trend: ngLegTrend, high: aHigh, low: aLow, eq: aEq, oteLow: Math.min(o1, o2), oteHigh: Math.max(o1, o2) };
      }
    }

    // Recent M15 Impulse Leg (16 bar M15 terakhir ~4 jam) untuk validasi Continuation FVG/OB saat ekspansi
    let impulseHigh = NaN;
    let impulseLow = NaN;
    const recentM15Bars = Array.isArray(amy?.chartCandles?.M15) ? amy.chartCandles.M15.slice(-16) : [];
    if (recentM15Bars.length >= 6) {
      const hiVals = recentM15Bars.map(b => Number(b.high)).filter(Number.isFinite);
      const loVals = recentM15Bars.map(b => Number(b.low)).filter(Number.isFinite);
      if (hiVals.length && loVals.length) {
        impulseHigh = Math.max(...hiVals, livePrice > 0 ? livePrice : -Infinity);
        impulseLow = Math.min(...loVals, livePrice > 0 ? livePrice : Infinity);
      }
    }

    const takenKeyLabels = new Set(
      (Array.isArray(ctx?.liquidity) ? ctx.liquidity : [])
        .filter(l => String(l?.status || '').toUpperCase() === 'TAKEN')
        .map(l => String(l?.label || '').toUpperCase())
    );
    const pdhFresh = !ngKey.pdhConsumed && !takenKeyLabels.has('PDH');
    const pdlFresh = !ngKey.pdlConsumed && !takenKeyLabels.has('PDL');
    const asiaHighFresh = !ngKey.asiaHighConsumed && !takenKeyLabels.has('ASIA HIGH');
    const asiaLowFresh = !ngKey.asiaLowConsumed && !takenKeyLabels.has('ASIA LOW');

    const liqCandidates = [
      ...ngPoolsAbove,
      ...ngPoolsBelow,
      { name: 'Protected High M15', k: 'H', v: protectedHigh },
      { name: 'BSL M15', k: 'H', v: num(dashboard?.bsl) },
      { name: 'Range High M15', k: 'H', v: num(rHigh) },
      { name: 'BSL Swing', k: 'H', v: num(amy?.levels?.bsl) },
      ...(pdhFresh ? [{ name: 'PDH', k: 'H', v: num(amy?.levels?.pdh ?? ngKey.pdh) }] : []),
      ...(asiaHighFresh ? [{ name: 'Asia High', k: 'H', v: num(amy?.levels?.asiaHigh ?? ngKey.asiaHigh) }] : []),
      { name: 'Protected Low M15', k: 'L', v: protectedLow },
      { name: 'SSL M15', k: 'L', v: num(dashboard?.ssl) },
      { name: 'Range Low M15', k: 'L', v: num(rLow) },
      { name: 'SSL Swing', k: 'L', v: num(amy?.levels?.ssl) },
      ...(pdlFresh ? [{ name: 'PDL', k: 'L', v: num(amy?.levels?.pdl ?? ngKey.pdl) }] : []),
      ...(asiaLowFresh ? [{ name: 'Asia Low', k: 'L', v: num(amy?.levels?.asiaLow ?? ngKey.asiaLow) }] : [])
    ].filter(x => Number.isFinite(x.v));

    const dedupeLiq = arr => arr.filter((x, i) => arr.findIndex(y => Math.abs(y.v - x.v) < 0.08) === i);
    const highPools = dedupeLiq(liqCandidates.filter(x => x.k === 'H'));
    const lowPools  = dedupeLiq(liqCandidates.filter(x => x.k === 'L'));
    const liqAbove  = livePrice > 0 ? highPools.filter(x => x.v > livePrice).sort((a, b) => a.v - b.v) : [];
    const liqBelow  = livePrice > 0 ? lowPools.filter(x => x.v < livePrice).sort((a, b) => b.v - a.v) : [];

    const rawM15ForLive = Array.isArray(amy?.chartCandles?.M15) ? amy.chartCandles.M15 : [];
    const marketRegime = detectMarketRegime(rawM15ForLive, h1Dir);
    const quantRegime = computeQuantRegime(rawM15ForLive, { h1Dir, livePrice });
    latestHistoryQuantRegime = quantRegime;
    const liveAtr14 = (Number.isFinite(quantRegime?.atrUsd) && quantRegime.atrUsd > 0)
      ? quantRegime.atrUsd
      : computeM15Atr14(rawM15ForLive);
    latestHistoryAtr14 = liveAtr14;
    const m15AdaptiveBounds = computeAdaptivePoiBounds(liveAtr14, 'M15');
    const MAX_STRUCTURAL_SL_BUFFER = Math.max(9.0, Number((m15AdaptiveBounds.slMaxIdeal * 0.9).toFixed(2)));

    // Helper pilih POI Scalper Dual-Layer (M5 Refinement NY-Only + M15 Structural Swing + ATR14 Adaptive)
    function selectDualLayerPOI(side) {
      const isSell = side === 'SELL';
      return selectScalperDualLayerPoi({
        side,
        m15Obs: isSell ? uniqueBearOBs : uniqueBullOBs,
        m15Fvgs: isSell ? bearFVGs : bullFVGs,
        m15Ifvgs: isSell ? bearIFVGs : bullIFVGs,
        m15Bbs: isSell ? bearBBs : bullBBs,
        m5Obs: isSell ? m5BearOBs : m5BullOBs,
        m5Fvgs: isSell ? m5BearFVGs : m5BullFVGs,
        m5Ifvgs: isSell ? m5BearIFVGs : m5BullIFVGs,
        m5Bbs: isSell ? m5BearBBs : m5BullBBs,
        livePrice,
        m15Dir,
        h1Dir,
        nowMs: nowCardMs,
        atr14: liveAtr14,
        activeLeg,
        eqVal,
        protectedHigh,
        protectedLow,
        impulseHigh,
        impulseLow
      });
    }

    // Helper buffer SL realistis XAU/USD (ATR14 scale-invariant anti wick-sweep saat anchor di tepi POI)
    function resolveLiveSlBuffer(invObj, zone) {
      const isPoiEdge = !invObj || /^Batas (Atas|Bawah)/i.test(String(invObj.name || ''));
      if (isPoiEdge && zone) {
        if (Number.isFinite(liveAtr14) && liveAtr14 > 0) {
          return computeAdaptivePoiBounds(liveAtr14, zone.tf || 'M15').slBuffer;
        }
        return computeGoldSlBuffer(zone.tf || 'M15', Math.max(0.5, zone.high - zone.low));
      }
      return 0.80;
    }

    // Helper pilih Invalidasi & SL yang WAJIB berada di LUAR batas zona entry (anti-terbalik) + Guardrail SL ATR-Adaptif
    function resolveStructuralInvalidation(zone, side) {
      const isSell = side === 'SELL';
      const ce = zone && Number.isFinite(zone.ce) ? zone.ce : NaN;
      const zoneMaxIdealSl = computeAdaptivePoiBounds(liveAtr14, zone?.tf || 'M15').slMaxIdeal;
      const fitsIdealSl = (anchorVal) => Number.isFinite(ce) && (Math.abs(anchorVal - ce) + 0.80) <= zoneMaxIdealSl;
      if (zone) {
        if (isSell) {
          // 1) Prioritaskan Protected High M15 bila masuk jarak SL scalper ideal (<= ATR-adaptive ceiling dari CE)
          if (Number.isFinite(protectedHigh) && protectedHigh >= zone.high && fitsIdealSl(protectedHigh)) {
            return { name: 'Protected High M15', k: 'H', v: protectedHigh, isStructural: true };
          }
          const validHighs = highPools
            .filter(x => x.v >= zone.high)
            .sort((a, b) => a.v - b.v);
          const idealHigh = validHighs.find(x => fitsIdealSl(x.v));
          if (idealHigh) return { ...idealHigh, isStructural: true };
          // 2) Bila Protected High masih dekat (<= MAX_STRUCTURAL_SL_BUFFER dari tepi zona), tetap hormati secara jujur
          if (Number.isFinite(protectedHigh) && protectedHigh >= zone.high && (protectedHigh - zone.high) <= MAX_STRUCTURAL_SL_BUFFER) {
            return { name: 'Protected High M15', k: 'H', v: protectedHigh, isStructural: true };
          }
          const nearHigh = validHighs.find(x => (x.v - zone.high) <= MAX_STRUCTURAL_SL_BUFFER);
          if (nearHigh) return { ...nearHigh, isStructural: true };
          return { name: `Batas Atas ${zone.kind || 'OB'}`, k: 'H', v: zone.high, isStructural: false };
        } else {
          if (Number.isFinite(protectedLow) && protectedLow <= zone.low && fitsIdealSl(protectedLow)) {
            return { name: 'Protected Low M15', k: 'L', v: protectedLow, isStructural: true };
          }
          const validLows = lowPools
            .filter(x => x.v <= zone.low)
            .sort((a, b) => b.v - a.v);
          const idealLow = validLows.find(x => fitsIdealSl(x.v));
          if (idealLow) return { ...idealLow, isStructural: true };
          if (Number.isFinite(protectedLow) && protectedLow <= zone.low && (zone.low - protectedLow) <= MAX_STRUCTURAL_SL_BUFFER) {
            return { name: 'Protected Low M15', k: 'L', v: protectedLow, isStructural: true };
          }
          const nearLow = validLows.find(x => (zone.low - x.v) <= MAX_STRUCTURAL_SL_BUFFER);
          if (nearLow) return { ...nearLow, isStructural: true };
          return { name: `Batas Bawah ${zone.kind || 'OB'}`, k: 'L', v: zone.low, isStructural: false };
        }
      }
      return isSell ? (liqAbove[0] || null) : (liqBelow[0] || null);
    }

    function evaluateSlGuard(entryCe, slPrice, minSlUsd = GOLD_SL_MIN_USD, maxSlUsd = m15AdaptiveBounds.slMaxIdeal) {
      if (!Number.isFinite(entryCe) || !Number.isFinite(slPrice)) {
        return { dist: NaN, status: 'unknown', label: 'Menunggu SL' };
      }
      const dist = Math.abs(entryCe - slPrice);
      const pips = Math.round(dist * 10);
      const minThreshold = Number.isFinite(Number(minSlUsd)) ? Number(minSlUsd) : GOLD_SL_MIN_USD;
      const maxThreshold = Number.isFinite(Number(maxSlUsd)) ? Number(maxSlUsd) : m15AdaptiveBounds.slMaxIdeal;
      if (dist < minThreshold) return { dist, status: 'tight', label: `SL $${dist.toFixed(2)} (${pips}p) · Ketat` };
      if (dist > maxThreshold) return { dist, status: 'wide', label: `SL $${dist.toFixed(2)} (${pips}p) · Lebar` };
      return { dist, status: 'ideal', label: `SL $${dist.toFixed(2)} (${pips}p)` };
    }

    // Helper Target 2-Tahap Scalper: TP1 Cepat (Close 60% & Geser BEP) + TP2 Runner (DOL Utama)
    function resolveScalperTargets(zone, slPrice, side) {
      const isSell = side === 'SELL';
      const entryCe = zone ? zone.ce : livePrice;
      const risk = (Number.isFinite(entryCe) && Number.isFinite(slPrice))
        ? Math.max(1.2, isSell ? (slPrice - entryCe) : (entryCe - slPrice))
        : 4.0;

      const basePools = isSell ? [...lowPools] : [...highPools];
      if (Number.isFinite(eqVal)) {
        if (isSell && zone && eqVal < zone.low - 2.0) basePools.push({ name: 'EQ 50%', k: 'L', v: eqVal });
        else if (!isSell && zone && eqVal > zone.high + 2.0) basePools.push({ name: 'EQ 50%', k: 'H', v: eqVal });
      }
      if (activeLeg && Number.isFinite(activeLeg.eq)) {
        if (isSell && zone && activeLeg.eq < zone.low - 2.0) basePools.push({ name: 'EQ Leg Aktif', k: 'L', v: activeLeg.eq });
        else if (!isSell && zone && activeLeg.eq > zone.high + 2.0) basePools.push({ name: 'EQ Leg Aktif', k: 'H', v: activeLeg.eq });
      }

      const validPools = dedupeLiq(basePools)
        .filter(x => {
          const boundary = isSell ? (zone ? zone.low - 1.5 : livePrice - 1.5) : (zone ? zone.high + 1.5 : livePrice + 1.5);
          return isSell ? x.v < boundary : x.v > boundary;
        })
        .sort((a, b) => isSell ? (b.v - a.v) : (a.v - b.v));

      if (!validPools.length) {
        if (!Number.isFinite(entryCe)) return { tp1: null, tp2: null, tp3: null, risk, rr1: NaN, rr2: NaN, rr3: NaN };
        const synth1 = isSell ? entryCe - Math.max(risk * 1.8, 5.5) : entryCe + Math.max(risk * 1.8, 5.5);
        const synth2 = isSell ? entryCe - Math.max(risk * 2.5, 10.0) : entryCe + Math.max(risk * 2.5, 10.0);
        const synth3 = isSell ? entryCe - Math.max(risk * 3.5, 14.0) : entryCe + Math.max(risk * 3.5, 14.0);
        return {
          tp1: { name: 'Partial BEP (1:1.8)', k: isSell ? 'L' : 'H', v: Number(synth1.toFixed(2)), synthetic: true },
          tp2: { name: 'Ekspansi 2.5R', k: isSell ? 'L' : 'H', v: Number(synth2.toFixed(2)), synthetic: true },
          tp3: { name: 'Runner 3.5R', k: isSell ? 'L' : 'H', v: Number(synth3.toFixed(2)), synthetic: true },
          risk,
          rr1: Math.abs(synth1 - entryCe) / risk,
          rr2: Math.abs(synth2 - entryCe) / risk,
          rr3: Math.abs(synth3 - entryCe) / risk
        };
      }

      // Cari pool struktural yang cocok sebagai TP1 Cepat Scalper (1.4R – 2.6R dan jarak <= $18)
      const scalperPool = validPools.find(x => {
        const dist = Math.abs(x.v - entryCe);
        const rr = dist / risk;
        return rr >= 1.4 && rr <= 2.6 && dist <= 18.0;
      });
      const healthyPool = validPools.find(x => (Math.abs(x.v - entryCe) / risk) >= 1.4);

      let tp1 = null;
      let tp2 = null;

      if (scalperPool) {
        tp1 = scalperPool;
        tp2 = validPools.find(x => isSell ? (x.v < tp1.v - 2.0) : (x.v > tp1.v + 2.0)) || null;
      } else if (healthyPool && Number.isFinite(entryCe) && ((Math.abs(healthyPool.v - entryCe) / risk) > 2.6 || Math.abs(healthyPool.v - entryCe) > 18.0)) {
        // Pool terdekat jauh (>2.6R atau >$18): buat TP1 Cepat (BEP) lebih dekat, lalu DOL struktural asli jadi TP2 Runner!
        const targetMult = risk > 7.5 ? 1.6 : 1.8;
        const fastDist = Math.max(risk * targetMult, 5.5);
        const fastVal = isSell ? (entryCe - fastDist) : (entryCe + fastDist);
        const stillBeforeDol = isSell ? (fastVal > healthyPool.v + 2.5) : (fastVal < healthyPool.v - 2.5);
        if (stillBeforeDol) {
          tp1 = { name: `Partial BEP (1:${targetMult.toFixed(1)})`, k: isSell ? 'L' : 'H', v: Number(fastVal.toFixed(2)), synthetic: true, hasStructuralDol: true };
          tp2 = healthyPool;
        } else {
          tp1 = healthyPool;
          tp2 = validPools.find(x => isSell ? (x.v < tp1.v - 2.0) : (x.v > tp1.v + 2.0)) || null;
        }
      } else if (healthyPool) {
        tp1 = healthyPool;
        tp2 = validPools.find(x => isSell ? (x.v < tp1.v - 2.0) : (x.v > tp1.v + 2.0)) || null;
      } else {
        // Semua pool struktural yang tersisa terlalu dekat (<1.4R, mis. 1:0.3): pakai proyeksi BEP 1:1.5 agar sejajar dengan Riwayat POI
        const synth1 = isSell ? (entryCe - Math.max(risk * 1.5, 9.0)) : (entryCe + Math.max(risk * 1.5, 9.0));
        const synth2 = isSell ? (entryCe - Math.max(risk * 2.5, 15.0)) : (entryCe + Math.max(risk * 2.5, 15.0));
        tp1 = { name: 'Partial BEP (1:1.5)', k: isSell ? 'L' : 'H', v: Number(synth1.toFixed(2)), synthetic: true };
        tp2 = { name: 'Ekspansi 2.5R', k: isSell ? 'L' : 'H', v: Number(synth2.toFixed(2)), synthetic: true };
      }

      const baseTp3Dist = Math.max(risk * 3.5, 14.0);
      const tp2Dist = (tp2 && Number.isFinite(entryCe) && Number.isFinite(tp2.v)) ? Math.abs(tp2.v - entryCe) : 0;
      const tp1Dist = (tp1 && Number.isFinite(entryCe) && Number.isFinite(tp1.v)) ? Math.abs(tp1.v - entryCe) : 0;
      const minPriorDist = Math.max(tp1Dist, tp2Dist);
      // Pastikan TP3 strictly lebih jauh dari TP2/TP1 minimal $2.00 (anti urutan target terbalik)
      const tp3Val = (Number.isFinite(entryCe) && baseTp3Dist >= minPriorDist + 2.0)
        ? Number((isSell ? (entryCe - baseTp3Dist) : (entryCe + baseTp3Dist)).toFixed(2))
        : NaN;
      const tp3 = Number.isFinite(tp3Val)
        ? { name: 'Runner 3.5R', k: isSell ? 'L' : 'H', v: tp3Val, synthetic: true }
        : null;
      const rr1 = tp1 && Number.isFinite(entryCe) ? (Math.abs(tp1.v - entryCe) / risk) : NaN;
      const rr2 = tp2 && Number.isFinite(entryCe) ? (Math.abs(tp2.v - entryCe) / risk) : NaN;
      const rr3 = tp3 && Number.isFinite(entryCe) ? (Math.abs(tp3.v - entryCe) / risk) : NaN;
      return { tp1, tp2, tp3, risk, rr1, rr2, rr3 };
    }

    const baseProfileRiskPct = (() => {
      try {
        const v = parseFloat(localStorage.getItem('amy_default_risk') || '');
        if (Number.isFinite(v) && v > 0) return Math.min(25, Math.max(0.1, v));
      } catch (_) {}
      return 1.5;
    })();

    const dailyGuard = readDailyCircuitBreaker();
    const cbBannerEl = $('poi-circuit-breaker-banner');
    const cbTagEl = $('poi-cb-tag');
    const cbMsgEl = $('poi-cb-msg');
    if (cbBannerEl && cbTagEl && cbMsgEl) {
      if (dailyGuard.status === 'LOCKED' || dailyGuard.status === 'WARNING') {
        cbBannerEl.hidden = false;
        cbBannerEl.classList.toggle('is-locked', dailyGuard.status === 'LOCKED');
        cbBannerEl.classList.toggle('is-warning', dailyGuard.status === 'WARNING');
        cbTagEl.textContent = dailyGuard.status === 'LOCKED' ? 'COOLING-OFF' : 'DAILY GUARD';
        cbMsgEl.textContent = `${dailyGuard.headline} — ${dailyGuard.detail}`;
      } else {
        cbBannerEl.hidden = true;
        cbBannerEl.classList.remove('is-locked', 'is-warning');
      }
    }

    // Live London Judas & BSL/SSL Sweep Reversal Signal Banner (v8 + Quant v9)
    const renderLiveSweepBanner = () => {
      const bannerEl = $('poi-live-sweep-banner');
      if (!bannerEl) return;
      if (rawM15ForLive.length < 12) {
        bannerEl.hidden = true;
        latestLiveSweepPlan = null;
        latestLiveSweepSignal = null;
        return;
      }
      const lastBar = rawM15ForLive[rawM15ForLive.length - 1];
      const rawLastSec = Number(lastBar?.close_time ?? lastBar?.closeTime ?? lastBar?.open_time ?? lastBar?.time ?? 0);
      const lastM15Ms = rawLastSec > 10_000_000_000 ? rawLastSec : rawLastSec * 1000;
      const h1Series = Array.isArray(dualLayerCache.h1Ng?.structure?.trendByTime) && dualLayerCache.h1Ng.structure.trendByTime.length
        ? dualLayerCache.h1Ng.structure.trendByTime
        : [{ time: 0, trend: h1Dir === 1 ? 'BULL' : (h1Dir === -1 ? 'BEAR' : 'NEUTRAL') }];

      const detected = detectCausalJudasAndSweepSetups({
        m15Candles: rawM15ForLive,
        h1TrendSeries: h1Series,
        nowMs: lastM15Ms || Date.now(),
        lookbackMs: 6 * 3600 * 1000
      });
      const activeSignal = selectActiveLiveJudasOrSweep(detected, {
        lastCandleMs: lastM15Ms,
        livePrice
      });

      if (!activeSignal) {
        bannerEl.hidden = true;
        latestLiveSweepPlan = null;
        latestLiveSweepSignal = null;
        return;
      }

      const isSellSig = activeSignal.side === 'SELL';
      const sweepEdge = computeEmpiricalEdge(mappingHistoryState.poiRecords, {
        kind: activeSignal.kind,
        tf: 'M15',
        nowMs: Date.now()
      });
      const sweepMacro = evaluateMacroAlignment(macroBridge, activeSignal.side);
      const sweepRisk = computeDynamicRiskSizing({
        baseRiskPct: baseProfileRiskPct,
        side: activeSignal.side,
        kind: activeSignal.kind,
        regime: quantRegime,
        edge: sweepEdge,
        sessionGuard,
        macroAlignment: sweepMacro,
        dailyGuard
      });

      latestLiveSweepSignal = activeSignal;
      latestLiveSweepPlan = {
        entry: Number(activeSignal.ce.toFixed(2)),
        sl: Number(activeSignal.sl.toFixed(2)),
        tp1: Number(activeSignal.tp1.toFixed(2)),
        tp2: Number(activeSignal.tp2.toFixed(2)),
        suggestedRiskPct: sweepRisk.suggestedRiskPct,
        riskMultiplier: sweepRisk.multiplier,
        quantRiskReason: sweepRisk.reasons[0] || '',
        dailyGuardStatus: dailyGuard.status,
        dailyGuardLabel: dailyGuard.shortLabel
      };

      bannerEl.hidden = false;
      bannerEl.className = `poi-live-sweep-banner ${isSellSig ? 'is-sell' : 'is-buy'}`;

      const kindTagEl = $('poi-sweep-kind-tag');
      const sideTagEl = $('poi-sweep-side-tag');
      const titleEl = $('poi-sweep-title');
      const statusEl = $('poi-sweep-status');
      const entryEl = $('poi-sweep-entry');
      const slEl = $('poi-sweep-sl');
      const tp1El = $('poi-sweep-tp1');
      const tp2El = $('poi-sweep-tp2');
      const footEl = $('poi-sweep-foot');

      if (kindTagEl) kindTagEl.textContent = activeSignal.kind === 'JUDAS' ? 'NY JUDAS' : 'NY SWEEP';
      if (sideTagEl) sideTagEl.textContent = activeSignal.side;
      if (titleEl) titleEl.textContent = `${activeSignal.label || (isSellSig ? 'BSL Sweep Reversal' : 'SSL Sweep Reversal')} · ${formatWitaClock(activeSignal.touchedAt)}`;

      if (statusEl) {
        if (sessionGuard.blocked) {
          statusEl.textContent = newsStatus === 'NEWS_LOCK' ? 'Tahan · News USD' : 'Pasar Tutup';
          statusEl.className = 'poi-sweep-status is-warn';
        } else {
          statusEl.textContent = activeSignal.stateLabel;
          statusEl.className = `poi-sweep-status ${
            activeSignal.entryState === 'TP1_BEP'
              ? 'is-bep'
              : (activeSignal.entryState === 'CHASE_WARN' ? 'is-warn' : 'is-ready')
          }`;
        }
      }

      if (entryEl) entryEl.textContent = `$${fmt(activeSignal.ce)}`;
      if (slEl) slEl.textContent = `$${fmt(activeSignal.sl)} (${activeSignal.slPips}p)`;
      if (tp1El) tp1El.textContent = `$${fmt(activeSignal.tp1)}`;
      if (tp2El) tp2El.textContent = `$${fmt(activeSignal.tp2)} · R3.5 $${fmt(activeSignal.tp3)}`;
      if (footEl) {
        const ageStr = activeSignal.ageMinutes <= 1 ? 'Baru close' : `${activeSignal.ageMinutes}m lalu`;
        const sweepZone = fmtRange(activeSignal.low, activeSignal.high);
        const qEdgeStr = sweepEdge.hasData
          ? `Edge ${sweepEdge.shrunkExpR >= 0 ? '+' : ''}${sweepEdge.shrunkExpR.toFixed(2)}R (${sweepEdge.sampleSize})`
          : 'Sampel tipis';
        const macroNote = sweepMacro.state !== 'OFFLINE' && sweepMacro.state !== 'NEUTRAL'
          ? ` · Makro ${sweepMacro.shortLabel}`
          : '';
        footEl.textContent = `Area sapuan ${sweepZone} · Close M15 (${ageStr}) · ${qEdgeStr}${macroNote} · Saran ${sweepRisk.shortLabel}`;
      }
    };
    renderLiveSweepBanner();

    // Helper Evaluasi & Render 5-Poin Scalper Verdict Gate + Quant Strip (Delegasi ke mapping-accuracy.js & mapping-quant-engine.js)
    function evaluateAndRenderVerdict(side, cfg) {
      const isSell = side === 'SELL';
      const prefix = isSell ? 'sell' : 'buy';
      const barEl = $(`${prefix}-verdict-bar`);
      const gradeEl = $(`${prefix}-verdict-grade`);
      const scoreEl = $(`${prefix}-verdict-score`);
      const guardEl = $(`${prefix}-session-guard`);
      const regimeEl = $(`${prefix}-regime-pill`);
      const checksEl = $(`${prefix}-verdict-checks`);
      const quantEl = $(`${prefix}-quant-strip`);
      if (!barEl) return { grade: 'WAIT', skip: false, score: 0, entryMode: 'LIMIT_CE', marketRegime, quantRegime, quantEdge: null, quantRisk: null };

      const nowEvalMs = Date.now();
      const verdict = evaluateScalperPoiVerdict({
        side,
        h1Dir,
        m15Dir,
        m5Dir,
        zone: cfg.zone,
        livePrice,
        slGuard: cfg.slGuard,
        rr1: cfg.rr1,
        tp1: cfg.tp1 || null,
        tp2: cfg.tp2 || null,
        isSlHit: cfg.isSlHit,
        sessionGuard,
        newsStatus,
        nowMs: nowEvalMs,
        atr14: liveAtr14,
        marketRegime,
        quantRegime,
        sessionMode: activeSessionMode
      });

      const quantEdge = computeEmpiricalEdge(mappingHistoryState.poiRecords, {
        kind: cfg.zone?.kind || 'FVG',
        tf: cfg.zone?.tf || 'M15',
        nowMs: nowEvalMs
      });
      const macroAlignment = evaluateMacroAlignment(macroBridge, side);
      const quantRisk = computeDynamicRiskSizing({
        baseRiskPct: baseProfileRiskPct,
        side,
        kind: cfg.zone?.kind || 'FVG',
        regime: quantRegime,
        edge: quantEdge,
        sessionGuard,
        verdict,
        macroAlignment,
        dailyGuard
      });

      barEl.className = `poi-verdict-card ${verdict.cls}`;
      if (gradeEl) {
        const rawGrade = String(verdict.grade || '').trim();
        const shortTier = rawGrade.split('·')[0].trim();
        const compactGrade = shortTier
          .replace(/^GRADE\s+/i, 'Grade ')
          .replace(/^SKIP$/i, 'Skip')
          .replace(/^NEWS LOCK$/i, 'News Lock');
        gradeEl.textContent = compactGrade || rawGrade;
        gradeEl.title = rawGrade;
      }
      if (scoreEl) scoreEl.textContent = `${verdict.score}/5`;
      const barsEl = $(`${prefix}-verdict-bars`);
      if (barsEl) barsEl.innerHTML = renderConfluenceSegmentsHtml(verdict.checks);
      if (regimeEl) {
        if (quantEl) {
          regimeEl.hidden = true;
        } else {
          const useQuantLabel = quantRegime?.ready;
          regimeEl.hidden = false;
          regimeEl.textContent = useQuantLabel ? quantRegime.label : (marketRegime?.label || 'Seimbang');
          const isTrendTone = useQuantLabel
            ? quantRegime.regime === 'TREND_EXPANSION'
            : marketRegime?.regime !== 'SIDEWAYS';
          regimeEl.className = `poi-regime-pill ${isTrendTone ? 'is-trend' : 'is-sideways'}`;
        }
      }
      if (guardEl) {
        guardEl.textContent = sessionGuard.label;
        guardEl.className = `poi-session-guard ${sessionGuard.tone}`;
      }
      if (checksEl) {
        checksEl.innerHTML = verdict.checks.map(c => {
          const itemCls = c.ok ? 'is-pass' : (c.warn ? 'is-warn' : 'is-fail');
          const mark = c.ok ? '✓' : (c.warn ? '•' : '✕');
          return `<span class="poi-check-item ${itemCls}"><span class="poi-check-mark">${mark}</span><span>${esc(c.label)}</span></span>`;
        }).join('');
      }
      if (quantEl) {
        const erTxt = quantRegime.er !== null ? `ER ${quantRegime.er.toFixed(2)}` : 'ER —';
        const atrTxt = quantRegime.atrPercentile !== null ? `ATR ${quantRegime.atrPercentile}%` : 'ATR —';
        const zTxt = quantRegime.zScore !== null
          ? `Z ${quantRegime.zScore >= 0 ? '+' : ''}${quantRegime.zScore.toFixed(1)}σ`
          : 'Z —';
        const regimeTone = quantRegime.regime === 'TREND_EXPANSION'
          ? 'is-pos'
          : (quantRegime.regime === 'VOLATILE_WHIPSAW' ? 'is-neg' : 'is-warn');

        const edgeMain = quantEdge.hasData
          ? `${quantEdge.shrunkExpR >= 0 ? '+' : ''}${quantEdge.shrunkExpR.toFixed(2)}R · WR ${quantEdge.shrunkWrPct}%`
          : 'Sampel tipis';
        const edgeSub = quantEdge.hasData
          ? `${quantEdge.scopeLabel} · ${quantEdge.sampleSize} trade`
          : (quantEdge.globalSampleSize > 0
              ? `Baru ${quantEdge.sampleSize} cocok · Tarik 30h di Kalender`
              : 'Tarik riwayat 30 hari di Kalender');

        quantEl.hidden = false;
        quantEl.innerHTML = `
          <div class="poi-quant-cell">
            <span class="poi-quant-label">Regime Quant</span>
            <span class="poi-quant-val ${regimeTone}">${esc(quantRegime.label)}</span>
            <span class="poi-quant-sub">${esc(`${erTxt} · ${atrTxt} · ${zTxt}`)}</span>
          </div>
          <div class="poi-quant-cell">
            <span class="poi-quant-label">Makro USD</span>
            <span class="poi-quant-val ${macroAlignment.tone}">${esc(macroAlignment.shortLabel)}</span>
            <span class="poi-quant-sub">${esc(macroAlignment.detail)}</span>
          </div>
          <div class="poi-quant-cell">
            <span class="poi-quant-label">Edge Historis</span>
            <span class="poi-quant-val ${quantEdge.tone}">${esc(edgeMain)}</span>
            <span class="poi-quant-sub">${esc(edgeSub)}</span>
          </div>
          <div class="poi-quant-cell">
            <span class="poi-quant-label">Saran Risiko</span>
            <span class="poi-quant-val ${quantRisk.tone}">${esc(quantRisk.shortLabel)}</span>
            <span class="poi-quant-sub">${esc(quantRisk.reasons[0] || '')}</span>
          </div>
        `;
      }

      return { ...verdict, quantRegime, quantEdge, macroAlignment, quantRisk };
    }

    function validateSessionAgainstClosedCandles(session, side, candles, effectiveSl) {
      if (!session || !Array.isArray(candles) || !candles.length) return { slHit: false, tpHit: false };
      const sinceMs = Number(session.lastSeenTime) || 0;
      if (!sinceMs) return { slHit: false, tpHit: false };
      const isSell = side === 'SELL';
      const tp = Number(session.tp);
      const hasTp = Number.isFinite(tp) && tp > 0;
      const hasSl = Number.isFinite(effectiveSl) && effectiveSl > 0;
      for (const bar of candles) {
        if (!bar || bar.isClosed === false) continue;
        const openSec = Number(bar.open_time ?? bar.openTime ?? bar.time);
        const closeSec = Number(bar.close_time ?? bar.closeTime);
        const barCheckMs = Number.isFinite(closeSec) && closeSec > 0
          ? closeSec * 1000
          : (Number.isFinite(openSec) && openSec > 0 ? (openSec + 900) * 1000 : 0);
        if (!barCheckMs || barCheckMs <= sinceMs) continue;
        const hi = Number(bar.high);
        const lo = Number(bar.low);
        if (!Number.isFinite(hi) || !Number.isFinite(lo)) continue;
        if (hasSl && (isSell ? (hi + GOLD_SPREAD_USD) > effectiveSl : lo < effectiveSl)) {
          return { slHit: true, tpHit: false };
        }
        if (session.triggered && hasTp && (isSell ? (lo + GOLD_SPREAD_USD) <= tp : hi >= tp)) {
          return { slHit: false, tpHit: true };
        }
      }
      return { slHit: false, tpHit: false };
    }

    // ══════════════════════════════════════════════
    // SELL SETUP COMPUTATION & RENDER (SCALPER PRO)
    // ══════════════════════════════════════════════
    const sellTbody = $('sell-poi-tbody');
    const sellSelection = selectDualLayerPOI('SELL');
    let primarySellZone = sellSelection.primary;
    const backupSellZone = sellSelection.backup;
    let isSellTesting = false;
    let isSellReacting = false;
    let isSellTpHit = false;
    let isSellSlHit = false;

    const prevSellBuf = Number.isFinite(activeSellSession?.slBuffer) ? activeSellSession.slBuffer : 1.50;
    const hasPrevSellSlLevel = activeSellSession?.slLevel != null && activeSellSession?.slLevel !== '' && Number.isFinite(Number(activeSellSession.slLevel));
    const prevSellEffectiveSl = hasPrevSellSlLevel
      ? Number(activeSellSession.slLevel)
      : (Number.isFinite(activeSellSession?.sl) ? activeSellSession.sl + prevSellBuf : NaN);
    const sellHistCheck = validateSessionAgainstClosedCandles(activeSellSession, 'SELL', rawM15ForLive, prevSellEffectiveSl);
    if (activeSellSession && (sellHistCheck.slHit || (Number.isFinite(prevSellEffectiveSl) && prevSellEffectiveSl > 0 && (livePrice + GOLD_SPREAD_USD) > prevSellEffectiveSl))) {
      isSellSlHit = true;
      activeSellSession = null;
    }

    // Pulihkan activeSellSession TERLEBIH DAHULU sebelum menghitung SL/TP/Guard/Verdict (anti SL/RR korup)
    let restoredFromSellSession = false;
    const sellSessionFresh = Boolean(activeSellSession && activeSellSession.zone && (Date.now() - (Number(activeSellSession.lastSeenTime) || 0) < 4 * 3600 * 1000));
    const sellMatchesPrimary = Boolean(
      primarySellZone && activeSellSession?.zone
      && Math.abs(activeSellSession.zone.low - primarySellZone.low) < 0.25
      && Math.abs(activeSellSession.zone.high - primarySellZone.high) < 0.25
    );
    const sellTpHitNow = Boolean(
      activeSellSession?.triggered
      && (sellHistCheck.tpHit || (Number.isFinite(activeSellSession.tp) && (livePrice + GOLD_SPREAD_USD) <= activeSellSession.tp))
    );
    if (sellTpHitNow) {
      isSellTpHit = true;
    }
    if (activeSellSession && activeSellSession.zone && (!primarySellZone || (activeSellSession.triggered && !sellMatchesPrimary && !sellTpHitNow))) {
      if (sellTpHitNow) {
        if (!primarySellZone) {
          primarySellZone = activeSellSession.zone;
          restoredFromSellSession = true;
        }
      } else if (sellSessionFresh) {
        primarySellZone = activeSellSession.zone;
        restoredFromSellSession = true;
        activeSellSession.lastSeenTime = Date.now();
      } else {
        activeSellSession = null;
      }
    }

    const invSell = resolveStructuralInvalidation(primarySellZone, 'SELL');
    const trueSlBoundary = invSell ? invSell.v : (primarySellZone ? primarySellZone.high : NaN);
    const sellSlBuf = resolveLiveSlBuffer(invSell, primarySellZone);
    const rawSlSell = Number.isFinite(trueSlBoundary) ? Number((trueSlBoundary + sellSlBuf).toFixed(2)) : NaN;
    const sellNeedRej = Boolean(primarySellZone && requiresHybridRejection({ tf: primarySellZone.tf || 'M15', nowMs: nowCardMs }));
    const sellBounds = computeAdaptivePoiBounds(liveAtr14, primarySellZone?.tf || 'M15');
    const computedSellSl = primarySellZone
      ? computeGoldSlPrice('SELL', primarySellZone.low, primarySellZone.high, primarySellZone.ce, primarySellZone.tf || 'M15', rawSlSell, {
          preserveStructural: Boolean(invSell?.isStructural),
          atr14: liveAtr14,
          isRejection: sellNeedRej
        })
      : rawSlSell;
    const hasRestoredSellSl = restoredFromSellSession && activeSellSession?.slLevel != null && activeSellSession?.slLevel !== '' && Number.isFinite(Number(activeSellSession.slLevel));
    const slLevelSellNum = hasRestoredSellSl
      ? Number(activeSellSession.slLevel)
      : computedSellSl;
    const sellMinSl = Number.isFinite(liveAtr14) && liveAtr14 > 0
      ? (sellNeedRej ? sellBounds.slMinRejection : sellBounds.slMinLimit)
      : (sellNeedRej ? GOLD_TIGHT_SL_MIN_USD : GOLD_SL_MIN_USD);
    const sellSlGuard = evaluateSlGuard(primarySellZone?.ce, slLevelSellNum, sellMinSl, sellBounds.slMaxIdeal);
    const sellTargets = resolveScalperTargets(primarySellZone, slLevelSellNum, 'SELL');
    const tpCandSell = sellTargets.tp1;
    const tpCandSell2 = sellTargets.tp2;
    const sellRr = sellTargets.rr1;

    if (primarySellZone && primarySellZone.breached) {
      isSellSlHit = true;
      activeSellSession = null;
    } else if (primarySellZone && !restoredFromSellSession && Number.isFinite(trueSlBoundary)) {
      const sameZone = activeSellSession?.zone
        && Math.abs(activeSellSession.zone.low - primarySellZone.low) < 0.25
        && Math.abs(activeSellSession.zone.high - primarySellZone.high) < 0.25;
      const inZoneNow = livePrice >= primarySellZone.low - 0.20 && livePrice <= primarySellZone.high + 0.25;
      const prevTriggered = sameZone ? Boolean(activeSellSession.triggered) : false;
      const prevTrigPrice = sameZone ? activeSellSession.triggeredPrice : null;

      if (!(activeSellSession?.triggered && !sameZone && !isSellTpHit)) {
        activeSellSession = {
          zone: primarySellZone,
          sl: trueSlBoundary,
          slBuffer: sellSlBuf,
          slLevel: Number.isFinite(slLevelSellNum) ? slLevelSellNum.toFixed(2) : null,
          slName: invSell?.name || 'Batas Atas POI',
          tp: tpCandSell?.v,
          tpName: tpCandSell?.name || 'SSL M15',
          triggered: Boolean(prevTriggered || inZoneNow),
          triggeredPrice: prevTrigPrice || (inZoneNow ? livePrice : null),
          lastSeenTime: Date.now()
        };
      }
      if (activeSellSession?.triggered && Number.isFinite(activeSellSession.tp) && (livePrice + GOLD_SPREAD_USD) <= activeSellSession.tp) {
        isSellTpHit = true;
      }
    }

    if (primarySellZone && !primarySellZone.breached && activeSellSession) {
      if (livePrice >= primarySellZone.low - 0.20 && livePrice <= primarySellZone.high + 0.25) {
        isSellTesting = true;
        activeSellSession.triggered = true;
        if (!activeSellSession.triggeredPrice) activeSellSession.triggeredPrice = livePrice;
      } else if (!isSellTpHit && activeSellSession.triggered && livePrice < primarySellZone.low - 0.30 && (!Number.isFinite(activeSellSession.tp) || (livePrice + GOLD_SPREAD_USD) > activeSellSession.tp)) {
        isSellReacting = true;
      }
    }
    const isSellInPlay = isSellTesting || isSellReacting;

    // Render 5-Poin Scalper Verdict (SELL)
    const sellVerdict = evaluateAndRenderVerdict('SELL', {
      zone: primarySellZone,
      slGuard: sellSlGuard,
      rr1: sellRr,
      tp1: tpCandSell,
      tp2: tpCandSell2,
      isSlHit: isSellSlHit
    });

    // Cache plan for Lot Calculator, 1-Click Alarm & Chart Sync (SELL)
    const sellTpVal = tpCandSell?.v ?? activeSellSession?.tp;
    const sellSlVal = Number.isFinite(slLevelSellNum) ? slLevelSellNum : (Number.isFinite(activeSellSession?.sl) ? Number((activeSellSession.sl + (activeSellSession.slBuffer || 1.50)).toFixed(2)) : NaN);
    latestSellPlan = primarySellZone && Number.isFinite(sellSlVal)
      ? {
          side: 'SELL',
          entry: Number(primarySellZone.ce.toFixed(2)),
          sl: sellSlVal,
          tp1: Number.isFinite(sellTpVal) ? Number(sellTpVal.toFixed(2)) : Number((primarySellZone.ce - 8).toFixed(2)),
          tp2: tpCandSell2 ? Number(tpCandSell2.v.toFixed(2)) : undefined,
          suggestedRiskPct: sellVerdict?.quantRisk?.suggestedRiskPct,
          riskMultiplier: sellVerdict?.quantRisk?.multiplier,
          quantRiskReason: sellVerdict?.quantRisk?.reasons?.[0] || '',
          dailyGuardStatus: dailyGuard.status,
          dailyGuardLabel: dailyGuard.shortLabel
        }
      : null;
    latestSellOverlay = primarySellZone && !primarySellZone.breached
      ? {
          scalper: true,
          side: 'SELL',
          tf: primarySellZone.tf || 'M15',
          kind: primarySellZone.kind || 'OB',
          label: primarySellZone.label || '-OB',
          skip: Boolean(sellVerdict?.skip),
          alarmPrice: Number(primarySellZone.low.toFixed(2)),
          area: {
            low: Number(primarySellZone.low.toFixed(2)),
            high: Number(primarySellZone.high.toFixed(2)),
            ce: Number(primarySellZone.ce.toFixed(2))
          },
          tp1: Number.isFinite(sellTpVal) ? Number(sellTpVal.toFixed(2)) : NaN,
          tp2: tpCandSell2 ? Number(tpCandSell2.v.toFixed(2)) : NaN,
          sl: sellSlVal
        }
      : null;
    backupSellOverlay = (() => {
      if (!backupSellZone || backupSellZone.breached) return null;
      const bTf = backupSellZone.tf || 'M5';
      const bCe = Number(backupSellZone.ce.toFixed(2));
      const bSl = computeGoldSlPrice('SELL', backupSellZone.low, backupSellZone.high, bCe, bTf, NaN, { atr14: liveAtr14 });
      const bRisk = Math.max(1.8, Math.abs(bSl - bCe));
      const bTp1 = Number((bCe - Math.max(bRisk * 1.5, bTf === 'M5' ? 9.0 : 10.5)).toFixed(2));
      const bTp2 = Number((bCe - Math.max(bRisk * 2.5, bTf === 'M5' ? 15.0 : 17.5)).toFixed(2));
      const backupBlocked = Boolean(sessionGuard.blocked || h1Dir === 1 || backupSellZone.outsideInvalidation);
      return {
        scalper: true,
        side: 'SELL',
        tf: bTf,
        kind: backupSellZone.kind || 'FVG',
        label: backupSellZone.label || backupSellZone.kind || 'POI',
        skip: backupBlocked,
        alarmPrice: Number(backupSellZone.low.toFixed(2)),
        area: {
          low: Number(backupSellZone.low.toFixed(2)),
          high: Number(backupSellZone.high.toFixed(2)),
          ce: bCe
        },
        tp1: bTp1,
        tp2: bTp2,
        sl: bSl
      };
    })();

    // Update 3 Structured Level Tiles (SELL)
    const sellEntryValEl = $('sell-entry-val');
    const sellEntrySubEl = $('sell-entry-sub');
    if (sellEntryValEl) sellEntryValEl.textContent = primarySellZone ? fmtRange(primarySellZone.low, primarySellZone.high) : 'Belum Ada';
    if (sellEntrySubEl) {
      const tfTag = primarySellZone?.tf ? ` ${primarySellZone.tf}` : '';
      const oteTag = primarySellZone?.inOte ? ' · OTE' : '';
      const sTouchCnt = Number(primarySellZone?.touchCount) || 0;
      const touchTag = primarySellZone
        ? (sTouchCnt > 0
            ? ` · Sentuh ${sTouchCnt}×${primarySellZone.ceTouched ? ' CE' : ''}`
            : (primarySellZone.fresh ? ' · Fresh' : ''))
        : '';
      const distTag = (primarySellZone && Number.isFinite(sellVerdict.zoneDist) && sellVerdict.zoneDist >= 0.5)
        ? ` · +$${sellVerdict.zoneDist.toFixed(1)}`
        : (primarySellZone && Number.isFinite(sellVerdict.zoneDist) ? ' · Di Zona' : '');
      sellEntrySubEl.textContent = primarySellZone
        ? `${primarySellZone.kind || 'OB'}${tfTag}${touchTag}${oteTag} · CE $${fmt(primarySellZone.ce)}${distTag}`
        : 'Tunggu Supply/OB di atas harga';
    }
    const sellTpValEl = $('sell-tp-val');
    const sellTpSubEl = $('sell-tp-sub');
    if (sellTpValEl) sellTpValEl.textContent = Number.isFinite(sellTpVal) ? `$${fmt(sellTpVal)}` : '—';
    if (sellTpSubEl) {
      const subText = formatTp1Subtitle(tpCandSell, tpCandSell2, sellRr, sellTargets.tp3);
      sellTpSubEl.textContent = subText || 'Likuiditas SSL bawah';
    }
    const sellSlValEl = $('sell-sl-val');
    const sellSlSubEl = $('sell-sl-sub');
    if (sellSlValEl) sellSlValEl.textContent = Number.isFinite(sellSlVal) ? `$${fmt(sellSlVal)}` : '—';
    if (sellSlSubEl) {
      const slBase = Number.isFinite(trueSlBoundary) ? trueSlBoundary : activeSellSession?.sl;
      sellSlSubEl.textContent = Number.isFinite(slBase)
        ? `${sellSlGuard.label} · ${invSell?.name || activeSellSession?.slName || 'POI'}`
        : 'Batas invalidasi BSL';
    }

    latestSellRailArgs = primarySellZone && Number.isFinite(sellSlVal) && Number.isFinite(sellTpVal)
      ? {
          side: 'SELL',
          entryLow: primarySellZone.low,
          entryHigh: primarySellZone.high,
          entryCe: primarySellZone.ce,
          sl: sellSlVal,
          tp1: sellTpVal,
          tp2: tpCandSell2?.v,
          livePrice,
          rr1: sellRr,
          rr2: sellTargets?.rr2,
          tp1Label: tpCandSell?.name || 'TP1',
          tp2Label: tpCandSell2?.name || 'TP2',
          triggered: Boolean(isSellInPlay || isSellTpHit || activeSellSession?.triggered)
        }
      : null;
    syncPoiExecutionRail('SELL', latestSellRailArgs);

    if (sellBadgeEl) {
      if (primarySellZone?.breached || isSellSlHit) {
        sellBadgeEl.className = 'poi-badge poi-badge--sell';
        sellBadgeEl.textContent = 'Zona Tembus / Invalid · Tunggu Struktur Baru';
      } else if (isSellTesting) {
        sellBadgeEl.className = 'poi-badge poi-badge--sell poi-badge--active';
        sellBadgeEl.textContent = `Menguji Zona · Pantau Rejection M5 ($${fmt(livePrice)})`;
      } else if (isSellReacting) {
        sellBadgeEl.className = 'poi-badge poi-badge--sell poi-badge--active';
        sellBadgeEl.textContent = `Zona Teruji · Reaksi Aktif dari $${fmt(activeSellSession?.triggeredPrice || primarySellZone.low)}`;
      } else if (isSellTpHit) {
        sellBadgeEl.className = 'poi-badge poi-badge--sell poi-badge--hit';
        sellBadgeEl.textContent = 'Target TP1 Tercapai · Amankan BEP / Runner';
      }
    }

    if (sellTbody) {
      const sellRows = [];
      if (primarySellZone) {
        const sTouchCnt = Number(primarySellZone.touchCount) || 0;
        const sTouchMeta = sTouchCnt > 0
          ? ` · Disentuh ${sTouchCnt}×${primarySellZone.ceTouched ? ' (50% CE)' : ''}${primarySellZone.lastTouchTime ? ` @ ${formatWitaClock(primarySellZone.lastTouchTime * 1000)}` : ''}`
          : ' · Zona Fresh (belum tersentuh)';
        const trigNote = primarySellZone.breached
          ? `Harga ($${fmt(livePrice)}) menembus atas zona — jangan paksa entry`
          : isSellTesting
            ? `Sedang diuji ($${fmt(livePrice)}) — tunggu candle rejection/MSS M5${sTouchMeta}`
            : isSellReacting
              ? `Reaksi dari $${fmt(activeSellSession?.triggeredPrice || primarySellZone.low)} · Bergerak -$${fmt(Math.max(0, (activeSellSession?.triggeredPrice || primarySellZone.low) - livePrice))}${sTouchMeta}`
              : `50% CE: $${fmt(primarySellZone.ce)}${primarySellZone.inOte ? ' · Area OTE 62%–79%' : ''}${sTouchMeta}`;
        sellRows.push({
          poi: `${isSellInPlay ? '[Aktif] ' : ''}Entry [${primarySellZone.kind || 'OB'} ${primarySellZone.tf || 'M15'}] · ${primarySellZone.label}`,
          level: fmtRange(primarySellZone.low, primarySellZone.high),
          note: trigNote
        });
        if (backupSellZone) {
          const bDist = livePrice > 0 ? Math.max(0, backupSellZone.low - livePrice) : NaN;
          sellRows.push({
            poi: `Cadangan [${backupSellZone.kind} ${backupSellZone.tf}] · Pullback Dalam`,
            level: fmtRange(backupSellZone.low, backupSellZone.high),
            note: `CE $${fmt(backupSellZone.ce)}${Number.isFinite(bDist) ? ` (+$${fmt(bDist)})` : ''} — zona Supply sekunder jika zona pertama ditembus`
          });
        }
      } else {
        sellRows.push({
          poi: 'Status OB & FVG',
          level: 'Belum Ada',
          note: 'Belum ada OB/FVG valid di atas harga — tunggu zona terbentuk.'
        });
      }

      if (tpCandSell) {
        const refEntry = primarySellZone ? primarySellZone.ce : livePrice;
        const dist1 = Math.max(0, refEntry - tpCandSell.v);
        const rr1Str = Number.isFinite(sellRr) ? ` · R:R 1:${sellRr.toFixed(1)}` : '';
        sellRows.push({
          poi: tpCandSell.synthetic
            ? `TP1 Proyeksi R:R (Non-Struktural) · ${tpCandSell.name}`
            : `TP1 DOL Struktural (BEP 60%) · ${tpCandSell.name}`,
          level: '$' + fmt(tpCandSell.v),
          note: tpCandSell.synthetic
            ? `-$${fmt(dist1)} dari CE${rr1Str} — Estimasi partial BEP (bukan pool likuiditas asli)`
            : `-$${fmt(dist1)} dari CE${rr1Str} — Close 60% & geser SL ke BEP`
        });
      }
      if (tpCandSell2) {
        const refEntry = primarySellZone ? primarySellZone.ce : livePrice;
        const dist2 = Math.max(0, refEntry - tpCandSell2.v);
        const rr2Str = Number.isFinite(sellTargets.rr2) ? ` · R:R 1:${sellTargets.rr2.toFixed(1)}` : '';
        sellRows.push({
          poi: `TP2 Target DOL · ${tpCandSell2.name}`,
          level: '$' + fmt(tpCandSell2.v),
          note: `-$${fmt(dist2)} dari CE${rr2Str} — Magnet DOL utama`
        });
      }
      if (sellTargets.tp3) {
        const refEntry = primarySellZone ? primarySellZone.ce : livePrice;
        const dist3 = Math.max(0, refEntry - sellTargets.tp3.v);
        sellRows.push({
          poi: 'TP3 Runner (3.5R)',
          level: '$' + fmt(sellTargets.tp3.v),
          note: `-$${fmt(dist3)} dari CE · Target ekspansi runner (setelah SL aman di BEP)`
        });
      }

      const invLevelSell = Number.isFinite(trueSlBoundary) ? trueSlBoundary : activeSellSession?.sl;
      const invNameSell = invSell?.name || activeSellSession?.slName || 'Batas Atas POI';
      if (Number.isFinite(invLevelSell)) {
        const refEntry = primarySellZone ? primarySellZone.ce : livePrice;
        const riskDist = Math.max(0, invLevelSell - refEntry);
        sellRows.push({
          poi: `Invalidasi · ${invNameSell}`,
          level: '$' + fmt(invLevelSell),
          note: `+$${fmt(riskDist)} dari CE · SL $${fmt(sellSlVal)} (${sellSlGuard.label})`
        });
      }

      sellTbody.innerHTML = sellRows.map(r =>
        `<tr><td>${esc(r.poi)}</td><td>${esc(r.level)}</td><td>${esc(r.note)}</td></tr>`
      ).join('');
    }

    const sopSell = $('sell-sop-list');
    if (sopSell) {
      const entryLo = primarySellZone?.low;
      const entryHi = primarySellZone?.high;
      const entryCe = primarySellZone?.ce;
      const slStr = Number.isFinite(sellSlVal) ? sellSlVal.toFixed(2) : (entryHi ? (entryHi + sellSlBuf).toFixed(2) : null);
      const slAnchorLabel = invSell?.name || activeSellSession?.slName || 'Batas Atas POI';
      const sellSlBase = Number.isFinite(trueSlBoundary) ? trueSlBoundary : activeSellSession?.sl;
      const actualSellBuf = (Number.isFinite(sellSlVal) && Number.isFinite(sellSlBase))
        ? Math.max(0, sellSlVal - sellSlBase)
        : sellSlBuf;
      const lotRule = sessionGuard.halfLot ? ' · <strong>Kurangi lot 50%</strong> (filter sesi/news).' : '';

      if (!Number.isFinite(entryLo) || !Number.isFinite(entryHi) || primarySellZone?.breached) {
        sopSell.innerHTML = '<li>Zona Supply tidak tersedia atau sudah tembus — <strong>jangan paksa entry Sell</strong> sampai struktur baru terbentuk.</li>';
      } else {
        const sellRejMode = sellNeedRej;
        const sellEntryRule = sellRejMode
          ? `<li><strong>Mode Rejection NY (v9):</strong> Zona M5 (khusus NY 19:00–04:00 WITA) wajib tunggu <strong>close candle rejection bearish</strong> di bawah CE $${fmt(entryCe)} lalu pasang SL ATR-adaptif di atas wick${lotRule}</li>`
          : `<li><strong>Konfirmasi Masuk (v9 Limit CE):</strong> Tunggu pullback ke Supply $${fmt(entryLo)}–$${fmt(entryHi)} (50% CE $${fmt(entryCe)}) di Killzone London/NY${lotRule}</li>`;
        sopSell.innerHTML = [
          sellEntryRule,
          (!sellRejMode && Number.isFinite(entryCe))
            ? `<li><strong>Pending Referensi (Bid):</strong> Sell Limit di <strong>$${fmt(entryCe)}</strong> (50% CE), hanya jika searah tren.</li>`
            : '',
          Number.isFinite(sellTpVal)
            ? `<li><strong>TP1 Cepat (BEP):</strong> $${fmt(sellTpVal)} (${esc(tpCandSell?.name || 'TP1')}) · Pasang di <strong>$${fmt(sellTpVal + 0.50)}</strong> (spread Ask). Close 50–60% lalu geser SL ke BEP!</li>`
            : '<li><strong>TP1 Cepat:</strong> Likuiditas internal / 1:1.5 lalu geser SL ke BEP.</li>',
          tpCandSell2
            ? `<li><strong>TP2 DOL:</strong> $${fmt(tpCandSell2.v)} (${esc(tpCandSell2.name)})${sellTargets.tp3 ? ` · <strong>Runner 3.5R:</strong> $${fmt(sellTargets.tp3.v)}` : ''}.</li>`
            : (sellTargets.tp3 ? `<li><strong>Runner 3.5R:</strong> $${fmt(sellTargets.tp3.v)} · Biarkan sisa posisi berjalan bebas risiko.</li>` : ''),
          `<li><strong>SL Scalper:</strong> di atas <strong>$${slStr}</strong> (${esc(slAnchorLabel)} + $${actualSellBuf.toFixed(2)} buffer wick Gold · ${esc(sellSlGuard.label)}).</li>`
        ].filter(Boolean).join('');
      }
    }

    // ══════════════════════════════════════════════
    // BUY SETUP COMPUTATION & RENDER (SCALPER PRO)
    // ══════════════════════════════════════════════
    const buyTbody = $('buy-poi-tbody');
    const buySelection = selectDualLayerPOI('BUY');
    let primaryBuyZone = buySelection.primary;
    const backupBuyZone = buySelection.backup;
    let isBuyTesting = false;
    let isBuyReacting = false;
    let isBuyTpHit = false;
    let isBuySlHit = false;

    const prevBuyBuf = Number.isFinite(activeBuySession?.slBuffer) ? activeBuySession.slBuffer : 1.50;
    const hasPrevBuySlLevel = activeBuySession?.slLevel != null && activeBuySession?.slLevel !== '' && Number.isFinite(Number(activeBuySession.slLevel));
    const prevBuyEffectiveSl = hasPrevBuySlLevel
      ? Number(activeBuySession.slLevel)
      : (Number.isFinite(activeBuySession?.sl) ? activeBuySession.sl - prevBuyBuf : NaN);
    const buyHistCheck = validateSessionAgainstClosedCandles(activeBuySession, 'BUY', rawM15ForLive, prevBuyEffectiveSl);
    if (activeBuySession && (buyHistCheck.slHit || (Number.isFinite(prevBuyEffectiveSl) && prevBuyEffectiveSl > 0 && livePrice < prevBuyEffectiveSl))) {
      isBuySlHit = true;
      activeBuySession = null;
    }

    // Pulihkan activeBuySession TERLEBIH DAHULU sebelum menghitung SL/TP/Guard/Verdict (anti SL/RR korup)
    let restoredFromBuySession = false;
    const buySessionFresh = Boolean(activeBuySession && activeBuySession.zone && (Date.now() - (Number(activeBuySession.lastSeenTime) || 0) < 4 * 3600 * 1000));
    const buyMatchesPrimary = Boolean(
      primaryBuyZone && activeBuySession?.zone
      && Math.abs(activeBuySession.zone.low - primaryBuyZone.low) < 0.25
      && Math.abs(activeBuySession.zone.high - primaryBuyZone.high) < 0.25
    );
    const buyTpHitNow = Boolean(
      activeBuySession?.triggered
      && (buyHistCheck.tpHit || (Number.isFinite(activeBuySession.tp) && livePrice >= activeBuySession.tp))
    );
    if (buyTpHitNow) {
      isBuyTpHit = true;
    }
    if (activeBuySession && activeBuySession.zone && (!primaryBuyZone || (activeBuySession.triggered && !buyMatchesPrimary && !buyTpHitNow))) {
      if (buyTpHitNow) {
        if (!primaryBuyZone) {
          primaryBuyZone = activeBuySession.zone;
          restoredFromBuySession = true;
        }
      } else if (buySessionFresh) {
        primaryBuyZone = activeBuySession.zone;
        restoredFromBuySession = true;
        activeBuySession.lastSeenTime = Date.now();
      } else {
        activeBuySession = null;
      }
    }

    const invBuy = resolveStructuralInvalidation(primaryBuyZone, 'BUY');
    const trueBuySlBoundary = invBuy ? invBuy.v : (primaryBuyZone ? primaryBuyZone.low : NaN);
    const buySlBuf = resolveLiveSlBuffer(invBuy, primaryBuyZone);
    const rawSlBuy = Number.isFinite(trueBuySlBoundary) ? Number((trueBuySlBoundary - buySlBuf).toFixed(2)) : NaN;
    const buyNeedRej = Boolean(primaryBuyZone && requiresHybridRejection({ tf: primaryBuyZone.tf || 'M15', nowMs: nowCardMs }));
    const buyBounds = computeAdaptivePoiBounds(liveAtr14, primaryBuyZone?.tf || 'M15');
    const computedBuySl = primaryBuyZone
      ? computeGoldSlPrice('BUY', primaryBuyZone.low, primaryBuyZone.high, primaryBuyZone.ce, primaryBuyZone.tf || 'M15', rawSlBuy, {
          preserveStructural: Boolean(invBuy?.isStructural),
          atr14: liveAtr14,
          isRejection: buyNeedRej
        })
      : rawSlBuy;
    const hasRestoredBuySl = restoredFromBuySession && activeBuySession?.slLevel != null && activeBuySession?.slLevel !== '' && Number.isFinite(Number(activeBuySession.slLevel));
    const slLevelBuyNum = hasRestoredBuySl
      ? Number(activeBuySession.slLevel)
      : computedBuySl;
    const buyMinSl = Number.isFinite(liveAtr14) && liveAtr14 > 0
      ? (buyNeedRej ? buyBounds.slMinRejection : buyBounds.slMinLimit)
      : (buyNeedRej ? GOLD_TIGHT_SL_MIN_USD : GOLD_SL_MIN_USD);
    const buySlGuard = evaluateSlGuard(primaryBuyZone?.ce, slLevelBuyNum, buyMinSl, buyBounds.slMaxIdeal);
    const buyTargets = resolveScalperTargets(primaryBuyZone, slLevelBuyNum, 'BUY');
    const tpCandBuy = buyTargets.tp1;
    const tpCandBuy2 = buyTargets.tp2;
    const buyRr = buyTargets.rr1;

    if (primaryBuyZone && primaryBuyZone.breached) {
      isBuySlHit = true;
      activeBuySession = null;
    } else if (primaryBuyZone && !restoredFromBuySession && Number.isFinite(trueBuySlBoundary)) {
      const sameZone = activeBuySession?.zone
        && Math.abs(activeBuySession.zone.low - primaryBuyZone.low) < 0.25
        && Math.abs(activeBuySession.zone.high - primaryBuyZone.high) < 0.25;
      const inZoneNow = livePrice <= primaryBuyZone.high + 0.20 && livePrice >= primaryBuyZone.low - 0.25;
      const prevTriggered = sameZone ? Boolean(activeBuySession.triggered) : false;
      const prevTrigPrice = sameZone ? activeBuySession.triggeredPrice : null;

      if (!(activeBuySession?.triggered && !sameZone && !isBuyTpHit)) {
        activeBuySession = {
          zone: primaryBuyZone,
          sl: trueBuySlBoundary,
          slBuffer: buySlBuf,
          slLevel: Number.isFinite(slLevelBuyNum) ? slLevelBuyNum.toFixed(2) : null,
          slName: invBuy?.name || 'Batas Bawah POI',
          tp: tpCandBuy?.v,
          tpName: tpCandBuy?.name || 'BSL M15',
          triggered: Boolean(prevTriggered || inZoneNow),
          triggeredPrice: prevTrigPrice || (inZoneNow ? livePrice : null),
          lastSeenTime: Date.now()
        };
      }
      if (activeBuySession?.triggered && Number.isFinite(activeBuySession.tp) && livePrice >= activeBuySession.tp) {
        isBuyTpHit = true;
      }
    }

    if (primaryBuyZone && !primaryBuyZone.breached && activeBuySession) {
      if (livePrice <= primaryBuyZone.high + 0.20 && livePrice >= primaryBuyZone.low - 0.25) {
        isBuyTesting = true;
        activeBuySession.triggered = true;
        if (!activeBuySession.triggeredPrice) activeBuySession.triggeredPrice = livePrice;
      } else if (!isBuyTpHit && activeBuySession.triggered && livePrice > primaryBuyZone.high + 0.30 && (!Number.isFinite(activeBuySession.tp) || livePrice < activeBuySession.tp)) {
        isBuyReacting = true;
      }
    }
    const isBuyInPlay = isBuyTesting || isBuyReacting;

    // Render 5-Poin Scalper Verdict (BUY)
    const buyVerdict = evaluateAndRenderVerdict('BUY', {
      zone: primaryBuyZone,
      slGuard: buySlGuard,
      rr1: buyRr,
      tp1: tpCandBuy,
      tp2: tpCandBuy2,
      isSlHit: isBuySlHit
    });

    // Cache plan for Lot Calculator, 1-Click Alarm & Chart Sync (BUY)
    const buyTpVal = tpCandBuy?.v ?? activeBuySession?.tp;
    const buySlVal = Number.isFinite(slLevelBuyNum) ? slLevelBuyNum : (Number.isFinite(activeBuySession?.sl) ? Number((activeBuySession.sl - (activeBuySession.slBuffer || 1.50)).toFixed(2)) : NaN);
    latestBuyPlan = primaryBuyZone && Number.isFinite(buySlVal)
      ? {
          side: 'BUY',
          entry: Number(primaryBuyZone.ce.toFixed(2)),
          sl: buySlVal,
          tp1: Number.isFinite(buyTpVal) ? Number(buyTpVal.toFixed(2)) : Number((primaryBuyZone.ce + 8).toFixed(2)),
          tp2: tpCandBuy2 ? Number(tpCandBuy2.v.toFixed(2)) : undefined,
          suggestedRiskPct: buyVerdict?.quantRisk?.suggestedRiskPct,
          riskMultiplier: buyVerdict?.quantRisk?.multiplier,
          quantRiskReason: buyVerdict?.quantRisk?.reasons?.[0] || '',
          dailyGuardStatus: dailyGuard.status,
          dailyGuardLabel: dailyGuard.shortLabel
        }
      : null;
    latestBuyOverlay = primaryBuyZone && !primaryBuyZone.breached
      ? {
          scalper: true,
          side: 'BUY',
          tf: primaryBuyZone.tf || 'M15',
          kind: primaryBuyZone.kind || 'OB',
          label: primaryBuyZone.label || '+OB',
          skip: Boolean(buyVerdict?.skip),
          alarmPrice: Number(primaryBuyZone.high.toFixed(2)),
          area: {
            low: Number(primaryBuyZone.low.toFixed(2)),
            high: Number(primaryBuyZone.high.toFixed(2)),
            ce: Number(primaryBuyZone.ce.toFixed(2))
          },
          tp1: Number.isFinite(buyTpVal) ? Number(buyTpVal.toFixed(2)) : NaN,
          tp2: tpCandBuy2 ? Number(tpCandBuy2.v.toFixed(2)) : NaN,
          sl: buySlVal
        }
      : null;
    backupBuyOverlay = (() => {
      if (!backupBuyZone || backupBuyZone.breached) return null;
      const bTf = backupBuyZone.tf || 'M5';
      const bCe = Number(backupBuyZone.ce.toFixed(2));
      const bSl = computeGoldSlPrice('BUY', backupBuyZone.low, backupBuyZone.high, bCe, bTf, NaN, { atr14: liveAtr14 });
      const bRisk = Math.max(1.8, Math.abs(bCe - bSl));
      const bTp1 = Number((bCe + Math.max(bRisk * 1.5, bTf === 'M5' ? 9.0 : 10.5)).toFixed(2));
      const bTp2 = Number((bCe + Math.max(bRisk * 2.5, bTf === 'M5' ? 15.0 : 17.5)).toFixed(2));
      const backupBlocked = Boolean(sessionGuard.blocked || h1Dir === -1 || backupBuyZone.outsideInvalidation);
      return {
        scalper: true,
        side: 'BUY',
        tf: bTf,
        kind: backupBuyZone.kind || 'FVG',
        label: backupBuyZone.label || backupBuyZone.kind || 'POI',
        skip: backupBlocked,
        alarmPrice: Number(backupBuyZone.high.toFixed(2)),
        area: {
          low: Number(backupBuyZone.low.toFixed(2)),
          high: Number(backupBuyZone.high.toFixed(2)),
          ce: bCe
        },
        tp1: bTp1,
        tp2: bTp2,
        sl: bSl
      };
    })();

    // Update 3 Structured Level Tiles (BUY)
    const buyEntryValEl = $('buy-entry-val');
    const buyEntrySubEl = $('buy-entry-sub');
    if (buyEntryValEl) buyEntryValEl.textContent = primaryBuyZone ? fmtRange(primaryBuyZone.low, primaryBuyZone.high) : 'Belum Ada';
    if (buyEntrySubEl) {
      const tfTag = primaryBuyZone?.tf ? ` ${primaryBuyZone.tf}` : '';
      const oteTag = primaryBuyZone?.inOte ? ' · OTE' : '';
      const bTouchCnt = Number(primaryBuyZone?.touchCount) || 0;
      const touchTag = primaryBuyZone
        ? (bTouchCnt > 0
            ? ` · Sentuh ${bTouchCnt}×${primaryBuyZone.ceTouched ? ' CE' : ''}`
            : (primaryBuyZone.fresh ? ' · Fresh' : ''))
        : '';
      const distTag = (primaryBuyZone && Number.isFinite(buyVerdict.zoneDist) && buyVerdict.zoneDist >= 0.5)
        ? ` · -$${buyVerdict.zoneDist.toFixed(1)}`
        : (primaryBuyZone && Number.isFinite(buyVerdict.zoneDist) ? ' · Di Zona' : '');
      buyEntrySubEl.textContent = primaryBuyZone
        ? `${primaryBuyZone.kind || 'OB'}${tfTag}${touchTag}${oteTag} · CE $${fmt(primaryBuyZone.ce)}${distTag}`
        : 'Tunggu Demand/OB di bawah harga';
    }
    const buyTpValEl = $('buy-tp-val');
    const buyTpSubEl = $('buy-tp-sub');
    if (buyTpValEl) buyTpValEl.textContent = Number.isFinite(buyTpVal) ? `$${fmt(buyTpVal)}` : '—';
    if (buyTpSubEl) {
      const subText = formatTp1Subtitle(tpCandBuy, tpCandBuy2, buyRr, buyTargets.tp3);
      buyTpSubEl.textContent = subText || 'Likuiditas BSL atas';
    }
    const buySlValEl = $('buy-sl-val');
    const buySlSubEl = $('buy-sl-sub');
    if (buySlValEl) buySlValEl.textContent = Number.isFinite(buySlVal) ? `$${fmt(buySlVal)}` : '—';
    if (buySlSubEl) {
      const slBase = Number.isFinite(trueBuySlBoundary) ? trueBuySlBoundary : activeBuySession?.sl;
      buySlSubEl.textContent = Number.isFinite(slBase)
        ? `${buySlGuard.label} · ${invBuy?.name || activeBuySession?.slName || 'POI'}`
        : 'Batas invalidasi SSL';
    }

    latestBuyRailArgs = primaryBuyZone && Number.isFinite(buySlVal) && Number.isFinite(buyTpVal)
      ? {
          side: 'BUY',
          entryLow: primaryBuyZone.low,
          entryHigh: primaryBuyZone.high,
          entryCe: primaryBuyZone.ce,
          sl: buySlVal,
          tp1: buyTpVal,
          tp2: tpCandBuy2?.v,
          livePrice,
          rr1: buyRr,
          rr2: buyTargets?.rr2,
          tp1Label: tpCandBuy?.name || 'TP1',
          tp2Label: tpCandBuy2?.name || 'TP2',
          triggered: Boolean(isBuyInPlay || isBuyTpHit || activeBuySession?.triggered)
        }
      : null;
    syncPoiExecutionRail('BUY', latestBuyRailArgs);

    if (buyBadgeEl) {
      if (primaryBuyZone?.breached || isBuySlHit) {
        buyBadgeEl.className = 'poi-badge poi-badge--buy';
        buyBadgeEl.textContent = 'Zona Tembus / Invalid · Jangan Tangkap Pisau Jatuh';
      } else if (isBuyTesting) {
        buyBadgeEl.className = 'poi-badge poi-badge--buy poi-badge--active';
        buyBadgeEl.textContent = `Menguji Zona · Wajib Tunggu MSS M5 ($${fmt(livePrice)})`;
      } else if (isBuyReacting) {
        buyBadgeEl.className = 'poi-badge poi-badge--buy poi-badge--active';
        buyBadgeEl.textContent = `Zona Teruji · Reaksi Aktif dari $${fmt(activeBuySession?.triggeredPrice || primaryBuyZone.high)}`;
      } else if (isBuyTpHit) {
        buyBadgeEl.className = 'poi-badge poi-badge--buy poi-badge--hit';
        buyBadgeEl.textContent = 'Target TP1 Tercapai · Amankan BEP / Runner';
      }
    }

    if (buyTbody) {
      const buyRows = [];
      if (primaryBuyZone) {
        const bTouchCnt = Number(primaryBuyZone.touchCount) || 0;
        const bTouchMeta = bTouchCnt > 0
          ? ` · Disentuh ${bTouchCnt}×${primaryBuyZone.ceTouched ? ' (50% CE)' : ''}${primaryBuyZone.lastTouchTime ? ` @ ${formatWitaClock(primaryBuyZone.lastTouchTime * 1000)}` : ''}`
          : ' · Zona Fresh (belum tersentuh)';
        const trigNote = primaryBuyZone.breached
          ? `Harga ($${fmt(livePrice)}) menembus bawah zona — dilarang Buy`
          : isBuyTesting
            ? `Sedang diuji ($${fmt(livePrice)}) — wajib tunggu candle rejection/MSS M5${bTouchMeta}`
            : isBuyReacting
              ? `Reaksi dari $${fmt(activeBuySession?.triggeredPrice || primaryBuyZone.high)} · Bergerak +$${fmt(Math.max(0, livePrice - (activeBuySession?.triggeredPrice || primaryBuyZone.high)))}${bTouchMeta}`
              : `50% CE: $${fmt(primaryBuyZone.ce)}${primaryBuyZone.inOte ? ' · Area OTE 62%–79%' : ''}${bTouchMeta}`;
        buyRows.push({
          poi: `${isBuyInPlay ? '[Aktif] ' : ''}Entry [${primaryBuyZone.kind || 'OB'} ${primaryBuyZone.tf || 'M15'}] · ${primaryBuyZone.label}`,
          level: fmtRange(primaryBuyZone.low, primaryBuyZone.high),
          note: trigNote
        });
        if (backupBuyZone) {
          const bDist = livePrice > 0 ? Math.max(0, livePrice - backupBuyZone.high) : NaN;
          buyRows.push({
            poi: `Cadangan [${backupBuyZone.kind} ${backupBuyZone.tf}] · Pullback Dalam`,
            level: fmtRange(backupBuyZone.low, backupBuyZone.high),
            note: `CE $${fmt(backupBuyZone.ce)}${Number.isFinite(bDist) ? ` (-$${fmt(bDist)})` : ''} — zona Demand sekunder jika retest lebih dalam`
          });
        }
      } else {
        buyRows.push({
          poi: 'Status OB & FVG',
          level: 'Belum Ada',
          note: 'Belum ada OB/FVG valid di bawah harga — tunggu zona terbentuk.'
        });
      }

      if (tpCandBuy) {
        const refEntry = primaryBuyZone ? primaryBuyZone.ce : livePrice;
        const dist1 = Math.max(0, tpCandBuy.v - refEntry);
        const rr1Str = Number.isFinite(buyRr) ? ` · R:R 1:${buyRr.toFixed(1)}` : '';
        buyRows.push({
          poi: tpCandBuy.synthetic
            ? `TP1 Proyeksi R:R (Non-Struktural) · ${tpCandBuy.name}`
            : `TP1 DOL Struktural (BEP 60%) · ${tpCandBuy.name}`,
          level: '$' + fmt(tpCandBuy.v),
          note: tpCandBuy.synthetic
            ? `+$${fmt(dist1)} dari CE${rr1Str} — Estimasi partial BEP (bukan pool likuiditas asli)`
            : `+$${fmt(dist1)} dari CE${rr1Str} — Close 60% & geser SL ke BEP`
        });
      }
      if (tpCandBuy2) {
        const refEntry = primaryBuyZone ? primaryBuyZone.ce : livePrice;
        const dist2 = Math.max(0, tpCandBuy2.v - refEntry);
        const rr2Str = Number.isFinite(buyTargets.rr2) ? ` · R:R 1:${buyTargets.rr2.toFixed(1)}` : '';
        buyRows.push({
          poi: `TP2 Target DOL · ${tpCandBuy2.name}`,
          level: '$' + fmt(tpCandBuy2.v),
          note: `+$${fmt(dist2)} dari CE${rr2Str} — Magnet DOL utama`
        });
      }
      if (buyTargets.tp3) {
        const refEntry = primaryBuyZone ? primaryBuyZone.ce : livePrice;
        const dist3 = Math.max(0, buyTargets.tp3.v - refEntry);
        buyRows.push({
          poi: 'TP3 Runner (3.5R)',
          level: '$' + fmt(buyTargets.tp3.v),
          note: `+$${fmt(dist3)} dari CE · Target ekspansi runner (setelah SL aman di BEP)`
        });
      }

      const invLevelBuy = Number.isFinite(trueBuySlBoundary) ? trueBuySlBoundary : activeBuySession?.sl;
      const invNameBuy = invBuy?.name || activeBuySession?.slName || 'Batas Bawah POI';
      if (Number.isFinite(invLevelBuy)) {
        const refEntry = primaryBuyZone ? primaryBuyZone.ce : livePrice;
        const riskDist = Math.max(0, refEntry - invLevelBuy);
        buyRows.push({
          poi: `Invalidasi · ${invNameBuy}`,
          level: '$' + fmt(invLevelBuy),
          note: `-$${fmt(riskDist)} dari CE · SL $${fmt(buySlVal)} (${buySlGuard.label})`
        });
      }

      buyTbody.innerHTML = buyRows.map(r =>
        `<tr><td>${esc(r.poi)}</td><td>${esc(r.level)}</td><td>${esc(r.note)}</td></tr>`
      ).join('');
    }

    const sopBuy = $('buy-sop-list');
    if (sopBuy) {
      const entryLo = primaryBuyZone?.low;
      const entryHi = primaryBuyZone?.high;
      const entryCe = primaryBuyZone?.ce;
      // Anchor Buy Limit to 50% CE + $0.40 Ask spread so SOP, Lot Calculator, R:R, and History stay 100% synchronized
      const limitOrder = Number.isFinite(entryCe) ? (entryCe + 0.40).toFixed(2) : null;
      const slStr = Number.isFinite(buySlVal) ? buySlVal.toFixed(2) : (Number.isFinite(entryLo) ? (entryLo - buySlBuf).toFixed(2) : null);
      const slAnchorLabel = invBuy?.name || activeBuySession?.slName || 'Batas Bawah POI';
      const buySlBase = Number.isFinite(trueBuySlBoundary) ? trueBuySlBoundary : activeBuySession?.sl;
      const actualBuyBuf = (Number.isFinite(buySlVal) && Number.isFinite(buySlBase))
        ? Math.max(0, buySlBase - buySlVal)
        : buySlBuf;
      const lotRule = sessionGuard.halfLot ? ' · <strong>Kurangi lot 50%</strong> (filter sesi/news).' : '';

      if (!Number.isFinite(entryLo) || !Number.isFinite(entryHi) || primaryBuyZone?.breached) {
        sopBuy.innerHTML = '<li>Zona Demand tidak tersedia atau sudah jebol — <strong>jangan menangkap pisau jatuh</strong>, tunggu MSS Bullish M5 atau zona baru.</li>';
      } else {
        const buyRejMode = buyNeedRej;
        const buyEntryRule = buyRejMode
          ? `<li><strong>Mode Rejection NY (v9):</strong> Zona M5 (khusus NY 19:00–04:00 WITA) wajib tunggu <strong>close candle rejection bullish</strong> di atas CE $${fmt(entryCe)} lalu pasang SL ATR-adaptif di bawah wick${lotRule}</li>`
          : `<li><strong>Konfirmasi Masuk (v9 Limit CE):</strong> Tunggu retest Demand $${fmt(entryLo)}–$${fmt(entryHi)} (50% CE $${fmt(entryCe)}) di Killzone London/NY${lotRule}</li>`;
        sopBuy.innerHTML = [
          buyEntryRule,
          (!buyRejMode && limitOrder) ? `<li><strong>Pending Referensi (Ask):</strong> Buy Limit di <strong>$${limitOrder}</strong> (50% CE + $0.40 spread), hanya jika searah tren.</li>` : '',
          Number.isFinite(buyTpVal)
            ? `<li><strong>TP1 Cepat (BEP):</strong> $${fmt(buyTpVal)} (${esc(tpCandBuy?.name || 'TP1')}) · Close 50–60% lalu geser SL ke BEP!</li>`
            : '<li><strong>TP1 Cepat:</strong> Likuiditas internal / 1:1.5 lalu geser SL ke BEP.</li>',
          tpCandBuy2
            ? `<li><strong>TP2 DOL:</strong> $${fmt(tpCandBuy2.v)} (${esc(tpCandBuy2.name)})${buyTargets.tp3 ? ` · <strong>Runner 3.5R:</strong> $${fmt(buyTargets.tp3.v)}` : ''}.</li>`
            : (buyTargets.tp3 ? `<li><strong>Runner 3.5R:</strong> $${fmt(buyTargets.tp3.v)} · Biarkan sisa posisi berjalan bebas risiko.</li>` : ''),
          `<li><strong>SL Scalper:</strong> di bawah <strong>$${slStr}</strong> (${esc(slAnchorLabel)} - $${actualBuyBuf.toFixed(2)} buffer wick Gold · ${esc(buySlGuard.label)}).</li>`
        ].filter(Boolean).join('');
      }
    }

    // ══════════════════════════════════════════════
    // TREND-FIRST TAB PRIORITY & SCENARIO LABELS (ANTI-FALLING KNIFE)
    // ══════════════════════════════════════════════
    const sellLabelZone = primarySellZone || (liqAbove[0] ? { low: liqAbove[0].v, high: liqAbove[0].v } : null);
    const buyLabelZone  = primaryBuyZone  || (liqBelow[0] ? { low: liqBelow[0].v, high: liqBelow[0].v } : null);

    if (livePrice > 0) applyHeroPrice(livePrice);

    const zoneLabelEl = $('scenario-zone-label');
    if (Number.isFinite(rHigh) && Number.isFinite(rLow) && rHigh > rLow && livePrice > 0) {
      if (zoneLabelEl) {
        if (rawPct > 75)        zoneLabelEl.textContent = `Extreme Premium ${pct}%`;
        else if (rawPct > 52.5) zoneLabelEl.textContent = `Premium ${pct}%`;
        else if (rawPct < 25)   zoneLabelEl.textContent = `Extreme Discount ${pct}%`;
        else if (rawPct < 47.5) zoneLabelEl.textContent = `Discount ${pct}%`;
        else                    zoneLabelEl.textContent = `EQ ${pct}%`;
      }
    }

    // Update Segmented Tab Dots & Trend-First Priority Tags
    const buyDot = $('tab-buy-dot');
    const sellDot = $('tab-sell-dot');
    if (buyDot) buyDot.classList.toggle('is-in-play', isBuyInPlay);
    if (sellDot) sellDot.classList.toggle('is-in-play', isSellInPlay);

    const buyTag = $('tab-buy-tag');
    const sellTag = $('tab-sell-tag');
    // Trend-First: Saat M15 (atau H1+M15) BEAR, SELL selalu Prioritas kecuali BUY punya MSS M5 terkonfirmasi & tidak SKIP
    let sellPriority = false;
    let buyPriority = false;
    if (m15Dir === -1) {
      if (isDiscount && m5Dir === 1 && !buyVerdict.skip) buyPriority = true;
      else sellPriority = true;
    } else if (m15Dir === 1) {
      if (isPremium && m5Dir === -1 && !sellVerdict.skip) sellPriority = true;
      else buyPriority = true;
    } else {
      buyPriority = isDiscount || (!isPremium && h1Dir === 1);
      sellPriority = isPremium || (!isDiscount && h1Dir === -1);
    }

    if (buyTag) buyTag.hidden = !buyPriority;
    if (sellTag) sellTag.hidden = !sellPriority;

    // Auto-select priority tab ONLY if user hasn't manually switched
    if (!userLockedTab) {
      if (sellPriority && !buyPriority) setActivePoiTab('SELL', false);
      else if (buyPriority && !sellPriority) setActivePoiTab('BUY', false);
    }

    // Unified Single Decision Banner + Live Lot CTA Preview + Collapsible Drawer Summary (Zero Competing Banners)
    const syncedAccount = resolveSyncedProfileAccount();
    const syncSideDecisionUi = ({
      side,
      verdict,
      zone,
      plan,
      isInPlay,
      isReacting,
      isTpHit,
      isSlHit,
      isCounterTrend,
      isWrongHalf,
      needRej
    }) => {
      const prefix = side === 'SELL' ? 'sell' : 'buy';
      const decision = resolvePrimaryDecisionReason({
        side,
        verdict,
        sessionGuard,
        newsLock: newsStatus === 'NEWS_LOCK'
          ? { level: 'LOCK', message: latestCalendarNewsLock?.message || 'Berita berdampak tinggi USD aktif — risiko dikunci 0%.' }
          : (newsStatus === 'UPCOMING'
              ? { level: 'WARN', message: latestCalendarNewsLock?.message || 'Berita USD berdampak tinggi mendekat — kurangi lot 50%.' }
              : latestCalendarNewsLock),
        dailyGuard,
        zone,
        livePrice,
        isInPlay,
        isReacting,
        isTpHit,
        isSlHit,
        isCounterTrend,
        isWrongHalf,
        pct,
        needRej
      });

      const barEl = $(`${prefix}-verdict-bar`);
      const badgeEl = $(`${prefix}-decision-badge`);
      const reasonEl = $(`${prefix}-decision-reason`);
      const drawerMetaEl = $(`${prefix}-drawer-summary-meta`);
      const lotBtn = $(`btn-lot-${prefix}`);
      const lotPrevEl = $(`btn-lot-${prefix}-preview`);

      if (barEl) {
        barEl.dataset.decisionState = decision.state;
        barEl.className = `poi-verdict-card poi-decision-card ${verdict?.cls || 'is-wait'} is-decision-${decision.state.toLowerCase()}`;
      }
      if (badgeEl) badgeEl.textContent = decision.badge;
      if (reasonEl) reasonEl.textContent = decision.reason;

      if (drawerMetaEl) {
        const riskMeta = verdict?.quantRisk?.shortLabel ? ` · ${verdict.quantRisk.shortLabel}` : '';
        drawerMetaEl.textContent = `${verdict?.score ?? 0}/5 cek${riskMeta}`;
      }

      const preview = formatLotCtaPreview({
        plan,
        balanceUsd: syncedAccount?.balanceUsd || 0,
        baseRiskPct: baseProfileRiskPct,
        verdictSkip: Boolean(verdict?.skip || dailyGuard?.status === 'LOCKED' || dailyGuard?.status === 'HARD_STOP'),
        newsLocked: newsStatus === 'NEWS_LOCK',
        calculateLotFn: calculateLotAndRisk
      });
      if (lotPrevEl) {
        if (preview.text) {
          lotPrevEl.textContent = preview.text;
          lotPrevEl.className = `poi-lot-preview is-${preview.tone}`;
          lotPrevEl.hidden = false;
        } else {
          lotPrevEl.textContent = '';
          lotPrevEl.hidden = true;
        }
      }
      if (lotBtn) {
        lotBtn.classList.toggle('is-hold', Boolean(preview.blocked));
      }
    };

    syncSideDecisionUi({
      side: 'SELL',
      verdict: sellVerdict,
      zone: primarySellZone,
      plan: latestSellPlan,
      isInPlay: isSellInPlay,
      isReacting: isSellReacting,
      isTpHit: isSellTpHit,
      isSlHit: isSellSlHit,
      isCounterTrend: h1Dir === 1 && m15Dir === 1 && m5Dir !== -1,
      isWrongHalf: isDiscount,
      needRej: sellNeedRej
    });

    syncSideDecisionUi({
      side: 'BUY',
      verdict: buyVerdict,
      zone: primaryBuyZone,
      plan: latestBuyPlan,
      isInPlay: isBuyInPlay,
      isReacting: isBuyReacting,
      isTpHit: isBuyTpHit,
      isSlHit: isBuySlHit,
      isCounterTrend: h1Dir === -1 && m15Dir === -1 && m5Dir !== 1,
      isWrongHalf: isPremium,
      needRej: buyNeedRej
    });

    // Keep legacy zone-ban containers hidden so there are never duplicate competing warning boxes
    const sellWarn = $('poi-sell-zone-ban');
    if (sellWarn) sellWarn.hidden = true;
    const buyWarn = $('poi-buy-zone-ban');
    if (buyWarn) buyWarn.hidden = true;

    // Scenario Path Labels
    const sellZoneEl = $('sell-zone-label');
    if (sellZoneEl) {
      const ceStr = primarySellZone?.ce ? ` (50% CE $${fmt(primarySellZone.ce)})` : '';
      sellZoneEl.textContent = sellLabelZone
        ? (Math.abs(sellLabelZone.high - sellLabelZone.low) < 0.01 ? `$${fmt(sellLabelZone.high)}` : `$${fmt(sellLabelZone.low)}–$${fmt(sellLabelZone.high)}${ceStr}`)
        : 'zona supply (menunggu validasi)';
    }

    const buyZoneEl = $('buy-zone-label');
    if (buyZoneEl) {
      const ceStr = primaryBuyZone?.ce ? ` (50% CE $${fmt(primaryBuyZone.ce)})` : '';
      buyZoneEl.textContent = buyLabelZone
        ? (Math.abs(buyLabelZone.high - buyLabelZone.low) < 0.01 ? `$${fmt(buyLabelZone.low)}` : `$${fmt(buyLabelZone.low)}–$${fmt(buyLabelZone.high)}${ceStr}`)
        : 'zona demand (menunggu validasi)';
    }

    // Sinkronkan Single Source of Truth POI ke Chart Gold, Hero Distance, Vertical Ladder, Tombol Alarm 1-Klik & Riwayat Reaksi POI
    latestLadderPois = {
      buy: (primaryBuyZone && !primaryBuyZone.breached) ? primaryBuyZone : null,
      sell: (primarySellZone && !primarySellZone.breached) ? primarySellZone : null
    };
    renderDealingLadderView();
    publishActiveScalperPlan();
    syncEntryAlarmButtons();
    syncMappingHistoryFromContext(ctx, ngM15, ngM5, ngH1, livePrice);

    // Publish read-only Cockpit Snapshot untuk AMY Live Chat & Voice agar 100% sinkron dengan layar Mapping
    try {
      const packPoi = (z, backup, verdict, slVal, tp1Val, tp1Obj, tp2Obj, rr1, state) => ({
        zone: z ? {
          low: Number(z.low.toFixed(2)),
          high: Number(z.high.toFixed(2)),
          ce: Number(z.ce.toFixed(2)),
          tf: z.tf || 'M15',
          kind: z.kind || 'OB',
          label: z.label || '',
          touchCount: Number(z.touchCount) || 0,
          ceTouched: Boolean(z.ceTouched),
          fresh: Boolean(z.fresh),
          breached: Boolean(z.breached),
          inOte: Boolean(z.inOte)
        } : null,
        backup: backup ? {
          low: Number(backup.low.toFixed(2)),
          high: Number(backup.high.toFixed(2)),
          ce: Number(backup.ce.toFixed(2)),
          tf: backup.tf || 'M15',
          kind: backup.kind || 'OB'
        } : null,
        verdict: verdict ? {
          grade: verdict.grade || 'WAIT',
          score: Number(verdict.score || 0),
          skip: Boolean(verdict.skip)
        } : null,
        sl: Number.isFinite(slVal) ? Number(slVal.toFixed(2)) : null,
        tp1: Number.isFinite(tp1Val) ? Number(tp1Val.toFixed(2)) : null,
        tp1Name: tp1Obj?.name || null,
        tp2: tp2Obj && Number.isFinite(tp2Obj.v) ? Number(tp2Obj.v.toFixed(2)) : null,
        tp2Name: tp2Obj?.name || null,
        rr1: Number.isFinite(rr1) ? Number(rr1.toFixed(2)) : null,
        state
      });
      const dirLabel = d => (d === 1 ? 'BULLISH' : d === -1 ? 'BEARISH' : 'NETRAL');
      const cockpitSnapshot = {
        version: 1,
        updatedAt: Date.now(),
        livePrice: Number.isFinite(livePrice) && livePrice > 0 ? Number(livePrice.toFixed(2)) : null,
        prioritySide: sellPriority && !buyPriority ? 'SELL' : (buyPriority && !sellPriority ? 'BUY' : 'NETRAL'),
        dealingRange: (Number.isFinite(rLow) && Number.isFinite(rHigh) && rHigh > rLow)
          ? {
              low: Number(rLow.toFixed(2)),
              high: Number(rHigh.toFixed(2)),
              eq: Number(((rLow + rHigh) / 2).toFixed(2)),
              pct: Number(pct)
            }
          : null,
        bias: { h1: dirLabel(h1Dir), m15: dirLabel(m15Dir), m5: dirLabel(m5Dir) },
        sessionMode: activeSessionMode,
        sessionGuard: sessionGuard ? { label: sessionGuard.label || '', tone: sessionGuard.tone || '', halfLot: Boolean(sessionGuard.halfLot) } : null,
        newsStatus: newsStatus || 'SAFE',
        weekendClosed: Boolean(ctx?.marketClosed || ctx?.weekendClosed),
        sell: packPoi(
          primarySellZone, backupSellZone, sellVerdict, sellSlVal, sellTpVal, tpCandSell, tpCandSell2, sellRr,
          primarySellZone?.breached || isSellSlHit ? 'INVALID' : isSellTpHit ? 'TP_HIT' : isSellReacting ? 'REACTING' : isSellTesting ? 'TESTING' : 'STANDBY'
        ),
        buy: packPoi(
          primaryBuyZone, backupBuyZone, buyVerdict, buySlVal, buyTpVal, tpCandBuy, tpCandBuy2, buyRr,
          primaryBuyZone?.breached || isBuySlHit ? 'INVALID' : isBuyTpHit ? 'TP_HIT' : isBuyReacting ? 'REACTING' : isBuyTesting ? 'TESTING' : 'STANDBY'
        )
      };
      window.AmyMappingLiveCockpit = cockpitSnapshot;
      localStorage.setItem('amyfx.mapping.cockpit_snapshot.v1', JSON.stringify(cockpitSnapshot));
    } catch (_) {}
  }

  /* ── Master Update ── */
  function updateAll(ctx) {
    if (!ctx) return;
    renderAdaptivePlaybookDeck(ctx);
    renderAdaptiveAuditPanel(ctx);
    updateHeroCard(ctx);
    updateDealingRange(ctx);
    renderPOICards(ctx);
    notifyPatternMarketUpdated();
    const lastEl = $('dashboard-last-update');
    if (lastEl) {
      lastEl.textContent = 'Terakhir diperbarui · ' + getWITA();
    }
  }

  /* ── Listeners ── */
  window.addEventListener('amyfx:market-context', event => {
    const ctx = event?.detail;
    if (ctx) updateAll(ctx);
    else renderAdaptivePlaybookDeck({fresh:false});
  });

  window.addEventListener('amyfx:indicators-updated', () => {
    if (window.amyfxLastContext) updateAll(window.amyfxLastContext);
  });

  window.addEventListener('amyfx:price-alerts-updated', () => {
    syncEntryAlarmButtons();
    syncAdaptiveAlarmButton();
  });

  let lastTickPrice = NaN;
  let lastTickTs = 0;
  let lastHeavyTickTs = 0;
  let pendingLivePrice = NaN;
  let liveTickRafId = 0;

  function flushLivePriceTick() {
    liveTickRafId = 0;
    const p = pendingLivePrice;
    pendingLivePrice = NaN;
    if (!Number.isFinite(p) || p <= 0 || document.hidden) return;
    applyHeroPrice(p);
    if (dealingRangeChart) dealingRangeChart.updateLivePrice(p);
    if (latestDrPositionArgs) syncDealingPositionMeter({ ...latestDrPositionArgs, livePrice: p });
    if (latestBuyRailArgs) syncPoiExecutionRail('BUY', { ...latestBuyRailArgs, livePrice: p });
    if (latestSellRailArgs) syncPoiExecutionRail('SELL', { ...latestSellRailArgs, livePrice: p });
    const now = Date.now();
    if (now - lastHeavyTickTs >= 400) {
      lastHeavyTickTs = now;
      if (window.amyfxLastContext) {
        renderAdaptivePlaybookDeck(window.amyfxLastContext, p);
        updateDealingRange(window.amyfxLastContext);
      }
      const sessNow = resolveGoldSessionState(now);
      if (!sessNow.isClosed && sessNow.status !== 'OFFLINE') tickMappingHistory(p);
    }
  }

  function handleLivePriceTick(event) {
    const p = Number(event?.detail?.price);
    if (!Number.isFinite(p) || p <= 0) return;
    const now = Date.now();
    const stamp = Number(event.detail.timestamp ?? event.detail.capturedAt);
    if (!Number.isFinite(stamp) || stamp > now+5000 || now-stamp > 90000 || stamp < (window.amyfxTickAt || 0)) return;
    if (p === lastTickPrice && now - lastTickTs < 350) return;
    lastTickPrice = p;
    lastTickTs = now;
    pendingLivePrice = p;
    if (document.hidden) return;
    if (!liveTickRafId) {
      liveTickRafId = requestAnimationFrame(flushLivePriceTick);
    }
  }

  setInterval(() => {
    if (!document.hidden && latestAdaptiveState && window.amyfxLastContext) {
      renderAdaptivePlaybookDeck(window.amyfxLastContext);
    }
  }, 15000);
  window.addEventListener('amyfx:twelvedata-price', handleLivePriceTick);
  window.addEventListener('amyfx:live-price-display', handleLivePriceTick);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Number.isFinite(pendingLivePrice) && pendingLivePrice > 0 && !liveTickRafId) {
      liveTickRafId = requestAnimationFrame(flushLivePriceTick);
    }
  });

  window.addEventListener('storage', event => {
    if (event.key === KOMPAS_BRIDGE_KEY || event.key === MACRO_SNAPSHOT_KEY) {
      if (window.amyfxLastContext) renderPOICards(window.amyfxLastContext);
    }
  });

  /* ── Init ── */
  function init() {
    bindCockpitInteractions();
    initPatternCockpitView({
      onOpenPatternsTab: () => setActiveWorkspaceTab('PATTERNS')
    });
    setActiveTrailMode(activeTrailMode, { persist: false, rerender: false });
    setActiveSessionMode(activeSessionMode, { persist: false, rerender: false });
    renderBiasCompassView();
    renderDealingLadderView();
    setActivePoiTab(activePoiTab, false);
    startClock();
    syncEntryAlarmButtons();
    syncAdaptiveAlarmButton();
    renderMappingHistory();
    refreshMacroBridgeFromApi(false);
    if (window.amyfxLastContext) {
      updateAll(window.amyfxLastContext);
    } else {
      renderAdaptivePlaybookDeck({});
      renderAdaptiveAuditPanel({});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
