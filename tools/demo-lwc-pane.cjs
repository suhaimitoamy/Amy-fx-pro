// Local only. Run after building the experimental PWA with external Playwright.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve('build/pwa/assets/apps/academy/trading-practice');
const {candles}=require(path.join(root,'assets/data/xauusd-m1-sample.json'));
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const p=await browser.newPage({isMobile:true,hasTouch:true,deviceScaleFactor:2,viewport:{width:390,height:844}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.setContent(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
      <style>
        body{margin:0;background:#0b111a;color:#d2deef;font:14px system-ui}
        header,footer{padding:16px}small,footer,a{color:#98aac1;font-size:12px}
        header{display:flex;align-items:center;justify-content:space-between}
        #plot{height:calc(100vh - 140px)}
      </style>
      <header><b>XAU/USD · M1</b><small>Sampel historis · Januari 2025</small></header>
      <div id="plot"></div>
      <footer>TradingView Lightweight Charts™<br>Copyright (с) 2025 TradingView, Inc. <a href="https://www.tradingview.com/">https://www.tradingview.com/</a></footer>`);
    await p.addScriptTag({path:path.join(root,'vendor/lightweight-charts.standalone.production.js')});
    const report=await p.evaluate(async rows=>{
      const L=LightweightCharts,host=document.getElementById('plot');
      const chart=L.createChart(host,{localization:{locale:'id-ID'},width:host.clientWidth,height:host.clientHeight,
        layout:{background:{color:'#0b111a'},textColor:'#a8b3c4'},
        grid:{vertLines:{color:'#17202d'},horzLines:{color:'#17202d'}},
        timeScale:{timeVisible:true,secondsVisible:false}});
      const bars=chart.addSeries(L.CandlestickSeries,{upColor:'#2dd4bf',downColor:'#fb7185',borderVisible:false});
      const range=chart.addSeries(L.HistogramSeries,{title:'High − Low',color:'#529ee7',priceLineVisible:false},1);
      bars.setData(rows.map(([time,open,high,low,close])=>({time,open,high,low,close})));
      range.setData(rows.map(([time,,high,low])=>({time,value:high-low})));
      const draw=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      chart.timeScale().setVisibleLogicalRange({from:rows.length-48,to:rows.length+2});
      await draw();
      const heights=()=>chart.panes().map(pane=>pane.getHeight()),before=heights();
      chart.panes()[1].setHeight(164);await draw();
      return {version:L.version(),bars:bars.data().length,histogram:range.data().length,before,after:heights()};
    },candles);
    console.log(report);
    assert.deepEqual(errors,[]);
    assert.equal(report.version,'5.4.0');
    assert.equal(report.bars,4320);assert.equal(report.histogram,report.bars);
    assert.equal(report.after.length,2);assert.ok(report.after[0]>report.before[0]);
    assert.ok(Math.abs(report.after[1]-164)<=1);
    await p.screenshot({path:'build/lwc-pane.png'});
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
