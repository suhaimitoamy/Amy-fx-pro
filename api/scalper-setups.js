import {handlePresence} from '../lib/fcm/presence.mjs';
import {previousPair} from '../app/src/main/assets/apps/shared/market-time.js';
import { analyzeLiquidityMap } from '../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js';
import { calculateNextGenIndicators } from '../app/src/main/assets/apps/mapping/js/ict-workspace/nextgen-indicators.js';
import { buildMarketContext, isGoldMarketOpen, synthesizeD1FromH1 } from '../lib/scalper-engine/market-context.mjs';
import { evaluateSixDrivers, SIX_ENGINE_VERSION } from '../lib/scalper-engine/six-drivers.mjs';
import { analyzeAdaptivePlaybook, ADAPTIVE_TRAIL_MODES } from '../app/src/main/assets/apps/mapping/js/ict-workspace/adaptive-playbook-engine.js';
import { createIndicatorReader } from '../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-inputs.js';
import {
  handleFcmRegister,
  handleAlertSync,
  handleFcmTest,
  handleAlertCron
} from '../lib/fcm/handlers.mjs';

let cachePayload = null;
let watchInputs = null;

function sendWatch(req,res,payload,inputs) {
  const cost=Number(req.query?.cost ?? 0.35);
  if (!Number.isFinite(cost) || cost<0 || !inputs) return res.status(400).end();
  const {fresh,degraded,session}=payload.context;
  const map=analyzeLiquidityMap({...inputs,cost,nowMs:Date.now()});
  const liquidityMap={decision:map.decision,bias:map.bias,cost,range:map.range,
    pending:map.decision.code==='WAIT_RETRACEMENT'?map.plan:null,
    executionPlan:map.decision.confirmed?map.executionPlan:null};
  res.setHeader('Cache-Control','private, no-store');
  return res.status(200).json({ok:true,context:{fresh,degraded,session,liquidityMap}});
}

async function loadWatchSnapshot(req) {
  const now = Date.now();
  const nowSec = Math.floor(now / 1000);
  const marketOpen = isGoldMarketOpen(nowSec);
  if (!marketOpen) {
    return { nowMs: now, marketOpen: false, isStale: false, inputs: {}, livePrice: NaN, recentPriceBars: [] };
  }

  const host = req?.headers?.host || (process.env.VERCEL_URL ? process.env.VERCEL_URL : 'amy-fx.vercel.app');
  const protocol = host.startsWith('localhost') || host.startsWith('127.') || host.startsWith('10.') || host.startsWith('192.') ? 'http' : 'https';
  const baseUrl = `${protocol}://${host}`;
  const [res15, res5, res60, resD1, res1m, calRes] = await Promise.all([
    fetchWithAbort(`${baseUrl}/api/twelvedata?symbol=XAU/USD&interval=15min&outputsize=160`),
    fetchWithAbort(`${baseUrl}/api/twelvedata?symbol=XAU/USD&interval=5min&outputsize=160`),
    fetchWithAbort(`${baseUrl}/api/twelvedata?symbol=XAU/USD&interval=1h&outputsize=168`),
    fetchWithAbort(`${baseUrl}/api/twelvedata?symbol=XAU/USD&interval=1day&outputsize=10`),
    fetchWithAbort(`${baseUrl}/api/twelvedata?symbol=XAU/USD&interval=1min&outputsize=15`),
    fetchWithAbort(`${baseUrl}/api/calendar`)
  ]);

  const m15 = convertCandles(res15?.values || res15, 900, 180);
  const m5 = convertCandles(res5?.values || res5, 300, 180);
  const h1 = convertCandles(res60?.values || res60, 3600, 180);
  let d1 = convertCandles(resD1?.values || resD1, 86400, 180);
  if ((!d1 || !d1.length) && h1 && h1.length >= 12) {
    d1 = synthesizeD1FromH1(h1, nowSec);
  }
  const calendar = Array.isArray(calRes) ? calRes : (Array.isArray(calRes?.events) ? calRes.events : []);
  d1=sessionDays(resD1?.staleFallback?[]:d1,h1,nowSec);
  const context = buildMarketContext({ h1, m15, m5, d1, calendar, nowSeconds: nowSec });
  const degraded = [res5, res15, res60, res1m].some(r => !r || r.staleFallback ||
    /stale|offline|degraded/i.test([r.source, r.amyfxCacheState].join(' ')));
  const raw1m = Array.isArray(res1m) ? res1m : Array.isArray(res1m?.values) ? res1m.values : [];
  const recentPriceBars = raw1m
    .filter(v => v && !v.amyfxSyntheticCurrent && !v.synthetic && !v.staleFallback && v.datetime)
    .map(v => {
      const rawDt = String(v.datetime).trim();
      const dt = /Z$|[+-]\d{2}:?\d{2}$/.test(rawDt) ? rawDt : `${rawDt.replace(' ', 'T')}Z`;
      const tMs = new Date(dt).getTime();
      return { tMs, h: Number(v.high), l: Number(v.low), c: Number(v.close), is_closed:v.is_closed!==false && v.isClosed!==false };
    })
    .filter(b => Number.isFinite(b.tMs) && b.c > 0)
    .sort((a, b) => a.tMs - b.tMs);

  const quote = recentPriceBars.at(-1);
  if (res1m?.meta?.interval && res1m.meta.interval!=='1min' ||
      res1m?.meta?.symbol && res1m.meta.symbol.replace('/','')!=='XAUUSD' ||
      quote && (quote.tMs%60000 || recentPriceBars.some(b=>b.tMs===quote.tMs && (b.h!==quote.h||b.l!==quote.l||b.c!==quote.c)))) {
    return {nowMs:now,marketOpen:true,isStale:true,inputs:{},livePrice:NaN,recentPriceBars:[]};
  }
  const livePrice = quote && quote.tMs <= now + 5000 && now - quote.tMs < 90_000 ? quote.c : NaN;
  const inputs = {
    h1Candles: h1,
    m15Candles: m15,
    m5Candles: m5,
    daily: d1.slice(-10),
    nowMs: now,
    newsStatus: context.news?.status || 'UNVERIFIED',
    degraded: degraded || !context.fresh
  };
  const { ngM15 } = createIndicatorReader(calculateNextGenIndicators)(inputs);
  const isStale = !Number.isFinite(livePrice) || degraded || !context.fresh || context.session === 'PASAR TUTUP' || !m5.length || !m15.length || !h1.length;

  return {
    nowMs: now,
    marketOpen: context.session !== 'PASAR TUTUP' && isGoldMarketOpen(nowSec),
    isStale,
    livePrice,
    recentPriceBars,
    quoteAt: quote?.tMs || 0,
    inputs: { ...inputs, ngM15 }
  };
}
let cacheTime = 0;
const CACHE_TTL_MS = 60000; // 1-minute in-memory cache (twelvedata route already caches candles)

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

function convertCandles(vals, dur, maxBars = 200) {
  const list = Array.isArray(vals) ? vals : (vals && Array.isArray(vals.values) ? vals.values : []);
  const mapped = [];
  for (const v of list) {
    if (!v || v.amyfxSyntheticCurrent || v.synthetic) continue;
    const rawDt = String(v.datetime || '').trim();
    if (!rawDt || v.is_closed === false || v.isClosed === false) continue;
    const dt = (/Z$|[+-]\d{2}:?\d{2}$/.test(rawDt) ? rawDt : `${rawDt.replace(' ', 'T')}Z`);
    const openTime = Math.floor(new Date(dt).getTime() / 1000);
    if (!Number.isFinite(openTime) || openTime <= 0 || openTime + dur > Date.now()/1000) continue;
    if (dur < 86400 && isWeekendClosure(openTime)) continue;
    mapped.push({
      open_time: openTime,
      close_time: openTime + dur,
      open: parseFloat(v.open) || 0,
      high: parseFloat(v.high) || 0,
      low: parseFloat(v.low) || 0,
      close: parseFloat(v.close) || 0,
      is_closed: true
    });
  }
  const unique=new Map();
  for(const row of mapped){
    const old=unique.get(row.open_time);
    if(old && ['high','low','open','close'].some(k=>old[k]!==row[k])) return [];
    unique.set(row.open_time,row);
  }
  return [...unique.values()].sort((a,b)=>a.open_time-b.open_time).slice(-maxBars);
}

function sessionDays(daily,hours,now){
  const pair=previousPair({at:now,daily,bars:hours});
  const older=daily.filter(b=>b.close_time<=now && (!pair || b.close_time<=pair.start));
  return pair?[...older,{...pair,open_time:pair.start,close_time:pair.end,is_closed:true,
    open:hours.find(b=>b.open_time>=pair.start)?.open??daily.find(b=>b.open_time===pair.start)?.open,
    close:hours.findLast(b=>b.close_time<=pair.end)?.close??daily.find(b=>b.open_time===pair.start)?.close}]:older;
}

async function fetchWithAbort(url, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    return await res.json();
  } catch (_) {
    return {};
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Accept, Content-Type, x-amy-device-token, Authorization, x-amy-cron-secret');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const fcmRoute = String(req.query?.__route || '').trim();
  if (['presence','admin-stats'].includes(fcmRoute)) return handlePresence(req,res,fcmRoute==='admin-stats');
  if (fcmRoute === 'fcm-register') return handleFcmRegister(req, res);
  if (fcmRoute === 'alert-sync') return handleAlertSync(req, res);
  if (fcmRoute === 'fcm-test') return handleFcmTest(req, res);
  if (fcmRoute === 'alert-cron') {
    return handleAlertCron(req, res, {
      loadMarketSnapshot: async () => loadWatchSnapshot(req)
    });
  }

  if (req.method !== 'GET') {
    res.status(405).json({ error: 'method_not_allowed' });
    return;
  }

  const now = Date.now();
  const watching=req.query?.mode==='watch';
  if (cachePayload && (now - cacheTime < CACHE_TTL_MS)) {
    if (watching) return sendWatch(req,res,cachePayload,watchInputs);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
    res.status(200).json(cachePayload);
    return;
  }

  try {
    const host = req?.headers?.host || (process.env.VERCEL_URL ? process.env.VERCEL_URL : 'amy-fx.vercel.app');
    const protocol = host.startsWith('localhost') || host.startsWith('127.') || host.startsWith('10.') || host.startsWith('192.') ? 'http' : 'https';
    const baseUrl = `${protocol}://${host}`;
    const nowSec = Math.floor(now / 1000);
    const closedOrWeekend = !isGoldMarketOpen(nowSec) || isWeekendClosure(nowSec - 12 * 3600);
    const size15 = closedOrWeekend ? 350 : 160;
    const size5 = closedOrWeekend ? 800 : 160;
    const size60 = closedOrWeekend ? 200 : 168;
    // A single request per interval. Preserve the original execution windows below.
    const history={M5:800,M15:600,H1:720};
    const [res15, res5, res60, resD1, calRes] = await Promise.all([
      fetchWithAbort(`${baseUrl}/api/twelvedata?symbol=XAU/USD&interval=15min&outputsize=${history.M15}`),
      fetchWithAbort(`${baseUrl}/api/twelvedata?symbol=XAU/USD&interval=5min&outputsize=${history.M5}`),
      fetchWithAbort(`${baseUrl}/api/twelvedata?symbol=XAU/USD&interval=1h&outputsize=${history.H1}`),
      fetchWithAbort(`${baseUrl}/api/twelvedata?symbol=XAU/USD&interval=1day&outputsize=10`),
      fetchWithAbort(`${baseUrl}/api/calendar`)
    ]);

    const recent=(response,n)=>{
      const list=Array.isArray(response)?response:response?.values;
      if(!Array.isArray(list))return [];
      return list[0]?.datetime<list.at(-1)?.datetime?list.slice(-n):list.slice(0,n);
    };
    const m15 = convertCandles(recent(res15,size15), 900, 180);
    const m5 = convertCandles(recent(res5,size5), 300, 180);
    const h1 = convertCandles(recent(res60,size60), 3600, 180);
    let d1 = convertCandles(resD1?.values || resD1, 86400, 180);
    if ((!d1 || !d1.length) && h1 && h1.length >= 12) {
      d1 = synthesizeD1FromH1(h1, nowSec);
    }

    // Jika TwelveData gagal / rate limit (429) dan candle tidak lengkap, gunakan cachePayload jika ada
    if ((!m15.length || !h1.length) && cachePayload) {
      console.warn('scalper-setups: Incomplete candle data from TwelveData (rate limit / error), serving stale cachePayload');
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
      res.status(200).json({
        ...cachePayload,
        staleFallback: true,
        warning: 'TwelveData rate limit / temporary failure, serving cached setups'
      });
      return;
    }

    const calendar = Array.isArray(calRes) ? calRes : (Array.isArray(calRes?.events) ? calRes.events : []);

    d1=sessionDays(resD1?.staleFallback?[]:d1,h1,nowSec);
    const context = buildMarketContext({ h1, m15, m5, d1, calendar, nowSeconds: nowSec });
    const driverEvaluation = evaluateSixDrivers({ m15, m5, h1, d1, context, nowSeconds: nowSec });

    const liveTickPrice = m5.at(-1)?.close || Number(context?.price) || m15.at(-1)?.close || NaN;
    const degraded = [res5,res15,res60].some(r => !r || r.staleFallback ||
      /stale|offline|degraded/i.test([r.source,r.amyfxCacheState].join(' ')));
    context.degraded = degraded;
    context.mappingDaily = d1.slice(-10);
    const pack=(response,sec,count)=>convertCandles(recent(response,count),sec,count)
      .map(({open_time:t,open:o,high:h,low:l,close:c})=>({t,o,h,l,c}));
    context.mappingHistory={H1:pack(res60,3600,history.H1),M15:pack(res15,900,history.M15),M5:pack(res5,300,history.M5)};
    const inputs = {h1Candles:h1,m15Candles:m15,m5Candles:m5,nowMs:now,daily:context.mappingDaily};
    const {ngH1,ngM15,ngM5} = createIndicatorReader(calculateNextGenIndicators)(inputs);
    const adaptivePlaybook = analyzeAdaptivePlaybook({
      ...inputs, ngH1, ngM15, ngM5, livePrice: liveTickPrice,
      newsStatus: context.news?.status, degraded: degraded || !context.fresh,
      trailMode: ADAPTIVE_TRAIL_MODES.R_STEP
    });
    context.adaptivePlaybook = adaptivePlaybook;
    const map = analyzeLiquidityMap({...inputs,ngM15,livePrice:liveTickPrice,
      newsStatus:context.news?.status,degraded:degraded || !context.fresh});
    context.liquidityMap = {decision:map.decision,poi:map.poi,bias:map.bias,range:map.range,phase:map.phase,
      dol:map.dol,tapTime:map.tapTime,
      executionPlan:map.decision.confirmed ? map.executionPlan : null};

    const z=map.poi;
    const poiList=z?.role==='POI' && ['IN_POI','WAIT_MSS'].includes(map.decision.code) &&
      (map.decision.code==='IN_POI' || map.tapTime===m5.at(-1)?.open_time)
      ? [{id:map.decision.id,tf:'M15',kind:z.kind,side:z.side,low:z.lo,high:z.hi,ce:z.ce,label:z.kind+' M15'}] : [];
    context.poiList = poiList;
    if (context.amy) context.amy.poiList = poiList;

    // 15-minute high/low envelope so background workers never miss intrabar touches between M15 polls
    const latestM15Bar = m15.at(-1) || null;
    const recentM5Bars = m5.slice(-3);
    const recentHighs = [latestM15Bar?.high, ...recentM5Bars.map(c => c?.high)].filter(v => Number.isFinite(v) && v > 0);
    const recentLows = [latestM15Bar?.low, ...recentM5Bars.map(c => c?.low)].filter(v => Number.isFinite(v) && v > 0);
    if (recentHighs.length && recentLows.length) {
      const recentWindow = {
        high: Number(Math.max(...recentHighs).toFixed(2)),
        low: Number(Math.min(...recentLows).toFixed(2)),
        fromTime: recentM5Bars[0]?.open_time || latestM15Bar?.open_time || null,
        toTime: recentM5Bars.at(-1)?.close_time || latestM15Bar?.close_time || null
      };
      context.recentWindow = recentWindow;
      if (context.amy) context.amy.recentWindow = recentWindow;
    }

    const isMarketClosed = context.session === 'PASAR TUTUP' || !isGoldMarketOpen(nowSec);
    const active = [];
    if (!isMarketClosed) {
      // 1. Sinyal engine legacy (amy_entry_v3 / Pullback CISD) dinonaktifkan permanen
      // Sistem notifikasi kini 100% didedikasikan untuk siklus POI M5 & M15 (FVG & OB)

      // 2. Evaluasi Six Drivers Turnamen (Silent server policy: hanya emit setup CONFIRMED)
      for (const driver of driverEvaluation.drivers || []) {
        if (driver.plan && driver.state === 'CONFIRMED') {
          const rawFormedAt = driver.plan.formedAt;
          const formedAtNum = Number(rawFormedAt);
          const parsedFormedSec = rawFormedAt != null && rawFormedAt !== '' && Number.isFinite(formedAtNum)
            ? (formedAtNum > 1e12 ? Math.floor(formedAtNum / 1000) : Math.floor(formedAtNum))
            : (rawFormedAt ? Math.floor(new Date(rawFormedAt).getTime() / 1000) : NaN);
          const formedAtSec = Number.isFinite(parsedFormedSec) && parsedFormedSec > 0
            ? parsedFormedSec
            : (m15.at(-1)?.close_time || m15[0]?.close_time || nowSec);
          const setupId = driver.setupId || `${driver.id}_${driver.plan.direction}_${formedAtSec}`;
          const isConfirmed = true;
          const actualEntry = driver.plan.confirmedEntry
            ? driver.plan.confirmedEntry
            : driver.plan.entry;
          const actualRisk = Math.abs(actualEntry - driver.plan.stopLoss);
          const dirSign = driver.plan.direction === 'BUY' ? 1 : -1;
          const actualTarget = actualRisk > 0
            ? Math.round((actualEntry + dirSign * actualRisk * driver.rr) * 10000) / 10000
            : driver.plan.target;

          active.push({
            id: setupId,
            engineVersion: SIX_ENGINE_VERSION,
            schemaVersion: 3,
            model: driver.id,
            driverId: driver.id,
            driverName: driver.name,
            timeframe: 'M15',
            symbol: 'XAU/USD',
            direction: driver.plan.direction,
            status: 'ACTIVE',
            recommendationStatus: 'VALID',
            entry: actualEntry,
            stopLoss: driver.plan.stopLoss,
            sl: driver.plan.stopLoss,
            target: actualTarget,
            tp1: actualTarget,
            target2: driver.plan.tp2 || null,
            tp2: driver.plan.tp2 || null,
            realRr: driver.plan.rrReal || driver.rr,
            limitEntry: driver.plan.entry,
            marketEntry: driver.plan.marketEntry || actualEntry,
            dualEntry: driver.plan.dualEntry || null,
            risk: actualRisk > 0 ? Math.round(actualRisk * 100) / 100 : 1.5,
            priority: 2,
            note: 'Konfirmasi M5 close terpicu · Market Execution',
            createdAt: new Date(formedAtSec * 1000).toISOString()
          });
        }
      }

      active.sort((a, b) => (a.priority || 99) - (b.priority || 99));
    }

    const payload = {
      ok: true,
      mode: 'market_context',
      context,
      adaptivePlaybook,
      event: context.event || null,
      generatedAt: new Date(nowSec * 1000).toISOString(),
      primary: active[0] || null,
      driverEvaluation,
      enabledDrivers: {},
      active,
      history: [],
      recent: [],
      historyCount: 0,
      limits: { recommendedActive: null, riskUnits: null, history: 100 },
      engine: {
        status: 'COMPLETED',
        completed_at: new Date(nowSec * 1000).toISOString(),
        result: {
          engine: 'amyfx-gold-context-v1',
          driverEvaluation,
          adaptivePlaybook,
          context,
          news: context.news,
          event: context.event || null
        }
      }
    };

    watchInputs={...inputs,ngM15,livePrice:liveTickPrice,newsStatus:context.news?.status,
      degraded:degraded || !context.fresh || !calRes};
    cachePayload = payload;
    cacheTime = now;
    if (watching) return sendWatch(req,res,payload,watchInputs);

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
    res.status(200).json(payload);
  } catch (err) {
    console.error('scalper-setups error:', err);
    if (cachePayload) {
      console.warn('scalper-setups: Recovering with cached payload after error');
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
      res.status(200).json({
        ...cachePayload,
        staleFallback: true,
        warning: 'Engine error, serving cached setups'
      });
      return;
    }
    res.status(500).json({
      error: 'scalper_setups_failed',
      detail: String(err?.message || err)
    });
  }
}
