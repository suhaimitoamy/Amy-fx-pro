import test from 'node:test';
import assert from 'node:assert/strict';
import {ReplayFrame,periods} from '../app/src/main/assets/apps/academy/trading-practice/assets/js/replay-structure.js';
import {LiveFrames} from '../app/src/main/assets/apps/mapping/js/ict-workspace/live-structure.js';
import {trackStructure,describeFrame} from '../app/src/main/assets/apps/mapping/js/ict-workspace/market-context.js';
import {calculateNextGenIndicators} from '../app/src/main/assets/apps/mapping/js/ict-workspace/nextgen-indicators.js';
import {previousWeekPair,sessionPair} from '../app/src/main/assets/apps/shared/market-time.js';
const utc=s=>Date.parse(s)/1000;
const start=utc('2026-03-01T23:00Z');
const hours=Array.from({length:5},(_,d)=>Array.from({length:23},(_,h)=>({
  time:start+d*86400+h*3600,high:110+d,low:90-h,open:100,close:101
}))).flat();
test('NY previous week across DST, exact source pair, no mixed or partial fallback',()=>{
  const at=utc('2026-03-09T13:00Z'),calendar={sundayOpenNY:18};
  const week=previousWeekPair({at,bars:hours,calendar});
  assert.deepEqual([week.high,week.low,week.start,week.end],[114,68,utc('2026-03-01T22:00Z'),utc('2026-03-06T22:00Z')]);
  for(const bars of [hours.slice(1),hours.slice(0,-1),hours.filter((b,i)=>i!==32),hours.map((b,i)=>({...b,synthetic:i===67})),[...hours,{...hours[0],high:120}]]){
    assert.equal(previousWeekPair({at,bars,calendar}),null);
  }
  assert.equal(previousWeekPair({at,bars:hours}),null);
  const source={amy:{levels:{pwh:120}},liquidity:[{label:'PWL',level:60}]};
  const result=calculateNextGenIndicators(hours.slice(-30),{nowSeconds:at,tf:'H1',context:source});
  assert.deepEqual([result.keyLevels.pwh,result.keyLevels.pwl],[null,null]);
});

test('Asia, London and NY require complete windows and do not carry yesterday forward',()=>{
  for(const [iso,shift] of [['2026-03-06T16:00Z',5],['2026-03-09T16:00Z',4]]){
    const at=utc(iso),midnight=at-(16-shift)*3600;
    for(const [a,b] of [[-4,0],[2,5],[7,10]]){
      const bars=Array.from({length:4*(b-a)},(_,i)=>({t:midnight+a*3600+i*900,h:100+i,l:80-i}));
      const pair=sessionPair(at,bars,900,a,b);
      assert.deepEqual([pair.high,pair.low],[99+bars.length,81-bars.length]);
      assert.equal(sessionPair(at,bars.slice(1),900,a,b),null);
      assert.equal(sessionPair(at+86400,bars,900,a,b),null);
      assert.equal(sessionPair(pair.end-1,bars,900,a,b),null);
    }
  }
});

for(const [tf,sec] of Object.entries(periods)){
  test(tf+' closed pivots, wick sweep, range lock, candidate separation and breakout',()=>{
    const f=new ReplayFrame(tf);
    const push=(h,l=200-h,c=100)=>f.push({t:start+f.count*sec,h,l,c,o:100});
    for(const h of [101,104,101,110,101,105])push(h);
    assert.equal(f.range,null);
    assert.equal(f.view(100).context.candidates[0].kind,'High');
    push(101);
    const before=f.view(100);
    assert.equal(before.range.formed,start+7*sec);
    assert.equal(before.range.eq,100);
    push(111,98,103);
    assert.equal(f.range.broken,false);
    assert.equal(f.range.high.sweep,start+7*sec);
    push(115,99,114);
    assert.equal(f.view(114).context.phase,'Breakout');
    assert.equal(before.range.high.sweep,undefined);
    assert.equal(before.range.broken,false);
    assert.equal(describeFrame(f,{valid:false,reason:'gap'}).phase,'Belum pasti');
  });

  test(tf+' direction, protected pivot, BOS/MSS, expansion and weak break are distinct',()=>{
    const f=new ReplayFrame(tf);
    const high=[103,105].map((price,j)=>({price,time:start+sec*j}));
    const low=[93,95].map((price,j)=>({price,time:start+sec*j}));
    Object.assign(f.points,{high,low,majorHigh:high,majorLow:low});
    f.bars=Array.from({length:14},(_,i)=>({t:start+i*sec,h:102,l:98,c:100,o:99}));
    function next(o,h,l,c){
      const prev=f.bars.at(-1),bar={t:prev.t+sec,o,h,l,c};
      f.bars.push(bar);trackStructure(f,bar,prev);return describeFrame(f);
    }
    const trend=next(100,102,99,101);
    assert.equal(trend.phase,'Tren bullish');
    assert.equal(trend.guard,95);
    assert.equal(trend.trend,'HH · HL');
    const big=next(101,110,100,109);
    assert.deepEqual([big.phase,big.event.type,big.event.displacement],['Expansion','BOS',true]);
    assert.equal(next(109,110,94,96).dir,1);
    const weak=next(96,97,93,94);
    assert.deepEqual([weak.phase,weak.event.type,weak.event.displacement],['Transisi','MSS',false]);
    assert.ok(weak.event.close<weak.event.level);
    assert.equal(big.event.type,'BOS');
    assert.equal(next(94,95,92,93).phase,'Tren bearish');
    assert.equal(describeFrame(f,null,{tf:'H4',dir:1,guard:89,valid:true}).phase,'Koreksi');
    assert.equal(describeFrame(f,null,{tf:'H4',dir:1,guard:95,valid:true}).correction,false);
  });
}

test('checkpoint survives eviction and replaying a corrected interior price without moving a confirmed range',()=>{
  const cache=new Map(),storage={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)};
  const frames=new LiveFrames(storage);
  const rows=Array.from({length:2460},(_,i)=>{
    const high=[101,104,101,110,101,105,101][i]??102;
    return {time:start+i*300,open:100,close:100,high,low:200-high};
  });
  const at=rows.at(-1).time+300;
  const full=frames.update('M5',rows,at);
  const restored=new LiveFrames(storage).update('M5',rows.slice(-160),at);
  assert.deepEqual(full.view(100),restored.view(100));
  assert.equal(restored.range.hi,110);
  rows[2400]={...rows[2400],high:118,close:117};
  const corrected=frames.update('M5',rows.slice(-160),at);
  assert.equal(corrected.range.broken,true);
  assert.deepEqual(corrected.view(100),new LiveFrames(null).update('M5',rows,at).view(100));
});

test('consolidation has a two-sided rotation on every frame, a directional exit from rotation stops the phase',()=>{
  for(const tf of Object.keys(periods)){
    const f=new ReplayFrame(tf);
    function append(c,radius=1){
      f.push({o:c,h:c+radius,l:c-radius,c,t:start+f.count*f.sec});
    }
    for(const r of [1,4,1,10,1,5,1])append(100,r);
    for(const c of [100,103,100,97,100,103,100,97,100,103,100,99])append(c);
    assert.equal(describeFrame(f).phase,'Range',tf);
    for(const c of [98,97,96])append(c,.5);
    assert.notEqual(describeFrame(f).phase,'Range',tf);
  }
});

test('a minor bearish leg cannot reverse an intact external bullish guard',()=>{
  const h4=new ReplayFrame('H4');
  h4.bars=[{t:start,o:105,h:107,l:101,c:102}];
  h4.major={dir:1,guard:{price:95},events:[]};
  h4.minor={dir:-1,events:[]};
  const reading=describeFrame(h4);
  assert.equal(reading.phase,'Pullback');
  assert.equal(reading.dir,1);
  assert.equal(reading.guard,95);
  assert.equal(describeFrame(new ReplayFrame('M5')).phase,'Belum pasti');
});
