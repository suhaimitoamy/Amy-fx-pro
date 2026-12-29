import test from 'node:test';
import assert from 'node:assert/strict';
import {zoneDirectionLabel} from '../app/src/main/assets/apps/mapping/js/ict-workspace/market-observation.js';
import {readFileSync} from 'node:fs';
test('zone label uses intrinsic direction regardless of current price or position',()=>{
 for(const kind of ['OB','FVG']) for(const dir of [1,-1,0]) for(const position of ['Di atas','Di bawah','Di dalam']){
  assert.equal(zoneDirectionLabel({kind,dir,position}),kind+' '+(dir===1?'Bullish':dir===-1?'Bearish':'(arah belum tersedia)'));
 }
});
test('both live area and context summary use shared direction label',()=>{
 const base='../app/src/main/assets/apps/mapping/js/ict-workspace/';
 assert.match(readFileSync(new URL(base+'live-studio.js',import.meta.url),'utf8'),/setText\(kind,zoneDirectionLabel\(z\)\)/);
 assert.match(readFileSync(new URL(base+'map-screen.js',import.meta.url),'utf8'),/zoneDirectionLabel\(z\)/);
});
