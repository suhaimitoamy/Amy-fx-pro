import { getAccessToken } from './firebase-auth.mjs';

export const CHANNELS = Object.freeze({
  SETUP: 'amy_setup_trading_v1',
  ALARM: 'amy_price_alarm_v1',
  POSITION: 'amy_position_mgmt_v1',
  UPDATE: 'amy_pro_updates',
  NEWS: 'amy_news_v2'
});

const INVALID_TOKEN_CODES = new Set([
  'UNREGISTERED',
  'SENDER_ID_MISMATCH'
]);

const RETRYABLE_HTTP_STATUS = new Set([429, 500, 502, 503, 504]);
const RETRYABLE_FCM_CODES = new Set(['UNAVAILABLE', 'INTERNAL', 'QUOTA_EXCEEDED']);

function stringifyData(data = {}) {
  const out = {};
  for (const [k, v] of Object.entries(data)) {
    if (v === undefined || v === null) continue;
    out[String(k)] = typeof v === 'string' ? v : JSON.stringify(v);
  }
  return out;
}

export function buildFcmMessage({
  token,
  title,
  body,
  channelId = CHANNELS.SETUP,
  tag,
  ttlSeconds = 300,
  route = 'Dashboard',
  targetUrl = 'https://appassets.androidplatform.net/assets/apps/mapping/index.html#Dashboard',
  sound = 'amy_gold_chime',
  color = '#F5C451',
  data = {},
  notificationPayload = true
}) {
  const safeTtl = `${Math.max(30, Math.min(86400, Math.floor(Number(ttlSeconds) || 300)))}s`;
  const safeData = stringifyData({
    title,
    body,
    channel_id: channelId,
    tag: tag || data.event_id || '',
    route,
    target_url: targetUrl,
    sent_at: String(Date.now()),
    ...data
  });

  const message = {
    token: String(token),
    data: safeData,
    android: {
      priority: 'HIGH',
      ttl: safeTtl
    }
  };

  if (notificationPayload) {
    message.notification = { title: String(title), body: String(body) };
    message.android.notification = {
      channel_id: channelId,
      icon: 'ic_stat_amy_fx',
      color,
      sound,
      tag: String(tag || safeData.event_id || channelId).slice(0, 120),
      visibility: 'PUBLIC',
      notification_priority: 'PRIORITY_MAX',
      default_vibrate_timings: true,
      default_light_settings: true
    };
  }

  return { message };
}

function classifyFcmError(status, payload) {
  const err = payload?.error || {};
  const details = Array.isArray(err.details) ? err.details : [];
  const fcmCode = String(
    details.find(d => d?.errorCode)?.errorCode ||
    err.status ||
    ''
  ).toUpperCase();
  const msg = String(err.message || '').toLowerCase();

  const isInvalidToken =
    INVALID_TOKEN_CODES.has(fcmCode) ||
    status === 404 ||
    status === 410 ||
    (fcmCode === 'INVALID_ARGUMENT' && (msg.includes('registration token') || msg.includes('not a valid fcm')));

  const retryable = !isInvalidToken && (RETRYABLE_HTTP_STATUS.has(status) || RETRYABLE_FCM_CODES.has(fcmCode));
  return { fcmCode: fcmCode || `HTTP_${status}`, isInvalidToken, retryable, detail: String(err.message || '').slice(0, 160) };
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function sendFcmNotification(options, deps = {}) {
  const {
    token,
    maxAttempts = 3,
    retryBaseMs = 250
  } = options;
  if (!token || typeof token !== 'string' || token.length < 20) {
    return { ok: false, invalidToken: true, errorCode: 'INVALID_TOKEN_FORMAT', attempts: 0 };
  }

  const fetchImpl = deps.fetchImpl || fetch;
  const authFn = deps.getAccessTokenFn || getAccessToken;
  const sleepFn = deps.sleepFn || sleep;
  const env = deps.env || process.env;

  const { accessToken, projectId } = await authFn({ env, fetchImpl });
  const endpoint = `https://fcm.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/messages:send`;
  const payload = buildFcmMessage(options);

  let lastResult = { ok: false, errorCode: 'UNKNOWN', invalidToken: false, retryable: false, attempts: 0 };
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    try {
      const res = await fetchImpl(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.name) {
        return { ok: true, messageId: String(json.name), invalidToken: false, attempts: attempt };
      }
      const classified = classifyFcmError(res.status, json);
      lastResult = {
        ok: false,
        errorCode: classified.fcmCode,
        detail: classified.detail,
        invalidToken: classified.isInvalidToken,
        retryable: classified.retryable,
        attempts: attempt
      };
      if (!classified.retryable || attempt >= maxAttempts) {
        return lastResult;
      }
    } catch (err) {
      lastResult = {
        ok: false,
        errorCode: err?.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_ERROR',
        invalidToken: false,
        retryable: true,
        attempts: attempt
      };
      if (attempt >= maxAttempts) return lastResult;
    } finally {
      clearTimeout(timer);
    }
    await sleepFn(retryBaseMs * (2 ** (attempt - 1)));
  }
  return lastResult;
}
