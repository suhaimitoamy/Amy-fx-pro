import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const assets=new URL('../app/src/main/assets/apps/academy/trading-practice/assets/js/',import.meta.url);
const env=vm.createContext({requestAnimationFrame(){}});
env.window=env;
for(const script of ['practice-core','drawing-core','chart-engine','studio-tools']){
  vm.runInContext(fs.readFileSync(new URL(script+'.js',assets),'utf8'),env);
}
const model=env.AmyPracticeDrawing;
const chart=()=>Object.assign(Object.create(env.AmyCandleChart.CandleChart.prototype),{
  model,draftPoints:[],options:{studio:true,timeframeSeconds:300,allowDrawingProjection:true},drawingTimeBoundary:500,
  plotWidth:()=>320,plotHeight:()=>600,series:{coordinateToPrice:y=>2800-y},
  screenPoint:p=>({x:p.time/10,y:2800-p.price}),chart:{timeScale:()=>({coordinateToTime:x=>x*10})}
});
const pts=[{time:100,price:2600},{time:200,price:2620},{time:300,price:2590}];

test('Studio keeps style, labels, coordinates and visibility across save, clone and undo',()=>{
  const c=chart();
  for(const type of model.SUPPORTED){
    const n=model.requiredPoints(type);
    assert.ok(n>0);
    assert.equal(model.create(type,pts.slice(0,n-1)),null);
    const d=model.create(type,pts.slice(0,n),{frames:['M5'],name:'uji',anchor:'end',fontSize:16,fill:.3,
      text:'tes',group:'grup',style:{width:3,lineStyle:'dotted'},replayCreatedAt:500});
    assert.deepEqual(model.clone(JSON.parse(JSON.stringify(d))),d);
    const moved=model.move(d,500,10);
    assert.equal(moved.points[0].time,600);
    assert.equal(d.points[0].price,2600);
    assert.equal(c.isDrawingVisible(moved),true);
    assert.equal(c.isDrawingVisible({...moved,frames:['H1']}),false);
    assert.equal(c.isDrawingVisible({...moved,replayCreatedAt:501},true),false);
  }
  Object.assign(c,{drawings:[model.create('triangle',pts)],history:[],saveDrawings(){},notify(){},renderDrawings(){}});
  c.remember();
  c.drawings[0].name='diubah';
  c.undo();
  assert.equal(c.drawings[0].name,'');
  c.redo();
  assert.equal(c.drawings[0].name,'diubah');
});

test('One tap creates valid long and short projections without a trade operation',()=>{
  for(const tool of ['longPosition','shortPosition']){
    const c=chart(),point={x:280,y:200,price:2600,time:2800};
    let result;
    Object.assign(c,{gestureStart:point,activeTool:tool,pointFromEvent:()=>point,
      addDrawing:(type,points)=>{result=model.create(type,points);},flushPendingCandles(){}});
    c.handlePointerUp({preventDefault(){},stopPropagation(){}});
    const stats=model.positionStats(result);
    assert.ok(stats.valid);
    assert.equal(stats.rr,2);
    assert.equal(stats.entry,2600);
    assert.ok(result.points[1].time<point.time);
  }
});

test('Heikin Ashi updates only the displayed series and never rewrites the execution candles',()=>{
  const c=chart(), shown=[];
  const first=[{time:100,open:100,high:120,low:90,close:110}];
  const second={time:200,open:110,high:125,low:105,close:120};
  Object.assign(c,{chartStyle:'heikin',candles:[],syncIndicatorSeries(){},scheduleDrawingSync(){},
    series:{setData:bars=>shown.push(...bars),update:v=>shown.push(v)}});
  c.setCandles(first,false);
  c.setCandles([...first,second],false);
  assert.equal(shown[1].open,105);
  assert.equal(shown[1].close,115);
  assert.equal(c.candles[1].close,120);
  assert.equal(second.open,110);
  c.setCandles([...first,{...second,close:124}],false);
  assert.equal(shown[2].close,116);
  assert.equal(c.candles[1].close,124);
});

test('Replay tools draw their geometry from the visible candle series',()=>{
  const c=chart();
  Object.assign(c,{candles:pts.map(p=>({time:p.time,close:p.price})),svgElement:(type,props)=>({type,...props}),
    appendLine:(g,a,b)=>g.appendChild({a,b}),appendLabel:(g,p,y,text)=>g.appendChild({text})});
  for(const tool of ['cross','ray','extended','flat','regression','fibChannel','fibTime','rotated','triangle',
    'ellipse','forecast','callout','dateRange','ob','fvg','liquidity','ote','premium','discount']){
    const rendered=[];
    const drawing=model.create(tool,pts.slice(0,model.requiredPoints(tool)));
    assert.equal(env.AmyStudioTools.render(c,{appendChild:v=>rendered.push(v)},drawing,drawing.points.map(c.screenPoint),'#fff'),true,tool);
    assert.ok(rendered.length,tool);
    assert.doesNotMatch(JSON.stringify(rendered),/NaN|Infinity/);
  }
});
