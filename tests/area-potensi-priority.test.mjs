import test from 'node:test';
import assert from 'node:assert/strict';
import {rankObservationAreas,groupObservationZones} from '../app/src/main/assets/apps/mapping/js/ict-workspace/live-studio.js';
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
