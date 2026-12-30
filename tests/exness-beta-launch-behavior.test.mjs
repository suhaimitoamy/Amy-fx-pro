import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const source=fs.readFileSync(new URL('../app/src/main/assets/app.js',import.meta.url),'utf8');
const start=source.indexOf('  function launchExnessBeta(button)');
const delegate=source.indexOf("  document.addEventListener('click', async event => {",start);
const next=source.indexOf("    const openBtn",delegate);
const functionSource=source.slice(start,delegate);
const clickSource=source.slice(delegate,next)+"  });";
function harness() {
 let handler, calls=[], timers=new Map(), nextId=1;
 const bridge={onmessage:null,postMessage(s){calls.push(s);}};
 const context={
   window:{AmyExnessBeta:bridge},
   document:{addEventListener(type,fn){if(type==='click')handler=fn;}},
   setTimeout(fn,ms){let id=nextId++;timers.set(id,{fn,ms});return id;},
   clearTimeout(id){timers.delete(id);}
 };
 vm.runInNewContext(functionSource+clickSource,context);
 const makeButton=()=>({dataset:{},disabled:false,textContent:'Exness Demo · Hanya baca',setAttribute(){},removeAttribute(){}});
 const click=async b=>handler({target:{closest(selector){return selector==='#exnessDemoBetaBtn'?b:null;}},preventDefault(){}});
 const timer=ms=>{for(const [id,item] of [...timers])if(item.ms===ms){timers.delete(id);item.fn();}};
 return {bridge,makeButton,click,calls,timer};
}
test('delegated profile button sends exactly one open message even on repeated tap; returns from native and rerenders',async()=>{
 const h=harness(),first=h.makeButton();
 await h.click(first);await h.click(first);
 assert.deepEqual(h.calls,['open']);assert.equal(first.disabled,true);
 h.bridge.onmessage({data:'opening'});h.timer(1200);
 assert.equal(first.disabled,false);
 const newProfileButton=h.makeButton();
 await h.click(newProfileButton);assert.deepEqual(h.calls,['open','open']);
});
test('declined and timeout result are visible and retryable',async()=>{
 const h=harness(),b=h.makeButton();await h.click(b);h.bridge.onmessage({data:'denied'});
 assert.equal(b.disabled,false);assert.match(b.textContent,/ditolak/);
 await h.click(b);h.timer(3000);assert.equal(b.disabled,false);assert.match(b.textContent,/Gagal membuka/);
 assert.deepEqual(h.calls,['open','open']);
});
test('profile markup remains in profile, Settings no longer owns the launch binding',()=>{
 const profile=source.slice(source.indexOf('function renderProfile()'),source.indexOf('function renderSettings()'));
 const settings=source.slice(source.indexOf('function renderSettings()'),source.indexOf('function navigate('));
 assert.match(profile,/id="exnessDemoBetaBtn"/);
 assert.doesNotMatch(settings,/exnessDemoBetaBtn/);
 assert.match(clickSource,/launchExnessBeta\(exnessButton\)/);
});
