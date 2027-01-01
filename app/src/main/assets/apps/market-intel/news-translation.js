// Local, display-only translation. The translation never replaces the source text.
export const TRANSLATION_KEY = 'amyfx.news.translation.id.v3';
export const TRANSLATION_PREF_KEY = 'amyfx.news.translation.pref.v1';
export const TRANSLATION_WORKER_URL = 'https://amy-news-translation.suhaimitoamy.workers.dev/api/translate';
export const WORKER_ALLOWED_ORIGINS = ['https://suhaimitoamy.github.io', 'https://appassets.androidplatform.net'];
const WORKER_MAX_BATCH=5, WORKER_MAX_TEXT=300, WORKER_MAX_TOTAL=1000, WORKER_FLUSH_MS=60;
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
const EN_WORDS=/\b(?:the|and|are|has|have|had|is|was|were|will|would|could|said|says|that|this|with|from|into|for|of|to|on|in|not|after|before|while|over|by|against|about|according|reports?|announces?|rejects?|plans?|warns?|calls?|rises?|falls?|surges?|cuts?|raises?|amid|as|at|its|their|he|she|it|we|they|must|no|vs|less|more|hawkish|dovish|core CPI|crude|natural gas|gasoline|forecast|revised|temporarily|halts?|halted|flows?|strikes?|yields?|edges?|higher|lower|via|suspend(?:s|ed)?|resumes?|imports?|exports?|holds?|reserves?|critical|ahead|traders?|weighs?|fears?|breaches?|confirmed)\b/gi;
const ID_WORDS=/\b(?:yang|dan|atau|dengan|untuk|dari|pada|dalam|oleh|ke|di|akan|telah|sudah|tidak|belum|bahwa|karena|setelah|sebelum|ketika|saat|menurut|mengatakan|menyatakan|melaporkan|mengumumkan|menolak|rencana|naik|turun|harga|emas|pasar|dolar|negara|pemerintah|terhadap|meminta|peringatan|memperingatkan|mencapai|mengenai|adalah|ini|itu|terbaru|lebih|jika|kemudian|mereka|kami|kita|bisa|juga|masih|tanpa|minyak|bensin|mungkin|prakiraan|revisi|direvisi|dibanding|dibandingkan|inti|kurang|menjadi|serangan|menghentikan|dihentikan|terhenti|aliran|melalui|sementara|imbal hasil|tipis|tertahan|kembali|impor|ekspor|meningkat|menurun|melemah|menguat|melanjutkan|cadangan|nikel|kobalt|rantai pasok(?:an)?|strategis|penting|menjelang|pedagang|pelaku pasar|mempertimbangkan|risalah|kekhawatiran|pencurian|keamanan|mengonfirmasi|sangat|yakin|waspada|melandai|aplikasi)\b/gi;
// Shared terms can occur in Indonesian financial headlines. Uppercase AS is
// the Indonesian abbreviation of Amerika Serikat, not an English conjunction.
const isSharedTechnicalWord=word=>word==='AS'||/^(?:hawkish|dovish|core CPI|vs|traders?|yields?|via)$/i.test(word);
const strongEnglishWords=text=>(String(text||'').match(EN_WORDS)||[]).filter(word=>!isSharedTechnicalWord(word));
const englishCoreComparison=text=>/\bcore CPI\b/i.test(text)&&/\bvs\b/i.test(text)&&/\d/.test(text);
function smLanguage(text){
  const value=String(text||'');
  const english=strongEnglishWords(value),id=(value.match(ID_WORDS)||[]).length;
  if((english.length>=2||englishCoreComparison(value))&&id===0)return 'en';
  if(id>0&&english.length===0)return 'id';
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
  const enCount=strongEnglishWords(original).length;
  if((idCount&&enCount)||(declared==='id'&&enCount)||(declared==='en'&&idCount))return 'und';
  return declared==='en'&&!enCount?'und':(declared||'und');
}
export function translationEligible(item){
  const original=stableOriginal(item);
  if(isSmNews(item)){
    // SM messages do not consistently carry language metadata. Do not translate
    // known Indonesian, ambiguous or mixed-language originals as English.
    const en=(!item.language||item.language==='en')&&originalNewsLanguage(item)==='en';
    return en&&original.length>0&&original.length<=1000;
  }
  const lang=originalNewsLanguage(item);
  // Existing English-edition fallback is limited to originals without
  // Indonesian markers. Strong English from an Indonesian edition may use
  // the same opt-in local translator, never a remote translation service.
  const en=lang==='en'||(lang==='und'&&!item?.language&&item?.edition==='en-US'&&!(original.match(ID_WORDS)||[]).length&&strongEnglishWords(original).length>0);
  return item?.source==='biquote'&&en&&original.length>0&&original.length<=300;
}
export function feedTranslation(item){
  if(!isSmNews(item)||!translationEligible(item))return null;
  const original=stableOriginal(item),candidate=String(item.feedText||'').trim();
  if(!candidate||candidate===original)return null;
  const text=validateDirectTranslation(original,candidate);
  return text&&smLanguage(text)==='id'?{text,engine:'feed'}:null;
}
const cleanResult=text=>typeof text==='string'&&text.trim()&&text.length<=1200&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text)?text.trim():null;
const SEMANTICS={
  en:[
    ['up',/\b(?:rise|rises|rose|rising|higher|gains?|gained|up|climbs?|climbed|jumps?|jumped|increas(?:e|es|ed|ing)|strengthen(?:s|ed|ing)?|surge[sd]?)\b/gi],
    ['down',/\b(?:fall|falls|fell|falling|lower|loss(?:es)?|down|drops?|dropped|declin(?:e|es|ed|ing)|weaken(?:s|ed|ing)?|slump[sed]*|decreas(?:e|es|ed|ing))\b/gi],
    ['neg',/\b(?:not|no|never|without|neither|nor|cannot|can’t|can't|don't|doesn't|didn't|won't|isn't|aren't|wasn't|weren't|hasn't|haven't|wouldn't|couldn't|shouldn't|fails? to|failed to|unjustified)\b/gi],
    ['flat',/\b(?:unchanged|steady|flat|stable)\b/gi],
    ['possible',/\b(?:may|might|could|possibly|potentially)\b/gi],
    ['cut',/\b(?:cut|cuts|cutting|lowering)\b/gi],
    ['forecast',/\b(?:forecast|expected|estimate[sd]?)\b/gi],
    ['revised',/\b(?:revised|revision)\b/gi],
    ['compare',/\b(?:vs|versus|compared to|than)\b/gi]
  ],
  id:[
    ['up',/\b(?:naik|meningkat|meningkatkan|ditingkatkan|kenaikan|menguat|penguatan|lebih tinggi|melonjak|bertambah|peningkatan)\b/gi],
    ['down',/\b(?:turun|menurun|penurunan|melemah|pelemahan|lebih rendah|merosot|berkurang|jatuh|anjlok)\b/gi],
    ['neg',/\b(?:tidak|tak|bukan|tanpa|belum|gagal)\b/gi],
    ['flat',/\b(?:tidak berubah|tetap stabil|stabil|datar|tetap(?!\s+terinformasi))\b/gi],
    ['possible',/\b(?:mungkin|berpotensi)\b/gi],
    ['cut',/\b(?:memangkas|pemangkasan|pangkas)\b/gi],
    ['forecast',/\b(?:prakiraan|perkiraan|diperkirakan|estimasi)\b/gi],
    ['revised',/\b(?:revisi|direvisi)\b/gi],
    ['compare',/\b(?:vs|dibandingkan|dibanding|daripada|(?<=lebih\s+(?:tinggi|rendah|besar|kecil|cepat|lambat|banyak|sedikit)\s)dari)\b/gi]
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
  [/\btemporarily\b/i,/\bsementara\b/i],
  [/\b(?:halts?|halted)\b/i,/\b(?:menghentikan|dihentikan|terhenti|berhenti)\b/i],
  [/\b(?:gas flows?)\b/i,/\baliran gas\b/i],
  [/\bvia\b/i,/\bmelalui\b/i],
  [/\b(?:China|Chinese)\b/i,/\b(?:Tiongkok|Cina)\b/i],
  [/\b(?:Germany|German)\b/i,/\bJerman\b/i],
  [/\b(?:imports?)\b/i,/\bimpor\b/i],
  [/\b(?:exports?)\b/i,/\bekspor\b/i],
  [/\b(?:AI|artificial intelligence)\b/i,/\b(?:AI|kecerdasan buatan|kecerdasan artifisial)\b/i],
  [/\btreasury yields?\b/i,/\bimbal hasil\b/i],
  [/\b(?:Russia|Russian)\b/i,/\bRusia\b/i],
  [/\bUkraine\b/i,/\bUkraina\b/i],
  [/\bCuba\b/i,/\bKuba\b/i],
  [/\bnickel\b/i,/\bnikel\b/i],
  [/\bcobalt\b/i,/\bkobalt\b/i],
  [/\bsupply chain\b/i,/\brantai pasok(?:an)?\b/i],
  [/\bFed minutes\b/i,/\brisalah\b/i],
  [/\bGoogle Gemini\b/i,/\bGoogle Gemini\b/i],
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
  if(/\btreasury yields?\b/i.test(original))text=text.replace(/\b(?:yields? Treasury|Treasury yields?)\b/gi,'imbal hasil Treasury');
  if(/\bvia\b/i.test(original))text=text.replace(/\bvia\b/gi,'melalui');
  if(/\bedges? higher\b/i.test(original))text=text.replace(/\bbergerak lebih tinggi\b/gi,'naik tipis');
  if(/\bI feel strongly that\b/i.test(original))text=text.replace(/\bmerasa kuat bahwa\b/gi,'sangat yakin bahwa');
  if(/\bcrude oil\b|\b(?:WTI|Brent) crude\b/i.test(original))text=text.replace(/\bminyak kasar\b/gi,'minyak mentah');
  if(/\boil\b|\b(?:WTI|Brent) crude\b/i.test(original)&&!/\bcooking oil\b/i.test(original)&&/\bminyak goreng\b/i.test(text))return null;
  if(GLOSSARY.some(([source,target])=>source.test(original)&&!target.test(text)))return null;
  return text;
}
const SUBJECTS={
  en:[
    ['us',/\b(?:US|U\.S\.?)(?=\W|$)/g],['us',/\bUnited States(?: of America)?\b/gi],
    ['uk',/\b(?:UK|U\.K\.?)(?=\W|$)/g],['uk',/\b(?:United Kingdom|Britain|British)\b/gi],
    ['china',/\b(?:China|Chinese)\b/gi],['germany',/\b(?:Germany|German)\b/gi],
    ['us-import',/\b(?:US|U\.S\.|United States)\s+imports?\b/gi],['us-export',/\b(?:US|U\.S\.|United States)\s+exports?\b/gi],
    ['import',/\bimports?\b/gi],['export',/\bexports?\b/gi],['via',/\bvia\b/gi],['origin',/\bfrom\b/gi],
    ['ai',/\b(?:AI|artificial intelligence)\b/gi],['google-gemini',/\bGoogle Gemini\b/gi],
    ['russia',/\b(?:Russia|Russian)\b/gi],['ukraine',/\bUkraine\b/gi],['cuba',/\bCuba\b/gi],
    ['halt',/\b(?:halts?|halted)\b/gi],['gasflow',/\bgas flows?\b/gi],
    ['wti',/\bWTI(?: crude(?: oil)?)?\b/gi],['brent',/\bBrent(?: crude(?: oil)?)?\b/gi],
    ['gas',/\bnatural gas\b/gi],['gasoline',/\bgasoline\b/gi],['gold',/\bgold\b/gi],['oil',/\b(?:crude oil|oil prices?|oil)\b/gi],
    ['core-cpi',/\bcore CPI\b/gi],['cpi',/\bCPI\b/gi],
    ['less-hawkish',/\bless hawkish\b/gi],['more-hawkish',/\bmore hawkish\b/gi],
    ['less-dovish',/\bless dovish\b/gi],['more-dovish',/\bmore dovish\b/gi]
  ],
  id:[
    ['us',/\bAS\b/g],['us',/\bAmerika Serikat\b/gi],
    ['uk',/\b(?:Inggris|Britania Raya|Kerajaan Bersatu)\b/gi],
    ['china',/\b(?:Tiongkok|Cina)\b/gi],['germany',/\bJerman\b/gi],
    ['us-import',/\bimpor\s+(?:AS|Amerika Serikat)\b/gi],['us-export',/\bekspor\s+(?:AS|Amerika Serikat)\b/gi],
    ['import',/\bimpor\b/gi],['export',/\bekspor\b/gi],['via',/\bmelalui\b/gi],['origin',/\bdari\b/gi],
    ['ai',/\b(?:AI|kecerdasan buatan|kecerdasan artifisial)\b/gi],['google-gemini',/\bGoogle Gemini\b/gi],
    ['russia',/\bRusia\b/gi],['ukraine',/\bUkraina\b/gi],['cuba',/\bKuba\b/gi],
    ['halt',/\b(?:menghentikan|dihentikan|terhenti|berhenti)\b/gi],['gasflow',/\baliran gas\b/gi],
    ['wti',/\b(?:minyak mentah WTI|WTI(?: minyak mentah)?)\b/gi],['brent',/\b(?:minyak mentah Brent|Brent(?: minyak mentah)?)\b/gi],
    ['gas',/\bgas alam\b/gi],['gasoline',/\bbensin\b/gi],['gold',/\bemas\b/gi],['oil',/\b(?:harga minyak(?: mentah)?|minyak mentah|minyak)\b/gi],
    ['core-cpi',/\b(?:Core CPI|CPI inti)\b/gi],['cpi',/\bCPI\b/gi],
    ['less-hawkish',/\bkurang hawkish\b/gi],['more-hawkish',/\blebih hawkish\b/gi],
    ['less-dovish',/\bkurang dovish\b/gi],['more-dovish',/\blebih dovish\b/gi]
  ]
};
// Preserve the roles of named countries in strike headlines. "Russian strike"
// means the country is the actor; "strike against Russia" means the target.
// Match the whole equivalent phrase before matching its individual country name.
const strikeCountries=[
  ['russia','(?:Russia|Russian)','Rusia'],['ukraine','(?:Ukraine|Ukrainian)','Ukraina'],
  ['cuba','(?:Cuba|Cuban)','Kuba'],['china','(?:China|Chinese)','(?:Tiongkok|Cina)'],
  ['germany','(?:Germany|German)','Jerman'],
  ['us','(?:US|U[.]S[.]?|United States(?: of America)?)','(?:AS|Amerika Serikat)'],
  ['uk','(?:UK|U[.]K[.]?|United Kingdom|Britain|British)','(?:Inggris|Britania Raya|Kerajaan Bersatu)']
];
const strikeRolePatterns=lang=>strikeCountries.flatMap(([kind,en,id])=>lang==='en'?[
  ['strike-actor:'+kind,new RegExp('\\b'+en+"(?:['’]s)?\\s+(?:strikes?|struck|striking)\\b",'gi')],
  ['strike-target:'+kind,new RegExp('\\b(?:on|against|at|targeting)\\s+'+en+'(?=\\W|$)','gi')],
  ['strike-agent:'+kind,new RegExp('\\bby\\s+'+en+'(?=\\W|$)','gi')]
]:[
  ['strike-actor:'+kind,new RegExp('\\b(?:serangan(?:\\s+(?:oleh|dari|yang dilakukan))?\\s+'+id+'|'+id+'\\s+(?:menyerang|melancarkan serangan))\\b','gi')],
  ['strike-target:'+kind,new RegExp('\\b(?:terhadap|ke arah|ke|atas|yang menargetkan|menargetkan)\\s+'+id+'\\b','gi')],
  ['strike-agent:'+kind,new RegExp('\\boleh\\s+'+id+'\\b','gi')]
]);
export function preservesSubjects(original,translated){
  // Preserve relations, not merely independent lists of subjects and amounts.
  // Numbers remain attached to the matching direction/subject in the ordered signature.
  // A different valid sentence arrangement that cannot be established safely keeps the original.
  const route=/\bgas flows?\b/i.test(original)&&/\b(?:via|from)\b/i.test(original);
  const strike=/\b(?:strike|strikes|struck|striking)\b/i.test(original);
  const patterns=lang=>[...(strike?strikeRolePatterns(lang):[]),...SUBJECTS[lang].filter(([kind])=>(kind!=='via'||route||/\bvia\b/i.test(original))&&(kind!=='origin'||route)),...SEMANTICS[lang].filter(([kind])=>['up','down','neg','flat'].includes(kind)),['amount',/[+−-]?\s?[$€£¥]?[+−-]?\d+(?:[.,:/]\d+)*(?:\s?(?:%|bps?\b|basis points?\b|percentage points?\b|percent\b|[KMBT]\b|million\b|billion\b|trillion\b))?/gi]];
  const a=semanticSignature(original,'en',patterns('en')),b=semanticSignature(translated,'id',patterns('id'));
  return a.length===b.length&&a.every((kind,i)=>kind===b[i]);
}
function financialTokensMatch(before,after){
  if(before.length!==after.length)return false;
  const same=(a,b)=>a===b||(!/\d/.test(a)&&a.toLowerCase()===b.toLowerCase());
  for(let i=0;i<before.length;i++){
    if(same(before[i].value,after[i].value))continue;
    // Allow natural English->Indonesian tenor swap only: "10-Year Treasury" <-> "Treasury 10 tahun".
    if(i+1<before.length&&/^\d+$/.test(before[i].value)&&before[i+1].value.toLowerCase()==='treasury'&&same(before[i].value,after[i+1].value)&&same(before[i+1].value,after[i].value)){
      i++;continue;
    }
    return false;
  }
  return true;
}
export function validateDirectTranslation(original,result){
  const text=polishFinancialTranslation(original,result);if(!text)return null;
  const before=financialParts(original),after=financialParts(text);
  // Casing alone does not change a named marker, but every numeric token remains exact.
  if(!financialTokensMatch(before,after))return null;
  const idCount=(text.match(ID_WORDS)||[]).length;
  const enCount=strongEnglishWords(text).length;
  if(!idCount||enCount>idCount)return null;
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
export async function translateFinancialHeadline(original,translate,{timeout=TITLE_TIMEOUT,onTransientFailure}={}){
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
  }catch{onTransientFailure?.();return null;}finally{clearTimeout(timeoutId);timer.abort();}
}
function cacheKey(item,engine){
  // Use full source identity and original text for exact matching; no hash collisions.
  return JSON.stringify([VERSION,engine,item.source,item.publisher||'',item.link||'',item.time||'',stableOriginal(item)]);
}
function readCache(storage,now){
  const raw=read(storage,TRANSLATION_KEY);
  return Array.isArray(raw)?raw.filter(row=>typeof row?.key==='string'&&typeof row.text==='string'&&['worker','android','browser'].includes(row.engine)&&Number.isFinite(row.at)&&now>=row.at&&now-row.at<MAX_AGE).slice(0,MAX_CACHE):[];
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

const isPureTicker=text=>/^\s*[$€£¥]?[A-Z0-9./_-]+(?:\s*\([A-Z0-9./_-]+\))?\s*[$€£¥]?\s*$/.test(String(text||''));
const nextUtcMidnight=(now)=>{const d=new Date(now);d.setUTCHours(24,0,0,0);return d.getTime();};
export function createWorkerTranslationClient({scope=globalThis,url=TRANSLATION_WORKER_URL,fetcher=scope?.fetch,clock=Date.now,allowAnyOrigin=false}={}){
  if(typeof fetcher!=='function')return null;
  const origin=scope?.location?.origin||'';
  if(!allowAnyOrigin&&!WORKER_ALLOWED_ORIGINS.includes(origin))return null;
  let queue=[],timer=null,pausedUntil=0,seq=0;
  const callFetch=(...args)=>fetcher.call(scope,...args);
  async function flush(){
    timer=null;
    if(!queue.length)return;
    const now=clock();
    if(now<pausedUntil){
      const stale=queue;queue=[];
      stale.forEach(entry=>entry.resolve({translated:null,cached:false,error:'paused',transient:true}));
      return;
    }
    const batch=[];let total=0;
    while(queue.length&&batch.length<WORKER_MAX_BATCH){
      const next=queue[0],len=[...next.text].length;
      if(batch.length>0&&total+len>WORKER_MAX_TOTAL)break;
      queue.shift();batch.push(next);total+=len;
    }
    if(queue.length)schedule();
    try{
      const response=await callFetch(url,{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({items:batch.map(entry=>({key:entry.id,text:entry.text,source:'biquote'}))}),
        signal:typeof AbortSignal?.timeout==='function'?AbortSignal.timeout(15000):undefined
      });
      if(response.status===429){
        pausedUntil=clock()+60000;
        batch.forEach(entry=>entry.resolve({translated:null,cached:false,error:'rate_limited',transient:true}));
        return;
      }
      if(!response.ok){
        pausedUntil=clock()+30000;
        batch.forEach(entry=>entry.resolve({translated:null,cached:false,error:'http_'+response.status,transient:true}));
        return;
      }
      const data=await response.json();
      const map=new Map((Array.isArray(data?.results)?data.results:[]).map(row=>[row?.key,row]));
      for(const entry of batch){
        const row=map.get(entry.id);
        if(!row){entry.resolve({translated:null,cached:false,error:'missing_result',transient:true});continue;}
        const err=String(row.error||'');
        if(err==='quota_exhausted')pausedUntil=nextUtcMidnight(clock());
        else if(err==='temporarily_unavailable'||err==='cache_unavailable')pausedUntil=clock()+30000;
        const translated=typeof row.translated==='string'&&row.translated.trim()?row.translated.trim():null;
        const transient=['temporarily_unavailable','cache_unavailable','source_unavailable','rate_limited','quota_exhausted'].includes(err);
        entry.resolve({translated,cached:row.cached===true,error:err,transient});
      }
    }catch{
      pausedUntil=clock()+30000;
      batch.forEach(entry=>entry.resolve({translated:null,cached:false,error:'network_error',transient:true}));
    }
  }
  function schedule(){
    if(timer)return;
    timer=setTimeout(()=>{flush();},WORKER_FLUSH_MS);
  }
  return {
    engine:'worker',
    translate(text){
      const clean=String(text||'').trim();
      if(!clean||[...clean].length>WORKER_MAX_TEXT||/[\u0000-\u001f\u007f]/.test(clean)||isPureTicker(clean)){
        return Promise.resolve({translated:null,cached:false,error:'ineligible',transient:false});
      }
      if(clock()<pausedUntil){
        return Promise.resolve({translated:null,cached:false,error:'paused',transient:true});
      }
      return new Promise(resolve=>{
        queue.push({id:'w-'+(++seq),text:clean,resolve});
        if(queue.length>=WORKER_MAX_BATCH){if(timer){clearTimeout(timer);timer=null;}flush();}
        else schedule();
      });
    }
  };
}

export class LocalNewsTranslator {
  constructor({scope=globalThis,storage=scope.localStorage,client=null,worker=undefined,clock=Date.now}={}){
    this.native=client||nativeClient(scope);
    this.client=client||this.native||browserClient(scope);
    this.worker=worker!==undefined?worker:(client?null:createWorkerTranslationClient({scope,clock}));
    this.scope=scope;this.storage=storage;this.clock=clock;this.rows=readCache(storage,clock());
    this.state=this.client?'idle':(this.worker?'ready':'unsupported');this.active=0;this.jobs=[];this.pending=new Map();this.failed=new Map();
    this.preference=translationPreference(storage);
  }
  get hasServerTranslation(){return Boolean(this.worker);}
  setPreference(patch){this.preference={...this.preference,...patch};saveTranslationPreference(this.preference,this.storage);this.syncNativePreference();}
  syncNativePreference(){this.native?.preference?.(this.preference)?.catch(()=>{});}
  async notify(item,title){
    if(!this.native?.notify)return false;
    try{return await this.native.notify({source:item.source,newsId:String(item.id||''),title,original:stableOriginal(item),feed:item.feedText||item.text||'',language:item.language||'',time:item.time||''})==='queued';}
    catch{return false;}
  }
  cached(item){
    if(this.preference.original||!translationEligible(item))return null;
    for(const engine of ['worker','android','browser']){
      const key=cacheKey(item,engine);
      const row=this.rows.find(r=>r.key===key&&this.clock()>=r.at&&this.clock()-r.at<MAX_AGE);
      if(row){
        // Recheck persisted rows with the current policy, including safe corrections to old awkward wording.
        const text=validateDirectTranslation(stableOriginal(item),row.text);
        if(text&&text!==stableOriginal(item))return {...row,text};
      }
    }
    return null;
  }
  async initialize(){
    if(!this.client)return;
    this.syncNativePreference();
    try{
      const availability=await this.client.available();
      if(this.state!=='idle')return;
      if(availability==='unavailable')this.state=this.worker?'ready':'unsupported';
      else if(availability==='available'&&this.preference.enabled&&!this.preference.original){
        // A previous opt-in + model already available allows automatic startup.
        this.state='loading';await this.client.create();this.state='ready';
      }
    }catch{if(this.state!=='ready')this.state='idle';}
  }
  async preferIndonesia(){
    this.setPreference({original:false});
    // Existing consent and downloaded model may be reused. Never start a new download from language selection.
    if(this.preference.enabled&&this.state==='idle')await this.initialize();
    else if(this.client?.engine==='android'&&this.state==='idle'){
      // Explicitly choosing Indonesia can reuse a model already downloaded in a previous app version.
      // Do not prompt or initiate a model download if no local model is available.
      try{
        if(await this.client.available()==='available'&&!this.preference.original&&this.state==='idle'){
          this.setPreference({enabled:true});this.state='loading';await this.client.create();this.state='ready';
        }
      }catch{if(this.state==='loading')this.state='idle';}
    }
    return this.state==='ready'||this.hasServerTranslation;
  }
  async enable(){
    if(!this.client){this.state=this.worker?'ready':'unsupported';return this.hasServerTranslation;}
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
  saveRow(key,text,engine){
    const row={key,text,engine,at:this.clock()};
    this.rows=[row,...this.rows.filter(r=>r.key!==key&&row.at-r.at<MAX_AGE)].slice(0,MAX_CACHE);
    write(this.storage,TRANSLATION_KEY,this.rows);
    return row;
  }
  translateViaWorker(item){
    const key=cacheKey(item,'worker');
    const failed=this.failed.get(key);
    if(failed&&this.clock()<failed.retryAt)return Promise.resolve(null);
    if(this.pending.has(key))return this.pending.get(key);
    const work=(async()=>{
      try{
        if(this.preference.original)return null;
        const original=stableOriginal(item);
        const res=await this.worker.translate(original);
        if(this.preference.original)return null;
        const valid=res?.translated?validateDirectTranslation(original,res.translated):null;
        if(!valid||valid===original){
          const retryAt=res?.transient&&!this.failed.has(key)?this.clock()+60000:Infinity;
          this.failed.set(key,{retryAt,error:res?.error||'invalid_translation'});
          return null;
        }
        this.failed.delete(key);
        return this.saveRow(key,valid,'worker');
      }catch{
        this.failed.set(key,{retryAt:this.clock()+60000,error:'network_error'});
        return null;
      }
    })().finally(()=>{this.pending.delete(key);});
    this.pending.set(key,work);
    return work;
  }
  translateLocal(item){
    if(!this.client||this.state!=='ready'||!this.preference.enabled)return Promise.resolve(null);
    const key=cacheKey(item,this.client.engine);
    const failed=this.failed.get(key);
    if((failed&&this.clock()<failed.retryAt)||this.jobs.length>=30)return Promise.resolve(null);
    if(this.pending.has(key))return this.pending.get(key);
    const work=new Promise(resolve=>this.jobs.push({key,item,resolve}));
    this.pending.set(key,work);this.drain();
    return work;
  }
  translate(item){
    const cached=this.cached(item);if(cached)return Promise.resolve(cached);
    if(!translationEligible(item)||this.preference.original)return Promise.resolve(null);
    // Only Biquote headlines use the Cloudflare Worker; SM News stays strictly local.
    if(this.worker&&item?.source==='biquote'){
      return this.translateViaWorker(item).then(row=>row||this.translateLocal(item));
    }
    return this.translateLocal(item);
  }
  drain(){
    while(this.active<2&&this.jobs.length){
      const job=this.jobs.shift();this.active++;
      (async()=>{
        try{
          if(this.preference.original)return null;
          const original=stableOriginal(job.item);
          let transient=false;
          const result=await translateFinancialHeadline(original,(text,signal,remaining)=>this.client.translate(text,signal,remaining),{onTransientFailure:()=>{transient=true;}});
          if(this.preference.original)return null;
          if(!result){
            // Retry one temporary SDK/timeout failure after a minute; never retry a rejected translation automatically.
            this.failed.set(job.key,{retryAt:transient&&!this.failed.has(job.key)?this.clock()+60000:Infinity});
            return null;
          }
          this.failed.delete(job.key);
          return this.saveRow(job.key,result,this.client.engine);
        }catch{this.failed.set(job.key,{retryAt:Infinity});return null;}
      })().then(job.resolve).finally(()=>{this.active--;this.pending.delete(job.key);this.drain();});
    }
  }
}
