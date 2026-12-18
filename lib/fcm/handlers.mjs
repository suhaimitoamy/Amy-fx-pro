import { isFirebaseConfigured } from './firebase-auth.mjs';
import { CHANNELS, sendFcmNotification } from './fcm-sender.mjs';
import {
  createFirestoreStore,
  deviceKeyFor,
  hashSecret,
  verifyCronSecret,
  verifySecret
} from './device-store.mjs';
import {
  evaluateDeviceAlerts,
  mergeAlarmsPreserveTriggered,
  sanitizeAlarms
} from './alert-evaluator.mjs';

const ALLOWED_PACKAGES = new Set([
  'com.amyelitesuite.learningpreview',
  'com.amyelitesuite'
]);

function readJsonBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'object') return req.body;
  try {
    return JSON.parse(String(req.body));
  } catch (_) {
    return null;
  }
}

function getDeviceTokenHeader(req) {
  return String(req?.headers?.['x-amy-device-token'] || '').trim();
}

function validateDeviceIdentity(deviceId, deviceToken) {
  if (!deviceId || deviceId.length < 8 || deviceId.length > 200) {
    return { ok: false, error: 'invalid_device_id' };
  }
  const pkg = deviceId.split(':')[0];
  if (!ALLOWED_PACKAGES.has(pkg)) {
    return { ok: false, error: 'unsupported_package' };
  }
  if (!/^[a-f0-9]{64}$/i.test(deviceToken)) {
    return { ok: false, error: 'invalid_device_token' };
  }
  return { ok: true, pkg };
}

function jsonReply(res, status, payload) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(payload);
}

export async function handleFcmRegister(req, res, deps = {}) {
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return jsonReply(res, 405, { ok: false, error: 'method_not_allowed' });

  const env = deps.env || process.env;
  if (!isFirebaseConfigured(env) && !deps.store) {
    return jsonReply(res, 503, {
      ok: false,
      configured: false,
      error: 'firebase_not_configured',
      message: 'FIREBASE_SERVICE_ACCOUNT_JSON belum dikonfigurasi di server Vercel.'
    });
  }

  const body = readJsonBody(req);
  if (!body) return jsonReply(res, 400, { ok: false, error: 'invalid_json' });
  const deviceId = String(body.deviceId || '').trim();
  const deviceToken = getDeviceTokenHeader(req);
  const fcmToken = String(body.fcmToken || '').trim();
  const idCheck = validateDeviceIdentity(deviceId, deviceToken);
  if (!idCheck.ok) return jsonReply(res, 401, { ok: false, error: idCheck.error });
  if (body.enabled !== false && (fcmToken.length < 20 || fcmToken.length > 4096)) {
    return jsonReply(res, 400, { ok: false, error: 'invalid_fcm_token' });
  }

  const store = deps.store || createFirestoreStore({ env });
  const key = deviceKeyFor(deviceId);
  const existing = await store.getDevice(key);
  if (existing && !verifySecret(deviceToken, existing.tokenHash)) {
    return jsonReply(res, 403, { ok: false, error: 'device_token_mismatch' });
  }

  const now = Date.now();
  const cost = Number(body.cost);
  const record = {
    ...(existing || {}),
    deviceId,
    appPackage: idCheck.pkg,
    appVersion: String(body.appVersion || existing?.appVersion || '').slice(0, 48),
    tokenHash: existing?.tokenHash || hashSecret(deviceToken),
    fcmToken: body.enabled === false ? '' : fcmToken,
    enabled: body.enabled !== false,
    cost: Number.isFinite(cost) && cost >= 0 && cost <= 20 ? cost : (existing?.cost ?? 0.35),
    dailyGuard: ['OK', 'WARNING', 'LOCKED', 'HARD_STOP'].includes(body.dailyGuard)
      ? body.dailyGuard
      : (existing?.dailyGuard || 'OK'),
    alerts: existing?.alerts || [],
    updatedAt: now,
    lastSeenAt: now,
    lastInvalidReason: null
  };
  await store.putDevice(key, record);
  return jsonReply(res, 200, {
    ok: true,
    configured: true,
    enabled: record.enabled,
    registeredAt: now
  });
}

export async function handleAlertSync(req, res, deps = {}) {
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return jsonReply(res, 405, { ok: false, error: 'method_not_allowed' });

  const env = deps.env || process.env;
  if (!isFirebaseConfigured(env) && !deps.store) {
    return jsonReply(res, 503, { ok: false, configured: false, error: 'firebase_not_configured' });
  }

  const body = readJsonBody(req);
  if (!body) return jsonReply(res, 400, { ok: false, error: 'invalid_json' });
  const deviceId = String(body.deviceId || '').trim();
  const deviceToken = getDeviceTokenHeader(req);
  const idCheck = validateDeviceIdentity(deviceId, deviceToken);
  if (!idCheck.ok) return jsonReply(res, 401, { ok: false, error: idCheck.error });

  const store = deps.store || createFirestoreStore({ env });
  const key = deviceKeyFor(deviceId);
  const existing = await store.getDevice(key);
  if (!existing) return jsonReply(res, 404, { ok: false, error: 'device_not_registered' });
  if (!verifySecret(deviceToken, existing.tokenHash)) {
    return jsonReply(res, 403, { ok: false, error: 'device_token_mismatch' });
  }

  const now = Date.now();
  const next = { ...existing, updatedAt: now, lastSeenAt: now };

  if (Array.isArray(body.alerts)) {
    next.alerts = body.authoritative === true
      ? sanitizeAlarms(body.alerts)
      : mergeAlarmsPreserveTriggered(existing.alerts, body.alerts);
  }
  if (body.cost !== undefined) {
    const cost = Number(body.cost);
    if (Number.isFinite(cost) && cost >= 0 && cost <= 20) next.cost = cost;
  }
  if (['OK', 'WARNING', 'LOCKED', 'HARD_STOP'].includes(body.dailyGuard)) {
    next.dailyGuard = body.dailyGuard;
  }
  if (body.position === null) {
    next.position = null;
  } else if (body.position && typeof body.position === 'object') {
    const p = body.position;
    if (['BUY', 'SELL'].includes(p.side) && Number(p.entry) > 0 && Number(p.sl) > 0 && Number(p.remaining) > 0) {
      next.position = p;
    }
  }
  if (body.pendingSetup === null) {
    next.pendingSetup = null;
  } else if (body.pendingSetup && typeof body.pendingSetup === 'object' && ['BUY', 'SELL'].includes(body.pendingSetup.side)) {
    next.pendingSetup = body.pendingSetup;
  }

  await store.putDevice(key, next);
  return jsonReply(res, 200, {
    ok: true,
    configured: true,
    activeAlerts: (next.alerts || []).filter(a => a.status === 'ACTIVE').length,
    triggeredAlerts: (next.alerts || []).filter(a => a.status === 'TRIGGERED').map(a => ({
      id: a.id,
      createdAt: a.createdAt,
      triggeredAt: a.triggeredAt,
      lastCheckedPrice: a.lastCheckedPrice
    })),
    updatedAt: now
  });
}

export async function handleFcmTest(req, res, deps = {}) {
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return jsonReply(res, 405, { ok: false, error: 'method_not_allowed' });

  const env = deps.env || process.env;
  if (!isFirebaseConfigured(env) && !deps.sendFn) {
    return jsonReply(res, 503, { ok: false, configured: false, error: 'firebase_not_configured' });
  }

  const body = readJsonBody(req);
  if (!body) return jsonReply(res, 400, { ok: false, error: 'invalid_json' });
  const deviceId = String(body.deviceId || '').trim();
  const deviceToken = getDeviceTokenHeader(req);
  const idCheck = validateDeviceIdentity(deviceId, deviceToken);
  if (!idCheck.ok) return jsonReply(res, 401, { ok: false, error: idCheck.error });

  const store = deps.store || createFirestoreStore({ env });
  const key = deviceKeyFor(deviceId);
  const existing = await store.getDevice(key);
  if (!existing || !existing.enabled || !existing.fcmToken) {
    return jsonReply(res, 404, { ok: false, error: 'device_not_registered' });
  }
  if (!verifySecret(deviceToken, existing.tokenHash)) {
    return jsonReply(res, 403, { ok: false, error: 'device_token_mismatch' });
  }

  const sendFn = deps.sendFn || sendFcmNotification;
  const eventId = `test:${key}:${Math.floor(Date.now() / 10_000)}`;
  const sendResult = await sendFn({
    token: existing.fcmToken,
    title: '🔔 Tes Push Firebase Amy FX Pro',
    body: 'Koneksi server Vercel → Firebase Cloud Messaging aktif untuk perangkat ini.',
    channelId: CHANNELS.ALARM,
    ttlSeconds: 120,
    tag: eventId,
    data: { notification_type: 'fcm_test', event_id: eventId, is_test: 'true' }
  }, { env });

  if (sendResult.invalidToken) {
    await store.putDevice(key, { ...existing, enabled: false, fcmToken: '', lastInvalidReason: sendResult.errorCode, updatedAt: Date.now() });
    return jsonReply(res, 410, { ok: false, error: 'fcm_token_invalid', code: sendResult.errorCode });
  }
  return jsonReply(res, sendResult.ok ? 200 : 502, {
    ok: sendResult.ok,
    messageId: sendResult.messageId || null,
    errorCode: sendResult.errorCode || null,
    attempts: sendResult.attempts
  });
}

export async function handleAlertCron(req, res, deps = {}) {
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST' && req.method !== 'GET') {
    return jsonReply(res, 405, { ok: false, error: 'method_not_allowed' });
  }

  const env = deps.env || process.env;
  const auth = verifyCronSecret(req, env);
  if (!auth.ok) return jsonReply(res, auth.status, { ok: false, error: auth.error });

  if (!isFirebaseConfigured(env) && !deps.store) {
    return jsonReply(res, 503, { ok: false, configured: false, error: 'firebase_not_configured' });
  }

  const loadMarket = deps.loadMarketSnapshot;
  if (typeof loadMarket !== 'function') {
    return jsonReply(res, 500, { ok: false, error: 'market_loader_missing' });
  }

  const snapshot = await loadMarket();
  const store = deps.store || createFirestoreStore({ env });
  const sendFn = deps.sendFn || sendFcmNotification;
  const nowMs = snapshot.nowMs || Date.now();

  if (!snapshot.marketOpen || snapshot.isStale) {
    return jsonReply(res, 200, {
      ok: true,
      skipped: true,
      reason: !snapshot.marketOpen ? 'MARKET_CLOSED' : 'STALE_DATA',
      devicesChecked: 0,
      sent: 0
    });
  }

  const devices = await store.listEnabledDevices(200);
  let sent = 0;
  let failed = 0;
  let disabled = 0;
  let deduped = 0;

  for (const device of devices) {
    const evalResult = evaluateDeviceAlerts({
      device,
      inputs: snapshot.inputs,
      livePrice: snapshot.livePrice,
      recentPriceBars: snapshot.recentPriceBars || [],
      nowMs,
      marketOpen: snapshot.marketOpen,
      isStale: snapshot.isStale
    });

    let hadTransientFailure = false;
    let tokenDisabled = false;
    for (const notice of evalResult.notifications) {
      const eventKey = `${device.key}:${notice.eventId}`;
      const claimed = await store.claimEvent(eventKey, {
        deviceKey: device.key,
        type: notice.notificationType,
        expiresAt: notice.expiresAt || nowMs + 86_400_000
      });
      if (!claimed) {
        deduped += 1;
        continue;
      }
      const delivery = await sendFn({
        token: device.fcmToken,
        title: notice.title,
        body: notice.body,
        channelId: notice.channelId,
        ttlSeconds: notice.ttlSeconds,
        route: notice.route,
        targetUrl: notice.targetUrl,
        tag: notice.tag,
        data: {
          notification_type: notice.notificationType,
          event_id: notice.eventId,
          expires_at: String(notice.expiresAt || nowMs + notice.ttlSeconds * 1000),
          ...(notice.extraData || {})
        }
      }, { env });

      if (delivery.ok) {
        sent += 1;
      } else if (delivery.invalidToken) {
        disabled += 1;
        tokenDisabled = true;
        await store.putDevice(device.key, {
          ...evalResult.nextDevice,
          enabled: false,
          fcmToken: '',
          lastInvalidReason: delivery.errorCode,
          updatedAt: nowMs
        });
        break;
      } else {
        failed += 1;
        hadTransientFailure = true;
        await store.releaseEvent(eventKey);
      }
    }

    if (!tokenDisabled && evalResult.changed && !hadTransientFailure) {
      await store.putDevice(device.key, { ...evalResult.nextDevice, updatedAt: nowMs });
    }
  }

  return jsonReply(res, 200, {
    ok: true,
    devicesChecked: devices.length,
    sent,
    failed,
    deduped,
    disabled,
    livePrice: snapshot.livePrice
  });
}
