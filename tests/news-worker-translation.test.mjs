import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LocalNewsTranslator,
  createWorkerTranslationClient,
  TRANSLATION_KEY,
  TRANSLATION_WORKER_URL,
  validateDirectTranslation
} from '../app/src/main/assets/apps/market-intel/news-translation.js';

const now = Date.parse('2026-12-31T14:55:00Z');
function makeStorage() {
  const m = new Map();
  return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) };
}
const bq = (id, title) => ({
  id,
  source: 'biquote',
  edition: 'en-US',
  language: 'en',
  publisher: 'Test',
  link: `https://example.com/${id}`,
  time: new Date(now).toISOString(),
  text: title,
  textOriginal: title
});

test('worker client only activates on allowed PWA and Android origins', () => {
  const f = async () => ({ ok: true, json: async () => ({ ok: true, results: [] }) });
  assert.equal(createWorkerTranslationClient({ scope: { fetch: f, location: { origin: 'https://evil.example' } } }), null);
  assert.equal(createWorkerTranslationClient({ scope: { fetch: f, location: { origin: 'https://suhaimitoamy.github.io' } } })?.engine, 'worker');
  assert.equal(createWorkerTranslationClient({ scope: { fetch: f, location: { origin: 'https://appassets.androidplatform.net' } } })?.engine, 'worker');
});

test('worker batches eligible Biquote items, skips SM News and pure tickers, and caches valid output', async () => {
  const calls = [];
  const fetcher = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, body });
    return {
      ok: true,
      status: 200,
      json: async () => ({
        ok: true,
        results: body.items.map(it => ({
          key: it.key,
          translated: it.text
            .replace('Gold rises 1.2% ahead of Fed', 'Emas naik 1.2% menjelang Fed')
            .replace('Crude oil falls 0.8% on supply', 'Minyak mentah turun 0.8% karena pasokan')
            .replace('Silver climbs 2.0% as yields drop', 'Perak naik 2.0% saat imbal hasil turun'),
          cached: false,
          engine: '@cf/aisingapore/gemma-sea-lion-v4-27b-it',
          error: ''
        }))
      })
    };
  };
  const scope = { fetch: fetcher, location: { origin: 'https://suhaimitoamy.github.io' } };
  const store = makeStorage();
  const translator = new LocalNewsTranslator({ scope, storage: store, clock: () => now });
  assert.equal(translator.hasServerTranslation, true);
  assert.equal(translator.state, 'ready');

  const items = [
    bq('1', 'Gold rises 1.2% ahead of Fed'),
    bq('2', 'Crude oil falls 0.8% on supply'),
    bq('3', 'Silver climbs 2.0% as yields drop')
  ];
  const ticker = bq('4', '$XAU/USD (XAUUSD.CFD)$');
  const sm = { id: 'sm1', source: 'SM_News_24h', time: new Date(now).toISOString(), text: 'Gold rises as Fed holds rates', textOriginal: 'Gold rises as Fed holds rates' };

  const [r1, r2, r3, rt, rsm] = await Promise.all([
    ...items.map(i => translator.translate(i)),
    translator.translate(ticker),
    translator.translate(sm)
  ]);

  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, TRANSLATION_WORKER_URL);
  assert.equal(calls[0].body.items.length, 3);
  assert.equal(r1?.engine, 'worker');
  assert.equal(r1?.text, 'Emas naik 1.2% menjelang Fed');
  assert.equal(r2?.text, 'Minyak mentah turun 0.8% karena pasokan');
  assert.equal(r3?.text, 'Perak naik 2.0% saat imbal hasil turun');
  assert.equal(rt, null);
  assert.equal(rsm, null);

  // Cached hit persists across reload without calling Worker again.
  const reloaded = new LocalNewsTranslator({ scope, storage: store, clock: () => now });
  assert.equal(reloaded.cached(items[0])?.text, 'Emas naik 1.2% menjelang Fed');
  assert.equal(calls.length, 1);
  assert.match(store.getItem(TRANSLATION_KEY), /"worker"/);

  // Original toggle hides Worker translation immediately.
  reloaded.setPreference({ original: true });
  assert.equal(reloaded.cached(items[0]), null);
});

test('worker failures and rejected quality retain original text without corrupting cache', async () => {
  const store = makeStorage();
  const scopeBad = {
    location: { origin: 'https://suhaimitoamy.github.io' },
    fetch: async (_url, init) => {
      const body = JSON.parse(init.body);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          ok: true,
          results: body.items.map(it => ({ key: it.key, translated: 'Emas turun 9.9% menjelang Fed', cached: false, error: '' }))
        })
      };
    }
  };
  const item = bq('bad-1', 'Gold rises 1.2% ahead of Fed');
  const tBad = new LocalNewsTranslator({ scope: scopeBad, storage: store, clock: () => now });
  assert.equal(await tBad.translate(item), null);
  assert.equal(tBad.cached(item), null);
  assert.equal(item.textOriginal, 'Gold rises 1.2% ahead of Fed');

  const scope500 = {
    location: { origin: 'https://suhaimitoamy.github.io' },
    fetch: async () => ({ ok: false, status: 500, json: async () => ({}) })
  };
  const t500 = new LocalNewsTranslator({ scope: scope500, storage: makeStorage(), clock: () => now });
  assert.equal(await t500.translate(item), null);

  const scope429 = {
    location: { origin: 'https://suhaimitoamy.github.io' },
    fetch: async () => ({ ok: false, status: 429, json: async () => ({}) })
  };
  const t429 = new LocalNewsTranslator({ scope: scope429, storage: makeStorage(), clock: () => now });
  assert.equal(await t429.translate(item), null);
});

test('falls back to local engine when Worker fails and local client is ready', async () => {
  const local = {
    engine: 'android',
    available: async () => 'available',
    create: async () => {},
    translate: async () => 'Emas naik 1.2% menjelang Fed'
  };
  const worker = {
    engine: 'worker',
    translate: async () => ({ translated: null, cached: false, error: 'source_unavailable', transient: true })
  };
  const t = new LocalNewsTranslator({ scope: {}, storage: makeStorage(), client: local, worker, clock: () => now });
  await t.enable();
  const res = await t.translate(bq('fb-1', 'Gold rises 1.2% ahead of Fed'));
  assert.equal(res?.engine, 'android');
  assert.equal(res?.text, 'Emas naik 1.2% menjelang Fed');
});

test('policy accepts jumps/melonjak and fails-to/gagal pairs without loosening checks', () => {
  assert.equal(
    validateDirectTranslation(
      'Stock market today: Dow, S&P 500, Nasdaq futures fall ahead of final trading day of the year, oil jumps',
      'Pasar saham hari ini: Dow, S&P 500, futures Nasdaq turun menjelang hari perdagangan terakhir tahun ini, minyak melonjak'
    ),
    'Pasar saham hari ini: Dow, S&P 500, futures Nasdaq turun menjelang hari perdagangan terakhir tahun ini, minyak melonjak'
  );
  assert.equal(
    validateDirectTranslation(
      'Gold fails to hold $2,650 as US dollar strengthens 0.6%',
      'Emas gagal mempertahankan $2,650 saat dolar AS menguat 0.6%'
    ),
    'Emas gagal mempertahankan $2,650 saat dolar AS menguat 0.6%'
  );
  // Still rejects flipped direction or changed number
  assert.equal(
    validateDirectTranslation(
      'Gold fails to hold $2,650 as US dollar strengthens 0.6%',
      'Emas mempertahankan $2,650 saat dolar AS menguat 0.6%'
    ),
    null
  );
});
