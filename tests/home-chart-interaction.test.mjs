import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {HOME_DRAWING_KEY,migrateHomeDrawings,mountHomeDrawingControls} from '../app/src/main/assets/home-chart-interaction.js';
const read=f=>readFileSync('app/src/main/assets/'+f,'utf8');
const drawingContext={Date,Math,JSON};
vm.runInNewContext(read('apps/academy/trading-practice/assets/js/drawing-core.js'),drawingContext);
const normalize=drawingContext.AmyPracticeDrawing.normalizeDrawing;
function storage(init={}){
  const a=new Map(Object.entries(init));return {a,getItem:k=>a.has(k)?a.get(k):null,setItem:(k,v)=>a.set(k,v)};
}
test('Home copies valid legacy drawings once without touching Mapping or legacy keys',()=>{
  const t=1797000000,legacy=JSON.stringify([{type:'zone',id:'z',points:[{time:t,price:101},{time:t+900,price:100}]},{type:'line',id:'l',points:[{time:t,price:99}]},{type:'target100',id:'p',points:[{time:t,price:100}],entry:100,tp:110,sl:96.5,isBuy:true},{id:'invalid',type:'zone',points:[]}]);
  const st=storage({'amyfx.manual_drawings.M15':legacy,'amyfx.live.drawings.v1':'["mapping-owned"]'});
  const r=migrateHomeDrawings(st,normalize);assert.equal(r.ready,true);assert.equal(r.migrated,3);assert.equal(r.skipped,1);
  const saved=st.getItem(HOME_DRAWING_KEY),items=JSON.parse(saved);assert.deepEqual(items.map(x=>x.type),['rectangle','horizontal','longPosition']);
  assert.ok(items.every(x=>x.frames[0]==='M15'));assert.equal(st.getItem('amyfx.manual_drawings.M15'),legacy);
  assert.equal(st.getItem('amyfx.live.drawings.v1'),'["mapping-owned"]');
  st.setItem('amyfx.manual_drawings.M15','[]');assert.equal(migrateHomeDrawings(st,normalize).migrated,0);assert.equal(st.getItem(HOME_DRAWING_KEY),saved);
});
test('Unreadable legacy and new Home drawings are preserved without destructive overwrite',()=>{
  const corrupted=storage({[HOME_DRAWING_KEY]:'garbled','amyfx.manual_drawings.M5':'[]'});
  assert.equal(migrateHomeDrawings(corrupted,normalize).ready,false);assert.equal(corrupted.getItem(HOME_DRAWING_KEY),'garbled');
  const old=storage({'amyfx.manual_drawings.M5':'not json'});assert.equal(migrateHomeDrawings(old,normalize).ready,false);assert.equal(old.getItem(HOME_DRAWING_KEY),null);
});
function fixture({studio=false,home=true}={}){
  let range={from:10,to:40},autoScale=false,priceRange={from:91,to:108},config,restores=0,storageKey,removed=0;
  const options=[];
  const timeScale={getVisibleLogicalRange:()=>range,setVisibleLogicalRange:r=>{range={...r};restores++;}};
  const priceScale={options:()=>({autoScale}),getVisibleRange:()=>priceRange,setVisibleRange:r=>priceRange={...r},applyOptions:o=>{if('autoScale'in o)autoScale=o.autoScale;}};
  const series={setData(){},setMarkers(){},removePriceLine(){},createPriceLine(){return{};}};
  const chart={applyOptions(o){options.push(o);if(o.width){range={from:58,to:106};}},timeScale:()=>timeScale,priceScale:()=>priceScale,
    addCandlestickSeries:()=>series,resize(){range={from:58,to:106};autoScale=true;priceRange={from:0,to:1};},remove(){removed++;}};
  function CandleChart(el,opts){storageKey=opts.storageKey;this.options=opts;this.chart=chart;this.series=series;this.candles=[];this.setTool=()=>{};this.scheduleDrawingSync=()=>{};this.resize=()=>{const v=opts.captureViewport?.(chart);chart.resize();opts.restoreViewport?.(chart,v);};this.destroy=()=>{removed++};}
  const c={isGoldHoliday:()=>false,window:{LightweightCharts:{createChart:(_,opts)=>{config=opts;return chart;}},addEventListener(){},removeEventListener(){},...(studio?{AmyCandleChart:{CandleChart},AmyStudioTools:{}}:{})},
    document:{documentElement:{dataset:{}}},createIctCanvas:()=>({update(){},invalidate(){},destroy(){}})};
  vm.runInNewContext(read('apps/mapping/js/ict-workspace/chart-view.js').replace(/^import .*;\n/gm,'').replace(/export function/g,'function').replace(/export const/g,'const'),c);
  const el={clientWidth:360,clientHeight:340,dataset:home?{}:{liveStudio:'true'}};
  const view=c.createPriceChart(el,home?{mode:'home',storageKey:HOME_DRAWING_KEY,touchAxes:true}:{touchAxes:true});
  return {view,el,options,get range(){return range;},get autoScale(){return autoScale;},get priceRange(){return priceRange;},get config(){return config;},get storageKey(){return storageKey;},get removed(){return removed;},get restores(){return restores;}};
}
test('Fallback Home keeps custom price and logical viewport on 360→700→360 and fullscreen',()=>{
  const f=fixture();const before=f.view.captureViewport();assert.equal(f.config.handleScroll.vertTouchDrag,false);
  f.view.setFullscreen(true);assert.equal(f.options.at(-1).handleScroll.vertTouchDrag,true);assert.equal(f.options.at(-1).handleScale.pinch,true);
  f.el.clientWidth=700;f.view.resize();assert.deepEqual(f.range,{from:10,to:40});assert.equal(f.autoScale,false);assert.deepEqual(f.priceRange,{from:91,to:108});
  f.view.setFullscreen(false);f.el.clientWidth=360;f.view.resize();f.view.restoreViewport(before);
  assert.deepEqual(f.range,{from:10,to:40});assert.equal(f.options.filter(o=>o.handleScroll).at(-1).handleScroll.vertTouchDrag,false);
  f.view.destroy();assert.equal(f.removed,1);
});
test('Home surface shares CandleChart but uses a distinct namespace and normal scroll policy',()=>{
  const h=fixture({studio:true}),m=fixture({studio:true,home:false});
  assert.equal(h.storageKey,HOME_DRAWING_KEY);assert.equal(m.storageKey,'amyfx.live.drawings.v1');
  assert.equal(h.options.find(o=>o.handleScroll)?.handleScroll.vertTouchDrag,false);
  h.view.setFullscreen(true);h.el.clientWidth=700;h.view.resize();assert.deepEqual(h.range,{from:10,to:40});assert.equal(h.autoScale,false);
  h.view.destroy();assert.equal(h.removed,1);
});
test('Home markup includes only chart controls, with full gesture ownership scoped to fullscreen',()=>{
  const html=read('index.html'),app=read('app.js'),css=read('styles.css');
  assert.match(html,/drawing-core\.js/);assert.match(html,/chart-engine\.js/);assert.match(html,/studio-tools\.js/);
  assert.match(app,/id="home-chart-drawing-tools"/);assert.match(app,/data-home-chart="undo"/);assert.match(app,/data-home-chart="delete"/);
  assert.match(css,/\.home-price-panel\.is-fullscreen #home-price-chart[^\{]*\{touch-action:none!important\}/);
  assert.doesNotMatch(read('home-price-chart.js'),/mountLiveStudio|createManualDrawingTool/);
});

test('Real CandleChart resize invokes Home preservation hooks without forcing price autoscale',()=>{
  const ctx={document:{body:{classList:{contains:()=>false}}}};
  vm.runInNewContext(read('apps/academy/trading-practice/assets/js/chart-engine.js'),ctx);
  let range={from:12,to:47},auto=false,opts,restored=0;
  const view={container:{clientWidth:700,clientHeight:410},options:{mode:'home',captureViewport:()=>({range:{...range},auto}),restoreViewport:(_,saved)=>{range=saved.range;auto=saved.auto;restored++;}},
    chart:{applyOptions(x){opts=x;range={from:50,to:102};auto=true;}},syncOverlaySize(){},renderDrawings(){}};
  ctx.AmyCandleChart.CandleChart.prototype.resize.call(view);
  assert.equal(opts.width,700);assert.equal(opts.height,410);assert.equal(restored,1);
  assert.deepEqual(range,{from:12,to:47});assert.equal(auto,false);
  assert.equal(opts.rightPriceScale.autoScale,undefined);
});

test('Home drawing controller owns only its controls and restores pan/cleanup on exit',()=>{
  function control(dataset={}){const listeners=new Map();return {dataset,listeners,disabled:false,value:'',textContent:'',
    addEventListener:(n,f)=>listeners.set(n,f),removeEventListener:(n,f)=>{if(listeners.get(n)===f)listeners.delete(n);},
    fire:function(n){listeners.get(n)?.({currentTarget:this});}};}
  const pick=control(),note=control(),buttons=['pan','select','undo','redo','delete','reset'].map(name=>control({homeChart:name}));
  const bar={hidden:false,querySelector:q=>q==='select'?pick:note,querySelectorAll:()=>buttons};const actions=[];
  const c={onDrawingState(){},options:{},history:[],redoHistory:[],setTool(t){actions.push(['tool',t]);this.notify('');},
    notify(message){this.onDrawingState({activeTool:null,selectedId:null,message})},undo(){actions.push(['undo']);},redo(){actions.push(['redo']);},deleteSelected(){actions.push(['delete']);},scheduleDrawingSync(){actions.push(['repaint']);}};
  const v={surface:c,autoPrice:()=>actions.push(['reset'])},orig=c.onDrawingState;
  const dock=mountHomeDrawingControls({querySelector:()=>bar},v,{ready:true,skipped:0});
  assert.equal(bar.hidden,true);pick.value='trend';pick.fire('change');assert.deepEqual(actions,[]);
  dock.setFullscreen(true);assert.equal(bar.hidden,false);pick.value='rectangle';pick.fire('change');assert.ok(actions.some(a=>a[0]==='tool'&&a[1]==='rectangle'));
  buttons.find(b=>b.dataset.homeChart==='reset').fire('click');assert.ok(actions.some(a=>a[0]==='reset'));
  dock.setTf('M5');assert.equal(c.options.timeframeSeconds,300);
  dock.setFullscreen(false);assert.equal(bar.hidden,true);const count=actions.length;pick.value='trend';pick.fire('change');assert.equal(actions.length,count);
  dock.destroy();assert.equal(c.onDrawingState,orig);assert.equal(pick.listeners.size,0);assert.ok(buttons.every(b=>b.listeners.size===0));
});
test('Home annotation editor stays within the visible fullscreen panel',()=>{
  const parents=[];
  const make=tag=>({tag,children:[],setAttribute(){},appendChild(x){this.children.push(x);},addEventListener(){},focus(){}});
  const panel={appendChild(f){parents.push(['home',f]);}},body={appendChild(f){parents.push(['body',f]);}};
  const ctx={document:{body,createElement:make}};
  vm.runInNewContext(read('apps/academy/trading-practice/assets/js/chart-engine.js'),ctx);
  const c={options:{mode:'home'},container:{closest:()=>panel},removeTextEditor(){},setTool(){},drawings:[]};
  ctx.AmyCandleChart.CandleChart.prototype.openTextEditor.call(c,'text',{time:123,price:100});
  assert.equal(parents[0][0],'home');assert.equal(parents[0][1].className,'practice-drawing-editor');
});
