import {closedBiquoteBars,inspectAlarm} from './alarm-evidence.mjs';
import {sendAlarmProtocol} from './alarm-sender.mjs';
import {verifyAppCheck} from './alarm-appcheck.mjs';
const ENC=new TextEncoder(),DEC=new TextDecoder(),MIN=60000,MAX_INSTALL=256,MAX_PRIVATE_INSTALL=8,MAX_ACTIVE_PER_INSTALL=4,MAX_ALARMS=64,MAX_GENERATIONS=256,MAX_ACTIVE=16;
const rand=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>v.toString(16).padStart(2,'0')).join('');
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
const hash=async v=>hex(await crypto.subtle.digest('SHA-256',ENC.encode(v)));
const valid64=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const validId=v=>typeof v==='string'&&/^[a-f0-9]{32}$/.test(v);
const validToken=v=>typeof v==='string'&&/^[A-Za-z0-9_:\-]{20,4096}$/.test(v);
const stmt=(e,q,...a)=>e.ALARM_DB.prepare(q).bind(...a);
const json=(x,status=200)=>Response.json(x,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const error=(name,status)=>json({ok:false,error:name},status);
const changes=r=>Number(r?.meta?.changes||0);
const ready=e=>!!e?.ALARM_DB&&valid64(e?.ALARM_TOKEN_KEY);
const fromHex=s=>Uint8Array.from(s.match(/../g),x=>parseInt(x,16));
async function aes(e){return crypto.subtle.importKey('raw',fromHex(e.ALARM_TOKEN_KEY),'AES-GCM',false,['encrypt','decrypt']);}
async function box(e,id,value){
 const iv=crypto.getRandomValues(new Uint8Array(12)),out=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:ENC.encode(id)},await aes(e),ENC.encode(value));
 return hex(iv)+'.'+hex(out);
}
async function unbox(e,id,value){
 const [iv,data]=value.split('.');return DEC.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:fromHex(iv),additionalData:ENC.encode(id)},await aes(e),fromHex(data)));
}
async function body(req){
 if(!/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||'')||Number(req.headers.get('content-length'))>32768)throw Error('bad_body');
 const reader=req.body?.getReader();if(!reader)throw Error('bad_body');let n=0,chunks=[];
 try {for(;;){const {value,done}=await reader.read();if(done)break;n+=value.length;if(n>32768){await reader.cancel();throw Error('bad_body')}chunks.push(value)}}finally{reader.releaseLock()}
 const b=new Uint8Array(n);let k=0;for(const v of chunks){b.set(v,k);k+=v.length}const j=JSON.parse(DEC.decode(b));if(!j||typeof j!=='object'||Array.isArray(j))throw Error('bad_body');return j;
}
async function identity(req){
 const id=req.headers.get('X-Alarm-Install')||'',secret=(req.headers.get('Authorization')||'').replace(/^Bearer /,'');
 return validId(id)&&valid64(secret)?{id,auth:await hash(secret)}:null;
}
const find=(e,a)=>stmt(e,'SELECT * FROM pa_installations WHERE id=? AND auth_hash=?',a.id,a.auth).first();
export function marketOpenNY(ms,closedDates=''){
 try{
  if(!Number.isFinite(ms))return false;
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(ms)).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
  const date=p.year+'-'+p.month+'-'+p.day,h=Number(p.hour)+Number(p.minute)/60;
  if(!Number.isFinite(h)||closedDates.split(',').map(v=>v.trim()).includes(date))return false;
  // Known full-day holidays fail closed; actual fresh provider data remains mandatory.
  if(['01-01','12-25'].includes(p.month+'-'+p.day))return false;
  if(p.weekday==='Sat')return false;if(p.weekday==='Sun')return h>=17;if(p.weekday==='Fri')return h<17;
  return h<17||h>=18;
 }catch{return false}
}
export function normalize(body,now){
 if(!Number.isSafeInteger(body?.revision)||body.revision<1||typeof body.notifyAllowed!=='boolean'||!Array.isArray(body.alarms)||body.alarms.length>MAX_ALARMS)return null;
 const seen=new Set(),alarms=[];
 for(const a of body.alarms){
  if(!a||typeof a.id!=='string'||!/^[A-Za-z0-9_-]{1,100}$/.test(a.id)||!Number.isSafeInteger(a.createdAt)||a.createdAt<=0||a.createdAt>now+5000||!Number.isFinite(a.targetPrice)||a.targetPrice<=0||!['CROSS_ABOVE','CROSS_BELOW'].includes(a.direction)||!['ACTIVE','CANCELLED','TRIGGERED'].includes(a.status)||seen.has(a.id))return null;
  seen.add(a.id);alarms.push({id:a.id,createdAt:a.createdAt,targetPrice:a.targetPrice,direction:a.direction,status:a.status});
 }
 alarms.sort((a,b)=>a.id.localeCompare(b.id));return {revision:body.revision,notifyAllowed:body.notifyAllowed,alarms};
}
async function enroll(e,a,b,now,deps){
 const publicMode=e.ALARM_ENROLLMENT_MODE==='appcheck';
 if(e.ALARM_REGISTRATION_ENABLED!=='true'||(!publicMode&&(e.ALARM_ENROLLMENT_MODE!=='private'||e.ALARM_PRIVATE_ONLY!=='true')))return error('registration_disabled',503);
 if(!validToken(b.token))return error('bad_token',400);
 const tokenFp=await hash(b.token),existing=await find(e,a);
 if(existing?.token_fp===tokenFp&&existing.verified_at>0&&!existing.nonce_hash)return json({ok:true,verified:true,revision:existing.revision});
 if(existing?.nonce_expires>now)return error('proof_pending',409);
 if(existing&&now-existing.last_challenge_at<5*MIN)return error('rate_limited',429);
 const nonce=rand(32),nonceHash=await hash(nonce),cipher=await box(e,a.id,b.token),expires=now+300000;
 if(!existing&&publicMode){
  // Discard only abandoned unverified registrations, never a verified device or alarm.
  await stmt(e,`DELETE FROM pa_installations WHERE (verified_at=0 AND nonce_expires<? AND updated_at<?) OR
    (verified_at>0 AND updated_at<? AND NOT EXISTS(SELECT 1 FROM pa_alarms a WHERE a.install_id=pa_installations.id AND a.status='ACTIVE' AND a.client_done=0)
    AND NOT EXISTS(SELECT 1 FROM pa_outbox o WHERE o.install_id=pa_installations.id AND o.status IN ('PENDING','SENDING')))`,now,now-15*MIN,now-30*86400000).run();
  const r=await stmt(e,`INSERT INTO pa_installations(id,auth_hash,pending_box,pending_fp,nonce_hash,nonce_expires,updated_at,last_challenge_at)
    SELECT ?,?,?,?,?,?,?,? WHERE (SELECT count(*) FROM pa_installations)<${MAX_INSTALL}
    AND NOT EXISTS(SELECT 1 FROM pa_installations WHERE token_fp=? OR pending_fp=?) ON CONFLICT DO NOTHING`,
    a.id,a.auth,cipher,tokenFp,nonceHash,expires,now,now,tokenFp,tokenFp).run();
  if(changes(r)!==1)return error('enrollment_capacity_or_conflict',429);
 }else if(!existing){
  if(!valid64(b.invite))return error('private_invite_required',403);
  const inviteHash=await hash(b.invite);
  const results=await e.ALARM_DB.batch([
   stmt(e,`INSERT INTO pa_installations(id,auth_hash,pending_box,pending_fp,nonce_hash,nonce_expires,updated_at,last_challenge_at)
     SELECT ?,?,?,?,?,?,?,? FROM pa_invites WHERE hash=? AND expires_at>? AND consumed_by IS NULL
       AND (SELECT count(*) FROM pa_installations)<${MAX_PRIVATE_INSTALL}
       AND NOT EXISTS(SELECT 1 FROM pa_installations WHERE token_fp=? OR pending_fp=?)
     ON CONFLICT DO NOTHING`,a.id,a.auth,cipher,tokenFp,nonceHash,expires,now,now,inviteHash,now,tokenFp,tokenFp),
   stmt(e,'UPDATE pa_invites SET consumed_by=? WHERE hash=? AND consumed_by IS NULL AND EXISTS(SELECT 1 FROM pa_installations WHERE id=? AND auth_hash=? AND nonce_hash=?)',a.id,inviteHash,a.id,a.auth,nonceHash)]);
  if(changes(results[0])!==1||changes(results[1])!==1)return error('private_enrollment_denied',403);
 }else{
  const r=await stmt(e,`UPDATE pa_installations SET pending_box=?,pending_fp=?,nonce_hash=?,nonce_expires=?,updated_at=?,last_challenge_at=?
    WHERE id=? AND auth_hash=? AND nonce_expires<=? AND last_challenge_at<=? AND NOT EXISTS
      (SELECT 1 FROM pa_installations WHERE id!=? AND (token_fp=? OR pending_fp=?))`,cipher,tokenFp,nonceHash,expires,now,now,a.id,a.auth,now,now-5*MIN,a.id,tokenFp,tokenFp).run();
  if(changes(r)!==1)return error('proof_pending',409);
 }
 // A single fixed data-only ownership challenge; no challenge sent to arbitrary public enrollments.
 try{const res=await (deps.send||sendAlarmProtocol)(e,b.token,{notification_type:'alarm_enroll_proof',install_id:a.id,nonce,token_fp:tokenFp,expires_at:String(expires)},now);
  if(res!=='SENT')return error('proof_unverified',503);
 }catch{return error('proof_unverified',503)}
 return json({ok:true,verified:false,expiresAt:expires},202);
}
async function confirm(e,a,b,now){
 if(e.ALARM_REGISTRATION_ENABLED!=='true')return error('registration_disabled',503);
 if(!valid64(b.nonce))return error('bad_proof',400);
 const r=await stmt(e,`UPDATE pa_installations SET token_box=pending_box, token_fp=pending_fp, verified_at=?, updated_at=?,pending_box=NULL,pending_fp=NULL,nonce_hash=NULL,nonce_expires=0
 WHERE id=? AND auth_hash=? AND nonce_hash=? AND nonce_expires>? AND pending_box IS NOT NULL`,now,now,a.id,a.auth,await hash(b.nonce),now).run();
 return changes(r)===1?json({ok:true,verified:true}):error('invalid_or_replayed_proof',403);
}
async function sync(e,a,b,now){
 if(e.ALARM_SYNC_ENABLED!=='true')return error('sync_disabled',503);
 const row=await find(e,a);if(!row?.verified_at||row.nonce_hash)return error('not_verified',403);
 const snap=normalize(b,now);if(!snap)return error('bad_snapshot',400);
 if(e.ALARM_ENROLLMENT_MODE==='appcheck'&&snap.alarms.filter(v=>v.status==='ACTIVE').length>MAX_ACTIVE_PER_INSTALL)return error('active_alarm_capacity',429);
 const digest=await hash(JSON.stringify({alarms:snap.alarms,notifyAllowed:snap.notifyAllowed}));
 if(snap.revision===row.revision)return digest===row.snapshot_hash?json({ok:true,revision:row.revision,idempotent:true}):error('revision_conflict',409);
 if(snap.revision<row.revision)return error('stale_revision',409);
 const old=(await stmt(e,'SELECT alert_id,created_at,target_price,direction FROM pa_alarms WHERE install_id=?',a.id).all()).results||[];
 const map=new Map(old.map(x=>[x.alert_id+'|'+x.created_at,x]));
 let newCount=old.length;
 for(const ar of snap.alarms){const same=map.get(ar.id+'|'+ar.createdAt);if(same&&(same.target_price!==ar.targetPrice||same.direction!==ar.direction))return error('generation_changed',409);if(!same)newCount++}
 if(newCount>MAX_GENERATIONS)return error('generation_limit',429);
 const stamp=rand(16),q=[stmt(e,`UPDATE pa_installations SET revision=?,snapshot_hash=?,sync_stamp=?,updated_at=?,notify_allowed=? WHERE id=? AND auth_hash=? AND verified_at>0 AND revision=? AND nonce_hash IS NULL AND (SELECT count(*) FROM pa_alarms WHERE install_id!=? AND status='ACTIVE' AND client_done=0)+?<=?`,snap.revision,digest,stamp,now,Number(snap.notifyAllowed),a.id,a.auth,row.revision,a.id,snap.alarms.filter(v=>v.status==='ACTIVE').length,MAX_ACTIVE)];
 if(snap.notifyAllowed&&!row.notify_allowed){q.push(stmt(e,`UPDATE pa_alarms SET baseline_pending=1,sample_at=max(sample_at,?),last_price=NULL WHERE install_id=? AND status='ACTIVE' AND client_done=0 AND EXISTS(SELECT 1 FROM pa_installations WHERE id=? AND sync_stamp=?)`,now,a.id,a.id,stamp));q.push(stmt(e,'DELETE FROM pa_shadow WHERE install_id=? AND EXISTS(SELECT 1 FROM pa_installations WHERE id=? AND sync_stamp=?)',a.id,a.id,stamp));}
 // Single JSON1 insert/update keeps D1 statement count bounded even with 64 rows.
 q.push(stmt(e,`INSERT INTO pa_alarms(install_id,alert_id,created_at,target_price,direction,status,client_done,seen_stamp,sample_at,baseline_pending)
   SELECT i.id,json_extract(j.value,'$.id'),json_extract(j.value,'$.createdAt'),json_extract(j.value,'$.targetPrice'),
     json_extract(j.value,'$.direction'),json_extract(j.value,'$.status'),
     CASE WHEN json_extract(j.value,'$.status')='ACTIVE' THEN 0 ELSE 1 END,?,max(?,json_extract(j.value,'$.createdAt')),1
   FROM pa_installations i,json_each(?) j WHERE i.id=? AND i.sync_stamp=?
   ON CONFLICT(install_id,alert_id,created_at) DO UPDATE SET
     seen_stamp=excluded.seen_stamp,client_done=max(pa_alarms.client_done,excluded.client_done),
     status=CASE WHEN pa_alarms.status='ACTIVE' THEN excluded.status ELSE pa_alarms.status END
   WHERE pa_alarms.target_price=excluded.target_price AND pa_alarms.direction=excluded.direction`,
   stamp,now,JSON.stringify(snap.alarms),a.id,stamp));
 q.push(stmt(e,`UPDATE pa_alarms SET client_done=1,status=CASE WHEN status='ACTIVE' THEN 'CANCELLED' ELSE status END WHERE install_id=? AND seen_stamp!=? AND EXISTS(SELECT 1 FROM pa_installations WHERE id=? AND sync_stamp=?)`,a.id,stamp,a.id,stamp));
 q.push(stmt(e,`UPDATE pa_outbox SET status='CANCELLED' WHERE install_id=? AND status='PENDING' AND (EXISTS(SELECT 1 FROM pa_alarms a WHERE a.install_id=pa_outbox.install_id AND a.alert_id=pa_outbox.alert_id AND a.created_at=pa_outbox.created_at AND a.client_done=1) OR EXISTS(SELECT 1 FROM pa_installations i WHERE i.id=pa_outbox.install_id AND i.notify_allowed=0)) AND EXISTS(SELECT 1 FROM pa_installations WHERE id=? AND sync_stamp=?)`,a.id,a.id,stamp));
 const rs=await e.ALARM_DB.batch(q);if(changes(rs[0])===1)return json({ok:true,revision:snap.revision});
 const latest=await find(e,a);if(!latest||latest.revision!==row.revision)return error('revision_conflict',409);
 // Capacity failure must still cancel omitted alarms for this exact authenticated revision.
 // No revision is advanced; the full desired snapshot may be retried later.
 await e.ALARM_DB.batch([
  stmt(e,`UPDATE pa_alarms SET client_done=1,status=CASE WHEN status='ACTIVE' THEN 'CANCELLED' ELSE status END
    WHERE install_id=? AND NOT EXISTS(SELECT 1 FROM json_each(?) j WHERE json_extract(j.value,'$.id')=pa_alarms.alert_id AND json_extract(j.value,'$.createdAt')=pa_alarms.created_at AND json_extract(j.value,'$.status')='ACTIVE')
    AND EXISTS(SELECT 1 FROM pa_installations i WHERE i.id=? AND i.auth_hash=? AND i.revision=?)`,a.id,JSON.stringify(snap.alarms),a.id,a.auth,row.revision),
  stmt(e,`UPDATE pa_outbox SET status='CANCELLED' WHERE install_id=? AND status='PENDING' AND EXISTS(SELECT 1 FROM pa_alarms a WHERE a.install_id=pa_outbox.install_id AND a.alert_id=pa_outbox.alert_id AND a.created_at=pa_outbox.created_at AND a.client_done=1)
    AND EXISTS(SELECT 1 FROM pa_installations i WHERE i.id=? AND i.auth_hash=? AND i.revision=?)`,a.id,a.id,a.auth,row.revision)]);
 return error('active_alarm_capacity',429);
}
export async function alarmRoute(req,e,ctx,deps={}){
 if(!ready(e))return error('not_configured',503);
 if(req.method!=='POST'||req.headers.has('Origin'))return error('method_not_allowed',405);
 const mode=e.ALARM_ENROLLMENT_MODE||'disabled';
 if(mode!=='appcheck'&&!(mode==='private'&&e.ALARM_PRIVATE_ONLY==='true'))return error('registration_disabled',503);
 let a,b;try{a=await identity(req)}catch{return error('bad_request',400)}
 if(!a)return error('unauthorized',401);
 const path=new URL(req.url).pathname,now=deps.now??Date.now();
 if(mode==='appcheck'){
  const limiter=path==='/api/alarm-enroll'?e.ALARM_ENROLL_LIMITER:e.ALARM_RATE_LIMITER;
  const ip=req.headers.get('CF-Connecting-IP');
  if(!limiter||!ip)return error('rate_limiter_unavailable',503);
  try{
   if(!(await limiter.limit({key:'ip:'+ip})).success||!(await limiter.limit({key:'install:'+a.id})).success)
    return new Response(JSON.stringify({ok:false,error:'rate_limited'}),{status:429,headers:{'Content-Type':'application/json','Cache-Control':'no-store','Retry-After':'60'}});
  }catch{return error('rate_limiter_unavailable',503);}
  if(!await (deps.verifyAppCheck||verifyAppCheck)(req.headers.get('X-Firebase-AppCheck'),now))return error('app_check_required',401);
 }
 try{b=await body(req)}catch{return error('bad_request',400)}
 try{
  if(path==='/api/alarm-enroll')return await enroll(e,a,b,now,deps);
  if(path==='/api/alarm-confirm')return await confirm(e,a,b,now);
  if(path==='/api/alarm-sync')return await sync(e,a,b,now);
  const row=await find(e,a);if(!row)return error('unauthorized',401);
  if(path==='/api/alarm-status'){
   const activeCount=Number((await stmt(e,"SELECT count(*) AS n FROM pa_alarms WHERE install_id=? AND status='ACTIVE' AND client_done=0",a.id).first())?.n||0);
   return json({ok:true,verified:!!row.verified_at&&!row.nonce_hash,revision:row.revision,activeCount,tokenFingerprint:row.token_fp||'',deliveryEnabled:!!row.verified_at&&!row.nonce_hash&&!!row.notify_allowed&&activeCount>0&&e.ALARM_SYNC_ENABLED==='true'&&e.ALARM_CRON_ENABLED==='true'&&e.ALARM_PUSH_ENABLED==='true'&&e.ALARM_DRY_RUN==='false'});
  }
  if(path==='/api/alarm-revoke'){
   await e.ALARM_DB.batch([stmt(e,'DELETE FROM pa_shadow WHERE install_id=?',a.id),stmt(e,'DELETE FROM pa_outbox WHERE install_id=?',a.id),stmt(e,'DELETE FROM pa_alarms WHERE install_id=?',a.id),stmt(e,'DELETE FROM pa_installations WHERE id=? AND auth_hash=?',a.id,a.auth)]);return json({ok:true});
  }
  return error('not_found',404);
 }catch{return error('alarm_unavailable',503)}
}
const active=e=>stmt(e,`SELECT a.* FROM pa_alarms a JOIN pa_installations i ON i.id=a.install_id WHERE a.status='ACTIVE' AND a.client_done=0 AND i.verified_at>0 AND i.nonce_hash IS NULL AND i.notify_allowed=1 AND i.token_box IS NOT NULL ORDER BY a.sample_at LIMIT ${MAX_ACTIVE}`).all();
export async function runAlarmCron(e,deps={}){
 if(!ready(e)||e.ALARM_CRON_ENABLED!=='true'||e.ALARM_SYNC_ENABLED!=='true')return {ok:false,reason:'disabled'};
 const now=deps.now??Date.now(),clock=deps.clock||(()=>Date.now()),market=t=>marketOpenNY(t,e.ALARM_CLOSED_DATES_NY||'');
 const sending=e.ALARM_DRY_RUN==='false'&&e.ALARM_PUSH_ENABLED==='true';
 if(!market(now))return {ok:false,reason:'market_closed'};
 const rows=(await active(e)).results||[];
 if(!rows.length){if(sending&&deps.deferDrain!==true)await drain(e,{...deps,market});return {ok:true,checked:0,hits:0};}
 const load=deps.load|| (async()=>{
  const res=await fetch('https://biquote.io/api/XAUUSD/ohlc?interval=1m&limit=15',{redirect:'error',signal:AbortSignal.timeout(8000),headers:{Accept:'application/json'}});
  if(!res.ok)throw Error('feed_unavailable');return res.json();
 });
 let payload;try{payload=await load()}catch{return {ok:false,reason:'feed_unavailable'}}
 const checkedAt=deps.now??clock();if(payload?.marketOpen===false||String(payload?.marketStatus??payload?.market_status??'').toLowerCase()==='closed')return {ok:false,reason:'provider_closed'};if(!market(checkedAt))return {ok:false,reason:'market_closed'};
 const bars=closedBiquoteBars(payload,checkedAt).filter(b=>market(b.openMs)&&market(b.openMs+MIN-1));
 if(!bars.length)return {ok:false,reason:'no_closed_evidence'};
 let hits=0;
 for(const row of rows){
  const shadow=!sending?await stmt(e,'SELECT sample_at,last_price,baseline_pending FROM pa_shadow WHERE install_id=? AND alert_id=? AND created_at=?',row.install_id,row.alert_id,row.created_at).first():null;
  const evidence=shadow&&shadow.sample_at>=row.sample_at?shadow:row;
  const alarm={id:row.alert_id,createdAt:row.created_at,targetPrice:row.target_price,direction:row.direction,status:row.status,sampleAt:evidence.sample_at,lastCheckedPrice:evidence.last_price,baselinePending:!!evidence.baseline_pending};
   // Old evidence may establish a baseline but never consumes the generation after its delivery TTL.
  let result={alarm,hit:null};
  for(const b of bars){
    result=inspectAlarm(result.alarm,[b],checkedAt,true);
    if(result.hit&&result.hit.sampleMs+120000<=checkedAt)result={alarm:{...result.alarm,status:'ACTIVE'},hit:null};
    else if(result.hit)break;
  }
  if(result.alarm.sampleAt===evidence.sample_at)continue;
  if(!sending){
   const saved=await stmt(e,`INSERT INTO pa_shadow(install_id,alert_id,created_at,sample_at,last_price,baseline_pending,last_hit_sample,hits)
    SELECT install_id,alert_id,created_at,?,?,?,?,? FROM pa_alarms
      WHERE install_id=? AND alert_id=? AND created_at=? AND status='ACTIVE' AND client_done=0 AND seen_stamp=?
    ON CONFLICT(install_id,alert_id,created_at) DO UPDATE SET sample_at=excluded.sample_at,last_price=excluded.last_price,
     baseline_pending=excluded.baseline_pending,last_hit_sample=coalesce(excluded.last_hit_sample,pa_shadow.last_hit_sample),
     hits=pa_shadow.hits+excluded.hits WHERE excluded.sample_at>pa_shadow.sample_at`,
     result.alarm.sampleAt,result.alarm.lastCheckedPrice,Number(result.alarm.baselinePending),result.hit?.sampleMs??null,result.hit?1:0,row.install_id,row.alert_id,row.created_at,row.seen_stamp).run();
   if(result.hit&&changes(saved)===1)hits++;
   continue;
  }
  if(result.hit)hits++;
  const hit=result.hit,bar=hit&&bars.find(b=>b.openMs===hit.windowFromMs);
  const event=hit?await hash(row.install_id+'|'+row.alert_id+'|'+row.created_at):null;
  await stmt(e,`UPDATE pa_alarms SET sample_at=?,last_price=?,baseline_pending=?,status=?,hit_sample=?,hit_from=?,hit_high=?,hit_low=?,hit_price=?,hit_id=?
     WHERE install_id=? AND alert_id=? AND created_at=? AND status='ACTIVE' AND client_done=0 AND sample_at=? AND seen_stamp=?
       AND EXISTS(SELECT 1 FROM pa_installations i WHERE i.id=pa_alarms.install_id AND i.verified_at>0 AND i.nonce_hash IS NULL AND i.notify_allowed=1)`,
    result.alarm.sampleAt,result.alarm.lastCheckedPrice,Number(result.alarm.baselinePending),hit?'TRIGGERED':'ACTIVE',hit?.sampleMs??null,hit?.windowFromMs??null,bar?.high??null,bar?.low??null,hit?.price??null,event,row.install_id,row.alert_id,row.created_at,row.sample_at,row.seen_stamp).run();
 }
 if(sending&&deps.deferDrain!==true)await drain(e,{...deps,market});
 return {ok:true,checked:rows.length,hits,dryRun:!sending};
}
export async function drain(e,deps={}){
 if(!ready(e)||e.ALARM_PUSH_ENABLED!=='true'||e.ALARM_CRON_ENABLED!=='true'||e.ALARM_SYNC_ENABLED!=='true'||e.ALARM_DRY_RUN!=='false')return;
 const current=()=>deps.now??Date.now(),market=deps.market|| (t=>marketOpenNY(t,e.ALARM_CLOSED_DATES_NY||''));
 const ts=current();
 await stmt(e,"UPDATE pa_outbox SET status='UNKNOWN' WHERE status='SENDING' AND claimed_at<?",ts-180000).run();
 await stmt(e,"UPDATE pa_outbox SET status='CANCELLED' WHERE status='PENDING' AND expires_at<=?",ts).run();
 if(!market(ts))return;
 // Bounded claims (no retries after any ambiguous outbound attempt). Free tier cap.
 const pending=(await stmt(e,"SELECT event_id FROM pa_outbox WHERE status='PENDING' AND expires_at>? ORDER BY sample_at LIMIT 8",ts).all()).results||[];
 for(const p of pending){
  if(!market(current()))break;
  const claim=rand(16),claimed=await stmt(e,`UPDATE pa_outbox SET status='SENDING',claim_id=?,claimed_at=? WHERE event_id=? AND status='PENDING' AND expires_at>? AND EXISTS
    (SELECT 1 FROM pa_alarms a JOIN pa_installations i ON a.install_id=i.id WHERE a.install_id=pa_outbox.install_id AND a.alert_id=pa_outbox.alert_id AND a.created_at=pa_outbox.created_at AND a.status='TRIGGERED' AND a.client_done=0 AND i.verified_at>0 AND i.nonce_hash IS NULL AND i.notify_allowed=1 AND i.token_box IS NOT NULL)`,claim,current(),p.event_id,current()).run();
  if(changes(claimed)!==1)continue;
  let state='UNKNOWN';
  try{
   const row=await stmt(e,`SELECT o.*,i.token_box,a.client_done FROM pa_outbox o JOIN pa_installations i ON i.id=o.install_id JOIN pa_alarms a ON a.install_id=o.install_id AND a.alert_id=o.alert_id AND a.created_at=o.created_at WHERE o.event_id=? AND o.claim_id=? AND o.status='SENDING' AND i.verified_at>0 AND i.nonce_hash IS NULL AND i.notify_allowed=1 AND i.token_box IS NOT NULL`,p.event_id,claim).first();
   if(!row||row.client_done||row.expires_at<=current()||!market(current())||!market(row.window_from)||!market(row.sample_at-1))state='CANCELLED';
   else{const data={notification_type:'price_alarm',alarm_schema:'1',install_id:row.install_id,event_id:row.event_id,alarm_id:row.alert_id,alarm_created_at:String(row.created_at),alarm_price:String(row.price),alarm_target:String(row.target_price),alarm_direction:row.direction,alarm_window_from:String(row.window_from),alarm_sample_at:String(row.sample_at),alarm_high:String(row.high),alarm_low:String(row.low),expires_at:String(row.expires_at),title:'Alarm harga XAU/USD',body:'Target '+row.target_price+' tersentuh di candle M1 tertutup.'};
    state=await (deps.send||sendAlarmProtocol)(e,await unbox(e,row.install_id,row.token_box),data,current());
   }
  }catch{}
  if(!['SENT','FAILED','UNKNOWN','CANCELLED'].includes(state))state='UNKNOWN';
  await stmt(e,"UPDATE pa_outbox SET status=? WHERE event_id=? AND claim_id=? AND status='SENDING'",state,p.event_id,claim).run();
 }
}
