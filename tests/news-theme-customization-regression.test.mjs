import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');

test('news list uses internal story navigation; restored SM News source link stays in settings', () => {
  const source = read('../app/src/main/assets/apps/market-intel/app.js');
  const renderBlock = source.slice(source.indexOf('function renderNews'), source.indexOf('// ─── Heatmap Loader'));
  assert.match(source, /function cleanNewsContent/);
  assert.match(source, /telegram\\\.me\|telegram\\\.dog/);
  assert.match(source, /SM\[\\s_-\]\*News/);
  assert.doesNotMatch(renderBlock, /href=|target=|t\.me/);
  assert.match(renderBlock, /SM_News_24h/);
  const settings = source.slice(source.indexOf('function sourceControls'), source.indexOf('async function enableNewsTranslation'));
  assert.match(settings, /https:\/\/t\.me\/s\/SM_News_24h/);
  assert.match(settings, /news-source-settings/);
  assert.doesNotMatch(source, /Data dari SM_News_24h/);
});

test('theme customization is persisted and exposed from Profile settings', () => {
  const controller = read('../app/src/main/assets/apps/shared/amyfx-theme-controller.js');
  const settings = read('../app/src/main/assets/profile-system-settings-v1.js');
  const marketStyles = read('../app/src/main/assets/apps/market-intel/styles.css');
  assert.match(controller, /amyfx\.ui\.colors\.v1/);
  assert.match(controller, /setColors\(values = \{\}\)/);
  assert.match(controller, /resetColors\(\)/);
  assert.match(settings, /Personalisasi warna/);
  assert.match(settings, /data-theme-color/);
  assert.match(settings, /background.*surface.*text.*accent/s);
  assert.match(marketStyles, /--bg: var\(--amy-bg\)/);
  assert.match(marketStyles, /--text: var\(--amy-text\)/);
});
