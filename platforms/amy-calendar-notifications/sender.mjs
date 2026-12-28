import {bytes,b64u,unb64,validEndpoint,MINUTE} from './protocol.mjs';
const join=(...arr)=>{const end=new Uint8Array(arr.reduce((n,b)=>n+b.length,0));let i=0;for(const b of arr){end.set(b,i);i+=b.length;}return end;};
const encodedJson=x=>b64u(bytes(JSON.stringify(x)));
async function hkdf(key,salt,info,length){
 const k=await crypto.subtle.importKey('raw',key,'HKDF',false,['deriveBits']);
 return new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},k,length*8));
}
export async function encryptWebPush(payload,p256dh,auth){
 const ua=unb64(p256dh),authBytes=unb64(auth),content=bytes(JSON.stringify(payload));
 if(content.length>2048||ua.length!==65||ua[0]!==4||authBytes.length!==16)throw Error('invalid_payload_or_keys');
 const peer=await crypto.subtle.importKey('raw',ua,{name:'ECDH',namedCurve:'P-256'},false,[]);
 const key=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
 const sender=new Uint8Array(await crypto.subtle.exportKey('raw',key.publicKey));
 const shared=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:peer},key.privateKey,256));
 const ikm=await hkdf(shared,authBytes,join(bytes('WebPush: info\0'),ua,sender),32);
 const salt=crypto.getRandomValues(new Uint8Array(16));
 const cek=await hkdf(ikm,salt,bytes('Content-Encoding: aes128gcm\0'),16);
 const nonce=await hkdf(ikm,salt,bytes('Content-Encoding: nonce\0'),12);
 const aes=await crypto.subtle.importKey('raw',cek,'AES-GCM',false,['encrypt']);
 const ciphertext=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce},aes,join(content,Uint8Array.of(2))));
 const recordSize=new Uint8Array(4);new DataView(recordSize.buffer).setUint32(0,4096,false);
 return join(salt,recordSize,Uint8Array.of(sender.length),sender,ciphertext);
}
export async function vapidAuthorization(endpoint,jwk,subject,now){
 if(!validEndpoint(endpoint)||!jwk||jwk.kty!=='EC'||jwk.crv!=='P-256'||!jwk.d||!jwk.x||!jwk.y||typeof subject!=='string'||!(/^(mailto:|https:\/\/)/.test(subject)))throw Error('vapid_not_configured');
 const key=await crypto.subtle.importKey('jwk',jwk,{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
 const jwt=encodedJson({typ:'JWT',alg:'ES256'})+'.'+encodedJson({aud:new URL(endpoint).origin,exp:Math.floor(now/1000)+3600,sub:subject});
 const sig=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,bytes(jwt));
 const publicKey=b64u(join(Uint8Array.of(4),unb64(jwk.x),unb64(jwk.y)));
 return 'vapid t='+jwt+'.'+b64u(sig)+', k='+publicKey;
}
let accessCache=null;
async function fcmOAuth(env,now,fetchImpl){
 let cfg;try{cfg=JSON.parse(env.AMY_CALENDAR_FIREBASE_SERVICE_ACCOUNT_JSON||'');}catch{throw Error('fcm_not_configured');}
 if(!cfg.client_email||!cfg.private_key||!(/^[a-zA-Z0-9-]{3,100}$/.test(cfg.project_id)))throw Error('fcm_not_configured');
 if(accessCache&&accessCache.project===cfg.project_id&&accessCache.email===cfg.client_email&&accessCache.until>now+MINUTE)return accessCache;
 const pem=cfg.private_key.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g,'');
 const key=await crypto.subtle.importKey('pkcs8',Uint8Array.from(atob(pem),c=>c.charCodeAt(0)),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign']);
 const iat=Math.floor(now/1000);
 const head=encodedJson({alg:'RS256',typ:'JWT'})+'.'+encodedJson({iss:cfg.client_email,scope:'https://www.googleapis.com/auth/firebase.messaging',aud:'https://oauth2.googleapis.com/token',iat,exp:iat+3600});
 const signed=head+'.'+b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key,bytes(head)));
 const response=await fetchImpl('https://oauth2.googleapis.com/token',{method:'POST',redirect:'error',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:signed}),signal:AbortSignal.timeout(8000)});
 if(!response.ok)throw Error('fcm_auth_unavailable');
 const value=await response.json();if(typeof value.access_token!=='string'||!Number.isFinite(value.expires_in))throw Error('fcm_auth_unavailable');
 return accessCache={project:cfg.project_id,email:cfg.client_email,token:value.access_token,until:now+Math.min(value.expires_in,3600)*1000};
}
export async function sendCalendar(env,recipient,payload,now,fetchImpl=fetch){
 const ttl=Math.floor((Number(payload.expires_at)-now)/1000);if(ttl<=0)return {ok:false,code:'expired'};
 if(recipient.platform==='android'){
  if(!env.AMY_CALENDAR_FIREBASE_SERVICE_ACCOUNT_JSON)return {ok:false,code:'fcm_not_configured'};
  const a=await fcmOAuth(env,now,fetchImpl);
  const response=await fetchImpl('https://fcm.googleapis.com/v1/projects/'+encodeURIComponent(a.project)+'/messages:send',{method:'POST',redirect:'error',headers:{'Content-Type':'application/json',Authorization:'Bearer '+a.token},
   body:JSON.stringify({message:{token:recipient.target,data:Object.fromEntries(Object.entries(payload).map(([k,v])=>[k,String(v)])),android:{priority:'HIGH',ttl:Math.min(ttl,300)+'s'}}}),signal:AbortSignal.timeout(8000)});
  const body=await response.json().catch(()=>({}));
  const code=Array.isArray(body.error?.details)?body.error.details.find(d=>d.errorCode)?.errorCode:'';
  return {ok:response.ok&&Boolean(body.name),invalidToken:code==='UNREGISTERED',code:code==='UNREGISTERED'?'unregistered':response.ok?'accepted':'fcm_http_'+response.status};
 }
 if(recipient.platform==='web'){
  if(!env.AMY_CALENDAR_VAPID_JWK||!env.AMY_CALENDAR_VAPID_SUBJECT||!validEndpoint(recipient.target))return {ok:false,code:'webpush_not_configured'};
  const jwk=JSON.parse(env.AMY_CALENDAR_VAPID_JWK);
  const body=await encryptWebPush(payload,recipient.p256dh,recipient.auth);
  const authorization=await vapidAuthorization(recipient.target,jwk,env.AMY_CALENDAR_VAPID_SUBJECT,now);
  const response=await fetchImpl(recipient.target,{method:'POST',redirect:'error',headers:{Authorization:authorization,TTL:String(Math.min(ttl,300)),'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream',Urgency:'normal',Topic:payload.event_id.slice(0,32)},body,signal:AbortSignal.timeout(8000)});
  return {ok:response.ok,invalidToken:response.status===404||response.status===410,code:response.ok?'accepted':'web_http_'+response.status};
 }
 return {ok:false,code:'unsupported'};
}
