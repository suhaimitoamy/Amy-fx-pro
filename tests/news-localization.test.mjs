import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import * as sourceModule from '../app/src/main/assets/apps/market-intel/news-sources.js';
import * as model from '../app/src/main/assets/apps/market-intel/intel-model.js';
import {normalizeBiquoteNews,NEWS_KEY} from '../app/src/main/assets/apps/shared/biquote-intel.js';
import {ID_NEWS_KEY,loadIndonesianNews,mergeNewsItems,resetIndonesianNewsForTests,SM_NEWS_LINK} from '../app/src/main/assets/apps/market-intel/news-sources.js';
import {LocalNewsTranslator,TRANSLATION_KEY,translateFinancialHeadline,validateDirectTranslation,preservesKnownDirection,translationEligible} from '../app/src/main/assets/apps/market-intel/news-translation.js';
const now=Date.parse('2026-12-28T03:30:00Z');
const raw=(title,language='en',url='https://example.com/example',delta=0,publisher='Example')=>({title,language,url,publisher,publishedDate:new Date(now+delta).toISOString(),description:'DO NOT COPY ARTICLE BODY'});
const example=normalizeBiquoteNews([raw('Gold rises as CPI reaches +0.3% and USD weakens')],now)[0];
function storage(){
  const data=new Map();
  return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v))};
}
const response=rows=>({ok:true,json:async()=>rows});

test('Biquote localised edition has independent cache and keeps source and publisher with no article body',async()=>{
  resetIndonesianNewsForTests();const store=storage(),hits=[];store.setItem(NEWS_KEY,'ORIGINAL GLOBAL CACHE');
  const fetcher=async url=>{hits.push(url);return response([raw('Harga emas menguat','id')]);};
  const [a,b]=await Promise.all([loadIndonesianNews({storage:store,now,fetcher}),loadIndonesianNews({storage:store,now,fetcher})]);
  assert.equal(hits.length,2);assert(hits.every(u=>u.startsWith('https://biquote.io/api/news/market?')&&u.includes('language=id&country=ID')));
  assert.equal(a.state,'ready');assert.equal(a.items.length,1);assert.deepEqual(a.items,b.items);
  assert.equal(a.items[0].language,'id');assert.equal(a.items[0].publisher,'Example');assert.equal(a.items[0].source,'biquote');
  assert.equal(translationEligible(a.items[0]),false);
  assert.equal(store.getItem(NEWS_KEY),'ORIGINAL GLOBAL CACHE');assert(!store.getItem(ID_NEWS_KEY).includes('DO NOT COPY'));
  const c=await loadIndonesianNews({storage:store,now:now+60000,fetcher});assert.equal(hits.length,2);assert.equal(c.fetchedAt,now);
  const d=await loadIndonesianNews({storage:store,now:now+300001,fetcher:async()=>({ok:false,status:503})});
  assert.equal(d.state,'failed');assert.equal(d.fetchedAt,now);assert.deepEqual(d.items,a.items);
  assert.equal(store.getItem(NEWS_KEY),'ORIGINAL GLOBAL CACHE');
});
test('partial Indonesian feed does not overwrite a previously available edition',async()=>{
  resetIndonesianNewsForTests();const store=storage();
  const old=await loadIndonesianNews({storage:store,now,fetcher:async()=>response([raw('Emas turun','id')])});
  const next=await loadIndonesianNews({storage:store,now:now+300001,fetcher:async u=>u.includes('symbol=')?response([raw('Dolar naik','id','https://example.com/new')]):({ok:false,status:503})});
  assert.equal(next.partial,true);assert.equal(next.items.length,2);assert(next.items.some(n=>n.id===old.items[0].id));
});
test('chronological merge deduplicates only same provenance and preserves unique publisher or changed headline',()=>{
  const idEdition={...example,id:'different-local-edition-id'};
  const anotherPublisher={...example,publisher:'Other publisher'};
  const updated={...example,time:new Date(now+1000).toISOString(),textOriginal:'Gold falls after CPI reaches +0.3%'};
  const result=mergeNewsItems([example],[updated,idEdition,anotherPublisher]);
  assert.equal(result.length,3);assert.equal(result[0],updated);
  assert(result.includes(anotherPublisher));assert(result.includes(example));assert.equal(SM_NEWS_LINK,'https://t.me/s/SM_News_24h');
});
test('language absent on live provider contract stays unknown while requested edition guides translation safely',()=>{
  const [en]=normalizeBiquoteNews([raw('Gold rises',undefined)],now,'en-US');
  // Fixture implicit default is en, so explicitly remove the metadata.
  const noLanguage={...raw('Gold rises'),language:undefined};
  const [unknownEnglish]=normalizeBiquoteNews([noLanguage],now,'en-US');
  const [unknownIndonesia]=normalizeBiquoteNews([noLanguage],now,'id-ID');
  const [other]=normalizeBiquoteNews([{...noLanguage,language:'fr'}],now,'en-US');
  assert.equal(en.edition,'en-US');
  assert.equal(unknownEnglish.language,'');assert.equal(unknownEnglish.edition,'en-US');
  assert.equal(translationEligible(unknownEnglish),true);
  assert.equal(unknownIndonesia.language,'');assert.equal(unknownIndonesia.edition,'id-ID');
  assert.equal(translationEligible(unknownIndonesia),false);
  assert.equal(translationEligible(other),false);
});
test('financial protection validates exact token order, signs, units, direction and negation',()=>{
  const original='Gold rises +0.3% to $3,250 as CPI and FOMC influence XAU/USD';
  const safe='Emas naik +0.3% ke $3,250 karena CPI dan FOMC memengaruhi XAU/USD';
  assert.equal(validateDirectTranslation(original,safe),safe);
  for(const altered of [safe.replace('+0.3%','0.3%'),safe.replace('$3,250','$3.250'),safe.replace('CPI dan FOMC','FOMC dan CPI'),safe.replace('XAU/USD','XAUUSD'),safe.replace('naik','turun'),safe.replace('naik','tidak naik'),safe+' 999'])assert.equal(validateDirectTranslation(original,altered),null,altered);
  const neg='NFP does not rise: −0.2% and -15 basis points; XAU/USD falls';
  const id='NFP tidak naik: −0.2% dan -15 basis points; XAU/USD turun';
  assert.equal(validateDirectTranslation(neg,id),id);
  for(const altered of [id.replace('tidak ',''),id.replace('−0.2%','+0.2%'),id.replace('basis points','bps'),id.replace('turun','naik')])assert.equal(validateDirectTranslation(neg,altered),null,altered);
  assert(!preservesKnownDirection(original,'Emas turun +0.3%'));
});
test('full translation is preferred, then bounded immutable segments for simple headlines',async()=>{
  const original='Gold rises +0.3% and XAU/USD falls -15 bps.';
  const direct='Emas naik +0.3% dan XAU/USD turun -15 bps.';
  const calls=[];
  assert.equal(await translateFinancialHeadline(original,async text=>{calls.push(text);return direct;}),direct);
  assert.deepEqual(calls,[original]);
  calls.length=0;
  const values={'Gold rises':'Emas naik','and':'dan','falls':'turun'};
  const segmented=await translateFinancialHeadline(original,async text=>{calls.push(text);return text===original?'Emas naik 99%':values[text]||text;});
  assert.equal(segmented,direct);assert.deepEqual(calls,[original,'Gold rises','and','falls']);
  assert.equal(await translateFinancialHeadline('Gold does not rise +0.3%',async()=> 'Emas naik +0.3%'),null);
  assert.equal(await translateFinancialHeadline('Gold rises +0.3% as CPI falls',async()=> 'Emas naik 99%'),null);
  const tooMany='Gold rises 1 and 2 and 3 and 4 and 5 and 6 and 7 and 8';
  let n=0;assert.equal(await translateFinancialHeadline(tooMany,async()=>{n++;return 'Emas naik 999';}),null);assert.equal(n,1);
  assert.equal(await translateFinancialHeadline(original,()=>new Promise(()=>{}),{timeout:10}),null);
});
test('translation waits for consent, caches exact originals, and never changes source items or translates Telegram',async()=>{
  const store=storage();let starts=0,calls=0;
  const client={engine:'browser',available:async()=> 'available',create:async()=>{starts++},translate:async text=>{calls++;return text.replace('Gold rises','Emas naik').replace('reaches','mencapai').replace('weakens','melemah')}};
  const translator=new LocalNewsTranslator({scope:{},storage:store,client,clock:()=>now});
  await translator.initialize();assert.equal(starts,0);
  assert.equal(await translator.translate(example),null);
  assert.equal(await translator.enable(),true);assert.equal(starts,1);
  const original=example.textOriginal;
  const [a,b]=await Promise.all([translator.translate(example),translator.translate(example)]);
  assert.deepEqual(a,b);assert.match(a.text,/Emas naik/);assert.equal(example.textOriginal,original);assert.equal(calls,1);
  assert.equal(translationEligible({...example,source:'telegram'}),false);
  assert.equal(await translator.translate({...example,source:'telegram'}),null);
  const reloaded=new LocalNewsTranslator({scope:{},storage:store,client,clock:()=>now});
  assert.equal(reloaded.cached(example).text,a.text);
  reloaded.setPreference({original:true});assert.equal(reloaded.cached(example),null);
  assert.equal(typeof store.getItem(TRANSLATION_KEY),'string');
});
test('unavailable browser, corrupt model translation or direction flip retains source',async()=>{
  const unsupported=new LocalNewsTranslator({scope:{},storage:storage(),clock:()=>now});
  assert.equal(unsupported.state,'unsupported');assert.equal(await unsupported.enable(),false);assert.equal(await unsupported.translate(example),null);
  const modelBad={engine:'browser',available:async()=> 'available',create:async()=>{},translate:async text=>text.replace('Gold rises','Emas turun')};
  const t=new LocalNewsTranslator({scope:{},storage:storage(),client:modelBad,clock:()=>now});
  await t.enable();assert.equal(await t.translate(example),null);assert.equal(t.cached(example),null);
  const corrupt={...modelBad,translate:async()=> 'Harga emas naik +999%'};
  const u=new LocalNewsTranslator({scope:{},storage:storage(),client:corrupt,clock:()=>now});
  await u.enable();assert.equal(await u.translate(example),null);
});
test('actual news renderer separates SM News from Biquote without claiming merged stream; locale status and provenance visible',()=>{
  const els=new Map();const getElementById=id=>{if(!els.has(id))els.set(id,{innerHTML:'',hidden:false});return els.get(id)};
  const context=createContext({window:{},document:{querySelector(){return null},addEventListener(){},getElementById,querySelectorAll(){return []}},Date,
    __model:model,__sources:sourceModule,__global:[example],__local:normalizeBiquoteNews([raw('Harga emas naik','id','https://example.com/id')],now)});
  runInContext(fs.readFileSync(new URL('../app/src/main/assets/apps/market-intel/app.js',import.meta.url),'utf8'),context);
  runInContext("model=__model;newsSources=__sources;currentNewsFilter='all';currentNewsSource='all';today=model.dayKey(Date.now());latestNewsItems=__global;localizedNewsItems=__local;renderNews();",context);
  assert.match(runInContext("sourceControls('source')",context),/SM News · Telegram/);
  assert.match(runInContext("sourceControls('source')",context),/tidak tercampur dengan urutan Biquote/);
  assert.match(runInContext("sourceControls('source')",context),/Edisi Indonesia/);
  assert.match(getElementById('news-list').innerHTML,/news-source-settings/);
  assert.match(getElementById('news-list').innerHTML,/news-language-settings/);
  assert.doesNotMatch(getElementById('news-list').innerHTML,/mi-source-picker|mi-language-row/);
  assert.match(runInContext("sourceControls('language')",context),/Bahasa asli/);
  assert.doesNotMatch(runInContext("sourceControls('language')",context),/mi-source-picker/);
  assert.match(getElementById('news-list').innerHTML,/Gold rises/);
  assert.match(getElementById('news-list').innerHTML,/Harga emas naik/);
  assert.match(getElementById('news-list').innerHTML,/Biquote · Example/);
  runInContext("currentNewsSource='sm';smNewsItems=[{id:'sm1',source:'SM_News_24h',time:new Date().toISOString(),text:'Gold surges on Fed pause',textOriginal:'Gold surges on Fed pause',relevant:true,impact:'high'}];renderNews()",context);
  assert.match(getElementById('news-list').innerHTML,/Gold surges on Fed pause/);
  assert.doesNotMatch(getElementById('news-list').innerHTML,/news-language-settings/);
  assert.match(getElementById('news-list').innerHTML,/SM News 24 · Telegram/);
  assert.match(runInContext("sourceControls('source')",context),/https:\/\/t\.me\/s\/SM_News_24h/);
  runInContext("currentNewsSource='biquote';renderNews()",context);
  assert.doesNotMatch(runInContext("sourceControls('source')",context),/SM News · Telegram/);
  assert.match(getElementById('news-list').innerHTML,/Bahasa Indonesia · asli/);
});
test('native bridge is trusted news main frame only and Wi-Fi consent guarded',()=>{
  const code=fs.readFileSync(new URL('../app/src/main/java/com/amyelitesuite/NewsTranslationBridge.kt',import.meta.url),'utf8');
  assert.match(code,/WebViewCompat\.addWebMessageListener/);
  assert.match(code,/!isMainFrame/);assert.match(code,/origin\.toString/);
  assert.match(code,/uri\.path == PAGE/);assert.match(code,/AlertDialog\.Builder/);
  assert.match(code,/requireWifi\(\)/);assert.match(code,/active >= 2/);
  assert.doesNotMatch(code,/@JavascriptInterface|evaluateJavascript\(|okhttp|CloudTranslation/);
});
