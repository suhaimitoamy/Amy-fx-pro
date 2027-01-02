const DEFAULT_MODE = typeof location === 'undefined' ? 'js' : (new URLSearchParams(location.search).get('blood') || '1');
let mode = DEFAULT_MODE;
let wasm = null;
let pending = null;
let state = { status: 'idle', calls: 0, rows: 0, fallback: 0, error: null, loadMs: null };
export const bloodPivotStatus = () => ({...state, mode});

export async function initBloodPivot({selectedMode = DEFAULT_MODE, bytes} = {}) {
  mode = selectedMode;
  if (mode !== '1' && mode !== 'verify') return false;
  if (wasm) return true;
  if (state.status === 'failed') return false;
  if (pending) return pending;
  state.status = 'loading';
  pending = (async () => {
    const start = performance.now();
    try {
      if (bytes == null) {
        const response = await fetch(new URL('./pivot.wasm', import.meta.url));
        if (!response.ok) throw new Error('WASM HTTP '+response.status);
        bytes = await response.arrayBuffer();
      }
      const module = await WebAssembly.compile(bytes);
      if (WebAssembly.Module.imports(module).length) throw new Error('Unexpected WASM imports');
      const {exports:e} = await WebAssembly.instantiate(module, {});
      if (!(e.memory instanceof WebAssembly.Memory) ||
          !['blood_alloc','blood_free','pivot_mask'].every(k=>typeof e[k]==='function')) throw new Error('Invalid WASM exports');
      e.__wasm_call_ctors?.();
      wasm = e;
      state.status = 'ready';
      state.loadMs = performance.now()-start;
      return true;
    } catch (error) {
      wasm = null;
      state.status = 'failed';
      state.error = String(error.message || error);
      return false;
    } finally { pending = null; }
  })();
  return pending;
}

export function jsPivotMask(cs, duration) {
  const out = new Uint8Array(cs.length);
  for(let i=4;i<cs.length;i++){
    const mid=i-2, center=cs[mid];
    let hi=true,lo=true,contiguous=true;
    for(let j=i-4;j<=i;j++){
      if(j>i-4 && cs[j].time-cs[j-1].time!==duration)contiguous=false;
      if(j!==mid){
        if(!(center.high>cs[j].high))hi=false;
        if(!(center.low<cs[j].low))lo=false;
      }
    }
    if(contiguous)out[i]=(hi?1:0)|(lo?2:0);
  }
  return out;
}

export function pivotMask(cs, duration) {
  if (mode === 'js-batch') return jsPivotMask(cs,duration);
  if (mode !== '1' && mode !== 'verify') return null;
  if (!wasm) { state.fallback++; return null; }
  if (!cs.length) return new Uint8Array(0);
  // Bound scratch size; all values come from the existing normalized candles.
  if (cs.length > 200000 || !cs.every(c=>Number.isFinite(c.time)&&Number.isFinite(c.high)&&Number.isFinite(c.low))) {
    state.fallback++; return null;
  }
  const e=wasm, n=cs.length, size=25*n;
  try {
    const p=e.blood_alloc(size,16)>>>0;
    if (!p) throw new Error('WASM allocation failed');
    const input=new Float64Array(e.memory.buffer,p,3*n);
    for(let i=0;i<n;i++){
      const c=cs[i];
      input[3*i]=c.time; input[3*i+1]=c.high; input[3*i+2]=c.low;
    }
    if (e.pivot_mask(p,3*n,duration,p+24*n,n)!==0) throw new Error('WASM status failed');
    const mask=new Uint8Array(e.memory.buffer,p+24*n,n).slice();
    e.blood_free(p,size);
    if(mode==='verify') {
      const reference=jsPivotMask(cs,duration);
      if(mask.some((v,i)=>v!==reference[i])) throw new Error('Blood/JS parity mismatch');
    }
    state.calls++; state.rows+=n;
    return mask;
  } catch (error) {
    wasm=null; state.status='failed'; state.error=String(error.message||error); state.fallback++;
    return null;
  }
}
