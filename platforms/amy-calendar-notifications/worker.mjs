import {id,token,hash,secret,constantEqual,validTarget,normalizeEvent,payloadFor,protectTransport,revealTransport,MINUTE,DAY} from './protocol.mjs';
import {sendCalendar} from './sender.mjs';
import {fetchBiquoteExact,biquoteFreshAfter,confirmedBiquoteUrl} from './biquote-calendar.mjs';
const ORIGINS=new Set(['https://suhaimitoamy.github.io','https://appassets.androidplatform.net']);
const reply=(body,status=200,origin)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','Vary':'Origin',...(origin?{'Access-Control-Allow-Origin':origin}:{})}});
const changes=r=>Number(r?.meta?.changes||0);
const stmt=(db,sql,...args)=>db.prepare(sql).bind(...args);
const one=(db,sql,...args)=>stmt(db,sql,...args).first();
const run=(db,sql,...args)=>stmt(db,sql,...args).run();
const all=async(db,sql,...args)=>(await stmt(db,sql,...args).all()).results||[];
async function readBody(req){
 if(!req.body)throw Error('body');
 const reader=req.body.getReader();let n=0;const parts=[];
 while(true){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>12000){await reader.cancel();throw Error('body_too_large');}parts.push(value);}
 const out=new Uint8Array(n);let pos=0;for(const p of parts){out.set(p,pos);pos+=p.length;}
 return JSON.parse(new TextDecoder().decode(out));
}
function bearer(req){const h=req.headers.get('Authorization')||'';return h.startsWith('Bearer ')?h.slice(7):'';}
function enabled(env,flag){return env[flag]==='1';}
function biquoteAllowed(env){return enabled(env,'AMY_CALENDAR_BIQUOTE_ENABLE')&&enabled(env,'AMY_CALENDAR_BIQUOTE_RIGHTS_CONFIRMED')&&Boolean(confirmedBiquoteUrl(env.AMY_CALENDAR_BIQUOTE_URL))?1:0;}
function validAdmin(env){return token(env.AMY_CALENDAR_ADMIN_SECRET);}
function senderReady(env){
 let android=0,web=0;
 try{const c=JSON.parse(env.AMY_CALENDAR_FIREBASE_SERVICE_ACCOUNT_JSON||'');android=c?.client_email&&/^[a-zA-Z0-9-]{3,100}$/.test(c.project_id||'')&&String(c.private_key||'').startsWith('-----BEGIN PRIVATE KEY-----')?1:0;}catch{}
 try{const c=JSON.parse(env.AMY_CALENDAR_VAPID_JWK||'');web=c?.kty==='EC'&&c.crv==='P-256'&&c.x&&c.y&&c.d&&/^(mailto:|https:\/\/)/.test(env.AMY_CALENDAR_VAPID_SUBJECT||'')?1:0;}catch{}
 return {android,web};
}
async function adminAuthorized(req,env){return validAdmin(env)&&constantEqual(bearer(req),env.AMY_CALENDAR_ADMIN_SECRET);}
async function owner(db,req,b,now,{requireConsent=true}={}){
 const credential=bearer(req);if(!id(b.installation)||!token(credential))return null;
 const p=await one(db,'SELECT id,owner_hash,consent,consent_until FROM installations WHERE id=?',b.installation);
 if(!p||!await constantEqual(await hash(credential),p.owner_hash))return null;
 if(requireConsent&&(!p.consent||p.consent_until<=now))return null;
 return p;
}
async function invite(db,b,now){
 if(!id(b.installation)||!['android','web'].includes(b.platform)||!token(b.targetHash))return {status:400,body:{ok:false,code:'invalid_invite'}};
 const code=secret(),inviteHash=await hash(code);
 await run(db,'INSERT INTO invites(invite_hash,installation,platform,target_hash,expires_at) VALUES(?,?,?,?,?)',inviteHash,b.installation,b.platform,b.targetHash,now+15*MINUTE);
 return {status:201,body:{ok:true,invite:code,expiresAt:now+15*MINUTE}};
}
async function enroll(db,b,now,req,storageKey){
 const credential=bearer(req);
 if(b.consent!==true||!id(b.installation)||!token(b.invite)||!token(credential))return {status:400,body:{ok:false,code:'invalid_enrollment'}};
 const target=validTarget(b,now);if(!target)return {status:400,body:{ok:false,code:'invalid_transport'}};
 const inviteHash=await hash(b.invite),ownerHash=await hash(credential),targetHash=await hash(target.target);
 const protectedTarget=await protectTransport(storageKey,b.installation,targetHash,b.platform,target);
 // All writes in the same D1 batch transaction; collision never transfers a target or owner.
 const q=await db.batch([
  stmt(db,`INSERT INTO installations(id,owner_hash,platform,target_hash,target,p256dh,auth,expires_at,consent,consent_until,updated_at)
   SELECT ?,?,?,?,?,?,?,?,1,?,? FROM invites
   WHERE invite_hash=? AND installation=? AND platform=? AND target_hash=? AND expires_at>? AND used=0
   ON CONFLICT(id) DO UPDATE SET platform=excluded.platform,target_hash=excluded.target_hash,target=excluded.target,
    p256dh=excluded.p256dh,auth=excluded.auth,expires_at=excluded.expires_at,consent=1,consent_until=excluded.consent_until,updated_at=excluded.updated_at
   WHERE installations.owner_hash=excluded.owner_hash AND installations.consent=0`,
   b.installation,ownerHash,b.platform,targetHash,protectedTarget,null,null,target.expires,now+30*DAY,now,inviteHash,b.installation,b.platform,targetHash,now),
  stmt(db,`UPDATE invites SET used=1 WHERE invite_hash=? AND installation=? AND platform=? AND target_hash=? AND expires_at>? AND used=0
   AND EXISTS(SELECT 1 FROM installations WHERE id=? AND owner_hash=? AND consent=1 AND target_hash=? AND updated_at=?)`,
   inviteHash,b.installation,b.platform,targetHash,now,b.installation,ownerHash,targetHash,now)
 ]);
 if(changes(q[0])!==1||changes(q[1])!==1)return {status:409,body:{ok:false,code:'invalid_or_used_invite'}};
 return {status:201,body:{ok:true,expiresAt:now+30*DAY}};
}
async function eventUpsert(db,b,now){
 const ev=normalizeEvent(b,now);if(!ev)return {status:400,body:{ok:false,code:'invalid_verified_event'}};
 const result=await db.batch([
  stmt(db,`INSERT INTO calendar_events(id,revision,title,currency,at,state,source,verified_at) VALUES(?,?,?,?,?,?,?,?)
    ON CONFLICT(id) DO UPDATE SET revision=excluded.revision,title=excluded.title,currency=excluded.currency,at=excluded.at,
      state=excluded.state,source=excluded.source,verified_at=excluded.verified_at
    WHERE excluded.revision>calendar_events.revision
       OR (excluded.revision=calendar_events.revision AND excluded.verified_at>calendar_events.verified_at
           AND excluded.title=calendar_events.title AND excluded.at=calendar_events.at AND excluded.state=calendar_events.state AND excluded.source=calendar_events.source)`,
    ev.id,ev.revision,ev.title,ev.currency,ev.at,ev.state,ev.source,ev.verifiedAt),
  stmt(db,`UPDATE jobs SET state='cancelled',changed_at=? WHERE event_id=? AND state='pending'
    AND EXISTS(SELECT 1 FROM calendar_events e WHERE e.id=jobs.event_id AND (e.state!='scheduled' OR e.revision!=jobs.revision))`,now,ev.id)
 ]);
 return {status:changes(result[0])?200:409,body:{ok:changes(result[0])===1}};
}
async function schedule(db,p,b,now,allowBiquote){
 if(!id(b.eventId)||![5,15].includes(b.lead)||!Number.isSafeInteger(b.revision))return {status:400,body:{ok:false,code:'invalid_schedule'}};
 const event=await one(db,`SELECT * FROM calendar_events WHERE id=? AND revision=? AND state=? AND verified_at>? AND (source!='biquote-exact' OR (?=1 AND verified_at>?))`,b.eventId,b.revision,'scheduled',now-DAY,allowBiquote,biquoteFreshAfter(now));
 if(!event||event.at-b.lead*MINUTE<=now||event.at>now+30*DAY)return {status:409,body:{ok:false,code:'event_unavailable'}};
 const jobId=(await hash(p.id+'|'+event.id+'|'+b.lead)).slice(0,48),due=event.at-b.lead*MINUTE,expiry=Math.min(event.at,due+4*MINUTE);
 const r=await run(db,`INSERT INTO jobs(id,installation,event_id,revision,lead,due_at,expires_at,state,changed_at)
    SELECT ?,?,?,?,?,?,?, 'pending',? WHERE
      EXISTS(SELECT 1 FROM installations WHERE id=? AND consent=1 AND consent_until>?)
      AND (SELECT count(*) FROM jobs WHERE installation=? AND state='pending')<12
    ON CONFLICT(id) DO UPDATE SET revision=excluded.revision,due_at=excluded.due_at,expires_at=excluded.expires_at,state='pending',changed_at=excluded.changed_at
    WHERE jobs.state='cancelled' OR jobs.state='expired'`,
    jobId,p.id,event.id,event.revision,b.lead,due,expiry,now,p.id,now,p.id);
 return {status:changes(r)?200:409,body:{ok:changes(r)===1,jobId}};
}
async function revoke(db,p,now){
 await db.batch([
  stmt(db,`UPDATE installations SET consent=0,target='',p256dh=NULL,auth=NULL,expires_at=NULL,consent_until=0,updated_at=? WHERE id=? AND owner_hash=?`,now,p.id,p.owner_hash),
  stmt(db,`UPDATE jobs SET state='cancelled',changed_at=? WHERE installation=? AND state='pending'`,now,p.id)
 ]);
}
async function cleanup(db,now){
 // Every statement bounded; claimed jobs never replay even if provider outcome was ambiguous.
 await db.batch([
  stmt(db,`UPDATE jobs SET state='expired',changed_at=? WHERE id IN (SELECT id FROM jobs WHERE state='pending' AND expires_at<=? LIMIT 24)`,now,now),
  stmt(db,`DELETE FROM invites WHERE invite_hash IN (SELECT invite_hash FROM invites WHERE expires_at<=? LIMIT 24)`,now),
  stmt(db,`UPDATE installations SET consent=0,target='',p256dh=NULL,auth=NULL,expires_at=NULL,consent_until=0,updated_at=?
    WHERE id IN(SELECT id FROM installations WHERE consent=1 AND consent_until<=? LIMIT 12)`,now,now),
  stmt(db,`DELETE FROM jobs WHERE id IN(SELECT id FROM jobs WHERE changed_at<? AND state!='pending' LIMIT 24)`,now-30*DAY),
  stmt(db,`DELETE FROM calendar_events WHERE id IN(SELECT id FROM calendar_events e WHERE at<? AND NOT EXISTS(SELECT 1 FROM jobs WHERE event_id=e.id) LIMIT 24)`,now-45*DAY),
  stmt(db,`DELETE FROM installations WHERE id IN(SELECT id FROM installations i WHERE consent=0 AND updated_at<? AND NOT EXISTS(SELECT 1 FROM jobs WHERE installation=i.id) LIMIT 12)`,now-60*DAY)
 ]);
}
export async function dispatchCalendar(env,{now=Date.now(),sender=sendCalendar}={}){
 if(!enabled(env,'AMY_CALENDAR_PUSH_ENABLE')||!env.CALENDAR_DB||!token(env.AMY_CALENDAR_STORAGE_KEY))return {disabled:true,attempted:0,sent:0};
 const ready=senderReady(env);if(!ready.android&&!ready.web)return {disabled:true,attempted:0,sent:0};
 const db=env.CALENDAR_DB,cap=Math.max(1,Math.min(3,Number(env.AMY_CALENDAR_PUSH_MAX_PER_RUN)||1));
 const due=await all(db,`SELECT j.id FROM jobs j JOIN installations i ON i.id=j.installation JOIN calendar_events e ON e.id=j.event_id WHERE j.state='pending' AND j.due_at<=? AND j.expires_at>? AND i.consent=1 AND ((i.platform='android' AND ?=1) OR (i.platform='web' AND ?=1)) AND i.consent_until>? AND (i.expires_at IS NULL OR i.expires_at>?) AND e.state='scheduled' AND e.revision=j.revision AND e.verified_at>? AND (e.source!='biquote-exact' OR (?=1 AND e.verified_at>?)) AND e.at>? ORDER BY j.due_at,j.id LIMIT ?`,now,now,ready.android,ready.web,now,now,now-DAY,biquoteAllowed(env),biquoteFreshAfter(now),now,cap);
 let attempted=0,sent=0;
 for(const j of due){
  const claimed=await run(db,`UPDATE jobs SET state='claimed',changed_at=? WHERE id=? AND state='pending' AND due_at<=? AND expires_at>?
    AND EXISTS(SELECT 1 FROM installations i WHERE i.id=jobs.installation AND i.consent=1 AND i.consent_until>? AND (i.expires_at IS NULL OR i.expires_at>?))
    AND EXISTS(SELECT 1 FROM calendar_events e WHERE e.id=jobs.event_id AND e.revision=jobs.revision AND e.state='scheduled' AND e.verified_at>? AND (e.source!='biquote-exact' OR (?=1 AND e.verified_at>?)) AND e.at>?)`,now,j.id,now,now,now,now,now-DAY,biquoteAllowed(env),biquoteFreshAfter(now),now);
  if(changes(claimed)!==1)continue;
  // Consent, source revision and freshness rechecked immediately before provider handoff.
  const row=await one(db,`SELECT j.id,j.installation,j.expires_at,e.title,e.at,i.platform,i.target,i.p256dh,i.auth,i.target_hash
     FROM jobs j JOIN installations i ON i.id=j.installation JOIN calendar_events e ON e.id=j.event_id
     WHERE j.id=? AND j.state='claimed' AND i.consent=1 AND i.consent_until>? AND (i.expires_at IS NULL OR i.expires_at>?)
       AND e.revision=j.revision AND e.state='scheduled' AND e.at>? AND e.verified_at>? AND (e.source!='biquote-exact' OR (?=1 AND e.verified_at>?))`,j.id,now,now,now,now-DAY,biquoteAllowed(env),biquoteFreshAfter(now));
  if(!row)continue;
  const transport=await revealTransport(env.AMY_CALENDAR_STORAGE_KEY,row.installation,row.target_hash,row.platform,row.target,now);
  if(!transport){await run(db,"UPDATE jobs SET state='failed',changed_at=? WHERE id=? AND state='claimed'",now,j.id);continue;}
  let result;attempted++;
  try{result=await sender(env,{...row,...transport},payloadFor(row,row,now),now);}catch{result={ok:false,code:'ambiguous_provider_failure'};}
  await run(db,`UPDATE jobs SET state=?,changed_at=? WHERE id=? AND state='claimed'`,result?.ok?'sent':'failed',now,j.id);
  if(result?.ok)sent++;
  if(result?.invalidToken)await run(db,`UPDATE installations SET consent=0,target='',p256dh=NULL,auth=NULL,consent_until=0,updated_at=? WHERE id=? AND target_hash=?`,now,row.installation,row.target_hash);
 }
 await cleanup(db,now);
 return {attempted,sent};
}
export async function ingestBiquote(env,{now=Date.now(),fetchImpl=fetch}={}){
 if(!env.CALENDAR_DB)return {disabled:true};
 const result=await fetchBiquoteExact(env,now,fetchImpl);
 if(!result.events)return result;
 const db=env.CALENDAR_DB;
 // Unconfirmed missing occurrences are made stale, not reported as cancelled.
 // Source provides no asserted completeness/pagination contract; fail closed on omission.
 const old=await all(db,"SELECT id,revision,title,at,state FROM calendar_events WHERE source='biquote-exact' AND at>=? AND at<? AND at>? LIMIT 80",result.from,result.to,now);
 if(old.length>=80)return {unavailable:true};
 const ids=new Set(result.events.map(e=>e.id));
 const statements=[];
 for(const e of result.events){
  const revision=1;
  statements.push(stmt(db,`INSERT INTO calendar_events(id,revision,title,currency,at,state,source,verified_at) VALUES(?,?,?,?,?,?,?,?)
   ON CONFLICT(id) DO UPDATE SET revision=CASE WHEN calendar_events.title=excluded.title AND calendar_events.at=excluded.at AND calendar_events.state=excluded.state THEN calendar_events.revision ELSE calendar_events.revision+1 END,title=excluded.title,at=excluded.at,state=excluded.state,verified_at=excluded.verified_at
   WHERE calendar_events.source='biquote-exact' AND excluded.verified_at>=calendar_events.verified_at`,e.id,revision,e.title,'USD',e.at,e.state,e.source,now));
  statements.push(stmt(db,`UPDATE jobs SET state='cancelled',changed_at=? WHERE event_id=? AND state='pending'
    AND EXISTS(SELECT 1 FROM calendar_events ev WHERE ev.id=jobs.event_id AND (ev.revision!=jobs.revision OR ev.state!='scheduled'))`,now,e.id));
 }
 for(const prior of old){if(!ids.has(prior.id))statements.push(stmt(db,"UPDATE calendar_events SET verified_at=0 WHERE id=? AND source='biquote-exact' AND verified_at<=?",prior.id,now));}
 if(statements.length)await db.batch(statements);
 return {ok:true,updated:result.events.length};
}
export function createWorker({clock=Date.now,sender=sendCalendar,calendarFetch=fetch}={}){
 return {
  async fetch(req,env){
   const origin=req.headers.get('Origin');
   if(origin&&!ORIGINS.has(origin))return reply({ok:false,code:'origin_denied'},403);
   if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':origin||'https://suhaimitoamy.github.io','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Vary':'Origin'}});
   const respond=(b,s=200)=>reply(b,s,origin),path=new URL(req.url).pathname,db=env.CALENDAR_DB;
   if(path==='/v1/status'&&req.method==='GET')return respond({ok:true,calendarEnrollment:enabled(env,'AMY_CALENDAR_ENROLL_ENABLE')&&Boolean(db)&&validAdmin(env)&&token(env.AMY_CALENDAR_STORAGE_KEY),calendarDispatch:enabled(env,'AMY_CALENDAR_PUSH_ENABLE')&&Boolean(db)&&token(env.AMY_CALENDAR_STORAGE_KEY)&&Boolean(senderReady(env).android||senderReady(env).web)});
   if(!db)return respond({ok:false,code:'unconfigured'},503);
   if(req.method!=='POST')return respond({ok:false,code:'method_not_allowed'},405);
   const now=clock();
   try{
    if(path.startsWith('/admin/')){
     if(origin||!await adminAuthorized(req,env))return respond({ok:false,code:'unauthorized'},403);
     const b=await readBody(req);
     if(path==='/admin/invite'&&!enabled(env,'AMY_CALENDAR_ENROLL_ENABLE'))return respond({ok:false,code:'disabled'},503);
     if(path==='/admin/invite'){const r=await invite(db,b,now);return respond(r.body,r.status);}
     if(path==='/admin/event'){const r=await eventUpsert(db,b,now);return respond(r.body,r.status);}
     if(path==='/admin/cleanup'){await cleanup(db,now);return respond({ok:true});}
     return respond({ok:false,code:'not_found'},404);
    }
    const b=await readBody(req);
    if(path==='/v1/enroll'){
     if(!enabled(env,'AMY_CALENDAR_ENROLL_ENABLE')||!validAdmin(env)||!token(env.AMY_CALENDAR_STORAGE_KEY))return respond({ok:false,code:'disabled'},503);
     const r=await enroll(db,b,now,req,env.AMY_CALENDAR_STORAGE_KEY);return respond(r.body,r.status);
    }
    if(path==='/v1/revoke'){
     const p=await owner(db,req,b,now,{requireConsent:false});
     if(!p)return respond({ok:false,code:'unauthorized'},403);
     await revoke(db,p,now);return respond({ok:true});
    }
    const p=await owner(db,req,b,now);
    if(!p)return respond({ok:false,code:'unauthorized'},403);
    if(path==='/v1/events'){
     const events=await all(db,`SELECT id,revision,title,currency,at FROM calendar_events WHERE state='scheduled' AND at>? AND at<=? AND verified_at>? AND (source!='biquote-exact' OR (?=1 AND verified_at>?)) ORDER BY at LIMIT 40`,now,now+7*DAY,now-DAY,biquoteAllowed(env),biquoteFreshAfter(now));
     return respond({ok:true,events});
    }
    if(path==='/v1/schedule'){
     if(!enabled(env,'AMY_CALENDAR_ENROLL_ENABLE'))return respond({ok:false,code:'disabled'},503);
     const r=await schedule(db,p,b,now,biquoteAllowed(env));return respond(r.body,r.status);
    }
    if(path==='/v1/cancel'&&id(b.jobId)){
     await run(db,`UPDATE jobs SET state='cancelled',changed_at=? WHERE id=? AND installation=? AND state='pending'`,now,b.jobId,p.id);return respond({ok:true});
    }
    return respond({ok:false,code:'not_found'},404);
   }catch{return respond({ok:false,code:'request_failed'},409);}
  },
  scheduled(event,env,ctx){const now=clock();if(event.cron==='*/15 * * * *')ctx.waitUntil(ingestBiquote(env,{now,fetchImpl:calendarFetch}));else if(event.cron==='* * * * *')ctx.waitUntil(dispatchCalendar(env,{now,sender}));}
 };
}
export default createWorker();
