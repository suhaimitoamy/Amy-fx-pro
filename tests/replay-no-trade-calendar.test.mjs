import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import '../app/src/main/assets/apps/academy/trading-practice/assets/js/practice-core.js';
import '../app/src/main/assets/apps/academy/trading-practice/assets/js/replay-lab.js';
import {frameHealth} from '../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-policy.js';
const core=AmyPracticeCore;
const script=readFileSync(new URL('../app/src/main/assets/apps/academy/trading-practice/assets/js/data-provider.js',import.meta.url),'utf8');
const t=s=>Date.parse(s)/1000;
const start=t('2026-09-01T00:00:00Z'),from=t('2026-09-07T18:29:00Z'),to=t('2026-09-07T22:00:00Z');
const end=t('2026-09-08T08:00:00Z');
const makeRows=()=>Array.from({length:(end-start)/60},(_,i)=>{
 const time=start+i*60, flat=time>=from&&time<to;
 const p=4400+Math.sin(i/17)*4;
 return flat?{time,open:4404,high:4404,low:4404,close:4404,volume:0}:
 {time,open:p,high:p+1,low:p-1,close:p+.1,volume:1};
});
function createProvider(rows,source='Dukascopy test') {
 const blob=new Blob([JSON.stringify(rows)]),meta={symbol:'XAUUSD',timeframe:'M1',source,format:'json',start,end,rowCount:rows.length};
 const ctx=vm.createContext({URL,AmyPracticeCore:core,AmyPracticeStorage:{loadHistoricalPack:async()=>({meta,blob})}});
 vm.runInContext(script,ctx);return ctx.AmyPracticeData;
}
async function analyze(provider,at){
 const payload=await provider.getCandles({sourceId:'pack:fixture',symbol:'XAUUSD',timeframe:'M15',cursor:at-60});
 return AmyLab.analyze({...payload,cursor:at-60,reason:'seek'},provider);
}
test('Dukascopy verified break recovers H4/H1 without supplying flat OHLC or future bars',async()=>{
 const provider=createProvider(makeRows());
 const result=await provider.getCandles({sourceId:'pack:fixture',symbol:'XAUUSD',timeframe:'M1',cursor:to+1800-60});
 assert.equal(result.candles.some(b=>b.time>=from&&b.time<to),false);
 assert.equal(result.replayCalendar.replayNoTradeBuckets.H4.length,1);
 const later=await provider.getCandles({sourceId:'pack:fixture',symbol:'XAUUSD',timeframe:'M1',cursor:to+7200-60});
 assert.equal(later.replayCalendar.replayNoTradeBuckets.H4.length,2);
 const before=await provider.getCandles({sourceId:'pack:fixture',symbol:'XAUUSD',timeframe:'M1',cursor:from-60});
 assert.equal(before.replayCalendar,null);
 const future=createProvider(makeRows().filter(b=>b.time!==to+3600));
 const changed=await future.getCandles({sourceId:'pack:fixture',symbol:'XAUUSD',timeframe:'M1',cursor:to+1800-60});
 assert.deepEqual(JSON.parse(JSON.stringify(changed.replayCalendar)),JSON.parse(JSON.stringify(result.replayCalendar)));
 assert.equal(result.replayCalendar.replayNoTradeBuckets.H1.length,4);
 for(const at of [to+1800,to+4*3600+900]){
   const out=await analyze(provider,at);
   assert.equal(out.state.decision.fresh,true,JSON.stringify(out.state.decision.tf));
   assert.ok(Object.values(out.state.decision.tf).every(x=>x.end<=at));
 }
});
test('unknown active-minute holes never become verified holiday buckets',async()=>{
 for(const missing of [t('2026-09-07T18:10:00Z'),t('2026-09-07T22:05:00Z')]){
   const provider=createProvider(makeRows().filter(b=>b.time!==missing));
   const out=await analyze(provider,to+4*3600+900);
   assert.equal(out.state.decision.fresh,false,JSON.stringify(out.state.decision.tf));
 }
 const provider=createProvider(makeRows().filter(b=>b.time!==from));
 const r=await provider.getCandles({sourceId:'pack:fixture',symbol:'XAUUSD',timeframe:'M1',cursor:to+1800});
 assert.equal(r.replayCalendar,null);
});
test('flat markers outside the dated Dukascopy closure cannot waive real gaps or affect live frameHealth',async()=>{
 const rows=makeRows();const invalid=t('2026-09-07T22:05:00Z');
 const row=rows.find(b=>b.time===invalid);Object.assign(row,{high:row.open,low:row.open,close:row.open,volume:0});
 const provider=createProvider(rows);
 const out=await analyze(provider,to+4*3600+900);assert.equal(out.state.decision.fresh,false);
 const manual=createProvider(makeRows(),'Other source');const r=await manual.getCandles({sourceId:'pack:fixture',timeframe:'M1',cursor:to+1800});assert.equal(r.replayCalendar,null);
 const h1=Array.from({length:24},(_,i)=>({t:to-(25-i)*3600})).filter(b=>b.t!==to-5*3600);
 assert.equal(frameHealth({m5:[],m15:[],h1,h4:[],nowMs:to*1000}).H1.valid,false);
});
test('Replay never changes timeframe for a new user unless opting in, explicit observation button remains',()=>{
 const src=readFileSync(new URL('../app/src/main/assets/apps/academy/trading-practice/assets/js/replay-map-ui.js',import.meta.url),'utf8');
 assert.match(src,/autoM5=false/);
 assert.match(src,/autoM5=JSON\.parse\(localStorage\.getItem\('amy\.replay\.observation\.autoM5'\)\|\|'false'\)===true/);
 assert.match(src,/if\(result\.focusM5&&autoM5&&allowed\(\)/);
 assert.match(src,/hasAttribute\('data-observe-m5'\).*dispatchEvent\(new CustomEvent\('amyfx:replay-observe-m5'\)\)/);
});
