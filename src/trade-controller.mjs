// Offline-reviewed manual demo controller. Default locked until separate admin authorization.
import {PilotError,createSignerRecord,sealApi,loadApi,loadSigner,probeDemo,newBudget,GATEWAYS} from "./core.mjs";
import {openTradeFeed} from "./trade-feed.mjs";
import {riskContext} from "./trade-risk.mjs";
import {prepareIntent,confirmIntent,reconcileIntent,cancelIntent,reconcileEvent} from "./execution.mjs";
import {demoTransport} from "./demo-transport.mjs";
const deny=(code,status=409)=>{throw new PilotError(code,status)};
const terminal=new Set(["CONFIRMED","REJECTED","FAILED","EXPIRED","CANCELLED"]);
const shape=(x,keys)=>Object.keys(x).sort().join(",")===keys;
const pick=(value,keys)=>Object.fromEntries(keys.filter(k=>value&&Object.hasOwn(value,k)).map(k=>[k,value[k]]));
const rateFields=["limit","window_seconds","burst"];
function diagnostics(d,v,account){
 const c=pick(d.conditions,["instrument","base_currency","quote_currency","margin_currency","volume_min","volume_max","volume_step","point_digits","contract_size","calc_mode","exec_mode","trade_mode","order_types"]);
 c.trade_sessions=Array.isArray(d.conditions?.trade_sessions)?d.conditions.trade_sessions.map(x=>pick(x,["trade_mode","week_start_time","week_end_time"])):null;
 const cm=d.conditions?.commission_settings;
 if(Object.hasOwn(d.conditions??{},"commission_settings"))c.commission_settings=cm?{...pick(cm,["commission_type"]),commission_value:pick(cm.commission_value,["amount","currency"])}:cm;
 const rest=d.limits?.rest,ws=d.limits?.websocket,g=ws?.global_account_limits;
 const path=x=>typeof x==="string"?x.replaceAll(account,"{account_id}"):null;
 const windows=x=>pick(x,rateFields);
 return {accountType:d.accountType,settings:pick(d.settings,["account_status","trade_mode","execution_mode","currency","leverage"]),conditions:c,limits:{
  rest:{global_account_rate:windows(rest?.global_account_rate),methods:Array.isArray(rest?.methods)?rest.methods.map(x=>({...pick(x,["http_method","api_operation_id"]),path:path(x.path),rate_limit:windows(x.rate_limit)})):null},
  websocket:{global_account_limits:{...pick(g,["max_active_connections"]),connection_rate:windows(g?.connection_rate),inbound_message_rate:windows(g?.inbound_message_rate)},endpoints:Array.isArray(ws?.endpoints)?ws.endpoints.map(x=>({path:path(x.path),connection_rate:windows(x.connection_rate),inbound_message_rate:windows(x.inbound_message_rate),subscription_operation_rate:{ticks:windows(x.subscription_operation_rate?.ticks),hmr:windows(x.subscription_operation_rate?.hmr),transactions:windows(x.subscription_operation_rate?.transactions)}})):null}},
  positions:v.positions,orders:v.orders,checkedAt:v.checkedAt};
}
const conflict=e=>e instanceof PilotError&&["ACCOUNT_NOT_DEMO","NOT_DEMO","ACCOUNT_MISMATCH","DISCOVERY_ACCOUNT_MISMATCH","STREAM_MISMATCH"].includes(e.code);
const auth=e=>e instanceof PilotError&&/_AUTH_40[13]$/.test(e.code);
export const tradeAdminRoutes=new Set(["/setup/trade/public-key","/setup/trade/configure","/setup/trade/verify","/setup/trade/enable","/setup/trade/disable","/setup/trade/diagnostics","/setup/trade/market-evidence","/setup/trade/risk-preview","/setup/trade/recover"]);
export const tradeDeviceRoutes=new Set(["/demo/capabilities","/demo/prepare","/demo/confirm","/demo/status","/demo/cancel"]);
export class TradeController{
 constructor(storage,env,{fetcher=fetch,clock=Date.now,feedFactory=openTradeFeed,transportFactory=demoTransport}={}){
  this.s=storage;this.env=env;this.fetcher=fetcher;this.clock=clock;this.feedFactory=feedFactory;this.transportFactory=transportFactory;this.feed=null;this.feedIdentity=null;
 }
 closeFeed(){try{this.feed?.close()}catch{}this.feed=null;this.feedIdentity=null}
 async block(e){
  if(conflict(e)){await this.s.put({authBlocked:true,tradeEnabled:false});for(const k of ["verified","quote","brokerDetails","tradeVerified","tradeDetails"])await this.s.delete(k)}
  else if(auth(e)){await this.s.put({tradeEnabled:false,tradeAuthBlocked:true});await this.s.delete("tradeVerified");await this.s.delete("tradeDetails")}
  this.closeFeed();
 }
 feedMatches(ctx){return !!(this.feed&&this.feedIdentity&&this.feedIdentity.account===ctx.credentials.account&&this.feedIdentity.stream===ctx.details.stream&&this.feedIdentity.accessPoint===ctx.details.accessPoint)}
 async credentials(){
  const record=await this.s.get("tradePilot"),account=this.env.DEMO_ACCOUNT_ID,master=this.env.PILOT_MASTER_KEY;
  if(!record||record.account!==account||!record.api||await this.s.get("authBlocked")||await this.s.get("tradeAuthBlocked"))deny("TRADE_KEY_UNAVAILABLE");
  return {record,account,api:await loadApi(master,account,record.api,"trade-api"),key:await loadSigner(master,account,record.signer,"trade-signer")};
 }
 async verifyTrade(){
  const {record,account,api,key}=await this.credentials(),known=await this.s.get("verifiedIdentity");
  if(!known||known.account!==account||!known.stream)deny("VERIFY_READ_FIRST");
  const budget=await this.s.get("rateBudget")??newBudget();
  let details;
  try{
   const verified=await probeDemo({account,gateway:record.gateway,api,key,fetcher:this.fetcher,now:this.clock,budget,persistBudget:next=>this.s.put("rateBudget",next),onVerified:async x=>{details=x}});
   if(!verified.isDemo||!details||details.stream!==known.stream)deny("STREAM_MISMATCH",502);
   await this.s.put({tradeVerified:verified,tradeDetails:details});
   return {verified,details,credentials:{account,api,key}};
  }catch(e){await this.block(e);throw e}
 }
 async admin(path,input){
  const account=this.env.DEMO_ACCOUNT_ID,master=this.env.PILOT_MASTER_KEY;
  if(path==="/setup/trade/diagnostics"){
   const v=await this.s.get("verified"),d=await this.s.get("brokerDetails");
   if(!v?.isDemo||!d)deny("VERIFY_READ_FIRST");
   // Only broker instrument, account settings and quotas; no keys, host, stream or account ID.
   return {ok:true,diagnostics:{...diagnostics(d,v,account),activationFlag:this.env.ALLOW_MANUAL_DEMO_ACTIVATION==="true",tradeEnabled:await this.s.get("tradeEnabled")===true,tradeKeyConfigured:!!(await this.s.get("tradePilot"))?.api}};
  }
  if(path==="/setup/trade/market-evidence"||path==="/setup/trade/risk-preview"){
   if(!shape(input,""))deny("BAD_REQUEST",400);
   const record=await this.s.get("pilot"),d=await this.s.get("brokerDetails"),v=await this.s.get("verified");
   if(!record?.api||record.account!==account||!d||v?.isDemo!==true||await this.s.get("authBlocked")||this.clock()-Date.parse(v.checkedAt)>60000)deny("VERIFY_READ_FIRST");
   let feed;
   try{
    feed=await this.feedFactory({captureTransactions:true,account,stream:d.stream,accessPoint:d.accessPoint,limits:d.limits,api:await loadApi(master,account,record.api),key:await loadSigner(master,account,record.signer),fetcher:this.fetcher,now:this.clock,beforeConnect:async window=>{
     const b=await this.s.get("rateBudget")??newBudget(),until=await this.s.get("wsBlockedUntil")??0,now=this.clock();
     if(now<b.blockedUntil||now<until)deny("WS_COOLDOWN",429);await this.s.put("wsBlockedUntil",now+window);
    }});
    const {quote,hmr}=feed.preview;
    if(path==="/setup/trade/risk-preview"){
     const risks={};for(const side of ["buy","sell"]){
      try{const r=riskContext({verified:v,details:d,quote,hmr,side,volume:"0.01",now:this.clock()});risks[side]={ok:true,marginEstimate:r.marginEstimate,marginOnly:r.marginOnly,spreadReserve:r.spreadReserve,commissionEvidence:r.commissionEvidence}}
      catch(e){risks[side]={ok:false,code:e instanceof PilotError?e.code:"RISK_UNKNOWN"}}
     }
     return {ok:true,diagnostics:{accountType:d.accountType,positions:v.positions,orders:v.orders,quote:{instrument:quote.instrument,bid:quote.bid,ask:quote.ask,timestamp:quote.timestamp},hmrCount:hmr.periods.length,transactionsReady:true,activationFlag:this.env.ALLOW_MANUAL_DEMO_ACTIVATION==="true",tradeEnabled:await this.s.get("tradeEnabled")===true,risks}};
    }
    return {ok:true,diagnostics:{quote:{instrument:quote.instrument,bid:quote.bid,ask:quote.ask,timestamp:quote.timestamp},transactionsReady:true,hmr:{event_type:hmr.event_type,complete:hmr.complete,receivedAt:hmr.receivedAt,periods:hmr.periods.map(p=>pick(p,["period_id","event_type","leverage","start_time","end_time","instruments"]))}}};
   }catch(e){await this.block(e);throw e}finally{feed?.close()}
  }
  if(path==="/setup/trade/disable"){if(!shape(input,"confirm")||input.confirm!=="DISABLE_MANUAL_DEMO")deny("INVALID_CONFIRMATION");await this.s.put("tradeEnabled",false);this.closeFeed();return {ok:true,tradeEnabled:false}}
  let record=await this.s.get("tradePilot");
  if(path==="/setup/trade/recover"){
   const intent=await this.s.get("intent");
   if(intent&&!terminal.has(intent.status))deny("UNRESOLVED_INTENT");
   if(!shape(input,"account,confirm")||input.account!==account||input.confirm!=="OLD_TRADE_KEY_RETIRED")deny("INVALID_CONFIRMATION");
   await this.s.put("tradeEnabled",false);this.closeFeed();
   for(const k of ["tradePilot","tradeVerified","tradeDetails","tradeAuthBlocked"])await this.s.delete(k);
   return {ok:true,recovered:true,tradeEnabled:false};
  }
  if(path==="/setup/trade/public-key"){
   if(!await this.s.get("verifiedIdentity"))deny("VERIFY_READ_FIRST");
   if(await this.s.get("authBlocked"))deny("AUTH_BLOCKED",423);
   if(!record){
    const c=await createSignerRecord(master,account,"trade-signer");record={account,publicKey:c.publicKey,signer:c.encrypted,api:null,gateway:null};await this.s.put("tradePilot",record);
   }
   return {ok:true,publicKey:record.publicKey,configured:!!record.api,tradeEnabled:false};
  }
  if(path==="/setup/trade/configure"){
   if(!record||record.api||record.account!==account||await this.s.get("authBlocked"))deny("TRADE_CONFIG_DENIED");
   if(!shape(input,"account,apiId,gateway,scope")||input.account!==account||input.scope!=="TRADING_FULL_ONE_DEMO"||!GATEWAYS.includes(input.gateway))deny("TRADE_CONFIG_INVALID");
   const api=await sealApi(master,account,input.apiId,"trade-api");await this.s.put({tradePilot:{...record,api,gateway:input.gateway},tradeEnabled:false});
   return {ok:true,configured:true,tradeEnabled:false};
  }
  if(path==="/setup/trade/verify"){
   if(!shape(input,""))deny("TRADE_CONFIG_INVALID");
   const last=await this.s.get("tradeAdminLastProbe")??0;if(this.clock()-last<60000)deny("PROBE_COOLDOWN",429);
   await this.s.put("tradeAdminLastProbe",this.clock());
   const {verified,details}=await this.verifyTrade();
   return {ok:true,...verified,tradeEnabled:false,accountStatus:details.settings?.account_status??null,tradeMode:details.settings?.trade_mode??null};
  }
  if(path==="/setup/trade/enable"){
   // Acknowledgement is required from an authorized admin after separate user permission.
   // No admin request can create an order. Missing facts keep capability off.
   if(!shape(input,"account,confirm")||input.account!==account||input.confirm!=="ENABLE_MANUAL_DEMO_ONLY")deny("INVALID_CONFIRMATION");
   const d=await this.s.get("device"),v=await this.s.get("tradeVerified"),details=await this.s.get("tradeDetails");
   if(await this.s.get("authBlocked")||await this.s.get("tradeAuthBlocked")||!record?.api||d?.account!==account||!d.confirmationPublicKey||v?.isDemo!==true||!Number.isFinite(Date.parse(v.checkedAt))||this.clock()-Date.parse(v.checkedAt)>60000||details?.settings?.trade_mode!=="enabled"||details.settings.account_status!=="active"||details.settings.execution_mode!=="market")deny("TRADE_GATE_UNVERIFIED");
   // This server is shipped locked. Activation is explicitly a separate user-approved stage.
   if(this.env.ALLOW_MANUAL_DEMO_ACTIVATION!=="true")deny("TRADE_ACTIVATION_LOCKED");
   await this.s.put("tradeEnabled",true);return {ok:true,tradeEnabled:true};
  }
  deny("ROUTE_DENIED",404);
 }
 async capabilities(device){
  const enabled=await this.s.get("tradeEnabled")===true&&this.env.ALLOW_MANUAL_DEMO_ACTIVATION==="true"&&!await this.s.get("authBlocked")&&!await this.s.get("tradeAuthBlocked")&&!!device.confirmationPublicKey&&!!(await this.s.get("tradePilot"))?.api;
  let active=await this.s.get("intent");
  if(active?.status==="PREPARED"&&active.expires<=this.clock()){await cancelIntent(this.s,{deviceId:active.deviceId,accountBinding:active.accountBinding,id:active.id});active=await this.s.get("intent");this.closeFeed()}
  return {ok:true,contractVersion:3,isDemo:true,terminalRead:true,closeEnabled:false,sharedQuotes:false,tradeEnabled:enabled,reason:enabled?null:"DEMO_TRADE_LOCKED",maxVolume:"0.01",activeIntent:active&&active.deviceId===device.id?{id:active.id,status:active.status}:null};
 }
 async handle(path,device){
  const p=device.payload??{};
  const base={deviceId:device.id,accountBinding:device.accountBinding};
  if(path==="/demo/capabilities"){if(!shape(p,""))deny("BAD_REQUEST",400);return this.capabilities(device)}
  const current=await this.s.get("intent");
  if(path==="/demo/cancel"){
   if(!shape(p,"id"))deny("BAD_REQUEST",400);const v=await cancelIntent(this.s,{...base,id:p.id});this.closeFeed();return {ok:true,...v};
  }
  if(path==="/demo/status"){
   if(!shape(p,"id")||typeof p.id!=="string")deny("BAD_REQUEST",400);
   // PENDING read-only status after an actual user-originated request.
   const saved=await this.s.get("intent:"+p.id);
   if(!saved||saved.deviceId!==device.id||saved.accountBinding!==device.accountBinding)deny("INTENT_DENIED",403);
   if(!current||current.id!==saved.id||terminal.has(saved.status)||saved.status==="UNKNOWN")return{ok:true,id:saved.id,status:saved.status};
   if(saved.status==="PREPARED"&&saved.expires<=this.clock()){this.closeFeed();return {ok:true,...await cancelIntent(this.s,{...base,id:p.id})}}
   if(saved.status!=="PENDING")return {ok:true,...await reconcileIntent(this.s,{...base,id:p.id,lookup:async()=>{throw Error("not pending")}})};
   try{
    const ctx=await this.verifyTrade(),transport=await this.transport(ctx);
    return {ok:true,...await reconcileIntent(this.s,{...base,id:p.id,lookup:id=>transport.status(id)})};
   }catch(e){return {ok:true,id:saved.id,status:"PENDING",reason:e instanceof PilotError?e.code:"STATUS_UNAVAILABLE"}}
  }
  const cap=await this.capabilities(device);if(!cap.tradeEnabled)deny("DEMO_TRADE_LOCKED",403);
  if(path==="/demo/prepare"){
   if(!shape(p,"side,volume")||!["buy","sell"].includes(p.side)||p.volume!=="0.01")deny("BAD_REQUEST",400);
   if(current&&!terminal.has(current.status)&&!(current.status==="PREPARED"&&current.expires<=this.clock()))deny("INTENT_ACTIVE");
   this.closeFeed();
   const ctx=await this.verifyTrade();
   try{
    const feed=await this.feedFactory({captureTransactions:true,account:ctx.credentials.account,stream:ctx.details.stream,accessPoint:ctx.details.accessPoint,limits:ctx.details.limits,api:ctx.credentials.api,key:ctx.credentials.key,fetcher:this.fetcher,now:this.clock,beforeConnect:async window=>{
     const b=await this.s.get("rateBudget")??newBudget(),until=await this.s.get("wsBlockedUntil")??0,now=this.clock();
     if(now<b.blockedUntil||now<until)deny("WS_COOLDOWN",429);await this.s.put("wsBlockedUntil",now+window);
    }});
    this.feed=feed;this.feedIdentity={account:ctx.credentials.account,stream:ctx.details.stream,accessPoint:ctx.details.accessPoint};
    const context=riskContext({...ctx,...feed.preview,side:p.side,volume:p.volume,now:this.clock()});
    const prepared=await prepareIntent(this.s,{...base,side:p.side,volume:p.volume,context,now:this.clock()});
    this.feed.intentId=prepared.id;return {ok:true,...prepared,maskedAccount:ctx.verified.maskedAccount};
   }catch(e){await this.block(e);throw e}
  }
  if(path==="/demo/confirm"){
   if(!shape(p,"id,signature")||typeof p.id!=="string"||typeof p.signature!=="string")deny("BAD_REQUEST",400);
   if(!current||current.id!==p.id||current.deviceId!==device.id||current.accountBinding!==device.accountBinding)deny("INTENT_DENIED",403);
   if(current.status!=="PREPARED")return {ok:true,id:current.id,status:current.status};
   if(!this.feed||this.feed.intentId!==current.id||this.clock()>=current.expires)deny("NEW_PREVIEW_REQUIRED");
   const receivedAt=this.clock();
   try{
    const ctx=await this.verifyTrade();if(!this.feedMatches(ctx))deny("NEW_PREVIEW_REQUIRED");const data=await this.feed.nextAfter(Math.max(receivedAt,Date.parse(current.quoteTimestamp)),5000);
    const context=riskContext({...ctx,...data,side:current.side,volume:current.volume,now:this.clock()});
    const feed=this.feed;
    const transport=await this.transport(ctx,async()=>{
     // All checks run again immediately before actual network fetch. No dispatch on local failure.
     if(!this.feedMatches(ctx)||await this.s.get("tradeEnabled")!==true||await this.s.get("authBlocked")||await this.s.get("tradeAuthBlocked"))deny("INTENT_DENIED");
     const t=this.clock(),latest=feed.latest(),r=riskContext({...ctx,...latest,side:current.side,volume:current.volume,now:t});
     if(t>=current.expires||Date.parse(latest.quote.timestamp)<=receivedAt)deny("INTENT_DENIED");
     if(current.side==="buy"?Number(r.ask)>Number(current.ask):Number(r.bid)<Number(current.bid))deny("PRICE_CHANGED");
    });
    const result=await confirmIntent(this.s,{...base,id:p.id,context,signature:p.signature,now:this.clock(),clock:this.clock,requireEnabled:true,send:(body,key)=>transport.open(body,key)});
    if(["UNKNOWN","PENDING"].includes(result.status)){
     const event=await feed.resultFor(current.idempotencyKey,1500);
     if(event)return {ok:true,...await reconcileEvent(this.s,{...base,id:p.id,event})};
    }
    return {ok:true,...result};
   }catch(e){await this.block(e);throw e}finally{this.closeFeed()}
  }
  deny("ROUTE_DENIED",404);
 }
 async transport(ctx,beforeDispatch=()=>{}){
  const budget=await this.s.get("rateBudget")??newBudget();
  return this.transportFactory({account:ctx.credentials.account,identity:{account:ctx.credentials.account,isDemo:ctx.verified.isDemo,stream:ctx.details.stream,checkedAt:Date.parse(ctx.verified.checkedAt)},accessPoint:ctx.details.accessPoint,api:ctx.credentials.api,key:ctx.credentials.key,budget,persistBudget:next=>this.s.put("rateBudget",next),fetcher:this.fetcher,now:this.clock,beforeDispatch});
 }
}
