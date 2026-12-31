import test from 'node:test';
import assert from 'node:assert/strict';
import {rankObservationAreas,groupObservationZones,localBreakText} from '../app/src/main/assets/apps/mapping/js/ict-workspace/live-studio.js';
const z=(id,lo,hi,dir=1,extra={})=>({id,lo,hi,dir,kind:'FVG',status:'Fresh',formed:900,distance:Math.max(lo-100,100-hi,0),...extra});
const context={frames:{H4:{valid:true,dir:1},H1:{valid:true,dir:1},M15:{valid:true,dir:1}}};
const range={lo:80,eq:110,hi:140,broken:false},decision={fresh:true,code:'CONTEXT'};
const zones=[z('opp',101,102,-1),z('touch',99,101,1,{inZone:true,status:'Tested'}),z('eq',109,111),z('high',111,115),z('old-ob',90,93,1,{kind:'OB'}),z('sixth',88,90)];
const obs={fresh:true,price:100,areas:zones,nearby:zones.slice(0,5)};
test('rank all active zones, retain touched cards and surface qualifying zone outside nearest five',()=>{
 const r=rankObservationAreas(obs,context,range,decision);
 assert.equal(r.primary[0].id,'sixth');assert.equal(r.byId.get('touch').category,'priority');assert.equal(r.byId.get('opp').category,'secondary');assert.equal(r.byId.get('eq').category,'other');assert.equal(r.byId.get('old-ob').category,'secondary');
 const g=groupObservationZones(obs,r);assert.equal(g.priority[0].id,'sixth');assert.equal(g.inside[0].id,'touch');assert.equal(g.above[0].id,'opp');assert.equal(obs.areas[0].id,'opp');
});
test('no priority for stale, provisional, conflicting, broken or outside-range context',()=>{
 for(const [o,c,r,d] of [[{...obs,fresh:false},context,range,decision],[obs,{frames:{...context.frames,H1:{valid:true,dir:-1}}},range,decision],[obs,{frames:{...context.frames,H4:{valid:true,dir:1,historyEvidence:{directionProvisional:true}}}},range,decision],[obs,context,{...range,broken:true},decision],[{...obs,price:150},context,range,decision],[obs,context,range,{fresh:false,code:'CLOSED'}]])assert.equal(rankObservationAreas(o,c,r,d).primary.length,0);
});
test('bearish context selects Premium and exact EQ boundary without cross-EQ',()=>{
 const c={frames:Object.fromEntries(['H4','H1','M15'].map(x=>[x,{valid:true,dir:-1}]))};
 const o={fresh:true,price:105,areas:[z('eligible',110,114,-1),z('cross',109,114,-1),z('wrong',112,115,1)]};
 assert.deepEqual(rankObservationAreas(o,c,range,decision).primary.map(x=>x.id),['eligible']);
});

const evidence=(n=168,status='limited')=>({status,label:'Histori H1 terbatas',consecutiveClosedCount:n,directionProvisional:true});
function temporary(n=168){
 const h=()=>({valid:true,dir:1,guard:82,historyEvidence:evidence(n)});
 return {frames:{H4:h(),H1:h(),M15:{valid:true,dir:1,guard:86},M5:{valid:true,dir:-1,guard:112}}};
}
const sampled={...obs,at:1800};
test('temporary priority has separate single candidate, never full priority; 168 closed H1 minimum',()=>{
 const c=temporary(),r=rankObservationAreas(sampled,c,range,decision);
 assert.deepEqual(r.primary,[]);assert.deepEqual(r.provisional.map(z=>z.id),['sixth']);
 assert.equal(r.byId.get('sixth').category,'provisional');assert.equal(r.byId.get('touch').category,'secondary');
 assert.equal(groupObservationZones(sampled,r).priority[0].id,'sixth');
 assert.match(r.byId.get('sixth').detail,/Pantau saja/);
 for(const n of [95,96,167,720])assert.equal(rankObservationAreas(sampled,temporary(n),range,decision).provisional.length,0,n);
 for(const n of [168,192,719])assert.equal(rankObservationAreas(sampled,temporary(n),range,decision).provisional.length,1,n);
});
test('temporary context does not excuse gap, stale, inconsistent evidence, conflict, missing guard or invalid range',()=>{
 for(const mutate of [
  c=>c.frames.H1.historyEvidence.status='gap',c=>c.frames.H1.historyEvidence.consecutiveClosedCount=169,
  c=>c.frames.H1.historyEvidence.directionProvisional=false,c=>c.frames.H4.valid=false,
  c=>c.frames.H1.sequenceConflict=true,c=>c.frames.H4.guardMissing=true,c=>delete c.frames.H1.guard,
  c=>c.frames.M15.dir=-1,c=>c.frames.M15.guardMissing=true,c=>c.frames.M5.valid=false,c=>c.frames.M15.valid=false]){
  const c=temporary();mutate(c);const r=rankObservationAreas(sampled,c,range,decision);
  assert.equal(r.primary.length,0);assert.equal(r.provisional.length,0);
 }
 for(const [o,r,d] of [[{...sampled,fresh:false},range,decision],[sampled,{...range,broken:true},decision],[{...sampled,price:150},range,decision],[sampled,range,{fresh:false}],[sampled,range,{fresh:true,code:'CLOSED'}],[sampled,range,{fresh:true,code:'DATA_INVALID'}]]){
  const ranked=rankObservationAreas(o,temporary(),r,d);assert.equal(ranked.primary.length,0);assert.equal(ranked.provisional.length,0);
 }
});
test('provisional candidate rejects cross-EQ, wrong direction, bad status, future and unproven OB',()=>{
 const candidates=[z('cross',109,111),z('wrong',100,105,-1),z('future',90,95,1,{formed:1801}),z('ob',90,95,1,{kind:'OB'}),z('old',90,95,1,{status:'Termitigasi M5'})];
 const o={...sampled,areas:candidates,nearby:candidates};const r=rankObservationAreas(o,temporary(),range,decision);assert.deepEqual(r.provisional,[]);
 const proven=z('proven',90,95,1,{kind:'OB',obBreak:{descriptive:{matched:true}}});
 assert.equal(rankObservationAreas({...o,areas:[proven]},temporary(),range,decision).provisional[0].id,'proven');
});
test('real 30 Dec 23:15 M5 bearish event identifies M15 not H4/H1; combined and stale labels are explicit',()=>{
 const e={scope:'candle',dir:-1,level:3552.824,confirmed:1798643700,displacement:true,recent:true,counterParentNow:true};
 const c={valid:true,local:{candle:e}};const m5=localBreakText('M5',c,true,true);
 assert.match(m5,/berlawanan dengan arah M15/);assert.doesNotMatch(m5,/struktur besar|arah H4|arah H1/);
 const multiple=localBreakText('M15',{...c,local:{candle:{...e,counterMajorNow:true,counterGuardNow:true}}},false,true);
 assert.match(multiple,/pada data terakhir berlawanan dengan struktur mayor M15 dan arah H1 dan arah internal M15/);
 assert.doesNotMatch(multiple,/kini berlawanan|struktur besar/);
 assert.equal(e.dir,-1);assert.equal(e.level,3552.824);
});
