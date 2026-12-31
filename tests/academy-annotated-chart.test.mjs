import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const ctx=vm.createContext({TextDecoder,atob});
const base='app/src/main/assets/apps/';
for(const f of ['shared/academy-catalog.js','shared/academy-store.js','academy/belajar/course.js','academy/belajar/visual.js'])vm.runInContext(fs.readFileSync(base+f,'utf8'),ctx);
const C=ctx.AmyCourse;
const doc=n=>fs.readFileSync('docs/academy/bab/'+n,'utf8');
const figures=s=>[...s.matchAll(/^!illustration (.+)$/gm)].map(m=>m[1]);
function svg(name){return fs.readFileSync(base+'academy/belajar/assets/'+name+'.svg','utf8');}
test('Bab 26 uses real M15 charts with separate origin, context and local range',()=>{
 const raw=doc('26-dealing-range.md'),c=C.parse(raw,26);
 assert.equal(c.id,'dealing-range');assert.equal(c.revision,ctx.AmyAcademyCatalog.chapters[25].revision);
 assert.equal(c.materialOnly,true);assert.equal(c.questions.length,0);
 assert.deepEqual(figures(raw),['l4-range-origin','l4-range-context','l4-range-local']);
 assert.match(raw,/3540,145/);assert.match(raw,/3521,487–3558,897/);assert.match(raw,/3540,145–3558,897/);
 assert.match(raw,/23.30/);assert.doesNotMatch(raw,/pro\.521|versi aplikasi/i);
 for(const name of figures(raw)){const img=svg(name);assert.match(img,/<svg/);assert.match(img,/XAU\/USD · M15/);assert.match(img,/3521,487|3540,145/);}
 assert.match(C.renderText(c.parts[1].text),/assets\/l4-range-origin\.svg/);
});
test('Bab 28 and 30 retain anchor and invalidation distinctions using SVG charts',()=>{
 const a=doc('28-impuls-anchor.md'),b=doc('30-reset-range.md');
 assert.deepEqual(figures(a),['l4-imp-up','l4-imp-down']);assert.deepEqual(figures(b),['l4-reset-origin','l4-reset-range','l4-reset-new']);
 assert.match(a,/3540,145/);assert.match(a,/3558,897/);assert.match(a,/3529,695/);assert.match(a,/3513,574/);
 assert.match(a,/bukan dari garis break/);assert.match(b,/3538,599/);assert.match(b,/3537,700/);assert.match(b,/3519,836/);
 for(const [n,raw] of [[28,a],[30,b]]){
  const c=C.parse(raw,n);assert.equal(c.materialOnly,true);assert.equal(c.revision,ctx.AmyAcademyCatalog.chapters[n-1].revision);
  for(const f of figures(raw))assert.match(svg(f),/<svg/);
 }
});
test('Legacy chart grammar preserved; invalid or unknown annotations rejected',()=>{
  assert.equal(C.chartData('!chart 1/2/0/1 1/3/0/2').length,2);
  assert.throws(()=>C.chartSpec('!chart 1/2/0/1 | pins=B:H'),/Titik chart/);
  assert.throws(()=>C.chartSpec('!chart 1/2/0/1 | range=3:4'),/Batas chart/);
  assert.throws(()=>C.chartSpec('!chart 1/2/0/1 | other=1'),/Anotasi chart/);
});
