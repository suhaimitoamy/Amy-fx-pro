const MODEL='@cf/aisingapore/gemma-sea-lion-v4-27b-it';
const POLICY='amy-news-v2';
const ALLOWED_ORIGINS=new Set(['https://suhaimitoamy.github.io','https://appassets.androidplatform.net']);
const SOURCES=new Set(['biquote','SM_News_24h']);
const MAX_BATCH=5,MAX_TEXT=300,MAX_TOTAL=1000,MAX_BODY=16384;
const SM_LINK='https://t.me/SM_News_24h';
const FEED_TIMEOUT_MS=9500;
const FEEDS=[
  'https://biquote.io/api/news/market?symbol=XAUUSD&language=en&country=US&maxResults=50',
  'https://biquote.io/api/news/market?language=en&country=US&maxResults=50',
];
const NUM_RX=/[+−-]?\s?[$€£¥]?[+−-]?\d+(?:[.,:/]\d+)*(?:\s?(?:%|bps?\b|basis points?\b|percentage points?\b|percent\b|[KMBT]\b|million\b|billion\b|trillion\b))?/gi;
const SYSTEM_PROMPT=[
  'Translate the English financial news headline into natural, accurate Bahasa Indonesia.',
  'Output ONLY the translated headline. No quotes, no explanations, no markdown.',
  'Rules:',
  '- Keep placeholders like __NUM0__, __NUM1__ verbatim and in their exact positions (do not modify, translate, or drop them).',
  '- Keep tickers/terms unchanged: XAU/USD, EUR/USD, WTI, Brent, CPI, Core CPI, PCE, NFP, GDP, PMI, FOMC, Fed, Treasury, OPEC, DXY, S&P 500, Nasdaq, hawkish, dovish.',
  '- Exact stance: less hawkish=kurang hawkish, more hawkish=lebih hawkish, less dovish=kurang dovish, more dovish=lebih dovish.',
  '- Keep comparisons literal: vs=dibandingkan or vs (never dari). Keep negation exact (not/no/never/without/failed to = tidak/bukan/tanpa/belum/gagal).',
  '- Terms: crude oil=minyak mentah, oil=minyak, natural gas=gas alam, gasoline=bensin, gold=emas, Treasury yields=imbal hasil Treasury, Fed minutes=risalah Fed, forecast=prakiraan, revised=direvisi, unchanged=tidak berubah, halts=menghentikan, halted=dihentikan, edges higher=naik tipis, edges lower=turun tipis, cut=memangkas, strikes=menyerang, US=AS, UK=Inggris, China=Tiongkok, Germany=Jerman, Russia=Rusia, Ukraine=Ukraina, imports=impor, exports=ekspor, via=melalui.'
].join('\n');
let cachePauseUntil=0,quotaPauseUntil=0;
const dayKey=()=>new Date().toISOString().slice(0,10);
const tomorrowUTC=()=>{const d=new Date();d.setUTCHours(24,0,0,0);return d.getTime();};
const codepoints=s=>[...s].length;
const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const result=(key,translated=null,cached=false,error='')=>({key,translated,cached,engine:MODEL,error});
function maskNumbers(text){
  const tokens=[];
  const masked=text.replace(NUM_RX,m=>{
    const leading=m.match(/^\s*/)[0];
    const val=m.slice(leading.length);
    const i=tokens.length;
    tokens.push(val);
    return `${leading}__NUM${i}__`;
  });
  return {masked,tokens};
}
function restoreNumbers(text,tokens){
  if(!tokens.length)return text;
  for(let i=0;i<tokens.length;i++){
    if(text.split(`__NUM${i}__`).length!==2)return null;
  }
  return text.replace(/__NUM(\d+)__/g,(_,i)=>{
    const idx=Number(i);
    return idx>=0&&idx<tokens.length?tokens[idx]:_;
  });
}
function json(data,status=200,origin='',extra={}){const h=new Headers({'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Vary':'Origin',...extra});if(ALLOWED_ORIGINS.has(origin))h.set('Access-Control-Allow-Origin',origin);h.set('Access-Control-Allow-Methods','GET, POST, OPTIONS');h.set('Access-Control-Allow-Headers','Content-Type');h.set('Access-Control-Max-Age','600');return new Response(JSON.stringify(data),{status,headers:h});}
const bad=(error,status,origin,extra)=>json({ok:false,error},status,origin,extra);
async function boundedJSON(request){const cl=request.headers.get('content-length');if(cl&&(!/^\d+$/.test(cl)||Number(cl)>MAX_BODY))throw Error('body_too_large');if(!request.body)throw Error('invalid_json');const reader=request.body.getReader();let n=0,parts=[];try{for(;;){let {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>MAX_BODY){await reader.cancel();throw Error('body_too_large');}parts.push(value);}}finally{reader.releaseLock();}const all=new Uint8Array(n);let offset=0;for(const p of parts){all.set(p,offset);offset+=p.byteLength;}try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(all));}catch{throw Error('invalid_json');}}
function validBatch(data){if(!isObj(data)||Object.keys(data).length!==1||!Array.isArray(data.items)||data.items.length<1||data.items.length>MAX_BATCH)return false;const keys=new Set();let total=0;for(const x of data.items){if(!isObj(x)||Object.keys(x).length!==3||!Object.hasOwn(x,'key')||!Object.hasOwn(x,'text')||!Object.hasOwn(x,'source')||typeof x.key!=='string'||!x.key.trim()||codepoints(x.key)>240||keys.has(x.key)||typeof x.text!=='string'||!x.text.trim()||codepoints(x.text)>MAX_TEXT||/[\u0000-\u001f\u007f]/.test(x.text)||!SOURCES.has(x.source))return false;total+=codepoints(x.text);keys.add(x.key);}return total<=MAX_TOTAL;}
async function digest(value){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));return [...new Uint8Array(bytes)].map(v=>v.toString(16).padStart(2,'0')).join('');}
const normalize=s=>s.trim().normalize('NFC');
const digestFor=(source,text)=>digest(JSON.stringify([POLICY,MODEL,'en','id',source,normalize(text)]));
// Biquote exact title allowlist for current public feed requests; no arbitrary URLs.
// A client-supplied label cannot grant translation access to a different headline.
async function trustedBiquote(env){
  const cache=globalThis.caches?.default;const key=new Request('https://amy-news-admission.invalid/v1/biquote');
  if(cache){try{const hit=await cache.match(key);if(hit){const x=await hit.json();if(Array.isArray(x.titles)&&Date.now()-x.at<180000)return new Set(x.titles);}}catch{}}
  const pages=await Promise.allSettled(FEEDS.map(async url=>{const r=await fetch(url,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(FEED_TIMEOUT_MS)});if(!r.ok)throw Error('source_unavailable');const rows=await r.json();if(!Array.isArray(rows))throw Error('invalid_feed');return rows;}));
  const now=Date.now();const titles=new Set();for(const p of pages){if(p.status!=='fulfilled')continue;for(const row of p.value.slice(0,50)){const time=Date.parse(row?.publishedDate);if((row.language&&!/^en(?:[-_]|$)/i.test(row.language))||typeof row?.title!=='string'||!Number.isFinite(time)||time>now+60000||time<now-2*86400000||codepoints(row.title)>MAX_TEXT)continue;try{const u=new URL(row.url);if(u.protocol!=='https:'||u.username||u.password)continue;}catch{continue;}const t=normalize(row.title);if(t)titles.add(t);}}
  if(!titles.size)return null;
  if(cache){try{await cache.put(key,new Response(JSON.stringify({titles:[...titles],at:now}),{headers:{'Content-Type':'application/json','Cache-Control':'public,max-age=180'}}));}catch{}}
  return titles;
}
async function one(env,item,trusted){
  if(item.source!=='biquote'||!trusted)return result(item.key,null,false,'source_unavailable');
  const title=normalize(item.text);
  if(!trusted.has(title))return result(item.key,null,false,'not_in_authorized_feed');
  const key=await digestFor(item.source,title);let stored;
  try{stored=await env.NEWS_CACHE.get('tx:'+key,'json');}catch{return result(item.key,null,false,'cache_unavailable');}
  if(stored&&stored.model===MODEL&&stored.policy===POLICY&&typeof stored.translated==='string'&&stored.translated.trim())return result(item.key,stored.translated,true);
  if(env.TRANSLATE_ENABLED!=='true')return result(item.key,null,false,'translation_disabled');
  if(Date.now()<quotaPauseUntil)return result(item.key,null,false,'quota_exhausted');
  if(Date.now()<cachePauseUntil)return result(item.key,null,false,'cache_unavailable');
  try{if(await env.NEWS_CACHE.get('quota:'+dayKey())){quotaPauseUntil=tomorrowUTC();return result(item.key,null,false,'quota_exhausted');}}catch{cachePauseUntil=Date.now()+60000;return result(item.key,null,false,'cache_unavailable');}
  if(Date.now()<quotaPauseUntil)return result(item.key,null,false,'quota_exhausted');
  if(Date.now()<cachePauseUntil)return result(item.key,null,false,'cache_unavailable');
  try{
    const {masked,tokens}=maskNumbers(title);
    const out=await env.AI.run(MODEL,{
      messages:[
        {role:'system',content:SYSTEM_PROMPT},
        {role:'user',content:masked}
      ],
      temperature:0,
      max_tokens:180
    });
    const raw=typeof out?.response==='string'?out.response:(typeof out?.choices?.[0]?.message?.content==='string'?out.choices[0].message.content:'');
    const cleaned=raw.trim().replace(/^["“”]+|["“”]+$/g,'').replace(/[\r\n]+/g,' ').trim();
    const restored=cleaned?restoreNumbers(cleaned,tokens):null;
    const t=typeof restored==='string'?restored.trim():'';
    if(!t||t===title||/__NUM\d+__/.test(t)||codepoints(t)>1200||/[\u0000-\u001f\u007f]/.test(t))return result(item.key,null,false,'invalid_translation');
    try{await env.NEWS_CACHE.put('tx:'+key,JSON.stringify({model:MODEL,policy:POLICY,translated:t}),{expirationTtl:604800});}catch{cachePauseUntil=Date.now()+60000;}
    return result(item.key,t,false);
  }catch(e){
    const m=String(e?.message||'')+' '+String(e?.code||'');
    if(/3036|daily.free.allocation/i.test(m)){
      quotaPauseUntil=tomorrowUTC();
      try{await env.NEWS_CACHE.put('quota:'+dayKey(),'1',{expirationTtl:86400});}catch{}
      return result(item.key,null,false,'quota_exhausted');
    }
    return result(item.key,null,false,/3040|capacity|429|rate.limit/i.test(m)?'temporarily_unavailable':'translation_unavailable');
  }
}

export default {async fetch(request,env){const url=new URL(request.url),origin=request.headers.get('Origin')||'';if(origin&&!ALLOWED_ORIGINS.has(origin))return bad('origin_not_allowed',403,origin);if(request.method==='OPTIONS')return new Response(null,{status:204,headers:json({},200,origin).headers});
  if(url.pathname==='/'&&request.method==='GET')return json({ok:true,service:'amy-news',engine:MODEL,policy:POLICY,translationEnabled:env.TRANSLATE_ENABLED==='true'&&!!env.AI&&!!env.NEWS_CACHE&&!!env.RATE_LIMITER,smNews:'source_unavailable',batchLimit:MAX_BATCH,maxText:MAX_TEXT,maxTotal:MAX_TOTAL},200,origin);
  if(url.pathname==='/api/news-sm'&&request.method==='GET')return json({error:'source_unavailable',source:'SM_News_24h',officialLink:SM_LINK,updated:null,count:0,backend:'cf_worker_sm_unavailable',staleFallback:false,news:[]},503,origin);
  if(url.pathname!=='/api/translate')return bad('not_found',404,origin);
  if(request.method!=='POST')return bad('method_not_allowed',405,origin,{Allow:'POST, OPTIONS'});
  if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')||''))return bad('unsupported_media_type',415,origin);
  let data;try{data=await boundedJSON(request);}catch(e){return bad(e.message,e.message==='body_too_large'?413:400,origin);}
  if(!validBatch(data))return bad('invalid_batch',400,origin);
  if(!env.AI||!env.NEWS_CACHE||!env.RATE_LIMITER||env.TRANSLATE_ENABLED!=='true')return bad('translation_disabled',503,origin);
  const ip=request.headers.get('CF-Connecting-IP');if(!ip)return bad('rate_limit_identity_unavailable',503,origin);
  try{const lim=await env.RATE_LIMITER.limit({key:ip});if(!lim.success)return bad('rate_limited',429,origin,{'Retry-After':'60'});}catch{return bad('rate_limit_unavailable',503,origin);}
  let allowed=null;if(data.items.some(i=>i.source==='biquote'))try{allowed=await trustedBiquote(env);}catch{}
  const unique=new Map();const rows=[];for(let i=0;i<data.items.length;i+=2){const pair=data.items.slice(i,i+2);rows.push(...await Promise.all(pair.map(it=>{const k=JSON.stringify([it.source,normalize(it.text)]);if(!unique.has(k))unique.set(k,one(env,it,allowed));return unique.get(k).then(r=>({...r,key:it.key}));})));}
  return json({ok:true,results:rows},200,origin);
}};
