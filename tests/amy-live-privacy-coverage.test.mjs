import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const src=path=>fs.readFileSync(new URL(path,import.meta.url),'utf8');
const context={};vm.createContext(context);vm.runInContext(src('../app/src/main/assets/apps/shared/amy-live-policy.js'),context);const policy=context.AmyLivePolicy;

test('scope matrix denies all shared cloud requests from Replay and never advertises private tools',()=>{
 for(const p of ['/apps/academy/trading-practice/candle-replay.html','/apps/academy/trading-practice/replay.html?blind=1','https://appassets.androidplatform.net/assets/apps/academy/trading-practice/index.html']){
  assert.equal(policy.scope(p),'replay');for(const tool of Object.keys(policy.registry))assert.equal(policy.permit(tool,{channel:'cloud',activeScope:policy.scope(p),explicit:true,intents:['mapping','market_intel','journal','practice','academy','risk_calc']}).status,'denied');
 }
 const cloudAllowed=Object.keys(policy.registry).filter(name=>policy.permit(name,{channel:'cloud',activeScope:'live'}).status==='ok');
 assert.deepEqual(cloudAllowed.sort(),['get_live_gold_price','get_mapping_structure_details','get_market_news_summary','open_academy_material'].sort());
 assert.equal(policy.permit('get_replay_observation',{activeScope:'live',intents:['practice']}).status,'denied');
 assert.equal(policy.permit('get_replay_observation',{activeScope:'replay',intents:['practice']}).status,'ok');
 for(const name of ['get_journal_summary','calculate_gold_lot','get_practice_summary']){assert.equal(policy.permit(name,{channel:'local',activeScope:'live'}).status,'denied');assert.equal(policy.permit(name,{channel:'local',activeScope:'live',intents:['journal','practice','risk_calc']}).status,'ok');}
 assert.equal(policy.permit('switch_chart_timeframe',{channel:'local',activeScope:'live',explicit:false}).status,'confirmation_required');
 assert.equal(policy.permit('switch_chart_timeframe',{channel:'local',activeScope:'live',explicit:true}).status,'ok');
 assert.equal(policy.permit('not_registered',{channel:'cloud',activeScope:'live'}).status,'denied');
});

test('corrupted or hostile preferences fail closed and no private content can be persisted',()=>{
 for(const invalid of ['{','null','{"optIn":true,"mode":"unknown"}','{"optIn":false,"mode":"mentor"}']){
  const storage={getItem:()=>invalid};assert.equal(policy.readPrefs(storage).optIn,false);assert.equal(policy.readPrefs(storage).mode,'asisten');
 }
 let value=null;const s={setItem(k,v){value=v},getItem(){return value},removeItem(){value=null}};
 policy.writePrefs(s,{optIn:true,mode:'mentor',journal:[{profit:123}],transcript:'private text',key:'secret'});
 assert.deepEqual(JSON.parse(value),{optIn:true,mode:'mentor'});policy.writePrefs(s,{optIn:false});assert.equal(value,null);
});

test('bridge isolates local private journal and Replay responses from external speech and cloud context',()=>{
 const b=src('../app/src/main/assets/apps/shared/amy-gemini-live-bridge.js');
 const from=b.indexOf('async function sendChatMessage('),to=b.indexOf('form.onsubmit',from);assert.ok(from>=0&&to>from);const flow=b.slice(from,to);
 assert.ok(flow.indexOf('if(replayScope())')<flow.indexOf('isLiveConnected&&ws?.readyState'));
 const journal=flow.slice(flow.indexOf("intents.modules.includes('journal')"),flow.indexOf("intents.modules.includes('mapping')"));assert.match(journal,/analyzeMonthly/);assert.doesNotMatch(journal,/setPublicReply|ws\.send|fetch\(/);
 assert.match(flow,/setPublicReply\(''\);cancelSpeech\(\)/);assert.match(b,/Speech|speechSynthesis/);
 assert.doesNotMatch(b,/collectAmyAppContext|mediaChunks|clientContent|sessionStorage\.setItem\(\s*'amyfx\.auto_resume_live'/);
 assert.match(b,/policy\.permit\(fc\.name,\{channel:'cloud',activeScope:policy\.scope\(location\.href\)\}\)/);
 assert.match(b,/if\(epoch!==sessionEpoch\|\|socket!==ws\|\|replayScope\(\)\|\|!isCurrentTurn\(toolTurn\)\|\|toolTurn.complete\|\|toolTurn.interrupted\)return/);
 assert.match(b,/if\(!isCurrentTurn\(toolTurn\)\|\|replayScope\(\)\|\|toolTurn.complete\|\|toolTurn.interrupted\)return/);
});
