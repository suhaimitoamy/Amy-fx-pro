// Optional cases for verify-indicator-mobile.cjs. Observe actual surfaces in the
// test context without replacing the app's candle, drawing or indicator logic.
const assert=require('node:assert/strict');
exports.observe=function(){
  Object.defineProperty(window,'AmyCandleChart',{configurable:true,set(api){
    Object.defineProperty(window,'AmyCandleChart',{value:api});
    window.surfaces={};
    const proto=api.CandleChart.prototype,create=proto.createMainSeries;
    proto.createMainSeries=function(...args){
      surfaces[this.container.id]=this;
      const s=create.apply(this,args),line=s.createPriceLine;
      this.testLines=[];
      s.createPriceLine=(options)=>{
        const result=line.call(s,options);
        this.testLines.push(result);
        return result;
      };
      return s;
    };
    const lib=window.LightweightCharts;
    if(lib.createSeriesMarkers)window.LightweightCharts={...lib,createSeriesMarkers(...args){
      return window.testMarkers=lib.createSeriesMarkers(...args);
    }};
  }});
};

exports.verify=async function({mode,p,click,btn,open,check,close,selectTf,stats,ready,dismiss,wait,cat,raw,home,setMode}){
  const version=await p.evaluate(()=>LightweightCharts.version());
  console.log(mode,version,p.url());
  assert.equal(cat.length,66);
  assert.equal(raw.length,4320);
  await p.waitForFunction(()=>window.surfaces?.chart?.series);
  if(mode==='guided-lwc'){
    await p.selectOption('#exerciseCategory','mudah');
    await click('#startSession');
    const count=()=>p.evaluate(()=>(window.testMarkers||surfaces.chart.series).markers().length);
    const markers=await count();
    assert.ok(markers>0);
    await click('#toggleBlindMode');assert.equal(await count(),0);
    await click('#toggleBlindMode');assert.equal(await count(),markers);
    await click('#exerciseChoices button');
    await click('#nextExercise');
    assert.ok(await count()>0);
    console.log('Guided markers',markers,0,markers,await count());
    return;
  }
  await p.waitForFunction(()=>surfaces.chart.series.data().length>10);
  const state=()=>p.evaluate(()=>{
    const c=surfaces.chart,scale=c.chart.timeScale(),data=c.series.data(),bar=data.at(-5);
    const range=scale.getVisibleLogicalRange(),price=bar.close??bar.value;
    return {bars:data.length,last:data.at(-1).time,style:c.chartStyle,
      span:range.to-range.from,from:range.from,plugins:!!c.openChartsPlugins,
      timeError:scale.coordinateToTime(scale.timeToCoordinate(bar.time))-bar.time,
      priceError:Math.abs(price-c.series.coordinateToPrice(c.series.priceToCoordinate(price)))};
  });
  const initial=await state();console.log(initial);
  assert.equal(initial.timeError,0);assert.ok(initial.priceError<1e-7);
  assert.ok(initial.plugins);
  if(mode==='split-panel-lwc'){
    await btn('analysis');await btn('layout');await btn('layout4');await wait(700);await open();
    for(const name of ['Utama','Split','Pane 3','Pane 4']){
      await p.locator('.ai-panes button').getByText(name,{exact:true}).click();
      await click('.ai-oscillator button');
    }
    await close();
    const heights=()=>p.evaluate(()=>Object.values(surfaces).map(c=>c.chart.panes().length));
    await p.waitForFunction(()=>document.querySelectorAll('.amy-rsi-readout').length===3);
    await wait(400);
    assert.deepEqual(await heights(),[2,2,2,1]);
    assert.equal(await p.evaluate(()=>{
      const cv=document.querySelector('#labChart4 .amy-indicator-canvas');
      return cv.hidden||!cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data.some(v=>v);
    }),true,'H4 has only six candles, no placeholder over price');
    await setMode('blind');await wait(350);
    assert.deepEqual(await heights(),[1,1,1,1]);
    await setMode('manual');
    await p.waitForFunction(()=>document.querySelectorAll('.amy-rsi-readout').length===3);
    assert.deepEqual(await heights(),[2,2,2,1]);
    console.log('RSI on four timeframes, insufficient H4 and Blind OK');
    return;
  }
  if(mode==='panel-lwc'||mode==='live-panel-lwc'){
    const live=mode.startsWith('live');
    const summary=()=>p.evaluate(()=>{
      const c=surfaces.chart,panes=c.chart.panes(),values=panes[1]?.getSeries()[0]?.data()||[];
      return {heights:panes.map(q=>q.getHeight()),overlay:c.overlay.getBoundingClientRect().height,
        top:c.container.getBoundingClientRect().y,points:values.length,last:values.at(-1)?.time,
        readout:document.querySelector('#chart .amy-rsi-readout')?.textContent};
    });
    const two=async()=>{
      await p.waitForFunction(()=>surfaces.chart.chart.panes()[1]?.getSeries()[0]?.data().length>0);
      await wait(180);
      const s=await summary();
      assert.equal(s.heights.length,2);
      assert.equal(s.heights[0],s.overlay);
      assert.ok(s.last<=(await state()).last);
      assert.match(s.readout,/RSI 14/);
      return s;
    };
    await open();await check(60);await check(41);
    await p.fill('input[placeholder="Cari indikator"]','RSI');
    await click('.ai-oscillator button');await close();await ready();
    const before=await two();
    const touch=await p.context().newCDPSession(p);
    const send=(type,y)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:140,y,id:1}]:[]});
    const boundary=before.top+before.overlay;
    await send('touchStart',boundary);
    for(let i=1;i<=12;i++){await send('touchMove',boundary-5*i);await wait(25)}
    await send('touchEnd');await wait(350);
    const after=await two();
    assert.ok(after.heights[1]>before.heights[1]+35);
    console.log('RSI resize',before,after);
    if(live){
      await send('touchStart',300);await wait(800);
      const held=await summary();
      assert.notEqual(held.readout,after.readout);
      assert.match(held.readout,/· [0-9]+[.][0-9]+/);
      console.log('hold',held.readout);
      await send('touchEnd');await p.touchscreen.tap(210,310);await dismiss();
      await click('#btn-chart-draw');await click('#rsDock');await btn('tree');await dismiss();
      await click('.rs-favorites [data-tool="horizontal"]');
      await p.touchscreen.tap(150,300);
      await p.waitForSelector('#chart .practice-drawing');
      await btn('trash');await wait(200);
      assert.equal(await p.evaluate(()=>surfaces.chart.drawings.length),0);
      await btn('undo');await wait(150);
      assert.equal(await p.evaluate(()=>surfaces.chart.drawings.length),1);
      await selectTf('M5');await two();
    }else{
      await click('[data-step="-1"]:visible');await wait(400);
      const rewound=await two();
      assert.ok(rewound.last<before.last);
      assert.ok(Math.abs(rewound.heights[1]-after.heights[1])<2);
      await btn('analysis');await p.selectOption('#chartStyleSelect','line');await dismiss();await two();
      await setMode('blind');await wait(350);
      const hidden=await summary();
      assert.equal(hidden.heights.length,1);assert.equal(hidden.readout,undefined);
      assert.equal(await p.locator('.ai-tables,.amy-indicator-legend button').count(),0);
      await setMode('manual');await two();
    }
    await p.waitForFunction(()=>document.querySelectorAll('#chart .amy-indicator-legend .ai-ok').length===2);
    await click('#chart .amy-indicator-legend button');
    const action=label=>p.getByText(label,{exact:true}).first().click();
    await action('Tabel di chart');await action('Sembunyikan tabel');await action('Baca tabel');
    assert.ok(await p.locator('.ai-tables tr').count()>5);
    await action('Kembali');
    const rsi=p.locator('.ai-summary').filter({hasText:'RSI'});
    await rsi.getByText('Sembunyikan',{exact:true}).click();await wait(250);
    assert.equal((await summary()).heights.length,1);
    await rsi.getByText('Tampilkan',{exact:true}).click();await two();
    await rsi.getByText('Atur',{exact:true}).click();
    await p.locator('.ai-card input[type=number]').first().fill('10');
    await p.locator('.ai-card input[type=number]').first().blur();
    await p.waitForFunction(()=>document.querySelector('#chart .amy-rsi-readout')?.textContent.includes('RSI 10'));
    await action('Kembali');await rsi.getByText('Lepas',{exact:true}).click();await close();
    assert.equal((await summary()).heights.length,1);
    return;
  }
  if(mode==='replay-lwc'){
    await click('[data-step="1"]:visible');await wait(350);
    assert.ok((await state()).last>initial.last);
    await click('[data-step="-1"]:visible');await wait(350);
    assert.equal((await state()).last,initial.last);
    await btn('analysis');
    for(const style of ['heikin','hollow','bars','line','area','candles']){
      await p.selectOption('#chartStyleSelect',style);await wait(100);
      const s=await state();assert.equal(s.style,style);assert.equal(s.bars,initial.bars);
    }
    await dismiss();
    await selectTf('M5');
    const m5=await state();console.log('M5',m5);
    assert.equal(m5.bars,initial.bars*3);
    await btn('analysis');await btn('layout');await btn('layout4');await wait(750);
    const panes=()=>p.evaluate(()=>Object.values(surfaces).map(c=>{
      const opts=c.chart.options(),bars=c.series.data();
      return {tf:c.container.dataset.interval,bars:bars.length,last:bars.at(-1)?.time,
        ohlc:['open','high','low','close'].map(k=>bars.at(-1)?.[k]),
        axis:opts.timeScale.visible,crosshair:opts.crosshair.vertLine.labelVisible};
    }));
    const manual=await panes();console.log('manual',manual);
    assert.equal(manual.length,4);
    assert.ok(manual.every(c=>c.bars>0&&c.last<=m5.last&&c.axis));
    assert.ok(new Set(manual.map(c=>c.tf)).size>=3);
    await click('.rs-header [data-r="replay"]');await btn('blind');await dismiss();await wait(350);
    const blind=await panes();console.log('blind',blind);
    assert.equal(blind.length,4);
    assert.ok(blind.every(c=>!c.axis&&!c.crosshair&&c.last<=m5.last));
    // Check partial higher-timeframe candles, including their highs and lows.
    // All panes must stop at the end of the same replayed M5 bar.
    for(const c of [...manual,...blind]){
      const slice=raw.filter(([t])=>t>=c.last&&t<m5.last+300);
      const expected=[slice[0][1],Math.max(...slice.map(r=>r[2])),Math.min(...slice.map(r=>r[3])),slice.at(-1)[4]];
      assert.deepEqual(c.ohlc,expected,c.tf+' OHLC at cursor');
    }
    return;
  }
  assert.equal(mode,'live-lwc');
  await open();await check(60);await check(41);await close();await ready();
  await p.waitForFunction(()=>document.querySelectorAll('#chart .amy-indicator-legend .ai-ok').length===2);
  for(const tf of ['M15','M5']){
    if(tf==='M5'){await selectTf(tf);await ready()}
    const legend=await p.locator('#chart .amy-indicator-legend').boundingBox();
    const plot=await p.locator('#chart').boundingBox();
    assert.ok(Math.abs(legend.x-plot.x)<=10&&Math.abs(legend.y-plot.y)<=10);
    const s=await stats(tf);assert.ok(s.ink>0);assert.deepEqual(s.errors,[]);
  }
  console.log('M5',await state());
  const box=await p.locator('#chart .practice-chart-canvas').boundingBox();
  console.log('box',box);
  const x=Math.round(box.x+box.width*.4),y=Math.round(box.y+box.height*.48);
  const touch=await p.context().newCDPSession(p);
  const send=(type,...points)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:points.map((x,id)=>({id,x,y}))});
  const before=await state();
  await send('touchStart',x-35,x+35);
  for(let i=40;i<=85;i+=5){await send('touchMove',x-i,x+i);await wait(25)}
  await send('touchEnd');await wait(350);
  const zoom=await state();
  await dismiss();await wait(250);
  await send('touchStart',x);
  for(let i=5;i<=80;i+=5){await send('touchMove',x+i);await wait(25)}
  await send('touchEnd');await wait(600);
  const pan=await state();
  await dismiss();
  console.log('pinch/pan',before.span,zoom.span,zoom.from,pan.from);
  assert.ok(zoom.span<before.span);assert.ok(Math.abs(pan.from-zoom.from)>1);
  await click('#btn-chart-draw');await click('#rsList [data-tool="horizontal"]');
  await p.touchscreen.tap(x,y);
  await p.waitForSelector('#chart .practice-drawing');
  await btn('editor');await p.fill('#rsEdit input[name=nameTag]','LWC');
  await p.selectOption('#rsEdit select[name=dash]','dashed');await click('#rsEdit button[type=submit]');
  await p.waitForFunction(()=>surfaces.chart.drawings.some(d=>d.name==='LWC'&&d.style.lineStyle==='dashed'));
  await click('#btn-chart-custom-price-alert');
  await p.fill('#amyfx-alert-input-price','2641.20');
  await p.selectOption('#amyfx-alert-input-direction','CROSS_ABOVE');
  await p.fill('#amyfx-alert-input-note','LWC');
  await click('#amyfx-modal-save');
  await p.waitForFunction(()=>surfaces.chart.testLines.some(l=>l.options().price===2641.20&&l.options().title.includes('LWC')));
  console.log('drawing edited, alert line OK');
  await p.goto(home);await wait(900);
  await click('[data-target="profil"]');
  if(version.startsWith('5.'))await p.waitForSelector('small a[href="https://www.tradingview.com/"]');
  assert.ok((await p.locator('.lux-version').innerText()).includes(await p.evaluate(()=>AmyFXAppVersion.name)));
};
