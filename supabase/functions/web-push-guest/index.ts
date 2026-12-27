import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { ACTIONS, uuid, b64, encode, allowedEndpoint, validKeys, canonical, publicIdentity } from "./protocol.mjs";
const base = Deno.env.get("SUPABASE_URL") || "";
const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const headers = {"Access-Control-Allow-Origin":"*", "Access-Control-Allow-Headers":"content-type, authorization, apikey, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS", "Content-Type":"application/json","Cache-Control":"no-store"};
function reply(body:unknown,status=200) { return new Response(JSON.stringify(body),{status,headers}); }
async function rpc(name:string,args:object) {
  const r=await fetch(base+"/rest/v1/rpc/"+name,{method:"POST",headers:{apikey:secret,Authorization:"Bearer "+secret,"Content-Type":"application/json"},body:JSON.stringify(args)});
  if (!r.ok) throw Error("backend_error");
  return await r.json();
}
async function boundedBody(req:Request) {
  const reader=req.body?.getReader(); if (!reader) throw Error("invalid_body");
  const chunks:Uint8Array[]=[]; let size=0;
  while (true) {const {done,value}=await reader.read(); if(done)break; size+=value.length;if(size>12288){await reader.cancel();throw Error("invalid_body");} chunks.push(value);}
  const data=new Uint8Array(size);let pos=0;for(const c of chunks){data.set(c,pos);pos+=c.length;}
  return JSON.parse(new TextDecoder().decode(data));
}
Deno.serve(async req=>{
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
  if(req.method!=="POST")return reply({ok:false,error:"method_not_allowed"},405);
  if(!base||!secret)return reply({ok:false,error:"backend_not_configured"},503);
  try {
    const body=await boundedBody(req);
    const {installationId,publicKey,action,operation,nonce,endpoint,signature}=body || {};
    if(!uuid(installationId)||!ACTIONS.has(action))return reply({ok:false,error:"invalid_request"},400);
    const {key,fingerprint}=await publicIdentity(publicKey);
    if(operation==="challenge") {
      // Hash the gateway address with a deployment-specific secret; never store the raw address.
      const ip=(req.headers.get("cf-connecting-ip")||req.headers.get("x-real-ip")||req.headers.get("x-forwarded-for")?.split(",")[0]||"unknown").trim().slice(0,128);
      const hash=encode(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(secret+"|"+ip)));
      const issued=crypto.randomUUID();
      const result=await rpc("guest_push_issue_challenge",{p_installation:installationId,p_key:fingerprint,p_nonce:issued,p_action:action,p_ip:hash});
      if(result!=="ok")return reply({ok:false,error:result},result==="rate_limited"?429:409);
      return reply({ok:true,nonce:issued,expiresIn:120});
    }
    if(operation!=="apply"||!uuid(nonce)||!allowedEndpoint(endpoint)||typeof signature!=="string"||!/^[A-Za-z0-9_-]{86}$/.test(signature))return reply({ok:false,error:"invalid_request"},400);
    const p=action==="register"?body.p256dh:"", a=action==="register"?body.auth:"";
    const expiry=action==="register"?body.expirationTime:null;
    const enabled=action==="register"?true:action==="preferences"?body.enabled:false;
    if(typeof enabled!=="boolean"||(action==="register"&&(!validKeys(p,a)||(expiry!==null&&(!Number.isSafeInteger(expiry)||expiry<=Date.now())))))return reply({ok:false,error:"invalid_subscription"},400);
    const verified=await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},key,b64(signature),new TextEncoder().encode(canonical(installationId,nonce,action,endpoint,p,a,expiry,enabled)));
    if(!verified)return reply({ok:false,error:"invalid_signature"},403);
    const result=await rpc("guest_push_apply",{p_installation:installationId,p_key:fingerprint,p_nonce:nonce,p_action:action,p_endpoint:endpoint,p_p256dh:p,p_auth:a,p_expiration:expiry,p_enabled:enabled});
    return result==="ok"?reply({ok:true,enabled}):reply({ok:false,error:result},409);
  } catch(error) { return reply({ok:false,error:error instanceof Error&&error.message==="backend_error"?"backend_unavailable":"invalid_request"},error instanceof Error&&error.message==="backend_error"?503:400); }
});
