import {Miniflare,convertV4MiniflareOptions} from "/tmp/amy-exness-wrangler/node_modules/miniflare/dist/src/index.js";
import assert from "node:assert/strict";
import path from "node:path";
import {challengePayload} from "../src/device.mjs";
import {b64} from "../src/core.mjs";
const admin="synthetic-admin-token-not-a-real-credential-00000000000001",account="123456";
const master="CwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCws=";
const outboundCalls=[];
const ap="https://ap-example.exness-api.com",gateway="https://api.exness-api.com";
const base="/v1/configuration/accounts/"+account;
const method=(suffix,id)=>({http_method:"GET",path:suffix,api_operation_id:id,rate_limit:{limit:15,window_seconds:1}});
const data={
 ["/v1/trading/access-point?account_id="+account]:{account_id:account,access_point:ap},
 [base+"/account"]:{account_id:account,is_demo:true,stream_id:"dummy-demo",settings:{currency:"USD"}},
 [base+"/limits"]:{limits:{rest:{global_account_rate:{limit:15,window_seconds:1},methods:[
 method("/v1/configuration/accounts/{account_id}/account","account"),method("/v1/configuration/accounts/{account_id}/limits","limits"),
 method("/v1/configuration/accounts/{account_id}/instruments","instruments"),method("/v1/configuration/accounts/{account_id}/instruments/{instrument}/conditions","conditions"),
 method("/v1/trading/accounts/{account_id}/snapshot","snapshot")]}}},
 [base+"/instruments"]:{instruments:["XAUUSD"]},
 [base+"/instruments/XAUUSD/conditions"]:{instrument:"XAUUSD"},
 ["/v1/trading/accounts/"+account+"/snapshot"]:{account_id:account,account_state:{balance:"20",equity:"20",used_margin:"0"},positions:[],orders:[]}
};
const mf=new Miniflare(convertV4MiniflareOptions({
 compatibilityDate:"2026-12-30",
 modules:[{type:"ESModule",path:path.resolve("src/worker.mjs")},{type:"ESModule",path:path.resolve("src/core.mjs")},{type:"ESModule",path:path.resolve("src/admin.mjs")},{type:"ESModule",path:path.resolve("src/device.mjs")},{type:"ESModule",path:path.resolve("src/quotes.mjs")},{type:"ESModule",path:path.resolve("src/trade-controller.mjs")},{type:"ESModule",path:path.resolve("src/trade-risk.mjs")},{type:"ESModule",path:path.resolve("src/trade-feed.mjs")},{type:"ESModule",path:path.resolve("src/demo-transport.mjs")},{type:"ESModule",path:path.resolve("src/execution.mjs")}],
 modulesRoot:path.resolve("."),
 durableObjects:{PILOT:{className:"DemoPilot",useSQLite:true}},
 bindings:{PILOT_ADMIN_TOKEN:admin,PILOT_MASTER_KEY:master,DEMO_ACCOUNT_ID:account},
 outboundService:async req=>{
  const u=new URL(req.url),p=u.pathname+u.search;
  assert.equal(req.method,"GET");assert.ok([ap,gateway].includes(u.origin));
  assert.ok(Object.hasOwn(data,p));assert.equal(req.headers.get("EXN-IDEMPOTENCY-KEY"),"");
  assert.ok(req.headers.get("EXN-SIGN"));outboundCalls.push(p);
  return Response.json(data[p]);
 }
}));
async function req(route,body,token=admin,method="POST"){
 let options={method,headers:{Authorization:"Bearer "+token}};
 if(method==="POST"){options.headers["Content-Type"]="application/json";options.body=JSON.stringify(body??{});if(route.startsWith("/setup/")||route.startsWith("/probe"))options.headers.Origin="https://pilot.test"}
 return mf.dispatchFetch("https://pilot.test"+route,options);
}
try{
 const health=await req("/health",undefined,admin,"GET");assert.equal(health.status,200);assert.equal((await health.json()).tradeEnabled,false);
 const unauth=await req("/setup/public-key",undefined,"wrong");assert.equal(unauth.status,401);
 const created=await req("/setup/public-key");assert.equal(created.status,200);assert.equal((await created.json()).publicKey.length,60);
 const config=await req("/setup/configure",{account,apiId:"exnsk-synthetic-example",gateway});assert.equal(config.status,200);
 const probe=await req("/probe");assert.equal(probe.status,200);const result=await probe.json();assert.equal(result.isDemo,true);assert.equal(result.balance,"20");assert.equal(outboundCalls.length,6);
 const denied=await req("/orders",{side:"BUY"});assert.equal(denied.status,404);
 const again=await req("/probe");assert.equal(again.status,429);assert.equal(outboundCalls.length,6);
 const pairing=await req("/setup/pair",{});assert.equal(pairing.status,200);
 const pairCode=(await pairing.json()).code;
 const keys=await crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign","verify"]);
 const publicKey=b64(await crypto.subtle.exportKey("spki",keys.publicKey));
 const device=await (await req("/device/pair",{code:pairCode,publicKey},"")).json();assert.ok(device.deviceId);
 const challenge=await (await req("/device/challenge",{deviceId:device.deviceId,path:"/demo/overview"},"")).json();
 const signature=b64(await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},keys.privateKey,new TextEncoder().encode(challengePayload(device.deviceId,device.accountBinding,"/demo/overview",challenge.nonce,challenge.expires))));
 const signed={deviceId:device.deviceId,nonce:challenge.nonce,signature};
 const overview=await req("/demo/overview",signed,"");assert.equal(overview.status,200);assert.equal((await overview.json()).balance,"20");
 assert.equal((await req("/demo/overview",signed,"")).status,401);
 assert.equal((await req("/setup/unpair",{confirm:"REMOVE_DEVICE_ONLY"})).status,200);
 assert.equal((await req("/device/challenge",{deviceId:device.deviceId,path:"/demo/overview"},"")).status,401);
 console.log("workerd local smoke: durable object, Ed25519/AES-GCM, signed mock GET, no orders and cooldown PASS");
}finally{await mf.dispose()}
