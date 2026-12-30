import {createMarketSourceController,TF_SECONDS} from '../shared/market-source-controller.js';
import {createExnessDemoClient} from '../shared/exness-demo-client.js';
import {buildExnessObservation,eligibleBucket} from '../shared/exness-demo-context.js';
import {createDemoJournalStore} from '../shared/demo-journal-store.js';
const $=id=>document.getElementById(id),fmt=n=>Number.isFinite(Number(n))?Number(n).toFixed(3):'—';
const safe=(id,text)=>{$(id).textContent=text;};
const fixture=window.AmyExnessFixture===true,sourceId=fixture?'exness-demo-fixture-v1':'exness-demo';
if(fixture){document.querySelector('header small').textContent='PRATINJAU DEMO · DATA CONTOH';$('source').options[0].textContent='Exness Demo · Contoh';document.querySelector('footer').textContent='DATA CONTOH · Tidak ada transaksi broker';$('fixture-fields').hidden=false;}
let sessionEnded=false;
const client=createExnessDemoClient({privateBuild:window.AmyExnessPrivateBuild===true,fixture,onTerminal:terminateSession});
const store=createDemoJournalStore(globalThis.indexedDB,{fixture});let chart,series,tf='M15',active=null,currentQuote=null,contextSeries=null,metadata=null,chartData=null,viewGeneration=0,lastStatusAt=0,lastContextAt=0;
function row(label,value){const e=document.createElement('div');e.className='row';const a=document.createElement('span'),b=document.createElement('strong');a.textContent=label;b.textContent=String(value??'—');e.append(a,b);return e;}
const controller=createMarketSourceController({[sourceId]:client},{onReset:()=>{series?.setData([]);active=null;chartData=null;contextSeries=null;currentQuote=null;},onStatus:s=>{if(sessionEnded)return;if(['AUTH_BLOCKED','SESSION_EXPIRED'].includes(s.status)){terminateSession(s.status);return;}const messages={AUTH_BLOCKED:'Koneksi demo belum dapat diverifikasi',SESSION_EXPIRED:'Sesi preview berakhir',RATE_LIMITED:'Batas permintaan tercapai',STALE:'Harga tertunda'};if(!s.connected&&messages[s.status]){currentQuote=null;safe('bid','—');safe('ask','—');safe('spread','—');updateMockControls();contextSeries=null;safe('mapping-status',messages[s.status]);}safe('status',messages[s.status]||(fixture?'Data contoh':s.status==='live'?'Live':s.connected?'Menunggu tick':'Belum terhubung'));},onQuote:q=>{
 if(sessionEnded)return;currentQuote=q;updateMockControls();safe('bid',fmt(q.bid));safe('ask',fmt(q.ask));safe('spread',fmt(q.ask-q.bid));safe('status',q.isFixture?'Simulasi UI':'Live');
 if(chartData&&series){
  const sec=Math.floor(q.timestamp/1000),time=Math.floor(sec/TF_SECONDS[tf])*TF_SECONDS[tf];
  if(time>=chartData.lastClosedAt && (!active||active.time!==time)){
   // Do not invent the open after connecting mid-period; wait for server seed.
   if(!loading)void loadChart();return;
  }
  if(active?.time===time){active={...active,high:Math.max(active.high,q.bid),low:Math.min(active.low,q.bid),close:q.bid};series.update(active);}
 }
 if(contextSeries&&Date.now()-lastContextAt>2000)renderMapping();
}});
function renderMapping(){
 if(sessionEnded)return;lastContextAt=Date.now();const root=$('mapping');root.replaceChildren();
 try{
  if(!contextSeries||!metadata?.sessions)throw Error('Menunggu data H4, H1, M15 dan M5');
  const m=buildExnessObservation(contextSeries,{quote:currentQuote,sessions:metadata.sessions});
  safe('mapping-status',metadata.isFixture?'Simulasi UI · bukan konteks broker':m.fresh?'Konteks Exness terkini':m.marketOpen?'Data belum lengkap/terkini':'Pasar demo tutup');
  for(const key of ['H4','H1','M15','M5']){
   const s=m.context?.frames?.[key],h=m.health[key];
   root.append(row(key,h?.valid?(s?.phase||s?.label||'Belum terbentuk'):'Data belum valid ('+(h?.reason||'')+')'));
  }
  if(m.fresh&&!metadata.isFixture){const z=m.observation?.closest;if(z&&Number.isFinite(z.lo)&&Number.isFinite(z.hi))root.append(row('Area potensi',fmt(z.lo)+' – '+fmt(z.hi)));else root.append(row('Area potensi','Belum tersedia'));}
 }catch(e){safe('mapping-status',e.message||'Konteks belum tersedia');}
}
let loading=false,queued=false,mappingLoading=false;
const mappingCounts={H4:100,H1:720,M15:600,M5:800};
const mappingAttempts={};let pageTimer=null,panelGeneration=0;
function refreshDueMapping(force=false){
 if(sessionEnded||!metadata||!$('mapping-panel').open||mappingLoading)return;
 const now=Date.now(),due=Object.keys(mappingCounts).filter(tf=>{if(force||!contextSeries?.[tf])return true;const period=TF_SECONDS[tf];let t=contextSeries[tf].lastClosedAt;try{while(t<now/1000&& !eligibleBucket(t,period,metadata.sessions))t+=period;}catch{return false;}return now/1000>=t+period+5;});
 const ready=due.filter(tf=>force||now-(mappingAttempts[tf]||0)>=15000);
 if(ready.length)void loadMapping(ready);
}
let mockPosition=null,mockDeals=[],mockBusy=false;
function updateMockControls(){
 if(sessionEnded){for(const id of ['fixture-buy','fixture-sell','fixture-close'])$(id).disabled=true;return;}
 if(!fixture||metadata?.isFixture!==true)return;
 $('fixture-buy').disabled=$('fixture-sell').disabled=mockBusy||!!mockPosition||!currentQuote;
 $('fixture-close').disabled=mockBusy||!mockPosition||!currentQuote;
}
async function simulateFixture(side){
 if(!fixture||metadata?.isFixture!==true||mockBusy||!currentQuote?.isFixture||Date.now()-currentQuote.timestamp>3000)return;
 if((side==='close')!==!!mockPosition)return;
 let sl=null,tp=null;
 if(side!=='close'){
  sl=Number($('fixture-sl').value);tp=$('fixture-tp').value===''?null:Number($('fixture-tp').value);
  const q=currentQuote;if(!Number.isFinite(sl)||sl<=0||(side==='buy'?sl>=q.bid:sl<=q.ask)){safe('fixture-result','SL contoh wajib diisi di luar spread.');return;}
  if(tp!=null&&(!Number.isFinite(tp)||tp<=0||(side==='buy'?tp<=q.ask:tp>=q.bid))){safe('fixture-result','TP contoh tidak sesuai arah.');return;}
 }
 mockBusy=true;updateMockControls();
 const dialog=$('fixture-confirm');
 safe('fixture-confirm-text',side==='close'?'Tutup posisi contoh?':'Buka posisi contoh '+side.toUpperCase()+' · 0,01 lot · SL '+fmt(sl)+(tp!=null?' · TP '+fmt(tp):'')+'? Tidak dikirim ke broker.');
 try{
  const approved=await new Promise(resolve=>{dialog.addEventListener('close',()=>resolve(dialog.returnValue==='confirm'),{once:true});dialog.returnValue='cancel';dialog.showModal();});
  if(!approved)return;
  const q=currentQuote;if(!q?.isFixture||Date.now()-q.timestamp>3000)throw Error('Harga contoh sudah lama');
  if(side!=='close'){
   if(side==='buy'?sl>=q.bid:sl<=q.ask)throw Error('Harga contoh berubah; periksa SL lagi');if(tp!=null&&(side==='buy'?tp<=q.ask:tp>=q.bid))throw Error('Harga contoh berubah; periksa TP lagi');
   mockPosition={instrument:'XAUUSD',direction:side,volume:.01,sl,tp,price:side==='buy'?q.ask:q.bid,positionId:crypto.randomUUID()};
   safe('fixture-result','Posisi contoh dibuka. Tidak ada transaksi broker.');
   await view('positions');
  }else{
   const position=mockPosition,price=position.direction==='buy'?q.bid:q.ask;
   mockDeals.unshift({sourceId,isFixture:true,environment:'demo',isDemo:true,accountRef:metadata.accountRef,dealId:crypto.randomUUID(),positionId:position.positionId,instrument:'XAUUSD',type:'close',direction:position.direction,closedAt:new Date().toISOString(),volume:position.volume,price,currency:'USD',profit:Math.round((price-position.price)*(position.direction==='buy'?1:-1)*100)/100,commission:0,swap:0});
   mockPosition=null;safe('fixture-result','Posisi contoh ditutup. Riwayat contoh tersedia.');await view('history');
  }
 }catch(e){safe('fixture-result',e.message);}finally{mockBusy=false;updateMockControls();}
}
async function loadChart(){
 if(sessionEnded)return;
 if(loading){queued=true;return;}
 const g=++viewGeneration,selectedTf=tf; loading=true;
 try{
  const result=await controller.loadCandles(selectedTf,{count:300});if(g!==viewGeneration||tf!==selectedTf)return;
  chartData=result;active=result.activeCandle;
  if(series){series.setData(result.candles.map(({time,open,high,low,close})=>({time,open,high,low,close})));if(active)series.update(active);chart.timeScale().fitContent();}
  safe('chart-status',(result.isFixture?'Data contoh sintetis · ':'Exness · ')+result.candles.length+' candle tertutup'+(result.historyLimited?' · Histori terbatas':'')+(active?' · Candle berjalan terpisah':''));
 }catch(e){if(!sessionEnded)safe('chart-status','Candle belum tersedia: '+e.message);}finally{loading=false;if(queued){queued=false;void loadChart();}}
}
async function loadMapping(keys=Object.keys(mappingCounts)){
 if(sessionEnded||mappingLoading)return;mappingLoading=true;
 safe('mapping-status',fixture?'Memuat struktur data contoh…':'Memuat struktur dari candle Exness asli…');
 try{
  const all={...(contextSeries||{})};
  for(const key of keys){mappingAttempts[key]=Date.now();all[key]=await controller.loadCandles(key,{count:mappingCounts[key]});}
  contextSeries=all;renderMapping();
 }catch(e){if(!sessionEnded)safe('mapping-status','Konteks belum tersedia: '+e.message);}finally{mappingLoading=false;}
}
function button(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);return b;}
async function view(type){
 if(sessionEnded)return;
 const g=++panelGeneration,content=$('panel-content');content.replaceChildren();
 try{
  if(type==='journal'){
   const all=await store.list(metadata?.accountRef);if(g!==panelGeneration)return;if(!all.length)content.append(row('Jurnal demo','Belum ada catatan'));
   for(const d of all){const r=row((fixture?'CONTOH · ':'')+d.closedAt,fmt(d.net));r.append(button('Hapus',async()=>{await store.remove(d.id,metadata?.accountRef);view('journal');}));content.append(r);}return;
  }
  if(type==='history'){
   const h=await client.history();if(g!==panelGeneration)return;const deals=[...(fixture?mockDeals:[]),...(h.deals||[])];
   if(h.windowDays)content.append(row('Riwayat terbatas',h.windowDays+' hari · maksimal '+h.limit+' hasil'+(h.hasMore?' · Masih ada data':'')));if(!deals.length)content.append(row('Riwayat demo','Kosong'));
   for(const d of deals){const r=row((fixture?'CONTOH · ':'')+(d.type==='close'?'Tutup':'Buka')+' '+d.direction,fmt(d.price)+' · '+d.volume+' lot');if(d.type==='close'&&Boolean(d.isFixture)===fixture)r.append(button('Impor',async()=>{try{await store.import(d);r.lastElementChild.textContent='Tersimpan';r.lastElementChild.disabled=true;}catch{r.lastElementChild.textContent='Sudah ada / gagal';}}));content.append(r);}return;
  }
  const x=await client.positions();if(g!==panelGeneration)return;const rows=fixture&&type==='positions'&&mockPosition?[mockPosition]:(x[type]||[]);
  if(!rows.length)content.append(row(type==='positions'?'Posisi':'Order','Kosong'));
  for(const v of rows)content.append(row(v.instrument||'XAUUSD',(v.direction||'')+' '+(v.volume||'')+' lot'+(fixture&&v.sl?' · SL '+fmt(v.sl):'')+(fixture&&v.tp?' · TP '+fmt(v.tp):'')));
 }catch(e){if(g===panelGeneration)content.append(row('Belum tersedia',e.message));}
}
function activateTF(t){
 if(sessionEnded)return;tf=t;viewGeneration++;chartData=null;active=null;series?.setData([]);
 document.querySelectorAll('[data-tf]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.tf===t)));
 void loadChart();
}
async function init(){
 if(window.AmyExnessPrivateBuild!==true){safe('status','Fitur privat belum aktif');return;}
 if(window.LightweightCharts){
  const chartElement=$('chart');chart=window.LightweightCharts.createChart(chartElement,{autoSize:true,layout:{background:{color:'#10202e'},textColor:'#93aab8'},grid:{vertLines:{color:'#233747'},horzLines:{color:'#233747'}},timeScale:{timeVisible:true,secondsVisible:false},rightPriceScale:{borderColor:'#2a4655'}});
  series=chart.addCandlestickSeries({upColor:'#53c5b5',downColor:'#e77b83',borderVisible:false,wickUpColor:'#53c5b5',wickDownColor:'#e77b83',priceFormat:{type:'price',precision:3,minMove:.001}});
 }
 for(const t of ['M1','M5','M15','M30','H1','H4']){const b=button(t,()=>activateTF(t));b.dataset.tf=t;b.setAttribute('aria-pressed',String(t===tf));document.querySelector('.tf').append(b);}
 $('source').addEventListener('change',e=>{if(e.target.value==='biquote'){controller.close();location.href='../mapping/index.html';}});
 document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>view(b.dataset.view)));
 $('mapping-panel').addEventListener('toggle',()=>{if($('mapping-panel').open)refreshDueMapping(!contextSeries);});
 try{metadata=await controller.select(sourceId);if(metadata.isFixture){document.querySelector('header small').textContent='PRATINJAU DEMO · DATA CONTOH';safe('trade-note','Koneksi broker tidak aktif. Uji tombol hanya simulasi antarmuka.');for(const [id,side] of [['fixture-buy','buy'],['fixture-sell','sell'],['fixture-close','close']])$(id).addEventListener('click',()=>simulateFixture(side));updateMockControls();}safe('account-info','Akun '+metadata.maskedAccount+' · Saldo virtual '+Number(metadata.balance).toFixed(2)+' '+(metadata.currency||'')+(fixture?' · Data contoh':' · Hanya baca'));await loadChart();}
 catch(e){if(!sessionEnded){safe('status','Belum terhubung');safe('chart-status',e.message);}}
 if(sessionEnded)return;
 pageTimer=setInterval(()=>{if(currentQuote&&Date.now()-currentQuote.timestamp>10000)safe('status','Harga tertunda');refreshDueMapping();if(contextSeries&&Date.now()-lastContextAt>10000)renderMapping();},2000);
 document.addEventListener('visibilitychange',()=>{if(!sessionEnded&&!document.hidden){void loadChart();refreshDueMapping(true);}});
}
function terminateSession(reason){
 if(sessionEnded)return;sessionEnded=true;
 clearInterval(pageTimer);viewGeneration++;panelGeneration++;queued=false;metadata=null;contextSeries=null;currentQuote=null;chartData=null;active=null;mockPosition=null;mockDeals=[];controller.close();
 const message=reason==='AUTH_BLOCKED'?'Koneksi demo belum dapat diverifikasi':'Sesi preview berakhir';
 for(const id of ['bid','ask','spread'])safe(id,'—');safe('status',message);safe('chart-status',message);safe('mapping-status',message);safe('account-info','Tidak terhubung');safe('fixture-result','');$('mapping').replaceChildren();$('panel-content').replaceChildren();series?.setData([]);
 document.querySelectorAll('[data-tf],[data-view],#fixture-buy,#fixture-sell,#fixture-close').forEach(b=>b.disabled=true);
 if($('fixture-confirm').open)$('fixture-confirm').close('cancel');
}
window.addEventListener('pagehide',()=>{clearInterval(pageTimer);controller.close();});window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});void init();
