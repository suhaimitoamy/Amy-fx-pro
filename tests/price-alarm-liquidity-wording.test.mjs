import test from 'node:test';
import assert from 'node:assert/strict';
import {acceptAlarmTick,addAlert,getAlerts,getAvailableIctLevels,notifyTriggeredAlert,showInAppBanner,saveAlerts,renderAlertList} from '../app/src/main/assets/apps/mapping/js/ict-workspace/price-alert-manager.js';
import {createPriceChart} from '../app/src/main/assets/apps/mapping/js/ict-workspace/chart-view.js';
const t=Date.parse('2026-01-07T07:38:00.000Z'),target=4458.70,prior=4458.435,close=4459.345;
const send=[],store=new Map(),sounds=[];
function setup() {
 store.clear();send.length=0;sounds.length=0;
 globalThis.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v))};
 globalThis.window={AmyPlatform:{isPWA:true,notify:(...args)=>{send.push(args);return Promise.resolve(true)}},Notification:Object.assign(function(){},{permission:'granted'}),AmyMarketContext:{levels:{},liquidity:[{label:'BSL',status:'ACTIVE',level:target}]},Android:{playNotificationSound:kind=>sounds.push(kind)},dispatchEvent(){},addEventListener(){}};
 globalThis.location={href:'https://example.test/offline'};
}
const assertTouch=(notice)=>{
 assert.match(notice[0],/tersentuh/i);
 assert.match(notice[1],/4458\.70/);
 assert.match(notice[1],/tersentuh/i);
 assert.doesNotMatch(notice[1],/telah tersapu|sweep (?:tercapai|terkonfirmasi)/i);
};
test('Jan 7 BSL historical close ABOVE level correctly triggers touch only',()=>{
 setup();const now=Date.now;try {
 Date.now=()=>t;
 acceptAlarmTick({timestamp:t,price:prior,symbol:'XAUUSD'});
 const preset=getAvailableIctLevels().find(x=>x.id==='bsl');
 const armed=addAlert(preset.price,{...preset});
 Date.now=()=>t+60000;
 acceptAlarmTick({timestamp:t+60000,price:close,symbol:'XAUUSD'});
 assert.equal(getAlerts()[0].id,armed.id);
 assert.equal(getAlerts()[0].targetPrice,target);
 assert.equal(getAlerts()[0].direction,'CROSS_ABOVE');
 assert.equal(getAlerts()[0].status,'TRIGGERED');
 assert.equal(send.length,1);
 assertTouch(send[0]);
 assert.doesNotMatch(preset.label,/Sweep/i);
 assert.doesNotMatch(preset.note,/Sweep/i);
 } finally {Date.now=now}
});
test('existing stored notes SSL Sweep, BSL Sweep and Asia High/Low Sweep get neutral notifications',()=>{
 setup();for(const note of ['⚡ SSL Sweep (Likuiditas Bawah)','⚡ BSL Sweep (Likuiditas Atas)','Asia High Sweep','Asia Low Sweep']) {
 const a={id:'legacy',targetPrice:target,note};
 notifyTriggeredAlert(a,close);
 assertTouch(send.at(-1));
 assert.equal(a.note,note);
 }
});
test('legacy in-app banner never calls a touched level a confirmed sweep',()=>{
 setup();const elements=new Map();
 globalThis.document={
  head:{appendChild:n=>elements.set(n.id,n)},body:{appendChild:n=>elements.set(n.id,n)},
  createElement(){return {id:'',innerHTML:'',style:{},setAttribute(){}}},
  getElementById:id=>elements.get(id)||null,
 };
 const origTimer=globalThis.setTimeout;globalThis.setTimeout=()=>null;
 try {
 showInAppBanner({note:'⚡ BSL Sweep (Likuiditas Atas)',targetPrice:target,direction:'CROSS_ABOVE'},close);
 const html=elements.get('amyfx-price-alert-banner').innerHTML;
 assert.match(html,/LIQUIDITY TERSENTUH|LIKUIDITAS TERSENTUH/i);
 assert.doesNotMatch(html,/LIKUIDITAS SWEEP TERCAPAI/i);
 } finally {delete globalThis.document;globalThis.setTimeout=origTimer;}
});

test('active and completed list rows and chart alarm line neutralize saved Sweep labels without editing notes',()=>{
 setup();
 const baseline={id:'old-bsl',status:'ACTIVE',direction:'CROSS_ABOVE',targetPrice:target,createdPrice:prior,createdAt:t,note:'⚡ BSL Sweep (Likuiditas Atas)'};
 const alerts=[baseline,{...baseline,id:'old-ssl',status:'TRIGGERED',direction:'CROSS_BELOW',triggeredAt:t+60000,note:'⚡ SSL Sweep (Likuiditas Bawah)'},{...baseline,id:'other',note:'Retest OB M15'}];
 saveAlerts(alerts);
 const storedBefore=JSON.stringify(getAlerts());
 globalThis.document={documentElement:{dataset:{}},head:{appendChild(){}},getElementById:()=>null,createElement:()=>({})};
 const list={innerHTML:'',querySelector:()=>null,querySelectorAll:()=>[]};
 const priceLines=[];
 const series={setData(){},setMarkers(){},removePriceLine(){},createPriceLine(line){priceLines.push(line);return line;}};
 const chart={applyOptions(){},priceScale:()=>({applyOptions(){}}),timeScale:()=>({fitContent(){}}),remove(){},addCandlestickSeries:()=>series};
 window.amyfxCurrentPrice=close;window.LightweightCharts={createChart:()=>chart};window.removeEventListener=()=>{};
 try {
  renderAlertList(list);
  assert.match(list.innerHTML,/⚡ BSL/);
  assert.match(list.innerHTML,/⚡ SSL/);
  assert.match(list.innerHTML,/Retest OB M15/);
  assert.match(list.innerHTML,/Tersentuh/);
  assert.doesNotMatch(list.innerHTML,/BSL Sweep|SSL Sweep/);
  const view=createPriceChart({});
  view.draw({tf:'M1',candles:[{time:t/1000,open:4458.385,high:4459.605,low:4458.095,close}]});
  assert.ok(priceLines.some(line=>line.title==='▲ BSL'));
  assert.ok(priceLines.some(line=>line.title==='▲ Retest OB M15'));
  assert.ok(priceLines.every(line=>!/Sweep/i.test(line.title)));
  view.destroy();
  assert.equal(JSON.stringify(getAlerts()),storedBefore,'Rendering must not migrate or alter user notes');
 } finally {delete globalThis.document;}
});
