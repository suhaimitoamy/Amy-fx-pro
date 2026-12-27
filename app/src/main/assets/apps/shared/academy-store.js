(function(root){
  'use strict';
  const book='amyfx.academy.liquidity.v1', legacyStudy='amyfx.academy.study.v2', study='amyfx.academy.study.v3', chart='amyfx.academy.chart.v1';
  const legacySession='amyfx.academy.lab.v2',legacyReplay='amyfx.academy.replay.v1';
  const session='amyfx.academy.lab.v3', replay='amyfx.academy.replay.v2', backup='amyfx.academy.restore.v2';
  const keys=[book,legacyStudy,study,chart,legacySession,legacyReplay,session,replay,'amyfx.academy.micro_progress','amyfx.academy.chart_drills.v1',
    'amy_academy_reading_history_v2','amy_academy_reading_positions_v2','amy-guided-v3-mastery','amy.lastLesson.v4'];
  const object=x=>x && typeof x==='object'&&!Array.isArray(x);
  const parse=s=>JSON.parse(s,(k,v)=>['__proto__','prototype','constructor'].includes(k)?undefined:v);
  const catalog=()=>{const c=root.AmyAcademyCatalog;if(!c||c.chapters.length!==78)throw Error('Katalog materi belum tersedia.');return c;};
  const lesson=id=>catalog().chapters.find(c=>c.id===id);
  const fromOrdinal=n=>catalog().chapters[Number(n)-1];
  const fromLegacy=n=>lesson(catalog().legacy[String(n)]?.id);
  const isScore=x=>Number.isInteger(x)&&x>=0&&x<=5;
  const answerSet=a=>object(a)&&Object.entries(a).every(([q,v])=>/^[1-5]$/.test(q)&&['A','B','C'].includes(v));
  const practiceSet=a=>object(a)&&Object.entries(a).every(([q,v])=>/^([1-9]|10)$/.test(q)&&typeof v==='string'&&v.length<=100);
  const newChapter=c=>({lessonId:c.id,revision:c.revision,answers:{},history:[],best:-1});
  function fresh(){const first=catalog().chapters[0];return {edition:catalog().edition,last:1,lastId:first.id,chapters:{},legacy:{}};}
  const uniq=items=>[...new Map(items.map(v=>[JSON.stringify(v),v])).values()];
  const noteText=(a,b)=>[...new Set([a,b].filter(x=>typeof x==='string'&&x.trim()))].join('\n\n');
  function validLegacy(x){
    return object(x)&&object(x.chapters)&&Object.entries(x.chapters).every(([k,c])=>/^[1-9]\d?$/.test(k)&&+k<=78&&object(c));
  }
  function fromOld(data){
    if(!validLegacy(data))throw Error('Data Academy lama tidak lengkap.');
    const out=fresh();out.font=data.font;out.leading=data.leading;
    const last=fromLegacy(data.last)||fromOrdinal(1);out.last=last.n;out.lastId=last.id;
    for(const [num,old] of Object.entries(data.chapters)){
      const map=catalog().legacy[num],c=lesson(map?.id);
      out.legacy[num]={title:map?.title||'Bab '+num,lessonId:map?.id||null,evidence:old};
      if(!c)continue;
      const next=out.chapters[c.id]||newChapter(c);
      // Numeric section order is no longer meaningful. Preserve original excerpts in archive
      // and surface notes/bookmarks on the corresponding new lesson, not on new sections.
      const notes=[old.note,...Object.entries(old.notes||{}).map(([i,v])=>v?'Bagian lama '+(+i+1)+': '+v:'')].filter(Boolean);
      if(notes.length)next.note=noteText(next.note,'Arsip Bab '+num+' · '+map.title+'\n'+notes.join('\n'));
      if(old.mark||Object.values(old.marks||{}).some(Boolean))next.mark=true;
      if(next.note||next.mark)out.chapters[c.id]=next;
    }
    return out;
  }
  function valid(x){
    return object(x)&&object(x.chapters)&&Object.entries(x.chapters).every(([id,c])=>!!lesson(id)&&object(c)&&c.lessonId===id
      &&Number.isInteger(c.revision)&&c.revision>=1
      &&(c.answers==null||answerSet(c.answers))&&(c.score==null||isScore(c.score))
      &&(c.best==null||c.best===-1||isScore(c.best))&&(c.grade==null||Number.isInteger(c.grade)&&c.grade>=0&&c.grade<=100)
      &&(c.practiceAnswers==null||practiceSet(c.practiceAnswers))
      &&(c.history==null||Array.isArray(c.history)&&c.history.every(h=>object(h)&&isScore(h.score)&&(!h.answers||answerSet(h.answers)))))
      &&(x.legacy==null||object(x.legacy));
  }
  function normalize(data){
    if(!valid(data))throw Error('Data Academy tidak lengkap.');
    data.legacy||={};
    for(const [id,c] of Object.entries(data.chapters)){
      const current=lesson(id);
      if(current.revision!==c.revision){
        (data.revisions||={})[id+'@'+c.revision]=c;
        data.chapters[id]={...newChapter(current),note:noteText(c.note,Object.entries(c.notes||{}).map(([i,v])=>'Bagian revisi lama '+(+i+1)+': '+v).join('\n')),mark:!!(c.mark||Object.values(c.marks||{}).some(Boolean))};
        continue;
      }
      c.history||=[];c.answers||={};
      if(Number.isInteger(c.score)&&!c.history.length)c.history.push({score:c.score,answers:{...c.answers},at:0});
      c.best=c.history.reduce((n,h)=>Math.max(n,h.score),c.best??-1);
      // Only objective practice evidence of this edition may qualify.
      c.practiced=!!(c.practiceLocked&&c.practiceAnswers&&c.grade>=80);
      if(c.score==null&&Object.keys(c.answers).length)c.quizActive=true;
    }
    const last=lesson(data.lastId)||fromOrdinal(data.last)||fromOrdinal(1);data.last=last.n;data.lastId=last.id;data.edition=catalog().edition;
    return data;
  }
  function load(store){
    const raw=store.getItem(study);
    if(raw!==null)return normalize(parse(raw));
    const old=store.getItem(legacyStudy)??store.getItem(book);
    return old===null?fresh():fromOld(parse(old));
  }
  function collect(store){
    const data={};
    for(const k of keys){try{const value=parse(store.getItem(k)||'null');if(value&&typeof value==='object')data[k]=value;}catch{}}
    return data;
  }
  function merge(a,b){
    a=normalize(a);b=normalize(b);
    const newer=(a.at||0)>(b.at||0)?a:b;
    const out={...a,...newer,legacy:{...a.legacy,...b.legacy},revisions:{...a.revisions,...b.revisions},chapters:{...a.chapters}};
    for(const [id,y] of Object.entries(b.chapters)){
      const x=out.chapters[id]||newChapter(lesson(id)),local=(x.at||0)>(y.at||0),older=local?y:x,recent=local?x:y;
      const c={...older,...recent};
      c.note=noteText(x.note,y.note);c.notes={...x.notes,...y.notes};
      for(const [key,value] of Object.entries(x.notes||{}))c.notes[key]=noteText(value,y.notes?.[key]);
      c.mark=!!(x.mark||y.mark);c.marks={...x.marks,...y.marks};
      for(const key of Object.keys(x.marks||{}))if(x.marks[key])c.marks[key]=true;
      c.positions={...older.positions,...recent.positions};c.seen=[...new Set([...(x.seen||[]),...(y.seen||[])])];c.read=!!(x.read||y.read);
      c.history=uniq([...(x.history||[]),...(y.history||[])]).sort((u,v)=>(u.at||0)-(v.at||0));
      c.best=Math.max(x.best??-1,y.best??-1,x.score??-1,y.score??-1);
      // Do not combine answers from different attempts; preserve the other attempt as history.
      c.attempts=uniq([...(x.attempts||[]),...(y.attempts||[]),...((older.practiceLocked&&older.practiceAnswers)?[{answers:older.practiceAnswers,grade:older.grade,at:older.at||0}]:[])]);
      if(recent.answers&&!Number.isInteger(recent.score))delete c.score;
      if(!recent.practiceLocked){delete c.grade;c.practiceLocked=false;c.practiced=false;}
      if(c.best>=4)delete c.pendingReview;
      out.chapters[id]=c;
    }
    return normalize(out);
  }
  function restore(raw,store){
    if(!object(raw))return;
    const incoming=parse(JSON.stringify(raw)),writes={},old={},local=collect(store);
    if(incoming[study]||incoming[legacyStudy]||incoming[book]){
      const next=incoming[study]?normalize(incoming[study]):fromOld(incoming[legacyStudy]||incoming[book]);
      writes[study]=merge(load(store),next);
    }
    for(const k of keys){
      const value=incoming[k];if(!value||typeof value!=='object'||k===study)continue;
      if(!local[k])writes[k]=value;
      else if(k===chart){const stats={...local[k]};for(const [id,s] of Object.entries(value))if(s?.total>(stats[id]?.total??-1))stats[id]=s;writes[k]=stats;}
      else if(Array.isArray(value)&&Array.isArray(local[k]))writes[k]=uniq([...local[k],...value]);
      else if(object(value)&&object(local[k])&&![book,legacyStudy,legacySession,legacyReplay,session,replay,'amy.lastLesson.v4'].includes(k))writes[k]={...value,...local[k]};
    }
    const changed=Object.keys(writes).filter(k=>JSON.stringify(writes[k])!==JSON.stringify(local[k]));if(!changed.length)return;
    for(const k of changed)old[k]=store.getItem(k);
    store.setItem(backup,JSON.stringify(old));
    try{for(const k of changed)store.setItem(k,JSON.stringify(writes[k]));}
    catch(e){for(const [k,v] of Object.entries(old))if(v===null)store.removeItem(k);else store.setItem(k,v);throw e;}
  }
  root.AmyStudyData=Object.freeze({book,legacyStudy,study,chart,session,replay,backup,keys,load,collect,restore,lesson,fromOrdinal,fromLegacy,newChapter,valid});
})(globalThis);
