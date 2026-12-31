import test from 'node:test';
import assert from 'node:assert/strict';
import {createAreaChecksRenderer,groupObservationZones,describe} from '../app/src/main/assets/apps/mapping/js/ict-workspace/live-studio.js';

class Element {
  constructor(doc,tag){this.ownerDocument=doc;this.tag=tag;this.children=[];this.dataset={};this.parentNode=null;this.listeners={};this._textContent='';this.hidden=false;this.open=false;}
  get textContent(){return this._textContent+this.children.map(n=>n.textContent).join(' ');}
  set textContent(value){this._textContent=String(value);this.children=[];}
  append(...nodes){for(const n of nodes)this.insertBefore(n,null);}
  insertBefore(n,ref){if(n===ref)return;n.remove();const i=ref?this.children.indexOf(ref):this.children.length;assert.ok(i>=0);this.children.splice(i,0,n);n.parentNode=this;}
  remove(){if(!this.parentNode)return;const a=this.parentNode.children;a.splice(a.indexOf(this),1);this.parentNode=null;}
  addEventListener(name,fn){(this.listeners[name]??=[]).push(fn);}
  emit(name){for(const fn of this.listeners[name]||[])fn();}
}
function find(el,p){return p(el)?el:el.children.map(e=>find(e,p)).find(Boolean);}
const cls=(el,name)=>find(el,e=>e.className===name);
const card=(el,key)=>find(el,e=>e.dataset.areaKey===key);
const group=(el,name)=>find(el,e=>e.dataset.side===name);
function fixture(){
  const doc={listeners:{},createElement(tag){return new Element(this,tag);},addEventListener:Element.prototype.addEventListener,emit:Element.prototype.emit};
  const root=doc.createElement('div');let clicks=0;const update=createAreaChecksRenderer(root,()=>clicks++);
  return {doc,root,update,clicked:()=>clicks};
}
const zone=(id,lo,hi,patch={})=>({id,kind:'FVG',lo,hi,status:'Fresh',position:'Di bawah',distance:4.11,location:'Discount',explanation:'Celah tiga candle M15.',...patch});
const obs=(nearby,price=100,inactive=[],fresh=true,areas=nearby)=>({nearby,inactive,fresh,price,areas,candidates:[]});

test('groups by physical position, not inverted legacy label, includes all touched zones and all other areas',()=>{
  const a=zone('a',101,103),b=zone('b',104,105),c=zone('c',96,99),d=zone('d',95,98),
    e=zone('e',99,101,{inZone:true}),f=zone('f',100,103,{inZone:true});
  const g=groupObservationZones(obs([b,a,d,c,e],100,[],true,[b,a,d,c,e,f]));
  assert.deepEqual(g.above,[a]);assert.deepEqual(g.below,[c]);assert.deepEqual(g.inside,[e,f]);assert.deepEqual(new Set(g.other),new Set([b,d]));
  assert.equal(new Set(Object.values(g).flat()).size,6);
  const unknown=groupObservationZones(obs([a,c],NaN));assert.deepEqual(unknown.other,[a,c]);assert.equal(unknown.above.length,0);assert.equal(unknown.inside.length,0);
});

test('quote changes update distance and price in place; zone disclosure survives crossing sides',()=>{
  const {root,update,clicked}=fixture();
  const a=zone('a',101,103),b=zone('b',105,106),c=zone('c',96,99);
  update(obs([a,b,c]),['Menunggu'],{label:'Range sementara'});
  const m5=cls(root,'lv-area-m5'),aNode=card(root,'a'),bNode=card(root,'b');
  const history=cls(root,'lv-area-disclosure');aNode.open=true;
  for(let i=0;i<25;i++)update(obs([a,b,c],100+i/100),['Menunggu'],{label:'Range terkunci'});
  assert.equal(cls(root,'lv-area-m5'),m5);assert.equal(card(root,'a'),aNode);assert.equal(card(root,'b'),bNode);
  assert.equal(cls(aNode,'lv-area-distance').textContent,'$0.76');
  assert.equal(cls(root,'lv-area-price').children[1].textContent,'100.24');
  assert.equal(history.children[1].textContent,'Range terkunci');
  update(obs([a,b,c],102),['Aktif']);
  assert.equal(card(group(root,'inside'),'a'),aNode);assert.equal(aNode.open,true);
  assert.equal(cls(aNode,'lv-area-distance').textContent,'$0.00');assert.equal(card(group(root,'above'),'b'),bNode);
  m5.onclick();assert.equal(clicked(),1);
});

test('inactive history is omitted from live UI and stale data loses live labels',()=>{
  const {root,update}=fixture();const a=zone('a',101,103),b=zone('b',105,106);
  update(obs([a,b],100,[zone('old',90,91,{status:'Invalid'})]),[]);
  const aNode=card(root,'a'),history=find(root,e=>e.tag==='details'&&e.children[0]?.textContent==='Riwayat area tidak aktif'),m5=cls(root,'lv-area-m5');
  assert.equal(history,undefined);
  update(obs([b],100,[zone('a',101,103,{status:'Termitigasi M5'})],false),['Data tertunda']);
  assert.equal(aNode.parentNode,null);assert.equal(find(root,e=>e.textContent==='Riwayat area tidak aktif'),undefined);
  assert.equal(cls(root,'lv-area-m5'),m5);
  assert.equal(cls(root,'lv-area-warning').hidden,false);
  assert.equal(cls(root,'lv-area-price').children[0].textContent,'Harga referensi');
  assert.equal(cls(root,'lv-area-check-status').textContent,'Observasi M5 tertunda');
  update(null,[]);assert.equal(root.hidden,true);
  update(obs([b]),[]);assert.equal(root.hidden,false);assert.equal(cls(root,'lv-area-m5'),m5);
});

test('pointer holds freeze zone rearrangement, stale state appears immediately and M5 stays mounted',async()=>{
  const {root,update,clicked,doc}=fixture();const a=zone('a',101,103),b=zone('b',105,106);
  update(obs([a,b]),[]);
  const m5=cls(root,'lv-area-m5'),aNode=card(root,'a');
  m5.emit('pointerdown');update(obs([a,b],102),[]);
  assert.equal(card(group(root,'above'),'a'),aNode);
  update(obs([a,b],102,[],false),['Data tertunda']);
  assert.equal(cls(root,'lv-area-warning').hidden,false);
  doc.emit('pointerup');
  await new Promise(r=>setTimeout(r,10));
  assert.equal(card(group(root,'above'),'a'),aNode);
  m5.onclick();await new Promise(r=>setTimeout(r,5));assert.equal(clicked(),1);
  assert.equal(card(group(root,'inside'),'a'),aNode);assert.equal(cls(root,'lv-area-m5'),m5);
});

test('provisional M5 events and simultaneous confirmed events do not become entry indicators',()=>{
  const {root,update}=fixture();
  const a=zone('a',99,101,{inZone:true,historyLimited:true});
  const data=obs([a]);data.candidates=[{level:101.5}];
  const visit={active:true,started:1,events:[{type:'Sweep',dir:-1,level:101,time:100},{type:'MSS',dir:1,level:102,time:100,displacement:true}]};
  update(data,['Sweep · Wick kembali ke dalam','MSS · Close 102.12','Peristiwa pada candle yang sama; urutan intrabar tidak diketahui.'],{label:'Bukti histori terbatas',historyLimited:true},undefined,undefined,visit);
  assert.match(cls(root,'lv-area-check-status').textContent,/Observasi M5 aktif · Beberapa reaksi pada satu candle/);
  assert.equal(find(root,e=>e.textContent==='Rincian reaksi M5'),undefined);
  assert.equal(find(root,e=>e.textContent==='MSS · Close 102.12'),undefined);
  assert.equal(visit.events.length,2);
  assert.equal(find(root,e=>e.textContent==='Histori awal M5 terbatas').hidden,false);
  assert.ok(find(root,e=>e.textContent==='Bukti range M5'));
});

test('structure preserves rationale, evidence and distinct sweep timestamps',()=>{
  globalThis.window={AmyAdaptivePlaybook:{context:{frames:{H4:{valid:true,dir:0},H1:{valid:true,dir:-1,guard:3690.36}},narrative:'Narasi utuh',sessions:[],levels:{},weekSource:null},decision:{fresh:true}}};
  const c={valid:true,dir:1,displayDir:1,phase:'Koreksi',directionText:'Break terakhir bullish',detail:'Major LH · LL / Minor HH · HL',reason:'Alasan struktur lengkap',impulse:'displacement',candidates:[{kind:'Low',price:3597.46}],correction:true,rangeEvidence:{historyLimited:true,label:'Checkpoint cocok'}};
  const v={tf:'M15',dir:1,end:1000,event:{type:'MSS',dir:1,level:3598.68,displacement:true},guard:3592.35,range:{broken:true},context:c,sweeps:[{label:'SSL',price:3592.35,at:900},{label:'BSL',price:3596.66,at:900}]};
  const html=describe(v,null,3603.12,new Set(['lv-structure-reason']));
  for(const token of ['Koreksi','Major LH','H4 Netral','H1 Bearish','Batas H1','3690.36','MSS · displacement','3598.68','Protected Low','3592.35','Kandidat','3597.46','Range ditembus','SSL 3592.35 · BSL 3596.66','Histori awal M15 terbatas','Alasan struktur lengkap','Narasi utuh','Checkpoint cocok'])assert.ok(html.includes(token),token);
  assert.match(html,/id="lv-structure-reason"[^>]* open/);
  v.sweeps[1].at=600;
  const distinct=describe(v,null,3603.12);
  assert.match(distinct,/SSL · 3592.35/);assert.match(distinct,/BSL · 3596.66/);
});

test('stale retains historical confirmed M5 events with timestamp, never active or provisional, even mid-gesture',async()=>{
  const {root,update,doc}=fixture();const a=zone('a',99,101,{inZone:true,historyLimited:true});
  const fresh=obs([a]);fresh.candidates=[{level:101.5}];
  const visit={active:true,started:1,events:[{type:'MSS',dir:1,level:102,time:900,displacement:true}]};
  const lines=['Observasi M5 aktif · FVG M15','MSS bullish · 102.00 · 08.15.00 WITA','Melewati level · candle belum tutup · 101.50'];
  const ctx={frames:{M15:{valid:false,reason:'Candle hilang'},M5:{valid:true}}},proof={label:'Range tersimpan',historyLimited:true};
  update(fresh,lines,proof,ctx,null,visit);
  assert.equal(find(root,e=>e.textContent==='Rincian reaksi M5'),undefined);
  root.emit('pointerdown');update({...fresh,fresh:false},lines,proof,ctx,null,visit);
  assert.equal(cls(root,'lv-area-check-status').textContent,'Observasi M5 tertunda');
  assert.match(cls(root,'lv-area-context').textContent,/hanya referensi/);
  doc.emit('pointercancel');await new Promise(r=>setTimeout(r,5));
  assert.equal(visit.events.length,1);
  assert.equal(find(root,e=>e.textContent==='M15 belum valid · Candle hilang').hidden,false);
  assert.equal(find(root,e=>e.textContent==='Histori awal M5 terbatas').hidden,false);
  assert.equal(visit.active,true);
});

test('H4/H1 uncertainty is visible beside claims, without hiding stale warnings or changing M5 controls',()=>{
  const {root,update}=fixture(),z=zone('a',101,103);
  const evidence={status:'limited',label:'Histori H1 terbatas',consecutiveClosedCount:168,directionProvisional:true};
  const ctx={frames:{H4:{valid:true,dir:1,historyEvidence:evidence},H1:{valid:true,dir:-1,historyEvidence:evidence},M15:{valid:true},M5:{valid:true}}};
  update(obs([z]),[],undefined,ctx,{fresh:true});
  const m5=cls(root,'lv-area-m5'),cardNode=card(root,'a');
  assert.match(cls(root,'lv-area-context').textContent,/H4 Bullish sementara.*H1 Bearish sementara/);
  assert.equal(find(root,e=>e.textContent==='Arah H4/H1 sementara · Histori H1 terbatas').hidden,false);
  update(obs([z],100,[],false),[],undefined,ctx,{fresh:false});
  assert.equal(cls(root,'lv-area-warning').hidden,false);assert.equal(cls(root,'lv-area-m5'),m5);assert.equal(card(root,'a'),cardNode);
  globalThis.window={AmyAdaptivePlaybook:{context:{...ctx,narrative:'Narasi',sessions:[],levels:{}},decision:{fresh:true}}};
  const v={tf:'H4',dir:1,end:1000,context:{valid:true,dir:1,displayDir:1,phase:'Tren bullish',directionText:'Arah bullish · sementara',detail:'',reason:'',candidates:[],guard:90},range:null,sweeps:[]};
  assert.match(describe(v,null,100),/Arah H4\/H1 sementara · Histori H1 terbatas/);
  const invalid={frames:{...ctx.frames,H4:{...ctx.frames.H4,valid:false}}};
  update(obs([z],100,[],false),[],undefined,invalid,{fresh:false});
  assert.equal(cls(root,'lv-area-warning').hidden,false);
  assert.equal(find(root,e=>e.textContent==='Histori H1 terbatas').hidden,false);
  assert.equal(find(root,e=>e.textContent==='Arah H4/H1 sementara · Histori H1 terbatas'),undefined);
  globalThis.window.AmyAdaptivePlaybook={context:{...ctx,...invalid,narrative:'Narasi',sessions:[],levels:{}},decision:{fresh:false}};
  const staleHTML=describe({...v,context:{...v.context,valid:false,reason:'Feed tertinggal'}},null,100);
  assert.match(staleHTML,/Data belum valid.*Histori|Histori H1 terbatas/s);
  assert.doesNotMatch(staleHTML,/Arah H4\/H1 sementara/);
  const clear={frames:{...ctx.frames,H4:{valid:true,dir:1},H1:{valid:true,dir:-1}}};
  update(obs([z]),[],undefined,clear,{fresh:true});
  assert.doesNotMatch(cls(root,'lv-area-context').textContent,/sementara/);
});

test('held priority card loses live claim immediately on stale, conflict, broken range and outside price',()=>{
 for(const invalid of ['stale','conflict','broken','outside']){
  const {root,update}=fixture(),a=zone('a',91,93,{dir:1}),context={frames:{H4:{valid:true,dir:1},H1:{valid:true,dir:1},M15:{valid:true,dir:1}}},range={lo:80,eq:110,hi:140};
  const d={fresh:true};const initial=obs([a],100,[],true,[a]);
  update(initial,[],undefined,context,d,null,range);
  const node=card(root,'a');node.open=true;root.emit('pointerdown');assert.match(cls(node,'lv-area-status').textContent,/Prioritas/);
  const next={...initial,fresh:invalid!=='stale',price:invalid==='outside'?150:100};
  const ctx=invalid==='conflict'?{frames:{...context.frames,H1:{valid:true,dir:-1}}}:context;
  update(next,[],undefined,ctx,{fresh:invalid!=='stale'},null,invalid==='broken'?{...range,broken:true}:range);
  assert.equal(card(root,'a'),node);assert.equal(node.open,true);assert.doesNotMatch(cls(node,'lv-area-status').textContent,/Prioritas/);
  assert.doesNotMatch(cls(node,'lv-area-explanation').textContent,/Searah konteks/);assert.match(cls(root,'lv-area-context').textContent,/Belum ada prioritas/);
 }
});

test('area summary shows both timeframes as local observations; priority and stale gates stay unchanged',()=>{
  const {root,update}=fixture();
  const z=zone('a',110,113,{dir:-1});
  const local={scope:'candle',dir:-1,level:105,confirmed:1200,displacement:false,counterGuardNow:true,executionAuthority:false,recent:true,crossM5Available:true,
    watchAtBreak:{kind:'FVG',dir:-1,lo:110,hi:113,status:'Fresh',formed:900},watchNow:{kind:'FVG',dir:-1,lo:110,hi:113,status:'Fresh',formed:900}};
  const frames={H4:{valid:true,dir:1},H1:{valid:true,dir:1},M15:{valid:true,dir:1,local:{candle:{...local,confirmed:900}}},M5:{valid:true,dir:1,local:{candle:local}}};
  const range={lo:80,eq:100,hi:120},ctx={frames};
  const data=obs([z],100);
  update(data,[],undefined,ctx,{fresh:true},null,range);
  const summary=cls(root,'lv-area-context').textContent;
  assert.match(summary,/M5: Break low candle lokal Bearish 105.00/);
  assert.match(summary,/belum swing\/MSS/);
  assert.match(summary,/Area saat break.*FVG Bearish 110.00 – 113.00/);
  assert.match(summary,/Bukan sinyal entry/);
  assert.match(summary,/M15: Break/);assert.match(summary,/Area sekarang/);
  const narrative=cls(root,'lv-area-context');
  const [direction,rangeRow,priority,m15,m5]=narrative.children;
  assert.match(direction.textContent,/H4 Bullish.*H1 Bullish/);
  assert.match(rangeRow.textContent,/EQ M15/);
  assert.match(priority.textContent,/Belum ada prioritas/);
  assert.match(m15.textContent,/M15: Break/);
  assert.match(m5.textContent,/M5: Break/);
  assert.equal(m15.hidden,false);assert.equal(m5.hidden,false);
  assert.ok(group(root,'priority').hidden);
  update({...data,fresh:false},[],undefined,ctx,{fresh:false},null,range);
  assert.doesNotMatch(cls(root,'lv-area-context').textContent,/Area saat break|M5: Break/);
  assert.equal(narrative.children[3],m15);assert.equal(narrative.children[4],m5);
  assert.equal(m15.hidden,true);assert.equal(m5.hidden,true);
  assert.match(priority.textContent,/hanya referensi/);
  assert.equal(cls(root,'lv-area-warning').hidden,false);
});


test('temporary priority card downgrades immediately on held pointer and never duplicates',()=>{
 const {root,update}=fixture();const z=zone('eligible',90,95,{dir:1,formed:900});
 const data={...obs([z],100),at:1800};const range={lo:80,eq:110,hi:140,broken:false};
 const evidence={status:'limited',label:'Histori H1 terbatas',consecutiveClosedCount:192,directionProvisional:true};
 const h={valid:true,dir:1,guard:82,historyEvidence:evidence};
 const context={frames:{H4:h,H1:h,M15:{valid:true,dir:1,guard:86},M5:{valid:true,dir:1}}};
 update(data,[],null,context,{fresh:true},null,range);
 assert.match(group(root,'priority').children[0].textContent,/Prioritas sementara/);
 const cardNode=card(root,'eligible');assert.equal(card(group(root,'priority'),'eligible'),cardNode);
 assert.match(cls(cardNode,'lv-area-status').textContent,/Prioritas sementara/);
 cardNode.open=true;root.emit('pointerdown');
 update({...data,fresh:false},[],null,context,{fresh:false},null,range);
 assert.equal(card(root,'eligible'),cardNode);assert.equal(cardNode.open,true);
 assert.doesNotMatch(cls(cardNode,'lv-area-status').textContent,/Prioritas sementara/);assert.match(cls(cardNode,'lv-area-status').textContent,/Referensi/);
 assert.equal(group(root,'priority').children[0].textContent,'Zona referensi');
 assert.equal(group(root,'below').children[2].textContent,'Lihat zona referensi di sisi ini');
});
