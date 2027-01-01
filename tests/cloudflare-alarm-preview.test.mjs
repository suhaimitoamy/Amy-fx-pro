import test from 'node:test';
import assert from 'node:assert/strict';
import worker,{closedBiquoteBars,inspectAlarm} from '../platforms/amy-price-alerts-preview/worker.mjs';
const minute=60000,now=Date.UTC(2026,11,29,21,40,5),t=Math.floor(now/minute)*minute-2*minute;
const bar=(ms,patch={})=>({openTime:new Date(ms).toISOString(),isOpen:false,open:3500,high:3502,low:3498,close:3500,...patch});
const payload=bars=>({symbol:'XAUUSD',interval:'1m',bars});
test('only actual closed Biquote bars with fresh latest close and truthful OHLC',()=>{
 const bars=closedBiquoteBars(payload([bar(t),bar(t+minute),bar(t+2*minute,{isOpen:true}),bar(t,{high:3503})]),now);
 assert.deepEqual(bars.map(b=>b.openMs),[t+minute]);
 assert.deepEqual(closedBiquoteBars({...payload([bar(t+minute)]),degraded:true},now),[]);
 assert.deepEqual(closedBiquoteBars(payload([bar(t-2*minute)]),now),[]);
 assert.deepEqual(closedBiquoteBars(payload([bar(t+minute,{isOpen:true})]),now),[]);
});
test('crossing requires post-create contiguous window; target equality and replay deduplicated',()=>{
 const bars=closedBiquoteBars(payload([bar(t),bar(t+minute)]),now);
 const alarm={id:'test',createdAt:t-1,sampleAt:t-1,lastCheckedPrice:3500,targetPrice:3502,direction:'CROSS_ABOVE',status:'ACTIVE'};
 const r=inspectAlarm(alarm,bars,now,true);assert.equal(r.hit?.sampleMs,t+minute);assert.equal(inspectAlarm(r.alarm,bars,now,true).hit,null);
 assert.equal(inspectAlarm({...alarm,createdAt:t+1,sampleAt:t+1,targetPrice:3503},bars,now,true).hit,null);
 assert.equal(inspectAlarm({...alarm,createdAt:t-2*minute,sampleAt:t-2*minute},[bars[1]],now,true).hit,null);
 assert.equal(inspectAlarm(alarm,bars,now,false).hit,null);
 assert.equal(inspectAlarm({...alarm,targetPrice:3500},[bars[0]],now,true).hit,null);
 const down=inspectAlarm({...alarm,direction:'CROSS_BELOW',targetPrice:3498},bars,now,true);assert.equal(down.hit?.direction,'CROSS_BELOW');
});
test('preview rejects all live registration and notification endpoints even with malicious flags',async()=>{
 const env={PUSH_ENABLED:'true',DRY_RUN:'false',ALARM_DB:{prepare:()=>({first:async()=>({ok:1})})}};
 const r=await worker.fetch(new Request('https://preview.test/health'),env);assert.deepEqual(await r.json(),{ok:true,mode:'disabled',storageReady:true,configured:false,alarmEvidence:0,pushEnabled:false,cronEnabled:false,registrationEnabled:false,syncEnabled:false});
 for(const route of ['fcm-register','alert-sync','fcm-test','alert-cron']){const x=await worker.fetch(new Request('https://preview.test/api/'+route,{method:'POST',body:'{}'}),env);assert.equal(x.status,503);}
 await worker.scheduled(null,env);
});
