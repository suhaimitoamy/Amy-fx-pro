import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {isolatePersonalStorage} from '../tools/pwa-personal-isolation.mjs';

const assets = 'app/src/main/assets/';
const moduleCode = fs.readFileSync(assets+'apps/shared/discipline-reminder.js','utf8');
function engine() {
  const context = vm.createContext({URL,Date,JSON,Set,Array,Object,Number,String,RegExp});
  vm.runInContext(moduleCode, context);
  return context.AmyDisciplineReminder;
}
const toPlain = x => JSON.parse(JSON.stringify(x));
const at = s => Date.parse(s);
const D20 = at('2026-12-27T12:00:00Z');
test('default OFF at 20 WITA and strict time format', () => {
  let e=engine();
  assert.deepEqual(toPlain(e.normalizeConfig()), {enabled:false,time:'20:00'});
  assert.deepEqual(toPlain(e.normalizeConfig({enabled:true,time:'24:00'})),{enabled:true,time:'20:00'});
  assert.deepEqual(toPlain(e.normalizeConfig({enabled:true,time:'07:15'})),{enabled:true,time:'07:15'});
});
test('WITA day and time are UTC+8 independent of host timezone', () => {
  const e=engine();
  assert.deepEqual(toPlain(e.witaParts(at('2026-12-31T15:59:00Z'))),{day:'2026-12-31',time:'23:59'});
  assert.deepEqual(toPlain(e.witaParts(at('2026-12-31T16:00:00Z'))),{day:'2027-01-01',time:'00:00'});
});
test('checklist incomplete only; no repeat for same WITA date or before time', () => {
  const e=engine(), cfg={enabled:true,time:'20:00'};
  let snap=e.snapshot(null,{'2026-12-27':['h1','h2','h3','h4','h4','deleted']},'2026-12-27');
  assert.deepEqual(toPlain(snap),{total:7,counts:{'2026-12-27':4}});
  assert.equal(e.decision(cfg,snap,'',D20-1).due,false);
  assert.equal(e.decision(cfg,snap,'',D20).due,true);
  assert.equal(e.decision(cfg,snap,'2026-12-27',D20+1).due,false);
  assert.equal(e.decision({...cfg,enabled:false},snap,'',D20).due,false);
  assert.equal(e.decision(cfg,snap,'2026-12-27',D20+86400000).due,true);
  snap=e.snapshot(null,{'2026-12-27':['h1','h2','h3','h4','h5','h6','h7']},'2026-12-27');
  assert.equal(e.decision(cfg,snap,'',D20).due,false);
  assert.equal(e.decision(cfg,e.snapshot([],{},'2026-12-27'),'',D20).due,false);
});
test('routine disabled/duplicate and old dates do not affect current snapshot', () => {
  const snap=engine().snapshot([{id:'a'},{id:'b',active:false},{id:'a'},{id:'c',enabled:false}],{
    '2026-12-26':['a'],'2026-12-27':['a','b','a'],'2026-12-28':['b']},'2026-12-27');
  assert.deepEqual(toPlain(snap),{total:1,counts:{'2026-12-27':1,'2026-12-28':0}});
});
test('PWA guest personal namespace isolation and all-page injection', () => {
  const isolated=isolatePersonalStorage(moduleCode);
  for (const k of ['amyfx.discipline.reminder.v1','amyfx.discipline.reminder.last.v1','amy_habits_v2','amy_completed_dates_v2'])
    assert.ok(isolated.includes('amyfx.pwa.guest.v1.'+k), k);
  const build=fs.readFileSync('tools/build-pwa.mjs','utf8');
  assert.match(build,/html\.includes\('discipline-reminder\.js'\).*assets\/apps\/shared\/discipline-reminder\.js/);
  assert.match(build,/endScripts\+discipline\+'<\/body>'/);
  assert.match(moduleCode,/Pengingat saat PWA aktif atau dibuka\. Notifikasi saat tertutup tidak dijamin/);
});
test('native reminder uses its own scheduler/prefs and only routes to current Journal habits', () => {
  const kt=fs.readFileSync('app/src/main/java/com/amyelitesuite/DisciplineReminder.kt','utf8');
  assert.match(kt,/ZoneId\.of\("Asia\/Makassar"\)/);
  assert.match(kt,/getBoolean\("enabled", false\)/);
  assert.match(kt,/planned\.toLocalDate\(\) != now\.toLocalDate\(\)/);
  assert.match(kt,/total <= 0 \|\| done >= total/);
  assert.match(kt,/\.putString\("lastDate", day\)\.commit\(\)/);
  assert.match(kt,/apps\/journal\/index\.html\?view=habits/);
  assert.match(kt,/cancelNotice\(c\)/);
  const manifest=fs.readFileSync('app/src/main/AndroidManifest.xml','utf8');
  assert.match(manifest,/android:name="\.DisciplineReminder" android:exported="false"/);
  assert.match(manifest,/TIMEZONE_CHANGED/);
  assert.match(fs.readFileSync('app/src/main/java/com/amyelitesuite/BootReceiver.kt','utf8'),/DisciplineReminder\.schedule\(context\)/);
  const journal=fs.readFileSync(assets+'apps/journal/index.html','utf8');
  assert.match(journal,/id="jDisciplineReminderEnabled"/);
  assert.match(journal,/id="jDisciplineReminderTime" value="20:00"/);
  assert.doesNotMatch(journal,/jHabitCalcDisclosure/);
});
test('foreground OS delivery once/day, completion and OFF close the reminder', async () => {
  const data = new Map();
  const events = [];
  const notices=[];
  const registration = {
    async showNotification(title, options) {
      notices.push({title,options,closed:false,close(){this.closed=true;}});
    },
    async getNotifications({tag}) { return notices.filter(n=>n.options.tag===tag&&!n.closed); }
  };
  class FixedDate extends Date { static now(){return D20;} }
  const context = vm.createContext({
    URL, Date:FixedDate, JSON, Set, Array, Object, Number, String, RegExp, Promise,
    localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},
    document:{readyState:'loading',currentScript:{src:'https://example.github.io/Amy-fx-pro/assets/apps/shared/discipline-reminder.js'},addEventListener(){},getElementById(){},hidden:false},
    navigator:{serviceWorker:{async getRegistration(){return registration;}}},
    Notification:{permission:'granted'},setInterval(){},addEventListener:(...args)=>events.push(args)
  });
  vm.runInContext(moduleCode,context);
  const api=context.AmyDisciplineReminder;
  api.configure(true,'20:00');
  // configure triggers a foreground check; wait for asynchronous notice delivery.
  await new Promise(r=>setTimeout(r,10));
  await api.sync();
  assert.equal(notices.length,1);
  assert.match(notices[0].options.data.url,/\/Amy-fx-pro\/assets\/apps\/journal\/index\.html\?view=habits/);
  data.set('amy_completed_dates_v2',JSON.stringify({'2026-12-27':['h1','h2','h3','h4','h5','h6','h7']}));
  await api.sync();
  await new Promise(r=>setTimeout(r,10));
  assert.equal(notices[0].closed,true);
  api.configure(false,'18:00');
  data.delete('amy_completed_dates_v2');
  await api.sync();
  assert.equal(notices.length,1);
});
