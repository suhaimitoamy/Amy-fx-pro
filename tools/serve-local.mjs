import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { getTwelveDataKeys } from '../lib/twelvedata-key-pool.mjs';

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = process.env.HOST || '0.0.0.0';
const ANDROID_ASSETS_DIR = path.resolve(__dirname, '../app/src/main/assets');
const REPO_ROOT_DIR = path.resolve(__dirname, '..');
const ROOT_DIR = fs.existsSync(path.join(ANDROID_ASSETS_DIR, 'index.html'))
  ? ANDROID_ASSETS_DIR
  : REPO_ROOT_DIR;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4',
  '.wav': 'audio/wav',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.wasm': 'application/wasm'
};

let localCalendarCache = null;
let localCalendarCachedAt = 0;

const CANDLE_CACHE_FILE = ROOT_DIR === ANDROID_ASSETS_DIR
  ? path.resolve(ROOT_DIR, 'data/candle_cache.json')
  : path.join(os.tmpdir(), 'amyfx-candle-cache.json');
const localCandleCache = new Map();
let lastScalperSetupsPayload = null;

async function getLocalSqliteCandles(interval, limit = 300) {
  try {
    const tfMap = { '1min': 'M1', '5min': 'M5', '15min': 'M15', '30min': 'M30', '1h': 'H1', '4h': 'H4', '1day': 'D1' };
    const safeInterval = String(interval || '').toLowerCase();
    const tfStr = tfMap[safeInterval];
    if (!tfStr) return null;
    const safeLimit = Math.max(1, Math.min(2000, parseInt(limit, 10) || 300));
    const script = `
import sqlite3, json
try:
    conn = sqlite3.connect('/root/amy-market-data/xauusd_bot.sqlite')
    cur = conn.cursor()
    rows = cur.execute('''
        SELECT open_time, open, high, low, close, volume_tick
        FROM candles
        WHERE timeframe = ? AND open_time <= datetime('now')
        ORDER BY open_time DESC
        LIMIT ?
    ''', ('${tfStr}', ${safeLimit})).fetchall()
    values = []
    for r in rows:
        values.append({
            'datetime': r[0].replace(' ', 'T') + 'Z',
            'open': str(r[1]),
            'high': str(r[2]),
            'low': str(r[3]),
            'close': str(r[4]),
            'volume': str(r[5])
        })
    print(json.dumps({'status': 'ok', 'meta': {'symbol': 'XAU/USD', 'interval': '${safeInterval}'}, 'values': values, 'source': 'local-sqlite'}))
except Exception as e:
    print(json.dumps({'status': 'error', 'message': str(e)}))
`;
    const { stdout } = await execFileAsync('python3', ['-c', script], { timeout: 3500 });
    const parsed = JSON.parse(stdout);
    if (parsed && parsed.status === 'ok' && Array.isArray(parsed.values) && parsed.values.length > 0) {
      return parsed;
    }
  } catch (_) {}
  return null;
}

const CANDLE_INTERVAL_SECONDS = {
  '1min': 60,
  '5min': 300,
  '15min': 900,
  '30min': 1800,
  '1h': 3600,
  '4h': 14400,
  '1day': 86400,
  '1week': 604800
};

function isWeekendClosure(timeSec) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York', hourCycle: 'h23', hour: '2-digit', minute: '2-digit', weekday: 'short'
    }).formatToParts(new Date(timeSec * 1000));
    const values = Object.fromEntries(parts.map(x => [x.type, x.value]));
    const weekday = values.weekday, hour = Number(values.hour) + Number(values.minute) / 60;
    if (weekday === 'Sat') return true;
    if (weekday === 'Sun') return hour < 17;
    if (weekday === 'Fri') return hour >= 17;
    return false;
  } catch (_) {
    const d = new Date(timeSec * 1000), day = d.getUTCDay();
    return day === 6 || day === 0;
  }
}

function initLocalCandleCache() {
  try {
    const dataDir = path.dirname(CANDLE_CACHE_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    if (fs.existsSync(CANDLE_CACHE_FILE)) {
      const raw = fs.readFileSync(CANDLE_CACHE_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const nowSec = Math.floor(Date.now() / 1000);
        for (const [key, value] of Object.entries(parsed)) {
          if (value && value.data && (!value.closeSec || value.closeSec <= (nowSec + 7200))) {
            localCandleCache.set(key, value);
          }
        }
      }
    }
  } catch (err) {
    console.warn('[serve-local] Gagal memuat candle_cache.json:', err.message);
  }
}
initLocalCandleCache();

function saveCandleCacheToFile() {
  try {
    const dataDir = path.dirname(CANDLE_CACHE_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const obj = {};
    for (const [key, value] of localCandleCache.entries()) {
      obj[key] = value;
    }
    fs.writeFileSync(CANDLE_CACHE_FILE, JSON.stringify(obj, null, 2), 'utf8');
  } catch (err) {
    console.warn('[serve-local] Gagal menyimpan candle_cache.json:', err.message);
  }
}

function getDefaultScalperContext() {
  const nowSec = Math.floor(Date.now() / 1000);
  return {
    ok: true,
    mode: 'market_context',
    context: {
      session: 'PASAR LOKAL (OFFLINE)',
      bias: 'NEUTRAL',
      regime: 'WAITING_DATA',
      phase: 'CONSOLIDATION',
      news: { status: 'SAFE', note: 'Mode lokal / cache offline' },
      h1: { highPattern: '—', lowPattern: '—', lastBreak: { type: 'none', level: null } },
      m15: { structure: 'NEUTRAL', lastBreak: { type: 'none', level: null }, poi: null },
      confluence: { score: 50, grade: 'C' },
      liquidity: [],
      volatility: { condition: 'NORMAL', atr: 2.5 }
    },
    primary: null,
    driverEvaluation: { drivers: [], sourceTime: nowSec },
    active: [],
    history: [],
    generatedAt: new Date(nowSec * 1000).toISOString()
  };
}

async function getLocalCalendarData() {
  const now = Date.now();
  if (localCalendarCache && now - localCalendarCachedAt < 3 * 60 * 1000) {
    return localCalendarCache;
  }

  // 1. Try Faireconomy with Chrome User-Agent
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const res = await fetch('https://nfs.faireconomy.media/ff_calendar_thisweek.json', {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'application/json, text/plain, */*'
      }
    });
    clearTimeout(timeout);
    if (res.ok) {
      const text = await res.text();
      if (!text.includes('Rate Limited') && text.trim().startsWith('[')) {
        const data = JSON.parse(text);
        if (Array.isArray(data) && data.length > 0) {
          localCalendarCache = data;
          localCalendarCachedAt = now;
          return data;
        }
      }
    }
  } catch (_) {}

  // 2. Fallback: Extract from live Telegram news feed via Vercel
  try {
    const newsRes = await fetch('https://amy-fx.vercel.app/api/news?limit=25');
    if (newsRes.ok) {
      const json = await newsRes.json();
      const events = [];
      const regex = /([A-Z]{3})\s*\|\s*([^\n\r]+)[\s\S]*?(?:Waktu|Time)\s*:\s*([^\n\r]+)[\s\S]*?(?:Efek|Effects?)\s*:\s*([^\n\r]+)[\s\S]*?(?:Sebelumnya|Previously)\s*:\s*([^\n\r]+)[\s\S]*?(?:Perkiraan|Forecast)\s*:\s*([^\n\r_]+)/gi;
      const seen = new Set();
      for (const item of (json.news || [])) {
        const text = (item.text || '') + '\n' + (item.textOriginal || '');
        let match;
        while ((match = regex.exec(text)) !== null) {
          const rawTitle = match[2].trim();
          const country = match[1].trim();
          const normKey = `${country}_${rawTitle.toLowerCase()}`;
          if (seen.has(normKey)) continue;
          seen.add(normKey);

          const rawTime = match[3].trim();
          const impactRaw = match[4].toLowerCase();
          const previous = match[5].trim();
          const forecast = match[6].trim();

          const baseDate = item.time ? new Date(item.time) : new Date();
          const ymd = !isNaN(baseDate.getTime()) ? baseDate.toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
          const dateStr = `${ymd}T${rawTime.length === 5 ? rawTime + ':00' : '12:00:00'}+07:00`;

          events.push({
            title: rawTitle,
            country,
            date: dateStr,
            impact: impactRaw.includes('tinggi') || impactRaw.includes('high') ? 'High' : 'Medium',
            forecast,
            previous,
            actual: '',
            source: 'telegram_news_feed'
          });
        }
      }
      if (events.length > 0) {
        localCalendarCache = events;
        localCalendarCachedAt = now;
        return events;
      }
    }
  } catch (_) {}

  return localCalendarCache || [];
}

const requestHandler = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, HEAD, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'text/plain' });
    res.end('Method Not Allowed');
    return;
  }

  try {
    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    let pathname = decodeURIComponent(parsedUrl.pathname);

    if (pathname === '/api/calendar') {
      const events = await getLocalCalendarData();
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=180'
      });
      res.end(JSON.stringify(events));
      return;
    }

    if (pathname === '/api/candles') {
      try {
        const fileParam = parsedUrl.searchParams.get('file');
        const manifestParam = parsedUrl.searchParams.get('manifest');
        const localMonthlyDir = '/sdcard/Download/lab backtest/candles/monthly';
        const localManifest = '/sdcard/Download/lab backtest/candles/manifest_months.json';

        if ((manifestParam === '1' || manifestParam === 'true') && fs.existsSync(localManifest)) {
          const data = fs.readFileSync(localManifest, 'utf-8');
          res.writeHead(200, {
            'Content-Type': 'application/json; charset=utf-8',
            'Access-Control-Allow-Origin': '*',
            'Cache-Control': 'public, max-age=3600'
          });
          res.end(data);
          return;
        }

        if (fileParam && fs.existsSync(path.join(localMonthlyDir, fileParam))) {
          const buf = fs.readFileSync(path.join(localMonthlyDir, fileParam));
          res.writeHead(200, {
            'Content-Type': 'application/zip',
            'Content-Disposition': `attachment; filename="${fileParam}"`,
            'Access-Control-Allow-Origin': '*',
            'Cache-Control': 'public, max-age=31536000, immutable'
          });
          res.end(buf);
          return;
        }

        const handler = (await import('../api/candles.js')).default;
        let statusCode = 200;
        const outHeaders = {};
        const fakeRes = {
          setHeader: (k, v) => { outHeaders[k] = v; },
          status: (c) => { statusCode = c; return fakeRes; },
          json: (d) => {
            outHeaders['Content-Type'] = 'application/json; charset=utf-8';
            res.writeHead(statusCode, outHeaders);
            res.end(JSON.stringify(d));
          },
          send: (b) => {
            res.writeHead(statusCode, outHeaders);
            res.end(b);
          }
        };
        const fakeReq = {
          method: req.method,
          query: Object.fromEntries(parsedUrl.searchParams.entries())
        };
        await handler(fakeReq, fakeRes);
        return;
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
        res.end(JSON.stringify({ error: 'candles_api_failed', details: err.message }));
        return;
      }
    }

    if (pathname === '/api/cloud-videos') {
      try {
        const handler = (await import('../lib/api-cloud-videos.mjs')).default;
        let statusCode = 200;
        const outHeaders = {};
        const fakeRes = {
          setHeader: (k, v) => { outHeaders[k] = v; },
          status: (c) => { statusCode = c; return fakeRes; },
          redirect: (code, targetUrl) => {
            statusCode = Number(code) || 302;
            outHeaders['Location'] = targetUrl;
            res.writeHead(statusCode, outHeaders);
            res.end();
          },
          json: (d) => {
            outHeaders['Content-Type'] = 'application/json; charset=utf-8';
            res.writeHead(statusCode, outHeaders);
            res.end(JSON.stringify(d));
          },
          send: (b) => {
            res.writeHead(statusCode, outHeaders);
            res.end(b);
          },
          end: (d) => {
            res.writeHead(statusCode, outHeaders);
            res.end(d);
          }
        };
        const fakeReq = {
          method: req.method,
          headers: req.headers,
          query: Object.fromEntries(parsedUrl.searchParams.entries())
        };
        await handler(fakeReq, fakeRes);
        return;
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
        res.end(JSON.stringify({ ok: false, error: 'cloud_videos_api_failed', details: err.message }));
        return;
      }
    }

    if (pathname === '/api/scalper-setups') {
      try {
        const handler = (await import('../api/scalper-setups.js')).default;
        let statusCode = 200;
        const outHeaders = {};
        let responseBody = null;
        const fakeRes = {
          setHeader: (k, v) => { outHeaders[k] = v; },
          status: (c) => { statusCode = c; return fakeRes; },
          json: (d) => {
            responseBody = d;
          },
          end: () => {}
        };
        const fakeReq = {
          method: req.method,
          headers: req.headers,
          query: Object.fromEntries(parsedUrl.searchParams.entries())
        };
        await handler(fakeReq, fakeRes);
        if (statusCode === 200 && responseBody && responseBody.ok === true) {
          lastScalperSetupsPayload = responseBody;
          res.writeHead(200, { ...outHeaders, 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify(responseBody));
          return;
        }
      } catch (e) {
        // Local handler failed
      }

      // Fallback to Vercel live
      try {
        const upstream = await fetch('https://amy-fx.vercel.app/api/scalper-setups', {
          headers: { 'Accept': 'application/json' },
          signal: AbortSignal.timeout(8000)
        });
        if (upstream.ok) {
          const data = await upstream.json();
          if (data && data.ok === true) {
            lastScalperSetupsPayload = data;
            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
            res.end(JSON.stringify(data));
            return;
          }
        }
      } catch (_) {}

      // Fallback: return last known good or default context
      const fallback = lastScalperSetupsPayload || getDefaultScalperContext();
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'X-AmyFX-Fallback': 'IN_MEMORY_CONTEXT'
      });
      res.end(JSON.stringify(fallback));
      return;
    }

    if (pathname === '/api/live-price') {
      const modeParam = parsedUrl.searchParams.get('mode');
      if (getTwelveDataKeys().length > 0 && typeof WebSocket === 'function') {
        try {
          const handler = (await import('../api/live-price.js')).default;
          req.__amyPersistent = true;
          res.status = (code) => {
            res.statusCode = code;
            return {
              json: (d) => {
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
                res.end(JSON.stringify(d));
              },
              end: (d) => res.end(d)
            };
          };
          await handler(req, res);
          return;
        } catch (_) {
          if (res.headersSent) {
            if (!res.writableEnded) res.end();
            return;
          }
        }
      }

      // Single shared upstream relay when local TwelveData key is not configured
      // (prevents multiple tabs from opening multiple upstream connections to Vercel/TwelveData).
      const relay = globalThis.__amyFxUpstreamLiveRelay || (globalThis.__amyFxUpstreamLiveRelay = {
        clients: new Set(),
        running: false,
        abortCtrl: null,
        lastTick: null,
        lastTickAt: 0,
        lastStatus: 'CONNECTING',
        totalTicks: 0,
        idleTimer: null
      });

      if (modeParam === 'status') {
        res.writeHead(200, {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
          'Access-Control-Allow-Origin': '*'
        });
        res.end(JSON.stringify({
          ok: true,
          mode: 'SHARED_UPSTREAM_RELAY',
          source: 'TWELVE_DATA_WEBSOCKET',
          upstream: 'https://amy-fx.vercel.app/api/live-price',
          status: relay.lastStatus,
          connectedClients: relay.clients.size,
          totalTicks: relay.totalTicks,
          lastPrice: relay.lastTick?.price ?? null,
          lastTickAt: relay.lastTick?.timestamp ?? null,
          keysConfigured: false
        }));
        return;
      }

      const broadcastRelay = (obj) => {
        const line = `data: ${JSON.stringify(obj)}\n\n`;
        for (const clientRes of [...relay.clients]) {
          if (clientRes.destroyed || clientRes.writableEnded) {
            relay.clients.delete(clientRes);
            continue;
          }
          try { clientRes.write(line); } catch (_) { relay.clients.delete(clientRes); }
        }
      };

      const ensureRelayLoop = () => {
        if (relay.running || relay.clients.size === 0) return;
        relay.running = true;
        (async () => {
          let backoffMs = 1500;
          while (relay.clients.size > 0) {
            const ctrl = new AbortController();
            relay.abortCtrl = ctrl;
            try {
              const upstream = await fetch('https://amy-fx.vercel.app/api/live-price', {
                headers: { 'Accept': 'text/event-stream' },
                signal: ctrl.signal
              });
              if (!upstream.ok || !upstream.body) {
                relay.lastStatus = 'ERROR';
                await new Promise(r => setTimeout(r, backoffMs));
                backoffMs = Math.min(15000, backoffMs * 2);
                continue;
              }
              backoffMs = 1500;
              const reader = upstream.body.getReader();
              const decoder = new TextDecoder();
              let buf = '';
              while (relay.clients.size > 0) {
                const { done, value } = await reader.read();
                if (done) break;
                buf += decoder.decode(value, { stream: true });
                const parts = buf.split('\n\n');
                buf = parts.pop() || '';
                for (const chunk of parts) {
                  const dataLine = chunk.split('\n').find(l => l.startsWith('data:'));
                  if (!dataLine) continue;
                  try {
                    const parsed = JSON.parse(dataLine.slice(5).trim());
                    if (parsed?.event === 'price' && Number.isFinite(Number(parsed.price))) {
                      relay.lastTick = parsed;
                      relay.lastTickAt = Date.now();
                      relay.lastStatus = 'SUBSCRIBED';
                      relay.totalTicks += 1;
                    } else if (parsed?.event === 'status' && parsed.status) {
                      relay.lastStatus = parsed.status;
                    }
                    broadcastRelay(parsed);
                  } catch (_) {}
                }
              }
              try { reader.cancel(); } catch (_) {}
            } catch (_) {
              if (relay.clients.size > 0) {
                await new Promise(r => setTimeout(r, backoffMs));
                backoffMs = Math.min(15000, backoffMs * 2);
              }
            }
          }
          relay.abortCtrl = null;
          relay.running = false;
        })();
      };

      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-store',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no',
        'Access-Control-Allow-Origin': '*'
      });

      if (relay.idleTimer) {
        clearTimeout(relay.idleTimer);
        relay.idleTimer = null;
      }
      relay.clients.add(res);

      // Replay latest fresh tick immediately so new tabs don't wait
      if (relay.lastTick && (Date.now() - relay.lastTickAt) <= 90_000) {
        try { res.write(`data: ${JSON.stringify(relay.lastTick)}\n\n`); } catch (_) {}
      }

      const clientHb = setInterval(() => {
        if (!res.destroyed && !res.writableEnded) {
          try { res.write(': heartbeat\n\n'); } catch (_) {}
        }
      }, 15_000);

      const cleanupClient = () => {
        clearInterval(clientHb);
        relay.clients.delete(res);
        if (relay.clients.size === 0 && !relay.idleTimer) {
          relay.idleTimer = setTimeout(() => {
            relay.idleTimer = null;
            if (relay.clients.size === 0) {
              try { relay.abortCtrl?.abort(); } catch (_) {}
            }
          }, 20_000);
        }
      };

      req.on('close', cleanupClient);
      res.on('close', cleanupClient);
      ensureRelayLoop();
      return;
    }

    if (pathname === '/api/twelvedata') {
      const symbol = (parsedUrl.searchParams.get('symbol') || 'XAU/USD').toUpperCase();
      const interval = (parsedUrl.searchParams.get('interval') || '15min').toLowerCase();
      const outputsize = parsedUrl.searchParams.get('outputsize') || '300';
      const cacheKey = `${symbol}_${interval}_${outputsize}`;
      const fallbackKey = `${symbol}_${interval}`;

      const intervalSec = CANDLE_INTERVAL_SECONDS[interval] || 60;
      const nowSec = Math.floor(Date.now() / 1000);
      const isWeekend = isWeekendClosure(nowSec);

      const reqOutputSize = Math.max(1, parseInt(outputsize, 10) || 300);

      // Check if cache has data and hasn't passed candle close time
      const exactCached = localCandleCache.get(cacheKey);
      const fbCached = localCandleCache.get(fallbackKey);
      const cached = (exactCached?.data?.values?.length >= Math.min(reqOutputSize, 45))
        ? exactCached
        : (fbCached?.data?.values?.length >= Math.min(reqOutputSize, 45) ? fbCached : exactCached || fbCached);
      if (cached && cached.data && Array.isArray(cached.data.values) && cached.data.values.length >= Math.min(reqOutputSize, 45)) {
        const cachedOpenSec = Number(cached.openSec || 0);
        const weekendFresh = isWeekend && cachedOpenSec > 0 && (nowSec - cachedOpenSec) <= 68 * 3600 && !isWeekendClosure(cachedOpenSec);
        const isFresh = weekendFresh || (!isWeekend && cached.closeSec && nowSec < cached.closeSec && cached.closeSec <= (nowSec + intervalSec * 2));
        if (isFresh) {
          res.writeHead(200, {
            'Content-Type': 'application/json; charset=utf-8',
            'Access-Control-Allow-Origin': '*',
            'X-AmyFX-Market-Cache': 'LOCAL_CACHE_HIT',
            'Cache-Control': 'no-store'
          });
          res.end(cached.rawJson || JSON.stringify(cached.data));
          return;
        }
      }

      // If local TwelveData key(s) are configured (TWELVEDATA_API_KEYS / TWELVEDATA_API_KEY / /root/.twelvedata_keys),
      // execute local multi-key rotation handler first before hitting upstream Vercel.
      if (getTwelveDataKeys().length > 0) {
        try {
          const localHandler = (await import('../api/twelvedata.js')).default;
          let localStatus = 200;
          const localHeaders = {};
          let localBody = null;
          let localRedirect = null;
          const fakeRes = {
            setHeader: (k, v) => { localHeaders[k] = v; },
            status: (c) => { localStatus = c; return fakeRes; },
            redirect: (code, targetUrl) => {
              localStatus = Number(code) || 307;
              localRedirect = targetUrl;
              localHeaders['Location'] = targetUrl;
              return fakeRes;
            },
            json: (d) => { localBody = d; },
            send: (d) => { localBody = d; },
            end: () => {}
          };
          const fakeReq = {
            method: req.method,
            headers: req.headers,
            query: Object.fromEntries(parsedUrl.searchParams.entries())
          };
          await localHandler(fakeReq, fakeRes);
          if (localRedirect && !res.writableEnded) {
            res.writeHead(localStatus, { ...localHeaders, Location: localRedirect, 'Access-Control-Allow-Origin': '*' });
            res.end();
            return;
          }
          const localParsed = typeof localBody === 'string'
            ? (() => { try { return JSON.parse(localBody); } catch { return null; } })()
            : localBody;
          let localOpenSec = 0;
          if (localParsed?.values?.[0]?.datetime) {
            const dt = localParsed.values[0].datetime;
            const norm = dt.endsWith('Z') ? dt : dt.replace(' ', 'T') + 'Z';
            const ms = Date.parse(norm);
            if (Number.isFinite(ms)) localOpenSec = Math.floor(ms / 1000);
          }
          const maxAllowedAgeLocal = isWeekend ? (72 * 3600) : 172800;
          const isLocalStale = Boolean(
            localParsed?.staleFallback === true ||
            localParsed?.rateLimited === true ||
            /stale/i.test(localParsed?.source || '') ||
            (localOpenSec > 0 && (nowSec - localOpenSec) > maxAllowedAgeLocal)
          );
          if (
            localStatus === 200 &&
            localParsed &&
            localParsed.status !== 'error' &&
            Array.isArray(localParsed.values) &&
            localParsed.values.length > 0 &&
            !isLocalStale
          ) {
            const localJson = JSON.stringify(localParsed);
            const localCloseSec = (localOpenSec && localOpenSec <= nowSec + 60)
              ? (localOpenSec + intervalSec)
              : (Math.floor(nowSec / intervalSec) + 1) * intervalSec;
            const entry = {
              data: localParsed,
              rawJson: localJson,
              storedAt: Date.now(),
              storedAtSec: nowSec,
              openSec: localOpenSec,
              closeSec: localCloseSec,
              symbol,
              interval,
              outputsize
            };
            localCandleCache.set(cacheKey, entry);
            const existingFbLen = localCandleCache.get(fallbackKey)?.data?.values?.length || 0;
            if (localParsed.values.length >= existingFbLen) {
              localCandleCache.set(fallbackKey, entry);
            }
            saveCandleCacheToFile();
            res.writeHead(200, {
              ...localHeaders,
              'Content-Type': 'application/json; charset=utf-8',
              'Access-Control-Allow-Origin': '*',
              'X-AmyFX-Market-Cache': localHeaders['X-AmyFX-Market-Cache'] || 'LOCAL_MULTIPOOL_FRESH',
              'Cache-Control': 'no-store'
            });
            res.end(localJson);
            return;
          }
        } catch (_) {
          // Fall through to upstream Vercel + SQLite fallback
        }
      }

      // If cache is expired or missing, fetch from upstream Vercel
      try {
        const isIntraday = !['1day', '1week'].includes(interval);
        const upstreamSize = (isWeekend && isIntraday)
          ? Math.max(reqOutputSize + 220, interval === '5min' ? 850 : interval === '1min' ? 1500 : 500)
          : reqOutputSize;
        const upstreamParams = new URLSearchParams(parsedUrl.searchParams);
        upstreamParams.set('outputsize', String(upstreamSize));
        const upstream = await fetch(`https://amy-fx.vercel.app/api/twelvedata?${upstreamParams.toString()}`, {
          headers: { 'Accept': 'application/json' },
          signal: AbortSignal.timeout(12000)
        });
        let dataText = await upstream.text();
        let parsed = null;
        try { parsed = JSON.parse(dataText); } catch (_) {}

        if (parsed && Array.isArray(parsed.values) && isIntraday) {
          const cleanValues = parsed.values.filter(v => {
            if (v?.amyfxSyntheticCurrent) return false;
            const dt = v?.datetime;
            if (!dt) return false;
            const norm = dt.endsWith('Z') ? dt : dt.replace(' ', 'T') + 'Z';
            const ms = Date.parse(norm);
            if (!Number.isFinite(ms)) return false;
            return !isWeekendClosure(Math.floor(ms / 1000));
          }).slice(0, reqOutputSize);
          if (cleanValues.length > 0) {
            parsed.values = [{ ...cleanValues[0], amyfxSyntheticCurrent: true }, ...cleanValues];
            dataText = JSON.stringify(parsed);
          }
        }

        const is429 = upstream.status === 429 || (parsed && (parsed.status === 'error' && /429|rate limit/i.test(parsed.message || '')));

        let openSec = 0;
        if (parsed?.values?.[0]?.datetime) {
          const dt = parsed.values[0].datetime;
          const norm = dt.endsWith('Z') ? dt : dt.replace(' ', 'T') + 'Z';
          const ms = Date.parse(norm);
          if (Number.isFinite(ms)) openSec = Math.floor(ms / 1000);
        }

        const maxAllowedAge = isWeekend ? (72 * 3600) : 172800;
        const isUpstreamStale = Boolean(
          parsed?.staleFallback === true ||
          parsed?.rateLimited === true ||
          /stale/i.test(parsed?.source || '') ||
          (openSec > 0 && (nowSec - openSec) > maxAllowedAge)
        );

        const isValid = upstream.status === 200 && parsed && parsed.status !== 'error' && Array.isArray(parsed.values) && parsed.values.length > 0 && !isUpstreamStale;

        if (isValid) {
          const closeSec = (openSec && openSec <= nowSec + 60)
            ? (openSec + intervalSec)
            : (Math.floor(nowSec / intervalSec) + 1) * intervalSec;
          const entry = {
            data: parsed,
            rawJson: dataText,
            storedAt: Date.now(),
            storedAtSec: nowSec,
            openSec,
            closeSec,
            symbol,
            interval,
            outputsize
          };
          localCandleCache.set(cacheKey, entry);
          const existingFbLen = localCandleCache.get(fallbackKey)?.data?.values?.length || 0;
          if (parsed.values.length >= existingFbLen) {
            localCandleCache.set(fallbackKey, entry);
          }
          saveCandleCacheToFile();

          res.writeHead(200, {
            'Content-Type': 'application/json; charset=utf-8',
            'Access-Control-Allow-Origin': '*',
            'X-AmyFX-Market-Cache': 'UPSTREAM_FRESH',
            'Cache-Control': 'no-store'
          });
          res.end(dataText);
          return;
        }

        // Upstream failed or returned stale fallback / 429. Try local SQLite DB fallback!
        const sqliteCandles = await getLocalSqliteCandles(interval, parseInt(outputsize, 10) || 300);
        if (sqliteCandles && sqliteCandles.values && sqliteCandles.values.length > 0) {
          let sOpenSec = 0;
          const sDt = sqliteCandles.values[0]?.datetime;
          if (sDt) {
            const sMs = Date.parse(sDt);
            if (Number.isFinite(sMs)) sOpenSec = Math.floor(sMs / 1000);
          }
          const sCloseSec = (sOpenSec && sOpenSec <= nowSec + 60)
            ? (sOpenSec + intervalSec)
            : (Math.floor(nowSec / intervalSec) + 1) * intervalSec;
          const sEntry = {
            data: sqliteCandles,
            rawJson: JSON.stringify(sqliteCandles),
            storedAt: Date.now(),
            storedAtSec: nowSec,
            openSec: sOpenSec,
            closeSec: sCloseSec,
            symbol,
            interval,
            outputsize
          };
          localCandleCache.set(cacheKey, sEntry);
          localCandleCache.set(fallbackKey, sEntry);
          saveCandleCacheToFile();

          res.writeHead(200, {
            'Content-Type': 'application/json; charset=utf-8',
            'Access-Control-Allow-Origin': '*',
            'X-AmyFX-Market-Cache': 'LOCAL_SQLITE_HIT',
            'Cache-Control': 'no-store'
          });
          res.end(JSON.stringify(sqliteCandles));
          return;
        }

        // If upstream returned 429 or rate limit or error, use local cached data if available
        if (cached && cached.data) {
          res.writeHead(200, {
            'Content-Type': 'application/json; charset=utf-8',
            'Access-Control-Allow-Origin': '*',
            'X-AmyFX-Market-Cache': is429 ? 'RATE_LIMIT_FALLBACK' : 'STALE_FALLBACK',
            'Cache-Control': 'no-store'
          });
          res.end(cached.rawJson || JSON.stringify(cached.data));
          return;
        }

        res.writeHead(upstream.status === 429 ? 200 : upstream.status, {
          'Content-Type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': '*',
          'Cache-Control': 'no-store'
        });
        res.end(dataText);
        return;
      } catch (err) {
        if (cached && cached.data) {
          res.writeHead(200, {
            'Content-Type': 'application/json; charset=utf-8',
            'Access-Control-Allow-Origin': '*',
            'X-AmyFX-Market-Cache': 'OFFLINE_FALLBACK',
            'Cache-Control': 'no-store'
          });
          res.end(cached.rawJson || JSON.stringify(cached.data));
          return;
        }
        res.writeHead(502, {
          'Content-Type': 'application/json; charset=utf-8',
          'Access-Control-Allow-Origin': '*'
        });
        res.end(JSON.stringify({ status: 'error', message: err.message }));
        return;
      }
    }

    if (pathname === '/api/news') {
      try {
        const handler = (await import('../api/news.js')).default;
        const fakeReq = {
          ...req,
          query: Object.fromEntries(parsedUrl.searchParams.entries()),
          headers: req.headers,
          method: req.method
        };
        let statusCode = 200;
        const outHeaders = {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json; charset=utf-8'
        };
        const fakeRes = {
          setHeader: (k, v) => { outHeaders[k] = v; },
          status: (c) => { statusCode = c; return fakeRes; },
          json: (d) => {
            res.writeHead(statusCode, outHeaders);
            res.end(JSON.stringify(d));
          },
          end: () => res.end()
        };
        await handler(fakeReq, fakeRes);
        return;
      } catch (e) {
        // Fallback to Vercel live
        try {
          const upstream = await fetch(`https://amy-fx.vercel.app/api/news${parsedUrl.search}`);
          const data = await upstream.text();
          res.writeHead(upstream.status, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
          res.end(data);
          return;
        } catch (fetchErr) {
          res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: 'news_unavailable', message: fetchErr.message }));
          return;
        }
      }
    }

    if (pathname === '/api/academy-reading') {
      try {
        const handler = (await import('../lib/api-academy-reading.mjs')).default;
        let statusCode = 200;
        const outHeaders = {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json; charset=utf-8'
        };
        const fakeRes = {
          setHeader: (k, v) => { outHeaders[k] = v; },
          status: (c) => { statusCode = c; return fakeRes; },
          json: (d) => {
            res.writeHead(statusCode, outHeaders);
            res.end(JSON.stringify(d));
          },
          send: (d) => {
            res.writeHead(statusCode, outHeaders);
            res.end(typeof d === 'string' ? d : JSON.stringify(d));
          }
        };
        const parsedUrl = new URL(req.url, 'http://localhost');
        const fakeReq = {
          method: req.method,
          headers: req.headers,
          query: Object.fromEntries(parsedUrl.searchParams),
          body: {}
        };
        if (req.method === 'POST') {
          let bodyStr = '';
          let tooLarge = false;
          req.on('data', chunk => {
            if (tooLarge) return;
            bodyStr += chunk;
            if (bodyStr.length > 2 * 1024 * 1024) {
              tooLarge = true;
              res.writeHead(413, { 'Content-Type': 'application/json; charset=utf-8' });
              res.end(JSON.stringify({ ok: false, error: 'Payload too large' }));
            }
          });
          req.on('end', async () => {
            if (tooLarge) return;
            try {
              try { fakeReq.body = bodyStr ? JSON.parse(bodyStr) : {}; } catch (_) {}
              await handler(fakeReq, fakeRes);
            } catch (err) {
              if (!res.writableEnded) {
                res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({ ok: false, error: err?.message || 'Internal error' }));
              }
            }
          });
          return;
        }
        return await handler(fakeReq, fakeRes);
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: false, error: err.message }));
        return;
      }
    }

    if (pathname === '/api/heatmap' || pathname === '/api/liquidity' || pathname === '/api/learning-live-example' || pathname === '/api/macro-snapshot') {
      try {
        const handlerModule = pathname === '/api/heatmap'
          ? '../api/heatmap.js'
          : pathname === '/api/liquidity'
            ? '../api/liquidity.js'
            : pathname === '/api/macro-snapshot'
              ? '../api/macro-snapshot.js'
              : '../api/learning-live-example.js';
        const handler = (await import(handlerModule)).default;
        let statusCode = 200;
        const outHeaders = {
          'Access-Control-Allow-Origin': '*',
          'Content-Type': 'application/json; charset=utf-8'
        };
        const fakeRes = {
          setHeader: (k, v) => { outHeaders[k] = v; },
          status: (c) => { statusCode = c; return fakeRes; },
          json: (d) => {
            res.writeHead(statusCode, outHeaders);
            res.end(JSON.stringify(d));
          },
          send: (d) => {
            res.writeHead(statusCode, outHeaders);
            res.end(typeof d === 'string' ? d : JSON.stringify(d));
          },
          end: (d) => {
            res.writeHead(statusCode, outHeaders);
            res.end(d);
          }
        };
        const fakeReq = {
          method: req.method,
          headers: req.headers,
          query: Object.fromEntries(parsedUrl.searchParams.entries())
        };
        await handler(fakeReq, fakeRes);
        return;
      } catch (err) {
        res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
        res.end(JSON.stringify({ ok: false, error: err.message }));
        return;
      }
    }

    // --- AMY FX PRO GEMINI AI BRIDGE (/api/gemini-config, /api/gemini-chat, /api/mt5-scan, /api/pattern-intelligence) ---
    if (pathname === '/api/gemini-config' || pathname === '/api/gemini-chat' || pathname === '/api/mt5-scan' || pathname === '/api/pattern-intelligence') {
      const dispatchGemini = async (rawBody = '') => {
        try {
          const handlerModule = pathname === '/api/gemini-config'
            ? '../lib/api-gemini-config.mjs'
            : pathname === '/api/mt5-scan'
              ? '../api/mt5-scan.js'
              : pathname === '/api/pattern-intelligence'
                ? '../api/pattern-intelligence.js'
                : '../api/gemini-chat.js';
          const handler = (await import(handlerModule)).default;
          let statusCode = 200;
          const outHeaders = {
            'Access-Control-Allow-Origin': '*',
            'Content-Type': 'application/json; charset=utf-8'
          };
          const fakeRes = {
            setHeader: (k, v) => { outHeaders[k] = v; },
            status: (c) => { statusCode = c; return fakeRes; },
            json: (d) => {
              res.writeHead(statusCode, outHeaders);
              res.end(JSON.stringify(d));
            },
            send: (d) => {
              res.writeHead(statusCode, outHeaders);
              res.end(typeof d === 'string' ? d : JSON.stringify(d));
            },
            end: (d) => {
              res.writeHead(statusCode, outHeaders);
              res.end(d);
            }
          };
          let parsedBody = rawBody;
          if (rawBody && typeof rawBody === 'string') {
            try { parsedBody = JSON.parse(rawBody); } catch (_) {}
          }
          const fakeReq = {
            method: req.method,
            headers: req.headers,
            query: Object.fromEntries(parsedUrl.searchParams.entries()),
            body: parsedBody
          };
          await handler(fakeReq, fakeRes);
        } catch (err) {
          res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
          res.end(JSON.stringify({ ok: false, error: err.message }));
        }
      };

      if (req.method === 'POST') {
        let body = '';
        let tooLarge = false;
        const MAX_BODY_BYTES = 7 * 1024 * 1024;
        req.on('data', chunk => {
          if (tooLarge) return;
          body += chunk;
          if (body.length > MAX_BODY_BYTES) {
            tooLarge = true;
            res.writeHead(413, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
            res.end(JSON.stringify({ ok: false, error: 'Ukuran payload melebihi batas 7 MB.' }));
          }
        });
        req.on('end', () => {
          if (!tooLarge) dispatchGemini(body);
        });
      } else {
        await dispatchGemini('');
      }
      return;
    }


    let safePath = path.normalize(pathname).replace(/^(\.\.[\/\\])+/, '').replace(/^[\\\/]+/, '');
    if (safePath.startsWith('assets' + path.sep)) {
      safePath = safePath.slice(('assets' + path.sep).length);
    } else if (safePath === 'assets') {
      safePath = '';
    }

    if (/^(?:\.env|\.git|node_modules)(?:[\/\\]|$)/i.test(safePath)) {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      res.end('Forbidden');
      return;
    }

    let targetPath = path.join(ROOT_DIR, safePath);

    if (!targetPath.startsWith(ROOT_DIR)) {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      res.end('Forbidden');
      return;
    }

    if (!fs.existsSync(targetPath)) {
      if (safePath === path.join('apps', 'academy', 'trading-practice', 'vendor', 'lightweight-charts.standalone.production.js')) {
        const npmChartBundle = path.join(REPO_ROOT_DIR, 'node_modules', 'lightweight-charts', 'dist', 'lightweight-charts.standalone.production.js');
        if (fs.existsSync(npmChartBundle)) {
          targetPath = npmChartBundle;
        }
      }
      // Check if it's an academy bagian old lesson URL: apps/academy/(bagian-[^/]+)/([^/]+).html
      const lessonMatch = safePath.match(/^apps[\\\/]academy[\\\/](bagian-[^\\\/]+)[\\\/]([^\\\/]+)\.html$/);
      if (lessonMatch && lessonMatch[2] !== 'index') {
        const rewritten = `/apps/academy/${lessonMatch[1]}/index.html#${lessonMatch[2]}`;
        res.writeHead(302, { Location: rewritten });
        res.end();
        return;
      }
    }

    if (fs.existsSync(targetPath)) {
      const stat = fs.statSync(targetPath);
      if (stat.isDirectory()) {
        if (!pathname.endsWith('/')) {
          res.writeHead(302, { Location: pathname + '/' + (parsedUrl.search || '') });
          res.end();
          return;
        }
        const indexHtml = path.join(targetPath, 'index.html');
        if (fs.existsSync(indexHtml)) {
          targetPath = indexHtml;
        } else {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Index file not found in directory');
          return;
        }
      }
    } else {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      const errorPage = path.join(ROOT_DIR, 'error.html');
      if (fs.existsSync(errorPage)) {
        res.end(fs.readFileSync(errorPage));
      } else {
        res.end('<h1>404 Not Found</h1><p>File tidak ditemukan.</p>');
      }
      return;
    }

    const stat = fs.statSync(targetPath);
    const ext = path.extname(targetPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    const range = req.headers.range;
    if (range && (ext === '.mp4' || ext === '.mp3')) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
      const chunksize = end - start + 1;
      const stream = fs.createReadStream(targetPath, { start, end });
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': contentType,
        'Cache-Control': 'no-cache'
      });
      if (req.method === 'HEAD') {
        res.end();
      } else {
        stream.pipe(res);
      }
      return;
    }

    const etag = `W/"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
    const isCompressible = stat.size >= 1024 && (
      ext === '.js' || ext === '.mjs' || ext === '.css' || ext === '.html' || ext === '.json' || ext === '.svg'
    );

    if (req.headers['if-none-match'] === etag) {
      res.writeHead(304, {
        'ETag': etag,
        'Cache-Control': 'no-cache',
        'Vary': 'Accept-Encoding'
      });
      res.end();
      return;
    }

    const acceptEncoding = String(req.headers['accept-encoding'] || '').toLowerCase();
    const chosenEncoding = isCompressible
      ? (acceptEncoding.includes('br') ? 'br' : (acceptEncoding.includes('gzip') ? 'gzip' : ''))
      : '';

    const headers = {
      'Content-Type': contentType,
      'ETag': etag,
      'Cache-Control': 'no-cache',
      'Vary': 'Accept-Encoding',
      'Accept-Ranges': 'bytes'
    };

    if (chosenEncoding) {
      headers['Content-Encoding'] = chosenEncoding;
    } else {
      headers['Content-Length'] = stat.size;
    }

    res.writeHead(200, headers);

    if (req.method === 'HEAD') {
      res.end();
    } else if (chosenEncoding === 'br') {
      fs.createReadStream(targetPath).pipe(zlib.createBrotliCompress({
        params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 }
      })).pipe(res);
    } else if (chosenEncoding === 'gzip') {
      fs.createReadStream(targetPath).pipe(zlib.createGzip({ level: 6 })).pipe(res);
    } else {
      fs.createReadStream(targetPath).pipe(res);
    }
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Server Error: ' + err.message);
  }
};

const server = http.createServer(requestHandler);

server.listen(PORT, HOST, () => {
  console.log('====================================================');
  console.log('  AMY FX — LOCAL WEB SERVER AKTIF');
  console.log('====================================================');
  console.log(`  > Akses Langsung di Browser:`);
  console.log(`    👉 http://localhost:${PORT}`);
  console.log(`    👉 http://127.0.0.1:${PORT}`);
  console.log('');
  console.log(`  > Modul Cepat:`);
  console.log(`    - Beranda / Profil : http://localhost:${PORT}/index.html`);
  console.log(`    - Mapping Gold     : http://localhost:${PORT}/apps/mapping/`);
  console.log(`    - Jurnal & Habits  : http://localhost:${PORT}/apps/journal/`);
  console.log(`    - Market Intel     : http://localhost:${PORT}/apps/market-intel/`);
  console.log(`    - Academy          : http://localhost:${PORT}/apps/academy/`);
  console.log('====================================================');

  if (process.env.ENABLE_ALT_PORT === '1') {
    const altPort = PORT === 8080 ? 8081 : 8080;
    const altServer = http.createServer(requestHandler);
    altServer.on('error', () => {});
    altServer.listen(altPort, HOST, () => {
      console.log(`  > Akses Mirror (Port Alternatif):`);
      console.log(`    👉 http://localhost:${altPort}`);
      console.log('====================================================');
    });
  }
});

