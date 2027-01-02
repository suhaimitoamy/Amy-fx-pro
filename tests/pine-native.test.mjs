import test from 'node:test';
import assert from 'node:assert/strict';
import '../app/src/main/assets/apps/academy/trading-practice/assets/js/alpharesin/parser.js';
import '../app/src/main/assets/apps/academy/trading-practice/assets/js/indicator-engine.js';
import '../app/src/main/assets/apps/academy/trading-practice/assets/js/pine-runtime.js';
const first=Date.UTC(2026,2,9,0)/1000;
const bars=[1,3,4,8,6,9,10].map((close,i)=>({time:first+i*300,open:close,high:close+1,low:close-.5,close,volume:2}));
const run=(src,extra={},v=6)=>AmyPine.run({source:'//@version='+v+'\nindicator("Test", overlay=true)\n'+src,bars,step:300,...extra});
const line=(src,extra,v)=>run(src,extra,v).lines[0].values;

test('native v5/v6 EMA seeds from first value, each call and user function has independent history',()=>{
  for(const v of [5,6]){
    const src='avg(x,n) => ta.ema(x,n)\nplot(avg(close,3))\nplot(avg(high,3)[1])';
    const [a,b]=run(src,{},v).lines;
    assert.deepEqual(a.values,[1,2,3,5.5,5.75,7.375,8.6875]);
    assert.deepEqual(b.values,[null,2,3,4,6.5,6.75,8.375]);
  }
  assert.deepEqual(line('plot(ta.sma(close, 2))'),[null,2,3.5,6,7,7.5,9.5]);
  assert.deepEqual(line('plot(close[2])'),[null,null,1,3,4,8,6]);
});

test('tuple, scoped loop, mutable arrays, map, persistent state and indexed value',()=>{
  const src=`pair(v) => [v, v * 2]
[a,b] = pair(close)
var totals = array.new<float>()
var dict = map.new<string,float>()
array.push(totals,b)
float s = 0.0
for k = 0 to array.size(totals) - 1
    s += totals.get(k)
dict.put("value", s)
plot(map.get(dict,"value"))
plot(s[1])`;
  const [a,b]=run(src).lines;
  assert.deepEqual(a.values,[2,8,16,32,44,62,82]);
  assert.deepEqual(b.values,[null,2,8,16,32,44,62]);
});

test('barstate and varip preserve intrabar primitive state, var rolls back and replay has no tick state',()=>{
  const src='varip int ticks = 0\nvar int count = 0\nticks += 1\ncount += 1\nplot(ticks)\nplot(count)';
  const {intrabar}=run(src,{live:true});
  const tick=run(src,{live:true,intrabar});
  assert.deepEqual(tick.lines.map(l=>l.values.at(-1)),[8,7]);
  assert.deepEqual(run(src).lines.map(l=>l.values.at(-1)),[7,7]);
});

test('MTF on historical bars, safe lookahead, gaps_on and no future leakage across cursor',()=>{
  const src='plot(request.security(syminfo.tickerid,"15",high))';
  assert.deepEqual(line(src),[null,null,5,5,5,10,10]);
  assert.deepEqual(line('plot(request.security("", "15",close[1],lookahead=barmerge.lookahead_on))'),[null,null,null,4,4,4,9]);
  assert.deepEqual(line('plot(request.security("", "15",ta.ema(close,3)[1],lookahead=barmerge.lookahead_on))'),[null,null,null,4,4,4,6.5]);
  assert.deepEqual(line('plot(request.security("", "15",high,gaps=barmerge.gaps_on))'),[null,null,5,null,null,10,null]);
  const minutes=Array.from({length:35},(_,i)=>({...bars[0],time:first+i*60,close:i}));
  assert.deepEqual(line('plot(request.security("","1",close))',{minutes,cutoff:minutes[31].time}),[4,9,14,19,24,29,31]);
  for(let n=1;n<=bars.length;n++)assert.deepEqual(line(src,{bars:bars.slice(0,n)}),line(src).slice(0,n));
});

test('session checks use NY wall clock over DST, time is in ms',()=>{
  const example=['2026-03-06T14:00Z','2026-03-09T13:00Z','2026-03-09T14:00Z'].map(t=>({...bars[0],time:Date.parse(t)/1000}));
  assert.deepEqual(line('plot(time(timeframe.period,"0900-1000","America/New_York"))',{bars:example}),[example[0].time*1000,example[1].time*1000,null]);
});

test('input overrides, plot properties, lifecycle, transparency, table, no worker state across runs',()=>{
  const src=`length = input.int(2, "Length", minval=1)
a = plot(ta.sma(close,length),style=plot.style_histogram,color=color.new(#00ff00, 50))
b = hline(2)
fill(a,b,color.blue)
plotshape(close > 7,location=location.belowbar)
plotchar(close==3, char="X")
var line l = line.new(0,close,1,close)
line.set_xy2(l,bar_index,close)
var table t=table.new(position.top_left,1,1)
if barstate.islast
    table.cell(t,0,0,str.tostring(close))
    label x = label.new(bar_index,close,"remove")
    label.delete(x)
    box.new(0,10,bar_index,2)`;
  const r=run(src);
  assert.equal(r.overlay,true);
  assert.equal(r.lines[0].kind,'hist');
  assert.equal(r.lines[0].colors[0],'#00ff0080');
  assert.equal(r.lines[2].other[5],2);
  assert.equal(r.lines[3].values[3],7.5);
  assert.equal(r.lines[4].char,'X');
  assert.deepEqual(r.objects.map(o=>o.kind),['line','table','box']);
  assert.equal(r.objects[0].y2,10);
  assert.equal(r.objects[1].cells['0,0'].text,'10');
  assert.deepEqual(run(src,{inputs:{[r.inputs[0].id]:1}}).lines[0].values,bars.map(b=>b.close));
});

test('unsupported code is rejected, dead branches checked, no arbitrary calls, negative history or unbounded allocation',()=>{
  for(const src of ['plot(close[-1])','import foo/bar/1 as lib','if false\n    ta.unknown(close)','Android.read()','fetch("x")','document.cookie','strategy.entry("x")','x = array.new_float(999999999)','plot(request.security("AAPL","15",close))','plot(request.security("","15",high,lookahead=barmerge.lookahead_on))']){
    assert.throws(()=>run(src),/Baris 3|Baris 4|line 3/);
  }
  assert.throws(()=>run('while true\n    int k = 1'),/komputasi/);
  assert.throws(()=>run('plot(ta.zzz(close))'),/Baris 3.*ta.zzz/);
  assert.deepEqual(line('plot(bar_index)'),[0,1,2,3,4,5,6]);
});

test('custom indicator router preserves legacy Amy and executes original Pine without JS evaluation',()=>{
  const calc=source=>AmyIndicatorEngine.calculate({bars,id:'custom',source,step:300}).lines[0].values;
  assert.equal(calc('let m = ema(close, 3)\nplot(m)')[0],null);
  assert.equal(calc('//@version=6\nindicator("Direct")\nplot(ta.ema(close,3))')[0],1);
  assert.deepEqual(line('plot(request.security("","15", close[1]>open[1],lookahead=barmerge.lookahead_on)?1:0)'),[0,0,0,1,1,1,1]);
});

test('request.security_lower_tf returns local intrabars in order, preserves empty groups and respects the BLIND cursor',()=>{
  const minutes=Array.from({length:35},(_,i)=>({...bars[0],time:first+i*60,close:i})).filter((_,i)=>i<5||i>=10);
  const src='[t,c] = request.security_lower_tf("", "1", [time,close])\nplot(array.size(t))\nplot(array.sum(c))';
  const result=run(src,{minutes,cutoff:first+31*60});
  assert.deepEqual(result.lines[0].values,[5,0,5,5,5,5,2]);
  assert.deepEqual(result.lines[1].values,[10,null,60,85,110,135,61]);
  const sum='plot(array.sum(request.security_lower_tf("", "1", close)))';
  assert.deepEqual(line(sum,{minutes,cutoff:first+31*60}),result.lines[1].values);
  assert.throws(()=>run(src),/Baris 3.*request.security_lower_tf.*M1/);
  assert.throws(()=>run(sum,{minutes:minutes.toReversed()}),/Urutan M1/);
});

test('Replay builds only complete M5 buckets through the cursor and never fills M1 holes',()=>{
  const source=Array.from({length:45},(_,i)=>({...bars[0],time:first+i*60,close:i}));
  const chart=[bars[0],bars[3]];
  const fixture={step:900,base:60,bars:chart,cutoff:first+21*60,lowerSources:[{seconds:60,rows:source}]};
  const last='plot(request.security("", "5", close))';
  assert.deepEqual(line(last,fixture),[14,19]);
  assert.deepEqual(line('plot(request.security("", "5", close, lookahead=barmerge.lookahead_on))',fixture),[4,19]);
  assert.deepEqual(line('plot(array.size(request.security_lower_tf("", "5", close)))',fixture),[3,1]);
  source[22].close=999;
  assert.deepEqual(line(last,fixture),[14,19]);
  source.splice(12,1);
  assert.deepEqual(line(last,fixture),[9,19]);
  assert.deepEqual(line('plot(array.size(request.security_lower_tf("", "5", close)))',fixture),[2,1]);
  assert.throws(()=>run(last,{...fixture,lowerSources:[]}),/Perlu M5/);
  assert.throws(()=>run(last,{...fixture,lowerSources:[{seconds:60,rows:source.toReversed()}]}),/tidak valid/);
});
test('Live M15 accepts available closed M5 only, with explicit missing-history feedback',()=>{
  const fixture={step:900,bars:[bars[0],bars[3]],cutoff:Infinity,nowMs:(first+23*60)*1000,
    lowerSources:[{seconds:300,rows:bars}]};
  const src='plot(request.security("", "5", close))';
  assert.deepEqual(line(src,fixture),[4,8]);
  const flagged=bars.map((b,i)=>({...b,isOpen:i===3,synthetic:i===2}));
  assert.deepEqual(line('plot(request.security("", "5", close,gaps=barmerge.gaps_on))',
    {...fixture,lowerSources:[{seconds:300,rows:flagged}]}),[3,null]);
  assert.throws(()=>run(src,{...fixture,nowMs:(first+240)*1000}),/Perlu M5/);
  assert.throws(()=>run(src,{...fixture,lowerSources:[{seconds:60,rows:Array(262144)}]}),/32 MiB/);
});
