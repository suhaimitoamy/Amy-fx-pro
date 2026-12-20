import {periods,ReplayFrame} from './replay-structure.js';
import {classifyUserKillzone} from '../../../../mapping/js/ict-workspace/adaptive-playbook-engine.js';
import {frameHealth} from '../../../../mapping/js/ict-workspace/mapping-policy.js';
import {structure,impulseZone,navigatorPhase,poolsFor} from '../../../../mapping/js/ict-workspace/map-structure.js';
import {confirmation,planEntry} from '../../../../mapping/js/ict-workspace/map-execution.js';
import {checkEntry} from '../../../../mapping/js/ict-workspace/liquidity-map.js';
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

function evaluate(frames,days,end,price,cost,pending){
  const m5=frames.M5.bars.slice(-160),m15=frames.M15.bars.slice(-160);
  const h4=frames.H4.bars,h1=frames.H1.bars;
  const nowMs=end*1000;
  const tf=frameHealth({h4,h1,m15,m5,nowMs});
  if(tf.M5.age>=300) tf.M5.valid=false;
  const fresh=keys.every(k=>tf[k].valid) && Number.isFinite(price) && price>0;
  const killzone=classifyUserKillzone(nowMs);
  const open=!killzone.isWeekendClosed && !killzone.isRollover;
  const p15=structure(m15,900),p5=structure(m5,300);
  const higher=f=>({...f.points,dir:f.dir});
  const range=frames.M15.range;
  const phase=navigatorPhase(higher(frames.H4),higher(frames.H1),p15,range,m15,h1);
  const side=phase.side||phase.watch;
  const bias=phase.side||'NEUTRAL';
  const zone=impulseZone(m15,p15,m5,range,side,price);
  const poi=zone?{...zone,role:phase.side?'POI':'WATCH'}:null;
  const tap=poi && m5.find(b=>b.t>=poi.known && b.l<=poi.hi && b.h>=poi.lo);
  const signal=phase.side && tap?confirmation(m5,p5,poi,poi.known):null;
  const {ngM15}=reader({m15Candles:m15,h1Candles:[],m5Candles:[],nowMs,
    daily:days.filter(b=>b.close_time<=end)});
  const anchors=range?{majorHigh:[range.high],majorLow:[range.low]}:{};
  const pools=poolsFor({m5,m15,p5,p15:{...p15,...anchors},range,ng:ngM15,price:m5.at(-1).c});
  // The original pivot can be older than the execution window.
  for(const [list,key] of [['above','high'],['below','low']]){
    if(range?.[key].hit) pools[list]=pools[list].filter(p=>p.name!=='ERL '+(key==='high'?'High':'Low'));
  }
  let plan=null,code='NO_SETUP',reason='Belum ada OB atau FVG M15 yang memenuhi syarat.';
  if(!fresh){code='DATA_INVALID';reason=(healthMessage(tf)||'Harga belum valid')+'. Evaluasi ditahan.';}
  else if(!open){code='CLOSED';reason=killzone.label;}
  else if(pending || signal?.confirmed){
    const order=pending || planEntry(signal,pools,cost);
    if(order){
      const same=!pending || (poi && order.zone?.formed===poi.formed && order.zone.leg===poi.leg &&
        order.zone.lo===poi.lo && order.zone.hi===poi.hi && order.rangeAt===range.formed);
      const result=checkEntry({...order,zone:order.zone||poi,rangeAt:range?.formed},
        price,m5,range,same?bias:null,cost,end);
      code=result.code;
      reason=result.reason;
      plan=result.plan||null;
    }else{code='CONFIRMED';reason='Konfirmasi M5 tercatat. Target terdekat belum memberi 1,5R net.';}
  }else if(!range || range.broken) reason='Tunggu pasangan swing mayor M15 yang baru.';
  else if(phase.name==='Ranging') reason='Harga bergerak di dalam range M15.';
  else if(phase.watch) reason='Tunggu akhir koreksi H1 terhadap H4.';
  else if(!phase.side) reason='Tunggu arah H4 dan H1 selaras.';
  else if(poi){
    code=tap?'WAIT_MSS':'WATCH';
    reason=tap?'Tunggu MSS minor dan displacement pada penutupan M5.':'Tunggu harga mencapai '+poi.kind+' M15.';
  }
  const confirmed=code==='ENTRY_READY';
  const checks={'Data terkini':fresh,'Sesi terbuka':open,'H4 dan H1 selaras':!!phase.side,
    'POI M15 valid':!!poi,'POI tersentuh':!!tap,'MSS minor M5':!!(plan || signal?.crossed && signal.after),
    'Displacement valid':!!(plan || signal?.impulse.valid),'TP1 ≥ 1,5R net':!!plan,'Retracement valid':confirmed};
  const decision={code,reason,confirmed,fresh,tf,checks,scenario:phase.name,
    invalidation:poi?(poi.side==='BUY'?poi.lo:poi.hi):null};
  const executionPlan={side:plan?.side||phase.side,hasSetup:confirmed,
    ...(confirmed?{entry:plan.fillPrice,sl:plan.sl,swingTp:plan.tp1,maxRunnerPrice:plan.tp2}:{})};
  return {decision,phase,killzone,executionPlan,poi,plan,signal,price,freshPools:pools,
    tapTime:tap?.t,bias,range,sessionLevels:ngM15?.keyLevels};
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
  const data=await Promise.all([...keys,'D1'].map(closed));
  const days=data.pop().map(b=>({...b,close_time:b.time+86400}));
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
    if(pending && at>=pending.expires) pending=null;
    state=evaluate(frames,days,at,bar.close,pending?.cost??costFor(bar),pending);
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
  state.range=views.M15.range;
  const target=state.phase.side==='BUY'?'high':'low';
  const edge=state.range?.[target];
  state.dol=state.decision.fresh && state.phase.side && edge && !edge.hit && !state.range.broken &&
    (target==='high'?state.price<edge.price:state.price>edge.price)?
      {name:target==='high'?'ERL High':'ERL Low',price:edge.price}:null;
  views.M15.dol=state.dol;
  state.nearest=!state.decision.fresh?null:state.phase.side==='BUY'?state.freshPools.above.find(p=>p.price>state.price):
    state.phase.side==='SELL'?state.freshPools.below.find(p=>p.price<state.price):null;
  return {state,views,trace};
}
