import test from 'node:test';
import assert from 'node:assert/strict';
import {autoM5Transition} from '../app/src/main/assets/apps/mapping/js/ict-workspace/live-studio.js';
import {observationVisit} from '../app/src/main/assets/apps/mapping/js/ict-workspace/market-observation.js';
import {readFileSync} from 'node:fs';
const zone={id:'OB:1:900:3606.77:3613.66',kind:'OB',dir:1,lo:3606.77,hi:3613.66,formed:900};
const obs=(price,at=1801,zones=[zone],extra={})=>({price,at,fresh:true,closedEnd:1800,observedEnd:1800,
 areas:zones.map(z=>({...z,inZone:price>=z.lo&&price<=z.hi})),events:[],candidates:[],...extra});
function run(previous,o,tickAt=1801000,overrides={}){
 return autoM5Transition(previous,o,{tickAt,livePrice:o.price,nowMs:tickAt+10,...overrides});
}
test('Chart opened inside the reported OB seeds observation without opening M5',()=>{
 const first=obs(3607.69);
 const history=observationVisit(null,first);
 assert.equal(history.visit.active,true);
 assert.equal(history.focus,true); // existing observation behavior intentionally retained
 const ui=run(null,first);
 assert.equal(ui.focus,false);
 assert.deepEqual(ui.baseline.inside,[zone.id]);
 assert.equal(run(ui.baseline,obs(3607.70,1802),1802000).focus,false);
});
test('only a genuine new tick crosses into a previously known zone',()=>{
 const outside=run(null,obs(3614)).baseline;
 const entered=run(outside,obs(3613.66,1802),1802000);
 assert.equal(entered.focus,true);
 assert.equal(run(entered.baseline,obs(3613.66,1803),1802000).focus,false);
 assert.equal(run(entered.baseline,obs(3612,1803),1803000).focus,false);
 const left=run(entered.baseline,obs(3614,2101),2101000);
 assert.equal(left.focus,false);
 assert.equal(run(left.baseline,obs(3613.6,2102),2102000).focus,true);
});
test('refresh, candle-only touch and newly calculated zone do not steal focus',()=>{
 const outside=run(null,obs(3614)).baseline;
 const changed={...zone,id:'changed',hi:3615};
 assert.equal(run(outside,obs(3614,1802,[changed]),1802000).focus,false);
 assert.equal(run(outside,obs(3613,1802,[changed]),1802000).focus,false);
 assert.equal(run(outside,obs(3614,1802,[{...zone,recentTouch:1802}]),1802000).focus,false);
 assert.equal(run(outside,obs(3613,1802),1801000).focus,false);
 assert.equal(run(outside,obs(3613,1700),1802000).focus,false);
 assert.equal(run(outside,obs(3613,1901),1901000).focus,false);
});
test('data stale, background and market closed reset the auto baseline; first recovery never opens',()=>{
 const outside=run(null,obs(3614)).baseline;
 for(const overrides of [{visible:false},{marketOpen:false},{nowMs:1900000}]){
   const reset=run(outside,obs(3614,1802),1802000,overrides);
   assert.equal(reset.baseline,null);
   assert.equal(run(reset.baseline,obs(3613,1803),1803000).focus,false);
 }
 const stale=run(outside,obs(3614,1802,[zone],{fresh:false}),1802000);
 assert.equal(stale.baseline,null);
 assert.equal(run(stale.baseline,obs(3613,1803),1803000).focus,false);
});
test('quote may arrive before its matching observation; preserve baseline until matched',()=>{
 const outside=run(null,obs(3614)).baseline;
 const early=run(outside,obs(3614,1801),1802000,{livePrice:3613.66});
 assert.equal(early.baseline,outside);
 assert.equal(early.focus,false);
 assert.equal(run(early.baseline,obs(3613.66,1802),1802000).focus,true);
});
test('UI consumes baseline before noting touch; no automatic focus and manual click is explicit',()=>{
 const src=readFileSync(new URL('../app/src/main/assets/apps/mapping/js/ict-workspace/live-studio.js',import.meta.url),'utf8');
 assert.match(src,/prevAuto=transition\.baseline;[\s\S]*if\(next\.focus&&transition\.focus&&autoM5&&!document\.hidden&&visit\?\.active\)m5Notice=/);
 assert.doesNotMatch(src.slice(src.indexOf('  function syncObservation(){'),src.indexOf('  function syncStatus(){')), /focusM5\(/);
 assert.match(src,/m5NoticeButton\.onclick=.*focusM5\(\)/);
 assert.match(src,/if\(drawingBusy\(\)\)return false/);
 assert.doesNotMatch(src.slice(src.indexOf('  function close(){'),src.indexOf('  function open(key){')),/prevAuto/);
 assert.match(src,/m5\.onclick=\(\)=>\{focusM5\(\);release\(0\);\}/);
});
