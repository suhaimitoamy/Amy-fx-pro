/* PWA compatibility bridge. The same direct Biquote transport is used by all web consumers. */
(function () {
  'use strict';
  if(window.AmyLivePrice)return;
  const scriptUrl=new URL(document.currentScript?.src||'pwa-live-price-bridge.js',location.href);
  const moduleUrl=new URL('assets/apps/shared/biquote-stream.js',scriptUrl);
  let stop=null,pending=null,generation=0,connected=false,lastTick=0;
  function connect(){
    if(stop||pending||document.hidden||navigator.onLine===false)return true;
    const current=++generation;
    pending=import(moduleUrl.href).then(({subscribeBiquotePrice})=>{
      if(current!==generation)return;
      stop=subscribeBiquotePrice(t=>{connected=true;lastTick=t.timestamp;});
    }).catch(()=>{connected=false;}).finally(()=>{if(current===generation)pending=null;});
    return true;
  }
  function disconnect(){generation++;stop?.();stop=null;pending=null;connected=false;return true;}
  window.addEventListener('online',connect);
  window.addEventListener('offline',disconnect);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)disconnect();else connect();});
  window.addEventListener('pagehide',disconnect);
  window.AmyLivePrice=Object.freeze({version:'pwa-biquote-v1',connect,disconnect,hasApiKey:()=>true,
    saveApiKey:()=>true,clearApiKey:()=>true,isConnected:()=>connected&&Date.now()-lastTick<90000,lastTickAt:()=>lastTick});
})();
