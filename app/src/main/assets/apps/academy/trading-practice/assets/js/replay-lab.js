/* Replay uses the same decision gate as Mapping, with a pack-local clock. */
(function (root) {
  'use strict';
  const core = root.AmyPracticeCore;
  const el = id => document.getElementById(id);
  const price = n => Number.isFinite(n) ? n.toFixed(2) : '—';
  let reader, current, latest, sequence = 0;
  function project(record,cursor) {
    if (cursor == null) return record;
    if (record.tradeTime > cursor) return null;
    if (Math.max(record.evaluatedUntil || 0,record.closedAt || 0,record.entryActivatedAt || 0,
      record.partials?.at(-1)?.time || 0) <= cursor) return record;
    const checkpoints = (record.checkpoints || []).filter(c => c.at <= cursor);
    if (!checkpoints.length) return null;
    return {...checkpoints.at(-1).state,checkpoints,previewOnly:true};
  }

  async function analyze(payload,provider) {
    const {cursor,sourceId,symbol,sourceTimeframe} = payload;
    const base = core.timeframeSeconds(sourceTimeframe);
    if (!base || base > 300) throw Error('Mapping perlu pack M1 atau M5.');
    const end = (payload.baseCandle?.time ?? cursor) + base;
    const [engine,inputs] = await Promise.all([
      import('../../../../mapping/js/ict-workspace/liquidity-map.js'),
      import('../../../../mapping/js/ict-workspace/mapping-inputs.js')
    ]);
    reader ||= inputs.createIndicatorReader();
    async function closed(timeframe) {
      const size = core.timeframeSeconds(timeframe);
      const {candles} = await provider.getCandles({cursor,sourceId,symbol,timeframe});
      return candles.slice(-200).filter(b=> b.time+size<=end && (b.lastSourceTime ?? b.time)<=cursor &&
        (timeframe==='D1' || (b.sourceCount ?? 1)*base===size));
    }
    const [m5Candles,m15Candles,h1Candles,days] = await Promise.all(['M5','M15','H1','D1'].map(closed));
    if (!h1Candles.length || m5Candles.length<20 || m15Candles.length<22)
      throw Error('Menunggu histori M5, M15 dan H1 yang lengkap. Geser replay lebih jauh.');
    const daily = days.map(b=>({...b,close_time:b.time+86400}));
    const frame = {m5Candles,m15Candles,h1Candles,daily,nowMs:end*1000};
    const indicators = reader({...frame,h1Candles:[],m5Candles:[]});
    const bar=payload.baseCandle||payload.candles.at(-1);
    const livePrice=bar.close;
    let cost=.35;
    if(typeof document!=='undefined' && el('labDynamic')){
      const fx=root.AmyPracticeTrades.calculateExecutionFriction('BUY',livePrice,bar,{
        isMarket:true,spreadUsd:el('labDynamic').checked?null:payload.spreadUsd,
        slippageFactor:Math.max(0,Number(el('labSlip').value)||0)});
      cost=Math.round(100*(fx.spreadUsd+fx.slippagePips*.1+
        Math.max(0,Number(el('labFee').value)||0)/root.AmyPracticeTrades.CONTRACT_OZ))/100;
    }
    const state=engine.analyzeLiquidityMap({...frame,...indicators,livePrice,newsStatus:'REPLAY',
      pending:payload.previousPlan,cost:payload.previousPlan?.cost??cost});
    const {decision:d,executionPlan:p,activePlaybook:pb} = state;
    const snapshot = {cursor,sourceId,code:d.code,confirmed:d.confirmed,side:p.side,reason:d.reason,
      playbook:pb.shortName || pb.name,entry:p.entry,sl:p.sl,tp:p.swingTp,tp2:p.maxRunnerPrice,
      plan:state.plan,base,end,invalidation:d.invalidation,
      scenario:d.scenario,killzone:state.killzone.shortLabel,checks:d.checks,news:'REPLAY'};
    const event=state.event?{...state.event,color:state.event.side==='BUY'?'#34d399':'#f87171'}:null;
    const zones=state.zones.map(z=>({...z,title:z.role==='REACTION'?'Reaksi':
      z.role==='WATCH'?'Pantau':'POI '+z.side+' '+z.kind+(z.inOte?' + OTE':'')}));
    const pools = state.dol?[state.dol]:[];
    const levels = pools.map(x=>({price:x.price,title:x.name,color:'#e5a236'}));
    if (state.plan) levels.push({price:state.plan.level,title:'MSS M5',color:'#94a3b8'});
    for (const z of zones) levels.push({price:(z.lo+z.hi)/2,title:z.title+' 50%',color:z.role==='REACTION'?'#fb923c':z.role==='WATCH'?'#94a3b8':z.side==='BUY'?'#34d399':'#f87171'});
    if (state.phase.name==='Ranging') for(const price of [state.range.lo,state.range.hi]) levels.push({price,title:'Range M15',color:'#94a3b8'});
    if (state.plan && !d.confirmed) levels.push({price:state.plan.entry,title:'Retest',color:'#e5a236'});
    if (Number.isFinite(d.invalidation)) levels.push({price:d.invalidation,title:'Invalidasi',color:'#ef6977'});
    return {snapshot,levels,state,zones,event,pools};
  }

  async function update(payload) {
    const old=current?.snapshot;
    const previousPlan=old && old.sourceId===payload.sourceId && payload.cursor>=old.cursor &&
      payload.cursor-old.cursor<=300 ? old.plan : null;
    latest = payload;
    const ticket = ++sequence;
    current = null;
    el('mapCopy').disabled = true;
    // Leave the last measured layout intact while a new decision is pending.
    if (payload.reason === 'start') {
      el('mapDetail').textContent = '';
      el('mapHeadline').textContent = 'Membaca candle tertutup…';
    }
    el('labStep').textContent = 'Data '+payload.sourceTimeframe+' · langkah '+payload.effectiveStepTimeframe+
      (payload.stepFallback ? ' · '+payload.stepTimeframe+' tidak tersedia' : '');
    try {
      const result = await analyze({...payload,previousPlan},root.AmyPracticeData);
      if (ticket!==sequence) return false;
      const {state:s,snapshot:m,event,zones,pools} = result;
      const l = s.liquidityEvent;
      const desc = [
        ['H4','H1','M15','M5'].map(tf=>tf+' '+s.structure[tf.toLowerCase()].label).join('  ·  '),
        [s.regime.label,s.regime.drZone,m.killzone,m.scenario].join(' · '),
        'Likuiditas '+[l.kind,l.levelName,...pools.map(x=>x.name+' '+price(x.price))].filter(Boolean).join(' · '),
        event && 'M15 '+event.type+' '+event.side+' '+price(event.level),
        ...zones.map(z=>'M15 '+z.title+' '+price(z.lo)+' – '+price(z.hi)),
        'Invalidasi '+price(m.invalidation),
        m.confirmed && 'Entry '+price(m.entry)+' · SL '+price(m.sl)+' · TP1 '+price(m.tp)+
          (m.tp2?' · TP2 '+price(m.tp2):'')+' · '+price(m.plan.rr)+'R net',
        s.dol && 'DOL '+s.dol.name+' '+price(s.dol.price),
        ...Object.entries(m.checks).filter(([k])=>!k.startsWith('Kalender')).map(([k,v])=>(v?'✓ ':'× ')+k)
      ];
      el('mapDetail').textContent = desc.filter(Boolean).join('\n');
      el('mapHeadline').textContent = [s.decision.stage,m.confirmed?m.side:m.playbook,m.reason].join(' · ');
      current = result;
      el('mapCopy').disabled = !m.confirmed;
    } catch (error) {
      if (ticket!==sequence) return false;
      el('mapDetail').textContent = '';
      el('mapHeadline').textContent = 'Mapping belum tersedia · '+error.message;
    }
    return true;
  }

  function snapshot(cursor,sourceId) {
    const m = current?.snapshot;
    return m && m.cursor===cursor && m.sourceId===sourceId ? m : null;
  }
  function orderOptions(spread,cursor,sourceId,main=false) {
    const dynamicSpread = el('labDynamic').checked;
    const settings = {spreadUsd:dynamicSpread ? null : spread,dynamicSpread,
      commissionPerLot:Math.max(0,Number(el('labFee').value)||0),
      slippageFactor:Math.max(0,Number(el('labSlip').value)||0)};
    if (!latest || latest.cursor!==cursor || latest.sourceId!==sourceId)
      throw Error('Tunggu sampai grafik selesai berpindah.');
    const currentCandle = latest.baseCandle || latest.candles.at(-1);
    const mappingAtEntry = snapshot(cursor,sourceId);
    let mappingTrade = null;
    if (mappingAtEntry?.confirmed) {
      const m=mappingAtEntry;
      mappingTrade={model:'L2L',base:m.base,end:m.end,plan:{...m.plan,entry:m.entry}};
    }
    return {...settings,currentCandle,replayVersion:1,mappingAtEntry,mappingTrade,
      tp1:main ? Number(el('labTp1').value) : null,triggerPrice:main ? Number(el('labTrigger').value) : null};
  }

  // Evaluate the simultaneous Mapping market entry only up to the displayed cursor.
  let reviewId = 0;
  async function review(list,cursor,sourceId) {
    const id = ++reviewId;
    const closed = list.filter(t=>t.sourceId===sourceId && ['WIN','LOSS','BE'].includes(t.result));
    const pairs = closed.filter(t=>t.mappingTrade);
    let matched = [], benchmark = [];
    if (pairs.length) {
      const {openPosition,advancePosition}=await import('../../../../mapping/js/ict-workspace/map-execution.js');
      const bars = await root.AmyPracticeData.getSubCandles({sourceId,cursor,
        fromTime:Math.min(...pairs.map(t=>t.tradeTime))-16*300,symbol:'XAUUSD'});
      if (id!==reviewId) return;
      for (const t of pairs) {
        const m=t.mappingTrade;
        let other;
        if(m.model==='L2L'){
          let pos=openPosition(m.plan,m.end);
          const rows=core.aggregateCandles(bars,'M5').filter(b=>
            b.time+300<=cursor+m.base && (b.sourceCount??1)*m.base===300)
            .map(b=>({t:b.time,o:b.open,h:b.high,l:b.low,c:b.close}));
          for(let i=0;i<rows.length && pos.remaining;i++){
            const b=rows[i];
            if(b.t>=m.end) pos=advancePosition(pos,b,rows.slice(Math.max(0,i-159),i+1));
            else if(b.t+300>m.end){
              for(const raw of bars.filter(x=>x.time>=m.end && x.time<b.t+300)){
                pos=advancePosition(pos,{t:raw.time,o:raw.open,h:raw.high,l:raw.low,c:raw.close});
              }
            }
          }
          if(pos.remaining) continue;
          other={closedAt:pos.closed,r:pos.realized,result:pos.realized>0?'WIN':pos.realized<0?'LOSS':'BE'};
        }else other=root.AmyPracticeTrades.evaluate(m,bars,{trustedSeries:true});
        if (other.result==='OPEN') continue;
        matched.push(t);
        benchmark.push(other);
      }
    }
    const stats = root.AmyReplayMetrics.stats;
    const score = records=>{
      const s = stats(records);
      return s.net.toFixed(2)+'R · menang '+s.win+'% · DD '+s.dd.toFixed(2)+'R';
    };
    const sample = closed.slice().sort((a,b)=>a.closedAt-b.closedAt).slice(0,20);
    const s = stats(sample);
    const max = Math.max(0.1,Number(el('labDD').value)||5);
    const opposed = closed.filter(t=>t.mappingAtEntry?.confirmed && t.bias!==t.mappingAtEntry.side);
    const waiting = closed.filter(t=>t.mappingAtEntry && !t.mappingAtEntry.confirmed);
    const last = closed.slice().sort((a,b)=>a.closedAt-b.closedAt).at(-1);
    const feedback = s.dd>max ? 'Batas drawdown terlewati. Tinjau ukuran risiko sebelum meneruskan.' :
      opposed.length ? 'Periksa '+opposed.length+' entry yang melawan arah Mapping.' :
      waiting.length ? 'Tinjau '+waiting.length+' entry saat Mapping masih menunggu.' :
      s.lossRun>=3 ? 'Ada tiga loss beruntun. Periksa kondisi sesi dan invalidasi.' :
      'Catat alasan entry dan invalidasi sebelum membuka posisi.';
    el('mapReview').textContent = [
      'Tantangan sesi · '+sample.length+'/20 · DD '+s.dd.toFixed(2)+'R / '+max+'R · '+
        (s.dd>max?'Batas terlewati':sample.length===20?'Selesai dalam batas':'Berjalan'),
      feedback,
      last && 'Terakhir · '+last.bias+' '+last.result+' · '+(last.mappingAtEntry?.reason || 'Tanpa snapshot Mapping'),
      'Perbandingan '+matched.length+' pasang tertutup dari '+pairs.length+' konfirmasi',
      matched.length && 'Trader · '+score(matched),
      matched.length && 'Mapping · '+score(benchmark)
    ].filter(Boolean).join('\n');
  }
  root.AmyLab = {project,analyze,update,review,snapshot,orderOptions,
    levels:()=>el('mapOverlay').checked ? current?.levels || [] : []};
})(globalThis);
