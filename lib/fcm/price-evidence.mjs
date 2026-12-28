// Only demonstrably closed, recent, same-market M1 data may prove an alarm touch.
const timeMs=raw=>{
  const dt=String(raw??'').trim();
  return Date.parse(/Z$|[+-]\d{2}:?\d{2}$/.test(dt)?dt:dt.replace(' ','T')+'Z');
};
const matchesMeta=meta=>(!meta?.symbol||String(meta.symbol).replace('/','')==='XAUUSD')&&(!meta?.interval||meta.interval==='1min');
const rejected=v=>v?.staleFallback||v?.degraded||/stale|offline|degraded/i.test([v?.source,v?.amyfxCacheState].join(' '));
export function closedAlarmPriceBars(payload,now){
  if(!payload||rejected(payload)||!matchesMeta(payload.meta))return [];
  const active=payload.activeCandle?timeMs(payload.activeCandle.datetime):null;
  if(payload.activeCandle&&!Number.isFinite(active)||payload.closedOnly===false&&active==null)return [];
  const values=Array.isArray(payload)?payload:Array.isArray(payload.values)?payload.values:[];
  const grouped=new Map();
  for(const v of values){
    if(!v||v.amyfxSyntheticCurrent||v.synthetic||rejected(v)||v.isClosed===false||v.is_closed===false||v.closed===false||!matchesMeta(v)||!matchesMeta(v.meta))continue;
    const tMs=timeMs(v.datetime),o=Number(v.open),h=Number(v.high),l=Number(v.low),c=Number(v.close);
    if(!Number.isFinite(tMs)||tMs<=0||tMs%60000!==0||tMs===active||now-tMs<60000||now-tMs>900000||![o,h,l,c].every(Number.isFinite)||l<=0||o<l||o>h||c<l||c>h)continue;
    const row={tMs,o,h,l,c,is_closed:true};
    const older=grouped.get(tMs);
    if(!older)grouped.set(tMs,row);
    else if(['o','h','l','c'].some(k=>older[k]!==row[k]))older.conflict=true;
  }
  const bars=[...grouped.values()].filter(b=>!b.conflict).sort((a,b)=>a.tMs-b.tMs);
  return bars.length&&now-(bars.at(-1).tMs+60000)<=90000?bars:[];
}

// Preserve active-price observation separately. Its minute open is a conservative
// timestamp: cached intraminute close is never relabeled as a new tick at now.
export function activePositionQuote(payload,now){
  if(!payload||rejected(payload)||!matchesMeta(payload.meta)||payload.closedOnly===true)return null;
  const current=Math.floor(now/60000)*60000;
  const values=Array.isArray(payload)?payload:Array.isArray(payload.values)?payload.values:[];
  const candidates=payload.activeCandle?[payload.activeCandle,...values]:values;
  const rows=candidates.filter(v=>v&&!v.synthetic&&!v.amyfxSyntheticCurrent&&!rejected(v)&&
    v.isClosed!==true&&v.is_closed!==true&&v.closed!==true&&matchesMeta(v)&&matchesMeta(v.meta)&&timeMs(v.datetime)===current)
    .map(v=>[Number(v.open),Number(v.high),Number(v.low),Number(v.close)]);
  if(!rows.length||rows.some(([o,h,l,c])=>![o,h,l,c].every(Number.isFinite)||l<=0||o<l||o>h||c<l||c>h))return null;
  if(rows.some(r=>r.some((v,i)=>v!==rows[0][i])))return null;
  return {price:rows[0][3],tMs:current};
}
