import fs from 'node:fs';
import readline from 'node:readline';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const {createCisdState,updateCisd,restoreCisd}=await import(pathToFileURL(process.cwd()+'/app/src/main/assets/apps/mapping/js/ict-workspace/cisd-context.js'));
const inputs=process.argv.slice(2),tfs={M5:300,M15:900,H1:3600,H4:14400};
function oracle(bars,tf,sec){
 const events=[];let segment=[],runs=[],last=null;
 function evaluate(){
  for(let j=1;j<runs.length;j++){
   const previous=runs[j-1],run=runs[j];if(!previous.complete||!run.dir||!previous.dir||run.dir!==-previous.dir)continue;
   const extreme=previous.bars.reduce((a,b)=>previous.dir>0?(a.o<=b.o?a:b):(a.o>=b.o?a:b));
   const match=run.bars.find(b=>run.dir*(b.c-extreme.o)>0);
   if(match)events.push({tf,dir:run.dir,runStart:previous.bars[0].t,from:extreme.t,level:extreme.o,time:match.t,confirmed:match.t+sec,close:match.c,executionAuthority:false});
  }
  runs=[];segment=[];
 }
 for(const bar of bars){
  if(last&&bar.t-last.t!==sec)evaluate();
  const dir=Math.sign(bar.c-bar.o),prev=runs.at(-1);
  if(!prev||dir!==prev.dir||!dir)runs.push({dir,bars:[bar],complete:segment.length>0});else prev.bars.push(bar);
  segment.push(bar);last=bar;
 }
 evaluate();return events;
}
for(const name of inputs){
 const states=Object.fromEntries(Object.entries(tfs).map(([tf,sec])=>[tf,{sec,b:null,rows:[],rejected:0}]));
 let count=0,duplicates=0,previous=null;
 for await(const line of readline.createInterface({input:fs.createReadStream(name),crlfDelay:Infinity})){
  const [t,o,h,l,c]=line.split('\t').map(Number);
  if(![t,o,h,l,c].every(Number.isFinite)||t%60!==0||l<=0||h<Math.max(o,c)||l>Math.min(o,c))continue;
  count++;
  if(previous!=null&&t<=previous)duplicates++;
  previous=t;
  for(const data of Object.values(states)){
   const bucket=Math.floor(t/data.sec)*data.sec;
   if(!data.b||data.b.t!==bucket){
    const b=data.b;
    if(b){if(b.n===data.sec/60&&b.ok&&b.last===b.t+data.sec-60)data.rows.push({t:b.t,o:b.o,h:b.h,l:b.l,c:b.c});else data.rejected++;}
    data.b={t:bucket,o,h,l,c,n:1,last:t,ok:t===bucket};
   }else{
    const b=data.b;b.ok&&=t===b.last+60;b.last=t;b.n++;b.h=Math.max(b.h,h);b.l=Math.min(b.l,l);b.c=c;
   }
  }
 }
 for(const data of Object.values(states)){const b=data.b;if(b){if(b.n===data.sec/60&&b.ok&&b.last===b.t+data.sec-60)data.rows.push({t:b.t,o:b.o,h:b.h,l:b.l,c:b.c});else data.rejected++;}}
 const report={source:name.split('/').at(-1),M1:count,duplicates,frames:{}};
 for(const [tf,{sec,rows,rejected}] of Object.entries(states)){
  const s=createCisdState(),events=[],expected=oracle(rows,tf,sec);let gaps=0;
  const prefixChecks=[];let previous=null;
  for(let i=0;i<rows.length;i++){
   const b=rows[i];if(previous&&b.t-previous.t!==sec)gaps++;previous=b;
   const e=updateCisd(s,b,tf,sec);if(e)events.push(e);
   if(i%Math.max(1,Math.floor(rows.length/32))===0)prefixChecks.push({i,state:structuredClone(s)});
  }
  assert.deepEqual(events,expected,name+' '+tf);
  for(const p of prefixChecks)assert.deepEqual(restoreCisd(tf,sec,rows.slice(0,p.i+1)),p.state);
  let examples=[];
  if(tf==='M5')for(const time of ['2026-09-01T00:40:00Z','2026-09-01T12:25:00Z']){
   const stamp=Date.parse(time)/1000; const e=events.find(x=>x.confirmed===stamp);if(e)examples.push({confirmed:time,level:e.level,close:e.close,from:new Date(e.from*1000).toISOString()});
  }
  report.frames[tf]={complete:rows.length,incomplete:rejected,gaps,events:events.length,bullish:events.filter(x=>x.dir===1).length,bearish:events.filter(x=>x.dir===-1).length,prefixChecks:prefixChecks.length,examples};
 }
 console.log(JSON.stringify(report));
}
