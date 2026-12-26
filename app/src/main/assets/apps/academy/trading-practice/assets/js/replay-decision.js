import {periods,ReplayFrame} from './replay-structure.js';
import {analyzeLiquidityMap} from '../../../../mapping/js/ict-workspace/liquidity-map.js';
import {previousPair} from '../../../../shared/market-time.js';
import {createIndicatorReader} from '../../../../mapping/js/ict-workspace/mapping-inputs.js';

const keys=Object.keys(periods);
const mapFrames=fn=>Object.fromEntries(keys.map(k=>[k,fn(k)]));
const reader=createIndicatorReader();
const cache=new WeakMap();

export function healthMessage(tf){
  return keys.filter(k=>!tf[k].valid).map(k=>{
    const h=tf[k];
    return k+' '+(!Number.isFinite(h.end)?'belum tersedia':h.gap?'terputus':
      h.age>=periods[k]?'tertinggal dari waktu Replay':'belum cukup histori');
  }).join(' · ');
}

function evaluate(frames,end,price,cost,pending){
  const m15=frames.M15.bars.slice(-160),nowMs=end*1000;
  const previous=previousPair({at:end,bars:frames.H1.bars});
  const daily=previous?[{...previous,open_time:previous.start,close_time:previous.end}]:[];
  const {ngM15}=reader({m15Candles:m15,h1Candles:[],m5Candles:[],nowMs,daily});
  return analyzeLiquidityMap({frames,nowMs,livePrice:price,newsStatus:'REPLAY',ngM15,pending,cost});
}

function advance(frames,rows,at){
  for(const key of keys){
    const f=frames[key],list=rows[key];
    while(f.count<list.length && list[f.count].time+f.sec<=at){
      const b=list[f.count];
      f.push({t:b.time,o:b.open,h:b.high,l:b.low,c:b.close});
    }
  }
}

export async function replayDecision(payload,provider,base,end,costFor){
  const {sourceId,symbol,cursor,previous}=payload;
  async function closed(timeframe){
    const {candles}=await provider.getCandles({sourceId,symbol,cursor,timeframe});
    const size=periods[timeframe]||86400;
    return candles.filter(b=>b.time+size<=end && (b.lastSourceTime??b.time)<=cursor &&
      (timeframe==='D1' || (b.sourceCount??1)*base===size));
  }
  const data=await Promise.all(keys.map(closed));
  const rows=Object.fromEntries(keys.map((k,i)=>[k,data[i]]));
  const missing=Object.entries({M5:20,M15:22,H1:1}).filter(([tf,n])=>rows[tf].length<n);
  if(missing.length) throw Error('Candle lengkap '+missing.map(([tf,n])=>tf+' '+rows[tf].length+'/'+n).join(' · ')+'. Majukan Replay.');
  const continuing=previous?.sourceId===sourceId && previous.base===base && previous.end<=end;
  // A pending retracement expires after three M5 closes. Seek restores that horizon.
  const since=continuing && payload.reason!=='seek'?previous.end:end-1200;
  const steps=[];
  for(let i=rows.M5.length-1;i>=0;i--){
    const bar=rows.M5[i],at=bar.time+300;
    if(at<=since) break;
    if(at<end) steps.push({at,bar});
  }
  steps.reverse();
  steps.push({at:end,bar:payload.baseCandle||payload.candles.at(-1)});
  if(base<300 && steps.length>1 && provider.getSubCandles){
    const raw=await provider.getSubCandles({symbol,sourceId,cursor,fromTime:steps[0].at-base-1});
    const closes=new Map(raw.map(b=>[b.time+base,b]));
    for(const step of steps) step.bar=closes.get(step.at)||step.bar;
  }
  const key=[symbol,sourceId,base].join('/');
  const saved=cache.get(provider);
  const reuse=saved?.key===key && saved.end<=steps[0].at &&
    keys.every(k=>saved.first[k]===rows[k][0] && saved.last[k]===rows[k][saved.frames[k].count-1]);
  const frames=reuse?saved.frames:mapFrames(k=>new ReplayFrame(k));
  cache.delete(provider);
  let pending=continuing && payload.reason!=='seek'?previous.plan:null;
  let state;
  const trace=[];
  for(const {at,bar} of steps){
    if(trace.length && trace.length%16===0){
      await new Promise(resolve=>setTimeout(resolve,0));
      if(payload.cancelled?.()) throw Error('Cursor telah berubah.');
    }
    advance(frames,rows,at);
    if(!frames.M5.count || !frames.M15.count || !frames.H1.count) continue;
    if(pending && at>pending.expires) pending=null;
    state=evaluate(frames,at,bar.close,pending?.cost??costFor(bar),pending);
    pending=state.plan;
    if(at%300===0) trace.push({at,code:state.decision.code,side:state.executionPlan.side});
  }
  cache.set(provider,{key,frames,end,first:mapFrames(k=>rows[k][0]),last:mapFrames(k=>rows[k].at(-1))});
  const views=mapFrames(k=>frames[k].view(state.price));
  for(const k of keys){
    if(!state.decision.fresh) views[k].dol=null;
    const r=views[k].range;
    views[k].sessions=[];
    if(!r || r.broken) continue;
    for(const [name,label] of [['pdh','PDH'],['pdl','PDL'],['asiaHigh','Asia High'],['asiaLow','Asia Low']]){
      const price=state.sessionLevels?.[name];
      if(Number.isFinite(price)) views[k].sessions.push({label,price,
        location:price>r.lo && price<r.hi?'Internal':'Eksternal',used:!!state.sessionLevels[name+'Consumed'] ||
          state.freshPools.taken.some(p=>p.name===label)});
    }
  }
  views.M15.dol=state.structuralTarget;
  return {state,views,trace};
}
