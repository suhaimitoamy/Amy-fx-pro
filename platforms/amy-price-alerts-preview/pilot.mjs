const MAX_BODY=32768, MAX_ALARMS=64, PROJECT='amy-e6ea0';
const encoder=new TextEncoder(), decoder=new TextDecoder();
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
const bytes=h=>Uint8Array.from(h.match(/../g),v=>parseInt(v,16));
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
const from64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')),c=>c.charCodeAt(0));
const sha=async v=>hex(await crypto.subtle.digest('SHA-256',encoder.encode(v)));
const validSecret=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s);
const validId=s=>typeof s==='string'&&/^[0-9a-f]{32}$/.test(s);
const validToken=s=>typeof s==='string'&&s.length>=20&&s.length<=4096&&/^[A-Za-z0-9_:\-]+$/.test(s);
const json=(v,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const err=(error,status)=>json({ok:false,error},status);
const sql=(env,q,...args)=>env.ALARM_DB.prepare(q).bind(...args);
const ready=env=>env?.FCM_PILOT_ENABLED==='true'&&validSecret(env.FCM_PILOT_TOKEN_KEY)&&!!env.ALARM_DB;
async function key(env){return crypto.subtle.importKey('raw',bytes(env.FCM_PILOT_TOKEN_KEY),'AES-GCM',false,['encrypt','decrypt']);}
async function seal(env,id,v){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const box=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(id)},await key(env),encoder.encode(v));
  return b64(iv)+'.'+b64(box);
}
async function open(env,id,v){
  const [iv,box]=v.split('.');
  return decoder.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:from64(iv),additionalData:encoder.encode(id)},await key(env),from64(box)));
}
async function readBody(req){
  if(!/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||''))throw new Error('bad_body');
  if(Number(req.headers.get('content-length'))>MAX_BODY)throw new Error('bad_body');
  const reader=req.body?.getReader();
  if(!reader)throw new Error('bad_body');
  let n=0, chunks=[];
  try{for(;;){const {value,done}=await reader.read();if(done)break;n+=value.byteLength;if(n>MAX_BODY){await reader.cancel();throw new Error('bad_body');}chunks.push(value);}}finally{reader.releaseLock();}
  const buffer=new Uint8Array(n);let offset=0;for(const v of chunks){buffer.set(v,offset);offset+=v.length;}
  const result=JSON.parse(decoder.decode(buffer));
  if(!result||Array.isArray(result)||typeof result!=='object')throw new Error('bad_body');
  return result;
}
async function identity(req){
  const id=req.headers.get('X-Pilot-Install')||'', secret=(req.headers.get('Authorization')||'').replace(/^Bearer /,'');
  return validId(id)&&validSecret(secret)?{id,hash:await sha(secret)}:null;
}
const find=(env,a)=>sql(env,'SELECT install_id, token_box, revision, test_state, event_id FROM fcm_pilot WHERE slot=1 AND install_id=? AND auth_hash=?',a.id,a.hash).first();
export function normalizeSnapshot(body,now){
  if(!Number.isSafeInteger(body.revision)||body.revision<1||!Array.isArray(body.alarms)||body.alarms.length>MAX_ALARMS)return null;
  const out=[], seen=new Set();
  for(const a of body.alarms){
    if(!a||typeof a.id!=='string'||!/^[A-Za-z0-9_-]{1,100}$/.test(a.id)||!Number.isSafeInteger(a.createdAt)||a.createdAt<=0||a.createdAt>now+5000||
      typeof a.targetPrice!=='number'||!Number.isFinite(a.targetPrice)||a.targetPrice<=0||!['CROSS_ABOVE','CROSS_BELOW'].includes(a.direction)||
      !['ACTIVE','TRIGGERED','CANCELLED'].includes(a.status)||seen.has(a.id))return null;
    seen.add(a.id);out.push({id:a.id,createdAt:a.createdAt,targetPrice:a.targetPrice,direction:a.direction,status:a.status});
  }
  return {revision:body.revision,alarms:out};
}
export async function googleSend(env,token,eventId,now,fetchImpl=fetch){
  const sa=JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON||'null');
  if(sa?.project_id!==PROJECT||sa?.client_email!=='amy-fcm-sender@amy-e6ea0.iam.gserviceaccount.com'||typeof sa.private_key!=='string')throw new Error('sender_unavailable');
  const pem=sa.private_key.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g,'');
  const pk=await crypto.subtle.importKey('pkcs8',from64(pem),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign']);
  const iat=Math.floor(now/1000);
  const tokenUrl='https://oauth2.googleapis.com/token';
  const unsigned=[{alg:'RS256',typ:'JWT'},{iss:sa.client_email,scope:'https://www.googleapis.com/auth/firebase.messaging',aud:tokenUrl,iat,exp:iat+300}].map(v=>b64(encoder.encode(JSON.stringify(v)))).join('.');
  const assertion=unsigned+'.'+b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',pk,encoder.encode(unsigned)));
  const auth=await fetchImpl(tokenUrl,{method:'POST',redirect:'error',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion}),signal:AbortSignal.timeout(8000)});
  if(!auth.ok)throw new Error('oauth_failure');
  const access=(await auth.json()).access_token;if(typeof access!=='string'||!access)throw new Error('oauth_failure');
  const data={notification_type:'fcm_test',event_id:eventId,expires_at:String(now+120000),title:'Tes FCM Amy FX • Pilot',body:'Notifikasi uji '+eventId.slice(-8)+' — bukan alarm harga.'};
  const response=await fetchImpl('https://fcm.googleapis.com/v1/projects/'+PROJECT+'/messages:send',{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+access,'Content-Type':'application/json'},body:JSON.stringify({message:{token,data,android:{priority:'HIGH',ttl:'120s'}}}),signal:AbortSignal.timeout(8000)});
  if(!response.ok)return 'FAILED';
  const result=await response.json().catch(()=>null);
  return typeof result?.name==='string'?'SENT':'UNKNOWN';
}
export async function processClaim(env,a,eventId,send=googleSend,delay=()=>new Promise(r=>setTimeout(r,7000))){
  let state='UNKNOWN';
  try{
    await delay();const row=await find(env,a);
    if(row?.test_state!=='CLAIMED'||row?.event_id!==eventId||env.FCM_PILOT_SEND!=='true')return;
    state=await send(env,await open(env,a.id,row.token_box),eventId,Date.now());
    if(!['SENT','FAILED','UNKNOWN'].includes(state))state='UNKNOWN';
  }catch{}
  await sql(env,"UPDATE fcm_pilot SET test_state=?,updated_at=? WHERE slot=1 AND install_id=? AND auth_hash=? AND event_id=? AND test_state='CLAIMED'",state,Date.now(),a.id,a.hash,eventId).run();
}
export async function pilotRoute(req,env,ctx,deps={}){
  if(!ready(env))return err('not_configured',503);
  if(req.method!=='POST'||req.headers.has('Origin'))return err('method_not_allowed',405);
  const route=new URL(req.url).pathname;
  let body,a;
  try{a=await identity(req);body=await readBody(req);}catch{return err('bad_request',400);}
  if(!a)return err('unauthorized',401);
  const now=Date.now();
  try{
    if(route==='/api/fcm-register'){
      if(!validToken(body.token))return err('bad_token',400);
      const row=await find(env,a);
      const box=await seal(env,a.id,body.token);
      if(row){
        const result=await sql(env,"UPDATE fcm_pilot SET token_box=?,updated_at=? WHERE slot=1 AND install_id=? AND auth_hash=? AND test_state!='CLAIMED'",box,now,a.id,a.hash).run();
        return result.meta?.changes===1?json({ok:true,mode:'pilot',revision:row.revision}):err('test_pending',409);
      }
      if(!validSecret(body.invite))return err('unauthorized',401);
      const result=await sql(env,'UPDATE fcm_pilot SET invite_hash=NULL,invite_expires_at=0,install_id=?,auth_hash=?,token_box=?,updated_at=? WHERE slot=1 AND install_id IS NULL AND invite_hash=? AND invite_expires_at>?',a.id,a.hash,box,now,await sha(body.invite),now).run();
      return result.meta?.changes===1?json({ok:true,mode:'pilot',revision:0}):err('unauthorized',401);
    }
    const row=await find(env,a);if(!row)return err('unauthorized',401);
    if(route==='/api/alert-sync'){
      const snap=normalizeSnapshot(body,now);if(!snap)return err('bad_snapshot',400);
      const r=await sql(env,'UPDATE fcm_pilot SET revision=?,snapshot=?,updated_at=? WHERE slot=1 AND install_id=? AND auth_hash=? AND revision<?',snap.revision,JSON.stringify(snap.alarms),now,a.id,a.hash,snap.revision).run();
      return r.meta?.changes===1?json({ok:true,mode:'pilot',revision:snap.revision,alarmDelivery:false}):err('stale_revision',409);
    }
    if(route==='/api/fcm-status')return json({ok:true,mode:'pilot',revision:row.revision,testState:row.test_state,eventId:row.event_id,alarmDelivery:false});
    if(route==='/api/fcm-test'){
      if(env.FCM_PILOT_SEND!=='true'||!env.FIREBASE_SERVICE_ACCOUNT_JSON||!ctx?.waitUntil)return err('test_disabled',503);
      const eventId=crypto.randomUUID();
      const r=await sql(env,"UPDATE fcm_pilot SET test_state='CLAIMED',event_id=?,updated_at=? WHERE slot=1 AND install_id=? AND auth_hash=? AND test_state='READY'",eventId,now,a.id,a.hash).run();
      if(r.meta?.changes!==1)return err('test_already_claimed',409);
      ctx.waitUntil(processClaim(env,a,eventId,deps.send,deps.delay).catch(()=>{}));
      return json({ok:true,accepted:true,eventId,delaySeconds:7},202);
    }
    if(route==='/api/fcm-revoke'){
      const r=await sql(env,"DELETE FROM fcm_pilot WHERE slot=1 AND install_id=? AND auth_hash=? AND test_state!='CLAIMED'",a.id,a.hash).run();
      return r.meta?.changes===1?json({ok:true}):err('test_pending',409);
    }
    return err('not_found',404);
  }catch{return err('pilot_unavailable',503);}
}
