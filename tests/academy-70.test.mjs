import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

test('Academy packages 70 chapters, preserves progress and renders all 350 quiz keys', () => {
  const source = 'docs/academy/bab';
  const files = readdirSync(source).filter(name => /^\d\d-.*\.md$/.test(name)).sort();
  assert.equal(files.length, 70);
  assert.match(readFileSync('app/build.gradle.kts', 'utf8'), /\(1\.\.70\)\.map/);
  const lessons = files.map((file, i) => {
    const text = readFileSync(source + '/' + file, 'utf8').replaceAll('\r\n', '\n');
    assert.ok(text.startsWith('# Bab ' + String(i+1).padStart(2, '0')));
    const end = text.lastIndexOf('<details>\n<summary>Catatan untuk');
    assert.ok(end > 0);
    return text.slice(0, end);
  });
  const nodes = new Map();
  function node(selector) {
    if (!nodes.has(selector)) nodes.set(selector, {
      querySelector: node, querySelectorAll: () => [], setAttribute() {}
    });
    return nodes.get(selector);
  }
  const events = {};
  const location = {hash: '#belajar'};
  const storageKey = 'amyfx.academy.liquidity.v1';
  const saved = new Map([[storageKey, JSON.stringify({last:58,chapters:{58:{visited:true, read:true, note:'catatan lama'}}})]]);
  runInNewContext(readFileSync('app/src/main/assets/apps/academy/belajar/reader.js', 'utf8'), {
    window: { academyChapters: lessons.map(s => Buffer.from(s).toString('base64')) },
    document: node('document'), history: {}, location, atob, TextDecoder,
    localStorage: {getItem:k=>saved.get(k), setItem:(k,v)=>saved.set(k,v)},
    addEventListener:(type,handler)=>{ events[type]=handler; }, scrollTo(){}, scrollY:0
  });
  function navigate(hash) {
    location.hash = hash;
    events.hashchange();
    return node('main').innerHTML;
  }
  assert.match(node('main').innerHTML, /href="#bab\/58">Lanjutkan membaca/);
  assert.equal(node('section').innerHTML.match(/class="lesson"/g).length,70);
  for (const [index,text] of lessons.entries()) {
    const n=index+1;
    const page=navigate('#bab/'+n);
    assert.ok(page.includes('<article>') && page.includes('<h2>'));
    assert.ok(page.includes(n===70?'Lihat progres':'href="#bab/'+(n+1)+'"'));
    const practice=navigate('#latihan/'+n);
    assert.ok(practice.includes('<article><h2>'));
    const html=node('#quiz').innerHTML;
    const answers=[...text.split('## Uji paham')[1].matchAll(/^\*\*([ABC])\.\*\*/gm)].map(m=>m[1]);
    assert.equal(answers.length,5);
    assert.deepEqual([...html.matchAll(/data-answer="([ABC])"/g)].map(m=>m[1]),answers);
    assert.equal(html.match(/type="radio"/g).length,15);
    assert.doesNotMatch(page+practice+html, /<summary>Catatan untuk|@@\d@@/);
  }
  assert.match(navigate('#progres'), /max="70" value="1"/);
  assert.equal(JSON.parse(saved.get(storageKey)).chapters[58].note,'catatan lama');
});
