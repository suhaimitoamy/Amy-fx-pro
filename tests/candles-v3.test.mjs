import test from 'node:test';
import assert from 'node:assert/strict';
import {terminalRequest,cleanBothCandles,readTerminal} from '../src/terminal-data.mjs';
import {b64,b64url,createSignerRecord,sealApi,PilotError} from '../src/core.mjs';
import {challengePayload} from '../src/device.mjs';
import worker,{DemoPilot} from '../src/worker.mjs';

const account='123456',other='123457',now=Date.parse('2026-12-30T12:00:25Z');
const path='/demo/terminal/candles',endpoint='/v1/market-data/accounts/123456/candles';
const origin='https://ap-example.exness-api.com',stream='synthetic-demo-stream';
const stamp=t=>new Date(t*1000).toISOString();
const price={open:'3500.10',high:'3501.40',low:'3499.25',close:'3500.30'};
const ask={open:'3500.27',high:'3501.82',low:'3499.43',close:'3500.59'};
const row=(t)=>({time:stamp(t),bid:{...price},ask:{...ask}});
const op=(max=1000,limit=15)=>({http_method:'GET',path:'/v1/market-data/accounts/{account_id}/candles',api_operation_id:'getCandleHistory',rate_limit:{limit,window_seconds:60},limits:{max_candles_per_request:max}});
const details=(max=1000,limit=15)=>({accessPoint:origin,stream,settings:{currency:'USD'},limits:{rest:{global_account_rate:{limit:100,window_seconds:60},methods:[op(max,limit)]}}});
const request=(tf='M3',max=1000,clock=now)=>terminalRequest(path,{timeframe:tf,priceSide:'both'},account,details(max),clock);
const span=r=>{const u=new URL(origin+r.url);return {lo:Date.parse(u.searchParams.get('from'))/1000,hi:Date.parse(u.searchParams.get('to'))/1000,u}};
const fail=(fn,code)=>assert.throws(fn,e=>e instanceof PilotError&&e.code===code);
const optin={timeframe:'M3',priceSide:'both'};

test('native M3 is 180 seconds, opt-in only, strict fixed signed request shapes',()=>{
 const r=request(),{lo,hi,u}=span(r);
 assert.equal(hi,Date.parse('2026-12-30T12:00:00Z')/1000);
 assert.equal(hi-lo,60*180);
 assert.equal(u.pathname,endpoint);
 assert.deepEqual(Object.fromEntries(u.searchParams),{instrument:'XAUUSD',price_type:'both',timeframe:'M3',from:stamp(lo).replace('.000Z','Z'),to:stamp(hi).replace('.000Z','Z')});
 for(const input of [{timeframe:'M3'},{timeframe:['M3'],priceSide:'both'},{timeframe:'M3',priceSide:'bid'},{timeframe:'M3',priceSide:'ask'},{timeframe:'M10',priceSide:'both'},{timeframe:'H2',priceSide:'both'},{timeframe:'__proto__',priceSide:'both'},{...optin,instrument:'EURUSD'},{...optin,account:other},{...optin,from:'anything'},{...optin,limit:1000},{...optin,contractVersion:3}]){
  fail(()=>terminalRequest(path,input,account,details(),now),'BAD_REQUEST');
 }
 fail(()=>terminalRequest('/demo/terminal/positions',optin,account,details(),now),'BAD_REQUEST');
 fail(()=>terminalRequest('/demo/terminal/history',optin,account,details(),now),'BAD_REQUEST');
});

test('all six legacy Bid responses are byte/key compatible, previous request range and 60 cap intact',()=>{
 for(const [tf,step] of Object.entries({M1:60,M5:300,M15:900,M30:1800,H1:3600,H4:14400})){
  const r=terminalRequest(path,{timeframe:tf},account,details(),now),{hi,lo,u}=span(r);
  assert.equal(hi,Math.floor((now/1000-5)/step)*step);
  assert.equal(hi-lo,100*step);
  assert.equal(u.searchParams.get('timeframe'),tf);
  assert.equal(u.searchParams.get('price_type'),'both');
  // Legacy remains tolerant of order and ignores Ask. It still selects latest 60
  // closed Bid rows, canonical old flat fields and no contractVersion field.
  const times=Array.from({length:100},(_,i)=>lo+i*step);
  const raw={candles:[row(hi),...times.toReversed().map(t=>({time:stamp(t),bid:price}))]};
  const expected={timeframe:tf,priceSide:'bid',rows:times.slice(-60).map(time=>({time:stamp(time),...price})),activeCandleAvailable:false};
  assert.equal(JSON.stringify(r.parse(raw)),JSON.stringify(expected));
  assert.ok(!Object.hasOwn(r.parse(raw),'contractVersion'));
  const modern=request(tf),modernSpan=span(modern);
  assert.equal(modernSpan.hi-modernSpan.lo,60*step);
  assert.equal(modern.parse({candles:[row(modernSpan.lo)]}).contractVersion,3);
 }
});

test('v3 retains independent broker Bid/Ask OHLC, no spread reconstruction, exact gap/empty and hi exclusion',()=>{
 const r=request(),{lo,hi}=span(r);
 const input={instrument:'XAUUSD',timeframe:'M3',price_type:'both',candles:[
  {...row(lo),volume:124},
  {...row(lo+360),time:new Date((lo+360)*1000).toISOString().replace('.000Z','+00:00')},
  {time:stamp(hi)} // defensive active boundary exclusion
 ]};
 const out=r.parse(input);
 assert.deepEqual(out,{contractVersion:3,timeframe:'M3',priceSide:'both',rows:[row(lo),row(lo+360)],activeCandleAvailable:false});
 assert.equal(out.rows.length,2); // one three-minute bar was absent; nothing filled.
 assert.deepEqual(r.parse({candles:[]}),{contractVersion:3,timeframe:'M3',priceSide:'both',rows:[],activeCandleAvailable:false});
 const offsetTime=stamp(lo).replace('.000Z','+00:00');
 assert.equal(r.parse({candles:[{...row(lo),time:offsetTime}]}).rows[0].time,stamp(lo));
 const numeric={time:stamp(lo),bid:{open:3500.1,high:3501.4,low:3499.25,close:3500.3},ask:{open:3500.27,high:3501.82,low:3499.43,close:3500.59}};
 assert.equal(r.parse({candles:[numeric]}).rows[0].bid.open,'3500.1');
});

test('M3 excludes just-closed bar until five-second grace has elapsed; no active candles added',()=>{
 const boundary=Date.parse('2026-12-30T12:00:00Z'),before=span(request('M3',1000,boundary+4999)),after=span(request('M3',1000,boundary+5000));
 assert.equal(before.hi,boundary/1000-180);
 assert.equal(after.hi,boundary/1000);
 assert.deepEqual(request('M3',1000,boundary+4999).parse({candles:[row(before.hi)]}).rows,[]);
 assert.deepEqual(request('M3',1000,boundary+5000).parse({candles:[row(before.hi),row(after.hi)]}).rows,[row(before.hi)]);
});

test('v3 rejects malformed, missing, mismatched and crossed sides; no replacement',()=>{
 const r=request(),{lo}=span(r),parse=candles=>r.parse({candles});
 fail(()=>parse([{time:stamp(lo),...price}]),'CANDLE_SIDE_MISSING');
 fail(()=>parse([{time:stamp(lo),bid:price}]),'CANDLE_SIDE_MISSING');
 fail(()=>parse([{time:stamp(lo),ask}]),'CANDLE_SIDE_MISSING');
 fail(()=>parse([{...row(lo),ask:null}]),'CANDLE_SIDE_MISSING');
 fail(()=>parse([{...row(lo),ask:{...ask,high:'3500.20'}}]),'CANDLE_OHLC_INVALID');
 fail(()=>parse([{...row(lo),bid:{...price,low:'3500.20'}}]),'CANDLE_OHLC_INVALID');
 fail(()=>parse([{...row(lo),ask:{...ask,open:'3500.09'}}]),'CANDLE_SIDE_ORDER_INVALID');
 for(const bad of [0,-1,'-1','NaN',Infinity,NaN,{},null,'1e3','3'.repeat(41)]){
  assert.throws(()=>parse([{...row(lo),ask:{...ask,open:bad}}]),PilotError);
 }
 for(const bad of [{instrument:'EURUSD'},{timeframe:'M5'},{price_type:'bid'},{price_type:'ask'},{instrument:null}]){
  fail(()=>r.parse({...bad,candles:[row(lo)]}),'CANDLE_METADATA_INVALID');
  fail(()=>parse([{...row(lo),...bad}]),'CANDLE_METADATA_INVALID');
 }
 fail(()=>r.parse({candles:[null]}),'TERMINAL_DATA_INVALID');
 fail(()=>r.parse({candles:{}}),'TERMINAL_DATA_INVALID');
 fail(()=>r.parse({candles:Array(1001).fill(row(lo))}),'TERMINAL_DATA_INVALID');
});

test('v3 validates UTC dates, alignment, chronological order, and identical/conflicting duplicates',()=>{
 const r=request(),{lo,hi}=span(r);
 for(const time of ['2026-12-30T09:00:00','2026-02-30T09:00:00Z','2026-12-30T09:00:00.000001Z','garbage',null]){
  fail(()=>r.parse({candles:[{...row(lo),time}]}),'CANDLE_TIME_INVALID');
 }
 for(const t of [lo-180,hi+180,lo+60])fail(()=>r.parse({candles:[row(t)]}),'CANDLE_RANGE_INVALID');
 fail(()=>r.parse({candles:[row(lo+180),row(lo)]}),'CANDLE_ORDER_INVALID');
 assert.equal(r.parse({candles:[row(lo),row(lo)]}).rows.length,1);
 fail(()=>r.parse({candles:[row(lo),{...row(lo),ask:{...ask,high:'3501.83'}}]}),'CANDLE_CONFLICT');
 fail(()=>r.parse({candles:[row(lo),{...row(lo),bid:{...price,close:'3500.31'}}]}),'CANDLE_CONFLICT');
});

test('request never exceeds method or app page limit; unavailable/malformed method limit fails closed',()=>{
 for(const max of [1,2,17,60,61,1000,2000]){
  const r=request('M3',max),{lo,hi}=span(r);
  assert.equal(hi-lo,Math.min(max,60)*180);
  const raw={candles:Array.from({length:Math.min(max,60)},(_,i)=>row(lo+i*180))};
  assert.equal(r.parse(raw).rows.length,Math.min(max,60));
 }
 for(const max of [null,0,-1,1.5,'1000',Number.MAX_SAFE_INTEGER+1]){
  fail(()=>request('M3',max),'LIMITS_INVALID');
 }
 const missing=details();delete missing.limits.rest.methods[0].limits;
 fail(()=>terminalRequest(path,optin,account,missing,now),'LIMITS_INVALID');
 const duplicate=details();duplicate.limits.rest.methods.push(op());
 fail(()=>terminalRequest(path,optin,account,duplicate,now),'LIMITS_INVALID');
 const wrong=details();wrong.limits.rest.methods[0].http_method='POST';
 fail(()=>terminalRequest(path,optin,account,wrong,now),'LIMITS_INVALID');
});

const master=b64(new Uint8Array(32).fill(11)),api='exnsk-synthetic-stage12a';
async function harness(clock=now, max=1000, localLimit=15){
 const signer=await createSignerRecord(master,account),encryptedApi=await sealApi(master,account,api);
 const d=details(max,localLimit),values=new Map([
  ['pilot',{account,api:encryptedApi,signer:signer.encrypted}],
  ['verified',{isDemo:true,checkedAt:new Date(clock).toISOString()}],
  ['verifiedIdentity',{account,stream}],
  ['brokerDetails',d],['rateBudget',{limits:d.limits,hits:[],blockedUntil:0}]
 ]);
 const storage={get:async k=>structuredClone(values.get(k)),put:async(k,v)=>{if(typeof k==='object'){for(const [name,item] of Object.entries(k))values.set(name,structuredClone(item))}else values.set(k,structuredClone(v))},delete:async k=>values.delete(k)};
 return {values,storage,env:{PILOT_MASTER_KEY:master,DEMO_ACCOUNT_ID:account},device:{account,payload:optin}};
}

function mockRead(options={}) {
 const calls=[];
 const fetcher=async (url,request)=>{
  calls.push(url);
  const parsed=new URL(url);
  assert.equal(parsed.origin,origin);assert.equal(parsed.pathname,endpoint);
  assert.equal(parsed.searchParams.get('instrument'),'XAUUSD');assert.equal(parsed.searchParams.get('price_type'),'both');assert.equal(parsed.searchParams.get('timeframe'),'M3');
  assert.equal(request.method,'GET');assert.equal(request.redirect,'manual');assert.ok(request.headers['EXN-SIGN']);assert.equal(request.headers['EXN-IDEMPOTENCY-KEY'],'');
  const payload=JSON.parse(Buffer.from(request.headers['EXN-DATA'],'base64url').toString('utf8'));
  assert.equal(payload.path,parsed.pathname+parsed.search);assert.equal(payload.method,'GET');
  if(options.response)return options.response;
  const lo=Date.parse(parsed.searchParams.get('from'))/1000,hi=Date.parse(parsed.searchParams.get('to'))/1000;
  return Response.json({account_id:account,is_demo:true,stream_id:stream,candles:[row(lo),row(hi-180),row(hi)],...options.raw});
 };
 return {calls,fetcher};
}

test('mock signed GET returns exact v3 envelope, unchanged scope and no private data fields',async()=>{
 const h=await harness(),mock=mockRead();
 const result=await readTerminal(h.storage,h.env,path,h.device,{clock:()=>now,fetcher:mock.fetcher});
 assert.deepEqual(Object.keys(result),['ok','isDemo','checkedAt','contractVersion','timeframe','priceSide','rows','activeCandleAvailable']);
 assert.equal(result.ok,true);assert.equal(result.isDemo,true);assert.equal(result.contractVersion,3);assert.equal(result.timeframe,'M3');
 assert.equal(result.checkedAt,new Date(now).toISOString());assert.equal(result.rows.length,2);assert.equal(mock.calls.length,1);
 assert.equal(h.values.get('rateBudget').hits.length,1);assert.equal(h.values.get('rateBudget').hits[0].rateKey,'getCandleHistory');
 assert.ok(!JSON.stringify(result).includes(api));
});

test('maximal 60 rows of 40-character decimal strings stay below 32KiB including response envelope',async()=>{
 const h=await harness(),mock=mockRead();
 const {lo}=span(request());
 const a='3500.'+'0'.repeat(34)+'1',b='3500.'+'0'.repeat(34)+'2';
 assert.equal(a.length,40);assert.equal(b.length,40);
 const v=val=>({open:val,high:val,low:val,close:val});
 const candles=Array.from({length:60},(_,i)=>({time:stamp(lo+i*180),bid:v(a),ask:v(b)}));
 const m=mockRead({raw:{candles}}),out=await readTerminal(h.storage,h.env,path,h.device,{clock:()=>now,fetcher:m.fetcher});
 assert.equal(out.rows.length,60);assert.deepEqual(out.rows[59].ask,v(b));assert.deepEqual(out.rows[59].bid,v(a));
 const bytes=Buffer.byteLength(JSON.stringify(out),'utf8');assert.ok(bytes<=32768,bytes);
 console.log('Stage12A worst permitted 60-row payload:',bytes,'bytes / 32768');
});

test('broker 429 causes persisted cooldown and no automatic retry; local quota prevents extra requests',async()=>{
 const h=await harness(),m=mockRead({response:Response.json({retry_after:180},{status:429,headers:{'Retry-After':'120'}})});
 await assert.rejects(readTerminal(h.storage,h.env,path,h.device,{clock:()=>now,fetcher:m.fetcher}),e=>e.code==='BROKER_COOLDOWN'&&e.status===429&&e.retryAfterMs===180000);
 assert.equal(m.calls.length,1);assert.equal(h.values.get('rateBudget').blockedUntil,now+180000);
 await assert.rejects(readTerminal(h.storage,h.env,path,h.device,{clock:()=>now+60000,fetcher:m.fetcher}),e=>e.code==='BROKER_COOLDOWN');
 assert.equal(m.calls.length,1);
 const limited=await harness(now,1000,1),n=mockRead();
 await readTerminal(limited.storage,limited.env,path,limited.device,{clock:()=>now,fetcher:n.fetcher});
 await assert.rejects(readTerminal(limited.storage,limited.env,path,limited.device,{clock:()=>now+1000,fetcher:n.fetcher}),e=>e.code==='LOCAL_RATE_LIMIT');
 assert.equal(n.calls.length,1);
});

test('verified demo identity, same account and stream required, response mismatch fails closed',async()=>{
 const h=await harness(),m=mockRead();
 await assert.rejects(readTerminal(h.storage,h.env,path,{...h.device,account:other},{clock:()=>now,fetcher:m.fetcher}),e=>e.code==='VERIFY_FIRST');assert.equal(m.calls.length,0);
 h.values.set('verified',{isDemo:false,checkedAt:new Date(now).toISOString()});
 await assert.rejects(readTerminal(h.storage,h.env,path,h.device,{clock:()=>now,fetcher:m.fetcher}),e=>e.code==='VERIFY_FIRST');assert.equal(m.calls.length,0);
 h.values.set('verified',{isDemo:true,checkedAt:new Date(now).toISOString()});h.values.set('authBlocked',true);
 await assert.rejects(readTerminal(h.storage,h.env,path,h.device,{clock:()=>now,fetcher:m.fetcher}),e=>e.code==='VERIFY_FIRST');assert.equal(m.calls.length,0);h.values.delete('authBlocked');
 for(const raw of [{account_id:other},{is_demo:false},{stream_id:'wrong-stream'}]){
  const n=mockRead({raw});
  await assert.rejects(readTerminal(h.storage,h.env,path,h.device,{clock:()=>now,fetcher:n.fetcher}),e=>['ACCOUNT_MISMATCH','NOT_DEMO','STREAM_MISMATCH'].includes(e.code));
  assert.equal(n.calls.length,1);
 }
});

test('actual Worker route requires device v3 payload hash and signature, then serves mocked native M3 only',async()=>{
 const h=await harness(Date.now()),id='D'.repeat(32),binding='B'.repeat(32);
 const keys=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
 h.values.set('device',{id,account,accountBinding:binding,publicKey:b64(await crypto.subtle.exportKey('spki',keys.publicKey))});
 const pilot=new DemoPilot({storage:h.storage},h.env);
 h.env.PILOT={idFromName:s=>s,get:()=>pilot};
 const req=(route,body)=>worker.fetch(new Request('https://pilot.test'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),h.env);
 const mock=mockRead(),original=globalThis.fetch;globalThis.fetch=mock.fetcher;
 try {
  assert.equal((await req(path,optin)).status,400);assert.equal(mock.calls.length,0);
  const payload=JSON.stringify(optin);const bodyHash=b64url(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(payload)));
  const challenged=await req('/device/challenge',{deviceId:id,path,bodyHash});assert.equal(challenged.status,200);
  const c=await challenged.json(),signature=b64(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},keys.privateKey,new TextEncoder().encode(challengePayload(id,binding,path,c.nonce,c.expires,bodyHash))));
  const packet={deviceId:id,nonce:c.nonce,payload,signature};
  const tamper=await req(path,{...packet,payload:JSON.stringify({timeframe:'M5',priceSide:'both'})});assert.equal(tamper.status,401);assert.equal(mock.calls.length,0);
  const accepted=await req(path,packet);assert.equal(accepted.status,200);const result=await accepted.json();assert.equal(result.contractVersion,3);assert.equal(result.timeframe,'M3');assert.equal(result.rows.length,2);assert.equal(mock.calls.length,1);
  assert.equal((await req(path,packet)).status,401);assert.equal(mock.calls.length,1);
  assert.equal(h.values.get('tradeEnabled'),undefined);
 }finally{globalThis.fetch=original;}
});
