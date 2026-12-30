import {test} from "node:test";
import assert from "node:assert/strict";
import {b64,from64,isAdmin,createSignerRecord,loadSigner,sealApi,loadApi,signedGetHeaders,validatedAccessPoint,probeDemo,getPaths,PilotError,newBudget,retryDelayMs} from "../src/core.mjs";
import worker,{DemoPilot} from "../src/worker.mjs";
const account="123456",api="exnsk-synthetic-example",gateway="https://api.exness-api.com",ap="https://ap-example.exness-api.com";
const master=b64(new Uint8Array(32).fill(11)),admin="synthetic-admin-token-not-a-real-credential-00000000000001";
const paths=getPaths(account);
const seed="9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60";
const prefix="302e020100300506032b657004220420";
const raw=Uint8Array.from((prefix+seed).match(/../g),s=>parseInt(s,16));
const signer=await crypto.subtle.importKey("pkcs8",raw,{name:"Ed25519"},false,["sign"]);
const op=(suffix,id)=>({http_method:"GET",path:suffix,api_operation_id:id,rate_limit:{limit:15,window_seconds:1}});
const fixture=()=>({
 [paths.discovery]:{account_id:account,access_point:ap},
 [paths.account]:{account_id:account,is_demo:true,stream_id:"demo-stream",settings:{currency:"USD"}},
 [paths.limits]:{limits:{rest:{global_account_rate:{limit:15,window_seconds:1},methods:[
  op("/v1/configuration/accounts/{account_id}/account","account"),
  op("/v1/configuration/accounts/{account_id}/limits","limits"),
  op("/v1/configuration/accounts/{account_id}/instruments","instrument-list"),
  op("/v1/configuration/accounts/{account_id}/instruments/{instrument}/conditions","conditions"),
  op("/v1/trading/accounts/{account_id}/snapshot","snapshot")
 ]}}},
 [paths.instruments]:{instruments:["XAUUSD"]},
 [paths.conditions]:{instrument:"XAUUSD"},
 [paths.snapshot]:{account_id:account,account_state:{balance:"499.63",equity:"499.63",used_margin:"0"},positions:[],orders:[]}
});
function harness(overrides={}){
 const data={...fixture(),...overrides};const calls=[];
 return {calls,fetcher:async(url,options)=>{
  const u=new URL(url),path=u.pathname+u.search;calls.push({url,method:options.method,headers:new Headers(options.headers)});
  assert.equal(options.method,"GET");assert.equal(options.redirect,"manual");assert.equal(new Headers(options.headers).get("exn-idempotency-key"),"");
  assert.equal(u.origin,path===paths.discovery?gateway:ap);
  if(data[path] instanceof Response)return data[path];
  assert.ok(Object.hasOwn(data,path));return Response.json(data[path]);
 }};
}
const probe=fetcher=>probeDemo({account,gateway,api,key:signer,fetcher});
const expectCode=(p,code)=>assert.rejects(p,e=>e instanceof PilotError&&e.code===code);

test("known dummy Ed25519 request signing vector matches exact payload and signature",async()=>{
 const h=await signedGetHeaders(api,signer,paths.discovery,1773656070123);
 assert.equal(h["EXN-SIGN"],"l-H_Acia8YoTjKFMg-3fon3NOEX8TalNVA7c01DQ9dHb7pVBJC4y06qC-DbpETzh1KToiOprqEV6uzN3t69ICQ");
 assert.equal(h["EXN-DATA"],"eyJhcGlfa2V5IjoiZXhuc2stc3ludGhldGljLWV4YW1wbGUiLCJpZGVtcG90ZW5jeV9rZXkiOiIiLCJ0aW1lc3RhbXAiOjE3NzM2NTYwNzAxMjMsInNpZ25fdmVyc2lvbiI6MSwibWV0aG9kIjoiR0VUIiwicGF0aCI6Ii92MS90cmFkaW5nL2FjY2Vzcy1wb2ludD9hY2NvdW50X2lkPTEyMzQ1NiIsImJvZHlfaGFzaCI6IjQ3REVRcGo4SEJTYS1fVEltVy01SkNldVFlUmttNU5NcEpXWkczaFN1RlUifQ");
});
test("generated key is encrypted, private import nonexportable, account-bound and paired",async()=>{
 const record=await createSignerRecord(master,account);
 assert.equal(from64(record.publicKey).length,44);
 assert.deepEqual(Object.keys(record).sort(),["encrypted","publicKey"]);
 assert.equal(record.encrypted.v,1);assert.equal(from64(record.encrypted.iv).length,12);
 const key=await loadSigner(master,account,record.encrypted);
 assert.equal(key.extractable,false);
 const pub=await crypto.subtle.importKey("spki",from64(record.publicKey),"Ed25519",false,["verify"]);
 const b=new TextEncoder().encode("test");
 assert.ok(await crypto.subtle.verify("Ed25519",pub,await crypto.subtle.sign("Ed25519",key,b),b));
 await expectCode(loadSigner(master,"123457",record.encrypted),"ENVELOPE_INVALID");
 const idRecord=await sealApi(master,account,api);
 assert.ok(!JSON.stringify(idRecord).includes(api));assert.equal(await loadApi(master,account,idRecord),api);
 await expectCode(loadApi(master,"123457",idRecord),"ENVELOPE_INVALID");
});
test("authentication requires correct protected admin credential",async()=>{
 assert.equal(await isAdmin("Bearer "+admin,admin),true);
 for(const v of [null,"Bearer incorrect","Basic "+admin,admin])assert.equal(await isAdmin(v,admin),false);
 assert.equal(await isAdmin("Bearer short","short"),false);
});
test("discovery host exact allowlist rejects SSRF redirects and non-TLS",()=>{
 assert.equal(validatedAccessPoint(ap),ap);
 for(const u of ["http://ap-x.exness.com","https://ap-x.exness.com.evil.test","https://user@ap-x.exness.com","https://ap-x.exness.com:444","https://ap-x.exness.com/private","https://api.exness.com","https://127.0.0.1","https://ap-x.exness.com?secret=1"])assert.throws(()=>validatedAccessPoint(u),PilotError);
});
test("read-only demo probe checks account, quotas, instrument and snapshot in order",async()=>{
 const h=harness();const result=await probe(h.fetcher);
 assert.equal(h.calls.length,6);
 assert.deepEqual(h.calls.map(c=>new URL(c.url).pathname+new URL(c.url).search),Object.values(paths));
 assert.equal(result.isDemo,true);assert.equal(result.maskedAccount,"••••3456");
 assert.equal(result.balance,"499.63");assert.equal(result.tradeEnabled,false);assert.equal(result.quoteVerified,false);
 assert.ok(!JSON.stringify(result).includes(api));
});
test("real, missing demo marker and wrong identity fail closed after account verification",async()=>{
 for(const details of [{account_id:account,is_demo:false,stream_id:"real"},{account_id:account,stream_id:"unknown"},{account_id:"999999",is_demo:true,stream_id:"demo"},{account_id:account,is_demo:true,stream_id:""}]){
  const h=harness({[paths.account]:details});await expectCode(probe(h.fetcher),"ACCOUNT_NOT_DEMO");assert.equal(h.calls.length,2);
 }
});
test("bad discovery account or malicious host stops before second request",async()=>{
 const h1=harness({[paths.discovery]:{account_id:"999999",access_point:ap}});await expectCode(probe(h1.fetcher),"DISCOVERY_ACCOUNT_MISMATCH");assert.equal(h1.calls.length,1);
 const h2=harness({[paths.discovery]:{account_id:account,access_point:"https://evil.test"}});await expectCode(probe(h2.fetcher),"ACCESS_POINT_INVALID");assert.equal(h2.calls.length,1);
});
test("401, 403, 429 and redirect are terminal for each probe",async()=>{
 for(const status of [401,403,429,302]){
   const h=harness({[paths.discovery]:new Response("",{status})});
   await expectCode(probe(h.fetcher),status===429?"DISCOVERY_BROKER_429":[401,403].includes(status)?"DISCOVERY_AUTH_"+status:"DISCOVERY_HTTP_302");
   assert.equal(h.calls.length,1);
 }
});
test("snapshot identity mismatch, missing data, and quota failure do not report connected",async()=>{
 const a=harness({[paths.snapshot]:{account_id:"999999",account_state:{balance:"1"},positions:[],orders:[]}});await expectCode(probe(a.fetcher),"ACCOUNT_MISMATCH");
 const b=harness({[paths.snapshot]:{account_id:account,account_state:{balance:null,equity:"1"},positions:[],orders:[]}});await expectCode(probe(b.fetcher),"SNAPSHOT_INVALID");
 const c=harness({[paths.limits]:{limits:{rest:{global_account_rate:{limit:10,window_seconds:1},methods:[]}}}});await expectCode(probe(c.fetcher),"LIMITS_INVALID");
 assert.equal(c.calls.length,3);
});
function request(path,method="POST",token=admin,body=null,origin=null){
 const headers={Authorization:"Bearer "+token};if(body!==null)headers["Content-Type"]="application/json";if(origin)headers.Origin=origin;
 return new Request("https://private.example.test"+path,{method,headers,body:body===null?undefined:JSON.stringify(body)});
}
function local(){
 const map=new Map();const env={PILOT_ADMIN_TOKEN:admin,PILOT_MASTER_KEY:master,DEMO_ACCOUNT_ID:account};
 const storage={get:async k=>map.get(k),put:async(k,v)=>map.set(k,v),delete:async k=>map.delete(k)};
 const object=new DemoPilot({storage},env);
 env.PILOT={idFromName:s=>s,get:()=>object};
 return {env,map};
}
test("outer worker blocks unauthenticated, cross-origin, generic proxy and orders",async()=>{
 const {env}=local();
 for(const [path,method,token,origin,status] of [["/setup/public-key","POST","wrong",null,401],["/setup/public-key","POST",admin,"https://other.test",401],["/orders","POST",admin,null,404],["/v1/trading/accounts/123456/positions","POST",admin,null,404],["/probe","GET",admin,null,404],["/probe?proxy=1","POST",admin,null,403]]){
  assert.equal((await worker.fetch(request(path,method,token,null,origin),env)).status,status);
 }
 const health=await (await worker.fetch(request("/health","GET",""),env)).json();assert.equal(health.tradeEnabled,false);
});
test("public key generated once, configuration binds fixed account, no private secrets returned",async()=>{
 const {env,map}=local();
 const first=await (await worker.fetch(request("/setup/public-key"),env)).json();
 assert.equal(first.ok,true);assert.equal(first.configured,false);
 const second=await (await worker.fetch(request("/setup/public-key"),env)).json();assert.equal(second.publicKey,first.publicKey);
 const bad=await worker.fetch(request("/setup/configure","POST",admin,{account:"654321",gateway,apiId:api}),env);assert.equal(bad.status,400);
 const good=await worker.fetch(request("/setup/configure","POST",admin,{account,gateway,apiId:api}),env);assert.equal(good.status,200);
 const record=map.get("pilot");assert.ok(record.api.cipher);assert.ok(record.signer.cipher);
 assert.ok(!JSON.stringify(record).includes(api));assert.ok(!JSON.stringify(record).includes(seed));
 const again=await worker.fetch(request("/setup/configure","POST",admin,{account,gateway,apiId:api}),env);assert.equal(again.status,409);
});

test("instrument conditions and required decimal strings fail closed; omitted optional lists are unknown",async()=>{
 let h=harness({[paths.conditions]:{}});await expectCode(probe(h.fetcher),"INSTRUMENT_MISMATCH");
 h=harness({[paths.snapshot]:{account_id:account,account_state:{balance:"20",equity:"20",used_margin:"0"}}});
 const result=await probe(h.fetcher);assert.equal(result.positions,null);assert.equal(result.orders,null);assert.equal(result.usedMargin,"0");
 for(const state of [{balance:20,equity:"20",used_margin:"0"},{balance:"20",equity:"20"},{balance:"20",equity:"20",used_margin:0}]){
  h=harness({[paths.snapshot]:{account_id:account,account_state:state}});await expectCode(probe(h.fetcher),"SNAPSHOT_INVALID");
 }
});
test("global rate counts bootstrap requests and persists charge across later probes",async()=>{
 const f=fixture(),limits=f[paths.limits];limits.limits.rest.global_account_rate={limit:3,window_seconds:60};
 const h=harness({[paths.limits]:limits}),budget=newBudget();let writes=0;const now=()=>1_000_000;
 await expectCode(probeDemo({account,gateway,api,key:signer,fetcher:h.fetcher,budget,now,persistBudget:async()=>writes++}),"LOCAL_RATE_LIMIT");
 assert.equal(h.calls.length,4);assert.equal(budget.hits.length,3);assert.ok(writes>=4);
 const next=harness();await expectCode(probeDemo({account,gateway,api,key:signer,fetcher:next.fetcher,budget,now:()=>1_000_001}),"LOCAL_RATE_LIMIT");assert.equal(next.calls.length,1);
});
test("broker Retry-After and retry_after are carried into subsequent probe without calls",async()=>{
 const budget=newBudget(),start=1_000_000,h=harness({[paths.discovery]:new Response(JSON.stringify({retry_after:180}),{status:429,headers:{"Content-Type":"application/json","Retry-After":"120"}})});
 await expectCode(probeDemo({account,gateway,api,key:signer,fetcher:h.fetcher,budget,now:()=>start}),"DISCOVERY_BROKER_429");
 assert.equal(budget.blockedUntil,start+180_000);
 let calls=0;await expectCode(probeDemo({account,gateway,api,key:signer,fetcher:async()=>{calls++;throw Error()},budget,now:()=>start+60_000}),"BROKER_COOLDOWN");assert.equal(calls,0);
 assert.ok(retryDelayMs("600",null,start)>=600_000);
});
test("oversized response fails closed and whitespace stream not admitted",async()=>{
 const a=harness({[paths.discovery]:new Response(JSON.stringify({blob:"x".repeat(515_000)}),{headers:{"Content-Type":"application/json"}})});await expectCode(probe(a.fetcher),"RESPONSE_TOO_LARGE");
 const b=harness({[paths.account]:{account_id:account,is_demo:true,stream_id:"   "}});await expectCode(probe(b.fetcher),"ACCOUNT_NOT_DEMO");
});
test("simultaneous key generation reuses same key, protected local reset never revokes broker key",async()=>{
 const {env,map}=local();
 const both=await Promise.all([worker.fetch(request("/setup/public-key"),env),worker.fetch(request("/setup/public-key"),env)]);const [a,b]=await Promise.all(both.map(x=>x.json()));assert.equal(a.publicKey,b.publicKey);
 const denied=await worker.fetch(request("/setup/reset","POST",admin,{account,confirm:"no"}),env);assert.equal(denied.status,400);assert.equal(map.get("pilot").publicKey,a.publicKey);
 const ok=await worker.fetch(request("/setup/reset","POST",admin,{account,confirm:"CLEAR_LOCAL_PILOT_ONLY"}),env);assert.equal(ok.status,200);assert.equal((await ok.json()).brokerKeyRevoked,false);assert.equal(map.has("pilot"),false);
});

test("timeout is terminal and never retries",async()=>{
 let attempts=0;
 const fetcher=async(_url,{signal})=>{attempts++;return new Promise((_,reject)=>{const abort=()=>reject(new DOMException("dummy","AbortError"));if(signal.aborted)abort();else signal.addEventListener("abort",abort,{once:true})})};
 await expectCode(probeDemo({account,gateway,api,key:signer,fetcher,timeoutMs:2}),"DISCOVERY_TIMEOUT");assert.equal(attempts,1);
});
test("corrupted ciphertext and non-string API ID fail closed",async()=>{
 const r=await createSignerRecord(master,account);const damaged=from64(r.encrypted.cipher);damaged[0]^=255;
 await expectCode(loadSigner(master,account,{...r.encrypted,cipher:b64(damaged)}),"ENVELOPE_INVALID");
 await expectCode(sealApi(master,account,{toString:()=>api}),"API_ID_INVALID");
});
test("nested non-demo marker permanently blocks a configured pilot",async()=>{
 const {env,map}=local();
 await worker.fetch(request("/setup/public-key"),env);
 await worker.fetch(request("/setup/configure","POST",admin,{account,gateway,apiId:api}),env);
 const originalFetch=globalThis.fetch;
 let calls=0;
 try{
  globalThis.fetch=async(url,options)=>{calls++;assert.equal(options.method,"GET");return Response.json({account_id:account,access_point:ap,extra:{isDemo:false}})};
  const first=await worker.fetch(request("/probe"),env);assert.equal(first.status,502);assert.equal((await first.json()).code,"NOT_DEMO");assert.equal(map.get("authBlocked"),true);assert.equal(calls,1);
  map.set("lastProbe",Date.now()-61_000);
  const second=await worker.fetch(request("/probe"),env);assert.equal(second.status,423);assert.equal((await second.json()).code,"AUTH_BLOCKED");assert.equal(calls,1);
 }finally{globalThis.fetch=originalFetch}
});
