import {createHash,createHmac,webcrypto} from 'node:crypto';
const canonical=jwk=>JSON.stringify({kty:jwk.kty,crv:jwk.crv,x:jwk.x,y:jwk.y});
export const installId=jwk=>createHash('sha256').update(canonical(jwk)).digest('hex');
export function validJwk(jwk){return jwk?.kty==='EC'&&jwk.crv==='P-256'&&!jwk.d&&[jwk.x,jwk.y].every(v=>typeof v==='string'&&/^[\w-]{43}$/.test(v));}
export function signatureText(install,id,nonce){return ['amy-live-v1',install,id,nonce].join(':');}
export async function verifyProof(jwk,install,id,nonce,sig){
  if(!validJwk(jwk)||installId(jwk)!==install||typeof sig!=='string'||!(/^[\w-]{86}$/.test(sig)))return false;
  try{const key=await webcrypto.subtle.importKey('jwk',jwk,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);return await webcrypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,Buffer.from(sig,'base64url'),new TextEncoder().encode(signatureText(install,id,nonce)));}catch{return false;}
}
export const networkHash=(ip,secret)=>createHmac('sha256',secret).update(ip).digest('hex');
export const MODEL='models/gemini-live-1';
export async function mintToken(key,now=Date.now(),fetcher=fetch) {
  const expireTime=new Date(now+30*60000).toISOString(),newSessionExpireTime=new Date(now+60000).toISOString();
  const response=await fetcher('https://generativelanguage.googleapis.com/v1beta/auth_tokens',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({uses:1,expireTime,newSessionExpireTime,bidiGenerateContentSetup:{model:MODEL,generationConfig:{responseModalities:['AUDIO']},outputAudioTranscription:{}}}),signal:AbortSignal.timeout(12000)});
  if(!response.ok)return null;
  const body=await response.json();if(typeof body.name!=='string'||!body.name.startsWith('auth_tokens/'))return null;
  return {token:body.name,liveModel:MODEL,sessionStartExpiresAt:Date.parse(newSessionExpireTime)};
}
