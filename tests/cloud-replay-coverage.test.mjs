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
function createProvider(fetch, currentTime = () => 0) {
  class Clock extends Date { static now() { return currentTime(); } }
  const context = vm.createContext({URL, Date:Clock, fetch, AmyZipArchive:{}, setTimeout});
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
