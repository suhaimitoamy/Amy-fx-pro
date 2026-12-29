import {isGoldHoliday} from '../app/src/main/assets/apps/shared/market-time.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync('app/src/main/assets/'+f,'utf8');
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const OPEN_MARKET_MS=Date.parse('2026-10-20T14:00:00Z');
class OpenMarketDate extends Date {
  constructor(...args){super(...(args.length?args:[OPEN_MARKET_MS]));}
  static now(){return OPEN_MARKET_MS;}
}
function mount(loader,cached={}){
  const nodes=new Map(),events=new Map(),timers=new Map(),draws=[];let serial=0,destroyed=0;
  const node=id=>{if(!nodes.has(id))nodes.set(id,{value:'M15',textContent:'',disabled:false,addEventListener(n,f){this[n]=f;},removeEventListener(n){delete this[n];}});return nodes.get(id);};
  const eventTarget={addEventListener:(n,f)=>events.set(n,f),removeEventListener:n=>events.delete(n)};
  const context={isGoldHoliday,window:{...eventTarget},document:{hidden:false,...eventTarget},Date:OpenMarketDate,AbortController,
    setTimeout:(f,ms)=>{timers.set(++serial,{f,ms});return serial;},clearTimeout:id=>timers.delete(id),
    localStorage:{getItem:key=>cached[key]||null},loadCandles:loader,MARKET_SOURCE_LABEL:'Biquote · ScoreCM · Indikatif',subscribeBiquotePrice:()=>()=>{},loadLocalMarketContext:async()=>({context:null}),analyze:r=>({...r,sourceTime:r.candles.at(-1)?.time||null,fresh:!r.degraded,plan:null}),
    updateDealingRangeBadge:()=>{},
    createPriceChart:()=>({draw:r=>draws.push(r),reset(){},destroy(){destroyed++;}})};
  const code=read('home-price-chart.js').replace(/^import .*;\n/gm,'').replace('export function','function');
  vm.runInNewContext(code,context);const dispose=context.window.AmyHomeChart.mount({querySelector:id=>node(id.slice(1))});
  return {context,nodes,node,events,timers,draws,dispose,get destroyed(){return destroyed;}};
}
test('home chart fetches without visiting Mapping; shared source and stale failure handling',async()=>{
  let failed=false;const calls=[];
  const h=mount(async(tf)=>{calls.push(tf);if(failed)throw Error('offline');return {candles:[{time:1800000000,close:2500}],degraded:false};});
  await flush();assert.deepEqual(calls,['M15','H1']);assert.equal(h.node('home-chart-price').textContent,'2500.00');
  assert.equal(h.node('home-chart-note').textContent,'');
  failed=true;await h.node('home-chart-refresh').click();assert.match(h.node('home-chart-source').textContent,/Referensi lama/);
  assert.equal(h.node('home-chart-price').textContent,'2500.00');assert.match(h.node('home-chart-error').textContent,/gagal/);
  assert.equal([...h.timers.values()].filter(t=>t.ms===60000||t.ms===300000).length,1);
  h.dispose();assert.equal(h.destroyed,1);assert.equal(h.timers.size,0);assert.equal(h.events.size,0);
});
test('timeframe race, hide and disposal cannot repaint obsolete requests',async()=>{
  const pending=[];const h=mount((tf,signal)=>new Promise(resolve=>pending.push({tf,signal,resolve})));
  h.node('home-chart-tf').value='M5';h.node('home-chart-tf').change();
  assert.equal(pending[0].signal.aborted,true);
  pending.slice(2).forEach(p=>p.resolve({candles:[{time:200,close:2600}]}));await flush();
  pending.slice(0,2).forEach(p=>p.resolve({candles:[{time:100,close:2400}]}));await flush();
  assert.equal(h.node('home-chart-price').textContent,'2600.00');assert.match(h.node('home-chart-source').textContent,/M5/);
  h.context.document.hidden=true;h.events.get('visibilitychange')();assert.equal(h.timers.size,0);
  h.context.document.hidden=false;h.events.get('visibilitychange')();h.dispose();
  pending.slice(4).forEach(p=>p.resolve({candles:[{time:300,close:2700}]}));await flush();
  assert.equal(h.node('home-chart-price').textContent,'2600.00');assert.equal(h.timers.size,0);
});
test('silent browser select restoration cannot apply a delayed old timeframe response',async()=>{
  const pending=[];const h=mount((tf,signal)=>new Promise(resolve=>pending.push({tf,signal,resolve})));
  assert.equal(h.dispose.getTimeframe(),'M15');
  h.node('home-chart-tf').value='M5';
  // Browser restores the select before app's RAF/change reconciliation.
  pending.slice(0,2).forEach(p=>p.resolve({candles:[{time:1800000000,close:2400}]}));
  await flush();
  assert.equal(h.draws.length,0,'M15 response must not draw under M5 label');
  h.node('home-chart-tf').change();
  assert.equal(h.dispose.getTimeframe(),'M5');
  assert.equal(pending[2].tf,'M5');
  pending.slice(2).forEach(p=>p.resolve({candles:[{time:1800000300,close:2600}]}));
  await flush();
  assert.equal(h.draws.at(-1).tf,'M5');
  assert.equal(h.draws.at(-1).candles.at(-1).close,2600);
  assert.match(h.node('home-chart-source').textContent,/M5/);
  h.node('home-chart-tf').value='M15';h.node('home-chart-tf').change();
  assert.equal(h.dispose.getTimeframe(),'M15');
  assert.equal(h.draws.at(-1).tf,'M15');
  assert.equal(h.draws.at(-1).candles.length,0,'prior M5 bars must be cleared while M15 loads');
  pending.slice(4).forEach(p=>p.resolve({candles:[{time:1800000600,close:2700}]}));
  await flush();
  assert.equal(h.draws.at(-1).tf,'M15');
  assert.equal(h.draws.at(-1).candles.at(-1).close,2700);
  h.dispose();
});
test('switching to valid cached timeframe renders no blank frames and preserves H1 cache',async()=>{
  const pending=[],calls=[];
  const time=Date.parse('2026-10-20T13:55:00Z')/1000;
  const candle=(price)=>({time,open:price,high:price+1,low:price-1,close:price});
  const cache={'amyfx.biquote.compat.candles.M5':JSON.stringify({values:[candle(2600)]})};
  const h=mount((tf,signal)=>{
    calls.push(tf);
    if(calls.length<=2)return Promise.resolve({candles:[candle(2500)]});
    return new Promise(resolve=>pending.push({tf,signal,resolve}));
  },cache);
  await flush();
  assert.equal(h.draws.at(-1).candles.at(-1).close,2500);
  const start=h.draws.length;
  h.node('home-chart-tf').value='M5';h.node('home-chart-tf').change();
  assert.ok(h.draws.length>start);
  assert.ok(h.draws.slice(start).every(d=>d.tf==='M5'&&d.candles.at(-1)?.close===2600));
  assert.deepEqual(calls,['M15','H1','M5'],'H1 context is reused');
  pending[0].resolve({candles:[candle(2601)]});await flush();
  assert.equal(h.draws.at(-1).candles.at(-1).close,2601);
  h.node('home-chart-tf').value='M15';h.node('home-chart-tf').change();
  assert.equal(h.draws.at(-1).tf,'M15');
  assert.equal(h.draws.at(-1).candles.length,0,'cold cache must not relabel M5 candles as M15');
  assert.match(h.node('home-chart-source').textContent,/Belum ada candle/);
  h.dispose();
});
test('older provider data is refused; cold offline state has no fabricated price',async()=>{
  let time=200;const h=mount(async()=>({candles:[{time,close:time}]}));await flush();
  time=100;await h.node('home-chart-refresh').click();assert.equal(h.node('home-chart-price').textContent,'200.00');
  assert.match(h.node('home-chart-source').textContent,/Referensi lama/);h.dispose();
  const offline=mount(async()=>{throw Error('offline');});await flush();
  assert.equal(offline.node('home-chart-price').textContent,'—');assert.match(offline.node('home-chart-source').textContent,/Belum ada candle/);offline.dispose();
});
test('shared chart renders actual candles and levels; teardown releases theme listener',()=>{
  const data=[],lines=[],removed=[];let fit=0,deleted=false;const events=new Map();
  const chart={applyOptions(){},addCandlestickSeries:()=>({setData:v=>data.push(v),createPriceLine:v=>{lines.push(v);return v;},removePriceLine:v=>removed.push(v)}),timeScale:()=>({fitContent(){fit++;}}),remove(){deleted=true;}};
  const context={isGoldHoliday,window:{LightweightCharts:{createChart:()=>chart},addEventListener:(n,f)=>events.set(n,f),removeEventListener:n=>events.delete(n)},document:{documentElement:{dataset:{amyfxTheme:'light'}}}};
  vm.runInNewContext(read('apps/mapping/js/ict-workspace/chart-view.js').replace(/^import .*;\n/gm,'').replace(/export function/g,'function').replace(/export const/g,'const'),context);
  const view=context.createPriceChart({}),candles=[{time:1,open:100,high:102,low:99,close:101}];
  view.draw({tf:'M5',candles,plan:{entry:100,sl:95,tp:110}});assert.equal(data[0],candles);assert.equal(fit,1);assert.equal(lines.length,3);
  view.draw({tf:'M5',candles,plan:null});assert.equal(data.length,1);assert.equal(removed.length,3);
  // Item 1.53: Verify price tick updates candle without full JSON stringification
  assert.ok(!read('apps/mapping/js/ict-workspace/chart-view.js').includes('JSON.stringify(result.candles)'));
  const updatedCandles=[{time:1,open:100,high:103,low:99,close:102}];
  view.draw({tf:'M5',candles:updatedCandles,plan:null});assert.equal(data.length,2);assert.equal(fit,1);
  view.reset();view.draw({tf:'M15',candles:[],plan:null});view.draw({tf:'M15',candles,plan:null});assert.equal(fit,2);
  view.destroy();assert.equal(deleted,true);assert.equal(events.size,0);
});
test('home mount/dispose lifecycle runs through actual navigation and menus remain available',()=>{
  const listeners={},nav={},main={innerHTML:'',querySelector:()=>({addEventListener(){},removeEventListener(){}})};let mounted=0,disposed=0;
  const context={isGoldHoliday,document:{addEventListener:(n,f)=>(listeners[n]??=[]).push(f),getElementById:id=>id==='main-content'?main:null,
    querySelectorAll:()=>['beranda','chart','video','profil'].map(target=>({dataset:{target},classList:{toggle(){}},setAttribute(){},removeAttribute(){},addEventListener:(_,f)=>nav[target]=f}))},
    localStorage:{getItem:()=>null,setItem(){}},fetch:()=>new Promise(()=>{}),addEventListener(){},setInterval(){},setTimeout(){},console,location:{},
    AmyHomeChart:{mount(){mounted++;return ()=>disposed++;}}};context.window=context;
  vm.runInNewContext(read('app.js'),context);listeners.DOMContentLoaded.forEach(f=>f());
  assert.equal(mounted,1);assert.match(main.innerHTML,/id="home-price-chart"/);assert.equal((main.innerHTML.match(/class="quick-card/g)||[]).length,4);
  nav.chart();assert.equal(disposed,1);nav.beranda();assert.equal(mounted,2);
  assert.match(read('index.html'),/type="module" src="home-price-chart.js"/);
  assert.match(read('home-price-chart.js'),/ict-workspace\/data.js/);assert.match(read('home-price-chart.js'),/ict-workspace\/engine.js/);
});

test('Item 1.44: home-price-chart.js implements isWeekendClosure, filters weekend candles, and throttles polling to 300s', () => {
  const code = read('home-price-chart.js');

  // Must have invariant parity
  assert.match(code, /isWeekendClosure/);
  assert.match(code, /isGoldMarketOpen/);
  assert.match(code, /filterCandles/);
  assert.match(code, /Pasar Tutup \(Akhir Pekan\)/);
  assert.match(code, /300000/);

  // Evaluate helpers in VM
  const context = {isGoldHoliday,
    window: {},
    Date,
    Intl,
    console
  };
  const vmCode = code.replace(/^import .*;\n/gm, '').replace('export function mountHomeChart', 'function mountHomeChart');
  vm.runInNewContext(vmCode, context);
  const { isWeekendClosure, isGoldMarketOpen, filterCandles } = context.window.AmyHomeChart;

  assert.equal(typeof isWeekendClosure, 'function');
  assert.equal(typeof isGoldMarketOpen, 'function');
  assert.equal(typeof filterCandles, 'function');

  // Saturday 2026-10-17 12:00 UTC = Saturday morning NY (Closed)
  const saturdaySec = Date.parse('2026-10-17T12:00:00Z') / 1000;
  assert.equal(isWeekendClosure(saturdaySec), true);
  assert.equal(isGoldMarketOpen(saturdaySec), false);

  // Sunday 2026-10-18 15:00 UTC = 11:00 AM NY (Closed until 17:00 NY)
  const sundayMorningSec = Date.parse('2026-10-18T15:00:00Z') / 1000;
  assert.equal(isWeekendClosure(sundayMorningSec), true);
  assert.equal(isGoldMarketOpen(sundayMorningSec), false);

  // Sunday 2026-10-18 22:00 UTC = 18:00 NY (Open for the week)
  const sundayEveningSec = Date.parse('2026-10-18T22:00:00Z') / 1000;
  assert.equal(isWeekendClosure(sundayEveningSec), false);
  assert.equal(isGoldMarketOpen(sundayEveningSec), true);

  // Tuesday 2026-10-20 14:00 UTC = Tuesday 10:00 NY (Open)
  const tuesdaySec = Date.parse('2026-10-20T14:00:00Z') / 1000;
  assert.equal(isWeekendClosure(tuesdaySec), false);
  assert.equal(isGoldMarketOpen(tuesdaySec), true);

  // filterCandles removes synthetic and weekend candles when closed
  const mixedCandles = [
    { time: tuesdaySec, open: 2600, high: 2610, low: 2590, close: 2605 },
    { time: saturdaySec, open: 2605, high: 2605, low: 2605, close: 2605, synthetic: true },
    { time: saturdaySec + 3600, open: 2605, high: 2605, low: 2605, close: 2605 }
  ];

  const filteredClosed = filterCandles(mixedCandles, true);
  assert.equal(filteredClosed.length, 1);
  assert.equal(filteredClosed[0].time, tuesdaySec);
});


test('Home chart never reintroduces weekend/holiday rows after market reopens',()=>{
  const context={isGoldHoliday,window:{},Date,Intl,console};
  const code=read('home-price-chart.js').replace(/^import .*;\n/gm,'').replace('export function','function');
  vm.runInNewContext(code,context);
  const bar=iso=>({time:Date.parse(iso)/1000,open:100,high:101,low:99,close:100});
  const pre=bar('2026-12-24T18:30Z'),holiday=bar('2026-12-25T12:00Z'),weekend=bar('2026-12-26T12:00Z'),open=bar('2026-12-27T22:00Z');
  const clean=context.filterCandles([pre,holiday,weekend,open],false,'M15');
  assert.equal(clean.length,2);assert.equal(clean[0].time,pre.time);assert.equal(clean[1].time,open.time);
});

test('Home uses only genuine fresh Biquote ticks and expires without stamping candle close as live',async()=>{
  const h=mount(async()=>({candles:[{time:Math.floor(OPEN_MARKET_MS/1000)-900,close:3591}],degraded:false}));
  await flush();let now=OPEN_MARKET_MS;
  h.context.Date=class extends Date {constructor(...args){super(...(args.length?args:[now]));}static now(){return now;}};
  assert.match(h.node('home-chart-source').textContent,/Harga tertunda/);
  assert.equal(h.context.window.amyfxHomeChartCapturedAt,undefined);
  const deliver=(detail)=>h.events.get('amyfx:twelvedata-price')({type:'amyfx:twelvedata-price',detail});
  const tick={source:'biquote-scorecm-v1',symbol:'XAU/USD',providerSource:'arwenprime.com',price:3594,timestamp:now-1000};
  deliver({...tick,source:'foreign'});assert.equal(h.node('home-chart-price').textContent,'3591.00');
  deliver(tick);assert.equal(h.node('home-chart-price').textContent,'3594.00');assert.match(h.node('home-chart-source').textContent,/Live/);
  assert.equal(h.context.window.AmyFXMarketState.quoteLive,true);
  const stamp=h.context.window.amyfxHomeChartCapturedAt;
  await h.node('home-chart-refresh').click();assert.equal(h.context.window.amyfxHomeChartCapturedAt,stamp);
  now=OPEN_MARKET_MS+90000;
  const expiry=[...h.timers.values()].find(t=>t.ms===89000);assert.ok(expiry);expiry.f();
  assert.equal(h.context.window.AmyFXMarketState.quoteLive,false);assert.equal(h.context.window.amyfxHomeChartCapturedAt,stamp);
  assert.equal(h.node('home-chart-price').textContent,'3591.00');assert.match(h.node('home-chart-source').textContent,/Harga tertunda/);
  assert.equal(h.context.window.amyfxCurrentPrice,null);h.dispose();
});
