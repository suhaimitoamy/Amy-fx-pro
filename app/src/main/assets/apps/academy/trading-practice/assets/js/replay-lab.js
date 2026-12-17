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
      import('../../../../mapping/js/ict-workspace/adaptive-playbook-engine.js'),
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
    const indicators = reader(frame);
    const livePrice = payload.candles.at(-1).close;
    const state = engine.analyzeAdaptivePlaybook({...frame,...indicators,livePrice,
      pdh:daily.at(-1)?.high,pdl:daily.at(-1)?.low,closedOnly:true,newsStatus:'REPLAY'});
    const {decision:d,executionPlan:p,activePlaybook:pb} = state;
    const snapshot = {cursor,sourceId,code:d.code,confirmed:d.confirmed,side:p.side,reason:d.reason,
      playbook:pb.shortName || pb.name,entry:p.entry,sl:p.sl,tp:p.swingTp,invalidation:d.invalidation,
      scenario:d.scenario,killzone:state.killzone.shortLabel,checks:d.checks,news:'REPLAY'};
    const ng = indicators.ngM15;
    const event = ng?.structure?.events?.at(-1);
    const zones = ['ob','fvg','ifvg'].flatMap(k=>{
      const z = ng?.poi?.[k]?.filter(x=>!x.mitigated).at(-1);
      return z ? [{title:k.toUpperCase(),lo:z.bot,hi:z.top}] : [];
    });
    const pools = [state.freshPools.above[0],state.freshPools.below[0]].filter(Boolean);
    const levels = pools.map(x=>({price:x.price,title:x.name,color:'#e5a236'}));
    if (event) levels.push({price:event.level,title:event.type+' M15',color:event.color});
    for (const z of zones) levels.push({price:(z.lo+z.hi)/2,title:z.title+' 50%',color:'#ad8bf5'});
    if (Number.isFinite(d.invalidation)) levels.push({price:d.invalidation,title:'Invalidasi',color:'#ef6977'});
    return {snapshot,levels,state,zones,event,pools};
  }

  async function update(payload) {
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
      const result = await analyze(payload,root.AmyPracticeData);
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
        m.confirmed && 'Entry '+price(m.entry)+' · SL '+price(m.sl)+' · TP '+price(m.tp),
        ...Object.entries(m.checks).filter(([k])=>!k.startsWith('Kalender')).map(([k,v])=>(v?'✓ ':'× ')+k)
      ];
      el('mapDetail').textContent = desc.filter(Boolean).join('\n');
      el('mapHeadline').textContent = [m.confirmed?m.side:'TUNGGU',m.playbook,m.reason].join(' · ');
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
      const m = mappingAtEntry, bar = currentCandle;
      mappingTrade = root.AmyPracticeTrades.create({...settings,bias:m.side,orderType:'MARKET',
        tradeTime:cursor,entry:bar.close,stopLoss:m.sl,takeProfit:m.tp,sourceId,
        currentPrice:bar.close,currentCandle:bar,lot:1});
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
      const bars = await root.AmyPracticeData.getSubCandles({sourceId,cursor,
        fromTime:Math.min(...pairs.map(t=>t.tradeTime)),symbol:'XAUUSD'});
      if (id!==reviewId) return;
      for (const t of pairs) {
        const other = root.AmyPracticeTrades.evaluate(t.mappingTrade,bars,{trustedSeries:true});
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
