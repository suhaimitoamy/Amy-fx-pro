import test from 'node:test';
import assert from 'node:assert/strict';
import {ReplayFrame} from '../app/src/main/assets/apps/academy/trading-practice/assets/js/replay-structure.js';
import {orderBlockEvidenceLabel} from '../app/src/main/assets/apps/mapping/js/ict-workspace/market-observation.js';
function fixture(descriptive){
 const f=new ReplayFrame('M15'),prev={t:1800,o:100,h:104,l:98,c:99},bar={t:2700,o:99,h:112,l:99,c:111};
 f.points.high=[{time:900,price:105,known:2700}];f.points.low=[{time:1800,price:98,known:2700}];f.bars=[prev,bar];
 f.minor={events:descriptive?[{confirmed:3600,dir:1,level:105,from:900,type:'BOS',displacement:true,...descriptive}]:[]};
 f.event(bar,prev);return f;
}
test('new OB records actual internal pivot and same close descriptive evidence without changing zone geometry',()=>{
 for(const d of [null,{}, {type:'MSS',displacement:false},{type:'Break',displacement:null},{level:106,from:0}]){
  const f=fixture(d),z=f.zones[0];assert.equal(f.zones.length,1);assert.deepEqual([z.kind,z.dir,z.lo,z.hi,z.origin,z.formed,z.status],['OB',1,98,104,1800,3600,'Fresh']);
  assert.equal(z.obBreak.pivotLevel,105);assert.equal(z.obBreak.descriptive?.matched,d?d.level!==106:undefined);
  assert.match(orderBlockEvidenceLabel(z),d?.level===106?/Event struktur terpisah/:d?.type==='MSS'&&d.displacement!==true?/OB dari Break protected \(MSS belum kuat\) M15.*tanpa displacement kuat/:d?/OB dari (BOS|MSS|Break) M15/:/break pivot internal/);
 }
});
test('old or deduplicated area never receives retroactive evidence; wick alone forms no OB',()=>{
 const f=fixture(null),z=f.zones[0];delete z.obBreak;
 f.addZone('OB',1,98,104,1800,{t:3600},undefined,{fake:true});assert.equal(f.zones.length,1);assert.equal(z.obBreak,undefined);assert.match(orderBlockEvidenceLabel(z),/belum tersedia/);
 const wick=new ReplayFrame('M15');wick.points.high=[{time:900,price:105,known:2700}];wick.points.low=[{time:1800,price:98,known:2700}];wick.event({t:2700,c:103,h:112},{c:99});assert.equal(wick.zones.length,0);
});
