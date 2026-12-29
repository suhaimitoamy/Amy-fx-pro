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
import * as provider from '../app/src/main/assets/apps/shared/macro-reference-provider.js';
test('existing consumers retain the exact same quote policy; valid zero is neutral',()=>{
  assert.equal(intelModel.recentQuotes,macroPolicy.recentQuotes);
  const raw=snap({dxy,us10y:tenY,vix});
  assert.deepEqual(macroPolicy.recentQuotes(raw,now),raw.quotes);
});
test('old/future snapshots and invalid comparisons cannot enter the legacy score',()=>{
  for(const raw of [snap({dxy},16),snap({dxy},-2),snap({dxy:{...dxy,marketTime:now-31*minute}}),snap({dxy:{...dxy,marketTime:now+2*minute}}),snap({dxy:{...dxy,marketTime:null}})])
    assert.deepEqual(intelModel.recentQuotes(raw,now),{});
  const raw=snap({dxy:{...dxy,changePct:null},vix:{...vix,price:'24'},us10y:tenY,gold:{...dxy,prevClose:null}});
  assert.deepEqual(macroPolicy.recentQuotes(raw,now),{us10y:tenY});
});
const tick=(symbol,mid,changes={})=>({symbol,mid,bid:mid-.01,ask:mid+.01,timestamp:new Date(now).toISOString(),lastQuoteAt:new Date(now).toISOString(),source:'arwenprime.com',marketState:'open',stale:false,quoteAgeSeconds:0,dayDiffPercent:-12,...changes});
const bar=(date,price,isOpen)=>({openTime:date+'T00:00:00Z',open:price,high:price+.1,low:price-.1,close:price,isOpen});
const daily=(symbol)=>({symbol,interval:'1d',bars:[bar('2026-12-29',101,true),bar('2026-12-28',100,false)]});
const data=new Map([['amy_macro_snapshot_v1','legacy macro bytes'],['amy_kompas_macro_bridge_v1','legacy bridge bytes']]);
const storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
test('direct sources restore reference values and NEVER use tick dayDiffPercent or old caches',async()=>{
  const seen=[];
  const fetcher=async (u,opts)=>{seen.push(u);assert.equal(opts.cache,'no-store');
    const url=new URL(u);
    let raw=url.pathname==='/api/latest'?{DXY:tick('DXY',106.5),XAUUSD:tick('XAUUSD',3612),XAGUSD:tick('XAGUSD',42.5)}:
      url.hostname==='data.financialresearch.gov'?[['2026-12-23',5.03],['2026-12-24',5.04]]:
      daily(url.pathname.split('/')[2]);
    return {ok:true,json:async()=>raw};
  };
  const [a,b]=await Promise.all([provider.loadMacroReference({storage,fetcher,clock:()=>now,force:true}),provider.loadMacroReference({storage,fetcher,clock:()=>now})]);
  assert.equal(seen.length,5);assert.deepEqual(a,b);assert(seen.every(u=>!u.includes('vercel')));
  const d=provider.quoteReference(a,'DXY',now);
  assert.equal(d.price,106.5);assert.equal(d.state,'Live indikatif');assert.equal(d.daily.changePct.toFixed(2),'1.00');assert.equal('dayDiffPercent' in d,false);
  assert.equal(provider.quoteReference(a,'VIX',now),null);
  assert.equal(provider.yieldReference(a,now).day,'2026-12-24');assert.equal(provider.yieldReference(a,now).changeBps.toFixed(1),'1.0');
  assert.equal(provider.referenceHome(a,now).label,'Data makro referensi');
  assert.match(provider.referenceHome(a,now).sub,/DXY 106.50.*10Y 5.04%/);
  assert.equal(data.get('amy_macro_snapshot_v1'),'legacy macro bytes');assert.equal(data.get('amy_kompas_macro_bridge_v1'),'legacy bridge bytes');
  const cached=provider.readMacroReference(storage);
  assert.equal(provider.quoteReference(cached,'DXY',now).state,'Cache');
  assert.equal(provider.quoteReference(a,'DXY',now+91000).state,'Harga terakhir');
  assert.equal(provider.quoteReference(a,'DXY',now+6*minute).daily,null);
  const fail=await provider.loadMacroReference({storage,fetcher:async()=>({ok:false,status:402}),clock:()=>now+6*minute,force:true});
  assert.equal(provider.quoteReference(fail,'DXY',now+6*minute).state,'Harga terakhir');
  assert.equal(provider.quoteReference(fail,'DXY',now+6*minute).time,now);
  assert.equal(provider.yieldReference(fail,now+6*minute).day,'2026-12-24');
  assert.equal(data.get('amy_macro_snapshot_v1'),'legacy macro bytes');assert.equal(data.get('amy_kompas_macro_bridge_v1'),'legacy bridge bytes');
  const partial=await provider.loadMacroReference({storage,clock:()=>now+60000,force:true,fetcher:async u=>u.includes('/api/latest')?{ok:true,json:async()=>({DXY:tick('DXY',107,{marketState:'closed'}),XAUUSD:tick('XAUUSD',null)})}:{ok:false}});
  assert.equal(provider.quoteReference(partial,'DXY',now+60000).state,'Pasar tutup');
  assert.equal(provider.quoteReference(partial,'XAUUSD',now+60000).state,'Cache');
  const closed=provider.quoteReference(partial,'DXY',now+60000);
  assert.equal(closed.daily,null);
  assert.equal(provider.quoteReference(partial,'DXY',now+3*86400000).state,'Harga terakhir');
  const fromCache=provider.readMacroReference(storage);
  assert.equal(provider.quoteReference(fromCache,'DXY',now+60000).state,'Harga terakhir');
  const stale={...a,ticks:{...a.ticks,DXY:{...a.ticks.DXY,stale:true}}};
  assert.equal(provider.quoteReference(stale,'DXY',now).daily,null);
  const late=Date.parse('2026-12-29T00:00:30Z');
  const yesterday={...a,ticks:{...a.ticks,DXY:{...a.ticks.DXY,time:late-60000,fetchedAt:late}},daily:{...a.daily,DXY:{...a.daily.DXY,fetchedAt:late}}};
  assert.equal(provider.quoteReference(yesterday,'DXY',late).daily,null);

});
test('reject wrong quote identity, future, invalid prices, ambiguous daily comparisons and future observations',()=>{
  assert.equal(provider.cleanTick(tick('XAUUSD',100),'DXY',now),null);
  assert.equal(provider.cleanTick(tick('DXY',100,{timestamp:new Date(now+60000).toISOString()}),'DXY',now),null);
  assert.equal(provider.cleanTick(tick('DXY',100,{mid:0}),'DXY',now),null);
  assert.equal(provider.cleanDaily({...daily('DXY'),bars:[bar('2026-12-29',101,true),bar('2026-12-26',100,false)]},'DXY',now),null);
  assert.equal(provider.cleanDaily({...daily('DXY'),bars:[bar('2026-12-29',101,true),bar('2026-12-28',100,true)]},'DXY',now),null);
  assert.equal(provider.cleanYield([['2026-12-30',9]],now),null);
});
test('Home and Kompas use the reference provider without legacy cache writes, score, or Vercel fetch',()=>{
  assert.match(homeSource,/openProject\('intel', '#kompas'\)/);
  assert.match(homeSource,/provider\.loadMacroReference/);assert.match(homeSource,/provider\.referenceHome/);
  assert.match(intelSource,/location\.hash==='#kompas'/);assert.match(intelSource,/macroProvider\.loadMacroReference/);
  assert.match(intelSource,/macroQuotes: \{\}/);assert.match(intelSource,/k\.activeFactorCount >= 2 \? k\.score/);
  assert.doesNotMatch(homeSource+intelSource,/amy_macro_snapshot_v1|amy_kompas_macro_bridge_v1|\/api\/macro-snapshot|publishMacro\(/);
  assert.match(serviceWorker,/data\.financialresearch\.gov/);
});
test('Kompas actual renderer displays dated reference data without claiming score or live US10Y',()=>{
  const els=new Map();const elem=id=>{if(!els.has(id))els.set(id,{innerHTML:''});return els.get(id)};
  const ctx=vm.createContext({window:{AmyKompasEngine:{computeKompasState:()=>({factors:['dxy','us10y','vix','metals'].map(key=>({key,weight:0,available:false,direction:0})),activeFactorCount:0,tech:{},score:0})}},document:{querySelector(){return null},addEventListener(){},getElementById:elem},Date:class extends Date{static now(){return now;}},localStorage:storage,providerFixture:provider,modelFixture:intelModel});
  vm.runInContext(intelSource+'\nmodel=modelFixture;macroProvider=providerFixture;macro=macroProvider.readMacroReference(localStorage);renderCompass()',ctx);
  assert.match(elem('panel-sentiment').innerHTML,/Data terbatas/);
  assert.match(elem('panel-sentiment').innerHTML,/US 10Y/);assert.match(elem('panel-sentiment').innerHTML,/Referensi harian/);
  assert.match(vm.runInContext("factorSheet('us10y')",ctx),/U.S. Treasury \/ OFR/);
  assert.match(vm.runInContext('basisSheet()',ctx),/Skor makro.*—/);
});
test('reference endpoints bypass the PWA HTTP cache even when offline',async()=>{
  const handlers={},calls=[];let offline=false,cacheReads=0;
  const self={location:new URL('https://example.test/Amy-fx-pro/service-worker.js'),addEventListener:(type,fn)=>handlers[type]=fn};
  vm.runInNewContext(serviceWorker,{self,URL,Request,Response,Headers,AbortController,setTimeout,clearTimeout,console,
    caches:{open:async()=>({match:async()=>{cacheReads++;return new Response('cached')},put:async()=>{}})},
    fetch:async(req,opts)=>{calls.push({url:req.url,cache:opts?.cache});if(offline)throw Error('offline');return new Response('fresh')}});
  const intercept=url=>{let p;const req=new Request(url,{mode:'cors'});handlers.fetch({request:req,respondWith:v=>p=v,waitUntil:()=>{}});return p};
  const urls=['https://biquote.io/api/latest?symbols=DXY&symbols=XAUUSD&symbols=XAGUSD',
    'https://biquote.io/api/DXY/ohlc?interval=1d&limit=5',
    'https://data.financialresearch.gov/v1/series/timeseries?mnemonic=TYLD-TCMR-10Yr-A&start_date=2026-12-15'];
  for(const u of urls)assert.equal(await (await intercept(u)).text(),'fresh');
  assert(calls.every(c=>c.cache==='no-store'));offline=true;
  for(const u of urls)await assert.rejects(intercept(u),/offline/);
  assert.equal(cacheReads,0);
});
