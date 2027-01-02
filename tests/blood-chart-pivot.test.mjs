import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {analyze} from '../app/src/main/assets/apps/mapping/js/ict-workspace/engine.js';
import {initBloodPivot,pivotMask,jsPivotMask,bloodPivotStatus} from '../app/src/main/assets/apps/mapping/js/ict-workspace/blood-pivot.js';
const bytes=readFileSync(new URL('../app/src/main/assets/apps/mapping/js/ict-workspace/pivot.wasm',import.meta.url));
const bar=(time, high,low)=>({time,open:(high+low)/2,high,low,close:(high+low)/2});
const start=Date.parse('2026-09-08T12:00:00Z')/1000;
const scenario=(duration,n,origin=start)=>Array.from({length:n},(_,i)=>bar(origin+(i+(i>45?1:0))*duration,100+Math.sin(i*.9)*4+(i%5),90+Math.cos(i*.7)*4-(i%5)));
test('Blood module has no host imports and matches ties, gaps, and double pivots',async()=>{
  assert.deepEqual(WebAssembly.Module.imports(await WebAssembly.compile(bytes)),[]);
  assert.equal(await initBloodPivot({selectedMode:'verify',bytes}),true);
  const d=300, both=[bar(start,110,90),bar(start+d,111,89),bar(start+2*d,115,85),bar(start+3*d,112,88),bar(start+4*d,110,90)];
  assert.deepEqual([...pivotMask(both,d)],[0,0,0,0,3]);
  const tie=both.map(x=>({...x}));tie[1].high=115;
  assert.deepEqual([...pivotMask(tie,d)],[0,0,0,0,2]);
  const gap=both.map(x=>({...x}));gap[4].time+=d;
  assert.deepEqual([...pivotMask(gap,d)],[0,0,0,0,0]);
  for(const period of [300,900,3600]) {
    const cs=scenario(period,700);
    assert.deepEqual(pivotMask(cs,period),jsPivotMask(cs,period));
    for(const end of [0,1,4,5,30,45,46,47,48,49,100,699]) assert.deepEqual(pivotMask(cs.slice(0,end),period),jsPivotMask(cs,period).slice(0,end));
  }
  assert.equal(bloodPivotStatus().status,'ready');
  assert.ok(bloodPivotStatus().calls>0);
});
test('entire original analyze output matches Blood for every sampled causal prefix',async()=>{
  const hs=scenario(3600,160,start-120*3600);
  for(const tf of ['M5','M15','H1']){
    const duration={M5:300,M15:900,H1:3600}[tf];
    const cs=scenario(duration,85);
    for(const end of [4,5,20,40,46,48,65,85]){
      const input={tf,candles:cs.slice(0,end),context:hs,now:cs[end-1].time+duration+20};
      await initBloodPivot({selectedMode:'js'});
      const js=analyze(input);
      if(tf!=='H1' && end===85) assert.notEqual(js.stage,'DATA');
      await initBloodPivot({selectedMode:'1',bytes});
      assert.deepEqual(analyze(input),js);
    }
  }
});
test('invalid wasm falls back to original JS',async()=>{
  const bad=await import('../app/src/main/assets/apps/mapping/js/ict-workspace/blood-pivot.js?invalid-test');
  assert.equal(await bad.initBloodPivot({selectedMode:'1',bytes:new Uint8Array([1,2,3])}),false);
  assert.equal(bad.pivotMask(scenario(300,30),300),null);
  assert.equal(bad.bloodPivotStatus().status,'failed');
});
