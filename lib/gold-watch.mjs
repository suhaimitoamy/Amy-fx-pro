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
    const hits=[];
    for (const a of targets) {
      if (timestamp < a.since || a.hit) continue;
      if (a.above ? a.prev<a.target && price>=a.target : a.prev>a.target && price<=a.target) {
        a.hit=true;
        hits.push(a.index);
      }
      a.prev=price;
      a.since=timestamp;
    }
    if (hits.length) send({...tick,hits});
    if (!pending || Date.now() >= d.expiresAt || timestamp < pending.at*1000 ||
        timestamp >= (pending.at+300)*1000 || !m.range) return;
    // A live quote in the confirmation interval has no newly closed M5 bar.
    const result=checkEntry(pending,price,[{t:pending.at-300}],m.range,m.bias,m.cost);
    if (result.code==='WAIT_RETRACEMENT') return;
    pending=null;
    const p=result.plan;
    send({event:'mapping',mapping:{cost:m.cost,
      decision:{...d,code:result.code,confirmed:result.code==='ENTRY_READY'},
      executionPlan:p?{hasSetup:true,side:p.side,entry:p.fillPrice,sl:p.sl,swingTp:p.tp1,maxRunnerPrice:p.tp2}:null}});
  };
}
