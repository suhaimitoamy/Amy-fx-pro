import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  executionSessionState,
  resolveGoldSessionState,
  sessionCountdownPill
} from '../app/src/main/assets/apps/mapping/js/engine/market-session-clock.js';

const ROOT = process.cwd();
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('market-session-clock cached Intl formatters stay DST-accurate across EST/EDT/Weekend/Rollover', () => {
  // Winter EST: 2026-01-14 14:00 UTC = 09:00 NY (NY Killzone, EST)
  const estKillzone = Date.UTC(2026, 0, 14, 14, 0, 0);
  const estState = resolveGoldSessionState(estKillzone);
  assert.equal(estState.code, 'NEW YORK');
  assert.equal(estState.isKillzone, true);
  assert.equal(estState.isClosed, false);

  const estExec = executionSessionState(estKillzone, 'NEW_YORK_ONLY');
  assert.equal(estExec.ready, true);
  assert.equal(estExec.newYork.season, 'EST');
  assert.equal(estExec.newYork.active, true);
  assert.equal(estExec.newYork.witaStart, '20:30');

  // Summer EDT: 2026-07-15 13:00 UTC = 09:00 NY (NY Killzone, EDT)
  const edtKillzone = Date.UTC(2026, 6, 15, 13, 0, 0);
  const edtState = resolveGoldSessionState(edtKillzone);
  assert.equal(edtState.code, 'NEW YORK');
  assert.equal(edtState.isKillzone, true);

  const edtExec = executionSessionState(edtKillzone, 'NEW_YORK_ONLY');
  assert.equal(edtExec.newYork.season, 'EDT');
  assert.equal(edtExec.newYork.witaStart, '19:30');

  // Daily Gold rollover: 2026-07-15 21:30 UTC = 17:30 NY (EDT)
  const rollover = Date.UTC(2026, 6, 15, 21, 30, 0);
  const rolloverState = resolveGoldSessionState(rollover);
  assert.equal(rolloverState.isClosed, true);
  assert.equal(rolloverState.code, 'PASAR TUTUP');
  assert.match(rolloverState.label, /Rollover Harian/i);

  // Weekend closure: Saturday 2026-07-18 12:00 UTC
  const weekend = Date.UTC(2026, 6, 18, 12, 0, 0);
  const weekendState = resolveGoldSessionState(weekend);
  assert.equal(weekendState.isClosed, true);
  assert.match(weekendState.label, /Akhir Pekan/i);

  const pill = sessionCountdownPill(edtKillzone);
  assert.equal(pill.status, 'ACTIVE');
  assert.match(pill.text, /NY Killzone Aktif/);
});

test('market-session-clock cached formatters handle 1000 ticks rapidly without allocator thrash', () => {
  const base = Date.UTC(2026, 6, 15, 13, 0, 0);
  const t0 = performance.now();
  for (let i = 0; i < 1000; i += 1) {
    resolveGoldSessionState(base + i * 60_000);
  }
  const elapsedMs = performance.now() - t0;
  assert.ok(elapsedMs < 250, `Expected 1000 cached session checks < 250ms, got ${elapsedMs.toFixed(1)}ms`);
});

test('amy-local-assistant defers heavy knowledge & live bridge modules until user interaction', () => {
  const src = read('app/src/main/assets/apps/shared/amy-local-assistant.js');
  assert.match(src, /function ensureAssistantModules\(/);
  assert.match(src, /pointerenter/);
  assert.doesNotMatch(src, /DOMContentLoaded[\s\S]{0,160}amy-local-knowledge\.js/);
  assert.doesNotMatch(src, /DOMContentLoaded[\s\S]{0,160}amy-gemini-live-bridge\.js/);
});

test('serve-local and vercel.json enable compression, ETag 304, and cache-control headers', () => {
  const serverSrc = read('tools/serve-local.mjs');
  assert.match(serverSrc, /createBrotliCompress/);
  assert.match(serverSrc, /createGzip/);
  assert.match(serverSrc, /if-none-match/i);
  assert.match(serverSrc, /304/);

  const vercel = JSON.parse(read('vercel.json'));
  assert.ok(Array.isArray(vercel.headers) && vercel.headers.length >= 3);
  const hasImmutableVendor = vercel.headers.some(rule =>
    String(rule.source || '').includes('lightweight-charts') &&
    (rule.headers || []).some(h => /immutable/.test(h.value))
  );
  assert.equal(hasImmutableVendor, true);
});

test('background CPU optimizations remove infinite 1.5s wrapAll intervals and coalesce live ticks', () => {
  const appJs = read('app/src/main/assets/app.js');
  const journalHtml = read('app/src/main/assets/apps/journal/index.html');
  assert.doesNotMatch(appJs, /setInterval\(\s*wrapAll\s*,\s*1500\s*\)/);
  assert.doesNotMatch(journalHtml, /setInterval\(\s*wrapAll\s*,\s*1500\s*\)/);

  const dashSrc = read('app/src/main/assets/apps/mapping/js/ict-workspace/dashboard-v2.js');
  assert.match(dashSrc, /function handleLivePriceTick\(/);
  assert.match(dashSrc, /requestAnimationFrame\(flushLivePriceTick\)/);
  assert.match(dashSrc, /WITA_CLOCK_FMT/);

  const bpSrc = read('app/src/main/assets/apps/shared/amyfx-blueprint-v1.js');
  assert.match(bpSrc, /if \(document\.hidden \|\| domTimer\) return;/);

  const hotfixSrc = read('app/src/main/assets/apps/shared/amyfx-blueprint-hotfix-v1.js');
  assert.match(hotfixSrc, /if \(document\.hidden \|\| repairTimer\) return;/);

  const navSrc = read('app/src/main/assets/apps/shared/amyfx-universal-nav.js');
  assert.match(navSrc, /if \(typeof document !== 'undefined' && document\.hidden\) return;/);
});
