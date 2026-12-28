import test from 'node:test';
import assert from 'node:assert/strict';
import {frameHealth,completeH4} from '../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-policy.js';
import {aggregateBarsByPeriod} from '../app/src/main/assets/apps/mapping/js/ict-workspace/adaptive-playbook-engine.js';
import {assembleLocalMarketContext} from '../app/src/main/assets/apps/mapping/js/ict-workspace/local-market-context.js';
import {replayDecision} from '../app/src/main/assets/apps/academy/trading-practice/assets/js/replay-decision.js';
import {closedHour,isGoldHoliday} from '../app/src/main/assets/apps/shared/market-time.js';
import {MARKET_SOURCE_ID} from '../app/src/main/assets/apps/shared/biquote-feed.js';

const calendar={sundayOpenNY:18}, sec=iso=>Date.parse(iso)/1000;
const periods={M5:300,M15:900,H1:3600,H4:14400};
function fixtures(now,{dropH1,grace=3}={}){
  const counts={H1:720,H4:180,M15:600,M5:800},start=now/1000-35*86400;
  return Object.fromEntries(Object.entries(periods).map(([tf,p])=>{
    const bars=[];
    for(let t=Math.ceil(start/p)*p;t+p<=now/1000-grace;t+=p){
      if(isGoldHoliday(t,p)||(tf==='H4'?[0,3600,7200,10800].some(d=>closedHour(t+d,calendar)):closedHour(t,calendar))||tf==='H1'&&t===dropH1)continue;
      const o=3590+Math.sin(t/7200)*5;
      bars.push({time:t,open:o,high:o+2,low:o-2,close:o+.25,isOpen:false});
    }
    return [tf,{sourceId:MARKET_SOURCE_ID,chartBars:bars.slice(-counts[tf]),staleFallback:false}];
  }));
}
const pack=rs=>rs.map(({time:t,open:o,high:h,low:l,close:c})=>({t,o,h,l,c}));
function check(iso,expected,options={}){
  const now=Date.parse(iso),data=fixtures(now,options),h1=pack(data.H1.chartBars);
  const args={m5:pack(data.M5.chartBars),m15:pack(data.M15.chartBars),h1,h4:completeH4(h1,aggregateBarsByPeriod),calendar,nowMs:now};
  const health=frameHealth(args);
  assert.equal(health.H4.valid,true,JSON.stringify(health.H4));
  assert.equal(health.H4.end,sec(expected));
  return {args,health};
}
test('H4 stays fresh until the next full tradable bucket at ordinary, holiday and DST Mondays',()=>{
  for(const [at,end] of [
    ['2026-12-21T03:20:03Z','2026-12-18T20:00:00Z'],
    ['2026-12-28T02:20:03Z','2026-12-24T16:00:00Z'],
    ['2026-12-28T03:20:03Z','2026-12-24T16:00:00Z'],
    ['2026-12-28T03:59:59Z','2026-12-24T16:00:00Z'],
    ['2027-01-04T03:20:03Z','2026-12-31T16:00:00Z'],
    ['2027-03-15T03:20:03Z','2027-03-12T20:00:00Z']
  ])check(at,end);
});
test('3-second grace accepts the prior eligible or newly complete H4; missing due H4 fails',()=>{
  for(const s of ['00','01','02']){
    check('2026-12-28T04:00:'+s+'Z','2026-12-24T16:00:00Z');
    check('2026-12-28T04:00:'+s+'Z','2026-12-28T04:00:00Z',{grace:0});
  }
  for(const at of ['2026-12-28T04:00:03Z','2026-12-28T04:01:00Z','2026-12-29T08:01:00Z']){
    const now=Date.parse(at),dropH1=Math.floor(now/3600000)*3600-3600;
    const input=fixtures(now,{dropH1}),h1=pack(input.H1.chartBars);
    const h4=completeH4(h1,aggregateBarsByPeriod);
    const tf=frameHealth({m5:pack(input.M5.chartBars),m15:pack(input.M15.chartBars),h1,h4,calendar,nowMs:now});
    assert.equal(tf.H1.valid,true,at);
    assert.equal(tf.H4.valid,false,at);
    assert.equal(tf.H4.reason,'stale',at);
    check(at,new Date(Math.floor(now/14400000)*14400000).toISOString());
  }
});
test('warmup, internal missing bucket, future, unexpected H1 gap and lower frame checks remain intact',()=>{
  const {args,health}=check('2026-12-29T08:01:00Z','2026-12-29T08:00:00Z');
  const checkH4=h4=>frameHealth({...args,h4}).H4;
  assert.equal(checkH4(args.h4.slice(-11)).reason,'warmup');
  const gap=args.h4.filter((_,i)=>i!==args.h4.length-2);
  assert.equal(checkH4(gap).reason,'gap');
  assert.equal(checkH4([...args.h4,{...args.h4.at(-1),t:args.h4.at(-1).t+14400}]).reason,'future');
  assert.deepEqual(frameHealth({...args,h4:gap}).M5,health.M5);
  assert.deepEqual(frameHealth({...args,h4:gap}).M15,health.M15);
  assert.deepEqual(frameHealth({...args,h4:gap}).H1,health.H1);
  const missingH1=args.h1.filter(b=>b.t!==sec('2026-12-29T06:00:00Z'));
  assert.equal(frameHealth({...args,h1:missingH1,h4:completeH4(missingH1,aggregateBarsByPeriod)}).H1.reason,'gap');
});
test('actual Live and Replay entry points agree with identical closed fixtures, no false H4 before or after reopen',async()=>{
  for(const [at,missing] of [['2026-12-28T03:20:03Z',false],['2026-12-28T04:05:03Z',true],['2026-12-28T04:05:03Z',false]]){
    const now=Date.parse(at),dropH1=missing?sec('2026-12-28T03:00:00Z'):undefined;
    const data=fixtures(now,{dropH1}),live=assembleLocalMarketContext(data,{now,calendar:[]}).context;
    const close=Math.floor(now/300000)*300,last=data.M5.chartBars.at(-1),provider={
      async getCandles({timeframe}){
        return {source:'fixture',candles:data[timeframe].chartBars.map(b=>({...b,sourceCount:periods[timeframe]/300,lastSourceTime:b.time+periods[timeframe]-300}))};
      }
    };
    const replay=await replayDecision({sourceId:'fixture',symbol:'XAUUSD',calendarRules:calendar,cursor:close-300,baseCandle:last,observationOnly:true,reason:'seek'},provider,300,close,()=>.35);
    assert.equal(live.liquidityMap.decision.tf.H4.valid,!missing,at);
    assert.equal(replay.state.decision.tf.H4.valid,!missing,at);
    assert.equal(live.liquidityMap.decision.tf.H4.end,replay.state.decision.tf.H4.end,at);
    assert.equal(live.liquidityMap.decision.tf.H4.reason,replay.state.decision.tf.H4.reason,at);
    assert.equal(live.liquidityMap.decision.fresh,!missing,at);
    assert.equal(replay.state.decision.fresh,!missing,at);
  }
});
