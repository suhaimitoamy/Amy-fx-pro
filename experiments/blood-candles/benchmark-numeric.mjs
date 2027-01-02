import fs from 'node:fs';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import '../../app/src/main/assets/apps/shared/blood-numeric.js';
import '../../app/src/main/assets/apps/academy/trading-practice/assets/js/practice-core.js';
import '../../app/src/main/assets/apps/academy/trading-practice/assets/js/replay-indicators.js';
import {normalizeBars,aggregateBarsByPeriod,computeAtrSeries} from '../../app/src/main/assets/apps/mapping/js/ict-workspace/adaptive-playbook-engine.js';
import {calculateNextGenIndicators} from '../../app/src/main/assets/apps/mapping/js/ict-workspace/nextgen-indicators.js';
const n=globalThis.AmyBloodNumeric,core=globalThis.AmyPracticeCore,ind=globalThis.AmyReplayIndicators;
const bytes=fs.readFileSync(new URL('../../app/src/main/assets/apps/shared/blood-numeric.wasm',import.meta.url));
const rows=fs.readFileSync(process.argv[2],'utf8').trim().split('\n').slice(0,20000).map(line=>{
  const [time,...v]=line.split('\t').map(Number),[open,high,low,close]=v.map(x=>x/1000);
  return {time,open,high,low,close};
});
const live=rows.slice(0,2400), norm=normalizeBars(live);
const jobs={
  mappingAtr:()=>computeAtrSeries(norm,14),
  mappingValidate:()=>normalizeBars(live),
  mappingH4:()=>aggregateBarsByPeriod(live,14400),
  replayValidate:()=>core.normalizeCandles(live),
  replayAggregate:()=>core.aggregateCandles(rows,'M15',{sourceTimeframe:'M1',trustedSeries:true,nyCloseDst:true}),
  replayEMA:()=>ind.computeEMA(live,20),
  replayVWAP:()=>ind.computeIntradayVWAP(live),
  replayBollinger:()=>ind.computeBollingerBands(live,20,2),
  nextgenFull:()=>calculateNextGenIndicators(live.slice(0,300),{tf:'M1',nowSeconds:live[299].time+60})
};
const stat=a=>{a.sort((a,b)=>a-b);return {p50:+a[15].toFixed(3),p95:+a[28].toFixed(3)};};
for(const [name,fn] of Object.entries(jobs)){
  await n.init({selectedMode:'js'});
  const expected=fn();
  const samples={js:[],blood:[]};
  for(let j=0;j<40;j++){
    for(const mode of j%2?['1','js']:['js','1']){
      await n.init({selectedMode:mode,bytes});
      const start=performance.now(),result=fn(),ms=performance.now()-start;
      assert.deepEqual(result,expected,name);
      if(j>=10)samples[mode==='js'?'js':'blood'].push(ms);
    }
  }
  console.log(JSON.stringify({name,js:stat(samples.js),blood:stat(samples.blood),same:true}));
}
console.log(JSON.stringify(n.status()));
