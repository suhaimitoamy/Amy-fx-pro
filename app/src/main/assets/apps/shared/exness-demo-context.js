import {ReplayFrame} from '../academy/trading-practice/assets/js/replay-structure.js';
import {analyzeLiquidityMap} from '../mapping/js/ict-workspace/liquidity-map.js';
import {TF_SECONDS,sourceKey} from './market-source-controller.js';
const CORE=['H4','H1','M15','M5'];
const WEEK=7*86400,WEEKDAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const weekSec=t=>{const d=new Date(t*1000);return d.getUTCDay()*86400+d.getUTCHours()*3600+d.getUTCMinutes()*60+d.getUTCSeconds()};
function offset(value){
 const m=/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat), (\d\d):(\d\d):(\d\d)$/.exec(value||'');
 if(!m||+m[2]>23||+m[3]>59||+m[4]>59)throw Error('Jadwal broker tidak valid');
 return WEEKDAYS.indexOf(m[1])*86400+(+m[2])*3600+(+m[3])*60+(+m[4]);
}
export function eligibleBucket(start,period,sessions){
 if(!Array.isArray(sessions)||!sessions.length)throw Error('Jadwal broker belum tersedia');
 const a=weekSec(start);
 for(const row of sessions){
   if(row.trade_mode!=='enabled')continue;
   const lo=offset(row.week_start_time);let hi=offset(row.week_end_time)+1;if(hi<=lo)hi+=WEEK;
   if([-WEEK,0,WEEK].some(shift=>a<hi+shift&&a+period>lo+shift))return true;
 }
 return false;
}
export function nativeFrameHealth(rows,tf,now,sessions){
 const p=TF_SECONDS[tf],min={H4:12,H1:12,M15:22,M5:20}[tf],last=rows.at(-1),lastClosed=last?.time+p;
 let expected=Math.floor((now-5)/p)*p-p,lower=expected-10*86400;
 while(expected>=lower&&!eligibleBucket(expected,p,sessions))expected-=p;
 let gap=false;
 for(let i=Math.max(1,rows.length-min+1);i<rows.length;i++){
   const t0=rows[i-1].time,t1=rows[i].time;
   if(t1<=t0||(t1-t0)%p){gap=true;break;}
   for(let t=t0+p;t<t1;t+=p)if(eligibleBucket(t,p,sessions)){gap=true;break;}
 }
 const grace=now-Math.floor(now/p)*p<5;
 const arrivedDuringGrace=grace&&lastClosed===Math.floor(now/p)*p;
 const stale=expected<lower||!(last?.time===expected||arrivedDuringGrace);
 const reason=rows.length<min?'warmup':!Number.isFinite(lastClosed)||lastClosed>now?'future':gap?'gap':stale?'stale':'';
 return {valid:!reason,reason,end:lastClosed,age:now-lastClosed,gap};
}
export function buildExnessObservation(series,{quote,sessions,now=Date.now(),historyTarget={H4:100,H1:720,M15:600,M5:800}}={}){
 const first=series.H4;
 if(!first||!['exness-demo','exness-demo-fixture-v1'].includes(first.sourceId)||first.environment!=='demo'||first.isDemo!==true)throw Error('Sumber demo belum terverifikasi');
 const frames={},health={};let limited=false;
 for(const tf of CORE){
   const item=series[tf];sourceKey(item,tf,'bid');
   if(item.sourceId!==first.sourceId||item.accountRef!==first.accountRef||item.streamId!==first.streamId||item.generation!==first.generation||item.timeframe!==tf||item.priceType!=='bid')throw Error('Sumber Mapping tidak sama');
   if(item.candles.some(b=>b.closed!==true))throw Error('Candle aktif tidak boleh masuk Mapping');
   const f=new ReplayFrame(tf);
   for(const b of item.candles)f.push({t:b.time,o:b.open,h:b.high,l:b.low,c:b.close});
   frames[tf]=f;health[tf]=nativeFrameHealth(item.candles,tf,now/1000,sessions);
   limited||=item.candles.length<historyTarget[tf];
 }
 const q=quote;
 const fresh=Number.isFinite(q?.bid)&&q.bid>0&&q.ask>=q.bid&&q.sourceId===first.sourceId&&q.accountRef===first.accountRef&&q.streamId===first.streamId&&q.generation===first.generation&&now-q.timestamp>=0&&now-q.timestamp<=2000;
 const marketOpen=eligibleBucket(Math.floor(now/1000),1,sessions);
 const result=analyzeLiquidityMap({frames,nowMs:now,livePrice:fresh?q.bid:NaN,observationOnly:true,degraded:!fresh||!marketOpen||Object.values(health).some(h=>!h.valid),calendarRules:{sundayOpenNY:18},observationSourcePolicy:{frameHealth:health,marketOpen}});
 return {sourceId:first.sourceId,environment:'demo',generation:first.generation,health,historyLimited:limited,marketOpen,fresh:fresh&&marketOpen&&Object.values(health).every(h=>h.valid)&&result.decision.fresh,observation:result.observation,context:result.context,structure:result.structure,decision:result.decision,price:fresh?q.bid:null,executionPlan:null};
}
