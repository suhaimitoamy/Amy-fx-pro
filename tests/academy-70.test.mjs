import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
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
test('78 distinct lessons, 68 material chapters and 10 level evaluations with objective keys and visuals',()=>{
 const ctx=api(), C=ctx.AmyCourse;
 assert.equal(files.length,78);
 assert.match(readFileSync('app/build.gradle.kts','utf8'),/\(1\.\.78\)\.map/);
 C.open(lessons.map(s=>Buffer.from(s).toString('base64')));
 assert.equal(C.levels.length,10);
 assert.equal(C.book.length,78);
 let parts=0,practice=0,quiz=0,material=0;
 for(const [i,c] of C.book.entries()){
  assert.equal(c.n,i+1);
  assert.equal(c.id,ctx.AmyAcademyCatalog.chapters[i].id);
  assert.equal(c.title,ctx.AmyAcademyCatalog.chapters[i].title);
  assert.equal(c.revision,ctx.AmyAcademyCatalog.chapters[i].revision);
  if(c.materialOnly){
   material++;
   assert.equal(c.questions.length,0);assert.equal(c.practiceQuestions.length,0);
   assert.equal(C.complete({read:true},c),true);assert.equal(C.complete({read:false},c),false);
  }else{
   assert.ok(c.levelAssessment);assert.equal(c.n,C.ends[c.level]);
   assert.equal(c.questions.length,5);assert.equal(c.questions.flatMap(q=>q.options).length,15);
   assert.equal(c.practiceQuestions.length,10);
   const correct=Object.fromEntries(c.practiceQuestions.map(q=>[q.id,String(q.answer)]));
   assert.equal(C.scorePractice(c,correct),100);assert.equal(C.scorePractice(c,{}),0);
  }
  for(const q of c.questions){assert.ok(c.parts[q.part]);assert.ok(q.reason);assert.ok(q.options.some(o=>o.key===q.answer));}
  for(const section of c.parts){const html=C.renderText(section.text);assert.ok(html);assert.doesNotMatch(html,/!chart |!sim |!illustration |Catatan untuk peninjau/);for(const m of html.matchAll(/<img src="assets\/([^"]+)"/g))assert.ok(existsSync(assets+'academy/belajar/assets/'+m[1]));parts++}
  quiz+=c.questions.length;practice+=c.practiceQuestions.length;
 }
 assert.equal(material,68);assert.equal(quiz,50);assert.ok(parts>=200);assert.equal(practice,100);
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
test('Reader navigates all 78 chapters and completes ten end-level assessments',()=>{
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
 let renderedParts=0,renderedExamImages=0;
 for(const c of C.book){
  const toc=go('isi/'+c.id);if(c.materialOnly)assert.doesNotMatch(toc,/href="#latihan\//);else assert.match(toc,/Latihan Level/);
  for(const part of c.parts){
   renderedSims=[];assert.match(go('bab/'+c.id+'/'+part.i),/<article>/);assert.doesNotMatch(main.innerHTML,/Catatan untuk peninjau/);
   assert.match(nav.innerHTML,/Sebelumnya/);assert.match(nav.innerHTML,part.i===c.parts.length-1?(c.materialOnly?/Bab berikutnya/:/Evaluasi Level/):/Berikutnya/);
   assert.match(nav.innerHTML,/data-do="note"/);assert.match(nav.innerHTML,/data-do="toc"/);
   if(part.i===0&&c.n===1)assert.match(nav.innerHTML,/disabled>Sebelumnya/);
   else{
    const previous=part.i?c:C.book[c.n-2],index=part.i?part.i-1:previous.parts.length-1;
    assert.ok(nav.innerHTML.includes('href="#bab/'+previous.id+'/'+index+'"'));
   }
   const state=ctx.AmyStudyData.load(store);
   assert.equal(state.chapters[c.id].part,part.i);
   assert.equal(JSON.parse(store.getItem('amy.lastLesson.v4')).partId,part.i);
   renderedParts++;
  }
  go('bab/'+c.id+'/'+(c.parts.length-1));click('nextPart');
  assert.equal(ctx.AmyStudyData.load(store).chapters[c.id].read,true);
  if(c.materialOnly){
   assert.equal(location.hash,'#bab/'+C.book[c.n].id+'/0');
   for(const kind of ['latihan','kuis','selesai']){
    assert.match(go(kind+'/'+c.id),/<article>/);assert.equal(location.hash,'#bab/'+c.id+'/0');
   }
   continue;
  }
  assert.equal(location.hash,'#latihan/'+c.id);
  assert.match(main.innerHTML,/practiceForm/);assert.doesNotMatch(main.innerHTML,/Jawaban tepat:/);
  const images=[...main.innerHTML.matchAll(/<img src="assets\/([^"]+)"/g)];
  assert.equal(images.length,c.n===8?9:10);
  for(const [,name] of images)assert.ok(existsSync(assets+'academy/belajar/assets/'+name),name);
  renderedExamImages+=images.length;
  formAnswers=Object.fromEntries(c.practiceQuestions.map(q=>[q.id,'999999']));click('lockPractice');
  assert.match(main.innerHTML,/Hasil praktik: 0%/);assert.doesNotMatch(nav.innerHTML,/data-do="grade"/);
  click('redo');formAnswers=Object.fromEntries(c.practiceQuestions.map(q=>[q.id,String(q.answer)]));click('lockPractice');
  assert.match(main.innerHTML,/Hasil praktik: 100%/);click('grade');
  for(const q of c.questions){
   assert.equal((main.innerHTML.match(/type="radio"/g)||[]).length,3);
   handlers.input({target:{name:'answer',value:q.answer,dataset:{}}});
   click('answer');assert.match(main.innerHTML,/Jawaban tepat/);click('nextQuestion');
  }
  assert.match(main.innerHTML,/Evaluasi Level \d+ selesai/);
  assert.equal(C.complete(ctx.AmyStudyData.load(store).chapters[c.id],c),true);
 }
 assert.equal(renderedParts,C.book.reduce((sum,c)=>sum+c.parts.length,0));
 assert.equal(renderedExamImages,99);
 go('bab/7/3');assert.equal(location.hash,'#bab/swing/0');assert.match(main.innerHTML,/Swing High dan Swing Low/);
 console.log({renderedParts,renderedExamImages});
});
test('Ten evaluations reject copied or cyclic answer patterns; previous version evidence archived',()=>{
 const ctx=api(),C=ctx.AmyCourse,S=ctx.AmyStudyData;
 C.open(lessons.map(s=>Buffer.from(s).toString('base64')));
 const assessments=C.book.filter(c=>c.levelAssessment);
 for(const c of assessments){
  for(const other of assessments.filter(x=>x!==c)){
   assert.ok(C.scorePractice(c,Object.fromEntries(other.practiceQuestions.map(q=>[q.id,String(q.answer)])))<80);
   assert.ok(c.questions.filter(q=>q.answer===other.questions[q.id-1].answer).length<4);
  }
  for(const cycle of ['ABC','ACB','BAC','BCA','CAB','CBA']){
   assert.ok(C.scorePractice(c,Object.fromEntries(c.practiceQuestions.map(q=>[q.id,cycle[(q.id-1)%3]])))<80);
   assert.ok(c.questions.filter(q=>q.answer===cycle[(q.id-1)%3]).length<4);
  }
  const store=storage(),old={...S.newChapter(c),revision:c.revision-1,note:'catatan lama',mark:true,read:true,grade:100,best:5,score:5,answers:{1:'A'},history:[{score:5,answers:{1:'A'}}],practiceLocked:true,practiceAnswers:{1:'A'}};
  store.setItem(S.study,JSON.stringify({last:c.n,lastId:c.id,chapters:{[c.id]:old}}));
  const migrated=S.load(store),now=migrated.chapters[c.id],archive=migrated.revisions[c.id+'@'+old.revision];
  assert.equal(now.revision,c.revision);assert.equal(now.note,'catatan lama');assert.equal(now.mark,true);assert.equal(now.best,-1);
  assert.equal(now.score,undefined);assert.equal(archive.score,5);assert.equal(archive.grade,100);
 }
});
