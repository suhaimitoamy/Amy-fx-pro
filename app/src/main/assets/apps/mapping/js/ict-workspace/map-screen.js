import {zoneDirectionLabel} from './market-observation.js';
import {normalizeBars} from './adaptive-playbook-engine.js';
import {analyzeLiquidityMap} from './liquidity-map.js';
import {advancePosition,trailLevel} from './map-execution.js';
import {money} from './map-structure.js';

const $=id=>document.getElementById(id);
const fmt=n=>Number.isFinite(n)?n.toFixed(2):'—';
const band=z=>z?fmt(z.lo)+' – '+fmt(z.hi):'—';
const text=(id,value)=>{const el=$(id);if(el && el.textContent!==value) el.textContent=value;};
const names={SCANNING:'Memindai',WATCH:'Pantau',NO_SETUP:'Belum ada setup',APPROACHING:'Mendekati POI',
  IN_POI:'Di POI',WAIT_MSS:'Tunggu MSS',CONFIRMED:'MSS valid',WAIT_RETRACEMENT:'Tunggu retracement',
  ENTRY_READY:'Entry siap',RUNNING:'Dipantau',TP1_HIT:'TP1 tersentuh',BREAKEVEN:'BE + biaya',
  TRAILING:'Trailing M5',TP2_HIT:'TP2 tersentuh',SL_HIT:'SL tersentuh',INVALIDATED:'Batal',
  MISSED:'Terlewat',NEWS_LOCK:'Kunci berita',DAILY_GUARD:'Batas harian',DATA_INVALID:'Cek data',STOP:'Pemantauan selesai'};
const key='amyfx.biquote.mapping.liquidity.v1';
let store={costs:[.25,.10,0],log:[],position:null,pending:null};
try{
  const saved=JSON.parse(localStorage.getItem(key));
  const old=JSON.parse(localStorage.getItem('amyfx.mapping.liquidity.v1'));
  if(!saved&&old?.costs?.length===3&&old.costs.every(x=>Number.isFinite(x)&&x>=0))store.costs=old.costs;
  if(saved?.costs?.length===3 && saved.costs.every(x=>Number.isFinite(x)&&x>=0) && Array.isArray(saved.log)) store=saved;
}catch{}
let current,redraw,notify,lastSyncedState='',lastWatch='',lastNotice='';
const save=()=>{try{localStorage.setItem(key,JSON.stringify(store));}catch{text('map-health','Penyimpanan lokal tidak tersedia.');}};
export const tradingCost=()=>money(store.costs.reduce((a,b)=>a+b,0));

function log(id,code,detail,time,alert=false){
  const uid=[id,code,code==='TRAILING'?detail:''].join('-');
  if(store.log.some(r=>r.uid===uid)) return;
  store.log.unshift({uid,code,detail,time});
  store.log.length=Math.min(100,store.log.length);
  save();
  if(alert) notify([{poiId:uid,type:'ADAPTIVE_'+code,title:'XAU/USD · '+names[code],body:detail}]);
}

export function bindMapScreen(refresh,dispatch){
  redraw=refresh;notify=dispatch;
  const fields=['lm-spread','lm-slip','lm-fee'].map($);
  fields.forEach((f,i)=>f.value=fmt(store.costs[i]));
  $('lm-costs').onsubmit=e=>{
    e.preventDefault();
    const costs=fields.map(f=>Number(f.value));
    if(!costs.every(x=>Number.isFinite(x)&&x>=0)) return;
    store.costs=costs;store.pending=null;save();redraw();
  };
  $('lm-start').onsubmit=e=>e.preventDefault();
  $('lm-stop').onclick=()=>{
    const p=store.position;
    if(!p) return;
    store.position=null;
    log(p.id,'STOP',p.side+' '+fmt(p.entry),Math.floor(Date.now()/1000));
    save();redraw();
  };
}

// Process missed closed bars once. A live quote must not suppress the next closed-bar BOS.
export function monitor(position,bars,quote){
  let p=position;
  const events=[];
  for(let i=0;i<bars.length && p.remaining;i++){
    const b=bars[i];
    if(b.t<p.opened || b.t+300<=(p.lastClosed||0)) continue;
    const history=bars.slice(0,i+1);
    if(b.t>=p.through){
      p=advancePosition(p,b,history);
      events.push(...p.events);
    }else if(p.partialAt){
      const next=trailLevel(history,p);
      if(next!=null){
        p={...p,sl:next,status:'TRAILING'};
        events.push({code:'TRAILING',price:next,time:b.t+300});
      }
    }
    p={...p,lastClosed:b.t+300};
  }
  if(p.remaining && quote && quote.t>p.through){
    p=advancePosition(p,quote);
    events.push(...p.events);
  }
  return {...p,events};
}

function updatePosition(input,now){
  const p=store.position;
  if(!p || input.degraded) return;
  const bars=normalizeBars(input.m5Candles,{nowMs:input.nowMs,closedOnly:true,periodSec:300});
  const x=input.livePrice;
  const quote=Number.isFinite(x)?{t:input.tickAt/1000,o:x,h:x,l:x,c:x}:null;
  const next=monitor(p,bars,quote);
  store.position=next.remaining?next:null;
  if(!next.remaining) store.lastExit={code:next.status,price:next.exit,time:next.closed,side:next.side};
  for(const e of next.events){
    const note=e.code==='TP1_HIT'?(p.tp2?' · Tutup 50%, SL ke '+fmt(money(p.entry+(p.side==='BUY'?1:-1)*p.cost)):' · Tutup 100%'):
      e.code==='TRAILING'?' · Perbarui SL di broker':'';
    log(p.id,e.code,p.side+' '+fmt(e.price)+note,e.time,e.code!=='BREAKEVEN' && now-e.time<300);
  }
  if(next.events.length || p.lastClosed!==next.lastClosed) save();
}

import {LiveFrames} from './live-structure.js';
let decisionFrames,contextFrames;
export function renderMap(input,manual,newsNote){
  if(!contextFrames) contextFrames=new LiveFrames({getItem:k=>localStorage.getItem(k+'.biquote.context'),setItem:(k,v)=>localStorage.setItem(k+'.biquote.context',v)},{contextOnly:true});
  if(!decisionFrames) decisionFrames=new LiveFrames({getItem:k=>localStorage.getItem(k+'.biquote.decisions'),setItem:(k,v)=>localStorage.setItem(k+'.biquote.decisions',v)});
  const now=Math.floor(input.nowMs/1000);
  updatePosition(input,now);
  const s=analyzeLiquidityMap({...input,contextStore:contextFrames,frameStore:decisionFrames,observationOnly:true});
  const d=s.decision, pos=store.position, native=globalThis.window?.Android;
  // Retire pending automatic plans; never clear an already tracked position.
  if(store.pending){store.pending=null;save();}
  if(lastWatch!=='observation'){native?.syncMappingWatch?.(tradingCost(),true);lastWatch='observation';}
  const statePayload=JSON.stringify({cost:tradingCost(),dailyGuard:input.dailyGuard||'OK',
    blocked:true,observationOnly:true,position:pos||null,pendingSetup:null});
  const signature=pos?JSON.stringify([tradingCost(),input.dailyGuard,pos.id,pos.status,pos.sl,pos.remaining,pos.lastClosed]):statePayload;
  if(native?.syncMappingState && lastSyncedState!==signature){
    lastSyncedState=signature;native.syncMappingState(statePayload);
  }
  current=s;s.position=pos;
  text('lm-bias',s.regime.label+' · '+s.phase.name+(d.fresh&&s.context?.frames?.H4?.historyEvidence&&s.context.frames.H4.valid&&s.context.frames.H1?.valid?' · Arah H4/H1 sementara':''));
  $('lm-bias').dataset.tone='';
  text('lm-status',d.stage);$('lm-status').dataset.tone='';
  text('map-story',d.fresh?d.reason:'Menunggu data terbaru');
  const healthDetail=$('map-story-detail');
  if(healthDetail)healthDetail.hidden=!!d.fresh;
  text('map-story-detail-reason',d.reason||'Data candle belum siap.');
  const z=d.fresh?s.poi:null;
  $('nav-levels').hidden=!z;
  text('nav-area-label','Area terdekat M15');
  text('nav-area',band(z));text('nav-target',fmt(s.dol?.price));
  text('nav-invalid',z?fmt(z.dir>0?z.lo:z.hi):'—');
  text('nav-distance',z?'Jarak $'+fmt(z.distance):'');
  text('nav-reason',z?zoneDirectionLabel(z)+' · '+z.status+' · '+z.position+' · '+z.location+' · '+z.explanation:'');
  $('btn-adp-alarm').hidden=true;
  $('lm-order').hidden=!pos;$('lm-stop').hidden=!pos;
  $('lm-start').hidden=$('lm-links').hidden=true;
  if(pos){
    text('lm-order-title','Posisi lama · '+pos.side);
    text('lm-prices','Entry '+fmt(pos.entry)+' · SL '+fmt(pos.sl)+' · TP1 '+fmt(pos.tp1)+(pos.tp2?' · TP2 '+fmt(pos.tp2):''));
    text('lm-guidance',d.fresh?'Pemantauan posisi yang sudah ada.':'Data tertunda. Periksa posisi di broker.');
  }
  const frames=Object.entries(s.structure).map(([tf,x])=>tf.toUpperCase()+' '+x.label).join(' · ');
  text('lm-structure',frames+'\n'+(s.range?'Range M15 '+band(s.range)+' · EQ '+fmt(s.range.eq):'Range M15 belum terbentuk.')+
    (s.phase.boundary?'\nSwing terlindungi H4 '+fmt(s.phase.boundary):''));
  text('lm-signal',z?z.explanation:'');
  text('map-health',d.fresh?'Candle tertutup · '+(newsNote||'Konteks pasar'):'Menunggu pembaruan data.');
  text('lm-total','Biaya per ons · $'+fmt(tradingCost()));
  return s;
}
