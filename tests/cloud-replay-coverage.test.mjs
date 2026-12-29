import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import handler, { DATASET_RELEASE_BASES, mergeDatasetManifests, fetchDatasetManifest } from '../api/candles.js';

function item(month, variant = 'AUDITED') {
  const code = String(month).padStart(2, '0');
  return { month, monthStr: code, label: 'Month ' + month, file: 'XAUUSD_2026_' + code + '_' + variant + '.zip', size: 100, sizeKb: 1 };
}

test('catalogue merges valid months across releases without inventing missing months or overwriting priority', () => {
  const result = mergeDatasetManifests([
    { sourceId: 'legacy', manifest: { 2026: [item(1), item(9), { ...item(3), file: '../bad.zip' }] } },
    { sourceId: 'pro', manifest: { 2026: [item(9, 'SECOND'), item(10), item(12), { ...item(8), month: 5 }] } }
  ]);
  assert.deepEqual(result['2026'].map(({month, sourceId}) => [month, sourceId]), [[1,'legacy'], [9,'legacy'], [10,'pro'], [12,'pro']]);
  assert.equal(result['2026'][1].file, item(9).file);
});

test('catalogue still works when legacy release is unavailable', async () => {
  const priorFetch = globalThis.fetch;
  try {
    globalThis.fetch = async url => url.startsWith(DATASET_RELEASE_BASES[0])
      ? { ok: false, status: 404 } : { ok: true, json: async () => ({2026:[item(9)]}) };
    const result = await fetchDatasetManifest();
    assert.deepEqual(result.sources, ['pro']);
    assert.deepEqual(result.manifest['2026'].map(m => m.sourceId), ['pro']);
  } finally { globalThis.fetch = priorFetch; }
});

function fakeResponse() {
  return {
    code: 0, headers: {},
    setHeader(k,v) { this.headers[k]=v; },
    status(code) { this.code=code; return this; },
    json(body) { this.body=body; return this; },
    send(body) { this.body=body; return this; }
  };
}

test('archive request stays pinned to catalogue release and refuses arbitrary sources', async () => {
  const priorFetch = globalThis.fetch;
  const calls = [];
  try {
    globalThis.fetch = async url => {
      calls.push(url);
      return {ok:true,arrayBuffer:async()=>new ArrayBuffer(3)};
    };
    const res = fakeResponse();
    await handler({method:'GET',query:{file:item(9).file,source:'pro'}}, res);
    assert.deepEqual(calls,[DATASET_RELEASE_BASES[1] + '/' + item(9).file]);
    assert.equal(res.code,200);
    assert.equal(res.headers['X-AmyFX-Dataset-Source'],DATASET_RELEASE_BASES[1]);
    const invalid = fakeResponse();
    await handler({method:'GET',query:{file:item(9).file,source:'https://evil.invalid'}},invalid);
    assert.equal(invalid.code,400);
    assert.equal(calls.length,1);
  } finally { globalThis.fetch = priorFetch; }
});

const providerSource = readFileSync(new URL('../app/src/main/assets/apps/academy/trading-practice/assets/js/data-provider.js', import.meta.url),'utf8');
function createProvider(fetch, currentTime = () => 0, isPWA = false, origin = undefined) {
  class Clock extends Date { static now() { return currentTime(); } }
  const context = vm.createContext({URL, Date:Clock, fetch, AmyZipArchive:{}, AmyPlatform:{isPWA}, location:origin ? new URL(origin) : undefined, setTimeout, clearTimeout, AbortController});
  vm.runInContext(providerSource,context);
  return context.AmyPracticeData;
}

test('client refreshes catalogue after TTL rather than retaining stale months for entire session', async () => {
  let now = 1000;
  let calls = 0;
  const provider = createProvider(async () => ({
    ok:true,json:async()=>({2026:++calls===1?[item(9)]:[item(9),item(10)]})
  }),()=>now);
  assert.equal((await provider.loadCloudManifest())['2026'].length,1);
  assert.equal((await provider.loadCloudManifest())['2026'].length,1);
  assert.equal(calls,1);
  now+=300001;
  assert.equal((await provider.loadCloudManifest())['2026'].length,2);
  assert.equal(calls,2);
});

test('missing catalogue never downloads oversized yearly fallback or advertises absent month', async () => {
  const calls = [];
  const provider = createProvider(async url => {
    calls.push(url);
    return {ok:false,status:502};
  });
  await assert.rejects(provider.installCloudPack('2026','ALL'),/Daftar arsip bulanan belum tersedia/);
  assert.equal(calls.length,1);
  assert.match(calls[0],/manifest=1/);
  const existing = createProvider(async url => {
    assert.match(url,/manifest=1/);
    return {ok:true,json:async()=>({2026:[item(9)]})};
  });
  await assert.rejects(existing.installCloudPack('2026',item(10).file),/belum tersedia di Cloud/);
});

test('provider distinguishes failed HTTP responses, network, timeout, and invalid or empty catalogues', async () => {
  for (const [fetch, expected] of [
    [async () => ({ok:false,status:402}), /HTTP 402/],
    [async () => ({ok:false,status:429}), /HTTP 429/],
    [async () => ({ok:false,status:503}), /HTTP 503/],
    [async () => { throw new TypeError('network'); }, /jaringan atau akses browser/],
    [async () => { throw Object.assign(new Error('timeout'), { name:'TimeoutError' }); }, /Waktu tunggu/],
    [async () => ({ok:true,json:async()=>{throw new SyntaxError('invalid JSON');}}), /bukan JSON/],
    [async () => ({ok:true,json:async()=>({2026:[]})}), /Katalog kosong/],
    [async () => ({ok:true,json:async()=>({unexpected:'wrong'})}), /Struktur katalog/]
  ]) {
    const provider=createProvider(fetch);
    assert.equal(await provider.loadCloudManifest(),null);
    assert.equal(provider.getCloudCatalogState().mode,'unavailable');
    assert.match(provider.getCloudCatalogState().reason,expected);
  }
});

const GH_RELEASE_TAG = 'amyfx-market-dataset-8years';
function releaseMetadata(source, months) {
  return { tag_name: GH_RELEASE_TAG, draft:false, assets: months.map(m=>({
    name:m.file, size:m.size, state:'uploaded',
    browser_download_url: DATASET_RELEASE_BASES[source] + '/' + m.file
  })) };
}
test('PWA falls back to official CORS-capable release metadata, with manual ZIP only and source priority', async () => {
  const calls=[];
  const provider=createProvider(async url=>{
    calls.push(url);
    if (url.includes('manifest=1')) return {ok:false,status:402};
    if (url.includes('/Amy-fx/releases/')) return {ok:true,json:async()=>releaseMetadata(0,[item(1),item(9)])};
    if (url.includes('/Amy-fx-pro/releases/')) return {ok:true,json:async()=>releaseMetadata(1,[item(9,'SECOND'),item(10)])};
    throw new Error('ZIP must never be fetched automatically on manual fallback');
  },()=>1000,true);
  const result=await provider.loadCloudManifest();
  assert.deepEqual(Array.from(result['2026'], x=>[x.month,x.sourceId]),[[1,'legacy'],[9,'legacy'],[10,'pro']]);
  assert.equal(provider.getCloudCatalogState().mode,'manual');
  assert.match(provider.getCloudCatalogState().reason,/HTTP 402/);
  assert.equal(provider.getCloudArchiveDownloadUrl('2026',item(9).file),DATASET_RELEASE_BASES[0]+'/'+item(9).file);
  assert.equal(provider.getCloudArchiveDownloadUrl('2026',item(10).file),DATASET_RELEASE_BASES[1]+'/'+item(10).file);
  assert.equal(provider.getCloudArchiveDownloadUrl('2026','ALL'),null);
  assert.equal(provider.getCloudArchiveDownloadUrl('2026','../bad.zip'),null);
  await assert.rejects(provider.installCloudPack('2026',item(10).file),/Pemasangan otomatis tidak tersedia/);
  assert.equal(calls.length,3);
});

test('legacy unavailable is partial, unsafe asset metadata ignored, explicit retry restores proxy', async () => {
  let healthy=false;
  const provider=createProvider(async url=>{
    if (url.includes('manifest=1')) return healthy?{ok:true,json:async()=>({2026:[{...item(9),sourceId:'pro'}]})}:{ok:false,status:402};
    if (url.includes('/Amy-fx/releases/')) return {ok:false,status:404};
    const payload=releaseMetadata(1,[item(9),item(10),item(12)]);
    payload.assets[1].browser_download_url='https://evil.invalid/x.zip';
    payload.assets[2].size=0;
    payload.assets.push({name:'XAUUSD_2026_ALL.zip',size:100,state:'uploaded',browser_download_url:DATASET_RELEASE_BASES[1]+'/XAUUSD_2026_ALL.zip'});
    return {ok:true,json:async()=>payload};
  },()=>1000,true);
  assert.equal((await provider.loadCloudManifest())['2026'].length,1);
  assert.equal(provider.getCloudCatalogState().partial,true);
  assert.equal(provider.getCloudArchiveDownloadUrl('2026',item(10).file),null);
  healthy=true;
  assert.equal((await provider.loadCloudManifest(true))['2026'].length,1);
  assert.equal(provider.getCloudCatalogState().mode,'proxy');
  assert.equal(provider.getCloudArchiveDownloadUrl('2026',item(9).file),null);
});

test('non-PWA preserves server path and never calls GitHub metadata automatically', async () => {
  let calls=0;
  const provider=createProvider(async url=>{
    calls++;
    assert.match(url,/manifest=1/);
    return {ok:false,status:402};
  });
  assert.equal(await provider.loadCloudManifest(),null);
  assert.equal(calls,1);
});

test('malformed server filenames, dates, size, arbitrary sources never enter catalogue', async () => {
  const provider=createProvider(async()=>({ok:true,json:async()=>({2026:[
    {...item(1),file:'../bad.zip'}, {...item(2),size:0}, {...item(3),month:4},
    {...item(5),sourceId:'https://evil.invalid'}, {...item(6),sourceId:'pro'}
  ]})}));
  assert.deepEqual(Array.from((await provider.loadCloudManifest())['2026'],x=>x.month),[6]);
});

test('failed catalogue attempts are coalesced by cooldown until explicit retry',async()=>{
  let now=1000,calls=0;
  const provider=createProvider(async()=>{calls++;return {ok:false,status:402};},()=>now);
  assert.equal(await provider.loadCloudManifest(),null);
  assert.equal(await provider.loadCloudManifest(),null);
  assert.equal(calls,1);
  assert.equal(await provider.loadCloudManifest(true),null);
  assert.equal(calls,2);
  now+=300001;
  await provider.loadCloudManifest();
  assert.equal(calls,3);
});

test('readers await a forced catalogue refresh rather than receiving outdated cached metadata during mode transition',async()=>{
  let resolveFetch, calls=0;
  const provider=createProvider(async()=>{
    calls++;
    if(calls===1)return {ok:true,json:async()=>({2026:[{...item(9),sourceId:'pro'}]})};
    return new Promise(resolve=>{resolveFetch=resolve;});
  },()=>1000);
  await provider.loadCloudManifest();
  assert.equal(provider.getCloudCatalogState().mode,'proxy');
  const refreshed=provider.loadCloudManifest(true);
  const concurrent=provider.loadCloudManifest();
  assert.equal(provider.getCloudCatalogState().mode,'loading');
  resolveFetch({ok:false,status:402});
  assert.equal(await refreshed,null);
  assert.equal(await concurrent,null);
  assert.equal(provider.getCloudCatalogState().mode,'unavailable');
  assert.equal(calls,2);
});

test('Android app origin first uses the dedicated checksum proxy and requests no fallback when healthy',async()=>{
  let calls=[];
  const provider=createProvider(async url=>{
    calls.push(url);
    return {ok:true,json:async()=>({2026:[{...item(9),sourceId:'pro',digest:'sha256:'+'a'.repeat(64)}]})};
  },()=>1000,false,'https://appassets.androidplatform.net/assets/replay.html');
  assert.equal(provider.isAndroidCloudOrigin(),true);
  assert.equal(provider.supportsManualCloudCatalogue(),true);
  assert.equal((await provider.loadCloudManifest())['2026'].length,1);
  assert.equal(provider.getCloudCatalogState().mode,'proxy');
  assert.deepEqual(calls,['https://amy-backtest.suhaimitoamy.workers.dev/api/candles?manifest=1']);
});

test('Android app origin can use verified release metadata in manual mode after proxy fails',async()=>{
  const calls=[];
  const provider=createProvider(async url=>{
    calls.push(url);
    if(url.includes('manifest=1'))return {ok:false,status:402};
    if(url.includes('/Amy-fx/releases/'))return {ok:false,status:404};
    return {ok:true,json:async()=>releaseMetadata(1,[item(9)])};
  },()=>1000,false,'https://appassets.androidplatform.net/assets/replay.html');
  const manifest=await provider.loadCloudManifest();
  assert.equal(manifest['2026'].length,1);
  assert.equal(provider.getCloudCatalogState().mode,'manual');
  assert.equal(provider.getCloudArchiveDownloadUrl('2026',item(9).file),DATASET_RELEASE_BASES[1]+'/'+item(9).file);
  assert.equal(provider.getCloudArchiveDownloadUrl('2026','ALL'),null);
  await assert.rejects(provider.installCloudPack('2026',item(9).file),/Pemasangan otomatis tidak tersedia/);
  assert.equal(calls.length,3);
});

test('non-PWA outside the exact HTTPS Android asset origin cannot opt into release fallback',async()=>{
  for(const origin of ['http://appassets.androidplatform.net','https://appassets.androidplatform.net:8443','https://example.org','https://appassets.androidplatform.net.example.org']){
    let calls=0;
    const provider=createProvider(async()=>{calls++;return {ok:false,status:402};},()=>1000,false,origin);
    assert.equal(provider.supportsManualCloudCatalogue(),false,origin);
    assert.equal(await provider.loadCloudManifest(),null);
    assert.equal(calls,1,origin);
  }
});

test('Android manual download links hand off externally without claiming install, cancellation leaves pack untouched',async()=>{
  const uiSource=readFileSync(new URL('../app/src/main/assets/apps/academy/trading-practice/assets/js/cloud-library-ui.js',import.meta.url),'utf8');
  const nativeSource=readFileSync(new URL('../app/src/main/java/com/amyelitesuite/MainActivity.kt',import.meta.url),'utf8');
  const replayHtml=readFileSync(new URL('../app/src/main/assets/apps/academy/trading-practice/candle-replay.html',import.meta.url),'utf8');
  assert.match(nativeSource,/override fun shouldOverrideUrlLoading[\s\S]*?startActivity\(Intent\(Intent.ACTION_VIEW, uri\)\)/);
  assert.match(replayHtml,/id="datasetFile"[^>]*accept="[^"]*\.zip/);
  assert.match(replayHtml,/id="cloudDownloadLink"[^>]*target="_blank"/);
  const provider=createProvider(async url=>{
    if(url.includes('manifest=1'))return {ok:false,status:402};
    if(url.includes('/Amy-fx/releases/'))return {ok:false,status:404};
    return {ok:true,json:async()=>releaseMetadata(1,[item(9)])};
  },()=>1000,false,'https://appassets.androidplatform.net/assets/replay.html');
  const ids=['dataManagerDialog','cloudYearSelect','cloudMonthSelect','cloudInstallBtn','cloudInstallStatus',
    'cloudRetryBtn','cloudDownloadLink','cloudReleaseLink','datasetFile','importTimeframe','importButton','importStatus'];
  const makeElement=()=>{
    const events={};
    let html='',children=[];
    const element={value:'',textContent:'',disabled:false,hidden:false,target:'_blank',files:[],
      classList:{toggle(){}},removeAttribute(prop){delete this[prop];},events,
      addEventListener(name,handler){events[name]=handler;},
      appendChild(child){children.push(child);if(children.length===1)this.value=child.value;}};
    Object.defineProperty(element,'innerHTML',{get(){return html;},set(value){
      html=value;children=[];element.value=(value.match(/<option value="([^"]+)"/)||[])[1]||'';
    }});
    return element;
  };
  const elements=Object.fromEntries(ids.map(id=>[id,makeElement()]));
  let changed=0;
  const root={AmyPracticeData:{...provider,listSources:async()=>[]}};
  const doc={getElementById:id=>elements[id]||null,createElement:makeElement};
  vm.runInNewContext(uiSource,{window:root,document:doc});
  root.AmyCloudLibraryUI.mount({onDatasetChanged:()=>{changed++;}});
  await provider.loadCloudManifest();
  await new Promise(resolve=>setTimeout(resolve,0));
  assert.equal(elements.cloudDownloadLink.target,'_self');
  assert.equal(elements.cloudReleaseLink.target,'_self');
  assert.equal(elements.cloudDownloadLink.hidden,false);
  assert.equal(elements.cloudDownloadLink.href,DATASET_RELEASE_BASES[1]+'/'+item(9).file);
  assert.equal(elements.cloudInstallBtn.disabled,true);
  assert.match(elements.cloudInstallStatus.textContent,/Buka GitHub, unduh ZIP, kembali ke Amy FX, lalu pilih Impor Lokal/);
  assert.equal(changed,0);
  await elements.importButton.events.click();
  assert.match(elements.importStatus.textContent,/Pilih file ZIP, CSV, atau JSON/);
  assert.equal(changed,0);
});

test('PWA fallback keeps target blank and Android instructions are isolated',async()=>{
  const uiSource=readFileSync(new URL('../app/src/main/assets/apps/academy/trading-practice/assets/js/cloud-library-ui.js',import.meta.url),'utf8');
  assert.match(uiSource,/if \(isAndroidCloud\) \{\s*if \(downloadLink\) downloadLink.target = '_self';\s*if \(releaseLink\) releaseLink.target = '_self';/);
  assert.match(uiSource,/isAndroidCloud[\s\S]*?Pilih satu bulan, unduh ZIP di GitHub, lalu pilih file tersebut di Impor Lokal/);
});
