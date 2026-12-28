import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import fs from 'node:fs';
import {installId,verifyProof,signatureText,mintToken,networkHash} from '../lib/amy-live-token-broker.mjs';
import {quotaStatus,RESERVATION_MS} from '../platforms/amy-live-quota/ledger.mjs';
test('nonextractable install keys prove exactly one challenge',async()=>{
  const pair=await webcrypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);
  assert.equal(pair.privateKey.extractable,false);
  const jwk=await webcrypto.subtle.exportKey('jwk',pair.publicKey),id=installId(jwk);
  const sig=Buffer.from(await webcrypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},pair.privateKey,new TextEncoder().encode(signatureText(id,'challenge','nonce')))).toString('base64url');
  assert.equal(await verifyProof(jwk,id,'challenge','nonce',sig),true);
  assert.equal(await verifyProof(jwk,id,'different','nonce',sig),false);
  assert.equal(await verifyProof(jwk,'a'.repeat(64),'challenge','nonce',sig),false);
});
test('quota reserves all prior-day active sessions and future uses',()=>{
  const now=86400000+60000, rows=Array.from({length:3},(_,i)=>({install:'a',network:'n',created:now-120000-i,expires:now+RESERVATION_MS}));
  assert.equal(quotaStatus(rows,now,'a','n',50),'installation');
  assert.equal(quotaStatus(rows,now,'b','n',3),'global');
  assert.equal(quotaStatus(rows,now+RESERVATION_MS+1,'a','n',50),null);
  assert.notEqual(networkHash('1.2.3.4','x'),'1.2.3.4');
});
test('mint official single-use ephemeral token without URL key',async()=>{
 const result=await mintToken('dummy-key',100000,async(url,o)=>{
  assert.equal(url,'https://generativelanguage.googleapis.com/v1beta/auth_tokens');
  assert.equal(o.headers['x-goog-api-key'],'dummy-key');
  const b=JSON.parse(o.body);assert.equal(b.uses,1);assert.equal(b.bidiGenerateContentSetup.model,'models/gemini-live-1');
  return {ok:true,json:async()=>({name:'auth_tokens/example'})};
 });
 assert.equal(result.sessionStartExpiresAt,160000);
 assert.equal((await mintToken('dummy-key',100000,async()=>({ok:false}))),null);
});
test('guest voice implementation has no auto-resume, snapshots, or history forwarding',()=>{
 const s=fs.readFileSync(new URL('../app/src/main/assets/apps/shared/amy-gemini-live-bridge.js',import.meta.url),'utf8');
 assert.match(s,/BidiGenerateContentConstrained\?access_token/);
 assert.doesNotMatch(s,/sessionStorage\.setItem\(\s*'amyfx\.auto_resume_live'|mediaChunks|clientContent|collectAmyAppContext/);
 assert.match(s,/replayScope\(\).*Suara cloud tidak tersedia/);
 assert.match(s,/pagehide',stopLiveVoice/);
});
test('SQLite ledger challenge reuse, immutable identity and atomic one-use reservation',async()=>{
 const {DatabaseSync}=await import('node:sqlite');
 const {AmyLiveLedger}=await import('../platforms/amy-live-quota/worker.mjs');
 const db=new DatabaseSync(':memory:');
 const sql={exec(q,...args){if(/^SELECT/i.test(q))return db.prepare(q).all(...args);db.prepare(q).run(...args);return [];}};
 const state={storage:{sql,transactionSync(fn){db.exec('BEGIN IMMEDIATE');try{const result=fn();db.exec('COMMIT');return result;}catch(e){db.exec('ROLLBACK');throw e;}}}};
 const instance=new AmyLiveLedger(state,{AMY_LIVE_QUOTA_SECRET:'test',AMY_LIVE_GLOBAL_CAP:'4'});
 const install='a'.repeat(64),net='b'.repeat(64);
 const request=async(path,b,auth='Bearer test')=>instance.fetch(new Request('https://worker.example/'+path,{method:'POST',headers:{Authorization:auth,'Content-Type':'application/json'},body:JSON.stringify({install,...b})}));
 assert.equal((await request('challenge',{},'bad')).status,403);
 assert.equal((await request('challenge',{})).status,403);
 assert.equal((await request('register',{jwk:'first'})).status,200);
 assert.equal((await request('register',{jwk:'changed'})).status,409);
 const c=await (await request('challenge',{})).json();
 assert.equal((await (await request('challenge',{})).json()).id,c.id);
 assert.equal((await request('reserve',{id:c.id,nonce:c.nonce,network:net})).status,200);
 assert.equal((await request('reserve',{id:c.id,nonce:c.nonce,network:net})).status,403);
 for(let i=0;i<2;i++){
  const c=await (await request('challenge',{})).json();assert.equal((await request('reserve',{id:c.id,nonce:c.nonce,network:net})).status,200);
 }
 const d=await (await request('challenge',{})).json();
 assert.equal((await request('reserve',{id:d.id,nonce:d.nonce,network:net})).status,429);
 const outstanding=await (await request('challenge',{})).json();
 assert.equal((await request('revoke',{},'bad')).status,403);
 assert.equal((await request('revoke',{})).status,200);
 assert.equal((await request('lookup',{id:outstanding.id})).status,403);
 assert.equal((await request('challenge',{})).status,403);
 assert.equal((await request('register',{jwk:'first'})).status,200);
 assert.equal((await request('reserve',{id:outstanding.id,nonce:outstanding.nonce,network:net})).status,403);
 const fresh=await (await request('challenge',{})).json();
 assert.equal((await request('reserve',{id:fresh.id,nonce:fresh.nonce,network:net})).status,429);
 db.close();
});
test('ten capability registry fail-closes on replay, private cloud tools and implicit navigation',async()=>{
 const vm=await import('node:vm');const context={};vm.createContext(context);
 vm.runInContext(fs.readFileSync(new URL('../app/src/main/assets/apps/shared/amy-live-policy.js',import.meta.url),'utf8'),context);
 const p=context.AmyLivePolicy;
 assert.equal(Object.keys(p.registry).length,10);
 assert.equal(p.scope('/apps/academy/trading-practice/candle-replay.html'),'replay');
 for(const name of Object.keys(p.registry))assert.equal(p.permit(name,{channel:'cloud',activeScope:'replay'}).status,'denied');
 for(const name of ['get_journal_summary','calculate_gold_lot','get_practice_summary'])assert.equal(p.permit(name,{channel:'cloud',activeScope:'live'}).status,'denied');
 assert.equal(p.permit('navigate_to_page',{channel:'local',activeScope:'live'}).status,'confirmation_required');
 assert.equal(p.permit('get_replay_observation',{channel:'local',activeScope:'replay',intents:['practice']}).status,'ok');
 const storage={value:null,getItem(){return this.value},setItem(k,v){this.value=v},removeItem(){this.value=null}};
 assert.equal(p.readPrefs(storage).optIn,false);
 p.writePrefs(storage,{optIn:true,mode:'mentor',journal:'never-store'});
 assert.equal(p.readPrefs(storage).mode,'mentor');assert.doesNotMatch(storage.value,/journal/);
 p.writePrefs(storage,{optIn:false});assert.equal(storage.value,null);
});
test('OS dictation request IDs and speech epoch prevent stale results; public audio requires explicit click',()=>{
 const native=fs.readFileSync(new URL('../app/src/main/java/com/amyelitesuite/MainActivity.kt',import.meta.url),'utf8');
 const bridge=fs.readFileSync(new URL('../app/src/main/assets/apps/shared/amy-gemini-live-bridge.js',import.meta.url),'utf8');
 assert.match(native,/amyDictationId: String\?/);assert.match(native,/page != webView.url/);
 assert.match(native,/ticket == amyVoiceEpoch && amyForeground/);assert.match(native,/override fun onPause\(\) \{\s*amyForeground = false\s*amyStopTts/);
 assert.match(bridge,/if\(id!==dictationId\)return/);assert.match(bridge,/speakBtn.onclick=\(\)=>\{/);assert.match(bridge,/if\(!text\|\|panel.hidden\|\|!confirm/);
 assert.match(bridge,/setPublicReply\(''\);cancelSpeech\(\)/);
});
