import test from 'node:test';
import assert from 'node:assert/strict';
import {createPublicMarketReader,validatePublicContext,validPublicTick,formatPublicMarket} from '../app/src/main/assets/apps/shared/amy-live-market-context.js';

const now=Date.parse('2026-12-28T11:02:20Z'),end=Math.floor(now/1000/300)*300;
function fixture(patch={}){
 const tf=Object.fromEntries(['H4','H1','M15','M5'].map(name=>[name,{valid:true,end}]));
 return {sourceId:'biquote-scorecm-v1',symbol:'XAU/USD',generatedAt:new Date(now).toISOString(),fresh:true,degraded:false,
 liquidityMap:{bias:'BULLISH',phase:{name:'Trend'},observation:{fresh:true,closedEnd:end,areas:[{kind:'OB',lo:3598,hi:3600,status:'Fresh'}]},decision:{fresh:true,code:'CONTEXT',tf,expiresAt:(end+300)*1000}},
 narrative:'H4 dan H1 bullish.',amy:{chartCandles:{M5:[{close:3601.2,close_time:end}]}},...patch};
}
const tick={event:'price',source:'biquote-scorecm-v1',symbol:'XAU/USD',price:3601.92,timestamp:now-2000};
const raw={symbol:'XAUUSD',source:'ScoreCM.com',mid:3601.92,timestamp:new Date(now-2000).toISOString(),marketState:'open'};
test('context requires same-source closed fresh all four frames and real observation',()=>{
 assert.equal(validatePublicContext(fixture(),now).ok,true);
 for(const patch of [{sourceId:'legacy'},{symbol:'EUR/USD'},{degraded:true},{staleFallback:true},{fresh:false},{generatedAt:new Date(now+10000).toISOString()},{generatedAt:new Date(now-600000).toISOString()}])assert.equal(validatePublicContext(fixture(patch),now).ok,false);
 for(const tf of ['H4','H1','M15','M5']){const c=fixture();c.liquidityMap.decision.tf[tf].valid=false;assert.equal(validatePublicContext(c,now).ok,false);}
 const c=fixture();c.liquidityMap.decision.expiresAt=now;assert.equal(validatePublicContext(c,now).ok,false);
 const c2=fixture();delete c2.liquidityMap.observation;assert.equal(validatePublicContext(c2,now).ok,false);
 assert.equal(validatePublicContext(fixture(),Date.parse('2026-12-27T12:00:00Z')).ok,false);
});
test('price rejects stale, future, wrong symbol and wrong source; candle close is never a live tick',()=>{
 assert.equal(validPublicTick(tick,now).price,3601.92);
 for(const patch of [{source:'legacy'},{symbol:'EUR/USD'},{price:-1},{timestamp:now-91000},{timestamp:now+6000}])assert.equal(validPublicTick({...tick,...patch},now),null);
 const text=formatPublicMarket({structure:validatePublicContext(fixture(),now),tick:null});
 assert.match(text,/Struktur: Bullish/);assert.match(text,/Harga live belum tersedia/);assert.match(text,/Close M5 terakhir.*bukan tick live/);
 const failed=formatPublicMarket({structure:{ok:false,reason:'Histori H4 belum valid'},tick});
 assert.match(failed,/Arah market belum terverifikasi/);assert.doesNotMatch(failed,/Bullish|Bearish/);
 const neutral=fixture();neutral.liquidityMap.bias='NEUTRAL';assert.match(formatPublicMarket({structure:validatePublicContext(neutral,now),tick}),/Struktur: Netral/);
});
test('cold reader calls existing context loader once and coalesces simultaneous market tools',async()=>{
 let loads=0,quotes=0;
 const reader=createPublicMarketReader({clock:()=>now,readContexts:()=>[],load:async()=>{loads++;await new Promise(r=>setTimeout(r,10));return {context:fixture()}},fetcher:async url=>{assert.equal(url,'https://biquote.io/api/XAUUSD?allowStale=false');quotes++;await new Promise(r=>setTimeout(r,10));return {ok:true,json:async()=>raw}}});
 const [a,b]=await Promise.all([reader.read(),reader.read()]);
 assert.equal(loads,1);assert.equal(quotes,1);assert.equal(a.structure.ok,true);assert.equal(a.tick.price,3601.92);assert.deepEqual(a,b);
});
test('valid Beranda context wins with no provider call, stale context requests refresh, bounded timeout never reports stale direction',async()=>{
 let count=0;
 const reader=createPublicMarketReader({clock:()=>now,readContexts:()=>[fixture()],readTick:()=>tick,load:async()=>{count++;throw Error('not expected')},fetcher:async()=>{throw Error('not expected')}});
 assert.equal((await reader.read()).structure.ok,true);assert.equal(count,0);
 const slow=createPublicMarketReader({clock:()=>now,readContexts:()=>[fixture({fresh:false})],readTick:()=>tick,timeoutMs:10,load:async()=>{await new Promise(r=>setTimeout(r,35));return {context:fixture()}}});
 const r=await slow.read();assert.equal(r.structure.ok,false);assert.equal(r.tick.price,3601.92);assert.match(formatPublicMarket(r),/Arah market belum terverifikasi/);
});
test('existing Mapping engine fixture passes the public reader contract without new market logic',async()=>{
 const {assembleLocalMarketContext}=await import('../app/src/main/assets/apps/mapping/js/ict-workspace/local-market-context.js');
 const {normalizeBiquoteBars,MARKET_SOURCE_ID}=await import('../app/src/main/assets/apps/shared/biquote-feed.js');
 const time=Date.parse('2026-12-23T17:20:15Z'),series={};
 for(const [tf,interval,step,count] of [['H1','1h',3600,720],['H4','4h',14400,180],['M15','15m',900,600],['M5','5m',300,800]]){
   const last=Math.floor((time/1000-3)/step)*step-step;
   const raw={symbol:'XAUUSD',interval,bars:Array.from({length:count},(_,i)=>({openTime:new Date((last-i*step)*1000).toISOString(),open:3600+i*.1,high:3602+i*.1,low:3599+i*.1,close:3601+i*.1,isOpen:false}))};
   series[tf]={sourceId:MARKET_SOURCE_ID,chartBars:normalizeBiquoteBars(raw,tf,time).bars,staleFallback:false};
 }
 const ctx=assembleLocalMarketContext(series,{now:time,calendar:[]}).context;
 const validated=validatePublicContext(ctx,time);
 assert.equal(validated.ok,true);assert.equal(validated.context.bias,ctx.liquidityMap.bias);assert.equal(validated.context.close,3601);
 assert.match(formatPublicMarket({structure:validated,tick:null}),/Struktur: Netral/);
});

test('rejects stale or inconsistent observation and revalidates after asynchronous resolution',async()=>{
 const a=fixture();a.liquidityMap.observation.fresh=false;assert.equal(validatePublicContext(a,now).ok,false);
 const b=fixture();b.liquidityMap.observation.closedEnd=end-300;assert.equal(validatePublicContext(b,now).ok,false);
 const c=fixture();c.liquidityMap.decision.code='UNKNOWN';assert.equal(validatePublicContext(c,now).ok,false);
 const d=fixture();d.amy.chartCandles.M5[0].close_time=end-300;assert.equal(validatePublicContext(d,now).context.close,null);
 let clock=(end+300)*1000-1000;
 const e=fixture({generatedAt:new Date(clock).toISOString()});
 const reader=createPublicMarketReader({clock:()=>clock,readContexts:()=>[e],readTick:()=>null,fetcher:async()=>{clock+=2000;return {ok:true,json:async()=>raw}}});
 const result=await reader.read();assert.equal(result.structure.ok,false);
 assert.match(formatPublicMarket({structure:validatePublicContext(e,(end+300)*1000-1000),tick:null},{now:clock}),/kedaluwarsa/);
});
test('warm context waits briefly for quote and accepts new local tick during wait',async()=>{
 let latest=null,clock=now;
 const reader=createPublicMarketReader({clock:()=>clock,readContexts:()=>[fixture()],readTick:()=>latest,quoteGraceMs:20,fetcher:async()=>{await new Promise(r=>setTimeout(r,100));return {ok:true,json:async()=>raw}}});
 setTimeout(()=>{latest=tick;},5);
 const result=await reader.read();assert.equal(result.structure.ok,true);assert.equal(result.tick.price,tick.price);
});
