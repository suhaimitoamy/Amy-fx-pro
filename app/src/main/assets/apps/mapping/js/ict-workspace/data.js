import {loadBiquoteCandles,BIQUOTE_ORIGIN} from '../../../shared/biquote-feed.js';
export function getOfflineCache(cacheKey){
  try{
    if(typeof localStorage!=='undefined'){
      const cached=localStorage.getItem(cacheKey);
      if(cached){
        const parsed=JSON.parse(cached);
        if(Array.isArray(parsed.values)&&parsed.values.length>0){
          const MAX_OFFLINE_CACHE_MS=48*3600*1000;
          const age=Date.now()-(parsed.time||0);
          const isExpired=age>MAX_OFFLINE_CACHE_MS;
          return {
            candles:parsed.values,
            degraded:true,
            staleAgeMs:age,
            isExpired,
            outdated:isExpired,
            cachedTime:parsed.time||0
          };
        }
      }
    }
  }catch(_){}
  return null;
}

export const PROXY=BIQUOTE_ORIGIN;
export async function loadCandles(tf, signal, fetcher=globalThis.fetch) {
  const data=await loadBiquoteCandles(tf,{signal,fetcher,limit:300});
  const result={candles:data.values,activeCandle:data.activeCandle,degraded:data.degraded,
    sourceId:data.sourceId,historyLimited:data.historyLimited,availableCount:data.availableCount,staleAgeMs:data.staleAgeMs,cachedTime:data.cachedTime,isExpired:data.isExpired,outdated:data.outdated};
  if(!data.degraded){
    try{globalThis.localStorage?.setItem(`amyfx.biquote.compat.candles.${tf}`,JSON.stringify({sourceId:data.sourceId,time:Date.now(),values:data.values}));}catch{}
  }
  return result;
}
