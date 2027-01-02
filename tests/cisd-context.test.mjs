import test from 'node:test';
import assert from 'node:assert/strict';
import {createCisdState, updateCisd, restoreCisd} from '../app/src/main/assets/apps/mapping/js/ict-workspace/cisd-context.js';
import {ReplayFrame} from '../app/src/main/assets/apps/academy/trading-practice/assets/js/replay-structure.js';
import {LiveFrames} from '../app/src/main/assets/apps/mapping/js/ict-workspace/live-structure.js';
import {normalizeBars,aggregateBarsByPeriod} from '../app/src/main/assets/apps/mapping/js/ict-workspace/adaptive-playbook-engine.js';
const tf='M5',sec=300,start=Date.parse('2026-09-01T00:00:00Z')/1000;
const b=(i,o,c,extra={})=>({t:start+i*sec,o,c,h:Math.max(o,c)+1,l:Math.min(o,c)-1,...extra});
const scan=bars=>bars.reduce((s,bar)=>(updateCisd(s,bar,tf,sec),s),createCisdState());
test('CISD uses minimum/maximum open of completed prior delivery; confirmation may be delayed',()=>{
 const rows=[b(0,100,100),b(1,105,109),b(2,104,110),b(3,109,105),b(4,105,104),b(5,104,103)];
 for(let i=1;i<6;i++)assert.equal(scan(rows.slice(0,i)).event,null);
 const e=scan(rows).event;
 assert.deepEqual(e,{tf,dir:-1,runStart:rows[1].t,from:rows[2].t,level:104,time:rows[5].t,confirmed:rows[5].t+sec,close:103,executionAuthority:false});
 const next=b(6,103,102);const state=scan(rows);assert.equal(updateCisd(state,next,tf,sec),null);assert.deepEqual(state.event,e);
 const mirror=rows.map(x=>({...x,o:300-x.o,c:300-x.c,h:300-x.l,l:300-x.h}));
 assert.equal(scan(mirror).event.dir,1);assert.equal(scan(mirror).event.level,196);
});
test('cold start, wick, equality, doji, reversal, gap and invalid source cannot create false CISD',()=>{
 assert.equal(scan([b(0,105,110),b(1,110,100)]).event,null);
 const a=[b(0,100,100),b(1,100,110),b(2,110,101,{l:95})];
 assert.equal(scan(a).event,null);assert.equal(scan([...a,b(3,101,100)]).event,null);
 assert.equal(scan([...a,b(3,101,101),b(4,101,98)]).event,null);
 assert.equal(scan([...a,b(5,101,98)]).event,null);
 assert.equal(scan([...a,b(3,101,98,{synthetic:true})]).event,null);
 assert.equal(scan([...a,b(3,101,98,{closed:false})]).event,null);
 assert.equal(scan([...a,b(3,101,98,{cisdIneligible:true})]).event,null);
 const state=scan(a);assert.equal(updateCisd(state,a.at(-1),tf,sec),null);assert.equal(state.run.start,a.at(-1).t);
 updateCisd(state,{...a.at(-1),c:99},tf,sec);assert.equal(state.event,null);assert.equal(state.run,null);
});
test('CISD source conflict is retained solely as an ineligible marker; H4 inheritance preserves marker',()=>{
 const raw=[b(0,100,110),b(0,100,111)];
 const bars=normalizeBars(raw);assert.equal(bars.length,1);assert.equal(bars[0].c,111);assert.equal(bars[0].cisdIneligible,true);
 const agg=aggregateBarsByPeriod(bars,900);assert.equal(agg[0].cisdIneligible,true);
});
test('ReplayFrame and rolling/reopened LiveFrames agree and timeframes stay independent',()=>{
 const rows=[b(0,100,100),b(1,105,109),b(2,104,110),b(3,109,105),b(4,105,104),b(5,104,103)];
 const store=new Map(),cache={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 const raw=rows.map(({t,o,h,l,c})=>({time:t,open:o,high:h,low:l,close:c}));
 const replay=new ReplayFrame(tf);const live=new LiveFrames(cache,{contextOnly:true});
 for(let i=0;i<rows.length;i++){
   replay.push(rows[i]);
   const f=live.update(tf,raw.slice(0,i+1),rows[i].t+sec);
   assert.deepEqual(f.cisdState,replay.cisdState);
 }
 const reopened=new LiveFrames(cache,{contextOnly:true});
 const again=reopened.update(tf,raw,rows.at(-1).t+sec);
 assert.deepEqual(again.cisdState,replay.cisdState);
 assert.deepEqual(again.view(103).cisd,replay.view(103).cisd);
 assert.equal(new ReplayFrame('M15').view(103).cisd,null);
 const backward=new ReplayFrame(tf);rows.slice(0,4).forEach(x=>backward.push(x));assert.equal(backward.view(105).cisd,null);
 assert.deepEqual(restoreCisd(tf,sec,rows),replay.cisdState);
});
test('cache eviction and legacy checkpoint rebuild keep CISD current without changing original range',()=>{
 const rows=Array.from({length:2450},(_,i)=>{
   const seq=i%5;return b(i,...[[100,100],[101,104],[102,105],[104,103],[103,99]][seq]);
 });
 const raw=rows.map(({t,o,h,l,c})=>({time:t,open:o,high:h,low:l,close:c}));
 const store=new Map(),cache={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 const live=new LiveFrames(cache,{contextOnly:true});
 const last=rows.at(-1),end=last.t+sec;
 const view=live.update(tf,raw,end);
 const state=structuredClone(view.cisdState),range=structuredClone(view.range);
 const restored=new LiveFrames(cache,{contextOnly:true}).update(tf,raw.slice(-200),end);
 assert.deepEqual(restored.cisdState,state);assert.deepEqual(restored.range,range);
 const key='amyfx.live.structure.v1.M5',old=JSON.parse(store.get(key));assert.ok(old.base);delete old.base.cisdState;store.set(key,JSON.stringify(old));
 const legacy=new LiveFrames(cache,{contextOnly:true}).update(tf,raw.slice(-200),end);
 assert.deepEqual(legacy.cisdState,state);assert.deepEqual(legacy.range,range);
});

test('actual CSV and JSON import keeps CISD flags through aggregation without changing selected OHLC',async()=>{
 const {readFileSync}=await import('node:fs'),{default:vm}=await import('node:vm');
 await import('../app/src/main/assets/apps/academy/trading-practice/assets/js/practice-core.js');
 const core=globalThis.AmyPracticeCore,pack=new Map();
 const storage={packId:meta=>'pack:'+meta.fileName,saveHistoricalPack:async(meta,blob)=>pack.set(meta.id,{meta,blob}),loadHistoricalPack:async(id)=>pack.get(id)};
 const ctx=vm.createContext({URL,Blob,File,setTimeout,AmyPracticeCore:core,AmyPracticeStorage:storage});
 vm.runInContext(readFileSync(new URL('../app/src/main/assets/apps/academy/trading-practice/assets/js/data-provider.js',import.meta.url),'utf8'),ctx);
 const provider=ctx.AmyPracticeData;
 const rows=Array.from({length:30},(_,i)=>({time:start+i*60,open:100,high:105,low:98,close:101}));
 rows[5].closed=false;rows[10].amyfxSyntheticCurrent=true;
 rows.splice(16,0,{...rows[15],close:102});
 const json=new File([JSON.stringify(rows)],'fixture.json',{type:'application/json'});
 const [j]=await provider.importFiles([json],{timeframe:'M1'});
 const r=await provider.getCandles({sourceId:j.id,symbol:'XAUUSD',timeframe:'M5',cursor:start+29*60});
 assert.equal(r.candles.length,6);
 assert.equal(r.candles[1].cisdIneligible,true);assert.equal(r.candles[2].cisdIneligible,true);assert.equal(r.candles[3].cisdIneligible,true);
 const m1=await provider.getCandles({sourceId:j.id,symbol:'XAUUSD',timeframe:'M1',cursor:start+29*60});
 assert.equal(m1.candles.find(c=>c.time===start+15*60).close,102);
 const csv='time,open,high,low,close,synthetic,is_padded,observed_complete\n'+Array.from({length:30},(_,i)=>[start+i*60,100,105,98,101,0,Number(i===5),Number(i!==10)].join(',')).join('\n');
 const [c]=await provider.importFiles([new File([csv],'fixture.csv',{type:'text/csv'})],{timeframe:'M1'});
 const cr=await provider.getCandles({sourceId:c.id,symbol:'XAUUSD',timeframe:'M5',cursor:start+29*60});
 assert.equal(cr.candles[1].cisdIneligible,true);assert.equal(cr.candles[2].cisdIneligible,true);
 assert.equal(cr.candles[0].cisdIneligible,undefined);
 const merged=core.mergeCandleSeries([[rows[0]],[{...rows[0],close:102}]]);
 assert.equal(merged[0].close,102);assert.equal(merged[0].cisdIneligible,true);
});
test('Replay pending immediately removes all CISD detail and inspection nodes',async()=>{
 const {readFileSync}=await import('node:fs'),{default:vm}=await import('node:vm');
 let removed=0;
 const nodes=[{remove(){removed++}},{remove(){removed++}}];
 const ctx=vm.createContext({localStorage:{getItem:()=>null},document:{getElementById(k){assert.equal(k,'mapDetail');return {querySelectorAll(selector){assert.equal(selector,'[data-cisd-detail]');return nodes}}}}});
 const script=readFileSync(new URL('../app/src/main/assets/apps/academy/trading-practice/assets/js/replay-map-ui.js',import.meta.url),'utf8');
 vm.runInContext(script,ctx);
 ctx.AmyReplayMap.pending();
 assert.equal(removed,2);
 assert.match(script,/if\(focus\?\.kind==='CISD'\)focus=null/);
});
