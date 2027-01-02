import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
const folder='app/src/main/assets/apps/academy/trading-practice/assets/js';
const manifest=JSON.parse(fs.readFileSync(path.join(folder,'indicator-catalog.json'),'utf8'));
const source=fs.readFileSync(path.join(folder,'indicator-studio.js'),'utf8');
const wait=()=>new Promise(resolve=>setImmediate(resolve));
class El{
  constructor(tag){this.tag=tag;this.children=[];this.attrs={};this._text='';this.value='';this.checked=false;this.style={};this.classList={toggle(){}};}
  get textContent(){return this._text+this.children.map(x=>x.textContent).join('')}
  set textContent(v){this._text=String(v??'');this.children=[]}
  append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n)}}
  prepend(n){n.parent=this;this.children.unshift(n)}
  replaceChildren(...nodes){this.children=[];this._text='';this.append(...nodes)}
  setAttribute(k,v){this.attrs[k]=String(v)}
  showModal(){this.open=true} close(){this.open=false}
  get isConnected(){return this===body||!!this.parent?.isConnected}
  checkValidity(){return true}
}
let body;
const flatten=(el)=>[el,...el.children.flatMap(flatten)];
function boot(seed={},page="Live"){
  body=new El('body');const calls=[];const records=new Map(Object.entries(seed));
  const txn=()=>{
    const tx={};let count=0;
    const complete=()=>setImmediate(()=>{if(--count===0)tx.oncomplete?.()});
    tx.objectStore=()=>({
      openCursor(){const req={};const entries=[...records.entries()];let i=0;const next=()=>setImmediate(()=>{const item=entries[i++];req.result=item?{key:item[0],value:structuredClone(item[1]),continue:next}:null;req.onsuccess?.()});next();return req},
      put(v,k){count++;records.set(k,structuredClone(v));complete()},
      delete(k){count++;records.delete(k);complete()},
      get(k){const req={};count++;setImmediate(()=>{req.result=records.get(k);req.onsuccess?.();complete()});return req}
    });return tx;
  };
  const db={transaction:txn};
  const document={currentScript:{src:'https://test.invalid/indicator-studio.js'},createElement:t=>new El(t),body,documentElement:new El('html'),getElementById:id=>page==="Live"&&id==='gold-chart-workspace'?new El('div'):flatten(body).find(x=>x.id===id)};
  const indexedDB={open(){const req={result:db};setImmediate(()=>req.onsuccess?.());return req}};
  const window={document,crypto:webcrypto};const fetch=async url=>{const rel=url.pathname.slice(1);calls.push(rel);return {ok:true,json:async()=>JSON.parse(fs.readFileSync(path.join(folder,rel),'utf8')),text:async()=>fs.readFileSync(path.join(folder,rel),'utf8')}};
  const ctx=vm.createContext({window,document,indexedDB,fetch,crypto:webcrypto,TextEncoder,URL,Map,Set,Promise,structuredClone,setImmediate,setTimeout,clearTimeout,confirm:()=>true,requestAnimationFrame:()=>1,cancelAnimationFrame(){}});
  vm.runInContext(source,ctx);
  return {window,records,calls,body};
}
test('66 checkbox catalog is available without loading scripts; selection persists and restores',async()=>{
  const a=boot();await a.window.AmyIndicators.open();await wait();
  const items=()=>flatten(a.body).filter(x=>x.tag==='input'&&x.type==='checkbox');
  assert.equal(items().length,66);assert.equal(items().filter(x=>x.checked).length,0);
  assert.deepEqual(a.calls,['indicator-catalog.json']);
  const first=items()[0];first.checked=true;first.onchange();await wait();
  assert.equal(items().filter(x=>x.checked).length,1);assert.equal(a.records.get('Live').Utama.filter(x=>x.script?.startsWith('catalog:')&&x.enabled&&x.visible).length,1);
  const b=boot(Object.fromEntries(a.records));await b.window.AmyIndicators.open();await wait();
  assert.equal(flatten(b.body).filter(x=>x.tag==='input'&&x.type==='checkbox'&&x.checked).length,1);
  const active=flatten(b.body).find(x=>x.tag==='input'&&x.type==='checkbox'&&x.checked);active.checked=false;active.onchange();await wait();
  assert.equal(b.records.get('Live').Utama.filter(x=>x.script?.startsWith('catalog:')&&x.enabled&&x.visible).length,0);
});
test('gear opens actual original source, editor loads without duplicating catalog',async()=>{
  const a=boot();await a.window.AmyIndicators.open();const first=manifest.indicators[0];
  let gear=flatten(a.body).find(x=>x.attrs['aria-label']==='Pengaturan '+first.name);assert.ok(gear);
  await gear.onclick();const edit=flatten(a.body).find(x=>x.tag==='button'&&x.textContent==='Edit kode');assert.ok(edit);edit.onclick();
  const area=flatten(a.body).find(x=>x.tag==='textarea');assert.equal(area.value,fs.readFileSync(path.join(folder,first.source),'utf8'));assert.deepEqual(a.calls,['indicator-catalog.json',first.source]);
});
test('migration maps exact prior audit copy once, preserves edited script and legacy Mapping',async()=>{
  const item=manifest.indicators[0],text=fs.readFileSync(path.join(folder,item.source),'utf8');
  const seed={Live:{Utama:[{uid:'mapping',id:'ICT',enabled:true,visible:true},{uid:'old-i',id:'custom',script:'old',enabled:true,visible:true,inputs:{x:12}},{uid:'mod-i',id:'custom',script:'modified',enabled:true,visible:true}],Split:[]},'script/old':{uid:'old',name:'Old',source:text},'script/modified':{uid:'modified',name:'Modified',source:text+'\n// own edit'}};
  const a=boot(seed);await a.window.AmyIndicators.open();await wait();
  const next=a.records.get('Live').Utama;assert.equal(next[0].id,'ICT');assert.equal(next[1].script,'catalog:'+item.id);assert.equal(next[1].inputs.x,12);assert.equal(next[2].script,'modified');assert.ok(a.records.has('script/old'));assert.ok(a.records.has('catalog-backup/Live'));
});

test('original restoration updates both page layouts and retains selected state',async()=>{
  const item=manifest.indicators[0],uid='catalog:'+item.id;
  const source=fs.readFileSync(path.join(folder,item.source),'utf8')+'\n// personalized';
  const saved={uid:'edited',id:'custom',script:uid,enabled:true,visible:true,inputs:{old:19},panel:true};
  const a=boot({Live:{Utama:[saved]},Replay:{Utama:[saved]},['script/'+uid]:{name:'Edited',uid,source,language:'pine',inputs:[{id:'old',type:'int',def:1}],panel:true}});
  await a.window.AmyIndicators.open();
  await flatten(a.body).find(x=>x.attrs['aria-label']==='Pengaturan Edited').onclick();
  await flatten(a.body).find(x=>x.textContent==='Pulihkan kode asli'&&x.tag==='button').onclick();await wait();
  assert.equal(a.records.has('script/'+uid),false);
  for(const page of ['Live','Replay']){
    const out=a.records.get(page).Utama[0];
    assert.equal(out.enabled,true);assert.equal(out.visible,true);
    assert.equal(Object.keys(out.inputs).length,0);assert.equal(out.panel,item.panel);
  }
});
test('using an exact audit copy activates the default instead of making a duplicate',async()=>{
  const item=manifest.indicators[0],uid='catalog:'+item.id,source=fs.readFileSync(path.join(folder,item.source),'utf8');
  const a=boot({Live:{Utama:[{uid:'old-i',id:'custom',script:'old',enabled:true,visible:true}]},'script/old':{uid:'old',name:'Old',source,revision:1}});
  await a.window.AmyIndicators.open();
  flatten(a.body).find(x=>x.tag==='button'&&x.textContent==='Script saya · editor & tampilan lama').onclick();
  await flatten(a.body).find(x=>x.tag==='button'&&x.textContent==='+ Pakai').onclick();await wait();
  const selected=a.records.get('Live').Utama.filter(x=>x.enabled&&x.visible&&x.id==='custom');
  assert.equal(selected.length,1);assert.equal(selected[0].script,uid);
});

test('Replay Blind preserves selected checkbox but blocks source execution and canvas',async()=>{
  const item=manifest.indicators[0],uid='catalog:'+item.id;
  const a=boot({Replay:{Utama:[{uid:'saved',id:'custom',script:uid,enabled:true,visible:true}]}},'Replay');
  await a.window.AmyIndicators.open();
  const chart={container:{id:'chart',insertBefore(el){this.canvas=el}},overlay:{},options:{timeframeSeconds:300,blind:true},drawingTimeBoundary:1200};
  a.window.AmyIndicators.update(chart,[{time:900,open:1,high:2,low:0,close:1,volume:10}]);await wait();
  assert.equal(chart.container.canvas.hidden,true);
  assert.equal(a.calls.includes(item.source),false);
  assert.equal(a.records.get('Replay').Utama[0].enabled,true);
  assert.equal(flatten(a.body).find(x=>x.attrs['aria-label']===item.name).checked,true);
});

test('migration prefers active audit copy with its settings over disabled first copy',async()=>{
  const item=manifest.indicators[0],uid='catalog:'+item.id,source=fs.readFileSync(path.join(folder,item.source),'utf8');
  const disabled={uid:'x1',id:'custom',script:'a',enabled:false,visible:false,inputs:{n:10}};
  const enabled={uid:'x2',id:'custom',script:'b',enabled:true,visible:true,inputs:{n:30}};
  const a=boot({Live:{Utama:[disabled,enabled]},'script/a':{uid:'a',name:'A',source},'script/b':{uid:'b',name:'B',source}});
  await a.window.AmyIndicators.open();await wait();
  const out=a.records.get('Live').Utama;
  assert.equal(out.length,1);assert.equal(out[0].script,uid);assert.equal(out[0].enabled,true);assert.equal(out[0].inputs.n,30);
  assert.equal(a.records.get('catalog-backup/Live').Utama.length,2);
});
