import {restoreCisd} from './cisd-context.js';
import {ReplayFrame,periods} from '../../../academy/trading-practice/assets/js/replay-structure.js';
import {isGoldHoliday,closedHour} from '../../../shared/market-time.js';
import {normalize} from './engine.js';
import {structureEventLabel,projectZoneStates} from './market-observation.js';

function combine(group){
  return {...(group.some(b=>b.cisdIneligible)?{cisdIneligible:true}:{}),...(group.every(b=>Number.isFinite(b.volume))?{volume:group.reduce((s,b)=>s+b.volume,0)}:{}),time:group[0].time,open:group[0].open,close:group.at(-1).close,
    high:Math.max(...group.map(c=>c.high)),low:Math.min(...group.map(c=>c.low))};
}

export function fourHours(input,now,seed=null){
  const hours=normalize(input,'H1',now).candles;
  const candles=[],bucket=Math.floor(now/14400)*14400;
  let part=[];
  for(const c of hours){
    if(c.time%14400===0) part=[c];
    else if(part.length && part.at(-1).time+3600===c.time) part.push(c);
    else part=[];
    if(part.length===4){
      candles.push(combine(part));
      part=[];
    }
  }
  const current=Math.floor(now/3600)*3600;
  const complete=current===bucket || (part[0]?.time===bucket && part.at(-1).time+3600===current);
  const activeCandle=complete && seed?.time===current ?
    combine(current===bucket?[seed]:[...part,seed]) : null;
  return {tf:'H4',candles,activeCandle,lastHour:hours.at(-1),plan:null,sourceTime:candles.at(-1)?.time??null,
    fresh:!!candles.length && now-candles.at(-1).time<=2*14400+90};
}

function valid(c,tf,now){
  return c && [c.time,c.open,c.high,c.low,c.close].every(Number.isFinite)
    && c.time>0 && c.time%periods[tf]===0 && c.time+periods[tf]<=now
    && c.low>0 && c.low<=Math.min(c.open,c.close) && c.high>=Math.max(c.open,c.close)
    && !isGoldHoliday(c.time,periods[tf]) && c.is_closed!==false && !c.synthetic && !c.amyfxSyntheticCurrent && c.closed!==false && c.isClosed!==false;
}
const equal=(a,b)=>a.time===b.time && a.open===b.open && a.high===b.high && a.low===b.low && a.close===b.close && !!a.cisdIneligible===!!b.cisdIneligible;
const signature=r=>r?JSON.stringify([r.hi,r.lo,r.formed,!!r.broken,r.breakAt??null]):null;
const sweepRevision=1;
const restoreFrame=(tf,base)=>{
  const f=new ReplayFrame(tf);
  if(base){
    Object.assign(f,JSON.parse(JSON.stringify(base)));
    if(base.cisdState?.revision!==1||base.cisdState?.last?.t!==f.bars.at(-1)?.t)f.cisdState=restoreCisd(tf,f.sec,f.bars);
    f.seen={high:new Set(f.seen.high),low:new Set(f.seen.low)};
  }
  return f;
};
const cisdBar=({time:t,open:o,high:h,low:l,close:c,cisdIneligible})=>({t,o,h,l,c,...(cisdIneligible?{cisdIneligible:true}:{})});
const appendRows=(frame,rows)=>{for(const row of rows)frame.push(cisdBar(row));return frame;};
function knownGap(from,to,tf){
  if(to<=from||(to-from)%periods[tf]||to-from>10*86400)return false;
  for(let t=from+periods[tf];t<to;t+=periods[tf]){
    const closed=tf==='H4'?[0,3600,7200,10800].some(d=>closedHour(t+d)):closedHour(t);
    if(!closed&&!isGoldHoliday(t,periods[tf]))return false;
  }
  return true;
}
function reconciles(previous,incoming,tf){
  if(!previous.length||!incoming.length||incoming.at(-1).time<previous.at(-1).time)return false;
  const start=incoming[0].time,last=previous.at(-1).time;
  if(start<=last){
    const map=new Map(incoming.map(x=>[x.time,x]));
    const overlap=previous.filter(x=>x.time>=start);
    if(!overlap.length||!overlap.every(x=>map.has(x.time)&&equal(x,map.get(x.time))))return false;
  }
  let cursor=last;
  for(const b of incoming){
    if(b.time<=last)continue;
    if(!knownGap(cursor,b.time,tf))return false;
    cursor=b.time;
  }
  return true;
}
export class LiveFrames {
  constructor(storage,{contextOnly=false}={}){
    this.frames=new Map();
    this.storage=storage;
    this.contextOnly=contextOnly;
  }
  update(tf,rows,now=Date.now()/1000){
    const unique=new Map();
    for(const c of rows.filter(c=>valid(c,tf,now))){
      const previous=unique.get(c.time);
      const conflict=previous&&(!equal(previous,c)||previous.cisdIneligible);
      unique.set(c.time,conflict?{...c,cisdIneligible:true}:c);
    }
    const bars=[...unique.values()].sort((a,b)=>a.time-b.time);
    if(!bars.length) return null;
    const key='amyfx.live.structure.v1.'+tf;
    let state=this.frames.get(tf);
    if(!state){
      state={frame:new ReplayFrame(tf),bars:[],base:null,checkpointVerified:false};
      try{
        const cache=JSON.parse(this.storage.getItem(key));
        const rows=Array.isArray(cache)?cache:cache?.rows;
        if(Array.isArray(rows)){
          state.bars=rows.filter(c=>valid(c,tf,now));
          const sealed=this.contextOnly&&cache.version===3&&cache.identity?.symbol==='XAU/USD'&&
            cache.identity?.tf===tf&&cache.identity?.revision===1&&cache.identity?.lastTime===rows.at(-1)?.time&&
            cache.identity?.firstTime===rows[0]?.time&&state.bars.length===rows.length&&
            rows.every((b,i)=>i===0||b.time>rows[i-1].time);
          // A context checkpoint is accepted only against its identified input, never on a foreign symbol/timeframe.
          if(this.contextOnly&&cache.version===3&&!sealed)state.bars=[];
          const baseOK=cache.sweepRevision===sweepRevision&&cache.base?.tf===tf&&cache.base.bars?.at(-1)?.t<state.bars[0]?.time;
          if((cache.version===2||sealed)&&baseOK)state.base=cache.base;
          if(sealed&&cache.sweepRevision===sweepRevision){
            const restored=appendRows(restoreFrame(tf,state.base),state.bars);
            const proofOK=cache.rangeProof===signature(restored.range)&&restored.bars.at(-1)?.t===cache.identity.lastTime;
            if(proofOK){
              state.frame=restored;
              state.checkpointVerified=reconciles(state.bars,bars,tf);
            }else{
              state.bars=[];state.base=null;
            }
          }
        }
      }catch{if(this.contextOnly){state.bars=[];state.base=null;state.checkpointVerified=false;state.frame=new ReplayFrame(tf);}}
      this.frames.set(tf,state);
    }
    const start=bars[0].time,end=bars.at(-1).time;
    if(start<=state.base?.bars.at(-1)?.t){state.base=null;state.checkpointVerified=false;}
    const prefix=state.bars.at(-1)?.time<=end ?
      state.bars.filter(c=>c.time<start) : [];
    const merged=prefix.concat(bars);
    if(this.contextOnly&&state.checkpointVerified&&!reconciles(state.bars,bars,tf))state.checkpointVerified=false;
    let skip=state.frame.count?state.bars.length:0;
    if(skip>merged.length || !state.bars.every((c,i)=>merged[i] && equal(c,merged[i]))){
      skip=0;
    }
    const restore=()=>restoreFrame(tf,state.base);
    if(!skip)state.frame=restore();
    for(let i=skip;i<merged.length;i++){
      state.frame.push(cisdBar(merged[i]));
    }
    if(skip!==merged.length){
      const drop=Math.max(0,merged.length-2400);
      if(drop){
        const base=restore();
        for(const row of merged.slice(0,drop))base.push(cisdBar(row));
        state.base={...base,seen:{high:[...base.seen.high],low:[...base.seen.low]}};
      }
      state.bars=merged.slice(drop);
      try{
        const identity={symbol:'XAU/USD',tf,revision:1,firstTime:state.bars[0]?.time,lastTime:state.bars.at(-1)?.time};
        const checkpoint=this.contextOnly?{version:3,sweepRevision,identity,rangeProof:signature(state.frame.range),rows:state.bars,base:state.base}:{version:2,sweepRevision,rows:state.bars,base:state.base};
        this.storage?.setItem(key,JSON.stringify(checkpoint));
      }catch{state.frame.cacheFailed=true;}
    }
    if(this.contextOnly)state.frame.contextHistory={checkpointVerified:state.checkpointVerified,start:state.base?.bars[0]?.t??state.bars[0]?.time??null};
    return state.frame;
  }
}

export const price=n=>Number.isFinite(n)?n.toFixed(2):'—';
export const side=dir=>dir>0?'Bullish':dir<0?'Bearish':'Belum terbentuk';
export const zoneKey=z=>[z.kind,z.formed,z.origin,z.lo,z.hi].join('/');
export const edgeName=p=>p.label+(p.sweep?' · Sweep':p.hit?' · Tersentuh':'');
export function paintStructure(v,hits,selected,{ctx,y,leftAt,line,label,plotBottom,lineRight,light,layers,map}){
  hits.length=0;
  if(!v || lineRight<=0) return;
  const r=v.range,active=r && !r.broken;
  const green=light?'#007865':'#4fd4b4',red=light?'#ba3449':'#ff8390';
  const neutral=light?'#526178':'#a1afc6',gold=light?'#946407':'#f3cc89';
  const color=d=>d>0?green:red;
  const inTrade=map?.position || map?.decision?.confirmed;
  const start=active?Math.max(0,leftAt(r.from)??0):0;
  if(active && !inTrade && layers.shade && start<lineRight){
    for(const [hi,lo,tint] of [[r.hi,r.eq,red],[r.eq,r.lo,green]]){
      ctx.fillStyle=tint+'0c';
      ctx.fillRect(start,y(hi),lineRight-start,y(lo)-y(hi));
    }
  }
  if(active && layers.liquidity && !inTrade){
    for(const p of [r.high,r.low]) line(p.price,'ERL · '+edgeName(p),p.hit?neutral:gold,p.time,null,true);
    line(r.eq,'EQ',neutral,r.from,null,true);
  }
  if(layers.idm && !inTrade) for(const p of v.minor.slice(0,3)) line(p.price,p.label+' minor',neutral,p.time,null,true);
  const e=v.event;
  const cis=v.cisd;
  if(layers.cisd&&cis&&cis.tf===v.tf&&cis.confirmed<=v.end&&!inTrade){
    const from=leftAt(cis.from),to=leftAt(cis.time),py=y(cis.level);
    if(Number.isFinite(from)&&Number.isFinite(to)&&Number.isFinite(py)&&to>0&&from<lineRight&&py>=0&&py<=plotBottom){
      ctx.save();ctx.strokeStyle=color(cis.dir);ctx.lineWidth=1;ctx.setLineDash([3,3]);ctx.beginPath();
      ctx.moveTo(Math.max(0,from),py);ctx.lineTo(Math.min(lineRight,to),py);ctx.stroke();ctx.restore();
      if(to<=lineRight)label('CISD '+v.tf+' '+(cis.dir>0?'↑':'↓')+(cis.referenceOnly||!map?.decision?.fresh?' · ref':''),Math.min(to,lineRight-12),py,color(cis.dir));
    }
  }
  if(layers.structure && e && !inTrade) line(e.level,structureEventLabel(e)+' '+v.tf+(e.displacement?' · D':''),color(e.dir),e.from,e.time);
  const observed=map?.observation?.fresh&&['M15','M5'].includes(v.tf)&&layers.poi?map.observation.nearby:[];
  const zones=[...observed,...projectZoneStates(v.zones,v.context?.zoneStates).filter(z=>!(map?.observation&&v.tf==='M15'&&['OB','FVG'].includes(z.kind))&&!observed.some(o=>zoneKey(o)===zoneKey(z)))].filter(z=>['IFVG','BB'].includes(z.kind)?layers.inverse:layers.poi);
  const picked=zones.find(z=>zoneKey(z)===selected);
  const shown=zones.filter(z=>z.status!=='Termitigasi' && z!==picked &&
    y(z.lo)>=0 && y(z.hi)<=plotBottom).slice(0,inTrade?0:2).reverse();
  if(picked && !inTrade) shown.push(picked);
  for(const z of shown){
    const x=Math.max(0,leftAt(z.origin)??0),top=y(z.hi),bottom=y(z.lo),tint=color(z.dir);
    if(top==null || bottom==null || bottom<0 || top>plotBottom || x>=lineRight) continue;
    const h=Math.max(2,bottom-top);
    ctx.fillStyle=tint+(z===picked?'38':'19');
    ctx.fillRect(x,top,lineRight-x,h);
    ctx.lineWidth=1;
    ctx.strokeStyle=tint+(z===picked?'ff':'80');
    ctx.strokeRect(x,top,lineRight-x,h);
    label(z.tf?'Area '+z.kind+' '+z.tf:'IRL · '+z.kind,Math.min(x+5,lineRight-72),Math.max(10,(top+bottom)/2),tint);
    hits.unshift({x,right:lineRight,top:top-5,bottom:bottom+5,key:zoneKey(z)});
    if(z.touch && layers.touches){
      const at=leftAt(z.touch);
      if(at>0){ctx.fillStyle=tint;ctx.beginPath();ctx.arc(at,z.dir>0?top:bottom,3,0,Math.PI*2);ctx.fill();}
    }
  }
}
