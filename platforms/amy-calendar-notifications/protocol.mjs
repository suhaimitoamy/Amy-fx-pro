export const MINUTE=60_000, DAY=86_400_000;
const encoder=new TextEncoder();
export const bytes=s=>encoder.encode(s);
export const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
export const hash=async s=>hex(await crypto.subtle.digest('SHA-256',bytes(s)));
export const token=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
export const id=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{8,80}$/.test(v);
export const b64u=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export const unb64=v=>Uint8Array.from(atob(v.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-v.length%4)%4)),c=>c.charCodeAt(0));
export const secret=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
export async function constantEqual(a,b){
 if(typeof a!=='string'||typeof b!=='string'||a.length>256||b.length>256)return false;
 const x=await crypto.subtle.digest('SHA-256',bytes(a)),y=await crypto.subtle.digest('SHA-256',bytes(b));
 const p=new Uint8Array(x),q=new Uint8Array(y);let d=0;for(let i=0;i<p.length;i++)d|=p[i]^q[i];return d===0;
}
export function validEndpoint(v){
 if(typeof v!=='string'||v.length>2048||/[\s\\]/.test(v))return false;
 try{const u=new URL(v);
  if(u.protocol!=='https:'||u.href!==v||u.username||u.password||u.port||u.hash||u.search)return false;
  return ((u.hostname==='fcm.googleapis.com'||u.hostname==='android.googleapis.com')&&/^\/fcm\/send\/.+/.test(u.pathname))||
    ((u.hostname==='updates.push.services.mozilla.com'||u.hostname==='push.services.mozilla.com')&&/^\/wpush\/v[12]\/.+/.test(u.pathname))||
    ((u.hostname==='web.push.apple.com'||/^[a-z0-9-]+\.push\.apple\.com$/.test(u.hostname))&&u.pathname.length>1);
 }catch{return false;}
}
export function validTarget(body,now){
 if(body.platform==='android'){
  if(typeof body.target!=='string'||!(/^[A-Za-z0-9_:-]{20,4096}$/.test(body.target))||body.p256dh||body.auth)return null;
  return {target:body.target,p256dh:null,auth:null,expires:null};
 }
 if(body.platform!=='web'||!validEndpoint(body.target))return null;
 try{if(!/^[A-Za-z0-9_-]{87}$/.test(body.p256dh)||unb64(body.p256dh)[0]!==4||unb64(body.p256dh).length!==65||!(/^[A-Za-z0-9_-]{22}$/.test(body.auth))||unb64(body.auth).length!==16)return null;}catch{return null;}
 const expires=body.expiresAt??null;
 if(expires!==null&&(!Number.isSafeInteger(expires)||expires<=now))return null;
 return {target:body.target,p256dh:body.p256dh,auth:body.auth,expires};
}
export function normalizeEvent(b,now){
 // Only admin-verified public economic release metadata. Reject all ambiguous timezone strings.
 if(!id(b.id)||!Number.isSafeInteger(b.revision)||b.revision<1||b.currency!=='USD'||!['scheduled','cancelled'].includes(b.state)||
    !['official-release','licensed-calendar'].includes(b.source)||typeof b.title!=='string'||!b.title.trim()||b.title.length>100||/[\x00-\x1f<>]/.test(b.title))return null;
 if(typeof b.utc!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(b.utc))return null;
 const at=Date.parse(b.utc);
 if(!Number.isSafeInteger(at)||new Date(at).toISOString()!==b.utc.replace('Z','.000Z')||at<now-DAY||at>now+30*DAY)return null;
 // A trusted importer must supply source evidence freshness; no timestamps invented by this worker.
 if(!Number.isSafeInteger(b.verifiedAt)||b.verifiedAt>now+5000||b.verifiedAt<now-DAY)return null;
 return {id:b.id,revision:b.revision,title:b.title.trim(),currency:'USD',at,state:b.state,source:b.source,verifiedAt:b.verifiedAt};
}
export function payloadFor(job,event,now){
 const local=new Date(event.at+8*60*MINUTE).toISOString().slice(11,16);
 return {type:'calendar_reminder',notification_type:'calendar_reminder',title:'Pengingat kalender USD',body:event.title+' dijadwalkan pukul '+local+' WITA. Periksa kalender untuk perubahan jadwal.',
  tag:'amyfx-calendar-'+job.id.slice(0,32),event_id:job.id,expires_at:String(Math.min(event.at,job.expires_at)),target_url:'assets/apps/market-intel/index.html#calendar',sent_at:String(now)};
}
// Transport credentials are encrypted before entering D1. An account's storage key
// is separate from invitation/admin and sending credentials. Rotation is a controlled re-enroll.
async function transportKey(key){
 if(!token(key))throw Error('storage_key_not_configured');
 return crypto.subtle.importKey('raw',Uint8Array.from(key.match(/.{2}/g),v=>parseInt(v,16)),'AES-GCM',false,['encrypt','decrypt']);
}
const aad=(installation,targetHash,platform)=>bytes(JSON.stringify(['amy-calendar-transport-v1',installation,targetHash,platform]));
export async function protectTransport(key,installation,targetHash,platform,transport){
 const iv=crypto.getRandomValues(new Uint8Array(12)),privateKey=await transportKey(key);
 const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(installation,targetHash,platform)},privateKey,bytes(JSON.stringify(transport)));
 return 'v1.'+b64u(iv)+'.'+b64u(ciphertext);
}
export async function revealTransport(key,installation,targetHash,platform,value,now){
 try{const [version,iv,body,...rest]=String(value).split('.');if(version!=='v1'||rest.length||unb64(iv).length!==12)return null;
  const decrypted=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(iv),additionalData:aad(installation,targetHash,platform)},await transportKey(key),unb64(body));
  const data=JSON.parse(new TextDecoder().decode(decrypted));
  const target=validTarget({platform,target:data.target,p256dh:data.p256dh,auth:data.auth,expiresAt:data.expires},now);
  return target&&await hash(target.target)===targetHash?target:null;
 }catch{return null;}
}
