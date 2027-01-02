import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import '../app/src/main/assets/apps/shared/blood-numeric.js';
import '../app/src/main/assets/apps/academy/trading-practice/assets/js/practice-core.js';
import '../app/src/main/assets/apps/academy/trading-practice/assets/js/replay-indicators.js';
import {normalizeBars,aggregateBarsByPeriod,computeAtrSeries} from '../app/src/main/assets/apps/mapping/js/ict-workspace/adaptive-playbook-engine.js';
import {calculateNextGenIndicators} from '../app/src/main/assets/apps/mapping/js/ict-workspace/nextgen-indicators.js';
const n=globalThis.AmyBloodNumeric, core=globalThis.AmyPracticeCore, indicators=globalThis.AmyReplayIndicators;
const bytes=readFileSync(new URL('../app/src/main/assets/apps/shared/blood-numeric.wasm',import.meta.url));
const start=Date.parse('2026-09-08T00:00:00Z')/1000;
function rows(count,step=60){
  return Array.from({length:count},(_,i)=>{
    const open=3500+Math.sin(i*.123)*10+i*.002,close=open+Math.cos(i*.51),time=start+(i+(i>10?1:0))*step;
    return {time,open,high:Math.max(open,close)+i%5*.12,low:Math.min(open,close)-i%7*.21,close,...(i%4?{volume:i%7}:{}),...(i%13===1?{cisdIneligible:true}:{})};
  });
}
async function parity(fn){
  await n.init({selectedMode:'js'});
  const expected=fn();
  await n.init({selectedMode:'1',bytes});
  assert.deepEqual(fn(),expected);
  await n.init({selectedMode:'verify',bytes});
  assert.deepEqual(fn(),expected);
  return expected;
}
test('eight active calculations preserve outputs and verify reports real execution',async()=>{
  assert.deepEqual(WebAssembly.Module.imports(await WebAssembly.compile(bytes)),[]);
  for(const size of [0,1,4,20,51,501,2400]){
    const bars=rows(size,300), m=normalizeBars(bars);
    for(const p of [1,14,20,50,200]){
      await parity(()=>computeAtrSeries(m,p));
      await parity(()=>indicators.computeEMA(bars,p));
      await parity(()=>indicators.computeBollingerBands(bars,p,2));
    }
    await parity(()=>indicators.computeIntradayVWAP(bars));
  }
  const bars=rows(1000);
  const mixed=[...bars,{...bars[4],close:bars[4].close+.01},{...bars[5],high:0},{...bars[6],isClosed:false},
    {time:start-60,open:-2,high:-1,low:-3,close:-2},null];
  await parity(()=>normalizeBars(mixed));
  await parity(()=>core.normalizeCandles(mixed));
  for(const p of [300,900,3600,14400]){
    await parity(()=>aggregateBarsByPeriod(mixed,p));
  }
  for(const tf of ['M5','M15','H1','H4','D1']){
    for(const cursor of [null,bars[4].time,bars[15].time,bars[999].time]){
      await parity(()=>core.aggregateCandles(bars,tf,{sourceTimeframe:'M1',nyCloseDst:true,trustedSeries:true,cursor}));
    }
  }
  for(const width of [1,2,4,7]) {
    const input=rows(220,900);
    input[4].high=input[3].high; input[5].low=input[6].low;
    await parity(()=>calculateNextGenIndicators(input,{tf:'M15',swingLen:width,nowSeconds:input.at(-1).time+900}));
  }
  for(const [name,k] of Object.entries(n.status().kernels)){
    assert.ok(k.calls>0,name+' never executed');
    assert.equal(k.mismatch,0,name+' mismatch');
  }
});
test('mixed invalid and string input follows original fallback policies',async()=>{
  const bars=rows(40,300);
  const mixed=[...bars,{time:'123',close:'11',open:9,high:12,low:8},{time:NaN,close:3},null];
  await parity(()=>indicators.computeEMA(mixed,14));
  await parity(()=>indicators.computeBollingerBands(mixed,14,1.5));
  await parity(()=>indicators.computeIntradayVWAP(mixed));
  await parity(()=>core.normalizeCandles(mixed));
});
test('failed shared module preserves JS fallback',async()=>{
  const saved=globalThis.AmyBloodNumeric;
  delete globalThis.AmyBloodNumeric;
  await import('../app/src/main/assets/apps/shared/blood-numeric.js?broken');
  try{
    const bad=globalThis.AmyBloodNumeric;
    assert.equal(await bad.init({selectedMode:'1',bytes:new Uint8Array([1,2,3])}),false);
    const bars=rows(30);
    const a=core.aggregateCandles(bars,'M5',{trustedSeries:true});
    assert.equal(bad.status().status,'failed');
    await bad.init({selectedMode:'js'});
    assert.deepEqual(core.aggregateCandles(bars,'M5',{trustedSeries:true}),a);
  } finally {globalThis.AmyBloodNumeric=saved}
});

test('sparse input falls back locally without poisoning the module',async()=>{
  await n.init({selectedMode:'1',bytes});
  const sparse=rows(30);
  delete sparse[5];
  assert.equal(n.ema(sparse,14),null);
  assert.equal(n.vwap(sparse),null);
  assert.equal(n.status().status,'ready');
  assert.ok(n.ema(rows(30),14));
});

test('wait is bounded independently of hanging fetch',async()=>{
  const saved=globalThis.AmyBloodNumeric, originalFetch=globalThis.fetch;
  delete globalThis.AmyBloodNumeric;
  await import('../app/src/main/assets/apps/shared/blood-numeric.js?timeout');
  try{
    const adapter=globalThis.AmyBloodNumeric;
    let complete;
    globalThis.fetch=()=>new Promise(resolve=>{complete=resolve;});
    const pending=adapter.init({selectedMode:'1',url:'https://example.invalid/fixture.wasm'});
    assert.equal(await adapter.wait(20),false);
    complete({ok:false,status:404});
    assert.equal(await pending,false);
  }finally{globalThis.fetch=originalFetch;globalThis.AmyBloodNumeric=saved;}
});
