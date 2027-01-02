const MODEL='@cf/aisingapore/gemma-sea-lion-v4-27b-it';
const POLICY='amy-news-v2';
const ALLOWED_ORIGINS=new Set(['https://suhaimitoamy.github.io','https://appassets.androidplatform.net']);
const SOURCES=new Set(['biquote','SM_News_24h']);
const MAX_BATCH=5,MAX_TEXT=300,MAX_TOTAL=1000,MAX_BODY=16384;
const SM_SOURCE='SM_News_24h';
const SM_LINK='https://t.me/SM_News_24h';
const SM_WEB_BASES=['https://telegram.me/s','https://t.me/s'];
const SM_MAX_TEXT=950;
const SM_NEW_TX_PER_REQ=8;
const SM_CACHE_TTL_MS=60000;
const FEED_TIMEOUT_MS=9500;
const FEEDS=[
  'https://biquote.io/api/news/market?symbol=XAUUSD&language=en&country=US&maxResults=50',
  'https://biquote.io/api/news/market?language=en&country=US&maxResults=50',
];
const NUM_RX=/[+−-]?\s?[$€£¥]?[+−-]?\d+(?:[.,:/]\d+)*(?:\s?(?:%|bps?\b|basis points?\b|percentage points?\b|percent\b|[KMBT]\b|million\b|billion\b|trillion\b))?/gi;
const EN_HINT_RX=/\b(?:the|and|are|has|have|is|was|were|will|would|could|may|might|said|says|with|from|for|to|on|in|not|no|after|before|while|of|over|by|reports?|rises?|falls?|cuts?|raises?|prices?|crude|natural gas|gasoline|forecast|revised|vs|less|more|hawkish|dovish|core CPI|temporarily|halts?|halted|flows?|strikes?|yields?|edges?|higher|lower|via|tariffs?|imports?|exports?|holds?|reserves?|traders?|fears?|breaches?|confirmed|announces?|plans?|warns?|calls?|surges?|amid|new|won['’]t|don['’]t|doesn['’]t|didn['’]t|can['’]t|isn['’]t|aren['’]t|previously|current|result|expected|latest|important|alert|house|senate|democrats|republicans|panel|rule|minutes|session|companies|overall|negative|positive|detect(?:s|ed)?|defenses?|missiles?|threats?|statements?|facilit(?:y|ies)|nuclear|plants?|petrochemical|infrastructure|ports?|terminals?|assessments?|security|ministers?|chiefs?|launch(?:es|ed)?|targets?|continues?)\b/gi;
const ID_HINT_RX=/\b(?:yang|dan|atau|dengan|untuk|dari|pada|dalam|oleh|ke|di|akan|telah|sudah|tidak|bukan|belum|menjadi|karena|setelah|sebelum|ketika|menurut|naik|turun|harga|minyak|emas|pasar|dolar|negara|pemerintah|mungkin|prakiraan|revisi|bensin|dibanding|dibandingkan|inti|serangan|menghentikan|dihentikan|terhenti|aliran|melalui|sementara|imbal hasil|tipis|tertahan|kembali|impor|ekspor|meningkat|menurun|melemah|menguat|melanjutkan|cadangan)\b/gi;
const SM_HIGH_RX=/\b(?:fomc|powell|cpi|core cpi|nfp|nonfarm|payroll|pce|ppi|interest rate|rate cut|rate hike|war|perang|invasion|attack|attacks|strike|strikes|airstrike|missile|missiles|drone|bombing|explosion|nuclear|escalation|retaliation|ceasefire|peace talks|peace deal|sanctions|embargo|tariff|tariffs|trade war|recession|gdp|shutdown|debt ceiling|bank collapse|financial crisis|default|downgrade)\b/i;
const SM_RELEVANT_RX=/\b(?:gold|bullion|xau|xauusd|fed|federal reserve|fomc|powell|cpi|inflation|ppi|pce|nfp|payroll|jobless|unemployment|gdp|recession|interest rate|rate cut|rate hike|dovish|hawkish|yield|treasury|bond|dollar|usd|dxy|central bank|ecb|boe|boj|pboc|pmi|ism|retail sales|debt ceiling|shutdown|downgrade|default|bank|crisis|safe haven|brics|war|conflict|military|invasion|attack|strike|missile|drone|nuclear|ceasefire|sanctions|embargo|tariff|trade war|geopolitical|iran|israel|tehran|irgc|hormuz|red sea|trump|white house|pentagon|russia|ukraine|china|taiwan|middle east|oil|crude|brent|wti|opec|gas|copper|silver)\b/i;
const SYSTEM_PROMPT=[
  'Translate the English financial news text into natural, accurate Bahasa Indonesia.',
  'Output ONLY the translated text. No quotes added, no explanations, no markdown.',
  'Rules:',
  '- Keep placeholders like __NUM0__, __NUM1__ verbatim and in their exact positions (do not modify, translate, or drop them).',
  '- Keep tickers/terms unchanged: XAU/USD, EUR/USD, WTI, Brent, CPI, Core CPI, PCE, NFP, GDP, PMI, FOMC, Fed, Treasury, OPEC, DXY, S&P 500, Nasdaq, US30, USNAS100, US100, US500, USMCA, hawkish, dovish.',
  '- Exact stance: less hawkish=kurang hawkish, more hawkish=lebih hawkish, less dovish=kurang dovish, more dovish=lebih dovish.',
  '- Keep comparisons literal: vs=dibandingkan or vs (never dari). Keep negation exact (not/no/never/without/failed to = tidak/bukan/tanpa/belum/gagal).',
  '- Terms: crude oil=minyak mentah, oil=minyak, natural gas=gas alam, gasoline=bensin, gold=emas, Treasury yields=imbal hasil Treasury, Fed minutes=risalah Fed, forecast=prakiraan, revised=direvisi, unchanged=tidak berubah, halts=menghentikan, halted=dihentikan, edges higher=naik tipis, edges lower=turun tipis, cut=memangkas, strikes=menyerang, US=AS, UK=Inggris, China=Tiongkok, Germany=Jerman, Russia=Rusia, Ukraine=Ukraina, imports=impor, exports=ekspor, via=melalui, tariff=tarif, White House=Gedung Putih.',
  '- Preserve direction (rise/fall/steady), negation, and actor vs target exactly.'
].join('\n');
let cachePauseUntil=0,quotaPauseUntil=0;
let smMemCache={at:0,posts:[]};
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
function decodeEntities(str){
  return String(str||'')
    .replace(/&#x([0-9a-f]+);/gi,(_,hex)=>{const c=Number.parseInt(hex,16);return Number.isFinite(c)&&c<=0x10ffff?String.fromCodePoint(c):_;})
    .replace(/&#(\d+);/g,(_,dec)=>{const c=Number.parseInt(dec,10);return Number.isFinite(c)&&c<=0x10ffff?String.fromCodePoint(c):_;})
    .replace(/&amp;/gi,'&').replace(/&lt;/gi,'<').replace(/&gt;/gi,'>').replace(/&quot;/gi,'"').replace(/&apos;/gi,"'").replace(/&nbsp;/gi,' ');
}
function sanitizeSmText(raw){
  return decodeEntities(raw)
    .replace(/\r\n?/g,'\n').replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]+>/g,'').replace(/[\u200b-\u200d\ufeff]/g,'')
    .replace(/https?:\/\/(?:t\.me|telegram\.me|telegram\.dog)\/\S+/gi,'')
    .replace(/Please open Telegram to view this post|VIEW IN TELEGRAM|Buka Telegram untuk melihat postingan ini|LIHAT DI TELEGRAM/gi,'')
    .replace(/@?SM[\s_-]*News[\s_-]*(?:24h?|24[\s_-]*jam)?/gi,'')
    .replace(/Follow\s+For\s+Real-Time\s+Company\s+Profit\s+Reports!?|Ikuti\s+Untuk\s+Laporan\s+Laba\s+Perusahaan\s+Real-Time!?/gi,'')
    .replace(/^\s*(?:Updates\s+From|Explore\s+Results\s+On|Info\s+Terbaru\s+dari|Telusuri\s+Hasil\s+Pada)\b.*$/gim,'')
    .replace(/^\s*(?:sumber|source)\s*:\s*$/gim,'')
    .replace(/[_\u2014\u2013\-]{5,}/g,'')
    .replace(/(?:[\u{1F300}-\u{1FAFF}\u2600-\u27BF]\s*\d+\s*)+$/gmu,'')
    .replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
}
function extractSmPosts(html){
  const rx=new RegExp(`data-post="${SM_SOURCE}/(\\d+)"`,'g');
  const idx=[];let m;
  while((m=rx.exec(html))!==null)idx.push({id:m[1],index:m.index});
  const map=new Map();
  for(let i=0;i<idx.length;i++){
    const cur=idx[i],end=i+1<idx.length?idx[i+1].index:html.length;
    const chunk=html.slice(cur.index,end);
    const tm=chunk.match(/<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
    if(!tm)continue;
    const clean=sanitizeSmText(tm[1]);
    if(clean.length<20)continue;
    const dt=chunk.match(/datetime="([^"]+)"/i)?.[1]||'';
    if(!dt||!Number.isFinite(Date.parse(dt)))continue;
    const en=(clean.match(EN_HINT_RX)||[]).length;
    const id=(clean.match(ID_HINT_RX)||[]).length;
    const lang=id>0&&en===0?'id':(en>=2&&id===0?'en':'');
    map.set(cur.id,{
      id:cur.id,
      source:SM_SOURCE,
      textOriginal:clean,
      text:clean,
      feedText:'',
      language:lang,
      time:new Date(Date.parse(dt)).toISOString(),
      link:`${SM_LINK}/${cur.id}`,
      impact:SM_HIGH_RX.test(clean)?'high':'medium',
      relevant:SM_RELEVANT_RX.test(clean)
    });
  }
  return [...map.values()].sort((a,b)=>Number(b.id)-Number(a.id));
}
async function fetchSmPosts(){
  const now=Date.now();
  if(smMemCache.posts.length&&now-smMemCache.at<SM_CACHE_TTL_MS)return smMemCache.posts;
  const cache=globalThis.caches?.default;
  const cacheKey=new Request('https://amy-news-admission.invalid/v1/sm-posts');
  if(cache){
    try{
      const hit=await cache.match(cacheKey);
      if(hit){
        const payload=await hit.json();
        if(Array.isArray(payload?.posts)&&payload.posts.length&&now-Number(payload.at||0)<SM_CACHE_TTL_MS){
          smMemCache={at:Number(payload.at),posts:payload.posts};
          return payload.posts;
        }
      }
    }catch{}
  }
  let lastErr;
  for(const base of SM_WEB_BASES){
    try{
      const r=await fetch(`${base}/${SM_SOURCE}?_=${now}`,{
        headers:{Accept:'text/html,application/xhtml+xml','User-Agent':'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 AmyFX/1.0'},
        signal:AbortSignal.timeout(9000)
      });
      if(!r.ok)throw Error(`http_${r.status}`);
      const html=await r.text();
      if(!html.includes(`data-post="${SM_SOURCE}/`))throw Error('no_posts');
      const posts=extractSmPosts(html);
      if(!posts.length)throw Error('empty_posts');
      smMemCache={at:now,posts};
      if(cache){try{await cache.put(cacheKey,new Response(JSON.stringify({at:now,posts}),{headers:{'Content-Type':'application/json','Cache-Control':'public,max-age=60'}}));}catch{}}
      return posts;
    }catch(e){lastErr=e;}
  }
  throw lastErr||Error('source_unavailable');
}
async function runSealLionTranslation(env,source,text,maxTokens=180){
  const clean=normalize(text);
  const key=await digestFor(source,clean);
  let stored;
  try{stored=await env.NEWS_CACHE.get('tx:'+key,'json');}catch{return {translated:null,cached:false,error:'cache_unavailable'};}
  if(stored&&stored.model===MODEL&&stored.policy===POLICY&&typeof stored.translated==='string'&&stored.translated.trim()){
    return {translated:stored.translated,cached:true,error:''};
  }
  if(env.TRANSLATE_ENABLED!=='true')return {translated:null,cached:false,error:'translation_disabled'};
  if(Date.now()<quotaPauseUntil)return {translated:null,cached:false,error:'quota_exhausted'};
  if(Date.now()<cachePauseUntil)return {translated:null,cached:false,error:'cache_unavailable'};
  try{if(await env.NEWS_CACHE.get('quota:'+dayKey())){quotaPauseUntil=tomorrowUTC();return {translated:null,cached:false,error:'quota_exhausted'};}}catch{cachePauseUntil=Date.now()+60000;return {translated:null,cached:false,error:'cache_unavailable'};}
  try{
    const {masked,tokens}=maskNumbers(clean);
    const out=await env.AI.run(MODEL,{
      messages:[{role:'system',content:SYSTEM_PROMPT},{role:'user',content:masked}],
      temperature:0,
      max_tokens:maxTokens
    });
    const raw=typeof out?.response==='string'?out.response:(typeof out?.choices?.[0]?.message?.content==='string'?out.choices[0].message.content:'');
    const cleaned=raw.trim().replace(/^["“”]+|["“”]+$/g,'').replace(/\r\n?/g,'\n').trim();
    const restored=cleaned?restoreNumbers(cleaned,tokens):null;
    const t=typeof restored==='string'?restored.trim():'';
    if(!t||t===clean||/__NUM\d+__/.test(t)||codepoints(t)>1500||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(t)){
      return {translated:null,cached:false,error:'invalid_translation'};
    }
    try{await env.NEWS_CACHE.put('tx:'+key,JSON.stringify({model:MODEL,policy:POLICY,translated:t}),{expirationTtl:604800});}catch{cachePauseUntil=Date.now()+60000;}
    return {translated:t,cached:false,error:''};
  }catch(e){
    const m=String(e?.message||'')+' '+String(e?.code||'');
    if(/3036|daily.free.allocation/i.test(m)){
      quotaPauseUntil=tomorrowUTC();
      try{await env.NEWS_CACHE.put('quota:'+dayKey(),'1',{expirationTtl:86400});}catch{}
      return {translated:null,cached:false,error:'quota_exhausted'};
    }
    return {translated:null,cached:false,error:/3040|capacity|429|rate.limit/i.test(m)?'temporarily_unavailable':'translation_unavailable'};
  }
}
async function handleSmNews(env,limit,origin){
  let posts;
  try{posts=await fetchSmPosts();}
  catch{return json({error:'source_unavailable',source:SM_SOURCE,officialLink:SM_LINK,updated:null,count:0,backend:'cf_worker_sm_unavailable',staleFallback:false,news:[]},503,origin);}
  const sliced=posts.slice(0,limit);
  // Check KV cache first for all posts; limit fresh AI calls per request to protect Free quota & latency.
  const canAi=env.TRANSLATE_ENABLED==='true'&&!!env.AI&&!!env.NEWS_CACHE;
  const cachedMap=new Map();
  const needAi=[];
  for(const p of sliced){
    const orig=normalize(p.textOriginal);
    if(p.language!=='en'||codepoints(orig)>SM_MAX_TEXT)continue;
    const key=await digestFor(SM_SOURCE,orig);
    try{
      const hit=await env.NEWS_CACHE.get('tx:'+key,'json');
      if(hit&&hit.model===MODEL&&hit.policy===POLICY&&typeof hit.translated==='string'&&hit.translated.trim()){
        cachedMap.set(p.id,hit.translated.trim());
        continue;
      }
    }catch{}
    if(canAi&&needAi.length<SM_NEW_TX_PER_REQ)needAi.push(p);
  }
  const freshMap=new Map();
  for(let i=0;i<needAi.length;i+=2){
    const pair=needAi.slice(i,i+2);
    const done=await Promise.all(pair.map(async p=>{
      const r=await runSealLionTranslation(env,SM_SOURCE,p.textOriginal,Math.min(480,Math.max(180,Math.ceil(codepoints(p.textOriginal)*0.8))));
      return [p.id,r.translated];
    }));
    for(const [id,t] of done)if(t)freshMap.set(id,t);
  }
  const news=sliced.map(p=>{
    const translated=cachedMap.get(p.id)||freshMap.get(p.id)||'';
    return {
      ...p,
      text:translated||p.textOriginal,
      feedText:translated,
      translationEngine:translated?MODEL:''
    };
  });
  return json({
    source:SM_SOURCE,
    officialLink:SM_LINK,
    updated:new Date().toISOString(),
    count:news.length,
    backend:'cf_worker_sm',
    staleFallback:false,
    engine:MODEL,
    news
  },200,origin);
}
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
  const r=await runSealLionTranslation(env,item.source,title,180);
  return result(item.key,r.translated,r.cached,r.error);
}

export default {async fetch(request,env){const url=new URL(request.url),origin=request.headers.get('Origin')||'';if(origin&&!ALLOWED_ORIGINS.has(origin))return bad('origin_not_allowed',403,origin);if(request.method==='OPTIONS')return new Response(null,{status:204,headers:json({},200,origin).headers});
  if(url.pathname==='/'&&request.method==='GET')return json({ok:true,service:'amy-news',engine:MODEL,policy:POLICY,translationEnabled:env.TRANSLATE_ENABLED==='true'&&!!env.AI&&!!env.NEWS_CACHE&&!!env.RATE_LIMITER,smNews:'enabled',batchLimit:MAX_BATCH,maxText:MAX_TEXT,maxTotal:MAX_TOTAL},200,origin);
  if(url.pathname==='/api/news-sm'&&request.method==='GET'){
    const rawLimit=Number.parseInt(String(url.searchParams.get('limit')||'20'),10);
    const limit=Math.max(1,Math.min(Number.isFinite(rawLimit)?rawLimit:20,30));
    if(env.RATE_LIMITER){
      const ip=request.headers.get('CF-Connecting-IP');
      if(ip){try{const lim=await env.RATE_LIMITER.limit({key:ip});if(!lim.success)return bad('rate_limited',429,origin,{'Retry-After':'60'});}catch{}}
    }
    return handleSmNews(env,limit,origin);
  }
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
