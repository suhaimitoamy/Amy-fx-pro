// Pure demo intent state machine; actual broker transport is supplied only after review.
import {PilotError,b64url,from64,sameAccount,isAccount} from "./core.mjs";
const fail=(code,status=409)=>{throw new PilotError(code,status)};
const id=()=>b64url(crypto.getRandomValues(new Uint8Array(24)));
const persist=async (storage,intent)=>{await storage.put("intent",intent);await storage.put("intent:"+intent.id,intent)};
const terminal=new Set(["CONFIRMED","REJECTED","FAILED","EXPIRED","CANCELLED"]);
const fresh=(value,now,max)=>Number.isFinite(Date.parse(value))&&Date.parse(value)<=now+1000&&now-Date.parse(value)<=max;
const scaled=v=>{
 if(typeof v!=="string"||!/^\d{1,12}(?:\.\d{1,8})?$/.test(v))fail("VOLUME_INVALID",400);
 const [a,b=""]=v.split(".");return BigInt(a)*100000000n+BigInt(b.padEnd(8,"0"));
};
export function validateVolume(volume,condition){
 const v=scaled(volume),min=scaled(condition?.volume_min),max=scaled(condition?.volume_max),step=scaled(condition?.volume_step);
 if(step<=0n||min<=0n||max<min||v<min||v>max||v>1000000n||(v-min)%step!==0n)fail("VOLUME_DENIED",400);
 return volume;
}
export function validateTradeContext({verified,condition,quote,marketOpen,marginAllowed,now=Date.now()}){
 if(verified?.isDemo!==true||!fresh(verified.checkedAt,now,60000))fail("DEMO_VERIFICATION_REQUIRED");
 if(verified.positions!==0||verified.orders!==0)fail("EXISTING_EXPOSURE");
 if(condition?.instrument!=="XAUUSD"||!Number.isSafeInteger(condition.point_digits)||condition.point_digits<0||condition.point_digits>8||condition.trade_mode!=="enabled"||condition.exec_mode!=="market"||marketOpen!==true||marginAllowed!==true)fail("TRADING_CONDITIONS_UNVERIFIED");
 if(quote?.isDemo!==true||quote.instrument!=="XAUUSD"||!fresh(quote.timestamp,now,5000)||typeof quote.bid!=="number"||typeof quote.ask!=="number"||!Number.isFinite(quote.bid)||!Number.isFinite(quote.ask)||quote.bid<=0||quote.ask<quote.bid)fail("QUOTE_UNAVAILABLE");
}
export async function prepareIntent(storage,{deviceId,accountBinding,side,volume,context,now=Date.now()}){
 if(!["buy","sell"].includes(side)||typeof deviceId!=="string"||typeof accountBinding!=="string")fail("INTENT_INVALID",400);
 validateTradeContext({...context,now});validateVolume(volume,context.condition);
 const intent={id:id(),idempotencyKey:id(),nonce:id(),accountBinding,deviceId,side,volume,instrument:"XAUUSD",status:"PREPARED",created:now,expires:now+30000,bid:context.quote.bid.toFixed(context.condition.point_digits),ask:context.quote.ask.toFixed(context.condition.point_digits),quoteTimestamp:context.quote.timestamp,priceTolerance:"0",marginEstimate:context.marginEstimate??null};
 await storage.transaction(async tx=>{
  const prior=await tx.get("intent");if(prior&&!terminal.has(prior.status)&&!(prior.status==="PREPARED"&&prior.expires<=now))fail("INTENT_ACTIVE");
  await persist(tx,intent);
 });
 return {id:intent.id,side,volume,instrument:"XAUUSD",expires:intent.expires,nonce:intent.nonce,bid:intent.bid,ask:intent.ask,quoteTimestamp:intent.quoteTimestamp,priceTolerance:intent.priceTolerance,marginEstimate:intent.marginEstimate};
}
export function confirmationPayload(intent){
 return JSON.stringify({v:1,type:"manual-demo",intentId:intent.id,deviceId:intent.deviceId,accountBinding:intent.accountBinding,instrument:intent.instrument,side:intent.side,volume:intent.volume,bid:intent.bid,ask:intent.ask,quoteTimestamp:intent.quoteTimestamp,priceTolerance:intent.priceTolerance,marginEstimate:intent.marginEstimate,expires:intent.expires,nonce:intent.nonce});
}
async function verifyConfirmation(intent,device,signature){
 if(!device||device.id!==intent.deviceId||device.accountBinding!==intent.accountBinding||typeof signature!=="string"||signature.length>100||typeof device.confirmationPublicKey!=="string")return false;
 try{
  const key=await crypto.subtle.importKey("spki",from64(device.confirmationPublicKey),{name:"ECDSA",namedCurve:"P-256"},false,["verify"]),sig=from64(signature);
  return sig.length===64&&await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},key,sig,new TextEncoder().encode(confirmationPayload(intent)));
 }catch{return false}
}
export async function confirmIntent(storage,{id:requested,deviceId,accountBinding,context,signature,send,now=Date.now(),clock=Date.now,requireEnabled=false}){
 const intent=await storage.get("intent");
 if(!intent||intent.id!==requested||intent.deviceId!==deviceId||intent.accountBinding!==accountBinding)fail("INTENT_DENIED",403);
 if(intent.status!=="PREPARED")return {id:intent.id,status:intent.status};
 if(intent.expires<=now)fail("INTENT_EXPIRED");
 if(!await verifyConfirmation(intent,await storage.get("device"),signature))fail("MANUAL_CONFIRMATION_REQUIRED",403);
 validateTradeContext({...context,now});validateVolume(intent.volume,context.condition);
 if(Date.parse(context.quote.timestamp)<=Date.parse(intent.quoteTimestamp))fail("NEW_QUOTE_REQUIRED");
 const nextBid=scaled(context.quote.bid.toFixed(context.condition.point_digits)),nextAsk=scaled(context.quote.ask.toFixed(context.condition.point_digits));
 if(intent.side==="buy"?nextAsk>scaled(intent.ask):nextBid<scaled(intent.bid))fail("PRICE_CHANGED");
 // Persist before transport. If process dies here or ACK is missing, do not send again.
 const claimed=await storage.transaction(async tx=>{
  const current=await tx.get("intent"),device=await tx.get("device");
  if(!current||current.id!==intent.id||current.status!=="PREPARED")return false;
  if(await tx.get("authBlocked")||requireEnabled&&(await tx.get("tradeEnabled")!==true||await tx.get("tradeAuthBlocked"))||device?.id!==deviceId||device.accountBinding!==accountBinding||current.expires<=clock())fail("INTENT_DENIED",403);
  validateTradeContext({...context,now:clock()});
  await persist(tx,{...current,status:"SENDING",startedAt:now});return true;
 });
 if(!claimed){const current=await storage.get("intent");return {id:intent.id,status:current?.id===intent.id?current.status:"UNKNOWN"}}
 let ack;
 try{ack=await send({instrument:intent.instrument,side:intent.side,volume:intent.volume},intent.idempotencyKey)}catch(e){
  const status=e?.noDispatch===true?"FAILED":"UNKNOWN",reason=e?.noDispatch===true?"FAILED_PRE_SEND":null;await persist(storage,{...intent,status,reason});return {id:intent.id,status,reason};
 }
 if(ack?.httpStatus!==202||ack.status!=="accepted"||!isAccount(ack.operation_id)||ack.client_request_id!==intent.idempotencyKey){
  await persist(storage,{...intent,status:"UNKNOWN"});return {id:intent.id,status:"UNKNOWN"};
 }
 await persist(storage,{...intent,status:"PENDING",operationId:ack.operation_id});return {id:intent.id,status:"PENDING"};
}
export async function reconcileIntent(storage,{id:requested,deviceId,accountBinding,lookup}){
 const intent=await storage.get("intent");if(!intent||intent.id!==requested||intent.deviceId!==deviceId||intent.accountBinding!==accountBinding)fail("INTENT_DENIED",403);
 if(intent.status==="SENDING"){if(Number.isFinite(intent.startedAt)&&Date.now()-intent.startedAt<15000)return {id:intent.id,status:"SENDING"};await persist(storage,{...intent,status:"UNKNOWN"});return {id:intent.id,status:"UNKNOWN"}}
 if(intent.status!=="PENDING")return {id:intent.id,status:intent.status};
 let result;try{result=await lookup(intent.operationId)}catch{return {id:intent.id,status:"PENDING"}}
 if(result?.operation_id!==intent.operationId||result?.client_request_id!==intent.idempotencyKey||result?.request_type&&result.request_type!==(intent.kind==="close"?"close_position":"open_position")||!["pending","confirmed","failed","rejected"].includes(result.status))return {id:intent.id,status:"PENDING"};
 const status=result.status.toUpperCase();await persist(storage,{...intent,status});return {id:intent.id,status};
}

export async function cancelIntent(storage,{id:requested,deviceId,accountBinding}){return storage.transaction(async tx=>{
 const intent=await tx.get("intent");if(!intent||intent.id!==requested||intent.deviceId!==deviceId||intent.accountBinding!==accountBinding)fail("INTENT_DENIED",403);
 if(intent.status==="PREPARED"){await persist(tx,{...intent,status:"CANCELLED"});return {id:intent.id,status:"CANCELLED"}}
 return {id:intent.id,status:intent.status};
})}

// Only a directly observed broker transaction with the exact signed request correlation can resolve UNKNOWN.
export async function reconcileEvent(storage,{deviceId,accountBinding,id:requested,event}){
 return storage.transaction(async tx=>{
  const intent=await tx.get("intent");if(!intent||intent.id!==requested||intent.deviceId!==deviceId||intent.accountBinding!==accountBinding)fail("INTENT_DENIED",403);
  if(!["UNKNOWN","PENDING","SENDING"].includes(intent.status))return {id:intent.id,status:intent.status};
  if(!event||event.client_request_id!==intent.idempotencyKey||!isAccount(event.operation_id)||intent.operationId&&event.operation_id!==intent.operationId||!["success","rejected","failed"].includes(event.status))return {id:intent.id,status:intent.status};
  const status=event.status==="success"?"CONFIRMED":event.status.toUpperCase();await persist(tx,{...intent,operationId:event.operation_id,status});return {id:intent.id,status};
 });
}
