import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const assets = new URL('../app/src/main/assets/apps/', import.meta.url);
const read = file => readFileSync(new URL(file, assets), 'utf8');
const html = read('journal/index.html');
const code = read('journal/journal-ui.js');
const context = vm.createContext({});
context.window = context;
vm.runInContext(read('shared/journal-analytics-pro.js'), context);
const ui = vm.runInContext(code + '\nJournalUI', context);
const engine = context.AmyJournalAnalyticsPro;
const amountParser = read('journal/app.js').match(/function parseTradeAmount\(value\) \{[\s\S]*?\n\}/)[0];
vm.runInContext(amountParser, context);

test('Journal has one bottom bar, a single universal add action and working secondary routes', () => {
  const nav = html.match(/<nav class="bottom-nav[\s\S]*?<\/nav>/)[0];
  assert.deepEqual([...nav.matchAll(/(?:data-view|data-panel)="([^"]+)"/g)].map(m => m[1]), ['journal','statistics','add','habits','notes']);
  for (const key of ['library','media','journal','habits','notes','statistics']) assert.equal(ui.hasView(key),true);
  assert.equal(ui.hasView('constructor'),false);
  assert.ok(!html.includes('id="sideDrawer"'));
  for (const id of ['scanMt5Btn','newJournalBtn','newSessionPlanBtn','newNoteBtn','drawerBackupBtn','drawerRestoreInput','drawerPinBtn','syncObsidianBtn']) {
    assert.equal(html.split(`id="${id}"`).length,2,id);
  }
});

test('Note categories are backwards compatible and filters do not mutate old records', () => {
  const notes = Object.freeze([Object.freeze({title:'Rencana Sesi NY AM · 2026-12-20'}),Object.freeze({title:'Refleksi Jumat'}),Object.freeze({title:'Catatan bebas'}),Object.freeze({title:'Rencana Sesi',journalCategory:'review'})]);
  assert.deepEqual(notes.map(ui.category),['plan','review','free','review']);
  context.document = { querySelectorAll: () => [] };
  ui.showCategory('review');
  assert.deepEqual(notes.filter(ui.matchesCategory),[notes[1],notes[3]]);
  ui.showCategory('all');
  assert.equal(notes.filter(ui.matchesCategory).length,4);
});

test('Journal amounts match the existing analytics for legacy, MT5, replay, BE and open entries', () => {
  const entries = [
    { result:'Win', profit:'12.40' },{ result:'Loss', loss:'5.10', pnlMoney:null },
    { result:'Win', pnlMoney:9.90, profit:0, source:'backtest-lab' },
    { result:'Belum selesai', profit:999 },{ result:'BE' },{ result:'Tidak entry' }
  ].map(Object.freeze);
  const totals = engine.analyzePro(entries,{unit:'money'}).summary;
  assert.equal(+entries.reduce((n,e)=>n+ui.amount(e),0).toFixed(2),totals.netMoney);
  assert.equal(totals.netMoney,17.2);
  assert.equal(totals.closedCount,4);
});

test('Discipline is independent from profit and never treats ungraded trades as compliant', () => {
  const grade = vm.runInContext('(' + code.match(/function verdict\(entry\) \{[\s\S]*?\n  \}/)[0] + ')',context);
  assert.equal(grade({result:'Win',mistakes:'FOMO',emotion:'Sesuai Plan'}),'violation');
  assert.equal(grade({result:'Loss',emotion:'Disiplin · Sesuai Plan'}),'followed');
  assert.equal(grade({result:'Win'}),'unknown');
});

