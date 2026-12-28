import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {createWorker,dispatchCalendar,ingestBiquote} from '../platforms/amy-calendar-notifications/worker.mjs';
import {hash,MINUTE,DAY,validEndpoint,normalizeEvent,b64u,unb64,bytes,payloadFor} from '../platforms/amy-calendar-notifications/protocol.mjs';
import {encryptWebPush,vapidAuthorization,sendCalendar} from '../platforms/amy-calendar-notifications/sender.mjs';
import {fetchBiquoteExact,exactBiquoteRow} from '../platforms/amy-calendar-notifications/biquote-calendar.mjs';
const start=Date.parse('2026-12-28T02:00:00Z'),admin='a'.repeat(64),owner='b'.repeat(64),other='c'.repeat(64),target='fixture-fcm-token-only-1234567890';
const d1=()=>{
 const sql=new DatabaseSync(':memory:');
 sql.exec(fs.readFileSync(new URL('../platforms/amy-calendar-notifications/migrations/0001_calendar.sql',import.meta.url),'utf8'));
 const exec=(q,args,mode)=>{const s=sql.prepare(q);return mode==='run'?{meta:{changes:s.run(...args).changes}}:mode==='all'?{results:s.all(...args)}:s.get(...args)??null;};
 return {sql,prepare(q){return {bind(...args){return {run:async()=>exec(q,args,'run'),all:async()=>exec(q,args,'all'),first:async()=>exec(q,args,'first'),invoke:()=>exec(q,args,'run')};}};},
  async batch(stmts){sql.exec('BEGIN IMMEDIATE');try{const r=stmts.map(s=>s.invoke());sql.exec('COMMIT');return r;}catch(e){sql.exec('ROLLBACK');throw e;}}};
};
function fixture(){
 let now=start;const db=d1(),env={CALENDAR_DB:db,AMY_CALENDAR_ADMIN_SECRET:admin,AMY_CALENDAR_STORAGE_KEY:'d'.repeat(64),AMY_CALENDAR_FIREBASE_SERVICE_ACCOUNT_JSON:JSON.stringify({project_id:'fixture-project',client_email:'fixture@example.invalid',private_key:'-----BEGIN PRIVATE KEY-----fixture-only'}),AMY_CALENDAR_ENROLL_ENABLE:'1',AMY_CALENDAR_PUSH_ENABLE:'1'};
 const worker=createWorker({clock:()=>now});const req=async(path,body,secret,origin)=>{
  const r=await worker.fetch(new Request('https://worker.example'+path,{method:body?'POST':'GET',headers:{...(secret?{Authorization:'Bearer '+secret}:{}),...(origin?{Origin:origin}:{}),'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})}),env);
  return {status:r.status,body:await r.json()};
 };
 async function enroll(installation='device001',credential=owner,t=target){
  const invite=(await req('/admin/invite',{installation,platform:'android',targetHash:await hash(t)},admin)).body.invite;
  const res=await req('/v1/enroll',{installation,invite,platform:'android',target:t,consent:true},credential);assert.equal(res.status,201);
  return invite;
 }
 async function event(id='event0001',offset=20,revision=1,state='scheduled'){
  const at=now+offset*MINUTE;
  return req('/admin/event',{id,revision,title:'Nonfarm Payrolls',currency:'USD',state,source:'official-release',utc:new Date(at).toISOString().replace('.000Z','Z'),verifiedAt:now},admin);
 }
 return {db,env,req,enroll,event,now:()=>now,go:t=>{now=t;}};
}
test('default disabled, admin origin rejection, explicit one-use target-bound enrollment, owner isolation',async()=>{
 const f=fixture();assert.equal((await f.req('/admin/invite',{},other)).status,403);
 assert.equal((await f.req('/admin/invite',{},admin,'https://suhaimitoamy.github.io')).status,403);
 f.env.AMY_CALENDAR_ENROLL_ENABLE='0';assert.equal((await f.req('/v1/status')).body.calendarEnrollment,false);
 assert.equal((await f.req('/v1/enroll',{},owner)).status,503);f.env.AMY_CALENDAR_ENROLL_ENABLE='1';
 const invite=(await f.req('/admin/invite',{installation:'device001',platform:'android',targetHash:await hash(target)},admin)).body.invite;
 const input={installation:'device001',invite,platform:'android',target};
 assert.equal((await f.req('/v1/enroll',{...input,consent:false},owner)).status,400);
 assert.equal((await f.req('/v1/enroll',{...input,target:target+'bad',consent:true},owner)).status,409);
 assert.equal((await f.req('/v1/enroll',{...input,consent:true},owner)).status,201);
 assert.equal((await f.req('/v1/enroll',{...input,consent:true},other)).status,409);
 assert.equal((await f.req('/v1/events',{installation:'device001'},other)).status,403);
 assert.equal((await f.req('/v1/events',{installation:'device001'},owner,'https://evil.example')).status,403);
 const row=f.db.sql.prepare('SELECT * FROM installations').get();
 assert.equal(row.owner_hash,await hash(owner));assert.notEqual(row.target,target);assert.match(row.target,/^v1\./);assert.equal(row.p256dh,null);assert.notEqual(row.owner_hash,owner);
 assert.equal(f.db.sql.prepare('SELECT invite_hash,used FROM invites').get().used,1);
});
test('calendar only, stable UTC reminders, bounded atomic dispatch and no ambiguous replay',async()=>{
 const f=fixture();await f.enroll();assert.equal((await f.event()).status,200);
 const input={installation:'device001',eventId:'event0001',revision:1,lead:15};
 assert.equal((await f.req('/v1/schedule',input,other)).status,403);
 assert.equal((await f.req('/v1/schedule',input,owner)).status,200);
 assert.equal((await f.req('/v1/schedule',input,owner)).status,409);
 const calls=[];const sender=async(_env,recipient,payload)=>{calls.push({recipient,payload});return {ok:true};};
 assert.equal((await dispatchCalendar(f.env,{now:f.now(),sender})).attempted,0);
 f.go(start+5*MINUTE);
 await Promise.all([dispatchCalendar(f.env,{now:f.now(),sender}),dispatchCalendar(f.env,{now:f.now(),sender})]);
 assert.equal(calls.length,1);assert.equal(calls[0].recipient.target,target);assert.equal(calls[0].payload.type,'calendar_reminder');assert.match(calls[0].payload.body,/10:20 WITA/);
 assert.equal(calls[0].payload.target_url,'assets/apps/market-intel/index.html#calendar');
 assert.equal((await dispatchCalendar(f.env,{now:f.now(),sender})).attempted,0);
 assert.equal(f.db.sql.prepare('SELECT state FROM jobs').get().state,'sent');
 const f2=fixture();await f2.enroll();await f2.event();await f2.req('/v1/schedule',input,owner);f2.go(start+5*MINUTE);
 let attempts=0;const fail=async()=>{attempts++;throw Error('uncertain network');};
 await dispatchCalendar(f2.env,{now:f2.now(),sender:fail});await dispatchCalendar(f2.env,{now:f2.now(),sender:fail});
 assert.equal(attempts,1);assert.equal(f2.db.sql.prepare('SELECT state FROM jobs').get().state,'failed');
});
test('revoke clears transport data, expiry/rescheduling/disabled cron suppresses pushes',async()=>{
 const f=fixture();await f.enroll();await f.event();
 const input={installation:'device001',eventId:'event0001',revision:1,lead:15};
 await f.req('/v1/schedule',input,owner);assert.equal((await f.req('/v1/revoke',{installation:'device001'},other)).status,403);
 assert.equal((await f.req('/v1/revoke',{installation:'device001'},owner)).status,200);
 assert.equal(f.db.sql.prepare('SELECT target,consent FROM installations').get().target,'');
 f.go(start+5*MINUTE);const fail=async()=>{throw Error('must not send');};
 assert.equal((await dispatchCalendar(f.env,{now:f.now(),sender:fail})).attempted,0);
 const r=fixture();await r.enroll();await r.event();await r.req('/v1/schedule',input,owner);
 assert.equal((await r.event('event0001',25,2)).status,200);
 r.go(start+5*MINUTE);assert.equal((await dispatchCalendar(r.env,{now:r.now(),sender:fail})).attempted,0);
 assert.equal(r.db.sql.prepare('SELECT state FROM jobs').get().state,'cancelled');
 const e=fixture();await e.enroll();await e.event();await e.req('/v1/schedule',input,owner);
 e.go(start+10*MINUTE);assert.equal((await dispatchCalendar(e.env,{now:e.now(),sender:fail})).attempted,0);
 e.env.AMY_CALENDAR_PUSH_ENABLE='0';assert.equal((await dispatchCalendar(e.env,{now:e.now(),sender:fail})).disabled,true);
});
test('calendar source validation rejects approximate time, other currency and stale evidence',()=>{
 const v={id:'event0001',revision:1,currency:'USD',title:'NFP',state:'scheduled',source:'official-release',utc:'2026-12-28T03:00:00Z',verifiedAt:start};
 assert.ok(normalizeEvent(v,start));
 for(const patch of [{utc:'2026-12-28 03:00:00'},{utc:'2026-02-30T03:00:00Z'},{currency:'EUR'},{verifiedAt:start-DAY-1},{source:'telegram_news_feed'},{title:'<bad>'}])assert.equal(normalizeEvent({...v,...patch},start),null);
});
test('exact Biquote intake license gate, bounded ISO window, revision and missing event fail closed',async()=>{
 const f=fixture();const row={id:'a:123456',eventId:'a:series',name:'Nonfarm Payrolls',time:'2026-12-28T02:40:00Z',type:'indicator',countryCode:'US',currency:'USD',importance:'high',timeMode:'exact',source:'biquote',actual:null,sourceUrl:'https://example.invalid'};
 const env=Object.assign(f.env,{AMY_CALENDAR_BIQUOTE_URL:'https://biquote.io/api/calendar',AMY_CALENDAR_BIQUOTE_ENABLE:'1'});
 const mock=async()=>{throw Error('no unauthorized fetch');};
 assert.equal((await fetchBiquoteExact(env,start,mock)).disabled,true);
 env.AMY_CALENDAR_BIQUOTE_RIGHTS_CONFIRMED='1';
 const fetcher=async(url)=>{const u=new URL(url);assert.equal(u.origin,'https://biquote.io');assert.equal(u.searchParams.get('from'),'2026-12-28T00:00:00Z');assert.equal(u.searchParams.get('to'),'2026-12-30T00:00:00Z');assert.equal(u.searchParams.get('countries'),'US');return Response.json([row]);};
 assert.equal((await ingestBiquote(env,{now:start,fetchImpl:fetcher})).updated,1);
 const event=f.db.sql.prepare('SELECT * FROM calendar_events').get();assert.ok(event.id.startsWith('bq_'));assert.equal(event.revision,1);
 assert.equal(Object.keys(event).includes('actual'),false);
 await f.enroll();assert.equal((await f.req('/v1/schedule',{installation:'device001',eventId:event.id,revision:1,lead:15},owner)).status,200);
 const updated={...row,time:'2026-12-28T02:45:00Z'};
 assert.equal((await ingestBiquote(env,{now:start+MINUTE,fetchImpl:async()=>Response.json([updated])})).updated,1);
 assert.equal(f.db.sql.prepare('SELECT revision FROM calendar_events').get().revision,2);
 assert.equal(f.db.sql.prepare('SELECT state FROM jobs').get().state,'cancelled');
 await ingestBiquote(env,{now:start+2*MINUTE,fetchImpl:async()=>Response.json([])});
 assert.equal(f.db.sql.prepare('SELECT verified_at FROM calendar_events').get().verified_at,0);
 assert.equal(exactBiquoteRow({...row,timeMode:'tentative'},start,start-DAY,start+DAY),null);
 assert.equal(exactBiquoteRow({...row,currency:'EUR'},start,start-DAY,start+DAY),null);
});
test('RFC8291 AES128GCM payload decrypts with receiver key; VAPID signature and audience',async()=>{
 const ua=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
 const uaPub=new Uint8Array(await crypto.subtle.exportKey('raw',ua.publicKey)),auth=crypto.getRandomValues(new Uint8Array(16));
 const payload={title:'Pengingat kalender USD',body:'Fixture'};
 const encrypted=await encryptWebPush(payload,b64u(uaPub),b64u(auth)),salt=encrypted.slice(0,16),keyLen=encrypted[20],server=encrypted.slice(21,21+keyLen);
 const peer=await crypto.subtle.importKey('raw',server,{name:'ECDH',namedCurve:'P-256'},false,[]);
 const shared=await crypto.subtle.deriveBits({name:'ECDH',public:peer},ua.privateKey,256);
 const join=(...arr)=>Uint8Array.from(arr.flatMap(a=>Array.from(a)));
 async function derive(key,salt,info,n){const k=await crypto.subtle.importKey('raw',key,'HKDF',false,['deriveBits']);return crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},k,n);}
 const ikm=await derive(shared,auth,join(bytes('WebPush: info\0'),uaPub,server),256);
 const cek=await derive(ikm,salt,bytes('Content-Encoding: aes128gcm\0'),128),nonce=await derive(ikm,salt,bytes('Content-Encoding: nonce\0'),96);
 const aes=await crypto.subtle.importKey('raw',cek,'AES-GCM',false,['decrypt']);
 const decoded=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:nonce},aes,encrypted.slice(21+keyLen)));
 assert.equal(decoded.at(-1),2);assert.deepEqual(JSON.parse(new TextDecoder().decode(decoded.slice(0,-1))),payload);
 const vapid=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']),jwk=await crypto.subtle.exportKey('jwk',vapid.privateKey);
 const endpoint='https://fcm.googleapis.com/fcm/send/fixture';
 const header=await vapidAuthorization(endpoint,jwk,'mailto:test@example.invalid',start);
 const match=/^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=(.+)$/.exec(header);assert.ok(match);
 assert.equal(JSON.parse(new TextDecoder().decode(unb64(match[2]))).aud,'https://fcm.googleapis.com');
 assert.equal(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},vapid.publicKey,unb64(match[3]),bytes(match[1]+'.'+match[2])),true);
 assert.equal(validEndpoint('https://fcm.googleapis.com.evil.example/fcm/send/x'),false);
});
test('FCM HTTP v1 uses server-only OAuth scope, data-only dedicated payload and fixed URL',async()=>{
 const pair=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:Uint8Array.of(1,0,1),hash:'SHA-256'},true,['sign','verify']);
 const pkcs8=new Uint8Array(await crypto.subtle.exportKey('pkcs8',pair.privateKey));
 const key='-----BEGIN PRIVATE KEY-----\n'+btoa(String.fromCharCode(...pkcs8))+'\n-----END PRIVATE KEY-----';
 const env={AMY_CALENDAR_FIREBASE_SERVICE_ACCOUNT_JSON:JSON.stringify({project_id:'fixture-push',client_email:'fixture@example.invalid',private_key:key})};
 const body=payloadFor({id:'a'.repeat(48),expires_at:start+240000},{title:'NFP',at:start+300000},start);
 let n=0;const fetcher=async(url,opts)=>{
  n++;if(n===1){assert.equal(url,'https://oauth2.googleapis.com/token');const jwt=opts.body.get('assertion');assert.equal(JSON.parse(new TextDecoder().decode(unb64(jwt.split('.')[1]))).scope,'https://www.googleapis.com/auth/firebase.messaging');return Response.json({access_token:'fixture-access',expires_in:3600});}
  assert.equal(url,'https://fcm.googleapis.com/v1/projects/fixture-push/messages:send');assert.equal(opts.redirect,'error');const message=JSON.parse(opts.body).message;
  assert.equal(message.token,target);assert.equal(message.notification,undefined);assert.equal(message.data.notification_type,'calendar_reminder');assert.equal(message.android.ttl,'240s');return Response.json({name:'fixture-id'});
 };
 assert.equal((await sendCalendar(env,{platform:'android',target},body,start,fetcher)).ok,true);assert.equal(n,2);
});
test('max three attempts per invocation, no retry after uncertain send or invalid registration',async()=>{
 const f=fixture();f.env.AMY_CALENDAR_PUSH_MAX_PER_RUN='999';
 await f.event();for(let i=0;i<5;i++){const id='device00'+i,t=target+i;await f.enroll(id,owner,t);assert.equal((await f.req('/v1/schedule',{installation:id,eventId:'event0001',revision:1,lead:15},owner)).status,200);}
 f.go(start+5*MINUTE);
 const r=await dispatchCalendar(f.env,{now:f.now(),sender:async()=>({ok:false,invalidToken:true})});assert.equal(r.attempted,3);
 assert.equal(f.db.sql.prepare('SELECT count(*) n FROM installations WHERE consent=0').get().n,3);
 assert.equal(f.db.sql.prepare('SELECT count(*) n FROM jobs WHERE state=?').get('pending').n,2);
 assert.equal((await dispatchCalendar(f.env,{now:f.now(),sender:async()=>({ok:false})})).attempted,2);
});
test('Biquote rights withdrawal immediately suppresses previously scheduled reminders',async()=>{
 const f=fixture();Object.assign(f.env,{AMY_CALENDAR_BIQUOTE_URL:'https://biquote.io/api/calendar',AMY_CALENDAR_BIQUOTE_ENABLE:'1',AMY_CALENDAR_BIQUOTE_RIGHTS_CONFIRMED:'1'});
 const row={id:'a:123456',eventId:'a:series',name:'NFP',time:'2026-12-28T02:10:00Z',type:'indicator',countryCode:'US',currency:'USD',importance:'high',timeMode:'exact',source:'biquote'};
 await ingestBiquote(f.env,{now:start,fetchImpl:async()=>Response.json([row])});const e=f.db.sql.prepare('SELECT * FROM calendar_events').get();
 await f.enroll();assert.equal((await f.req('/v1/schedule',{installation:'device001',eventId:e.id,revision:1,lead:5},owner)).status,200);
 f.go(start+5*MINUTE);f.env.AMY_CALENDAR_BIQUOTE_RIGHTS_CONFIRMED='0';
 assert.equal((await dispatchCalendar(f.env,{now:f.now(),sender:async()=>{throw Error('must not send');}})).attempted,0);
});
test('Android and PWA calendar clients deliberately dormant and isolated from legacy news, alarms and session reminders',()=>{
 const root=new URL('../',import.meta.url),read=p=>fs.readFileSync(new URL(p,root),'utf8');
 const native=read('app/src/main/java/com/amyelitesuite/CalendarPushClient.kt'),receiver=read('app/src/main/java/com/amyelitesuite/AmyFirebaseMessagingService.kt');
 const app=read('platforms/pwa/calendar-push/client.js'),sw=read('platforms/pwa/calendar-push/sw.js'),config=JSON.parse(read('platforms/pwa/pwa-config.json'));
 assert.match(native,/private const val ENDPOINT = ""/);assert.match(native,/if \(!explicit \|\| !available\(\)/);
 assert.match(native,/ticket == consentEpoch.get\(\)/);
 assert.match(receiver,/"calendar_reminder" -> handleCalendarReminder\(message\)/);assert.match(receiver,/if \(!CalendarPushClient.enabled\(applicationContext\)\) return/);
 assert.equal(config.calendarPushEnabled,false);assert.equal(config.calendarPushEndpoint,'');assert.equal(config.calendarPushVapidPublicKey,'');
 assert.match(app,/navigator\.serviceWorker\.register\(script.href,\{scope:scope.href\}\)/);assert.match(app,/reg\?\.scope===wanted/);
 assert.match(app,/current.epoch!==ticket.epoch/);assert.match(app,/pendingRevoke:true/);
 assert.match(sw,/st.result\?\.consent/);assert.match(sw,/p\?\.type!=='calendar_reminder'/);
 assert.doesNotMatch(native,/gold_watch|getJournal|readJournal|firebase service account/i);
});
test('dedicated PWA service worker displays only current explicit-consent calendar once',async()=>{
 const vm=await import('node:vm'),handlers={},shown=[],delivered=new Map();let owner={consent:false,until:Date.now()+MINUTE};
 const db={close(){},transaction(){
  const tx={objectStore(name){return {get(k){
   const r={result:name==='state'?owner:delivered.get(k)};
   queueMicrotask(()=>r.onsuccess?.());return r;
  },put(v,k){delivered.set(k,v);}};}};
  setTimeout(()=>tx.oncomplete?.(),2);return tx;
 }};
 const indexedDB={open(){const req={result:db};queueMicrotask(()=>req.onsuccess?.());return req;}};
 const self={registration:{scope:'https://suhaimitoamy.github.io/Amy-fx-pro/calendar-push/',showNotification:async(title,options)=>shown.push({title,options})},addEventListener:(k,f)=>handlers[k]=f};
 const ctx=vm.createContext({self,indexedDB,URL,Date,Number,Boolean,Error,Promise,console,queueMicrotask,setTimeout});
 vm.runInContext(fs.readFileSync(new URL('../platforms/pwa/calendar-push/sw.js',import.meta.url),'utf8'),ctx);
 const p={type:'calendar_reminder',notification_type:'calendar_reminder',event_id:'e'.repeat(48),title:'Pengingat kalender USD',body:'NFP fixture',expires_at:String(Date.now()+MINUTE)};
 const push=async(payload)=>{let result;handlers.push({data:{json:()=>payload},waitUntil:p=>result=p});await result;};
 await push(p);assert.equal(shown.length,0);
 owner={consent:true,until:Date.now()+MINUTE};
 await push({...p,type:'news'});await push({...p,expires_at:String(Date.now()-1)});assert.equal(shown.length,0);
 await push(p);await push(p);assert.equal(shown.length,1);
 assert.equal(shown[0].options.renotify,false);assert.equal(shown[0].options.data.type,'calendar_reminder');
 owner={consent:false,until:0};await push({...p,event_id:'f'.repeat(48)});assert.equal(shown.length,1);
});
test('transport ciphertext authentication binds installation and target fingerprint and missing key fails closed',async()=>{
 const {protectTransport,revealTransport}=await import('../platforms/amy-calendar-notifications/protocol.mjs');
 const key='d'.repeat(64),fingerprint=await hash(target),transport={target,p256dh:null,auth:null,expires:null};
 const ciphertext=await protectTransport(key,'install01',fingerprint,'android',transport);
 assert.ok(!ciphertext.includes(target));assert.equal((await revealTransport(key,'install01',fingerprint,'android',ciphertext,start)).target,target);
 assert.equal(await revealTransport(key,'install02',fingerprint,'android',ciphertext,start),null);
 assert.equal(await revealTransport('e'.repeat(64),'install01',fingerprint,'android',ciphertext,start),null);
 const f=fixture();delete f.env.AMY_CALENDAR_STORAGE_KEY;
 assert.equal((await f.req('/v1/status')).body.calendarEnrollment,false);
 assert.equal((await dispatchCalendar(f.env)).disabled,true);
 f.env.AMY_CALENDAR_STORAGE_KEY='d'.repeat(64);delete f.env.AMY_CALENDAR_FIREBASE_SERVICE_ACCOUNT_JSON;assert.equal((await dispatchCalendar(f.env)).disabled,true);
});
