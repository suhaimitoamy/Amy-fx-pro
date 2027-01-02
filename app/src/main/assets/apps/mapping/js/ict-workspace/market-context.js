import {previousPair,previousWeekPair,sessionPair} from '../../../shared/market-time.js';
import {cisdObservation} from './cisd-context.js';
import {closedZoneState,observationZoneKey,structureEventLabel} from './market-observation.js';

const side=d=>d>0?'bullish':d<0?'bearish':'belum jelas';
const fmt=p=>p.toFixed(2);
const last=a=>a.at(-1);
const change=a=>a.length<2?null:Math.sign(last(a).price-a.at(-2).price);
function swingNames(h,l){
  const a=change(h),b=change(l);
  return [a==null?'':a>0?'HH':a<0?'LH':'EQH',b==null?'':b>0?'HL':b<0?'LL':'EQL'].filter(Boolean).join(' · ');
}

function breakImpulse(prior,bar,dir){
  const body=dir*(bar.c-bar.o),span=bar.h-bar.l;
  const mean=prior.reduce((sum,v)=>sum+v.h-v.l,0)/prior.length;
  const displacement=prior.length<14?null:body>mean&&body>=span*.65&&
    (dir>0?bar.h-bar.c:bar.c-bar.l)<=span*.2;
  return {displacement,body,mean};
}

// Earlier local observation, independent of protected structure, range and zone creation.
// A three-candle pivot is available only after its right candle has closed; a bare
// previous-candle break is reported as such, never promoted to a swing or MSS.
export function observeLocalBreak(frame,m5Bars=[]){
  if(!['M5','M15'].includes(frame.tf))return null;
  const bars=frame.bars,sec=frame.sec,pivots={high:null,low:null};
  let swing=null,candle=null;
  for(let i=1;i<bars.length;i++){
    const bar=bars[i],prev=bars[i-1];
    if(bar.t-prev.t!==sec){pivots.high=pivots.low=null;swing=candle=null;continue;}
    const left=bars[i-3],center=bars[i-2];
    if(left&&center&&center.t-left.t===sec&&prev.t-center.t===sec){
      if(center.h>left.h&&center.h>prev.h)pivots.high={price:center.h,time:center.t,known:prev.t+sec};
      if(center.l<left.l&&center.l<prev.l)pivots.low={price:center.l,time:center.t,known:prev.t+sec};
    }
    const crosses=(pivot,dir)=>pivot&&pivot.known<=bar.t&&
      dir*(bar.c-pivot.price)>0&&dir*(prev.c-pivot.price)<=0;
    const pivotDir=crosses(pivots.high,1)?1:crosses(pivots.low,-1)?-1:0;
    const candleDir=bar.c>prev.h?1:bar.c<prev.l?-1:0,dir=pivotDir||candleDir;
    if(!dir)continue;
    const pivot=pivotDir?pivots[dir>0?'high':'low']:{price:dir>0?prev.h:prev.l,time:prev.t,known:prev.t+sec};
    const event={scope:pivotDir?'swing':'candle',dir,level:pivot.price,from:pivot.time,pivotKnown:pivot.known,
      time:bar.t,confirmed:bar.t+sec,close:bar.c,...breakImpulse(bars.slice(Math.max(0,i-14),i),bar,dir)};
    // Retain confirmed minor swing separately from a more recent candle-only
    // reaction. Neither event changes the existing protected structure.
    if(pivotDir){
      swing=event;pivots[dir>0?'high':'low']=null;
    }else candle=event;
  }
  const b=last(bars);
  if(!b||(!swing&&!candle))return null;
  const tailM5=sec===900?last(m5Bars):null;
  const now=Math.max(b.t+sec,tailM5?tailM5.t+300:0),nowClose=tailM5&&tailM5.t+300>=b.t+sec?tailM5.c:b.c;
  const zones=[...(frame.zones||[]),...(frame.history||[])].filter(z=>['OB','FVG'].includes(z.kind)&&
    Number.isFinite(z.lo)&&Number.isFinite(z.hi)&&z.hi>z.lo);
  const view=(z,at)=>z?{kind:z.kind,dir:z.dir,lo:z.lo,hi:z.hi,status:closedZoneState(z,at,sec,m5Bars,now),formed:z.formed}:null;
  const choose=(e,at,close)=>zones.filter(z=>z.dir===e.dir&&z.formed<=at&&
    (e.dir>0?z.lo<=close:z.hi>=close)).sort((a,z)=>
      Math.max(0,a.lo-close,close-a.hi)-Math.max(0,z.lo-close,close-z.hi)||z.formed-a.formed)
      .find(z=>['Fresh','Tested'].includes(closedZoneState(z,at,sec,m5Bars,now)));
  const decorate=e=>{
    if(!e)return null;
    const atBreak=choose(e,e.confirmed,e.close);
    const recent=now-e.confirmed<=3*sec;
    const returned=bars.find(x=>x.t>e.time&&e.dir*(x.c-e.level)<=0);
    const zoneNow=recent&&!returned?choose(e,now,nowClose):null,r=frame.range;
    const watchRangeNow=zoneNow?(!r||r.broken?'range belum aktif':zoneNow.lo>=r.lo&&zoneNow.hi<=r.hi?'di dalam range':'di luar range'):'';
    return {...e,recent,crossM5Available:sec!==900||m5Bars.length>0,closedBackAt:returned?returned.t+sec:null,closedBackPrice:returned?.c??null,
      counterMajorNow:frame.major?.dir===-e.dir,counterGuardNow:frame.minor?.dir===-e.dir,executionAuthority:false,
      watchAtBreak:view(atBreak,e.confirmed),eventZoneNow:view(atBreak,now),watchNow:view(zoneNow,now),watchRangeNow};
  };
  return {swing:decorate(swing),candle:decorate(candle)};
}

// Independent descriptive state. No writes to execution pivots or order decisions.
export function trackStructure(frame,bar,prev){
  for(const tier of ['major','minor']){
    const p=frame.points,major=tier==='major';
    const highs=major?p.majorHigh:p.high,lows=major?p.majorLow:p.low;
    const s=frame[tier]??={dir:0,guard:null,events:[],used:{}};
    const a=change(highs),b=change(lows);
    if(!s.dir && a && a===b){
      s.dir=a;
      const anchor=last(a>0?lows:highs);
      if(!anchor.breach)s.guard={price:anchor.price,time:anchor.time};
    }
    const top=s.dir<0&&s.guard?s.guard:last(highs);
    const bottom=s.dir>0&&s.guard?s.guard:last(lows);
    const crosses=(v,d)=>v&&v.known!==bar.t+frame.sec&&s.used[d]!==v.time&&
      d*(bar.c-v.price)>0&&d*(prev.c-v.price)<=0;
    const dir=crosses(top,1)?1:crosses(bottom,-1)?-1:0;
    if(!dir)continue;
    const pivot=dir>0?top:bottom,origin=last(dir>0?lows:highs);
    const {displacement,body,mean}=breakImpulse(frame.bars.slice(-15,-1),bar,dir);
    const type=s.dir===dir?'BOS':s.dir===-dir&&s.guard?'MSS':'Break';
    const event={type,dir,level:pivot.price,from:pivot.time,time:bar.t,confirmed:bar.t+frame.sec,
      displacement,body,mean,close:bar.c};
    s.events.push(event);
    if(s.events.length>32)s.events.shift();
    s.used[dir]=pivot.time;
    if(s.dir!==dir)s.guard=null;
    if(origin&&!origin.breach&&(!s.guard||dir*(origin.price-s.guard.price)>0))
      s.guard={price:origin.price,time:origin.time};
    s.dir=dir;
  }
}

export function describeFrame(f,health,parent,m5Bars=[]){
  const p=f.points,major=f.sec>=3600;
  const s=f[major?'major':'minor']||{dir:0,events:[]},dir=s.dir;
  const external=swingNames(p.majorHigh,p.majorLow),internal=swingNames(p.high,p.low);
  const trend=major?external:internal,guard=s.guard?.price??null;
  const event=last(s.events),r=f.range,b=last(f.bars),prev=f.bars.at(-2);
  const candidates=[];
  if(prev&&b.t-prev.t===f.sec){
    if(b.h>prev.h)candidates.push({kind:'High',price:b.h,time:b.t});
    if(b.l<prev.l)candidates.push({kind:'Low',price:b.l,time:b.t});
  }
  const valid=health?.valid!==false&&!!b;
  const breakout=r?.broken&&r.breakAt===b?.t+f.sec;
  const recent=f.bars.slice(-12);
  const tail=recent.slice(-4);
  const directional=tail.length===4&&[1,-1].some(d=>tail.slice(1).every((x,j)=>d*(x.c-tail[j].c)>0)&&
    d*(b.c-tail[0].c)>Math.max(...tail.map(x=>x.h-x.l)));
  const ranging=!directional&&r&&!r.broken&&recent.length===12&&recent.every(x=>x.c>=r.lo&&x.c<=r.hi)&&
    Math.abs(b.c-recent[0].c)<(Math.max(...recent.map(x=>x.h))-Math.min(...recent.map(x=>x.l)))*.35&&
    [p.high,p.low].every(list=>list.filter(x=>x.time>=recent[0].t).length>=2);
  const correction=!!(valid&&dir&&parent?.valid&&parent.dir===-dir&&parent.guard!=null&&parent.dir*(b.c-parent.guard)>0);
  let phase='Belum pasti',reason='Belum ada urutan swing atau break terkonfirmasi.';
  if(!valid)reason=({gap:'Candle hilang',stale:'Feed tertinggal',future:'Waktu tidak valid',warmup:'Histori belum cukup'})[health?.reason]||'Candle belum tersedia';
  else if(event?.time===b.t&&event.type==='MSS'){
    phase='Transisi';reason='Close melewati protected swing '+fmt(event.level)+(event.displacement===true?'.':' · MSS belum kuat.');
  }else if(breakout||event?.time===b.t&&event.displacement){
    phase=breakout?'Breakout':'Expansion';
    reason=breakout?'Close di luar range '+fmt(r.lo)+'–'+fmt(r.hi)+'.':'Break dengan displacement di '+fmt(event.level)+'.';
  }else if(ranging){
    phase='Range';reason='Dua swing di tiap sisi dan 12 close bertahan di dalam range.';
  }else if(correction){
    phase='Koreksi';reason='Gerak '+side(dir)+' masih di sisi terlindungi '+parent.tf+' '+fmt(parent.guard)+'.';
  }else if(dir&&major&&f.minor?.dir===-dir&&guard!=null&&dir*(b.c-guard)>0){
    phase='Pullback';reason='Minor '+side(-dir)+' sementara protected swing '+fmt(guard)+' bertahan.';
  }else if(dir&&major&&!guard&&f.minor?.dir===-dir){
    phase='Belum pasti';reason='Minor '+side(-dir)+'. Swing mayor terlindungi belum terkonfirmasi.';
  }else if(dir){
    phase=dir>0?'Tren bullish':'Tren bearish';
    reason=event?structureEventLabel(event)+' '+side(event.dir)+' pada '+fmt(event.level)+'.':'Urutan swing '+trend+'.';
  }
  // A confirmed close-break and the last confirmed pivot sequence are distinct evidence.
  // Keep structural direction, guard and events untouched; only qualify the displayed phase.
  const sequenceDir=trend==='HH · HL'?1:trend==='LH · LL'?-1:0;
  const sequenceConflict=!!(valid&&dir&&sequenceDir===-dir);
  const guardMissing=!!(valid&&dir&&!Number.isFinite(guard));
  const directionText=!valid?(dir?'Arah terakhir '+side(dir)+' · data belum valid':'Arah belum valid'):
    !dir?'Arah belum terbentuk':event?'Break terakhir '+side(event.dir):'Arah struktur '+side(dir);
  if(sequenceConflict){
    if(phase==='Tren bullish'||phase==='Tren bearish')phase='Transisi · swing belum selaras';
    reason+=' Urutan swing '+(major?'mayor':'minor')+' '+trend+' masih berbeda dari arah break terakhir.';
    if(Number.isFinite(guard))reason+=' Protected '+(dir>0?'Low ':'High ')+fmt(guard)+' masih bertahan.';
  }
  if(guardMissing){
    if(phase==='Tren bullish'||phase==='Tren bearish')phase='Belum pasti · protected swing belum tersedia';
    reason+=' Protected swing belum tersedia; arah belum dapat dinilai sebagai tren penuh.';
  }
  const basis=f.contextHistory;
  const rangeEvidence=f.tf==='M5'&&r?{
    status:valid&&basis?.checkpointVerified?'checkpoint':'provisional',
    label:valid&&basis?.checkpointVerified?'Range tersimpan · checkpoint cocok (histori awal terbatas)':'Range sementara · riwayat awal terbatas',
    historyLimited:true,start:basis?.start??f.bars[0]?.t??null
  }:null;
  const active=r&&!r.broken;
  const retrace=n=>dir>0?r.hi-n*(r.hi-r.lo):r.lo+n*(r.hi-r.lo);
  const ote=active&&dir?[retrace(.618),retrace(.786)].sort((a,b)=>a-b):null;
  const impulse=event?(event.displacement==null?'impuls belum terukur':event.displacement?'displacement':'tanpa displacement kuat'):'';
  const localBreak=observeLocalBreak(f,m5Bars);
  const decorateLocal=e=>e?{...e,counterParentNow:!!(parent?.valid&&parent.dir===-e.dir)}:null;
  const local=localBreak&&{swing:decorateLocal(localBreak.swing),candle:decorateLocal(localBreak.candle)};
  const zoneAt=Math.max(b?b.t+f.sec:0,last(m5Bars)?last(m5Bars).t+300:0);
  const zoneStates=f.tf==='M15'?Object.fromEntries((f.zones||[]).filter(z=>['OB','FVG'].includes(z.kind)).map(z=>
    [observationZoneKey(z),closedZoneState(z,zoneAt,f.sec,m5Bars)])):null;
  const majorEvent=last(f.major?.events||[]);
  const majorStructure={dir:f.major?.dir||0,guard:f.major?.guard?.price??null,event:majorEvent?{...majorEvent}:null};
  const cisd=cisdObservation(f,valid);
  return {tf:f.tf,valid,dir,external,internal,trend,guard,phase,reason,correction,impulse,candidates,ote,local,majorStructure,zoneStates,
    sequenceDir,sequenceConflict,guardMissing,directionText,displayDir:valid?dir:0,rangeEvidence,cisd,
    event:event&&{...event},eventLabel:structureEventLabel(event),end:b?.t+f.sec,majorDir:f.major?.dir||0,minorDir:f.minor?.dir||0,
    detail:'Major '+(external||'—')+' / Minor '+(internal||'—')};
}

export function marketContext(frames,health,at,price,daily,calendar,degraded,h1HistoryEvidence,observationUsable){
  const read=(key,parent)=>describeFrame(frames[key],health[key],parent,key==='M15'?frames.M5.bars:[]);
  const H4=read('H4'),H1=read('H1',H4),M15=read('M15',H1),M5=read('M5',M15);
  if(h1HistoryEvidence?.historyLimited){
    const label=h1HistoryEvidence.historyGap?'Histori H1 terputus':'Histori H1 terbatas';
    const directionProvisional=!!(observationUsable&&H4.valid&&H1.valid);
    for(const f of [H4,H1]){
      f.historyEvidence={status:h1HistoryEvidence.historyGap?'gap':'limited',label,consecutiveClosedCount:h1HistoryEvidence.consecutiveClosedCount,directionProvisional};
      if(directionProvisional)f.directionText+=' · sementara';
    }
  }
  const h=frames.H1.bars,m=frames.M15.bars;
  const inputs={at,daily,bars:h,calendar};
  const day=previousPair(inputs)||previousPair({...inputs,bars:m,step:900});
  const week=previousWeekPair(inputs)||previousWeekPair({...inputs,bars:m,step:900});
  const levels={},sessions=[];
  function pair(data,key,name,from){
    for(const high of [true,false]){
      const suffix=high?'High':'Low',label=name?name+' '+suffix:(key+suffix[0]).toUpperCase();
      const field=key+(name?suffix:suffix[0].toLowerCase());
      const value=data?.[high?'high':'low']??null;
      levels[field]=value;
      if(value==null)continue;
      const taken=b=>b.t>=from&&(high?b.h>=value:b.l<=value);
      const used=h.some(taken)||m.some(taken)||frames.M5.bars.some(taken);
      sessions.push({label,price:value,used});
    }
  }
  pair(day,'pd','',day?.end);
  pair(week,'pw','',week?.current);
  for(const [name,a,b] of [['Asia',-4,0],['London',2,5],['NY',7,10]]){
    const data=sessionPair(at,m,900,a,b,calendar);
    pair(data,name.toLowerCase(),name,data?.end);
  }
  const range=frames.M15.range;
  const active=range&&!range.broken&&M15.valid&&Number.isFinite(price);
  const location=!active?'':price>range.hi||price<range.lo?'di luar range':price===range.eq?'di EQ':price<range.eq?'di Discount':'di Premium';
  const pool=active&&M5.valid&&!degraded&&frames.M15.pools.filter(p=>p.price>range.lo&&p.price<range.hi&&
    (p.key==='low'?p.price<price:p.price>price)&&!frames.M5.bars.some(b=>b.t>=p.known&&(p.key==='low'?b.l<=p.price:b.h>=p.price)))
    .sort((a,b)=>Math.abs(price-a.price)-Math.abs(price-b.price))[0];
  const narrative=[degraded?'Feed tertunda. Konteks close terakhir.':'',
    'H4 '+(H4.valid?(H4.sequenceConflict?'break '+side(H4.dir)+'; swing mayor '+H4.trend:H4.guardMissing?'arah '+side(H4.dir)+'; protected swing belum tersedia':side(H4.dir)):H4.reason)+'.',
    'H1 '+(H1.valid?(H1.sequenceConflict?'break '+side(H1.dir)+'; swing mayor '+H1.trend:H1.guardMissing?'arah '+side(H1.dir)+'; protected swing belum tersedia':(H1.correction?'koreksi ':'')+side(H1.dir)):H1.reason)+'.',
    H4.historyEvidence?(H4.historyEvidence.directionProvisional?'Arah H4/H1 sementara: ':'')+H4.historyEvidence.label+'.':'',
    active?'M15 '+location+(pool?', '+pool.label+' '+fmt(pool.price)+' belum tersapu':'')+'.':''].filter(Boolean).join(' ');
  return {frames:{H4,H1,M15,M5},levels,sessions,narrative,weekSource:week?.path??null};
}
