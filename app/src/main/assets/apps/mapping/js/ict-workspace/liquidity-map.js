import {normalizeBars,aggregateBarsByPeriod,classifyUserKillzone,computeAtrSeries} from './adaptive-playbook-engine.js';
import {completeH4,frameHealth} from './mapping-policy.js';
import {money,structure,activeOte,dealingRange,extractZones,chooseZone,poolsFor,signOf} from './map-structure.js';
import {confirmation,planEntry,retracement,netRR,pendingStep} from './map-execution.js';

export function marketBias(h4,h1){
  if(h4.dir && h4.dir===h1.dir) return h4.dir>0?'BUY':'SELL';
  if(!h4.dir && !h1.dir && [h4,h1].every(p=>p.majorHigh.length && p.majorLow.length)) return 'RANGE';
  return 'NEUTRAL';
}

export function selectAreas(bias,all,range,otes,price){
  const zones=[];
  for(const side of ['BUY','SELL']){
    const z=chooseZone(all,side,range,otes[side],price);
    if(!z) continue;
    const role=bias==='NEUTRAL'?'WATCH':bias==='RANGE'||bias===side?'POI':'REACTION';
    zones.push({...z,role});
  }
  zones.sort((a,b)=>a.distance-b.distance);
  return zones;
}

export function checkEntry(plan,price,bars,range,bias,cost){
  const s=signOf(plan.side);
  const invalid=()=>({code:'INVALIDATED',reason:'Skenario batal. Tunggu struktur baru.'});
  const missed=()=>({code:'MISSED',reason:'Harga sudah bergerak. Jangan kejar entry.'});
  if(!range || range.broken || ![plan.side,'RANGE'].includes(bias) ||
      s*(price-plan.sl)<=0 || bars[0].t>plan.at || plan.cost!==cost) return invalid();
  if(plan.zone && (plan.zone.lo<range.lo || plan.zone.hi>range.hi ||
      (s>0?plan.zone.hi>range.eq:plan.zone.lo<range.eq) || s*(price-(s>0?plan.zone.lo:plan.zone.hi))<=0 ||
      bars.some(b=>b.t>=plan.at && (s>0?b.l<=plan.zone.lo:b.h>=plan.zone.hi)))) return invalid();
  if(s*(price-plan.tp1)>=0) return missed();
  let order=plan;
  for(const bar of bars){
    if(bar.t<order.at || bar.t<(order.checked||0)) continue;
    if(bar.t!==(order.checked||order.at)) return invalid();
    const step=pendingStep(order,bar);
    if(step==='INVALIDATED') return invalid();
    if(step==='MISSED') return missed();
    if(step==='ENTRY_READY' && order.method!=='DIRECT'){
      if(bar!==bars.at(-1)) return missed();
      order={...order,tapped:true};
    } else if(bar.t===order.at){
      order=retracement(order,bar);
      if(!order) return missed();
    }
    order={...order,checked:bar.t+300};
  }
  const rr=netRR(price,order.sl,order.tp1,order.side,cost);
  const near=Math.abs(price-order.entry)<=.5*Math.min(order.atr,Math.abs(order.entry-order.sl));
  if(near && rr>=1.5-1e-9 && (order.method==='DIRECT' || order.tapped || s*(price-order.entry)<=0))
    return {code:'ENTRY_READY',reason:'Konfirmasi M5 valid. Periksa harga broker.',plan:{...order,rr,fillPrice:price}};
  if(order.tapped || order.method!=='DIRECT' && s*(price-order.entry)<0) return missed();
  if(order.method==='DIRECT'){
    order=retracement(order);
    if(!order || s*(price-order.entry)<0) return missed();
  }
  return {code:'WAIT_RETRACEMENT',reason:'Tunggu retracement ke '+order.method+' '+order.entry.toFixed(2)+'.',plan:order};
}

export function analyzeLiquidityMap(input={}){
  const {nowMs=Date.now(),ngM15,livePrice,newsStatus:news='UNVERIFIED',dailyGuard,
    cost=.35,pending,degraded=false}=input;
  const closed=(rows,periodSec,n)=>normalizeBars(rows,{periodSec,nowMs,closedOnly:true}).slice(-n);
  const h1=closed(input.h1Candles,3600,168),m15=closed(input.m15Candles,900,160),m5=closed(input.m5Candles,300,160);
  const h4=completeH4(h1,aggregateBarsByPeriod);
  const tf=frameHealth({h1,h4,m15,m5,nowMs});
  const validQuote=Number.isFinite(livePrice) && livePrice>0;
  const fresh=!degraded && validQuote && Object.values(tf).every(v=>v.valid) && tf.M5.age<300;
  const price=validQuote?livePrice:m5.at(-1)?.c;
  const killzone=classifyUserKillzone(nowMs);
  const p4=structure(h4,14400,true),p1=structure(h1,3600,true),p15=structure(m15,900),p5=structure(m5,300);
  const bias=marketBias(p4,p1),range=dealingRange(m15,p15);
  const drPct=range?money(100*(price-range.lo)/(range.hi-range.lo)):null;
  const drZone=!range?'—':range.broken?'Di luar range':drPct===50?'EQ':drPct<50?'Discount':'Premium';
  const otes={BUY:activeOte(m15,p15.events,'BUY'),SELL:activeOte(m15,p15.events,'SELL')};
  const available=extractZones(m15,p15.events).filter(z=>!m5.some(b=>b.t>=z.formed &&
    (z.side==='BUY'?b.l<=z.lo:b.h>=z.hi)));
  const zones=selectAreas(bias,available,range,otes,price);
  const poi=zones.find(z=>z.role==='POI')||null;
  const side=bias==='RANGE'?poi?.side:['BUY','SELL'].includes(bias)?bias:null;
  const pools=poolsFor({m5,m15,p5,p15,range,price:m5.at(-1)?.c,ng:ngM15});
  const above=pools.above.filter(p=>p.price>price), below=pools.below.filter(p=>p.price<price);
  const dol=side==='BUY'?above[0]:side==='SELL'?below[0]:null;
  const since=poi?Math.max(range.formed,poi.formed):0;
  const tap=poi && m5.find(b=>b.t>=since && b.l<=poi.hi && b.h>=poi.lo);
  const touched=!!tap;
  const signal=touched?confirmation(m5,p5,poi,since):null;
  const atr=computeAtrSeries(m5,14).at(-1);
  const newsOk=news==='REPLAY'||news==='SAFE';
  const guardOk=!['LOCKED','HARD_STOP'].includes(dailyGuard);
  const open=!killzone.isWeekendClosed && !killzone.isRollover;
  let code='NO_SETUP',reason='Belum ada OB atau FVG yang sesuai.',plan=null;
  if(!m5.length){code='SCANNING';reason='Menunggu candle tertutup.';}
  else if(!open){code='NO_SETUP';reason=killzone.label;}
  else if(!fresh){code='DATA_INVALID';reason='Harga atau candle belum lengkap, terputus, atau terlambat.';}
  else if(!newsOk){code='NEWS_LOCK';reason=news==='UNVERIFIED'?'Kalender belum terverifikasi.':'Tunggu risiko berita mereda.';}
  else if(!guardOk){code='DAILY_GUARD';reason='Batas risiko harian aktif.';}
  else if(pending || signal?.confirmed){
    const order=pending || planEntry(signal,pools,cost);
    if(order){
      const result=checkEntry({...order,zone:order.zone||poi},price,m5,range,bias,cost);
      code=result.code;reason=result.reason;
      plan=result.plan||null;
    }else{code='CONFIRMED';reason='MSS valid. Target terdekat belum memberi 1,5R net.';}
  }else if(bias==='NEUTRAL'){code='WATCH';reason='Tunggu arah mayor H4 dan H1 selaras.';}
  else if(!range || range.broken){reason='Tunggu dealing range mayor M15 terbentuk.';}
  else if(poi){
    if(touched){code='WAIT_MSS';reason='Tunggu close M5 menembus swing minor dengan displacement.';}
    else if(!poi.distance){code='IN_POI';reason='Harga di POI. Tunggu penutupan M5.';}
    else{code=poi.distance<=atr?'APPROACHING':'WATCH';reason='Tunggu harga kembali ke POI '+poi.side+'.';}
  }
  const confirmed=code==='ENTRY_READY';
  const invalidation=plan?.sl??(poi?.side==='BUY'?poi?.lo:poi?.hi);
  const trend=bias==='BUY'?'Bullish':bias==='SELL'?'Bearish':bias==='RANGE'?'Range':'Netral';
  const scenario=bias==='RANGE'?'Batas range':bias==='NEUTRAL'?'Observasi':p15.dir===-signOf(bias)?'Pullback':'Kelanjutan tren';
  const checks={'Data terkini':fresh,'Sesi terbuka':open,'Kalender aman':newsOk,'Batas harian aman':guardOk,
    'Bias dan lokasi sesuai':!!(poi||plan),'POI tersentuh':!!(touched||plan),
    'MSS minor M5':!!(plan||signal?.crossed && signal.after),'Displacement valid':!!(plan||signal?.impulse.valid),
    'TP1 terdekat ≥ 1,5R net':!!plan,'Harga entry valid':confirmed};
  const label='Likuiditas M15 · M5';
  const signalAt=signal?.confirmed?signal.time+300:null;
  const id=['L2L',plan?.side||pending?.side||side,plan?.at||pending?.at||signalAt||poi?.formed||tf.M5.end].join('_');
  const decision={id,code,reason,checks,tf,news,fresh,confirmed,invalidation,scenario,
    expiresAt:Math.min(...Object.entries(tf).map(([k,v])=>1000*(v.end+({M5:300,M15:2100,H1:10800,H4:21600})[k])))};
  const executionPlan={hasSetup:confirmed,side:plan?.side||side,mode:'AUTO',slAnchorLabel:'Swing M5',
    alarm:plan?.entry??(poi?price>poi.hi?poi.hi:price<poi.lo?poi.lo:poi.ce:null),
    ...(confirmed?{entry:plan.fillPrice,sl:plan.sl,swingTp:plan.tp1,maxRunnerPrice:plan.tp2}:{})};
  const summary=p=>({dir:p.dir,label:p.label,high:p.high.at(-1)?.price,low:p.low.at(-1)?.price,
    majorHigh:p.majorHigh.at(-1)?.price,majorLow:p.majorLow.at(-1)?.price});
  const event=p15.events.at(-1);
  return {liquidity:true,tapTime:tap?.t,decision,executionPlan,price,range,bias,otes,zones,poi,plan,signal,dol,killzone,
    freshPools:{above,below},regime:{code:bias,label:trend,drZone,drPct},
    activePlaybook:{id:'L2L',name:label,shortName:label,status:code},
    structure:{h4:summary(p4),h1:summary(p1),m15:summary(p15),m5:summary(p5)},
    event:event?{...event,side:event.dir===1?'BUY':'SELL'}:null,
    liquidityEvent:{kind:signal?.swept?'Sweep M5':'',levelName:dol?.name||''}};
}
