import {PilotError,isAdmin,isAccount,GATEWAYS,createSignerRecord,sealApi,loadApi,loadSigner,probeDemo,newBudget} from "./core.mjs";

const response=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","X-Frame-Options":"DENY","Content-Security-Policy":"default-src 'none'"}});
const routes=new Set(["/setup/public-key","/setup/configure","/setup/reset","/probe"]);
const failure=e=>e instanceof PilotError?response({ok:false,code:e.code},e.status):response({ok:false,code:"PILOT_INTERNAL"},500);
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
   if(request.method==="GET"&&u.pathname==="/health")return response({ok:true,mode:"isolated-demo-preflight",tradeEnabled:false});
   // No order or generic proxy route. No browser cross-origin credentials.
   if(request.method!=="POST"||!routes.has(u.pathname))return response({ok:false,code:"ROUTE_DENIED"},404);
   if(request.headers.has("origin")||!(await isAdmin(request.headers.get("authorization"),env.PILOT_ADMIN_TOKEN)))return response({ok:false,code:"UNAUTHORIZED"},401);
   if(!isAccount(env.DEMO_ACCOUNT_ID)||!env.PILOT_MASTER_KEY)return response({ok:false,code:"PILOT_NOT_CONFIGURED"},503);
   return await env.PILOT.get(env.PILOT.idFromName("private-single-demo-v1")).fetch(request);
  }catch(e){return failure(e)}
 }
};
export class DemoPilot {
 constructor(state,env){this.state=state;this.env=env;this.queue=Promise.resolve()}
 fetch(request){
  const task=this.queue.then(()=>this.handle(request));
  this.queue=task.catch(()=>{});
  return task.catch(failure);
 }
 async handle(request){
  const {env,state}=this,u=new URL(request.url);
  if(u.protocol!=="https:"||u.search||!routes.has(u.pathname)||request.method!=="POST"||request.headers.has("origin")||!(await isAdmin(request.headers.get("authorization"),env.PILOT_ADMIN_TOKEN)))throw new PilotError("UNAUTHORIZED",401);
  const account=env.DEMO_ACCOUNT_ID,master=env.PILOT_MASTER_KEY;
  if(!isAccount(account)||!master)throw new PilotError("PILOT_NOT_CONFIGURED",503);
  const storage=state.storage;
  let record=await storage.get("pilot");
  if(record&&record.account!==account)throw new PilotError("PILOT_ACCOUNT_CHANGED",403);
  if(u.pathname==="/setup/public-key"){
   if(!record){const created=await createSignerRecord(master,account);record={account,publicKey:created.publicKey,signer:created.encrypted,api:null,gateway:null};await storage.put("pilot",record)}
   return response({ok:true,publicKey:record.publicKey,configured:!!record.api,tradeEnabled:false,maskedAccount:"••••"+account.slice(-4)});
  }
  if(u.pathname==="/setup/reset"){
   const input=await bodyJson(request);
   if(Object.keys(input).sort().join(",")!=="account,confirm"||input.account!==account||input.confirm!=="CLEAR_LOCAL_PILOT_ONLY")throw new PilotError("RESET_CONFIRMATION_REQUIRED");
   await storage.delete("pilot");await storage.delete("rateBudget");await storage.delete("lastProbe");await storage.delete("authBlocked");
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
  const last=Number(await storage.get("lastProbe")??0),now=Date.now();
  if(!Number.isFinite(last)||now-last<60_000)throw new PilotError("PROBE_COOLDOWN",429);
  if(await storage.get("authBlocked"))throw new PilotError("AUTH_BLOCKED",423);
  const budget=await storage.get("rateBudget")??newBudget();
  if(Date.now()<budget.blockedUntil)throw new PilotError("BROKER_COOLDOWN",429);
  await storage.put("lastProbe",now);
  const key=await loadSigner(master,account,record.signer),api=await loadApi(master,account,record.api);
  try{const result=await probeDemo({account,gateway:record.gateway,api,key,budget,persistBudget:next=>storage.put("rateBudget",next)});return response({ok:true,...result})}
  catch(e){if(e instanceof PilotError&&(/_AUTH_40[13]$/.test(e.code)||e.code==="ACCOUNT_NOT_DEMO"||e.code==="NOT_DEMO"||e.code.includes("MISMATCH")))await storage.put("authBlocked",true);throw e}
 }
}
