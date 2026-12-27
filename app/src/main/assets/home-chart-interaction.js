// Beranda uses the shared chart/drawing surface without mounting Mapping panels.
export const HOME_DRAWING_KEY='amyfx.home.drawings.v1';
const LEGACY_FRAMES=['M5','M15','H1','H4'];

function validPoint(p){return p&&Number.isFinite(Number(p.time))&&Number(p.time)>0&&Number.isFinite(Number(p.price))&&Number(p.price)>0;}
function convert(row,tf,normalize){
  if(!row||typeof row!=='object')return null;
  const type={zone:'rectangle',line:'horizontal',target100:row.isBuy===true?'longPosition':'shortPosition'}[row.type];
  if(!type)return null;
  let points=Array.isArray(row.points)?row.points.slice():[];
  if(row.type==='zone'&&points.length<2&&Number.isFinite(row.t1)&&Number.isFinite(row.t2))
    points=[{time:row.t1,price:row.p1},{time:row.t2,price:row.p2}];
  if(row.type==='line'&&!points.length&&Number.isFinite(row.time))points=[{time:row.time,price:row.price}];
  if(row.type==='target100'){
    const t=Number(points[0]?.time??row.time),entry=Number(row.entry),tp=Number(row.tp),sl=Number(row.sl);
    if(typeof row.isBuy!=='boolean'||!(row.isBuy?tp>entry&&sl<entry:tp<entry&&sl>entry))return null;
    points=[{time:t,price:entry},{time:t+({M5:300,M15:900,H1:3600,H4:14400}[tf])*6,price:tp},{time:t+({M5:300,M15:900,H1:3600,H4:14400}[tf])*6,price:sl}];
  }
  if(points.length<({zone:2,line:1,target100:3}[row.type])||!points.every(validPoint))return null;
  const style=row.style||{color:row.border||row.color};
  return normalize({id:'home-legacy:'+tf+':'+String(row.id||points.map(p=>p.time+':'+p.price).join('|')),type,
    points:points.map(p=>({time:Number(p.time),price:Number(p.price)})),style,frames:[tf]});
}

// The former Home/Mapping legacy key was shared, so snapshot the drawings that
// were visible on Home. Never delete or modify the legacy or Mapping sources.
export function migrateHomeDrawings(storage,normalize){
  if(!storage||typeof normalize!=='function')return {ready:false,reason:'unavailable'};
  try{
    const current=storage.getItem(HOME_DRAWING_KEY);
    if(current!==null){
      let parsed;try{parsed=JSON.parse(current);}catch{return {ready:false,reason:'existing_invalid'};}
      if(!Array.isArray(parsed)||parsed.some(item=>!normalize(item)))return {ready:false,reason:'existing_invalid'};
      return {ready:true,migrated:0,skipped:0};
    }
    const copies=[],seen=new Set();let skipped=0;
    for(const tf of LEGACY_FRAMES){
      const raw=storage.getItem('amyfx.manual_drawings.'+tf);
      if(!raw)continue;
      let rows;try{rows=JSON.parse(raw);}catch{skipped++;continue;}
      if(!Array.isArray(rows)){skipped++;continue;}
      for(const row of rows){
        const drawing=convert(row,tf,normalize);
        if(!drawing){skipped++;continue;}
        if(!seen.has(drawing.id)){seen.add(drawing.id);copies.push(drawing);}
      }
    }
    if(!copies.length&&skipped)return {ready:false,reason:'legacy_invalid',skipped};
    const encoded=JSON.stringify(copies);
    storage.setItem(HOME_DRAWING_KEY,encoded);
    if(storage.getItem(HOME_DRAWING_KEY)!==encoded)return {ready:false,reason:'write_failed'};
    return {ready:true,migrated:copies.length,skipped};
  }catch(_){return {ready:false,reason:'unavailable'};}
}
const TOOLS=[
  ['select','Pilih / Edit'],['trend','Garis tren'],['horizontal','Level horizontal'],['horizontalRay','Sinar horizontal'],
  ['vertical','Garis vertikal'],['ray','Ray'],['extended','Garis panjang'],['parallelChannel','Kanal paralel'],
  ['rectangle','Kotak zona'],['fibonacci','Fibonacci'],['fibExtension','Fib Extension'],['priceRange','Rentang harga'],
  ['datePriceRange','Waktu & harga'],['measure','Pengukur'],['arrow','Panah'],['path','Garis bebas'],['circle','Lingkaran'],
  ['text','Teks'],['note','Catatan'],['longPosition','Long Position'],['shortPosition','Short Position']
];

export function mountHomeDrawingControls(root,view,migration){
  const chart=view?.surface,bar=root?.querySelector?.('#home-chart-drawing-tools');
  if(!chart||!bar||!migration?.ready)return null;
  const pick=bar.querySelector('select'),status=bar.querySelector('[role="status"]');
  const buttons=[...bar.querySelectorAll('button[data-home-chart]')];
  const action=name=>buttons.find(b=>b.dataset.homeChart===name);
  const current=chart.onDrawingState;
  let active=false,disposed=false;
  pick.innerHTML='<option value="">Alat gambar…</option>'+TOOLS.map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('');
  const update=state=>{
    current?.(state);
    if(disposed)return;
    if(status)status.textContent=state.message||'';
    if(!active)return;
    pick.value=TOOLS.some(([id])=>id===state.activeTool)?state.activeTool:'';
    if(action('delete'))action('delete').disabled=!state.selectedId;
    if(action('undo'))action('undo').disabled=!chart.history?.length;
    if(action('redo'))action('redo').disabled=!chart.redoHistory?.length;
  };
  chart.onDrawingState=update;
  const choose=()=>{if(active)chart.setTool(pick.value||null);};
  const onClick=e=>{
    if(!active)return;
    const cmd=e.currentTarget.dataset.homeChart;
    if(cmd==='pan')chart.setTool(null);
    if(cmd==='select')chart.setTool('select');
    if(cmd==='undo')chart.undo();
    if(cmd==='redo')chart.redo();
    if(cmd==='delete')chart.deleteSelected();
    if(cmd==='reset'){chart.setTool(null);view.autoPrice();}
    chart.notify('');
  };
  pick.addEventListener('change',choose);
  buttons.forEach(b=>b.addEventListener('click',onClick));
  bar.hidden=true;
  return {
    setFullscreen(on){active=Boolean(on);bar.hidden=!active;chart.setTool(null);if(active&&migration.skipped&&status)status.textContent=migration.skipped+' gambar lama tidak bisa dikonversi; data asli tetap tersimpan.';},
    repaint(){chart.scheduleDrawingSync();},
    setTf(tf){chart.options.timeframeSeconds=({M5:300,M15:900,H1:3600,H4:14400}[tf]||900);chart.setTool(null);},
    setCandles(){chart.scheduleDrawingSync();},
    destroy(){disposed=true;pick.removeEventListener('change',choose);buttons.forEach(b=>b.removeEventListener('click',onClick));chart.onDrawingState=current;bar.hidden=true;}
  };
}
