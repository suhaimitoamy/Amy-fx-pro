import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {alarmRoute,runAlarmCron,drain,marketOpenNY} from '../platforms/amy-price-alerts-preview/alarm-runtime.mjs';
import worker from '../platforms/amy-price-alerts-preview/worker.mjs';
const now=Date.UTC(2027,0,5,15,0),id='a'.repeat(32),secret='b'.repeat(64),invite='c'.repeat(64),token='fixture:APA91_test_registration_token',newToken='fixture:APA91_new_registration_token';
const sha=v=>createHash('sha256').update(v).digest('hex');
const alarm=(patch={})=>({id:'level_1',createdAt:now-5000,targetPrice:3501,direction:'CROSS_ABOVE',status:'ACTIVE',...patch});
const bar=(t,o=3500,h=3500,l=3498,c=3500,patch={})=>({openTime:new Date(t).toISOString(),isOpen:false,open:o,high:h,low:l,close:c,...patch});
const feed=(...bars)=>({symbol:'XAUUSD',interval:'1m',bars});
function fixture(){
 const db=new DatabaseSync(':memory:');db.exec('PRAGMA foreign_keys=ON');db.exec(readFileSync(new URL('../platforms/amy-price-alerts-preview/alarm-schema.sql',import.meta.url),'utf8'));
 db.prepare('INSERT INTO pa_invites(hash,expires_at) VALUES(?,?)').run(sha(invite),now+600000);
 const d1={prepare(q){return {bind(...args){const st={q,args};return {...st,first:async()=>db.prepare(q).get(...args),all:async()=>({results:db.prepare(q).all(...args)}),run:async()=>({meta:{changes:Number(db.prepare(q).run(...args).changes)}})}}}},batch:async statements=>{db.exec('BEGIN');try{const a=statements.map(v=>({meta:{changes:Number(db.prepare(v.q).run(...v.args).changes)}}));db.exec('COMMIT');return a}catch(err){db.exec('ROLLBACK');throw err}}};
 const e={ALARM_DB:d1,ALARM_TOKEN_KEY:'d'.repeat(64),ALARM_REGISTRATION_ENABLED:'true',ALARM_PRIVATE_ONLY:'true',ALARM_SYNC_ENABLED:'true',ALARM_CRON_ENABLED:'true',ALARM_PUSH_ENABLED:'true',ALARM_DRY_RUN:'false'};
 const sent=[],send=async(e,t,data)=>{sent.push({token:t,data});return 'SENT'};
 const call=(route,b={},ms=now,headers={})=>alarmRoute(new Request('https://example.test/api/'+route,{method:'POST',headers:{'Content-Type':'application/json','X-Alarm-Install':id,Authorization:'Bearer '+secret,...headers},body:JSON.stringify(b)}),e,null,{now:ms,send});
 const enroll=async()=>{assert.equal((await call('alarm-enroll',{token,invite})).status,202);const nonce=sent.at(-1).data.nonce;assert.equal((await call('alarm-confirm',{nonce})).status,200);return nonce};
 const sync=(revision,alarms,ms=now,notifyAllowed=true)=>call('alarm-sync',{revision,alarms,notifyAllowed},ms);
 const cron=(ms,rows,extra={})=>runAlarmCron(e,{now:ms,load:async()=>feed(...rows),send,...extra});
 return {db,e,sent,send,call,enroll,sync,cron};
}
test('private enrollment consumes invite, requires FCM proof; rotation proves new token; replay rejected',async()=>{
 const f=fixture();
 assert.equal((await f.call('alarm-enroll',{token})).status,403);
 assert.equal((await f.call('alarm-enroll',{token,invite})).status,202);
 const challenge=f.sent[0].data;assert.equal(challenge.notification_type,'alarm_enroll_proof');assert.equal(challenge.token_fp,sha(token));
 assert.equal((await f.sync(1,[alarm()])).status,403);
 assert.equal((await f.call('alarm-confirm',{nonce:challenge.nonce},now,{'X-Alarm-Install':'e'.repeat(32)})).status,403);
 assert.equal((await f.call('alarm-confirm',{nonce:challenge.nonce})).status,200);
 assert.equal((await f.call('alarm-confirm',{nonce:challenge.nonce})).status,403);
 const row=f.db.prepare('SELECT * FROM pa_installations').get();assert.ok(!row.token_box.includes(token));assert.notEqual(row.auth_hash,secret);
 assert.equal((await f.call('alarm-enroll',{token:newToken,invite},now,{'X-Alarm-Install':'e'.repeat(32)})).status,403);
 assert.equal((await f.call('alarm-enroll',{token:newToken},now+MINUTE)).status,429);
 assert.equal((await f.sync(1,[alarm()],now+300900)).status,200);
 assert.equal((await f.call('alarm-enroll',{token:newToken},now+301000)).status,202);
 const next=f.sent.at(-1).data.nonce;assert.equal((await f.call('alarm-confirm',{nonce:next},now+302000)).status,200);
 assert.equal(f.db.prepare('SELECT token_fp FROM pa_installations').get().token_fp,sha(newToken));
});
const MINUTE=60000;
test('monotonic snapshot, idempotent same revision, cancellation tombstone cannot resurrect, edit generation',async()=>{
 const f=fixture();await f.enroll();
 assert.equal((await f.sync(1,[alarm()])).status,200);
 assert.equal((await (await f.sync(1,[alarm()])).json()).idempotent,true);
 assert.equal((await f.sync(1,[])).status,409);
 assert.equal((await f.sync(2,[alarm({targetPrice:3502})])).status,409);
 assert.equal((await f.sync(2,[])).status,200);
 assert.equal((await f.sync(3,[alarm()])).status,200);
 assert.equal(f.db.prepare('SELECT status FROM pa_alarms').get().status,'CANCELLED');
 assert.equal((await f.sync(4,[alarm({createdAt:now,targetPrice:3502})])).status,200);
 assert.deepEqual(f.db.prepare('SELECT status FROM pa_alarms ORDER BY created_at').all().map(x=>x.status),['CANCELLED','ACTIVE']);
 assert.equal((await f.sync(3,[])).status,409);
});
test('actual closed candle wick, baseline, atomic single send on concurrent runs; payload carries generation and evidence',async()=>{
 const f=fixture();await f.enroll();await f.sync(1,[alarm()]);
 await f.cron(now+MINUTE,[bar(now)]);
 assert.equal(f.sent.length,1);
 const results=await Promise.all([f.cron(now+2*MINUTE,[bar(now+MINUTE,3500,3502,3499,3500)]),f.cron(now+2*MINUTE,[bar(now+MINUTE,3500,3502,3499,3500)])]);
 assert.equal(f.sent.length,2);const msg=f.sent[1].data;
 assert.equal(msg.notification_type,'price_alarm');assert.equal(msg.alarm_sample_at,String(now+2*MINUTE));assert.equal(msg.alarm_created_at,String(now-5000));assert.equal(msg.alarm_window_from,String(now+MINUTE));assert.equal(msg.alarm_high,'3502');
 assert.equal(f.db.prepare('SELECT status FROM pa_outbox').get().status,'SENT');
 await f.cron(now+3*MINUTE,[bar(now+2*MINUTE)]);assert.equal(f.sent.length,2);
});
test('gap, open/stale, holiday and dry-run cannot emit or consume; next contiguous evidence intact',async()=>{
 const f=fixture();await f.enroll();await f.sync(1,[alarm()]);
 await f.cron(now+MINUTE,[bar(now)]);
 await f.cron(now+3*MINUTE,[bar(now+2*MINUTE,3500,3503,3499,3500)]);
 assert.equal(f.sent.length,1);
 await f.cron(now+4*MINUTE,[bar(now+3*MINUTE,3500,3503,3499,3500,{isOpen:true})]);
 assert.equal(f.sent.length,1);
 f.e.ALARM_DRY_RUN='true';const x=await f.cron(now+4*MINUTE,[bar(now+3*MINUTE,3500,3503,3499,3500)]);
 assert.equal(x.dryRun,true);assert.equal(f.db.prepare('SELECT status FROM pa_alarms').get().status,'ACTIVE');assert.equal(f.sent.length,1);
 assert.equal(marketOpenNY(Date.UTC(2027,0,1,15)),false);
 assert.equal(marketOpenNY(Date.UTC(2027,0,2,15)),false);
 assert.equal(marketOpenNY(Date.UTC(2027,6,6,21,30)),false); // 17:30 EDT
});
test('queued cancellation, local-first terminal state and timeout UNKNOWN are not resent',async()=>{
 const f=fixture();await f.enroll();await f.sync(1,[alarm()]);
 await f.cron(now+MINUTE,[bar(now)]);
 await f.cron(now+2*MINUTE,[bar(now+MINUTE,3500,3502,3499,3500)],{deferDrain:true});
 assert.equal(f.db.prepare('SELECT status FROM pa_outbox').get().status,'PENDING');
 await f.sync(2,[],now+2*MINUTE);
 assert.equal(f.db.prepare('SELECT status FROM pa_outbox').get().status,'CANCELLED');
 f.e.ALARM_PUSH_ENABLED='true';await drain(f.e,{now:now+2*MINUTE,send:f.send});assert.equal(f.sent.length,1);
 const another=alarm({createdAt:now+2*MINUTE,id:'level_2'});await f.sync(3,[another],now+2*MINUTE);
 await f.cron(now+3*MINUTE,[bar(now+2*MINUTE)]);
 await f.cron(now+4*MINUTE,[bar(now+3*MINUTE,3500,3502,3499,3500)],{send:async()=>{throw Error('network timeout')}});
 assert.equal(f.db.prepare("SELECT status FROM pa_outbox WHERE alert_id='level_2'").get().status,'UNKNOWN');
 await drain(f.e,{now:now+4*MINUTE,send:f.send});assert.equal(f.sent.length,1);
});
test('expired crossing does not consume an ACTIVE alarm; push off is shadow even with dry-run false',async()=>{
 const f=fixture();await f.enroll();await f.sync(1,[alarm()]);
 await f.cron(now+MINUTE,[bar(now)]);
 const r=await f.cron(now+5*MINUTE,[bar(now+MINUTE,3500,3502,3499,3500),bar(now+2*MINUTE),bar(now+3*MINUTE),bar(now+4*MINUTE)]);
 assert.equal(r.hits,0);assert.equal(f.db.prepare('SELECT status FROM pa_alarms').get().status,'ACTIVE');
 f.e.ALARM_PUSH_ENABLED='false';
 const shadow=await f.cron(now+6*MINUTE,[bar(now+5*MINUTE,3500,3502,3499,3500)]);
 assert.equal(shadow.dryRun,true);assert.equal(f.db.prepare('SELECT status FROM pa_alarms').get().status,'ACTIVE');assert.equal(f.sent.length,1);
});
test('public enroll and HTTP cron remain off and no unauthenticated delivery',async()=>{
 const f=fixture();f.e.ALARM_PRIVATE_ONLY='false';assert.equal((await f.call('alarm-enroll',{token,invite})).status,503);
 const request=new Request('https://example.test/api/alert-cron',{method:'POST'});assert.equal((await worker.fetch(request,f.e,{})).status,503);
 assert.equal(f.sent.length,0);
});

test('notification permission off holds server ACTIVE state without consuming a crossing',async()=>{
 const f=fixture();await f.enroll();await f.sync(1,[alarm()],now,false);
 await f.cron(now+MINUTE,[bar(now)]);await f.cron(now+2*MINUTE,[bar(now+MINUTE,3500,3502,3499,3500)]);
 assert.equal(f.db.prepare('SELECT status FROM pa_alarms').get().status,'ACTIVE');assert.equal(f.sent.length,1);
 assert.equal((await f.sync(2,[alarm()],now+2*MINUTE,true)).status,200);
 // Re-enable must begin a new evidence baseline and not use missed windows.
 await f.cron(now+3*MINUTE,[bar(now+2*MINUTE)]);assert.equal(f.sent.length,1);
});

test('proof nonce expires and late replay is forbidden',async()=>{
 const f=fixture();assert.equal((await f.call('alarm-enroll',{token,invite})).status,202);
 assert.equal((await f.call('alarm-confirm',{nonce:f.sent[0].data.nonce},now+300001)).status,403);
 assert.equal(f.db.prepare('SELECT verified_at FROM pa_installations').get().verified_at,0);
});
test('shadow persists baseline and detects later fresh wick without consuming original alarm',async()=>{
 const f=fixture();await f.enroll();await f.sync(1,[alarm()]);f.e.ALARM_DRY_RUN='true';
 await f.cron(now+MINUTE,[bar(now)]);
 const result=await f.cron(now+2*MINUTE,[bar(now+MINUTE,3500,3502,3499,3500)]);
 assert.equal(result.hits,1);assert.equal(f.db.prepare('SELECT hits FROM pa_shadow').get().hits,1);assert.equal(f.db.prepare('SELECT status FROM pa_alarms').get().status,'ACTIVE');
 assert.equal(f.db.prepare('SELECT count(*) n FROM pa_outbox').get().n,0);assert.equal(f.sent.length,1);
});
test('disable sync prevents queued delivery and permission removal cancels queue',async()=>{
 const f=fixture();await f.enroll();await f.sync(1,[alarm()]);await f.cron(now+MINUTE,[bar(now)]);
 await f.cron(now+2*MINUTE,[bar(now+MINUTE,3500,3502,3499,3500)],{deferDrain:true});
 f.e.ALARM_SYNC_ENABLED='false';await drain(f.e,{now:now+2*MINUTE,send:f.send});assert.equal(f.sent.length,1);
 f.e.ALARM_SYNC_ENABLED='true';await f.sync(2,[alarm()],now+2*MINUTE,false);
 assert.equal(f.db.prepare('SELECT status FROM pa_outbox').get().status,'CANCELLED');
 await drain(f.e,{now:now+2*MINUTE,send:f.send});assert.equal(f.sent.length,1);
});
