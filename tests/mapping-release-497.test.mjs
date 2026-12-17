import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeBars,aggregateBarsByPeriod,analyzeAdaptivePlaybook,evaluateAdaptiveNotificationEvents} from '../app/src/main/assets/apps/mapping/js/ict-workspace/adaptive-playbook-engine.js';
import {assessMapping,completeH4} from '../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-policy.js';
import {nextLiveBar} from '../app/src/main/assets/apps/mapping/js/ict-workspace/live-bar.js';
import {observeSetup} from '../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-review.js';
import {validClosedRow} from '../lib/market-candle-store.mjs';
import '../app/src/main/assets/apps/shared/journal-analytics-pro.js';

const nowMs=Date.parse('2026-12-15T12:00:00Z'), now=nowMs/1000;
const bars=(n,d)=>Array.from({length:n},(_,i)=>({t:now-(n-i)*d,o:99,h:101,l:98,c:100}));
const fixture={h1:bars(48,3600),h4:bars(12,14400),m15:bars(32,900),m5:bars(30,300),
  nowMs,news:'SAFE',playbook:{id:'EXPANSION_PULLBACK',status:'TRIGGERED'},side:'BUY',
  aligned:'BUY',htfReady:true,drSpan:15,entry:100,entryType:'M5_CONFIRMED',sl:98,tp:104,livePrice:100,atr5:2};

test('one gate handles aligned setups, conflicts, news, missing targets, stale bars, anti-chase and manual',()=>{
  assert.ok(assessMapping(fixture).confirmed);
  for(const patch of [{trendConflict:true},{alignment:'CONFLICT'},{manual:true},{locationConflict:true},{tp:NaN},
    {livePrice:101.2},{news:'NEWS_LOCK'},{news:'UNVERIFIED'},{nowMs:nowMs+3600000},{degraded:true},{h4:[]}]){
    const decision=assessMapping({...fixture,...patch});
    assert.equal(decision.confirmed,false);
    const state={decision,activePlaybook:fixture.playbook,executionPlan:fixture};
    assert.equal(evaluateAdaptiveNotificationEvents({state,nowMs}).alerts.length,0);
  }
});

test('H4 requires all four H1 slots, closed flag cannot bypass time',()=>{
  const h=bars(48,3600);
  assert.equal(completeH4(h,aggregateBarsByPeriod).length,12);
  h.splice(-2,1);
  assert.equal(completeH4(h,aggregateBarsByPeriod).length,11);
  assert.equal(normalizeBars([{...h[0],t:now,is_closed:true}],{nowMs,periodSec:300}).length,0);
});
test('active candle uses provider OHLC or first tick, rejects stale ticks and never mutates history',()=>{
  const closed=now-300;
  const first=nextLiveBar(null,101,nowMs,300,closed,null,nowMs);
  const bar=nextLiveBar(first,102,nowMs,300,closed,{time:now,open:99,high:103,low:98,close:100},nowMs);
  assert.deepEqual(first,{time:now,open:101,high:101,low:101,close:101});
  assert.deepEqual(bar,{time:now,open:99,high:103,low:98,close:102});
  assert.equal(nextLiveBar(bar,100,nowMs-1,300,closed,null,nowMs),null);
  assert.equal(nextLiveBar(bar,100,nowMs,300,now,null,nowMs),null);
});
test('reject Saturday fallback and malformed OHLC',()=>{
  const row={open_time:Date.parse('2026-12-12T12:00:00Z')/1000,open:4000,high:4000,low:4000,close:4000};
  assert.equal(validClosedRow(row,'5min',now),false);
  assert.equal(validClosedRow({...row,open_time:now-300,low:4001},'5min',now),false);
  assert.ok(validClosedRow({...row,open_time:now-300},'5min',now));
});
test('observed setup expires or invalidates only after a new M15 close',()=>{
  const row={status:'CONFIRMED',side:'BUY',invalid:99,sl:97,tp:105,m15:now-900,at:nowMs,until:nowMs+1000};
  const state={decision:{fresh:true},lastM15:{t:now-900,c:98}};
  assert.equal(observeSetup(row,state,98,nowMs+1).status,'ACTIVE');
  assert.equal(observeSetup(row,{...state,lastM15:{t:now,c:98}},98,nowMs+1).status,'INVALID');
  assert.equal(observeSetup(row,state,98,nowMs+1100).status,'EXPIRED');
});
test('journal dates, partial coverage, realized R and percentage drawdown',()=>{
  const run=globalThis.AmyJournalAnalyticsPro.analyzePro;
  const win={result:'Win',riskReward:3,pnlMoney:50,riskMoney:100};
  assert.equal(run([win]).summary.netR,0.5);
  assert.equal(run([win,{result:'Loss'}]).summary.profitFactor,null);
  assert.equal(run([{result:'Win'}]).summary.estimated,0);
  assert.equal(run([{...win,date:'2026-10-01',createdAt:nowMs-100},{...win,date:'2026-12-25'}],{range:'7d',nowMs}).summary.closedCount,0);
  const s=run([-100,1100,-150].map(pnlMoney=>({result:pnlMoney>0?'Win':'Loss',pnlMoney})),{defaultBalance:1000}).summary;
  assert.equal(s.maxDrawdownPct,10);
  assert.equal(s.maxDrawdown,150);
});
