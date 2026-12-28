import {validBiquoteQuote,MARKET_SOURCE_ID,BIQUOTE_ORIGIN} from './biquote-feed.js';
const RS='\x1e';
const websocketUrl='wss://biquote.io/hubs/tick';
let socket=null,retry=null,poll=null,heartbeat=null,generation=0,failures=0,last=0,lastPrice=null,buffer='',handshake=false;
let listeners=new Set();
function emit(status,message){
 try{window.__amyFxLiveWsStatus={status,source:MARKET_SOURCE_ID,message};window.dispatchEvent(new CustomEvent('amyfx:twelvedata-status',{detail:window.__amyFxLiveWsStatus}));}catch{}
}
function accept(raw){
 const tick=validBiquoteQuote(raw);if(!tick||tick.timestamp<last||(tick.timestamp===last&&tick.price===lastPrice))return;
 last=tick.timestamp;lastPrice=tick.price;failures=0;
 window.__amyFxLiveWsStatus={status:'SUBSCRIBED',...tick};
 window.dispatchEvent(new CustomEvent('amyfx:price-tick',{detail:tick}));
 window.dispatchEvent(new CustomEvent('amyfx:twelvedata-price',{detail:tick}));
 for(const fn of listeners)fn(tick);
}
function stopTransport(){
 generation++;clearTimeout(retry);clearTimeout(poll);clearInterval(heartbeat);retry=poll=heartbeat=null;
 const s=socket;socket=null;if(s)try{s.close();}catch{}
}
function scheduleFallback(g){
 if(poll||g!==generation||document.hidden||!listeners.size)return;
 poll=setTimeout(async()=>{
  poll=null;if(g!==generation||document.hidden)return;
  try{const r=await fetch(BIQUOTE_ORIGIN+'/api/XAUUSD?allowStale=false',{signal:AbortSignal.timeout(10000),cache:'no-store'});if(r.ok&&g===generation)accept(await r.json());}catch{}
  if(!socket||!handshake)scheduleFallback(g);
 },10000);
}
function connect(){
 if(socket||document.hidden||!listeners.size)return;
 const g=++generation;handshake=false;buffer='';emit('CONNECTING','Menghubungkan Biquote.');
 if(typeof WebSocket!=='function'){scheduleFallback(g);return;}
 const send=(s,obj)=>s.send(JSON.stringify(obj)+RS);
 try{
  const s=new WebSocket(websocketUrl);socket=s;
  s.onopen=()=>{if(g===generation)send(s,{protocol:'json',version:1});}
  s.onmessage=event=>{
   if(g!==generation||typeof event.data!=='string')return;
   buffer+=event.data;if(buffer.length>262144){s.close();return}
   let end;while((end=buffer.indexOf(RS))>=0){
    const frame=buffer.slice(0,end);buffer=buffer.slice(end+1);if(!frame)continue;
    try{
     const d=JSON.parse(frame);
     if(!handshake&&!d.type){if(d.error){s.close();return}handshake=true;clearTimeout(poll);poll=null;
       send(s,{type:1,target:'Subscribe',arguments:[['XAUUSD']],invocationId:'1'});
       send(s,{type:1,target:'GetLatestTick',arguments:['XAUUSD'],invocationId:'2'});
       heartbeat=setInterval(()=>{if(s.readyState===1)send(s,{type:6})},15000);continue;}
     if(d.type===1&&d.target==='ReceiveTick')accept(d.arguments?.[0]);
     if(d.type===3&&d.invocationId==='2')accept(d.result);
     if(d.type===7)s.close();
    }catch{}
   }
  };
  s.onerror=()=>{if(g===generation)try{s.close()}catch{}};
  s.onclose=()=>{if(g!==generation)return;socket=null;handshake=false;clearInterval(heartbeat);heartbeat=null;emit('CLOSED','Harga belum terhubung.');scheduleFallback(g);
   retry=setTimeout(()=>{retry=null;if(g===generation){clearTimeout(poll);poll=null;connect()}},Math.min(30000,2000*2**Math.min(failures++,4)));};
  scheduleFallback(g);
 }catch{scheduleFallback(g)}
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
