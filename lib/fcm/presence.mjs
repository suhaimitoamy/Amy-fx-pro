import {createFirestoreStore,deviceKeyFor,verifySecret,hashSecret} from './device-store.mjs';
import {getFirebaseServiceAccount} from './firebase-auth.mjs';

const DAY=86400000, limit=new Map();
function allowed(key,now){
  if(limit.size>5000)limit.clear();
  const r=limit.get(key);
  if(!r||now-r.at>60000){limit.set(key,{at:now,n:1});return true}
  return ++r.n<=20;
}
export function projection(record,now){
  const age=now-record.seenAt;
  return {installation:record.key.slice(-10),version:record.appVersion,seenAt:record.seenAt,
    state:!record.state?'unknown':age>720000?'offline':record.state};
}
// Firebase Auth performs token verification. Check identity, revocation and current role as well.
export async function adminSession(token,env,now,fetchImpl=fetch){
  const key=env.AMY_ADMIN_WEB_KEY,project=getFirebaseServiceAccount(env)?.projectId;
  if(!key||!project||!token||token.length>6000)return false;
  try{
    const r=await fetchImpl('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+encodeURIComponent(key),
      {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({idToken:token}),signal:AbortSignal.timeout(6000)});
    if(!r.ok)return false;
    const user=(await r.json()).users?.[0];
    const claims=JSON.parse(Buffer.from(token.split('.')[1],'base64url').toString());
    return !!user && !user.disabled && user.localId===claims.sub && claims.aud===project &&
      claims.iss==='https://securetoken.google.com/'+project && claims.exp>now/1000 &&
      claims.auth_time>=Number(user.validSince||0) && claims.admin===true &&
      JSON.parse(user.customAttributes||'{}').admin===true &&
      String(env.AMY_ADMIN_UIDS||'').split(',').map(s=>s.trim()).includes(user.localId);
  }catch{return false}
}
export async function handlePresence(req,res,admin,deps={}){
  const env=deps.env||process.env,now=deps.now??Date.now();
  res.setHeader('Cache-Control','private, no-store');
  const reply=(status,payload={})=>res.status(status).json(payload);
  if(env.AMY_PRESENCE_ENABLED!=='1')return reply(503);
  const store=deps.store||createFirestoreStore({env});
  try{
    if(admin){
      if(req.method!=='GET')return reply(405);
      const origin=env.AMY_ADMIN_ORIGIN;
      if(!origin||req.headers.origin && req.headers.origin!==origin)return reply(403);
      res.setHeader('Access-Control-Allow-Origin',origin);
      const token=req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];
      if(!token || !await (deps.authorize||adminSession)(token,env,now))return reply(403);
      if(!allowed('admin',now))return reply(429);
      const rows=[],totals={foreground:0,background:0,offline:0,unknown:0,day:0,week:0};
      let cursor;
      const page=Math.max(0,Math.floor(Number(req.query.page)||0));let count=0;
      do{
        const batch=await store.presencePage(cursor);
        for(const item of batch.rows){
          if(item.expiresAt<=now){await store.presence(item.key,null,item.version);continue}
          const value=projection(item,now);
          totals[value.state]++;
          if(now-value.seenAt<DAY)totals.day++;
          if(now-value.seenAt<7*DAY)totals.week++;
          if(Math.floor(count++/50)===page)rows.push(value);
        }
        cursor=batch.next;
      }while(cursor);
      return reply(200,{count,totals,rows,page});
    }
    if(req.method!=='POST')return reply(405);
    const b=req.body||{},secret=req.headers['x-amy-device-token'];
    if(!/^[a-f0-9-]{36}$/.test(b.installation||'') || !/^[a-f0-9]{64}$/.test(secret||'') ||
       !Number.isSafeInteger(b.seq)||b.seq<1||!['foreground','background','revoke'].includes(b.state))return reply(400);
    const id=deviceKeyFor(b.installation);
    if(!allowed(id,now)&&b.state!=='revoke')return reply(429);
    const current=await store.presence(id);
    if(current&&!verifySecret(secret,current.owner))return reply(403);
    if(current?.seq>=b.seq)return reply(200,{ignored:true});
    if(b.state==='revoke'){
      if(current)await store.presence(id,null,current.version);
      return reply(200,{removed:true});
    }
    if(!/^[\w.-]{1,48}$/.test(b.appVersion||'')||b.consent!==1 || !/^[\w.:-]{1,150}$/.test(b.deviceId||''))return reply(400);
    const device=await store.getDevice(deviceKeyFor(b.deviceId));
    if(!device||!verifySecret(secret,device.tokenHash))return reply(403);
    await store.presence(id,{owner:hashSecret(secret),appVersion:b.appVersion,seq:b.seq,consent:1,state:b.state,
      registeredAt:current?.registeredAt||now,seenAt:now,expiresAt:now+90*DAY},current?.version);
    return reply(200,{seenAt:now});
  }catch{return reply(503)}
}
