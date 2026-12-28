import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../../../build/pwa/',import.meta.url)));
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const r=p=>fs.readFileSync(p,'utf8');
const config=JSON.parse(r('pwa-config.json')),manifest=JSON.parse(r('manifest.webmanifest'));
assert.equal(config.authRequired,false);
assert.equal(config.webPushEnabled,true);
assert.equal(config.calendarPushEnabled,false);
assert.ok(fs.existsSync('calendar-push/client.js')&&fs.existsSync('calendar-push/sw.js'));
assert.equal(config.apiBaseUrl,'https://amy-fx.vercel.app');
assert.equal(config.livePriceStreamEndpoint,'wss://biquote.io/hubs/tick');
assert.match(config.authEndpoint,/^https:\/\//);
assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');assert.equal(manifest.display,'standalone');
for(const icon of manifest.icons)assert.ok(fs.existsSync(icon.src),icon.src);
const pages=['index.html','assets/index.html','assets/apps/mapping/index.html','assets/apps/market-intel/index.html','assets/apps/journal/index.html','assets/apps/academy/index.html','assets/apps/academy/belajar/index.html','assets/apps/academy/trading-practice/candle-replay.html'];
for(const page of pages){
 const html=r(page);
 const base=page==='index.html'?'assets':path.dirname(page);
 if(page==='index.html')assert.ok(html.includes('<base href="./assets/">'));
 for(const name of ['platform-adapter.js','member-auth.js','pwa-live-price-bridge.js','pwa-bootstrap.js','pwa-update-bridge.js']){
  const m=[...html.matchAll(/<script[^>]+src="([^"]+)"/g)].find(x=>x[1].endsWith('/'+name));
  assert.ok(m,page+' missing '+name);assert.equal(path.normalize(path.join(base,m[1])),name);
 }
 assert.doesNotMatch(html,/<script[^>]+update-checker\.js/i);
}
assert.equal(fs.existsSync('assets/update-checker.js'),false);
const bridge=r('pwa-live-price-bridge.js');
const direct=r('assets/apps/shared/biquote-stream.js');
assert.ok(direct.includes('amyfx:price-tick')&&direct.includes('amyfx:twelvedata-price'));
assert.ok(bridge.includes('biquote-stream.js')&&direct.includes('wss://biquote.io/hubs/tick'));
assert.doesNotMatch(bridge,/api\.twelvedata\.com|Authorization:\s*`Bearer|TWELVEDATA_API_KEY/);
assert.ok(r('assets/apps/shared/biquote-feed.js').includes('closedHour'));
const sw=r('service-worker.js');
assert.doesNotMatch(sw,/"calendar-push\/sw\.js"/);
assert.match(r('pwa-bootstrap.js'),/calendarPushClient/);
for(const event of ['install','activate','fetch','push','notificationclick'])assert.ok(sw.includes("addEventListener('"+event+"'"));
assert.ok(sw.includes("url.pathname.endsWith('/api/live-price')"));
assert.ok(sw.includes("request.headers.has('Authorization')"));
assert.ok(sw.includes("const CACHE_PREFIX = 'amyfx-pro-pwa-'") && r('platform-adapter.js').includes("name.indexOf('amyfx-pro-pwa-')"));
assert.ok(!sw.includes("const CACHE_PREFIX = 'amyfx-pwa-'"));
assert.ok(!fs.existsSync('pwa-overlays')&&!fs.existsSync('tests')&&!fs.existsSync('.git'));
assert.ok(r('assets/apps/journal/app-core.js').includes('if(window.AmyPlatform?.isPWA)return;'));
assert.ok(r('assets/apps/shared/github-cloud-sync.js').includes('Personal cloud sync is disabled'));
assert.doesNotMatch(r('assets/apps/shared/github-cloud-sync.js'),/api\.github\.com|fetch\(/);
assert.doesNotMatch(r('assets/app.js'),/id="ghSyncTokenInput"/);
for(const rel of ['apps/journal/app-core.js','apps/academy/trading-practice/assets/js/storage.js','apps/shared/home-account-cockpit.js','app.js']){
 const source=r('assets/'+rel);
 assert.ok(source.includes('amyfx.pwa.guest.v1.tradingLibraryManager.'),rel);
 assert.doesNotMatch(source,/["']tradingLibraryManager\./,rel);
}
assert.ok(r('assets/apps/journal/app-core.js').includes('amyfx.pwa.guest.v1.tradingLibraryManager.files'));
assert.ok(r('assets/apps/academy/trading-practice/assets/js/storage.js').includes('amyfx.pwa.guest.v1.amy_fx_trading_practice_v1'));
assert.ok(r('assets/apps/journal/app.js').includes('AmyFXAuth.requireAuth'));
assert.ok(r('assets/apps/academy/assets/js/auth.js').includes('AmyFXAuth.requireAuth'));
assert.ok(r('assets/apps/academy/trading-practice/assets/js/indicator-studio.js').includes('!root.AmyPlatform?.isPWA'));
assert.ok(r('pwa-bootstrap.js').includes('pushManager.subscribe'));
for(const f of ['service-worker.js','platform-adapter.js','member-auth.js','pwa-bootstrap.js','pwa-live-price-bridge.js','pwa-update-bridge.js','pwa-navigation.js'])new Function(r(f));
console.log('PWA validation passed: 8 key entry points, auth, installation, web-only update, stream, Pine sandbox and service worker safeguards.');
