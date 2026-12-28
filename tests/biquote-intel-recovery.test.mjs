import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeBiquoteCalendar,formatBiquoteValue,calendarEndpoint,loadBiquoteCalendar,readBiquoteCalendar,exactCalendarEvents,normalizeBiquoteNews,loadBiquoteNews,resetBiquoteIntelForTests} from '../app/src/main/assets/apps/shared/biquote-intel.js';
import {calendarActual,newsLock} from '../app/src/main/assets/apps/market-intel/intel-model.js';
const now=Date.parse('2026-12-23T14:00:00Z'), iso=n=>new Date(n).toISOString();
const raw=(more={})=>({id:'a:1',eventId:'a:2',time:'2026-12-23T13:30:00Z',countryCode:'US',currency:'USD',name:'Core PCE Price Index m/m',importance:'high',type:'indicator',unit:'percent',multiplier:'none',digits:1,actual:0.2,forecast:0.3,previous:0.3,revisedPrevious:null,timeMode:'exact',source:'biquote',sourceUrl:'https://bea.gov',...more});
const store=()=>{let m=new Map();return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)}};
const response=rows=>({ok:true,json:async()=>rows});
test('Biquote actual, forecast, prior and revised prior preserve scale and period',()=>{
 const r=normalizeBiquoteCalendar([raw(),raw({id:'a:3',eventId:'a:4',name:'PCE Price Index y/y',actual:3.8,forecast:4,previous:3.8,revisedPrevious:3.9}),raw({id:'a:5',eventId:'a:6',name:'Nonfarm Payrolls',unit:'job',multiplier:'thousands',digits:0,actual:-6,forecast:37,previous:165,revisedPrevious:144})],now);
 assert.equal(r.find(e=>e.title.includes('Core PCE')).actual,'0.2%');
 const headline=r.find(e=>e.title==='PCE Price Index y/y');
 assert.deepEqual([headline.actual,headline.forecast,headline.previous,headline.revisedPrevious],['3.8%','4.0%','3.8%','3.9%']);
 const nfp=r.find(e=>e.title==='Nonfarm Payrolls');
 assert.deepEqual([nfp.actual,nfp.forecast,nfp.previous,nfp.revisedPrevious],['-6K','37K','165K','144K']);
 assert.equal(formatBiquoteValue(0,raw()),'0.0%'); assert.equal(formatBiquoteValue(null,raw()),'');
});
test('unpublished numbers remain blank and future Actual never leaks',()=>{
 const [ev]=normalizeBiquoteCalendar([raw({time:iso(now+3600000),actual:99,forecast:null,previous:null})],now);
 assert.deepEqual([ev.actual,ev.forecast,ev.previous],['','','']);
 assert.equal(calendarActual(ev,[],now).value,'');
 assert.throws(()=>normalizeBiquoteCalendar([raw({source:'unknown'})],now));
});
test('direct calendar uses covered date window, market currencies and no legacy provider',()=>{
 const u=new URL(calendarEndpoint(now));assert.equal(u.origin,'https://biquote.io');assert.equal(u.pathname,'/api/calendar');
 assert.match(u.searchParams.get('countries'),/US/);assert.equal(u.searchParams.get('importance'),'medium');
 assert.ok(Date.parse(u.searchParams.get('from'))<now&&Date.parse(u.searchParams.get('to'))>now);
});
test('cache keeps published actual across refresh and refuses to promote null, rescheduled or stale data',async()=>{
 resetBiquoteIntelForTests();const storage=store();let hits=0;
 const a=await loadBiquoteCalendar({storage,now,fetcher:async()=>{hits++;return response([raw(),raw({id:'a:next',eventId:'a:old',name:'FOMC',time:iso(now+3600000),actual:null})]);}});
 assert.equal(a.state,'ready'); assert.equal(a.events[0].actual,'0.2%');
 const b=await loadBiquoteCalendar({storage,now:now+61000,force:true,fetcher:async()=>{hits++;return response([raw({actual:null}),raw({id:'a:new',eventId:'a:old',name:'FOMC',time:iso(now+7200000),actual:null})]);}});
 assert.equal(b.events.find(e=>e.title.includes('PCE')).actual,'0.2%');assert.equal(b.events.filter(e=>e.title==='FOMC').length,1);
 assert.equal(b.events.find(e=>e.title==='FOMC').date,iso(now+7200000));
 assert.equal(readBiquoteCalendar(storage).fetchedAt,now+61000);assert.equal(hits,2);
 const failed=await loadBiquoteCalendar({storage,now:now+3700000,force:true,fetcher:async()=>({ok:false,status:503})});
 assert.equal(failed.state,'failed');assert.equal(failed.fetchedAt,now+61000);assert.deepEqual(exactCalendarEvents(failed,now+3700000),[]);
});
test('tentative schedules never produce exact news lock or verified safety',()=>{
 const [ev]=normalizeBiquoteCalendar([raw({timeMode:'tentative',time:iso(now+5*60000),actual:null})],now);
 const record={source:'biquote',calendarFreshnessPolicy:'network-only-v2',fetchedAt:now,coverageStart:now-86400000,coverageEnd:now+86400000,events:[ev]};
 assert.deepEqual(exactCalendarEvents(record,now),[]);assert.equal(newsLock([ev],now).locked,false);
 assert.equal(calendarActual({...ev,source:'biquote'},[{time:iso(now),text:'Core PCE Actual: 9.9%'}],now+600000).value,'');
});
test('news stores headline/link only, rejects unsafe links, unrelated HN and future news',async()=>{
 const rows=[{title:'Gold rises',description:'Unlicensed article body',url:'https://example.com/article',publisher:'Example',publishedDate:iso(now)},
 {title:'XSS',url:'javascript:alert(1)',publisher:'Example',publishedDate:iso(now)},{title:'HN story',url:'https://news.ycombinator.com/item?id=1',publisher:'Hacker News',publishedDate:iso(now)},{title:'Future',url:'https://example.com/future',publisher:'Example',publishedDate:iso(now+86400000)}];
 const items=normalizeBiquoteNews(rows,now);assert.equal(items.length,1);assert.equal(items[0].text,'Gold rises');assert.equal(items[0].publisher,'Example');assert.equal(items[0].link,'https://example.com/article');assert.ok(!JSON.stringify(items).includes('Unlicensed article body'));
 resetBiquoteIntelForTests();let hits=0;const storage=store(),fetcher=async()=>{hits++;return response(rows)};
 const [a,b]=await Promise.all([loadBiquoteNews({storage,fetcher,now}),loadBiquoteNews({storage,fetcher,now})]);
 assert.equal(a.state,'ready');assert.deepEqual(a.items,b.items);assert.equal(hits,2);
 const failed=await loadBiquoteNews({storage,now:now+61000,fetcher:async()=>({ok:false,status:503})});
 assert.equal(failed.state,'failed');assert.equal(failed.fetchedAt,now);assert.equal(failed.items.length,1);
});
