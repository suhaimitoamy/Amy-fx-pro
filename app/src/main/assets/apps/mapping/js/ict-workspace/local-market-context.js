import {loadBiquoteCandles,biquoteWarmupCoverage,MARKET_SOURCE_ID,MARKET_SOURCE_LABEL} from '../../../shared/biquote-feed.js';
import {readBiquoteCalendar,exactCalendarEvents,loadBiquoteCalendar} from '../../../shared/biquote-intel.js';
import {previousPair} from '../../../shared/market-time.js';
import {buildMarketContext} from './local-context-engine/market-context.mjs';
import {analyzeLiquidityMap} from './liquidity-map.js';
import {createIndicatorReader} from './mapping-inputs.js';
import {calculateNextGenIndicators} from './nextgen-indicators.js';

export const CONTEXT_KEY='amyfx.biquote.market-context.v1';
const indicators=createIndicatorReader(calculateNextGenIndicators);
let cached=null,cachedSignature='',job=null;
const tfPeriod={M1:60,M5:300,M15:900,H1:3600,H4:14400};
function rows(response,tf){
 const duration=tfPeriod[tf];
 return (response?.chartBars||[]).map(b=>({open_time:b.time,close_time:b.time+duration,open:b.open,high:b.high,low:b.low,close:b.close,is_closed:true,sourceId:MARKET_SOURCE_ID}));
}
function completeSessions(hours,now){
 const days=[];let at=now;
 for(let i=0;i<10;i++){
   const pair=previousPair({at,bars:hours,daily:[],provider:MARKET_SOURCE_ID,calendar:{sundayOpenNY:18}});
   if(!pair)break;
   const members=hours.filter(b=>b.open_time>=pair.start&&b.close_time<=pair.end);
   if(!members.length)break;
   days.unshift({open_time:pair.start,close_time:pair.end,open:members[0].open,high:pair.high,low:pair.low,close:members.at(-1).close,is_closed:true,sourceId:MARKET_SOURCE_ID});
   at=pair.start-1;
 }
 return days;
}
function calendarCache(now){return exactCalendarEvents(readBiquoteCalendar(),now);}
export function assembleLocalMarketContext(series,{now=Date.now(),calendar=calendarCache(now)}={}){
 const fullH1=rows(series.H1,'H1').slice(-720),fullM15=rows(series.M15,'M15').slice(-600),fullM5=rows(series.M5,'M5').slice(-800),h4=rows(series.H4,'H4');
 const weekendRecent=new Date(now-12*3600000).getUTCDay()===0||new Date(now-12*3600000).getUTCDay()===6;
 const h1=fullH1.slice(-(weekendRecent?180:168)),m15=fullM15.slice(-(weekendRecent?180:160)),m5=fullM5.slice(-(weekendRecent?180:160));
 const nowSec=Math.floor(now/1000),d1=completeSessions(fullH1,nowSec);
 if(!h1.length||!m15.length||!m5.length)throw Error('Data konteks Biquote belum siap');
 const context=buildMarketContext({h1,m15,m5,d1,calendar,nowSeconds:nowSec});
 const degraded=[series.H1,series.M15,series.M5].some(x=>!x||x.sourceId!==MARKET_SOURCE_ID||x.staleFallback);
 context.sourceId=MARKET_SOURCE_ID;context.sourceLabel=MARKET_SOURCE_LABEL;context.degraded=degraded;
 context.observationOnly=true;context.mappingDaily=d1;context.calendarRules={sundayOpenNY:18};
 // The exact existing engine receives the available same-source warmup; never pad 800 bars.
 const pack=list=>list.map(({open_time:t,open:o,high:h,low:l,close:c})=>({t,o,h,l,c}));
 context.mappingHistory={H1:pack(fullH1),M15:pack(fullM15),M5:pack(fullM5)};
 context.h1HistoryEvidence=biquoteWarmupCoverage('H1',fullH1.map(b=>({time:b.open_time})),now);
 context.historyLimited=fullM5.length<800||fullM15.length<600||fullH1.length<720||
   [series.H1,series.M15,series.M5].some(x=>x?.historyGap===true);
 const inputs={h1Candles:h1,m15Candles:m15,m5Candles:m5,nowMs:now,daily:context.mappingDaily};
 const {ngM15}=indicators(inputs);
 const map=analyzeLiquidityMap({...inputs,ngM15,livePrice:m5.at(-1)?.close,
   warmup:context.mappingHistory,h1HistoryEvidence:context.h1HistoryEvidence,calendarRules:context.calendarRules,newsStatus:context.news?.status,degraded:degraded||!context.fresh,observationOnly:true});
 context.liquidityMap={decision:map.decision,poi:map.poi,bias:map.bias,range:map.range,phase:map.phase,dol:map.dol,observation:map.observation,executionPlan:null};
 context.primary=null;context.alternative=null;context.plan=null;
 context.execution={status:'OBSERVATION',aPlusReady:false,entryReady:false,checklist:[],reason:map.decision.reason,plan:null};
 context.narrative=map.context.narrative;context.marketState=map.decision.stage;context.confluence={score:null,grade:'CONTEXT'};
 context.event=null;context.adaptivePlaybook=null;context.poiList=[];
 if(context.amy){context.amy.plan=null;context.amy.assistant=null;context.amy.entry={text:map.context.narrative,grade:'CONTEXT',score:null,breakdown:{buy:{},sell:{}}};context.amy.poiList=[];
   context.amy.chartCandles={...(context.amy.chartCandles||{}),H4:h4};}
 const iso=new Date(now).toISOString(),
 payload={ok:true,mode:'market_context',context,adaptivePlaybook:null,event:null,generatedAt:iso,primary:null,driverEvaluation:null,enabledDrivers:{},active:[],history:[],recent:[],historyCount:0,limits:{recommendedActive:null,riskUnits:null,history:100},engine:{status:'COMPLETED',completed_at:iso,result:{engine:'amyfx-gold-context-v1',driverEvaluation:null,adaptivePlaybook:null,context,news:context.news,event:null}}};
 return payload;
}
export async function loadLocalMarketContext({signal,now=Date.now()}={}){
 if(signal?.aborted)throw Object.assign(Error('Aborted'),{name:'AbortError'});
 if(!job)job=(async()=>{
    void loadBiquoteCalendar({now});
    const tf=['H1','M15','M5','H4'],results=await Promise.all(tf.map(t=>loadBiquoteCandles(t,{limit:2400,now}).catch(()=>null)));
    const series=Object.fromEntries(tf.map((t,i)=>[t,results[i]])),calendar=calendarCache(now);
    const signature=JSON.stringify([tf.map(t=>[series[t]?.sourceId,series[t]?.latestOpenTime,series[t]?.availableCount,series[t]?.staleFallback,series[t]?.chartBars?.at(-1)?.close]),calendar]);
    if(cached&&signature===cachedSignature&&now-Date.parse(cached.generatedAt)<60000)return cached;
    const result=assembleLocalMarketContext(series,{now,calendar});
    cached=result;cachedSignature=signature;return result;
 })().finally(()=>job=null);
 const data=await job;if(signal?.aborted)throw Object.assign(Error('Aborted'),{name:'AbortError'});return data;
}
