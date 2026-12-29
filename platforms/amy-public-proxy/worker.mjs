/**
 * Amy FX Pro — Public Proxy Worker (Android & iOS PWA parity while Vercel is HTTP 402)
 * Separate from amy-live-broker so Amy Live auth/quota stays isolated.
 *
 * Routes:
 *   GET /api/health
 *   GET /api/news?limit=30               (SM News + cached EN->ID translation, 60s cache)
 *   GET /api/macro-snapshot              (DXY, US10Y, VIX, Gold, Silver via Yahoo Finance, 60s cache)
 *   GET /api/candles?manifest=1          (Monthly Backtest catalog from GitHub Releases, 300s cache)
 *   GET /api/candles?file=...&source=... (Backtest ZIP stream proxy with allowlist, 3600s cache)
 */

const TELEGRAM_SOURCE = 'SM_News_24h';
const TELEGRAM_WEB_BASES = ['https://telegram.me/s', 'https://t.me/s'];

const MACRO_SYMBOLS = [
  { key: 'dxy', symbol: 'DX-Y.NYB' },
  { key: 'us10y', symbol: '^TNX' },
  { key: 'vix', symbol: '^VIX' },
  { key: 'gold', symbol: 'GC=F' },
  { key: 'silver', symbol: 'SI=F' }
];

const DATASET_RELEASE_BASES = [
  'https://github.com/suhaimitoamy/Amy-fx/releases/download/amyfx-market-dataset-8years',
  'https://github.com/suhaimitoamy/Amy-fx-pro/releases/download/amyfx-market-dataset-8years'
];
const DATASET_SOURCE_IDS = ['legacy', 'pro'];
const MONTH_FILE_RE = /^XAUUSD_(\d{4})_(0[1-9]|1[0-2])_[A-Za-z0-9_-]+\.zip$/;
const ZIP_FILE_RE = /^XAUUSD_\d{4}_[A-Za-z0-9_-]+\.zip$/;

const DEFAULT_ALLOWED_ORIGINS = [
  'https://suhaimitoamy.github.io',
  'https://appassets.androidplatform.net'
];

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const translationCache = new Map();
let translateBackoffUntil = 0;

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const extra = String(env?.ALLOWED_ORIGINS || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
  const allowed = new Set([...DEFAULT_ALLOWED_ORIGINS, ...extra]);
  const isLocal = /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/i.test(origin);
  const allowOrigin = !origin || allowed.has(origin) || isLocal ? (origin || '*') : 'https://suhaimitoamy.github.io';

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Vary': 'Origin'
  };
}

function jsonResponse(data, status, headers, cacheControl = 'no-store') {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...headers,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheControl
    }
  });
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : _;
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : _;
    })
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ');
}

function sanitizeNewsText(raw) {
  return decodeHtmlEntities(raw)
    .replace(/\r\n?/g, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\u200b|\u200c|\u200d|\ufeff/g, '')
    .replace(/https?:\/\/(?:t\.me|telegram\.me|telegram\.dog)\/\S+/gi, '')
    .replace(/Please open Telegram to view this post/gi, '')
    .replace(/VIEW IN TELEGRAM/gi, '')
    .replace(/Buka Telegram untuk melihat postingan ini/gi, '')
    .replace(/LIHAT DI TELEGRAM/gi, '')
    .replace(/@?SM[\s_-]*News[\s_-]*(?:24h?|24[\s_-]*jam)?/gi, '')
    .replace(/[_\u2014\u2013\-]{5,}/g, '')
    .replace(/(?:[\u{1F300}-\u{1FAFF}\u2600-\u27BF]\s*\d+\s*)+$/gmu, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractPosts(html) {
  const posts = [];
  const pattern = /data-post="SM_News_24h\/(\d+)"/g;
  const indices = [];
  let m;
  while ((m = pattern.exec(html)) !== null) {
    indices.push({ id: m[1], index: m.index });
  }
  for (let i = 0; i < indices.length; i++) {
    const current = indices[i];
    const nextIndex = i + 1 < indices.length ? indices[i + 1].index : html.length;
    const chunk = html.slice(current.index, nextIndex);
    const textMatch = chunk.match(/<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
    if (!textMatch) continue;
    const clean = sanitizeNewsText(textMatch[1]);
    if (clean.length < 20) continue;
    const timeMatch = chunk.match(/datetime="([^"]+)"/i);
    posts.push({
      id: current.id,
      source: TELEGRAM_SOURCE,
      text: clean,
      textOriginal: clean,
      link: `https://t.me/${TELEGRAM_SOURCE}/${current.id}`,
      time: timeMatch ? timeMatch[1] : ''
    });
  }
  const seen = new Set();
  return posts
    .sort((a, b) => Number(b.id || 0) - Number(a.id || 0))
    .filter(p => (seen.has(p.id) ? false : (seen.add(p.id), true)));
}

async function translateToId(text) {
  const clean = sanitizeNewsText(text);
  if (!clean || clean.length > 1000) return '';
  if (translationCache.has(clean)) return translationCache.get(clean);
  if (Date.now() < translateBackoffUntil) return '';
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=id&dt=t&q=${encodeURIComponent(clean)}`;
    const resp = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
      signal: AbortSignal.timeout(4500)
    });
    if (resp.status === 429 || resp.status === 403) {
      translateBackoffUntil = Date.now() + 5 * 60 * 1000;
      return '';
    }
    if (!resp.ok) return '';
    const data = await resp.json();
    if (!Array.isArray(data?.[0])) return '';
    const translated = sanitizeNewsText(data[0].map(c => c?.[0] || '').join(''));
    const result = !translated || (translated === clean && data[2] !== 'id') ? '' : translated;
    if (result) {
      if (translationCache.size >= 300) translationCache.clear();
      translationCache.set(clean, result);
    }
    return result;
  } catch {
    return '';
  }
}

async function handleNews(url, headers) {
  const rawLimit = Number.parseInt(url.searchParams.get('limit') || '30', 10);
  const limit = Math.max(1, Math.min(Number.isFinite(rawLimit) ? rawLimit : 30, 50));

  let html = '';
  for (const base of TELEGRAM_WEB_BASES) {
    try {
      const resp = await fetch(`${base}/${TELEGRAM_SOURCE}?_=${Date.now()}`, {
        headers: { Accept: 'text/html', 'User-Agent': USER_AGENT },
        signal: AbortSignal.timeout(10000)
      });
      if (!resp.ok) continue;
      const body = await resp.text();
      if (body.includes(`data-post="${TELEGRAM_SOURCE}/`)) {
        html = body;
        break;
      }
    } catch { /* try next mirror */ }
  }
  if (!html) {
    return jsonResponse({ source: TELEGRAM_SOURCE, updated: new Date().toISOString(), count: 0, news: [], error: 'fetch_failed' }, 502, headers);
  }

  const posts = extractPosts(html).slice(0, limit);
  const news = await Promise.all(posts.map(async item => {
    const translated = await translateToId(item.textOriginal);
    if (!translated) return item;
    return { ...item, text: translated, feedText: translated };
  }));

  return jsonResponse({
    source: TELEGRAM_SOURCE,
    updated: new Date().toISOString(),
    count: news.length,
    backend: 'cloudflare_public_proxy',
    news
  }, 200, headers, 'public, max-age=60, s-maxage=60');
}

function parseYahooChart(rawJson, key) {
  const result = rawJson?.chart?.result?.[0];
  const meta = result?.meta;
  if (!meta) return null;
  const price = Number(meta.regularMarketPrice);
  if (!Number.isFinite(price) || price <= 0) return null;
  const closesRaw = result?.indicators?.quote?.[0]?.close;
  const validCloses = Array.isArray(closesRaw) ? closesRaw.map(Number).filter(n => Number.isFinite(n) && n > 0) : [];
  let prevClose = Number(meta.previousClose ?? meta.chartPreviousClose);
  if (validCloses.length >= 2) {
    const lastBar = validCloses[validCloses.length - 1];
    const priorBar = validCloses[validCloses.length - 2];
    if (Number.isFinite(priorBar) && Math.abs(lastBar - price) / Math.max(1, price) < 0.05) {
      prevClose = priorBar;
    }
  }
  const hasPrev = Number.isFinite(prevClose) && prevClose > 0;
  const change = hasPrev ? Number((price - prevClose).toFixed(4)) : 0;
  const changePct = hasPrev ? Number((((price - prevClose) / prevClose) * 100).toFixed(2)) : 0;
  const changeBps = key === 'us10y' && hasPrev ? Number(((price - prevClose) * 100).toFixed(1)) : null;
  const sparkline = validCloses.slice(-10).map(n => Number(n.toFixed(4)));
  if (!sparkline.length || Math.abs(sparkline[sparkline.length - 1] - price) > 1e-6) sparkline.push(Number(price.toFixed(4)));
  const marketTime = Number(meta.regularMarketTime);
  const digits = key === 'us10y' || key === 'dxy' ? 3 : 2;
  return {
    symbol: meta.symbol || key,
    price: Number(price.toFixed(digits)),
    prevClose: hasPrev ? Number(prevClose.toFixed(digits)) : null,
    change,
    changePct,
    ...(changeBps !== null ? { changeBps } : {}),
    sparkline,
    marketTime: Number.isFinite(marketTime) && marketTime > 0 ? marketTime * 1000 : null,
    marketState: meta.marketState || null
  };
}

async function handleMacroSnapshot(headers) {
  const entries = await Promise.all(MACRO_SYMBOLS.map(async ({ key, symbol }) => {
    try {
      const resp = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=10d`, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
        signal: AbortSignal.timeout(5000)
      });
      if (!resp.ok) return [key, null];
      return [key, parseYahooChart(await resp.json(), key)];
    } catch {
      return [key, null];
    }
  }));
  const quotes = Object.fromEntries(entries);
  const availableCount = Object.values(quotes).filter(Boolean).length;
  return jsonResponse({
    ok: availableCount > 0,
    updatedAt: new Date().toISOString(),
    source: availableCount > 0 ? 'yahoo_finance_live' : 'unavailable',
    availableCount,
    totalCount: MACRO_SYMBOLS.length,
    quotes
  }, 200, headers, 'public, max-age=60, s-maxage=60');
}

function mergeManifests(sources) {
  const merged = {};
  for (const { manifest, sourceId } of sources) {
    if (!manifest || typeof manifest !== 'object' || !DATASET_SOURCE_IDS.includes(sourceId)) continue;
    for (const [year, items] of Object.entries(manifest)) {
      if (!/^\d{4}$/.test(year) || !Array.isArray(items)) continue;
      for (const item of items) {
        if (!item || typeof item.file !== 'string') continue;
        const match = MONTH_FILE_RE.exec(item.file);
        if (!match || match[1] !== year || Number(match[2]) !== Number(item.month)) continue;
        if (!Number.isSafeInteger(item.size) || item.size <= 0) continue;
        const month = Number(match[2]);
        const bucket = merged[year] ||= new Map();
        if (bucket.has(month)) continue;
        bucket.set(month, { ...item, month, monthStr: match[2], sourceId });
      }
    }
  }
  return Object.fromEntries(
    Object.entries(merged).map(([year, months]) => [year, [...months.values()].sort((a, b) => a.month - b.month)])
  );
}

async function handleCandles(url, headers) {
  const isManifest = url.searchParams.get('manifest') === '1' || url.searchParams.get('manifest') === 'true';
  if (isManifest) {
    const results = await Promise.allSettled(DATASET_RELEASE_BASES.map(async (base, idx) => {
      const resp = await fetch(`${base}/manifest_months.json`, {
        headers: { 'User-Agent': 'AmyFX-Public-Proxy/1.0' },
        signal: AbortSignal.timeout(8000)
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return { manifest: await resp.json(), sourceId: DATASET_SOURCE_IDS[idx] };
    }));
    const valid = results.filter(r => r.status === 'fulfilled').map(r => r.value);
    const merged = mergeManifests(valid);
    if (!Object.keys(merged).length) {
      return jsonResponse({ error: 'failed_to_load_manifest' }, 502, headers);
    }
    return jsonResponse(merged, 200, { ...headers, 'X-AmyFX-Dataset-Source': valid.map(v => v.sourceId).join(',') }, 'public, max-age=300, s-maxage=300');
  }

  const cleanFile = String(url.searchParams.get('file') || '').trim();
  if (!ZIP_FILE_RE.test(cleanFile)) {
    return jsonResponse({ error: 'invalid_file_name' }, 400, headers);
  }
  const source = url.searchParams.get('source');
  let bases = DATASET_RELEASE_BASES;
  if (source !== null) {
    const idx = DATASET_SOURCE_IDS.indexOf(source);
    if (idx === -1) return jsonResponse({ error: 'invalid_dataset_source' }, 400, headers);
    bases = [DATASET_RELEASE_BASES[idx]];
  }

  for (const base of bases) {
    try {
      const resp = await fetch(`${base}/${encodeURIComponent(cleanFile)}`, {
        headers: { 'User-Agent': 'AmyFX-Public-Proxy/1.0' },
        redirect: 'follow'
      });
      if (!resp.ok) continue;
      const outHeaders = new Headers({
        ...headers,
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${cleanFile}"`,
        'Cache-Control': 'public, max-age=3600, s-maxage=3600',
        'X-AmyFX-Dataset-Source': base
      });
      const len = resp.headers.get('Content-Length');
      if (len) outHeaders.set('Content-Length', len);
      return new Response(resp.body, { status: 200, headers: outHeaders });
    } catch { /* try next base */ }
  }
  return jsonResponse({ error: 'download_failed' }, 502, headers);
}

export default {
  async fetch(request, env, ctx) {
    const headers = corsHeaders(request, env);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.method !== 'GET') return jsonResponse({ ok: false, error: 'method_not_allowed' }, 405, headers);

    const url = new URL(request.url);
    if (url.pathname === '/api/health' || url.pathname === '/') {
      return jsonResponse({ ok: true, service: 'amy-public-proxy', routes: ['/api/news', '/api/macro-snapshot', '/api/candles'] }, 200, headers);
    }

    // Use Cloudflare edge cache so concurrent Android & iOS PWA users share 1 upstream call.
    const cache = typeof caches !== 'undefined' ? caches.default : null;
    const cacheKey = cache ? new Request(url.toString(), { method: 'GET' }) : null;
    const bypassCache = url.searchParams.get('force') === '1';
    if (cache && cacheKey && !bypassCache) {
      const hit = await cache.match(cacheKey);
      if (hit) {
        const resHeaders = new Headers(hit.headers);
        Object.entries(headers).forEach(([k, v]) => resHeaders.set(k, v));
        resHeaders.set('X-Cache', 'HIT');
        return new Response(hit.body, { status: hit.status, headers: resHeaders });
      }
    }

    let response;
    if (url.pathname === '/api/news') {
      response = await handleNews(url, headers);
    } else if (url.pathname === '/api/macro-snapshot') {
      response = await handleMacroSnapshot(headers);
    } else if (url.pathname === '/api/candles') {
      response = await handleCandles(url, headers);
    } else {
      return jsonResponse({ ok: false, error: 'not_found' }, 404, headers);
    }

    if (cache && cacheKey && response.ok && ctx?.waitUntil) {
      ctx.waitUntil(cache.put(cacheKey, response.clone()));
    }
    return response;
  }
};
