/* Amy FX PWA service worker */
'use strict';

const VERSION = 'amyfx-3b1922c647e7-pro-pwa-v2';
const SHELL_CACHE = `amyfx-pro-pwa-shell-${VERSION}`;
const STATIC_CACHE = `amyfx-pro-pwa-static-${VERSION}`;
const DATA_CACHE = `amyfx-pro-pwa-data-${VERSION}`;
const CACHE_PREFIX = 'amyfx-pro-pwa-';
const BASE_URL = new URL('./', self.location.href);
const BASE_PATH = BASE_URL.pathname.endsWith('/') ? BASE_URL.pathname : `${BASE_URL.pathname}/`;
const appUrl = path => new URL(path, BASE_URL).href;

// Exact public files from this release. Dynamic data and personal storage are
// never looked up by this new cache policy.
const PUBLIC_FILES = [];
const publicFiles = new Set(PUBLIC_FILES);
const SHELL = ['index.html','offline.html','manifest.webmanifest','platform-adapter.js',
  'member-auth.js','pwa-bootstrap.js','pwa-navigation.js','pwa-push-test.js'].map(appUrl);

async function precacheIndividually() {
  const cache = await caches.open(SHELL_CACHE);
  await Promise.allSettled(SHELL.map(async (url) => {
    const request = new Request(url, { cache: 'reload', credentials: 'omit' });
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response);
  }));
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    await precacheIndividually();
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(CACHE_PREFIX) && ![SHELL_CACHE, STATIC_CACHE, DATA_CACHE].includes(name))
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

function isStaticAsset(request, url) {
  if (request.destination && ['style', 'script', 'image', 'font', 'worker'].includes(request.destination)) return true;
  return /\.(?:css|js|mjs|png|jpe?g|gif|svg|webp|ico|woff2?|ttf|otf|json|txt|pine)$/i.test(url.pathname);
}

function isDataRequest(url) {
  return url.pathname.includes('/api/') ||
    url.hostname.includes('supabase.co') ||
    url.hostname.includes('twelvedata.com') ||
    url.pathname.includes('/functions/v1/');
}

function isLivePriceStream(url) {
  return url.pathname.endsWith('/functions/v1/pwa-live-price') ||
    url.pathname.endsWith('/api/pwa-live-price') || url.pathname.endsWith('/api/live-price');
}

async function networkFirst(request, cacheName, timeoutMs) {
  const cache = await caches.open(cacheName);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs || 8000);
  try {
    const response = await fetch(request, { signal: controller.signal });
    if (response && (response.ok || response.type === 'opaque')) {
      cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function publicPath(url) {
  if (url.origin !== BASE_URL.origin || !url.pathname.startsWith(BASE_PATH)) return null;
  let relative = url.pathname.slice(BASE_PATH.length);
  if (!relative || relative.endsWith('/')) relative += 'index.html';
  return publicFiles.has(relative) ? relative : null;
}

async function publicCacheFirst(relative, event) {
  const key = appUrl(relative);
  let cache;
  try {
    cache = await caches.open(relative.endsWith('.html') ? SHELL_CACHE : STATIC_CACHE);
    const cached = await cache.match(key);
    if (cached) return cached;
    // An install may have already downloaded the small public shell.
    const shell = await caches.open(SHELL_CACHE);
    const installed = await shell.match(key);
    if (installed) return installed;
  } catch (_) { /* Storage disabled/full: load directly from network. */ }
  const response = await fetch(key, {cache:'reload', credentials:'omit'});
  if (cache && response.ok && !response.redirected) {
    // Do not wait for a full download/cache write before the browser renders.
    event.waitUntil(cache.put(key, response.clone()).catch(() => {}));
  }
  return response;
}

async function handleNavigation(request, relative, event) {
  try {
    // Only known build pages are cacheable. Unknown paths keep their real 404.
    return relative ? await publicCacheFirst(relative, event) : await fetch(request);
  } catch (_) {
    try {
      const cache = await caches.open(SHELL_CACHE);
      const offline = await cache.match(appUrl('offline.html'));
      if (offline) return offline;
    } catch (_) {}
    return new Response('Koneksi terputus.', {status:503});
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (request.headers.has('Authorization')) return;

  if (request.mode === 'navigate' && url.origin === self.location.origin && url.pathname.startsWith(BASE_PATH)) {
    event.respondWith(handleNavigation(request, publicPath(url), event));
    return;
  }

  // Streaming live prices must never be cached or wrapped in the 10-second data timeout.
  if (isLivePriceStream(url)) {
    event.respondWith(fetch(request));
    return;
  }

  // Voice broker availability and configuration must never be served stale.
  if (url.pathname.startsWith('/api/amy-live-')) {
    event.respondWith(fetch(request));
    return;
  }

  // Authenticated data and provider responses must not be saved in a shared cache.
  if (url.hostname.endsWith('.supabase.co')) {
    event.respondWith(fetch(request));return;
  }
  // Calendar freshness belongs to the loader. A cached HTTP 200 must never
  // masquerade as a successful network refresh of the economic calendar.
  if (url.origin === 'https://biquote.io' && url.pathname === '/api/calendar') {
    event.respondWith(fetch(request, {cache:'no-store'}));
    return;
  }
  // Kompas reference quotes and dated observations must reach their own loader
  // directly. An HTTP cache must not relabel an old observation as live.
  if ((url.origin==='https://biquote.io' && (
    (url.pathname==='/api/latest' && url.searchParams.getAll('symbols').join(',')==='DXY,XAUUSD,XAGUSD') ||
    (/^\/api\/(DXY|XAUUSD|XAGUSD)\/ohlc$/.test(url.pathname) && url.searchParams.get('interval')==='1d' && url.searchParams.get('limit')==='5')
  )) || (url.origin==='https://data.financialresearch.gov' && url.pathname==='/v1/series/timeseries' && url.searchParams.get('mnemonic')==='TYLD-TCMR-10Yr-A')) {
    event.respondWith(fetch(request,{cache:'no-store'}));return;
  }
  // The Home/Kompas loader owns macro freshness and its last-good local snapshot.
  // Never return a previously cached HTTP 200 as a successful network refresh.
  if (url.pathname === '/api/macro-snapshot') {
    event.respondWith(fetch(request, {cache:'no-store'}));
    return;
  }
  // SM News owns its last valid local archive. Never return a SW cached HTTP
  // success as fresh news/notification evidence after a network outage.
  if (url.origin === 'https://amy-fx.vercel.app' && url.pathname === '/api/news' && url.searchParams.get('source') === 'telegram') {
    event.respondWith(fetch(request,{cache:'no-store'}));
    return;
  }
  // Replay catalogue and archive downloads must not appear live from a stale
  // proxy HTTP 200. The UI handles unavailable services and manual imports.
  if (['https://amy-fx.vercel.app','https://amy-backtest.suhaimitoamy.workers.dev'].includes(url.origin) && url.pathname === '/api/candles') {
    event.respondWith(fetch(request, {cache:'no-store'}));
    return;
  }
  if (isDataRequest(url)) {
    event.respondWith(networkFirst(request, DATA_CACHE, 10000).catch(() => fetch(request)));
    return;
  }

  const relative = publicPath(url);
  if (relative && isStaticAsset(request, url)) {
    event.respondWith(publicCacheFirst(relative, event));
  }
});

function readPushPayload(event) {
  if (!event.data) return {};
  try {
    return event.data.json();
  } catch (_) {
    try { return { body: event.data.text() }; } catch (_) { return {}; }
  }
}

async function notifyOpenClients(detail) {
  const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  await Promise.all(windows.map(client => client.postMessage({
    type: 'AMYFX_PUSH_RECEIVED',
    detail
  })));
}

async function setUnreadBadge() {
  try {
    if (self.navigator && typeof self.navigator.setAppBadge === 'function') {
      await self.navigator.setAppBadge();
    }
  } catch (error) {
    console.warn('Amy FX badge gagal diperbarui', error);
  }
}

async function clearUnreadBadge() {
  try {
    if (self.navigator && typeof self.navigator.clearAppBadge === 'function') {
      await self.navigator.clearAppBadge();
    }
  } catch (_) {}
}

async function displayPushNotification(payload) {
  const title = payload.title || payload.notification?.title || 'Amy FX';
  const body = payload.body || payload.notification?.body || payload.text || 'Informasi baru tersedia.';
  const targetUrl = new URL(
    payload.target_url || payload.url || payload.data?.url || 'assets/apps/market-intel/index.html',
    BASE_URL
  ).href;
  const newsId = String(payload.news_id || payload.id || '');
  const tag = payload.tag || (newsId ? `amyfx-news-${newsId}` : `amyfx-update-${Date.now()}`);
  const data = {
    url: targetUrl,
    newsId,
    source: payload.source || '',
    type: payload.type || 'news'
  };

  const options = {
    body,
    icon: appUrl('icons/amy-fx-192.png'),
    badge: appUrl('icons/amy-fx-192.png'),
    tag,
    renotify: true,
    silent: false,
    timestamp: Date.now(),
    data
  };

  let fallback = false;
  try {
    await self.registration.showNotification(title, options);
  } catch (error) {
    fallback = true;
    console.error('Amy FX notification options fallback', error);
    await self.registration.showNotification(title, { body, tag, data });
  }

  await Promise.allSettled([
    setUnreadBadge(),
    notifyOpenClients({
      received: true,
      displayed: true,
      fallback,
      type: data.type,
      newsId,
      tag,
      receivedAt: Date.now()
    })
  ]);
}

self.addEventListener('push', event => {
  const payload = readPushPayload(event);
  event.waitUntil(displayPushNotification(payload));
});

self.addEventListener('pushsubscriptionchange', event => {
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    await Promise.all(windows.map(client => client.postMessage({ type: 'AMYFX_PUSH_SUBSCRIPTION_CHANGED' })));
  })());
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || './', BASE_URL).href;

  event.waitUntil((async () => {
    await clearUnreadBadge();
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if ('focus' in client) {
        if ('navigate' in client) await client.navigate(target);
        return client.focus();
      }
    }
    if (self.clients.openWindow) return self.clients.openWindow(target);
    return null;
  })());
});
