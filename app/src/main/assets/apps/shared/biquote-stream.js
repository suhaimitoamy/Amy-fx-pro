import {validBiquoteQuote,MARKET_SOURCE_ID,BIQUOTE_ORIGIN} from './biquote-feed.js';
import {closedHour} from './market-time.js';
const RS='\x1e';
const websocketUrl='wss://biquote.io/hubs/tick';
let socket=null,retry=null,poll=null,heartbeat=null,watchdog=null,request=null,generation=0,failures=0,last=0,lastPrice=null,buffer='',handshake=false;
let lastWsAt=0,wsTimestamp=0,wsPrice=null,startedAt=0,lastFallbackAt=0;
let listeners=new Set();
const marketClosed=()=>closedHour(Date.now()/1000,{sundayOpenNY:18});
function emit(status,message){
 try{window.__amyFxLiveWsStatus={status,source:MARKET_SOURCE_ID,message};window.dispatchEvent(new CustomEvent('amyfx:twelvedata-status',{detail:window.__amyFxLiveWsStatus}));}catch{}
}
function accept(raw,via){
 const tick=validBiquoteQuote(raw);
 if(!tick||marketClosed())return false;
 if(via==='ws'&&tick.timestamp>=last&&Date.now()-tick.timestamp<15000&&(tick.timestamp>wsTimestamp||(tick.timestamp===wsTimestamp&&tick.price!==wsPrice))){
  wsTimestamp=tick.timestamp;wsPrice=tick.price;lastWsAt=Math.min(Date.now(),tick.timestamp);failures=0;
  clearTimeout(poll);poll=null;request?.abort();
 }
 if(tick.timestamp<last||(tick.timestamp===last&&tick.price===lastPrice))return false;
 last=tick.timestamp;lastPrice=tick.price;
 const detail={...tick,transport:via};
 window.__amyFxLiveWsStatus={status:via==='ws'?'SUBSCRIBED':'FALLBACK',...detail};
 window.dispatchEvent(new CustomEvent('amyfx:price-tick',{detail}));
 window.dispatchEvent(new CustomEvent('amyfx:twelvedata-price',{detail}));
 for(const fn of listeners)fn(detail);
 return true;
}
function stopTransport(){
 generation++;clearTimeout(retry);clearTimeout(poll);clearInterval(heartbeat);clearInterval(watchdog);
 retry=poll=heartbeat=watchdog=null;
 request?.abort();request=null;handshake=false;
 const s=socket;socket=null;if(s)try{s.close();}catch{}
}
function wsHealthy(){return !!socket&&handshake&&lastWsAt>0&&Date.now()-lastWsAt<15000;}
function scheduleFallback(g,delay=10000){
 if(poll||request||g!==generation||document.hidden||!listeners.size||marketClosed()||wsHealthy())return;
 const wait=Math.max(delay,10000-(Date.now()-lastFallbackAt),0);
 poll=setTimeout(async()=>{
  poll=null;if(g!==generation||document.hidden||marketClosed()||wsHealthy())return;
  const controller=new AbortController();request=controller;lastFallbackAt=Date.now();
  const timeout=setTimeout(()=>controller.abort(),10000);
  try{const r=await fetch(BIQUOTE_ORIGIN+'/api/XAUUSD?allowStale=false',{signal:controller.signal,cache:'no-store'});if(r.ok){const raw=await r.json();if(g===generation&&!controller.signal.aborted&&!wsHealthy())accept(raw,'rest');}}catch{}
  finally{clearTimeout(timeout);if(request===controller)request=null;}
  if(g===generation&&!wsHealthy())scheduleFallback(g);
 },wait);
}
function supervise(g,s){
 if(g!==generation||document.hidden||!listeners.size)return;
 if(marketClosed()){startedAt=Date.now();lastWsAt=0;clearTimeout(poll);poll=null;request?.abort();return;}
 const elapsed=Date.now()-(lastWsAt||startedAt);
 if(elapsed>=15000){if(Date.now()-last>=90000)emit('STALE','Harga Biquote tidak mengalir; mencoba pemulihan.');scheduleFallback(g,0);}
 if(elapsed>=30000&&socket===s&&s){reconnect(g,s);try{s.close();}catch{} }
}
function reconnect(g,s){
 if(g!==generation||socket!==s)return;
 socket=null;handshake=false;clearInterval(heartbeat);clearInterval(watchdog);heartbeat=watchdog=null;
 emit('CLOSED','Menyambungkan ulang harga Biquote.');scheduleFallback(g,0);
 retry=setTimeout(()=>{retry=null;if(g===generation){
  clearTimeout(poll);poll=null;request?.abort();request=null;connect();
 }},Math.min(30000,2000*2**Math.min(failures++,4)));
}
function connect(){
 if(socket||retry||watchdog||document.hidden||!listeners.size)return;
 const g=++generation;handshake=false;buffer='';startedAt=Date.now();lastWsAt=0;wsTimestamp=0;wsPrice=null;
 emit('CONNECTING','Menghubungkan Biquote.');
 if(typeof WebSocket!=='function'){watchdog=setInterval(()=>{if(!marketClosed())scheduleFallback(g,0);},5000);scheduleFallback(g,0);return;}
 const send=(s,obj)=>s.send(JSON.stringify(obj)+RS);
 try{
  const s=new WebSocket(websocketUrl);socket=s;
  watchdog=setInterval(()=>supervise(g,s),5000);
  s.onopen=()=>{if(g===generation)send(s,{protocol:'json',version:1});}
  s.onmessage=event=>{
   if(g!==generation||socket!==s||typeof event.data!=='string')return;
   buffer+=event.data;if(buffer.length>262144){s.close();return}
   let end;while((end=buffer.indexOf(RS))>=0){
    const frame=buffer.slice(0,end);buffer=buffer.slice(end+1);if(!frame)continue;
    try{
     const d=JSON.parse(frame);
     if(!handshake&&!d.type){if(d.error){s.close();return}handshake=true;
       send(s,{type:1,target:'Subscribe',arguments:[['XAUUSD']],invocationId:'1'});
       send(s,{type:1,target:'GetLatestTick',arguments:['XAUUSD'],invocationId:'2'});
       heartbeat=setInterval(()=>{if(s.readyState===1)send(s,{type:6})},15000);continue;}
     if(d.type===1&&d.target==='ReceiveTick')accept(d.arguments?.[0],'ws');
     if(d.type===3&&d.invocationId==='2')accept(d.result,'ws');
     if(d.type===7)s.close();
    }catch{}
   }
  };
  s.onerror=()=>{if(g===generation&&socket===s)try{s.close()}catch{reconnect(g,s)}};
  s.onclose=()=>reconnect(g,s);
 }catch{if(g===generation){watchdog=setInterval(()=>{if(!marketClosed())scheduleFallback(g,0);},5000);scheduleFallback(g,0);}}
}
export function subscribeBiquotePrice(listener=()=>{}){
 listeners.add(listener);connect();
 return ()=>{listeners.delete(listener);if(!listeners.size)stopTransport()};
}
if(typeof document!=='undefined'){
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTransport();else if(listeners.size)connect()});
 window.addEventListener('pagehide',stopTransport);
 window.addEventListener('pageshow',()=>{if(listeners.size)connect()});
}
