const enc = new TextEncoder();
const dec = new TextDecoder();
const apiRe = /^exnsk-[a-zA-Z0-9_-]{8,120}$/;
const hostRe = /^ap-[a-z0-9-]{1,90}\.exness(?:-api)?\.com$/;
export const GATEWAYS = Object.freeze(["https://api.exness.com","https://api.exness-api.com"]);
export class PilotError extends Error {
  constructor(code,status=400,retryAfterMs=null){super(code);this.code=code;this.status=status;if(Number.isFinite(retryAfterMs)&&retryAfterMs>=0)this.retryAfterMs=Math.ceil(retryAfterMs);}
}
const fail=(code,status)=>{throw new PilotError(code,status)};
export const isAccount=s=>typeof s==="string"&&/^[1-9][0-9]{0,19}$/.test(s)&&BigInt(s)<=18446744073709551615n;
export const exactPositionId=v=>typeof v==="string"&&isAccount(v)?v:Number.isSafeInteger(v)&&v>0&&isAccount(String(v))?String(v):null;
export function closeExposure(p){if(p?.id!=null&&p?.position_id!=null&&(!exactPositionId(p.id)||!exactPositionId(p.position_id)||exactPositionId(p.id)!==exactPositionId(p.position_id)))return null;const id=exactPositionId(p?.id??p?.position_id);if(!id||p.instrument!=="XAUUSD"||p.state!=="open"||!["buy","sell"].includes(p.direction)||typeof p.volume!=="string"||!/^0\.010*$/.test(p.volume))return null;return {id,instrument:"XAUUSD",direction:p.direction,volume:"0.01",state:"open"};}
export const sameAccount=(expected,value)=>typeof value==="string"?value===expected:Number.isSafeInteger(value)&&String(value)===expected;
export function b64(bytes){let s="";for(const b of new Uint8Array(bytes))s+=String.fromCharCode(b);return btoa(s)}
export function from64(s){if(typeof s!=="string"||!/^([A-Za-z0-9+/]{4})*([A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(s))fail("BAD_ENCODING");return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
export const b64url=bytes=>b64(bytes).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
async function digest(bytes){return new Uint8Array(await crypto.subtle.digest("SHA-256",bytes))}
export async function isAdmin(header, admin){
  if(typeof admin!=="string"||admin.length<32||admin.length>256||typeof header!=="string"||!header.startsWith("Bearer ")||header.length>300)return false;
  const a=await digest(enc.encode(header.slice(7))),b=await digest(enc.encode(admin));
  let equal=0;for(let i=0;i<a.length;i++)equal|=a[i]^b[i];return equal===0;
}
export async function aesKey(master){
 const raw=from64(master);if(raw.length!==32)fail("MASTER_KEY_INVALID",503);
 try{return await crypto.subtle.importKey("raw",raw,"AES-GCM",false,["encrypt","decrypt"])}finally{raw.fill(0)}
}
function aad(account,kind){if(!isAccount(account)||!["signer","api","trade-signer","trade-api"].includes(kind))fail("INVALID_BINDING");return enc.encode("amy-exness-demo-v1:"+account+":"+kind)}
export async function seal(master,account,kind,plaintext){
 const key=await aesKey(master),iv=crypto.getRandomValues(new Uint8Array(12));
 const cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad(account,kind)},key,plaintext);
 return {v:1,iv:b64(iv),cipher:b64(cipher)};
}
export async function unseal(master,account,kind,envelope){
 if(envelope?.v!==1)fail("ENVELOPE_INVALID",503);
 try{return new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:from64(envelope.iv),additionalData:aad(account,kind)},await aesKey(master),from64(envelope.cipher)))}catch{fail("ENVELOPE_INVALID",503)}
}
export async function createSignerRecord(master,account,kind="signer"){
 const pair=await crypto.subtle.generateKey({name:"Ed25519"},true,["sign","verify"]);
 const raw=new Uint8Array(await crypto.subtle.exportKey("pkcs8",pair.privateKey));
 try{
   const publicKey=b64(await crypto.subtle.exportKey("spki",pair.publicKey));
   const record=await seal(master,account,kind,raw);
   return {publicKey,encrypted:record};
 }finally{raw.fill(0)}
}
export async function loadSigner(master,account,encrypted,kind="signer"){
 const raw=await unseal(master,account,kind,encrypted);
 try{return await crypto.subtle.importKey("pkcs8",raw,{name:"Ed25519"},false,["sign"])}finally{raw.fill(0)}
}
export async function sealApi(master,account,api,kind="api"){if(typeof api!=="string"||!apiRe.test(api))fail("API_ID_INVALID");const raw=enc.encode(api);try{return await seal(master,account,kind,raw)}finally{raw.fill(0)}}
export async function loadApi(master,account,encrypted,kind="api"){const raw=await unseal(master,account,kind,encrypted);try{const value=dec.decode(raw);if(!apiRe.test(value))fail("API_ID_INVALID",503);return value}finally{raw.fill(0)}}
export async function signedGetHeaders(api,key,path,timestamp=Date.now()){
 if(typeof api!=="string"||!apiRe.test(api)||!/^\/[!-~]+$/.test(path)||path.includes("#")||!Number.isSafeInteger(timestamp)||timestamp<=0)fail("SIGN_INPUT_INVALID");
 const payload=enc.encode(JSON.stringify({api_key:api,idempotency_key:"",timestamp,sign_version:1,method:"GET",path,body_hash:b64url(await digest(new Uint8Array()))}));
 return {"EXN-API-KEY":api,"EXN-IDEMPOTENCY-KEY":"","EXN-TIMESTAMP":String(timestamp),"EXN-SIGN-VERSION":"1","EXN-DATA":b64url(payload),"EXN-SIGN":b64url(await crypto.subtle.sign("Ed25519",key,payload)),"Accept":"application/json","User-Agent":"AmyFXDemoPilot/1"};
}
export function validatedAccessPoint(value){
 if(typeof value!=="string")fail("ACCESS_POINT_INVALID",502);
 let u;try{u=new URL(value)}catch{fail("ACCESS_POINT_INVALID",502)}
 if(u.protocol!=="https:"||u.port||u.username||u.password||u.pathname!=="/"||u.search||u.hash||!hostRe.test(u.hostname))fail("ACCESS_POINT_INVALID",502);
 return u.origin;
}
export function checkIdentity(value,account,stream=null){
 const stack=[{v:value,depth:0}];let nodes=0;
 while(stack.length){
  const {v,depth}=stack.pop();
  if(++nodes>25_000||depth>24)fail("RESPONSE_TOO_COMPLEX",502);
  if(Array.isArray(v)){for(const child of v)if(child&&typeof child==="object")stack.push({v:child,depth:depth+1});continue}
  if(!v||typeof v!=="object")continue;
  for(const [k,child] of Object.entries(v)){
   if(++nodes>25_000)fail("RESPONSE_TOO_COMPLEX",502);
   if(["account_id","accountId"].includes(k)&&!sameAccount(account,child))fail("ACCOUNT_MISMATCH",502);
   if(["is_demo","isDemo"].includes(k)&&child!==true)fail("NOT_DEMO",502);
   if(["stream_id","streamId"].includes(k)&&stream!==null&&child!==stream)fail("STREAM_MISMATCH",502);
   if(child&&typeof child==="object")stack.push({v:child,depth:depth+1});
  }
 }
}
const pathFor=(account,suffix)=>"/v1/configuration/accounts/"+account+"/"+suffix;
export function getPaths(account){
 if(!isAccount(account))fail("ACCOUNT_INVALID");
 return Object.freeze({discovery:"/v1/trading/access-point?account_id="+account,account:pathFor(account,"account"),limits:pathFor(account,"limits"),instruments:pathFor(account,"instruments"),conditions:pathFor(account,"instruments/XAUUSD/conditions"),snapshot:"/v1/trading/accounts/"+account+"/snapshot"});
}
const rateWindow=rule=>{
 if(!Number.isSafeInteger(rule?.limit)||rule.limit<1||typeof rule.window_seconds!=="number"||!Number.isFinite(rule.window_seconds)||rule.window_seconds<=0||rule.window_seconds>600)fail("LIMITS_INVALID",502);
 return rule.window_seconds*1000;
};
export function checkRate(limits,path,account,hits,now,method="GET",operationId=null,positionId=null){
 const global=limits?.rest?.global_account_rate,methods=limits?.rest?.methods;
 if(!Array.isArray(methods)||!global)fail("LIMITS_INVALID",502);
 const matching=methods.filter(x=>x?.http_method===method&&typeof x.path==="string"&&x.path.replace("{account_id}",account).replace("{instrument}","XAUUSD").replace("{operation_id}",operationId??"{operation_id}").replace("{position_id}",positionId??"{position_id}")===path);
 if(matching.length!==1||typeof matching[0].api_operation_id!=="string"||!matching[0].api_operation_id)fail("LIMITS_INVALID",502);
 const m=matching[0];
 for(const [rule,scope] of [[global,null],[m.rate_limit,path]]){
  const window=rateWindow(rule);
  if(hits.filter(x=>now-x.at<window&&(scope===null||x.rateKey===m.api_operation_id||scope===x.path)).length>=rule.limit)fail("LOCAL_RATE_LIMIT",429);
 }
 return m.api_operation_id;
}
export const newBudget=()=>({limits:null,hits:[],blockedUntil:0});
export function retryDelayMs(header,body,now){
 const candidates=[60_000];
 if(typeof header==="string"&&header.trim()){
  const v=Number(header);if(/^\d+$/.test(header.trim())&&Number.isFinite(v))candidates.push(v*1000);
  else{const date=Date.parse(header);if(Number.isFinite(date))candidates.push(date-now)}
 }
 if(typeof body?.retry_after==="number"&&Number.isFinite(body.retry_after)&&body.retry_after>=0)candidates.push(body.retry_after*1000);
 return Math.max(...candidates);
}
export async function limitedJson(response){
 if(!/^application\/json(?:\s*;|$)/i.test(response.headers.get("content-type")??""))fail("BAD_RESPONSE",502);
 if(!response.body)fail("BAD_RESPONSE",502);
 const reader=response.body.getReader(),chunks=[];let total=0;
 try{for(;;){const r=await reader.read();if(r.done)break;total+=r.value.byteLength;if(total>512_000)fail("RESPONSE_TOO_LARGE",502);chunks.push(r.value)}}finally{await reader.cancel().catch(()=>{})}
 const bytes=new Uint8Array(total);let off=0;for(const c of chunks){bytes.set(c,off);off+=c.byteLength}
 try{const data=JSON.parse(dec.decode(bytes));if(!data||Array.isArray(data)||typeof data!=="object")fail("BAD_RESPONSE",502);return data}catch{fail("BAD_RESPONSE",502)}
}
export async function probeDemo({account,gateway,api,key,fetcher=fetch,now=Date.now,budget=newBudget(),persistBudget=async()=>{},timeoutMs=12_000,onVerified=async()=>{}}){
 if(!isAccount(account)||!GATEWAYS.includes(gateway)||!Number.isSafeInteger(timeoutMs)||timeoutMs<1||timeoutMs>12_000)fail("SETUP_INVALID");
 const paths=getPaths(account);let accessPoint=null,stream=null,verified=false;
 if(!Array.isArray(budget.hits)||!Number.isFinite(budget.blockedUntil))fail("RATE_STATE_INVALID",503);
 if(now()<budget.blockedUntil)fail("BROKER_COOLDOWN",429);
 async function get(stage,path,origin){
  const allowed=stage==="discovery"?origin===gateway&&path===paths.discovery:origin===accessPoint&&path===paths[stage]&&(stage==="account"||verified);
  if(!allowed)fail("ENDPOINT_DENIED",403);
  if(stage!=="discovery"){
   const t=now();budget.hits=budget.hits.filter(h=>t-h.at<600_000);
   let rateKey=null;if(budget.limits)rateKey=checkRate(budget.limits,path,account,budget.hits,t);
   else if(!["account","limits"].includes(stage))fail("LIMITS_REQUIRED",502);
   // Charge all access-point GETs, including bootstrap account/limits, even if the broker rejects them.
   budget.hits.push({at:t,path,rateKey});await persistBudget(budget);
  }
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeoutMs);
  try{
   const headers=await signedGetHeaders(api,key,path,now());
   const response=await fetcher(origin+path,{method:"GET",headers,redirect:"manual",signal:controller.signal});
   if(response.status===401||response.status===403)fail(stage.toUpperCase()+"_AUTH_"+response.status,502);
   if(response.status===429){
    let details=null;try{details=await limitedJson(response)}catch{}
    budget.blockedUntil=Math.min(Number.MAX_SAFE_INTEGER,now()+retryDelayMs(response.headers.get("Retry-After"),details,now()));
    await persistBudget(budget);fail(stage.toUpperCase()+"_BROKER_429",429);
   }
   if(response.status!==200)fail(stage.toUpperCase()+"_HTTP_"+(Number.isInteger(response.status)&&response.status>=100&&response.status<=599?response.status:"UNKNOWN"),502);
   return await limitedJson(response);
  }catch(e){if(e instanceof PilotError)throw e;fail(stage.toUpperCase()+(controller.signal.aborted?"_TIMEOUT":"_NETWORK"),502)}finally{clearTimeout(timer)}
 }
 const discovery=await get("discovery",paths.discovery,gateway);
 if(!sameAccount(account,discovery.account_id))fail("DISCOVERY_ACCOUNT_MISMATCH",502);
 checkIdentity(discovery,account);accessPoint=validatedAccessPoint(discovery.access_point);
 const details=await get("account",paths.account,accessPoint);
 if(!sameAccount(account,details.account_id)||details.is_demo!==true||typeof details.stream_id!=="string"||!details.stream_id.trim()||details.stream_id==="null")fail("ACCOUNT_NOT_DEMO",502);
 stream=details.stream_id;checkIdentity(details,account,stream);checkIdentity(discovery,account,stream);
 const currency=details.settings?.currency;if(typeof currency!=="string"||!/^\p{Lu}{3}$/u.test(currency)||!/^[A-Z]{3}$/.test(currency))fail("CURRENCY_INVALID",502);
 verified=true;
 const l=await get("limits",paths.limits,accessPoint);checkIdentity(l,account,stream);if(!l.limits?.rest)fail("LIMITS_INVALID",502);rateWindow(l.limits.rest.global_account_rate);budget.limits={rest:l.limits.rest};await persistBudget(budget);
 const ins=await get("instruments",paths.instruments,accessPoint);checkIdentity(ins,account,stream);if(!Array.isArray(ins.instruments)||!ins.instruments.includes("XAUUSD"))fail("INSTRUMENT_UNAVAILABLE",502);
 const conditions=await get("conditions",paths.conditions,accessPoint);checkIdentity(conditions,account,stream);if(conditions.instrument!=="XAUUSD")fail("INSTRUMENT_MISMATCH",502);
 const snapshot=await get("snapshot",paths.snapshot,accessPoint);checkIdentity(snapshot,account,stream);
 const state=snapshot.account_state;
 function decimal(v){if(typeof v!=="string"||!/^-?\d+(?:\.\d+)?$/.test(v))fail("SNAPSHOT_INVALID",502);return v}
 for(const name of ["positions","orders"])if(Object.hasOwn(snapshot,name)&&!Array.isArray(snapshot[name]))fail("SNAPSHOT_INVALID",502);
 await onVerified({accessPoint,stream,openPositions:Array.isArray(snapshot.positions)?snapshot.positions.map(p=>({id:exactPositionId(p?.position_id)&&(p?.id==null||exactPositionId(p.id)===exactPositionId(p.position_id))?exactPositionId(p.position_id):null,instrument:p?.instrument,direction:p?.direction,volume:p?.volume,state:p?.state})):null,accountType:typeof details.account_type==="string"?details.account_type:null,conditions,limits:l.limits,settings:{account_status:details.settings?.account_status,trade_mode:details.settings?.trade_mode,execution_mode:details.settings?.execution_mode,currency,leverage:details.settings?.leverage},state:{balance:decimal(state?.balance),equity:decimal(state?.equity),used_margin:decimal(state?.used_margin)}});
 return {mode:"demo-read-only-preflight",isDemo:true,maskedAccount:"••••"+account.slice(-4),currency,balance:decimal(state?.balance),equity:decimal(state?.equity),usedMargin:decimal(state?.used_margin),positions:snapshot.positions?.length??null,orders:snapshot.orders?.length??null,tradeEnabled:false,quoteVerified:false,checkedAt:new Date(now()).toISOString()};
}

export async function signedDemoOpenHeaders(api,key,account,body,idempotencyKey,timestamp=Date.now()){
 if(!isAccount(account)||typeof api!=="string"||!apiRe.test(api)||typeof idempotencyKey!=="string"||!/^[-_A-Za-z0-9]{32}$/.test(idempotencyKey)||!Number.isSafeInteger(timestamp)||timestamp<=0||typeof body!=="string")fail("SIGN_INPUT_INVALID");
 let v;try{v=JSON.parse(body)}catch{fail("SIGN_INPUT_INVALID")}
 if(Object.keys(v).join(",")!=="instrument,side,volume"||v.instrument!=="XAUUSD"||!["buy","sell"].includes(v.side)||v.volume!=="0.01"||JSON.stringify(v)!==body)fail("ORDER_BODY_DENIED",403);
 const path="/v1/trading/accounts/"+account+"/positions";
 const payload=enc.encode(JSON.stringify({api_key:api,idempotency_key:idempotencyKey,timestamp,sign_version:1,method:"POST",path,body_hash:b64url(await digest(enc.encode(body)))}));
 return {"EXN-API-KEY":api,"EXN-IDEMPOTENCY-KEY":idempotencyKey,"EXN-TIMESTAMP":String(timestamp),"EXN-SIGN-VERSION":"1","EXN-DATA":b64url(payload),"EXN-SIGN":b64url(await crypto.subtle.sign("Ed25519",key,payload)),"Accept":"application/json","Content-Type":"application/json","User-Agent":"AmyFXDemoPilot/3"};
}

export async function signedDemoCloseHeaders(api,key,account,positionId,idempotencyKey,timestamp=Date.now()){
 if(!isAccount(account)||!isAccount(positionId)||typeof api!=="string"||!apiRe.test(api)||typeof idempotencyKey!=="string"||!/^[-_A-Za-z0-9]{32}$/.test(idempotencyKey)||!Number.isSafeInteger(timestamp)||timestamp<=0)fail("SIGN_INPUT_INVALID");
 const path="/v1/trading/accounts/"+account+"/positions/"+positionId;
 const payload=enc.encode(JSON.stringify({api_key:api,idempotency_key:idempotencyKey,timestamp,sign_version:1,method:"DELETE",path,body_hash:b64url(await digest(new Uint8Array()))}));
 return {"EXN-API-KEY":api,"EXN-IDEMPOTENCY-KEY":idempotencyKey,"EXN-TIMESTAMP":String(timestamp),"EXN-SIGN-VERSION":"1","EXN-DATA":b64url(payload),"EXN-SIGN":b64url(await crypto.subtle.sign("Ed25519",key,payload)),"Accept":"application/json","User-Agent":"AmyFXDemoPilot/3"};
}
