import {PilotError,validatedAccessPoint,signedGetHeaders,checkIdentity,isAccount,closeExposure} from "./core.mjs";
import {parseTick} from "./quotes.mjs";
const fail=(code,status=502)=>{throw new PilotError(code,status)};
const pause=(ms)=>new Promise(resolve=>setTimeout(resolve,ms));
const eventPath=(a,type)=>"/v1/server-events/accounts/"+a+"/ws/"+type;
const windowOf=(rule,minimum=1)=>{
 if(!Number.isSafeInteger(rule?.limit)||rule.limit<minimum||!Number.isFinite(rule.window_seconds)||rule.window_seconds<=0||rule.window_seconds>600)fail("WS_LIMITS_INVALID");
 return rule.window_seconds*1000;
};
export function reserveWindow(limits,account,captureTransactions=false){
 const w=limits?.websocket,g=w?.global_account_limits;
 if(!isAccount(account)||!g||!Number.isSafeInteger(g.max_active_connections)||g.max_active_connections<2||!Array.isArray(w.endpoints)||!Number.isSafeInteger(g.connection_rate?.burst)||g.connection_rate.burst<2||!Number.isSafeInteger(g.inbound_message_rate?.burst)||g.inbound_message_rate.burst<(captureTransactions?3:2))fail("WS_LIMITS_INVALID");
 let ms=Math.max(60000,windowOf(g.connection_rate,2),windowOf(g.inbound_message_rate,captureTransactions?3:2));
 for(const [type,subscription] of [["ticks","ticks"],["events","hmr"]]){
  const ep=w.endpoints.filter(e=>typeof e.path==="string"&&e.path.replace("{account_id}",account)===eventPath(account,type));
  if(ep.length!==1)fail("WS_LIMITS_INVALID");
  ms=Math.max(ms,windowOf(ep[0].connection_rate),windowOf(ep[0].inbound_message_rate),windowOf(ep[0].subscription_operation_rate?.[subscription]));
  if(type==="events"&&captureTransactions){
   if(!Number.isSafeInteger(ep[0].inbound_message_rate?.burst)||ep[0].inbound_message_rate.burst<2)fail("WS_LIMITS_INVALID");
   ms=Math.max(ms,windowOf(ep[0].inbound_message_rate,2),windowOf(ep[0].subscription_operation_rate?.transactions));
  }
 }
 return ms;
}
export async function openTradeFeed({account,stream,accessPoint,limits,api,key,beforeConnect,fetcher=fetch,now=Date.now,maxMs=35000,captureTransactions=false,expectedPosition=null}){
 if(!isAccount(account)||typeof stream!=="string"||!stream.trim()||typeof beforeConnect!=="function"||!Number.isSafeInteger(maxMs)||maxMs<8000||maxMs>90000)fail("WS_IDENTITY_INVALID");
 const origin=validatedAccessPoint(accessPoint);
 await beforeConnect(reserveWindow(limits,account,captureTransactions));
 let closed=false,error=null,quote=null,hmr=null,lastTick=-1,periods=new Map(),connects=[],transactionReady=!captureTransactions,transactions=new Map(),exposureChanged=false;
 const start=now(),deadline=start+maxMs;
 const close=()=>{if(closed)return;closed=true;clearTimeout(life);for(const ws of connects)try{ws.close(1000,"demo-preview-finished")}catch{}};
 const abort=e=>{if(!error)error=e instanceof PilotError?e:new PilotError("TRADE_FEED_INVALID",502);close()};
 const life=setTimeout(close,maxMs);
 async function connect(type,subscription){
  let ws=null;const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000);
  try{
   const path=eventPath(account,type),headers=await signedGetHeaders(api,key,path,now());
   headers.Upgrade="websocket";headers["Sec-WebSocket-Protocol"]="exness-ws-protocol";
   const r=await fetcher(origin+path,{method:"GET",headers,redirect:"manual",signal:controller.signal});
   if(r.status===401||r.status===403)fail("TRADE_WS_AUTH_"+r.status);
   if(r.status===429)fail("TRADE_WS_RATE_LIMIT",429);
   if(r.status!==101||!r.webSocket||r.headers.get("Sec-WebSocket-Protocol")!=="exness-ws-protocol")fail("WS_UPGRADE_FAILED");
   ws=r.webSocket;if(closed){try{ws.close(1000,"closed")}catch{};fail("TRADE_FEED_CLOSED")}
   connects.push(ws);ws.accept();
   const reqId="amy-demo-"+type;
   let ack=false,txAck=false,messages=0;
   ws.addEventListener("message",e=>{try{
    if(closed)return;if(++messages>500||typeof e.data!=="string"||e.data.length>200000)fail("TRADE_FEED_INVALID");
    const o=JSON.parse(e.data);checkIdentity(o,account,stream);
    if(["401","403","1001","AUTH_INVALID_SIGNATURE"].includes(String(o.code)))fail("TRADE_WS_AUTH_401");
    if(o.id===reqId){if(String(o.code)!=="200")fail("WS_SUBSCRIBE_REJECTED");ack=true;return}
    if(type==="events"&&captureTransactions&&o.id==="amy-demo-transactions"){if(String(o.code)!=="200")fail("WS_SUBSCRIBE_REJECTED");txAck=true;return}
    if(type==="events"&&captureTransactions&&txAck&&o.event_type==="trading_state_snapshot"){
     const p=o.payload;if(!p||!Array.isArray(p.positions)||!Array.isArray(p.orders)||p.orders.length!==0)fail("WS_EXPOSURE_UNVERIFIED");
     if(expectedPosition){const a=closeExposure(p.positions[0]),e=closeExposure(expectedPosition);if(p.positions.length!==1||!a||!e||JSON.stringify(a)!==JSON.stringify(e))fail("WS_EXPOSURE_UNVERIFIED");}else if(p.positions.length!==0)fail("WS_EXPOSURE_UNVERIFIED");
     transactionReady=true;return;
    }
    if(type==="events"&&captureTransactions&&txAck&&o.event_type==="transaction_event"){
     exposureChanged=true;
     if(typeof o.client_request_id==="string"&&/^[A-Za-z0-9_-]{32}$/.test(o.client_request_id)&&isAccount(o.operation_id)&&["success","failed","rejected"].includes(o.status)){
      if(transactions.size>=64)fail("TRADE_FEED_INVALID");
      transactions.set(o.client_request_id,{operation_id:o.operation_id,client_request_id:o.client_request_id,status:o.status});
     }return;
    }
    if(!ack)return;
    if(type==="ticks"){
     const q=parseTick(o,account,stream,now());if(q&&Date.parse(q.timestamp)>lastTick){lastTick=Date.parse(q.timestamp);quote=q;}return;
    }
    if(o.event_type==="hmr_snapshot"){
     if(!Array.isArray(o.periods)||o.periods.length>200)fail("HMR_UNKNOWN");
     const next=new Map();for(const p of o.periods){if(typeof p?.period_id!=="string"||next.has(p.period_id))fail("HMR_UNKNOWN");next.set(p.period_id,p)}
     periods=next;hmr={event_type:o.event_type,instrument:"XAUUSD",complete:true,receivedAt:now(),periods:Array.from(periods.values())};
    }else if(o.event_type==="hmr_update"){
     if(!hmr||!Array.isArray(o.upserted_periods)||!Array.isArray(o.removed_period_ids))fail("HMR_UNKNOWN");
     for(const i of o.removed_period_ids){if(typeof i!=="string")fail("HMR_UNKNOWN");periods.delete(i)}
     for(const p of o.upserted_periods){if(typeof p?.period_id!=="string")fail("HMR_UNKNOWN");periods.set(p.period_id,p)}
     if(periods.size>200)fail("HMR_UNKNOWN");hmr={event_type:o.event_type,instrument:"XAUUSD",complete:true,receivedAt:now(),periods:Array.from(periods.values())};
    }
   }catch(e){abort(e)}});
   ws.addEventListener("error",()=>abort(new PilotError("TRADE_FEED_NETWORK",502)));
   ws.addEventListener("close",()=>{if(!closed)abort(new PilotError("TRADE_FEED_CLOSED",502))});
   ws.send(JSON.stringify({id:reqId,subscribe:{event:subscription,instruments:["XAUUSD"],...(type==="ticks"?{"send-last-ticks-on-subscribe":true}:{})}}));
   if(type==="events"&&captureTransactions)ws.send(JSON.stringify({id:"amy-demo-transactions",subscribe:{event:"transactions"}}));
  }finally{clearTimeout(timeout)}
 }
 try{
  await Promise.all([connect("ticks","ticks"),connect("events","hmr")]);
  function healthy(){if(error)throw error;if(closed||now()>=deadline)fail("TRADE_FEED_CLOSED")}
  async function nextAfter(after=-1,waitMs=5000){
   const end=Math.min(deadline,now()+waitMs);
   // bounded even with a frozen synthetic clock.
   for(let i=0;i<Math.ceil(waitMs/50)+1;i++){
    healthy();if(transactionReady&&!exposureChanged&&quote&&hmr&&Date.parse(quote.timestamp)>after&&Date.parse(quote.timestamp)<=now()&&now()-Date.parse(quote.timestamp)<=5000&&now()-hmr.receivedAt<=30000)return {quote,hmr};
    if(now()>=end)break;await pause(50);
   }fail("QUOTE_OR_HMR_UNAVAILABLE");
  }
  const first=await nextAfter(-1,8000);
  function latest(){
   healthy();if(!transactionReady||exposureChanged||!quote||!hmr)fail("TRADE_FEED_INVALID");
   return {quote,hmr};
  }
  async function resultFor(clientRequestId,waitMs=2500){
   const end=Math.min(deadline,now()+waitMs);
   for(let i=0;i<Math.ceil(waitMs/50)+1;i++){
    if(transactions.has(clientRequestId))return transactions.get(clientRequestId);
    if(closed||now()>=end)return null;await pause(50);
   }return null;
  }
  function latestQuote(){healthy();if(!transactionReady||exposureChanged||!quote||Date.parse(quote.timestamp)>now()||now()-Date.parse(quote.timestamp)>5000)fail("QUOTE_UNAVAILABLE");return quote;}
  return {preview:first,nextAfter,latest,latestQuote,resultFor,close,deadline};
 }catch(e){abort(e);throw e}
}
