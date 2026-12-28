import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateDeviceAlerts,mergeAlarmsPreserveTriggered} from '../lib/fcm/alert-evaluator.mjs';
import {closedAlarmPriceBars,activePositionQuote} from '../lib/fcm/price-evidence.mjs';
const open=Date.parse('2026-12-28T09:00:00Z'),end=open+60000;
const alarm=(target=3750,price=3711.25,before=35000,direction='CROSS_ABOVE',extra={})=>({
  id:String(target),targetPrice:target,direction,status:'ACTIVE',createdAt:open-before,createdPrice:price,...extra
});
const bar=(h=3751,l=3710,c=3712,extra={})=>({tMs:open,o:3711.25,h,l,c,is_closed:true,...extra});
const run=(alerts,bars,opts={})=>evaluateDeviceAlerts({device:{alerts,enabled:true},inputs:{degraded:true},livePrice:3712,recentPriceBars:bars,quoteAt:end,nowMs:end,...opts});
const ids=r=>r.notifications.map(n=>n.extraData.alarm_id);
test('M1 close duration does not count as lost data, 5s / 35s / 59.999s baseline and one-minute gap',()=>{
 for(const before of [5000,35000,59999])assert.deepEqual(ids(run([alarm(3750,3711.25,before)],[bar()])),['3750']);
 const tooFar=run([alarm(3750,3711.25,60000)],[bar()]);assert.deepEqual(ids(tooFar),[]);assert.equal(tooFar.nextDevice.alerts[0].sampleAt,end);
 const down=alarm(3700,3711.25,35000,'CROSS_BELOW');assert.deepEqual(ids(run([down],[bar(3715,3700,3712)])),['3700']);
 const result=run([alarm()],[bar(),bar()]);assert.deepEqual(ids(result),['3750']);
 assert.deepEqual(ids(run(result.nextDevice.alerts,[bar()],{nowMs:end+1000})),[]);
});
test('two targets only trigger if corresponding level touched exactly',()=>{
 const alerts=[alarm(3644,3640),alarm(3652,3640)];
 for(const [high,expected] of [[3643.99,[]],[3644,['3644']],[3651.99,['3644']],[3652,['3644','3652']]]){
  assert.deepEqual(ids(run(alerts,[bar(high,3638,3640,{o:3640})],{livePrice:3640})),expected);
 }
});
test('invalid or overlapped M1, no baseline, stale market and tick reconnect do not trigger',()=>{
 for(const a of [alarm(3750,3711.25,35000,'CROSS_ABOVE',{baselinePending:true}),alarm(3750,null),alarm(3750,3711.25,-1),alarm(3750,3711.25,35000,'CROSS_ABOVE',{sampleAt:open+1})]){
  assert.deepEqual(ids(run([a],[bar()])),[]);
 }
 for(const b of [bar(3751,3710,3712,{is_closed:false}),bar(3751,3710,3712,{synthetic:true}),bar(3751,3710,3712,{amyfxSyntheticCurrent:true}),bar(3751,3710,3712,{staleFallback:true}),bar(3751,3710,3712,{tMs:open+1}),bar(3751,3710,3712,{symbol:'EURUSD'}),bar(3751,3710,3712,{interval:'5min'}),bar(3751,3710,3712,{o:3800})]){
  assert.deepEqual(ids(run([alarm()],[b])),[]);
 }
 assert.deepEqual(ids(run([alarm()],[bar(),bar(3752)])),[]);
 assert.deepEqual(ids(run([alarm()],[bar()],{isStale:true})),[]);
 assert.deepEqual(ids(run([alarm()],[bar()],{marketOpen:false})),[]);
 assert.deepEqual(ids(run([alarm()],[bar()],{nowMs:end-1})),[]);
 assert.deepEqual(ids(run([alarm()],[bar()],{nowMs:open+900001})),[]);
 assert.deepEqual(ids(run([alarm()],[],{livePrice:3751,quoteAt:end})),[]);
 const tick=run([alarm()],[],{livePrice:3751,quoteAt:open+10000,nowMs:open+10000});assert.deepEqual(ids(tick),['3750']);
 const rearm=alarm(3750,3712,-120000);assert.equal(mergeAlarmsPreserveTriggered(tick.nextDevice.alerts,[rearm])[0].status,'ACTIVE');
});
const toProvider=(t=open,extra={})=>({datetime:new Date(t).toISOString(),open:'3711.25',high:'3751',low:'3710',close:'3712',...extra});
const payload=(values,extra={})=>({meta:{symbol:'XAU/USD',interval:'1min'},values,closedOnly:true,...extra});
test('closed M1 snapshot rejects active cache, stale/status and wrong source, but ignores synthetic sentinel before duplicate grouping',()=>{
 const original=toProvider(),sentinel=toProvider(open,{amyfxSyntheticCurrent:true,high:'9999'});
 assert.equal(closedAlarmPriceBars(payload([sentinel,original]),end).length,1);
 assert.deepEqual(ids(run([alarm()],closedAlarmPriceBars(payload([sentinel,original]),end))),['3750']);
 assert.equal(closedAlarmPriceBars(payload([original,sentinel,toProvider(open,{high:3751,open:3711.25,close:3712,low:3710})]),end).length,1);
 for(const p of [
   payload([original],{activeCandle:original,closedOnly:false}),
   payload([original],{closedOnly:false}),
   payload([original],{source:'offline-cache'}),
   payload([original],{amyfxCacheState:'SUPABASE_STALE_FALLBACK'}),
   payload([original],{meta:{symbol:'EURUSD',interval:'1min'}}),
   payload([original],{meta:{symbol:'XAU/USD',interval:'5min'}}),
   payload([toProvider(open,{isClosed:false})]),payload([sentinel]),
   payload([original,toProvider(open,{open:'3712'})]),
   payload([toProvider(open,{high:'3700'})])
 ])assert.deepEqual(closedAlarmPriceBars(p,end),[]);
 assert.deepEqual(closedAlarmPriceBars(payload([original]),end+90001),[]);
 assert.deepEqual(closedAlarmPriceBars(payload([original]),end-1),[]);
});

test('closed pre-position M1 can prove an alarm touch, but never a false position stop',()=>{
 const opened=end/1000+5,position={id:'fixture-pos',side:'BUY',entry:3755,sl:3740,tp1:3800,tp2:null,cost:.35,opened,through:opened,initialSL:3740,risk:15.35,status:'RUNNING',remaining:1,realized:0,peakR:0};
 const base={device:{alerts:[alarm()],position,enabled:true},inputs:{m5Candles:[],degraded:false},livePrice:3712,recentPriceBars:[bar()],quoteAt:end,nowMs:end+65000};
 for(const positionQuote of [{price:3755,tMs:end+60000},null,{price:3712,tMs:end}]){
  const result=evaluateDeviceAlerts({...base,positionQuote});
  assert.deepEqual(ids(result),['3750']);
  assert.equal(result.nextDevice.position.remaining,1);
  assert.equal(result.notifications.some(n=>n.notificationType==='position_update'),false);
 }
});

test('active position quote is separate, conservatively timestamped, and never stale or from closed data',()=>{
 const active=toProvider(end,{open:'3755',high:'3756',low:'3754',close:'3755'}),old=toProvider();
 const snap=payload([active,old],{closedOnly:false,activeCandle:active});
 assert.deepEqual(activePositionQuote(snap,end+30000),{price:3755,tMs:end});
 assert.equal(activePositionQuote(snap,end+60000),null);
 assert.equal(activePositionQuote(payload([old]),end+30000),null);
 assert.equal(activePositionQuote({...snap,source:'offline'},end+30000),null);
 assert.deepEqual(closedAlarmPriceBars(snap,end+30000).map(b=>b.tMs),[open]);
});

test('server snapshot rechecks market time after the network response',async()=>{
 const {loadWatchSnapshot}=await import('../api/scalper-setups.js');
 const previousFetch=globalThis.fetch,previousNow=Date.now;
 const before=Date.parse('2026-12-18T21:59:59Z'),after=before+3000;
 let now=before,calls=0;
 try{
  Date.now=()=>now;
  globalThis.fetch=async()=>{calls++;now=after;return {json:async()=>({})};};
  const snap=await loadWatchSnapshot({headers:{host:'localhost'}});
  assert.equal(calls,6);
  assert.equal(snap.nowMs,after);
  assert.equal(snap.marketOpen,false);
  assert.deepEqual(snap.recentPriceBars,[]);
 }finally{Date.now=previousNow;globalThis.fetch=previousFetch;}
});
