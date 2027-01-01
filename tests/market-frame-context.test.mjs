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
    const opposed=next(94,95,92,93);
    assert.equal(opposed.phase,'Transisi · swing belum selaras');
    assert.equal(opposed.dir,-1);
    assert.equal(opposed.trend,'HH · HL');
    assert.equal(opposed.sequenceConflict,true);
    assert.match(opposed.reason,/urutan swing|Urutan swing/);
    assert.equal(opposed.event.type,'MSS');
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


test('context-only checkpoint preserves the locked range, cold startup stays provisional; decision cache unchanged',()=>{
  const cache=new Map(),storage={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)};
  const rows=Array.from({length:2460},(_,i)=>{
    const high=[101,104,101,110,101,105,101][i]??102;
    return {time:start+i*300,open:100,close:100,high,low:200-high};
  });
  const at=rows.at(-1).time+300,key='amyfx.live.structure.v1.M5';
  const initial=new LiveFrames(storage,{contextOnly:true}).update('M5',rows,at);
  assert.equal(initial.range.hi,110);
  assert.equal(initial.view(100).context.rangeEvidence.status,'provisional');
  const encoded=JSON.parse(cache.get(key));
  assert.equal(encoded.version,3);
  assert.equal(encoded.identity.symbol,'XAU/USD');
  assert.equal(encoded.identity.tf,'M5');
  assert.equal(encoded.identity.lastTime,at-300);
  assert.ok(encoded.rangeProof);
  const restored=new LiveFrames(storage,{contextOnly:true}).update('M5',rows.slice(-800),at);
  const cold=new LiveFrames(null,{contextOnly:true}).update('M5',rows.slice(-800),at);
  assert.equal(restored.view(100).context.rangeEvidence.status,'checkpoint');
  assert.deepEqual(restored.range,initial.range);
  assert.equal(cold.range,null);
  assert.equal(describeFrame(restored,{valid:false,reason:'stale'}).rangeEvidence.status,'provisional');

  const corrupt={...encoded,rangeProof:'not-the-stored-range'};
  cache.set(key,JSON.stringify(corrupt));
  const rejected=new LiveFrames(storage,{contextOnly:true}).update('M5',rows.slice(-800),at);
  assert.equal(rejected.contextHistory.checkpointVerified,false);
  assert.equal(rejected.range,null);
  cache.set(key,JSON.stringify({...encoded,identity:{...encoded.identity,symbol:'BTC/USD'}}));
  const foreign=new LiveFrames(storage,{contextOnly:true}).update('M5',rows.slice(-800),at);
  assert.equal(foreign.contextHistory.checkpointVerified,false);
  assert.equal(foreign.range,null);

  cache.set(key,JSON.stringify(encoded));
  const existing=new LiveFrames(storage,{contextOnly:true});
  existing.update('M5',rows.slice(-800),at);
  const corrected=rows.slice(-800).map(x=>({...x}));
  corrected[20].high+=1;
  const after=existing.update('M5',corrected,at);
  assert.equal(after.contextHistory.checkpointVerified,false);

  cache.set(key,JSON.stringify(encoded));
  const gapped=new LiveFrames(storage,{contextOnly:true});
  const afterGap=gapped.update('M5',[...rows.slice(-800),{time:at+300,open:100,high:102,low:98,close:100}],at+600);
  assert.equal(afterGap.contextHistory.checkpointVerified,false);

  const decisionStore=new Map();
  new LiveFrames({getItem:k=>decisionStore.get(k),setItem:(k,v)=>decisionStore.set(k,v)}).update('M5',rows,at);
  assert.equal(JSON.parse(decisionStore.get(key)).version,2);
});
test('descriptive uncertainty never changes direction, protected boundary or stored close event',()=>{
  const f=new ReplayFrame('H4');
  f.bars=[{t:start,o:100,h:105,l:98,c:103}];
  const event={type:'BOS',dir:1,level:101,time:start-14400,confirmed:start,displacement:false};
  f.major={dir:1,guard:{price:95},events:[event]};
  f.points.majorHigh=[{price:120},{price:110}];f.points.majorLow=[{price:94},{price:90}];
  const c=describeFrame(f,{valid:true});
  assert.equal(c.dir,1);assert.equal(c.guard,95);assert.deepEqual(c.event,event);
  assert.equal(c.trend,'LH · LL');assert.ok(c.sequenceConflict);
  assert.equal(c.phase,'Transisi · swing belum selaras');
  assert.match(c.directionText,/Break terakhir bullish/);
  assert.match(c.reason,/LH · LL/);assert.match(c.reason,/Protected Low 95.00/);
  const stale=describeFrame(f,{valid:false,reason:'stale'});
  assert.equal(stale.dir,1);assert.equal(stale.displayDir,0);assert.match(stale.directionText,/data belum valid/);
  f.major.guard=null;
  const missing=describeFrame(f,{valid:true});
  assert.ok(missing.guardMissing);assert.match(missing.reason,/Protected swing belum tersedia/);
});

test('A wick through a pool must close strictly back on the original side for Sweep',()=>{
  for(const [tf,sec] of Object.entries(periods))for(const side of ['high','low']){
    for(const [kind,relative,hit,sweep,breach] of [
      ['touch',0,true,false,false],['equal',0,true,false,false],
      ['inside',-1,true,true,false],['outside',1,true,false,true]
    ]){
      const f=new ReplayFrame(tf),sign=side==='high'?1:-1,level=100+10*sign;
      const push=(h,l,c=100)=>f.push({t:start+f.count*sec,o:100,h,l,c});
      for(const h of [101,104,101,110,101,105,101])push(h,200-h);
      const original=f.range[side],eventTime=start+f.count*sec;
      const extremity=level+sign*(kind==='touch'?0:2);
      const close=level+sign*relative;
      push(side==='high'?extremity:101,side==='low'?extremity:99,close);
      assert.equal(Boolean(original.hit),hit,tf+' '+side+' '+kind);
      assert.equal(Boolean(original.sweep),sweep);
      assert.equal(Boolean(original.breach),breach);
      assert.equal(Boolean(f.range.broken),breach);
      assert.equal(f.sweeps.some(p=>p.key===side&&p.price===level&&p.at===eventTime),sweep);
      assert.ok(!f.pools.some(p=>p.key===side&&p.price===level&&p.time===original.time));
      if(kind==='equal'){
        assert.equal(original.sweep,undefined);
        assert.equal(original.breach,undefined);
        push(side==='high'?level+3:101,side==='low'?level-3:99,100);
        assert.ok(!f.sweeps.some(p=>p.key===side&&p.time===original.time));
      }
    }
  }
});

test('Legacy v2/v3 checkpoint drops unverifiable sweep-derived state but keeps valid raw candles',()=>{
  const rows=Array.from({length:2460},(_,i)=>{
    const h=[101,104,101,110,101,105,101][i]??102;
    return {time:start+i*300,high:h,low:200-h,open:100,close:100};
  });
  // Retained raw section has a confirmed BSL, an equality close, and an independent strict SSL reaction.
  for(const [i,b] of [[2453,{high:105,low:99}],[2454,{high:110,low:90}],[2455,{high:104,low:96}],
    [2456,{high:112,low:98,close:110}],[2457,{high:104,low:88,close:100}]]){
    Object.assign(rows[i],b);
  }
  const key='amyfx.live.structure.v1.M5',at=rows.at(-1).time+300;
  for(const contextOnly of [false,true]){
    const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
    new LiveFrames(storage,{contextOnly}).update('M5',rows,at);
    const stored=JSON.parse(map.get(key));assert.ok(stored.base);
    const legacy={...stored,base:structuredClone(stored.base)};delete legacy.sweepRevision;
    legacy.base.sweeps.push({key:'high',label:'BSL',price:110,at:rows[7].time,time:rows[3].time,known:rows[4].time+300});
    legacy.base.range.high.sweep=rows[7].time;
    legacy.base.zones.push({kind:'BB',dir:-1,lo:109,hi:110,origin:rows[2].time,formed:rows[8].time,status:'Fresh'});
    map.set(key,JSON.stringify(legacy));
    const actual=new LiveFrames(storage,{contextOnly}).update('M5',rows.slice(-10),at);
    const cold=new LiveFrames(null,{contextOnly}).update('M5',stored.rows,at);
    assert.deepEqual(actual.view(100),cold.view(100));
    assert.ok(!actual.sweeps.some(p=>p.at===rows[7].time));
    assert.ok(!actual.sweeps.some(p=>p.key==='high'&&p.price===110&&p.at===rows[2456].time));
    assert.ok(actual.sweeps.some(p=>p.key==='low'&&p.price===90&&p.at===rows[2457].time));
    assert.ok(!actual.zones.some(z=>z.kind==='BB'&&z.origin===rows[2].time));
    const replaced=JSON.parse(map.get(key));
    assert.equal(replaced.version,contextOnly?3:2);
    assert.equal(replaced.sweepRevision,1);
    assert.deepEqual(replaced.rows,stored.rows);
    assert.equal(replaced.base,null);
    if(contextOnly)assert.equal(actual.contextHistory.checkpointVerified,false);
    const reopened=new LiveFrames(storage,{contextOnly}).update('M5',rows.slice(-10),at);
    assert.deepEqual(reopened.sweeps,actual.sweeps);
    assert.deepEqual(reopened.range,actual.range);
  }
});
