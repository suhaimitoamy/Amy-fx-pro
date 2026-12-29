import {exactCalendarEvents,readBiquoteCalendar} from '../../../shared/biquote-intel.js';
import {bindMapScreen,renderMap} from './map-screen.js';
import {createIndicatorReader} from './mapping-inputs.js';
import {evaluateMappingNewsLock} from '../engine/cockpit-bridge-helpers.js';
import {readDailyCircuitBreaker,computeMacroGoldBridge} from './mapping-quant-engine.js';

const $=id=>document.getElementById(id);
const read=createIndicatorReader();
const WITA_CLOCK_FMT=new Intl.DateTimeFormat('id-ID',{timeZone:'Asia/Makassar',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
let context=null,state=null,frame=0;
function stored(key){
  try{return JSON.parse(localStorage.getItem(key));}catch{return null;}
}

function notify(alerts){
  for(const alert of alerts){
    const url=location.href.split('#')[0]+'#Dashboard';
    if(window.Android?.showNotificationWithUrl) window.Android.showNotificationWithUrl(alert.title,alert.body,url);
    else if(window.Notification?.permission==='granted'){
      try{new Notification(alert.title,{body:alert.body,tag:alert.poiId});}catch{}
    }
  }
}

function syncAlarm(){
  const button=$('btn-adp-alarm'),price=state?.executionPlan.alarm;
  if(button.hidden || !Number.isFinite(price)) return;
  const active=window.AmyPriceAlertManager?.getAlerts()?.some(a=>a.status==='ACTIVE' && Math.abs(a.targetPrice-price)<.005);
  button.classList.toggle('is-armed',!!active);
  button.textContent=(active?'Kelola alarm':'Pasang alarm')+' · '+price.toFixed(2);
}

function refresh(){
  const nowMs=Date.now(),tickAt=window.amyfxTickAt;
  const candles=context?.amy?.chartCandles||{};
  const inputs={nowMs,warmup:context?.mappingHistory,h1HistoryEvidence:context?.h1HistoryEvidence,daily:context?.mappingDaily,calendarRules:context?.calendarRules,h1Candles:candles.H1,m15Candles:candles.M15,m5Candles:candles.M5};
  const {ngM15}=read({...inputs,h1Candles:[],m5Candles:[]});
  const daily=readDailyCircuitBreaker();
  const events=exactCalendarEvents(readBiquoteCalendar(),nowMs);
  const news=evaluateMappingNewsLock(events,nowMs);
  const macro=computeMacroGoldBridge({kompasBridge:stored('amy_kompas_macro_bridge_v1'),macroSnapshot:stored('amy_macro_snapshot_v1'),nowMs});
  const newsStatus=news.locked || macro?.isNewsLock?'NEWS_LOCK':
    news.level==='WARN' && context?.news?.status==='SAFE'?'UPCOMING':!events.length?'UNVERIFIED':context?.news?.status;
  const livePrice=nowMs-tickAt<90000 && tickAt<=nowMs+5000?Number(window.amyfxCurrentPrice):NaN;
  state=renderMap({...inputs,ngM15,livePrice,tickAt,newsStatus,dailyGuard:daily.status,dailyNote:daily.detail,
    degraded:!context?.fresh || context.degraded || context.staleFallback},'AUTO',news.message||context?.news?.note);
  const projection={at:nowMs,fresh:state.decision?.fresh===true,price:Number.isFinite(livePrice)?livePrice:null,bias:state.regime?.label,phase:state.phase?.name,narrative:String(state.context?.narrative||'').slice(0,1000),areas:(state.observation?.areas||[]).slice(0,12).map(z=>({kind:z.kind,lo:z.lo,hi:z.hi,status:z.status}))};
  state.assistantObservation=projection;
  try{localStorage.setItem('amyfx.biquote.public-observation.v1',JSON.stringify(projection));}catch{}
  window.AmyAdaptivePlaybook=state;
  window.dispatchEvent(new CustomEvent('amyfx:liquidity-map'));
  $('nav-time').textContent=WITA_CLOCK_FMT.format(nowMs)+' WITA';
  syncAlarm();
}

function flushLivePriceTick(){
  frame=0;
  if(!document.hidden) refresh();
}
function handleLivePriceTick(){
  if(!document.hidden && !frame) frame=requestAnimationFrame(flushLivePriceTick);
}
bindMapScreen(refresh,notify);
window.addEventListener('amyfx:market-context',event=>{context=event.detail;refresh();});
window.addEventListener('amyfx:twelvedata-price',handleLivePriceTick);
window.addEventListener('amyfx:live-price-display',handleLivePriceTick);
window.addEventListener('amyfx:price-alerts-updated',syncAlarm);
window.addEventListener('storage',handleLivePriceTick);
window.addEventListener('offline',()=>{context=null;refresh();});
document.addEventListener('visibilitychange',handleLivePriceTick);
setInterval(()=>{if(!document.hidden) refresh();},5000);
refresh();
