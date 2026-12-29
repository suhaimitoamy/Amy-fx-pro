import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fourHours,LiveFrames,paintStructure,zoneKey} from '../app/src/main/assets/apps/mapping/js/ict-workspace/live-structure.js';

const start=Date.UTC(2026,11,16)/1000;
const bar=(i,high,period=900)=>({time:start+i*period,open:100,close:100,high,low:200-high});
const seed=[101,104,101,110,101,105,101].map((h,i)=>bar(i,h));
const now=start+86400;
function store(){
  const data=new Map();
  return {getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value),data};
}

test('H4 uses only four consecutive closed hours and keeps a partial bucket out of structure',()=>{
  const hours=[101,104,107,102,110,111].map((h,i)=>bar(i,h,3600));
  hours[3].close=102;
  const at=start+6*3600+75;
  const current=bar(6,102,3600);
  const result=fourHours([...hours,current].reverse(),at,current);
  assert.deepEqual(result.candles,[{time:start,open:100,high:107,low:93,close:102}]);
  assert.deepEqual(result.activeCandle,{time:start+14400,open:100,high:111,low:89,close:100});
  assert.equal(fourHours(hours.filter((_,i)=>i!==1),at).candles.length,0);
  assert.equal(fourHours(hours.filter((_,i)=>i!==4),at,current).activeCandle,null);
  assert.equal(fourHours(hours,start+14400-1).candles.length,0);
  assert.equal(fourHours(hours.map((b,i)=>({...b,synthetic:i===2})),at).candles.length,0);
});

test('Sliding windows, reloading, ticks and wick sweeps preserve the locked range on each timeframe',()=>{
  const storage=store(),frames=new LiveFrames(storage);
  const f=frames.update('M15',seed,now);
  const r=f.view(100).range;
  assert.deepEqual([r.lo,r.eq,r.hi],[90,100,110]);
  assert.deepEqual(f.view(117).range,r);
  const window=[...seed.slice(4),bar(7,107),bar(8,101),bar(9,104),bar(10,101)];
  assert.equal(frames.update('M15',window,now),f);
  assert.equal(frames.update('M15',window,now).count,11);
  const other=frames.update('M5',seed.map((b,i)=>bar(i,b.high,300)),now);
  const restored=new LiveFrames(storage).update('M15',window,now);
  assert.deepEqual(restored.view(98).range,r);
  const wick={...bar(11,112),low:98,close:109};
  const outside={...bar(12,113),low:99,close:112};
  const extended=[...window,wick,outside];
  const active=frames.update('M15',extended,outside.time+899);
  assert.equal(active.range.high.sweep,wick.time);
  assert.equal(active.range.broken,false);
  assert.equal(frames.update('M15',extended,now).range.broken,true);
  assert.equal(other.range.broken,false);
  assert.deepEqual([...storage.data.keys()],['amyfx.live.structure.v1.M15','amyfx.live.structure.v1.M5']);
});

test('Corrections rebuild the frame and invalid or synthetic bars cannot break a range',()=>{
  const frames=new LiveFrames(null);
  const out={...bar(7,115),close:114};
  const f=frames.update('M15',[...seed,out],now);
  assert.ok(f.range.broken);
  const corrected=frames.update('M15',[...seed.slice(4),bar(7,102)],now);
  assert.notEqual(corrected,f);
  assert.equal(corrected.range.broken,false);
  const malformed=[{...out,high:101},{...out,closed:false},{...out,synthetic:true},{...out,low:0}];
  assert.equal(frames.update('M15',[...seed,bar(7,102),...malformed],now).range.broken,false);
  assert.equal(frames.update('M15',[bar(0,110)],start+10),null);
});

test('IRL layer filtering, zone selection and active positions do not generate simulated orders',()=>{
  const labels=[],hits=[];
  const args={ctx:{fillRect(){},strokeRect(){}},y:p=>200-p,leftAt:()=>10,line:(_,label)=>labels.push(label),
    label:text=>labels.push(text),plotBottom:200,lineRight:300,light:false,layers:{poi:true,inverse:false}};
  const v=new LiveFrames(null).update('M15',seed,now).view(100);
  v.zones=['IFVG','OB','BB','FVG'].map((kind,i)=>({kind,formed:i,origin:i,dir:1,lo:91+i,hi:92+i,status:'Fresh'}));
  paintStructure(v,hits,null,args);
  assert.deepEqual(labels.sort(),['IRL · FVG','IRL · OB']);
  labels.length=0;
  args.layers={inverse:true};
  paintStructure(v,hits,zoneKey(v.zones[2]),args);
  assert.equal(hits[0].key,zoneKey(v.zones[2]));
  assert.deepEqual(labels.sort(),['IRL · BB','IRL · IFVG']);
  args.map={position:{side:'BUY'}};
  paintStructure(v,hits,null,args);
  assert.equal(hits.length,0);
});

test('Mapping reuses the chart and drawing libraries without mounting replay, sending orders or managing alerts',()=>{
  const read=p=>readFileSync(new URL('../app/src/main/assets/apps/mapping/'+p,import.meta.url),'utf8');
  const html=read('index.html');
  for(const script of ['replay-indicators','studio-tools','drawing-core','chart-engine'])
    assert.ok(html.includes('trading-practice/assets/js/'+script+'.js'));
  assert.doesNotMatch(html,/\/(?:replay-lab|studio|replay-map-ui)\.js"/);
  const studio=read('js/ict-workspace/live-studio.js');
  assert.ok(studio.includes('amyfx.live.tools.'));
  assert.ok(read('js/ict-workspace/chart-view.js').includes("storageKey: 'amyfx.live.drawings.v1'"));
  assert.doesNotMatch(studio,/Android\.|AmyPriceAlertManager|new Notification|fetch\(|\.sendOrder\(/);
  assert.match(studio,/id\('lv-setup'\)\.append\(decisionPanel\)/);
  assert.match(studio,/filter\(e=>!\['lm-order','btn-adp-alarm'\]\.includes\(e.id\)\)/);
});
