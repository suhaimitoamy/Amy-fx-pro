import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../../../build/pwa/pwa-bootstrap.js',import.meta.url),'utf8');
const assistant=fs.readFileSync(new URL('../../../build/pwa/assets/apps/shared/amy-local-assistant.js',import.meta.url),'utf8');

function fixture(){
 const buttons=[],classes=[],timers=[],messages=[];
 let reloads=0;
 const element=()=>({disabled:false,setAttribute(){},appendChild(el){this.child=el},addEventListener(type,fn){this[type]=fn}});
 const document={body:{classList:{add(c){classes.push(c)}},appendChild(el){buttons.push(el.child)}},createElement:element};
 const ctx={document,state:{updateReady:false},injectInstallStyles(){},location:{reload(){reloads++}},
  window:{setTimeout(fn){timers.push(fn);return timers.length},clearTimeout(){}},messages};
 vm.runInNewContext('let refreshing=false;let updateActivationTimer=0;\n'+source.slice(source.indexOf('  function reloadForUpdate()'),source.indexOf('  function watchRegistration(')),ctx);
 return {ctx,buttons,classes,timers,messages,reloads:()=>reloads};
}
test('update banner is above assistant and its touch target is never covered',()=>{
 assert.match(source,/\.amy-pwa-update\{[^\n]+z-index:2147483647!important;pointer-events:auto!important/);
 assert.match(assistant,/#amy-local-root\{[^\n]+z-index:2147483640/);
 assert.match(source,/\.amy-pwa-update button\{[^\n]+min-height:44px/);
 assert.match(source,/body\.amy-pwa-update-visible #amy-local-root #amy-local-fab\{visibility:hidden!important;pointer-events:none!important\}/);
});
test('tap posts SKIP_WAITING once, shows progress, and allows retry if delayed',()=>{
 const f=fixture();const reg={waiting:{postMessage(x){f.messages.push(x.type)}}};
 f.ctx.showUpdateReady(reg);
 const button=f.buttons[0];
 assert.deepEqual(f.classes,['amy-pwa-update-visible']);
 button.click();button.click();
 assert.equal(button.disabled,true);assert.equal(button.textContent,'Memperbarui…');
 assert.deepEqual(f.messages,['SKIP_WAITING']);
 f.timers[0]();
 assert.equal(button.disabled,false);assert.equal(button.textContent,'Perbarui');
 button.click();assert.deepEqual(f.messages,['SKIP_WAITING','SKIP_WAITING']);
});
test('tap after worker auto-activates reloads once instead of throwing',()=>{
 const f=fixture(),reg={waiting:{postMessage(){throw Error('stale')}}};
 f.ctx.showUpdateReady(reg);reg.waiting=null;
 f.buttons[0].click(); f.buttons[0].click();
 assert.equal(f.reloads(),1);
});
test('activated worker without controller event reloads after bounded wait',()=>{
 const f=fixture(),reg={waiting:{postMessage(){}}};
 f.ctx.showUpdateReady(reg);f.buttons[0].click();
 reg.waiting=null;reg.active={state:'activated'};
 f.timers[0]();assert.equal(f.reloads(),1);
});
