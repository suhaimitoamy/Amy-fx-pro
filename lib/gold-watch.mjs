import { checkEntry } from '../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js';

export function watchPrices(body, send) {
  const targets = body.alarms.map(a => ({...a}));
  const m = body.mapping;
  const d = m?.decision;
  let pending = d?.fresh && d.news === 'SAFE' && d.code === 'WAIT_RETRACEMENT' ? m.pending : null;
  return tick => {
    const {price,timestamp} = tick;
    if (tick.event !== 'price' || !(price > 0) || !Number.isFinite(timestamp) ||
        Math.abs(Date.now()-timestamp)>30000) return;
    const hits=[],evidence={};
    for (const a of targets) {
      if (timestamp <= a.since || a.hit || timestamp>Date.now()+5000) continue;
      if(a.baselinePending || timestamp-a.since>90000){
        a.baselinePending=false;a.since=timestamp;a.prev=price;continue;
      }
      if (a.above ? a.prev<a.target && price>=a.target : a.prev>a.target && price<=a.target) {
        a.hit=true;
        hits.push(a.index);
        evidence[a.index]={price:a.prev,time:a.since};
      }
      a.prev=price;
      a.since=timestamp;
    }
    if (hits.length) send({...tick,hits,evidence});
    if (!pending || !m.range) return;
    // The foreground validates all closed bars up to this boundary before handing off the plan.
    const from = Math.max(pending.at, d.tf?.M5?.end || pending.at);
    const until = Math.min(from + 300, pending.expires, d.expiresAt / 1000);
    if (!Number.isFinite(until) || Date.now() >= until*1000 || timestamp < from*1000 || timestamp >= until*1000) return;
    const result=checkEntry(pending,price,[{t:pending.at-300}],m.range,m.bias,m.cost,timestamp/1000);
    if (result.code==='WAIT_RETRACEMENT') return;
    pending=null;
    const p=result.plan;
    send({event:'mapping',mapping:{cost:m.cost,
      decision:{...d,code:result.code,confirmed:result.code==='ENTRY_READY'},
      executionPlan:p?{hasSetup:true,side:p.side,entry:p.fillPrice,sl:p.sl,swingTp:p.tp1,maxRunnerPrice:p.tp2}:null}});
  };
}
