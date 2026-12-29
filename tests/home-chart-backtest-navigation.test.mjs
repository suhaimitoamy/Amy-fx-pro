import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const assets='app/src/main/assets/', read=p=>fs.readFileSync(assets+p,'utf8');
const app=read('app.js');
function section(from,to){const a=app.indexOf(from),b=app.indexOf(to,a+from.length);assert.ok(a>=0&&b>a);return app.slice(a,b);}
function runtime(hash=''){
 const navBtns=['beranda','chart','video','profil'].map(target=>({dataset:{target},classList:{active:target==='beranda',toggle(_,v){this.active=Boolean(v);}},attributes:{},setAttribute(k,v){this.attributes[k]=v;},removeAttribute(k){delete this.attributes[k];}}));
 const assigned=[],listeners=new Map(),storage=new Map([['amy_root_tab','beranda']]),location={hash,pathname:'/assets/index.html',search:'',assign:url=>assigned.push(url)};
 const history={replaceState(_,__,url){location.hash='#'+url.split('#')[1];}};
 let homeCalls=0,disposeCalls=0;
 const sandbox={navBtns,location,history,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},window:{location,addEventListener:(k,fn)=>listeners.set(k,fn),removeEventListener:k=>listeners.delete(k)},
  setTimeout:fn=>fn(),disposeHomeChart:()=>disposeCalls++,disposeHomeTf:null,mainContent:{querySelector:()=>({value:"M5"})},currentRootView:'beranda',lastMainTab:'beranda',
  renderHome(){homeCalls++;sandbox.disposeHomeChart=()=>disposeCalls++;sandbox.paintRootNav('beranda');},
  showLoadingOverlay(){},readJsonArray:k=>JSON.parse(storage.get(k)||'[]')};
 vm.createContext(sandbox);
 vm.runInContext(section('  const projects = [','  function showLoadingOverlay()')+section('  function paintRootNav(','  function setActive(')+section('  function openProject(','  async function copyTextSafe(')+section('  function resolveTabFromHash()','  let initialTab')+'\n globalThis.homeModules=homeProjects;globalThis.moduleRoutes=[...projects,...practiceItems];',sandbox);
 return {sandbox,navBtns,assigned,listeners,storage,location,homeCalls:()=>homeCalls,disposeCalls:()=>disposeCalls};
}
const arr=v=>JSON.parse(JSON.stringify(v));
test('actual root module tables retain route IDs and expose exactly four Home tiles with Backtest first',()=>{
 const {sandbox:s}=runtime();
 assert.deepEqual(arr(s.homeModules.map(x=>[x.id,x.title])),[['candle-replay','Backtest'],['intel','Berita'],['jurnal','Jurnal'],['academy','Academy']]);
 assert.equal(s.homeModules[0].target,'apps/academy/trading-practice/candle-replay.html');
 assert.equal(s.moduleRoutes.find(x=>x.id==='mapping').target,'apps/mapping/index.html');
 assert.ok(s.moduleRoutes.some(x=>x.id==='backtest-history')&&s.moduleRoutes.some(x=>x.id==='guided-practice'));
 const html=read('index.html'),targets=[...html.matchAll(/class="nav-btn(?: active)?"[^>]*data-target="([^"]+)"/g)].map(x=>x[1]);
 assert.deepEqual(targets,['beranda','chart','video','profil']);
 assert.match(html,/data-target="chart"[^>]*aria-label="Chart, buka Mapping Live"[\s\S]*?<span>Chart<\/span>/);
});
test('actual Chart route opens Mapping Live and Backtest tile opens Replay, restoring Beranda on history return',()=>{
 const {sandbox:s,navBtns,assigned,listeners,storage,homeCalls}=runtime();
 s.navigate('chart');
 assert.equal(assigned.at(-1),'apps/mapping/index.html');
 assert.ok(navBtns[1].classList.active);assert.equal(navBtns[1].attributes['aria-current'],'page');
 assert.equal(storage.get('amy_root_tab'),'beranda');
 listeners.get('pageshow')({persisted:true});
 assert.ok(navBtns[0].classList.active);assert.ok(!navBtns[1].classList.active);
 assert.equal(homeCalls(),1);
 s.openProject(s.homeModules[0].id);
 assert.equal(assigned.at(-1),'apps/academy/trading-practice/candle-replay.html');
 assert.equal(storage.get('amy_root_tab'),'beranda');
 listeners.get('pageshow')({persisted:true});
 assert.equal(homeCalls(),2);
 assert.deepEqual(JSON.parse(storage.get('amy_recent_projects')),['candle-replay','mapping']);
});
test('old hash aliases keep Replay and direct Chart aliases open original Mapping URL without redirect loop',()=>{
 for(const [hash,route] of [['#backtest','apps/academy/trading-practice/candle-replay.html'],['#proyek','apps/academy/trading-practice/candle-replay.html'],['#mapping','apps/mapping/index.html'],['#chart','apps/mapping/index.html']]){
  const {sandbox:s,location,assigned}=runtime(hash);
  s.navigate(s.resolveTabFromHash());
  assert.equal(assigned[0],route);assert.equal(location.hash,'#beranda');
 }
});
test('Mapping old deep-link route presents Chart as current section in both header variants; Replay back is Beranda',()=>{
 assert.match(read('apps/mapping/index.html'),/<h1 aria-current="page">Chart<\/h1>/);
 assert.match(read('apps/mapping/js/ict-workspace/live-studio.js'),/aria-current="page" aria-label="Chart Emas \/ Dolar AS"/);
 assert.match(read('apps/academy/trading-practice/candle-replay.html'),/id="btBackBtn"[^>]*data-back-fallback="\.\.\/\.\.\/\.\.\/index.html#beranda"[^>]*aria-label="Kembali ke Beranda"/);
 assert.match(fs.readFileSync('app/src/main/java/com/amyelitesuite/MainActivity.kt','utf8'),/override fun onBackPressed\(\)\s*\{[\s\S]{0,100}webView\.canGoBack\(\)[\s\S]{0,40}webView\.goBack\(\)/);
});
