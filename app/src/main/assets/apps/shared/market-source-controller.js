const SOURCE_IDS=Object.freeze(['biquote','exness-demo','exness-demo-fixture-v1']);
export const TF_SECONDS=Object.freeze({M1:60,M3:180,M5:300,M10:600,M15:900,M30:1800,H1:3600,H2:7200,H4:14400,D1:86400});
const fail=message=>{throw new Error(message)};
const validId=value=>typeof value==='string'&&value.length>0&&value.length<=160;
export function sourceKey(meta,tf,priceType='bid'){
  if(!meta||!SOURCE_IDS.includes(meta.sourceId)||!(tf in TF_SECONDS)||!['bid','ask'].includes(priceType))fail('Sumber atau timeframe tidak valid');
  if(meta.sourceId!=='biquote'&&(meta.environment!=='demo'||meta.isDemo!==true||!validId(meta.accountRef)||!validId(meta.streamId)))fail('Akun demo belum terverifikasi');
  return JSON.stringify([meta.sourceId,meta.environment||'reference',meta.accountRef||'',meta.streamId||'',meta.instrument||'XAUUSD',priceType,tf]);
}
const validBar=bar=>bar&&[bar.open,bar.high,bar.low,bar.close].every(x=>Number.isFinite(x)&&x>0)&&bar.low<=Math.min(bar.open,bar.close)&&bar.high>=Math.max(bar.open,bar.close)&&bar.high>=bar.low;
const timeSec=value=>{
  if(typeof value==='number')return value;
  if(typeof value!=='string'||!/(?:Z|[+-]\d\d:\d\d)$/.test(value))return NaN;
  return Date.parse(value)/1000;
};
// Exness returns both BID and ASK. Server range may include the exclusive end.
export function normalizeBrokerCandles(rows,{tf,from,to,now=Date.now()/1000,priceType='bid'}){
  if(!(tf in TF_SECONDS)||!Array.isArray(rows)||!['bid','ask'].includes(priceType)||![from,to,now].every(Number.isFinite)||from>=to)fail('Rentang candle tidak valid');
  const period=TF_SECONDS[tf],candles=[];let boundaryCount=0,activeCandle=null,previous=-Infinity,gap=false;
  for(const row of rows){
    const t=timeSec(row?.time);
    if(!Number.isFinite(t)||t<=previous||t<from||t>to||!Number.isInteger(t))fail('Waktu candle tidak valid');
    previous=t;
    const bid=row.bid,ask=row.ask,side=row[priceType];
    if(!validBar(bid)||!validBar(ask)||ask.open<bid.open||ask.close<bid.close)fail('OHLC broker tidak valid');
    const bar={time:t,open:side.open,high:side.high,low:side.low,close:side.close};
    if(row.volume!=null){if(!Number.isFinite(row.volume)||row.volume<0)fail('Volume tidak valid');bar.volume=row.volume;}
    if(t>=to||t+period>now||t+period>to){
      boundaryCount++;if(t<=now&&t+period>now)activeCandle={...bar,closed:false};continue;
    }
    if(candles.length&&t-candles.at(-1).time!==period)gap=true;
    candles.push({...bar,closed:true});
  }
  return {candles,activeCandle,boundaryCount,gap,lastClosedAt:candles.length?candles.at(-1).time+period:null};
}
export function createMarketSourceController(adapters,{onReset=()=>{},onStatus=()=>{},onQuote=()=>{}}={}){
  let source='biquote',generation=0,controller=new AbortController(),release=null,meta=null,change=Promise.resolve(),lastQuoteTime=0;
  const seen=new Map();
  const check=(data,g,key)=>{
    if(g!==generation||controller.signal.aborted)fail('Sumber berganti');
    if(!data||data.sourceId!==source||data.generation!==g||sourceKey(data,data.timeframe,data.priceType)!==key)fail('Provenance sumber tidak cocok');
    return data;
  };
  function select(id){
    if(!SOURCE_IDS.includes(id)||!adapters[id])return Promise.reject(Error('Sumber belum tersedia'));
    const g=++generation;controller.abort();controller=new AbortController();release?.();release=null;source=id;meta=null;lastQuoteTime=0;seen.clear();
    onReset({sourceId:id,generation:g});onStatus({sourceId:id,status:'connecting',generation:g});
    const signal=controller.signal;
    change=(async()=>{
      const next=await adapters[id].getCapabilities({signal,generation:g});
      if(g!==generation||signal.aborted)fail('Sumber berganti');
      if(next.sourceId!==id)fail('Identitas sumber tidak cocok');
      sourceKey(next,'M1','bid');meta=Object.freeze({...next});
      const status=await adapters[id].getStatus({signal,generation:g});
      if(g!==generation||signal.aborted)fail('Sumber berganti');
      if(status.sourceId!==id||(id!=='biquote'&&(status.isDemo!==true||status.accountRef!==meta.accountRef||status.streamId!==meta.streamId)))fail('Sesi demo tidak cocok');
      onStatus({...status,generation:g});
      if(status.connected&&adapters[id].subscribeQuotes){
        const unsubscribe=await adapters[id].subscribeQuotes({signal,generation:g,onStatus:s=>{if(g===generation&&!signal.aborted){onStatus({...s,generation:g});if(["AUTH_BLOCKED","SESSION_EXPIRED","RATE_LIMITED"].includes(s.status)){meta=null;seen.clear();}}},onQuote:q=>{
          if(!meta||g!==generation||signal.aborted||q.sourceId!==id||q.generation!==g||q.instrument!==meta.instrument)return;
          if(id!=='biquote'&&(q.environment!=='demo'||q.isDemo!==true||q.accountRef!==meta.accountRef||q.streamId!==meta.streamId))return;
          if(![q.bid,q.ask,q.timestamp].every(Number.isFinite)||q.bid<=0||q.ask<q.bid||q.timestamp<=0||q.timestamp> Date.now()+1000||Date.now()-q.timestamp>10000||q.timestamp<=lastQuoteTime)return;
          lastQuoteTime=q.timestamp;onQuote(q);
        }});
        if(g!==generation||signal.aborted){unsubscribe?.();fail('Sumber berganti');}
        release=unsubscribe;
      }
      return meta;
    })().catch(e=>{if(g===generation&&!signal.aborted){meta=null;onStatus({sourceId:id,status:'unavailable',generation:g});}throw e});
    return change;
  }
  async function loadCandles(tf,options={}){
    await change; if(!meta)fail('Belum terhubung');
    const g=generation,signal=controller.signal,priceType=options.priceType||'bid',key=sourceKey(meta,tf,priceType);
    if(!Array.isArray(meta.timeframes)||!meta.timeframes.includes(tf))fail('Timeframe tidak didukung');
    const data=await adapters[source].loadCandles(tf,{...options,priceType,signal,generation:g});
    check(data,g,key);
    if(!Array.isArray(data.candles)||!data.candles.length)fail('Histori belum tersedia');
    if(data.candles.some(b=>b.closed!==true||!validBar(b)))fail('Candle belum valid');
    for(let i=1;i<data.candles.length;i++)if(data.candles[i].time<=data.candles[i-1].time)fail('Candle tidak berurutan');
    const old=seen.get(key);if(old!=null&&data.lastClosedAt<old)fail('Histori lebih lama');
    if(!Number.isFinite(data.lastClosedAt))fail('Waktu penutupan tidak valid');
    seen.set(key,data.lastClosedAt);return data;
  }
  return {select,loadCandles,getSnapshot:()=>({sourceId:source,generation,meta}),close:()=>{generation++;controller.abort();release?.();release=null;meta=null;seen.clear();onReset({sourceId:source,generation});}};
}
