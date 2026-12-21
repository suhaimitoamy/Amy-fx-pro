import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

test('Academy packages 78 chapters, preserves progress and renders all 390 quiz keys', () => {
  const source = 'docs/academy/bab';
  const files = readdirSync(source).filter(name => /^\d\d-.*\.md$/.test(name)).sort();
  assert.equal(files.length, 78);
  assert.match(readFileSync('app/build.gradle.kts', 'utf8'), /\(1\.\.78\)\.map/);
  const lessons = files.map((file, i) => {
    const text = readFileSync(source + '/' + file, 'utf8').replaceAll('\r\n', '\n');
    assert.ok(text.startsWith('# Bab ' + String(i+1).padStart(2, '0')));
    const end = text.lastIndexOf('<details>\n<summary>Catatan untuk');
    assert.ok(end > 0);
    return text.slice(0, end);
  });
  const bundle=lessons.map(s=>Buffer.from(s).toString('base64'));
  const {ctx,go,store,main,click}=reader(bundle);
  const {book,levels,renderText}=ctx.AmyCourse;
  assert.equal(levels.length,10);
  assert.equal(book.length,78);
  assert.match(main.innerHTML,/href="#latihan\/58">Mulai praktik/);
  const levelsHtml=levels.map((_,i)=>go('level/'+(i+1))).join('');
  assert.equal((levelsHtml.match(/class="item\b/g)||[]).length,78);
  let parts=0;
  for(const [i,text] of lessons.entries()){
    const n=i+1,c=book[i];
    assert.equal(c.n,n);
    const answers=[...text.split('## Uji paham')[1].matchAll(/^\*\*([ABC])\.\*\*/gm)].map(m=>m[1]);
    assert.equal(answers.length,5);
    assert.deepEqual(Array.from(c.questions,q=>q.answer),answers);
    assert.equal(c.questions.flatMap(q=>q.options).length,15);
    assert.equal(c.closing,text.slice(text.indexOf('</details>',text.indexOf('**5.** ',text.indexOf('## Uji paham')))+'</details>'.length).trim());
    const toc=go('isi/'+n);
    assert.match(toc,n===78?/Lihat progres/:new RegExp('href="#bab/'+(n+1)+'"'));
    for(const section of c.parts){
      assert.ok(section.text&&renderText(section.text));
      const page=go('bab/'+n+'/'+section.i);
      assert.match(page,/<article>/);
      assert.ok(page.includes('Bagian '+(section.i+1)+' dari '+c.parts.length));
      assert.doesNotMatch(page,/<summary>Catatan untuk|@@\d@@|\$\$/);
      parts++;
    }
    const practice=go('latihan/'+n);
    assert.match(practice,n===30?/data-point=/:/<article><h2>/);
    assert.doesNotMatch(practice,/<summary>Catatan untuk|@@\d@@/);
    go('kuis/'+n);
    for(const q of c.questions){
      assert.ok(c.parts[q.part]);
      assert.equal(main.innerHTML.match(/type="radio"/g).length,3);
      assert.doesNotMatch(main.innerHTML,/id="reason"/);
      ctx.handlers.input({target:{name:'answer',value:q.answer,dataset:{}}});
      click('answer');
      assert.ok(main.innerHTML.includes(renderText(q.reason)));
      assert.match(main.innerHTML,/Jawaban tepat/);
      click('nextQuestion');
    }
    assert.match(main.innerHTML,/5\/5/);
    const t=JSON.parse(store.getItem(ctx.AmyStudyData.study)).chapters[n];
    assert.equal(t.history.length,1);
    assert.equal(t.best,5);
    assert.equal(ctx.AmyCourse.complete(t),false);
  }
  assert.equal(parts,351);
  assert.match(go('progres'),/1 dibaca · 78 kuis lulus/);
  assert.equal(ctx.AmyStudyData.load(store).chapters[58].note,'catatan lama');
  assert.equal(JSON.parse(store.getItem(ctx.AmyStudyData.book)).last,58);
});

const assets='app/src/main/assets/apps/';
function api(){
  const ctx={TextDecoder,atob};
  for(const file of ['shared/academy-store.js','academy/belajar/course.js','academy/belajar/visual.js']){
    runInNewContext(readFileSync(assets+file,'utf8'),ctx);
  }
  return ctx;
}
function storage(){
  const map=new Map();
  return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
}
function reader(bundle){
  const ctx=api(),nodes=new Map(),events={},handlers={},store=storage();
  function node(k){
    if(!nodes.has(k))nodes.set(k,{
      innerHTML:'',classList:{add(){},remove(){}},style:{setProperty(){}},
      querySelectorAll:()=>[],querySelector:node,focus(){},insertAdjacentHTML(){},scrollIntoView(){},
      addEventListener(){},replaceChildren(){}
    });
    return nodes.get(k);
  }
  store.setItem(ctx.AmyStudyData.book,JSON.stringify({last:58,chapters:{58:{visited:true,read:true,note:'catatan lama'}}}));
  const location={hash:'#belajar',href:'https://example.org/index.html'};
  const navigate=(_,unused,hash)=>{location.hash=hash};
  Object.assign(ctx,{
    document:{documentElement:node('root'),querySelector:node,addEventListener:(k,fn)=>handlers[k]=fn},
    window:{academyChapters:bundle},history:{pushState:navigate,replaceState:navigate},
    location,handlers,URL,localStorage:store,clearTimeout(){},setTimeout(){},scrollY:0,scrollTo(){},
    addEventListener:(k,fn)=>events[k]=fn
  });
  runInNewContext(readFileSync(assets+'academy/belajar/reader.js','utf8'),ctx);
  const main=node('main');
  function go(path){location.hash='#'+path;events.popstate();return main.innerHTML}
  function click(act){handlers.click({target:{closest:()=>({dataset:{do:act},getAttribute:()=>null})}})}
  return {ctx,main,go,click,store};
}

test('Old positions, unfinished quizzes and best score survive migration and retries',()=>{
  const {AmyStudyData:S,AmyCourse:C}=api(),s=storage();
  const old={last:58,chapters:{58:{reading:{y:200,open:[1]},note:'lama',mark:true,answers:{1:'B'}},30:{score:5,read:true}}};
  s.setItem(S.book,JSON.stringify(old));
  const migrated=S.load(s);
  assert.equal(migrated.chapters[58].reading.y,200);
  assert.equal(C.next({n:58},migrated.chapters[58])[0],'kuis/58');
  assert.equal(migrated.chapters[30].best,5);
  assert.equal(C.complete(migrated.chapters[30]),false);
  migrated.chapters[30].practiced=true;
  migrated.chapters[30].score=2;
  assert.equal(C.complete(migrated.chapters[30]),true);
  assert.equal(C.next({n:30},{pendingReview:3})[0],'bab/30/3');
  assert.equal(C.next({n:30},{practiced:true,read:true,draft:'lama'})[0],'kuis/30');
  assert.equal(s.getItem(S.study),null);
  assert.equal(s.getItem(S.book),JSON.stringify(old));
});

test('Backup merges study evidence and protects unrelated keys and corrupt records',()=>{
  const {AmyStudyData:S}=api(),s=storage();
  s.setItem(S.study,JSON.stringify({last:1,chapters:{1:{read:true,note:'lokal',score:5,marks:{1:true}}}}));
  s.setItem(S.chart,JSON.stringify({zone:{total:6,right:4,debt:1}}));
  s.setItem('amy_journal_entries','keep');
  const old=s.getItem(S.study);
  const incoming={[S.study]:{last:1,chapters:{1:{note:'lain',score:2,practiced:true,marks:{2:true}}}},
    [S.chart]:{zone:{total:2,right:0,debt:4}},amy_journal_entries:'drop'};
  S.restore(incoming,s);
  const restored=S.load(s).chapters[1];
  assert.equal(restored.best,5);
  assert.equal(restored.history.length,2);
  assert.equal(restored.read&&restored.practiced&&restored.marks[1]&&restored.marks[2],true);
  assert.equal(restored.note,'lokal\n\nlain');
  assert.equal(JSON.parse(s.getItem(S.backup))[S.study],old);
  assert.equal(S.collect(s)[S.chart].zone.total,6);
  assert.equal(s.getItem('amy_journal_entries'),'keep');
  const before=s.getItem(S.study);
  assert.throws(()=>S.restore({[S.study]:{chapters:{1:{score:6}}}},s));
  assert.equal(s.getItem(S.study),before);
  s.setItem(S.study,'{bad');
  assert.throws(()=>S.load(s));
  assert.equal(s.getItem(S.study),'{bad');
});

test('Quota failure rolls back Academy restore without downgrading local data',()=>{
  const {AmyStudyData:S}=api(),s=storage();
  const prior=JSON.stringify({last:1,chapters:{1:{note:'asli'}}});
  s.setItem(S.study,prior);
  const set=s.setItem;
  s.setItem=(k,v)=>{if(k===S.chart)throw Error('quota');set(k,v)};
  assert.throws(()=>S.restore({[S.study]:{last:2,chapters:{2:{read:true}}},[S.chart]:{tap:{total:1,right:1,debt:0}}},s));
  assert.equal(s.getItem(S.study),prior);
  assert.equal(s.getItem(S.chart),null);
});
