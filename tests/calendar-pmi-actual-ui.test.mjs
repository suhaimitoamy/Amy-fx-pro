import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import * as model from '../app/src/main/assets/apps/market-intel/intel-model.js';
import { calendarVerified, loadBiquoteCalendar, normalizeBiquoteCalendar, resetBiquoteIntelForTests } from '../app/src/main/assets/apps/shared/biquote-intel.js';

const at = Date.parse('2026-12-30T14:45:00Z');
const now = at + 70*60000;
const rawChicago = {source:'biquote',id:'chi-release',eventId:'chi-event',countryCode:'US',name:'MNI Chicago Business Barometer',time:new Date(at).toISOString(),importance:'high',type:'indicator',timeMode:'exact',actual:null,forecast:59.4,previous:57.4,unit:'none',digits:1};
const rawISM = {...rawChicago,id:'ism-release',eventId:'ism-event',name:'ISM Manufacturing PMI',time:'2027-01-05T15:00:00Z',actual:null,forecast:null,previous:null};
const rawSP = {...rawChicago,id:'sp-release',eventId:'sp-event',name:'S&P Global Manufacturing PMI',time:'2027-01-04T14:45:00Z',actual:null,forecast:null,previous:null};
const normalized = rows => normalizeBiquoteCalendar(rows,now);
const available = {source:'biquote',calendarFreshnessPolicy:'network-only-v2',coverageStart:at-86400000,coverageEnd:at+86400000*8,fetchedAt:now};
const memory = () => { const map=new Map();return {getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)}; };
const app = readFileSync(new URL('../app/src/main/assets/apps/market-intel/app.js',import.meta.url),'utf8');
function appContext(rows, record={...available,events:rows}, renderNow=Math.max(now, Number(record.fetchedAt)||0)){
 const result={innerHTML:''};const panel={innerHTML:''};const generic={setAttribute(){}};
 class FixtureDate extends Date { static now(){return renderNow;} }
 const ctx=createContext({window:{},Date:FixtureDate,document:{hidden:false,querySelector(){return generic;},addEventListener(){},getElementById(id){return id==='mi-results'?result:id==='panel-calendar'?panel:null;}},localStorage:memory(),__model:model,__verified:calendarVerified,__rows:rows,__record:record,__result:result,__panel:panel});
 runInContext(app,ctx);
 runInContext('model=__model;calendarEvents=__rows; isCalendarLive=true; calendarPending=false; calendarAt=__record.fetchedAt; today=selectedDay=model.dayKey(Date.now());openSheet={type:"search"}; intel={readBiquoteCalendar:()=>__record,calendarVerified:__verified};',ctx);
 return ctx;
}

test('exact Chicago display alias is discoverable without changing original title or release identity',()=>{
 const [chi,sp,ism]=normalized([rawChicago,rawSP,rawISM]);
 assert.equal(chi.title,rawChicago.name);
 assert.equal(chi.providerReleaseId,rawChicago.id);
 assert.equal(chi.providerEventId,rawChicago.eventId);
 assert.equal(model.calendarTitle(chi),'Chicago PMI (MNI Chicago Business Barometer)');
 for(const query of ['Chicago PMI','MNI Chicago PMI','MNI Chicago Business Barometer','PMI'])assert.ok(model.calendarMatchesSearch(chi,query));
 assert.equal(model.calendarTitle(sp),rawSP.name);
 assert.equal(model.calendarTitle(ism),rawISM.name);
 assert.equal(model.calendarMatchesSearch(sp,'Chicago PMI'),false);
 assert.equal(model.calendarMatchesSearch(ism,'Chicago PMI'),false);
 assert.equal(model.calendarMatchesSearch(chi,'ISM'),false);
 assert.equal(model.calendarTitle({...chi,country:'EUR'}),rawChicago.name);
 assert.equal(model.calendarMatchesSearch({...chi,country:'EUR'},'Chicago PMI'),false);
 assert.equal(model.wita(Date.parse(ism.date)),'23.00');
 assert.match(model.dayLabel(Date.parse(ism.date)),/^5 Jan/);
 const ctx=appContext([chi,sp,ism]);
 const search=runInContext('searchItems("Chicago PMI");__result.innerHTML',ctx);
 assert.match(search,/Chicago PMI \(MNI Chicago Business Barometer\)/);
 assert.doesNotMatch(search,/ISM Manufacturing|S&amp;P Global/);
 assert.match(runInContext('agendaRow(__rows[0],__record)',ctx),/Chicago PMI \(MNI Chicago Business Barometer\)/);
 assert.match(runInContext('calendarHero(__rows[0],Date.now(),__record)',ctx),/Chicago PMI \(MNI Chicago Business Barometer\)/);
 assert.match(runInContext('eventSheet(__rows[0])',ctx),/Chicago PMI \(MNI Chicago Business Barometer\)/);
 ctx.__rows=[{...chi,title:'<img src=x onerror=alert(1)>'}];
 const escaped=runInContext('eventSheet(__rows[0])',ctx);
 assert.match(escaped,/&lt;img src=x onerror=alert\(1\)&gt;/);assert.doesNotMatch(escaped,/<img src=x/);
});

test('missing post-release Actual status distinguishes source, unverified cache, pre-release snapshot and nonnumeric type',()=>{
 const [chi]=normalized([rawChicago]);
 assert.equal(chi.actual,'');
 const ctx=appContext([chi]);
 const detail=()=>runInContext('eventSheet(__rows[0])',ctx);
 assert.match(detail(),/Actual<strong>—<\/strong>/);
 assert.match(detail(),/Forecast<strong>59\.4<\/strong>/);
 assert.match(detail(),/Previous<strong>57\.4<\/strong>/);
 assert.match(detail(),/Sumber belum memuat angka Actual/);
 ctx.__record={...available,events:[chi],fetchedAt:at-1000};
 assert.match(detail(),/Data rilis belum terverifikasi/);
 runInContext('isCalendarLive=false',ctx);
 assert.match(detail(),/Data rilis belum terverifikasi/);
 assert.doesNotMatch(detail(),/Sumber belum memuat angka Actual/);
 runInContext('isCalendarLive=true',ctx);
 ctx.__record={...available,events:[chi],coverageStart:at+1000};
 assert.match(detail(),/Data rilis belum terverifikasi/);
 ctx.__record={...available,events:[chi]};
 ctx.__rows=[{...chi,timeMode:'tentative'}];
 assert.match(detail(),/Jadwal tentatif/);
 ctx.__rows=[{...chi,type:'event',forecast:'',previous:''}];
 ctx.__record={...available,events:ctx.__rows};
 assert.match(detail(),/Agenda tanpa angka Actual/);
});

test('missing/ambiguous history rows, stale or failed snapshots cannot claim provider absence even when global live is true',()=>{
 const [chi]=normalized([rawChicago]);const ctx=appContext([chi]);
 const detail=()=>runInContext('eventSheet(__rows[0])',ctx);
 const hero=()=>runInContext('calendarHero(__rows[0],Date.now(),__record)',ctx);
 const agenda=()=>runInContext('agendaRow(__rows[0],__record)',ctx);
 for(const patch of [
   {events:[]},
   {events:[{...chi,providerReleaseId:'other'}]},
   {events:[chi,{...chi,id:'alternate'}]},
   {events:[{...chi,id:'alternate'}]},
   {events:[{...chi,date:new Date(at+60000).toISOString()}]},
   {events:[{...chi,source:'telegram_news_feed'}]},
   {events:[{...chi,origin:'matched',actual:'53.9'}]},
   {events:[{...chi,actualSource:'news_feed',actual:'53.9'}]},
   {events:[chi],fetchedAt:now-15*60000},
   {events:[chi],lastFetchFailedAt:now},
   {events:[chi],calendarFreshnessPolicy:'unknown'},
   {events:[chi],coverageStart:at+1}
 ]){
   ctx.__record={...available,...patch};
   for(const html of [detail(),hero(),agenda()]){
     assert.match(html,/Data rilis belum terverifikasi/);
     assert.doesNotMatch(html,/Sumber belum memuat angka Actual/);
     assert.doesNotMatch(html,/Actual<strong>53\.9<\/strong>/);
   }
 }
 const nearNow=at+30*1000;
 const near=appContext([chi],{...available,events:[chi],fetchedAt:nearNow-60000},nearNow);
 assert.match(runInContext('eventSheet(__rows[0])',near),/Data rilis belum terverifikasi/);
 // The global cache can itself be fresh yet still predate this event's release.
 near.__record={...available,events:[chi],fetchedAt:at-1000};
 assert.ok(calendarVerified(near.__record,nearNow,60000));
 assert.match(runInContext('eventSheet(__rows[0])',near),/Data rilis belum terverifikasi/);
 near.__record={...available,events:[chi],fetchedAt:at+1000};
 assert.match(runInContext('eventSheet(__rows[0])',near),/Sumber belum memuat angka Actual/);
});

test('newer exact verified snapshot repairs blank displayed history row without mutation, cross-PMI fill or stale result',()=>{
 const [chi,sp]=normalized([rawChicago,rawSP]);const fresh={...chi,actual:'53.9'};
 const ctx=appContext([chi,sp],{...available,events:[fresh,sp]});
 const detail=()=>runInContext('eventSheet(__rows[0])',ctx);
 assert.match(detail(),/Actual<strong>53\.9<\/strong>/);
 assert.match(runInContext('calendarHero(__rows[0],Date.now(),__record)',ctx),/Actual<strong>53\.9<\/strong>/);
 assert.match(runInContext('agendaRow(__rows[0],__record)',ctx),/53\.9/);
 assert.doesNotMatch(detail(),/Sumber belum memuat angka Actual|Data rilis belum terverifikasi/);
 assert.equal(ctx.__rows[0].actual,'');
 assert.equal(ctx.__rows[0].id,fresh.id);
 assert.doesNotMatch(runInContext('eventSheet(__rows[1])',ctx),/Actual<strong>53\.9<\/strong>/);
 ctx.__record={...available,events:[fresh,sp],lastFetchFailedAt:now};
 assert.match(detail(),/Actual<strong>—<\/strong>/);
 assert.match(detail(),/Data rilis belum terverifikasi/);
 ctx.__record={...available,events:[fresh,sp],fetchedAt:now-16*60000};
 assert.match(detail(),/Data rilis belum terverifikasi/);
 assert.doesNotMatch(detail(),/Actual<strong>53\.9<\/strong>/);
 ctx.__record={...available,events:[{...fresh,actual:'0.0'},sp]};
 assert.match(detail(),/Actual<strong>0\.0<\/strong>/);
});

test('new verified provider Actual fills the unchanged release, zero is legitimate and no other PMI supplies it', async()=>{
 resetBiquoteIntelForTests();const storage=memory();let calls=0;
 const response = rows=>async()=>{calls++;return {ok:true,json:async()=>rows};};
 const prior=await loadBiquoteCalendar({now,storage,fetcher:response([rawChicago,rawISM,rawSP]),force:true});
 assert.equal(prior.events[0].actual,'');
 const updated=await loadBiquoteCalendar({now:now+61000,storage,fetcher:response([{...rawChicago,actual:53.9},rawISM,rawSP]),force:true});
 assert.equal(updated.events.length,3);const chi=updated.events[0];
 assert.equal(chi.actual,'53.9');assert.equal(chi.id,prior.events[0].id);
 assert.ok(updated.events.slice(1).every(e=>!e.actual));
 let ctx=appContext(updated.events,updated);
 const detail=runInContext('eventSheet(__rows[0])',ctx);
 assert.match(detail,/Actual<strong>53\.9<\/strong>/);assert.doesNotMatch(detail,/Sumber belum memuat angka Actual/);
 ctx.__rows=[{...chi,actual:'0.0'}];
 assert.match(runInContext('eventSheet(__rows[0])',ctx),/Actual<strong>0\.0<\/strong>/);
 assert.equal(calls,2);
});

test('manual Market Intel refresh passes force; scheduled refresh keeps cache policy',async()=>{
 const [chi]=normalized([rawChicago]);const ctx=appContext([chi]);
 ctx.__calls=[];ctx.__data={...available,state:'ready',events:[chi]};
 runInContext(`currentTab="calendar";request=(key,job)=>job();loadNews=()=>{};paint=()=>{};retainCalendarPreliminary=()=>{};saveCalendarToCache=()=>{};intel={loadBiquoteCalendar:({force})=>{__calls.push(force);return Promise.resolve(__data);},calendarVerified:()=>true};`,ctx);
 await runInContext('loadCalendar()',ctx);assert.deepEqual(ctx.__calls,[false]);
 runInContext('refresh(true)',ctx);await new Promise(r=>setImmediate(r));assert.deepEqual(ctx.__calls,[false,true]);
});

test('manual refresh bypasses 15-minute valid cache but keeps one-minute provider throttle and verified snapshot',async()=>{
 resetBiquoteIntelForTests();const storage=memory();let calls=0;
 const fetcher=async()=>({ok:true,json:async()=>{calls++;return [{...rawChicago,actual:calls===1?null:53.9}];}});
 const first=await loadBiquoteCalendar({storage,fetcher,now});assert.equal(first.events[0].actual,'');
 const throttled=await loadBiquoteCalendar({storage,fetcher,now:now+1000,force:true});
 assert.equal(throttled.state,'ready');assert.equal(throttled.fetchedAt,now);assert.equal(calls,1);
 const cached=await loadBiquoteCalendar({storage,fetcher,now:now+61000});assert.equal(cached.events[0].actual,'');assert.equal(calls,1);
 const forced=await loadBiquoteCalendar({storage,fetcher,now:now+61000,force:true});assert.equal(calls,2);assert.equal(forced.events[0].actual,'53.9');
 const failed=await loadBiquoteCalendar({storage,fetcher:async()=>({ok:false,status:503}),now:now+122000,force:true});assert.equal(failed.state,'failed');
 const blocked=await loadBiquoteCalendar({storage,fetcher,now:now+123000,force:true});assert.equal(blocked.state,'failed');assert.equal(calls,2);
});


test('released agenda, hero and detail keep all three values and show verified USD surprise',()=>{
 const [chi]=normalized([{...rawChicago,actual:53.9}]);
 const ctx=appContext([chi]);
 for(const expr of ['agendaRow(__rows[0],__record)','calendarHero(__rows[0],Date.now(),__record)','eventSheet(__rows[0])']){
  const html=runInContext(expr,ctx);
  assert.match(html,/Actual<strong>53\.9<\/strong>/);
  assert.match(html,/Forecast<strong>59\.4<\/strong>/);
  assert.match(html,/Previous<strong>57\.4<\/strong>/);
  assert.match(html,/Bad for USD/);
 }
 const label=ev=>model.calendarUsdResult(ev,now,true,{...available,events:[ev]},calendarVerified);
 assert.equal(label({...chi,actual:'59.4'}),'Neutral');
 assert.equal(label({...chi,actual:'60.0'}),'Good for USD');
 const claims={...chi,title:'Initial Jobless Claims',actual:'188K',forecast:'200K',previous:'210K'};
 assert.equal(label(claims),'Good for USD');
 assert.equal(label({...claims,actual:'220K'}),'Bad for USD');
 assert.equal(label({...claims,forecast:''}),'');
 assert.equal(label({...claims,forecast:'200%'}),'');
 assert.equal(label({...claims,title:'Unknown economic report'}),'');
 assert.equal(label({...chi,title:'Core CPI (MoM)',actual:'0.3%',forecast:'0.2%'}),'Good for USD');
 assert.equal(label({...chi,title:'Core CPI (MoM)',actual:'0.1%',forecast:'0.2%'}),'Bad for USD');
 assert.equal(label({...claims,country:'EUR'}),'');
 assert.equal(label({...claims,actualSource:'news_feed'}),'');
 assert.equal(model.calendarUsdResult(chi,now,false,{...available,events:[chi]},calendarVerified),'');
 assert.equal(model.calendarUsdResult(chi,now,true,{...available,events:[chi],lastFetchFailedAt:now},calendarVerified),'');
});

test('same scheduled release keeps prior forecast and previous when actual arrives; other or disappeared releases do not inherit',async()=>{
 resetBiquoteIntelForTests();const storage=memory();
 const response=rows=>async()=>({ok:true,json:async()=>rows});
 const pre=await loadBiquoteCalendar({now:at-2*60000,storage,fetcher:response([rawChicago,{...rawSP,time:rawChicago.time}]),force:true});
 assert.equal(pre.events.length,2);
 const post=await loadBiquoteCalendar({now:at+1000,storage,fetcher:response([{...rawChicago,actual:53.9,forecast:null,previous:null},{...rawISM,time:rawChicago.time,actual:50,forecast:null,previous:null}]),force:true});
 const chi=post.events.find(e=>e.providerReleaseId===rawChicago.id),ism=post.events.find(e=>e.providerReleaseId===rawISM.id);
 assert.equal(chi.actual,'53.9');assert.equal(chi.forecast,'59.4');assert.equal(chi.previous,'57.4');
 assert.equal(ism.forecast,'');assert.equal(ism.previous,'');assert.ok(!post.events.some(e=>e.providerReleaseId===rawSP.id));
});

test('new provider ID, conflicting duplicates and absent Actual never inherit a USD result',async()=>{
 const response=rows=>async()=>({ok:true,json:async()=>rows});
 const read=(record,when,id)=>{
  const ev=record.events.find(e=>e.providerReleaseId===id);
  return ev?{ev,label:model.calendarUsdResult(ev,when,true,record,calendarVerified)}:{ev:null,label:''};
 };
 resetBiquoteIntelForTests();const storage=memory();
 const first=await loadBiquoteCalendar({now,storage,fetcher:response([{...rawChicago,actual:53.9}]),force:true});
 assert.equal(read(first,now,rawChicago.id).label,'Bad for USD');
 const repl={...rawChicago,id:'different-provider',eventId:'different-event',actual:null,forecast:null,previous:null};
 const next=await loadBiquoteCalendar({now:now+61000,storage,fetcher:response([repl]),force:true});
 assert.equal(next.events.length,1);assert.equal(next.events[0].providerReleaseId,repl.id);
 assert.equal(next.events[0].actual,'');assert.equal(next.events[0].forecast,'');assert.equal(next.events[0].previous,'');
 assert.equal(read(next,now+61000,repl.id).label,'');
 resetBiquoteIntelForTests();const storage2=memory();
 const good=await loadBiquoteCalendar({now,storage:storage2,fetcher:response([{...rawChicago,actual:53.9}]),force:true});
 assert.equal(read(good,now,rawChicago.id).label,'Bad for USD');
 const conflict=await loadBiquoteCalendar({now:now+61000,storage:storage2,fetcher:response([{...rawChicago,actual:53.9},{...rawChicago,actual:60}]),force:true});
 assert.equal(read(conflict,now+61000,rawChicago.id).label,'');
 assert.equal(conflict.events[0].actual,'53.9'); // prior official history is not overwritten
 const missing=await loadBiquoteCalendar({now:now+122000,storage:storage2,fetcher:response([{...rawChicago,actual:null}]),force:true});
 assert.equal(read(missing,now+122000,rawChicago.id).label,'');
 const disappeared=await loadBiquoteCalendar({now:now+183000,storage:storage2,fetcher:response([]),force:true});
 assert.equal(read(disappeared,now+183000,rawChicago.id).label,'');
 assert.equal(disappeared.events[0].actual,'53.9');
});

test('conflicting pre-release forecasts never determine release surprise or previous',async()=>{
 const response=rows=>async()=>({ok:true,json:async()=>rows});
 for(const forecasts of [[60,50],[50,60]]){
  resetBiquoteIntelForTests();const storage=memory();
  const pre=await loadBiquoteCalendar({now:at-120000,storage,fetcher:response(forecasts.map(forecast=>({...rawChicago,forecast,previous:forecast}))),force:true});
  assert.equal(pre.events[0].forecast,'');assert.equal(pre.events[0].previous,'');
  const post=await loadBiquoteCalendar({now:at+1000,storage,fetcher:response([{...rawChicago,actual:53.9,forecast:55,previous:57.4}]),force:true});
  const ev=post.events[0];assert.equal(ev.forecast,'55.0');assert.equal(ev.previous,'57.4');
  assert.equal(model.calendarUsdResult(ev,at+1000,true,post,calendarVerified),'Bad for USD');
 }
});
