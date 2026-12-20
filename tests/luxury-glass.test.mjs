import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve('app/src/main/assets');
const modules = {
  home: ['index.html'],
  mapping: ['apps/mapping/index.html'],
  market: ['apps/market-intel/index.html', 'apps/journal/index.html'],
  study: [
    'apps/academy/index.html', 'apps/academy/belajar/index.html', 'apps/academy/belajar/lab/index.html',
    ...['index', 'candle-replay', 'guided-practice', 'backtest-history'].map(name => 'apps/academy/trading-practice/' + name + '.html')
  ]
};

test('All WebView entry points load shared and module styles with offline assets', () => {
  const shared = resolve(root, 'apps/shared');
  for (const [module, pages] of Object.entries(modules)) {
    for (const page of pages) {
      const path = resolve(root, page);
      const html = readFileSync(path, 'utf8');
      const styles = [...html.matchAll(/href="([^"]*luxury-[^"]+\.css)"/g)].map(m => resolve(dirname(path), m[1]));
      assert.deepEqual(styles, ['glass', module].map(name => resolve(shared, 'luxury-' + name + '.css')), page);
      for (const sheet of styles) {
        const css = readFileSync(sheet, 'utf8');
        for (const [, asset] of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
          assert.ok(readFileSync(resolve(dirname(sheet), asset)).length > 0, asset);
        }
      }
    }
  }
});

test('Mapping keeps chart actions and broker confirmation unique after regrouping', () => {
  const html = readFileSync(resolve(root, 'apps/mapping/index.html'), 'utf8');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  for (const id of ['chart', 'btn-chart-custom-price-alert', 'chart-fullscreen', 'btn-chart-layers',
    'btn-chart-draw', 'refresh', 'chart-auto-price', 'lm-prices', 'lm-fill', 'lm-start', 'lm-stop',
    'btn-adp-lot', 'btn-adp-journal', 'btn-adp-alarm', 'nav-details']) {
    assert.equal(ids.filter(value => value === id).length, 1, id);
  }
});
