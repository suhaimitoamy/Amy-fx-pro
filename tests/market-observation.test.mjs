import test from 'node:test';
import assert from 'node:assert/strict';
import {observationAreas,buildObservation,observationVisit,observationLines} from '../app/src/main/assets/apps/mapping/js/ict-workspace/market-observation.js';
import {analyzeLiquidityMap} from '../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js';
import {ReplayFrame} from '../app/src/main/assets/apps/academy/trading-practice/assets/js/replay-structure.js';
import {scene} from '../app/src/main/assets/apps/academy/belajar/lab/engine.js';
import {evaluateDeviceAlerts} from '../lib/fcm/alert-evaluator.mjs';
import {watchPrices} from '../lib/gold-watch.mjs';

const context={frames:{H4:{valid:true,dir:1},H1:{valid:true,dir:-1}}};
const z=(kind,dir,lo,hi,formed=900,status='Fresh')=>({kind,dir,lo,hi,formed,origin:formed-900,status});
const f15={range:{lo:80,hi:120,eq:100},bars:[{t:900}],zones:[z('OB',1,95,98),z('FVG',-1,102,105),z('OB',1,99,100,900,'Invalid'),z('FVG',1,98,99,900,'Termitigasi'),z('FVG',1,90,92,2700)]};
const f5={bars:[{t:1500,o:100,h:101,l:99,c:100}],sweeps:[],minor:{events:[]},pools:[]};
test('Neutral or conflicting higher frames do not remove valid zones on either side; invalid/future zones excluded',()=>{
  const rows=observationAreas(f15,f5,100,context,1800);
  assert.equal(rows.length,2);
  assert.deepEqual(rows.map(r=>r.distance),[2,2]);
  assert.ok(rows.some(r=>r.position==='Di atas')&&rows.some(r=>r.position==='Di bawah'));
  assert.match(rows[0].explanation,/H4 bullish · H1 bearish/);
  const inside=observationAreas(f15,f5,97,context,1800).find(r=>r.kind==='OB');
  assert.equal(inside.distance,0);
  assert.equal(inside.status,'Tested');
  assert.equal(inside.location,'Discount');
  const full={...f5,bars:[{t:1500,o:99,h:99,l:94,c:97}]};
  assert.ok(!observationAreas(f15,full,97,context,1800).some(r=>r.kind==='OB'));
});
test('A visit auto-focuses once, groups intersecting zones and preserves actual closed M5 events',()=>{
  const frames={M15:f15,M5:f5};
  const obs=(price,at)=>buildObservation(frames,context,price,at,true);
  const a=observationVisit(null,obs(100,1801));
  assert.equal(a.focus,false);
  const b=observationVisit(a.visit,obs(97,1810));
  assert.equal(b.focus,true);
  const c=observationVisit(b.visit,obs(96.5,1811));
  assert.equal(c.focus,false);
  const jitter=observationVisit(c.visit,obs(99,1820));
  assert.equal(jitter.visit.active,true);
  assert.equal(observationVisit(jitter.visit,obs(97,1821)).focus,false);
  f5.sweeps=[{key:'low',price:96,at:1800,time:1200}];
  f5.minor.events=[{type:'MSS',dir:1,level:99,confirmed:2100,close:100,displacement:true,from:1500}];
  f5.bars.push({t:1800,o:97,h:100,l:95.5,c:99.5});
  const closed=obs(99.5,2100);
  const end=observationVisit(jitter.visit,closed);
  assert.equal(end.visit.active,false);
  assert.deepEqual(end.visit.events.map(e=>e.type),['MSS','Sweep']);
  assert.equal(end.focus,false);
  assert.match(observationLines(closed,end.visit).join(' '),/MSS bullish.*Close 100.00.*displacement/);
  assert.equal(observationVisit(end.visit,{...closed,fresh:false}).focus,false);
  const re=observationVisit(end.visit,obs(97,2110));
  assert.equal(re.focus,true);
});
test('Running candle is only provisional; no future event can be displayed',()=>{
  const frames={M15:f15,M5:{...f5,pools:[{key:'high',price:100,known:1800}],minor:{events:[{type:'MSS',confirmed:2400,dir:1,level:100}]}}};
  const o=buildObservation(frames,context,101,2110,true);
  assert.ok(!o.events.some(e=>e.time>2110));
  assert.ok(o.candidates.every(e=>e.type.includes('belum tutup')));
});
test('Live and direct frame observations use identical closed input; no setup even with a legacy ready plan',()=>{
  const {inputs,map}=scene(0);
  const opts={...inputs,observationOnly:true,pending:map.plan,livePrice:map.plan.entry};
  const live=analyzeLiquidityMap(opts);
  const raw=(b)=>({t:b.t??b.time??b.open_time,o:b.o??b.open,h:b.h??b.high,l:b.l??b.low,c:b.c??b.close});
  const frames={};
  for(const [tf,rows] of [['H1',inputs.h1Candles],['M15',inputs.m15Candles],['M5',inputs.m5Candles]]){
    const f=frames[tf]=new ReplayFrame(tf);
    for(const b of rows.map(raw).filter(b=>b.t+f.sec<=inputs.nowMs/1000))f.push(b);
  }
  const {aggregateBarsByPeriod}=globalThis;
  const f4=frames.H4=new ReplayFrame('H4');
  const hours=inputs.h1Candles.map(raw);
  for(let i=0;i<hours.length;i++){
    const b=hours[i];if(b.t%14400!==0)continue;const rows=hours.slice(i,i+4);
    if(rows.length!==4||rows.some((x,j)=>x.t!==b.t+j*3600))continue;
    f4.push({t:b.t,o:b.o,h:Math.max(...rows.map(x=>x.h)),l:Math.min(...rows.map(x=>x.l)),c:rows[3].c});
  }
  const replay=analyzeLiquidityMap({...opts,frames});
  assert.deepEqual(replay.observation,live.observation);
  assert.equal(live.plan,null);
  assert.equal(live.executionPlan.hasSetup,false);
  assert.equal(live.executionPlan.entry,undefined);
  assert.ok(!['ENTRY_READY','WAIT_RETRACEMENT'].includes(live.decision.code));
  const invalid=analyzeLiquidityMap({...opts,degraded:true});
  assert.equal(invalid.observation.fresh,false);
  const {m5Candles}=opts;
  const last=m5Candles.at(-1),future={...last,t:inputs.nowMs/1000,h:9999,l:1,c:9999};
  assert.deepEqual(analyzeLiquidityMap({...opts,m5Candles:[...m5Candles,future]}).observation,live.observation);
});
test('FCM and stream ignore old automatic pending plan; manual alarm path remains active',()=>{
  const {inputs,map}=scene(0);
  const now=Date.now(),events=[];
  const send=watchPrices({mapping:{...map,pending:map.plan},alarms:[{index:1,target:100,above:true,prev:99,since:now}]},e=>events.push(e));
  send({event:'price',price:101,timestamp:now+1});
  assert.deepEqual(events.map(e=>e.hits),[[1]]);
  const res=evaluateDeviceAlerts({device:{pendingSetup:map.plan,activeSetup:{id:'legacy',lastCode:'WAIT_RETRACEMENT'}},inputs,nowMs:inputs.nowMs,livePrice:map.plan.entry});
  assert.ok(!res.notifications.some(n=>n.notificationType==='mapping_setup'));
  assert.equal(res.nextDevice.pendingSetup,null);
  assert.equal(res.nextDevice.activeSetup.lastCode,'RETIRED');
});
