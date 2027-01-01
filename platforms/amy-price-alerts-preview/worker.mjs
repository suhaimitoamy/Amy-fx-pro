import { pilotRoute } from "./pilot.mjs";
// Isolated alarm migration preview; private one-device pilot only.
const MINUTE=60_000,MAX_AGE=15*MINUTE;
const rejected=v=>v?.staleFallback||v?.degraded||v?.synthetic||v?.amyfxSyntheticCurrent||/stale|offline|degraded/i.test([v?.source,v?.amyfxCacheState].join(' '));
const isoMs=v=>typeof v==='string'&&/(Z|[+-]\d{2}:?\d{2})$/.test(v)?Date.parse(v):NaN;
const validOHLC=b=>[b.open,b.high,b.low,b.close].every(Number.isFinite)&&b.low>0&&b.low<=b.high&&b.open>=b.low&&b.open<=b.high&&b.close>=b.low&&b.close<=b.high;
export function closedBiquoteBars(payload,nowMs){
  if(!payload||rejected(payload)||String(payload.symbol||'').replace('/','').toUpperCase()!=='XAUUSD'||payload.interval!=='1m'||!Array.isArray(payload.bars))return [];
  const rows=new Map();
  for(const b of payload.bars){
    if(!b||rejected(b)||b.isOpen!==false)continue;
    const openMs=isoMs(b.openTime),bar={openMs,open:Number(b.open),high:Number(b.high),low:Number(b.low),close:Number(b.close)};
    if(!Number.isFinite(openMs)||openMs<=0||openMs%MINUTE!==0||nowMs-openMs<MINUTE||nowMs-openMs>MAX_AGE||!validOHLC(bar))continue;
    const old=rows.get(openMs);
    if(!old)rows.set(openMs,bar);
    else if(['open','high','low','close'].some(k=>old[k]!==bar[k]))old.conflict=true;
  }
  const bars=[...rows.values()].filter(b=>!b.conflict).sort((a,b)=>a.openMs-b.openMs);
  return bars.length&&nowMs-bars.at(-1).openMs-MINUTE<=90_000?bars:[];
}
// Evaluate only immutable closed minute windows, no inference across missing history.
export function inspectAlarm(alarm,bars,nowMs,marketOpen){
  if(!marketOpen||alarm?.status!=='ACTIVE'||!['CROSS_ABOVE','CROSS_BELOW'].includes(alarm.direction)||!(Number.isFinite(alarm.targetPrice)&&alarm.targetPrice>0)||!(alarm.createdAt>0&&alarm.createdAt<=nowMs))return {alarm,hit:null};
  let draft={...alarm},hit=null;
  for(const b of bars){
    const sampleMs=b.openMs+MINUTE,previousAt=Math.max(draft.createdAt,draft.sampleAt||0),previous=draft.lastCheckedPrice||draft.createdPrice;
    if(b.openMs<previousAt||sampleMs>nowMs||nowMs-b.openMs>MAX_AGE||!validOHLC(b))continue;
    const contiguous=b.openMs-previousAt<MINUTE;
    if(!draft.baselinePending&&contiguous&&Number.isFinite(previous)&&previous>0){
      const crossed=draft.direction==='CROSS_BELOW'?previous>draft.targetPrice&&b.low<=draft.targetPrice:previous<draft.targetPrice&&b.high>=draft.targetPrice;
      if(crossed){
        hit={alertId:draft.id,createdAt:draft.createdAt,sampleMs,windowFromMs:b.openMs,targetPrice:draft.targetPrice,direction:draft.direction,price:b.close};
        draft={...draft,status:'TRIGGERED',sampleAt:sampleMs,lastCheckedPrice:b.close,baselinePending:false};break;
      }
    }
    draft={...draft,sampleAt:sampleMs,lastCheckedPrice:b.close,baselinePending:false};
  }
  return {alarm:draft,hit};
}
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export default {
  async fetch(request,env,ctx){
    const path=new URL(request.url).pathname;
    if(request.method==='GET'&&path==='/health'){
      let storageReady=false;
      try{storageReady=!!(await env?.ALARM_DB?.prepare('SELECT 1 AS ok').first())?.ok;}catch{}
      return json({ok:true,mode:'preview',storageReady,configured:false,alarmEvidence:0,pushEnabled:false,cronEnabled:false});
    }
    if(['/api/fcm-register','/api/alert-sync','/api/fcm-test','/api/fcm-status','/api/fcm-revoke'].includes(path))return pilotRoute(request,env,ctx);
    if(path==='/api/alert-cron')return json({ok:false,configured:false,error:'not_configured'},503);
    return json({ok:false,error:'not_found'},404);
  },
  // Deliberately no live fetch or outbound messaging, even if someone adds a cron by mistake.
  async scheduled(){return;}
};
