import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base='../app/src/main/assets/apps/academy/trading-practice/';
for (const name of ['practice-core','storage','trade-engine','replay-engine','drawing-core','replay-metrics','replay-lab']) {
  await import(base+'assets/js/'+name+'.js');
}
const {AmyPracticeCore:core,AmyPracticeTrades:trades,AmyPracticeStorage:storage,AmyLab:lab,
  AmyReplayMetrics:metrics,AmyPracticeDrawing:drawing,AmyReplayEngine:engine}=globalThis;
const origin=Date.UTC(2025,0,6)/1000;
const bar=(minute,open=100,high=101,low=99,close=100)=>({time:origin+minute*60,open,high,low,close});
const order=patch=>trades.create({id:'sample',tradeTime:origin,entry:100,currentPrice:100,bias:'BUY',
  stopLoss:95,takeProfit:110,spreadUsd:0,slippageFactor:0,orderType:'MARKET',lot:1,replayVersion:1,...patch});

test('closed Mapping excludes forming H1/M15/M5 bars, including their future extremes',async()=>{
  const rows=Array.from({length:4500},(_,i)=>bar(i));
  const cursor=rows[4321].time;
  const payload={sourceId:'s',cursor,sourceTimeframe:'M1',candles:rows.slice(0,4322)};
  const provider={getCandles({timeframe,sourceId,cursor:ts}){
    assert.equal(sourceId,'s');
    assert.equal(ts,cursor);
    return {candles:core.aggregateCandles(rows,timeframe)};
  }};
  const first=await lab.analyze(payload,provider);
  assert.equal(first.snapshot.news,'REPLAY');
  for(const v of Object.values(first.state.decision.tf)) assert.ok(v.end<=cursor+60);
  assert.equal(first.state.decision.tf.M5.end,origin+4320*60);
  rows[4322].high=5000;
  const second=await lab.analyze(payload,provider);
  assert.deepEqual(first,second);
  await assert.rejects(lab.analyze({...payload,sourceTimeframe:'M15'},provider),/M1 atau M5/);
});

test('rewind restores the initial order, edited stop and partial without rewriting completed trade',async()=>{
  const store=new Map();
  globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
  let t=await storage.saveTrade(order({}));
  t=trades.evaluate(t,[bar(1,100,104,96,103)]);
  t=await storage.saveTrade(trades.modifyLevels(t,{stopLoss:101},103),bar(1).time);
  t=await storage.saveTrade(trades.closePartial(t,105,0.5,bar(2).time),bar(2).time);
  t=trades.evaluate(t,[bar(1,100,104,96,103),bar(2,103,106,102,105),bar(3,105,111,104,110)]);
  await storage.saveTrade(t);
  const [saved]=await storage.listTrades('default');
  assert.equal(saved.result,'WIN');
  assert.equal(lab.project(saved,origin-60),null);
  assert.equal(lab.project(saved,origin).stopLoss,95);
  assert.equal(lab.project(saved,origin+60).stopLoss,101);
  assert.equal(lab.project(saved,origin+60).remainingLot,1);
  assert.equal(lab.project(saved,origin+120).remainingLot,0.5);
  assert.equal(lab.project(saved,origin+120).result,'OPEN');
  assert.equal((await storage.listTrades('default'))[0].result,'WIN');
  assert.equal(lab.project({...saved,checkpoints:null},origin),null);
  delete globalThis.localStorage;
});

test('stop limit waits for another bar and checks trigger direction on both sides',()=>{
  for (const sign of [1,-1]) {
    const args={orderType:'STOP_LIMIT',bias:sign===1?'BUY':'SELL',triggerPrice:100+3*sign,
      stopLoss:100-5*sign,takeProfit:100+10*sign,entry:100+sign};
    assert.throws(()=>order({...args,triggerPrice:100}),/Pemicu/);
    let t=trades.evaluate(order(args),[bar(1,100,104,96,100)]);
    assert.equal(t.entryStatus,'WAITING_FILL');
    assert.equal(t.triggeredAt,origin+60);
    t=trades.evaluate(t,[bar(2,100,102,98,101)]);
    assert.equal(t.entryStatus,'ACTIVE');
    assert.equal(t.fillPrice,100);
  }
});

test('commission split, two targets, volatility and SL first on ambiguous bar',()=>{
  const t=order({tp1:105,commissionPerLot:8});
  assert.throws(()=>trades.modifyLevels(t,{takeProfit:104},100),/TP1/);
  const half=trades.evaluate(t,[bar(1,100,106,99,103)]);
  assert.equal(half.remainingLot,0.5);
  assert.equal(half.commissionUsd,4);
  const final=trades.evaluate(half,[bar(2,103,111,101,110)]);
  assert.equal(final.commissionUsd,8);
  assert.equal(final.pnlUsd,742);
  assert.equal(final.partials.length,1);
  const loss=trades.evaluate(t,[bar(1,100,112,94,105)]);
  assert.equal(loss.pnlUsd,-508);
  assert.equal(loss.partials.length,0);
  assert.equal(loss.outcomeEvidence.ambiguous,true);
  const sell=order({bias:'SELL',dynamicSpread:true,spreadUsd:null,stopLoss:105,takeProfit:95});
  assert.equal(trades.evaluate(sell,[bar(1,100,104.6,99,100)]).result,'LOSS');
});

test('timeframe switch, backward step, resume and unavailable step report the actual timeline',async()=>{
  const provider={
    getTimeline({timeframe}){
      if(timeframe==='M1') throw Error('no M1');
      return timeframe==='M5'?[300,600,900,1200,1500,1800]:[900,1800];
    },
    getCandles({cursor}){return {sourceId:'s',sourceTimeframe:'M5',candles:[{time:cursor}]};}
  };
  const rc=new engine.ReplayController({provider,timeframe:'M15',stepTimeframe:'M1'});
  const start=await rc.start(1200);
  assert.equal(start.cursor,1200);
  assert.equal(start.effectiveStepTimeframe,'M15');
  assert.equal(start.stepFallback,true);
  await rc.setTimeframe('M5');
  await rc.setTimeframe('M15');
  assert.equal(rc.cursor,1200);
  await rc.move(-1);
  assert.equal(rc.cursor,900);
  await rc.setStepTimeframe('M5');
  await rc.move(1);
  assert.equal(rc.cursor,1200);
});

test('volume is never synthesized, metrics only include closed trades, drawing retains group',()=>{
  const input=core.parseCsv('time,open,high,low,close,volume\n'+origin+',1,2,1,2,22\n'+(origin+60)+',1,2,1,2,3\n');
  assert.equal(core.aggregateCandles(input,'M5')[0].volume,25);
  assert.match(metrics.profile(input),/POC/);
  assert.match(metrics.profile([bar(1)]),/perlu pack/);
  const sample=[1,2,-1,-1,0,1].map((r,i)=>({r,closedAt:i,result:r>0?'WIN':r<0?'LOSS':'BE'}));
  const s=metrics.stats([...sample,{result:'OPEN',r:6}]);
  assert.deepEqual([s.net,s.dd,s.winRun,s.lossRun,s.n],[2,2,2,2,6]);
  assert.equal(metrics.bootstrap(sample),metrics.bootstrap(sample));
  const d=drawing.normalizeDrawing({type:'fibExtension',group:'alpha',points:[1,2,3].map(time=>({time,price:100+time}))});
  assert.equal(drawing.clone(d).group,'alpha');
  assert.equal(drawing.requiredPoints(d.type),3);
});

test('replay page loads new controls and scripts before startup',()=>{
  const html=fs.readFileSync(new URL(base+'candle-replay.html',import.meta.url),'utf8');
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  for (const name of ['replay-lab','replay-views','replay-metrics']) {
    const path='assets/js/'+name+'.js';
    assert.ok(html.indexOf(path)>0 && html.indexOf(path)<html.indexOf('assets/js/candle-replay.js'));
    const code=fs.readFileSync(new URL(base+path,import.meta.url),'utf8');
    for (const [,id] of code.matchAll(/\bel\('(\w+)'\)/g)) assert.equal(ids.filter(v=>v===id).length,1,id);
  }
});
