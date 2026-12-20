import test from 'node:test';
import assert from 'node:assert/strict';
import { distinctStories, terms, sourceLink, calendarRows, preliminary, newsLock, countdown, difference, dayKey, startOfDay, related, recentQuotes } from '../app/src/main/assets/apps/market-intel/intel-model.js';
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
