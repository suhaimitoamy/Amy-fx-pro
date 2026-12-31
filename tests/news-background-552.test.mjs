import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {validateDirectTranslation,LocalNewsTranslator,TRANSLATION_KEY,translationEligible} from '../app/src/main/assets/apps/market-intel/news-translation.js';
const rows=fs.readFileSync('tests/fixtures/news-finance-policy.tsv','utf8').trim().split('\n').map(l=>l.split('\t'));
for(const [original,rendered,expected] of rows)test('finance: '+original+' '+expected,()=>{
  if(expected==='not-en'){
    for(const source of ['SM_News_24h','biquote']){
      for(const language of ['', 'en'])assert.equal(translationEligible({source,textOriginal:original,language,edition:'en-US'}),false,original);
    }
    return;
  }
  const result=validateDirectTranslation(original,rendered);
  if(expected==='invalid')assert.equal(result,null);
  else if(expected==='polish')assert(result&&result!==rendered,result);
  else {assert.equal(result,rendered);assert(translationEligible({source:'SM_News_24h',textOriginal:original}),original);}
});
test('language preference is synchronized to native client without a new model download',async()=>{
  const prefs=[];let creates=0;
  const map=new Map(),storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
  const t=new LocalNewsTranslator({scope:{},storage,client:{engine:'android',available:async()=> 'downloadable',create:async()=>{creates++},preference:async p=>prefs.push({...p}),translate:async()=>null}});
  await t.initialize();t.setPreference({original:true});await Promise.resolve();
  assert.deepEqual(prefs,[{enabled:false,original:false},{enabled:false,original:true}]);
  assert.equal(creates,0);assert.match(TRANSLATION_KEY,/v3$/);
});
test('Android foreground, FCM, fallback and original translation share a dispatcher and stable identity',()=>{
  const read=n=>fs.readFileSync('app/src/main/java/com/amyelitesuite/'+n,'utf8');
  assert.match(read('NewsSyncWorker.kt'),/fetchNewsPayload\(30, rawOnly = true\)/);
  assert.match(read('NewsSyncWorker.kt'),/endsWith\("_cache"\)/);
  assert.match(read('NewsSyncWorker.kt'),/NewsNotificationDispatcher\.dispatch/);
  assert.match(read('AmyFirebaseMessagingService.kt'),/NewsNotificationDispatcher\.enqueue/);
  assert.match(read('NewsTranslationBridge.kt'),/NewsNotificationDispatcher\.enqueue/);
  assert.match(read('MainActivity.kt'),/NewsNotificationDispatcher\.enqueue/);
  const dispatcher=read('NewsNotificationDispatcher.kt'),local=read('NewsLocalTranslator.kt');
  assert.match(dispatcher,/newsIdentityKey\(sourceKey\(source,id\),id,original\)/);
  assert.match(dispatcher,/news_notifications_enabled/);
  assert.match(dispatcher,/90\*60\*1000L/);
  assert.match(dispatcher,/postNewsOnce\(context,key/);
  assert.match(read('AmyFxNotificationGate.java'),/synchronized boolean postNewsOnce/);
  assert.match(read('AmyFxNotificationGate.java'),/synchronized boolean shouldNotify/);
  assert.match(local,/isModelDownloaded\(model\)/);
  assert.match(local,/withTimeoutOrNull\(5_000L\)/);
  assert.doesNotMatch(local,/downloadModelIfNeeded|https?:\/\//);
  assert.match(local,/current\.original/);
});

test('native notification waits for queue acknowledgment or allows fallback',async()=>{
 const storage={getItem:()=>null,setItem(){}}, item={id:'123',source:'SM_News_24h',textOriginal:'Gold rises and USD falls',time:new Date().toISOString()};
 const fail=new LocalNewsTranslator({scope:{},storage,client:{notify:async()=>{throw Error('queue failed')}}});
 assert.equal(await fail.notify(item,'Breaking News'),false);
 const ok=new LocalNewsTranslator({scope:{},storage,client:{notify:async()=> 'queued'}});
 assert.equal(await ok.notify(item,'Breaking News'),true);
});
