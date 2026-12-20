import {test,mock} from 'node:test';
import assert from 'node:assert/strict';
import {swings,navigatorPhase,impulseZone,structure,chooseZone,activeOte,extractZones,poolsFor} from '../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js';
import {displacement,openPosition,netRR,planEntry,retracement,advancePosition,stopBuffer,trailLevel} from '../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js';
import {analyzeLiquidityMap,checkEntry} from '../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js';
import {monitor,bindMapScreen,renderMap} from '../app/src/main/assets/apps/mapping/js/ict-workspace/map-screen.js';
import {limitOnBar,backfillLiquidity} from '../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-audit.js';
const now=Date.UTC(2026,11,17,12)/1000;
const bars=(n,step,fn)=>Array.from({length:n},(_,i)=>{let x=fn(i);return {t:now-(n-i)*step,o:x,h:x+1,l:x-1,c:x}});
let h1Candles=bars(168,3600,i=>90+.1*i+Math.sin(i*.4)*2+Math.cos(i*.12)*4);
let m15Candles=bars(100,900,i=>105+Math.sin(i*1.5)*2+Math.cos(i*.33)*5);
let m5Candles=bars(40,300,i=>104);
const inputs={h1Candles,m15Candles,m5Candles,nowMs:now*1000,livePrice:104,newsStatus:'SAFE'};
for(const [i,x] of [99,101,104,106,109,107,104,103].entries()){
const b=m15Candles[92+i];Object.assign(b,{o:x-0.5,c:x,l:x-1,h:x+1})}
for(const [i,[o,h,l,c]] of [[105,106,104,105],[105,110,104.5,105],[104,104.1,102.5,103],[103,104.5,103,104],[104,104,102,102.5],[102.5,105.3,102.4,105]].entries()){
Object.assign(m5Candles[34+i],{o,h,l,c})}
inputs.livePrice=105;
const analyze=(patch={})=>analyzeLiquidityMap({...inputs,...patch});
const buy={side:'BUY',entry:100,sl:98,cost:.35,tp1:105,tp2:110,at:now,mid:100,signalClose:101,level:100,gapEdge:100};
const quote=(t,p)=>({t,o:p,h:p,l:p,c:p});

test('Three-bar minor and major require the right-hand confirmations, ties and gaps excluded',()=>{
  const series=[1,3,1,5,1,4,1].map((h,i)=>({t:i*300,h,l:-h}));
  assert.equal(swings(series.slice(0,2),300).high.length,0);
  assert.equal(swings(series.slice(0,6),300).majorHigh.length,0);
  const result=swings(series,300);
  assert.equal(result.majorHigh[0].price,5);
  assert.equal(result.majorHigh[0].known,6);
  assert.equal(result.majorLow[0].price,-5);
  series[2].t+=10;
  assert.equal(swings(series,300).high.length,1);
  assert.equal(swings([{h:1},{h:3},{h:3}]).high.length,0);
});

test('Fresh M15 gaps retire at full fill, OTE uses the structural leg and ranks confluence first',()=>{
  const range={lo:50,hi:150,eq:100};
  const leg=[{t:1,l:50,h:150,c:145}];
  const ote=activeOte(leg,[{dir:1,i:0,time:1,origin:{price:50}}],'BUY');
  assert.deepEqual([ote.lo,ote.hi],[71.4,88.2]);
  const all=[{side:'BUY',lo:77,hi:83,kind:'OB'},{side:'BUY',lo:78,hi:86,kind:'FVG'},
    {side:'BUY',lo:95,hi:96,kind:'OB'},{side:'SELL',lo:115,hi:116,kind:'FVG'}];
  const z=chooseZone(all,'BUY',range,ote,95);
  assert.equal(z.rank,1);
  assert.deepEqual([z.lo,z.hi],[78,83]);
  assert.equal(z.side,'BUY');
  const rows=[quote(900,100),{...quote(1800,102),o:101},quote(2700,103)];
  assert.equal(extractZones(rows,[]).length,1);
  assert.equal(extractZones([...rows,quote(3600,100)],[]).length,0);
});

test('Buy and sell displacement use body, ATR, candle ratio and close location',()=>{
  for(const dir of [1,-1]){
    const side=dir===1?'BUY':'SELL';
    const check=(o,c,atr=10)=>displacement({o:dir*o,c:dir*c,h:dir===1?10:0,l:dir===1?0:-10},atr,side);
    assert.ok(check(1,8).valid);
    assert.ok(!check(1,7.99).valid);
    assert.ok(!check(0,7.4).valid);
    assert.ok(!check(3,8,5).valid);
    assert.ok(!check(1,7,5).valid);
    assert.ok(check(2,8,5).valid);
    assert.ok(check(1,8,5).large);
  }
  assert.deepEqual([stopBuffer(.2),stopBuffer(3),stopBuffer(8)],[.4,.9,1.5]);
});

test('Closed M5 MSS after a POI touch freezes nearest TP and rejects stale data, news, daily locks and chasing',()=>{
  const st=analyze(),p=st.plan;
  assert.equal(st.bias,'BUY');
  assert.equal(st.signal.level,104.5);
  assert.equal(st.signal.origin,102);
  assert.equal(st.signal.confirmed,true);
  assert.equal(st.decision.code,'WAIT_RETRACEMENT');
  assert.equal(p.entry,103.75);
  assert.equal(p.tp1,110);
  assert.equal(p.tp2,112.56);
  assert.ok(!st.executionPlan.hasSetup);
  const patch={pending:p,livePrice:p.entry};
  assert.equal(analyze(patch).decision.code,'ENTRY_READY');
  assert.equal(analyze({...patch,livePrice:110}).decision.code,'MISSED');
  assert.equal(analyze({...patch,livePrice:100}).decision.code,'INVALIDATED');
  for(const [key,value,code] of [['newsStatus','UNVERIFIED','NEWS_LOCK'],['dailyGuard','LOCKED','DAILY_GUARD'],
    ['degraded',true,'DATA_INVALID'],['h1Candles',[],'DATA_INVALID'],['livePrice',NaN,'DATA_INVALID']]){
    const blocked=analyze({...patch,[key]:value});
    assert.equal(blocked.decision.code,code);
    assert.ok(!blocked.decision.confirmed && !blocked.executionPlan.entry);
  }
  const later=[...m5Candles,{...quote(now,400),h:500}];
  assert.deepEqual(analyze({m5Candles:later}),st);
  assert.ok(!analyze({m5Candles:m5Candles.slice(0,-1)}).decision.confirmed);
});

test('Later FVG cannot reprice the resting midpoint or fill before the signal closes',()=>{
  const p=analyze().plan;
  const b={t:p.at,o:105,l:104.2,h:106,c:105.5};
  const r=limitOnBar(p,b);
  assert.equal(r.pending.method,'50% body');
  assert.equal(r.pending.entry,p.entry);
  assert.equal(limitOnBar(p,{...b,t:p.at-300,l:103}).filled,undefined);
  assert.ok(!r.filled);
  assert.equal(limitOnBar(p,{...b,l:103}).filled.entry,p.entry);
  assert.equal(limitOnBar(p,{...b,h:112}).filled,undefined);
  assert.equal(retracement(p,{...b,t:p.at+300}).method,'50% body');
});

test('RR uses net reward and cost-inclusive loss, never skips the nearest pool',()=>{
  assert.ok(Math.abs(netRR(100,98,105,'BUY',.35)-4.65/2.35)<1e-10);
  const signal=analyze().signal;
  const far={price:115,name:'PDH',main:true};
  const direct=planEntry(signal,{above:[far]});
  assert.equal(direct.method,'50% body');
  assert.equal(direct.entry,(signal.bar.o+signal.bar.c)/2);
  assert.equal(direct.tp2,null);
  assert.notEqual(planEntry({...signal,impulse:{...signal.impulse,large:true}},{above:[far]}).method,'DIRECT');
  const near=planEntry(signal,{above:[{price:105.2,name:'BSL'},far]});
  assert.equal(near,null);
  const empty={high:[],low:[],majorLow:[],majorHigh:[]};
  const levels=poolsFor({price:103,m5:[],m15:[{t:now}],p5:empty,p15:empty,ng:{keyLevels:{pdh:110,pdhConsumed:true,asiaHigh:108}}});
  assert.deepEqual(levels.above.map(x=>x.price),[108]);
});

test('TP1 closes half only with a runner, BE includes costs and TP2 settles the remainder on both sides',()=>{
  for(const s of [1,-1]){
    const plan={...buy,side:s===1?'BUY':'SELL',sl:100-s*2,tp1:100+s*5,tp2:100+s*10};
    const p=openPosition(plan,now);
    const half=advancePosition(p,quote(now+1,plan.tp1));
    assert.equal(half.remaining,.5);
    assert.equal(half.sl,100+s*.35);
    assert.deepEqual(half.events.map(e=>e.code),['TP1_HIT','BREAKEVEN']);
    const be=advancePosition(half,quote(now+2,half.sl));
    assert.ok(Math.abs(be.realized-half.realized)<1e-9);
    const full=advancePosition(half,quote(now+2,plan.tp2));
    assert.equal(full.status,'TP2_HIT');
    assert.equal(full.remaining,0);
    assert.ok(Math.abs(full.realized-7.15/2.35)<1e-9);
    assert.equal(advancePosition({...p,tp2:null},quote(now+1,plan.tp1)).remaining,0);
    assert.equal(advancePosition(p,{...quote(now,100),h:111,l:89},[]).realized,-1);
  }
});

test('Trailing requires a closed BOS after a new HL, never loosens, survives live tick watermarks',()=>{
  const hist=bars(16,300,()=>103);
  const leg=[105,102,106,104,105,107].map((p,i)=>quote(now+i*300,p));
  const rows=[...hist,...leg];
  const p={...openPosition(buy,now-301),partialAt:now,remaining:.5,sl:100.35,status:'BREAKEVEN'};
  const next=trailLevel(rows,p);
  assert.ok(next>p.sl && next<104);
  assert.equal(trailLevel(rows.slice(0,-1),p),null);
  assert.equal(trailLevel(rows,{...p,sl:104}),null);
  const tr=monitor({...p,through:leg.at(-1).t+45},rows,null);
  assert.equal(tr.sl,next);
  assert.equal(tr.status,'TRAILING');
  assert.equal(monitor(tr,rows,null).events.length,0);
});

test('Closed-bar audit does not use future rows and waits for an actual retracement',()=>{
  const r=backfillLiquidity(inputs);
  assert.equal(r.summary.open,0);
  const rows=[...m5Candles,{t:now,o:105,l:103.7,h:106,c:104}];
  assert.deepEqual(backfillLiquidity({...inputs,m5Candles:rows}),r);
  const after=backfillLiquidity({...inputs,m5Candles:rows,nowMs:inputs.nowMs+300000});
  assert.equal(after.summary.open,1);
  assert.equal(after.trades[0].entry,103.75);
  const stopped=backfillLiquidity({...inputs,m5Candles:[...m5Candles,{...rows.at(-1),l:101}],nowMs:inputs.nowMs+300000});
  assert.equal(stopped.summary.netR,-1);
  assert.equal(stopped.trades[0].exitReason,'SL_HIT');
});

test('Market keeps POI visible, simulation cannot change live bias, tracking requires explicit broker entry',()=>{
  const nodes={};
  const element=()=>({dataset:{},children:[],append(v){this.children.push(v)},replaceChildren(){this.children=[]}});
  globalThis.document={getElementById:id=>nodes[id]??=element(),createElement:element};
  globalThis.localStorage={setItem(){}};
  const alerts=[];
  let live=inputs.livePrice,clock=inputs.nowMs;
  mock.method(Date,'now',()=>clock);
  function draw(){return renderMap({...inputs,livePrice:live,tickAt:clock,nowMs:clock},'SELL');}
  bindMapScreen(draw,rows=>alerts.push(...rows));
  const st=draw();
  assert.equal(st.bias,'BUY');
  assert.ok(nodes['lm-order'].hidden);
  assert.equal(nodes['lm-status'].textContent,'Terkonfirmasi');
  assert.equal(nodes['nav-area'].textContent,'103.75');
  live=st.plan.entry;
  const ready=draw();
  assert.ok(ready.decision.confirmed);
  assert.ok(!nodes['lm-order'].hidden);
  const prices=nodes['lm-prices'].children;
  assert.deepEqual(prices.map(cell=>cell.children[0].textContent),['Entry','SL','TP1','TP2']);
  assert.deepEqual(prices.map(cell=>cell.children[1].textContent),
    [ready.plan.fillPrice,ready.plan.sl,ready.plan.tp1,ready.plan.tp2].map(n=>n.toFixed(2)));
  assert.ok(!ready.position);
  nodes['lm-fill'].value=live;
  nodes['lm-start'].onsubmit({preventDefault(){}});
  assert.equal(draw().position.status,'RUNNING');
  clock+=5000;live=110;
  assert.equal(draw().position.status,'BREAKEVEN');
  clock+=5000;live=113;
  assert.ok(!draw().position);
  assert.equal(nodes['lm-status'].textContent,'TP2 tersentuh');
  assert.equal(nodes['lm-prices'].textContent,'');
  mock.restoreAll();
  assert.ok(nodes['lm-order'].hidden);
  assert.equal(alerts.filter(a=>a.type==='ADAPTIVE_ENTRY_READY').length,1);
  delete globalThis.document;delete globalThis.localStorage;
});

test('H4 protected swing distinguishes a correction from transition and rejects range entries',()=>{
  const highs=[{price:110},{price:109}],lows=[{price:100},{price:101}];
  const frame={dir:1,events:[],majorLow:lows,majorHigh:highs};
  const candles=Array(12).fill({c:104});
  const phase=(dir,c,range=null)=>navigatorPhase(frame,{dir},{dir:-1,high:highs,low:lows},range,candles,[{c}]);
  assert.deepEqual(phase(-1,102),{name:'Koreksi',boundary:101,watch:'BUY'});
  assert.equal(phase(-1,99).name,'Transisi');
  assert.equal(phase(1,102).name,'Pullback');
  assert.equal(phase(1,102,{broken:true}).name,'Breakout');
  assert.deepEqual(phase(1,102,{hi:110,lo:100}),{name:'Ranging',boundary:101});
});

test('Entry expires after three M5 candles and cannot chase a quote after the first fill',()=>{
  const {plan,range,bias}=analyze();
  const check=(p,x,t)=>checkEntry(p,x,m5Candles,range,bias,p.cost,t);
  assert.equal(plan.expires,plan.at+900);
  assert.equal(check(plan,plan.entry,plan.expires).code,'MISSED');
  assert.equal(check(plan,plan.entry,plan.at-1).code,'INVALIDATED');
  const ready=check(plan,plan.entry,plan.at+5);
  assert.equal(ready.code,'ENTRY_READY');
  assert.equal(check(ready.plan,plan.signalClose,plan.at+10).code,'MISSED');
  assert.equal(checkEntry(plan,plan.entry,m5Candles,range,'RANGE',plan.cost).code,'INVALIDATED');
  assert.equal(check({...plan,method:'DIRECT'},plan.entry,plan.at).code,'INVALIDATED');
});

test('A synthetic candle or a conflicting quote cannot change the locked midpoint',()=>{
  const {plan}=analyze();
  const m5=[...m5Candles,{...quote(now-300,111),synthetic:true}];
  const same=analyze({pending:plan,m5Candles:m5,livePrice:plan.signalClose+.2});
  assert.equal(same.plan.entry,plan.entry);
  assert.equal(same.decision.stage,'Terkonfirmasi');
  assert.equal(same.executionPlan.entry,undefined);
  assert.equal(same.plan.tp1,plan.tp1);
});
