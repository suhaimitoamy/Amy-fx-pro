import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const appPath = new URL('../app/src/main/assets/apps/market-intel/app.js', import.meta.url);
const appSource = fs.readFileSync(appPath, 'utf8');

const htmlPath = new URL('../app/src/main/assets/apps/market-intel/index.html', import.meta.url);
const htmlSource = fs.readFileSync(htmlPath, 'utf8');

const stylesPath = new URL('../app/src/main/assets/apps/market-intel/styles.css', import.meta.url);
const stylesSource = fs.readFileSync(stylesPath, 'utf8');

const apiNewsPath = new URL('../api/news.js', import.meta.url);
const apiNewsSource = fs.readFileSync(apiNewsPath, 'utf8');

const syncHandlerPath = new URL('../supabase/functions/news-sync/handler.ts', import.meta.url);
const syncHandlerSource = fs.readFileSync(syncHandlerPath, 'utf8');

test('Bug 1: Kompas uses real-data AmyKompasEngine with honest offline/live sync state', () => {
  assert.match(appSource, /window\.AmyKompasEngine/);
  assert.match(appSource, /engine\.computeKompasState/);
  assert.match(appSource, /let text = 'Offline';/);
  assert.match(appSource, /macroProvider\.quoteReference/);
  assert.match(appSource, /macroQuotes: \{\}/);
});

test('Bug 2: Macro event analyzer handles post-release actual vs forecast surprise', () => {
  const parseMatch = appSource.match(/function parseCalendarNumber[\s\S]*?^}/m);
  const analyzeMatch = appSource.match(/function analyzeMacroEvent[\s\S]*?^}/m);
  assert.ok(parseMatch && analyzeMatch);

  const evalScope = new Function(`
    ${parseMatch[0]}
    ${analyzeMatch[0]}
    return { parseCalendarNumber, analyzeMacroEvent };
  `)();

  const { analyzeMacroEvent } = evalScope;

  // Jobless claims: higher actual means labor cooling -> Gold Bullish Bounce
  const claimsReleasedHigh = analyzeMacroEvent({
    title: 'Initial Jobless Claims',
    forecast: '200K',
    previous: '195K',
    actual: '225K'
  });
  assert.equal(claimsReleasedHigh.bias, 'BULLISH_BOUNCE');
  assert.equal(claimsReleasedHigh.isReleased, true);

  // Jobless claims: lower actual means labor solid -> Gold Bearish Pressure
  const claimsReleasedLow = analyzeMacroEvent({
    title: 'Initial Jobless Claims',
    forecast: '200K',
    previous: '195K',
    actual: '185K'
  });
  assert.equal(claimsReleasedLow.bias, 'BEARISH_PRESSURE');
  assert.equal(claimsReleasedLow.isReleased, true);

  // Inflation: higher actual means hot inflation -> Fed Hawkish -> Gold Bearish Pressure
  const cpiReleasedHot = analyzeMacroEvent({
    title: 'Core CPI m/m',
    forecast: '0.3%',
    previous: '0.2%',
    actual: '0.5%'
  });
  assert.equal(cpiReleasedHot.bias, 'BEARISH_PRESSURE');
  assert.equal(cpiReleasedHot.isReleased, true);

  // Inflation: lower actual means cooling inflation -> Gold Bullish Bounce
  const cpiReleasedCool = analyzeMacroEvent({
    title: 'Core CPI m/m',
    forecast: '0.3%',
    previous: '0.2%',
    actual: '0.1%'
  });
  assert.equal(cpiReleasedCool.bias, 'BULLISH_BOUNCE');
  assert.equal(cpiReleasedCool.isReleased, true);
});

test('Bug 3: Calendar and Kompas accurately distinguish Live, Local Cache, and Stale Cache (>24h)', () => {
  assert.match(appSource, /Sinkron /);
  assert.match(appSource, /Cache usang/);
  assert.match(appSource, /Cache /);
  assert.match(appSource, /km-sync tone-\$\{escapeHtml\(syncTone\)\}/);
  assert.match(appSource, /syncTone = 'live';/);
  assert.match(appSource, /syncTone = 'cache';/);
  assert.match(appSource, /let syncTone = 'offline';/);
});

test('Bug 4: Telegram parser isolates posts by boundary chunk in api/news.js and sync handler', () => {
  assert.ok(apiNewsSource.includes('postChunk = html.slice(current.index, nextIndex)'));
  assert.ok(syncHandlerSource.includes('postChunk = html.slice(current.index, nextIndex)'));
});

test('Bug 5: loadNews preserves cached news DOM on fetch failure', () => {
  assert.match(appSource, /biquoteNewsStatus\s*=\s*latestNewsItems\.length\|\|localizedNewsItems\.length\s*\?\s*'Berita Biquote belum diperbarui • Menampilkan berita tersimpan'/);
  assert.match(appSource, /const message=newsSystemNotice\|\|\(currentNewsSource==='sm'\?'':biquoteNewsStatus\);/);
});

test('Bug 6: Calendar engine enforces per-endpoint timeout and displays retry button on error', () => {
  assert.match(appSource, /controller\.abort\(\)/);
  assert.match(appSource, /<button type="button" class="cal-retry-btn" onclick="loadCalendar\(true\)">Coba Lagi<\/button>/);
});

test('Bug 7: Deep link expands fetch limit to 50 items when pendingNewsId is present', () => {
  assert.match(appSource, /const fetchLimit = 50;/);
  assert.match(appSource, /intel\.loadBiquoteNews/);
  const shared = fs.readFileSync(new URL('../app/src/main/assets/apps/shared/biquote-intel.js', import.meta.url),'utf8');
  assert.match(shared,/maxResults=50/);
});

test('Bug 8: Gold relevance filter prevents notifications on non-gold topics', () => {
  assert.match(appSource, /function isNewsRelevantForGold/);
  assert.match(appSource, /const candidate=latestRelevant/);
  assert.match(appSource, /candidateAt>previousNoticeAt/);
});

test('Bug 9: News feed enforces sequence counter to prevent overwriting newer feed', () => {
  assert.match(appSource, /let newsFetchSequence = 0;/);
  assert.match(appSource, /const currentSequence = \+\+newsFetchSequence;/);
  assert.match(appSource, /if \(currentSequence === newsFetchSequence\)/);
});

test('Bug 11: Dynamic calendar values are escaped before HTML insertion', () => {
  assert.match(appSource, /escapeHtml\(ev\.forecast \|\| '—'\)/);
  assert.match(appSource, /escapeHtml\(ev\.previous \|\| '—'\)/);
  assert.match(appSource, /escapeHtml\(ev\.actual\)/);
  assert.match(appSource, /escapeHtml\(model\.calendarTitle\(ev\)\)/);
});

test('Market Intel opens on Berita, retains evidence links and three working tabs', () => {
  for (const key of ['news','calendar','sentiment']) {
    assert.ok(htmlSource.includes('data-tab="' + key + '" aria-pressed="' + (key === 'news') + '"'));
    assert.ok(htmlSource.includes('id="panel-' + key + '"'));
  }
  assert.match(htmlSource, /kompas-engine\.js/);
  assert.match(appSource, /let currentTab = 'news';/);
  assert.match(appSource, /window\.openEvidenceNews = function/);
  assert.match(appSource, /window\.openEvidenceCalendar = function/);
  for (const section of ['km-shell','km-hero','mi-factor','basisSheet','factorSheet','Mapping XAU/USD']) {
    assert.ok(appSource.includes(section), section);
  }
});

test('api/calendar uses explicit +07:00 WIB timezone offset for fallback macro events (item 1.56)', () => {
  const calendarSource = fs.readFileSync(new URL('../api/calendar.js', import.meta.url), 'utf8');
  assert.match(calendarSource, /\+07:00/, 'Calendar dateStr must specify explicit +07:00 WIB offset');
  assert.doesNotMatch(calendarSource, /rawTime \+ ':00' : '12:00:00'\}Z/, 'Calendar dateStr must not suffix Z to Indonesian news time');

  // Verify that an event at 20:30 WIB correctly parses to 21:30 WITA (UTC+8) and 13:30 UTC
  const testDateStr = '2026-10-18T20:30:00+07:00';
  const parsed = new Date(testDateStr);
  assert.equal(parsed.getUTCHours(), 13);
  assert.equal(parsed.getUTCMinutes(), 30);
});

test('Focus Gold suppresses festive greeting despite upstream relevant flag; retains real gold news', ()=>{
  const code=appSource.slice(appSource.indexOf('function isStockNoise('),appSource.indexOf('function classifyNewsCategory('));
  const ctx={};vm.runInNewContext(code,ctx);
  assert.equal(ctx.isNewsRelevantForGold({text:'SELAMAT NATAL! Semoga penuh kedamaian dan kebahagiaan.',textOriginal:'Merry Christmas! Warmest regards, wishing peace',relevant:true}),false);
  assert.equal(ctx.isNewsRelevantForGold({text:'Merry Christmas: Gold and Treasury yields fall',relevant:false}),true);
  assert.equal(ctx.isNewsRelevantForGold({text:'Iran warns of strikes',relevant:false}),true);
});
