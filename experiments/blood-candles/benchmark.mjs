import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
import {aggregateClosedCandles} from '../../app/src/main/assets/apps/mapping/js/api/closed-candle-aggregation.js';

const [bin,input]=process.argv.slice(2);
const data=fs.readFileSync(input,'utf8').trim().split('\n').map(line=>{
  const [time,open,high,low,close]=line.split('\t').map(Number);
  return {time,open,high,low,close,tickCount:1,isClosed:true};
});
for(let i=0;i<data.length;i++){
  const r=data[i];
  assert(r.time>0 && [r.time,r.open,r.high,r.low,r.close].every(Number.isSafeInteger));
  assert(r.low>0 && r.low<=Math.min(r.open,r.close) && r.high>=Math.max(r.open,r.close));
  if(i)assert(r.time>data[i-1].time);
}
const cutoff=data.at(-1).time+60;
const columns = rows => rows.map(({time,open,high,low,close})=>[time,open,high,low,close].join('\t')).join('\n')+'\n';
function stream(rows,count,cutoff) {
  const out=[], width=count*60;
  for(let i=0;i<rows.length;){
    const first=rows[i], time=Math.floor(first.time/width)*width,end=time+width;
    let high=first.high,low=first.low,close=first.close,continuous=first.time===time,j=i+1;
    while(j<rows.length&&rows[j].time<end){
      const r=rows[j];
      if(r.time!==time+(j-i)*60)continuous=false;
      high=Math.max(high,r.high);low=Math.min(low,r.low);close=r.close;j++;
    }
    if(continuous&&j-i===count&&end<=cutoff) out.push({time,open:first.open,high,low,close});
    i=j;
  }return out;
}
function stats(samples) {
  const a=samples.slice(10).sort((a,b)=>a-b);
  return {p50:+a[Math.floor(a.length*.5)].toFixed(3),p95:+a[Math.ceil(a.length*.95)-1].toFixed(3)};
}
for(const count of [5,15,60]){
  const js=[], same=[], timeframe=count===60?'H1':'M'+count;
  let prod,res;
  for(let j=0;j<40;j++){
    let t=performance.now();
    prod=aggregateClosedCandles(data,{timeframe,durationMs:count*60000,closeCutoff:cutoff*1000});
    js.push(performance.now()-t);
    t=performance.now();res=stream(data,count,cutoff);same.push(performance.now()-t);
  }
  const cold=[];
  for(let k=0;k<5;k++){const start=performance.now();const run=spawnSync(bin,[input,String(count),String(cutoff),'1'],{encoding:'utf8',maxBuffer:64*1024*1024});const elapsed=performance.now()-start; assert.equal(run.status,0,run.stderr);assert.equal(run.stdout,columns(prod));cold.push(elapsed);}
  const t=performance.now();
  const b=spawnSync(bin,[input,String(count),String(cutoff)],{encoding:'utf8',maxBuffer:64*1024*1024});
  const bloodWall=performance.now()-t;
  assert.equal(b.status,0,b.stderr);
  assert.equal(columns(res),columns(prod),'streaming JS output differs');
  assert.equal(b.stdout,columns(prod),'Blood output differs');
  const bs=b.stderr.trim().split(/\s+/).map(x=>Number(x)/1e6);
  assert(bs.length===40&&bs.every(Number.isFinite),b.stderr);
  console.log(JSON.stringify({input:data.length,count,bars:prod.length,match:true,js:stats(js),jsSame:stats(same),blood:stats(bs),bloodColdMedianMs:+cold.sort((a,b)=>a-b)[2].toFixed(3),bloodProcess40runsMs:Math.round(bloodWall)}));
}
