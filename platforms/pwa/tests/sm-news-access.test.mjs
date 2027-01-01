import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as model from '../../../app/src/main/assets/apps/market-intel/intel-model.js';
import * as sources from '../../../app/src/main/assets/apps/market-intel/news-sources.js';
import {feedTranslation,originalNewsLanguage} from '../../../app/src/main/assets/apps/market-intel/news-translation.js';
import {pwaSmNewsAccess} from '../../../tools/pwa-sm-news-access.mjs';
import {isolatePersonalStorage} from '../../../tools/pwa-personal-isolation.mjs';
const original=fs.readFileSync('app/src/main/assets/apps/market-intel/app.js','utf8');
const built=fs.readFileSync('build/pwa/assets/apps/market-intel/app.js','utf8');
const channel='https://t.me/s/SM_News_24h';
const workerUrl='https://amy-news-translation.suhaimitoamy.workers.dev/api/news-sm?limit=30';
function fixture(fetchImpl){
  const nodes=new Map(), calls=[], notices=[], handlers={};
  const elem=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',hidden:false,setAttribute(){},addEventListener(type,fn){handlers[id+':'+type]=fn;}});return nodes.get(id)};
  const context=vm.createContext({window:{scrollTo(){},addEventListener(){},Android:{showNotificationWithUrl:(...v)=>notices.push(v)}},
    document:{querySelector:()=>elem('refresh'),addEventListener(){},getElementById:elem,querySelectorAll(){return[]}},
    localStorage:{getItem:()=>null,setItem(){}},location:{hostname:'suhaimitoamy.github.io',hash:'',search:''},
    Date,URLSearchParams,AbortController,AbortSignal,setTimeout,clearTimeout,
    fetch:async(url,init)=>{calls.push(url);if(fetchImpl)return fetchImpl(url,init);throw Error('offline');},
    __model:model,__sources:sources,__translation:{feedTranslation,originalNewsLanguage},__story:{id:'123',source:'SM_News_24h',time:'2026-12-29T12:00:00Z',text:'Gold climbs',textOriginal:'Gold climbs',feedText:'Emas naik',link:'https://t.me/SM_News_24h/123',relevant:true,impact:'high'}});
  vm.runInContext(built,context);
  const run=s=>vm.runInContext(s,context);
  run("model=__model;newsSources=__sources;translationTools=__translation;today=model.dayKey(Date.now());paint=()=>renderNews();loadNews=()=>{};loadLocalizedNews=()=>{};loadCalendar=()=>{};");
  const clickSource=value=>handlers['market-intel:click']({target:{closest:()=>({dataset:{action:'news-source',value}})}});
  return {run,clickSource,news:()=>elem('news-list').innerHTML,notice:()=>elem('news-status').textContent,calls,notices};
}
test('PWA overlay routes SM News through Worker SEA-LION and Android retains direct fallback',()=>{
  assert.equal(built,pwaSmNewsAccess(isolatePersonalStorage(original)));
  assert.match(original,/\/api\/news-sm-direct\?limit=30/);
  assert.ok(built.includes(workerUrl));
  assert.doesNotMatch(built,/\/api\/news-sm-direct|news\?source=telegram/);
});
test('PWA loads SM News from Worker SEA-LION without calling Vercel or direct proxy',async()=>{
  const f=fixture(async()=>({ok:true,json:async()=>({source:'SM_News_24h',backend:'cf_worker_sm',staleFallback:false,updated:new Date().toISOString(),news:[{id:'999',source:'SM_News_24h',time:new Date().toISOString(),text:'Emas naik karena dolar melemah',textOriginal:'Gold rises as dollar weakens',feedText:'Emas naik karena dolar melemah',link:'https://t.me/SM_News_24h/999',impact:'high',relevant:true}]})}));
  await f.run('loadSmNews()');
  assert.deepEqual(f.calls,[workerUrl]);
  f.run('renderNews()');
  assert.match(f.news(),/Emas naik karena dolar melemah/);
  assert.ok(f.run("sourceControls('source')").includes(`href="${channel}"`));
});
test('Worker outage keeps cached SM News and official Telegram link',async()=>{
  const f=fixture(async()=>({ok:false,status:503,json:async()=>({})}));
  f.run("smNewsItems=[prepareNewsItem(__story)];smNewsAt=Date.parse(__story.time);smNewsState='cache';");
  await f.run('loadSmNews()');
  f.run('renderNews()');
  assert.match(f.news(),/Menampilkan arsip terakhir/);
  assert.ok(f.news().includes(`href="${channel}"`));
  assert.deepEqual(f.notices,[]);
});
