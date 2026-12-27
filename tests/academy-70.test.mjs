import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const assets='app/src/main/assets/apps/';
function api(){
 const ctx={TextDecoder,atob};
 for(const file of ['shared/academy-catalog.js','shared/academy-store.js','academy/belajar/course.js','academy/belajar/visual.js'])
  runInNewContext(readFileSync(assets+file,'utf8'),ctx);
 return ctx;
}
function storage(){
 const map=new Map();
 return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
}
const files=readdirSync('docs/academy/bab').filter(f=>/^\d\d-.*\.md$/.test(f)).sort();
const lessons=files.map(f=>readFileSync('docs/academy/bab/'+f,'utf8').replaceAll('\r\n','\n').split('<details>\n<summary>Catatan untuk')[0]);
test('78 distinct lessons, 10 levels, 390 quiz keys, objective practice and visuals',()=>{
 const ctx=api(), C=ctx.AmyCourse;
 assert.equal(files.length,78);
 assert.match(readFileSync('app/build.gradle.kts','utf8'),/\(1\.\.78\)\.map/);
 C.open(lessons.map(s=>Buffer.from(s).toString('base64')));
 assert.equal(C.levels.length,10);
 assert.equal(C.book.length,78);
 let parts=0,practice=0,quiz=0;
 for(const [i,c] of C.book.entries()){
  assert.equal(c.n,i+1);
  assert.equal(c.id,ctx.AmyAcademyCatalog.chapters[i].id);
  assert.equal(c.title,ctx.AmyAcademyCatalog.chapters[i].title);
  assert.equal(c.questions.length,5);
  assert.equal(c.questions.flatMap(q=>q.options).length,15);
  const correct=Object.fromEntries(c.practiceQuestions.map(q=>[q.id,String(q.answer)]));
  assert.equal(C.scorePractice(c,correct),100);
  assert.equal(C.scorePractice(c,{}),0);
  for(const q of c.questions){assert.ok(c.parts[q.part]);assert.ok(q.reason);assert.ok(q.options.some(o=>o.key===q.answer));}
  for(const section of c.parts){const html=C.renderText(section.text);assert.ok(html);assert.doesNotMatch(html,/!chart |!sim |Catatan untuk peninjau/);parts++}
  quiz+=c.questions.length;practice+=c.practiceQuestions.length;
 }
 assert.equal(quiz,390);assert.ok(parts>=200);assert.ok(practice>=300);
 assert.equal(C.complete({read:true,practiced:true,grade:60,best:5}),false);
 assert.equal(C.complete({read:true,practiced:true,grade:80,best:4}),true);
 console.log({parts,practice,quiz});
});
test('Old chapter number is not mastery of a different lesson; bookmark, note, and evidence retained',()=>{
 const {AmyStudyData:S,AmyCourse:C}=api(),s=storage();
 const old={last:7,chapters:{7:{reading:{y:200,open:[1]},note:'lama',mark:true,read:true,practiced:true,grade:100,score:5,answers:{1:'B'}}}};
 s.setItem(S.legacyStudy,JSON.stringify(old));
 const migrated=S.load(s);
 assert.equal(migrated.lastId,'swing');assert.equal(migrated.last,9);
 assert.match(migrated.chapters.swing.note,/lama/);assert.equal(migrated.chapters.swing.mark,true);
 assert.equal(migrated.chapters['sesi-waktu'],undefined);assert.equal(C.complete(migrated.chapters.swing),false);
 assert.equal(migrated.legacy[7].evidence.reading.y,200);assert.equal(migrated.legacy[7].evidence.score,5);
 assert.equal(s.getItem(S.study),null);assert.equal(s.getItem(S.legacyStudy),JSON.stringify(old));
});
test('Backup preserves same-edition notes, scores, practice evidence and unrelated data; rejects corrupt data',()=>{
 const {AmyStudyData:S}=api(),s=storage(),c=S.fromOrdinal(1);
 const data={last:1,lastId:c.id,chapters:{[c.id]:{...S.newChapter(c),read:true,note:'lokal',score:5,answers:{1:'A'},marks:{1:true}}}};
 s.setItem(S.study,JSON.stringify(data));s.setItem(S.chart,JSON.stringify({zone:{total:6,right:4,debt:1}}));s.setItem('amy_journal_entries','keep');
 const old=s.getItem(S.study);
 S.restore({[S.study]:{last:1,lastId:c.id,chapters:{[c.id]:{...S.newChapter(c),score:2,answers:{1:'B'},note:'lain',marks:{2:true}}}},
 [S.chart]:{zone:{total:2,right:0,debt:4}},amy_journal_entries:'drop'},s);
 const restored=S.load(s).chapters[c.id];
 assert.equal(restored.best,5);assert.equal(restored.history.length,2);assert.equal(restored.read&&restored.marks[1]&&restored.marks[2],true);
 assert.equal(restored.note,'lokal\n\nlain');assert.equal(JSON.parse(s.getItem(S.backup))[S.study],old);
 assert.equal(S.collect(s)[S.chart].zone.total,6);assert.equal(s.getItem('amy_journal_entries'),'keep');
 const before=s.getItem(S.study);assert.throws(()=>S.restore({[S.study]:{chapters:{[c.id]:{score:6}}}},s));assert.equal(s.getItem(S.study),before);
 s.setItem(S.study,'{bad');assert.throws(()=>S.load(s));assert.equal(s.getItem(S.study),'{bad');
});
test('Quota error restores original study record',()=>{
 const {AmyStudyData:S}=api(),s=storage(),c=S.fromOrdinal(1),d=S.fromOrdinal(2);
 const prior=JSON.stringify({last:1,lastId:c.id,chapters:{[c.id]:{...S.newChapter(c),note:'asli'}}});
 s.setItem(S.study,prior);const set=s.setItem;s.setItem=(k,v)=>{if(k===S.chart)throw Error('quota');set(k,v)};
 assert.throws(()=>S.restore({[S.study]:{last:2,lastId:d.id,chapters:{[d.id]:{...S.newChapter(d),read:true}}},[S.chart]:{tap:{total:1,right:1,debt:0}}},s));
 assert.equal(s.getItem(S.study),prior);assert.equal(s.getItem(S.chart),null);
});
test('Reader navigates all 78 new lessons and renders each quiz, then locks objective practice',()=>{
 const ctx=api(),nodes=new Map(),handlers={},events={},store=storage();
 let formAnswers={},renderedSims=[],brokenSim=false;
 function node(k){
  if(!nodes.has(k))nodes.set(k,{innerHTML:'',classList:{add(){},remove(){}},style:{setProperty(){}},
    querySelectorAll(sel){
      if(k!=='main'||sel!=='[data-sim]')return [];
      renderedSims=[...this.innerHTML.matchAll(/data-sim="([^"]+)" min="([^"]+)" max="([^"]+)" value="([^"]+)" step="([^"]+)"/g)].map(([,type,min,max,value,step])=>({
        dataset:{sim:type},min,max,value:brokenSim?'invalid':value,step,parentElement:{nextElementSibling:{textContent:''}}
      }));
      return renderedSims;
    },querySelector:node,focus(){},insertAdjacentHTML(){},scrollIntoView(){},addEventListener(){},replaceChildren(){},reportValidity:()=>true});
  return nodes.get(k);
 }
 const location={hash:'#belajar',href:'https://example.org/assets/apps/academy/belajar/index.html'};
 const navigate=(_,__,hash)=>{location.hash=hash};
 Object.assign(ctx,{document:{documentElement:node('root'),querySelector:node,addEventListener:(k,fn)=>handlers[k]=fn},
   window:{academyChapters:lessons.map(s=>Buffer.from(s).toString('base64'))},history:{pushState:navigate,replaceState:navigate},
   location,URL,localStorage:store,FormData:class{*[Symbol.iterator](){yield* Object.entries(formAnswers).map(([k,v])=>['practice-'+k,v]);}},
   clearTimeout(){},setTimeout(){},scrollY:0,scrollTo(){},addEventListener:(k,fn)=>events[k]=fn});
 runInNewContext(readFileSync(assets+'academy/belajar/reader.js','utf8'),ctx);
 const main=node('main'), nav=node('nav');
 function go(path){location.hash='#'+path;events.popstate();return main.innerHTML}
 function click(act){handlers.click({target:{closest:()=>({dataset:{do:act},getAttribute:()=>null})}})}
 const C=ctx.AmyCourse;
 const simulations=new Set();let renderedParts=0;
 for(const c of C.book){
  const toc=go('isi/'+c.id);assert.match(toc,/Praktik/);
  for(const part of c.parts){
   renderedSims=[];assert.match(go('bab/'+c.id+'/'+part.i),/<article>/);assert.doesNotMatch(main.innerHTML,/Catatan untuk peninjau/);
   assert.match(nav.innerHTML,/Sebelumnya/);assert.match(nav.innerHTML,part.i===c.parts.length-1?/Lanjut praktik/:/Berikutnya/);
   assert.match(nav.innerHTML,/data-do="note"/);assert.match(nav.innerHTML,/data-do="toc"/);
   if(part.i===0&&c.n===1)assert.match(nav.innerHTML,/disabled>Sebelumnya/);
   else{
    const previous=part.i?c:C.book[c.n-2],index=part.i?part.i-1:previous.parts.length-1;
    assert.ok(nav.innerHTML.includes('href="#bab/'+previous.id+'/'+index+'"'));
   }
   for(const el of renderedSims){
    simulations.add(el.dataset.sim);
    const output=el.parentElement.nextElementSibling;
    assert.ok(output.textContent);assert.doesNotMatch(output.textContent,/belum tersedia/);
    const results=[];
    for(const v of [Number(el.min),(Number(el.min)+Number(el.max))/2,Number(el.max)]){
     el.value=String(v);handlers.input({target:el});assert.ok(output.textContent);assert.doesNotMatch(output.textContent,/belum tersedia|NaN|Infinity/);results.push(output.textContent);
    }
    assert.notEqual(results[0],results[2],el.dataset.sim);
   }
   const state=ctx.AmyStudyData.load(store);
   assert.equal(state.chapters[c.id].part,part.i);
   assert.equal(JSON.parse(store.getItem('amy.lastLesson.v4')).partId,part.i);
   renderedParts++;
  }
  assert.match(go('latihan/'+c.id),/practiceForm/);assert.doesNotMatch(main.innerHTML,/Jawaban tepat:/);
  go('kuis/'+c.id);assert.equal((main.innerHTML.match(/type="radio"/g)||[]).length,3);
 }
 assert.equal(simulations.size,18);assert.equal(renderedParts,C.book.reduce((sum,c)=>sum+c.parts.length,0));
 console.log({renderedParts,simulations:simulations.size});
 const first=C.book[0],simPart=first.parts.find(p=>p.text.includes('!sim'));
 assert.ok(simPart);
 brokenSim=true;go('bab/'+first.id+'/'+simPart.i);
 assert.match(renderedSims[0].parentElement.nextElementSibling.textContent,/tetap bisa melanjutkan membaca/);
 assert.match(nav.innerHTML,/Berikutnya/);
 assert.equal(ctx.AmyStudyData.load(store).chapters[first.id].part,simPart.i);
 click('nextPart');assert.equal(location.hash,'#bab/'+first.id+'/'+(simPart.i+1));
 brokenSim=false;
 go('bab/'+first.id+'/'+simPart.i);
 go('bab/'+first.id+'/'+simPart.i+'/soal');assert.match(nav.innerHTML,/Kembali ke soal/);
 click('returnQuiz');assert.equal(location.hash,'#kuis/'+first.id);
 const c=C.book[2];
 go('bab/'+c.id+'/'+(c.parts.length-1));click('nextPart');assert.equal(location.hash,'#latihan/'+c.id);
 formAnswers=Object.fromEntries(c.practiceQuestions.map(q=>[q.id,'999999']));click('lockPractice');
 assert.match(main.innerHTML,/Hasil praktik: 0%/);assert.doesNotMatch(nav.innerHTML,/data-do="grade"/);
 click('redo');formAnswers=Object.fromEntries(c.practiceQuestions.map(q=>[q.id,String(q.answer)]));click('lockPractice');
 assert.match(main.innerHTML,/Hasil praktik: 100%/);click('grade');
 for(const q of c.questions){
  handlers.input({target:{name:'answer',value:q.answer,dataset:{}}});
  click('answer');assert.match(main.innerHTML,/Jawaban tepat/);click('nextQuestion');
 }
 assert.match(main.innerHTML,/Bab 03 selesai/);
 assert.equal(C.complete(ctx.AmyStudyData.load(store).chapters[c.id]),true);
 go('bab/7/3');assert.equal(location.hash,'#bab/swing/0');
 assert.match(main.innerHTML,/Menemukan swing high dan swing low/);
});
