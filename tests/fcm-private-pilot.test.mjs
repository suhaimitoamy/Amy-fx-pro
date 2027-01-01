import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pilotRoute, normalizeSnapshot } from '../platforms/amy-price-alerts-preview/pilot.mjs';
import worker from '../platforms/amy-price-alerts-preview/worker.mjs';

const invite='1'.repeat(64), secret='2'.repeat(64), id='a'.repeat(32), token='test:APA91_fixture_token_12345678';
function fixture() {
 const db=new DatabaseSync(':memory:');
 db.exec(readFileSync(new URL('../platforms/amy-price-alerts-preview/pilot-schema.sql',import.meta.url),'utf8'));
 db.prepare('INSERT INTO fcm_pilot(slot,invite_hash,invite_expires_at) VALUES(1,?,?)').run(createHash('sha256').update(invite).digest('hex'),Date.now()+60000);
 const env={FCM_PILOT_ENABLED:'true',FCM_PILOT_SEND:'true',FCM_PILOT_TOKEN_KEY:'3'.repeat(64),FIREBASE_SERVICE_ACCOUNT_JSON:'fixture',ALARM_DB:{prepare(q){return {bind(...args){return {first:async()=>db.prepare(q).get(...args),run:async()=>({meta:{changes:Number(db.prepare(q).run(...args).changes)}})}}}}}};
 let promises=[],sent=[];
 const ctx={waitUntil(p){promises.push(p)}}, deps={send:async(_env,t,event)=>{sent.push([t,event]);return 'SENT'},delay:async()=>{}};
 const call=(route,data={},overrides={})=>pilotRoute(new Request('https://fixture.invalid/api/'+route,{method:'POST',headers:{'Content-Type':'application/json','X-Pilot-Install':id,Authorization:'Bearer '+secret,...overrides},body:JSON.stringify(data)}),env,ctx,deps);
 return {db,env,call,ctx,deps,promises,sent};
}
test('invite consumed atomically, encrypted token, another install cannot enroll or use endpoints',async()=>{
 const f=fixture();
 assert.equal((await f.call('fcm-register',{token,invite:'4'.repeat(64)})).status,401);
 assert.equal((await f.call('fcm-register',{token,invite},{Origin:'https://wrong.invalid'})).status,405);
 const requests=await Promise.all([f.call('fcm-register',{token,invite}),f.call('fcm-register',{token,invite},{'X-Pilot-Install':'b'.repeat(32)})]);
 assert.equal(requests.filter(r=>r.status===200).length,1);
 // whichever wins, the consumed invite cannot pair a new identity.
 assert.equal((await f.call('fcm-register',{token,invite},{'X-Pilot-Install':'c'.repeat(32)})).status,401);
 const row=f.db.prepare('SELECT * FROM fcm_pilot').get();
 assert.equal(row.invite_hash,null);assert.ok(row.token_box.includes('.'));assert.ok(!row.token_box.includes(token));assert.notEqual(row.auth_hash,secret);
 assert.equal((await f.call('fcm-test',{}, {Authorization:'Bearer '+ '5'.repeat(64)})).status,401);
});
test('one-shot test cannot be retried, destination server-fixed, and state is inspectable',async()=>{
 const f=fixture(); await f.call('fcm-register',{token,invite});
 const [a,b]=await Promise.all([f.call('fcm-test',{token:'attacker',title:'attacker'}),f.call('fcm-test')]);
 assert.deepEqual([a.status,b.status].sort(),[202,409]);
 await Promise.all(f.promises);assert.equal(f.sent.length,1);assert.equal(f.sent[0][0],token);
 const status=await (await f.call('fcm-status')).json();assert.equal(status.testState,'SENT');assert.equal(status.eventId,f.sent[0][1]);assert.equal(status.alarmDelivery,false);
 assert.equal((await f.call('fcm-test')).status,409);
 assert.equal((await f.call('fcm-revoke')).status,200);assert.equal(f.db.prepare('SELECT * FROM fcm_pilot').get(),undefined);
 assert.equal((await f.call('fcm-register',{token,invite})).status,401);
});
test('snapshot revision monotonic, empty cancellation, no production effect',async()=>{
 const f=fixture(); await f.call('fcm-register',{token,invite});
 const alarm={id:'level_1',createdAt:Date.now()-1000,targetPrice:3500,direction:'CROSS_ABOVE',status:'ACTIVE',note:'not transmitted'};
 assert.equal((await f.call('alert-sync',{revision:2,alarms:[alarm]})).status,200);
 assert.ok(!f.db.prepare('SELECT snapshot FROM fcm_pilot').get().snapshot.includes('note'));
 assert.equal((await f.call('alert-sync',{revision:1,alarms:[]})).status,409);
 assert.equal((await f.call('alert-sync',{revision:3,alarms:[]})).status,200);
 assert.deepEqual(JSON.parse(f.db.prepare('SELECT snapshot FROM fcm_pilot').get().snapshot),[]);
 assert.equal(normalizeSnapshot({revision:4,alarms:[{...alarm,createdAt:Date.now()+10000}]},Date.now()),null);
 assert.equal((await worker.fetch(new Request('https://fixture.invalid/api/alert-cron',{method:'POST'}),f.env,f.ctx)).status,503);
 await worker.scheduled(null,f.env);assert.deepEqual(f.sent,[]);
});
test('disabled send or no context never consumes test grant',async()=>{
 const f=fixture();await f.call('fcm-register',{token,invite});
 f.env.FCM_PILOT_SEND='false';
 assert.equal((await f.call('fcm-test')).status,503);
 assert.equal(f.db.prepare('SELECT test_state FROM fcm_pilot').get().test_state,'READY');
 assert.equal(f.sent.length,0);
});
test('sender uses only messaging OAuth, fixed project, data-only, short TTL and no retry',async()=>{
 const {googleSend}=await import('../platforms/amy-price-alerts-preview/pilot.mjs');
 const {generateKeyPairSync}=await import('node:crypto');
 const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});
 const pem=privateKey.export({type:'pkcs8',format:'pem'}).toString();
 const env={FIREBASE_SERVICE_ACCOUNT_JSON:JSON.stringify({project_id:'amy-e6ea0',client_email:'amy-fcm-sender@amy-e6ea0.iam.gserviceaccount.com',private_key:pem})};
 const now=Date.now(),event='pilot-test-abcdef01',requests=[];
 const fetchImpl=async(url,init)=>{
  requests.push([url,init]);
  if(url==='https://oauth2.googleapis.com/token'){
   const assertion=init.body.get('assertion');const [h,c,s]=assertion.split('.');
   const claims=JSON.parse(Buffer.from(c,'base64url'));
   assert.equal(claims.scope,'https://www.googleapis.com/auth/firebase.messaging');
   assert.equal(claims.aud,url);
   const {verify}=await import('node:crypto');assert.equal(verify('RSA-SHA256',Buffer.from(h+'.'+c),publicKey,Buffer.from(s,'base64url')),true);
   return Response.json({access_token:'fixture-access'});
  }
  assert.equal(url,'https://fcm.googleapis.com/v1/projects/amy-e6ea0/messages:send');
  const msg=JSON.parse(init.body).message;assert.equal(msg.token,token);assert.equal(msg.notification,undefined);
  assert.equal(msg.data.notification_type,'fcm_test');assert.equal(msg.data.event_id,event);
  assert.equal(msg.data.expires_at,String(now+120000));assert.equal(msg.android.ttl,'120s');
  return Response.json({name:'projects/amy-e6ea0/messages/fixture'});
 };
 assert.equal(await googleSend(env,token,event,now,fetchImpl),'SENT');assert.equal(requests.length,2);
});
