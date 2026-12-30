import {TF_SECONDS,normalizeBrokerCandles,sourceKey} from './market-source-controller.js';
// This client has NO broker key, account number, or arbitrary upstream URL.
const DENIED={sourceId:'exness-demo',environment:'demo',isDemo:false,connected:false,status:'unavailable',capabilities:{marketData:false,trade:false}};
export function createExnessDemoClient({fetcher=globalThis.fetch,origin=globalThis.location?.origin,privateBuild=false,fixture=false,onTerminal=()=>{}}={}){
  const okOrigin=typeof origin==='string'&&(/^(https:\/\/[^/]+|http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?)$/.test(origin));
  const enabled=privateBuild===true&&okOrigin;
  const expected=fixture===true?'exness-demo-fixture-v1':'exness-demo';
  let verified=null;
  async function req(path,{signal,method='GET',body,csrf}={}){
    if(!enabled)throw Error('Exness belum tersedia pada build ini');
    if(!/^\/private-exness\/(?:status|candles|quote|positions|history)$/.test(path.split('?')[0]))throw Error('Endpoint demo tidak diizinkan');
    const r=await fetcher(new URL(path,origin),{method,signal,credentials:'same-origin',redirect:'error',cache:'no-store',headers:{'Accept':'application/json',...(body?{'Content-Type':'application/json','X-CSRF-Token':csrf||''}:{})},...(body?{body:JSON.stringify(body)}:{})});
    if(!r.ok){const error=await r.json().catch(()=>({}));if(r.status===401||error.status==='AUTH_BLOCKED'){verified=null;onTerminal(error.status==='AUTH_BLOCKED'?'AUTH_BLOCKED':'SESSION_EXPIRED');}throw Object.assign(new Error(error.status==='AUTH_BLOCKED'?'Koneksi demo belum dapat diverifikasi':r.status===429?'Batas permintaan tercapai':r.status===401?'Sesi preview berakhir':'Koneksi demo belum siap'),{status:r.status,code:error.status});}
    if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Respons bukan JSON');
    return r.json();
  }
  function identify(s){
    if(s?.sourceId!==expected||Boolean(s.isFixture)!==Boolean(fixture)||s.environment!=='demo'||s.isDemo!==true||s.instrument!=='XAUUSD'||typeof s.accountRef!=='string'||typeof s.streamId!=='string')throw Error('Akun bukan demo terverifikasi');
    return s;
  }
  async function status({signal}={}){
    if(!enabled)return DENIED;
    const s=await req('/private-exness/status',{signal});
    if(!s.connected){verified=null;if(['AUTH_BLOCKED','SESSION_EXPIRED'].includes(s.status))onTerminal(s.status);return {...DENIED,status:s.status||'unavailable'};}
    verified=identify(s);sourceKey(verified,'M1');return verified;
  }
  function same(data){
    identify(data);
    if(!verified||data.accountRef!==verified.accountRef||data.streamId!==verified.streamId)throw Error('Sesi berubah');
    return data;
  }
  return {
    async getCapabilities(options={}){const s=await status(options);if(!s.connected)throw Error(s.status==='AUTH_BLOCKED'?'Koneksi demo belum dapat diverifikasi':'Hubungkan Exness Demo terlebih dahulu');return s;},
    getStatus:status,
    async loadCandles(tf,{signal,generation,priceType='bid',count=300}={}){
      if(!(tf in TF_SECONDS)||!verified||!['bid','ask'].includes(priceType)||!Number.isInteger(count)||count<1||count>1000)throw Error('Permintaan candle tidak valid');
      const q=new URLSearchParams({tf,count:String(count),priceType:'both'});
      const data=same(await req('/private-exness/candles?'+q,{signal}));
      if(data.timeframe!==tf||data.priceType!=='both')throw Error('Timeframe/candle salah');
      const normalized=normalizeBrokerCandles(data.rows,{tf,from:data.from,to:data.to,now:data.serverNow,priceType});
      return {...data,...normalized,rows:undefined,priceType,generation,historyLimited:normalized.candles.length<count,receivedAt:Date.now()};
    },
    async subscribeQuotes({signal,generation,onQuote,onStatus=()=>{}}={}){
      let timer=null,stopped=false;
      // A private backend may offer a shared stream snapshot endpoint. Polling is deliberately bounded.
      async function update(){if(stopped||signal?.aborted||globalThis.document?.hidden){if(!stopped&&!signal?.aborted)timer=setTimeout(update,2000);return;}
        try{const q=same(await req('/private-exness/quote',{signal}));onQuote({...q,generation});}
        catch(e){if(e.status===429||e.status===401||e.code==='AUTH_BLOCKED'){stopped=true;verified=null;onStatus({sourceId:expected,status:e.code|| (e.status===401?'SESSION_EXPIRED':'RATE_LIMITED'),connected:false,isFixture:fixture});return;}onStatus({sourceId:expected,status:'STALE',connected:false,isFixture:fixture});}
        if(!stopped&&!signal?.aborted)timer=setTimeout(update,2000);
      }
      void update();return ()=>{stopped=true;clearTimeout(timer);};
    },
    async positions({signal}={}){return same(await req('/private-exness/positions',{signal}));},
    async history({signal}={}){return same(await req('/private-exness/history',{signal}));},
  }
}
