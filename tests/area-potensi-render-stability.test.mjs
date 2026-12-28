import test from 'node:test';
import assert from 'node:assert/strict';
import {createAreaChecksRenderer} from '../app/src/main/assets/apps/mapping/js/ict-workspace/live-studio.js';

class Element {
  constructor(doc,tag){this.ownerDocument=doc;this.tag=tag;this.children=[];this.dataset={};this.parentNode=null;this.listeners={};this.textContent='';this.hidden=false;this.open=false;}
  append(...nodes){for(const n of nodes)this.insertBefore(n,null);}
  insertBefore(n,ref){if(n===ref)return;n.remove();const i=ref?this.children.indexOf(ref):this.children.length;assert.ok(i>=0);this.children.splice(i,0,n);n.parentNode=this;}
  remove(){if(!this.parentNode)return;const a=this.parentNode.children;a.splice(a.indexOf(this),1);this.parentNode=null;}
  addEventListener(name,fn){(this.listeners[name]??=[]).push(fn);}
  emit(name){for(const fn of this.listeners[name]||[])fn();}
}
function fixture(){
  const doc={listeners:{},createElement(tag){return new Element(this,tag);},addEventListener:Element.prototype.addEventListener,emit:Element.prototype.emit};
  const root=doc.createElement('div');let clicks=0;const update=createAreaChecksRenderer(root,()=>clicks++);
  return {doc,root,update,clicked:()=>clicks};
}
const zone=(id,patch={})=>({id,kind:'FVG',lo:3595.78,hi:3609.89,status:'Fresh',position:'Di bawah',distance:4.11,location:'Discount',explanation:'Celah tiga candle M15.',...patch});
const obs=(nearby,inactive=[],fresh=true)=>({nearby,inactive,fresh});

test('quote updates change distance in place, keeping M5 button and zone nodes',()=>{
  const {root,update,clicked}=fixture();
  update(obs([zone('a'),zone('b',{distance:5})]),['Menunggu'],'Range sementara');
  const list=root.children[3],history=root.children[4],m5=root.children[5],rowA=list.children[0],rowB=list.children[1];
  history.open=true;
  for(let i=0;i<25;i++)update(obs([zone('a',{distance:i/100}),zone('b',{distance:5})]),['Menunggu'],{label:'Range terkunci'});
  assert.equal(root.children[5],m5);
  assert.equal(list.children[0],rowA);assert.equal(list.children[1],rowB);
  assert.match(rowA.children[0].textContent,/Jarak \$0.24/);
  assert.equal(root.children[2].textContent,'Range terkunci');
  assert.equal(root.children[4],history);assert.equal(history.open,true);
  m5.onclick();assert.equal(clicked(),1);
  update(obs([zone('a',{status:'Tested',position:'Di dalam',distance:0}),zone('b')]),['Aktif']);
  assert.equal(list.children[0],rowA);assert.match(rowA.children[0].textContent,/Tested · Di dalam · Jarak \$0.00/);
});
test('reorders existing rows, removes an invalid zone, keeps history disclosure and M5',()=>{
  const {root,update}=fixture();
  update(obs([zone('a'),zone('b')],[zone('old',{status:'Invalid'})]),[]);
  const list=root.children[3],a=list.children[0],b=list.children[1],history=root.children[4],m5=root.children[5];
  history.open=true;
  update(obs([zone('b',{distance:0}),zone('a')],[zone('old',{status:'Invalid'})]),[]);
  assert.deepEqual(list.children,[b,a]);
  update(obs([zone('b')],[zone('a',{status:'Termitigasi M5'})],false),['Data tertunda']);
  assert.deepEqual(list.children,[b]);assert.equal(a.parentNode,null);
  assert.equal(history.open,true);assert.equal(root.children[5],m5);
  assert.equal(root.children[1].hidden,false);assert.match(history.children[1].children[0].textContent,/Termitigasi M5/);
  assert.equal(root.children[6].children[0].textContent,'Data tertunda');
  update(null,[]);assert.equal(root.hidden,true);
  update(obs([zone('b')]),[]);assert.equal(root.hidden,false);assert.equal(root.children[5],m5);
});
test('M5 stays mounted while pointer is held and deferred list update applies after release',async()=>{
  const {root,update,clicked,doc}=fixture();
  update(obs([zone('a'),zone('b')]),[]);
  const list=root.children[3],m5=root.children[5],a=list.children[0],b=list.children[1];
  m5.emit('pointerdown');update(obs([zone('b'),zone('a')]),[]);
  assert.deepEqual(list.children,[a,b]);
  update(obs([zone('b'),zone('a')],[],false),['Data tertunda']);
  assert.equal(root.children[1].hidden,false);
  doc.emit('pointerup');
  await new Promise(r=>setTimeout(r,10));
  assert.deepEqual(list.children,[a,b]); // allow a delayed mobile click before applying layout
  m5.onclick();
  await new Promise(r=>setTimeout(r,5));
  assert.equal(clicked(),1);assert.deepEqual(list.children,[b,a]);assert.equal(root.children[5],m5);
});
