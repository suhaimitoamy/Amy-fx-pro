import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const base='../app/src/main/assets/apps/academy/trading-practice/assets/js/';
for (const name of ['practice-core','storage','trade-engine','replay-metrics','practice-analytics']) await import(base+name+'.js');
const {AmyPracticeCore:core,AmyPracticeTrades:trades,AmyPracticeStorage:storage}=globalThis;
const controller=fs.readFileSync(new URL(base+'candle-replay.js',import.meta.url),'utf8');
const entryBar={time:1767314400,open:4348.285,high:4348.485,low:4347.565,close:4347.585};
const nextBar={time:1767314460,open:4347.585,high:4347.585,low:4346.248,close:4347.385};
const makeTrade=(bias,opts={})=>{
  const sign=bias==='BUY'?1:-1, entry=4347.59;
  return trades.create({id:'repro-'+bias,bias,entry,currentPrice:entry,currentCandle:entryBar,
    tradeTime:entryBar.time,orderType:'MARKET',stopLoss:entry-10*sign,takeProfit:entry+10*sign,
    spreadUsd:.45,slippageFactor:0,lot:.1,replayVersion:1,...opts});
};

test('manual SELL quote, floating, partial and BE guard use Ask with the stored spread',()=>{
  const s=makeTrade('SELL');
  assert.equal(s.fillPrice,4347.37); // existing entry convention remains unchanged
  const quote=trades.executableExitPrice(s,nextBar.close,nextBar);
  assert.equal(quote,4347.835);
  assert.equal(trades.computeFloatingPnl(s,quote).floatingUsd,-4.65);
  const manual=trades.closeManual(s,quote,nextBar.time);
  assert.equal(manual.pnlUsd,-4.65);
  const partial=trades.closePartial(s,quote,.5,nextBar.time);
  assert.equal(partial.realizedUsd,-2.33);
  const bid=s.fillPrice-.1, ask=trades.executableExitPrice(s,bid,nextBar);
  assert.ok(bid<s.fillPrice && ask>s.fillPrice);
  assert.throws(()=>trades.moveStopToBreakeven(s,ask),/Harga harus sedang profit/);
  const b=makeTrade('BUY'), bq=trades.executableExitPrice(b,nextBar.close,nextBar);
  assert.equal(bq,nextBar.close);
  assert.equal(trades.computeFloatingPnl(b,bq).floatingUsd,-4.35);
  assert.equal(trades.closeManual(b,bq,nextBar.time).pnlUsd,-4.35);
});

test('fixed zero and dynamic SELL spread use the execution candle, not the chart timeframe',()=>{
  const live=makeTrade('SELL',{dynamicSpread:true,spreadUsd:null});
  const calm={...nextBar,high:4348,low:4346};
  const volatile={...nextBar,high:4350,low:4344};
  assert.equal(trades.executableExitPrice(live,4347.385,calm),4347.585);
  assert.equal(trades.executableExitPrice(live,4347.385,volatile),4347.835);
  const zero=makeTrade('SELL',{spreadUsd:0});
  assert.equal(trades.executableExitPrice(zero,4347.385,volatile),4347.385);
  assert.equal(trades.executableExitPrice(live,null,volatile),null);
  // Execute the actual controller helper; a larger displayed aggregate must not determine the spread.
  const source=controller.slice(controller.indexOf('  function currentExitPrice('),controller.indexOf('  // Seamless cross-month'));
  const context=vm.createContext({tradesApi:trades,executionBar:calm,currentBar:()=>volatile,live});
  assert.equal(vm.runInContext(source+'\ncurrentExitPrice(live,4347.385)',context),4347.585);
  assert.equal((controller.match(/computeFloatingPnl\(t, currentExitPrice\(t, px\)\)/g)||[]).length,3);
  for (const hook of ['closePartial(trP, currentExitPrice(trP, px)','closeManual(trC, currentExitPrice(trC, px)',
  'closeManual(tr, currentExitPrice(tr, px)','moveStopToBreakeven(trBe, currentExitPrice(trBe, px)']) {
    assert.ok(controller.includes(hook),hook);
  }
});

test('automatic SELL TP1 remains an executable exit level: no double spread',()=>{
  const order=trades.create({id:'tp1',bias:'SELL',entry:100,currentPrice:100,stopLoss:105,takeProfit:96,tp1:98,
    orderType:'MARKET',tradeTime:entryBar.time,spreadUsd:.45,slippageFactor:0,lot:.1});
  const first={time:entryBar.time+60,open:100,high:100,low:97.2,close:98};
  const second={time:entryBar.time+120,open:98,high:98.5,low:95.5,close:96};
  const half=trades.evaluate(order,[first]);
  assert.equal(half.remainingLot,.05);
  assert.equal(half.partials[0].price,98);
  assert.equal(half.realizedUsd,8.9);
  const done=trades.evaluate(half,[first,second]);
  assert.equal(done.exitPrice,96);
  assert.equal(done.pnlUsd,27.8);
  assert.equal(done.result,'WIN');
});

test('existing near-BE convention and exact BE remain unchanged',()=>{
  const order=trades.create({id:'be',bias:'BUY',entry:100,currentPrice:100,stopLoss:90,takeProfit:110,
    orderType:'MARKET',tradeTime:entryBar.time,spreadUsd:0,slippageFactor:0,lot:.01});
  const tiny=trades.closeManual(order,99.8,nextBar.time);
  assert.equal(tiny.result,'BE');assert.equal(tiny.r,0);assert.equal(tiny.pnlUsd,0);
  const exact=trades.closeManual(order,100,nextBar.time);
  assert.equal(exact.result,'BE');assert.equal(exact.pnlUsd,0);
});

test('actual one-click BUY and SELL controller saves once, shows success and refreshes',async()=>{
  const start=controller.indexOf('    function executeQuickMarketOrder(direction)');
  const end=controller.indexOf('    var qtSellBtn =');
  assert.ok(start>0 && end>start);
  const source=controller.slice(start,end);
  const mem=new Map();globalThis.localStorage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k)};
  try {
    for(const bias of ['BUY','SELL']){
      let job,refresh=0,statuses=[];
      const before=(await storage.listTrades('ALL')).length;
      const ctx=vm.createContext({ui:{byId:()=>null,status:(...args)=>statuses.push(args)},currentBar:()=>entryBar,
        replay:{cursor:entryBar.time,timeframe:'M1',sourceId:'verified-Jan2026',startTime:entryBar.time},activeSession:{id:'sandbox',riskPercent:1},
        enqueueTradeTask:fn=>{job=fn()},getSessionStats:()=>({currentBalanceUsd:5000}),storage,tradesApi:trades,core,
        window:{AmyLab:{orderOptions:()=>({currentCandle:entryBar,spreadUsd:.45,slippageFactor:0,commissionPerLot:0,replayVersion:1})}},
        spreadUsd:.45,runRefreshTradesAndEvaluate:async()=>{refresh++},Date,Math});
      vm.runInContext(source+'\nexecuteQuickMarketOrder('+JSON.stringify(bias)+')',ctx);
      await job;
      const history=await storage.listTrades('ALL');
      assert.equal(history.length,before+1);
      assert.ok(history.some(t=>t.bias===bias&&t.entryStatus==='ACTIVE'));
      assert.equal(statuses.length,1);
      assert.match(statuses[0][1],/lot dieksekusi/);
      assert.equal(statuses[0][2],false);
      assert.equal(refresh,1);
    }
  } finally {delete globalThis.localStorage;}
});

test('Replay and Journal use wins divided by wins plus losses and retain BE counts',async()=>{
  await import('../app/src/main/assets/apps/shared/journal-analytics-pro.js');
  const legacyCode=fs.readFileSync(new URL('../app/src/main/assets/apps/journal/journal-analytics.js',import.meta.url),'utf8');
  const legacyContext=vm.createContext({window:{}});
  vm.runInContext(legacyCode,legacyContext);
  const legacy=legacyContext.window.AmyJournalAnalytics;
  const {AmyJournalAnalyticsPro:J,AmyPracticeAnalytics:P,AmyReplayMetrics:M}=globalThis;
  const known=[['WIN',1],['LOSS',-1],['BE',0]].map(([result,r],i)=>({id:'wr'+i,result,r,pnlUsd:r*100,
    bias:'BUY',tradeTime:entryBar.time+i*60,closedAt:entryBar.time+(i+1)*60,riskUsd:100}));
  const toJournal=t=>({id:t.id,accountMode:'SIM',source:'backtest-lab',date:'2026-01-02',session:'Asia',
    setup:'FVG',setupType:'FVG',result:t.result,pnlMoney:t.pnlUsd,riskMoney:100,entryTime:new Date(t.tradeTime*1000).toISOString(),
    exitTime:new Date(t.closedAt*1000).toISOString()});
  const rows=known.map(toJournal);
  rows.push({id:'open',accountMode:'SIM',date:'2026-01-02',result:'OPEN'});
  known.push({id:'open',bias:'SELL',result:'OPEN',r:99});
  const nowMs=Date.parse('2026-01-08T00:00:00Z');
  const practice=P.computeStats(known);
  const replay=M.stats(known);
  const journal=J.analyzePro(rows,{range:'all',unit:'money',nowMs});
  const month=J.analyzeMonthly(rows,{month:'2026-01',accountMode:'SIM',nowMs});
  const week=J.computeWeeklySnapshot(rows,{nowMs});
  for (const wr of [practice.winRate,replay.win,journal.summary.winRate,
    journal.breakdowns.bySession[0].winRate,journal.breakdowns.bySetup[0].winRate,
    month.summary.winRate,week.winRate,week.bestSession.winRate,week.bestSetup.winRate,legacy.analyze(rows).winRate]) {
    assert.equal(wr,50);
  }
  assert.equal(practice.closedTrades,3);
  assert.equal(practice.breakevens,1);
  assert.equal(replay.n,3);
  assert.equal(journal.summary.closedCount,3);
  assert.equal(journal.summary.breakevens,1);
  assert.equal(journal.summary.netMoney,0);
  assert.equal(month.summary.count,3);
  assert.equal(month.summary.breakevens,1);
  // No decisive trade: all surfaces have no measured win rate.
  const onlyBE=[known[2]], beRows=onlyBE.map(toJournal);
  assert.equal(P.computeStats(onlyBE).winRate,null);
  assert.equal(M.stats(onlyBE).win,null);
  assert.equal(J.analyzePro(beRows,{range:'all'}).summary.winRate,null);
  assert.equal(J.analyzeMonthly(beRows,{month:'2026-01',accountMode:'SIM',nowMs}).summary.winRate,null);
  assert.equal(J.computeWeeklySnapshot(beRows,{nowMs}).winRate,null);
  assert.equal(legacy.analyze(beRows).winRate,null);
  const beSummary=J.analyzePro(beRows,{range:'all'});
  assert.equal(beSummary.breakdowns.bySetup[0].winRate,null);
  assert.equal(beSummary.breakdowns.bySession[0].winRate,null);
  assert.equal(J.computeWeeklySnapshot(beRows,{nowMs}).bestSetup.winRate,null);
  assert.equal(J.analyzePro([]).summary.winRate,null);
  assert.equal(P.computeStats([]).winRate,null);
  assert.equal(M.stats([]).win,null);
  const fmt=J.formatForAssistant(beRows,{range:'all',nowMs});
  assert.match(fmt.text,/Win Rate: \*\*—\*\*/);
  assert.doesNotMatch(fmt.text,/null%|NaN%/);
});
