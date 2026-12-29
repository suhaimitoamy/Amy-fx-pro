import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import * as macroPolicy from '../app/src/main/assets/apps/shared/macro-snapshot-policy.js';
import * as intelModel from '../app/src/main/assets/apps/market-intel/intel-model.js';

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const homeSource = read('app/src/main/assets/app.js');
const intelSource = read('app/src/main/assets/apps/market-intel/app.js');
const serviceWorker = read('platforms/pwa/service-worker.js');
const now = Date.parse('2026-12-29T01:30:00Z');
const minute = 60000;
const dxy = {price: 100.03, prevClose: 100, changePct:.03, marketTime:now};
const tenY = {price:5.03, prevClose:5.03, changePct:0, changeBps:0, marketTime:now};
const vix = {price:20, prevClose:20, changePct:0, marketTime:now};
const snap = (quotes, age=0) => ({updatedAt:new Date(now-age*minute).toISOString(),_fetchedAt:now,quotes});
const date = class extends Date { static now(){return now;} };
const summarizeText = homeSource.slice(homeSource.indexOf('function summarizeMacroSnapshotForHome('),homeSource.indexOf('function populateHomeCommandStrip()'));
const summarize = new Function(summarizeText+';return summarizeMacroSnapshotForHome;')();
const summary = record => summarize(record,macroPolicy,now);

test('both screens use the exact same quote freshness/validity policy; valid zero is neutral',()=>{
  assert.equal(intelModel.recentQuotes,macroPolicy.recentQuotes);
  const raw=snap({dxy,us10y:tenY,vix});
  assert.deepEqual(macroPolicy.recentQuotes(raw,now),raw.quotes);
  assert.equal(summary({...raw,_sourceMode:'live'}).label,'Makro Netral');
  assert.match(summary({...raw,_sourceMode:'live'}).sub,/DXY .*10Y .*Sinkron .*WITA/);
  assert.match(summary(macroPolicy.cachedMacroSnapshot(raw,now)).sub,/Cache .*WITA/);
});
test('old/future snapshots and old/future market times cannot produce a current Home score',()=>{
  for(const raw of [
    snap({dxy},16),snap({dxy},-2),snap({dxy:{...dxy,marketTime:now-31*minute}}),
    snap({dxy:{...dxy,marketTime:now+2*minute}}),snap({dxy:{...dxy,marketTime:null}})
  ]){
    assert.deepEqual(intelModel.recentQuotes(raw,now),{});
    assert.equal(summary(macroPolicy.cachedMacroSnapshot(raw,now)).label,'Data makro kedaluwarsa');
  }
  assert.equal(summary(null).label,'Data makro belum tersedia');
});
test('partial data shows real values only, rejects null/string values and unavailable comparisons',()=>{
  const raw=snap({dxy:{...dxy,changePct:null},vix:{...vix,price:'24'},us10y:tenY,gold:{...dxy,prevClose:null}});
  assert.deepEqual(macroPolicy.recentQuotes(raw,now),{us10y:tenY});
  const home=summary(raw);
  assert.equal(home.label,'Makro Netral');
  assert.match(home.sub,/10Y 5\.03%/);
  assert.doesNotMatch(home.sub,/DXY|VIX/);
  const onlyBps=snap({us10y:{...tenY,changePct:null,changeBps:0}});
  assert.equal(Object.keys(macroPolicy.recentQuotes(onlyBps,now)).length,1);
  assert.equal(summary(onlyBps).label,'Data makro belum tersedia');
});

function intelFixture(cache,network) {
  const values=new Map(cache?[['amy_macro_snapshot_v1',JSON.stringify(cache)]]:[]);
  const ctx=vm.createContext({
    window:{},document:{querySelector(){return null},addEventListener(){}},
    localStorage:{getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)},
    Date:date,fetch:network,AbortController,setTimeout,clearTimeout,modelFixture:intelModel
  });
  vm.runInContext(intelSource+'\nmodel=modelFixture;',ctx);
  return {fetch:force=>vm.runInContext('fetchMacroSnapshot('+!!force+')',ctx),values};
}
test('Kompas rejects unavailable network snapshots and does not overwrite last-good cache or return live after failure',async()=>{
  const lastGood=snap({dxy},2);
  for(const network of [
    async()=>{throw Error('offline');},
    async()=>({ok:false,status:402}),
    async()=>({ok:true,json:async()=>null}),
    async()=>({ok:true,json:async()=>snap({dxy:null})}),
    async()=>({ok:true,json:async()=>snap({dxy:{...dxy,marketTime:now-31*minute}},0)})
  ]){
    const f=intelFixture(lastGood,network);
    const cached=await f.fetch(true);
    assert.equal(cached._sourceMode,'cache');
    assert.equal(cached.updatedAt,lastGood.updatedAt);
    assert.equal(cached._fetchedAt,lastGood._fetchedAt);
    assert.equal(f.values.get('amy_macro_snapshot_v1'),JSON.stringify(lastGood));
    assert.equal((await f.fetch())._sourceMode,'cache');
  }
  const f=intelFixture(snap({dxy},16),async()=>({ok:false,status:402}));
  assert.equal((await f.fetch(true))._sourceMode,'stale');
});
test('Kompas accepts verified fresh partial snapshot after network recovery',async()=>{
  const f=intelFixture(null,async()=>({ok:true,json:async()=>snap({dxy,us10y:null})}));
  const fresh=await f.fetch(true);
  assert.equal(fresh._sourceMode,'live');
  assert.equal(fresh.availableCount,1);
  assert.equal(JSON.parse(f.values.get('amy_macro_snapshot_v1')).updatedAt,fresh.updatedAt);
});
test('Home fetch is network/no-store, checks valid quotes before writing, rerenders expiry and rejects stale controls',()=>{
  const h=homeSource.slice(homeSource.indexOf('// Cell 3: Kompas Makro'),homeSource.indexOf('function renderProjectList'));
  assert.match(h,/macroPolicy\.cachedMacroSnapshot\(read\(\), Date\.now\(\)\)/);
  assert.match(h,/if \(!Object\.keys\(macroPolicy\.recentQuotes\(snap, now\)\)\.length\) throw Error/);
  assert.ok(h.indexOf('Macro quotes unavailable')<h.indexOf('localStorage.setItem(key, JSON.stringify(snap))'));
  assert.match(h,/macroTimer = setInterval\(render, 30_000\)/);
  assert.match(h,/stopped \|\| !strip\.isConnected/);
  assert.match(h,/cache: 'no-store'/);
  assert.match(serviceWorker,/if \(url\.pathname === '\/api\/macro-snapshot'\) \{\s*event\.respondWith\(fetch\(request, \{cache:'no-store'\}\)\);\s*return;/);
  assert.match(intelSource,/if \(macro\._sourceMode === 'live' && k\.factors\.some\(f => f\.weight\) && isCalendarLive\)/);
});
