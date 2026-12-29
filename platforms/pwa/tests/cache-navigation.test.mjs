import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const root='https://example.test/Amy-fx-pro/';
const source=readFileSync(new URL('../../../build/pwa/service-worker.js',import.meta.url),'utf8');
function workerFixture(){
 const buckets=new Map(),calls=[],handlers={};let offline=false;
 const key=request=>typeof request==='string'?request:request.url;
 const self={location:new URL(root+'service-worker.js'),addEventListener:(type,fn)=>handlers[type]=fn,
  skipWaiting:async()=>{},clients:{claim:async()=>{}}};
 const ctx={self,URL,Request,Response,Headers,AbortController,setTimeout,clearTimeout,console,
  caches:{open:async name=>{
   if(!buckets.has(name))buckets.set(name,new Map());
   const map=buckets.get(name);
   return {match:async req=>map.get(key(req))?.clone(),put:async(req,res)=>map.set(key(req),res.clone())};
  },keys:async()=>[...buckets.keys()],delete:async name=>buckets.delete(name)},
  fetch:async(req,options)=>{
   const url=key(req);calls.push({url,options});
   if(offline)throw Error('offline');
   const known=!url.includes('missing-route');
   return new Response(known?'public fixture':'missing',{status:known?200:404});
  }
 };
 vm.runInNewContext(source,ctx);
 const get=(pathname,extra={})=>{
  let response;const request={url:new URL(pathname,root).href,method:'GET',mode:'cors',destination:'',headers:new Headers(),...extra};
  handlers.fetch({request,respondWith:value=>{response=value},waitUntil:()=>{}});
  return response;
 };
 return {get,calls,buckets,handlers,offline:()=>offline=true};
}
test('repeat public navigations and script loads use release cache without network',async()=>{
 const w=workerFixture();
 const nav={mode:'navigate',destination:'document'};
 for(const p of ['./','assets/apps/journal/index.html','assets/apps/academy/index.html','assets/apps/mapping/index.html']){
  assert.equal((await w.get(p,nav)).status,200);
  const n=w.calls.length;
  assert.equal((await w.get(p+'?view=1',nav)).status,200);
  assert.equal(w.calls.length,n);
 }
 const p='assets/apps/shared/amyfx-loading.js';
 await w.get(p,{destination:'script'});
 const n=w.calls.length;
 w.offline();
 assert.equal((await w.get(p+'?v=1',{destination:'script'})).status,200);
 assert.equal((await w.get('./',nav)).status,200);
 assert.equal(w.calls.length,n);
});
test('unknown page stays 404; update manifest and API/auth are not served by public cache',async()=>{
 const w=workerFixture();
 assert.equal((await w.get('missing-route',{mode:'navigate'})).status,404);
 assert.equal(w.get('update.json'),undefined);
 assert.equal(w.get('assets/amyfx-source.json'),undefined);
 assert.equal(w.get('assets/app.js',{destination:'script',headers:new Headers({Authorization:'Bearer fixture'})}),undefined);
 await w.get('https://amy-fx.vercel.app/api/live-price');
 assert.equal(w.calls.at(-1).url,'https://amy-fx.vercel.app/api/live-price');
 await w.get('https://amy-live-broker.suhaimitoamy.workers.dev/api/amy-live-status');
 assert.equal(w.calls.at(-1).url,'https://amy-live-broker.suhaimitoamy.workers.dev/api/amy-live-status');
 assert.equal(w.buckets.size,0);
});
test('build has no fullscreen navigation spinner and restored history clears loading',()=>{
 const app=readFileSync(new URL('../../../build/pwa/assets/app.js',import.meta.url),'utf8');
 const open=app.slice(app.indexOf('function openProject('),app.indexOf('function navigate('));
 assert.doesNotMatch(open,/showLoadingOverlay\(|setTimeout/);
 assert.match(open,/location.assign\(new URL\(project.target \+ suffix,document.baseURI\).href\)/);
 assert.match(app,/openProject\('intel', calendarDay === null \? '#calendar'/);
 assert.equal(new URL('apps/market-intel/index.html#calendar=20820','https://suhaimitoamy.github.io/Amy-fx-pro/assets/').href,'https://suhaimitoamy.github.io/Amy-fx-pro/assets/apps/market-intel/index.html#calendar=20820');
 const loading=readFileSync(new URL('../../../build/pwa/assets/apps/shared/amyfx-loading.js',import.meta.url),'utf8');
 assert.match(loading,/addEventListener\('pageshow', \(\) => stop\(\)\)/);
});

test('Replay catalogue and ZIP proxy cannot be silently served stale on network failure',async()=>{
 for(const route of ['https://amy-fx.vercel.app/api/candles','https://amy-backtest.suhaimitoamy.workers.dev/api/candles']) {
 const w=workerFixture();
 for(const query of ['?manifest=1','?file=XAUUSD_2026_01_AUDITED.zip&source=pro']){
   const url=route+query;
   assert.equal((await w.get(url)).status,200);
   assert.equal(w.calls.at(-1).options.cache,'no-store');
 }
 assert.equal(w.buckets.size,0);
 w.offline();
 await assert.rejects(w.get(route+'?manifest=1'),/offline/);
 assert.equal(w.buckets.size,0);
 }
});
