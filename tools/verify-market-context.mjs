import fs from 'node:fs'
const path=process.env.CONTEXT_BASELINE?process.env.CONTEXT_BASELINE+'/app/src/main/assets/apps/':'../app/src/main/assets/apps/',mod=path+'mapping/js/ict-workspace/'
const {closedHour}=await import(path+'shared/market-time.js')
const {analyzeLiquidityMap}=await import(mod+'liquidity-map.js'),{LiveFrames}=await import(mod+'live-structure.js'),{calculateNextGenIndicators:ng}=await import(mod+'nextgen-indicators.js')
const {replayDecision}=await import(path+'academy/trading-practice/assets/js/replay-decision.js')
const {createIndicatorReader}=await import(mod+'mapping-inputs.js')
const ny=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
function week(time){
  const parts=Object.fromEntries(ny.formatToParts(time*1000).map(p=>[p.type,+p.value]));
  const d=Date.UTC(parts.year,parts.month-1,parts.day+(parts.hour>=17?1:0));
  return Math.floor((d/86400000+3)/7);
}
const rates={M5:300,M15:900,H1:3600,H4:14400}
// Pass one chronological group of Dukascopy M5 CSV files per run.
if(!process.argv[2])throw Error('node tools/verify-market-context.mjs month1.csv [month2.csv ...]');
{
const data=process.argv.slice(2).flatMap(m=>fs.readFileSync(m,'utf8').trim().split('\n').slice(1).map(s=>{let [date,...q]=s.split(','),[open,high,low,close,volume]=q.map(Number);return {time:Date.parse(date)/1e3,open,high,low,close,volume}})).filter(b=>b.volume>0&&!closedHour(b.time))
const group=sec=>Object.values(Object.groupBy(data,b=>Math.floor(b.time/sec))).filter(g=>g.length===sec/300).map(g=>({time:g[0].time,open:g[0].open,close:g.at(-1).close,high:Math.max(...g.map(b=>b.high)),low:Math.min(...g.map(b=>b.low)),sourceCount:g.length}))
const rows={M5:data,M15:group(900),H1:group(3600),H4:group(14400)}
const byWeek=Object.groupBy(data,v=>week(v.time));
let provider={getCandles:async({timeframe})=>({candles:rows[timeframe]})}
const storage=new Map(),cache={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
let live=new LiveFrames(cache), stats={n:0,parity:0,cold:0,reload:0,shortH4:0,longH4:0,shortPhase:0,longPhase:0,partial:0,week:0,wrong:0,phases:{},invalid:0},read=createIndicatorReader()
for(let b of rows.H1.slice(200).filter((_,i)=>i%4===0)){
 let end=b.time+3600,nowMs=end*1000,price=b.close,cursor=end-300
 let input={calendarRules:{sundayOpenNY:18},nowMs,livePrice:price,newsStatus:'REPLAY'}
 for(let k of ['M5','M15','H1']) input[k.toLowerCase()+'Candles']=rows[k].filter(x=>x.time+rates[k]<=end)
 let small={...input,h1Candles:input.h1Candles.slice(-200),m15Candles:input.m15Candles.slice(-500),m5Candles:input.m5Candles.slice(-500)}
 let partial=ng(small.m15Candles.slice(-160),{tf:'M15',nowMs,closedOnly:true}).keyLevels
 stats.partial+=partial.pwh!=null
 let warmup={H1:input.h1Candles.slice(-720),M15:input.m15Candles.slice(-600),M5:input.m5Candles.slice(-800)}
 let x=analyzeLiquidityMap({...input,...read(input)}), z=analyzeLiquidityMap({...small,frameStore:live}),cold=analyzeLiquidityMap(small),restore=analyzeLiquidityMap({...small,frameStore:new LiveFrames(cache)})
 let {state:y}=await replayDecision({calendarRules:{sundayOpenNY:18},cursor,sourceId:'test',symbol:'XAUUSD',baseCandle:b},provider,300,end,()=>.35)
 stats.n++
 let context=s=>!s.context?JSON.stringify([s.structure,s.range,s.phase]):JSON.stringify([s.context.frames,s.context.levels,s.range,s.structure])
 stats.parity+=context(x)===context(y)
 stats.cold+=cold.bias!==z.bias
 stats.reload+=context(z)!==context(restore)
 if(x.context){
   const w=analyzeLiquidityMap({...small,warmup})
   stats.shortH4+=x.context.frames.H4.dir!==cold.context.frames.H4.dir
   stats.longH4+=x.context.frames.H4.dir!==w.context.frames.H4.dir
   stats.shortPhase+=x.context.frames.H4.phase!==cold.context.frames.H4.phase
   stats.longPhase+=x.context.frames.H4.phase!==w.context.frames.H4.phase
   const l=x.context.levels
   if(l.pwh!=null){
     stats.week++
     const prior=byWeek[week(end)-1]
     if(Math.max(...prior.map(v=>v.high))!==l.pwh||Math.min(...prior.map(v=>v.low))!==l.pwl)stats.wrong++
   }
   if(process.env.EXAMPLES&&stats.n%30===1) console.error(new Date(nowMs).toISOString(),x.context.narrative,JSON.stringify(x.context.frames.H4),JSON.stringify(x.context.frames.H1))
 }
 stats.invalid+=!x.decision.fresh
 for(let k in rates){let phase=x.context?.frames[k]?.phase??x.phase.name;let a=stats.phases[k]??={};a[phase]=(a[phase]||0)+1}
}
console.log(JSON.stringify(stats))
}
