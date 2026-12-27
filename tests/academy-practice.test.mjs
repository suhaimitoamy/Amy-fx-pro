import test from 'node:test';
import assert from 'node:assert/strict';
import {scene,exercise,replay,simulation,modes,grade,recommend,record} from '../app/src/main/assets/apps/academy/belajar/lab/engine.js';

test('Both directions and failed breaks are graded from closed Mapping frames',()=>{
 for(let n=0;n<4;n++){
   const a=scene(n),m=a.map;
   assert.equal(m.bias,n%2?'SELL':'BUY');
   assert.equal(m.decision.code,n<2?'WAIT_RETRACEMENT':'WAIT_MSS');
   assert.equal(m.poi.kind,'FVG');
   assert.equal(m.poi.inOte,true);
   const early=replay(a,3);
   assert.equal(early.result.decision.code,'WAIT_MSS');
   assert.equal(early.rows.at(-1).t,a.inputs.m5Candles.at(-2).t);
   assert.equal(replay(a,4).done,n>=2);
   if(n<2)assert.equal(replay(a,5).result.decision.code,'ENTRY_READY');
   assert.deepEqual(exercise('blind',n).map(q=>q.id),['blind','zone','hunt','replay']);
   for(const id in modes)for(const q of exercise(id,n)){
     assert.ok(!q.answer.includes(undefined));
     assert.equal(grade(q,[]),false);
     if(q.choices){
       assert.ok(q.choices.includes(q.answer[0]));
       assert.equal(grade(q,q.answer),true);
       assert.equal(grade(q,[q.choices.find(v=>v!==q.answer[0])]),false);
     }else{
       const picks=q.answer.map(value=>({i:q.id==='tap'?value:q.rows.findIndex(b=>b.l===value||b.h===value),value}));
       assert.ok(picks.every(p=>q.rows[p.i]));
       assert.equal(grade(q,picks),true);
       if(picks.length===2)assert.equal(grade(q,picks.reverse()),q.id==='zone');
     }
   }
 }
});
test('Replay of exits, cost-adjusted BE and structural trailing',()=>{
 const path=simulation(0);
 assert.equal(path[1].pos.remaining,.5);
 assert.equal(path[1].pos.sl,2400.35);
 assert.equal(path[7].pos.status,'TRAILING');
 assert.equal(path.at(-1).pos.status,'TP2_HIT');
 assert.equal(simulation(1).at(-1).pos.exit,2399.65);
 assert.equal(simulation(2).at(-1).pos.realized,-1);
 assert.equal(simulation(3).at(-1).pos.exit,simulation(3)[7].pos.sl);
});
test('Two corrections retire one mistake without resetting the reading history',()=>{
 let stats=record({},'zone',false);
 stats=record(stats,'zone',true);
 assert.equal(recommend(stats),'zone');
 stats=record(stats,'zone',true);
 assert.equal(stats.zone.debt,0);
 assert.equal(recommend(stats),'tap');
});

test('Lab UI locks repeated taps and hides the blind result to the last step',async()=>{
 const {readFileSync}=await import('node:fs');
 const {runInNewContext}=await import('node:vm');
 const api=await import('../app/src/main/assets/apps/academy/belajar/lab/engine.js');
 const nodes={},events={},saved={};
 const node=k=>nodes[k]??={innerHTML:'',scrollIntoView(){}};
 const context={...api,window:{addEventListener:(k,fn)=>events[k]=fn,scrollTo(){}},
   document:{querySelector:node,querySelectorAll:()=>[node('choice')]},
   location:{hash:''},localStorage:{getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v}};
 for(const f of ['academy-catalog.js','academy-store.js']) runInNewContext(readFileSync('app/src/main/assets/apps/shared/'+f,'utf8'),context);
 context.window.AmyStudyData=context.AmyStudyData;
 const js=readFileSync('app/src/main/assets/apps/academy/belajar/lab/lab.js','utf8').replace(/^import .*$/m,'');
 runInNewContext(js,context);
 assert.match(node('main').innerHTML,/Latihan adaptif/);
 context.location.hash='#blind';
 events.hashchange();
 node('#switch').onclick();
 assert.match(node('main').innerHTML,/H1 · waktu/);
 node('choice').textContent='BUY';
 node('choice').onclick();
 node('choice').onclick();
 assert.equal(JSON.parse(saved[api.key]).blind.total,1);
 assert.doesNotMatch(node('#result').innerHTML,/Jawabanmu/);
 for(const count of [2,1]){
   node('#next').onclick();
   for(let i=0;i<count;i++){
     node('select').value=i+':h';
     node('#add').onclick();
   }
   assert.equal(node('#check').disabled,false);
   node('#check').onclick();
   assert.doesNotMatch(node('#result').innerHTML,/Jawabanmu/);
 }
 node('#next').onclick();
 node('choice').textContent='Tunggu MSS';
 node('choice').onclick();
 assert.equal(node('#result').innerHTML.match(/Jawabanmu/g).length,4);
 assert.match(node('#result').innerHTML,/#bab\/[^"/]+/);
});
