import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {groupDisplayZones} from '../app/src/main/assets/apps/mapping/js/ict-workspace/live-studio.js';
import {zoneKey} from '../app/src/main/assets/apps/mapping/js/ict-workspace/live-structure.js';
const f=(path)=>readFileSync('app/src/main/assets/'+path,'utf8');
test('display group keeps all original zone objects and overlap count; no engine mutations',()=>{
 const zones=[{kind:'OB',dir:1,lo:90,hi:110,origin:1,status:'Aktif'},{kind:'FVG',dir:1,lo:98,hi:102,origin:2,status:'Aktif'},{kind:'FVG',dir:-1,lo:111,hi:130,origin:3,status:'Aktif'},{kind:'OB',dir:1,lo:50,hi:80,origin:4,status:'Aktif'},{kind:'BB',dir:1,lo:120,hi:145,origin:5,status:'Termitigasi'}];
 const original=JSON.stringify(zones);
 const group=groupDisplayZones(zones,100);
 assert.equal(group.overlap,1);
 assert.equal(group.visible.length,3);
 assert.deepEqual(new Set([...group.visible,...group.other]),new Set(zones));
 const selected=groupDisplayZones(zones,100,zoneKey(zones[4]));
 assert.ok(selected.visible.includes(zones[4]));
 assert.equal(JSON.stringify(zones),original);
 assert.deepEqual(new Set([...groupDisplayZones(zones,NaN).visible,...groupDisplayZones(zones,NaN).other]),new Set(zones));
});
const hex=c=>c.match(/../g).map(v=>parseInt(v,16));
const rgb=(a,b,x)=>a.map((v,i)=>v*x+b[i]*(1-x));
const lum=c=>c.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
test('default glass text contrast holds on worst case backdrop, including highlight',()=>{
 const tokens=f('apps/shared/luxury-glass.css');
 assert.match(tokens,/rgba\(25,30,41,\.88\)/);
 assert.match(tokens,/rgba\(255,255,255,\.86\)/);
 for(const [pane,alpha,fgs] of [[[25,30,41],.88,['f7f8fb','bbc3d1','f2cc93']],[[255,255,255],.86,['161d2b','3d495b','805114']]])for(const backdrop of [[0,0,0],[255,255,255]])for(const fg of fgs){
   const surface=rgb([212,230,255],rgb(pane,backdrop,alpha),.025);
   assert.ok(ratio(hex(fg),surface)>=4.5,fg+' ratio '+ratio(hex(fg),surface));
 }
});
test('journal uses existing add panel and only no-record results show action',()=>{
 assert.match(f('apps/journal/index.html'),/class="jl-primary-btn jl-empty-add" data-panel="add"/);
 assert.match(f('apps/journal/app.js'),/emptyAdd.hidden = Boolean\(isFiltered && totalCount > 0\)/);
 assert.match(f('apps/journal/journal-ui.css'),/jl-empty-add\[hidden\]/);
});
test('mapping retains stale explanation and all zones',()=>{
 assert.match(f('apps/mapping/js/ict-workspace/map-screen.js'),/text\('map-story-detail-reason',d.reason/);
 assert.match(f('apps/mapping/index.html'),/id="map-story-detail-reason"/);
 assert.match(f('apps/mapping/js/ict-workspace/live-studio.js'),/groups.other.map\(renderZone\)/);
 assert.match(f('apps/mapping/js/ict-workspace/live-studio.js'),/lv-other-zones/);
});
