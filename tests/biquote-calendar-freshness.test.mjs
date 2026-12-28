import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import fs from 'node:fs';
import {calendarVerified,calendarEndpoint,loadBiquoteCalendar,exactCalendarEvents,resetBiquoteIntelForTests,CALENDAR_KEY} from '../app/src/main/assets/apps/shared/biquote-intel.js';
import {describeAgenda} from '../app/src/main/assets/home-calendar.js';

const now=Date.parse('2026-12-28T10:00:00Z'),later=now+2*3600000;
const rows=[{source:'biquote',id:'fixture-1',eventId:'fixture-event',countryCode:'US',name:'FIXTURE CPI',time:new Date(now+2*3600000+15*60000).toISOString(),importance:'high',timeMode:'exact',type:'release',forecast:2.5,previous:2.3,unit:'percent',digits:1}];
const makeStorage=()=>{const map=new Map();return {getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};};

test('calendar service worker never returns cached HTTP 200, exact scope only',async()=>{
 const map=new Map(),handlers={},calls=[];let offline=false,cacheReads=0,cacheWrites=0;
 const self={location:new URL('https://example.test/Amy-fx-pro/service-worker.js'),addEventListener:(type,fn)=>handlers[type]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{}}};
 vm.runInNewContext(fs.readFileSync('platforms/pwa/service-worker.js','utf8'),{self,URL,Request,Response,Headers,AbortController,setTimeout,clearTimeout,console,
  caches:{open:async name=>({match:async req=>{cacheReads++;return map.get(req.url)?.clone()},put:async(req,res)=>{cacheWrites++;map.set(req.url,res.clone());}}),keys:async()=>[],delete:async()=>{}},
  fetch:async(req,opts)=>{calls.push({url:req.url,cache:opts?.cache});if(offline)throw Error('fixture offline');return new Response(JSON.stringify(rows),{status:200});}
 });
 const intercept=(url,init={})=>{let p;const req=new Request(url,{...init,mode:'cors'});handlers.fetch({request:req,respondWith:v=>{p=v},waitUntil:()=>{}});return p||Promise.reject(Error('not intercepted'));};
 resetBiquoteIntelForTests();const storage=makeStorage();
 const first=await loadBiquoteCalendar({storage,fetcher:intercept,now,force:true});
 assert.equal(first.state,'ready');assert.equal(first.fetchedAt,now);assert.equal(exactCalendarEvents(first,now).length,1);assert.equal(cacheWrites,0);assert.equal(calls[0].cache,'no-store');
 map.set(calendarEndpoint(later),new Response(JSON.stringify(rows),{status:200}));
 offline=true;const second=await loadBiquoteCalendar({storage,fetcher:intercept,now:later,force:true});
 assert.equal(second.state,'failed');assert.equal(second.fetchedAt,now);assert.equal(second.lastFetchFailedAt,later);assert.equal(second.events.length,1);assert.deepEqual(exactCalendarEvents(second,later),[]);assert.equal(cacheReads,0);assert.equal(cacheWrites,0);
 const home=describeAgenda(second,later);assert.equal(home.lock,false);assert.match(home.detail,/belum diperbarui/);
 for(const u of ['https://biquote.io/api/calendar-extra?fixture=1','https://other.test/api/calendar','https://biquote.io/api/news/market']){
  map.set(u,new Response(JSON.stringify(rows),{status:200}));assert.equal((await intercept(u)).status,200);
 }
 assert.equal(cacheReads,3);
});

test('upgrade unverified record, offline within TTL, recovery and failure cannot claim exact',async()=>{
 resetBiquoteIntelForTests();const storage=makeStorage();const saved={source:'biquote',events:[{title:'CPI',date:rows[0].time,source:'biquote',country:'USD',impact:'high',timeMode:'exact'}],fetchedAt:now,coverageStart:now-86400000,coverageEnd:now+86400000};storage.setItem(CALENDAR_KEY,JSON.stringify(saved));assert.equal(calendarVerified(saved,now),false);assert.equal(describeAgenda(saved,now).lock,false);
 let calls=0;const fetcher=async()=>{calls++;return {ok:true,json:async()=>rows}};const nav=Object.getOwnPropertyDescriptor(globalThis,'navigator');
 try{
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:true}});
  let record=await loadBiquoteCalendar({storage,now,fetcher});assert.equal(record.state,'ready');assert.equal(calls,1);assert.equal(calendarVerified(record,now),true);
  navigator.onLine=false;assert.equal(calendarVerified(record,now+1000),false);
  const failed=await loadBiquoteCalendar({storage,now:now+1000,fetcher});assert.equal(failed.state,'failed');assert.equal(failed.fetchedAt,now);assert.equal(failed.lastFetchFailedAt,now+1000);assert.equal(calls,1);assert.equal(describeAgenda(failed,now+1000).lock,false);
  navigator.onLine=true;assert.equal(calendarVerified(failed,now+2000),false);
  record=await loadBiquoteCalendar({storage,now:now+2000,fetcher});assert.equal(record.state,'ready');assert.equal(record.fetchedAt,now+2000);assert.equal(calls,2);
  for(const [at,fetcher] of [[now+70000,async()=>({ok:false,status:500})],[now+140000,async()=>{throw Error('timeout')}]]){
   const failed=await loadBiquoteCalendar({storage,now:at,fetcher,force:true});assert.equal(failed.state,'failed');assert.equal(failed.fetchedAt,now+2000);assert.equal(exactCalendarEvents(failed,at).length,0);
  }
 }finally{if(nav)Object.defineProperty(globalThis,'navigator',nav);else delete globalThis.navigator;}
});
