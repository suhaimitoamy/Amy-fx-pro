import test from 'node:test';
import assert from 'node:assert/strict';
import { distinctStories, terms, sourceLink, calendarRows, preliminary, retainPreliminary, calendarActual, mergeReleases, newsLock, countdown, difference, dayKey, startOfDay, related, recentQuotes } from '../app/src/main/assets/apps/market-intel/intel-model.js';
import '../app/src/main/assets/apps/market-intel/kompas-engine.js';

const now = Date.parse('2026-06-12T16:00:00Z');
const date = minutes => new Date(now + minutes * 60000).toISOString();
const cpi = { title:'Core CPI m/m', country:'USD', impact:'High', date:date(-2), forecast:'0.3%', previous:'0.2%' };

test('Technical labels remain intact in Indonesian headlines', () => {
  assert.equal(terms('CPI inti m/m naik, PCE inti tetap'), 'Core CPI m/m naik, Core PCE tetap');
  assert.equal(terms('Indeks harga konsumen inti'), 'Core CPI');
  assert.equal(terms('Core CPI y/y · NFP · Fed Funds Rate · DXY · US 10Y'), 'Core CPI y/y · NFP · Fed Funds Rate · DXY · US 10Y');
  assert.equal(terms('Klaim awal pengangguran'), 'Initial Jobless Claims');
});

test('Only original verified feed post URLs may be shown', () => {
  assert.equal(sourceLink('https://telegram.me/SM_News_24h/1234'),'https://telegram.me/SM_News_24h/1234');
  for (const value of ['javascript:evil()', 'https://t.me/other/123', 'https://t.me/SM_News_24h/12?redirect=x', 'https://t.me.evil.org/SM_News_24h/3']) {
    assert.equal(sourceLink(value), '');
  }
});

test('WITA midnight and absolute countdown are independent of device timezone', () => {
  assert.equal(startOfDay(dayKey(now)), now);
  assert.equal(dayKey(now - 1), dayKey(now) - 1);
  assert.equal(countdown(date(12), now), '00:12:00');
  assert.equal(countdown(date(12), now + 719100), '00:00:01');
  assert.equal(countdown(date(12), now + 721000), 'Menunggu hasil');
});

test('News Lock follows Mapping across midnight, overlapping releases and both boundaries', () => {
  for (const [minutes,level] of [[-31,'SAFE'],[-30,'LOCK'],[-20,'LOCK'],[30,'LOCK'],[31,'WARN'],[90,'WARN'],[91,'SAFE']]) {
    const schedule = calendarRows([{...cpi, date: date(minutes)}]);
    const state = newsLock(schedule, now);
    assert.equal(state.level, level);
    assert.equal(AmyKompasEngine.computeKompasState({ nowMs: now, newsLock: state }).isNewsLockWindow, level === 'LOCK');
  }
  const rows = calendarRows([cpi, {...cpi, title:'NFP',date:date(1)}, {...cpi, date:date(0), country:'GBP'}]);
  assert.equal(newsLock(rows,now).event.title, 'NFP');
});

test('A preliminary number must match the event, source timestamp, Core and period', () => {
  const news = { time:date(-1), text:'US Core CPI m/m Actual: 0.4% Forecast 0.3%' };
  assert.equal(preliminary(cpi,[news],now).value, '0.4%');
  for (const text of ['Core CPI m/m Forecast: 0.4%', 'CPI m/m Actual: 0.4%', 'Core CPI y/y Actual 4%', 'Core CPI Actual 0.1%', 'UK Core CPI m/m Actual: 0.4%', 'Core CPI m/m Actual 0.4%, PPI Actual 0.2%']) {
    assert.equal(preliminary(cpi,[{...news,text}],now),null, text);
  }
  assert.equal(preliminary(cpi,[{ ...news,time:date(-3) }],now),null);
  assert.equal(preliminary({...cpi,actual:'0.5%'},[news],now),null);
  assert.equal(related(cpi,[{ ...news, time:date(-1500) }]).length,0);
});

test('Missing, future and news-sourced figures never contribute to Kompas', () => {
  for (const patch of [{actualSource:'news_feed'}, {source:'telegram_news_feed'}, {date:date(0.2)}, {actual:'pending 0.3%'}]) {
    const event = {...cpi,actual:'0.4%',...patch};
    assert.equal(AmyKompasEngine.evaluateReleasedEvent(event, now), null);
    assert.equal(AmyKompasEngine.computeKompasState({ nowMs:now, usdTodayEvents:[event] }).activeFactorCount,0);
  }
  const rows = calendarRows([null, {}, { ...cpi, actual:'0.5%', actualSource:'news_feed' }]);
  assert.equal(rows.length,1);
  assert.equal(rows[0].actual,'');
  const valid = { ...cpi, actual:'0.4%' };
  assert.equal(AmyKompasEngine.computeKompasState({ nowMs:now, usdTodayEvents:[valid] }).score,-100);
  assert.equal(difference(valid),'+0,1 poin persentase dari Forecast');
  assert.equal(difference({...valid,actual:'0.3%'}),'Sesuai Forecast');
  assert.equal(difference({...valid,actual:'0.3K'}),'');
});

test('Stale prices and missing comparisons are unavailable, valid zero changes are neutral', () => {
  const quote = { price:100, changePct:0, marketTime:now };
  const snap = { updatedAt:date(0), quotes:{ dxy:quote, vix:{...quote,marketTime:now-31*60000}, gold:{...quote,prevClose:null}, silver:{...quote,price:null} } };
  assert.deepEqual(recentQuotes(snap,now),{dxy:quote});
  assert.deepEqual(recentQuotes({...snap,updatedAt:date(-16)},now),{});
  const state = AmyKompasEngine.computeKompasState({ nowMs:now, macroQuotes:recentQuotes(snap,now) });
  assert.equal(state.activeFactorCount,1);
  assert.equal(state.counts.neutral,1);
});

test('A duplicated post collapses only on the same WITA day, updated figures stay visible', () => {
  const item = { time:date(20), text:'Core CPI m/m Actual 0.4%' };
  const rows = distinctStories([item, {...item, time:date(19)}, {...item,text:'Core CPI m/m Actual 0.5%'}, {...item,time:date(-1)}]);
  assert.equal(rows.length,3);
  assert.equal(rows[0],item);
});


test('Preliminary result survives news rotation and cache reopen without changing official Actual', () => {
  const row=calendarRows([cpi])[0];
  const news={id:'p1',time:date(-1),text:'US Core CPI m/m Actual: 0.4% Forecast 0.3%'};
  const recorded=retainPreliminary([row],[news],now);
  assert.equal(recorded[0].actual,'');
  assert.equal(recorded[0].preliminaryActual.value,'0.4%');
  const recovered=mergeReleases(calendarRows(JSON.parse(JSON.stringify(recorded))),[row],now+60*60000);
  assert.deepEqual(calendarActual(recovered[0],[],now+60*60000),{value:'0.4%',preliminary:true,item:null});
  assert.equal(AmyKompasEngine.evaluateReleasedEvent(recovered[0],now),null);
  const official=mergeReleases(recovered,[{...row,actual:'0%'}],now+61*60000);
  assert.deepEqual(calendarActual(official[0],[],now+61*60000),{value:'0%',preliminary:false,item:null});
  assert.equal(calendarActual({...row,date:date(1),actual:'0%'} ,[news],now).value,'');
});
test('Reject ambiguous, mismatched-unit and spending stories for a PCE price release', () => {
  const pce=calendarRows([{...cpi,title:'PCE Price Index m/m'}])[0];
  const story=text=>({time:date(-1),text});
  const good=story('US PCE Price Index m/m Actual: 0.1%');
  assert.equal(preliminary(pce,[good],now).value,'0.1%');
  for(const text of ['US PCE spending m/m Actual: 0.4%', 'US PCE Price Index m/m Actual: 0.1K', 'US PCE Price Index y/y Actual: 3.8%']){
    assert.equal(preliminary(pce,[story(text)],now),null);
  }
  assert.equal(preliminary(pce,[good,story('US PCE Price Index m/m Actual: 0.2%')],now),null);
});

test('Market Intel app persists the preliminary cache without refreshing calendar freshness', async () => {
  const {readFileSync}=await import('node:fs');
  const {createContext,runInContext}=await import('node:vm');
  const model=await import('../app/src/main/assets/apps/market-intel/intel-model.js');
  const storage=new Map();
  const ctx=createContext({window:{},document:{querySelector(){return null},addEventListener(){}},
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
    __model:model,__ev:cpi,__now:now,__news:{id:'p1',time:date(-1),text:'US Core CPI m/m Actual: 0.4%'}});
  runInContext(readFileSync(new URL('../app/src/main/assets/apps/market-intel/app.js',import.meta.url),'utf8'),ctx);
  const capture=runInContext(`model=__model;calendarEvents=model.calendarRows([__ev]); calendarAt=__now-300000;
    intel={readBiquoteCalendar:()=>({source:'biquote',fetchedAt:calendarAt})};
    latestNewsItems=[__news]; retainCalendarPreliminary(latestNewsItems,__now);
    calendarGrid(calendarEvents[0],__now)`,ctx);
  assert.match(capture,/0\.4%/);assert.match(capture,/SM News/);
  const cache=JSON.parse(storage.get('amy_economic_calendar_v1'));
  assert.equal(cache.savedAt,now-300000);assert.equal(cache.events[0].actual,'');
  ctx.__cached=cache.events;
  const reopened=runInContext(`latestNewsItems=[]; calendarEvents=model.mergeReleases(model.calendarRows(__cached),[],__now+3600000);
    calendarGrid(calendarEvents[0],__now+3600000)`,ctx);
  assert.match(reopened,/0\.4%/);assert.match(reopened,/SM News/);
  const official=runInContext(`calendarEvents=model.mergeReleases(calendarEvents,[{...calendarEvents[0],actual:'0%'}],__now+3600001);
    calendarGrid(calendarEvents[0],__now+3600001)`,ctx);
  assert.match(official,/<strong>0%<\/strong>/);assert.doesNotMatch(official,/SM News/);
  assert.doesNotMatch(runInContext(`calendarGrid({...calendarEvents[0],date:new Date(__now+86400000).toISOString(),actual:'99%'},__now)`,ctx),/99%/);
});

test('Market Intel never spotlights days-old Gold headlines as current news',async()=>{
 const {readFileSync}=await import('node:fs'),{createContext,runInContext}=await import('node:vm');
 const ctx=createContext({window:{},document:{querySelector(){return null},addEventListener(){}},Date:{now:()=>now,parse:Date.parse},__old:{text:'Gold older archive',time:new Date(now-3*86400000).toISOString(),relevant:true,impact:'high'}});
 runInContext(readFileSync(new URL('../app/src/main/assets/apps/market-intel/app.js',import.meta.url),'utf8'),ctx);
 assert.equal(runInContext('spotlight([__old])',ctx),'');
});
