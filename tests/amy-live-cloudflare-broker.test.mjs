import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {AmyLiveLedger} from '../platforms/amy-live-quota/worker.mjs';
import {handleRequest} from '../platforms/amy-live-broker/worker.mjs';
import {installId,signatureText} from '../lib/amy-live-token-broker.mjs';

test('automatic guest voice has no CAPTCHA or identity row, signed one-use challenge and hard quota',async()=>{
 const db=new DatabaseSync(':memory:');
 const sql={exec(q,...args){if(/^SELECT/i.test(q))return db.prepare(q).all(...args);db.prepare(q).run(...args);return [];}};
 const state={storage:{sql,transactionSync(fn){db.exec('BEGIN IMMEDIATE');try{const v=fn();db.exec('COMMIT');return v;}catch(e){db.exec('ROLLBACK');throw e;}}}};
 const quota=new AmyLiveLedger(state,{AMY_LIVE_QUOTA_SECRET:'quota-test',AMY_LIVE_GLOBAL_CAP:'4'});
 const base='https://broker.example',app='https://app.example';let mints=0,providerOK=true,ledgerCalls=0,offset=0;
 const env={AMY_LIVE_BROKER_ORIGIN:base,AMY_LIVE_ALLOWED_ORIGINS:app,AMY_LIVE_GEMINI_API_KEY:'gemini-test',QUOTA:{fetch:r=>{ledgerCalls++;return quota.fetch(r);}},AMY_LIVE_QUOTA_SECRET:'quota-test',AMY_LIVE_NETWORK_SECRET:'net-test'};
 const identity=async()=>{const pair=await webcrypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);const jwk=await webcrypto.subtle.exportKey('jwk',pair.publicKey);return {pair,jwk,install:installId(jwk)};};
 const a=await identity(),b=await identity(),other=await identity();
 async function fetcher(url,opt){assert.equal(url,'https://generativelanguage.googleapis.com/v1beta/auth_tokens');assert.equal(opt.headers['x-goog-api-key'],'gemini-test');mints++;return providerOK?Response.json({name:'auth_tokens/mock-'+mints}):Response.json({ok:false},{status:503});}
 function request(route,data,origin=app,method=data===undefined?'GET':'POST',host=base,ip='192.0.2.1'){
  const headers={'CF-Connecting-IP':ip,'Content-Type':'application/json'};if(origin)headers.Origin=origin;
  return handleRequest(new Request(host+'/api/amy-live-'+route,{method,headers,...(data===undefined?{}:{body:JSON.stringify(data)})}),env,{fetcher,now:()=>Date.now()+offset});
 }
 function publicIdentity(i){return {install:i.install,jwk:i.jwk};}
 const challenge=async(i=a)=>await(await request('challenge',publicIdentity(i))).json();
 const proof=async(i,c)=>({...publicIdentity(i),...c,sig:Buffer.from(await webcrypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},i.pair.privateKey,new TextEncoder().encode(signatureText(i.install,c.id,c.nonce)))).toString('base64url')});
 try{
  const rr=await request('status');assert.equal(rr.status,200);assert.equal(rr.headers.get('cache-control'),'no-store');assert.equal(rr.headers.get('access-control-allow-origin'),app);const status=await rr.json();assert.equal(status.available,true);assert.equal(status.flow,'automatic-v1');assert.equal(status.verifyUrl,undefined);assert.doesNotMatch(JSON.stringify(status),/gemini-test|quota-test|net-test/);
  assert.equal((await request('status',undefined,'https://untrusted.example')).status,403);
  assert.equal((await request('status',undefined,app,'GET','https://badhost.example')).status,403);
  assert.equal((await request('challenge',publicIdentity(a),'')).status,403);
  assert.equal((await request('challenge',{...publicIdentity(a),excess:'x'.repeat(5000)})).status,400);
  assert.equal((await request('register',publicIdentity(a))).status,404);
  assert.equal((await request('challenge',{install:a.install,jwk:b.jwk})).status,400);
  let c=await challenge();assert.equal(c.ok,true);assert.equal(ledgerCalls,0);assert.equal(db.prepare('SELECT count(*) AS n FROM permits').get().n,0);assert.equal(db.prepare('SELECT count(*) AS n FROM challenges').get().n,0);assert.equal(db.prepare('SELECT count(*) AS n FROM reservations').get().n,0);
  let signed=await proof(a,c);
  assert.equal((await request('token',{...signed,sig:'A'.repeat(86)})).status,403);
  assert.equal((await request('token',{...signed,nonce:'a'.repeat(64)})).status,403);
  assert.equal((await request('token',signed,app,'POST',base,'192.0.2.2')).status,403);assert.equal(mints,0);
  offset=61000;assert.equal((await request('token',signed)).status,403);offset=0;
  assert.equal((await request('token',signed)).status,200);assert.equal(mints,1);
  assert.equal((await request('token',signed)).status,403);
  providerOK=false;c=await challenge();assert.equal((await request('token',await proof(a,c))).status,503);assert.equal(mints,2);
  providerOK=true;c=await challenge();assert.equal((await request('token',await proof(a,c))).status,429);assert.equal(mints,2);
  c=await challenge(b);assert.equal((await request('token',await proof(b,c))).status,200);assert.equal(mints,3);
  c=await challenge(other);assert.equal((await request('token',await proof(other,c))).status,200);assert.equal(mints,4);
  const extra=await identity();c=await challenge(extra);assert.equal((await request('token',await proof(extra,c))).status,429);assert.equal(mints,4);
  await quota.fetch(new Request('https://quota.internal/revoke',{method:'POST',headers:{Authorization:'Bearer quota-test','Content-Type':'application/json'},body:JSON.stringify({install:b.install})}));
  c=await challenge(b);assert.equal((await request('token',await proof(b,c))).status,403);
  delete env.AMY_LIVE_GEMINI_API_KEY;assert.equal((await(await request('status')).json()).available,false);
 }finally{db.close();}
});
