import { analyzeLiquidityMap, checkEntry } from '../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js';
import { monitor } from '../../app/src/main/assets/apps/mapping/js/ict-workspace/map-screen.js';
import { normalizeBars } from '../../app/src/main/assets/apps/mapping/js/ict-workspace/adaptive-playbook-engine.js';
import { money } from '../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js';
import { CHANNELS } from './fcm-sender.mjs';

const MAPPING_URL = 'https://appassets.androidplatform.net/assets/apps/mapping/index.html#Dashboard';
const fmt = n => (Number.isFinite(Number(n)) ? Number(n).toFixed(2) : '—');

export function sanitizeAlarms(rawAlerts, max = 128) {
  if (!Array.isArray(rawAlerts)) return [];
  const out = [];
  const seen = new Set();
  for (const row of rawAlerts) {
    if (!row || typeof row !== 'object') continue;
    const id = String(row.id || '').trim().slice(0, 80);
    const targetPrice = Number(row.targetPrice);
    const direction = row.direction === 'CROSS_BELOW' ? 'CROSS_BELOW' : 'CROSS_ABOVE';
    const status = row.status === 'TRIGGERED' ? 'TRIGGERED' : 'ACTIVE';
    const createdAt = Number(row.createdAt) || 0;
    if (!id || seen.has(id) || !Number.isFinite(targetPrice) || targetPrice <= 0) continue;
    seen.add(id);
    out.push({
      id,
      targetPrice: money(targetPrice),
      direction,
      status,
      createdPrice: Number.isFinite(Number(row.createdPrice)) && Number(row.createdPrice) > 0 ? money(Number(row.createdPrice)) : null,
      lastCheckedPrice: Number.isFinite(Number(row.lastCheckedPrice)) && Number(row.lastCheckedPrice) > 0 ? money(Number(row.lastCheckedPrice)) : null,
      createdAt,
      triggeredAt: Number(row.triggeredAt) || null,
      sampleAt: Number(row.sampleAt) || createdAt,
      note: String(row.note || '').trim().slice(0, 80)
    });
    if (out.length >= max) break;
  }
  return out;
}

export function mergeAlarmsPreserveTriggered(existing, incoming) {
  const prevById = new Map((existing || []).map(a => [a.id, a]));
  return sanitizeAlarms(incoming).map(item => {
    const prev = prevById.get(item.id);
    // Keep server-side triggered state if same creation/target/direction so edits & resets re-arm cleanly
    if (
      prev &&
      prev.createdAt === item.createdAt &&
      prev.targetPrice === item.targetPrice &&
      prev.direction === item.direction
    ) {
      if (prev.status === 'TRIGGERED') return { ...prev, note: item.note || prev.note };
      return {
        ...item,
        sampleAt: Math.max(prev.sampleAt || 0, item.sampleAt || 0),
        lastCheckedPrice: prev.lastCheckedPrice ?? item.lastCheckedPrice
      };
    }
    return item;
  });
}

export function formatSetupNotification(eventKind, map, previousSetup = null) {
  const d = map?.decision || {};
  const plan = map?.plan || map?.executionPlan || {};
  const side = String(plan.side || previousSetup?.side || map?.bias || '').toUpperCase();
  const isBuy = side === 'BUY';
  const entry = Number(plan.fillPrice ?? plan.entry ?? previousSetup?.entry);
  const sl = Number(plan.sl ?? previousSetup?.sl);
  const tp1 = Number(plan.tp1 ?? plan.swingTp ?? previousSetup?.tp1);
  const tp2 = Number(plan.tp2 ?? plan.maxRunnerPrice ?? previousSetup?.tp2);
  const rr = Number(plan.rr ?? previousSetup?.rr);
  const id = String(d.id || previousSetup?.id || '');

  if (eventKind === 'ENTRY_READY') {
    if (!['BUY', 'SELL'].includes(side) || !(entry > 0 && sl > 0 && tp1 > 0)) return null;
    const lines = [
      `Entry ${fmt(entry)} | SL ${fmt(sl)}`,
      `TP1 ${fmt(tp1)}${tp2 > 0 ? ` | TP2 ${fmt(tp2)}` : ''}`
    ];
    if (Number.isFinite(rr) && rr > 0) lines.push(`RR ${fmt(rr)}R net`);
    return {
      eventId: `setup:${id}:ENTRY_READY`,
      channelId: CHANNELS.SETUP,
      notificationType: 'mapping_setup',
      code: 'ENTRY_READY',
      title: `${isBuy ? '🟢' : '🔴'} SETUP ${side} XAU/USD`,
      body: lines.join('\n'),
      ttlSeconds: 300,
      expiresAt: Number(d.expiresAt) || Date.now() + 300_000,
      route: 'Dashboard',
      targetUrl: MAPPING_URL,
      tag: `setup_${id}`,
      extraData: { setup_id: id, setup_code: 'ENTRY_READY', side, entry: fmt(entry), sl: fmt(sl), tp1: fmt(tp1), tp2: tp2 > 0 ? fmt(tp2) : '' }
    };
  }

  if (eventKind === 'WAIT_RETRACEMENT') {
    if (!['BUY', 'SELL'].includes(side) || !(entry > 0 && sl > 0 && tp1 > 0)) return null;
    const method = String(plan.method || 'retracement');
    return {
      eventId: `setup:${id}:WAIT_RETRACEMENT`,
      channelId: CHANNELS.SETUP,
      notificationType: 'mapping_setup',
      code: 'WAIT_RETRACEMENT',
      title: `⏳ M5 ${side} · Tunggu Retracement`,
      body: `Konfirmasi M5 valid. Menunggu ${method} ${fmt(entry)}\nSL ${fmt(sl)} | TP1 ${fmt(tp1)}`,
      ttlSeconds: 300,
      expiresAt: Number(d.expiresAt) || Date.now() + 300_000,
      route: 'Dashboard',
      targetUrl: MAPPING_URL,
      tag: `setup_${id}`,
      extraData: { setup_id: id, setup_code: 'WAIT_RETRACEMENT', side, entry: fmt(entry), sl: fmt(sl), tp1: fmt(tp1), tp2: tp2 > 0 ? fmt(tp2) : '' }
    };
  }

  if (eventKind === 'INVALIDATED' || eventKind === 'MISSED') {
    const label = ['BUY', 'SELL'].includes(side) ? `${side} ` : '';
    const detail = eventKind === 'MISSED'
      ? 'Harga sudah terlewat. Jangan kejar entry.'
      : 'Setup sebelumnya tidak lagi valid. Tunggu struktur baru.';
    return {
      eventId: `setup:${id}:${eventKind}`,
      channelId: CHANNELS.SETUP,
      notificationType: 'mapping_setup',
      code: eventKind,
      title: `⚠️ SETUP ${label}${eventKind === 'MISSED' ? 'TERLEWAT' : 'BATAL'}`,
      body: detail,
      ttlSeconds: 300,
      expiresAt: Date.now() + 300_000,
      route: 'Dashboard',
      targetUrl: MAPPING_URL,
      tag: `setup_${id}`,
      extraData: { setup_id: id, setup_code: eventKind, side }
    };
  }

  return null;
}

export function formatAlarmNotification(alarm, price) {
  const isCustomNote = alarm.note && alarm.note !== 'Alarm Target Harga';
  const dirLabel = alarm.direction === 'CROSS_BELOW' ? 'turun menyentuh' : 'naik menyentuh';
  return {
    eventId: `alarm:${alarm.id}:${alarm.createdAt}:${fmt(alarm.targetPrice)}:${alarm.direction}`,
    channelId: CHANNELS.ALARM,
    notificationType: 'price_alarm',
    title: '🔔 ALARM HARGA XAU/USD',
    body: `Harga telah ${dirLabel} ${fmt(alarm.targetPrice)} (live ${fmt(price)}).${isCustomNote ? ` · ${alarm.note}` : ''}`,
    ttlSeconds: 600,
    expiresAt: Date.now() + 600_000,
    route: 'Dashboard',
    targetUrl: MAPPING_URL,
    tag: `alarm_${alarm.id}`,
    extraData: {
      alarm_id: alarm.id,
      alarm_created_at: String(alarm.createdAt || 0),
      alarm_price: fmt(price),
      alarm_target: fmt(alarm.targetPrice),
      alarm_direction: alarm.direction
    }
  };
}

export function formatPositionNotification(position, event) {
  const side = position.side || '';
  const price = Number(event.price);
  const id = String(position.id || position.opened || 'pos');
  const bePrice = money(position.entry + (side === 'BUY' ? 1 : -1) * (position.cost || 0));

  switch (event.code) {
    case 'TP1_HIT':
      return {
        eventId: `pos:${id}:TP1_HIT:${fmt(price)}`,
        channelId: CHANNELS.POSITION,
        notificationType: 'position_update',
        title: '🎯 TP1 TERCAPAI',
        body: position.tp2
          ? `Partial close 50% di ${fmt(price)}.\nPindahkan SL ke BE sesuai biaya (${fmt(bePrice)}).`
          : `TP1 tercapai di ${fmt(price)}. Tutup 100% posisi ${side}.`,
        ttlSeconds: 900,
        expiresAt: Date.now() + 900_000,
        route: 'Dashboard',
        targetUrl: MAPPING_URL,
        tag: `pos_${id}_tp1`
      };
    case 'BREAKEVEN':
      return {
        eventId: `pos:${id}:BREAKEVEN:${fmt(price)}`,
        channelId: CHANNELS.POSITION,
        notificationType: 'position_update',
        title: '🔒 BREAK EVEN AKTIF',
        body: `Pindahkan SL ${side} ke ${fmt(price)} (sudah memperhitungkan biaya).`,
        ttlSeconds: 900,
        expiresAt: Date.now() + 900_000,
        route: 'Dashboard',
        targetUrl: MAPPING_URL,
        tag: `pos_${id}_be`
      };
    case 'TRAILING':
      return {
        eventId: `pos:${id}:TRAILING:${fmt(price)}`,
        channelId: CHANNELS.POSITION,
        notificationType: 'position_update',
        title: '🛡️ TRAILING SL DIPERBARUI',
        body: `Struktur M5 baru. Geser SL ${side} ke ${fmt(price)}.`,
        ttlSeconds: 900,
        expiresAt: Date.now() + 900_000,
        route: 'Dashboard',
        targetUrl: MAPPING_URL,
        tag: `pos_${id}_trail_${fmt(price)}`
      };
    case 'TP2_HIT':
      return {
        eventId: `pos:${id}:TP2_HIT:${fmt(price)}`,
        channelId: CHANNELS.POSITION,
        notificationType: 'position_update',
        title: '🏆 TP2 TERCAPAI',
        body: `Target akhir ${side} tercapai di ${fmt(price)}. Posisi selesai.`,
        ttlSeconds: 900,
        expiresAt: Date.now() + 900_000,
        route: 'Dashboard',
        targetUrl: MAPPING_URL,
        tag: `pos_${id}_tp2`
      };
    case 'SL_HIT':
      return {
        eventId: `pos:${id}:SL_HIT:${fmt(price)}`,
        channelId: CHANNELS.POSITION,
        notificationType: 'position_update',
        title: '🛑 SL TERSENTUH',
        body: `Posisi ${side} ditutup di ${fmt(price)}. Catat di jurnal & jaga disiplin.`,
        ttlSeconds: 900,
        expiresAt: Date.now() + 900_000,
        route: 'Dashboard',
        targetUrl: MAPPING_URL,
        tag: `pos_${id}_sl`
      };
    default:
      return null;
  }
}

export function evaluateDeviceAlerts({
  device,
  inputs,
  livePrice,
  recentPriceBars = [],
  nowMs = Date.now(),
  marketOpen = true,
  isStale = false
}) {
  const notifications = [];
  const nextDevice = structuredClone(device);
  const alerts = sanitizeAlarms(nextDevice.alerts);
  let alertsChanged = false;

  // Never emit any trading setup, position update, or stale alarm when market is closed or data is stale.
  if (!marketOpen || isStale || !Number.isFinite(livePrice) || livePrice <= 0) {
    return { notifications, nextDevice, changed: false, skippedReason: !marketOpen ? 'MARKET_CLOSED' : 'STALE_DATA' };
  }

  // 1. Evaluate custom price alarms (CROSS_ABOVE / CROSS_BELOW) strictly against post-creation samples.
  const samples = [];
  for (const bar of recentPriceBars) {
    const tMs = Number(bar.tMs ?? (bar.open_time ? bar.open_time * 1000 : 0));
    const close = Number(bar.c ?? bar.close);
    const high = Number(bar.h ?? bar.high ?? close);
    const low = Number(bar.l ?? bar.low ?? close);
    if (tMs > 0 && tMs <= nowMs + 5000 && nowMs - tMs <= 900_000 && close > 0) {
      samples.push({ tMs, close, high, low });
    }
  }
  samples.push({ tMs: nowMs, close: livePrice, high: livePrice, low: livePrice });
  samples.sort((a, b) => a.tMs - b.tMs);

  for (const alarm of alerts) {
    if (alarm.status !== 'ACTIVE') continue;
    let prev = alarm.lastCheckedPrice ?? alarm.createdPrice ?? null;
    for (const sample of samples) {
      if (sample.tMs < (alarm.createdAt || 0) || sample.tMs < (alarm.sampleAt || 0)) continue;
      if (prev === null) prev = sample.close;
      const crossed = alarm.direction === 'CROSS_BELOW'
        ? prev > alarm.targetPrice && sample.low <= alarm.targetPrice
        : prev < alarm.targetPrice && sample.high >= alarm.targetPrice;
      alarm.sampleAt = Math.max(alarm.sampleAt || 0, sample.tMs);
      alarm.lastCheckedPrice = sample.close;
      alertsChanged = true;
      prev = sample.close;
      if (crossed) {
        alarm.status = 'TRIGGERED';
        alarm.triggeredAt = nowMs;
        notifications.push(formatAlarmNotification(alarm, sample.close));
        break;
      }
    }
  }
  if (alertsChanged) nextDevice.alerts = alerts;

  // 2. Evaluate tracked open position (TP1, partial close, BE, trailing, TP2, SL) via canonical monitor().
  let positionChanged = false;
  if (nextDevice.position && nextDevice.position.remaining > 0 && !inputs.degraded) {
    const bars = normalizeBars(inputs.m5Candles || [], { nowMs, closedOnly: true, periodSec: 300 });
    const quote = { t: nowMs / 1000, o: livePrice, h: livePrice, l: livePrice, c: livePrice };
    const prevPos = nextDevice.position;
    const nextPos = monitor(prevPos, bars, quote);
    for (const ev of nextPos.events || []) {
      // Skip duplicate BREAKEVEN push when TP1 already carries the BE instruction in the same bar.
      if (ev.code === 'BREAKEVEN' && nextPos.events.some(e => e.code === 'TP1_HIT')) continue;
      const msg = formatPositionNotification(prevPos, ev);
      if (msg && nowMs - ev.time * 1000 <= 900_000) notifications.push(msg);
    }
    const cleaned = { ...nextPos };
    delete cleaned.events;
    nextDevice.position = cleaned.remaining > 0 ? cleaned : null;
    if (cleaned.remaining <= 0) {
      nextDevice.lastExit = { code: cleaned.status, price: cleaned.exit, time: cleaned.closed, side: cleaned.side };
    }
    positionChanged = true;
  }

  // 3. Evaluate canonical Mapping liquidity setups using device's exact cost, dailyGuard, and news gate.
  let setupChanged = false;
  const cost = Number.isFinite(Number(nextDevice.cost)) && Number(nextDevice.cost) >= 0 ? Number(nextDevice.cost) : 0.35;
  const dailyGuard = nextDevice.dailyGuard || 'OK';
  const prevActive = nextDevice.activeSetup || null;
  const prevPending = nextDevice.pendingSetup || null;

  const map = analyzeLiquidityMap({
    ...inputs,
    livePrice,
    nowMs,
    cost,
    dailyGuard,
    pending: prevPending
  });
  const d = map.decision;

  // Check if a previously notified setup became INVALIDATED or MISSED
  if (prevActive && !['INVALIDATED', 'MISSED', 'CONSUMED'].includes(prevActive.lastCode)) {
    let terminalCode = null;
    if (d.id === prevActive.id && ['INVALIDATED', 'MISSED'].includes(d.code)) {
      terminalCode = d.code;
    } else if (prevActive.plan && inputs.m5Candles?.length) {
      const m5Bars = normalizeBars(inputs.m5Candles, { nowMs, closedOnly: true, periodSec: 300 });
      const check = checkEntry(
        { ...prevActive.plan, zone: prevActive.plan.zone },
        livePrice,
        m5Bars,
        map.range,
        map.bias,
        cost
      );
      if (['INVALIDATED', 'MISSED'].includes(check.code)) terminalCode = check.code;
    }
    if (terminalCode) {
      const msg = formatSetupNotification(terminalCode, { ...map, decision: { ...d, id: prevActive.id } }, prevActive);
      if (msg) notifications.push(msg);
      nextDevice.activeSetup = null;
      nextDevice.pendingSetup = null;
      setupChanged = true;
    }
  }

  const setupBlocked = Boolean(nextDevice.position) || ['LOCKED', 'HARD_STOP'].includes(dailyGuard);
  if (d.fresh && d.news === 'SAFE' && !setupBlocked) {
    if (d.code === 'WAIT_RETRACEMENT' && map.plan) {
      if (prevActive?.id !== d.id || prevActive?.lastCode !== 'WAIT_RETRACEMENT') {
        const msg = formatSetupNotification('WAIT_RETRACEMENT', map);
        if (msg) notifications.push(msg);
        nextDevice.activeSetup = {
          id: d.id,
          side: map.plan.side,
          entry: map.plan.entry,
          sl: map.plan.sl,
          tp1: map.plan.tp1,
          tp2: map.plan.tp2,
          rr: map.plan.rr,
          lastCode: 'WAIT_RETRACEMENT',
          plan: map.plan,
          updatedAt: nowMs
        };
        nextDevice.pendingSetup = map.plan;
        setupChanged = true;
      }
    } else if (d.code === 'ENTRY_READY' && d.confirmed && map.plan) {
      if (prevActive?.id !== d.id || prevActive?.lastCode !== 'ENTRY_READY') {
        const msg = formatSetupNotification('ENTRY_READY', map);
        if (msg) notifications.push(msg);
        nextDevice.activeSetup = {
          id: d.id,
          side: map.plan.side,
          entry: map.plan.fillPrice ?? map.plan.entry,
          sl: map.plan.sl,
          tp1: map.plan.tp1,
          tp2: map.plan.tp2,
          rr: map.plan.rr,
          lastCode: 'ENTRY_READY',
          plan: map.plan,
          updatedAt: nowMs
        };
        nextDevice.pendingSetup = null;
        setupChanged = true;
      }
    } else if (nextDevice.pendingSetup && !['WAIT_RETRACEMENT', 'ENTRY_READY'].includes(d.code)) {
      nextDevice.pendingSetup = null;
      setupChanged = true;
    }
  }

  return {
    notifications: notifications.filter(Boolean),
    nextDevice,
    changed: alertsChanged || positionChanged || setupChanged,
    decision: d
  };
}
