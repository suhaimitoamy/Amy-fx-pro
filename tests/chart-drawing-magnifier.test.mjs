import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const root='app/src/main/assets/';
const read=p=>readFileSync(root+p,'utf8');
const enginePath='apps/academy/trading-practice/assets/js/';
const rect=(left,top,width,height)=>({left,top,width,height,right:left+width,bottom:top+height});
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,`${actual} != ${expected}`);
function matches(el,part){
  if(part==='*')return true;
  if(part.startsWith('.'))return part.slice(1).split('.').every(x=>el.getAttribute('class')?.split(/\s+/).includes(x));
  if(part.startsWith('['))return el.getAttribute(part.slice(1,-1))!=null;
  return el.tagName===part;
}
class Element {
  constructor(tagName){this.tagName=tagName;this.children=[];this.style={};this.attrs=new Map();this.hidden=false;this.classList={toggle(){}};}
  get attributes(){return [...this.attrs].map(([name,value])=>({name,value}));}
  get firstChild(){return this.children[0];}
  get id(){return this.getAttribute('id');}
  set id(v){this.setAttribute('id',v);}
  setAttribute(k,v){this.attrs.set(k,String(v));}
  getAttribute(k){return this.attrs.has(k)?this.attrs.get(k):null;}
  removeAttribute(k){this.attrs.delete(k);}
  appendChild(el){el.parentNode=this;this.children.push(el);return el;}
  removeChild(el){this.children.splice(this.children.indexOf(el),1);}
  remove(){this.parentNode?.removeChild(this);}
  replaceWith(el){const parent=this.parentNode;parent.children[parent.children.indexOf(this)]=el;el.parentNode=parent;}
  querySelectorAll(s){
    const sels=s.split(',');let found=[];
    for(const child of this.children){
      if(sels.some(part=>matches(child,part)))found.push(child);
      found.push(...child.querySelectorAll(s));
    }
    return found;
  }
  querySelector(s){return this.querySelectorAll(s)[0]||null;}
  closest(s){return matches(this,s)?this:this.parentNode?.closest(s)||null;}
  cloneNode(deep){const cloned=new Element(this.tagName);for(const [k,v] of this.attrs)cloned.setAttribute(k,v);if(deep)for(const ch of this.children)cloned.appendChild(ch.cloneNode(true));return cloned;}
}
function fixture({enabled=true,scale=1,dpr=2,locked=false,hidden=false}={}){
  const copies=[],fills=[],transforms=[];
  const ctx={drawImage(...a){copies.push(a);},fillRect(...a){fills.push(a);},setTransform(...a){transforms.push(a);}};
  const doc={documentElement:{dataset:{}},getElementById:()=>null,createElementNS:(_,tag)=>new Element(tag),
    createElement:tag=>{const e=new Element(tag);if(tag==='canvas')e.getContext=()=>ctx;return e;}};
  const env=vm.createContext({document:doc,devicePixelRatio:dpr,getComputedStyle:el=>({display:el.hidden?'none':'block',visibility:'visible',opacity:'1'})});
  env.window=env;
  for(const f of ['drawing-core','replay-indicators','chart-engine'])vm.runInContext(read(enginePath+f+'.js'),env);
  const model=env.AmyPracticeDrawing;
  const plot=rect(10,20,320*scale,500*scale),containerRect=rect(10,20,400*scale,528*scale);
  const overlay=new Element('svg'),staticLayer=new Element('g'),liveLayer=new Element('g'),container=new Element('div'),host=new Element('div');
  overlay.getBoundingClientRect=()=>plot;
  overlay.setPointerCapture=()=>{};overlay.releasePointerCapture=()=>{};
  overlay.appendChild(staticLayer);overlay.appendChild(liveLayer);
  container.getBoundingClientRect=()=>containerRect;
  const hud=new Element('div');
  hud.getBoundingClientRect=()=>rect(10,22,160*scale,32*scale);
  container.parentElement={querySelectorAll:()=>[hud]};
  container.appendChild(host);container.appendChild(overlay);
  function source(r,width,height){const cv=new Element('canvas');cv.getBoundingClientRect=()=>r;cv.width=width;cv.height=height;host.appendChild(cv);return cv;}
  const pane=source(plot,640,1000),transparent=source(plot,960,1500);
  const axis=source(rect(plot.right,plot.top,80*scale,500*scale),160,1000);
  const xTime=x=>1000+x*30, yPrice=y=>2800-y;
  const candles=Array.from({length:50},(_,i)=>({time:1000+i*300,open:2650,high:2670,low:2600,close:2640}));
  const chart=Object.assign(Object.create(env.AmyCandleChart.CandleChart.prototype),{
    container,host,overlay,staticLayer,liveLayer,model,options:{drawingMagnifier:enabled,studio:true,timeframeSeconds:300,allowDrawingProjection:true},
    candles,drawings:[],drawingsLocked:locked,drawingsHidden:hidden,
    selectedId:null,activeTool:'select',draftPoints:[],drawingStyle:model.normalizeStyle(),history:[],redoHistory:[],
    magnetMode:'off',gesturePointerId:null,deleteButton:{hidden:true},
    plotWidth:()=>320,plotHeight:()=>500,series:{coordinateToPrice:yPrice,priceToCoordinate:p=>2800-p},
    chart:{timeScale:()=>({coordinateToTime:xTime,coordinateToLogical:x=>x/10,timeToCoordinate:t=>(t-1000)/30})},
    notify(){},syncOverlaySize(){},renderSessionBands(){},renderWatermark(){},renderTradeMarkers(){},renderTradeLevelControls(){},
    scheduleLiveSync(){this.renderLiveLayer();},scheduleDrawingSync(){this.renderDrawings();}
  });
  function evt(x,y,{target=overlay,pointerId=1,pointerType='touch',primary=true}={}){
    return {clientX:plot.left+x,clientY:plot.top+y,target,pointerId,pointerType,isPrimary:primary,button:0,preventDefault(){},stopPropagation(){}};
  }
  function drawing(type='trend',pts=[{time:xTime(80),price:yPrice(220)},{time:xTime(180),price:yPrice(300)}],extra={}){
    const d=model.create(type,pts,extra);
    chart.drawings=[d];chart.selectedId=d.id;chart.activeTool='select';chart.renderDrawings();return d;
  }
  const endpoint=(ti=0,pi=ti)=>liveLayer.querySelectorAll('.practice-drawing-handle-hit').find(e=>+e.getAttribute('data-time-index')===ti&&+e.getAttribute('data-price-index')===pi);
  function cropCenter(){
    const box=chart.magnifierInset.svg.getAttribute('viewBox').split(' ').map(Number);
    return {x:box[0]+box[2]/2,y:box[1]+box[3]/2};
  }
  return {chart,doc,copies,fills,transforms,pane,transparent,axis,evt,drawing,endpoint,cropCenter,hud,plot,container};
}
test('Chart-only opt-in, exact primary touch or pen, no mouse or locked/hidden start',()=>{
  const source=read('apps/mapping/js/ict-workspace/chart-view.js');
  assert.match(source,/drawingMagnifier:\s*!homeMode\s*&&\s*element\.id\s*===\s*'chart'\s*&&\s*element\.dataset\?\.liveStudio\s*===\s*'true'/);
  for(const [options,event] of [
    [{enabled:false},{}],[{}, {pointerType:'mouse'}],[{}, {primary:false}],
    [{locked:true},{}],[{hidden:true},{}]
  ]){
    const f=fixture(options);
    f.chart.activeTool='trend';f.chart.handlePointerDown(f.evt(100,220,event));
    assert.equal(f.chart.magnifierGesture==null,true);
    assert.equal(f.chart.magnifierInset==null,true);
  }
  const f=fixture();f.chart.activeTool='trend';f.chart.handlePointerDown(f.evt(100,220,{pointerType:'pen'}));
  assert.equal(f.chart.magnifierInset.node.hidden,false);
  assert.equal(f.chart.magnifierInset.node.getAttribute('aria-hidden'),'true');
});
test('Handle start is exactly at existing endpoint, not the jittered fingertip; reticle and vector share crop',()=>{
  const f=fixture();f.drawing();
  f.chart.handlePointerDown(f.evt(88,226,{target:f.endpoint()}));
  assert.equal(f.chart.magnifierGesture.mode,'handle');
  assert.equal(f.chart.magnifierInset.node.hidden,false);
  const center=f.cropCenter();near(center.x,80);near(center.y,220);
  const aim=f.chart.magnifierInset.svg.querySelector('.practice-drawing-magnifier-aim');
  assert.match(aim.getAttribute('transform'),/^translate\(80 220\)/);
  assert.equal(aim.querySelector('circle').getAttribute('fill'),null);
  assert.equal(aim.getAttribute('fill'),'none');
  assert.equal(aim.querySelectorAll('line').length,4);
  const clone=f.chart.magnifierInset.svg.querySelector('.practice-drawing.is-selected');
  assert.equal(clone.getAttribute('data-drawing-id'),null);
  assert.ok(clone.querySelectorAll('line').every(e=>e.getAttribute('pointer-events')===null));
  assert.equal(f.chart.magnifierInset.svg.querySelectorAll('.practice-drawing-handle').length,0);
  assert.equal(f.container.children.includes(f.chart.magnifierInset.node),true);
  assert.equal(f.chart.overlay.children.includes(f.chart.magnifierInset.node),false);
});
test('Dragging either endpoint with magnet aligns to actual OHLC and persisted price; release clears inset',()=>{
  for(const index of [0,1]){
    const f=fixture();f.drawing();const c=f.chart;c.magnetMode='strong';
    c.handlePointerDown(f.evt(index===0?80:180,index===0?220:300,{target:f.endpoint(index)}));
    c.handlePointerMove(f.evt(126,132));
    near(f.cropCenter().x,130);near(f.cropCenter().y,130);
    assert.equal(c.drawings[0].points[index].price,2670);
    assert.equal(c.drawings[0].points[index].time,4900);
    c.handlePointerUp(f.evt(126,132));
    assert.equal(c.magnifierGesture,null);assert.equal(c.magnifierInset.node.hidden,true);
    assert.equal(c.drawings[0].points[index].price,2670);assert.equal(c.history.length,1);
    assert.equal(c.undo(),true);assert.equal(c.redo(),true);assert.equal(c.drawings[0].points[index].price,2670);
  }
});
test('Rectangle crossed and midpoint handles track actual geometry and cancel rolls back unchanged history',()=>{
  for(const [timeIndex,priceIndex] of [[0,1],[-1,0],[1,-1]]){
    const f=fixture();const d=f.drawing('rectangle');const c=f.chart;
    c.handlePointerDown(f.evt(140,220,{target:f.endpoint(timeIndex,priceIndex)}));
    c.handlePointerMove(f.evt(155,245));
    const a=c.drawings[0].points[0],b=c.drawings[0].points[1];
    const tx=timeIndex===-1?(a.time+b.time)/2:c.drawings[0].points[timeIndex].time;
    const py=priceIndex===-1?(a.price+b.price)/2:c.drawings[0].points[priceIndex].price;
    near(f.cropCenter().x,(tx-1000)/30);near(f.cropCenter().y,2800-py);
    c.handlePointerCancel({pointerId:2});
    assert.notEqual(c.magnifierGesture,null);
    c.handlePointerCancel({pointerId:1});
    assert.equal(c.magnifierGesture,null);assert.equal(c.magnifierInset.node.hidden,true);
    assert.deepEqual(JSON.parse(JSON.stringify(c.drawings[0].points)),JSON.parse(JSON.stringify(d.points)));
    assert.equal(c.history.length,0);
  }
});
test('Trendline and ray draft supports drag and tap-tap; aim offset follows existing engine, not raw finger',()=>{
  for(const tool of ['trend','ray','extended']){
    const f=fixture();const c=f.chart;c.activeTool=tool;c.options.aim=true;
    c.handlePointerDown(f.evt(100,252));near(f.cropCenter().x,100);near(f.cropCenter().y,220);
    c.handlePointerMove(f.evt(170,272));near(f.cropCenter().x,170);near(f.cropCenter().y,240);
    c.handlePointerUp(f.evt(170,272));
    assert.equal(c.magnifierInset.node.hidden,true);assert.equal(c.drawings.length,1);
    assert.equal(c.drawings[0].points[1].price,2560);
  }
  const f=fixture();const c=f.chart;c.activeTool='trend';
  c.handlePointerDown(f.evt(80,220));c.handlePointerUp(f.evt(80,220));
  assert.ok(c.tapAnchor);assert.equal(c.drawings.length,0);assert.equal(c.magnifierInset.node.hidden,true);
  c.handlePointerDown(f.evt(140,260));assert.equal(c.magnifierInset.node.hidden,false);
  c.handlePointerUp(f.evt(140,260));assert.equal(c.drawings.length,1);assert.equal(c.magnifierInset.node.hidden,true);
});
test('Crop uses per-canvas DPR, clips every edge, ignores axis, and retains transparent source at exact center',()=>{
  const f=fixture({scale:1,dpr:2});const c=f.chart;c.activeTool='trend';
  c.handlePointerDown(f.evt(0,0));
  assert.equal(c.magnifierInset.node.hidden,false);
  assert.equal(c.magnifierInset.canvas.width,256);assert.equal(c.magnifierInset.canvas.height,184);
  const first=f.copies.find(a=>a[0]===f.pane),layer=f.copies.find(a=>a[0]===f.transparent);
  assert.ok(first&&layer);assert.ok(f.copies.every(a=>a[0]!==f.axis));
  for(const [i,v] of [[1,0],[2,0],[3,51.2],[4,36.8],[5,64],[6,46],[7,64],[8,46]])near(first[i],v);
  near(layer[3],76.8);near(layer[4],55.2);
  near(f.cropCenter().x,0);near(f.cropCenter().y,0);
  for(const [x,y] of [[320,0],[320,500],[0,500]]){
    f.copies.length=0;c.handlePointerMove(f.evt(x,y));
    near(f.cropCenter().x,x);near(f.cropCenter().y,y);
    assert.ok(f.copies.length);assert.ok(f.copies.every(a=>a[0]!==f.axis));
    for(const a of f.copies){assert.ok(a.slice(1).every(x=>x>=0));assert.ok(a[1]+a[3]<=a[0].width+1e-8);assert.ok(a[2]+a[4]<=a[0].height+1e-8);}
  }
});
test('Visual scale and fractional DPR do not offset the target or distort per-pane source units',()=>{
  const f=fixture({scale:.75,dpr:3});const c=f.chart;
  c.activeTool='trend';c.handlePointerDown(f.evt(0,0));
  assert.equal(c.magnifierInset.node.hidden,false);
  const box=c.magnifierInset.svg.getAttribute('viewBox').split(' ').map(Number);
  near(box[0]+box[2]/2,0);near(box[1]+box[3]/2,0);
  near(box[2],108/(.75*2.5));near(box[3],92/(.75*2.5));
  assert.equal(c.magnifierInset.canvas.width,216);
  assert.equal(c.magnifierInset.canvas.height,184);
});
test('No magnifier on body movement, ruler, path or unrelated tools; invalidation, TF change and tool switch hide it',()=>{
  for(const tool of ['measure','path','rectangle','horizontal','priceRange','longPosition']){
    const f=fixture();f.chart.activeTool=tool;f.chart.handlePointerDown(f.evt(100,220));
    assert.equal(f.chart.magnifierGesture==null,true,tool);
  }
  const f=fixture();f.drawing();const c=f.chart;
  const body=c.staticLayer.querySelector('.practice-drawing.is-selected');
  c.handlePointerDown(f.evt(110,250,{target:body}));assert.equal(c.magnifierGesture==null,true);
  c.handlePointerUp(f.evt(110,250));
  c.handlePointerDown(f.evt(80,220,{target:f.endpoint()}));
  c.options.timeframeSeconds=900;c.renderLiveLayer();assert.equal(c.magnifierInset.node.hidden,true);
  c.handlePointerCancel();
  c.handlePointerDown(f.evt(80,220,{target:f.endpoint()}));assert.equal(c.magnifierInset.node.hidden,false);
  c.setDrawingsLocked(true);assert.equal(c.magnifierInset.node.hidden,true);
  c.handlePointerCancel();c.setDrawingsLocked(false);c.activeTool='trend';
  c.handlePointerDown(f.evt(80,220));c.setTool(null);assert.equal(c.magnifierInset.node.hidden,true);
});
test('Inset positioning stays out of HUD, uses stable corner, never enters layout or pointer hit testing',()=>{
  const f=fixture();const c=f.chart;c.activeTool='trend';c.handlePointerDown(f.evt(60,220));
  const inset=c.magnifierInset.node;const original=c.magnifierGesture.corner;
  assert.equal(original,'tr');
  c.handlePointerMove(f.evt(63,223));assert.equal(c.magnifierGesture.corner,original);
  c.handlePointerMove(f.evt(298,28));assert.notEqual(c.magnifierGesture.corner,original);
  const css=read('apps/mapping/css/live-chart.css');
  assert.match(css,/practice-drawing-magnifier \{\s*position:absolute;z-index:4/);
  assert.match(css,/practice-drawing-magnifier \* \{pointer-events:none!important/);
  c.handlePointerUp(f.evt(298,28));assert.equal(inset.hidden,true);
});
