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
function request(path,method="POST",token=admin,body=null,origin=undefined){
 const headers={Authorization:"Bearer "+token};if(method==="POST"){headers["Content-Type"]="application/json";if(body===null)body={};if(origin===undefined&&path.startsWith("/setup/")||origin===undefined&&path.startsWith("/probe"))origin="https://private.example.test"}if(origin)headers.Origin=origin;
 return new Request("https://private.example.test"+path,{method,headers,body:body===null?undefined:JSON.stringify(body)});
}
function local(){
 const map=new Map();const env={PILOT_ADMIN_TOKEN:admin,PILOT_MASTER_KEY:master,DEMO_ACCOUNT_ID:account};
 const storage={get:async k=>map.get(k),put:async(k,v)=>{if(typeof k==="object"){for(const [n,x] of Object.entries(k))map.set(n,x)}else map.set(k,v)},delete:async k=>map.delete(k)};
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

test("admin form is same-origin and has no embedded credential; pair is one-use and signed overview rejects replay",async()=>{
 const {env,map}=local();
 const page=await worker.fetch(request("/admin","GET",""),env);
 assert.equal(page.status,200);assert.ok(page.headers.get("Content-Security-Policy").includes("frame-ancestors 'none'"));assert.ok(!(await page.text()).includes(admin));
 const post=(path,body,token="")=>worker.fetch(request(path,"POST",token,body),env);
 assert.equal((await post("/setup/pair",{},admin)).status,409);
 map.set("pilot",{account,api:{test:true}});map.set("verified",{isDemo:true,balance:"500",checkedAt:new Date().toISOString()});
 const p=await (await post("/setup/pair",{},admin)).json();
 const keys=await crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign","verify"]);
 const pub=b64(await crypto.subtle.exportKey("spki",keys.publicKey));
 const paired=await (await post("/device/pair",{code:p.code,publicKey:pub})).json();assert.ok(paired.deviceId);
 assert.equal((await post("/device/pair",{code:p.code,publicKey:pub})).status,403);
 const c=await (await post("/device/challenge",{deviceId:paired.deviceId,path:"/demo/overview"})).json();
 const {challengePayload}=await import("../src/device.mjs");
 const bytes=new TextEncoder().encode(challengePayload(paired.deviceId,paired.accountBinding,"/demo/overview",c.nonce,c.expires));
 const signature=b64(await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},keys.privateKey,bytes));
 const input={deviceId:paired.deviceId,nonce:c.nonce,signature};
 assert.equal((await post("/demo/overview",{...input,signature:b64(new Uint8Array(64))})).status,401);
 const overview=await (await post("/demo/overview",input)).json();assert.equal(overview.balance,"500");assert.equal(overview.tradeEnabled,false);
 assert.equal((await post("/demo/overview",input)).status,401);
});
test("reset preserves broker quota cooldown and refuses reset on auth lock",async()=>{
 const {env,map}=local();map.set("rateBudget",{hits:[],blockedUntil:Date.now()+60000});map.set("lastProbe",Date.now());
 const r=()=>worker.fetch(request("/setup/reset","POST",admin,{account,confirm:"CLEAR_LOCAL_PILOT_ONLY"}),env);
 assert.equal((await r()).status,200);assert.ok(map.has("rateBudget"));assert.ok(map.has("lastProbe"));
 map.set("authBlocked",true);assert.equal((await r()).status,423);
});

test("quote accepts only fresh XAUUSD tick and verifies demo provenance",async()=>{
 const {parseTick,wsCooldown}=await import("../src/quotes.mjs");
 const now=Date.now(),tick={instrument:"XAUUSD",bid:3549.527,ask:3549.727,timestamp:new Date(now).toISOString(),is_demo:true,account_id:account,stream_id:"demo-stream"};
 assert.equal(parseTick(tick,account,"demo-stream",now).bid,3549.527);
 for(const changed of [{bid:"3549.527"},{ask:1},{timestamp:new Date(now-16000).toISOString()},{instrument:"EURUSD"}])assert.equal(parseTick({...tick,...changed},account,"demo-stream",now),null);
 assert.throws(()=>parseTick({...tick,is_demo:false},account,"demo-stream",now),PilotError);
 assert.throws(()=>parseTick({...tick,stream_id:"other"},account,"demo-stream",now),PilotError);
 const rule={limit:1,window_seconds:90};
 const path="/v1/server-events/accounts/"+account+"/ws/ticks";
 const limits={websocket:{global_account_limits:{max_active_connections:1,connection_rate:rule,inbound_message_rate:rule},endpoints:[{path:"/v1/server-events/accounts/{account_id}/ws/ticks",connection_rate:rule,inbound_message_rate:rule,subscription_operation_rate:{ticks:rule}}]}};
 assert.equal(wsCooldown(limits,account,path),90000);
 assert.throws(()=>wsCooldown({},account,path),PilotError);
});
test("stale or invalid verification cannot pair; unpair preserves broker access and quota",async()=>{
 const {env,map}=local();
 const post=(path,body)=>worker.fetch(request(path,"POST",admin,body),env);
 map.set("pilot",{account,api:{dummy:true}});map.set("rateBudget",{hits:[],blockedUntil:123});
 for(const checkedAt of ["2025-01-01","invalid",new Date(Date.now()+86400000).toISOString()]){
  map.set("verified",{isDemo:true,checkedAt});assert.equal((await post("/setup/pair",{})).status,409);
 }
 map.set("verified",{isDemo:true,checkedAt:new Date().toISOString()});
 assert.equal((await post("/setup/pair",{})).status,200);
 map.set("device",{id:"synthetic"});
 assert.equal((await post("/setup/unpair",{confirm:"REMOVE_DEVICE_ONLY"})).status,200);
 assert.equal(map.has("device"),false);assert.equal(map.has("pilot"),true);assert.equal(map.has("rateBudget"),true);
});
test("manual demo intent rejects unsafe context and never duplicates dispatch after lost ACK",async()=>{
 const {prepareIntent,confirmIntent,reconcileIntent,confirmationPayload}=await import("../src/execution.mjs");
 const map=new Map(),storage={get:async key=>map.get(key),put:async(key,v)=>map.set(key,v)};let queue=Promise.resolve();storage.transaction=fn=>{const work=queue.then(()=>fn(storage));queue=work.catch(()=>{});return work};
 const now=Date.now(),stamp=new Date(now).toISOString(),deviceId="dummy-device",accountBinding="dummy-binding";
 const context={verified:{isDemo:true,positions:0,orders:0,checkedAt:stamp},condition:{instrument:"XAUUSD",trade_mode:"enabled",exec_mode:"market",point_digits:3,volume_min:"0.01",volume_max:"20",volume_step:"0.01"},quote:{isDemo:true,instrument:"XAUUSD",bid:3500,ask:3500.2,timestamp:stamp},marketOpen:true,marginAllowed:true};
 const params={deviceId,accountBinding,side:"buy",volume:"0.01",context,now};
 await expectCode(prepareIntent(storage,{...params,volume:"0.02"}),"VOLUME_DENIED");
 await expectCode(prepareIntent(storage,{...params,context:{...context,verified:{...context.verified,isDemo:false}}}),"DEMO_VERIFICATION_REQUIRED");
 const prepared=await prepareIntent(storage,params);let sends=0;
 const keys=await crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign","verify"]);map.set("device",{id:deviceId,accountBinding,confirmationPublicKey:b64(await crypto.subtle.exportKey("spki",keys.publicKey))});
 const signature=b64(await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},keys.privateKey,new TextEncoder().encode(confirmationPayload(map.get("intent")))));
 const send=async()=>{sends++;throw Error("unknown ack")};
 await expectCode(confirmIntent(storage,{...params,id:prepared.id,signature:"invalid",send}),"MANUAL_CONFIRMATION_REQUIRED");
 const confirm=()=>confirmIntent(storage,{...params,now:now+10,context:{...context,quote:{...context.quote,timestamp:new Date(now+1).toISOString()}},id:prepared.id,signature,send});
 const outcomes=await Promise.all([confirm(),confirm()]);assert.ok(outcomes.some(x=>x.status==="UNKNOWN"));assert.equal((await confirm()).status,"UNKNOWN");assert.equal(sends,1);
 await expectCode(prepareIntent(storage,params),"INTENT_ACTIVE");
 assert.equal((await reconcileIntent(storage,{id:prepared.id,deviceId,accountBinding,lookup:async()=>{throw Error("must not call")}})).status,"UNKNOWN");
});

test("device refreshes stale snapshot once, keeps cached data on temporary failure, locks on stream change",async()=>{
 const {env,map}=local(),native=(path,body)=>worker.fetch(request(path,"POST","",body),env),adminCall=(path,body)=>worker.fetch(request(path,"POST",admin,body),env);
 const original=globalThis.fetch;
 try{
  assert.equal((await adminCall("/setup/public-key")).status,200);
  assert.equal((await adminCall("/setup/configure",{account,apiId:api,gateway})).status,200);
  let h=harness();globalThis.fetch=h.fetcher;
  assert.equal((await adminCall("/probe")).status,200);
  const pairing=await (await adminCall("/setup/pair",{})).json(),keys=await crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign","verify"]);
  const d=await (await native("/device/pair",{code:pairing.code,publicKey:b64(await crypto.subtle.exportKey("spki",keys.publicKey))})).json();
  const {challengePayload}=await import("../src/device.mjs");
  async function read(){
   map.delete("challenge");
   const c=await (await native("/device/challenge",{deviceId:d.deviceId,path:"/demo/overview"})).json();
   const signature=b64(await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},keys.privateKey,new TextEncoder().encode(challengePayload(d.deviceId,d.accountBinding,"/demo/overview",c.nonce,c.expires))));
   return native("/demo/overview",{deviceId:d.deviceId,nonce:c.nonce,signature});
  }
  function age(){map.set("verified",{...map.get("verified"),checkedAt:new Date(Date.now()-61000).toISOString()});map.set("lastProbe",Date.now()-61000)}
  age();const snapshot=fixture()[paths.snapshot];h=harness({[paths.snapshot]:{...snapshot,account_state:{...snapshot.account_state,balance:"501.00"}}});globalThis.fetch=h.fetcher;
  const updated=await (await read()).json();assert.equal(updated.balance,"501.00");assert.equal(updated.stale,false);assert.equal(h.calls.length,6);
  await read();assert.equal(h.calls.length,6);
  age();h=harness({[paths.discovery]:new Response("",{status:503})});globalThis.fetch=h.fetcher;
  const cached=await (await read()).json();assert.equal(cached.balance,"501.00");assert.equal(cached.stale,true);assert.equal(cached.tradeEnabled,false);assert.equal(h.calls.length,1);
  age();h=harness({[paths.account]:{account_id:account,is_demo:true,stream_id:"changed",settings:{currency:"USD"}}});globalThis.fetch=h.fetcher;map.set("quote",{isDemo:true});
  const denied=await read();assert.equal(denied.status,502);assert.equal(map.get("authBlocked"),true);assert.equal(map.has("quote"),false);assert.equal(map.has("verified"),false);
 }finally{globalThis.fetch=original}
});
test("quote preflight subscribes once, waits for ack, validates tick, and closes socket",async()=>{
 const {readQuote}=await import("../src/quotes.mjs"),now=Date.now(),rule={limit:5,window_seconds:1};
 const limits={websocket:{global_account_limits:{max_active_connections:1,connection_rate:rule,inbound_message_rate:rule},endpoints:[{path:"/v1/server-events/accounts/{account_id}/ws/ticks",connection_rate:rule,inbound_message_rate:rule,subscription_operation_rate:{ticks:rule}}]}};
 const listeners={},sent=[],closed=[];
 const ws={accept(){},addEventListener(t,fn){listeners[t]=fn},send(msg){sent.push(JSON.parse(msg));queueMicrotask(()=>{
  listeners.message({data:JSON.stringify({id:"amy-pilot-ticks",code:200})});
  listeners.message({data:JSON.stringify({account_id:account,is_demo:true,stream_id:"demo-stream",instrument:"XAUUSD",bid:3500,ask:3500.2,timestamp:new Date(now).toISOString()})});
 })},close(){closed.push(true)}};
 let attempts=0,charged=0;
 const quote=await readQuote({account,stream:"demo-stream",accessPoint:ap,limits,api,key:signer,now:()=>now,beforeConnect:async()=>charged++,fetcher:async(url,options)=>{
  attempts++;assert.equal(options.method,"GET");assert.ok(options.headers["EXN-SIGN"]);assert.equal(options.headers.Upgrade,"websocket");assert.equal(url,ap+"/v1/server-events/accounts/"+account+"/ws/ticks");
  return {status:101,webSocket:ws,headers:new Headers({"Sec-WebSocket-Protocol":"exness-ws-protocol"})};
 }});
 assert.equal(attempts,1);assert.equal(charged,1);assert.equal(sent.length,1);assert.equal(sent[0].subscribe["send-last-ticks-on-subscribe"],true);assert.equal(quote.bid,3500);assert.equal(closed.length,1);
});
test("admin rejects missing Origin and wrong JSON; auth failure can recheck same signer after cooldown",async()=>{
 const {env,map}=local(),adminCall=(path,body)=>worker.fetch(request(path,"POST",admin,body),env);
 assert.equal((await worker.fetch(request("/setup/public-key","POST",admin,{},null),env)).status,401);
 assert.equal((await worker.fetch(new Request("https://private.example.test/setup/public-key",{method:"POST",headers:{Origin:"https://private.example.test",Authorization:"Bearer "+admin,"Content-Type":"text/plain"},body:"{}"}),env)).status,415);
 const created=await (await adminCall("/setup/public-key",{})).json();
 assert.equal((await adminCall("/setup/configure",{account,apiId:api,gateway})).status,200);
 const original=globalThis.fetch;
 try{
  let h=harness({[paths.discovery]:new Response("",{status:401})});globalThis.fetch=h.fetcher;
  assert.equal((await adminCall("/probe",{})).status,502);
  assert.ok(map.get("authRetryAfter")>Date.now());assert.equal(map.has("authBlocked"),false);
  assert.equal((await adminCall("/probe",{})).status,429);assert.equal(h.calls.length,1);
  map.set("lastProbe",Date.now()-61000);map.set("authRetryAfter",Date.now()-1);h=harness();globalThis.fetch=h.fetcher;
  assert.equal((await adminCall("/probe",{})).status,200);
  assert.equal(map.has("authRetryAfter"),false);assert.equal((await (await adminCall("/setup/public-key",{})).json()).publicKey,created.publicKey);
 }finally{globalThis.fetch=original}
});
