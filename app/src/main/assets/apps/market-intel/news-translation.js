// Local, display-only translation. The translation never replaces the source text.
export const TRANSLATION_KEY = 'amyfx.news.translation.id.v3';
export const TRANSLATION_PREF_KEY = 'amyfx.news.translation.pref.v1';
const MAX_CACHE=300, MAX_AGE=14*86400000;
const VERSION=3;
const TITLE_TIMEOUT=20000, MAX_SEGMENTS=6;
const LANGUAGE_PAIR={sourceLanguage:'en',targetLanguage:'id'};
const FINANCIAL=/\b(?:XAU\/?USD|EUR\/?USD|GBP\/?USD|USD\/?JPY|CPI|FOMC|NFP|PCE|PPI|GDP|PMI|DXY|JPY|EUR|USD|GBP|AUD|CAD|CHF|FED|Fed|Treasury|SOFR|OPEC|WTI|Brent|S&P\s?500|NASDAQ|Dow Jones)\b|[+−-]?\s?[$€£¥]?[+−-]?\d+(?:[.,:/]\d+)*(?:\s?(?:%|bps?\b|basis points?\b|percentage points?\b|percent\b|[KMBT]\b|million\b|billion\b|trillion\b))?/gi;
const financialParts=text=>[...String(text).matchAll(FINANCIAL)].map(m=>({value:m[0].trimStart(),index:m.index+m[0].length-m[0].trimStart().length}));
const read=(storage,key)=>{try{return JSON.parse(storage?.getItem(key)||'null');}catch{return null;}};
const write=(storage,key,value)=>{try{storage?.setItem(key,JSON.stringify(value));}catch{}};
const stableOriginal=item=>String(item?.textOriginal||item?.text||'').trim();
export const isSmNews=item=>['SM_News_24h','telegram'].includes(item?.source);
const EN_WORDS=/\b(?:the|and|are|has|have|had|is|was|were|will|would|could|said|says|that|this|with|from|into|for|of|to|on|in|not|after|before|while|over|by|against|about|according|reports?|announces?|rejects?|plans?|warns?|calls?|rises?|falls?|surges?|cuts?|raises?|amid|as|at|its|their|he|she|it|we|they|must|no|vs|less|more|hawkish|dovish|core CPI|crude|natural gas|gasoline|forecast|revised)\b/gi;
const ID_WORDS=/\b(?:yang|dan|atau|dengan|untuk|dari|pada|dalam|oleh|ke|di|akan|telah|sudah|tidak|belum|bahwa|karena|setelah|sebelum|ketika|saat|menurut|mengatakan|menyatakan|melaporkan|mengumumkan|menolak|rencana|naik|turun|harga|emas|pasar|dolar|negara|pemerintah|terhadap|meminta|peringatan|memperingatkan|mencapai|mengenai|adalah|ini|itu|terbaru|lebih|jika|kemudian|mereka|kami|kita|bisa|juga|masih|tanpa|minyak|bensin|mungkin|prakiraan|revisi|direvisi|dibanding|dibandingkan|inti|kurang|menjadi)\b/gi;
const isSharedTechnicalWord=word=>/^(?:hawkish|dovish|core CPI|vs)$/i.test(word);
function smLanguage(text){
  const value=String(text||'');
  const english=value.match(EN_WORDS)||[],id=(value.match(ID_WORDS)||[]).length;
  if(english.length>=2&&id===0)return 'en';
  // AS is the Indonesian abbreviation for Amerika Serikat, not the English conjunction.
  if(id>=2&&english.every(word=>word==='AS'||isSharedTechnicalWord(word)))return 'id';
  return '';
}
// Edition is a request preference, not the language of the publisher's title.
// Keep the original untouched; classify only the presentation/translation path.
export function originalNewsLanguage(item){
  const declared=item?.language||'';
  if(declared && !['id','en'].includes(declared))return 'und';
  const original=stableOriginal(item);
  const detected=smLanguage(original);
  if(detected==='en')return 'en';
  if(detected==='id')return declared==='en'?'und':'id';
  const idCount=(original.match(ID_WORDS)||[]).length;
  const enCount=(original.match(EN_WORDS)||[]).filter(word=>!(idCount&&(word==='AS'||isSharedTechnicalWord(word)))).length;
  if((idCount&&enCount)||(declared==='id'&&enCount)||(declared==='en'&&idCount))return 'und';
  return declared||'und';
}
export function translationEligible(item){
  const original=stableOriginal(item);
  if(isSmNews(item)){
    // SM messages do not consistently carry language metadata. Do not translate
    // known Indonesian, ambiguous or mixed-language originals as English.
    const en=item.language==='en'||(!item.language&&smLanguage(original)==='en');
    return en&&original.length>0&&original.length<=1000;
  }
  const lang=originalNewsLanguage(item);
  // Existing English-edition fallback is limited to originals without
  // Indonesian markers. Strong English from an Indonesian edition may use
  // the same opt-in local translator, never a remote translation service.
  const en=lang==='en'||(lang==='und'&&!item?.language&&item?.edition==='en-US'&&!(original.match(ID_WORDS)||[]).length);
  return item?.source==='biquote'&&en&&original.length>0&&original.length<=300;
}
export function feedTranslation(item){
  if(!isSmNews(item)||!translationEligible(item))return null;
  const original=stableOriginal(item),candidate=String(item.feedText||'').trim();
  if(!candidate||candidate===original||smLanguage(candidate)!=='id')return null;
  const text=validateDirectTranslation(original,candidate);
  return text?{text,engine:'feed'}:null;
}
const cleanResult=text=>typeof text==='string'&&text.trim()&&text.length<=1200&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text)?text.trim():null;
const SEMANTICS={
  en:[
    ['up',/\b(?:rise|rises|rose|rising|higher|gains?|gained|up|climbs?|climbed|increas(?:e|es|ed|ing)|strengthen(?:s|ed|ing)?|surge[sd]?)\b/gi],
    ['down',/\b(?:fall|falls|fell|falling|lower|loss(?:es)?|down|drops?|dropped|declin(?:e|es|ed|ing)|weaken(?:s|ed|ing)?|slump[sed]*|decreas(?:e|es|ed|ing))\b/gi],
    ['neg',/\b(?:not|no|never|without|neither|nor|cannot|can’t|can't|don't|doesn't|didn't|won't|isn't|aren't|wasn't|weren't|hasn't|haven't|wouldn't|couldn't|shouldn't|failed to)\b/gi],
    ['flat',/\b(?:unchanged|steady|flat|stable)\b/gi],
    ['possible',/\b(?:may|might|could|possibly|potentially)\b/gi],
    ['cut',/\b(?:cut|cuts|cutting|lowering)\b/gi],
    ['forecast',/\b(?:forecast|expected|estimate[sd]?)\b/gi],
    ['revised',/\b(?:revised|revision)\b/gi],
    ['compare',/\b(?:vs|versus|compared to|than)\b/gi]
  ],
  id:[
    ['up',/\b(?:naik|meningkat|kenaikan|menguat|penguatan|lebih tinggi|melonjak|bertambah|peningkatan)\b/gi],
    ['down',/\b(?:turun|menurun|penurunan|melemah|pelemahan|lebih rendah|merosot|berkurang|jatuh|anjlok)\b/gi],
    ['neg',/\b(?:tidak|tak|bukan|tanpa|belum|gagal)\b/gi],
    ['flat',/\b(?:tidak berubah|tetap stabil|stabil|datar|tetap)\b/gi],
    ['possible',/\b(?:mungkin|berpotensi)\b/gi],
    ['cut',/\b(?:memangkas|pemangkasan|pangkas)\b/gi],
    ['forecast',/\b(?:prakiraan|perkiraan|diperkirakan|estimasi)\b/gi],
    ['revised',/\b(?:revisi|direvisi)\b/gi],
    ['compare',/\b(?:vs|dibandingkan|dibanding|daripada)\b/gi]
  ]
};
function semanticSignature(text,lang,patterns=SEMANTICS[lang]){
  const matches=patterns.flatMap(([kind,pattern])=>[...text.matchAll(pattern)].map(m=>({kind,index:m.index,end:m.index+m[0].length})));
  // Prefer a longer phrase over its overlapping single words (tidak berubah).
  matches.sort((a,b)=>a.index-b.index||b.end-a.end);
  const tokens=[];let end=-1;
  for(const m of matches){if(m.index>=end){tokens.push(m.kind);end=m.end;}}
  return tokens;
}
export function preservesKnownDirection(original,translated){
  const a=semanticSignature(original,'en'),b=semanticSignature(translated,'id');
  return a.length===b.length&&a.every((kind,i)=>kind===b[i]);
}
const GLOSSARY=[
  [/\bcrude oil\b|\b(?:WTI|Brent) crude\b/i,/\bminyak mentah\b/i],
  [/\boil prices?\b/i,/\bharga minyak\b/i],
  [/\boil\b/i,/\bminyak\b/i],
  [/\bnatural gas\b/i,/\bgas alam\b/i],
  [/\bgasoline\b/i,/\bbensin\b/i],
  [/\bgold\b/i,/\bemas\b/i],
  [/\bcore CPI\b/i,/\b(?:Core CPI|CPI inti)\b/i],
  [/\bhawkish\b/i,/\bhawkish\b/i],
  [/\bdovish\b/i,/\bdovish\b/i]
];
export function polishFinancialTranslation(original,result){
  let text=cleanResult(result);if(!text)return null;
  if(/\bnatural gas\b/i.test(original))text=text.replace(/\bgas alami\b/gi,'gas alam');
  if(/\bgasoline\b/i.test(original))text=text.replace(/\bgasolin\b/gi,'bensin');
  if(/\bcrude oil\b|\b(?:WTI|Brent) crude\b/i.test(original))text=text.replace(/\bminyak kasar\b/gi,'minyak mentah');
  if(/\boil\b|\b(?:WTI|Brent) crude\b/i.test(original)&&!/\bcooking oil\b/i.test(original)&&/\bminyak goreng\b/i.test(text))return null;
  if(GLOSSARY.some(([source,target])=>source.test(original)&&!target.test(text)))return null;
  return text;
}
const SUBJECTS={
  en:[
    ['wti',/\bWTI(?: crude(?: oil)?)?\b/gi],['brent',/\bBrent(?: crude(?: oil)?)?\b/gi],
    ['gas',/\bnatural gas\b/gi],['gasoline',/\bgasoline\b/gi],['gold',/\bgold\b/gi],['oil',/\b(?:crude oil|oil prices?|oil)\b/gi],
    ['core-cpi',/\bcore CPI\b/gi],['cpi',/\bCPI\b/gi],
    ['less-hawkish',/\bless hawkish\b/gi],['more-hawkish',/\bmore hawkish\b/gi],
    ['less-dovish',/\bless dovish\b/gi],['more-dovish',/\bmore dovish\b/gi]
  ],
  id:[
    ['wti',/\b(?:minyak mentah WTI|WTI(?: minyak mentah)?)\b/gi],['brent',/\b(?:minyak mentah Brent|Brent(?: minyak mentah)?)\b/gi],
    ['gas',/\bgas alam\b/gi],['gasoline',/\bbensin\b/gi],['gold',/\bemas\b/gi],['oil',/\b(?:harga minyak(?: mentah)?|minyak mentah|minyak)\b/gi],
    ['core-cpi',/\b(?:Core CPI|CPI inti)\b/gi],['cpi',/\bCPI\b/gi],
    ['less-hawkish',/\bkurang hawkish\b/gi],['more-hawkish',/\blebih hawkish\b/gi],
    ['less-dovish',/\bkurang dovish\b/gi],['more-dovish',/\blebih dovish\b/gi]
  ]
};
export function preservesSubjects(original,translated){
  const patterns=lang=>[...SUBJECTS[lang],...SEMANTICS[lang].filter(([kind])=>['up','down','neg','flat'].includes(kind))];
  const a=semanticSignature(original,'en',patterns('en')),b=semanticSignature(translated,'id',patterns('id'));
  return a.length===b.length&&a.every((kind,i)=>kind===b[i]);
}
export function validateDirectTranslation(original,result){
  const text=polishFinancialTranslation(original,result);if(!text)return null;
  const before=financialParts(original),after=financialParts(text);
  if(before.length!==after.length||before.some((v,i)=>v.value!==after[i].value))return null;
  return preservesKnownDirection(original,text)&&preservesSubjects(original,text)?text:null;
}
function segmentsFor(original){
  const tokens=financialParts(original);if(!tokens.length)return null;
  // Splitting a negation, comparison, conditional, or uncertain claim can alter
  // scope/meaning. Fall back to the publisher's original for these headlines.
  if(semanticSignature(original,'en').includes('neg')||/\b(?:if|unless|than|versus|vs|compared|despite|although|however|may|might|could|would|expected|forecast|between|from|until|before|after|as|while)\b/i.test(original))return null;
  const parts=[];let from=0;
  for(const token of tokens){
    parts.push({text:original.slice(from,token.index),immutable:false},{text:token.value,immutable:true});from=token.index+token.value.length;
  }
  parts.push({text:original.slice(from),immutable:false});
  const count=parts.filter(p=>!p.immutable&&/[a-z]/i.test(p.text)).length;
  return count>0&&count<=MAX_SEGMENTS?parts:null;
}
export async function translateFinancialHeadline(original,translate,{timeout=TITLE_TIMEOUT}={}){
  const deadline=Date.now()+timeout;
  const timer=new AbortController();
  let timeoutId;
  const timedOut=new Promise((_,reject)=>{timeoutId=setTimeout(()=>{timer.abort();reject(Error('Waktu terjemahan habis'));},timeout);});
  const call=async text=>{
    if(Date.now()>=deadline||timer.signal.aborted)throw Error('Waktu terjemahan habis');
    return Promise.race([translate(text,timer.signal,Math.max(1,deadline-Date.now())),timedOut]);
  };
  try {
    const direct=validateDirectTranslation(original,await call(original));
    if(direct&&direct!==original)return direct;
    const parts=segmentsFor(original);if(!parts)return null;
    const rendered=[];
    for(const part of parts){
      if(part.immutable||!/[a-z]/i.test(part.text)){rendered.push(part.text);continue;}
      const match=part.text.match(/^(\s*)(.*?)(\s*)$/s);
      const core=match[2];
      const changed=cleanResult(await call(core));
      if(!changed||financialParts(changed).length||!preservesKnownDirection(core,changed))return null;
      rendered.push(match[1]+changed+match[3]);
    }
    const result=validateDirectTranslation(original,rendered.join(''));
    return result&&result!==original?result:null;
  }catch{return null;}finally{clearTimeout(timeoutId);timer.abort();}
}
function cacheKey(item,engine){
  // Use full source identity and original text for exact matching; no hash collisions.
  return JSON.stringify([VERSION,engine,item.source,item.publisher||'',item.link||'',item.time||'',stableOriginal(item)]);
}
function readCache(storage,now){
  const raw=read(storage,TRANSLATION_KEY);
  return Array.isArray(raw)?raw.filter(row=>typeof row?.key==='string'&&typeof row.text==='string'&&['android','browser'].includes(row.engine)&&Number.isFinite(row.at)&&now>=row.at&&now-row.at<MAX_AGE).slice(0,MAX_CACHE):[];
}
export function translationPreference(storage=globalThis.localStorage){
  const raw=read(storage,TRANSLATION_PREF_KEY);
  return {enabled:raw?.enabled===true,original:raw?.original===true};
}
export function saveTranslationPreference(value,storage=globalThis.localStorage){
  write(storage,TRANSLATION_PREF_KEY,{enabled:value.enabled===true,original:value.original===true});
}
function nativeClient(scope){
  const bridge=scope.AmyNewsTranslation;
  if(!bridge||typeof bridge.postMessage!=='function')return null;
  const pending=new Map();
  let next=0;
  bridge.onmessage=event=>{
    try{
      const response=JSON.parse(event.data),job=pending.get(response.id);
      if(!job)return;
      pending.delete(response.id);clearTimeout(job.timeout);
      response.ok===true?job.resolve(response.value):job.reject(Error(response.error||'Terjemahan tidak tersedia'));
    }catch{}
  };
  function call(op,text,timeoutMs,extra={}){
    return new Promise((resolve,reject)=>{
      const id='news-'+Date.now().toString(36)+'-'+(++next).toString(36);
      const timeout=setTimeout(()=>{pending.delete(id);reject(Error('Waktu terjemahan habis'));},timeoutMs);
      pending.set(id,{resolve,reject,timeout});
      try{bridge.postMessage(JSON.stringify({id,op,text,...extra}));}catch(error){clearTimeout(timeout);pending.delete(id);reject(error);}
    });
  }
  return {engine:'android',preference:value=>call('preference','',5000,value),notify:value=>call('notify','',5000,value),available:()=>call('status','',5000),create:()=>call('prepare','',120000),translate:(text,signal,timeout)=>call('translate',text,timeout||20000)};
}
function browserClient(scope){
  const T=scope.Translator;
  if(!T||typeof T.availability!=='function'||typeof T.create!=='function')return null;
  let translator=null;
  return {engine:'browser',available:()=>T.availability(LANGUAGE_PAIR),
    create:async()=>{translator=await T.create(LANGUAGE_PAIR);return 'available';},
    translate:async (text,signal)=>{
      if(!translator)throw Error('Terjemahan belum diaktifkan');
      if(typeof translator.measureInputUsage==='function'&&Number.isFinite(translator.inputQuota)&&await translator.measureInputUsage(text)>translator.inputQuota)throw Error('Judul terlalu panjang');
      return translator.translate(text,{signal});
    }
  };
}

export class LocalNewsTranslator {
  constructor({scope=globalThis,storage=scope.localStorage,client=null,clock=Date.now}={}){
    this.client=client||nativeClient(scope)||browserClient(scope);
    this.scope=scope;this.storage=storage;this.clock=clock;this.rows=readCache(storage,clock());
    this.state=this.client?'idle':'unsupported';this.active=0;this.jobs=[];this.pending=new Map();this.failed=new Set();
    this.preference=translationPreference(storage);
  }
  setPreference(patch){this.preference={...this.preference,...patch};saveTranslationPreference(this.preference,this.storage);this.syncNativePreference();}
  syncNativePreference(){this.client?.preference?.(this.preference)?.catch(()=>{});}
  async notify(item,title){
    if(!this.client?.notify)return false;
    try{return await this.client.notify({source:item.source,newsId:String(item.id||''),title,original:stableOriginal(item),feed:item.feedText||item.text||'',language:item.language||'',time:item.time||''})==='queued';}
    catch{return false;}
  }
  cached(item){
    if(this.preference.original||!translationEligible(item))return null;
    for(const engine of ['android','browser']){
      const key=cacheKey(item,engine);
      const row=this.rows.find(r=>r.key===key&&this.clock()>=r.at&&this.clock()-r.at<MAX_AGE);
      if(row)return row;
    }
    return null;
  }
  async initialize(){
    if(!this.client)return;
    this.syncNativePreference();
    try{
      const availability=await this.client.available();
      if(this.state!=='idle')return;
      if(availability==='unavailable')this.state='unsupported';
      else if(availability==='available'&&this.preference.enabled&&!this.preference.original){
        // A previous opt-in + model already available allows automatic startup.
        this.state='loading';await this.client.create();this.state='ready';
      }
    }catch{if(this.state!=='ready')this.state='idle';}
  }
  async enable(){
    if(!this.client){this.state='unsupported';return false;}
    if(this.state==='loading')return false;
    this.setPreference({enabled:true,original:false});this.failed.clear();
    if(this.state==='ready')return true;
    // Browser's data saver or known cellular connection should not initiate a download.
    const connection=this.scope.navigator?.connection;
    if(this.client.engine==='browser'&&(connection?.saveData||connection?.type==='cellular')){this.state='idle';return false;}
    this.state='loading';
    try{await this.client.create();this.state='ready';return true;}
    catch{this.state='idle';return false;}
  }
  translate(item){
    const cached=this.cached(item);if(cached)return Promise.resolve(cached);
    if(!translationEligible(item)||this.preference.original||this.state!=='ready'||!this.client)return Promise.resolve(null);
    const key=cacheKey(item,this.client.engine);
    if(this.failed.has(key)||this.jobs.length>=30)return Promise.resolve(null);
    if(this.pending.has(key))return this.pending.get(key);
    const work=new Promise(resolve=>this.jobs.push({key,item,resolve}));
    this.pending.set(key,work);this.drain();
    return work;
  }
  drain(){
    while(this.active<2&&this.jobs.length){
      const job=this.jobs.shift();this.active++;
      (async()=>{
        try{
          if(this.preference.original)return null;
          const original=stableOriginal(job.item);
          const result=await translateFinancialHeadline(original,(text,signal,remaining)=>this.client.translate(text,signal,remaining));
          if(!result||this.preference.original){this.failed.add(job.key);return null;}
          const row={key:job.key,text:result,engine:this.client.engine,at:this.clock()};
          this.rows=[row,...this.rows.filter(r=>r.key!==job.key&&row.at-r.at<MAX_AGE)].slice(0,MAX_CACHE);
          write(this.storage,TRANSLATION_KEY,this.rows);return row;
        }catch{this.failed.add(job.key);return null;}
      })().then(job.resolve).finally(()=>{this.active--;this.pending.delete(job.key);this.drain();});
    }
  }
}
