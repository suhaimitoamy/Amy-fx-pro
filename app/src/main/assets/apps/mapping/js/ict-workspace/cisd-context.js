// Closed-candle delivery observation only, independent of structural break and orders.
export const createCisdState=()=>({revision:1,last:null,run:null,candidate:null,event:null});

export function updateCisd(state,bar,tf,sec){
  const valid=bar&&[bar.t,bar.o,bar.h,bar.l,bar.c].every(Number.isFinite)&&
    bar.t>0&&bar.t%sec===0&&bar.l>0&&bar.l<=Math.min(bar.o,bar.c)&&bar.h>=Math.max(bar.o,bar.c)&&
    !bar.synthetic&&!bar.amyfxSyntheticCurrent&&!bar.cisdIneligible&&bar.closed!==false&&bar.isClosed!==false&&bar.is_closed!==false;
  if(!valid){Object.assign(state,createCisdState());return null}
  if(state.last&&bar.t===state.last.t){
    if(['o','h','l','c'].some(k=>state.last[k]!==bar[k]))Object.assign(state,createCisdState());
    return null;
  }
  const contiguous=state.last&&bar.t-state.last.t===sec;
  if(!contiguous)Object.assign(state,createCisdState());
  const dir=Math.sign(bar.c-bar.o),prev=state.run;
  state.last={t:bar.t,o:bar.o,h:bar.h,l:bar.l,c:bar.c};
  if(!dir){state.run=null;state.candidate=null;return null}
  if(!prev||prev.dir!==dir){
    state.candidate=prev?.complete?{dir,runStart:prev.start,from:prev.from,level:prev.level}:null;
    state.run={dir,start:bar.t,from:bar.t,level:bar.o,complete:!!contiguous};
  }else if(dir*(bar.o-prev.level)<0){
    prev.level=bar.o;prev.from=bar.t;
  }
  const p=state.candidate;
  if(p&&p.dir===dir&&dir*(bar.c-p.level)>0){
    state.candidate=null;
    state.event={tf,dir,runStart:p.runStart,from:p.from,level:p.level,time:bar.t,
      confirmed:bar.t+sec,close:bar.c,executionAuthority:false};
    return state.event;
  }
  return null;
}

export function restoreCisd(tf,sec,bars){
  const state=createCisdState();
  for(const bar of bars||[])updateCisd(state,bar,tf,sec);
  return state;
}

export function cisdObservation(frame,valid=true){
  const event=frame.cisdState?.event;
  const end=frame.bars.at(-1)?.t+frame.sec;
  return event&&event.tf===frame.tf&&Number.isFinite(end)&&event.confirmed<=end?
    {...event,referenceOnly:!valid,recent:end-event.confirmed<=3*frame.sec}:null;
}
