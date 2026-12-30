import {PilotError,isAccount,validatedAccessPoint,checkIdentity,checkRate,signedDemoOpenHeaders,signedDemoCloseHeaders,signedGetHeaders,limitedJson,retryDelayMs} from "./core.mjs";
const fail=(code,status=502)=>{throw new PilotError(code,status)};
export function demoTransport({account,identity,accessPoint,api,key,budget,persistBudget,fetcher=fetch,now=Date.now,timeoutMs=12000,beforeDispatch=()=>{}}){
 if(!isAccount(account)||identity?.account!==account||identity.isDemo!==true||typeof identity.stream!=="string"||!identity.stream||!Number.isFinite(identity.checkedAt)||now()-identity.checkedAt>60000||identity.checkedAt>now())fail("DEMO_VERIFICATION_REQUIRED",403);
 const origin=validatedAccessPoint(accessPoint),base="/v1/trading/accounts/"+account;
 async function call(path,method,body,idempotencyKey,operationId=null,positionId=null){
  let started=false,controller,timer;
  try{
  if(now()-identity.checkedAt>60000||identity.checkedAt>now())fail("DEMO_VERIFICATION_REQUIRED",403);
  if(!budget||now()<budget.blockedUntil||!Array.isArray(budget.hits)||!budget.limits)fail("BROKER_COOLDOWN",429);
  const t=now();budget.hits=budget.hits.filter(h=>t-h.at<600000);
  const rateKey=checkRate(budget.limits,path,account,budget.hits,t,method,operationId,positionId);
  budget.hits.push({at:t,path,rateKey});await persistBudget(budget);
  controller=new AbortController();timer=setTimeout(()=>controller.abort(),timeoutMs);
   const headers=method==="POST"?await signedDemoOpenHeaders(api,key,account,body,idempotencyKey,now()):method==="DELETE"?await signedDemoCloseHeaders(api,key,account,positionId,idempotencyKey,now()):await signedGetHeaders(api,key,path,now());
   if(method!=="GET")await beforeDispatch();
   started=true;
   const response=await fetcher(origin+path,{method,headers,body:method==="POST"?body:undefined,redirect:"manual",signal:controller.signal});
   if(response.status===401||response.status===403)fail("TRADE_AUTH_"+response.status);
   if(response.status===429){let data;try{data=await limitedJson(response)}catch{}budget.blockedUntil=Math.min(Number.MAX_SAFE_INTEGER,now()+retryDelayMs(response.headers.get("Retry-After"),data,now()));await persistBudget(budget);fail("TRADE_RATE_LIMIT",429)}
   if(response.status!==(method!=="GET"?202:200))fail("TRADE_HTTP_"+response.status);
   const data=await limitedJson(response);checkIdentity(data,account,identity.stream);return {...data,httpStatus:response.status};
  }catch(e){
   if(!started&&method!=="GET"){
    const local=new PilotError(e instanceof PilotError?e.code:"LOCAL_PREFLIGHT_FAILED",409);local.noDispatch=true;throw local;
   }
   if(e instanceof PilotError)throw e;fail(controller?.signal.aborted?"TRADE_TIMEOUT":"TRADE_NETWORK");
  }finally{clearTimeout(timer)}
 }
 return Object.freeze({
  open(body,idempotencyKey){
   if(!body||body.instrument!=="XAUUSD"||!["buy","sell"].includes(body.side)||body.volume!=="0.01"||Object.keys(body).sort().join(",")!=="instrument,side,volume")fail("ORDER_BODY_DENIED",403);
   return call(base+"/positions","POST",JSON.stringify({instrument:"XAUUSD",side:body.side,volume:body.volume}),idempotencyKey);
  },
  close(positionId,idempotencyKey){if(!isAccount(positionId))fail("POSITION_ID_INVALID",400);return call(base+"/positions/"+positionId,"DELETE",null,idempotencyKey,null,positionId)},
  status(operationId){if(!isAccount(operationId))fail("OPERATION_ID_INVALID",400);return call(base+"/operations/"+operationId,"GET",null,null,operationId)}
 });
}
