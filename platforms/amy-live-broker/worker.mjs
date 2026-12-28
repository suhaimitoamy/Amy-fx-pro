import {createHmac,timingSafeEqual,randomUUID} from 'node:crypto';
import {validJwk,installId,verifyProof,networkHash,mintToken} from '../../lib/amy-live-token-broker.mjs';

const ROUTES=new Set(['status','challenge','token']);
const CHALLENGE_TTL=60000;
const nonceFor=(secret,install,network,id,until)=>createHmac('sha256',secret).update(JSON.stringify(['amy-live-automatic-v1',install,network,id,until])).digest('hex');
const equalNonce=(a,b)=>typeof a==='string'&&/^[a-f0-9]{64}$/.test(a)&&timingSafeEqual(Buffer.from(a,'hex'),Buffer.from(b,'hex'));
const BASE_HEADERS=Object.freeze({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow'});
const allowed=(env,origin)=>Boolean(origin&&[env.AMY_LIVE_BROKER_ORIGIN,...String(env.AMY_LIVE_ALLOWED_ORIGINS||'').split(',').map(s=>s.trim()).filter(Boolean)].includes(origin));
function response(data,status=200,origin=''){
  const headers={...BASE_HEADERS,'Content-Type':'application/json;charset=utf-8','Vary':'Origin'};
  if(origin)Object.assign(headers,{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'});
  return new Response(data===null?null:JSON.stringify(data),{status,headers});
}
function configured(env){
  return Boolean(env.AMY_LIVE_GEMINI_API_KEY&&env.QUOTA?.fetch&&env.AMY_LIVE_QUOTA_SECRET&&env.AMY_LIVE_NETWORK_SECRET&&env.AMY_LIVE_BROKER_ORIGIN);
}
async function boundedJson(req){
  if(!/^application\/json(?:;|$)/i.test(req.headers.get('Content-Type')||''))return null;
  const declared=req.headers.get('Content-Length');
  if(declared&&(!/^\d+$/.test(declared)||Number(declared)>4096))return null;
  const reader=req.body?.getReader();if(!reader)return null;
  let size=0;const chunks=[];
  try{
    for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>4096){await reader.cancel();return null;}chunks.push(value);}
    const bytes=new Uint8Array(size);let cursor=0;for(const v of chunks){bytes.set(v,cursor);cursor+=v.byteLength;}
    const body=JSON.parse(new TextDecoder().decode(bytes));
    return body&&typeof body==='object'&&!Array.isArray(body)?body:null;
  }catch{return null;}finally{reader.releaseLock();}
}
export async function handleRequest(req,env,{fetcher=fetch,now=Date.now}={}){
  const url=new URL(req.url),origin=req.headers.get('Origin');
  if(url.origin!==env.AMY_LIVE_BROKER_ORIGIN)return response({ok:false},403);
  if(origin&&!allowed(env,origin))return response({ok:false},403);
  const cors=origin||'';
  const result=(data,status=200)=>response(data,status,cors);
  const route=url.pathname.match(/^\/api\/amy-live-([a-z]+)$/)?.[1];
  if(!ROUTES.has(route))return result({ok:false},404);
  if(req.method==='OPTIONS')return origin?result(null,204):result({ok:false},403);
  const ready=configured(env);
  if(route==='status'){
    if(req.method!=='GET')return result({ok:false},405);
    return result({ok:true,available:ready,flow:'automatic-v1'});
  }
  if(!ready)return result({ok:false,code:'UNCONFIGURED'},503);
  if(req.method!=='POST')return result({ok:false},405);
  if(!allowed(env,origin))return result({ok:false},403);
  const ip=req.headers.get('CF-Connecting-IP')?.trim();
  if(!ip||ip.length>64||ip.includes(','))return result({ok:false},403);
  const body=await boundedJson(req);
  if(!body||!(/^[a-f0-9]{64}$/.test(body.install||'')))return result({ok:false},400);
  const ledger=async(path,data)=>{
    const r=await env.QUOTA.fetch(new Request('https://quota.internal'+path,{method:'POST',headers:{Authorization:'Bearer '+env.AMY_LIVE_QUOTA_SECRET,'Content-Type':'application/json'},body:JSON.stringify(data)}));
    return {status:r.status,data:await r.json()};
  };
  try{
    if(!validJwk(body.jwk)||installId(body.jwk)!==body.install)return result({ok:false,code:'IDENTITY_INVALID'},400);
    const network=networkHash(ip,env.AMY_LIVE_NETWORK_SECRET);
    if(route==='challenge'){
      // Opaque proof binds identity, network, expiry. No unverified installation record.
      const id=randomUUID(),until=now()+CHALLENGE_TTL;
      return result({ok:true,id,until,nonce:nonceFor(env.AMY_LIVE_NETWORK_SECRET,body.install,network,id,until)});
    }
    const {id,nonce,until,sig}=body;
    const current=now();
    if(typeof id!=='string'||!/^[0-9a-f-]{36}$/.test(id)||!Number.isSafeInteger(until)||until<=current||until>current+CHALLENGE_TTL||typeof sig!=='string'||sig.length!==86)return result({ok:false,code:'CHALLENGE_EXPIRED'},403);
    if(!equalNonce(nonce,nonceFor(env.AMY_LIVE_NETWORK_SECRET,body.install,network,id,until))||!(await verifyProof(body.jwk,body.install,id,nonce,sig)))return result({ok:false,code:'PROOF_INVALID'},403);
    // Only the internal authenticated service binding may reserve a verified proof.
    const r=await ledger('/reserve-guest',{install:body.install,id,network});
    if(!r.data.ok)return result({ok:false,code:r.data.code},r.status);
    const ticket=await mintToken(env.AMY_LIVE_GEMINI_API_KEY,now(),fetcher);
    return ticket?result({ok:true,...ticket}):result({ok:false,code:'PROVIDER_UNAVAILABLE'},503);
  }catch{return result({ok:false,code:'UNAVAILABLE'},503);}
}
export default {fetch:handleRequest};
