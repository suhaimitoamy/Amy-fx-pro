import {PilotError,isAdmin,isAccount,GATEWAYS,createSignerRecord,sealApi,loadApi,loadSigner,probeDemo,newBudget} from "./core.mjs";

import {TradeController,tradeAdminRoutes,tradeDeviceRoutes} from "./trade-controller.mjs";
import {terminalRoutes,readTerminal} from './terminal-data.mjs';
import {readQuote} from "./quotes.mjs";
import {adminPage} from "./admin.mjs";
import {issuePair,pairDevice,issueChallenge,deviceOverview,freshVerified,verifyDevice,storedOverview} from "./device.mjs";

const response=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY","Content-Security-Policy":"default-src 'none'"}});
const routes=new Set(["/setup/public-key","/setup/configure","/setup/reset","/setup/pair","/setup/unpair","/setup/recover","/probe","/probe/quote",...tradeAdminRoutes]);
const deviceRoutes=new Set(["/device/pair","/device/challenge","/demo/overview","/demo/quote",...terminalRoutes,...tradeDeviceRoutes]);
const sameOrigin=(request,u)=>routes.has(u.pathname)?request.headers.get("origin")===u.origin:(!request.headers.has("origin")||request.headers.get("origin")===u.origin);
const incoming=new Map();
function admit(request,now=Date.now()){
 const ip=request.headers.get("CF-Connecting-IP");if(!ip)return true;const prior=incoming.get(ip);
 if(prior&&now-prior.start<60000){if(prior.count>=30)return false;prior.count++;return true}
 if(incoming.size>=1000){for(const [key,value] of incoming)if(now-value.start>=60000)incoming.delete(key);if(incoming.size>=1000)return false}
 incoming.set(ip,{start:now,count:1});return true;
}
const identityConflict=e=>e instanceof PilotError&&["ACCOUNT_NOT_DEMO","NOT_DEMO","ACCOUNT_MISMATCH","DISCOVERY_ACCOUNT_MISMATCH","STREAM_MISMATCH"].includes(e.code);
const authFailure=e=>e instanceof PilotError&&/_AUTH_40[13]$/.test(e.code);
const failure=e=>e instanceof PilotError?response({ok:false,code:e.code,...(e.status===429&&Number.isFinite(e.retryAfterMs)?{retryAfterMs:e.retryAfterMs}:{})},e.status):response({ok:false,code:"PILOT_INTERNAL"},500);
async function bodyJson(request){
 if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type")??""))throw new PilotError("JSON_REQUIRED",415);
 const reader=request.body?.getReader();if(!reader)throw new PilotError("BODY_REQUIRED");
 let parts=[],length=0;
 try{for(;;){const r=await reader.read();if(r.done)break;length+=r.value.byteLength;if(length>2048)throw new PilotError("BODY_TOO_LARGE",413);parts.push(r.value)}}finally{await reader.cancel().catch(()=>{})}
 const bytes=new Uint8Array(length);let at=0;for(const p of parts){bytes.set(p,at);at+=p.byteLength}
 try{const data=JSON.parse(new TextDecoder().decode(bytes));if(!data||Array.isArray(data)||typeof data!=="object")throw new Error();return data}catch{throw new PilotError("JSON_INVALID")}finally{bytes.fill(0)}
}
export default {
 async fetch(request,env){
  try{
   const u=new URL(request.url);
   if(u.search||u.protocol!=="https:")return response({ok:false,code:"ROUTE_DENIED"},403);
   if(request.method==="GET"&&u.pathname==="/health")return response({ok:true,mode:"isolated-demo-preflight",revision:"manual-demo-v3",tradeEnabled:false});
   if(request.method==="GET"&&["/admin","/admin.js"].includes(u.pathname))return adminPage(u.pathname);
   // No order or generic proxy route. No cross-origin credentials.
   if(request.method!=="POST"||(!routes.has(u.pathname)&&!deviceRoutes.has(u.pathname)))return response({ok:false,code:"ROUTE_DENIED"},404);
   if(!admit(request))return response({ok:false,code:"REQUEST_LIMIT"},429);
   if(!sameOrigin(request,u)||(routes.has(u.pathname)&&!(await isAdmin(request.headers.get("authorization"),env.PILOT_ADMIN_TOKEN))))return response({ok:false,code:"UNAUTHORIZED"},401);
   if(routes.has(u.pathname)&&!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type")??""))return response({ok:false,code:"JSON_REQUIRED"},415);
   const length=Number(request.headers.get("Content-Length")||0);if(!Number.isFinite(length)||length<0||length>2048)return response({ok:false,code:"BODY_TOO_LARGE"},413);
   if(!isAccount(env.DEMO_ACCOUNT_ID)||!env.PILOT_MASTER_KEY)return response({ok:false,code:"PILOT_NOT_CONFIGURED"},503);
   return await env.PILOT.get(env.PILOT.idFromName("private-single-demo-v1")).fetch(request);
  }catch(e){return failure(e)}
 }
};
export class DemoPilot {
 constructor(state,env){this.state=state;this.env=env;this.queue=Promise.resolve();this.queued=0;this.trade=new TradeController(state.storage,env)}
 fetch(request){
  if(this.queued>=8)return Promise.resolve(response({ok:false,code:"BUSY"},429));
  this.queued++;const task=this.queue.then(()=>this.handle(request)).finally(()=>this.queued--);
  this.queue=task.catch(()=>{});
  return task.catch(failure);
 }
 async handle(request){
  const {env,state}=this,u=new URL(request.url);
  if(u.protocol!=="https:"||u.search||(!routes.has(u.pathname)&&!deviceRoutes.has(u.pathname))||request.method!=="POST"||!sameOrigin(request,u)||(routes.has(u.pathname)&&!(await isAdmin(request.headers.get("authorization"),env.PILOT_ADMIN_TOKEN))))throw new PilotError("UNAUTHORIZED",401);
  if(routes.has(u.pathname)&&!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type")??""))throw new PilotError("JSON_REQUIRED",415);
  const account=env.DEMO_ACCOUNT_ID,master=env.PILOT_MASTER_KEY;
  if(!isAccount(account)||!master)throw new PilotError("PILOT_NOT_CONFIGURED",503);
  const storage=state.storage;
  let record=await storage.get("pilot");
  if(record&&record.account!==account)throw new PilotError("PILOT_ACCOUNT_CHANGED",403);
  let cachedOverview=null;
  if(tradeAdminRoutes.has(u.pathname))return response(await this.trade.admin(u.pathname,await bodyJson(request)));
  if(terminalRoutes.has(u.pathname)){
   const device=await verifyDevice(storage,await bodyJson(request),account,u.pathname);if(!device.payload)throw new PilotError("V3_REQUIRED",400);
   try{return response(await readTerminal(storage,env,u.pathname,device))}catch(e){
    if(identityConflict(e)){await this.trade.block(e)}else if(authFailure(e)){await storage.put({authRetryAfter:Date.now()+60000,tradeEnabled:false});this.trade.closeFeed();for(const k of ["verified","quote","brokerDetails"])await storage.delete(k)}throw e;
   }
  }
  if(tradeDeviceRoutes.has(u.pathname)){const device=await verifyDevice(storage,await bodyJson(request),account,u.pathname);if(!device.payload)throw new PilotError("V3_REQUIRED",400);return response(await this.trade.handle(u.pathname,device));}
  if(u.pathname==="/device/pair")return response({ok:true,...await pairDevice(storage,await bodyJson(request),account)});
  if(u.pathname==="/device/challenge")return response({ok:true,...await issueChallenge(storage,await bodyJson(request),account)});
  if(u.pathname==="/demo/overview"){
   await verifyDevice(storage,await bodyJson(request),account,u.pathname);
   cachedOverview=await storedOverview(storage);
   if(!cachedOverview.stale)return response({ok:true,...cachedOverview});
  }
  if(u.pathname==="/demo/quote")await verifyDevice(storage,await bodyJson(request),account,u.pathname);
  if(u.pathname==="/setup/pair")return response({ok:true,...await issuePair(storage,account)});
  if(u.pathname==="/setup/unpair"){
   const intent=await storage.get("intent");if(intent&&!["CONFIRMED","REJECTED","FAILED","EXPIRED","CANCELLED"].includes(intent.status))throw new PilotError("UNRESOLVED_INTENT",409);
   await storage.put("tradeEnabled",false);this.trade.closeFeed();
   const input=await bodyJson(request);
   if(Object.keys(input).join(",")!=="confirm"||input.confirm!=="REMOVE_DEVICE_ONLY")throw new PilotError("UNPAIR_CONFIRMATION_REQUIRED");
   for(const k of ["device","pair","challenge"])await storage.delete(k);return response({ok:true,unpaired:true});
  }
  if(u.pathname==="/setup/recover"){
   const intent=await storage.get("intent");if(intent&&!["CONFIRMED","REJECTED","FAILED","EXPIRED","CANCELLED"].includes(intent.status))throw new PilotError("UNRESOLVED_INTENT",409);
   const input=await bodyJson(request);
   if(Object.keys(input).sort().join(",")!=="account,confirm"||input.account!==account||input.confirm!=="OLD_BROKER_KEY_RETIRED")throw new PilotError("RECOVERY_CONFIRMATION_REQUIRED");
   if(!await storage.get("authBlocked"))throw new PilotError("NOT_LOCKED",409);
   await storage.put("tradeEnabled",false);this.trade.closeFeed();for(const k of ["pilot","verified","verifiedIdentity","brokerDetails","quote","device","pair","challenge","tradeVerified","tradeDetails"])await storage.delete(k);
   await storage.delete("authBlocked");return response({ok:true,recovered:true,brokerKeyRevoked:false});
  }
  if(u.pathname==="/setup/public-key"){
   if(!record){const created=await createSignerRecord(master,account);record={account,publicKey:created.publicKey,signer:created.encrypted,api:null,gateway:null};await storage.put("pilot",record)}
   return response({ok:true,publicKey:record.publicKey,configured:!!record.api,tradeEnabled:false,maskedAccount:"••••"+account.slice(-4)});
  }
  if(u.pathname==="/setup/reset"){
   const intent=await storage.get("intent");if(intent&&!["CONFIRMED","REJECTED","FAILED","EXPIRED","CANCELLED"].includes(intent.status))throw new PilotError("UNRESOLVED_INTENT",409);
   const input=await bodyJson(request);
   if(Object.keys(input).sort().join(",")!=="account,confirm"||input.account!==account||input.confirm!=="CLEAR_LOCAL_PILOT_ONLY")throw new PilotError("RESET_CONFIRMATION_REQUIRED");
   if(await storage.get("authBlocked"))throw new PilotError("AUTH_BLOCKED",423);
   await storage.put("tradeEnabled",false);this.trade.closeFeed();for(const key of ["pilot","verified","verifiedIdentity","brokerDetails","quote","device","pair","challenge","tradeVerified","tradeDetails"])await storage.delete(key);
   return response({ok:true,reset:true,brokerKeyRevoked:false});
  }
  if(!record)throw new PilotError("GENERATE_FIRST",409);
  if(u.pathname==="/setup/configure"){
   if(record.api)throw new PilotError("ALREADY_CONFIGURED",409);
   const input=await bodyJson(request);
   if(Object.keys(input).sort().join(",")!=="account,apiId,gateway"||input.account!==account||!GATEWAYS.includes(input.gateway))throw new PilotError("SETUP_INVALID");
   const encrypted=await sealApi(master,account,input.apiId);
   record={...record,api:encrypted,gateway:input.gateway};await storage.put("pilot",record);
   return response({ok:true,configured:true,tradeEnabled:false});
  }
  if(!record.api)throw new PilotError("CONFIGURE_FIRST",409);
  if(u.pathname==="/probe/quote"||u.pathname==="/demo/quote"){
   if(await storage.get("authBlocked"))throw new PilotError("AUTH_BLOCKED",423);
   await freshVerified(storage,account);const details=await storage.get("brokerDetails");
   if(!details)throw new PilotError("VERIFY_FIRST",409);
   const cached=await storage.get("quote");const t=Date.parse(cached?.timestamp);if(cached?.isDemo===true&&Number.isFinite(t)&&t<=Date.now()+1000&&Date.now()-t<=5000)return response({ok:true,...cached,tradeEnabled:false});
   const key=await loadSigner(master,account,record.signer),api=await loadApi(master,account,record.api);
   try{
    const quote=await readQuote({account,api,key,accessPoint:details.accessPoint,stream:details.stream,limits:details.limits,beforeConnect:async cooldown=>{
     const budget=await storage.get("rateBudget")??newBudget();const now=Date.now(),until=await storage.get("wsBlockedUntil")??0;
     if(now<budget.blockedUntil||now<until)throw new PilotError("WS_COOLDOWN",429,Math.max(budget.blockedUntil,until)-now);
     await storage.put("wsBlockedUntil",now+cooldown);
    }});
    await storage.put("quote",quote);return response({ok:true,...quote,tradeEnabled:false});
   }catch(e){
    await storage.delete("quote");
    if(identityConflict(e)){await storage.put({authBlocked:true,tradeEnabled:false});this.trade.closeFeed();await storage.delete("verified");await storage.delete("brokerDetails")}else if(authFailure(e)){await storage.put("authRetryAfter",Date.now()+60000);await storage.delete("verified");await storage.delete("brokerDetails")}
    throw e;
   }
  }
  const last=Number(await storage.get("lastProbe")??0),now=Date.now();
  if(!Number.isFinite(last)||now-last<60_000){if(cachedOverview)return response({ok:true,...cachedOverview,refreshCode:"PROBE_COOLDOWN"});throw new PilotError("PROBE_COOLDOWN",429)}
  if(await storage.get("authBlocked"))throw new PilotError("AUTH_BLOCKED",423);
  const retryAfter=await storage.get("authRetryAfter")??0;
  if(retryAfter&&(u.pathname!=="/probe"||now<retryAfter))throw new PilotError("AUTH_RECHECK_ADMIN",423);
  const budget=await storage.get("rateBudget")??newBudget();
  if(Date.now()<budget.blockedUntil){if(cachedOverview)return response({ok:true,...cachedOverview,refreshCode:"BROKER_COOLDOWN"});throw new PilotError("BROKER_COOLDOWN",429,budget.blockedUntil-Date.now())}
  await storage.put("lastProbe",now);
  const key=await loadSigner(master,account,record.signer),api=await loadApi(master,account,record.api);
  try{let details;const result=await probeDemo({account,gateway:record.gateway,api,key,budget,persistBudget:next=>storage.put("rateBudget",next),onVerified:async value=>{details=value}});const previous=await storage.get("verifiedIdentity");if(previous&&(previous.account!==account||previous.stream!==details.stream))throw new PilotError("STREAM_MISMATCH",502);await storage.delete("quote");await storage.put({brokerDetails:details,verified:result,verifiedIdentity:{account,stream:details.stream}});await storage.delete("authRetryAfter");return response({ok:true,...result,stale:false})}
  catch(e){if(identityConflict(e)){await storage.put({authBlocked:true,tradeEnabled:false});this.trade.closeFeed();for(const k of ["verified","quote","brokerDetails"])await storage.delete(k);throw e}if(authFailure(e)){await storage.put("authRetryAfter",Date.now()+60000);for(const k of ["verified","quote","brokerDetails"])await storage.delete(k);throw e}if(cachedOverview&&e instanceof PilotError)return response({ok:true,...cachedOverview,stale:true,tradeEnabled:false,refreshCode:e.code});throw e}
 }
}
