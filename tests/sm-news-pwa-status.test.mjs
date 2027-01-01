import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as model from '../app/src/main/assets/apps/market-intel/intel-model.js';
import * as newsSources from '../app/src/main/assets/apps/market-intel/news-sources.js';
const code=fs.readFileSync('app/src/main/assets/apps/market-intel/app.js','utf8');
function fixture(host='example.test'){
  const data=new Map(), nodes=new Map(), calls=[], notices=[];
  const elem=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',hidden:false,setAttribute(){}});return nodes.get(id)};
  let response=async()=>({ok:false,status:402}), biquoteResponse=async()=>({state:'failed'});
  const context=vm.createContext({window:{scrollTo(){},Android:{showNotificationWithUrl:(...v)=>notices.push(v)}},
    document:{querySelector:()=>elem('refresh'),addEventListener(){},getElementById:elem,querySelectorAll(){return[]}},
    localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},
    location:{hostname:host},Date,URLSearchParams,AbortController,AbortSignal,setTimeout,clearTimeout,fetch:async url=>{calls.push(url);return response(url)},__model:model,__sources:newsSources,__intel:{loadBiquoteNews:()=>biquoteResponse()}});
  vm.runInContext(code,context);
  const run=source=>vm.runInContext(source,context);
  run("model=__model;newsSources=__sources;intel=__intel;today=model.dayKey(Date.now());paint=()=>renderNews();");
  const news=()=>elem('news-list').innerHTML;
  return {run,news,data,calls,notices,status:()=>elem('news-status'),respond:fn=>response=fn,respondBiquote:fn=>biquoteResponse=fn};
}
const payload=(news,backend='telegram_direct')=>({ok:true,json:async()=>({news,backend,updated:new Date().toISOString()})});
const story={id:'123',source:'SM_News_24h',time:new Date().toISOString(),text:'Gold rises as the Federal Reserve announces rates',link:'https://t.me/SM_News_24h/123'};
test('PWA 402 is a service failure, retry only SM and rate-limited, not an empty filter',async()=>{
  const f=fixture();
  const task=f.run('loadSmNews()');
  assert.match(f.news(),/Memuat SM News/);
  await task;
  assert.match(f.news(),/Layanan SM News belum tersedia/);
  assert.doesNotMatch(f.news(),/Tidak ada berita SM News di filter/);
  assert.match(f.news(),/news-sm-retry/);
  assert.match(f.news(),/Buka kanal SM News/);
  f.run('loadSmNews()');assert.equal(f.calls.length,1);
  assert.match(f.calls[0],/^https:\/\/amy-news-translation\.suhaimitoamy\.workers\.dev\/api\/news-sm\?limit=30$/);
  f.run("lastAttempt['news-sm']-=61000");
  f.respond(async()=>payload([]));await f.run('loadSmNews()');
  assert.match(f.news(),/berhasil dimuat, tetapi belum ada berita/);
  assert.equal(f.calls.length,2);
});
test('successful data preserved offline, archive time retained, no cache notification, and filters stay SM',async()=>{
  const f=fixture(); f.respond(async()=>payload([story]));
  await f.run('loadSmNews()');
  assert.match(f.news(),/Gold rises/);
  assert.equal(f.notices.length,0);
  const timestamp=f.run('smNewsAt');
  const originalCache=f.data.get('amyfx.news.sm.v1');
  f.run("lastAttempt['news-sm']-=61000");
  f.respond(async()=>({ok:false,status:402}));await f.run('loadSmNews()');
  assert.match(f.news(),/Menampilkan arsip terakhir/);
  assert.match(f.news(),/Gold rises/);
  assert.match(f.news(),/WITA/);
  assert.equal(f.run('smNewsAt'),timestamp);assert.equal(f.data.get('amyfx.news.sm.v1'),originalCache);
  assert.equal(f.notices.length,0);
  f.run("setNewsFilter('all')");
  assert.equal(f.run('currentNewsSource'),'sm');assert.match(f.news(),/Gold rises/);
  f.run("smNewsState='ready';smNewsItems=[{...smNewsItems[0],relevant:false,impact:'medium'}];setNewsFilter('high')");
  assert.match(f.news(),/Tidak ada berita SM News di filter ini/);
});
test('Android tries Worker SEA-LION first with direct fallback; native cached fallback cannot trigger a notice',async()=>{
  const f=fixture('appassets.androidplatform.net');
  f.data.set('amyfx.sm.news.lastNoticeId','1');
  f.respond(async url=>url.startsWith('https://')?({ok:false,status:503}):payload([story],'android_direct_temp_cache'));
  await f.run('loadSmNews()');
  assert.equal(f.calls[0],'https://amy-news-translation.suhaimitoamy.workers.dev/api/news-sm?limit=30');
  assert.equal(f.calls[1],'/api/news-sm-direct?limit=30');
  assert.match(f.news(),/Menampilkan arsip terakhir/);
  assert.equal(f.notices.length,0);
  assert.equal(f.data.get('amyfx.sm.news.lastNoticeId'),'1');
  f.run("lastAttempt['news-sm']-=61000");
  f.respond(async url=>url.startsWith('https://')?({ok:false,status:503}):payload([story],'android_direct_temp'));
  await f.run('loadSmNews()');
  assert.match(f.news(),/Gold rises/);
  assert.equal(f.notices.length,1);
});
test('SM endpoint bypasses service worker shared data cache; unrelated news routes still use it',async()=>{
  const handlers={},calls=[];let offline=false,cacheReads=0;
  const self={location:new URL('https://example.test/Amy-fx-pro/service-worker.js'),addEventListener:(type,fn)=>handlers[type]=fn};
  vm.runInNewContext(fs.readFileSync('platforms/pwa/service-worker.js','utf8'),{self,URL,Request,Response,Headers,AbortController,setTimeout,clearTimeout,console,
    caches:{open:async()=>({match:async()=>{cacheReads++;return new Response('cached')},put:async()=>{}})},
    fetch:async(req,opts)=>{calls.push({url:req.url,cache:opts?.cache});if(offline)throw Error('offline');return new Response('fresh')}
  });
  const intercept=url=>{let p;const req=new Request(url,{mode:'cors'});handlers.fetch({request:req,respondWith:v=>p=v,waitUntil:()=>{}});return p};
  const url='https://amy-fx.vercel.app/api/news?source=telegram&limit=30';
  assert.equal(await (await intercept(url)).text(),'fresh');
  assert.equal(calls[0].cache,'no-store');
  offline=true;await assert.rejects(intercept(url),/offline/);
  assert.equal(cacheReads,0);
  assert.equal(await (await intercept('https://amy-fx.vercel.app/api/news?source=other')).text(),'cached');
  assert.equal(cacheReads,1);
});
const deferred=()=>{let resolve;const promise=new Promise(fn=>resolve=fn);return {promise,resolve}};
const biquoteStory={id:'bq-1',source:'biquote',publisher:'Example',time:new Date().toISOString(),text:'Gold rises as market awaits inflation report',link:'https://example.test/article'};
const biquotePayload=(partial=false)=>({state:'ready',updated:new Date().toISOString(),fetchedAt:Date.now(),news:[biquoteStory],partial});
for(const first of ['sm','biquote'])test('SM success remains free of Biquote failure in completion order '+first,async()=>{
  const f=fixture('appassets.androidplatform.net'), bq=deferred(), sm=deferred();
  f.respond(()=>sm.promise);f.respondBiquote(()=>bq.promise);
  const bp=f.run('loadNews()'), sp=f.run('loadSmNews()');
  if(first==='sm'){
    sm.resolve(payload([story],'android_direct_temp'));await sp;
    assert.equal(f.status().hidden,true);assert.match(f.news(),/Gold rises/);
    bq.resolve({state:'failed'});await bp;
  }else{
    bq.resolve({state:'failed'});await bp;
    assert.equal(f.status().hidden,true);assert.match(f.news(),/Memuat SM News/);
    sm.resolve(payload([story],'android_direct_temp'));await sp;
  }
  assert.equal(f.status().hidden,true);assert.equal(f.status().textContent,'');
  assert.match(f.news(),/Gold rises as the Federal Reserve/);
  // Switching source reveals the stored Biquote failure, not SM status.
  f.run("currentNewsSource='biquote';renderNews()");
  assert.equal(f.status().hidden,false);
  assert.match(f.status().textContent,/Berita Biquote belum tersedia/);
  assert.doesNotMatch(f.news(),/Federal Reserve/);
  f.run("currentNewsSource='sm';renderNews()");
  assert.equal(f.status().hidden,true);
});
test('switching sources while requests are pending keeps Biquote and SM status independent; action feedback survives',async()=>{
  const f=fixture(), bq=deferred(),sm=deferred();
  f.respond(()=>sm.promise);f.respondBiquote(()=>bq.promise);
  const bp=f.run('loadNews()'),sp=f.run('loadSmNews()');
  f.run("currentNewsSource='biquote';renderNews()");
  sm.resolve({ok:false,status:402});await sp;
  assert.equal(f.status().hidden,true);
  assert.doesNotMatch(f.news(),/Layanan SM News belum tersedia/);
  bq.resolve(biquotePayload(true));await bp;
  assert.match(f.news(),/Gold rises as market awaits/);
  assert.match(f.status().textContent,/Sebagian feed berita Biquote/);
  f.run("currentNewsSource='sm';renderNews()");
  assert.equal(f.status().hidden,true);
  assert.match(f.news(),/Layanan SM News belum tersedia/);
  f.run("newsSystemNotice='Penyimpanan penuh';renderNews();");
  assert.equal(f.status().hidden,false);
  assert.equal(f.status().textContent,'Penyimpanan penuh');
  f.run("currentNewsSource='biquote';renderNews()");
  assert.equal(f.status().textContent,'Penyimpanan penuh');
  f.run("newsSystemNotice='';renderNews()");
  assert.match(f.status().textContent,/Sebagian feed berita Biquote/);
  // Deep-link feedback is independent from both source labels.
  f.run("currentNewsSource='sm';pendingNewsId='missing-story'");
  f.respondBiquote(async()=>biquotePayload());await f.run('loadNews()');
  assert.equal(f.status().hidden,false);assert.match(f.status().textContent,/Berita yang dicari tidak ada/);
});

test('numeric SM route waits for its own feed even when Biquote completes first',async()=>{
  const f=fixture('appassets.androidplatform.net'), bq=deferred(), sm=deferred();
  f.respond(()=>sm.promise);f.respondBiquote(()=>bq.promise);
  f.run("location.hash='#news=123';activateTab=()=>{};showSheet=(type,id)=>{globalThis.openedNewsId=id;}");
  const bp=f.run('loadNews()');
  f.run('routeNews()');
  bq.resolve(biquotePayload());await bp;
  assert.equal(f.run('pendingNewsId'),'123');
  assert.equal(f.run('globalThis.openedNewsId'),undefined);
  const sp=f.run("inflight.get('news-sm')");
  sm.resolve(payload([story],'android_direct_temp'));await sp;await Promise.resolve();
  assert.equal(f.run('globalThis.openedNewsId'),'123');
  assert.equal(f.run('pendingNewsId'),'');
  assert.equal(f.run('currentNewsSource'),'sm');
});

test('future SM and Biquote headlines do not trigger or advance notification cursors',async()=>{
  const f=fixture('appassets.androidplatform.net');
  const before=Date.now()-60000, future=new Date(Date.now()+3600000).toISOString();
  f.data.set('amyfx.sm.news.lastNoticeId','1');
  f.data.set('amyfx.biquote.news.lastNoticeAt',String(before));
  f.respond(async()=>payload([{...story,id:'999',time:future}],'android_direct_temp'));
  f.respondBiquote(async()=>({...biquotePayload(),news:[{...biquoteStory,time:future}]}));
  await f.run('loadSmNews()');await f.run('loadNews()');
  assert.equal(f.notices.length,0);
  assert.equal(f.data.get('amyfx.sm.news.lastNoticeId'),'1');
  assert.equal(f.data.get('amyfx.biquote.news.lastNoticeAt'),String(before));
  f.run("lastAttempt['news-sm']-=61000");
  f.respond(async()=>payload([{...story,id:'999',time:future},story],'android_direct_temp'));
  await f.run('loadSmNews()');assert.equal(f.notices.length,1);
  assert.equal(f.data.get('amyfx.sm.news.lastNoticeId'),'123');
});
