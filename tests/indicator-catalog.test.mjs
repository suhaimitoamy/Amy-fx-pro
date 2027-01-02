import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
const folder='app/src/main/assets/apps/academy/trading-practice/assets/js';
const data=JSON.parse(fs.readFileSync(path.join(folder,'indicator-catalog.json'),'utf8'));
test('66 default scripts have unique permanent IDs, correct bytes/hash, and attribution',()=>{
  assert.equal(data.indicators.length,66);
  assert.equal(new Set(data.indicators.map(x=>x.id)).size,66);
  assert.equal(new Set(data.indicators.map(x=>x.source)).size,66);
  let limited=0,licensed=0;
  for(const x of data.indicators){
    assert.match(x.id,/^pine-[a-f0-9]{16}$/);
    assert.match(x.source,/^indicator-sources\/pine-[a-f0-9]{16}\.[a-f0-9]{12}\.pine$/);
    const bytes=fs.readFileSync(path.join(folder,x.source));
    assert.equal(bytes.length,x.bytes);
    assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),x.sha256);
    assert.match(bytes.toString(),/indicator\s*\(/);
    if(x.audit==='visual-terbatas')limited++;
    if(x.license.includes('CC BY-NC-SA')){licensed++;assert.match(bytes.toString(),/creativecommons.org\/licenses\/by-nc-sa\/4.0/)}
  }
  assert.equal(limited,3);assert.equal(licensed,16);
});
test('catalog is lazy-loaded, checkboxes and original editor recovery are explicit',()=>{
  const s=fs.readFileSync(path.join(folder,'indicator-studio.js'),'utf8');
  assert.match(s,/loadScript\(x.script\)/);
  assert.match(s,/if\(blind\(c\)\|\|ticket!==v.revision\|\|!active\(x\)\)return/);
  assert.match(s,/catalog-backup\//);
  assert.match(s,/group.find\(active\)/);
  assert.match(s,/Pelihara|Pulihkan kode asli/);
  assert.match(s,/const ict=c=>layouts\[pane\(c\)\].some/);
  assert.match(s,/input.onchange=\(\)=>\{const t=ensureDefault\(item\);t.enabled=t.visible=input.checked/);
});
