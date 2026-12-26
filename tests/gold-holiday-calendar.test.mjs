import test from 'node:test';
import assert from 'node:assert/strict';
import {isGoldHoliday,goldHolidaySeconds,previousSession,previousPair,navigatorWindow} from '../app/src/main/assets/apps/shared/market-time.js';
import {normalize,session} from '../app/src/main/assets/apps/mapping/js/ict-workspace/engine.js';
import {normalizeBars} from '../app/src/main/assets/apps/mapping/js/ict-workspace/adaptive-playbook-engine.js';
import {frameHealth} from '../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-policy.js';
import {isGoldMarketOpen as mappingOpen} from '../app/src/main/assets/apps/mapping/js/ict-workspace/ict-presentation.js';
import {isGoldMarketOpen as alertOpen} from '../app/src/main/assets/apps/mapping/js/ict-workspace/price-alert-manager.js';
import {resolveGoldSessionState,executionSessionState} from '../app/src/main/assets/apps/mapping/js/engine/market-session-clock.js';
import {isGoldMarketOpen as serverOpen,closedCandles} from '../lib/scalper-engine/market-context.mjs';
import {validClosedRow} from '../lib/market-candle-store.mjs';
const s=v=>Date.parse(v)/1000;
const bar=(t,period=900,symbol='XAU/USD')=>({symbol,time:t,open_time:t,close_time:t+period,open:100,high:102,low:99,close:101,is_closed:true});
const christmas=s('2026-12-24T18:45:00Z'),newYear=s('2026-12-31T19:55:00Z'),resume=s('2026-12-27T22:00:00Z');

test('Known XAU/USD holiday intervals use UTC, retain pre-close bars, and reject partial crossing buckets',()=>{
  for(const t of [christmas,newYear]){
    assert.equal(isGoldHoliday(t-1),false);
    assert.equal(isGoldHoliday(t),true);
    assert.equal(isGoldHoliday(t-300,300),false);
    assert.equal(isGoldHoliday(t-300,301),true);
    for(const check of [mappingOpen,serverOpen,alertOpen]){
      assert.equal(check(t-1),true);assert.equal(check(t),false);
    }
    assert.equal(navigatorWindow(t).id,'HOLIDAY_CLOSED');
    assert.equal(resolveGoldSessionState(t).isClosed,true);
    assert.equal(executionSessionState(t).allowed,false);
    assert.equal(session(t),'CLOSED');
  }
  assert.equal(isGoldHoliday(s('2026-12-25T21:45Z'),900),true);
  assert.equal(isGoldHoliday(s('2027-01-01T12:00Z')),true);
  assert.equal(isGoldHoliday(resume),false);
  assert.equal(mappingOpen(resume),true);assert.equal(serverOpen(resume),true);
  assert.equal(mappingOpen(s('2026-12-23T18:45Z')),true);
  // Do not guess future calendar dates not published in this explicit schedule.
  assert.equal(isGoldHoliday(s('2027-12-24T18:45Z')),false);
});

test('88 Christmas-day M15 provider candles are rejected, without discarding pre-close or non-XAU rows',()=>{
  const first=s('2026-12-25T00:00Z'),raw=Array.from({length:88},(_,i)=>bar(first+i*900));
  const prev=bar(christmas-900),after=bar(resume);
  const rows=[prev,...raw,after];
  assert.deepEqual(rows.filter(r=>validClosedRow(r,'15min',Infinity)).map(r=>r.open_time),[prev.open_time,after.open_time]);
  assert.deepEqual(normalize(rows,'M15',resume+1000).candles.map(r=>r.time),[prev.time,after.time]);
  assert.deepEqual(normalizeBars(rows,{periodSec:900,nowMs:(resume+1000)*1000,closedOnly:true}).map(r=>r.t),[prev.time,after.time]);
  assert.deepEqual(closedCandles(rows,resume+1000,900).map(r=>r.open_time),[prev.time,after.time]);
  assert.equal(validClosedRow(bar(s('2026-12-25T12:00Z'),900,'EUR/USD'),'15min',Infinity),true);
  assert.equal(validClosedRow(bar(s('2026-12-24T18:00Z'),3600),'1h',Infinity),false);
  assert.equal(validClosedRow(bar(s('2026-12-31T19:45Z'),900),'15min',Infinity),false);
});

test('PDH/PDL skips Christmas as a prior session and excludes contaminated partial D1/H1 data',()=>{
  const at=s('2026-12-28T08:00Z'),prev=previousSession(at);
  assert.equal(prev.tradingDate,'2026-12-24');
  const all=Array.from({length:(prev.end-prev.start)/900},(_,i)=>{
    const t=prev.start+i*900;
    return {time:t,high:isGoldHoliday(t,900)?999:108,low:92,is_closed:true};
  });
  const pair=previousPair({at,step:900,bars:all,daily:[{open_time:prev.start,close_time:prev.end,high:999,low:1}]});
  assert.deepEqual([pair.tradingDate,pair.high,pair.low],['2026-12-24',108,92]);
  assert.equal(previousSession(s('2027-01-04T08:00Z')).tradingDate,'2026-12-31');
});

test('Holiday gap is not a missing tradable M15 bar; active age subtracts only the actual closed interval',()=>{
  const before=Array.from({length:22},(_,i)=>({t:christmas-(22-i)*900}));
  const after=[{t:resume}];
  const health=frameHealth({m5:[],m15:[...before,...after],h1:[],h4:[],nowMs:(resume+900)*1000});
  assert.equal(health.M15.gap,false);
  const missing=frameHealth({m5:[],m15:[...before,{t:resume+900}],h1:[],h4:[],nowMs:(resume+1800)*1000});
  assert.equal(missing.M15.gap,true);
  assert.equal(goldHolidaySeconds(christmas-900,christmas+900),900);
});
