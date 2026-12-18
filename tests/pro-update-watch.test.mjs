import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const script=readFileSync('app/src/main/assets/update-checker.js','utf8');
async function check(manifest,{failFirst=false,version=950502}={}){
  const calls=[],posted=[],overlays=[];
  const window={location:{search:''},addEventListener(){},AmyFXAppVersion:{name:'2.0.0-pro.'+(version-950000),code:version},
    Android:{startAppUpdate(){},showNotification(...args){posted.push(args)},announceProUpdate(...args){posted.push(args)}}};
  const document={readyState:'loading',addEventListener(){},body:{appendChild(el){overlays.push(el.id)}},
    createElement(){return {style:{},appendChild(){},addEventListener(){}}}};
  const sandbox={window,document,console,URLSearchParams,AbortController,setInterval(){},setTimeout(){},clearTimeout(){},
    localStorage:{getItem(){return null},setItem(){}},fetch:async url=>{
      calls.push(url);
      if(failFirst&&calls.length===1)throw new Error('offline');
      return {ok:true,json:async()=>manifest};
    }};
  runInNewContext(script,sandbox);
  const result=await window.AmyFXUpdate.checkNow();
  return {calls,posted,overlays,status:result.status};
}

test('Pro checks numeric version and opens the update dialog',async()=>{
  const m={enabled:true,latest_version_code:950503,latest_version_name:'2.0.0-pro.503'};
  const result=await check(m);
  assert.equal(result.status,'update_available');
  assert.deepEqual(result.overlays,['amy-fx-update-overlay']);
  assert.equal(result.posted.length,1);
  assert.equal((await check(m,{version:950503})).posted.length,0);
});

test('Backup manifest and disabled release',async()=>{
  const m={enabled:true,latest_version_code:950503,latest_version_name:'2.0.0-pro.503'};
  const fallback=await check(m,{failFirst:true});
  assert.equal(fallback.status,'update_available');
  assert.match(fallback.calls[1],/api.github.com\/repos\/suhaimitoamy\/Amy-fx-pro\/contents\/update.json/);
  assert.equal((await check({...m,enabled:false})).posted.length,0);
});
