const PROJECT='347168145822';
const APP='1:347168145822:android:1b36201f9575d104fe168f';
const ISS='https://firebaseappcheck.googleapis.com/'+PROJECT;
const JWKS='https://firebaseappcheck.googleapis.com/v1/jwks';
const SIX_HOURS=6*60*60*1000;
let cached={until:0,keys:[]},pending=null,lastFetch=0;
const text=new TextDecoder('utf-8',{fatal:true});
const enc=new TextEncoder();
function decode(value){
 if(typeof value!=='string'||!value||!/^[A-Za-z0-9_-]+$/.test(value)||value.length%4===1)throw Error('malformed');
 return Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-value.length%4)%4)),c=>c.charCodeAt(0));
}
async function getKeys(now,fetcher,force=false){
 if(!force&&cached.until>now&&cached.keys.length)return cached.keys;
 if(pending)return pending;
 if(lastFetch&&now-lastFetch<60000)throw Error('jwks_backoff');
 lastFetch=now;
 pending=(async()=>{
  const r=await fetcher(JWKS,{headers:{Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(5000)});
  if(!r.ok)throw Error('jwks_unavailable');
  const j=await r.json();if(!Array.isArray(j.keys)||j.keys.length>32)throw Error('bad_jwks');
  const keys=j.keys.filter(k=>k.kty==='RSA'&&k.alg==='RS256'&&typeof k.kid==='string'&&typeof k.n==='string'&&typeof k.e==='string');
  if(!keys.length)throw Error('bad_jwks');
  const age=Number((r.headers.get('cache-control')||'').match(/max-age=(\d+)/i)?.[1]||21600);
  cached={keys,until:now+Math.max(60000,Math.min(SIX_HOURS,age*1000))};return keys;
 })().finally(()=>{pending=null});return pending;
}
export async function verifyAppCheck(token,now=Date.now(),fetcher=fetch){
 if(typeof token!=='string'||token.length>8192)return false;
 try{
  const parts=token.split('.');if(parts.length!==3)return false;
  const [h,p,s]=parts,header=JSON.parse(text.decode(decode(h))),claims=JSON.parse(text.decode(decode(p))),sec=Math.floor(now/1000);
  if(header.alg!=='RS256'||header.typ!=='JWT'||typeof header.kid!=='string'||header.kid.length>128||
     claims.iss!==ISS||claims.sub!==APP||!Array.isArray(claims.aud)||!claims.aud.includes('projects/'+PROJECT)||
     !Number.isSafeInteger(claims.exp)||!Number.isSafeInteger(claims.iat)||claims.exp<=sec||claims.iat>sec+60||claims.exp<=claims.iat||
     (claims.nbf!==undefined&&(!Number.isSafeInteger(claims.nbf)||claims.nbf>sec)))return false;
  let keys=await getKeys(now,fetcher),matches=keys.filter(k=>k.kid===header.kid);
  if(!matches.length&&now-lastFetch>=60000){keys=await getKeys(now,fetcher,true);matches=keys.filter(k=>k.kid===header.kid);}
  if(matches.length!==1)return false;
  const key=await crypto.subtle.importKey('jwk',matches[0],{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode(s),enc.encode(h+'.'+p));
 }catch{return false;}
}
