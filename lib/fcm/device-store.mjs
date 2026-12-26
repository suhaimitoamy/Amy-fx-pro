import crypto from 'node:crypto';
import { getAccessToken } from './firebase-auth.mjs';

const DEVICES_COLLECTION = 'amyfx_devices';
const EVENTS_COLLECTION = 'amyfx_events';

export function hashSecret(secret) {
  return crypto.createHash('sha256').update(String(secret || '')).digest('hex');
}

export function deviceKeyFor(deviceId) {
  return crypto.createHash('sha256').update(String(deviceId || '')).digest('hex').slice(0, 40);
}

export function eventKeyFor(rawEventId) {
  return crypto.createHash('sha256').update(String(rawEventId || '')).digest('hex').slice(0, 48);
}

export function verifySecret(provided, expectedHash) {
  if (!provided || !expectedHash || typeof provided !== 'string' || typeof expectedHash !== 'string') {
    return false;
  }
  const actual = Buffer.from(hashSecret(provided), 'hex');
  const expected = Buffer.from(expectedHash, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

export function verifyCronSecret(req, env = process.env) {
  const configured = String(env.ALERT_CRON_SECRET || '').trim();
  if (configured.length < 16) return { ok: false, status: 503, error: 'cron_secret_not_configured' };
  const auth = String(req?.headers?.authorization || '');
  const bearer = auth.toLowerCase().startsWith('bearer ') ? auth.slice(7).trim() : '';
  const headerSecret = String(req?.headers?.['x-amy-cron-secret'] || '').trim();
  const provided = bearer || headerSecret;
  if (!provided) return { ok: false, status: 401, error: 'missing_cron_secret' };
  const a = Buffer.from(hashSecret(provided), 'hex');
  const b = Buffer.from(hashSecret(configured), 'hex');
  if (!crypto.timingSafeEqual(a, b)) return { ok: false, status: 403, error: 'invalid_cron_secret' };
  return { ok: true };
}

function encodeValue(val) {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    if (!Number.isFinite(val)) return { nullValue: null };
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (typeof val === 'string') return { stringValue: val };
  if (Array.isArray(val)) return { arrayValue: { values: val.map(encodeValue) } };
  if (typeof val === 'object') {
    const fields = {};
    for (const [k, v] of Object.entries(val)) {
      if (v === undefined) continue;
      fields[k] = encodeValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

function decodeValue(val) {
  if (!val || typeof val !== 'object') return null;
  if ('nullValue' in val) return null;
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('stringValue' in val) return String(val.stringValue);
  if ('timestampValue' in val) return String(val.timestampValue);
  if ('arrayValue' in val) return (val.arrayValue?.values || []).map(decodeValue);
  if ('mapValue' in val) {
    const out = {};
    for (const [k, v] of Object.entries(val.mapValue?.fields || {})) out[k] = decodeValue(v);
    return out;
  }
  return null;
}

function toDocFields(obj) {
  const fields = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined) continue;
    fields[k] = encodeValue(v);
  }
  return { fields };
}

function fromDoc(doc) {
  if (!doc || !doc.fields) return null;
  const out = {};
  for (const [k, v] of Object.entries(doc.fields)) out[k] = decodeValue(v);
  return out;
}

export function createFirestoreStore({ env = process.env, fetchImpl = fetch, getAccessTokenFn = getAccessToken } = {}) {
  async function request(path, options = {}) {
    const { accessToken, projectId } = await getAccessTokenFn({ env, fetchImpl });
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents${path}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    try {
      const res = await fetchImpl(url, {
        ...options,
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          ...(options.headers || {})
        },
        signal: controller.signal
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 403) {
        const error = json?.error;
        const reason = Array.isArray(error?.details) && error.details.find(d => d?.reason)?.reason;
        const category = ['SERVICE_DISABLED', 'IAM_PERMISSION_DENIED', 'ACCESS_TOKEN_SCOPE_INSUFFICIENT', 'CONSUMER_INVALID', 'BILLING_DISABLED', 'SECURITY_POLICY_VIOLATED'].includes(reason)
          ? reason : /has not been used|API.*disabled/i.test(error?.message) ? 'SERVICE_DISABLED'
          : /insufficient permissions/i.test(error?.message) ? 'INSUFFICIENT_PERMISSIONS' : 'PERMISSION_DENIED';
        console.error('FIRESTORE_ACCESS_403', category);
      }
      return { res, json };
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    async presence(id, data, version){
      const guard=version?'?currentDocument.updateTime='+encodeURIComponent(version):data?'?currentDocument.exists=false':'';
      const {res,json}=await request('/installation_presence/'+encodeURIComponent(id)+guard,
        data===undefined?{}:data===null?{method:'DELETE'}:{method:'PATCH',body:JSON.stringify(toDocFields(data))});
      if(res.status===404)return null;
      if(!res.ok)throw Error('PRESENCE_WRITE_CONFLICT');
      return {...fromDoc(json),version:json.updateTime};
    },
    async presencePage(cursor){
      const {res,json}=await request('/installation_presence?pageSize=100'+(cursor?'&pageToken='+encodeURIComponent(cursor):''));
      if(!res.ok)throw Error('PRESENCE_UNAVAILABLE');
      return {rows:(json.documents||[]).map(d=>({...fromDoc(d),key:d.name.split('/').at(-1),version:d.updateTime})),next:json.nextPageToken};
    },
    async getDevice(deviceKey) {
      const { res, json } = await request(`/${DEVICES_COLLECTION}/${encodeURIComponent(deviceKey)}`);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`FIRESTORE_GET_DEVICE_${res.status}`);
      return fromDoc(json);
    },

    async putDevice(deviceKey, data) {
      const { res, json } = await request(`/${DEVICES_COLLECTION}/${encodeURIComponent(deviceKey)}`, {
        method: 'PATCH',
        body: JSON.stringify(toDocFields(data))
      });
      if (!res.ok) throw new Error(`FIRESTORE_PUT_DEVICE_${res.status}`);
      return fromDoc(json) || data;
    },

    async deleteDevice(deviceKey) {
      const { res } = await request(`/${DEVICES_COLLECTION}/${encodeURIComponent(deviceKey)}`, { method: 'DELETE' });
      return res.ok || res.status === 404;
    },

    async listEnabledDevices(max = 200) {
      const { res, json } = await request(':runQuery', {
        method: 'POST',
        body: JSON.stringify({
          structuredQuery: {
            from: [{ collectionId: DEVICES_COLLECTION }],
            where: {
              fieldFilter: {
                field: { fieldPath: 'enabled' },
                op: 'EQUAL',
                value: { booleanValue: true }
              }
            },
            limit: Math.min(500, Math.max(1, max))
          }
        })
      });
      if (!res.ok) throw new Error(`FIRESTORE_LIST_DEVICES_${res.status}`);
      if (!Array.isArray(json)) return [];
      const rows = [];
      for (const item of json) {
        const doc = item?.document;
        if (!doc?.name) continue;
        const key = doc.name.split('/').pop();
        const data = fromDoc(doc);
        if (data && data.enabled && data.fcmToken) rows.push({ key, ...data });
      }
      return rows;
    },

    async claimEvent(rawEventId, meta = {}) {
      const key = eventKeyFor(rawEventId);
      const docPath = `/${EVENTS_COLLECTION}/${encodeURIComponent(key)}?currentDocument.exists=false`;
      const { res } = await request(docPath, {
        method: 'PATCH',
        body: JSON.stringify(toDocFields({
          eventId: String(rawEventId).slice(0, 200),
          sentAt: Date.now(),
          ...meta
        }))
      });
      if (res.status === 409 || res.status === 412) return false;
      if (!res.ok) {
        // Check if Firestore returned FAILED_PRECONDITION / ALREADY_EXISTS
        if (res.status === 400) return false;
        throw new Error(`FIRESTORE_CLAIM_EVENT_${res.status}`);
      }
      return true;
    },

    async releaseEvent(rawEventId) {
      const key = eventKeyFor(rawEventId);
      const { res } = await request(`/${EVENTS_COLLECTION}/${encodeURIComponent(key)}`, { method: 'DELETE' });
      return res.ok || res.status === 404;
    }
  };
}

export function createMemoryStore() {
  const devices = new Map(), installations = new Map();
  const events = new Map();
  return {
    devices,
    events,
    async presence(id,data,version){
      const current=installations.get(id);
      if(data===undefined)return structuredClone(current||null);
      if(version!==current?.version)throw Error('PRESENCE_WRITE_CONFLICT');
      if(data===null){installations.delete(id);return null}
      const row={...structuredClone(data),key:id,version:String(Number(version||0)+1)};
      installations.set(id,row);
      return structuredClone(row);
    },
    async presencePage(){return {rows:structuredClone([...installations.values()])}},
    async getDevice(deviceKey) {
      const row = devices.get(deviceKey);
      return row ? structuredClone(row) : null;
    },
    async putDevice(deviceKey, data) {
      const copy = structuredClone(data);
      devices.set(deviceKey, copy);
      return structuredClone(copy);
    },
    async deleteDevice(deviceKey) {
      return devices.delete(deviceKey);
    },
    async listEnabledDevices(max = 200) {
      return [...devices.entries()]
        .filter(([, d]) => d.enabled && d.fcmToken)
        .slice(0, max)
        .map(([key, d]) => ({ key, ...structuredClone(d) }));
    },
    async claimEvent(rawEventId, meta = {}) {
      const key = eventKeyFor(rawEventId);
      if (events.has(key)) return false;
      events.set(key, { eventId: String(rawEventId), sentAt: Date.now(), ...meta });
      return true;
    },
    async releaseEvent(rawEventId) {
      return events.delete(eventKeyFor(rawEventId));
    }
  };
}
