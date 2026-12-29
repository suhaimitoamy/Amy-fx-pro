import test from 'node:test';
import assert from 'node:assert/strict';
import { calendarShareText, copyCalendarText, shareCalendarText } from '../app/src/main/assets/apps/market-intel/calendar-share.js';
import { readFileSync } from 'node:fs';

const now = Date.parse('2026-12-29T16:02:00Z');
const base = {id:'release',providerReleaseId:'100',source:'biquote',title:'Core CPI m/m',country:'USD',impact:'high',date:'2026-12-29T16:01:00Z',timeMode:'exact',actual:'0.0%',forecast:'0.3%',previous:'-0.1%'};
const record = (ev=base, patch={}) => ({source:'biquote',events:[ev],fetchedAt:now-1000,coverageStart:now-86400000,coverageEnd:now+86400000,...patch});
const verify = (r,n,maxAge) => n-r.fetchedAt<maxAge && !r.lastFetchFailedAt;
const format = (ev=base, r=record(ev), check=verify) => calendarShareText(ev,r,now,check);
test('WITA date rolls across midnight, actual zero, negative and units preserved',()=>{
  const s=format();assert.match(s,/30 Desember 2026/);assert.match(s,/00[.:]01 WITA/);assert.match(s,/Actual: 0\.0%/);assert.match(s,/Forecast: 0\.3%/);assert.match(s,/Previous: -0\.1%/);assert.match(s,/Sumber: Biquote/);
  const v={...base,actual:0,forecast:0,previous:0};assert.match(format(v),/Actual: 0\nForecast: 0\nPrevious: 0/);
});
test('upcoming Actual suppressed, missing values honest and tentative clocks hidden',()=>{
  const future={...base,date:'2026-12-30T01:00:00Z',actual:'9%',forecast:null,previous:''};
  assert.match(format(future),/Actual: Belum rilis\nForecast: —\nPrevious: —/);
  const t={...base,timeMode:'tentative'};
  assert.match(format(t),/30 Desember 2026 · Jam belum pasti \(WITA\)/);
});
test('does not treat preliminary SM News or matched numbers as official',()=>{
  for(const v of [{...base,actual:'',preliminaryActual:{value:'2%'}},{...base,origin:'matched',actual:'2%'},{...base,actualSource:'news_feed',actual:'2%'}])assert.match(format(v),/Actual: Belum tersedia di kalender/);
  assert.equal(format({...base,source:'telegram_news_feed'}),'');
});
test('re-read exact matching event and use current result, refuse changed/repeated/replaced release',()=>{
  assert.match(format(base,record({...base,actual:'2.0%'})),/Actual: 2\.0%/);
  assert.equal(format(base,record({...base,date:'2026-12-30T01:00:00Z'})),'');
  assert.equal(format(base,record({...base,providerReleaseId:'101'})),'');
  assert.equal(format(base,record(base,{events:[base,base]})),'');
  assert.equal(format(base,record(base,{events:[]})),'');
});
test('expired or failed data and awaiting verification marked, Previous stays original',()=>{
  assert.match(format(base,record(base,{fetchedAt:now-61000})),/Data tersimpan · Belum terverifikasi/);
  assert.match(format(base,record(base,{lastFetchFailedAt:now})),/Data tersimpan/);
  assert.match(format(base,record(base),()=>false),/Data tersimpan/);
  const v={...base,pendingVerification:'0.2%',revisedPrevious:'0.5%'};
  assert.match(format(v),/Previous: -0\.1%\nRevisi belum terverifikasi/);
  assert.doesNotMatch(format(v),/0\.5%/);
});
test('old cache that predates release marked even if TTL passes',()=>{
  const ev={...base,impact:'medium',actual:'',date:'2026-12-29T16:01:30Z'};
  assert.match(format(ev,record(ev,{fetchedAt:now-40000})),/Actual: Belum tersedia di kalender[\s\S]*Data tersimpan/);
});
test('archived event outside refreshed coverage is explicitly unverified',()=>{
  assert.match(format(base,record(base,{coverageStart:now-30000,coverageEnd:now+86400000})),/Data tersimpan · Belum terverifikasi/);
});
test('native chooser receives only summary and no web fallback',async()=>{
  let count=0;
  const r=await shareCalendarText('summary',{Android:{shareCalendarText(text){assert.equal(text,'summary');count++;}},AmyPlatform:{share(){throw Error('Unexpected');}}});
  assert.equal(r,'chooser');assert.equal(count,1);
});
test('PWA adapter shares one message, no second copy on cancellation',async()=>{
  let copies=0;
  const target={AmyPlatform:{share:async data=>{assert.deepEqual(data,{text:'summary'});return false;},copyText:async()=>{copies++;return true;}}};
  assert.equal(await shareCalendarText('summary',target),'cancelled-or-unavailable');assert.equal(copies,0);
  assert.equal(await copyCalendarText('summary',target),true);assert.equal(copies,1);
});
test('no adapter: normal Web Share, cancel stops fallback, clipboard safe failure',async()=>{
  let copied='';
  const t={navigator:{share:async()=>{throw Object.assign(Error(),{name:'AbortError'});},clipboard:{writeText:async text=>{copied=text;}}}};
  assert.equal(await shareCalendarText('summary',t),'cancelled-or-unavailable');assert.equal(copied,'');
  delete t.navigator.share;assert.equal(await shareCalendarText('summary',t),'copied');assert.equal(copied,'summary');
  assert.equal(await shareCalendarText('summary',{}),'unavailable');
});
test('native bridge scoped to local foreground calendar page and generic chooser, no auto sending',()=>{
  const native=readFileSync(new URL('../app/src/main/java/com/amyelitesuite/MainActivity.kt',import.meta.url),'utf8');
  const fn=native.slice(native.indexOf('fun shareCalendarText'),native.indexOf('fun amyStartDictation'));
  assert.match(fn,/!amyForeground \|\| !amyLocalPage\(\)/);assert.match(fn,/apps\/market-intel\/index\.html/);assert.match(fn,/Intent\.ACTION_SEND/);assert.match(fn,/Intent\.createChooser/);
  assert.doesNotMatch(fn,/setPackage|com\.whatsapp|ACTION_VIEW/);
  const script=readFileSync(new URL('../app/src/main/assets/apps/market-intel/app.js',import.meta.url),'utf8');
  assert.match(script,/case 'share-calendar': handleCalendarShare\(value\)/);assert.match(script,/calendarShareBusy/);
  assert.match(script,/Promise\.allSettled\(\[import\('\.\/news-sources\.js'\),import\('\.\/news-translation\.js'\),import\('\.\/calendar-share\.js'\)\s*,import\('\.\.\/shared\/macro-reference-provider\.js'\)\]\)/);
  assert.match(script,/calendarShare=extensions\[2\]\.status==='fulfilled'\?extensions\[2\]\.value:null/);
});
