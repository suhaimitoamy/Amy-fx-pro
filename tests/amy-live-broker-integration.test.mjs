import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {AmyLiveLedger} from '../platforms/amy-live-quota/worker.mjs';
import handler from '../lib/api-amy-live-broker.mjs';
import {installId,signatureText} from '../lib/amy-live-token-broker.mjs';

function response(){return {statusCode:200,headers:{},body:null,setHeader(k,v){this.headers[k]=v;},status(n){this.statusCode=n;return this;},json(v){this.body=v;return this;},end(){return this;}};}

test('guest broker verifies registration, nonexportable proof, atomic quota and failure without exposing secrets',async()=>{
 const env={AMY_LIVE_GEMINI_API_KEY:'test-provider-key',AMY_LIVE_QUOTA_URL:'https://quota.example/',AMY_LIVE_QUOTA_SECRET:'test-ledger',AMY_LIVE_NETWORK_SECRET:'test-hmac',AMY_LIVE_TURNSTILE_SECRET:'test-turnstile',AMY_LIVE_TURNSTILE_SITE_KEY:'public-site',AMY_LIVE_TURNSTILE_HOST:'amy-fx.vercel.app',AMY_LIVE_PREVIEW_ORIGIN:'https://private.example'};
 const saved=Object.fromEntries(Object.keys(env).map(k=>[k,process.env[k]]));Object.assign(process.env,env);
 const oldFetch=globalThis.fetch,db=new DatabaseSync(':memory:');let turnstileValid=false,tokenOK=true,mints=0;
 const sql={exec(q,...args){if(/^SELECT/i.test(q))return db.prepare(q).all(...args);db.prepare(q).run(...args);return [];}};
 const state={storage:{sql,transactionSync(fn){db.exec('BEGIN IMMEDIATE');try{const x=fn();db.exec('COMMIT');return x;}catch(e){db.exec('ROLLBACK');throw e;}}}};
 const ledger=new AmyLiveLedger(state,{AMY_LIVE_QUOTA_SECRET:env.AMY_LIVE_QUOTA_SECRET,AMY_LIVE_GLOBAL_CAP:'8'});
 const pair=await webcrypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);const jwk=await webcrypto.subtle.exportKey('jwk',pair.publicKey);const install=installId(jwk);
 const request=async(route,body={},origin='https://private.example',method='POST')=>{const res=response();await handler({headers:{origin,'x-vercel-forwarded-for':'192.0.2.1'},method,query:{__route:route},body},res);return res;};
 globalThis.fetch=async(url,opt)=>{
  const target=new URL(url);
  if(target.hostname==='quota.example')return ledger.fetch(new Request(target,{...opt}));
  if(target.hostname==='challenges.cloudflare.com'){assert.equal(opt.method,'POST');assert.equal(opt.body.get('secret'),env.AMY_LIVE_TURNSTILE_SECRET);return Response.json({success:true,hostname:env.AMY_LIVE_TURNSTILE_HOST,action:'amy_live_register',cdata:turnstileValid?install:'wrong'});}
  if(target.hostname==='generativelanguage.googleapis.com'){mints++;assert.equal(opt.headers['x-goog-api-key'],env.AMY_LIVE_GEMINI_API_KEY);assert.equal(target.search,'');return tokenOK?Response.json({name:'auth_tokens/mock-'+mints}):Response.json({error:'provider unavailable'},{status:503});}
  throw Error('Unexpected outbound request');
 };
 try{
  const status=await request('amy-live-status',{},'https://private.example','GET');assert.equal(status.statusCode,200);assert.equal(status.body.available,true);assert.equal(status.headers['Cache-Control'],'no-store');assert.doesNotMatch(JSON.stringify(status.body),/test-provider-key|test-ledger|test-hmac|test-turnstile/);
  assert.equal((await request('amy-live-status',{},'https://untrusted.example','GET')).statusCode,403);
  assert.equal((await request('amy-live-challenge',{install})).statusCode,403);
  assert.equal((await request('amy-live-register',{install,jwk,turnstile:'proof'})).statusCode,403);
  turnstileValid=true;assert.equal((await request('amy-live-register',{install,jwk,turnstile:'proof'})).statusCode,200);
  let c=(await request('amy-live-challenge',{install})).body;
  assert.equal((await request('amy-live-token',{install,id:c.id,sig:'A'.repeat(86)})).statusCode,403);assert.equal(mints,0);
  const sig=async(ticket)=>Buffer.from(await webcrypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},pair.privateKey,new TextEncoder().encode(signatureText(install,ticket.id,ticket.nonce)))).toString('base64url');
  const proof=await sig(c);const first=await request('amy-live-token',{install,id:c.id,sig:proof});assert.equal(first.statusCode,200);assert.equal(first.body.token,'auth_tokens/mock-1');assert.equal(mints,1);
  assert.equal((await request('amy-live-token',{install,id:c.id,sig:proof})).statusCode,403);assert.equal(mints,1);
  tokenOK=false;c=(await request('amy-live-challenge',{install})).body;const failed=await request('amy-live-token',{install,id:c.id,sig:await sig(c)});assert.equal(failed.statusCode,503);assert.equal(failed.body.code,'PROVIDER_UNAVAILABLE');assert.equal(mints,2);
  tokenOK=true;c=(await request('amy-live-challenge',{install})).body;assert.equal((await request('amy-live-token',{install,id:c.id,sig:await sig(c)})).statusCode,200);
  c=(await request('amy-live-challenge',{install})).body;assert.equal((await request('amy-live-token',{install,id:c.id,sig:await sig(c)})).statusCode,429);assert.equal(mints,3);
  assert.equal((await request('amy-live-revoke',{install})).statusCode,404);
  delete process.env.AMY_LIVE_GEMINI_API_KEY;const unavailable=await request('amy-live-status',{},'https://private.example','GET');assert.equal(unavailable.body.available,false);assert.equal((await request('amy-live-token',{install,id:'x',sig:'x'})).statusCode,503);
 }finally{globalThis.fetch=oldFetch;db.close();for(const [k,v] of Object.entries(saved))if(v===undefined)delete process.env[k];else process.env[k]=v;}
});
