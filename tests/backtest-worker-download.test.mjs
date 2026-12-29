import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../platforms/amy-backtest/worker.mjs';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {webcrypto, createHash} from 'node:crypto';
const endpoint='https://amy-backtest.suhaimitoamy.workers.dev/api/candles';
const origins=['https://suhaimitoamy.github.io','https://appassets.androidplatform.net'];
const request=(q='',origin=origins[0])=>new Request(endpoint+q,{headers:{Origin:origin}});
const cat=await (await worker.fetch(request('?manifest=1'))).json();
const sept=cat['2026'][8];
test('metadata only: 93 official monthly packs, no absent months, CORS on both origins', async()=>{
 assert.equal(Object.values(cat).flat().length,93);
 assert.deepEqual(cat['2026'].map(m=>m.month),[1,2,3,4,5,6,7,8,9]);
 for(const origin of origins){
   const resp=await worker.fetch(request('?manifest=1',origin));
   assert.equal(resp.headers.get('Access-Control-Allow-Origin'),origin);
   assert.equal(resp.headers.get('Cache-Control'),'no-store');
 }
 assert.equal(sept.size,688122);
 assert.equal(sept.digest,'sha256:522f8cd3127dcb45d13f7f5837a5c380e103076afeb1f717a2bc211dbeb7618c');
});
test('worker accepts only official exact monthly file and source', async()=>{
 for(const q of ['?file=bad.zip&source=pro','?file='+sept.file+'&source=legacy','?file='+sept.file+'&source=pro&file=x','?manifest=1&x=1']){
   assert.equal((await worker.fetch(request(q))).status,400);
 }
 assert.equal((await worker.fetch(request('?manifest=1','https://evil.invalid'))).status,403);
});
test('worker pins redirect host and rejects wrong type, length, partial and quota', async()=>{
 const previous=globalThis.fetch,q='?file='+sept.file+'&source=pro';
 try{
  for(const fake of [
   ()=>Response.redirect('https://evil.invalid/x',302),
   ()=>new Response('html',{headers:{'Content-Type':'text/html'}}),
   ()=>new Response('x',{headers:{'Content-Type':'application/zip','Content-Length':'1'}}),
   ()=>new Response('x',{status:206}),
   ()=>new Response('x',{status:429})
  ]){
    globalThis.fetch=fake;
    const r=await worker.fetch(request(q));
    assert.ok([429,502].includes(r.status));assert.equal(r.headers.get('Access-Control-Allow-Origin'),origins[0]);
  }
  const calls=[];globalThis.fetch=async url=>{calls.push(String(url));return calls.length===1?Response.redirect('https://release-assets.githubusercontent.com/x',302):new Response(new Uint8Array(sept.size),{headers:{'Content-Type':'application/octet-stream','Content-Length':String(sept.size)}});};
  const r=await worker.fetch(request(q)); assert.equal(r.status,200); assert.equal((await r.arrayBuffer()).byteLength,sept.size);assert.equal(calls.length,2);
 }finally{globalThis.fetch=previous;}
});
const base=new URL('../app/src/main/assets/apps/academy/trading-practice/assets/js/',import.meta.url);
const run=(ctx,name)=>vm.runInContext(readFileSync(new URL(name,base),'utf8'),ctx);
function provider(origin,blob,digest){
 let saves=0;
 const f=async url=>url.includes('manifest=1')?Response.json({2026:[{...sept,size:blob.size,digest}]}):new Response(blob,{headers:{'Content-Type':'application/zip'}});
 const ctx=vm.createContext({URL,crypto:webcrypto,fetch:f,Blob,Uint8Array,Date,AbortController,setTimeout,clearTimeout,
   location:new URL(origin),AmyPlatform:{isPWA:origin===origins[0]},AmyZipArchive:{open:async()=>{throw Error('scan reached');}},
   AmyPracticeStorage:{saveHistoricalPack:async()=>{saves++;}}});
 run(ctx,'data-provider.js'); return {p:ctx.AmyPracticeData,saves:()=>saves};
}
test('both platforms verify checksum before scanning and retain manual link on failure',async()=>{
 const blob=new Blob(['damaged']);
 for(const origin of origins){
  const {p,saves}=provider(origin,blob,'sha256:'+'a'.repeat(64));
  assert.equal(p.cloudApiBase(),endpoint);
  await assert.rejects(p.installCloudPack('2026',sept.file),/Checksum arsip tidak cocok/);
  assert.equal(saves(),0);
  assert.equal(p.getCloudCatalogState().mode,'manual');
  assert.match(p.getCloudArchiveDownloadUrl('2026',sept.file),/github\.com\/suhaimitoamy\/Amy-fx-pro/);
 }
});
test('correct digest reaches existing ZIP validator, not storage directly', async()=>{
 const blob=new Blob(['not a ZIP']),digest='sha256:'+createHash('sha256').update('not a ZIP').digest('hex');
 const {p,saves}=provider(origins[0],blob,digest);
 await assert.rejects(p.installCloudPack('2026',sept.file),/scan reached/);
 assert.equal(saves(),0);
});
