// Observation-only market context. No execution plan or trading gate.
const fmt=n=>Number.isFinite(n)?n.toFixed(2):'—';
const side=d=>d>0?'bullish':d<0?'bearish':'netral';
const touches=(z,b)=>b.h>=z.lo&&b.l<=z.hi;
const inside=(z,p)=>p>=z.lo&&p<=z.hi;
export const observationZoneKey=z=>[z.kind,z.dir,z.formed,z.lo,z.hi].join(':');
const dist=(z,p)=>Math.max(0,z.lo-p,p-z.hi);
// Display an unqualified protected close as a break, not a confirmed MSS.
export const structureEventLabel=e=>e?.type==='MSS'&&e.displacement!==true?'Break protected (MSS belum kuat)':e?.type;

// Native lifecycle timestamps are candle-open for touch/mitigation and a
// candle-close for invalidation. Use only evidence known by the requested
// cutoff; never borrow the status of a later close for an earlier break.
export function closedZoneState(z,at,sec,m5Bars=[],snapshotEnd=at){
  if(!Number.isFinite(z.formed)||z.formed>at)return null;
  const snapshot=at===snapshotEnd;
  if(Number.isFinite(z.invalid)?z.invalid<=at:z.status==='Invalid'&&snapshot)return 'Invalid';
  if(Number.isFinite(z.mitigated)?z.mitigated+sec<=at:z.status==='Termitigasi'&&snapshot)return 'Termitigasi '+(sec===900?'M15':'M5');
  const after=sec===900?m5Bars.filter(b=>b.t>=z.formed&&b.t+300<=at):[];
  if(after.some(b=>z.dir>0?b.l<=z.lo:b.h>=z.hi))return 'Termitigasi M5';
  if((Number.isFinite(z.touch)?z.touch+sec<=at:snapshot&&['Tersentuh','Tested'].includes(z.status))||after.some(b=>touches(z,b)))return 'Tested';
  // A legacy terminal record with no timestamp cannot establish its exact
  // earlier lifecycle. Omit rather than presenting a guessed fresh zone.
  if(!snapshot&&((z.status==='Invalid'&&!Number.isFinite(z.invalid))||
    (z.status==='Termitigasi'&&!Number.isFinite(z.mitigated))||
    (['Tersentuh','Tested'].includes(z.status)&&!Number.isFinite(z.touch))))return 'Belum diketahui';
  return 'Fresh';
}

// Apply the closed lifecycle to shared Mapping display rows without changing
// ReplayFrame zones or the existing Area Potensi priority rules.
export function projectZoneStates(zones,states={}){
  return zones.flatMap(z=>{
    const status=states?.[observationZoneKey(z)];
    return status&&status!=='Fresh'&&status!=='Tested'?[]:[status?{...z,status}:z];
  });
}
export const zoneDirectionLabel=z=>z.kind+' '+(z.dir===1?'Bullish':z.dir===-1?'Bearish':'(arah belum tersedia)');

export function orderBlockEvidenceLabel(z){
  const b=z.obBreak;
  if(!b || b.dir!==z.dir || !Number.isFinite(b.pivotLevel))return 'Detail break belum tersedia.';
  const d=b.descriptive,tf=b.tf||'M15',pivot=b.tier==='major'?'pivot mayor':'pivot internal';
  if(!d)return 'OB dari break '+pivot+' '+tf+' · '+fmt(b.pivotLevel)+'.';
  const impulse=d.displacement===true?' · displacement':d.displacement===false?' · tanpa displacement kuat':' · impuls belum terukur';
  const label=structureEventLabel(d);
  return d.matched?'OB dari '+label+' '+tf+' · '+fmt(d.level)+impulse+'.':
    'OB dari break '+pivot+' '+tf+' · '+fmt(b.pivotLevel)+'. Event struktur terpisah: '+label+' '+fmt(d.level)+impulse+'.';
}

export function observationAreas(frame,m5,price,context,at,sample){
  if(!Number.isFinite(price))return [];
  const range=frame.range;
  return frame.zones.filter(z=>['OB','FVG'].includes(z.kind)&&z.status!=='Termitigasi'&&z.status!=='Invalid'&&z.formed<=at)
    .flatMap(z=>{
      const after=m5.bars.filter(b=>b.t>=z.formed&&b.t+300<=at);
      // Partial M15 lifecycle comes from available closed M5 bars only.
      const lifecycle=closedZoneState(z,at,900,m5.bars);
      if(lifecycle!=='Fresh'&&lifecycle!=='Tested')return [];
      const tap=after.find(b=>touches(z,b));
      const inZone=inside(z,price),distance=dist(z,price);
      const last=after.at(-1);
      const closedTouch=last&&touches(z,last)?last.t+300:null;
      const sampleTouch=sample&&sample.start>=z.formed&&sample.end<=at&&touches(z,sample)?sample.end:null;
      const recentTouch=Math.max(closedTouch||0,sampleTouch||0)||null;
      const touchFrame=sampleTouch&&sampleTouch>Number(closedTouch)?sample.tf:'M5';
      const location=!range||range.broken||z.lo<range.lo||z.hi>range.hi?'Di luar range / range belum aktif':
        z.hi<=range.eq?'Discount':z.lo>=range.eq?'Premium':'Melintasi EQ';
      const alignment=['H4','H1'].map(k=>{
        const c=context.frames[k];
        return k+' '+(c.valid?side(c.dir)+(c.historyEvidence?.directionProvisional?' sementara':''):'data belum valid');
      }).join(' · ');
      const status=lifecycle==='Tested'||tap||inZone?'Tested':'Fresh';
      const historyLimited=!context.frames.M15?.valid||!context.frames.M5?.valid;
      return [{...z,id:observationZoneKey(z),tf:'M15',status,distance,position:inZone?'Di dalam':price>z.hi?'Di atas':'Di bawah',
        touch: z.touch??tap?.t??null,recentTouch,touchFrame,inZone,location,historyLimited,
        explanation:(z.kind==='OB'?orderBlockEvidenceLabel(z):'Celah tiga candle M15.')+' '+alignment+'.'}];
    }).sort((a,b)=>a.distance-b.distance||b.formed-a.formed||a.id.localeCompare(b.id));
}

export function nearbyAreas(areas,limit=5){
  const picked=[...areas.filter(z=>z.inZone),areas.find(z=>z.position==='Di atas'),areas.find(z=>z.position==='Di bawah')].filter(Boolean);
  const chosen=[...new Map([...picked,...areas].map(z=>[z.id,z])).values()].slice(0,Math.max(limit,picked.length));
  return chosen.sort((a,b)=>a.distance-b.distance||b.formed-a.formed);
}

export function buildObservation(frames,context,price,at,fresh,sample){
  const m5=frames.M5;
  const areas=observationAreas(frames.M15,m5,price,context,at,sample);
  const closest=areas[0]||null;
  const inactive=[...frames.M15.zones,...(frames.M15.history||[])].filter(z=>['OB','FVG'].includes(z.kind)&&z.formed<=at&&(z.status==='Invalid'||z.status==='Termitigasi'||m5.bars.some(b=>b.t>=z.formed&&b.t+300<=at&&(z.dir>0?b.l<=z.lo:b.h>=z.hi)))).map(z=>({
    ...z,id:observationZoneKey(z),tf:'M15',status:z.status==='Invalid'?'Invalid':z.status==='Termitigasi'?'Termitigasi M15':'Termitigasi M5'
  })).sort((a,b)=>(b.invalid||b.mitigated||b.formed)-(a.invalid||a.mitigated||a.formed)).slice(0,12);

  const events=[
    ...m5.sweeps.map(p=>({type:'Sweep',dir:p.key==='high'?-1:1,level:p.price,time:p.at+300,from:p.time,close:m5.bars.find(b=>b.t===p.at)?.c})),
    ...(m5.minor?.events||[]).map(e=>({type:e.type,dir:e.dir,level:e.level,time:e.confirmed,close:e.close,displacement:e.displacement,from:e.from}))
  ].filter(e=>e.time<=at).sort((a,b)=>a.time-b.time||a.type.localeCompare(b.type));
  // An intrabar level crossing is explicitly provisional, never a confirmed break.
  const last=m5.bars.at(-1);
  const candidates=fresh&&last?[...m5.pools].filter(p=>p.known<=at&&
    (p.key==='high'?price>p.price&&last.c<=p.price:price<p.price&&last.c>=p.price))
    .sort((a,b)=>Math.abs(price-a.price)-Math.abs(price-b.price)).slice(0,2)
    .map(p=>({type:'Melewati level · candle belum tutup',level:p.price,time:at,dir:p.key==='high'?1:-1})):[];
  const closedEnd=last?last.t+300:null;
  return {at,fresh,areas,nearby:nearbyAreas(areas),inactive,closest,events,candidates,price,closedEnd,observedEnd:Math.max(closedEnd||0,sample?.end||0)||null};
}

export function observationVisit(previous,obs,{reset=false}={}){
  if(reset||previous&&obs.at<previous.at)previous=null;
  if(!obs.fresh)return {visit:previous?{...previous,stale:true}:null,focus:false};
  const current=obs.areas.filter(z=>z.inZone);
  const observedEnd=obs.observedEnd??obs.closedEnd;
  const lastObserved=previous?.lastObserved??previous?.lastClosed??0;
  const recent=previous?obs.areas.filter(z=>z.recentTouch===observedEnd&&observedEnd>lastObserved):[];
  const active=previous?.active?previous:null;
  let visit=previous?{...previous,at:obs.at,stale:false,lastClosed:obs.closedEnd,lastObserved:observedEnd}:{at:obs.at,lastClosed:obs.closedEnd,lastObserved:observedEnd,ids:[],zones:[],events:[],active:false};
  // Once begun, keep a visit through its touched M5 close, even if the quote has already exited.
  const retained=active&&current.some(z=>active.ids.includes(z.id));
  const overlapsActive=active&&current.some(z=>active.zones.some(a=>z.lo<=a.hi&&z.hi>=a.lo));
  const closedAfter=active&&obs.closedEnd>=Math.floor(active.started/300)*300+(active.started%300===0?0:300);
  if(active&&(retained||overlapsActive||!closedAfter)){
    const add=current.filter(z=>active.ids.includes(z.id)||active.zones.some(a=>z.lo<=a.hi&&z.hi>=a.lo));
    visit={...visit,zones:[...active.zones,...add.filter(z=>!active.ids.includes(z.id))],
      ids:[...new Set([...active.ids,...add.map(z=>z.id)])]};
  }else if(active){
    visit={...visit,active:false,ended:obs.at,reason:active.ids.some(k=>obs.areas.some(z=>z.id===k))?'Harga keluar zona':'Zona tidak lagi aktif'};
  }
  const chosen=current.length?current:recent;
  const newTouch=chosen.length&&(!visit?.active)&&(!previous||chosen.some(z=>!previous.ids.includes(z.id))||
    (!previous.active&&(current.length>0||chosen.some(z=>z.recentTouch>lastObserved))));
  let focus=false;
  if(newTouch){
    const seed=chosen[0],zones=chosen.filter(z=>z.lo<=seed.hi&&z.hi>=seed.lo);
    const started=seed.recentTouch===observedEnd&&seed.recentTouch>lastObserved?seed.recentTouch:obs.at;
    visit={at:obs.at,started,lastClosed:obs.closedEnd,lastObserved:observedEnd,active:current.length>0,ids:zones.map(z=>z.id),zones,
      events:[],stale:false,reason:current.length?'Harga memasuki zona':'Candle '+seed.touchFrame+' menyentuh zona · urutan intrabar tidak diketahui'};
    visit.startReason=visit.reason;
    if(!current.length){visit.ended=obs.at;visit.reason='Harga selesai di luar zona';}
    focus=true;
  }
  if(visit?.started){
    const end=visit.ended??obs.at;
    const events=obs.events.filter(e=>e.time>=visit.started&&e.time<=end);
    const combined=[...(visit.events||[]),...events];
    visit.events=[...new Map(combined.map(e=>[[e.type,e.time,e.level,e.dir].join(':'),e])).values()].sort((a,b)=>a.time-b.time);
  }
  return {visit,focus};
}

export function observationLines(obs,visit){
  const lines=[];
  if(!obs?.fresh)lines.push('Data tertunda / histori belum cukup. Tidak ada observasi baru.');
  if(visit?.started){
    lines.push((visit.active?'Observasi M5 aktif':'Observasi selesai')+' · '+visit.zones.map(z=>z.kind+' M15 '+fmt(z.lo)+'–'+fmt(z.hi)).join(' / '));
    const clock=t=>new Date(t*1000).toLocaleTimeString('id-ID',{timeZone:'Asia/Makassar',hour12:false})+' WITA';
    lines.push(clock(visit.started)+' · '+(visit.startReason||visit.reason));
    if(visit.historyLimited)lines.push('Awal observasi Replay menggunakan histori tersedia; reaksi sebelumnya mungkin tidak tercatat.');
    for(const e of visit.events)lines.push(structureEventLabel(e)+' '+side(e.dir)+' · '+fmt(e.level)+(e.type==='Sweep'?' · Wick kembali ke dalam':'')+(e.close!=null?' · Close '+fmt(e.close):'')+
      (e.displacement===true?' · displacement':e.displacement===false?' · tanpa displacement kuat':'')+' · '+new Date(e.time*1000).toLocaleTimeString('id-ID',{timeZone:'Asia/Makassar',hour12:false})+' WITA');
    if(visit.events.some((e,i)=>i>0&&visit.events[i-1].time===e.time))lines.push('Peristiwa pada candle yang sama; urutan intrabar tidak diketahui.');
    if(visit.active&&obs?.fresh)for(const e of obs.candidates)lines.push(e.type+' · '+fmt(e.level));
    if(!visit.events.length)lines.push('Belum ada sweep atau break terkonfirmasi sejak sentuhan.');
    if(visit.ended)lines.push(clock(visit.ended)+' · '+visit.reason);
  }else lines.push('Menunggu harga menyentuh area valid.');
  return lines;
}
