import test from 'node:test';
import assert from 'node:assert/strict';
await import('../app/src/main/assets/apps/shared/journal-analytics-pro.js');
const api=globalThis.AmyJournalAnalyticsPro;
const row=(id,result,pnlMoney,dates={},more={})=>({id,accountMode:'REAL',result,pnlMoney,...dates,...more});
const now=Date.parse('2026-12-15T12:00:00+08:00');
test('monthly closing time uses WITA boundaries, prefers exit over entry, isolates REAL',()=>{
 const d=[
 row('n','Win',100,{entryTime:'2026-11-30T15:00:00Z',exitTime:'2026-11-30T15:59:59Z'}),
 row('d','Loss',-30,{entryTime:'2026-11-28T00:00:00Z',exitTime:'2026-11-30T16:00:00Z'}),
 row('date','Win',15,{date:'2026-12-02'}),
 row('dup','Win',20,{exitTime:'2026-12-03T00:00:00Z'}),
 row('dup','Win',20,{exitTime:'2026-12-03T00:00:00Z'}),
 row('be','Win',0,{date:'2026-12-04'}),
 row('sim','Win',9999,{date:'2026-12-02'},{accountMode:'SIM'}),
 row('bt','Win',9999,{date:'2026-12-02'},{source:'backtest-lab',accountMode:undefined}),
 row('poi','Win',9999,{date:'2026-12-02'},{source:'mapping-poi'}),
 row('open','OPEN',200,{date:'2026-12-03'}),
 row('undated','Win',100,{createdAt:'2026-12-04T00:00:00Z'}),
 row('future','Win',999,{date:'2026-12-20'})];
 const a=api.analyzeMonthly(d,{month:'2026-12',nowMs:now,accountMode:'REAL'});
 assert.equal(a.summary.count,4);assert.equal(a.summary.wins,2);assert.equal(a.summary.losses,1);assert.equal(a.summary.breakevens,1);
 assert.equal(a.summary.winRate,66.7);assert.equal(a.summary.net,5);assert.equal(a.summary.maxDrawdown,30);
 assert.equal(a.duplicate,1);assert.equal(a.undated,1);assert.equal(a.ongoing,true);assert.equal(a.summary.limited,true);
 // November late trade isn't in the same elapsed period used for December comparison.
 assert.equal(a.previous.count,0);assert.equal(a.delta,null);
 const nov=api.analyzeMonthly(d,{month:'2026-11',nowMs:now,accountMode:'REAL'});
 assert.equal(nov.summary.count,1);assert.equal(nov.summary.winRate,100);assert.equal(nov.ongoing,false);
});
test('empty months and all BE are not zero WR; missing P/L prevents complete drawdown',()=>{
 const d=[row('b','BE',0,{date:'2026-10-01'}),row('missing','Loss',undefined,{date:'2026-12-01'}),row('w','Win',5,{date:'2026-12-01'})];
 const a=api.analyzeMonthly(d,{month:'2026-12',nowMs:now});
 assert.equal(a.summary.winRate,50);assert.equal(a.summary.moneyKnown,1);assert.equal(a.summary.net,5);assert.equal(a.summary.maxDrawdown,null);
 assert.equal(a.trend.find(x=>x.month==='2026-11').count,0);assert.equal(a.trend.find(x=>x.month==='2026-11').winRate,null);
 const b=api.analyzeMonthly(d,{month:'2026-10',nowMs:now});assert.equal(b.summary.breakevens,1);assert.equal(b.summary.winRate,null);
});
test('WITA Dec–Jan rollover and comparable month window; no fabricated future entries',()=>{
 let dt=Date.parse('2027-01-02T12:00:00+08:00');
 const d=[row('dec','Win',10,{exitTime:'2026-12-01T02:00:00+08:00'}),
 row('late','Loss',-5,{exitTime:'2026-12-29T02:00:00+08:00'}),
 row('jan','Loss',-4,{exitTime:'2026-12-31T16:00:00Z'})];
 const a=api.analyzeMonthly(d,{month:'2027-01',nowMs:dt});
 assert.equal(a.summary.count,1);assert.equal(a.summary.winRate,0);assert.equal(a.previous.count,1);assert.equal(a.delta,-100);
 assert.equal(a.trend.at(-2).month,'2026-12');assert.equal(a.trend.at(-2).count,2);
});
