import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
await import('../app/src/main/assets/apps/shared/trader-insights-engine.js');
const engine=globalThis.AmyTraderInsights;
const source=readFileSync(new URL('../app/src/main/assets/apps/academy/trading-practice/assets/js/candle-replay.js',import.meta.url),'utf8');
const handoffSource=source.slice(source.indexOf('  function hideNextMonthBanner()'),source.indexOf('  function bindFormControls()'));
const nextFile='XAUUSD_2026_02_AUDITED.zip';
function fixture(initialMode, {installed=false, nextAvailable=true}={}) {
  let mode=initialMode, calls=0, installs=0, opens=0, clickHandler, changedOnLoad=null;
  const t=Date.parse('2026-01-31T23:45:00Z')/1000;
  let payload=nextAvailable?{2026:[{file:nextFile,label:'Feb'}]}:{2026:[]};
  const elements={nextMonthBanner:{hidden:true},nextMonthText:{textContent:''},loadNextMonthBtn:{
    textContent:'',disabled:false,addEventListener:(name,handler)=>{if(name==='click')clickHandler=handler;}
  },replaySourceBadge:{textContent:''}};
  const sources=[{id:'old',kind:'pack',timeframe:'M1',start:t}];
  if(installed)sources.push({id:'next-local',kind:'pack',timeframe:'M1',start:Date.parse('2026-02-01')/1000});
  const replay={sourceId:'old',cursor:t,timeframe:'M15',symbol:'XAUUSD',setSource:async id=>{replay.sourceId=id;}};
  const ctx=vm.createContext({Date, window:{AmyTraderInsights:engine},
    nextMonthCandidate:null, currentBar:()=>({time:t}), replay,
    core:{timeframeSeconds:tf=>tf==='M1'?60:900},
    studio:{autoMonth:()=>false},ui:{byId:id=>elements[id],status:()=>{}},
    data:{
      listSources:async()=>sources,
      getCloudCatalogState:()=>({mode}),
      loadCloudManifest:async()=>{calls++;if(changedOnLoad!==null){mode=changedOnLoad;changedOnLoad=null;}return payload;},
      installCloudPack:async(year,file)=>{assert.equal(mode,'proxy');assert.equal(year,'2026');assert.equal(file,nextFile);installs++;return [{id:'next-downloaded'}];}
    },
    cloudUi:{open:()=>opens++,refresh:async()=>{}},
    populateSources:async id=>id
  });
  vm.runInContext(handoffSource,ctx);
  ctx.bindNextMonthButton();
  return {ctx,elements,replay,show:()=>ctx.showNextMonthHandoff(),click:()=>clickHandler(),
    setMode:value=>mode=value,changeOnLoad:value=>changedOnLoad=value,
    setPayload:value=>payload=value,counters:()=>({calls,installs,opens})};
}
test('manual catalogue explicitly offers GitHub ZIP and import, not automatic install',async()=>{
 const f=fixture('manual');
 await f.show();
 assert.match(f.elements.nextMonthText.textContent,/Unduh ZIP.*impor lokal/);
 assert.equal(f.elements.loadNextMonthBtn.textContent,'Buka Data Cloud');
 // A newly restored proxy does not change the meaning of the visible manual button.
 f.setMode('proxy');
 await f.click();
 assert.deepEqual(f.counters(),{calls:1,installs:0,opens:1});
});
test('proxy mode can install a still-listed next-month archive and open it',async()=>{
 const f=fixture('proxy');
 await f.show();
 assert.match(f.elements.loadNextMonthBtn.textContent,/Unduh & Buka/);
 await f.click();
 assert.deepEqual(f.counters(),{calls:2,installs:1,opens:0});
 assert.equal(f.replay.sourceId,'next-downloaded');
});
test('proxy becoming manual before click prevents stale automatic install',async()=>{
 const f=fixture('proxy');
 await f.show();
 f.setMode('manual');
 await f.click();
 assert.equal(f.elements.loadNextMonthBtn.textContent,'Buka Data Cloud');
 assert.deepEqual(f.counters(),{calls:1,installs:0,opens:1});
});
test('proxy becoming manual during click revalidation, or month being removed, opens catalogue',async()=>{
 for(const scenario of ['manual','removed']){
   const f=fixture('proxy');
   await f.show();
   if(scenario==='manual')f.changeOnLoad('manual');
   else f.setPayload({2026:[]});
   await f.click();
   assert.equal(f.elements.loadNextMonthBtn.textContent,'Buka Data Cloud');
   assert.deepEqual(f.counters(),{calls:2,installs:0,opens:1});
 }
});
test('installed next month takes priority without loading remote catalogue, including offline/manual',async()=>{
 for(const mode of ['manual','unavailable']){
   const f=fixture(mode,{installed:true});
   await f.show();
   assert.match(f.elements.nextMonthText.textContent,/sudah terpasang/);
   await f.click();
   assert.equal(f.replay.sourceId,'next-local');
   assert.deepEqual(f.counters(),{calls:0,installs:0,opens:0});
 }
});
test('new banner reads provider catalogue on every handoff rather than retaining stale metadata',async()=>{
 const f=fixture('manual');
 await f.show();
 f.setMode('proxy');
 await f.show();
 assert.match(f.elements.loadNextMonthBtn.textContent,/Unduh & Buka/);
 f.setMode('unavailable');
 await f.show();
 assert.equal(f.elements.loadNextMonthBtn.textContent,'Buka Data Cloud');
 assert.deepEqual(f.counters(),{calls:3,installs:0,opens:0});
});
