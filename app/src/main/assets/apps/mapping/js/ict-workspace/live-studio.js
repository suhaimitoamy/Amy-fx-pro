import {anchoredViewport} from './chart-view.js';
import {observationVisit,zoneDirectionLabel,orderBlockEvidenceLabel,structureEventLabel,projectZoneStates} from './market-observation.js';
import {LiveFrames,paintStructure,zoneKey,side,price,edgeName} from './live-structure.js';
import {resolveSyncedProfileAccount} from './lot-calculator.js';
import {isGoldMarketOpen} from './ict-presentation.js';

const id=k=>document.getElementById(k);
const paths={
  pencil:'M4 16 17 3l4 4-13 13-5 1zM14 6l4 4M13 21h8',
  grab:'M9 5h.1M15 5h.1M9 12h.1M15 12h.1M9 19h.1M15 19h.1',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  trash:'M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3M10 10v7M14 10v7',
  more:'M4 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0m7 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0m7 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
  eye:'M2 12Q12-2 22 12 12 26 2 12M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  magnet:'M4 4h5v10a3 3 0 0 0 6 0V4h5v10a8 8 0 0 1-16 0ZM4 9h5M15 9h5',
  star:'m12 2 3 6.6 7 .9-5.2 5 1.3 7L12 18l-6.1 3.5 1.3-7-5.2-5 7-.9Z',
  undo:'M9 5 3 11l6 6M4 11h10q7 0 7 8',
  redo:'m15 5 6 6-6 6m5-6H10q-7 0-7 8',
  close:'m6 6 12 12M6 18 18 6',follow:'M4 12h15m-6-6 6 6-6 6M21 5v14',
  map:'m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
  down:'m6 9 6 6 6-6',next:'m9 6 6 6-6 6',
  layers:'m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
  expand:'M3 10V3h7M14 21h7v-7M3 3l7 7m11 11-7-7',shrink:'M10 3v7H3m11 11v-7h7M3 3l7 7m11 11-7-7',
  alarm:'M4 17h16l-2-4V9a6 6 0 1 0-12 0v4zM10 20q2 2 4 0',
  assistant:'M3 4h18v13H9l-6 4zM8 9h8m-8 4h5',
  tree:'M4 4v13h5M4 7h5m3-3h8v6h-8zm0 10h8v6h-8z'
};
const svg=(name,path)=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path||paths[name]||paths.pencil}"/></svg>`;
const button=(k,label,content=label)=>`<button type="button" data-r="${k}" aria-label="${label}">${content}</button>`;
const icon=(k,label,key=k)=>button(k,label,svg(key));
const titles={map:'Mapping Live',draw:'Alat gambar',editor:'Properti objek',tree:'Daftar objek',tf:'Timeframe',layers:'Layer chart',more:'Lainnya'};
const times={H4:'4j',H1:'1j',M15:'15m',M5:'5m'};
const localTime=t=>new Date(t*1000).toLocaleString('id-ID',{timeZone:'Asia/Makassar',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})+' WITA';
const row=(name,value)=>`<div class="lv-row"><span>${name}</span><strong>${value}</strong></div>`;
const pill=(dir,label)=>`<span class="lv-tone" data-dir="${dir}">${label}</span>`;
const band=z=>price(z.lo)+' – '+price(z.hi);

const localBreakLabel=e=>e.scope==='swing'?'Break swing minor':'Break '+(e.dir>0?'high':'low')+' candle lokal';
const localImpulseLabel=e=>e.displacement===true?'displacement':e.displacement===false?'tanpa displacement kuat':'impuls belum terukur';
const zoneText=z=>z.kind+' '+side(z.dir)+' '+band(z)+' ('+z.status+'; terbentuk '+localTime(z.formed)+')';
export function localBreakText(tf,context,fresh,summary=false){
  if(!context?.local||!context.valid)return '';
  const swing=context.local.swing,candle=context.local.candle;
  const events=[swing,candle].filter(e=>e&&(summary?e.recent:e.scope==='swing'||e.recent));
  return events.map(e=>{
    const confirmedMss=context.event?.type==='MSS'&&context.event.displacement===true&&context.event.confirmed===e.confirmed&&context.event.level===e.level;
    const scope=e.scope==='candle'?' · belum swing/MSS':confirmedMss?' · sesuai MSS struktural':' · belum konfirmasi MSS';
    const returned=e.closedBackAt?' · close kembali melewati level '+price(e.closedBackPrice)+' ('+localTime(e.closedBackAt)+')':'';
    const parentTf=tf==='M5'?'M15':tf==='M15'?'H1':null;
    const opposing=[e.counterMajorNow?'struktur mayor '+tf:'',e.counterParentNow&&parentTf?'arah '+parentTf:'',e.counterGuardNow?'arah internal '+tf:''].filter(Boolean);
    const counter=opposing.length?' · '+(fresh?'kini':'pada data terakhir')+' berlawanan dengan '+opposing.join(' dan '):'';
    // Historical area and current area use distinct time cutoffs and labels.
    const historical=e.watchAtBreak?' · Area saat break (histori tersedia): '+zoneText(e.watchAtBreak):'';
    const same=e.watchNow&&e.watchAtBreak&&e.watchNow.formed===e.watchAtBreak.formed&&e.watchNow.lo===e.watchAtBreak.lo&&e.watchNow.hi===e.watchAtBreak.hi&&e.watchNow.kind===e.watchAtBreak.kind;
    const eventState=fresh&&e.eventZoneNow&&e.eventZoneNow.status!==e.watchAtBreak?.status?' · Area saat break kini '+e.eventZoneNow.status:'';
    const current=fresh&&e.watchNow?' · Area sekarang (pantau saja): '+(same?'zona sama · '+e.watchNow.status:zoneText(e.watchNow))+(e.watchRangeNow?'; '+e.watchRangeNow:''):'';
    const cross=tf==='M15'&&!e.crossM5Available?' · M5 belum diperiksa':'';
    return (fresh?'':'Referensi candle · ')+tf+': '+localBreakLabel(e)+' '+side(e.dir)+' '+price(e.level)+' · '+localTime(e.confirmed)+
      ' · '+localImpulseLabel(e)+scope+returned+counter+historical+eventState+current+cross+'. Bukan sinyal entry.';
  }).join(' ');
}

// UI-only gate: keep the observation history independent of automatic navigation.
export function autoM5Transition(previous,obs,{tickAt,livePrice,nowMs,visible=true,marketOpen=true}={}){
  if(!visible||!marketOpen||!obs?.fresh||!Number.isFinite(obs.at)||
    !Number.isFinite(obs.price)||!Number.isFinite(livePrice)||livePrice<=0||
    !Number.isFinite(tickAt)||!Number.isFinite(nowMs)||tickAt>nowMs+5000||nowMs-tickAt>=90000)
    return {baseline:null,focus:false};
  // quote() can run before dashboard-v2 publishes its next observation. Wait
  // for the matching snapshot; don't turn a render timestamp into a new tick.
  if(obs.price!==livePrice)return {baseline:previous,focus:false};
  const zones=obs.areas||[];
  const inside=zones.filter(z=>z.inZone).map(z=>z.id);
  const baseline={at:obs.at,tickAt,price:obs.price,inside,ids:zones.map(z=>z.id)};
  const focus=!!previous&&nowMs-previous.tickAt<90000&&baseline.at>=previous.at&&tickAt>previous.tickAt&&
    baseline.price!==previous.price&&previous.inside.length===0&&inside.some(id=>previous.ids.includes(id));
  return {baseline,focus};
}

export function groupDisplayZones(zones,quote,selected){
  const all=Array.isArray(zones)?zones:[];
  const active=all.filter(z=>z.status!=='Termitigasi');
  const inside=[],above=[],below=[],unknown=[];
  for(const z of active){
    if(!Number.isFinite(quote)||!Number.isFinite(z.lo)||!Number.isFinite(z.hi))unknown.push(z);
    else if(quote>=z.lo&&quote<=z.hi)inside.push(z);
    else if(z.lo>quote)above.push(z);else below.push(z);
  }
  const nearest=(rows,distance)=>rows.slice().sort((a,b)=>distance(a)-distance(b))[0];
  const visible=[nearest(inside,z=>Math.abs((z.lo+z.hi)/2-quote)),nearest(above,z=>z.lo-quote),nearest(below,z=>quote-z.hi),unknown[0]].filter(Boolean);
  const picked=all.find(z=>zoneKey(z)===selected);
  if(picked&&!visible.includes(picked))visible.push(picked);
  const other=all.filter(z=>!visible.includes(z));
  return {visible,other,overlap:inside.filter(z=>other.includes(z)).length};
}

function contextLabel(tf,c,fresh=true){
  if(!c?.valid)return tf+' Belum valid';
  const direction=c.dir===0?'Netral':side(c.dir);
  const provisional=fresh&&c.historyEvidence?.directionProvisional?' · sementara':'';
  if(c.sequenceConflict)return tf+' Break '+direction+' · swing berbeda'+provisional;
  if(c.guardMissing)return tf+' Arah '+direction+' · guard belum ada'+provisional;
  return tf+' '+(c.correction?'Koreksi ':'')+direction+provisional;
}

// Presentation only: never mutate zone lifecycle, closest area or observations.
export function rankObservationAreas(obs,context,range,decision){
  const frames=context?.frames||{},h4=frames.H4,h1=frames.H1,m15=frames.M15;
  const validRange=!!(range&&!range.broken&&Number.isFinite(range.lo)&&Number.isFinite(range.hi)&&Number.isFinite(range.eq)&&range.lo<range.eq&&range.eq<range.hi);
  const direction=h4?.dir===h1?.dir&&(h4?.dir===1||h4?.dir===-1)?h4.dir:0;
  const structurallyValid=f=>f?.valid&&!f.sequenceConflict&&!f.guardMissing;
  const confirmed=f=>structurallyValid(f)&&!f.historyEvidence?.directionProvisional&&!['gap','limited'].includes(f.historyEvidence?.status);
  const shortHistory=f=>f?.historyEvidence?.status==='limited'&&f.historyEvidence.directionProvisional===true&&
    Number.isInteger(f.historyEvidence.consecutiveClosedCount)&&f.historyEvidence.consecutiveClosedCount>=168&&f.historyEvidence.consecutiveClosedCount<720;
  const provisionalHistory=[h4,h1].some(f=>f?.historyEvidence?.directionProvisional||f?.historyEvidence?.status==='limited');
  const temporaryContext=!!(direction&&shortHistory(h4)&&shortHistory(h1)&&
    h4.historyEvidence.consecutiveClosedCount===h1.historyEvidence.consecutiveClosedCount&&
    [h4,h1].every(f=>structurallyValid(f)&&Number.isFinite(f.guard)));
  // A shorter but continuous H1 history may support observation only, not a confirmed HTF direction.
  const reason=obs?.fresh!==true||decision?.fresh!==true||['CLOSED','DATA_INVALID'].includes(decision?.code)?'Data tertunda atau pasar tutup':
    !h4?.valid||!h1?.valid||!m15?.valid||frames.M5?.valid===false||(provisionalHistory&&frames.M5?.valid!==true)?'Data timeframe belum valid':
    [h4,h1].some(f=>f.historyEvidence?.status==='gap')?'Histori H1 terputus':!direction?'Arah H4/H1 belum selaras':
    !structurallyValid(h4)||!structurallyValid(h1)||(provisionalHistory&&![h4,h1].every(f=>Number.isFinite(f.guard)))?'Swing H4/H1 atau protected swing belum valid':
    (!confirmed(h4)||!confirmed(h1))&&!temporaryContext?'Histori H1 belum cukup atau bukti belum konsisten':!validRange?'Range M15 belum valid':
    !confirmed(m15)||m15.dir!==direction||(temporaryContext&&!Number.isFinite(m15.guard))?'Struktur M15 belum selaras atau protected swing belum valid':
    !Number.isFinite(obs.price)||obs.price<range.lo||obs.price>range.hi?'Harga berada di luar range M15':'';
  const items=(obs?.areas||[]).filter(z=>z.status!=='Invalid'&&z.status!=='Termitigasi');
  const byId=new Map();
  for(const z of items){
    const inside=validRange&&Number.isFinite(z.lo)&&Number.isFinite(z.hi)&&z.lo<z.hi&&z.lo>=range.lo&&z.hi<=range.hi;
    const location=inside?(z.hi<=range.eq?'Discount':z.lo>=range.eq?'Premium':'Melintasi EQ'): 'Di luar range / belum diketahui';
    const aligned=inside&&z.dir===direction&&(direction===1?location==='Discount':location==='Premium');
    const proof=z.kind!=='OB'||!!z.obBreak?.descriptive?.matched;
    const temporaryZone=temporaryContext&&['OB','FVG'].includes(z.kind)&&['Fresh','Tested'].includes(z.status)&&
      Number.isFinite(obs.at)&&Number.isFinite(z.formed)&&z.formed<=obs.at;
    const category=!reason&&aligned&&proof?temporaryContext?(temporaryZone?'provisional':'secondary'):'priority':inside&&location!=='Melintasi EQ'?'secondary':'other';
    const detail=category==='priority'?'Searah konteks dan lokasi range':category==='provisional'?'Searah konteks sementara dan lokasi range. Pantau saja; histori H1 belum penuh.':!inside?'Di luar range atau range belum tersedia':location==='Melintasi EQ'?'Melintasi EQ':reason||(!aligned?'Arah atau lokasi tidak selaras':!proof?'Bukti break OB terbatas':'Bukti zona belum cukup');
    byId.set(z.id,{category,detail,location});
  }
  const prioritized=category=>items.filter(z=>byId.get(z.id)?.category===category).sort((a,b)=>Number(b.status==='Fresh')-Number(a.status==='Fresh')||(a.distance??Infinity)-(b.distance??Infinity)||b.formed-a.formed||a.id.localeCompare(b.id));
  const primary=prioritized('priority'),candidates=prioritized('provisional'),provisional=candidates.slice(0,1);
  for(const z of candidates.slice(1))byId.set(z.id,{...byId.get(z.id),category:'secondary',detail:'Searah konteks sementara; ada area pengamatan yang lebih diprioritaskan.'});
  return {primary,provisional,byId,reason:reason||(!primary.length&&!provisional.length?'Belum ada zona yang memenuhi konteks':'')};
}

// Display grouping uses only the observation snapshot, never changes the assessed zones.
export function groupObservationZones(obs,ranking){
  const quote=obs?.price,validPrice=Number.isFinite(quote);
  const ranked=ranking?.primary?.length?ranking.primary:ranking?.provisional||[];
  const priority=ranked.filter(z=>!z.inZone).slice(0,1);
  const items=[...new Map([...(obs?.nearby||[]),...(obs?.areas||[]).filter(z=>z.inZone),...priority].map(z=>[z.id,z])).values()].filter(z=>!priority.some(p=>p.id===z.id));
  const above=[],below=[],inside=[],unknown=[];
  for(const z of items){
    if(!validPrice||!Number.isFinite(z.lo)||!Number.isFinite(z.hi)||z.lo>z.hi)unknown.push(z);
    else if(z.lo>quote)above.push(z);
    else if(z.hi<quote)below.push(z);
    else inside.push(z);
  }
  above.sort((a,b)=>a.lo-b.lo);below.sort((a,b)=>b.hi-a.hi);
  return {priority,above:above.slice(0,1),inside,below:below.slice(0,1),other:[...above.slice(1),...below.slice(1),...unknown].sort((a,b)=>(a.distance??Infinity)-(b.distance??Infinity))};
}

// Keep interactive nodes mounted while rapidly changing quote data is rendered.
export function createAreaChecksRenderer(el,focusM5,autoControl){
  const doc=el.ownerDocument;
  const make=(cls='',tag='div')=>{const e=doc.createElement(tag);e.className=cls;return e;};
  const setText=(e,text)=>{if(e.textContent!==text)e.textContent=text;};
  const heading=make('lv-area-context'),stale=make('lv-area-warning'),limited=make('lv-note'),limitedM5=make('lv-note');
  const narrativeRows=['direction','range','priority','m15','m5'].map(name=>make('lv-area-context-row lv-area-context-'+name));
  heading.append(...narrativeRows);
  const setNarrative=rows=>narrativeRows.forEach((el,i)=>{const value=rows[i]||'';el.hidden=!value;setText(el,value);});
  const proof=make('lv-area-disclosure','details'),proofTitle=make('','summary'),proofText=make('lv-note');
  setText(proofTitle,'Bukti range M5');proof.append(proofTitle,proofText);
  const nearby=make('lv-area-map');
  const group=(name,title)=>{
    const section=make('lv-area-group'),label=make('lv-area-label'),list=make('lv-area-list'),none=make('lv-area-none');
    setText(label,title);setText(none,'Tidak ada zona di sisi ini');section.dataset.side=name;section.append(label,list,none);return {section,list,none};
  };
  const priority=group('priority','Prioritas pengamatan'),above=group('above','Zona di atas'),inside=group('inside','Harga di dalam zona'),below=group('below','Zona di bawah');
  const quote=make('lv-area-price'),quoteLabel=make(''),quoteValue=make('','strong');quote.append(quoteLabel,quoteValue);
  const other=make('lv-area-disclosure','details'),otherTitle=make('','summary'),otherList=make('lv-area-list');
  other.append(otherTitle,otherList);
  const empty=make('lv-note');
  nearby.append(priority.section,above.section,quote,inside.section,below.section,empty,other);
  const m5=make('lv-area-m5','button');m5.type='button';setText(m5,'Lihat M5');m5.onclick=()=>{focusM5();release(0);};
  const status=make('lv-area-check-status');
  const controls=make('lv-area-controls');
  if(autoControl)controls.append(autoControl);
  controls.append(m5,status);
  el.hidden=true;el.append(heading,stale,limited,limitedM5,proof,nearby,controls);
  const zoneNodes=new Map();
  function newZone(z){
    const card=make('lv-area-card','details'),s=make('lv-area-card-summary','summary');
    const kind=make('lv-area-kind','strong'),range=make('lv-area-range','strong'),state=make('lv-area-status'),distance=make('lv-area-distance','strong'),details=make('lv-area-explanation');
    s.append(kind,range,state,distance);card.append(s,details);card.dataset.areaKey=z.id;return card;
  }
  function syncZones(obs,ranking){
    const grouped=groupObservationZones(obs,ranking);
    const used=new Set(),focus=doc.activeElement;
    for(const [key,container] of [['priority',priority.list],['above',above.list],['inside',inside.list],['below',below.list],['other',otherList]]){
      let index=0;
      for(const z of grouped[key]){
        used.add(z.id);
        let card=zoneNodes.get(z.id);
        if(!card){card=newZone(z);zoneNodes.set(z.id,card);}
        const [s,details]=card.children;
        const [kind,range,state,distance]=s.children;
        const position=!Number.isFinite(obs.price)||!Number.isFinite(z.lo)||!Number.isFinite(z.hi)||z.lo>z.hi?'Posisi belum diketahui':z.lo>obs.price?'Di atas harga':z.hi<obs.price?'Di bawah harga':'Di dalam zona';
        setText(kind,zoneDirectionLabel(z));setText(range,band(z));
        const ranked=ranking?.byId.get(z.id);
        setText(state,z.status+(ranked?' · '+(obs.fresh?({priority:'Prioritas',provisional:'Prioritas sementara',secondary:'Sekunder',other:'Lainnya'}[ranked.category]):'Referensi'):'')+(['other','priority'].includes(key)?' · '+position:''));
        setText(distance,Number.isFinite(obs.price)&&Number.isFinite(z.lo)&&Number.isFinite(z.hi)&&z.lo<=z.hi?'$'+price(Math.max(0,z.lo-obs.price,obs.price-z.hi)):'—');
        setText(details,[ranked?.location||z.location,ranked?.detail,z.kind==='OB'?orderBlockEvidenceLabel(z):'Celah tiga candle M15.'].filter(Boolean).join(' · '));
        if(key==='other'&&card.open&&card.parentNode!==container)other.open=true;
        const before=container.children[index++]||null;
        if(card!==before)container.insertBefore(card,before);
      }
    }
    for(const [key,card] of zoneNodes)if(!used.has(key)){card.remove();zoneNodes.delete(key);}
    if(focus?.isConnected&&doc.activeElement!==focus)focus.focus?.({preventScroll:true});
    for(const [key,g] of [['above',above],['inside',inside],['below',below]]){
      g.section.hidden=key==='inside'?!grouped[key].length:!Number.isFinite(obs.price)||!used.size;
      g.none.hidden=!!grouped[key].length;
      const primaryOnSide=grouped.priority.some(z=>key==='above'?z.lo>obs.price:key==='below'?z.hi<obs.price:false);
      setText(g.none,primaryOnSide?'Lihat zona prioritas di sisi ini':'Tidak ada zona di sisi ini');
    }
    priority.section.hidden=!grouped.priority.length;priority.none.hidden=true;setText(priority.section.children[0],ranking?.primary.length?'Prioritas pengamatan':'Prioritas sementara · histori H1 terbatas');
    setText(inside.section.children[0],obs.fresh?'Harga di dalam zona':'Harga referensi di dalam zona');
    other.hidden=!grouped.other.length;
    setText(otherTitle,grouped.other.length+' area lainnya'+(!Number.isFinite(obs.price)?' · posisi belum diketahui':''));
    empty.hidden=!!used.size;setText(empty,'Belum ada area OB/FVG tersedia.');
  }
  let pressing=false,pending=null,releaseTimer;
  function warning(obs,context,decision,rangeEvidence){
    stale.hidden=!!obs?.fresh;
    setText(stale,decision?.code==='CLOSED'?'Pasar tutup · area hanya referensi.':'Data tertunda · area hanya referensi, bukan observasi aktif.');
    const m15=context?.frames?.M15,m5ctx=context?.frames?.M5;
    const unknownLimited=obs?.nearby?.some(z=>z.historyLimited)&&!m15&&!m5ctx;
    const ht=context?.frames?.H4?.historyEvidence;
    const qualified=obs?.fresh&&ht?.directionProvisional&&context?.frames?.H4?.valid&&context?.frames?.H1?.valid;
    const notes=[ht?(qualified?'Arah H4/H1 sementara · ':'')+ht.label:'',m15?.valid===false?'M15 belum valid'+(m15.reason?' · '+m15.reason:''):unknownLimited?'Histori awal terbatas':''].filter(Boolean);
    limited.hidden=!notes.length;setText(limited,notes.join(' · '));
    limitedM5.hidden=!(rangeEvidence?.historyLimited||m5ctx?.valid===false);
    setText(limitedM5,[rangeEvidence?.historyLimited?'Histori awal M5 terbatas':'',m5ctx?.valid===false?'M5 belum valid'+(m5ctx.reason?' · '+m5ctx.reason:''):''].filter(Boolean).join(' · '));
  }
  function contextNarrative(obs,context,range,ranking){
    if(!obs?.fresh||ranking.reason==='Data tertunda atau pasar tutup')return ['','','Belum ada prioritas pengamatan. Harga dan zona hanya referensi.'];
    const h4=context?.frames?.H4,h1=context?.frames?.H1;
    const name=f=>!f?.valid?'belum valid':f.dir===0?'Netral':side(f.dir);
    const base='H4 '+name(h4)+(h4?.historyEvidence?.directionProvisional?' sementara':'')+'; H1 '+name(h1)+(h1?.historyEvidence?.directionProvisional?' sementara':'')+'.';
    const position=!range||range.broken||!Number.isFinite(range.eq)||!Number.isFinite(obs.price)?'Range M15 belum aktif.':
      obs.price<range.lo||obs.price>range.hi?'Harga di luar range M15.':obs.price<range.eq?'Harga di Discount M15.':obs.price>range.eq?'Harga di Premium M15.':'Harga di EQ M15.';
    const priorityText=ranking.primary.length?'Prioritas pengamatan mengikuti arah dan lokasi range.':ranking.provisional.length?'Prioritas sementara mengikuti arah dan lokasi range. '+h1.historyEvidence.consecutiveClosedCount+'/720 candle H1 beruntun. Pantau saja, bukan sinyal entry.':'Belum ada prioritas: '+ranking.reason+'.';
    return [base,position,priorityText,...['M15','M5'].map(tf=>localBreakText(tf,context?.frames?.[tf],true,true))];
  }
  function draw(obs,lines,rangeEvidence,context,decision,visit,range){
    el.hidden=!obs&&!autoControl;
    if(!obs){
      for(const panel of [heading,stale,limited,limitedM5,proof,nearby,m5])panel.hidden=true;
      setText(status,'Menunggu data');return;
    }
    heading.hidden=nearby.hidden=m5.hidden=false;
    warning(obs,context,decision,rangeEvidence);
    const ranking=rankObservationAreas(obs,context,range,decision);
    setNarrative(contextNarrative(obs,context,range,ranking));
    proof.hidden=!rangeEvidence;setText(proofText,rangeEvidence?.label||'');
    setText(quoteLabel,obs.fresh?'Harga sekarang':'Harga referensi');setText(quoteValue,price(obs.price));
    syncZones(obs,ranking);
    const label=!obs.fresh?'Observasi M5 tertunda':visit?.active?'Observasi M5 aktif':visit?.started?'Observasi M5 selesai':'Menunggu sentuhan';
    const last=visit?.active&&obs.fresh?visit.events?.at(-1):null;
    const simultaneous=last&&visit.events.filter(e=>e.time===last.time).length>1;
    setText(status,label+(last?(simultaneous?' · Beberapa reaksi pada satu candle':' · '+structureEventLabel(last)+' '+side(last.dir)+' '+price(last.level)) :''));
  }
  // Preserve the pointer target for disclosure controls and M5 as live quotes update.
  el.addEventListener('pointerdown',()=>{clearTimeout(releaseTimer);pressing=true;});
  m5.addEventListener('pointerdown',()=>{clearTimeout(releaseTimer);pressing=true;});
  const release=(delay)=>{
    if(!pressing)return;
    clearTimeout(releaseTimer);
    releaseTimer=setTimeout(()=>{pressing=false;if(pending){const args=pending;pending=null;draw(...args);}},delay);
  };
  doc.addEventListener('pointerup',()=>release(350),true);
  doc.addEventListener('pointercancel',()=>release(0),true);
  doc.defaultView?.addEventListener('blur',()=>release(0));
  return (obs,lines,rangeEvidence,context,decision,visit,range)=>{
    const ranking=rankObservationAreas(obs,context,range,decision);
    if(!obs||!obs.fresh||decision?.fresh===false){
      warning(obs,context,decision,rangeEvidence);el.hidden=!obs&&!autoControl;setText(quoteLabel,'Harga referensi');setText(status,'Observasi M5 tertunda');setText(inside.section.children[0],'Harga referensi di dalam zona');
    }
    if(pressing){
      // Remove unsafe stale claims now, without moving the pointer target.
      setNarrative(contextNarrative(obs,context,range,ranking));
      const held=[...priority.list.children].map(card=>ranking.byId.get(card.dataset.areaKey)?.category);
      setText(priority.section.children[0],held.includes('priority')?'Prioritas pengamatan':held.includes('provisional')?'Prioritas sementara · histori H1 terbatas':'Zona referensi');
      if(!held.some(k=>k==='priority'||k==='provisional'))for(const g of [above,below]){
        if(g.none.textContent==='Lihat zona prioritas di sisi ini')setText(g.none,'Lihat zona referensi di sisi ini');
      }
      for(const [key,card] of zoneNodes){
        const state=card.children[0].children[2],detail=card.children[1];
        const rank=ranking.byId.get(key),zone=obs?.areas?.find(z=>z.id===key);
        const label=!obs?.fresh||decision?.fresh!==true||!rank?'Referensi':({priority:'Prioritas',provisional:'Prioritas sementara',secondary:'Sekunder',other:'Lainnya'}[rank.category]);
        setText(state,state.textContent.replace(/ · (Prioritas sementara|Prioritas|Sekunder|Lainnya|Referensi)/,' · '+label));
        setText(detail,[rank?.location||zone?.location,ranking.reason||rank?.detail||'Zona tidak lagi aktif',zone?.kind==='OB'?orderBlockEvidenceLabel(zone):zone?'Celah tiga candle M15.':''].filter(Boolean).join(' · '));
      }
    }
    if(pressing){pending=[obs,lines,rangeEvidence,context,decision,visit,range];return;}
    draw(obs,lines,rangeEvidence,context,decision,visit,range);
  };
}

export function describe(v,selected,quote,openDetails=new Set()){
  if(!v || !Number.isFinite(v.end))return '<p>Menunggu candle tertutup untuk timeframe ini.</p>';
  const {tf,dir,range:r,event:e,pct}=v;
  const area=pct==null?'':pct>100?'Di atas range':pct<0?'Di bawah range':pct>50?'Premium':pct<50?'Discount':'Equilibrium';
  const s=window.AmyAdaptivePlaybook;
  const c=v.context;
  const context=s?.context;
  const detailed=(key,label,content)=>`<details id="${key}" class="lv-area-disclosure" ${openDetails.has(key)?'open':''}><summary>${label}</summary>${content}</details>`;
  let html=`<div class="lv-intro lv-structure-intro">
    <div>${pill(c.displayDir??dir,c.directionText||side(dir))}<span>${c.phase}</span></div><small>${c.detail}</small>
    ${context?`<small class="lv-structure-context">${contextLabel('H4',context.frames?.H4,s?.decision?.fresh!==false)} · ${contextLabel('H1',context.frames?.H1,s?.decision?.fresh!==false)}</small>`:''}</div>`;
  if(context?.frames?.H4?.historyEvidence){
    const qualified=s?.decision?.fresh!==false&&context.frames.H4.historyEvidence.directionProvisional&&context.frames.H4.valid&&context.frames.H1?.valid;
    html+=`<small class="lv-note">${qualified?'Arah H4/H1 sementara · ':''}${context.frames.H4.historyEvidence.label}</small>`;
  }
  if(!c.valid||s?.decision?.fresh===false)html+=`<div class="lv-area-warning">${s?.decision?.code==='CLOSED'?'Pasar tutup · struktur referensi.':'Data belum valid / tertunda · '+c.reason}</div>`;
  if(c.correction&&tf==='M15'&&Number.isFinite(context?.frames?.H1?.guard))html+=row('Batas H1',price(context.frames.H1.guard));
  const lower=['M15','M5'].includes(tf);
  const eventType=structureEventLabel(e);
  if(lower&&c.majorStructure){
    const major=c.majorStructure;
    html+=row('Arah struktur mayor',major.dir?side(major.dir):'Belum terbentuk');
    if(Number.isFinite(major.guard))html+=row(major.dir>0?'Protected Low mayor':'Protected High mayor',price(major.guard));
  }
  if(e)html+=row((lower?'Internal · ':'')+eventType+' · '+c.impulse,price(e.level)+(Number.isFinite(e.confirmed)?' · '+localTime(e.confirmed):''));
  if(Number.isFinite(v.guard))html+=row((dir>0?'Protected Low':'Protected High')+(lower?' internal':''),price(v.guard));
  if(v.cisd&&v.cisd.tf===tf){
    const x=v.cisd,ref=x.referenceOnly||s?.decision?.fresh!==true;
    html+=row('CISD '+side(x.dir)+(ref?' · referensi':''),price(x.level)+' · '+localTime(x.confirmed));
    html+='<p class="lv-note">Open acuan '+price(x.level)+' ('+localTime(x.from)+'); close '+price(x.close)+'. Pergantian delivery, bukan MSS atau sinyal entry.</p>';
  }
  const local=localBreakText(tf,c,c.valid&&s?.decision?.fresh!==false);
  if(lower&&local)html+='<p class="lv-note">'+local+'</p>';
  if(c.candidates.length)html+=row('Kandidat',c.candidates.map(p=>p.kind+' '+price(p.price)).join(' · '));
  if(c.ote)html+=row('OTE range '+tf,c.ote.map(price).join(' – '));
  if(c.rangeEvidence?.historyLimited)html+=`<small class="lv-note">Histori awal ${tf} terbatas</small>`;
  if(!r || r.broken)html+=`<p class="lv-wait">${r?'Range ditembus · tunggu swing baru':'Range belum terbentuk · tunggu swing baru'}</p>`;
  else {
    html+=`<h3>${c.rangeEvidence?.status==='provisional'?'Range sementara':'Range terkunci'} · ${tf}</h3>`+row('ERL · '+edgeName(r.high),price(r.hi))+
      `<div class="lv-meter"><i style="left:${Math.max(0,Math.min(100,pct))}%"></i></div>`+
      row(area+' · '+pct.toFixed(0)+'%','EQ '+price(r.eq))+row('ERL · '+edgeName(r.low),price(r.lo));
    if(v.dol&&c.valid&&s?.decision?.fresh)html+=row(c.rangeEvidence?.status==='provisional'?'Potensi DOL · range sementara':'Potensi DOL',v.dol.name+' · '+price(v.dol.price));
    html+=`<h3>IRL · Zona di dalam range</h3>`;
    const visibleZones=projectZoneStates(v.zones,c.zoneStates);
    if(!visibleZones.length)html+='<p>Belum ada OB, FVG, BB atau IFVG di dalam range ini.</p>';
    const groups=groupDisplayZones(visibleZones,quote,selected);
    const renderZone=z=>{
      const on=zoneKey(z)===selected;
      let out=`<button type="button" class="lv-zone" data-zone="${zoneKey(z)}" aria-pressed="${on}">
        <span>${pill(z.dir,z.kind+' · '+side(z.dir))}<small>${z.status}</small></span>
        <strong>${band(z)}</strong></button>`;
      if(on)out+=`<p>Terbentuk ${localTime(z.formed)} · ${z.kind==='BB'?'OB berbalik setelah sweep':z.kind==='IFVG'?'FVG ditembus dan berbalik':z.kind==='OB'?'Order block':'Fair value gap'}. ${z.touch?'Sentuhan pada '+localTime(z.touch)+'.':''}</p>`;
      return out;
    };
    html+=groups.visible.map(renderZone).join('');
    if(groups.other.length)html+=`<details id="lv-other-zones" ${openDetails.has('lv-other-zones')?'open':''}><summary>Area lain · ${groups.other.length}${groups.overlap?' ('+groups.overlap+' zona lain sedang tersentuh)':''}</summary>${groups.other.map(renderZone).join('')}</details>`;
    if(v.minor.length)html+='<h3>Likuiditas minor</h3>'+v.minor.slice(0,3).map(p=>row(p.label,price(p.price))).join('');
  }
  if(s?.context){
    html+=`<details id="lv-period-levels" class="lv-area-disclosure" ${openDetails.has('lv-period-levels')?'open':''}><summary>Level sesi dan periode</summary>`;
    for(const p of s.context.sessions)html+=row(p.label,price(p.price)+(p.used?' · terambil':''));
    if(!s.context.weekSource)html+=row('PWH / PWL','Tidak tersedia');
    if(!s.context.levels.pdh)html+=row('PDH / PDL','Tidak tersedia');
    html+='</details>';
  }
  if(v.sweeps.length){
    const sweeps=v.sweeps.slice(0,2);
    if(sweeps.length===2&&sweeps[0].at===sweeps[1].at)html+=`<h3>Sweep terakhir</h3>${row(localTime(sweeps[0].at),sweeps.map(p=>p.label+' '+price(p.price)).join(' · '))}`;
    else html+='<h3>Sweep terakhir</h3>'+sweeps.map(p=>row(p.label+' · '+price(p.price),localTime(p.at))).join('');
  }
  html+=detailed('lv-structure-reason','Rincian struktur',`<p>${c.reason}</p>${e?`<p>Break terakhir · ${eventType} · ${side(e.dir)} · ${price(e.level)}</p>`:''}${lower&&c.majorStructure?.event?`<p>Break mayor terakhir · ${side(c.majorStructure.event.dir)} · ${price(c.majorStructure.event.level)} · ${localTime(c.majorStructure.event.confirmed)}</p>`:''}${context?.narrative?`<p>${context.narrative}</p>`:''}${c.rangeEvidence?`<p>${c.rangeEvidence.label}</p>`:''}${r?.broken?'<p>Range ditembus oleh penutupan candle. Menunggu pasangan swing mayor baru.</p>':''}`);
  return html+`<small>Penutupan terakhir · ${localTime(v.end)}</small>`;
}

function importDrawings(c,storage){
  if(!storage || storage.getItem(c.storageKey)!=null)return;
  for(const [tf,sec] of Object.entries({H1:3600,M15:900,M5:300})){
    let items;
    try{items=JSON.parse(storage.getItem('amyfx.manual_drawings.'+tf));}catch{continue;}
    if(!Array.isArray(items))continue;
    for(const d of items){
      const type={zone:'rectangle',line:'horizontal',target100:d?.isBuy?'longPosition':'shortPosition'}[d?.type];
      if(!type)continue;
      const time=d.points?.[0]?.time||d.time||Math.floor(Date.now()/1000);
      const points=d.type==='target100'?[{time,price:d.entry},{time:time+sec*6,price:d.tp},{time:time+sec*6,price:d.sl}]:
        d.points||[{time,price:d.price}];
      const obj=c.model.normalizeDrawing({type,points,frames:[tf],style:d.style||{color:d.color}});
      if(obj)c.drawings.push(obj);
    }
  }
  c.saveDrawings();
}

export function mountLiveStudio(view){
  const c=view.surface,root=id('gold-chart-workspace'),stage=root.querySelector('.gold-chart-stage');
  const node=(cls,html='')=>{
    const el=document.createElement('div');
    el.className=cls;el.innerHTML=html;
    return el;
  };
  let storage;
  try{storage=window.localStorage;importDrawings(c,storage);}catch{}
  const read=(k,fallback)=>{try{return JSON.parse(storage.getItem('amyfx.live.tools.'+k))??fallback;}catch{return fallback;}};
  const save=(k,v)=>{try{storage.setItem('amyfx.live.tools.'+k,JSON.stringify(v));}catch{}};
  const frames=new LiveFrames(storage,{contextOnly:true}),hits=[];
  let visit=null,prevAuto=null,autoM5=read('autoM5',true),m5Notice=null,noticeConsumed=null,returnViewport=null,frame,targetMode=false,tf='M15',selected=null,tab='frame',sheet=null,focus=false,base,px,fresh=false,tools,notifier,origin;
  const header=node('rs-header',`<div class="lv-pair">
    <div aria-current="page" aria-label="Chart Emas / Dolar AS"><i></i>Chart · XAU/USD · <span id="lv-interval">15m</span></div>
    <div class="lv-ticker"><span id="lv-move"></span><span id="lv-feed">Memuat</span></div></div>`);
  const ribbon=node('lv-ribbon',button('map','Buka Mapping Live',svg('map')+
    '<b>Mapping</b><span id="lv-state">Memuat</span>'+svg('next')));
  const nav=node('rs-nav',button('tf','Timeframe','<b id="lv-tf">M15</b>'+svg('down'))+
    icon('undo','Urungkan')+icon('redo','Ulangi')+icon('more','Lainnya'));
  const shade=node('rs-shade',`<div class="rs-sheet" role="dialog" aria-modal="true" aria-labelledby="lv-title">
    <div class="rs-grip"></div><div class="rs-title"><h2 id="lv-title"></h2>${icon('close','Tutup')}</div>
    <div class="rs-body"></div></div>`);
  const body=shade.querySelector('.rs-body');
  shade.hidden=true;
  const panes={};
  for(const key of Object.keys(titles)){
    const pane=panes[key]=node('rs-pane lv-'+key);
    pane.hidden=true;body.append(pane);
  }
  panes.map.innerHTML=`<div class="lv-tabs">${button('frame','Struktur')+button('setup','Area potensi')}</div>
    <div id="lv-frames"></div><div id="lv-read"></div><div id="lv-setup" hidden><label class="lv-row">Pemberitahuan saat zona tersentuh <input id="lv-auto-m5" type="checkbox"></label><div id="lv-checks"></div></div>`;
  panes.more.innerHTML=button('tree','Daftar objek',svg('tree')+'Daftar objek')+button('assistant','Asisten Amy',svg('assistant')+'Asisten Amy');
  const tfSeg=root.querySelector('.gold-tf-seg');
  const alarm=id('btn-chart-custom-price-alert'),expand=id('chart-fullscreen'),drawer=id('btn-chart-draw'),layers=id('btn-chart-layers');
  alarm.innerHTML=svg('alarm');expand.innerHTML=svg('expand');drawer.innerHTML=svg('pencil');
  layers.replaceChildren(id('chart-layers-label'));layers.insertAdjacentHTML('afterbegin',svg('layers'));
  layers.setAttribute('aria-label','Indikator dan layer chart');
  header.prepend(id('amyfxNavBack'));
  header.querySelector('.lv-ticker').prepend(id('chart-price'));
  header.append(alarm,expand);
  const m5NoticeButton=document.createElement('button');
  m5NoticeButton.type='button';m5NoticeButton.className='lv-m5-notice';m5NoticeButton.textContent='Zona tersentuh · Lihat M5';m5NoticeButton.hidden=true;
  ribbon.append(m5NoticeButton,id('chart-candle-countdown'));
  nav.children[1].before(drawer,layers);
  panes.layers.append(id('chart-layer-popover'));
  window.AmyIndicators?.button(panes.layers);
  id('chart-auto-price').querySelector('span').textContent='Kembali ke harga terbaru';
  panes.more.prepend(id('refresh'),id('chart-auto-price'));
  panes.more.append(id('cockpit-session-pill'),id('source'),id('chart-error'),id('amyfxNavForward'));
  panes.more.lastChild.append('Maju');
  const overlay=node('lv-overlays',`<div class="rs-tools" hidden></div><div class="rs-favorites" hidden></div>
    <button type="button" id="rsHint" hidden></button><div id="rsRisk" hidden></div>
    <button type="button" id="rsFollow" aria-label="Ke candle terbaru" hidden>${svg('follow')}</button>
    <div id="lv-message" hidden role="status"></div><div id="lv-empty">Memuat XAU/USD…</div>`);
  stage.append(...overlay.children);
  const old=node('lv-legacy');
  old.hidden=true;old.append(...root.children);
  root.append(header,stage,ribbon,nav,shade,old);
  id('app').append(root);
  id('lv-auto-m5').checked=autoM5;
  id('lv-auto-m5').onchange=e=>{autoM5=e.target.checked;save('autoM5',autoM5);if(!autoM5)m5Notice=null;renderM5Notice();};
  const decisionPanel=document.querySelector('.nav-decision');
  const decisionDetails=document.createElement('details');
  decisionDetails.className='lv-area-disclosure lv-market-details';
  const decisionTitle=document.createElement('summary');decisionTitle.textContent='Konteks dan dasar analisis';
  decisionDetails.append(decisionTitle,...Array.from(decisionPanel.children).filter(e=>!['lm-order','btn-adp-alarm'].includes(e.id)));
  decisionPanel.prepend(decisionDetails);
  id('lv-setup').append(decisionPanel);
  id('nav-details').querySelector('summary').after(node('lv-note','Area OB/FVG M15 merupakan lokasi observasi, bukan sinyal. Panel M5 mencatat reaksi harga berdasarkan candle tertutup.'));
  id('lv-frames').append(tfSeg);
  document.body.classList.add('rs-active','lv-active');
  function toast(text){
    const box=id('lv-message');box.textContent=text;box.hidden=false;
    clearTimeout(notifier);notifier=setTimeout(()=>box.hidden=true,2400);
  }
  function drawingBusy(){
    return !!((c.activeTool&&c.activeTool!=='select')||c.selectedId||c.dragState||c.gesturePointerId!=null||c.draftPoints?.length||c.draftPath||c.magnifierGesture||targetMode||(sheet&&sheet!=='map'));
  }
  function renderM5Notice(){
    const observation=window.AmyAdaptivePlaybook?.observation;
    m5NoticeButton.hidden=!(autoM5&&m5Notice&&m5Notice!==noticeConsumed&&tf!=='M5'&&observation?.fresh&&visit?.active&&!document.hidden);
    m5NoticeButton.disabled=drawingBusy();
  }
  function focusM5(){
    if(drawingBusy())return false;
    if(tf!=='M5'){
      const anchored=view.captureReturnViewport?.();
      returnViewport=anchored?{tf,anchored,follow:c.followReplay,returning:false}:null;
      tfSeg.querySelector('[data-gold-tf=M5]')?.click();
    }
    if(m5Notice)noticeConsumed=m5Notice;
    close();renderM5Notice();return true;
  }
  m5NoticeButton.onclick=()=>{if(!m5NoticeButton.hidden)focusM5();};
  function syncObservation(){
    const obs=window.AmyAdaptivePlaybook?.observation;
    if(!obs){prevAuto=null;m5Notice=null;renderM5Notice();return;}
    const next=observationVisit(visit,obs);
    visit=next.visit;
    const nowMs=Date.now();
    const transition=autoM5Transition(prevAuto,obs,{tickAt:Number(window.amyfxTickAt),
      livePrice:Number(window.amyfxCurrentPrice),nowMs,visible:!document.hidden,marketOpen:isGoldMarketOpen(nowMs/1000)});
    prevAuto=transition.baseline;
    if(!obs.fresh||!visit?.active||!transition.baseline)m5Notice=null;
    if(next.focus&&transition.focus&&autoM5&&!document.hidden&&visit?.active)m5Notice=visit.started+':'+visit.ids[0];
    renderM5Notice();
  }
  function syncStatus(){
    syncObservation();
    const market=isGoldMarketOpen(Date.now()/1000);
    const age=Date.now()-Number(window.amyfxTickAt);
    const streaming=market && fresh && age>=-5000 && age<90000;
    const feed=id('lv-feed');
    feed.textContent=!market?'Tutup':streaming?'Live':frame?'Tertunda':'Menunggu';
    feed.classList.toggle('live',streaming);
    const state=id('lm-status');
    id('lv-state').textContent=state.textContent;
    id('lv-state').dataset.tone=state.dataset.tone||'';
    renderM5Notice();
    if(sheet==='map' && tab==='setup')renderChecks();
    if(sheet==='map' && tab==='frame')renderFrame();
  }
  const updateAreaChecks=createAreaChecksRenderer(id('lv-checks'),focusM5,id('lv-auto-m5').parentElement);
  function renderChecks(){
    const obs=window.AmyAdaptivePlaybook?.observation;
    const lines=[]; // detailed observation history remains in the engine, not this panel
    const proof=window.AmyAdaptivePlaybook?.context?.frames?.M5?.rangeEvidence;
    const state=window.AmyAdaptivePlaybook;
    updateAreaChecks(obs,lines,proof,state?.context,state?.decision,visit,state?.range);
  }
  function currentView(quote){
    const context=window.AmyAdaptivePlaybook?.context;
    if(frame&&context?.view&&context.frames[tf]?.end===frame.bars.at(-1)?.t+frame.sec)return context.view(tf,quote);
    return frame?.view(quote);
  }
  function renderFrame(){
    const el=id('lv-read');
    const v=currentView(px??frame?.bars.at(-1)?.c);
    const openDetails=new Set([...el.querySelectorAll('details[open][id]')].map(d=>d.id));
    const html=(frame?.cacheFailed?'<p>Histori lokal gagal disimpan.</p>':'')+describe(v,selected,px??frame?.bars.at(-1)?.c,openDetails);
    if(el.lastMarkup!==html){el.innerHTML=html;el.lastMarkup=html;}
  }
  function switchTab(next){
    tab=next;
    for(const b of panes.map.querySelectorAll('.lv-tabs button'))b.setAttribute('aria-pressed',String(b.dataset.r===tab));
    id('lv-frames').hidden=id('lv-read').hidden=tab!=='frame';
    id('lv-setup').hidden=tab!=='setup';
    if(tab==='frame')renderFrame();else renderChecks();
    body.scrollTop=0;
  }
  function close(){
    if(!sheet)return;
    shade.hidden=true;
    id('chart-layer-popover').hidden=true;
    layers.setAttribute('aria-expanded','false');
    sheet=null;
    if(origin?.isConnected)origin.focus({preventScroll:true});
  }
  function open(key){
    if(!panes[key])return;
    if(!sheet)origin=document.activeElement;
    sheet=key;
    for(const [k,p] of Object.entries(panes))p.hidden=k!==key;
    if(key==='tf')panes.tf.append(tfSeg);
    if(key==='map'){id('lv-frames').append(tfSeg);switchTab(tab);}
    id('chart-layer-popover').hidden=key!=='layers';
    layers.setAttribute('aria-expanded',String(key==='layers'));
    id('lv-title').textContent=titles[key];
    tools?.prepare(key);
    if(key==='editor'){
      for(const cb of panes.editor.querySelectorAll('#rsVisibility input')){
        if(!Object.hasOwn(times,cb.value)){cb.checked=false;cb.parentElement.hidden=true;}
      }
    }
    shade.hidden=false;
    body.scrollTop=0;
    shade.querySelector('[data-r=close]').focus({preventScroll:true});
  }
  function updateHint(){
    const drawing=targetMode || c.activeTool && c.activeTool!=='select';
    id('rsHint').hidden=!drawing;
    if(drawing)id('rsHint').textContent=(targetMode?'Ketuk harga · 100 pip':tools?.name(c.activeTool)||'Gambar')+'  ×';
    drawer.setAttribute('aria-pressed',String(!!drawing));
    id('rsFollow').hidden=c.followReplay || !!drawing;
    nav.querySelector('[data-r=undo]').disabled=!c.history.length;
    nav.querySelector('[data-r=redo]').disabled=!c.redoHistory.length;
    tools?.refresh();
    renderM5Notice();
  }
  tools=window.AmyStudioTools.mount({chart:c,id,svg,button,icon,panes,close,open,stage,read,save,toast,updateHint,
    risk:()=>resolveSyncedProfileAccount().riskPct,
    getSessionStats:()=>({currentBalanceUsd:resolveSyncedProfileAccount().balanceUsd}),
    waitingTap:()=>targetMode,cancelTap:()=>{targetMode=false;}});
  panes.draw.querySelector('details').insertAdjacentHTML('beforebegin',button('target100','Proyeksi manual · 100 pip'));
  c.onChartTap=point=>{
    if(!targetMode || !Number.isFinite(point.time) || !Number.isFinite(point.price) || !px)return;
    targetMode=false;
    const entry=+price(point.price),dir=entry<=px?1:-1,time=point.time+6*c.options.timeframeSeconds;
    c.addDrawing(dir>0?'longPosition':'shortPosition',[
      {time:point.time,price:entry},{time,price:entry+dir*10},{time,price:entry-dir*3.5}
    ]);
    updateHint();
  };
  c.onDrawingState=updateHint;
  updateHint();
  function toggleFocus(){
    focus=!focus;
    root.classList.toggle('lv-focus',focus);
    expand.setAttribute('aria-pressed',String(focus));
    expand.setAttribute('aria-label',focus?'Keluar dari fokus':'Fokus chart');
    expand.innerHTML=svg(focus?'shrink':'expand');
    view.setFullscreen(focus);
    requestAnimationFrame(()=>view.resize());
  }
  function back(){
    if(document.querySelector('.amyfx-alert-overlay'))return false;
    if(sheet)close();
    else if(targetMode || c.activeTool || c.selectedId){targetMode=false;c.setTool(null);}
    else if(focus)toggleFocus();
    else return false;
    return true;
  }
  const previousBack=window.__amyfxPageBackHandler;
  window.__amyfxPageBackHandler=()=>back()||previousBack?.()||false;
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !e.defaultPrevented && back())e.preventDefault();
    if(sheet && e.key==='Tab'){
      const inputs=[...shade.querySelectorAll('button,input,select,textarea,summary,a[href]')].filter(el=>el.offsetWidth && !el.disabled && el.tabIndex>=0);
      if(e.shiftKey && document.activeElement===inputs[0]){e.preventDefault();inputs.at(-1)?.focus();}
      if(!e.shiftKey && document.activeElement===inputs.at(-1)){e.preventDefault();inputs[0]?.focus();}
    }
  });
  let grip;
  shade.onpointerdown=e=>{
    if(e.target.closest('.rs-grip,.rs-title') && !e.target.closest('button')){
      grip=e.clientY;shade.setPointerCapture(e.pointerId);
    }
  };
  shade.onpointerup=e=>{if(e.clientY-grip>55)close();grip=undefined;};
  shade.onpointercancel=()=>grip=undefined;
  shade.onclick=e=>{if(e.target===shade)close();};
  expand.onclick=toggleFocus;
  drawer.onclick=()=>open('draw');
  id('rsHint').onclick=()=>{targetMode=false;c.setTool(null);};
  id('rsFollow').onclick=()=>id('chart-auto-price').click();
  for(const key of ['refresh','chart-auto-price'])id(key).addEventListener('click',()=>{
    close();
    if(key==='chart-auto-price'){
      c.chart.applyOptions({timeScale:{shiftVisibleRangeOnNewBar:true}});
      requestAnimationFrame(updateHint);
    }
  });
  tfSeg.addEventListener('click',e=>{if(sheet==='tf' && e.target.closest('[data-gold-tf]'))close();});
  id('timeframe').addEventListener('change',()=>{
    const nextTf=id('timeframe').value;
    if(returnViewport){
      if(tf===returnViewport.tf&&nextTf==='M5'&&!returnViewport.returning){}
      else if(tf==='M5'&&nextTf===returnViewport.tf&&!returnViewport.returning)returnViewport.returning=true;
      else returnViewport=null;
    }
    tf=nextTf;
    targetMode=false;frame=null;selected=null;fresh=false;base=px=null;hits.length=0;
    id('lv-tf').textContent=tf;
    id('lv-interval').textContent=times[tf];
    id('lv-move').textContent='';
    id('chart-ohlc-hud').hidden=true;
    c.chart.applyOptions({timeScale:{shiftVisibleRangeOnNewBar:true}});
    if(sheet==='map')renderFrame();
  });
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const k=b.dataset.r;
    if(b.dataset.zone){
      selected=selected===b.dataset.zone?null:b.dataset.zone;
      renderFrame();view.invalidate();return;
    }
    if(k==='close')close();
    if(k==='target100'){
      close();targetMode=true;c.setTool(null);updateHint();
    }
    if(k==='map'){
      const s=window.AmyAdaptivePlaybook;
      tab=s?.position || s?.observation?.closest?'setup':'frame';
    }
    if(k==='setup'||k==='frame')switchTab(k);
    if(Object.hasOwn(titles,k))open(k);
    if(k==='assistant'){close();id('amy-local-fab')?.click();}
    if(k==='undo'||k==='redo'){c[k]();updateHint();}
  });
  const cancelPendingReturn=()=>{if(returnViewport?.returning)returnViewport=null;};
  stage.addEventListener('pointerdown',cancelPendingReturn,{capture:true,passive:true});
  stage.addEventListener('wheel',cancelPendingReturn,{capture:true,passive:true});
  c.chart.subscribeClick(({point,paneIndex})=>{
    if(paneIndex>0)return;
    if(!point || targetMode || c.activeTool || c.selectedId || sheet)return;
    const hit=hits.find(h=>point.x>=h.x && point.x<=h.right && point.y>=h.top && point.y<=h.bottom);
    if(hit){selected=hit.key;tab='frame';open('map');view.invalidate();
      id('lv-read').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'center'});}
  });
  window.addEventListener('amyfx:liquidity-map',syncStatus);
  window.addEventListener('offline',()=>{fresh=false;prevAuto=null;syncStatus();prevAuto=null;});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){prevAuto=null;m5Notice=null;}renderM5Notice();});
  window.addEventListener('pagehide',()=>{prevAuto=null;m5Notice=null;});
  window.addEventListener('resize',()=>view.resize());
  requestAnimationFrame(()=>view.resize());
  return {open,close,syncStatus,
    afterDraw(result){
      const saved=returnViewport;
      if(!saved?.returning||result?.tf!==saved.tf||!result.candles?.length)return;
      const snapshot=anchoredViewport(saved.anchored,result.candles);
      if(!snapshot){if(result.fresh)returnViewport=null;return;}
      returnViewport=null;
      view.restoreViewport?.(snapshot);
      c.followReplay=saved.follow;
      c.chart.applyOptions({timeScale:{shiftVisibleRangeOnNewBar:!!saved.follow}});
      updateHint();
    },
    empty(_,failed){
      frame=null;fresh=false;hits.length=0;
      id('lv-empty').hidden=false;
      id('lv-empty').textContent=failed?'Candle belum tersedia. Buka Lainnya untuk memperbarui.':'Memuat XAU/USD…';
      syncStatus();
    },
    update(result,closed,degraded){
      tf=result.tf;
      frame=frames.update(tf,result.candles);
      if(selected && !frame?.zones.some(z=>zoneKey(z)===selected))selected=null;
      fresh=!!result.fresh && !degraded && !closed;
      const useLast=closed && tf==='H4' && result.lastHour?.time>result.candles.at(-1)?.time+10800;
      base=result.candles.at(closed && !useLast?-2:-1)?.close;
      id('lv-empty').hidden=true;
      return {paint:args=>window.AmyIndicators?.ict(c)!==false && paintStructure(currentView(px??base),hits,selected,args)};
    },
    quote(value){
      px=value;
      const move=id('lv-move');
      if(base>0 && Number.isFinite(px)){
        const diff=px-base;
        move.textContent=(diff>=0?'+':'')+price(diff)+' ('+(diff/base*100).toFixed(2)+'%)';
        move.dataset.dir=Math.sign(diff);
        id('chart-price').dataset.dir=Math.sign(diff);
      }else move.textContent='';
      syncStatus();
    }
  };
}
