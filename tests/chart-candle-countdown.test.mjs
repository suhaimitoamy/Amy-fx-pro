import test from 'node:test';
import assert from 'node:assert/strict';
import {activeCountdownPosition,captureAnchoredViewport,anchoredViewport} from '../app/src/main/assets/apps/mapping/js/ict-workspace/chart-view.js';
const valid={activeBar:{time:900,close:3500},tf:'M15',activeTf:'M15',nowSec:901,tickAt:901000,period:900,width:360,height:400,axisWidth:65,timeHeight:25,y:190,x:150,badgeWidth:65,barSpacing:12};
test('current candle timer aligns with last price independently from chart overlay',()=>{
 assert.deepEqual(activeCountdownPosition(valid),{top:190,right:69});
 for(const [tf,period] of [['M5',300],['M15',900],['H1',3600],['H4',14400]]){
  assert.ok(activeCountdownPosition({...valid,tf,activeTf:tf,period,nowSec:period,tickAt:period*1000,activeBar:{time:period,close:3500}}));
 }
});
test('no timer next to missing, stale, wrong timeframe, previous bucket or offscreen price',()=>{
 for(const delta of [{activeBar:null},{tickAt:811000},{activeTf:'M5'},{nowSec:1800,tickAt:1800000},{y:null},{y:1},{y:399},{width:80}])assert.equal(activeCountdownPosition({...valid,...delta}),null);
});

test('timer falls back when candle or drawing occupies right margin, including H4 at 320px',()=>{
 for(const delta of [{width:320,x:207,badgeWidth:76},{x:249,badgeWidth:50},{x:-1},{drawingBusy:true},{badgeWidth:0}])assert.equal(activeCountdownPosition({...valid,...delta}),null);
 assert.ok(activeCountdownPosition({...valid,width:320,x:150,badgeWidth:76}));
});

test('anchored return preserves original zoom and padding even if candle index shifts',()=>{
 const bars=Array.from({length:30},(_,i)=>({time:i*14400}));
 const snapshot={range:{from:9.25,to:33.75},autoScale:false,priceRange:{minValue:1,maxValue:2}};
 const saved=captureAnchoredViewport(snapshot,bars);
 assert.deepEqual(anchoredViewport(saved,bars),snapshot);
 assert.deepEqual(anchoredViewport(saved,bars.slice(5)),{...snapshot,range:{from:4.25,to:28.75}});
 assert.equal(anchoredViewport(saved,bars.slice(10)),null);
});
