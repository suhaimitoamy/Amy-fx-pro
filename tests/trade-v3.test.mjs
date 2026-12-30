import test from "node:test";
import assert from "node:assert/strict";
import {b64,b64url,createSignerRecord,loadSigner,PilotError} from "../src/core.mjs";
import {riskContext,marketSession,validateHmr} from "../src/trade-risk.mjs";
import {demoTransport} from "../src/demo-transport.mjs";
import {issueChallenge,verifyDevice,challengePayload,pairDevice,issuePair} from "../src/device.mjs";
import {TradeController} from "../src/trade-controller.mjs";
import {confirmationPayload,prepareIntent,confirmIntent,reconcileEvent} from "../src/execution.mjs";
import {openTradeFeed} from "../src/trade-feed.mjs";
const now=Date.parse("2026-12-30T10:00:00Z"),account="123456",stream="synthetic-demo",gateway="https://api.exness-api.com",ap="https://ap-example.exness-api.com";
const master=b64(new Uint8Array(32).fill(5)),api="exnsk-synthetic-demo-example";
const details={settings:{currency:"USD",trade_mode:"enabled",account_status:"active",execution_mode:"market",leverage:"2000"},state:{equity:"500",used_margin:"0"},conditions:{instrument:"XAUUSD",base_currency:"XAU",quote_currency:"USD",margin_currency:"XAU",volume_min:"0.01",volume_max:"100",volume_step:"0.01",point_digits:3,contract_size:"100",calc_mode:"forex",exec_mode:"market",trade_mode:"enabled",order_types:["market"],trade_sessions:[{trade_mode:"enabled",week_start_time:"Mon, 00:00:00",week_end_time:"Fri, 23:59:59"}],commission_settings:{commission_type:"per_lot_per_trade",commission_value:{amount:"0",currency:"USD"}}}};
const context={verified:{isDemo:true,positions:0,orders:0,checkedAt:new Date(now-1000).toISOString()},details,quote:{instrument:"XAUUSD",isDemo:true,bid:3500,ask:3500.2,timestamp:new Date(now-100).toISOString()},hmr:{instrument:"XAUUSD",complete:true,receivedAt:now-1000,periods:[]},side:"buy",volume:"0.01",now};
const makeStorage=()=>{const m=new Map();let queue=Promise.resolve();const s={get:async k=>m.get(k),put:async(k,v)=>{if(typeof k==="object"){for(const [x,y] of Object.entries(k))m.set(x,y)}else m.set(k,v)},delete:async k=>m.delete(k)};s.transaction=fn=>{const p=queue.then(()=>fn(s));queue=p.catch(()=>{});return p};return {s,m}};
const sign=async(key,payload)=>b64(await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},key,new TextEncoder().encode(payload)));
const kp=()=>crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign","verify"]);
test("risk calculation derives margin from actual broker modes and rejects stale or ambiguous context",()=>{
 const r=riskContext(context);assert.equal(r.marginEstimate,"1.96000000");assert.equal(r.bid,"3500.000");assert.equal(r.ask,"3500.200");
 for(const variant of [
  {...context,verified:{...context.verified,isDemo:false}},
  {...context,verified:{...context.verified,positions:null}},
  {...context,details:{...details,settings:{...details.settings,account_status:"close_only"}}},
  {...context,details:{...details,conditions:{...details.conditions,margin_currency:"EUR"}}},
  {...context,details:{...details,state:{equity:"1",used_margin:"0"}}},
  {...context,hmr:null},
  {...context,hmr:{...context.hmr,periods:[{event_type:"regular",instruments:["XAUUSD"],start_time:"2026-12-30 09:59:00",end_time:"2026-12-30 10:01:00"}]}},
  {...context,quote:{...context.quote,timestamp:new Date(now-6000).toISOString()}}
 ])assert.throws(()=>riskContext(variant),PilotError);
 assert.throws(()=>marketSession(details.conditions,Date.parse("2027-01-01T00:00:00Z")),/MARKET_CLOSED/);
 assert.throws(()=>marketSession({...details.conditions,trade_sessions:[{trade_mode:"close_only",week_start_time:"Sun, 23:01:30",week_end_time:"Mon, 00:00:00"}]},Date.parse("2027-01-03T23:03:00Z")),/MARKET_CLOSED/);
 assert.throws(()=>marketSession(details.conditions,Date.parse("2027-01-06T00:00:00Z")),/HOLIDAY_UNKNOWN/);
});
test("v3 challenge binds exact payload, alternate path and nonce; two distinct keys paired",async()=>{
 const {s}=makeStorage(),k=await kp(),c=await kp();await s.put("pilot",{account,api:{dummy:true}});await s.put("verified",context.verified);
 const code=(await issuePair(s,account,now)).code;
 const pub=b64(await crypto.subtle.exportKey("spki",k.publicKey)),confirm=b64(await crypto.subtle.exportKey("spki",c.publicKey));
 const device=await pairDevice(s,{code,publicKey:pub,confirmationPublicKey:confirm},account,now);
 const payload='{"side":"buy","volume":"0.01"}',bodyHash=b64url(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(payload)));
 const p=await issueChallenge(s,{deviceId:device.deviceId,path:"/demo/prepare",bodyHash},account,now);
 const signature=await sign(k.privateKey,challengePayload(device.deviceId,device.accountBinding,"/demo/prepare",p.nonce,p.expires,bodyHash));
 const request={deviceId:device.deviceId,nonce:p.nonce,payload,signature};
 await assert.rejects(verifyDevice(s,{...request,payload:'{"side":"sell","volume":"0.01"}'},account,"/demo/prepare",now),/DEVICE_DENIED/);
 await assert.rejects(verifyDevice(s,request,account,"/demo/confirm",now),/DEVICE_DENIED/);
 const result=await verifyDevice(s,request,account,"/demo/prepare",now);assert.equal(result.payload.side,"buy");assert.equal(result.confirmationPublicKey,confirm);
 await assert.rejects(verifyDevice(s,request,account,"/demo/prepare",now),/DEVICE_DENIED/);
});
test("broker transport sends only fixed demo endpoint with exact signed body, no automatic retry",async()=>{
 const x=await createSignerRecord(master,account),key=await loadSigner(master,account,x.encrypted);
 const limit={limit:10,window_seconds:1},budget={hits:[],blockedUntil:0,limits:{rest:{global_account_rate:limit,methods:[{http_method:"POST",path:"/v1/trading/accounts/{account_id}/positions",api_operation_id:"open",rate_limit:limit},{http_method:"GET",path:"/v1/trading/accounts/{account_id}/operations/{operation_id}",api_operation_id:"status",rate_limit:limit}]}}};
 let calls=0,charged=0;const idempotencyKey=b64url(new Uint8Array(24).fill(3));
 const p={account,identity:{account,isDemo:true,stream,checkedAt:now-1000},accessPoint:ap,api,key,budget,persistBudget:async()=>charged++,now:()=>now,fetcher:async(url,opt)=>{
  calls++;
  if(opt.method==="POST"){
   assert.equal(url,ap+"/v1/trading/accounts/123456/positions");assert.equal(opt.headers["EXN-IDEMPOTENCY-KEY"],idempotencyKey);
   const signed=JSON.parse(new TextDecoder().decode(Buffer.from(opt.headers["EXN-DATA"],"base64url")));
   assert.equal(signed.body_hash,b64url(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(opt.body))));
   assert.deepEqual(JSON.parse(opt.body),{instrument:"XAUUSD",side:"buy",volume:"0.01"});
   return Response.json({status:"accepted",operation_id:"123",client_request_id:idempotencyKey},{status:202});
  }
  assert.equal(url,ap+"/v1/trading/accounts/123456/operations/123");return Response.json({operation_id:"123",client_request_id:idempotencyKey,status:"confirmed"});
 }};
 assert.throws(()=>demoTransport({...p,identity:{...p.identity,isDemo:false}}),/DEMO_VERIFICATION_REQUIRED/);
 const t=demoTransport(p);
 assert.throws(()=>t.open({instrument:"EURUSD",side:"buy",volume:"0.01"},idempotencyKey),/ORDER_BODY_DENIED/);
 assert.throws(()=>t.open({instrument:"XAUUSD",side:"buy",volume:"0.02"},idempotencyKey),/ORDER_BODY_DENIED/);
 assert.equal((await t.open({instrument:"XAUUSD",side:"buy",volume:"0.01"},idempotencyKey)).operation_id,"123");
 assert.equal((await t.status("123")).status,"confirmed");assert.equal(calls,2);assert.equal(charged,2);
 const failTransport=demoTransport({...p,fetcher:async()=>{calls++;throw Error("simulated disconnect")}});
 await assert.rejects(failTransport.open({instrument:"XAUUSD",side:"buy",volume:"0.01"},idempotencyKey),/TRADE_NETWORK/);
 assert.equal(calls,3);
});
test("server remains locked by default; dummy full access cannot activate production from a request",async()=>{
 const {s}=makeStorage(),device={id:"synthetic",account,accountBinding:"fixture",confirmationPublicKey:"dummy",payload:{}};
 const ctl=new TradeController(s,{DEMO_ACCOUNT_ID:account,PILOT_MASTER_KEY:master},{clock:()=>now,fetcher:async()=>{throw Error("unexpected network")}});
 await s.put({tradePilot:{account,api:{mock:true}},device,tradeVerified:context.verified,tradeDetails:details,tradeEnabled:true});
 assert.equal((await ctl.capabilities(device)).tradeEnabled,false);
 await assert.rejects(ctl.admin("/setup/trade/enable",{account,confirm:"ENABLE_MANUAL_DEMO_ONLY"}),/TRADE_ACTIVATION_LOCKED/);
 await assert.rejects(ctl.handle("/demo/prepare",{...device,payload:{side:"buy",volume:"0.01"}}),/DEMO_TRADE_LOCKED/);
});
test("whole controller: user-bound confirmation, fixed mock dispatch, duplicate blocked, broker status retained",async()=>{
 const {s}=makeStorage(),k=await kp(),c=await kp(),device={id:"synthetic",account,accountBinding:"binding",confirmationPublicKey:b64(await crypto.subtle.exportKey("spki",c.publicKey)),payload:{}};
 let current=now,openCalls=0,idempotency;const ctl=new TradeController(s,{DEMO_ACCOUNT_ID:account,PILOT_MASTER_KEY:master,ALLOW_MANUAL_DEMO_ACTIVATION:"true"},{clock:()=>current,fetcher:async()=>{throw Error("no actual network")},feedFactory:async()=>({preview:{quote:context.quote,hmr:context.hmr},nextAfter:async()=>{current+=1;return {quote:{...context.quote,timestamp:new Date(current).toISOString()},hmr:context.hmr}},resultFor:async()=>null,close(){}})});
 await s.put({device,tradePilot:{account,api:{synthetic:true}},tradeEnabled:true});
 ctl.verifyTrade=async()=>({verified:{...context.verified,checkedAt:new Date(current).toISOString(),maskedAccount:"••••3456"},details,credentials:{account}});
 ctl.transport=async()=>({open:async(body,key)=>{openCalls++;idempotency=key;assert.deepEqual(body,{instrument:"XAUUSD",side:"buy",volume:"0.01"});return {httpStatus:202,status:"accepted",operation_id:"101",client_request_id:key}},status:async()=>({operation_id:"101",client_request_id:idempotency,status:"confirmed",request_type:"open_position"})});
 const cap=await ctl.handle("/demo/capabilities",device);assert.equal(cap.tradeEnabled,true);
 const p=await ctl.handle("/demo/prepare",{...device,payload:{side:"buy",volume:"0.01"}});
 const intent=await s.get("intent");assert.equal(p.id,intent.id);
 const bad=await sign(k.privateKey,confirmationPayload(intent)),good=await sign(c.privateKey,confirmationPayload(intent));
 current+=250;
 await assert.rejects(ctl.handle("/demo/confirm",{...device,payload:{id:p.id,signature:bad}}),/MANUAL_CONFIRMATION_REQUIRED/);
 assert.equal(openCalls,0);
 // Rebuild feed after failed confirmation without reusing a failed preview.
 await ctl.handle("/demo/cancel",{...device,payload:{id:p.id}});
 const p2=await ctl.handle("/demo/prepare",{...device,payload:{side:"buy",volume:"0.01"}});
 const good2=await sign(c.privateKey,confirmationPayload(await s.get("intent")));
 current+=500;
 assert.equal((await ctl.handle("/demo/confirm",{...device,payload:{id:p2.id,signature:good2}})).status,"PENDING");
 assert.equal((await ctl.handle("/demo/confirm",{...device,payload:{id:p2.id,signature:good2}})).status,"PENDING");
 assert.equal(openCalls,1);
 assert.equal((await ctl.handle("/demo/status",{...device,payload:{id:p2.id}})).status,"CONFIRMED");
 assert.equal(openCalls,1);
});

test("HMR regular and weekly periods require explicit type; wrapped UTC week is blocked",()=>{
 const h=periods=>({instrument:"XAUUSD",complete:true,receivedAt:now,periods});
 assert.equal(validateHmr(h([{event_type:"periodic",instruments:["XAUUSD"],start_time:"Fri, 17:00:00",end_time:"Sun, 23:00:00"}]),now),true);
 assert.throws(()=>validateHmr(h([{event_type:"periodic",instruments:["XAUUSD"],start_time:"Tue, 00:00:00",end_time:"Thu, 23:59:59"}]),now),/HMR_ACTIVE/);
 assert.throws(()=>validateHmr(h([{event_type:"unknown",instruments:["XAUUSD"],start_time:"Wed, 00:00:00",end_time:"Thu, 23:59:59"}]),now),/HMR_UNKNOWN/);
});

test("optional order types and zero commission only for explicitly verified Standard",()=>{
 const c={...details.conditions};delete c.order_types;delete c.commission_settings;
 assert.equal(riskContext({...context,details:{...details,accountType:"Standard",conditions:c}}).marginEstimate,"1.96000000");
 assert.throws(()=>riskContext({...context,details:{...details,conditions:c}}),/COMMISSION_UNKNOWN/);
 assert.throws(()=>riskContext({...context,details:{...details,accountType:"Standard",conditions:{...c,order_types:["limit"]}}}),/SESSION_UNKNOWN/);
 assert.throws(()=>riskContext({...context,details:{...details,accountType:"Standard",conditions:{...c,commission_settings:null}}}),/COMMISSION_UNKNOWN/);
 assert.throws(()=>riskContext({...context,details:{...details,accountType:"Standard",conditions:{...c,commission_settings:{commission_type:"per_lot_per_trade",commission_value:{amount:"1",currency:"USD"}}}}}),/COMMISSION_CONFLICT/);
});

test("required transaction subscription is confirmed before preview; exact correlated event is retained",async()=>{
 const signer=await createSignerRecord(master,account),key=await loadSigner(master,account,signer.encrypted);
 const rule={limit:10,window_seconds:1,burst:20};
 const limits={websocket:{global_account_limits:{max_active_connections:5,connection_rate:rule,inbound_message_rate:rule},endpoints:[
 {path:"/v1/server-events/accounts/{account_id}/ws/ticks",connection_rate:rule,inbound_message_rate:rule,subscription_operation_rate:{ticks:rule}},
 {path:"/v1/server-events/accounts/{account_id}/ws/events",connection_rate:rule,inbound_message_rate:rule,subscription_operation_rate:{hmr:rule,transactions:rule}}]}};
 const socks={},sent=[],closed=[];
 const mock=(type)=>{const listeners={};return {listeners,accept(){},addEventListener(t,fn){listeners[t]=fn},send(raw){const msg=JSON.parse(raw);sent.push(msg);queueMicrotask(()=>{const emit=o=>listeners.message({data:JSON.stringify(o)});emit({id:msg.id,code:200});
 if(msg.subscribe.event==="ticks")emit({account_id:account,is_demo:true,stream_id:stream,instrument:"XAUUSD",bid:3500,ask:3500.2,timestamp:new Date(now).toISOString()});
 if(msg.subscribe.event==="hmr")emit({event_type:"hmr_snapshot",periods:[]});
 if(msg.subscribe.event==="transactions")emit({event_type:"trading_state_snapshot",payload:{positions:[],orders:[]}});
 })},close(){closed.push(type)}}};
 const feed=await openTradeFeed({account,stream,accessPoint:ap,limits,api,key,now:()=>now,captureTransactions:true,beforeConnect:async()=>{},fetcher:async(url)=>{const type=url.endsWith("/ticks")?"ticks":"events";const ws=mock(type);socks[type]=ws;return {status:101,webSocket:ws,headers:new Headers({"Sec-WebSocket-Protocol":"exness-ws-protocol"})}}});
 try{
  assert.equal(sent.length,3);assert.equal(feed.preview.hmr.complete,true);
  const clientRequestId="a".repeat(32);socks.events.listeners.message({data:JSON.stringify({event_type:"transaction_event",operation_id:"101",client_request_id:clientRequestId,status:"success"})});
  assert.equal((await feed.resultFor(clientRequestId,100)).operation_id,"101");assert.equal(await feed.resultFor("b".repeat(32),50),null);
 }finally{feed.close()}assert.equal(closed.length,2);
});
test("local no-dispatch failure is distinct from unknown ACK and only matching event can reconcile",async()=>{
 const make=async()=>{const {s}=makeStorage(),c=await kp();const device={id:"id",accountBinding:"binding",confirmationPublicKey:b64(await crypto.subtle.exportKey("spki",c.publicKey))};await s.put("device",device);
 const ctx=riskContext(context),p=await prepareIntent(s,{deviceId:device.id,accountBinding:device.accountBinding,side:"buy",volume:"0.01",context:ctx,now});
 const intent=await s.get("intent"),signature=await sign(c.privateKey,confirmationPayload(intent));
 const newer={...ctx,quote:{...ctx.quote,timestamp:new Date(now+1).toISOString()}};
 return {s,intent,p,device,signature,newer};};
 let a=await make();const base=x=>({id:x.p.id,deviceId:x.device.id,accountBinding:x.device.accountBinding,context:x.newer,signature:x.signature,now:now+2,clock:()=>now+2});
 const local=await confirmIntent(a.s,{...base(a),send:async()=>{const e=new PilotError("PRE_DISPATCH");e.noDispatch=true;throw e}});assert.equal(local.status,"FAILED");assert.equal(local.reason,"FAILED_PRE_SEND");
 a=await make();let calls=0;
 const unknown=await confirmIntent(a.s,{...base(a),send:async()=>{calls++;throw Error("ACK lost")}});assert.equal(unknown.status,"UNKNOWN");
 assert.equal((await confirmIntent(a.s,{...base(a),send:async()=>{calls++;throw Error("forbidden")}})).status,"UNKNOWN");assert.equal(calls,1);
 assert.equal((await reconcileEvent(a.s,{...base(a),event:{client_request_id:"unrelated",operation_id:"10",status:"success"}})).status,"UNKNOWN");
 assert.equal((await reconcileEvent(a.s,{...base(a),event:{client_request_id:a.intent.idempotencyKey,operation_id:"10",status:"success"}})).status,"CONFIRMED");assert.equal(calls,1);
});
