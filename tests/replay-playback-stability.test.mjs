import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const assets=new URL('../app/src/main/assets/apps/academy/trading-practice/assets/',import.meta.url);
const script=name=>fs.readFileSync(new URL('js/'+name+'.js',assets),'utf8');
const env=vm.createContext({requestAnimationFrame(){}});
vm.runInContext(script('chart-engine'),env);
const bars=n=>Array.from({length:n},(_,i)=>({time:1000+i*60,open:10,high:12,low:9,close:11}));
function fixture(from,to){
  const writes=[],options=[],updates=[];
  let range={from,to},shift=true;
  const scale={
    getVisibleLogicalRange:()=>({...range}),
    setVisibleLogicalRange:r=>{writes.push(r);range=r;}
  };
  const instance=Object.create(env.AmyCandleChart.CandleChart.prototype);
  Object.assign(instance,{
    candles:bars(400),followReplay:true,chartStyle:'candles',
    preferredVisibleBarCount:()=>42,notify(){},syncOverlaySize(){},renderDrawings(){},syncIndicatorSeries(){},
    chart:{timeScale:()=>scale,applyOptions(o){options.push(o);shift=o.timeScale.shiftVisibleRangeOnNewBar;}},
    series:{update(b){
      if(shift && b.time>1000+399*60 && !updates.includes(b.time)) range={from:range.from+1,to:range.to+1};
      updates.push(b.time);
    }}
  });
  return {instance,writes,options,updates,range:scale.getVisibleLogicalRange};
}
test('play and resume retain wide zoom, right margin and the manual price scale',()=>{
  for(const [from,to] of [[12,405],[356,399],[390,400],[365.25,407.75]]){
    const f=fixture(from,to);
    f.instance.followReplay=false;
    f.instance.ensureCursorVisibleForPlayback();
    f.instance.ensureCursorVisibleForPlayback();
    assert.deepEqual(f.range(),{from,to});
    assert.equal(f.writes.length,0);
    assert.equal(f.options.some(o=>o.rightPriceScale),false);
    assert.equal(f.instance.followReplay,true);
  }
});
test('a cursor outside the window returns once without changing zoom',()=>{
  const f=fixture(40.5,161.5);
  f.instance.ensureCursorVisibleForPlayback();
  f.instance.ensureCursorVisibleForPlayback();
  assert.equal(f.writes.length,1);
  assert.equal(f.range().to-f.range().from,121);
  assert.ok(f.range().to>=399);
});
test('intra-bar movement does not scroll, 30 new bars shift by exactly 30 with no periodic reset',()=>{
  const f=fixture(349,399);
  const intra=bars(400);
  intra[399].close=10;
  f.instance.setCandles(intra,false);
  assert.deepEqual(f.range(),{from:349,to:399});
  for(let n=401;n<=430;n++) f.instance.setCandles(bars(n),false);
  assert.deepEqual(f.range(),{from:379,to:429});
  assert.equal(f.writes.length,0);
  assert.equal(f.updates.length,32);
});
test('one playback clock, no catch-up or reschedule after pause during an async step',async()=>{
  const queue=new Map();
  let id=0,finish,steps=0;
  const schedule=(fn,delay)=>{queue.set(++id,{fn,delay});return id;};
  const context=vm.createContext({setTimeout:schedule,setInterval:schedule,
    clearTimeout:k=>queue.delete(k),clearInterval:k=>queue.delete(k)});
  vm.runInContext(script('practice-core'),context);
  vm.runInContext(script('replay-engine'),context);
  const rc=new context.AmyReplayEngine.ReplayController({provider:{},speedMs:150});
  rc.move=async()=>{steps++;await new Promise(resolve=>{finish=resolve;});};
  rc.play();rc.play();
  assert.equal(queue.size,1);
  const first=queue.get(id);
  queue.delete(id);first.fn();
  assert.equal(steps,1);
  assert.equal(queue.size,0);
  assert.equal(rc.isPlaying(),true);
  rc.pause();finish();
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(queue.size,0);
  assert.equal(rc.isPlaying(),false);
});
test('mapping keeps the previous panel layout while the next bar is being analyzed',async()=>{
  const nodes={mapHeadline:{textContent:'Setup'},mapDetail:{textContent:'M15'},mapCopy:{},labStep:{}};
  const context=vm.createContext({document:{getElementById:id=>nodes[id]}});
  vm.runInContext(script('practice-core'),context);
  vm.runInContext(script('replay-lab'),context);
  const work=context.AmyLab.update({reason:'advance',sourceTimeframe:'H1'});
  assert.equal(nodes.mapHeadline.textContent,'Setup');
  assert.equal(nodes.mapDetail.textContent,'M15');
  await work;
  assert.equal(nodes.mapDetail.textContent,'');
  assert.ok(nodes.mapCopy.disabled);
});

test('autoplay advances exactly one candle per completed step and stops at the end',async()=>{
  let next=null,now=0;
  const context=vm.createContext({
    Date:{now:()=>now},
    setTimeout(fn,delay){assert.equal(next,null);next={fn,delay};return 1;},
    clearTimeout(){next=null;}
  });
  vm.runInContext(script('practice-core'),context);
  vm.runInContext(script('replay-engine'),context);
  const seen=[];
  const rc=new context.AmyReplayEngine.ReplayController({
    speedMs:150,timeframe:'M1',
    provider:{
      getTimeline:async()=>[1000,1060,1120,1180],
      getCandles:async({cursor})=>({candles:[{time:cursor}],sourceId:'test'})
    },
    onChange(p){seen.push(p.cursor);now+=p.cursor===1060?320:15;}
  });
  await rc.start(1000);
  rc.play();
  for(const expected of [1060,1120,1180]){
    const task=next;
    next=null;
    if(expected!==1060) assert.ok(task.delay>=75);
    now+=task.delay;
    task.fn();
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(rc.cursor,expected);
  }
  assert.deepEqual(seen,[1000,1060,1120,1180]);
  assert.equal(next,null);
  assert.equal(rc.isPlaying(),false);
});
