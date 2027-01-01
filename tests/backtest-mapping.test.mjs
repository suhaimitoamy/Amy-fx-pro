import test from 'node:test';
import assert from 'node:assert/strict';
import '../app/src/main/assets/apps/academy/trading-practice/assets/js/practice-core.js';
import '../app/src/main/assets/apps/academy/trading-practice/assets/js/replay-lab.js';
import {ReplayFrame,periods} from '../app/src/main/assets/apps/academy/trading-practice/assets/js/replay-structure.js';

function add(frame,h,l=200-h,c=100,o=100){
  frame.push({t:1700000000+frame.count*frame.sec,o,h,l,c});
}
function seeded(tf='M15'){
  const f=new ReplayFrame(tf);
  for(const h of [101,104,101,110,101,105]) add(f,h);
  assert.equal(f.range,null);
  add(f,101);
  return f;
}
test('Major anchors lock only after confirmation, independent of later major pairs and window length',()=>{
  for(const tf of Object.keys(periods)){
    const f=seeded(tf);
    const r=f.view(100).range;
    assert.deepEqual([r.lo,r.eq,r.hi],[90,100,110]);
    assert.equal(r.formed,1700000000+7*periods[tf]);
    for(const h of [107,101,104,101]) add(f,h);
    assert.equal(f.points.majorHigh.at(-1).price,107);
    for(let i=0;i<215;i++) add(f,101);
    assert.deepEqual(f.view(100).range,r);
  }
});
test('A touch, wick and equal close leave the range intact. A close outside cannot be undone by re-entry',()=>{
  const f=seeded(),other=seeded('H1');
  add(f,110,99,110);
  assert.ok(f.range.high.hit);
  assert.ok(!f.range.high.sweep && !f.range.broken);
  add(f,111,98,109);
  assert.ok(f.range.high.sweep && !f.range.broken);
  add(f,113,98,112);
  assert.ok(f.range.broken);
  const broken=f.range.formed;
  add(f,108);
  assert.ok(f.range.broken);
  assert.ok(!other.range.broken);
  for(const h of [109,102,115,101,108,101]) add(f,h,99);
  assert.ok(!f.range.broken && f.range.formed>broken);
  assert.equal(f.view(100).previous.formed,broken);
});
test('Minor swings and equal levels stay internal and never replace the ERL objective',()=>{
  const f=seeded('M5');
  add(f,107,99,106);
  add(f,102,99);
  const old=f.view(100);
  assert.equal(old.dol.name,'ERL High');
  for(const h of [104,101,104,101]) add(f,h,99);
  const next=f.view(100);
  assert.ok(next.minor.some(p=>p.label==='EQH' && p.price===104));
  assert.ok(next.minor.every(p=>p.price>90 && p.price<110));
  assert.deepEqual(next.dol,old.dol);
  add(f,111,98,105);
  assert.equal(f.view(100).dol,null);
  assert.ok(!old.range.high.hit);
});
test('FVG preserves its origin through touch and mitigation, then flips on close only',()=>{
  const f=seeded();
  add(f,105,100,104);
  add(f,106,103,105,104);
  const gap=()=>f.view(105).zones.find(z=>z.kind==='FVG' && z.lo===101);
  const initial=gap();
  assert.equal(initial.status,'Fresh');
  add(f,105,102,104,104);
  assert.equal(gap().status,'Tersentuh');
  add(f,105,100,103);
  assert.equal(gap().status,'Termitigasi');
  assert.deepEqual([gap().lo,gap().hi],[initial.lo,initial.hi]);
  add(f,104,98,100);
  assert.equal(gap(),undefined);
  const flip=f.view(100).zones.find(z=>z.kind==='IFVG' && z.source===initial.formed);
  assert.deepEqual([flip.dir,flip.lo,flip.hi],[-1,101,103]);
  assert.ok(f.history.some(z=>z.status==='Invalid' && z.formed===initial.formed));
  assert.equal(initial.status,'Fresh');
});
test('A failed order block needs a previous sweep to become a breaker',()=>{
  for(const sweep of [false,true,'equal']){
    const f=seeded();
    add(f,102,99,100,101);
    add(f,107,100,106);
    const ob=f.zones.find(z=>z.kind==='OB');
    assert.ok(ob);
    add(f,104,101,102,103);
    if(sweep===true) add(f,108,101,104,102);
    if(sweep==='equal') add(f,108,101,107,102);
    add(f,103,97,98);
    assert.equal(f.zones.some(z=>z.kind==='BB' && z.origin===ob.origin && z.dir===-1),sweep===true);
  }
});

// Same displacement and risk geometry as the shared L2L execution regression.
const now=Date.UTC(2026,11,17,12)/1000;
const bars=(n,step,fn)=>Array.from({length:n},(_,i)=>{
  const x=fn(i);
  return {time:now-(n-i)*step,open:x,high:x+1,low:x-1,close:x,sourceCount:step/300};
});
const H1=bars(168,3600,i=>90+.1*i+Math.sin(i*.4)*2+Math.cos(i*.12)*4);
const H4=AmyPracticeCore.aggregateCandles(H1,'H4',{sourceTimeframe:'H1'}).map(b=>({...b,sourceCount:48}));
const M15=bars(100,900,i=>105+Math.sin(i*1.5)*2+Math.cos(i*.33)*5);
const M5=bars(40,300,i=>104);
for(const [i,x] of [99,101,104,106,109,107,104,103].entries())
  Object.assign(M15[92+i],{open:x-0.5,close:x,low:x-1,high:x+1});
const tail=[[105,106,104,105],[105,110,104.5,105],[104,104.1,102.5,103],[103,104.5,103,104],[104,104,102,102.5],[102.5,105.3,102.4,105]];
for(const [i,[open,high,low,close]] of tail.entries()) Object.assign(M5[34+i],{open,high,low,close});
M5.push({time:now,open:105,low:104.6,high:105.5,close:105},{time:now+300,open:105,low:103.6,high:105,close:103.75});
const provider={getCandles:({timeframe})=>({candles:({M5,M15,H1,H4,D1:[]})[timeframe]})};
const read=(end,previous,src=provider)=>AmyLab.analyze({cursor:end-300,sourceId:'x',sourceTimeframe:'M5',
  baseCandle:M5.find(b=>b.time===end-300),previous,reason:previous?'advance':'seek'},src);

test('M15 step evaluates every intermediate M5, preserving context-only output and rewind',async()=>{
  const start=await read(now-300);
  const jumped=await read(now+600,start.snapshot);
  assert.equal(jumped.trace.length,3);
  assert.ok(jumped.trace.every(s=>['CONTEXT','OBSERVING'].includes(s.code)));
  const signal=await read(now,start.snapshot);
  const wait=await read(now+300,signal.snapshot);
  const filled=await read(now+600,wait.snapshot);
  assert.deepEqual(filled.snapshot,jumped.snapshot);
  assert.deepEqual(filled.views,jumped.views);
  assert.equal(filled.snapshot.confirmed,false);
  assert.equal(filled.snapshot.plan,null);
  for(const k of ['entry','sl','tp','tp2'])assert.equal(filled.snapshot[k],undefined);
  const rewind=await read(now-300);
  assert.deepEqual(rewind.views,start.views);
  assert.deepEqual(rewind.snapshot,start.snapshot);
  const cold=await read(now+600);
  const {visit:_a,...snapshotA}=cold.snapshot,{visit:_b,...snapshotB}=filled.snapshot;
  assert.deepEqual(snapshotA,snapshotB);
  assert.deepEqual(cold.state.observation,filled.state.observation);
  if(cold.visit)assert.equal(cold.visit.historyLimited,true);
});
test('A missing H4 pauses active observation and identifies only H4',async()=>{
  const broken={getCandles(o){
    return o.timeframe==='H4'?{candles:H4.filter((_,i)=>i!==H4.length-2)}:provider.getCandles(o);
  }};
  const result=await read(now+600,null,broken);
  assert.equal(result.snapshot.code,'DATA_INVALID');
  assert.match(result.snapshot.reason,/H4 terputus/);
  assert.ok(!result.snapshot.confirmed && !result.state.dol);
  for(const k of ['H1','M15','M5']) assert.ok(result.state.decision.tf[k].valid);
});
test('Future bars and a switch to a different pack never change older confirmed history',async()=>{
  const result=await read(now-300);
  const future={getCandles(o){
    const rows=provider.getCandles(o).candles;
    return {candles:rows.map(b=>b.time+(periods[o.timeframe]||86400)>now-300?{...b,high:10000,low:1}:b)};
  }};
  const later=await read(now-300,null,future);
  assert.deepEqual(later.views,result.views);
  assert.deepEqual(later.snapshot,result.snapshot);
  const fake={...(await read(now)).snapshot,sourceId:'other',plan:{side:'SELL',expires:now+1000}};
  assert.deepEqual((await read(now+300,fake)).snapshot,(await read(now+300)).snapshot);
});
