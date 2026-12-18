import crypto from 'node:crypto';

const DEFAULT_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const DEFAULT_SCOPES = [
  'https://www.googleapis.com/auth/firebase.messaging',
  'https://www.googleapis.com/auth/datastore'
].join(' ');

let cachedToken = null;
let cachedTokenExpMs = 0;
let cachedClientEmail = null;

function base64Url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

export function getFirebaseServiceAccount(env = process.env) {
  const rawJson = String(env.FIREBASE_SERVICE_ACCOUNT_JSON || '').trim();
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson);
      const projectId = String(parsed.project_id || env.FIREBASE_PROJECT_ID || '').trim();
      const clientEmail = String(parsed.client_email || '').trim();
      const privateKey = String(parsed.private_key || '').replace(/\\n/g, '\n').trim();
      const tokenUri = String(parsed.token_uri || DEFAULT_TOKEN_URL).trim();
      if (projectId && clientEmail && privateKey.includes('BEGIN PRIVATE KEY')) {
        return { projectId, clientEmail, privateKey, tokenUri };
      }
    } catch (_) {
      return null;
    }
  }

  const projectId = String(env.FIREBASE_PROJECT_ID || '').trim();
  const clientEmail = String(env.FIREBASE_CLIENT_EMAIL || '').trim();
  const privateKey = String(env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n').trim();
  if (projectId && clientEmail && privateKey.includes('BEGIN PRIVATE KEY')) {
    return { projectId, clientEmail, privateKey, tokenUri: DEFAULT_TOKEN_URL };
  }
  return null;
}

export function isFirebaseConfigured(env = process.env) {
  return Boolean(getFirebaseServiceAccount(env));
}

export function signServiceAccountJwt(account, nowSec = Math.floor(Date.now() / 1000), scopes = DEFAULT_SCOPES) {
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = base64Url(JSON.stringify({
    iss: account.clientEmail,
    scope: scopes,
    aud: account.tokenUri || DEFAULT_TOKEN_URL,
    iat: nowSec,
    exp: nowSec + 3600
  }));
  const unsigned = `${header}.${payload}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsigned);
  signer.end();
  const signature = base64Url(signer.sign(account.privateKey));
  return `${unsigned}.${signature}`;
}

export async function getAccessToken({ env = process.env, fetchImpl = fetch, forceRefresh = false } = {}) {
  const account = getFirebaseServiceAccount(env);
  if (!account) {
    throw new Error('FIREBASE_NOT_CONFIGURED');
  }
  const nowMs = Date.now();
  if (!forceRefresh && cachedToken && cachedClientEmail === account.clientEmail && nowMs < cachedTokenExpMs - 60_000) {
    return { accessToken: cachedToken, projectId: account.projectId };
  }

  const assertion = signServiceAccountJwt(account, Math.floor(nowMs / 1000));
  const body = new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion
  }).toString();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await fetchImpl(account.tokenUri || DEFAULT_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
      signal: controller.signal
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.access_token) {
      throw new Error(`FIREBASE_AUTH_FAILED_${res.status}`);
    }
    const expiresInSec = Number(data.expires_in) || 3600;
    cachedToken = String(data.access_token);
    cachedClientEmail = account.clientEmail;
    cachedTokenExpMs = nowMs + expiresInSec * 1000;
    return { accessToken: cachedToken, projectId: account.projectId };
  } finally {
    clearTimeout(timer);
  }
}

export function clearFirebaseTokenCache() {
  cachedToken = null;
  cachedTokenExpMs = 0;
  cachedClientEmail = null;
}
