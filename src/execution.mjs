// Pure demo intent state machine; actual broker transport is supplied only after review.
import {PilotError,b64url,from64} from "./core.mjs";
const fail=(code,status=409)=>{throw new PilotError(code,status)};
const id=()=>b64url(crypto.getRandomValues(new Uint8Array(24)));
const terminal=new Set(["CONFIRMED","REJECTED","FAILED","EXPIRED"]);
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
 const intent={id:id(),idempotencyKey:id(),nonce:id(),accountBinding,deviceId,side,volume,instrument:"XAUUSD",status:"PREPARED",created:now,expires:now+30000,bid:context.quote.bid,ask:context.quote.ask};
 await storage.transaction(async tx=>{
  const prior=await tx.get("intent");if(prior&&!terminal.has(prior.status)&&!(prior.status==="PREPARED"&&prior.expires<=now))fail("INTENT_ACTIVE");
  await tx.put("intent",intent);
 });
 return {id:intent.id,side,volume,instrument:"XAUUSD",expires:intent.expires,nonce:intent.nonce,bid:intent.bid,ask:intent.ask};
}
export function confirmationPayload(intent){
 return JSON.stringify({v:1,type:"manual-demo",intentId:intent.id,deviceId:intent.deviceId,accountBinding:intent.accountBinding,instrument:intent.instrument,side:intent.side,volume:intent.volume,bid:intent.bid,ask:intent.ask,expires:intent.expires,nonce:intent.nonce});
}
async function verifyConfirmation(intent,device,signature){
 if(!device||device.id!==intent.deviceId||device.accountBinding!==intent.accountBinding||typeof signature!=="string"||signature.length>100||typeof device.confirmationPublicKey!=="string")return false;
 try{
  const key=await crypto.subtle.importKey("spki",from64(device.confirmationPublicKey),{name:"ECDSA",namedCurve:"P-256"},false,["verify"]),sig=from64(signature);
  return sig.length===64&&await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},key,sig,new TextEncoder().encode(confirmationPayload(intent)));
 }catch{return false}
}
export async function confirmIntent(storage,{id:requested,deviceId,accountBinding,context,signature,send,now=Date.now()}){
 const intent=await storage.get("intent");
 if(!intent||intent.id!==requested||intent.deviceId!==deviceId||intent.accountBinding!==accountBinding)fail("INTENT_DENIED",403);
 if(intent.status!=="PREPARED")return {id:intent.id,status:intent.status};
 if(intent.expires<=now)fail("INTENT_EXPIRED");
 if(!await verifyConfirmation(intent,await storage.get("device"),signature))fail("MANUAL_CONFIRMATION_REQUIRED",403);
 validateTradeContext({...context,now});validateVolume(intent.volume,context.condition);
 // Persist before transport. If process dies here or ACK is missing, do not send again.
 const claimed=await storage.transaction(async tx=>{
  const current=await tx.get("intent"),device=await tx.get("device");
  if(!current||current.id!==intent.id||current.status!=="PREPARED")return false;
  if(await tx.get("authBlocked")||device?.id!==deviceId||device.accountBinding!==accountBinding||current.expires<=now)fail("INTENT_DENIED",403);
  await tx.put("intent",{...current,status:"SENDING"});return true;
 });
 if(!claimed){const current=await storage.get("intent");return {id:intent.id,status:current?.id===intent.id?current.status:"UNKNOWN"}}
 let ack;
 try{ack=await send({instrument:intent.instrument,side:intent.side,volume:intent.volume},intent.idempotencyKey)}catch{
  await storage.put("intent",{...intent,status:"UNKNOWN"});return {id:intent.id,status:"UNKNOWN"};
 }
 if(ack?.httpStatus!==202||typeof ack.operation_id!=="string"||!/^[A-Za-z0-9_-]{1,128}$/.test(ack.operation_id)||ack.client_request_id!==intent.idempotencyKey){
  await storage.put("intent",{...intent,status:"UNKNOWN"});return {id:intent.id,status:"UNKNOWN"};
 }
 await storage.put("intent",{...intent,status:"PENDING",operationId:ack.operation_id});return {id:intent.id,status:"PENDING"};
}
export async function reconcileIntent(storage,{id:requested,deviceId,accountBinding,lookup}){
 const intent=await storage.get("intent");if(!intent||intent.id!==requested||intent.deviceId!==deviceId||intent.accountBinding!==accountBinding)fail("INTENT_DENIED",403);
 if(intent.status==="SENDING"){await storage.put("intent",{...intent,status:"UNKNOWN"});return {id:intent.id,status:"UNKNOWN"}}
 if(intent.status!=="PENDING")return {id:intent.id,status:intent.status};
 let result;try{result=await lookup(intent.operationId)}catch{return {id:intent.id,status:"PENDING"}}
 if(result?.operation_id!==intent.operationId||result?.client_request_id!==intent.idempotencyKey||!["pending","confirmed","failed","rejected"].includes(result.status))return {id:intent.id,status:"PENDING"};
 const status=result.status.toUpperCase();await storage.put("intent",{...intent,status});return {id:intent.id,status};
}
