import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {getNotificationStatus,requestNotificationPermission,notifyTriggeredAlert,sendTestNotification} from '../app/src/main/assets/apps/mapping/js/ict-workspace/price-alert-manager.js';

function browser(isPWA=true,permission='default') {
  const sent=[], native=[], constructor=[], requests=[];
  let state=permission;
  function Notification(...args){constructor.push(args);}
  Object.defineProperty(Notification,'permission',{get:()=>state});
  Notification.requestPermission=async()=>{requests.push(true);return state='granted';};
  globalThis.window={
    AmyPlatform:{isPWA,notify:(...args)=>{sent.push(args);return Promise.resolve(true);}},
    Android:{showNotificationWithUrl:(...args)=>native.push(args)},
    Notification,
    amyfxCurrentPrice:3600
  };
  globalThis.location={href:'https://suhaimitoamy.github.io/Amy-fx-pro/'};
  return {sent,native,constructor,requests,setPermission:v=>{state=v;}};
}
test('PWA bridge never represents Android native permission; browser permission changes are read live',async()=>{
  const f=browser();
  assert.deepEqual(getNotificationStatus(),{supported:true,native:false,permission:'default'});
  assert.equal(await requestNotificationPermission(),'granted');
  assert.equal(getNotificationStatus().permission,'granted');
  assert.equal(await requestNotificationPermission(),'granted');
  assert.equal(f.requests.length,1);
  f.setPermission('denied');
  assert.equal(getNotificationStatus().permission,'denied');
  assert.equal(await requestNotificationPermission(),'denied');
  assert.equal(f.requests.length,1);
  delete window.Notification;
  assert.deepEqual(getNotificationStatus(),{supported:false,native:false,permission:'unsupported'});
  assert.equal(await requestNotificationPermission(),'unsupported');
});
test('PWA notification and test alert use one platform dispatch; no compatibility or constructor duplicates',async()=>{
  const f=browser(true,'granted');
  notifyTriggeredAlert({id:'a',targetPrice:3601},3602);
  assert.equal(f.sent.length,1);
  assert.equal(f.sent[0][2].tag,'amyfx_alert_a');
  assert.equal(f.sent[0][2].requestPermission,false);
  assert.match(f.sent[0][2].url,/#Dashboard$/);
  assert.equal(f.native.length,0);
  assert.equal(f.constructor.length,0);
  const result=await sendTestNotification();
  assert.equal(result.permission,'granted');
  assert.equal(f.sent.length,2);
  assert.equal(f.native.length,0);
  assert.equal(f.constructor.length,0);
  f.setPermission('denied');
  notifyTriggeredAlert({id:'b',targetPrice:3601},3602);
  assert.equal(f.sent.length,2);
});
test('Android uses its native bridge once, generic web can use the native Notification constructor',()=>{
  const f=browser(false,'granted');
  assert.deepEqual(getNotificationStatus(),{supported:true,native:true,permission:'native'});
  notifyTriggeredAlert({id:'a',targetPrice:3601},3602);
  assert.equal(f.native.length,1);
  assert.equal(f.sent.length,0);
  assert.equal(f.constructor.length,0);
  delete window.Android;
  notifyTriggeredAlert({id:'b',targetPrice:3601},3602);
  assert.equal(f.constructor.length,1);
});
test('app.js notification guard preserves dynamic static permission and binds request to original',async()=>{
  const code=readFileSync(new URL('../app/src/main/assets/app.js',import.meta.url),'utf8');
  const start=code.indexOf('(function(){\n  if(window.__amyfxNotifyGuardLoaded)');
  const end=code.indexOf('window.__amyfxNotifyOpenRoute=openRoute;',start)+'window.__amyfxNotifyOpenRoute=openRoute;'.length;
  assert.ok(start>=0&&end>start);
  const context={document:{addEventListener(){}},localStorage:{getItem(){return null;},setItem(){}},addEventListener(){},setTimeout(){}};
  let state='default';
  function Notification(){}
  Object.defineProperty(Notification,'permission',{get:()=>state});
  Notification.requestPermission=function(){assert.equal(this,Notification);state='granted';return Promise.resolve(state);};
  context.Notification=Notification;
  context.window=context;
  vm.runInNewContext(code.slice(start,end)+'\n})();',context);
  assert.notEqual(context.Notification,Notification);
  assert.equal(context.Notification.permission,'default');
  assert.equal(await context.Notification.requestPermission(),'granted');
  assert.equal(context.Notification.permission,'granted');
  state='denied';
  assert.equal(context.Notification.permission,'denied');
});
