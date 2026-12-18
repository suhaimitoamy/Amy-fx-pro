import {normalizeBars} from './adaptive-playbook-engine.js';
import {analyzeLiquidityMap} from './liquidity-map.js';
import {advancePosition,openPosition,netRR,trailLevel} from './map-execution.js';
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
const key='amyfx.mapping.liquidity.v1';
let store={costs:[.25,.10,0],log:[],position:null,pending:null};
try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved?.costs?.length===3 && saved.costs.every(x=>Number.isFinite(x)&&x>=0) && Array.isArray(saved.log)) store=saved;
}catch{}
let current,redraw,notify,lastSyncedState='';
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
  $('lm-start').onsubmit=e=>{
    e.preventDefault();
    const id=current?.decision.id;
    redraw();
    if(store.position || !current.decision.confirmed || current.decision.id!==id) return;
    const entry=Number($('lm-fill').value),p=current.plan;
    const rr=netRR(entry,p.sl,p.tp1,p.side,p.cost);
    if(rr<1.5-1e-9 || Math.abs(entry-p.entry)>.5*Math.min(p.atr,Math.abs(p.entry-p.sl))){
      text('lm-guidance','Harga broker di luar area entry atau RR net kurang dari 1,5.');return;
    }
    const now=Date.now()/1000;
    store.lastExit=null;
    store.position=openPosition({...p,id,entry,rr},now);
    store.pending=null;
    log(id,'RUNNING',p.side+' '+fmt(entry)+' · SL '+fmt(p.sl),now);
    save();redraw();
  };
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

function drawZones(zones){
  const root=$('lm-zones');
  const key=JSON.stringify(zones);
  if(root.dataset.key===key) return;
  root.dataset.key=key;
  root.replaceChildren();
  for(const z of zones){
    const row=document.createElement('div'),desc=document.createElement('small');
    row.dataset.tone=z.role==='POI'?z.side:z.role;
    row.textContent=(z.role==='REACTION'?'Zona reaksi':z.role==='WATCH'?'Area pantau':'POI '+z.side)+'  '+band(z);
    desc.textContent=z.kind+(z.inOte?' + OTE':'')+' · '+(z.distance?'jarak $'+fmt(z.distance):'di area')+
      (z.role==='REACTION'?' · potensi pullback':'');
    row.append(desc);root.append(row);
  }
}
function renderAnalysis(s,manual,newsNote){
  const {range,signal,decision:d}=s;
  const frames=Object.entries(s.structure);
  const strip=$('map-timeframes');
  const key=frames.map(([,x])=>x.dir).join('/');
  if(strip.dataset.key!==key){
    strip.dataset.key=key;strip.replaceChildren();
    for(const [tf,x] of frames){
      const el=document.createElement('span');
      el.dataset.tone=x.dir>0?'BUY':x.dir<0?'SELL':'WATCH';
      el.textContent=tf.toUpperCase()+' '+(x.dir>0?'↗':x.dir<0?'↘':'→');
      el.title=x.label;strip.append(el);
    }
  }
  text('lm-structure',frames.map(([k,x])=>k.toUpperCase()+' · '+x.label+' · '+(k==='m5'?'minor '+fmt(x.low)+' / '+fmt(x.high):
    'mayor '+fmt(x.majorLow)+' / '+fmt(x.majorHigh))).join('\n')+'\nERL '+band(range)+' · EQ '+fmt(range?.eq)+
    (s.event?'\n'+s.event.type+' M15 '+s.event.side+' '+fmt(s.event.level):''));
  text('lm-ote',s.zones.map(z=>(z.role==='REACTION'?'Reaksi':z.role==='WATCH'?'Pantau':z.side)+' · OTE M15 61,8–78,6%  '+band(s.otes[z.side])).join('\n'));
  text('lm-signal',signal?'MSS '+fmt(signal.level)+' · body '+fmt(signal.impulse.body)+' / ATR '+fmt(signal.impulse.atr)+
    ' · '+Math.round(signal.impulse.ratio*100)+'%'+(signal.swept?' · sweep':''):'Menunggu struktur minor di POI.');
  text('map-checks',Object.entries(d.checks).map(([key,ok])=>(ok?'✓ ':'– ')+key).join('\n'));
  text('map-health',Object.entries(d.tf).map(([k,v])=>k+' '+(v.valid?'✓':v.gap?'terputus':'belum siap')).join(' · '));
  text('map-news',newsNote||'Kalender · '+d.news);
  text('map-pools',[...s.freshPools.above.slice(0,5).reverse(),...s.freshPools.below.slice(0,5)].map(x=>x.name+'   '+fmt(x.price)).join('\n')||'Belum ada level terverifikasi.');
  const z=s.zones.find(z=>z.side===manual);
  text('lm-simulation',manual==='AUTO'?d.scenario+' · '+s.regime.label:manual+' · '+(z?band(z)+' · '+z.kind+
    (z.role==='REACTION'?' · melawan tren':''):'belum ada area')+'. Simulasi saja.');
  text('lm-total','Total $'+fmt(tradingCost())+' per ons · berlaku untuk setup baru dan replay Mapping.');
  text('map-log',store.log.slice(0,30).map(r=>new Date(r.time*1000).toLocaleString('id-ID',{timeZone:'Asia/Makassar'})+
    ' WITA · '+names[r.code]+'\n'+r.detail).join('\n\n')||'Belum ada setup yang dipantau.');
}

export function renderMap(input,manual,newsNote){
  const now=Math.floor(input.nowMs/1000);
  updatePosition(input,now);
  const s=analyzeLiquidityMap({...input,cost:tradingCost(),pending:store.pending});
  const {decision:d,regime:r,executionPlan:ep}=s;
  const pos=store.position;
  const native=globalThis.window?.Android;
  const blocked=!!pos || ['LOCKED','HARD_STOP'].includes(input.dailyGuard);
  native?.syncMappingWatch?.(tradingCost(),blocked);
  const statePayload=JSON.stringify({
    cost:tradingCost(),
    dailyGuard:input.dailyGuard||'OK',
    blocked,
    position:pos||null,
    pendingSetup:store.pending||null
  });
  if(native?.syncMappingState && lastSyncedState!==statePayload){
    lastSyncedState=statePayload;
    native.syncMappingState(statePayload);
  }
  const finished=store.log.find(x=>['MISSED','INVALIDATED'].includes(x.code) && x.uid===d.id+'-'+x.code+'-');
  const consumed=store.log.some(x=>x.uid===d.id+'-RUNNING-');
  if(finished){
    d.confirmed=false;ep.hasSetup=false;s.plan=null;
    d.code=finished.code;d.reason='Tunggu konfirmasi baru.';
  }
  if(consumed || pos){d.confirmed=false;ep.hasSetup=false;s.plan=null;}
  if(!d.confirmed){
    d.checks['Harga entry valid']=false;
    delete ep.entry;delete ep.sl;delete ep.swingTp;delete ep.maxRunnerPrice;
  }
  if(consumed && !pos){d.code='WATCH';d.reason='Tunggu konfirmasi baru.';}
  if(d.fresh && JSON.stringify(store.pending)!==JSON.stringify(s.plan)){
    store.pending=s.plan;save();
  }
  const routed=typeof native?.notifyMappingSetup==='function' && ['WAIT_RETRACEMENT','ENTRY_READY'].includes(d.code);
  if(routed && !blocked && !finished && !consumed)
    native.notifyMappingSetup(JSON.stringify({decision:d,executionPlan:ep,cost:tradingCost()}));
  if(!pos && ['IN_POI','WAIT_MSS','CONFIRMED','WAIT_RETRACEMENT','ENTRY_READY','INVALIDATED','MISSED'].includes(d.code))
    log(d.id,d.code,(ep.side||'')+' · '+d.reason,now,!routed && ['IN_POI','WAIT_RETRACEMENT','ENTRY_READY'].includes(d.code));
  current=s;
  s.position=pos;
  const exit=!pos && !s.plan && d.fresh && store.lastExit?.time>=d.tf.M5.end &&
    now-store.lastExit.time<300 ? store.lastExit:null;
  const code=pos?.status||exit?.code||d.code;
  text('cockpit-session-pill',s.killzone.shortLabel);
  text('lm-bias',r.label+(s.range && Number.isFinite(r.drPct)?' · '+r.drZone+' '+Math.round(r.drPct)+'%':''));
  $('lm-bias').dataset.tone=s.bias;
  text('lm-status',names[code]);
  $('lm-status').dataset.tone=pos?.side||(d.confirmed?ep.side:'WAIT');
  const from=s.signal?.swept?'Sweep M5':s.event?s.event.type+' M15 '+fmt(s.event.level):'';
  text('map-story',exit?exit.side+' · '+names[exit.code]+' di '+fmt(exit.price)+'. Pemantauan selesai.':[from,d.scenario].filter(Boolean).join(' · ')+'. '+(pos?(d.fresh?'Pantau posisi di broker.':'Data tertunda. Periksa broker.'):d.reason));
  drawZones(s.zones);
  const target=pos?.partialAt?pos.second+' '+fmt(pos.tp2):pos?pos.first+' '+fmt(pos.tp1):
    s.dol?s.dol.name+' '+fmt(s.dol.price):'—';
  text('lm-levels','EQ '+fmt(s.range?.eq)+' · DOL '+target);
  text('map-invalid',pos?'':s.plan?'Invalidasi '+fmt(s.plan.sl):s.poi?'POI batal jika terisi penuh di '+fmt(d.invalidation):'');
  $('btn-adp-alarm').hidden=!Number.isFinite(ep.alarm)||!!pos||!!finished||consumed;
  const p=pos||(d.confirmed?s.plan:null);
  if($('lm-fill').dataset.setup!==d.id){
    $('lm-fill').dataset.setup=d.id;
    $('lm-fill').value='';
  }
  $('lm-order').hidden=!p;
  if(!p){
    text('lm-guidance','');text('lm-prices','');text('lm-order-title','');
  }
  $('lm-stop').hidden=!pos;
  $('lm-start').hidden=$('lm-links').hidden=!!pos;
  if(p){
    text('lm-order-title',p.side+' · '+(p.method==='DIRECT'?'Close M5':p.method)+' · '+fmt(p.rr)+'R net');
    text('lm-prices','Entry '+fmt(pos?p.entry:p.fillPrice)+'   SL '+fmt(p.sl)+'\nTP1 '+fmt(p.tp1)+' · '+p.first+
      (p.tp2?'\nTP2 '+fmt(p.tp2)+' · '+p.second:''));
    text('lm-guidance',p.partialAt?'TP1 tercapai. Tutup 50% dan geser SL ke '+fmt(p.sl)+'. Sisa 50% mengikuti struktur M5.':
      p.tp2?'Di TP1 tutup 50%, geser SL ke BE + biaya. Trailing setelah BOS M5.':'Di TP1 tutup 100%.');
    if(!pos) $('lm-fill').placeholder=fmt(p.fillPrice);
  }
  renderAnalysis(s,manual,newsNote);
  return s;
}
