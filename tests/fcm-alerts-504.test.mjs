import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  buildFcmMessage,
  sendFcmNotification,
  CHANNELS
} from '../lib/fcm/fcm-sender.mjs';
import {
  createMemoryStore,
  deviceKeyFor,
  hashSecret
} from '../lib/fcm/device-store.mjs';
import {
  evaluateDeviceAlerts,
  formatSetupNotification,
  formatAlarmNotification,
  formatPositionNotification,
  mergeAlarmsPreserveTriggered
} from '../lib/fcm/alert-evaluator.mjs';
import {
  handleFcmRegister,
  handleAlertSync,
  handleFcmTest,
  handleAlertCron
} from '../lib/fcm/handlers.mjs';
import { openPosition } from '../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js';
import { scene } from '../app/src/main/assets/apps/academy/belajar/lab/engine.js';

function mockRes() {
  const out = { statusCode: 200, headers: {}, body: null };
  return {
    out,
    setHeader(k, v) { out.headers[k] = v; },
    status(code) { out.statusCode = code; return this; },
    json(data) { out.body = data; return this; },
    end() { return this; }
  };
}

const VALID_TOKEN = 'a'.repeat(64);
const OTHER_TOKEN = 'b'.repeat(64);
const DEVICE_ID = 'com.amyelitesuite.learningpreview:device12345';
const FCM_TOKEN = 'fcm_token_sample_1234567890_abcdefghijklmnopqrstuvwxyz';
const FCM_TOKEN_NEW = 'fcm_token_rotated_1234567890_abcdefghijklmnopqrstuvwxyz';
const CRON_SECRET = 'cron_secret_test_value_1234567890';

test('1 & 2. Setup BUY and SELL valid formatting matches canonical Mapping output', () => {
  for (const [idx, expectedSide, icon] of [[0, 'BUY', '🟢'], [1, 'SELL', '🔴']]) {
    const { map } = scene(idx);
    const plan = { ...map.plan, fillPrice: map.plan.entry, rr: 2.15 };
    const notice = formatSetupNotification('ENTRY_READY', { ...map, plan, decision: { ...map.decision, expiresAt: Date.now() + 300_000 } });
    assert.ok(notice);
    assert.equal(notice.channelId, CHANNELS.SETUP);
    assert.equal(notice.title, `${icon} SETUP ${expectedSide} XAU/USD`);
    assert.match(notice.body, /Entry \d+\.\d{2} \| SL \d+\.\d{2}/);
    assert.match(notice.body, /TP1 \d+\.\d{2}/);
    assert.match(notice.body, /RR 2\.15R net/);
  }
});

test('3. Setup waiting for retracement formats cleanly with method and entry', () => {
  const { map } = scene(0);
  const plan = { ...map.plan, method: '50% body' };
  const notice = formatSetupNotification('WAIT_RETRACEMENT', { ...map, plan });
  assert.ok(notice);
  assert.equal(notice.code, 'WAIT_RETRACEMENT');
  assert.match(notice.title, /Tunggu Retracement/);
  assert.match(notice.body, /50% body/);
  assert.match(notice.eventId, /:WAIT_RETRACEMENT$/);
});

test('4. Setup invalidation and missed transitions emit cancellation alerts', () => {
  const { map } = scene(1);
  const prev = { id: 'L2L_SELL_123', side: 'SELL', entry: map.plan.entry, sl: map.plan.sl, tp1: map.plan.tp1 };
  const inv = formatSetupNotification('INVALIDATED', { decision: { id: 'L2L_SELL_123' } }, prev);
  assert.equal(inv.code, 'INVALIDATED');
  assert.match(inv.title, /SETUP SELL BATAL/);
  const missed = formatSetupNotification('MISSED', { decision: { id: 'L2L_SELL_123' } }, prev);
  assert.equal(missed.code, 'MISSED');
  assert.match(missed.title, /SETUP SELL TERLEWAT/);
});

test('5, 6, 7, 8. Price alarms CROSS_ABOVE, CROSS_BELOW, edit re-arm, and delete suppression', () => {
  const now = Date.now();
  const baseDevice = {
    cost: 0.35,
    dailyGuard: 'OK',
    alerts: [
      { id: 'up1', targetPrice: 2415, direction: 'CROSS_ABOVE', status: 'ACTIVE', createdPrice: 2410, lastCheckedPrice: 2410, createdAt: now - 60_000, sampleAt: now - 60_000, note: 'Breakout' },
      { id: 'dn1', targetPrice: 2405, direction: 'CROSS_BELOW', status: 'ACTIVE', createdPrice: 2410, lastCheckedPrice: 2410, createdAt: now - 60_000, sampleAt: now - 60_000, note: 'Support' },
      { id: 'old1', targetPrice: 2412, direction: 'CROSS_ABOVE', status: 'TRIGGERED', createdPrice: 2410, lastCheckedPrice: 2413, createdAt: now - 60_000, sampleAt: now - 30_000, note: 'Lama' }
    ]
  };

  // Upward crossing triggers up1 only
  const r1 = evaluateDeviceAlerts({
    device: baseDevice,
    inputs: { h1Candles: [], m15Candles: [], m5Candles: [], degraded: true },
    livePrice: 2415.20, quoteAt: now,
    nowMs: now,
    marketOpen: true,
    isStale: false
  });
  assert.equal(r1.notifications.length, 1);
  assert.equal(r1.notifications[0].extraData.alarm_id, 'up1');
  assert.equal(r1.notifications[0].channelId, CHANNELS.ALARM);
  assert.match(r1.notifications[0].body, /naik menyentuh 2415\.00/);

  // Downward crossing triggers dn1 only
  const r2 = evaluateDeviceAlerts({
    device: baseDevice,
    inputs: { h1Candles: [], m15Candles: [], m5Candles: [], degraded: true },
    livePrice: 2404.80, quoteAt: now,
    nowMs: now,
    marketOpen: true,
    isStale: false
  });
  assert.equal(r2.notifications.length, 1);
  assert.equal(r2.notifications[0].extraData.alarm_id, 'dn1');
  assert.match(r2.notifications[0].body, /turun menyentuh 2405\.00/);

  // Edit re-arms previously triggered alarm; deleting removes it from alerts
  const edited = mergeAlarmsPreserveTriggered(baseDevice.alerts, [
    { id: 'old1', targetPrice: 2420, direction: 'CROSS_ABOVE', status: 'ACTIVE', createdPrice: 2415, createdAt: now, note: 'Edited' }
  ]);
  assert.equal(edited.length, 1);
  assert.equal(edited[0].status, 'ACTIVE');
  assert.equal(edited[0].targetPrice, 2420);
  assert.equal(edited[0].note, 'Edited');

  const deleted = evaluateDeviceAlerts({
    device: { ...baseDevice, alerts: [] },
    inputs: { h1Candles: [], m15Candles: [], m5Candles: [], degraded: true },
    livePrice: 2425,
    nowMs: now + 1000,
    marketOpen: true,
    isStale: false
  });
  assert.equal(deleted.notifications.length, 0);
});

test('9 & 10. Position lifecycle notifications (TP1 partial close + BE, trailing, TP2, SL)', () => {
  const pos = openPosition({
    id: 'L2L_BUY_999',
    side: 'BUY',
    entry: 2416.80,
    sl: 2415.10,
    tp1: 2420.50,
    tp2: 2430.00,
    cost: 0.35
  }, 1_700_000_000);

  const tp1 = formatPositionNotification(pos, { code: 'TP1_HIT', price: 2420.50, time: 1_700_000_300 });
  assert.equal(tp1.channelId, CHANNELS.POSITION);
  assert.equal(tp1.title, '🎯 TP1 TERCAPAI');
  assert.match(tp1.body, /Partial close 50%/);
  assert.match(tp1.body, /2417\.15/);

  const trail = formatPositionNotification(pos, { code: 'TRAILING', price: 2418.20, time: 1_700_000_600 });
  assert.match(trail.title, /TRAILING SL/);

  const tp2 = formatPositionNotification(pos, { code: 'TP2_HIT', price: 2430.00, time: 1_700_000_900 });
  assert.match(tp2.title, /TP2 TERCAPAI/);

  const sl = formatPositionNotification(pos, { code: 'SL_HIT', price: 2415.10, time: 1_700_001_200 });
  assert.match(sl.title, /SL TERSENTUH/);
});

test('11. FCM sender builds high-priority payload, retries transient errors, and flags invalid tokens', async () => {
  const msg = buildFcmMessage({
    token: FCM_TOKEN,
    title: '🟢 SETUP BUY XAU/USD',
    body: 'Entry 2416.80 | SL 2415.10',
    channelId: CHANNELS.SETUP,
    ttlSeconds: 300,
    data: { notification_type: 'mapping_setup', event_id: 'e1' }
  });
  assert.equal(msg.message.android.priority, 'HIGH');
  assert.equal(msg.message.android.ttl, '300s');
  assert.equal(msg.message.android.notification.channel_id, CHANNELS.SETUP);
  assert.equal(msg.message.android.notification.icon, 'ic_stat_amy_fx');

  // Transient 503 then success
  let calls = 0;
  const retryResult = await sendFcmNotification({
    token: FCM_TOKEN,
    title: 'Test',
    body: 'Retry',
    retryBaseMs: 1
  }, {
    getAccessTokenFn: async () => ({ accessToken: 'tok', projectId: 'amy-e6ea0' }),
    sleepFn: async () => {},
    fetchImpl: async () => {
      calls += 1;
      if (calls === 1) return { ok: false, status: 503, json: async () => ({ error: { status: 'UNAVAILABLE' } }) };
      return { ok: true, status: 200, json: async () => ({ name: 'projects/amy-e6ea0/messages/123' }) };
    }
  });
  assert.equal(retryResult.ok, true);
  assert.equal(retryResult.attempts, 2);

  // Unregistered token -> invalidToken: true (no retry)
  let invalidCalls = 0;
  const invalidResult = await sendFcmNotification({
    token: FCM_TOKEN,
    title: 'Test',
    body: 'Dead token'
  }, {
    getAccessTokenFn: async () => ({ accessToken: 'tok', projectId: 'amy-e6ea0' }),
    sleepFn: async () => {},
    fetchImpl: async () => {
      invalidCalls += 1;
      return {
        ok: false,
        status: 404,
        json: async () => ({ error: { details: [{ errorCode: 'UNREGISTERED' }] } })
      };
    }
  });
  assert.equal(invalidResult.ok, false);
  assert.equal(invalidResult.invalidToken, true);
  assert.equal(invalidCalls, 1);
});

test('12, 13, 14, 15, 16. Handlers enforce auth, token rotation, dedup, market closed, stale data, and device-only test', async () => {
  const store = createMemoryStore();
  const env = { ALERT_CRON_SECRET: CRON_SECRET };

  // Register device
  const reg1 = mockRes();
  await handleFcmRegister({
    method: 'POST',
    headers: { 'x-amy-device-token': VALID_TOKEN },
    body: { deviceId: DEVICE_ID, fcmToken: FCM_TOKEN, appVersion: '2.0.0-pro.504', cost: 0.35 }
  }, reg1, { store, env });
  assert.equal(reg1.out.statusCode, 200);
  assert.equal(reg1.out.body.configured, true);

  // Reject wrong device secret on token rotation
  const badRot = mockRes();
  await handleFcmRegister({
    method: 'POST',
    headers: { 'x-amy-device-token': OTHER_TOKEN },
    body: { deviceId: DEVICE_ID, fcmToken: FCM_TOKEN_NEW }
  }, badRot, { store, env });
  assert.equal(badRot.out.statusCode, 403);

  // Rotate FCM token with valid secret
  const goodRot = mockRes();
  await handleFcmRegister({
    method: 'POST',
    headers: { 'x-amy-device-token': VALID_TOKEN },
    body: { deviceId: DEVICE_ID, fcmToken: FCM_TOKEN_NEW, appVersion: '2.0.0-pro.504' }
  }, goodRot, { store, env });
  assert.equal(goodRot.out.statusCode, 200);
  const storedDevice = await store.getDevice(deviceKeyFor(DEVICE_ID));
  assert.equal(storedDevice.fcmToken, FCM_TOKEN_NEW);
  assert.equal(storedDevice.tokenHash, hashSecret(VALID_TOKEN));

  // Sync alarms authoritatively
  const syncRes = mockRes();
  const createdAt = Date.now() - 10_000;
  await handleAlertSync({
    method: 'POST',
    headers: { 'x-amy-device-token': VALID_TOKEN },
    body: {
      deviceId: DEVICE_ID,
      authoritative: true,
      alerts: [{ id: 'a1', targetPrice: 2415, direction: 'CROSS_ABOVE', status: 'ACTIVE', createdPrice: 2410, lastCheckedPrice: 2410, createdAt }]
    }
  }, syncRes, { store, env });
  assert.equal(syncRes.out.statusCode, 200);
  assert.equal(syncRes.out.body.activeAlerts, 1);

  // Cron rejects missing/invalid secret
  const noAuth = mockRes();
  await handleAlertCron({ method: 'POST', headers: {} }, noAuth, { store, env, loadMarketSnapshot: async () => ({}) });
  assert.equal(noAuth.out.statusCode, 401);

  // Market closed skips sending
  const closedRes = mockRes();
  await handleAlertCron({
    method: 'POST',
    headers: { authorization: `Bearer ${CRON_SECRET}` }
  }, closedRes, {
    store,
    env,
    sendFn: async () => assert.fail('Must not send when market closed'),
    loadMarketSnapshot: async () => ({ marketOpen: false, isStale: false, nowMs: Date.now(), inputs: {}, livePrice: 2420 })
  });
  assert.equal(closedRes.out.body.reason, 'MARKET_CLOSED');
  assert.equal(closedRes.out.body.sent, 0);

  // Stale data skips sending
  const staleRes = mockRes();
  await handleAlertCron({
    method: 'POST',
    headers: { authorization: `Bearer ${CRON_SECRET}` }
  }, staleRes, {
    store,
    env,
    sendFn: async () => assert.fail('Must not send when data stale'),
    loadMarketSnapshot: async () => ({ marketOpen: true, isStale: true, nowMs: Date.now(), inputs: {}, livePrice: 2420 })
  });
  assert.equal(staleRes.out.body.reason, 'STALE_DATA');

  // Device-only test notification works even during closed market
  const sentTo = [];
  const testRes = mockRes();
  await handleFcmTest({
    method: 'POST',
    headers: { 'x-amy-device-token': VALID_TOKEN },
    body: { deviceId: DEVICE_ID }
  }, testRes, {
    store,
    env,
    sendFn: async opts => {
      sentTo.push(opts.token);
      return { ok: true, messageId: 'msg_test_1', attempts: 1 };
    }
  });
  assert.equal(testRes.out.statusCode, 200);
  assert.deepEqual(sentTo, [FCM_TOKEN_NEW]);

  // Live cron fires alarm ONCE (dedup prevents repeat)
  let cronSends = 0;
  const liveSnapshot = async () => ({
    marketOpen: true,
    isStale: false,
    nowMs: Date.now(),
    livePrice: 2416.00, quoteAt: Date.now(),
    inputs: { h1Candles: [], m15Candles: [], m5Candles: [], degraded: true }
  });
  const okCron1 = mockRes();
  await handleAlertCron({
    method: 'POST',
    headers: { authorization: `Bearer ${CRON_SECRET}` }
  }, okCron1, {
    store,
    env,
    sendFn: async () => { cronSends += 1; return { ok: true, messageId: 'm1', attempts: 1 }; },
    loadMarketSnapshot: liveSnapshot
  });
  assert.equal(okCron1.out.body.sent, 1);

  const okCron2 = mockRes();
  await handleAlertCron({
    method: 'POST',
    headers: { authorization: `Bearer ${CRON_SECRET}` }
  }, okCron2, {
    store,
    env,
    sendFn: async () => { cronSends += 1; return { ok: true, messageId: 'm2', attempts: 1 }; },
    loadMarketSnapshot: liveSnapshot
  });
  assert.equal(okCron2.out.body.sent, 0);
  assert.equal(cronSends, 1);
});

test('17. Android FCM channels, auto-step-down, and updater continuity checks', () => {
  const app = fs.readFileSync('app/src/main/java/com/amyelitesuite/AmyFxApplication.kt', 'utf8');
  const fcm = fs.readFileSync('app/src/main/java/com/amyelitesuite/AmyFirebaseMessagingService.kt', 'utf8');
  const reg = fs.readFileSync('app/src/main/java/com/amyelitesuite/FcmDeviceRegistrar.kt', 'utf8');
  const watch = fs.readFileSync('app/src/main/java/com/amyelitesuite/GoldWatchService.kt', 'utf8');
  const updater = fs.readFileSync('app/src/main/java/com/amyelitesuite/ProUpdateWorker.kt', 'utf8');
  const boot = fs.readFileSync('app/src/main/java/com/amyelitesuite/BootReceiver.kt', 'utf8');

  for (const ch of ['amy_setup_trading_v1', 'amy_position_mgmt_v1', 'amy_pro_updates', 'amy_news_v2', 'amy_learning_reminder_v1']) {
    assert.ok(app.includes(ch), `Missing channel ${ch}`);
  }
  assert.match(fcm, /"mapping_setup" -> handleMappingSetupMessage/);
  assert.match(fcm, /"price_alarm" -> handlePriceAlarmMessage/);
  assert.match(fcm, /"position_update" -> handlePositionUpdateMessage/);
  assert.match(fcm, /"pro_update" -> handleProUpdateMessage/);
  assert.match(fcm, /"fcm_test" -> handleTestMessage/);
  assert.match(reg, /fcm-register/);
  assert.match(reg, /alert-sync/);
  assert.match(reg, /x-amy-device-token/);
  assert.match(watch, /FcmDeviceRegistrar\.isServerPushReady/);
  assert.match(updater, /https:\/\/appassets\.androidplatform\.net\/assets\/index\.html\?checkUpdate=/);
  assert.match(updater, /fun checkOnResume/);
  assert.match(boot, /ProUpdateWorker\.schedule/);
  assert.match(boot, /ProUpdateWorker\.checkSoon/);
});

test('Navigator push never re-arms a used retracement after the quote runs away', () => {
  for (const index of [0, 1]) {
    const { inputs, map } = scene(index);
    const { entry, tp1 } = map.plan;
    const poll = (device, livePrice) => evaluateDeviceAlerts({ device, inputs, nowMs: inputs.nowMs + 1000, livePrice });
    const wait = poll({}, inputs.livePrice);
    assert.deepEqual(wait.notifications.map(n => n.code), ['WAIT_RETRACEMENT']);
    assert.doesNotMatch(wait.notifications[0].body, /SL|TP1/);
    const ready = poll(wait.nextDevice, entry);
    assert.deepEqual(ready.notifications.map(n => n.code), ['ENTRY_READY']);
    assert.ok(ready.nextDevice.pendingSetup.tapped);
    const again = poll(ready.nextDevice, entry);
    assert.deepEqual(again.notifications, []);
    const missed = poll(again.nextDevice, tp1);
    assert.deepEqual(missed.notifications.map(n => n.code), ['MISSED']);
    assert.deepEqual(poll(missed.nextDevice, entry).notifications, []);
    const locked = poll({ ...wait.nextDevice, dailyGuard: 'LOCKED' }, entry);
    assert.deepEqual(locked.notifications, []);
    assert.equal(locked.nextDevice.pendingSetup, null);
    assert.deepEqual(poll({ ...locked.nextDevice, dailyGuard: 'OK' }, entry).notifications, []);
  }
});
