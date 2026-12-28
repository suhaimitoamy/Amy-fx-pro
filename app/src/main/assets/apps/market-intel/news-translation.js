// Local, display-only translation. The translation never replaces the source text.
export const TRANSLATION_KEY = 'amyfx.news.translation.id.v1';
export const TRANSLATION_PREF_KEY = 'amyfx.news.translation.pref.v1';
const MAX_CACHE=300, MAX_AGE=14*86400000;
const VERSION=1;
const LANGUAGE_PAIR={sourceLanguage:'en',targetLanguage:'id'};
const FINANCIAL=/\b(?:XAU\/?USD|EUR\/?USD|GBP\/?USD|USD\/?JPY|CPI|FOMC|NFP|PCE|PPI|GDP|PMI|DXY|JPY|EUR|USD|GBP|AUD|CAD|CHF|FED|Fed|Treasury|SOFR|OPEC|WTI|Brent|S&P\s?500|NASDAQ|Dow Jones)\b|[+−-]?[$€£¥]?\d+(?:[.,:/]\d+)*(?:\s?(?:%|bps?|[KMBT]\b))?/gi;
const MARKER=/__AMYTX\d+__/g;
const read=(storage,key)=>{try{return JSON.parse(storage?.getItem(key)||'null');}catch{return null;}};
const write=(storage,key,value)=>{try{storage?.setItem(key,JSON.stringify(value));}catch{}};
const stableOriginal=item=>String(item?.textOriginal||item?.text||'').trim();
export function translationEligible(item){
  // The live API sometimes omits per-item language. A known requested English
  // edition is sufficient to try EN→ID locally; an explicit different language
  // or unknown Indonesian edition must not be treated as English.
  const en=item?.language==='en'||(!item?.language&&item?.edition==='en-US');
  return item?.source==='biquote'&&en&&stableOriginal(item).length>0&&stableOriginal(item).length<=300;
}
export function protectHeadline(original){
  if(/__AMYTX/i.test(original))return null;
  const values=[];
  const masked=String(original).replace(FINANCIAL,value=>{const marker='__AMYTX'+values.length+'__';values.push({marker,value});return marker;});
  return {masked,values};
}
export function restoreHeadline(protectedText,translated){
  if(!protectedText||typeof translated!=='string')return null;
  let text=translated.trim();
  if(!text||text.length>1200||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text))return null;
  const required=protectedText.values.map(v=>v.marker);
  const actual=text.match(MARKER)||[];
  // Don't silently accept lost, extra, duplicated or reordered market terms/figures.
  if(actual.length!==required.length||actual.some((value,index)=>value!==required[index]))return null;
  if(/\d|__AMYTX/i.test(text.replace(MARKER,'')))return null;
  for(const {marker,value} of protectedText.values)text=text.replace(marker,value);
  return text;
}
export function validateDirectTranslation(original,result){
  if(typeof result!=='string'||!result.trim()||result.length>1200)return null;
  const before=protectHeadline(original),after=protectHeadline(result);
  if(!before||!after||before.values.length!==after.values.length||before.values.some((v,i)=>v.value!==after.values[i].value))return null;
  return result.trim();
}
function directionSet(text,lang) {
  const sets=lang==='en'?[/\b(?:rise|rises|rose|rising|higher|gains?|gained|up|climbs?|climbed|increas(?:e|es|ed|ing))\b/i,/\b(?:fall|falls|fell|falling|lower|loss(?:es)?|down|drops?|dropped|declin(?:e|es|ed|ing))\b/i]:
    [/\b(?:naik|meningkat|kenaikan|menguat|lebih tinggi|melonjak)\b/i,/\b(?:turun|menurun|penurunan|melemah|lebih rendah|merosot)\b/i];
  return sets.reduce((mask,pattern,index)=>mask|(pattern.test(text)?(1<<index):0),0);
}
export function preservesKnownDirection(original,translated) {
  const a=directionSet(original,'en'),b=directionSet(translated,'id');
  // Reject an explicit opposite when only one direction is mentioned; context
  // still requires human verification, and never contributes to signals.
  return !(a===1&&b===2||a===2&&b===1);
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
  function call(op,text,timeoutMs){
    return new Promise((resolve,reject)=>{
      const id='news-'+Date.now().toString(36)+'-'+(++next).toString(36);
      const timeout=setTimeout(()=>{pending.delete(id);reject(Error('Waktu terjemahan habis'));},timeoutMs);
      pending.set(id,{resolve,reject,timeout});
      try{bridge.postMessage(JSON.stringify({id,op,text}));}catch(error){clearTimeout(timeout);pending.delete(id);reject(error);}
    });
  }
  return {engine:'android',available:()=>call('status','',5000),create:()=>call('prepare','',120000),translate:text=>call('translate',text,20000)};
}
function browserClient(scope){
  const T=scope.Translator;
  if(!T||typeof T.availability!=='function'||typeof T.create!=='function')return null;
  let translator=null;
  return {engine:'browser',available:()=>T.availability(LANGUAGE_PAIR),
    create:async()=>{translator=await T.create(LANGUAGE_PAIR);return 'available';},
    translate:async text=>{
      if(!translator)throw Error('Terjemahan belum diaktifkan');
      if(typeof translator.measureInputUsage==='function'&&Number.isFinite(translator.inputQuota)&&await translator.measureInputUsage(text)>translator.inputQuota)throw Error('Judul terlalu panjang');
      return translator.translate(text);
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
  setPreference(patch){this.preference={...this.preference,...patch};saveTranslationPreference(this.preference,this.storage);}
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
          const safe=protectHeadline(stableOriginal(job.item));if(!safe)return null;
          const original=stableOriginal(job.item);
          let result=restoreHeadline(safe,await this.client.translate(safe.masked));
          // Some models modify placeholder punctuation. One local fallback is
          // allowed only if every protected term/number still matches exactly.
          if(!result&&safe.values.length&&!this.preference.original){
            result=validateDirectTranslation(original,await this.client.translate(original));
          }
          if(!result||result===original||!preservesKnownDirection(original,result)||this.preference.original){this.failed.add(job.key);return null;}
          const row={key:job.key,text:result,engine:this.client.engine,at:this.clock()};
          this.rows=[row,...this.rows.filter(r=>r.key!==job.key&&row.at-r.at<MAX_AGE)].slice(0,MAX_CACHE);
          write(this.storage,TRANSLATION_KEY,this.rows);return row;
        }catch{this.failed.add(job.key);return null;}
      })().then(job.resolve).finally(()=>{this.active--;this.pending.delete(job.key);this.drain();});
    }
  }
}
