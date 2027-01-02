(function(root){
  'use strict';
  if(root.AmyBloodNumeric)return;
  const scriptUrl=typeof document!=='undefined'?document.currentScript?.src:null;
  const defaultMode=typeof location==='undefined'?'js':(new URLSearchParams(location.search).get('blood')||'1');
  let mode=defaultMode, wasm=null, pending=null;
  const state={status:'idle',error:null,loadMs:null,kernels:{}};
  const names=['atr_series','ema_series','vwap_series','bollinger_series','ohlc_valid','ohlc_valid_mask','aggregate_ohlc','nextgen_metrics','nextgen_pivots'];
  for(const name of names)state.kernels[name]={calls:0,rows:0,fallback:0,mismatch:0,ms:0,disabled:false};
  const status=()=>({status:state.status,error:state.error,loadMs:state.loadMs,mode,kernels:Object.fromEntries(names.map(n=>[n,{...state.kernels[n]}]))});
  function deadline(p,ms,onTimeout){
    let timer;
    return Promise.race([p,new Promise((resolve,reject)=>{timer=setTimeout(()=>{try{resolve(onTimeout());}catch(err){reject(err);}},ms);})]).finally(()=>clearTimeout(timer));
  }
  const active=()=>Boolean(wasm&&(mode==='1'||mode==='verify'));
  async function init({selectedMode=defaultMode,bytes,url}={}){
    mode=selectedMode;
    if(mode!=='1'&&mode!=='verify')return false;
    if(wasm)return true;
    if(state.status==='failed')return false;
    if(pending)return pending;
    state.status='loading';
    pending=(async()=>{
      const start=performance.now();
      try{
        if(bytes==null){
          const target=url||(scriptUrl?new URL('blood-numeric.wasm',scriptUrl):null);
          if(!target)throw Error('Missing numeric WASM URL');
          const response=await deadline(fetch(target,typeof AbortSignal!=='undefined'&&AbortSignal.timeout?{signal:AbortSignal.timeout(5000)}:{}),5000,()=>{throw Error('WASM load timeout');});
          if(!response.ok)throw Error('WASM HTTP '+response.status);
          bytes=await deadline(response.arrayBuffer(),5000,()=>{throw Error('WASM read timeout');});
        }
        const module=await WebAssembly.compile(bytes);
        if(WebAssembly.Module.imports(module).length)throw Error('Unexpected WASM imports');
        const {exports:e}=await WebAssembly.instantiate(module,{});
        if(!(e.memory instanceof WebAssembly.Memory)||!['blood_alloc','blood_free',...names].every(n=>typeof e[n]==='function'))throw Error('Invalid numeric WASM exports');
        e.__wasm_call_ctors?.();
        wasm=e;state.status='ready';state.loadMs=performance.now()-start;return true;
      }catch(err){wasm=null;state.status='failed';state.error=String(err.message||err);return false;}
      finally{pending=null;}
    })();
    return pending;
  }
  function ready(name){
    if(mode!=='1'&&mode!=='verify')return false;
    if(!wasm||state.kernels[name].disabled){state.kernels[name].fallback++;return false;}
    return true;
  }
  function fail(name,error){
    wasm=null;state.status='failed';state.error=String(error.message||error);state.kernels[name].fallback++;
    return null;
  }
  function run(name,rows,inputWidth,outputCount,write,args=[],grouped=false){
    if(!ready(name))return null;
    if(!Number.isSafeInteger(rows)||rows<1||rows>200000||outputCount<1||outputCount>2000000){state.kernels[name].fallback++;return null;}
    const e=wasm,inputCount=rows*inputWidth,bytes=(inputCount+outputCount)*8,start=performance.now();
    try{
      const p=e.blood_alloc(bytes,16)>>>0;
      if(!p)throw Error('Numeric WASM allocation failed');
      const input=new Float64Array(e.memory.buffer,p,inputCount);
      write(input);
      if(!input.every(Number.isFinite)){
        e.blood_free(p,bytes);state.kernels[name].fallback++;return null;
      }
      const q=p+inputCount*8;
      new Float64Array(e.memory.buffer,q,outputCount).fill(0);
      const result=e[name](p,inputCount,...args,q,outputCount);
      if(grouped?(result<0||result>rows):result!==0)throw Error('Numeric WASM returned invalid status');
      const output=new Float64Array(e.memory.buffer,q,grouped?result*10:outputCount).slice();
      e.blood_free(p,bytes);
      if(!output.every(Number.isFinite)){state.kernels[name].fallback++;return null;}
      const s=state.kernels[name];s.calls++;s.rows+=rows;s.ms+=performance.now()-start;
      return output;
    }catch(err){return fail(name,err);}
  }
  // Preserve original coercion and fallback when any non-finite/unusual input exists.
  function eligible(rows,keys){
    if(!Array.isArray(rows)||rows.length<1||rows.length>200000)return false;
    for(let i=0;i<rows.length;i++){const row=rows[i];if(!row||!keys.every(k=>Number.isFinite(row[k])))return false;}
    return true;
  }
  function atr(bars,period){
    if(!ready('atr_series'))return null;
    if(!Number.isSafeInteger(period)||period<1||period>1e6||!eligible(bars,['h','l','c']))return null;
    const result=run('atr_series',bars.length,3,bars.length,buf=>{for(let i=0;i<bars.length;i++){const b=bars[i];const k=3*i;buf[k]=b.h;buf[k+1]=b.l;buf[k+2]=b.c;}},[period]);
    return result&&Array.from(result);
  }
  const rounded=x=>Math.round(x*10000)/10000;
  function ema(bars,period){
    if(!ready('ema_series'))return null;
    if(!Number.isSafeInteger(period)||period<1||period>bars?.length||!eligible(bars,['time','close']))return null;
    const result=run('ema_series',bars.length,1,bars.length,buf=>{for(let i=0;i<bars.length;i++)buf[i]=bars[i].close},[period]);
    return result&&Array.from(result.slice(period-1),(v,i)=>({time:bars[i+period-1].time,value:rounded(v)}));
  }
  function bollinger(bars,period,multiplier){
    if(!ready('bollinger_series'))return null;
    if(!Number.isSafeInteger(period)||period<2||period>bars?.length||period*bars.length>8000000||!Number.isFinite(multiplier)||!eligible(bars,['time','close']))return null;
    const result=run('bollinger_series',bars.length,1,3*bars.length,buf=>{for(let i=0;i<bars.length;i++)buf[i]=bars[i].close},[period,multiplier]);
    if(!result)return null;
    const upper=[],middle=[],lower=[];
    for(let i=period-1;i<bars.length;i++){
      const time=bars[i].time;
      upper.push({time,value:rounded(result[i*3])});middle.push({time,value:rounded(result[i*3+1])});lower.push({time,value:rounded(result[i*3+2])});
    }
    return {upper,middle,lower};
  }
  function vwap(bars){
    if(!ready('vwap_series'))return null;
    if(!eligible(bars,['time','high','low','close']))return null;
    const result=run('vwap_series',bars.length,5,bars.length,buf=>{for(let i=0;i<bars.length;i++){const b=bars[i],v=Number(b.volume);const k=5*i;buf[k]=Math.floor(b.time/86400);buf[k+1]=b.high;buf[k+2]=b.low;buf[k+3]=b.close;buf[k+4]=Number.isFinite(v)?v:0;}});
    return result&&Array.from(result,(v,i)=>({time:bars[i].time,value:rounded(v)}));
  }
  function geometry(o,h,l,c,positive){
    if(!ready('ohlc_valid')||![o,h,l,c].every(Number.isFinite))return null;
    try{
      const n=wasm.ohlc_valid(o,h,l,c,positive?1:0);
      if(n!==0&&n!==1)throw Error('Invalid OHLC result');
      state.kernels.ohlc_valid.calls++;state.kernels.ohlc_valid.rows++;
      return n===1;
    }catch(err){return fail('ohlc_valid',err);}
  }
  function geometryMask(bars,positive){
    if(!ready('ohlc_valid_mask'))return null;
    if(!eligible(bars,['o','h','l','c']))return null;
    return run('ohlc_valid_mask',bars.length,4,bars.length,buf=>{for(let i=0;i<bars.length;i++){const b=bars[i];const k=4*i;buf[k]=b.o;buf[k+1]=b.h;buf[k+2]=b.l;buf[k+3]=b.c;}},[positive?1:0]);
  }
  function aggregate(bars,bucket,cisdIneligible){
    if(!ready('aggregate_ohlc'))return null;
    if(!eligible(bars,['time','open','high','low','close']))return null;
    const result=run('aggregate_ohlc',bars.length,9,bars.length*10,buf=>{
      for(let i=0;i<bars.length;i++){
        const b=bars[i],vol=Number.isFinite(b.volume);
        const k=9*i;buf[k]=bucket(b.time);buf[k+1]=b.time;buf[k+2]=b.open;buf[k+3]=b.high;buf[k+4]=b.low;buf[k+5]=b.close;buf[k+6]=vol?b.volume:0;buf[k+7]=vol?1:0;buf[k+8]=cisdIneligible(b)?1:0;
      }
    },[],true);
    if(!result)return null;
    const out=[];
    for(let i=0;i<result.length;i+=10){
      out.push({time:result[i],open:result[i+1],high:result[i+2],low:result[i+3],close:result[i+4],...(result[i+6]?{volume:result[i+5]}:{}),...(result[i+7]?{cisdIneligible:true}:{}),sourceCount:result[i+8],lastSourceTime:result[i+9]});
    }
    return out;
  }
  function nextgenMetrics(bars){
    if(!ready('nextgen_metrics'))return null;
    if(!eligible(bars,['open','high','low','close']))return null;
    const result=run('nextgen_metrics',bars.length,4,2*bars.length,buf=>{for(let i=0;i<bars.length;i++){const b=bars[i];const k=4*i;buf[k]=b.open;buf[k+1]=b.high;buf[k+2]=b.low;buf[k+3]=b.close;}});
    if(!result)return null;
    const barAtrs=[],meanBodies=[];
    for(let i=0;i<result.length;i+=2){barAtrs.push(result[i]);meanBodies.push(result[i+1]);}
    return {barAtrs,meanBodies};
  }
  function nextgenPivots(bars,width){
    if(!ready('nextgen_pivots'))return null;
    if(!Number.isSafeInteger(width)||width<1||width>1000||bars?.length*width>8000000||!eligible(bars,['high','low']))return null;
    return run('nextgen_pivots',bars.length,2,bars.length,buf=>{for(let i=0;i<bars.length;i++){const b=bars[i];buf[2*i]=b.high;buf[2*i+1]=b.low;}},[width]);
  }
  function use(result){return result!=null&&mode==='1';}
  function equal(a,b){
    if(Object.is(a,b))return true;
    if(!a||!b||typeof a!=='object'||typeof b!=='object')return false;
    const ak=Object.keys(a),bk=Object.keys(b);
    return ak.length===bk.length&&ak.every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k]));
  }
  function verify(name,result,reference){
    if(mode==='verify'&&result!=null&&!equal(result,reference)){
      const s=state.kernels[name];s.mismatch++;s.disabled=true;state.error='Blood parity mismatch: '+name;
    }
    return reference;
  }
  root.AmyBloodNumeric=Object.freeze({init,wait:(ms=5000)=>pending?deadline(pending,ms,()=>false):Promise.resolve(!!wasm),active,status,atr,ema,bollinger,vwap,geometry,geometryMask,aggregate,nextgenMetrics,nextgenPivots,use,verify});
  if(scriptUrl)void init();
})(globalThis);
