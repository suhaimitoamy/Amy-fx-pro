import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import * as sourceModule from '../app/src/main/assets/apps/market-intel/news-sources.js';
import * as model from '../app/src/main/assets/apps/market-intel/intel-model.js';
import {normalizeBiquoteNews,NEWS_KEY} from '../app/src/main/assets/apps/shared/biquote-intel.js';
import {ID_NEWS_KEY,loadIndonesianNews,mergeNewsItems,resetIndonesianNewsForTests,SM_NEWS_LINK} from '../app/src/main/assets/apps/market-intel/news-sources.js';
import {LocalNewsTranslator,TRANSLATION_KEY,translateFinancialHeadline,validateDirectTranslation,preservesKnownDirection,translationEligible,feedTranslation,originalNewsLanguage} from '../app/src/main/assets/apps/market-intel/news-translation.js';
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
test('translation waits for consent, caches exact originals, and never changes source items; SM News uses the same local cache',async()=>{
  const store=storage();let starts=0,calls=0;
  const client={engine:'browser',available:async()=> 'available',create:async()=>{starts++},translate:async text=>{calls++;return text.replace('Gold rises','Emas naik').replace('reaches','mencapai').replace('weakens','melemah')}};
  const translator=new LocalNewsTranslator({scope:{},storage:store,client,clock:()=>now});
  await translator.initialize();assert.equal(starts,0);
  assert.equal(await translator.translate(example),null);
  assert.equal(await translator.enable(),true);assert.equal(starts,1);
  const original=example.textOriginal;
  const [a,b]=await Promise.all([translator.translate(example),translator.translate(example)]);
  assert.deepEqual(a,b);assert.match(a.text,/Emas naik/);assert.equal(example.textOriginal,original);assert.equal(calls,1);
  const sm={...example,source:'telegram'};
  assert.equal(translationEligible(sm),true);
  assert.equal((await translator.translate(sm)).text,a.text);
  assert.equal(calls,2);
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
test('actual news renderer separates SM News from Biquote without claiming merged stream; source settings preserved, redundant list metadata hidden',()=>{
  const els=new Map();const getElementById=id=>{if(!els.has(id))els.set(id,{innerHTML:'',hidden:false});return els.get(id)};
  const context=createContext({window:{},document:{querySelector(){return null},addEventListener(){},getElementById,querySelectorAll(){return []}},Date,
    __model:model,__sources:sourceModule,__translation:{feedTranslation,originalNewsLanguage},__global:[example],__local:normalizeBiquoteNews([raw('Harga emas naik','id','https://example.com/id')],now)});
  runInContext(fs.readFileSync(new URL('../app/src/main/assets/apps/market-intel/app.js',import.meta.url),'utf8'),context);
  runInContext("model=__model;newsSources=__sources;translationTools=__translation;currentNewsFilter='all';currentNewsSource='all';today=model.dayKey(Date.now());latestNewsItems=__global;localizedNewsItems=__local;renderNews();",context);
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
  assert.match(getElementById('news-list').innerHTML,/title="Biquote · Example"/);
  assert.doesNotMatch(getElementById('news-list').innerHTML,/mi-news-provenance/);
  runInContext("currentNewsSource='sm';smNewsItems=[{id:'sm1',source:'SM_News_24h',time:new Date().toISOString(),text:'Gold surges on Fed pause',textOriginal:'Gold surges on Fed pause',relevant:true,impact:'high'}];renderNews()",context);
  assert.match(getElementById('news-list').innerHTML,/Gold surges on Fed pause/);
  assert.match(getElementById('news-list').innerHTML,/news-language-settings/);
  assert.match(getElementById('news-list').innerHTML,/title="SM News 24 · Telegram"/);
  assert.doesNotMatch(getElementById('news-list').innerHTML,/mi-news-provenance/);
  assert.match(runInContext("sourceControls('language')",context),/Bahasa asli/);
  runInContext("smNewsItems=[prepareNewsItem({id:'sm2',source:'SM_News_24h',time:new Date().toISOString(),text:'Trump mengatakan bahwa pemerintah Kuba akan bertindak.',textOriginal:'Trump says that the government of Cuba will act.',link:'https://t.me/SM_News_24h/1'})];renderNews()",context);
  assert.match(getElementById('news-list').innerHTML,/Trump mengatakan/);
  assert.doesNotMatch(getElementById('news-list').innerHTML,/mi-news-provenance|ID · dari feed/);
  assert.equal(runInContext('newsDisplayText(smNewsItems[0])',context),'Trump mengatakan bahwa pemerintah Kuba akan bertindak.');
  assert.equal(runInContext('smNewsItems[0].textOriginal',context),'Trump says that the government of Cuba will act.');
  const story=runInContext('storySheet(smNewsItems[0])',context);
  assert.match(story,/Trump mengatakan/);
  assert.match(story,/Buka Kompas/);
  assert.doesNotMatch(story,/mi-news-provenance|Konteks XAU\/USD sekarang|Lihat teks asli|Baca sumber asli|Trump says that the government/);
  assert.match(getElementById('news-list').innerHTML,/title="SM News 24 · Telegram"/);
  assert.doesNotMatch(getElementById('news-list').innerHTML,/mi-news-provenance/);
  assert.equal(runInContext('smNewsItems[0].link',context),'https://t.me/SM_News_24h/1');
  runInContext("saved=[smNewsItems[0]];currentNewsFilter='saved';renderNews()",context);
  assert.match(getElementById('news-list').innerHTML,/Trump mengatakan/);
  assert.doesNotMatch(getElementById('news-list').innerHTML,/mi-news-provenance|ID · dari feed/);
  runInContext("currentNewsFilter='all';newsTranslator={preference:{original:true},cached:()=>null};renderNews()",context);
  assert.match(getElementById('news-list').innerHTML,/Trump says that the government/);
  assert.doesNotMatch(getElementById('news-list').innerHTML,/ID · dari feed/);
  assert.match(runInContext('storySheet(smNewsItems[0])',context),/Trump says that the government/);
  runInContext("newsTranslator=undefined",context);
  assert.match(runInContext("sourceControls('source')",context),/https:\/\/t\.me\/s\/SM_News_24h/);
  runInContext("currentNewsSource='biquote';renderNews()",context);
  assert.doesNotMatch(runInContext("sourceControls('source')",context),/SM News · Telegram/);
  assert.doesNotMatch(getElementById('news-list').innerHTML,/mi-news-provenance/);
});
test('native bridge is trusted news main frame only and Wi-Fi consent guarded',()=>{
  const code=fs.readFileSync(new URL('../app/src/main/java/com/amyelitesuite/NewsTranslationBridge.kt',import.meta.url),'utf8');
  assert.match(code,/WebViewCompat\.addWebMessageListener/);
  assert.match(code,/!isMainFrame/);assert.match(code,/origin\.toString/);
  assert.match(code,/uri\.path == PAGE/);assert.match(code,/AlertDialog\.Builder/);
  assert.match(code,/requireWifi\(\)/);assert.match(code,/active >= 2/);
  assert.doesNotMatch(code,/@JavascriptInterface|evaluateJavascript\(|okhttp|CloudTranslation/);
});

test('SM English language detection, source translations, long messages and original fallback are conservative',async()=>{
  const sm=(text,fields={})=>({id:'sm-123',source:'SM_News_24h',time:new Date(now).toISOString(),textOriginal:text,text,...fields});
  const english='TRUMP ON TRUTH SOCIAL: The government of Cuba will act.';
  const original=sm(english);
  assert.equal(translationEligible(original),true);
  assert.equal(translationEligible(sm('Pemerintah Kuba akan bertindak pada hari ini.')),false);
  assert.equal(translationEligible(sm('Trump, Cuba, Washington')),false);
  assert.equal(translationEligible(sm(english,{language:'id'})),false);
  assert.equal(translationEligible(sm(english,{language:'fr'})),false);
  assert.equal(translationEligible(sm(english.repeat(30))),false);
  assert.equal(translationEligible(sm(english.repeat(7))),true);
  assert.equal(feedTranslation(sm(english,{feedText:'Trump di Truth Social: Pemerintah Kuba akan bertindak.'})).engine,'feed');
  assert.equal(feedTranslation(sm(english,{feedText:english})),null);
  assert.equal(feedTranslation(sm('The US government will impose new tariffs.',{feedText:'Pemerintah AS akan mengenakan tarif baru.'})).text,'Pemerintah AS akan mengenakan tarif baru.');
  assert.equal(feedTranslation(sm('The government of Cuba will not act in 2027.',{feedText:'Pemerintah Kuba akan bertindak pada 2027.'})),null);
  assert.equal(feedTranslation(sm('The government of Cuba will act in 2027.',{feedText:'Pemerintah Kuba akan bertindak pada 2028.'})),null);
  let calls=0;
  const client={engine:'android',available:async()=> 'available',create:async()=>{},translate:async text=>{calls++;return text.replace('TRUMP ON TRUTH SOCIAL: The government of Cuba will act.','Trump di Truth Social: Pemerintah Kuba akan bertindak.')}};
  const store=storage(),translator=new LocalNewsTranslator({scope:{},storage:store,client,clock:()=>now});
  assert.equal(await translator.translate(original),null);
  await translator.enable();
  const [row,dup]=await Promise.all([translator.translate(original),translator.translate(original)]);
  assert.equal(row.text,'Trump di Truth Social: Pemerintah Kuba akan bertindak.');
  assert.deepEqual(row,dup);assert.equal(calls,1);
  assert.equal(original.textOriginal,english);
  translator.setPreference({original:true});assert.equal(translator.cached(original),null);
  assert.equal(await translator.translate(original),null);
  translator.setPreference({original:false});assert.equal(translator.cached(original).text,row.text);
  assert.equal(translator.cached(sm(english+' New update.')),null);
});
test('SM translator stops publishing an in-flight result when original mode is selected',async()=>{
  let finish;
  const client={engine:'browser',available:async()=> 'available',create:async()=>{},translate:()=>new Promise(resolve=>{finish=resolve})};
  const translator=new LocalNewsTranslator({scope:{},storage:storage(),client,clock:()=>now});
  const sm={...example,source:'SM_News_24h'};
  await translator.enable();const pending=translator.translate(sm);
  translator.setPreference({original:true});finish('Emas naik karena CPI mencapai +0.3% dan USD melemah');
  assert.equal(await pending,null);assert.equal(translator.cached(sm),null);
});
test('requested edition never proves language: English ID-edition titles, contradictory metadata, and ambiguous mixed text',async()=>{
  const enTitle='Stocks rise after the central bank says rates will fall.';
  const idTitle='Harga saham naik karena bank sentral menurunkan suku bunga.';
  const english=normalizeBiquoteNews([raw(enTitle,'','https://example.com/en')],now,'id-ID')[0];
  const mislabeled={...english,language:'id'};
  const id=normalizeBiquoteNews([raw(idTitle,'','https://example.com/id-true')],now,'id-ID')[0];
  const mixed={...english,id:'mixed',language:'id',textOriginal:'Gold rises after kurs dolar naik dan emas turun.'};
  const uncertain={...english,id:'uncertain',textOriginal:'XAU/USD +0.2%'};
  assert.equal(originalNewsLanguage(english),'en');
  assert.equal(originalNewsLanguage(mislabeled),'en');
  assert.equal(originalNewsLanguage(id),'id');
  assert.equal(originalNewsLanguage(mixed),'und');
  assert.equal(originalNewsLanguage(uncertain),'und');
  assert.equal(translationEligible(english),true);
  assert.equal(translationEligible(mislabeled),true);
  assert.equal(translationEligible(mixed),false);
  assert.equal(translationEligible(uncertain),false);
  assert.equal(english.language,'');assert.equal(mislabeled.language,'id');
  assert.equal(mixed.textOriginal,'Gold rises after kurs dolar naik dan emas turun.');
  const els=new Map(),getElementById=id=>{if(!els.has(id))els.set(id,{innerHTML:'',hidden:false});return els.get(id)};
  const context=createContext({window:{},document:{querySelector(){return null},addEventListener(){},getElementById,querySelectorAll(){return[]}},Date,
    __model:model,__sources:sourceModule,__translation:{feedTranslation,originalNewsLanguage},__item:english,__cases:[english,mislabeled,id,mixed,uncertain]});
  runInContext(fs.readFileSync(new URL('../app/src/main/assets/apps/market-intel/app.js',import.meta.url),'utf8'),context);
  runInContext("model=__model;newsSources=__sources;translationTools=__translation;today=model.dayKey(Date.now());currentNewsFilter='all';currentNewsSource='all';latestNewsItems=__cases;renderNews();",context);
  for(const [index,lang,badge] of [[0,'en','EN · asli'],[1,'en','EN · asli'],[2,'id','ID · asli'],[3,'und','Teks asli'],[4,'und','Teks asli']]){
    assert.equal(runInContext(`newsDisplayLang(__cases[${index}])`,context),lang);
    assert.equal(runInContext(`newsListLanguage(__cases[${index}])`,context),badge);
  }
  assert.match(getElementById('news-list').innerHTML,/lang="en">Stocks rise after/);
  assert.match(getElementById('news-list').innerHTML,/lang="und">XAU\/USD/);
  assert.match(runInContext("storySheet(__item)",context),/<h3 lang="en">Stocks rise/);
  runInContext("newsTranslator={preference:{original:false},cached:()=>({engine:'android',text:'Saham naik'})};renderNews()",context);
  assert.match(getElementById('news-list').innerHTML,/Powered by Google Translate/);
  assert.doesNotMatch(getElementById('news-list').innerHTML,/mi-news-provenance/);
  runInContext("newsTranslator=undefined",context);
  runInContext("openSheet={type:'search'};searchItems('Stocks');",context);
  assert.match(getElementById('mi-results').innerHTML,/lang="en">Stocks rise/);
  assert.match(getElementById('mi-results').innerHTML,/Bahasa Inggris · asli/);
  assert.match(runInContext("sourceControls('language')",context),/Utamakan Indonesia/);
  assert.match(runInContext("sourceControls('language')",context),/judul asli tetap tampil/);

  // Opt-in local translation and original preference keep all presentation
  // decisions in sync without changing the source or its metadata.
  let calls=0;
  const translator=new LocalNewsTranslator({scope:{},storage:storage(),client:{engine:'browser',available:async()=> 'available',create:async()=>{},translate:async()=>{calls++;return 'Saham naik setelah bank sentral mengatakan suku bunga akan turun.';}},clock:()=>now});
  assert.equal(await translator.translate(english),null);assert.equal(calls,0);
  await translator.enable();assert.equal((await translator.translate(english)).engine,'browser');assert.equal(calls,1);
  context.__translator=translator;runInContext('newsTranslator=__translator',context);
  assert.equal(runInContext('newsDisplayLang(__item)',context),'id-x-mtfrom-en');
  assert.match(runInContext('newsDisplayText(__item)',context),/Saham naik/);
  assert.equal(runInContext('newsListLanguage(__item)',context),'Terjemahan otomatis');
  translator.setPreference({original:true});
  assert.equal(runInContext('newsDisplayLang(__item)',context),'en');
  assert.equal(runInContext('newsDisplayText(__item)',context),enTitle);
  assert.equal(english.textOriginal,enTitle);assert.equal(english.edition,'id-ID');
});


test('exact visible SM screenshot wording: terse English enters local translation while known Indonesian and mixed headlines stay original',async()=>{
  // First title is complete; other lines use only visible, complete prefixes of the screenshot.
  const samples=[
    ['Russian strike temporarily halts gas flows via Ukraine - Operator','Serangan Rusia menghentikan sementara aliran gas melalui Ukraina - Operator'],
    ['TREASURY YIELDS EDGE HIGHER AHEAD OF FED MINUTES','Imbal hasil Treasury naik tipis menjelang risalah Fed'],
    ['CUBA HOLDS STRATEGIC NICKEL AND COBALT RESERVES CRITICAL TO GLOBAL SUPPLY CHAIN','Kuba memiliki cadangan nikel dan kobalt strategis yang penting bagi rantai pasokan global'],
    ['GOOGLE GEMINI CODE THEFT RAISES FEARS OF MAJOR AI SECURITY BREACH','Pencurian kode Google Gemini menimbulkan kekhawatiran akan pelanggaran besar keamanan AI']
  ];
  let calls=0;
  const client={engine:'android',available:async()=> 'available',create:async()=>{},translate:async text=>{calls++;return samples.find(([source])=>source===text)?.[1];}};
  const t=new LocalNewsTranslator({scope:{},storage:storage(),client,clock:()=>now});
  await t.enable();
  for(const [source,id] of samples){
    const item={source:'SM_News_24h',textOriginal:source,time:new Date(now).toISOString()};
    assert.equal(originalNewsLanguage(item),'en',source);
    assert.equal(translationEligible(item),true,source);
    assert.equal(feedTranslation({...item,feedText:id})?.text,id);
    assert.equal((await t.translate(item))?.text,id);
    assert.equal(item.textOriginal,source);
    assert.equal(translationEligible({...item,source:'biquote',edition:'id-ID'}),true);
    assert.equal(translationEligible({...item,textOriginal:id}),false);
  }
  assert.equal(calls,samples.length);
  assert.equal(translationEligible({source:'SM_News_24h',textOriginal:'Yield Treasury naik tipis menjelang risalah Fed'}),false);
  assert.equal(translationEligible({source:'SM_News_24h',language:'en',textOriginal:'Gold rises dan harga emas naik'}),false);
  assert.equal(translationEligible({source:'SM_News_24h',textOriginal:'Treasury, Fed, Google Gemini'}),false);
  assert.equal(translationEligible({source:'SM_News_24h',textOriginal:'XAU/USD +0.3%'}),false);
  assert.equal(translationEligible({source:'SM_News_24h',textOriginal:'Gold rises after Ukraine, harga emas naik'}),false);
  assert.equal(validateDirectTranslation(samples[0][0],samples[0][1].replace('Rusia','Ukraina').replace('melalui Ukraina','melalui Rusia')),null);
  assert.equal(validateDirectTranslation(samples[1][0],samples[1][1].replace('naik','turun')),null);
  assert.equal(validateDirectTranslation('TREASURY YIELDS EDGE HIGHER +0.2%','Imbal hasil Treasury naik tipis -0.2%'),null);
  assert.equal(validateDirectTranslation(samples[3][0],samples[3][1].replace('Google Gemini','Google')),null);
});

test('choosing Indonesia reuses only an already downloaded native model and keeps original toggle',async()=>{
  let creates=0;
  const store=storage();
  const downloaded=new LocalNewsTranslator({scope:{},storage:store,client:{engine:'android',available:async()=> 'available',create:async()=>{creates++;}}});
  await downloaded.initialize();
  assert.equal(creates,0);
  assert.equal(await downloaded.preferIndonesia(),true);
  assert.equal(creates,1);assert.equal(downloaded.preference.enabled,true);
  downloaded.setPreference({original:true});
  const restarted=new LocalNewsTranslator({scope:{},storage:store,client:{engine:'android',available:async()=> 'available',create:async()=>{creates++;}}});
  await restarted.initialize();assert.equal(creates,1);
  assert.equal(await restarted.preferIndonesia(),true);assert.equal(creates,2);
  const missing=new LocalNewsTranslator({scope:{},storage:storage(),client:{engine:'android',available:async()=> 'downloadable',create:async()=>{creates++;}}});
  assert.equal(await missing.preferIndonesia(),false);assert.equal(creates,2);
  assert.equal(missing.preference.enabled,false);
  const browser=new LocalNewsTranslator({scope:{},storage:storage(),client:{engine:'browser',available:async()=> 'available',create:async()=>{creates++;}}});
  assert.equal(await browser.preferIndonesia(),false);assert.equal(creates,2);
});

test('a temporary translation failure gets one delayed retry, but rejected quality never silently retries',async()=>{
  let clock=now,attempts=0;
  const t=new LocalNewsTranslator({scope:{},storage:storage(),clock:()=>clock,client:{engine:'android',create:async()=>{},translate:async()=>{if(++attempts===1)throw Error('Model belum siap');return 'Emas naik karena CPI mencapai +0.3% dan USD melemah';}}});
  await t.enable();
  assert.equal(await t.translate(example),null);await Promise.resolve();
  assert.equal(await t.translate(example),null);assert.equal(attempts,1);
  clock+=60_000;
  assert.equal((await t.translate(example)).text,'Emas naik karena CPI mencapai +0.3% dan USD melemah');
  assert.equal(attempts,2);
  let bad=0;
  const broken=new LocalNewsTranslator({scope:{},storage:storage(),clock:()=>clock,client:{engine:'android',create:async()=>{},translate:async()=>{bad++;return 'Emas turun karena CPI mencapai +0.3% dan USD melemah';}}});
  await broken.enable();assert.equal(await broken.translate(example),null);
  const count=bad;clock+=120_000;await Promise.resolve();
  assert.equal(await broken.translate(example),null);assert.equal(bad,count);
});

test('news entry renders English fallback honestly and original preference disables fallback status',async()=>{
  const item={source:'SM_News_24h',id:'plain-en',text:'Russian strike temporarily halts gas flows via Ukraine - Operator',textOriginal:'Russian strike temporarily halts gas flows via Ukraine - Operator',time:new Date(now).toISOString(),relevant:true,impact:'high'};
  const els=new Map(),getElementById=id=>{if(!els.has(id))els.set(id,{innerHTML:'',hidden:false});return els.get(id)};
  const translator=new LocalNewsTranslator({scope:{},storage:storage(),clock:()=>now});
  const context=createContext({window:{},document:{querySelector(){return null},addEventListener(){},getElementById,querySelectorAll(){return[]}},Date,
    __model:model,__sources:sourceModule,__translation:{feedTranslation,originalNewsLanguage},__item:item,__translator:translator});
  runInContext(fs.readFileSync(new URL('../app/src/main/assets/apps/market-intel/app.js',import.meta.url),'utf8'),context);
  runInContext("model=__model;newsSources=__sources;translationTools=__translation;newsTranslator=__translator;currentNewsSource='sm';currentNewsFilter='all';today=model.dayKey(Date.now());smNewsItems=[__item];renderNews()",context);
  assert.match(getElementById('news-list').innerHTML,/Russian strike/);
  assert.match(getElementById('news-list').innerHTML,/Terjemahan perangkat belum tersedia/);
  assert.match(runInContext('storySheet(__item)',context),/Terjemahan perangkat belum tersedia/);
  translator.setPreference({original:true});
  runInContext('renderNews()',context);
  assert.doesNotMatch(getElementById('news-list').innerHTML,/Terjemahan perangkat belum tersedia/);
  assert.match(getElementById('news-list').innerHTML,/Russian strike/);
});


test('older stored translations are revalidated and polished without replacing the source',()=>{
  const store=storage();
  const original='I feel strongly that the government will act';
  const item={source:'SM_News_24h',textOriginal:original};
  store.setItem(TRANSLATION_KEY,JSON.stringify([{key:JSON.stringify([3,'android',item.source,'','','',original]),text:'Saya merasa kuat bahwa pemerintah akan bertindak',engine:'android',at:now}]));
  const t=new LocalNewsTranslator({scope:{},storage:store,clock:()=>now});
  assert.equal(t.cached(item)?.text,'Saya sangat yakin bahwa pemerintah akan bertindak');
  assert.equal(item.textOriginal,original);
  store.setItem(TRANSLATION_KEY,JSON.stringify([{key:JSON.stringify([3,'android',item.source,'','','',original]),text:'The government will act dan',engine:'android',at:now}]));
  assert.equal(new LocalNewsTranslator({scope:{},storage:store,clock:()=>now}).cached(item),null);
});


test('cached output from an older validator cannot attach a quantity to the wrong subject or change a route',()=>{
  const store=storage();
  const cases=[
    ['Russian strike temporarily halts gas flows via Ukraine - Operator','Serangan Rusia menghentikan sementara aliran gas dari Ukraina - Operator'],
    ['Russian strike temporarily halts gas flows via Ukraine - Operator','Serangan terhadap Rusia menghentikan sementara aliran gas melalui Ukraina - Operator'],
    ['US halts gas flows via UK','Inggris menghentikan aliran gas melalui AS'],
    ['China halts gas flows via Germany','Jerman menghentikan aliran gas melalui Tiongkok'],
    ['US imports rise while exports fall','Ekspor AS naik sementara impor turun'],
    ['GOOGLE GEMINI CODE THEFT RAISES FEARS OF MAJOR AI SECURITY BREACH','Pencurian kode Google Gemini menimbulkan kekhawatiran akan pelanggaran besar keamanan TI'],
    ['Gold rises 2% while oil falls 1%','Emas naik sementara minyak turun 2% dan 1%']
  ];
  for(const [original,bad] of cases){
    const item={source:'SM_News_24h',textOriginal:original};
    store.setItem(TRANSLATION_KEY,JSON.stringify([{key:JSON.stringify([3,'android',item.source,'','','',original]),text:bad,engine:'android',at:now}]));
    assert.equal(new LocalNewsTranslator({scope:{},storage:store,clock:()=>now}).cached(item),null,original);
    assert.equal(feedTranslation({...item,feedText:bad}),null,original);
  }
});
