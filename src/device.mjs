import {b64url,from64,PilotError} from "./core.mjs";
const enc=new TextEncoder();
const random=()=>b64url(crypto.getRandomValues(new Uint8Array(24)));
const digest=async value=>b64url(await crypto.subtle.digest("SHA-256",enc.encode(value)));
const deny=(code,status=400)=>{throw new PilotError(code,status)};
export async function freshVerified(storage,account,now=Date.now()){
 const record=await storage.get("pilot"),v=await storage.get("verified"),time=Date.parse(v?.checkedAt);
 if(!record?.api||record.account!==account||v?.isDemo!==true||!Number.isFinite(time)||time>now+1000||now-time>300000||await storage.get("authBlocked"))deny("VERIFY_FIRST",409);
 return v;
}
export async function issuePair(storage,account,now=Date.now()){
 await freshVerified(storage,account,now);
 if(await storage.get("device"))deny("DEVICE_ALREADY_PAIRED",409);
 const code=random();await storage.put("pair",{hash:await digest(code),expires:now+300000,attempts:0});return {code,expiresIn:300};
}
export async function pairDevice(storage,input,account,now=Date.now()){
 const shape=Object.keys(input).sort().join(",");if(!["code,publicKey","code,confirmationPublicKey,publicKey"].includes(shape)||typeof input.code!=="string"||!/^[-_A-Za-z0-9]{32}$/.test(input.code)||typeof input.publicKey!=="string"||input.publicKey.length>160)deny("PAIR_INVALID");
 if(await storage.get("device"))deny("PAIR_DENIED",403);await freshVerified(storage,account,now);
 const p=await storage.get("pair");if(!p||p.expires<=now||p.attempts>=5)deny("PAIR_EXPIRED",409);
 await storage.put("pair",{...p,attempts:p.attempts+1});
 if(await digest(input.code)!==p.hash)deny("PAIR_INVALID",401);
 let key;try{key=await crypto.subtle.importKey("spki",from64(input.publicKey),{name:"ECDSA",namedCurve:"P-256"},false,["verify"])}catch{deny("DEVICE_KEY_INVALID")}
 if(key.algorithm.namedCurve!=="P-256")deny("DEVICE_KEY_INVALID");
 let confirmationPublicKey=null;if(shape.includes("confirmationPublicKey")){if(typeof input.confirmationPublicKey!=="string"||input.confirmationPublicKey.length>160||input.confirmationPublicKey===input.publicKey)deny("CONFIRMATION_KEY_INVALID");try{const c=await crypto.subtle.importKey("spki",from64(input.confirmationPublicKey),{name:"ECDSA",namedCurve:"P-256"},false,["verify"]);if(c.algorithm.namedCurve!=="P-256")deny("CONFIRMATION_KEY_INVALID");confirmationPublicKey=input.confirmationPublicKey}catch{deny("CONFIRMATION_KEY_INVALID")}}
 const id=random(),accountBinding=random();await storage.put("device",{id,account,accountBinding,publicKey:input.publicKey,confirmationPublicKey});await storage.delete("pair");return {deviceId:id,accountBinding};
}
export async function issueChallenge(storage,input,account,now=Date.now()){
 const shape=Object.keys(input).sort().join(",");const v3=shape==="bodyHash,deviceId,path";
 if(!v3&&(shape!=="deviceId,path"||!["/demo/overview","/demo/quote"].includes(input.path)))deny("CHALLENGE_INVALID");
 if(v3&&(!["/demo/capabilities","/demo/prepare","/demo/confirm","/demo/status","/demo/cancel","/demo/terminal/positions","/demo/terminal/candles","/demo/terminal/history","/demo/close/prepare","/demo/close/confirm","/demo/terminal/quote"].includes(input.path)||typeof input.bodyHash!=="string"||!/^[-_A-Za-z0-9]{43}$/.test(input.bodyHash)))deny("CHALLENGE_INVALID");
 const d=await storage.get("device");if(!d||d.account!==account||d.id!==input.deviceId||await storage.get("authBlocked"))deny("DEVICE_DENIED",401);
 const previous=await storage.get("challenge");if(previous&&now-previous.created<500)deny("CHALLENGE_COOLDOWN",429);
 const nonce=random(),created=now,expires=now+30000;
 await storage.put("challenge",{deviceId:d.id,path:input.path,nonce,created,expires,bodyHash:v3?input.bodyHash:null});return {nonce,expires};
}
export function challengePayload(deviceId,accountBinding,path,nonce,expires,bodyHash=null){return JSON.stringify({v:bodyHash?3:1,deviceId,accountBinding,method:"POST",path,nonce,expires,bodyHash:bodyHash??"47DEQpj8HBSa-_TImW-5JCeuQeRkm5NMpJWZG3hSuFU"})}
export async function verifyDevice(storage,input,account,path,now=Date.now()){
 const shape=Object.keys(input).sort().join(",");const v3=shape==="deviceId,nonce,payload,signature";
 if((!v3&&shape!=="deviceId,nonce,signature")||typeof input.signature!=="string"||input.signature.length>100||v3&&(typeof input.payload!=="string"||input.payload.length>1024))deny("DEVICE_REQUEST_INVALID");
 const d=await storage.get("device"),c=await storage.get("challenge");
 if(!d||!c||d.id!==input.deviceId||c.deviceId!==d.id||d.account!==account||c.nonce!==input.nonce||c.path!==path||c.expires<=now||await storage.get("authBlocked"))deny("DEVICE_DENIED",401);
 if(v3!==!!c.bodyHash||v3&&await digest(input.payload)!==c.bodyHash)deny("DEVICE_DENIED",401);
 let valid=false;
 try{const key=await crypto.subtle.importKey("spki",from64(d.publicKey),{name:"ECDSA",namedCurve:"P-256"},false,["verify"]);const sig=from64(input.signature);
 if(sig.length===64)valid=await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},key,sig,enc.encode(challengePayload(d.id,d.accountBinding,c.path,c.nonce,c.expires,c.bodyHash)));}catch{}
 if(!valid)deny("DEVICE_DENIED",401);
 await storage.delete("challenge");if(v3){let payload;try{payload=JSON.parse(input.payload);if(!payload||Array.isArray(payload)||typeof payload!=="object")throw Error()}catch{deny("DEVICE_REQUEST_INVALID")};return {...d,payload}}return d;
}
export async function deviceOverview(storage,input,account,now=Date.now()){
 await verifyDevice(storage,input,account,"/demo/overview",now);return storedOverview(storage,now);
}
export async function storedOverview(storage,now=Date.now()){
 const verified=await storage.get("verified");if(!verified||verified.isDemo!==true)deny("VERIFY_FIRST",409);
 const stamp=Date.parse(verified.checkedAt);if(!Number.isFinite(stamp)||stamp>now+1000)deny("VERIFY_FIRST",409);return {...verified,stale:now-stamp>60000,tradeEnabled:false};
}
