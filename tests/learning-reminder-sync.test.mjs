import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync('app/src/main/assets/apps/shared/amy-learning-reminder.js','utf8');
const catalog=readFileSync('app/src/main/assets/apps/shared/academy-catalog.js','utf8');
const path='https://appassets.androidplatform.net/assets/apps/academy/belajar/index.html';
const now=Date.now();
function create(initial={},android=null,href='https://appassets.androidplatform.net/assets/index.html',baseURI=href){
 const storage=new Map(Object.entries(initial));
 const c={URL,Date,Intl,console,location:{href},document:{readyState:'complete',baseURI,addEventListener(){}},
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))},Android:android};
 c.window=c;vm.runInNewContext(catalog,c);vm.runInNewContext(source,c);
 return c.AmyLearningReminder;
}
test('Old numeric route maps to new topic, does not reuse wrong section or title',()=>{
 const r=create({'amy.lastLesson.v3':JSON.stringify({title:'Bab 7 lama',url:path+'#bab/7/3',section:'Bagian lama',openedAt:now-1000})});
 const cfg=r.getConfig();assert.match(cfg.lastTitle,/Bab 09 · .*swing/i);assert.equal(cfg.lastUrl,path+'#bab/swing/0');assert.equal(cfg.lastSection,'');
});
test('New topic wins over later legacy reads; native and current canonical timestamp are respected',()=>{
 const a={getLearningReminderConfig:()=>JSON.stringify({enabled:true,time:'20:30',lastTitle:'Judul usang',lastUrl:path+'#bab/7/3',lastTime:now-10})};
 const r=create({'amy.lastLesson.v4':JSON.stringify({title:'old',url:path+'#bab/lot-margin/1',revision:3,section:'Margin',openedAt:now-50})},a);
 assert.match(r.getConfig().lastTitle,/Bab 03 · Lot/);assert.equal(r.getConfig().lastUrl,path+'#bab/lot-margin/1');assert.equal(r.getConfig().time,'20:30');
 const native={getLearningReminderConfig:()=>JSON.stringify({enabled:true,time:'20:30',lastTitle:'native',lastUrl:path+'#bab/swing/1',lastSection:'Swing',lastTime:now-1})};
 assert.equal(create({'amy.lastLesson.v4':JSON.stringify({url:path+'#bab/lot-margin/1',openedAt:now-50})},native).getConfig().lastUrl,path+'#bab/swing/1');
});
test('PWA URL retains repository and assets base path; stale archived pages cannot become reminder',()=>{
 const host='https://example.github.io/Amy-fx-pro/';
 const r=create({'amy.lastLesson.v4':JSON.stringify({url:host+'assets/apps/academy/belajar/index.html#bab/swing/1',openedAt:now-1})},null,host,host+'assets/');
 assert.equal(r.getConfig().lastUrl,host+'assets/apps/academy/belajar/index.html#bab/swing/1');
 const old=create({'amy_last_opened_title':'materi lama','amy_last_opened_url':path.replace('belajar/index.html','modul-1/old.html'),'amy_last_opened_time':String(now-1)});
 assert.equal(old.getConfig().lastTitle,'Academy · mulai belajar');assert.equal(old.getConfig().lastUrl,path);
});

test('Stale chapter revision retains topic but resets section in revised Academy',()=>{
 const r=create({'amy.lastLesson.v4':JSON.stringify({url:path+'#bab/lot-margin/1',revision:1,section:'Bagian lama',openedAt:now-50})});
 assert.equal(r.getConfig().lastUrl,path+'#bab/lot-margin/0');assert.equal(r.getConfig().lastSection,'');
});
