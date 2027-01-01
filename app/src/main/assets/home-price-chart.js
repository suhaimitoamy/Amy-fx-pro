import {MARKET_SOURCE_LABEL} from './apps/shared/biquote-feed.js';
import {subscribeBiquotePrice} from './apps/shared/biquote-stream.js';
import {loadLocalMarketContext} from './apps/mapping/js/ict-workspace/local-market-context.js';
import {isGoldHoliday} from './apps/shared/market-time.js';
import {analyze} from './apps/mapping/js/ict-workspace/engine.js';
import {loadCandles} from './apps/mapping/js/ict-workspace/data.js';
import {createPriceChart} from './apps/mapping/js/ict-workspace/chart-view.js';
import {updateDealingRangeBadge} from './apps/mapping/js/ict-workspace/dealing-range-badge.js';
import {migrateHomeDrawings,mountHomeDrawingControls} from './home-chart-interaction.js';

function mountHomeFullscreen(panel, view, drawingTool) {
  const button = panel?.querySelector('#home-chart-fullscreen');
  if (!panel || !button) return null;
  const placeholder = typeof document?.createComment === 'function'
    ? document.createComment('Home price panel position')
    : (typeof document?.createElement === 'function' ? document.createElement('span') : null);
  if (!placeholder) return null;
  const token = 'home-fs-' + Date.now();
  let active = false;
  let scrollY = 0;
  let pendingBack = false;
  let destroyed = false;

  const ownsHistory = () => history.state?.amyfxHomeFullscreen === token;

  function layout(enabled, restore = true) {
    if (active === enabled) return;
    const viewport=view?.captureViewport?.();
    active = enabled;
    if (enabled) {
      scrollY = window.scrollY;
      panel.parentNode.insertBefore(placeholder, panel);
      document.body.appendChild(panel);
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-modal', 'true');
    } else {
      if (placeholder.parentNode) placeholder.parentNode.replaceChild(panel, placeholder);
      panel.removeAttribute('role');
      panel.removeAttribute('aria-modal');
    }
    document.body.classList.toggle('home-chart-fullscreen', enabled);
    document.documentElement?.classList.toggle('home-chart-fullscreen',enabled);
    try{window.Android?.setHomeChartFullscreen?.(enabled);}catch(_){}
    panel.classList.toggle('is-fullscreen', enabled);
    button.classList.toggle('is-exit', enabled);
    button.innerHTML = enabled
      ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg><span>Keluar</span>'
      : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>';
    button.setAttribute('aria-label', enabled ? 'Keluar fullscreen Peta Harga' : 'Buka fullscreen Peta Harga');
    button.setAttribute('title', enabled ? 'Keluar Layar Penuh' : 'Layar Penuh');
    button.setAttribute('aria-pressed', String(enabled));
    view?.setFullscreen(enabled);
    drawingTool?.setFullscreen(enabled);

    requestAnimationFrame(() => {
      if(destroyed)return;
      view?.resize();
      view?.restoreViewport?.(viewport);
      drawingTool?.repaint();
      if (restore && !enabled) window.scrollTo(0, scrollY);
      if (restore) button.focus({ preventScroll: true });
    });
  }

  function close() {
    if (!active) return;
    layout(false);
    if (ownsHistory()) {
      pendingBack = true;
      history.back();
    }
  }

  function onButtonClick() {
    if (pendingBack) return;
    if (active) {
      close();
      return;
    }
    history.pushState({ ...history.state, amyfxHomeFullscreen: token }, '');
    layout(true);
  }

  function onPopState() {
    if (active && !ownsHistory()) {
      pendingBack = false;
      layout(false, false);
    } else if (pendingBack) {
      pendingBack = false;
    }
  }

  button.addEventListener('click', onButtonClick);
  window.addEventListener('popstate', onPopState);

  return () => {
    destroyed=true;
    button.removeEventListener('click', onButtonClick);
    window.removeEventListener('popstate', onPopState);
    if (active) {
      layout(false, false);
      if (ownsHistory()) history.back();
    }
  };
}

function isWeekendClosure(timeSec) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York', hourCycle: 'h23', hour: '2-digit', minute: '2-digit', weekday: 'short'
    }).formatToParts(new Date(timeSec * 1000));
    const values = Object.fromEntries(parts.map(x => [x.type, x.value]));
    const weekday = values.weekday, hour = Number(values.hour) + Number(values.minute) / 60;
    if (weekday === 'Sat') return true;
    if (weekday === 'Sun') return hour < 17;
    if (weekday === 'Fri') return hour >= 17;
    return false;
  } catch (_) {
    const d = new Date(timeSec * 1000), day = d.getUTCDay();
    return day === 6 || day === 0;
  }
}

function isGoldMarketOpen(nowSeconds = Math.floor(Date.now() / 1000)) {
  if(isGoldHoliday(nowSeconds))return false;
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York', hourCycle: 'h23', hour: '2-digit', minute: '2-digit', weekday: 'short'
    }).formatToParts(new Date(nowSeconds * 1000));
    const values = Object.fromEntries(parts.map(x => [x.type, x.value]));
    const weekday = values.weekday, hour = Number(values.hour) + Number(values.minute) / 60;
    if (weekday === 'Sat') return false;
    if (weekday === 'Sun') return hour >= 17;
    if (weekday === 'Fri') return hour < 17;
    if (hour >= 17 && hour < 18) return false;
    return true;
  } catch (_) {
    const d = new Date(nowSeconds * 1000), day = d.getUTCDay();
    return day !== 0 && day !== 6;
  }
}

function toTimestamp(time) {
  if (typeof time === 'number') return time;
  const ms = new Date(time).getTime();
  return Number.isFinite(ms) ? Math.floor(ms / 1000) : 0;
}

function filterCandles(values, closed, tf = 'M15') {
  if (!Array.isArray(values)) return [];
  return values.filter(c => {
    if (c?.amyfxSyntheticCurrent || c?.synthetic) return false;
    const t = toTimestamp(c.time ?? c.datetime ?? c.open_time);
    return !isGoldHoliday(t,{M1:60,M5:300,M15:900,H1:3600}[tf]||900) && !isWeekendClosure(t);
  });
}

function lenientCandles(values, tf = 'M15') {
  const closed = !isGoldMarketOpen(Date.now() / 1000);
  const map = new Map();
  for (const c of values || []) {
    if (c?.amyfxSyntheticCurrent || c?.synthetic) continue;
    const t = toTimestamp(c.time ?? c.datetime ?? c.open_time);
    if (isGoldHoliday(t,{M1:60,M5:300,M15:900,H1:3600}[tf]||900) || isWeekendClosure(t)) continue;
    const o = { time: t, open: Number(c.open), high: Number(c.high), low: Number(c.low), close: Number(c.close) };
    if (Object.values(o).every(Number.isFinite) && o.low > 0) map.set(t, o);
  }
  return [...map.values()].sort((a, b) => a.time - b.time);
}

export function mountHomeChart(root) {
  const $=id=>root.querySelector('#'+id);
  let view=null,raw=null,controller=null,timer=null,generation=0,disposed=false,es=null,drawingTool=null,requestedTf=null;
  let h1Cache=null,h1CacheTime=0;
  let simPriceLines=[];
  let drSyncAt=0,drSyncInFlight=false,marketPublishAt=0;
  let acceptedTick=null,tickExpiry=null;

  function navigatorRange(ctx){
    const range=ctx?.liquidityMap?.range;
    return range?{rangeHigh:range.hi,rangeLow:range.lo,eq:range.eq}:null;
  }

  function resolveHomeDealingRange(){
    const direct=navigatorRange(window.amyfxLastContext)||window.amyfxLastDealingRange||window.amyfxLastContext?.m15?.dealingRange||window.amyfxLastContext?.amy?.levels?.dealingRange||window.amyfxLastContext?.dealingRange;
    if(direct&&(direct.rangeHigh||direct.top||direct.high||direct.rHigh))return direct;
    try{
      if(typeof localStorage!=='undefined'){
        const rawCtx=localStorage.getItem('amyfx.biquote.market-context.v1');
        if(rawCtx){
          const parsed=JSON.parse(rawCtx);
          const cachedDr=navigatorRange(parsed)||parsed?.m15?.dealingRange||parsed?.amy?.levels?.dealingRange||parsed?.dealingRange;
          if(cachedDr&&(cachedDr.rangeHigh||cachedDr.top||cachedDr.high||cachedDr.rHigh)){
            window.amyfxLastContext=window.amyfxLastContext||parsed;
            window.amyfxLastDealingRange=cachedDr;
            return cachedDr;
          }
        }
      }
    }catch(_){}
    return direct||null;
  }

  function publishHomeQuoteFreshness(price,capturedMs){
    const p=Number(price);
    if(!Number.isFinite(p)||p<=0)return;
    const ms=Number(capturedMs),now=Date.now();
    if(!Number.isFinite(ms)||ms<=0||ms>now+5000||now-ms>=90000)return;
    const iso=new Date(ms).toISOString();
    window.amyfxHomeChartCapturedAt=iso;
    try{
      window.AmyFXMarketState={
        ...(window.AmyFXMarketState||{}),
        pair:'XAU/USD',
        timeframe:$('home-chart-tf')?.value||'M15',
        currentPrice:p,
        quoteLive:true,
        capturedAt:iso,
        updatedAt:iso
      };
    }catch(_){}
    try{
      window.AmyFXIntel?.write?.('quote',{price:p,capturedAt:ms,source:'HOME_CHART'});
    }catch(_){}
    if(Date.now()-marketPublishAt>=3000){
      marketPublishAt=Date.now();
      try{
        if(typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('amyfx:market-update',{detail:{price:p,capturedAt:iso}}));
      }catch(_){}
    }
  }

  function freshHomeTick(){
    const now=Date.now(),t=acceptedTick;
    return t&&isGoldMarketOpen(now/1000)&&t.timestamp<=now+5000&&now-t.timestamp<90000?t:null;
  }
  function expireHomeTick(){
    clearTimeout(tickExpiry);tickExpiry=null;
    if(disposed)return;
    if(!freshHomeTick()){
      acceptedTick=null;window.amyfxCurrentPrice=null;
      if(window.AmyFXMarketState)window.AmyFXMarketState={...window.AmyFXMarketState,quoteLive:false,currentPrice:null};
      render();
    }else tickExpiry=setTimeout(expireHomeTick,Math.max(1,acceptedTick.timestamp+90000-Date.now()));
  }
  async function syncDealingRangeFromServer(){
    if(disposed||drSyncInFlight||typeof fetch!=='function')return;
    if(Date.now()-drSyncAt<120000&&resolveHomeDealingRange())return;
    drSyncInFlight=true;
    drSyncAt=Date.now();
    try{
      const data=await loadLocalMarketContext();
      const ctx=data?.context;
      if(!ctx||disposed)return;
      window.amyfxLastContext=ctx;
      const dr=navigatorRange(ctx)||ctx?.m15?.dealingRange||ctx?.amy?.levels?.dealingRange||ctx?.dealingRange;
      if(dr){
        window.amyfxLastDealingRange=dr;
        try{
          if(typeof localStorage!=='undefined')localStorage.setItem('amyfx.biquote.market-context.v1',JSON.stringify(ctx));
        }catch(_){}
        const livePx=Number(window.amyfxCurrentPrice)||Number(ctx.price);
        if(Number.isFinite(livePx)&&livePx>0&&$('home-chart-dealing-range-badge')){
          updateDealingRangeBadge($('home-chart-dealing-range-badge'),livePx,dr);
        }
      }
    }catch(_){}
    finally{drSyncInFlight=false;}
  }
  let migration={ready:false};
  if(window.AmyCandleChart&&window.AmyPracticeDrawing&&window.AmyStudioTools){
    try{migration=migrateHomeDrawings(window.localStorage,window.AmyPracticeDrawing.normalizeDrawing);}catch(_){}
  }
  try {
    view=createPriceChart($('home-price-chart'),{touchAxes:true,mode:'home',storageKey:'amyfx.home.drawings.v1',allowHomeStudio:migration.ready});
  }
  catch { $('home-price-chart').textContent='Chart tidak tersedia. Coba muat ulang aplikasi.';return ()=>{}; }
  function clearSimPriceLines(){
    if(!view?.series)return;
    simPriceLines.forEach(line=>{try{view.series.removePriceLine(line);}catch(_){}});
    simPriceLines=[];
  }
  function renderSimPriceLines(positions){
    clearSimPriceLines();
    if(!view?.series||!Array.isArray(positions)||!positions.length)return;
    const isLight=document.documentElement.dataset.amyfxTheme==='light'||document.documentElement.dataset.theme==='light';
    positions.forEach(pos=>{
      if(!Number.isFinite(Number(pos?.entryPrice)))return;
      const isBuy=pos.side==='BUY';
      const isProfit=Number(pos.pnlUsd)>=0;
      const entryColor=isProfit?(isLight?'#15803d':'#22c55e'):(isLight?'#dc2626':'#f87171');
      try{
        simPriceLines.push(view.series.createPriceLine({
          price:Number(pos.entryPrice),
          color:entryColor,
          lineWidth:2,
          lineStyle:2,
          axisLabelVisible:true,
          title:`${pos.side} ${Number(pos.lot).toFixed(2)} · ${pos.pnlText||''}`
        }));
      }catch(_){}
      if(Number.isFinite(Number(pos.tp))&&Number(pos.tp)>0){
        try{
          simPriceLines.push(view.series.createPriceLine({
            price:Number(pos.tp),
            color:isLight?'#0f766e':'#34d399',
            lineWidth:1,
            lineStyle:3,
            axisLabelVisible:true,
            title:`TP ${isBuy?'BUY':'SELL'}`
          }));
        }catch(_){}
      }
      if(Number.isFinite(Number(pos.sl))&&Number(pos.sl)>0){
        try{
          simPriceLines.push(view.series.createPriceLine({
            price:Number(pos.sl),
            color:isLight?'#b91c1c':'#fb7185',
            lineWidth:1,
            lineStyle:3,
            axisLabelVisible:true,
            title:`SL ${isBuy?'BUY':'SELL'}`
          }));
        }catch(_){}
      }
    });
  }
  function handleSimPositionsEvent(event){
    renderSimPriceLines(event?.detail?.positions||[]);
  }
  if(view?.surface&&migration.ready){
    try{drawingTool=mountHomeDrawingControls(root,view,migration);}catch(_){}
  }
  if(!drawingTool&&migration.reason&&$('home-chart-drawing-status')){
    $('home-chart-drawing-status').textContent='Drawing tidak tersedia; data gambar lama tetap tersimpan.';
  }
  const fsTeardown=mountHomeFullscreen(root,view,drawingTool);
  function startBrowserLivePriceStream(){
    if(typeof window==='undefined')return;
    if(window.AmyLivePrice?.connect){try{window.AmyLivePrice.connect()}catch{};return;}
    if(es)return;
    const stop=subscribeBiquotePrice();
    es={close:stop};
  }
  function render(degraded=false){
    const tf=$('home-chart-tf').value;
    const closed=!isGoldMarketOpen(Date.now()/1000);
    const matchingRaw=raw?.tf===tf?raw:null;
    const safeCandles=filterCandles(matchingRaw?.candles||[],closed,tf);
    const safeContext=filterCandles(matchingRaw?.context||[],closed,'H1');
    let result=null;
    try {
      result=analyze({...matchingRaw,candles:safeCandles,context:safeContext,tf,now:Date.now()/1000,degraded:degraded||matchingRaw?.degraded||false});
    } catch (_) {
      const candles=lenientCandles(safeCandles,tf);
      result={candles,tf,plan:null,sourceTime:candles.at(-1)?.time||null,fresh:!matchingRaw?.degraded};
    }
    view.draw(result,null);
    drawingTool?.setCandles(result.candles);
    drawingTool?.repaint();
    const last=result.candles.at(-1);
    const tick=!closed?freshHomeTick():null;
    const displayPrice=tick?tick.price:(last?last.close:null);
    if(!tick){
      window.amyfxCurrentPrice=null;
      if(window.AmyFXMarketState)window.AmyFXMarketState={...window.AmyFXMarketState,quoteLive:false,currentPrice:null};
    }
    if(displayPrice&&Number.isFinite(displayPrice)){
      try{if(typeof CustomEvent==='function')window.dispatchEvent(new CustomEvent('amyfx:home-chart-price',{detail:{price:displayPrice,closed,live:!!tick,timestamp:tick?.timestamp||null}}));}catch(_){}
    }
    $('home-chart-price').textContent=displayPrice?displayPrice.toFixed(2):'—';
    if($('home-chart-dealing-range-badge')){
      const dr = resolveHomeDealingRange();
      if(displayPrice) updateDealingRangeBadge($('home-chart-dealing-range-badge'), displayPrice, dr);
    }
    if(tick) view?.updateActiveCandle?.(tick.price,tick.timestamp);
    if($('home-chart-source')){
      if(tick){
        $('home-chart-source').textContent=tf+' · '+MARKET_SOURCE_LABEL+' · Live'+(raw?.historyLimited?' · Histori awal terbatas':'');
      }else if(!last){
        $('home-chart-source').textContent='Belum ada candle';
      }else if(closed){
        const timeStr=new Date((result.sourceTime||last.time)*1000).toLocaleString('id-ID',{timeZone:'Asia/Makassar',hour12:false});
        const isWeekend=isWeekendClosure(Date.now()/1000);
        const statusText=isWeekend?'Pasar Tutup (Akhir Pekan)':'Pasar Tutup';
        $('home-chart-source').textContent=`${tf} · ${MARKET_SOURCE_LABEL} · ${statusText} · Candle Terakhir ${timeStr} WITA`;
      }else{
        $('home-chart-source').textContent=`${tf} · ${MARKET_SOURCE_LABEL} · ${result.fresh?'Harga tertunda · Penutupan candle':'Referensi lama · Bukan harga live'}${raw?.historyLimited?' · Histori awal terbatas':''}`;
      }
    }
    if($('home-chart-note'))$('home-chart-note').textContent=result.plan?'Level entry, SL dan target: model ICT lokal, bukan setup Scalper server.':'';
    return Boolean(last);
  }
  function stop(){generation++;controller?.abort();clearTimeout(timer);}
  async function refresh(){
    if(disposed||document.hidden)return;
    stop();const id=generation,tf=$('home-chart-tf').value;
    if(requestedTf!==tf)drawingTool?.setTf(tf);
    requestedTf=tf;
    if(raw&&raw.tf!==tf)restoreTimeframeCache(tf);
    controller=new AbortController();const request=controller;
    const timeout=setTimeout(()=>request.abort(),20000);
    if ($('home-chart-refresh')) {
      $('home-chart-refresh').disabled=true;
      $('home-chart-refresh').classList?.add?.('is-loading');
    }
    if ($('home-chart-error')) $('home-chart-error').textContent='';
    if(raw)render();
    try {
      const isH1 = tf === 'H1';
      const shouldFetchH1 = !isH1 && (!h1Cache || (Date.now() - h1CacheTime > 300000));
      const [entry, context] = await Promise.all([
        loadCandles(tf, request.signal),
        isH1 ? null : (shouldFetchH1 ? loadCandles('H1', request.signal).catch(() => h1Cache || ({ candles: [], degraded: true })) : h1Cache)
      ]);
      if(disposed||id!==generation||$('home-chart-tf').value!==tf)return;
      if (isH1) {
        h1Cache = entry;
        h1CacheTime = Date.now();
      } else if (shouldFetchH1 && context) {
        h1Cache = context;
        h1CacheTime = Date.now();
      }
      const actualContext = isH1 ? entry : (context || h1Cache || { candles: [], degraded: true });
      const closed=!isGoldMarketOpen(Date.now()/1000);
      const safeEntryCandles=filterCandles(entry.candles,closed,tf);
      const safeContextCandles=filterCandles(actualContext.candles,closed,'H1');
      const next={candles:safeEntryCandles,context:safeContextCandles,tf,degraded:entry.degraded||actualContext.degraded,historyLimited:entry.historyLimited||actualContext.historyLimited};
      const result=analyze({...next,now:Date.now()/1000});
      const previous=raw?analyze({...raw,now:Date.now()/1000}):null;
      if(!result.candles.length||(previous&&raw?.tf===next.tf&&result.sourceTime<previous.sourceTime))throw Error('Candle tidak lengkap atau lebih lama');
      raw=next;render();
      syncDealingRangeFromServer();
    } catch {
      if(disposed||id!==generation||$('home-chart-tf').value!==tf)return;
      if(raw)raw.degraded=true;
      const hasCandle=render(true);
      $('home-chart-error').textContent=hasCandle?'Pembaruan gagal. Candle sebelumnya hanya sebagai referensi.':'Candle belum tersedia. Coba lagi nanti.';
    } finally {
      clearTimeout(timeout);
      if(!disposed&&id===generation){
        if ($('home-chart-refresh')) {
          $('home-chart-refresh').disabled=false;
          $('home-chart-refresh').classList?.remove?.('is-loading');
        }
        if(!document.hidden){
          const interval=isGoldMarketOpen(Date.now()/1000)?60000:300000;
          timer=setTimeout(refresh,interval);
        }
      }
    }
  }
  function change(){
    stop();
    const newTf = $('home-chart-tf').value;
    drawingTool?.setTf(newTf);
    requestedTf=newTf;
    restoreTimeframeCache(newTf);
    refresh();
  }
  function restoreTimeframeCache(newTf){
    const previous=raw;
    try {
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem(`amyfx.biquote.compat.candles.${newTf}`);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed?.values) && parsed.values.length > 0) {
            const closed = !isGoldMarketOpen(Date.now() / 1000);
            const candles = lenientCandles(filterCandles(parsed.values, closed, newTf), newTf);
            if(candles.length){
              raw = {
                candles,
                context: h1Cache?.candles || previous?.context || [],
                tf: newTf,
                degraded: true
              };
              render(true);
              return;
            }
          }
        }
      }
    } catch (_) {}
    if(previous&&previous.tf!==newTf){
      raw=null;
      render();
    }
  }
  function handleLiveTick(event){
    if(!isGoldMarketOpen(Date.now()/1000))return;
    const detail=event?.detail,now=Date.now();
    const price=Number(detail?.price),capturedAt=Number(detail?.timestamp||detail?.capturedAt);
    if(detail?.source!=='biquote-scorecm-v1'||detail?.symbol!=='XAU/USD'||!Number.isFinite(price)||price<=0||
       !Number.isFinite(capturedAt)||capturedAt<=0||capturedAt>now+5000||now-capturedAt>=90000||
       acceptedTick&&(capturedAt<acceptedTick.timestamp||capturedAt===acceptedTick.timestamp&&price===acceptedTick.price))return;
    acceptedTick={price,timestamp:capturedAt};
    window.amyfxCurrentPrice=price;
    publishHomeQuoteFreshness(price,capturedAt);
    clearTimeout(tickExpiry);tickExpiry=setTimeout(expireHomeTick,Math.max(1,capturedAt+90000-now));
    if($('home-chart-source'))$('home-chart-source').textContent=$('home-chart-tf').value+' · '+MARKET_SOURCE_LABEL+' · Live'+(raw?.historyLimited?' · Histori awal terbatas':'');
    const priceEl=$('home-chart-price');
    if(priceEl)priceEl.textContent=price.toFixed(2);
    const dr=resolveHomeDealingRange();
    const badgeEl=$('home-chart-dealing-range-badge');
    if(badgeEl)updateDealingRangeBadge(badgeEl,price,dr);
    if(!raw||raw.tf===$('home-chart-tf').value) view?.updateActiveCandle?.(price,capturedAt);
  }
  function visibility(){if(document.hidden)stop();else refresh();}
  function pageshow(event){if(event.persisted)refresh();}
  $('home-chart-refresh').addEventListener('click',refresh);
  $('home-chart-tf').addEventListener('change',change);
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('online',refresh);window.addEventListener('pagehide',stop);window.addEventListener('pageshow',pageshow);
  window.addEventListener('amyfx:twelvedata-price',handleLiveTick);
  window.addEventListener('amyfx:live-price-display',handleLiveTick);
  window.addEventListener('amyfx:sim-positions-updated',handleSimPositionsEvent);
  if(window.AmyHomeAccountCockpit?.getSnapshot?.()?.positions?.length){
    const snap=window.AmyHomeAccountCockpit.getSnapshot();
    renderSimPriceLines(snap.positions.map(p=>({...p,pnlText:window.AmyAccountSimEngine?.formatMoney?.(p.pnlUsd,{currency:snap.params.currency,usdIdrRate:snap.params.usdIdrRate,signed:true})||''})));
  }
  refresh();
  startBrowserLivePriceStream();
  const dispose=()=>{disposed=true;stop();clearTimeout(tickExpiry);tickExpiry=null;clearSimPriceLines();
    fsTeardown?.();
    drawingTool?.destroy();
    view.destroy();
    if(es){
      try{es.close();}catch(_){}
      es=null;
      window.__amyFxHomeSseStarted=false;
    }
    $('home-chart-refresh').removeEventListener('click',refresh);$('home-chart-tf').removeEventListener('change',change);
    document.removeEventListener('visibilitychange',visibility);window.removeEventListener('online',refresh);
    window.removeEventListener('pagehide',stop);window.removeEventListener('pageshow',pageshow);
    window.removeEventListener('amyfx:twelvedata-price',handleLiveTick);
    window.removeEventListener('amyfx:live-price-display',handleLiveTick);
    window.removeEventListener('amyfx:sim-positions-updated',handleSimPositionsEvent);
  };
  dispose.getTimeframe=()=>requestedTf;
  return dispose;
}
window.AmyHomeChart={mount:mountHomeChart,isWeekendClosure,isGoldMarketOpen,filterCandles};
