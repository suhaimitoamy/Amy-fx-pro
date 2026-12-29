import test from 'node:test';
import assert from 'node:assert/strict';
import {activeCountdownPosition} from '../app/src/main/assets/apps/mapping/js/ict-workspace/chart-view.js';
const valid={activeBar:{time:900,close:3500},tf:'M15',activeTf:'M15',nowSec:901,tickAt:901000,period:900,width:360,height:400,axisWidth:65,timeHeight:25,y:190};
test('current candle timer aligns with last price independently from chart overlay',()=>{
 assert.deepEqual(activeCountdownPosition(valid),{top:190,right:69});
 for(const [tf,period] of [['M5',300],['M15',900],['H1',3600],['H4',14400]]){
  assert.ok(activeCountdownPosition({...valid,tf,activeTf:tf,period,nowSec:period,tickAt:period*1000,activeBar:{time:period,close:3500}}));
 }
});
test('no timer next to missing, stale, wrong timeframe, previous bucket or offscreen price',()=>{
 for(const delta of [{activeBar:null},{tickAt:811000},{activeTf:'M5'},{nowSec:1800,tickAt:1800000},{y:null},{y:1},{y:399},{width:80}])assert.equal(activeCountdownPosition({...valid,...delta}),null);
});
