import {PilotError,validatedAccessPoint,signedGetHeaders,checkIdentity,isAccount} from "./core.mjs";
const stop=(code,status=502)=>{throw new PilotError(code,status)};
function rate(rule){if(!Number.isSafeInteger(rule?.limit)||rule.limit<1||!Number.isFinite(rule.window_seconds)||rule.window_seconds<=0||rule.window_seconds>600)stop("WS_LIMITS_INVALID");return rule.window_seconds*1000}
export function wsCooldown(configuration,account,path){
 const w=configuration?.websocket,g=w?.global_account_limits,eps=w?.endpoints;
 if(!isAccount(account)||!g||!Array.isArray(eps)||!Number.isSafeInteger(g.max_active_connections)||g.max_active_connections<1)stop("WS_LIMITS_INVALID");
 const endpoints=eps.filter(e=>typeof e.path==="string"&&e.path.replace("{account_id}",account)===path);
 if(endpoints.length!==1)stop("WS_LIMITS_INVALID");
 const e=endpoints[0];return Math.max(60_000,...[g.connection_rate,g.inbound_message_rate,e.connection_rate,e.inbound_message_rate,e.subscription_operation_rate?.ticks].map(rate));
}
export function parseTick(event,account,stream,now=Date.now()){
 if(!event||typeof event!=="object"||Array.isArray(event))stop("TICK_INVALID");
 checkIdentity(event,account,stream);
 if(event.instrument!=="XAUUSD")return null;
 if(typeof event.bid!=="number"||typeof event.ask!=="number"||!Number.isFinite(event.bid)||!Number.isFinite(event.ask)||event.bid<=0||event.ask<event.bid)return null;
 const timestamp=typeof event.timestamp==="string"?Date.parse(event.timestamp):NaN;
 if(!Number.isFinite(timestamp)||timestamp>now+5000||now-timestamp>15000)return null;
 return {instrument:"XAUUSD",bid:event.bid,ask:event.ask,timestamp:new Date(timestamp).toISOString(),isDemo:true};
}
export async function readQuote({account,stream,accessPoint,limits,api,key,fetcher=fetch,now=Date.now,beforeConnect=async()=>{},timeoutMs=8000}){
 if(!isAccount(account)||typeof stream!=="string"||!stream.trim())stop("WS_IDENTITY_INVALID");
 const path="/v1/server-events/accounts/"+account+"/ws/ticks",origin=validatedAccessPoint(accessPoint);
 await beforeConnect(wsCooldown(limits,account,path));
 const h=await signedGetHeaders(api,key,path,now());h.Upgrade="websocket";h["Sec-WebSocket-Protocol"]="exness-ws-protocol";
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeoutMs);
 let ws;
 try{
  const r=await fetcher(origin+path,{headers:h,method:"GET",redirect:"manual",signal:controller.signal});
  if(r.status===401||r.status===403)stop("WS_AUTH_"+r.status);
  if(r.status===429)stop("WS_BROKER_429",429);
  if(r.status!==101||!r.webSocket||r.headers.get("Sec-WebSocket-Protocol")!=="exness-ws-protocol")stop("WS_UPGRADE_FAILED");
  ws=r.webSocket;ws.accept();const requestId="amy-pilot-ticks";
  return await new Promise((resolve,reject)=>{
   let subscribed=false,done=false;
   function finish(err,value){if(done)return;done=true;controller.signal.removeEventListener("abort",timeout);if(err)reject(err);else resolve(value)}
   function timeout(){finish(new PilotError("WS_TIMEOUT",502))}
   controller.signal.addEventListener("abort",timeout,{once:true});if(controller.signal.aborted)return timeout();
   ws.addEventListener("message",e=>{try{
    if(typeof e.data!=="string"||e.data.length>16384)stop("TICK_INVALID");
    const o=JSON.parse(e.data);checkIdentity(o,account,stream);
    if(["401","403","1001","AUTH_INVALID_SIGNATURE"].includes(String(o.code)))stop("WS_AUTH_401");
    if(o.id===requestId){if(String(o.code)!=="200")stop("WS_SUBSCRIBE_REJECTED");subscribed=true;return}
    if(subscribed){const quote=parseTick(o,account,stream,now());if(quote)finish(null,quote)}
   }catch(error){finish(error instanceof PilotError?error:new PilotError("TICK_INVALID",502))}});
   ws.addEventListener("error",()=>finish(new PilotError("WS_NETWORK",502)));
   ws.addEventListener("close",()=>finish(new PilotError("WS_CLOSED",502)));
   try{ws.send(JSON.stringify({id:requestId,subscribe:{event:"ticks",instruments:["XAUUSD"],"send-last-ticks-on-subscribe":true}}))}catch{finish(new PilotError("WS_NETWORK",502))}
  });
 }finally{clearTimeout(timer);try{ws?.close(1000,"complete")}catch{}}
}
