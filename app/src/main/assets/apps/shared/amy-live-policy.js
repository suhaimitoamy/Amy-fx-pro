(function(root){
'use strict';
const modes=Object.freeze(['asisten','mentor','latihan']);
const registry=Object.freeze({
  get_live_gold_price:{cloud:true,scope:'live',intent:'mapping'},
  get_mapping_structure_details:{cloud:true,scope:'live',intent:'mapping'},
  get_market_news_summary:{cloud:true,scope:'live',intent:'market_intel'},
  get_journal_summary:{cloud:false,scope:'live',intent:'journal'},
  calculate_gold_lot:{cloud:false,scope:'live',intent:'risk_calc'},
  get_practice_summary:{cloud:false,scope:'live',intent:'practice'},
  open_academy_material:{cloud:true,scope:'any',intent:'academy'},
  switch_chart_timeframe:{cloud:false,scope:'live',intent:'explicit'},
  navigate_to_page:{cloud:false,scope:'any',intent:'explicit'},
  get_replay_observation:{cloud:false,scope:'replay',intent:'practice'}
});
const statuses=Object.freeze(['ok','partial','stale','unavailable','denied','confirmation_required']);
function scope(path){return /\/(?:candle-replay|replay)\.html(?:$|[?#])|\/trading-practice\//i.test(String(path))?'replay':'live';}
function permit(name,{channel='local',activeScope='live',intents=[],explicit=false}={}){
 const tool=registry[name];
 if(!tool||tool.scope!=='any'&&tool.scope!==activeScope||channel==='cloud'&&(!tool.cloud||activeScope==='replay'))return {status:'denied'};
 if(tool.intent==='explicit'&&!explicit)return {status:'confirmation_required'};
 if(channel==='local'&&tool.intent!=='explicit'&&!intents.includes(tool.intent))return {status:'denied'};
 return {status:'ok'};
}
function readPrefs(storage){try{const p=JSON.parse(storage.getItem('amyfx.live.preferences.v1'));if(p?.optIn===true&&modes.includes(p.mode))return {optIn:true,mode:p.mode};}catch{}return {optIn:false,mode:'asisten'};}
function writePrefs(storage,p){try{if(p?.optIn===true&&modes.includes(p.mode))storage.setItem('amyfx.live.preferences.v1',JSON.stringify({optIn:true,mode:p.mode}));else storage.removeItem('amyfx.live.preferences.v1');}catch{}return readPrefs(storage);}
root.AmyLivePolicy=Object.freeze({registry,statuses,scope,permit,readPrefs,writePrefs});
})(typeof window==='undefined'?globalThis:window);
