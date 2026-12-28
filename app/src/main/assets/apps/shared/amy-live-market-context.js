import {MARKET_SOURCE_ID,BIQUOTE_ORIGIN,validBiquoteQuote} from './biquote-feed.js';
import {closedHour} from './market-time.js';
import {loadLocalMarketContext} from '../mapping/js/ict-workspace/local-market-context.js';

const frames=['H4','H1','M15','M5'];
const sourceId=MARKET_SOURCE_ID;
const wita=ts=>new Intl.DateTimeFormat('id-ID',{timeZone:'Asia/Makassar',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).format(ts)+' WITA';
const marketClosed=now=>closedHour(now/1000,{sundayOpenNY:18});
const validTime=(ts,now,maxAge=90000)=>typeof ts==='number'&&Number.isFinite(ts)&&ts>0&&ts<=now+5000&&now-ts<=maxAge;

export function validPublicTick(t,now=Date.now()){
  return t?.source===sourceId&&t.symbol==='XAU/USD'&&t.event==='price'&&
    Number.isFinite(t.price)&&t.price>0&&validTime(t.timestamp,now)&&!marketClosed(now)
    ?{price:t.price,timestamp:t.timestamp}:null;
}
export function validatePublicContext(ctx,now=Date.now()){
  if(marketClosed(now))return {ok:false,reason:'Pasar emas sedang tutup menurut jadwal sumber.'};
  if(!ctx||ctx.sourceId!==sourceId||ctx.symbol!=='XAU/USD')return {ok:false,reason:'Konteks Biquote belum tersedia.'};
  const d=ctx.liquidityMap?.decision, obs=ctx.liquidityMap?.observation;
  const made=Date.parse(ctx.generatedAt);
  if(!validTime(made,now,300000)||ctx.fresh!==true||ctx.degraded||ctx.staleFallback||
    d?.fresh!==true||!['CONTEXT','OBSERVING'].includes(d.code)||!Number.isFinite(d.expiresAt)||d.expiresAt<=now||
    obs?.fresh!==true||!Number.isFinite(obs.closedEnd)||obs.closedEnd!==d.tf?.M5?.end||d.expiresAt!==(d.tf?.M5?.end+300)*1000||
    !frames.every(tf=>d.tf?.[tf]?.valid===true&&Number.isFinite(d.tf[tf].end)&&d.tf[tf].end>0&&d.tf[tf].end<=now/1000)){
    const invalid=frames.filter(tf=>d?.tf?.[tf]?.valid!==true);
    return {ok:false,reason:invalid.length?'Histori '+invalid.join(', ')+' belum valid.':'Candle tertutup belum cukup segar.'};
  }
  const bias=ctx.liquidityMap.bias, phase=ctx.liquidityMap.phase?.name;
  if(!['BULLISH','BEARISH','NEUTRAL','RANGE'].includes(bias)||typeof phase!=='string'||!phase||!obs||!Array.isArray(obs.areas))
    return {ok:false,reason:'Observasi struktur belum lengkap.'};
  const c=ctx.amy?.chartCandles?.M5?.at(-1);
  const closedAt=Number(c?.close_time)*1000;
  const candleClose=Number(c?.close);
  return {ok:true,context:{bias,phase,narrative:String(ctx.narrative||'').slice(0,700),areas:obs.areas.slice(0,12).filter(z=>['OB','FVG'].includes(z.kind)&&Number.isFinite(z.lo)&&Number.isFinite(z.hi)&&z.lo<=z.hi).map(z=>({kind:z.kind,lo:z.lo,hi:z.hi,status:String(z.status||'').slice(0,30)})),closedAt:d.tf.M5.end*1000,expiresAt:d.expiresAt,close:closedAt===d.tf.M5.end*1000&&validTime(closedAt,now,300000)&&Number.isFinite(candleClose)&&candleClose>0?candleClose:null}};
}
export function formatPublicMarket(result,{priceOnly=false,showAreas=false,now=null}={}){
  const tick=now==null?result.tick:validTime(result.tick?.timestamp,now)&&!marketClosed(now)?result.tick:null;
  const price=tick?'Harga XAU/USD $'+tick.price.toFixed(2)+' · Tick Biquote '+wita(tick.timestamp):'Harga live belum tersedia.';
  if(priceOnly)return price;
  if(now!=null&&result.structure?.ok&&(marketClosed(now)||result.structure.context.expiresAt<=now))return price+'\nArah market belum terverifikasi. Konteks sudah kedaluwarsa.';
  if(!result.structure?.ok)return price+'\nArah market belum terverifikasi. '+(result.structure?.reason||'Konteks belum tersedia.');
  const c=result.structure.context;
  const bias={BULLISH:'Bullish',BEARISH:'Bearish',NEUTRAL:'Netral',RANGE:'Netral / range'}[c.bias];
  const lines=['Struktur: '+bias+' · '+c.phase+' · Candle M5 tertutup '+wita(c.closedAt),price];
  if(!tick&&c.close)lines.push('Close M5 terakhir $'+c.close.toFixed(2)+' (bukan tick live).');
  if(c.narrative)lines.push(c.narrative);
  if(showAreas&&c.areas.length){const z=c.areas[0];lines.push('Area observasi M15: '+z.kind+' '+z.lo+'–'+z.hi+' · '+z.status);}
  return lines.join('\n');
}
function deadline(promise,ms){
  let timer;return Promise.race([promise,new Promise(resolve=>{timer=setTimeout(()=>resolve(null),ms);})]).finally(()=>clearTimeout(timer));
}
export function createPublicMarketReader({readContexts=()=>[],readTick=()=>null,load=loadLocalMarketContext,fetcher=globalThis.fetch,clock=Date.now,timeoutMs=4000,quoteGraceMs=700}={}){
  let contextJob=null,quoteJob=null,lastQuote=null;
  function findContext(extra){
    const now=clock();
    const candidates=[...readContexts(),extra].filter(Boolean).sort((a,b)=>Date.parse(b.generatedAt)-Date.parse(a.generatedAt));
    return candidates.find(c=>validatePublicContext(c,now).ok)||null;
  }
  function findTick(extra){
    const now=clock();
    return [readTick(),lastQuote,extra].filter(t=>validPublicTick(t,now)).sort((a,b)=>b.timestamp-a.timestamp)[0]||null;
  }
  async function context(){
    if(marketClosed(clock()))return null;
    const existing=findContext();if(existing)return existing;
    if(!contextJob)contextJob=Promise.resolve().then(()=>load()).catch(()=>null).finally(()=>{contextJob=null;});
    const result=await deadline(contextJob,timeoutMs);
    return result?.context||null;
  }
  async function quote(wait=timeoutMs){
    if(marketClosed(clock()))return null;
    const live=findTick();if(live)return live;
    if(!quoteJob)quoteJob=Promise.resolve().then(async()=>{
      const r=await fetcher(BIQUOTE_ORIGIN+'/api/XAUUSD?allowStale=false',{signal:AbortSignal.timeout(timeoutMs),cache:'no-store'});
      const t=r.ok?validBiquoteQuote(await r.json(),clock()):null;
      if(t)lastQuote=t;return t;
    }).catch(()=>null).finally(()=>{quoteJob=null;});
    const result=await deadline(quoteJob,wait);
    return findTick(result);
  }
  return {async read({priceOnly=false}={}){
    if(priceOnly){
      const rawTick=await quote();
      return {tick:validPublicTick(findTick(rawTick),clock()),structure:null};
    }
    const existing=findContext(),rawPromise=existing?Promise.resolve(existing):context();
    const [raw,rawTick]=await Promise.all([rawPromise,quote(existing?Math.min(timeoutMs,quoteGraceMs):timeoutMs)]);
    // Re-read both sources at delivery time, not at the beginning of the wait.
    const latest=findContext(raw),tickRaw=findTick(rawTick),now=clock();
    const structure=validatePublicContext(latest||raw,now);
    if(!structure.ok&&!latest&&!raw&&!marketClosed(now))structure.reason='Pembaruan konteks Biquote belum selesai atau jaringan tidak tersedia.';
    return {structure,tick:validPublicTick(tickRaw,now)};
  }};
}
