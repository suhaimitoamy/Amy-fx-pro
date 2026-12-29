import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const code=readFileSync(new URL('../app/src/main/assets/app.js',import.meta.url),'utf8');
function listeners(){
  const map=new Map();
  return {
    add:(name,fn)=>{if(!map.has(name))map.set(name,new Set());map.get(name).add(fn);},
    remove:(name,fn)=>map.get(name)?.delete(fn),
    emit:(name,event={})=>[...map.get(name)||[]].forEach(fn=>fn(event)),
    count:name=>map.get(name)?.size||0
  };
}
function harness(){
  const w=listeners(),d=listeners(),frames=new Map(),storage=new Map(),stats={mounts:0,changes:0,disposes:0,mounted:[],requested:[]};
  let frameId=0,select,buttons;
  const button=val=>{
    const events=listeners(),attrs={};
    return {
      active:val==='M15',
      getAttribute:name=>name==='data-tf'?val:attrs[name],
      setAttribute:(name,v)=>{attrs[name]=v;},
      classList:{toggle(_name,active){this.owner.active=active;}},
      addEventListener:events.add,
      click:()=>events.emit('click'),
    };
  };
  const main={
    set innerHTML(html){
      if(!html.includes('home-chart-tf'))return;
      const events=listeners();
      select={value:'M15',addEventListener:events.add,removeEventListener:events.remove,dispatchEvent:e=>events.emit(e.type,e)};
      buttons=['M15','M5'].map(button);
      for(const b of buttons)b.classList.owner=b;
    },
    querySelector:id=>id==='#home-chart-tf'?select:null,
    querySelectorAll:q=>q==='.home-tf-btn'?buttons:[]
  };
  const context={
    document:{addEventListener:d.add,getElementById:id=>id==='main-content'?main:null,querySelectorAll:()=>[]},
    addEventListener:w.add,removeEventListener:w.remove,dispatchEvent:e=>w.emit(e.type,e),
    requestAnimationFrame:fn=>{frames.set(++frameId,fn);return frameId;},
    cancelAnimationFrame:id=>frames.delete(id),
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},
    fetch:()=>new Promise(()=>{}),setInterval:()=>0,setTimeout:()=>0,console,location:{hash:''},
    Event:class{constructor(type){this.type=type;}},CustomEvent:class{constructor(type){this.type=type;}},
    AmyHomeChart:{mount(){
      stats.mounts++;
      const own=select;
      let requestedTf=own.value;
      stats.mounted.push(requestedTf);
      stats.requested.push(requestedTf);
      const request=()=>{requestedTf=own.value;stats.requested.push(requestedTf);};
      const change=()=>{stats.changes++;request();};
      const pageshow=e=>{if(e.persisted)request();};
      own.addEventListener('change',change);
      w.add('pageshow',pageshow);
      const dispose=()=>{stats.disposes++;own.removeEventListener('change',change);w.remove('pageshow',pageshow);};
      dispose.getTimeframe=()=>requestedTf;
      return dispose;
    }}
  };
  context.window=context;
  vm.runInNewContext(code,context);
  d.emit('DOMContentLoaded');
  function assertSelected(val){
    assert.equal(select.value,val);
    for(const b of buttons){
      const expected=b.getAttribute('data-tf')===val;
      assert.equal(b.active,expected);
      assert.equal(b.getAttribute('aria-pressed'),String(expected));
    }
  }
  function runFrames(){const pending=[...frames.values()];frames.clear();for(const fn of pending)fn();}
  function openBacktest(){
    const target={closest:q=>q==='[data-open]'?{dataset:{open:'candle-replay'}}:null};
    d.emit('click',{target,stopPropagation(){}});
  }
  return {w,stats,assertSelected,runFrames,openBacktest,buttons:()=>buttons,setValue:v=>select.value=v,frameCount:()=>frames.size};
}

test('Home detects a silent late restore and reloads only if the mounted request differs',()=>{
  const h=harness();
  h.assertSelected('M15');
  h.setValue('M5');h.runFrames();h.assertSelected('M5');
  assert.equal(h.stats.mounts,1);
  assert.equal(h.stats.changes,1);
  assert.deepEqual(h.stats.requested,['M15','M5']);
  h.w.emit('pageshow',{persisted:false});
  h.setValue('M15');h.runFrames();h.assertSelected('M15');
  assert.equal(h.stats.changes,2);
  assert.deepEqual(h.stats.requested,['M15','M5','M15']);
  h.w.emit('pageshow',{persisted:true});
  h.runFrames();h.assertSelected('M15');
  assert.equal(h.stats.changes,2,'the chart already adopted M15');
  assert.deepEqual(h.stats.requested,['M15','M5','M15','M15']);
});

test('Backtest round-trip cleans old listeners and restores either timeframe accurately',()=>{
  const h=harness();
  h.buttons()[1].click();h.assertSelected('M5');assert.equal(h.stats.changes,1);
  h.openBacktest();
  assert.equal(h.stats.disposes,1);
  assert.equal(h.frameCount(),0);
  h.w.emit('pageshow',{persisted:true});
  h.assertSelected('M5');
  assert.deepEqual(h.stats.mounted,['M15','M5'],'before any browser restoration, mount already requested saved M5');
  h.runFrames();h.assertSelected('M5');
  assert.equal(h.stats.mounts,2);
  assert.equal(h.stats.changes,1);

  h.buttons()[0].click();h.assertSelected('M15');
  h.openBacktest();
  h.w.emit('pageshow',{persisted:true});
  h.assertSelected('M15');
  assert.deepEqual(h.stats.mounted,['M15','M5','M15']);
  h.runFrames();h.assertSelected('M15');
  assert.equal(h.stats.mounts,3);
  assert.equal(h.stats.disposes,2);
  assert.equal(h.stats.changes,2);
  assert.equal(h.w.count('pageshow'),3,'one timeframe listener, chart pageshow, and notification guard');
  assert.deepEqual(h.stats.requested,['M15','M5','M5','M15','M15']);
});
