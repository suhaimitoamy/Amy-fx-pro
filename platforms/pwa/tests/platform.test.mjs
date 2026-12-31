import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const url=name=>new URL('../../../build/pwa/'+name,import.meta.url).href;
globalThis.location={href:url("index.html")};
test('PWA market windows match Pro New York and local session time with DST',async()=>{
 const oldInterval=globalThis.setInterval;
 globalThis.setInterval=()=>0;
 globalThis.window={};globalThis.document={currentScript:{src:url('pwa-market-reminders.js')},addEventListener(){}};
 try{
  await import('../../../build/pwa/pwa-market-reminders.js');
  const events=window.AmyPwaMarketHours.events;
  for(const [when,london,ny] of [
   ['2026-01-05T00:00:00Z','2026-01-05T08:00:00.000Z','2026-01-05T15:00:00.000Z'],
   ['2026-07-06T00:00:00Z','2026-07-06T07:00:00.000Z','2026-07-06T14:00:00.000Z']
  ]){
    const ev=events(Date.parse(when),['sbl','sba','tokyo']);
    assert.equal(new Date(ev.find(x=>x.id==='sbl').start).toISOString(),london);
    assert.equal(new Date(ev.find(x=>x.id==='sba').start).toISOString(),ny);
    assert.equal(new Date(ev.find(x=>x.id==='tokyo').start).toISOString(),when.replace('Z','.000Z'));
  }
 }finally{globalThis.setInterval=oldInterval;delete globalThis.window;delete globalThis.document;}
});
for (const guest of [false,true]) test('PWA direct SignalR emits only fresh ordered XAUUSD ticks without forced login as '+(guest?'guest':'member'),async()=>{
 const oldNow=Date.now,oldFetch=globalThis.fetch,oldTimeout=globalThis.setTimeout,oldWs=globalThis.WebSocket;
 const fixture=Date.parse('2026-02-02T14:00:00Z')+(guest?60000:0),calls=[],events=[];
 Date.now=()=>fixture;
 globalThis.window={AmyFXAuth:{getConfig:()=>({authRequired:!guest}),requireAuth:()=>{throw Error('Unexpected login')}},addEventListener(){},dispatchEvent(e){events.push(e)}};
 globalThis.document={currentScript:{src:url('pwa-live-price-bridge.js')},hidden:false,addEventListener(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:true}});
 globalThis.fetch=async()=>{throw Error('No REST fallback expected in working stream')};
 class FakeSocket {
  constructor(u){this.readyState=1;calls.push(u);queueMicrotask(()=>this.onopen?.())}
  send(text){
   const p=JSON.parse(text.slice(0,-1));
   if(p.protocol){queueMicrotask(()=>this.onmessage?.({data:'{}\x1e'}));return;}
   if(p.target==='Subscribe'){
     const quote=(price,ts)=>({type:1,target:'ReceiveTick',arguments:[{symbol:'XAUUSD',mid:price,source:'ScoreCM.com',timestamp:new Date(ts).toISOString()}]});
     queueMicrotask(()=>this.onmessage?.({data:[quote(3100,fixture-120000),quote(3101,fixture-1000),quote(3102,fixture-3000)].map(q=>JSON.stringify(q)+'\x1e').join('')}));
   }
  }
  close(){this.readyState=3;this.onclose?.();}
 }
 globalThis.WebSocket=FakeSocket;
 try{
  await import('../../../build/pwa/pwa-live-price-bridge.js?guest='+guest);
  window.AmyLivePrice.connect();
  for(let i=0;i<30&&!events.some(x=>x.type==='amyfx:price-tick');i++)await new Promise(r=>oldTimeout(r,10));
  window.AmyLivePrice.disconnect();
  const prices=events.filter(x=>x.type==='amyfx:price-tick').map(e=>e.detail.price);
  assert.deepEqual(prices,[3101]);
  assert.deepEqual(calls,['wss://biquote.io/hubs/tick']);
 }finally{Date.now=oldNow;globalThis.fetch=oldFetch;globalThis.WebSocket=oldWs;delete globalThis.window;delete globalThis.document;delete globalThis.navigator;}
});

test('PWA guest access works with config online and offline without creating a session',async()=>{
 const source=readFileSync(new URL(url('member-auth.js')),'utf8');
 const config=JSON.parse(readFileSync(new URL(url('pwa-config.json')),'utf8'));
 for(const offline of [false,true]){
  const calls=[],stored=new Map();
  const window={dispatchEvent(){}};const ctx={window,URL,location:{href:'https://example.test/Amy-fx-pro/'},document:{
   readyState:'complete',currentScript:{src:'https://example.test/Amy-fx-pro/member-auth.js'},
   createElement(){throw Error('Unexpected login overlay')},getElementById(){return null}
  },localStorage:{getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v),removeItem:k=>stored.delete(k)},
  fetch:async(u)=>{calls.push(u);if(offline)throw Error('offline');return {ok:true,json:async()=>config};}};
  vm.runInNewContext(source,ctx);
  const auth=window.AmyFXAuth;
  await auth.ready;
  assert.equal(await auth.requireAuth(),true);
  assert.equal(auth.getSession(),null);assert.equal(auth.getUser(),null);
  assert.equal(auth.isAuthenticated(),false);
  assert.equal(auth.openLogin(),false);
  assert.equal(stored.size,0);
  assert.deepEqual(calls,[]); // build-time config: no guest startup wait
 }
});

test('PWA journal ignores legacy device records and retains guest records in separate storage',async()=>{
 const source=readFileSync(new URL(url('assets/apps/journal/app-core.js')),'utf8');
 const constants=source.match(/const DB_NAME = [^;]+;|const JOURNAL_STORAGE_KEY = [^;]+;|const JOURNALS_META_RECORD = [^;]+;/g).join('\n');
 const helpers=source.slice(source.indexOf('function parseLegacyArrayStorage('),source.indexOf('async function saveMetadataArray('));
 const readJournal=source.match(/function loadJournals\(\) \{[\s\S]*?\n\}/)[0];
 const old=[{id:'synthetic-old-record'}],fresh=[{id:'synthetic-guest-record'}];
 const local=new Map([['tradingLibraryManager.journals.v1',JSON.stringify(old)]]);
 const db=new Map([['tradingLibraryManager.files',old]]);
 const ctx={console,localStorage:{getItem:k=>local.get(k),removeItem:k=>local.delete(k)},db,
  putMetadataRecord:async()=>{throw Error('No implicit migration expected')}};
 vm.runInNewContext(constants+'\nconst getMetadataRecord=async()=>({value:db.get(DB_NAME)});\n'+helpers+'\n'+readJournal,ctx);
 assert.deepEqual(Array.from(await ctx.loadJournals()),[]);
 db.set('amyfx.pwa.guest.v1.tradingLibraryManager.files',fresh);
 assert.deepEqual(Array.from(await ctx.loadJournals()),fresh);
 assert.deepEqual(db.get('tradingLibraryManager.files'),old);
 assert.equal(local.get('tradingLibraryManager.journals.v1'),JSON.stringify(old));
});

test('PWA Journal reuses its back arrow instead of covering the bottom navigation',()=>{
 const script=readFileSync(new URL(url('pwa-navigation.js')),'utf8');
 for(const [path,hasBack,expected] of [
  ['/Amy-fx-pro/',false,0],['/Amy-fx-pro/assets/index.html',false,0],
  ['/Amy-fx-pro/assets/apps/journal/index.html',true,0],
  ['/Amy-fx-pro/assets/apps/academy/index.html',false,1],
  ['/Amy-fx-pro/assets/apps/mapping/index.html',true,0],
  ['/Amy-fx-pro/assets/apps/market-intel/index.html',true,0],
  ['/Amy-fx-pro/assets/apps/academy/belajar/index.html',false,0],
  ['/Amy-fx-pro/assets/apps/academy/trading-practice/candle-replay.html',false,0]
 ]){
  const links=[],attrs={};
  const root='https://example.test/Amy-fx-pro/';
  const ctx={window:{},URL,location:{href:'https://example.test'+path,pathname:path},document:{
   currentScript:{src:root+'pwa-navigation.js'},querySelector:sel=>hasBack&&sel.startsWith('#amyfxNavBack')?{setAttribute:(k,v)=>attrs[k]=v}:null,
   createElement:()=>({setAttribute(){}}),head:{appendChild(){}},body:{appendChild:el=>links.push(el)}
  }};
  vm.runInNewContext(script,ctx);
  assert.equal(links.length,expected,path);
  if(hasBack&&path.includes('/journal/'))assert.equal(attrs['data-back-fallback'],root);
 }
});

test('PWA Journal header and browser back stay inside the GitHub Pages project',()=>{
 const nav=readFileSync(new URL(url('assets/apps/shared/amyfx-universal-nav.js')),'utf8');
 const core=readFileSync(new URL(url('assets/apps/journal/app-core.js')),'utf8');
 const root='https://example.test/Amy-fx-pro/';
 const pathname='/Amy-fx-pro/assets/apps/journal/index.html';
 const location={href:'https://example.test'+pathname,pathname,replace(u){this.target=u},assign(u){this.target=u}};
 const window={location,history:{length:10,back(){throw Error('Must not follow domain-root browser history')}},__amyfxPageBackHandler:()=>false};
 const ctx={window,URL,setTimeout(){},setInterval(){}};
 vm.runInNewContext(nav,ctx);
 assert.equal(window.AmyUniversalNav.getHomeUrl(pathname),'/Amy-fx-pro/assets/index.html');
 window.__amyfxGoBack();
 assert.equal(location.target,root);
 location.target=null;window.__amyfxPageBackHandler=()=>true;window.__amyfxGoBack();
 assert.equal(location.target,null);
 window.__amyfxPageBackHandler=()=>false;
 const guard=core.slice(core.indexOf('function handleAppBack()'),core.indexOf('function pushBackGuard()'));
 vm.runInNewContext(guard+'\nhandleAppBack()', {window,URL,closeTopLayerForBack:()=>false,pushBackGuard:()=>{throw Error('Unexpected guard')}});
 assert.equal(location.target,root);
});

test('PWA Chart and Home Backtest swap targets without changing project route URLs or history',()=>{
 const root='https://example.test/Amy-fx-pro/';
 for(const file of ['index.html','assets/index.html']){
  const html=readFileSync(new URL(url(file)),'utf8');
  assert.match(html,/data-target="chart"[^>]*aria-label="Chart, buka Mapping Live"[\s\S]*?<span>Chart<\/span>/);
  assert.doesNotMatch(html,/data-target="proyek"/);
 }
 const app=readFileSync(new URL(url('assets/app.js')),'utf8');
 const block=(from,to)=>app.slice(app.indexOf(from),app.indexOf(to,app.indexOf(from)+from.length));
 for(const href of [root,root+'assets/index.html']){
  const baseURI=href.endsWith('/')?root+'assets/':href, assigned=[];
  const context={URL,document:{baseURI},location:{assign:x=>assigned.push(x)},paintRootNav(){},disposeHomeChart:null,disposeHomeTf:null,mainContent:{querySelector:()=>({value:"M5"})},currentRootView:'beranda',window:{addEventListener(){}},readJsonArray:()=>[],localStorage:{setItem(){}}};
  vm.runInNewContext(block('  const projects = [','  function showLoadingOverlay()')+block('  function openProject(','  function navigate(')+'\nopenProject("mapping");openProject(homeProjects[0].id);',context);
  assert.deepEqual(assigned,[root+'assets/apps/mapping/index.html',root+'assets/apps/academy/trading-practice/candle-replay.html']);
 }
 const nav=readFileSync(new URL(url('assets/apps/shared/amyfx-universal-nav.js')),'utf8');
 const pathname='/Amy-fx-pro/assets/apps/academy/trading-practice/candle-replay.html';
 const context={window:{location:{pathname}},URL,setTimeout(){},setInterval(){}};
 vm.runInNewContext(nav,context);
 const {resolveBackStep,getParentFallbackUrl}=context.window.AmyUniversalNav;
 assert.equal(getParentFallbackUrl(pathname,'',''),'/Amy-fx-pro/assets/index.html#beranda');
 const back=resolveBackStep({pathname,historyLength:2,referrer:root,origin:'https://example.test'});
 assert.equal(back.action,'history-back');
 assert.equal(back.targetUrl,'/Amy-fx-pro/assets/index.html#beranda');
 const chartPath='/Amy-fx-pro/assets/apps/mapping/index.html';
 const chartOptions={pathname:chartPath,historyLength:2,origin:'https://example.test'};
 const deep=resolveBackStep({...chartOptions,referrer:''});
 assert.equal(deep.action,'navigate');
 assert.equal(deep.targetUrl,'/Amy-fx-pro/assets/index.html');
 assert.equal(resolveBackStep({...chartOptions,referrer:root}).action,'history-back');

});
