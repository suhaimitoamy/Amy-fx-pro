import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ReplayFrame} from '../app/src/main/assets/apps/academy/trading-practice/assets/js/replay-structure.js';
import {LiveFrames} from '../app/src/main/assets/apps/mapping/js/ict-workspace/live-structure.js';
import {observeLocalBreak,describeFrame} from '../app/src/main/assets/apps/mapping/js/ict-workspace/market-context.js';
import {observationAreas,observationZoneKey,structureEventLabel,orderBlockEvidenceLabel,observationLines} from '../app/src/main/assets/apps/mapping/js/ict-workspace/market-observation.js';
import {describe} from '../app/src/main/assets/apps/mapping/js/ict-workspace/live-studio.js';
const fixture=JSON.parse(readFileSync(new URL('./fixtures/internal-market-observation-biquote.json',import.meta.url),'utf8'));
const utc=s=>Date.parse(s+'+08:00')/1000;
const inputs=name=>fixture[name].map(([t,o,h,l,c])=>({t,o,h,l,c}));
function replay(name,closedAt){
  const frame=new ReplayFrame(name.split('_')[0]);
  for(const bar of inputs(name))if(bar.t+frame.sec<=closedAt)frame.push(bar);
  return frame;
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9);

test('actual M5 23:30 previous-candle break is NOT a confirmed three-bar pivot, and major is intact',()=>{
  const end=utc('2026-12-30T23:30:00'),frame=replay('M5_evening',end);
  const c=describeFrame(frame),e=c.local.candle;
  assert.equal(c.dir,1);near(c.guard,3540.145);
  assert.equal(c.majorStructure.dir,1);
  assert.equal(e.scope,'candle');assert.equal(e.dir,-1);near(e.level,3547.315);near(e.close,3546.192);
  assert.equal(e.confirmed,end);assert.equal(e.pivotKnown,e.time);
  assert.equal(e.displacement,false);assert.equal(e.counterMajorNow,true);assert.equal(e.executionAuthority,false);
  const previous=frame.bars.at(-2),left=frame.bars.at(-3),right=frame.bars.at(-1);
  assert.ok(previous.l<left.l&&right.l<previous.l,'the right candle prevents a swing low');
  assert.ok(e.watchAtBreak.formed<=end);
  assert.notEqual(replay('M5_evening',end-300).view(3546).context.local?.candle?.confirmed,end);
});

test('actual M15 23:45 early bearish close and fresh existing FVG are visible before protected low breaks',()=>{
  const end=utc('2026-12-30T23:45:00'),frame=replay('M15_evening',end);
  const c=describeFrame(frame),e=c.local.candle;
  assert.equal(c.dir,1);near(c.guard,3540.145);
  assert.ok(frame.bars.at(-1).l<c.guard&&frame.bars.at(-1).c>c.guard);
  assert.equal(e.scope,'candle');near(e.level,3546.192);near(e.close,3540.747);
  assert.equal(e.confirmed,end);assert.equal(e.displacement,false);assert.equal(e.counterGuardNow,true);assert.equal(e.watchRangeNow,'range belum aktif');
  assert.deepEqual(e.watchAtBreak,{kind:'FVG',dir:-1,lo:3546.514,hi:3548.869,status:'Fresh',formed:end});
  assert.equal(replay('M15_evening',end-900).view(3546).context.local?.candle?.watchAtBreak?.formed===end,false);
  assert.equal(describeFrame(replay('M15_evening',end+900)).event.level,3540.145);
});

test('actual M5 morning close at 07:30 breaks a previously confirmed swing; nearby existing OB is visible immediately, weak break not strong MSS',()=>{
  const end=utc('2026-12-31T07:30:00'),name='M5_morning',frame=replay(name,end),c=describeFrame(frame),e=c.local.swing;
  assert.equal(e.scope,'swing');near(e.level,3522.797);near(e.close,3521.815);
  assert.equal(e.dir,-1);assert.equal(e.confirmed,end);assert.equal(e.displacement,false);assert.equal(e.executionAuthority,false);
  const i=frame.bars.findIndex(x=>x.t===e.from);
  assert.ok(frame.bars[i].l<frame.bars[i-1].l&&frame.bars[i].l<frame.bars[i+1].l);
  assert.equal(e.pivotKnown,frame.bars[i+1].t+frame.sec);
  assert.ok(e.pivotKnown<=e.time);
  assert.deepEqual(e.watchAtBreak,{kind:'OB',dir:-1,lo:3522.082,hi:3523.849,status:'Fresh',formed:end});
  assert.equal(c.event.type,'BOS');assert.equal(c.event.displacement,false);
  const at0735=describeFrame(replay(name,end+300));
  assert.equal(at0735.local.swing.confirmed,end);
  assert.equal(at0735.local.swing.closedBackAt,end+300);
  near(at0735.local.swing.closedBackPrice,3524.363);
  assert.deepEqual(at0735.local.swing.watchAtBreak,e.watchAtBreak);
  assert.equal(at0735.local.swing.eventZoneNow.status,'Invalid');
  assert.equal(at0735.local.swing.watchNow,null);
  assert.equal(at0735.local.candle.confirmed,end+300);assert.equal(at0735.local.candle.dir,1);near(at0735.local.candle.level,3524.004);
  const at0745=describeFrame(replay(name,end+900));
  near(at0745.local.swing.level,3521.766);assert.equal(at0745.local.swing.watchAtBreak.formed,end+900);
  assert.ok(at0745.local.swing.watchAtBreak.lo===3521.83&&at0745.local.swing.watchAtBreak.hi===3524.533);
});

test('LiveFrames entry point excludes future/active candle and preserves all existing structure and zone state',()=>{
  const name='M5_morning',at=utc('2026-12-31T07:30:00'),rows=inputs(name).map(({t,o,h,l,c})=>({time:t,open:o,high:h,low:l,close:c}));
  const engine=new LiveFrames(null,{contextOnly:true});
  const first=engine.update('M5',rows,at);
  assert.equal(first.bars.at(-1).t+300,at);
  const original=JSON.parse(JSON.stringify(first));const before=describeFrame(first);
  assert.equal(before.local.swing.confirmed,at);
  assert.deepEqual(JSON.parse(JSON.stringify(first)),original);
  const active={time:at,open:3521.81,high:3600,low:3400,close:3401,is_closed:false};
  const still=engine.update('M5',[...rows.filter(b=>b.time<at),active],at+299);
  assert.deepEqual(describeFrame(still).local,before.local);
  assert.deepEqual(still.range,first.range);
  assert.deepEqual(still.zones,first.zones);
});

test('wick-only and a gap are not local close breaks; a later pivot cannot be read at its own break candle',()=>{
  const f=new ReplayFrame('M5'),start=utc('2026-12-31T08:00:00');
  for(const [i,[o,h,l,c]] of [[100,104,99,101],[101,105,98,100],[100,103,97,99],[99,101,95,98]].entries())f.push({t:start+i*300,o,h,l,c});
  assert.equal(observeLocalBreak(f),null);
  f.push({t:start+5*300,o:98,h:102,l:90,c:92});
  assert.equal(observeLocalBreak(f),null);
  f.push({t:start+6*300,o:92,h:104,l:91,c:103});
  const c=observeLocalBreak(f).candle;assert.equal(c.scope,'candle');assert.equal(c.level,102);assert.equal(c.displacement,null);
});

test('rendered Mapping structure separates protected major/internal, labels weak local break and range OTE; delayed feed has only reference',()=>{
  const end=utc('2026-12-30T23:45:00'),frame=replay('M15_evening',end),c=describeFrame(frame);
  globalThis.window={AmyAdaptivePlaybook:{decision:{fresh:true}}};
  const v=frame.view(3540.747);
  const html=describe(v,null,3540.747);
  for(const token of ['Arah struktur mayor','Protected Low internal','3540.14','Break low candle lokal','belum swing/MSS','tanpa displacement kuat','Area saat break (histori tersedia): FVG Bearish','3546.51','3548.87','Bukan sinyal entry'])assert.ok(html.includes(token),token);
  const fake={...v,context:{...c,ote:[3500,3510]}};
  assert.match(describe(fake,null,3540.747),/OTE range M15/);
  globalThis.window.AmyAdaptivePlaybook.decision.fresh=false;
  const delayed=describe(v,null,3540.747);
  assert.match(delayed,/Referensi candle/);assert.doesNotMatch(delayed,/Area sekarang/);
  delete globalThis.window;
});

test('M5 23:35 cannot acquire a later 23:40 FVG as its historical area',()=>{
  const name='M5_evening',end=utc('2026-12-30T23:35:00');
  const e=describeFrame(replay(name,end)).local.candle;
  assert.deepEqual(e.watchAtBreak,{kind:'FVG',dir:-1,lo:3546.514,hi:3547.315,status:'Fresh',formed:end});
  const later=describeFrame(replay(name,end+300)).local.candle;
  assert.equal(later.confirmed,end);assert.deepEqual(later.watchAtBreak,e.watchAtBreak);
  assert.equal(later.watchNow.formed,end+300);
  near(later.watchNow.lo,3543.877);near(later.watchNow.hi,3546.192);
  assert.ok(later.watchAtBreak.formed<=later.confirmed);
});

test('actual M15 bullish OB full penetration on closed M5 is not Fresh before native M15 close',()=>{
  const at=utc('2026-12-30T23:30:00'),f15=replay('M15_evening',at),early5=replay('M5_evening',at),later5=replay('M5_evening',at+300);
  const zone=f15.zones.find(z=>z.kind==='OB'&&z.lo===3543.473&&z.hi===3551.21);
  assert.ok(zone&&zone.status!=='Termitigasi','native M15 has not finished next candle');
  const c0=describeFrame(f15,null,null,early5.bars),c1=describeFrame(f15,null,null,later5.bars);
  assert.notEqual(c0.zoneStates[observationZoneKey(zone)],'Termitigasi M5');
  assert.equal(c1.zoneStates[observationZoneKey(zone)],'Termitigasi M5');
  assert.equal(c1.local.swing.watchAtBreak.status,'Fresh');
  assert.equal(c1.local.swing.eventZoneNow.status,'Termitigasi M5');
  const neutral={valid:true,dir:0},context={frames:{H4:neutral,H1:neutral,M15:c1,M5:neutral}};
  const areas=observationAreas(f15,later5,3542.927,context,at+300);
  assert.ok(!areas.some(z=>z.id===observationZoneKey(zone)));
  const view={...f15.view(3542.927,c1),range:{lo:3500,hi:3600,eq:3550,high:{label:'BSL'},low:{label:'SSL'}},pct:42,zones:[zone]};
  globalThis.window={AmyAdaptivePlaybook:{decision:{fresh:true}}};
  const html=describe(view,null,3542.927);
  assert.doesNotMatch(html,/data-zone="OB\/[^"]+3543\.473\/3551\.21"/);
  assert.match(html,/Area saat break kini Termitigasi M5/);
  delete globalThis.window;
});
test('weak protected break label never claims confirmed MSS on related observation displays',()=>{
  const weak={type:'MSS',dir:-1,level:100,displacement:false,close:99,time:900};
  assert.equal(structureEventLabel(weak),'Break protected (MSS belum kuat)');
  assert.equal(structureEventLabel({...weak,displacement:null}),'Break protected (MSS belum kuat)');
  assert.equal(structureEventLabel({...weak,displacement:true}),'MSS');
  const ob=orderBlockEvidenceLabel({dir:-1,obBreak:{dir:-1,pivotLevel:100,tf:'M15',tier:'minor',descriptive:{...weak,matched:true}}});
  assert.match(ob,/MSS belum kuat.*tanpa displacement kuat/);
  const lines=observationLines({fresh:true,candidates:[]},{active:true,started:600,zones:[],events:[weak]});
  assert.match(lines.join(' '),/MSS belum kuat.*tanpa displacement kuat/);
});
