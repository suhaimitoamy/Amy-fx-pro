import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as model from '../../../app/src/main/assets/apps/market-intel/intel-model.js';
import * as sources from '../../../app/src/main/assets/apps/market-intel/news-sources.js';
import {pwaSmNewsAccess} from '../../../tools/pwa-sm-news-access.mjs';
import {isolatePersonalStorage} from '../../../tools/pwa-personal-isolation.mjs';
const original=fs.readFileSync('app/src/main/assets/apps/market-intel/app.js','utf8');
const built=fs.readFileSync('build/pwa/assets/apps/market-intel/app.js','utf8');
const channel='https://t.me/s/SM_News_24h';
function fixture(){
  const nodes=new Map(), calls=[], notices=[], handlers={};
  const elem=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',hidden:false,setAttribute(){},addEventListener(type,fn){handlers[id+':'+type]=fn;}});return nodes.get(id)};
  const context=vm.createContext({window:{scrollTo(){},addEventListener(){},Android:{showNotificationWithUrl:(...v)=>notices.push(v)}},
    document:{querySelector:()=>elem('refresh'),addEventListener(){},getElementById:elem,querySelectorAll(){return[]}},
    localStorage:{getItem:()=>null,setItem(){}},location:{hostname:'example.test',hash:'',search:''},
    Date,URLSearchParams,AbortController,AbortSignal,setTimeout,clearTimeout,fetch:async url=>{calls.push(url);throw Error('unexpected fetch')},
    __model:model,__sources:sources,__story:{id:'123',source:'SM_News_24h',time:'2026-12-29T12:00:00Z',text:'Example gold headline',link:'https://t.me/SM_News_24h/123',relevant:true,impact:'high'}});
  vm.runInContext(built,context);
  const run=s=>vm.runInContext(s,context);
  run("model=__model;newsSources=__sources;today=model.dayKey(Date.now());paint=()=>renderNews();loadNews=()=>{};loadLocalizedNews=()=>{};loadCalendar=()=>{};");
  const clickSource=value=>handlers['market-intel:click']({target:{closest:()=>({dataset:{action:'news-source',value}})}});
  return {run,clickSource,news:()=>elem('news-list').innerHTML,notice:()=>elem('news-status').textContent,calls,notices};
}
function official(html){assert.ok(html.includes(`href="${channel}" target="_blank" rel="noopener noreferrer"`));assert.match(html,/Baca berita terbaru/);assert.doesNotMatch(html,/news-sm-retry|Memuat SM News/);}
test('PWA overlay is reproducible and native source retains its direct route',()=>{
  assert.equal(built,pwaSmNewsAccess(isolatePersonalStorage(original)));
  assert.match(original,/\/api\/news-sm-direct\?limit=30/);
  assert.doesNotMatch(built,/loadSmNews\(|\/api\/news-sm-direct|news\?source=telegram/);
});
test('Fresh PWA displays an explicit status and direct official link without background requests',()=>{
  const f=fixture();f.run('renderNews();refresh(true);lastAttempt.news-=120000;refresh();');
  official(f.news());assert.match(f.news(),/Pembaruan otomatis SM News belum tersedia/);
  assert.deepEqual(f.calls,[]);assert.deepEqual(f.notices,[]);
  official(f.run("sourceControls('source')"));
});
test('Archived headlines preserve timestamp and saved list without a new notification',()=>{
  const f=fixture();f.run("smNewsItems=[prepareNewsItem(__story)];smNewsAt=Date.parse(__story.time);smNewsState='cache';renderNews();");
  official(f.news());assert.match(f.news(),/Menampilkan arsip terakhir/);assert.match(f.news(),/WITA/);assert.match(f.news(),/Example gold headline/);
  f.run("saved=smNewsItems.slice();currentNewsFilter='saved';renderNews();");assert.match(f.news(),/Example gold headline/);
  f.run("currentNewsFilter='gold';smNewsAt=0;renderNews();");assert.match(f.news(),/Waktu sinkron tidak diketahui/);assert.deepEqual(f.notices,[]);
});
test('Biquote view is unchanged and missing SM deep-link does not request Vercel',()=>{
  const f=fixture();f.run("currentNewsSource='biquote';renderNews();");assert.doesNotMatch(f.news(),/Pembaruan otomatis SM News/);
  f.run("activateTab=()=>{};focusNewsItem=()=>false;location.hash='#news=1234';routeNews();");official(f.news());assert.match(f.news(),/tidak ada di arsip/);assert.ok(!f.notice());assert.equal(f.run('pendingNewsId'),'');assert.deepEqual(f.calls,[]);
});

test('Missing SM route clears on actual source change and remains visible in saved filter',()=>{
  const f=fixture();f.run("bind();activateTab=()=>{};focusNewsItem=()=>false;currentNewsFilter='saved';location.hash='#news=1234';routeNews();");
  official(f.news());assert.match(f.news(),/tidak ada di arsip/);f.clickSource('biquote');assert.doesNotMatch(f.news(),/tidak ada di arsip/);assert.ok(!f.notice());
  f.run("location.hash='#news=1234';routeNews();");f.clickSource('all');assert.doesNotMatch(f.news(),/tidak ada di arsip/);
  f.run("location.hash='#news=1234';routeNews();location.hash='';routeNews();");assert.doesNotMatch(f.news(),/tidak ada di arsip/);assert.deepEqual(f.calls,[]);
});
