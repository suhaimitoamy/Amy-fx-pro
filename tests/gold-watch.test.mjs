import test from 'node:test';
import assert from 'node:assert/strict';
import {watchPrices} from '../lib/gold-watch.mjs';
import {scene} from '../app/src/main/assets/apps/academy/belajar/lab/engine.js';

test('Alarm hanya sekali, dua arah, tanpa sampel sebelum aktivasi dan tanpa tick kedaluwarsa',()=>{
  const now=Date.now(),events=[];
  const alarms=[{index:4,target:2401,prev:2400,above:true,since:now},
    {index:7,target:2398,prev:2400,above:false,since:now}];
  const send=watchPrices({alarms},e=>events.push(e.hits));
  const tick=(price,timestamp)=>send({event:'price',price,timestamp});
  tick(2402,now-100);
  tick(2397,now-60000);
  assert.deepEqual(events,[]);
  tick(2401,now);
  assert.deepEqual(events,[]);
  tick(2401,now+1);
  tick(2397,now+2);
  tick(2401,now+3);
  assert.deepEqual(events,[[4],[7]]);
  assert.equal(alarms[0].prev,2400);
});

test('Setup mengikuti checkEntry BUY dan SELL hanya sesudah retracement',()=>{
  for (const n of [0,1]) {
    const {map}=scene(n);
    const now=Date.now();
    const mapping={...map,pending:{...map.plan,at:now/1000,expires:now/1000+900},cost:0.35,
      decision:{...map.decision,tf:{M5:{end:now/1000}},expiresAt:now+300000}};
    const tick={event:'price',price:map.plan.entry,timestamp:now+1};
    const events=[];
    const send=watchPrices({alarms:[],mapping},e=>events.push(e.mapping));
    send({...tick,price:map.plan.signalClose});
    assert.equal(events.length,0);
    send(tick);
    send(tick);
    assert.equal(events.length,1);
    assert.equal(events[0].decision.code,'ENTRY_READY');
    assert.equal(events[0].executionPlan.side,map.bias);
    assert.equal(events[0].executionPlan.sl,map.plan.sl);
    assert.equal(events[0].executionPlan.swingTp,map.plan.tp1);
    for(const override of [{fresh:false},{news:'NEWS_LOCK'},{expiresAt:now-1}]){
      watchPrices({alarms:[],mapping:{...mapping,decision:{...mapping.decision,...override}}},()=>assert.fail())(tick);
    }
    const invalid=[];
    const replay=watchPrices({alarms:[],mapping},e=>invalid.push(e.mapping.decision.code));
    replay({...tick,price:map.plan.sl});
    replay(tick);
    assert.deepEqual(invalid,['INVALIDATED']);
  }
});

test('Android watch follows a renewed M5 snapshot only inside its validated interval',()=>{
  const {map}=scene(0),now=Date.now(),from=now/1000;
  const mapping={...map,pending:{...map.plan,at:from-300,expires:from+600},cost:0.35,
    decision:{...map.decision,tf:{M5:{end:from}},expiresAt:now+300000}};
  const events=[],send=watchPrices({alarms:[],mapping},e=>events.push(e.mapping.decision.code));
  const tick={event:'price',price:map.plan.entry};
  send({...tick,timestamp:now-1000});
  assert.deepEqual(events,[]);
  send({...tick,timestamp:now+1000});
  assert.deepEqual(events,['ENTRY_READY']);
});
