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

test('Legacy BUY and SELL pending plans never emit automatic setup stream events',()=>{
  for(const n of [0,1]){
    const {map}=scene(n),now=Date.now(),events=[];
    const mapping={...map,pending:{...map.plan,at:now/1000,expires:now/1000+900},
      decision:{...map.decision,expiresAt:now+300000}};
    const send=watchPrices({alarms:[],mapping},e=>events.push(e));
    for(const price of [map.plan.signalClose,map.plan.entry,map.plan.sl,map.plan.tp1])
      send({event:'price',price,timestamp:now+1});
    assert.deepEqual(events,[]);
  }
});
