export function watchPrices(body, send) {
  const targets = body.alarms.map(a => ({...a}));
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
  };
}
