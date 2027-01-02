(function(root){
  'use strict';
  const file=new URL('indicator-engine.js',document.currentScript.src);
  const page=document.getElementById('gold-chart-workspace')?'Live':'Replay';
  const catalog={
    ICT:[0,'Market Navigator · pengaturan layer lama'],
    Fibonacci:[2,'Lebar swing'],CRT:[1,'Jarak referensi'],SNR:[2,'Lebar swing'],
    SND:[3,'Panjang basis 1–3'],RSI:[14,'Periode Wilder'],AMD:[12,'Akhir jendela NY 1–17'],
    Volume:[14,'Periode MA'],NeoWave:[1,'Pembalikan ATR · kandidat'],
    'Elliott Wave':[2,'Lebar swing · kandidat'],'Chart Pattern':[2,'Lebar swing'],
    'Order Flow':[120,'Bar profil · VP estimasi atau TPO'],SMC:[2,'Lebar swing internal'],
    custom:[14,'Nilai param']
  };
  const uuid=()=>crypto.randomUUID();
  const instance=(id,script)=>({uid:uuid(),id,script,version:1,enabled:true,visible:true,
    param:catalog[id][0],color:['#54dace','#ffbb6d','#85adff','#eb91bb'][Object.keys(catalog).indexOf(id)%4],
    alpha:85,label:true,bin:.5,panel:['Volume','RSI'].includes(id),height:80});
  const panes=['Utama','Split','Pane 3','Pane 4'];
  const layouts=Object.fromEntries(panes.map(k=>[k,[instance('ICT')]]));
  const views=new Map(),scripts=new Map(),defaults=new Map(),defaultCache=new Map(),pendingSources=new Map();
  const isDefault=uid=>typeof uid==='string'&&uid.startsWith('catalog:');
  const getScript=uid=>scripts.get(uid)||defaultCache.get(uid)||defaults.get(uid);
  const inLayout=uid=>layouts[chosen].find(t=>t.script===uid);
  const scriptName=x=>getScript(x.script)?.name||x.id;
  let catalogPromise,catalogError='',layersAction=null,searchText='',onlySelected=false,categoryFilter='';
  async function loadCatalog(){
    if(!catalogPromise)catalogPromise=fetch(new URL('indicator-catalog.json',file),{credentials:'omit',redirect:'error'}).then(async r=>{
      if(!r.ok)throw Error('Katalog indikator belum tersedia.');
      const data=await r.json();
      if(data.version!==1||!Array.isArray(data.indicators))throw Error('Katalog indikator tidak valid.');
      const next=new Map();
      for(const item of data.indicators){
        if(!/^pine-[a-f0-9]{16}$/.test(item.id)||!/^indicator-sources\/pine-[a-f0-9]{16}\.[a-f0-9]{12}\.pine$/.test(item.source)||!/^([a-f0-9]{64})$/.test(item.sha256)||next.has('catalog:'+item.id))throw Error('Identitas indikator tidak valid.');
        const uid='catalog:'+item.id;
        next.set(uid,{...item,uid,language:'pine',builtin:true});
      }
      for(const [key,value] of next)defaults.set(key,value);
      catalogError='';return defaults;
    }).catch(e=>{catalogPromise=null;catalogError=e.message;throw e});
    return catalogPromise;
  }
  async function digest(text){
    if(!root.crypto?.subtle)return null;
    const data=await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
    return Array.from(new Uint8Array(data),v=>v.toString(16).padStart(2,'0')).join('');
  }
  async function loadScript(uid,original=false){
    if(!original&&scripts.has(uid))return scripts.get(uid);
    if(defaultCache.has(uid))return defaultCache.get(uid);
    await loadCatalog();
    const item=defaults.get(uid);
    if(!item)throw Error('Script indikator tidak ditemukan.');
    if(!pendingSources.has(uid))pendingSources.set(uid,(async()=>{
      const r=await fetch(new URL(item.source,file),{credentials:'omit',redirect:'error'});
      if(!r.ok)throw Error('Sumber indikator belum tersedia. Coba saat tersambung internet.');
      const source=await r.text();
      const hash=await digest(source);
      if(hash&&hash!==item.sha256||new TextEncoder().encode(source).length!==item.bytes)throw Error('Versi sumber indikator tidak cocok.');
      const entry={...item,source};defaultCache.set(uid,entry);return entry;
    })().finally(()=>pendingSources.delete(uid)));
    return pendingSources.get(uid);
  }
  async function migrateCatalog(){
    if(!db||!root.crypto?.subtle)return;
    const exact=new Map([...defaults.values()].map(x=>[x.sha256,x.uid]));
    const matches=new Map();
    for(const [uid,entry] of scripts){
      if(isDefault(uid)||typeof entry.source!=='string')continue;
      const hash=await digest(entry.source),match=exact.get(hash);
      if(match)matches.set(uid,match);
    }
    let changed=false;
    const next=Object.fromEntries(panes.map(k=>[k,layouts[k].map(x=>({...x}))]));
    for(const k of panes){
      const set=next[k],groups=new Map();
      for(const x of set){
        const uid=matches.get(x.script)||(isDefault(x.script)?x.script:null);
        if(uid){if(!groups.has(uid))groups.set(uid,[]);groups.get(uid).push(x)}
      }
      const removed=new Set();
      for(const [uid,group] of groups){
        // Preserve the active copy and its inputs; prefer the default if equally active.
        const winner=group.find(x=>active(x)&&x.script===uid)||group.find(active)||group.find(x=>x.script===uid)||group[0];
        if(winner.script!==uid){winner.script=uid;changed=true}
        for(const x of group)if(x!==winner){removed.add(x);changed=true}
      }
      next[k]=set.filter(x=>!removed.has(x));
    }
    if(changed){
      await new Promise((resolve,reject)=>{
        const tx=db.transaction('records','readwrite'),store=tx.objectStore('records');
        const req=store.get('catalog-backup/'+page);
        req.onsuccess=()=>{if(req.result===undefined)store.put(layouts,'catalog-backup/'+page);store.put(next,page)};
        tx.oncomplete=resolve;tx.onabort=()=>reject(Error('Migrasi indikator gagal; pengaturan lama dipertahankan.'));
      });
      for(const k of panes)layouts[k]=next[k];
    }
    // Keep original copies for recovery, but hide identical unused copies from the main list.
    for(const [uid,defaultUid] of matches)scripts.get(uid).catalogDuplicate=defaultUid;
  }
  const pane=c=>({chartSecondary:'Split',labChart3:'Pane 3',labChart4:'Pane 4'})[c?.container.id]||'Utama';
  const active=x=>x.enabled&&x.visible;
  const ict=c=>layouts[pane(c)].some(x=>x.id==='ICT'&&active(x));
  let chosen='Utama',storageError='',db,sourcePromise;
  const local=new Promise(resolve=>{
    const req=indexedDB.open('amy-indicators-v1',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('records');
    req.onerror=req.onblocked=()=>{storageError='Penyimpanan indikator belum siap.';resolve()};
    req.onsuccess=()=>{
      db=req.result;
      const read=db.transaction('records').objectStore('records').openCursor();
      read.onerror=()=>{storageError='Pengaturan lama tidak dapat dibaca.';resolve()};
      read.onsuccess=()=>{
        const row=read.result;
        if(!row){loadCatalog().then(migrateCatalog).catch(e=>{catalogError=e.message}).finally(()=>{refresh();resolve()});return}
        if(row.key===page)for(const k of panes)if(Array.isArray(row.value?.[k]))layouts[k]=row.value[k];
        if(row.key.startsWith('script/'))scripts.set(row.value.uid,row.value);
        row.continue();
      };
    };
  }).catch(()=>{storageError='IndexedDB tidak tersedia.'});
  function persist(key,value){
    return new Promise((resolve,reject)=>{
      if(!db||storageError)return reject(Error(storageError||'Penyimpanan tidak siap.'));
      const tx=db.transaction('records','readwrite'),store=tx.objectStore('records');
      if(value===null)store.delete(key);else store.put(value,key);
      tx.oncomplete=resolve;
      tx.onabort=()=>reject(Error('Gagal menyimpan. Periksa ruang penyimpanan.'));
    });
  }
  function updateLinked(config,uid,before,after){
    for(const set of Object.values(config))if(Array.isArray(set))for(const item of set)if(item.script===uid){
      if(before?.source!==after.source){
        item.inputs=Object.fromEntries((after.inputs||[]).filter(input=>
          Object.hasOwn(item.inputs||{},input.id)&&before?.inputs?.some(prev=>
            prev.id===input.id&&JSON.stringify(prev)===JSON.stringify(input)))
          .map(input=>[input.id,item.inputs[input.id]]));
        item.panel=!!after.panel;
      }
    }
  }
  function persistScriptLayouts(uid,entry,next,adjust){
    return new Promise((resolve,reject)=>{
      if(!db||storageError)return reject(Error(storageError||'Penyimpanan tidak siap.'));
      const tx=db.transaction('records','readwrite'),store=tx.objectStore('records');
      const other=page==='Live'?'Replay':'Live';
      const read=store.get(other);
      read.onsuccess=()=>{if(read.result){const config=read.result;adjust(config);store.put(config,other)}};
      if(entry)store.put(entry,'script/'+uid);else store.delete('script/'+uid);
      store.put(next,page);
      tx.oncomplete=resolve;tx.onabort=()=>reject(Error('Perubahan indikator tidak tersimpan.'));
    });
  }
  function replaceLayouts(next,uid){
    for(const k of panes)layouts[k]=next[k];
    for(const set of Object.values(layouts))for(const item of set)if(item.script===uid)
      for(const v of views.values())v.ticks.delete(item.uid);
  }
  function catalogDuplicateUpdate(uid,entry){
    if(isDefault(uid))return;
    digest(entry.source).then(hash=>{
      if(scripts.get(uid)!==entry)return;
      const match=[...defaults.values()].find(x=>x.sha256===hash);
      if(match)entry.catalogDuplicate=match.uid;else delete entry.catalogDuplicate;
    }).catch(()=>{});
  }
  const pineSource=s=>/^\s*\/\/@version\s*=|^\s*(?:indicator|strategy|library)\s*\(/m.test(s);
  function secureWorker(){
    let worker,timer;
    onmessage=e=>{
      if(e.source!==parent)return;
      const finish=data=>{clearTimeout(timer);parent.postMessage(data,'*')};
      if(!worker){
        const url=URL.createObjectURL(new Blob([e.data.engine],{type:'text/javascript'}));
        worker=new Worker(url);URL.revokeObjectURL(url);
        worker.onerror=()=>finish({fatal:'Worker indikator tidak tersedia.'});
        worker.onmessage=event=>finish(event.data);
      }
      timer=setTimeout(()=>{worker.terminate();finish({fatal:'Waktu komputasi indikator habis.'})},5500);
      worker.postMessage(e.data.job);
    };
  }
  function workerMain(){
    const compiled=new Map();
    let bytes=0;
    onmessage=e=>{
      const job=e.data;
      try{
        if(!job.pine)return postMessage({out:globalThis.AmyIndicatorEngine.calculate(job)});
        let ast=compiled.get(job.source);
        if(!ast){
          if(bytes+job.source.length>524288){compiled.clear();bytes=0}
          ast=globalThis.AmyPine.compile(job.source);
          compiled.set(job.source,ast);bytes+=job.source.length;
        }
        postMessage({out:globalThis.AmyIndicatorEngine.calculate(job,ast)});
      }catch(err){postMessage({error:String(err.message).slice(0,300)})}
    };
  }
  function engine(){
    if(!sourcePromise)sourcePromise=Promise.all(['indicator-engine.js','alpharesin/parser.js','pine-runtime.js'].map(async path=>{
      const r=await fetch(new URL(path,file),{credentials:'omit',redirect:'error'});
      if(!r.ok)throw Error('Mesin indikator belum tersedia.');
      return r.text();
    })).then(s=>s.join('\n;')+'\n;('+workerMain.toString()+')();').catch(e=>{sourcePromise=null;throw e});
    return sourcePromise;
  }
  function validate(out,n){
    const numeric=x=>x===null||Number.isFinite(x);
    const series=a=>Array.isArray(a)&&a.length===n&&a.every(numeric);
    if(!out||!Array.isArray(out.lines)||!Array.isArray(out.zones)||typeof out.note!=='string'||
      !out.lines.every(x=>typeof x.name==='string'&&series(x.values)&&(!x.other||series(x.other)))||
      !out.zones.every(x=>typeof x.name==='string'&&[x.lo,x.hi].every(Number.isFinite)&&
        Number.isInteger(x.at)&&Number.isInteger(x.end)&&x.at>=0&&x.end<n&&x.at<=x.end)||
      out.profile&&!out.profile.values.every(Number.isFinite))throw Error('Format hasil tidak valid.');
    return out;
  }
  const idle=[];
  async function run(job){
    if(job.id==='custom'&&root.Android&&!root.Android.hasSandboxedIndicators?.())
      throw Error('Sandbox multiproses WebView diperlukan.');
    if(job.source.length*2>1048576)throw Error('Memori teks melebihi 1 MiB.');
    if(job.bars.length>262144)throw Error('Buffer OHLCV melebihi 32 MiB.');
    if(job.pine&&job.step>60&&/request\s*\.\s*security(?:_lower_tf)?\s*\(/.test(job.source)){
      const start=job.bars[0]?.time,end=job.bars.at(-1)?.time+job.step;
      job.lowerSources=[];
      let count=job.bars.length;
      function add(seconds,bars,through){
        const rows=[];
        for(const r of bars){
          if(r.time<start||r.time>=end||r.time+seconds>through||(r.lastSourceTime??r.time)>job.cutoff||
             r.isOpen===true||r.synthetic===true||r.amyfxSyntheticCurrent===true)continue;
          if(++count>262144)throw Error('Buffer intrabar melebihi 32 MiB.');
          const {time,open,high,low,close,volume}=r;
          rows.push({time,open,high,low,close,volume:Number.isFinite(volume)?volume:null});
        }
        if(rows.length)job.lowerSources.push({seconds,rows});
      }
      if(page==='Replay'&&job.sourceId&&job.base&&job.base<job.step){
        // Failure of optional sub-history must not block higher-timeframe-only scripts.
        try{
          const raw=await job.history();
          if(raw.length+count>262144)job.lowerError='Buffer intrabar melebihi 32 MiB.';
          else add(job.base,raw,job.cutoff+job.base);
        }catch{job.lowerError='Histori intrabar Replay tidak tersedia.'}
      }else if(page==='Live'&&job.history){
        for(const [tf,seconds] of [['M1',60],['M5',300],['M15',900],['M30',1800],['H1',3600]]){
          if(seconds<job.step)add(seconds,job.history(tf),job.nowMs/1000);
        }
      }
    }
    delete job.history;
    delete job.sourceId;
    const code=await engine();
    return new Promise((resolve,reject)=>{
      const reused=idle.pop(),frame=reused||document.createElement('iframe');
      const done=(error,out,fatal=false)=>{
        clearTimeout(timeout);root.removeEventListener('message',receive);
        if(fatal||idle.length>=2)frame.remove();else idle.push(frame);
        if(error)reject(Error(error));else resolve(out);
      };
      const timeout=setTimeout(()=>done('Sandbox kehabisan waktu.',null,true),6500);
      function receive(e){
        if(e.source!==frame.contentWindow||e.origin!=='null')return;
        try{
          if(e.data.fatal)done(e.data.fatal,null,true);
          else if(e.data.error)done(String(e.data.error));
          else done(null,validate(e.data.out,job.bars.length));
        }catch(error){done(error.message,null,true)}
      }
      root.addEventListener('message',receive);
      if(reused){frame.contentWindow.postMessage({job},'*');return}
      frame.hidden=true;frame.setAttribute('sandbox','allow-scripts');
      frame.onload=()=>{frame.onload=null;frame.contentWindow.postMessage({engine:code,job},'*')};
      frame.srcdoc='<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; worker-src blob:; connect-src \'none\'"><script>('+secureWorker.toString()+')();<\/script>';
      document.body.append(frame);
    });
  }
  const jobs=new Map();
  let dialogRevision=0;
  const blind=c=>page==='Replay'&&!!(c?.options?.blind||
    [...views.keys()].find(chart=>pane(chart)==='Utama')?.options?.blind);
  const blindCurrent=()=>blind([...views.keys()].find(c=>pane(c)===chosen)||[...views.keys()].find(c=>pane(c)==='Utama'));
  const stillCurrent=(token,panel)=>dialog.open&&dialogRevision===token&&chosen===panel;
  function queuedRun(task,valid){
    return new Promise((resolve,reject)=>{jobs.set(uuid(),async()=>{
      try{if(!valid())throw Error('Pratinjau sudah berubah.');resolve(await run(task))}catch(e){reject(e)}
    });drain()});
  }
  const running=new Set();
  function drain(){
    // Coalesce queued updates per instance, without racing its in-flight snapshot.
    while(running.size<2&&jobs.size){
      const next=[...jobs].find(([key])=>!running.has(key));
      if(!next)break;
      const [key,task]=next;
      jobs.delete(key);running.add(key);
      task().finally(()=>{running.delete(key);drain()});
    }
  }
  function job(x,v,source){
    source=source??getScript(x.script)?.source??'';
    const pine=x.id==='custom'&&pineSource(source);
    const base=!pine&&x.id==='custom'&&v.rows.length?Math.floor(v.rows[0].time/86400)*86400:0;
    const bars=base?v.rows.map(row=>({...row,time:row.time-base})):v.rows;
    const live=pine&&bars.at(-1)?.time+v.step>(page==='Live'?Date.now()/1000:v.cutoff+(v.base||v.step));
    return {id:x.id,param:x.param,bin:x.bin,step:v.step,bars,source,pine,live,inputs:x.inputs,
      intrabar:pine&&page==='Live'?v.ticks?.get(x.uid):undefined,
      history:v.history,sourceId:v.sourceId,base:v.base,cutoff:v.cutoff,nowMs:page==='Live'?Date.now():v.cutoff*1000};
  }
  // A native oscillator shares time, never the price scale or drawing layer.
  function removeRsi(v){
    if(!v.rsi)return;
    const {chart,series,observer,readout,track}=v.rsi;
    v.rsi=null;
    observer?.disconnect();
    chart.unsubscribeCrosshairMove(track);
    readout.remove();
    chart.removeSeries(series);
    v.surface.scheduleDrawingSync();
  }
  function syncRsi(c,v){
    const item=layouts[pane(c)].find(t=>t.id==='RSI'&&t.panel&&active(t));
    const result=item&&v.outputs.get(item.uid);
    const chart=c.chart;
    if(!result?.lines?.[0]||blind(c)||v.blocked||!chart?.panes){
      removeRsi(v);
      return;
    }
    if(v.rsi?.result===result)return;
    const data=[];
    result.lines[0].values.forEach((value,i)=>{
      const time=result.snapshot[i+(result.start||0)]?.time;
      if(Number.isFinite(value)&&Number.isFinite(time)&&time<=v.cutoff)data.push({time,value});
    });
    if(!data.length){removeRsi(v);return}
    if(!v.rsi){
      const primary=chart.panes()[0];
      // Changing candle style removes and recreates the primary series.
      primary.setPreserveEmptyPane(true);
      const series=chart.addSeries(root.LightweightCharts.LineSeries,{
        lineWidth:2,priceLineVisible:false,priceFormat:{type:'price',precision:2,minMove:.01},
        autoscaleInfoProvider:()=>({priceRange:{minValue:0,maxValue:100}})
      },1);
      for(const price of [30,70])series.createPriceLine({price,color:'#8495aa',lineWidth:1,lineStyle:2,axisLabelVisible:false});
      const secondary=chart.panes()[1];
      const readout=create(c.container,'div',null,'amy-rsi-readout');
      const track=event=>{
        if(v.rsi?.series!==series||v.blocked||blind(c))return;
        if(event)v.rsi.cursor=event.time;
        const value=v.rsi.cursor==null?v.rsi.latest:event?event.seriesData?.get(series)?.value:
          v.rsi.data.find(point=>point.time===v.rsi.cursor)?.value;
        readout.textContent=item.label?'RSI '+item.param+' · '+(Number.isFinite(value)?value.toFixed(2):'—'):'';
      };
      chart.subscribeCrosshairMove(track);
      const observer=new ResizeObserver(()=>{
        if(v.rsi?.series!==series)return;
        // Retain a dragged height on rewind, but keep each layout's proportions separate.
        const height=c.container.clientHeight;
        v.rsiSize={height,setting:item.height,actual:secondary.getHeight()};
        readout.style.top=primary.getHeight()+'px';
        readout.style.width=c.plotWidth()+'px';
        c.scheduleDrawingSync();
        c.onPaneResize?.();
      });
      v.rsi={chart,series,observer,secondary,readout,track};
      requestAnimationFrame(()=>{
        if(v.rsi?.series!==series)return;
        const element=primary.getHTMLElement();
        if(element)observer.observe(element);
        c.scheduleDrawingSync();
      });
    }
    const r=v.rsi;
    r.latest=data.at(-1).value;
    r.data=data;
    r.track();
    r.series.applyOptions({color:item.color+Math.round(item.alpha*2.55).toString(16).padStart(2,'0')});
    r.series.setData(data);
    if(r.height!==item.height){
      r.height=item.height;
      const size=v.rsiSize,h=c.container.clientHeight;
      const saved=size?.setting===item.height&&size.height===h?size.actual:0;
      r.secondary.setHeight(saved||Math.min(item.height,Math.max(40,Math.floor(h*.45))));
    }
    r.result=result;
    r.uid=item.uid;
  }
  function invalidate(v){
    removeRsi(v);
    if(v.tableSheet){v.tableSheet.remove();v.tableSheet=null}
    v.revision++;
    for(const key of v.items.keys())jobs.delete(key);
    v.items.clear();v.outputs.clear();v.ticks.clear();v.rows=[];
    v.canvas.hidden=true;v.legend.hidden=true;
  }
  function update(c,rows=c?.candles,retry=false){
    if(!c||!['chart','chartSecondary','labChart3','labChart4'].includes(c.container.id))return;
    if(page==='Replay'&&pane(c)==='Utama'){
      for(const [other,view] of views)if(other!==c&&(
        blind(c)||c.cutMode?.active||!rows?.length||other.indicatorSource!==c.indicatorSource||
        other.drawingTimeBoundary>c.drawingTimeBoundary)){
        invalidate(view);
        // No old split data can be replayed by refresh() while awaiting its new cursor.
        view.raw=[];
      }
    }
    let v=views.get(c);
    if(!v){
      const legend=document.createElement('div');
      legend.className='amy-indicator-legend';
      c.container.insertBefore(legend,c.overlay);
      const canvas=document.createElement('canvas');
      canvas.className='amy-indicator-canvas';
      c.container.insertBefore(canvas,c.overlay);
      v={surface:c,canvas,legend,items:new Map(),outputs:new Map(),ticks:new Map(),revision:0,rows:[]};
      views.set(c,v);
    }
    const cutoff=page==='Live'?Infinity:c.drawingTimeBoundary;
    const primary=[...views.keys()].find(chart=>pane(chart)==='Utama');
    const blocked=blind(c)||c.cutMode?.active||cutoff==null||!rows?.length||
      page==='Replay'&&primary&&(primary.drawingTimeBoundary!==cutoff||primary.indicatorSource!==c.indicatorSource||primary.cutMode?.active);
    const step=c.options.timeframeSeconds;
    if(blocked||v.step!==step||v.sourceId!==c.indicatorSource||v.base!==c.indicatorBase||
        cutoff<v.cutoff||rows.at(-1)?.time<v.rows.at(-1)?.time)invalidate(v);
    v.raw=rows;v.step=step;
    v.history=null;
    v.cutoff=cutoff;v.sourceId=c.indicatorSource;v.base=c.indicatorBase;
    const list=layouts[pane(c)].filter(x=>active(x)&&x.id!=='ICT');
    const leavingCut=v.cutting&&!c.cutMode?.active;
    v.cutting=!!c.cutMode?.active;
    v.blocked=blocked;
    if(blocked){
      if(blind(c)&&!v.wasBlind&&dialog.open&&pane(c)===chosen){
        home();msg('Indikator disembunyikan saat Blind.');
      }
      v.wasBlind=blind(c);
      syncLegend(c,v,true);
      return;
    }
    v.wasBlind=false;
    if(leavingCut&&page==='Replay'&&c===primary){
      for(const other of views.keys())if(other!==c&&other.drawingTimeBoundary===cutoff&&
          other.indicatorSource===c.indicatorSource)update(other);
    }
    const nextRows=rows.filter(x=>x.time<=cutoff&&(x.lastSourceTime??x.time)<=cutoff)
      .map(({time,open,high,low,close,volume})=>({time,open,high,low,close,volume:Number.isFinite(volume)?volume:null}));
    // A forward tick may replace the forming bar. Corrected closed history must not reuse old plots.
    if(!nextRows.length||nextRows.length<v.rows.length||v.rows.some((r,i)=>i<v.rows.length-1&&
      ['time','open','high','low','close','volume'].some(k=>r[k]!==nextRows[i][k])))invalidate(v);
    v.rows=nextRows;
    // Share reads only within this pane and cursor. Keep snapshots out of IndexedDB.
    const history=new Map();
    const sourceId=c.indicatorSource;
    v.history=page==='Replay'?()=>{
      if(!history.has(sourceId))history.set(sourceId,root.AmyPracticeData.getSubCandles({
        symbol:'XAUUSD',sourceId,cursor:cutoff,fromTime:nextRows[0]?.time-1}));
      return history.get(sourceId);
    }:c.indicatorHistory&&((tf)=>{
      if(!history.has(tf))history.set(tf,c.indicatorHistory(tf));
      return history.get(tf);
    });
    const ticket=++v.revision;
    const selected=new Set(list.map(x=>x.uid));
    for(const key of v.items.keys())if(!selected.has(key)){
      v.items.delete(key);jobs.delete(key);v.outputs.delete(key);v.ticks.delete(key);
    }
    for(const x of list){
      if(!v.rows.length)break;
      const key=x.uid;
      const config=JSON.stringify([{...x,showTables:undefined},getScript(x.script)?.revision]);
      let state=v.items.get(key);
      if(!state||state.config!==config){
        state={config};v.items.set(key,state);
        v.outputs.delete(key);v.ticks.delete(key);
      }
      if(state.limited&&!retry)continue;
      state.limited=false;
      state.pending=true;
      jobs.set(key,async()=>{
        if(blind(c)||ticket!==v.revision||!c.container.isConnected||!c.container.getClientRects().length)return;
        let result;v.busy=(v.busy||0)+1;
        const snapshot=v.rows;
        try{
          const entry=x.id==='custom'?await loadScript(x.script):null;
          if(blind(c)||ticket!==v.revision||!active(x))return;
          const task=job(x,v,entry?.source);
          if(!task.pine){
            const forming=page==='Live'&&v.rows.at(-1)?.time+task.step>Date.now()/1000;
            task.bars=task.bars.slice(forming?-4097:-4096,forming?-1:undefined);
            result={start:v.rows.length-task.bars.length-(forming?1:0)};
          }
          result={...result,...await run(task),snapshot};
          if(entry&&result.inputs)entry.inputs=result.inputs;
          if(entry&&result.overlay===false&&x.panel===undefined)x.panel=true;
          if(result.intrabar&&ticket===v.revision)v.ticks.set(key,result.intrabar);
        }catch(e){result={error:e.message}}finally{v.busy--}
        // Only forward progress within this exact configuration can accept a lagging result.
        if(blind(c)||v.items.get(key)!==state||!active(x)||c.cutMode?.active)return;
        const limited=/Batas komputasi|melebihi 32 MiB|Waktu komputasi|Sandbox kehabisan waktu/.test(result.error||'');
        if(result.error&&ticket!==v.revision&&!limited)return;
        if(limited)jobs.delete(key);
        state.limited=limited;
        state.pending=!limited&&ticket!==v.revision;
        result.empty=!result.error&&!result.objects?.length&&!result.zones?.length&&!result.profile&&
          !result.lines.some(l=>l.values.some(Number.isFinite));
        v.outputs.set(key,result);
        syncLegend(c,v,true);paint(c);
      });
    }
    if(v.rsi&&!v.outputs.has(v.rsi.uid))removeRsi(v);
    if(!v.outputs.size)v.canvas.hidden=true;
    syncLegend(c,v,true);paint(c);
    drain();
  }
  // Large tables have their own readable view on mobile. Keep Pine output intact.
  function showTable(item,table,width){
    return item.showTables??(width>=480||table.rows<=5);
  }
  function paintPine(ctx,out,t,px,y,c,w,top,bottom,rows){
    const color=v=>t.override?t.color:/^#[\da-f]{6}([\da-f]{2})?$/i.test(v)?v:t.color;
    const coordinate=(v,o)=>!Number.isFinite(v)?null:o.xloc==='xloc.bar_time'?c.timeToX(v/1000):px(v);
    const width=Math.max(1,Math.min(40,Math.abs(px(rows.length-1)-px(Math.max(0,rows.length-2)))||4));
    function segment(x1,y1,x2,y2,tint,size,style){
      if(![x1,x2,y1,y2].every(Number.isFinite))return;
      ctx.lineWidth=Math.min(12,Math.max(1,Number(size)||1));
      ctx.setLineDash(style?.endsWith('dotted')?[1,3]:style?.endsWith('dashed')?[5,4]:[]);
      ctx.strokeStyle=color(tint);
      ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    }
    function text(str,x,y,tint,bg,align='center'){
      if(!t.label||!str||!Number.isFinite(x)||!Number.isFinite(y))return;
      ctx.save();ctx.textAlign=align;ctx.textBaseline='middle';
      String(str).split('\n').forEach((line,i)=>{
        const at=y+i*12,len=Math.min(w,ctx.measureText(line).width+6);
        if(bg){ctx.fillStyle=color(bg);ctx.fillRect(x-(align==='center'?len/2:align==='right'?len:0),at-6,len,12)}
        ctx.fillStyle=tint?color(tint):'#ffffff';ctx.fillText(line,x,at,w);
      });
      ctx.restore();
    }
    for(const l of out.lines){
      let prev;
      for(let i=0;i<rows.length;i++){
        const a=l.values[i];
        if(!Number.isFinite(a)){if(l.style==='plot.style_linebr')prev=null;continue}
        const x=px(i),at=y(a),tint=l.colors[i];
        if(!Number.isFinite(x)||!Number.isFinite(at)||x< -width||x>w+width)continue;
        ctx.fillStyle=color(tint);
        if(l.kind==='hist')ctx.fillRect(x-width*.36,y(0),width*.72,at-y(0));
        else if(l.kind==='band'){if(Number.isFinite(l.other[i]))ctx.fillRect(x-width/2,at,width+.5,y(l.other[i])-at)}
        else if(l.kind==='bgcolor')ctx.fillRect(x-width/2,top,width+.5,bottom-top);
        else if(l.kind==='plotcandle'||l.kind==='barcolor'){
          const r=rows[i],[o,h,lo,cl]=l.candles?.[i]||[r.open,r.high,r.low,r.close];
          if(![o,h,lo,cl].every(Number.isFinite))continue;
          segment(x,y(h),x,y(lo),tint,1);
          ctx.fillRect(x-width*.35,y(o),width*.7,y(cl)-y(o)||1);
        }else if(l.kind==='marker'){
          const below=l.location==='location.belowbar';
          const pos=l.location==='location.bottom'?bottom-9:l.location==='location.top'?top+9:
            l.location==='location.absolute'?at:at+(below?10:-10);
          const icon=l.char||({circle:'●',cross:'+',xcross:'×',square:'■',diamond:'◆',flag:'⚑',arrowup:'↑',arrowdown:'↓',
            triangleup:'▲',triangledown:'▼',labelup:'▲',labeldown:'▼'})[l.style?.split('.')[1]]||'●';
          text(icon,x,pos,tint||t.color);
          text(l.text,x,pos+(below?12:-12),'#ffffff',tint||t.color);
        }else if(l.style==='plot.style_circles'||l.style==='plot.style_cross')text(l.style.endsWith('cross')?'+':'●',x,at,tint||t.color);
        else if(prev)segment(prev.x,prev.at,x,at,tint,l.width,l.style);
        prev={x,at};
      }
    }
    for(const obj of out.objects){
      const at=value=>coordinate(value,obj);
      if(obj.kind==='line'){
        let x1=at(obj.x1),x2=at(obj.x2),y1=y(obj.y1),y2=y(obj.y2);
        if(![obj.y1,obj.y2,x1,x2].every(Number.isFinite))continue;
        const slope=(y2-y1)/(x2-x1);
        if(Number.isFinite(slope)){
          if(['extend.left','extend.both'].includes(obj.extend)){y1-=x1*slope;x1=0}
          if(['extend.right','extend.both'].includes(obj.extend)){y2+=(w-x2)*slope;x2=w}
        }
        segment(x1,y1,x2,y2,obj.color,obj.width,obj.style);
      }else if(obj.kind==='box'){
        const left=at(obj.left),right=at(obj.right);
        if(![left,right,obj.top,obj.bottom].every(Number.isFinite))continue;
        const a=y(obj.top),b=y(obj.bottom);
        ctx.save();
        ctx.fillStyle=color(obj.bgcolor);if(obj.bgcolor===undefined)ctx.globalAlpha*=.15;
        if(obj.bgcolor!==null)ctx.fillRect(left,a,right-left,b-a);
        ctx.restore();ctx.strokeStyle=color(obj.border_color);ctx.lineWidth=Math.max(1,Math.min(10,obj.border_width||1));
        ctx.setLineDash(obj.border_style==='line.style_dashed'?[4,3]:obj.border_style==='line.style_dotted'?[1,3]:[]);
        if(obj.border_color!==null)ctx.strokeRect(left,a,right-left,b-a);
        const align=obj.text_halign?.split('_').at(-1)||'center';
        text(obj.text,align==='right'?right:align==='left'?left:(left+right)/2,obj.text_valign==='text.align_top'?a+6:obj.text_valign==='text.align_bottom'?b-6:(a+b)/2,obj.text_color,null,align);
      }else if(obj.kind==='label'){
        const x=at(obj.x);
        const pos=obj.yloc==='yloc.abovebar'?y(rows[obj.x]?.high)-10:obj.yloc==='yloc.belowbar'?y(rows[obj.x]?.low)+10:
          Number.isFinite(obj.y)?y(obj.y):null;
        text(obj.text,x,pos,obj.textcolor,obj.style==='label.style_none'?null:obj.color);
      }else if(obj.kind==='table'){
        if(!showTable(t,obj,w))continue;
        const cells=Object.values(obj.cells);
        const cw=Math.min(130,w/obj.columns),rh=14,bw=cw*obj.columns,bh=rh*obj.rows;
        const left=obj.position?.endsWith('left')?0:obj.position?.endsWith('right')?w-bw:(w-bw)/2;
        const yt=obj.position?.includes('bottom')?bottom-bh:obj.position?.includes('middle')?(top+bottom-bh)/2:top;
        for(const cell of cells){
          const merge=obj.merges.find(m=>m.x===cell.x&&m.y===cell.y);
          const x=left+cell.x*cw,a=yt+cell.y*rh,len=cw*(merge?merge.right-cell.x+1:1);
          ctx.fillStyle=cell.bg?color(cell.bg):obj.bgcolor?color(obj.bgcolor):'rgba(12,23,40,.82)';
          ctx.fillRect(x,a,len-1,rh-1);ctx.fillStyle=cell.color?color(cell.color):'#ffffff';
          ctx.fillText(cell.text,x+2,a+10,Math.max(1,len-4));
        }
      }
    }
  }
  function pineInput(parent,x,input){
    const {id,label,type,options,def,min,max,step}=input;
    const wrap=create(parent,'label',label);
    const el=create(wrap,options?'select':'input');
    const value=x.inputs?.[id]??def;
    if(options){
      for(const choice of options)create(el,'option',String(choice)).value=String(choice);
      el.value=String(value);
    }else{
      el.type=type==='bool'?'checkbox':type==='color'?'color':typeof def==='number'?'number':'text';
      if(el.type==='checkbox')el.checked=value;
      else el.value=el.type==='color'?String(value).slice(0,7):value;
      if(min!=null)el.min=min;if(max!=null)el.max=max;
      if(el.type==='number')el.step=step??(type==='int'?1:'any');
    }
    el.onchange=()=>{
      if(!el.checkValidity()||el.type==='number'&&el.value===''){el.reportValidity();return}
      const selected=options?options[el.selectedIndex]:el.type==='checkbox'?el.checked:el.type==='number'?el.valueAsNumber:el.value;
      x.inputs={...x.inputs,[id]:selected};
      for(const view of views.values())view.ticks.delete(x.uid);
      refresh();
    };
  }
  function tick(c){
    const v=views.get(c);
    if(!v||blind(c)||v.pending||!layouts[pane(c)].some(t=>active(t)&&getScript(t.script)?.language==='pine'))return;
    v.pending=setTimeout(()=>{
      v.pending=null;
      if(!views.has(c))return;
      if(v.busy){tick(c);return}
      update(c);
    },350);
  }
  function paint(c){
    const v=views.get(c);
    if(!v||v.raf)return;
    v.raf=requestAnimationFrame(()=>{
      v.raf=null;
      syncLegend(c,v);
      syncRsi(c,v);
      if(blind(c)||v.blocked||!v.outputs.size){v.canvas.hidden=true;return}
      v.canvas.hidden=false;
      const w=c.plotWidth(),h=c.plotHeight(),dpr=Math.min(2,devicePixelRatio||1);
      if(!w||!h)return;
      const ctx=v.canvas.getContext('2d');
      v.canvas.width=w*dpr;v.canvas.height=h*dpr;
      v.canvas.style.width=w+'px';v.canvas.style.height=h+'px';
      ctx.scale(dpr,dpr);ctx.font='10px system-ui';
      const price=a=>Number.isFinite(a)?c.series.priceToCoordinate(a):null;
      let bottom=h;
      const list=layouts[pane(c)].filter(t=>v.outputs.has(t.uid)&&t.uid!==v.rsi?.uid&&!(t.id==='RSI'&&v.outputs.get(t.uid).empty));
      const scale=Math.min(1,h*.56/Math.max(1,list.reduce((s,t)=>s+(t.panel?t.height:0),0)));
      for(const t of list.sort((a,b)=>Number(a.panel)-Number(b.panel))){
        const o=v.outputs.get(t.uid);
        if(o.error)continue;
        const snapshot=o.snapshot;
        ctx.save();
        let y=price;
        let paneTop=0;
        const hist=o.lines.some(l=>l.kind==='hist');
        if(t.panel){
          const height=t.height*scale;
          const a=paneTop=bottom-height;
          ctx.fillStyle='rgba(12,23,40,.87)';ctx.fillRect(0,a,w,height);
          let min=hist?0:Infinity,max=-Infinity;
          for(const l of o.lines)for(const values of [l.values,l.other||[]])for(const n of values){
            if(Number.isFinite(n)){min=Math.min(min,n);max=Math.max(max,n)}
          }
          for(const obj of o.objects||[])for(const k of ['y','y1','y2','top','bottom'])if(Number.isFinite(obj[k])){
            min=Math.min(min,obj[k]);max=Math.max(max,obj[k]);
          }
          if(min===max){min--;max++}
          if(t.id==='RSI'){min=0;max=100}
          y=n=>bottom-3-(n-min)/Math.max(.00001,max-min)*(height-9);
          ctx.strokeStyle='#77889b';
          if(t.id==='RSI')for(const r of [30,70])ctx.strokeRect(0,y(r),w,.35);
        }
        ctx.globalAlpha=t.alpha/100;ctx.fillStyle=ctx.strokeStyle=t.color;
        const pos=new Map();
        const px=i=>{
          i+=o.start||0;
          if(!pos.has(i))pos.set(i,snapshot[i]?c.timeToX(snapshot[i].time):c.timeToX(snapshot.at(-1).time+(i-snapshot.length+1)*v.step));
          return pos.get(i)
        };
        for(const z of o.zones){
          const left=px(z.at),end=px(z.end),hi=price(z.hi),lo=price(z.lo);
          if(left==null||end==null||end<0||left>w||hi>h||lo<0)continue;
          const start=Math.max(0,left),len=Math.max(7,Math.min(w,end)-start);
          if(lo-hi>1){ctx.save();ctx.globalAlpha*=.14;ctx.fillRect(start,hi,len,lo-hi);ctx.restore()}
          ctx.strokeRect(start,hi,len,Math.max(.25,lo-hi));
          if(t.label)ctx.fillText(z.name,start+2,hi-3);
        }
        if(o.profile){
          const {lo,step,values}=o.profile;
          const peak=Math.max(...values);ctx.save();ctx.globalAlpha*=.4;
          values.forEach((n,i)=>{const y=price(lo+i*step);if(y>=0&&y<=h)ctx.fillRect(w,y,-w*.24*n/peak,Math.max(1,y-price(lo+i*step+step)))});
          ctx.restore();
        }
        if(o.objects){
          ctx.beginPath();ctx.rect(0,paneTop,w,bottom-paneTop);ctx.clip();
          try{paintPine(ctx,o,t,px,y,c,w,paneTop,bottom,snapshot)}
          catch{v.outputs.set(t.uid,{error:'Gagal menggambar hasil Pine.'});syncLegend(c,v,true);paint(c)}
        }else for(const l of o.lines){
          ctx.beginPath();let move=true;
          for(let i=0;i<l.values.length;i++){
            const a=l.values[i];
            if(a===null){move=true;continue}
            const at=px(i);
            if(at==null||at<0||at>w)continue;
            if(l.kind==='hist')ctx.fillRect(at-1,y(0),2,y(a)-y(0));
            else if(l.kind==='label'){if(t.label)ctx.fillText(String(+a.toFixed(2)),at,y(a))}
            else if(l.kind==='band'){if(l.other[i]!==null)ctx.fillRect(at,y(a),2,y(l.other[i])-y(a))}
            else {if(move)ctx.moveTo(at,y(a));else ctx.lineTo(at,y(a));move=false}
          }
          ctx.stroke();
        }
        if(t.panel)bottom-=t.height*scale;
        ctx.restore();
      }
    });
  }
  function refresh(retry=false){
    if(db&&!storageError)persist(page,layouts).catch(e=>msg(e.message));
    document.documentElement.classList.toggle('amy-ict-off',!ict());
    for(const [c,v] of views){
      c.setIctLevels(c.lastIctLevels);c.refreshIct?.();c.renderDrawings();update(c,v.raw,retry);
    }
  }
  const create=(parent,tag,text,cls)=>{
    const elem=document.createElement(tag);if(cls)elem.className=cls;
    if(text)elem.textContent=text;
    parent.append(elem);return elem;
  };
  function action(parent,title,click){
    const b=create(parent,'button',title);b.type='button';b.onclick=click;return b;
  }
  const dialog=document.createElement('dialog');dialog.className='amy-indicators';
  const head=create(dialog,'header'),title=create(head,'strong'),main=create(dialog,'section');
  action(head,'Tutup',()=>{dialogRevision++;dialog.close()});
  const foot=create(dialog,'footer'),notice=create(foot,'output');
  const msg=t=>notice.textContent=t;
  const current=()=>[...views].find(([c])=>pane(c)===chosen)?.[1];
  function status(v,x){
    const o=v?.outputs.get(x.uid),state=v?.items.get(x.uid);
    if(!v?.rows.length)return ['wait','Menunggu data'];
    if(state?.pending)return ['wait',o&&!o.error?'Memperbarui':'Menghitung'];
    if(state?.limited)return ['error','Batas hitung'];
    if(o?.error)return ['error',o.error.match(/Perlu (?:M|H)\d+/)?.[0]||'Gagal'];
    if(o?.empty&&x.id==='RSI')return ['wait','Perlu '+(x.param+1)+' candle'];
    if(o?.empty)return ['wait','Menunggu pola'];
    return o?['ok','Aktif']:['wait','Menunggu data'];
  }
  function describe(v,x){
    if(blindCurrent())return 'Disembunyikan saat Blind';
    const r=v?.outputs.get(x.uid),state=v?.items.get(x.uid);
    if(state?.limited)return r.error+' · Pilih timeframe lebih besar atau histori lebih pendek, lalu coba ulang.';
    if(!state?.pending&&r?.error)return r.error;
    return [status(v,x)[1],r?.note,...(r?.warnings||[])].filter(Boolean).join(' · ');
  }
  function syncLegend(c,v,changed=false){
    const el=v.legend,selected=layouts[pane(c)].filter(x=>x.enabled&&x.id!=='ICT');
    const list=selected.filter(active);
    const hidden=blind(c);
    if(changed&&dialog.open&&pane(c)===chosen)for(const x of list){
      const label=document.getElementById('indicator-'+x.uid);
      if(label)label.textContent=describe(v,x);
    }
    if(!selected.length||c.cutMode?.active){el.hidden=true;return}
    const width=c.plotWidth?.()||0,small=width<235;
    el.hidden=false;
    el.style.maxWidth=Math.max(0,Math.min(width-12,small?width-12:width*.63,310))+'px';
    const limit=small?1:2;
    const summary=hidden?selected.length+(small?' tersembunyi · Blind':' indikator disembunyikan · Blind'):'';
    const names=hidden?[]:list.slice(0,limit).map(x=>[scriptName(x),...status(v,x)]);
    const signature=JSON.stringify([summary,names,selected.length]);
    if(v.legendKey===signature)return;
    v.legendKey=signature;
    if(hidden){
      el.replaceChildren();v.entries=v.disclosure=null;
      create(el,'span',summary,'ai-blind');return;
    }
    if(!v.entries){
      el.replaceChildren();v.entries=create(el,'div',null,'ai-names');
    }
    const entries=v.entries;
    entries.replaceChildren();
    for(const [name,kind,detail] of names){
      const row=create(entries,'div',null,'ai-name ai-'+kind);
      create(row,'span',name);
      row.setAttribute('aria-label',name+' · '+detail);
      if(!small&&kind!=='ok')create(row,'small',detail);
    }
    const more=selected.length-names.length;
    const button=v.disclosure??=action(el,'',()=>{
      if(blind(c))return;
      chosen=pane(c);
      if(!dialog.isConnected)document.body.append(dialog);
      selectedIndicators(c,v);
      if(!dialog.open)dialog.showModal();
    });
    button.textContent=more?'+'+more:'⌄';
    button.onpointerdown=button.onpointerup=e=>e.stopPropagation();
    button.setAttribute('aria-label','Daftar '+selected.length+' indikator · '+pane(c));
  }
  function selectedIndicators(c,v){
      reset('Indikator terpilih');
      for(const x of layouts[chosen].filter(x=>x.enabled&&x.id!=='ICT')){
        const row=create(main,'div',null,'ai-summary');
        const words=create(row,'div');
        create(words,'strong',scriptName(x));
        create(words,'small',x.visible?describe(v,x):'Tersembunyi').id='indicator-'+x.uid;
        const actions=create(row,'div',null,'ai-actions');
        action(actions,x.visible?'Sembunyikan':'Tampilkan',()=>{
          x.visible=!x.visible;refresh();selectedIndicators(c,v);
        });
        action(actions,'Atur',()=>{
          if(isDefault(x.script))return settings(defaults.get(x.script));
          reset('Pengaturan indikator');card(x,true);
          action(foot,'Kembali',()=>selectedIndicators(c,v));
        });
        action(actions,'Lepas',()=>{
          x.enabled=false;refresh();selectedIndicators(c,v);
        });
        const tables=v.outputs.get(x.uid)?.objects?.filter(o=>o.kind==='table');
        if(tables?.length&&!v.blocked&&!blind(c)){
          const shown=tables.some(t=>showTable(x,t,c.plotWidth()));
          action(actions,shown?'Sembunyikan tabel':'Tabel di chart',()=>{
            x.showTables=!shown;
            if(db&&!storageError)persist(page,layouts).catch(e=>msg(e.message));
            paint(c);selectedIndicators(c,v);
          });
          action(actions,'Baca tabel',()=>{
            if(v.blocked||blind(c))return;
            reset(scriptName(x));
            const wrap=v.tableSheet=create(main,'div',null,'ai-tables');
            for(const t of v.outputs.get(x.uid)?.objects||[]){
              if(t.kind!=='table')continue;
              const table=create(wrap,'table');
              const rows=new Map();
              for(const cell of Object.values(t.cells).sort((a,b)=>a.y-b.y||a.x-b.x)){
                if(!rows.has(cell.y))rows.set(cell.y,create(table,'tr'));
                create(rows.get(cell.y),'td',String(cell.text??''));
              }
            }
            action(foot,'Kembali',()=>selectedIndicators(c,v));
          });
        }
      }
      if(!main.children.length)create(main,'p','Belum ada indikator terpilih.');
      action(foot,'Kelola indikator',()=>{onlySelected=false;categoryFilter=searchText='';home()});
  }
  function reset(label){
    for(const v of views.values())v.tableSheet=null;
    dialogRevision++;
    main.replaceChildren();title.textContent=label+' · '+page+' / '+chosen;
    foot.replaceChildren(notice);msg(storageError);main.scrollTop=0;
  }
  function editor(existing,copy=false){
    reset('Pine v5 / v6 · Amy');
    const token=dialogRevision,panelAtStart=chosen;
    const name=create(main,'input');name.placeholder='Nama indikator';name.value=(existing?.name||'Momentum')+(copy?' · salinan':'');
    const code=create(main,'textarea');
    code.wrap='off';code.spellcheck=false;code.autocomplete='off';
    code.value=existing?.source??'//@version=6\nindicator("EMA", overlay=true)\nn = input.int(14, "Periode", minval=1)\nplot(ta.ema(close, n), "EMA", color=color.aqua)';
    const where=create(main,'small');
    const cursor=()=>{const text=code.value.slice(0,code.selectionStart).split('\n');where.textContent='Baris '+text.length+' · Kolom '+(text.at(-1).length+1)};
    code.onkeyup=code.onclick=code.oninput=cursor;cursor();
    create(main,'small','Tempel source Pine v5/v6 dengan indicator(). Dukungan bertahap · XAUUSD lokal · waktu UTC · tanpa order atau alert Pine. Gunakan Pratinjau untuk memeriksa API dan input.');
    const help=create(main,'details');create(help,'summary','Bahasa Amy · API v1');
    create(help,'p','Satu perintah per baris. let nama = ekspresi atau input nama = angka. Tersedia open, high, low, close, volume, bar, na dan param. close[1] membaca bar sebelumnya. Operasi + − * /, perbandingan, if(kondisi, a, b), abs(x), atr(n), sma, ema, rsi, highest, lowest (seri, n), crossover(a,b). mtf(H1,high) mengagregasi sampai bar saat ini. Pilih M5, M15, H1 atau H4 yang selaras. plot(x), line(x), hist(x), label(x), band(a,b). Gunakan // untuk catatan. Format lama tetap tersedia.');
    create(help,'pre','input n = 14\nlet nilai = rsi(close, n)\nplot(nilai)\nline(70)\nline(30)');
    let busy=false;
    async function apply(save){
      if(busy||!stillCurrent(token,panelAtStart))return;
      if(blindCurrent())return msg('Pratinjau dan simpan dinonaktifkan saat Blind.');
      const source=code.value,caption=name.value.trim(),v=current();
      if(!caption)return msg('Isi nama indikator.');
      const x=instance('custom',existing?.uid);
      const cursorAtStart=v?.cutoff,viewRevision=v?.revision;
      const valid=()=>stillCurrent(token,panelAtStart)&&!blindCurrent()&&v===current()&&(page!=='Replay'||v?.cutoff===cursorAtStart&&v?.revision===viewRevision);
      busy=true;msg('Memeriksa…');
      try{
        const result=await queuedRun(job(x,v||{rows:[],step:300},source),valid);
        if(!valid())return;
        if(code.value!==source||name.value.trim()!==caption)return msg('Draf berubah. Periksa ulang.');
        if(!save)return msg(['Valid',...(result.warnings||[]),(result.lines.length?result.lines.map(l=>l.name+' '+(l.values.at(-1)?.toFixed(3)??'—')).join(' / '):(result.objects?.length||0)+' objek')].join(' · '));
        const hash=await digest(source);
        if(!valid())return;
        const exact=[...defaults.values()].find(item=>item.sha256===hash);
        if(exact&&(copy||!existing||!isDefault(existing.uid))){
          const t=ensureDefault(exact);t.enabled=t.visible=true;refresh();home();msg('Indikator yang sama sudah ada di katalog.');return;
        }
        const uid=copy||!existing?uuid():existing.uid;
        const entry={name:caption,uid,source,language:result.objects?'pine':1,inputs:result.inputs,panel:result.overlay===false,revision:copy?1:(existing?.revision||0)+1,updatedAt:Date.now(),builtin:!copy&&isDefault(uid)};
        const next=structuredClone(layouts);
        const linked=next[panelAtStart].find(t=>t.script===uid);
        if(linked){linked.enabled=true;linked.visible=true}
        else next[panelAtStart].push({...x,script:uid,panel:entry.panel});
        const adjust=set=>updateLinked(set,uid,existing,entry);
        adjust(next);
        if(!valid())return;
        await persistScriptLayouts(uid,entry,next,adjust);
        scripts.set(uid,entry);
        catalogDuplicateUpdate(uid,entry);
        replaceLayouts(next,uid);
        refresh();
        if(stillCurrent(token,panelAtStart)){home();msg(['Script tersimpan.',...(result.warnings||[])].join(' · '))}
              }catch(e){if(stillCurrent(token,panelAtStart))msg(e.message)}finally{busy=false}
    }
    action(foot,'Kembali',home);action(foot,'Pratinjau',()=>apply(false));action(foot,'Simpan & pakai',()=>apply(true));
  }
  function card(x,settings=false){
    const set=layouts[chosen],row=create(main,'details',null,'ai-card');
    const summary=create(row,'summary',scriptName(x)+' · '+(active(x)?'terpilih':'tidak terpilih'));row.open=settings;
    if(x.id!=='ICT'){
      const state=create(row,'small',describe(current(),x));state.id='indicator-'+x.uid;
    }
    const field=(label,key,type,min,max,step)=>{
      const wrap=create(row,'label',label),el=create(wrap,'input');el.type=type;
      if(type==='checkbox')el.checked=x[key];else el.value=x[key];
      if(min!=null)el.min=min;if(max!=null)el.max=max;if(step)el.step=step;
      el.onchange=()=>{
        if(!el.checkValidity()||!el.value){el.reportValidity();el.value=x[key];return}
        x[key]=type==='checkbox'?el.checked:type==='color'?el.value:el.valueAsNumber;
        refresh();summary.textContent=scriptName(x)+' · '+(active(x)?'terpilih':'tidak terpilih');
      };
    };
    if(!settings)field('Aktifkan','enabled','checkbox');
    if(x.id!=='ICT'){
      if(!settings)field('Terlihat','visible','checkbox');field('Label','label','checkbox');
      const script=getScript(x.script);
      if(script?.language==='pine'){
        field('Timpa warna Pine','override','checkbox');
        for(const input of script.inputs||[])pineInput(row,x,input);
      }else field(catalog[x.id][1],'param','number',1,x.id==='SND'?3:x.id==='AMD'?17:undefined);
      if(x.id==='Order Flow')field('Lebar bin harga','bin','number',.001,undefined,.001);
      field('Warna','color','color');field('Opasitas','alpha','range',5,100);
      if(['RSI','Volume','custom'].includes(x.id)){
        if(x.id!=='RSI')field('Panel bawah','panel','checkbox');
        field('Tinggi panel','height','number',35,300);
      }
      if(!settings)action(row,'Duplikat',()=>{set.push({...x,uid:uuid()});refresh();home()});
      if(!settings)action(row,'Naik',()=>{const i=set.indexOf(x);if(i>0)set.splice(i-1,0,...set.splice(i,1));refresh();home()});
    }else create(row,'p',catalog.ICT[1]);
    if(!settings)action(row,'Lepas',()=>{set.splice(set.indexOf(x),1);refresh();home()});
  }
  function ensureDefault(item){
    let x=inLayout(item.uid);
    if(!x){x={...instance('custom',item.uid),enabled:false,visible:false,panel:!!getScript(item.uid)?.panel};layouts[chosen].push(x)}
    return x;
  }
  async function settings(item){
    reset('Pengaturan indikator');msg('Memuat…');
    const token=dialogRevision,x=ensureDefault(item),fieldPane=chosen;
    const valid=()=>stillCurrent(token,fieldPane);
    try{
      const entry=await loadScript(item.uid);
      if(!valid())return;
      if(!entry.inputs){
        const v=current();
        if(v?.rows?.length&&!blindCurrent()){
          const revision=v.revision;
          try{const result=await queuedRun(job(x,v,entry.source),()=>valid()&&!blindCurrent()&&v===current()&&v.revision===revision);if(valid()&&v===current()&&v.revision===revision)entry.inputs=result.inputs||[]}
          catch(e){if(valid())msg('Parameter belum tersedia · '+e.message)}
        }
      }
      if(!valid())return;
      card(x,true);
      create(main,'p',item.license);
      action(main,'Edit kode',()=>editor(entry));
      if(scripts.has(item.uid))action(main,'Pulihkan kode asli',async()=>{
        if(!confirm('Pulihkan versi bawaan? Perubahan kode buatanmu akan dihapus.'))return;
        try{
          const original=await loadScript(item.uid,true);
          if(!valid())return;
          const v=current(),revision=v?.revision;
          if(!original.inputs&&v?.rows?.length&&!blindCurrent()){
            try{const output=await queuedRun(job({...x,inputs:{}},v,original.source),()=>valid()&&!blindCurrent()&&v===current()&&v.revision===revision);original.inputs=output.inputs||[]}
            catch{}
          }
          if(!valid())return;
          const next=structuredClone(layouts),adjust=config=>updateLinked(config,item.uid,entry,original);
          adjust(next);
          await persistScriptLayouts(item.uid,null,next,adjust);
          scripts.delete(item.uid);replaceLayouts(next,item.uid);
          refresh();if(valid()){home();msg('Kode asli dipulihkan.')}
        }catch(e){if(valid())msg(e.message)}
      });
      action(foot,'Kembali',home);
      if(!notice.textContent.startsWith('Parameter'))msg(storageError);
    }catch(e){if(valid()){msg(e.message);action(foot,'Kembali',home)}}
  }
  function advanced(){
    reset('Script saya & tampilan lama');
    create(main,'h3','Tampilan chart & Mapping');
    let x=layouts[chosen].find(t=>t.id==='ICT');
    if(!x){x=instance('ICT');x.enabled=false;layouts[chosen].push(x)}
    const wrap=create(main,'label','Layer visual Mapping');const el=create(wrap,'input');el.type='checkbox';el.checked=active(x);
    el.onchange=()=>{x.enabled=x.visible=el.checked;refresh()};
    if(layersAction)action(main,'Pengaturan layer chart',()=>{dialog.close();layersAction()});
    create(main,'p','Pilihan indikator lama yang sudah pernah digunakan tetap tersimpan di bawah ini.');
    for(const t of layouts[chosen])if(t.id!=='ICT'&&!isDefault(t.script)&&!scripts.get(t.script)?.catalogDuplicate)card(t);
    create(main,'h3','Script saya');
    action(main,'+ Tulis script',()=>editor());
    for(const sc of scripts.values()){
      if(isDefault(sc.uid))continue;
      const row=create(main,'details',null,'ai-card');create(row,'summary',sc.name+' · v'+sc.revision+(sc.catalogDuplicate?' · salinan audit':''));
      action(row,'+ Pakai',async()=>{
        const token=dialogRevision,panel=chosen;
        const hash=await digest(sc.source).catch(()=>null);
        if(!stillCurrent(token,panel))return;
        const match=[...defaults.values()].find(x=>x.sha256===hash);
        if(match){const t=ensureDefault(match);t.enabled=t.visible=true}
        else if(!layouts[chosen].some(t=>t.script===sc.uid&&active(t)))layouts[chosen].push({...instance('custom',sc.uid),panel:!!sc.panel});
        refresh();advanced()
      });
      action(row,'Edit',()=>editor(sc));action(row,'Salin',()=>editor(sc,true));
      action(row,'Hapus',async()=>{
        if(!confirm('Hapus script dan lepaskan dari susunan tersimpan Live dan Replay?'))return;
        try{
          await new Promise((resolve,reject)=>{
            const tx=db.transaction('records','readwrite'),store=tx.objectStore('records');
            for(const key of ['Live','Replay']){
              const read=store.get(key);
              read.onsuccess=()=>{
                if(!read.result)return;
                const config=read.result;for(const k of panes)if(config[k])config[k]=config[k].filter(x=>x.script!==sc.uid);
                store.put(config,key);
              };
            }
            store.delete('script/'+sc.uid);tx.oncomplete=resolve;tx.onabort=()=>reject(Error('Penghapusan gagal.'));
          });
          for(const k of panes)layouts[k]=layouts[k].filter(x=>x.script!==sc.uid);
          scripts.delete(sc.uid);refresh();advanced();
        }catch(e){msg(e.message)}
      });
    }
    action(foot,'Kembali',home);
  }
  function home(){
    reset('Indikator');
    if(page==='Replay'){
      const paneList=create(main,'div',null,'ai-panes');
      for(const k of panes){const b=action(paneList,k,()=>{chosen=k;home()});b.setAttribute('aria-pressed',String(chosen===k))}
    }
    const search=create(main,'input');search.placeholder='Cari indikator';search.value=searchText;
    const filterBar=create(main,'div',null,'ai-filters');
    const all=action(filterBar,'Semua',()=>{onlySelected=false;drawList()});
    const selected=action(filterBar,'Terpilih',()=>{onlySelected=true;drawList()});
    const sel=create(filterBar,'select');sel.setAttribute('aria-label','Kategori');
    create(sel,'option','Semua kategori').value='';
    for(const c of [...new Set([...defaults.values()].map(x=>x.category))])create(sel,'option',c).value=c;
    sel.value=categoryFilter;sel.onchange=()=>{categoryFilter=sel.value;drawList()};
    const oscillator=create(main,'div',null,'ai-oscillator');
    const list=create(main,'div',null,'ai-checklist');
    function drawList(){
      list.replaceChildren();
      all.setAttribute('aria-pressed',String(!onlySelected));selected.setAttribute('aria-pressed',String(onlySelected));
      const rsi=layouts[chosen].find(t=>t.id==='RSI');
      selected.textContent='Terpilih ('+layouts[chosen].filter(t=>(isDefault(t.script)||t.id==='RSI')&&active(t)).length+')';
      oscillator.replaceChildren();
      oscillator.hidden=!!categoryFilter||onlySelected&&!rsi?.enabled||!'rsi relative strength index'.includes(searchText.toLowerCase().trim());
      if(!oscillator.hidden){
        const row=create(oscillator,'div',null,'ai-choice');
        const toggle=action(row,(rsi&&active(rsi)?'✓ ':'+ ')+'RSI · Panel bawah',()=>{
          const x=rsi||instance('RSI');
          if(!rsi){x.height=132;x.color='#9170df';layouts[chosen].push(x)}
          x.panel=true;
          x.enabled=x.visible=!(rsi&&active(rsi));
          refresh();drawList();
        });
        toggle.setAttribute('aria-pressed',String(!!rsi&&active(rsi)));
        if(rsi?.enabled)action(row,'Atur',()=>{reset('Pengaturan RSI');card(rsi,true);action(foot,'Kembali',home)});
      }
      let group='';
      for(const item of [...defaults.values()].sort((a,b)=>a.category.localeCompare(b.category)||a.name.localeCompare(b.name))){
        const x=inLayout(item.uid);const checked=!!x&&active(x);
        const sc=getScript(item.uid);
        if(onlySelected&&!checked||categoryFilter&&item.category!==categoryFilter||!((item.name+' '+sc.name+' '+item.category).toLowerCase().includes(searchText.toLowerCase())))continue;
        if(group!==item.category){group=item.category;create(list,'h3',group)}
        const row=create(list,'div',null,'ai-choice');
        const check=create(row,'label',null,'ai-check');const input=create(check,'input');input.type='checkbox';input.checked=checked;
        input.setAttribute('aria-label',sc.name);const words=create(check,'span');
        create(words,'strong',sc.name);
        if(scripts.has(item.uid))create(words,'small','Versi edit');
        else if(item.note)create(words,'small',item.note);
        if(x&&checked){const st=create(words,'small',describe(current(),x));st.id='indicator-'+x.uid}
        input.onchange=()=>{const t=ensureDefault(item);t.enabled=t.visible=input.checked;refresh();drawList()};
        const gear=action(row,'⚙',()=>settings(item));gear.setAttribute('aria-label','Pengaturan '+sc.name);
      }
      if(oscillator.hidden&&!list.children.length)create(list,'p',catalogError||'Tidak ada indikator yang cocok.');
    }
    search.oninput=()=>{searchText=search.value;drawList()};drawList();
    if(catalogError)action(main,'Coba muat katalog',async()=>{try{await loadCatalog();home()}catch(e){msg(e.message)}});
    action(main,'Script saya · editor & tampilan lama',advanced);
    if(layersAction)action(main,'Layer chart & Mapping',()=>{dialog.close();layersAction()});
    action(foot,'Coba ulang',()=>{refresh(true);home()});
  }
  async function open(onLayers=null){
    layersAction=typeof onLayers==='function'?onLayers:null;
    await local;
    try{await loadCatalog()}catch{}
    if(!dialog.isConnected)document.body.append(dialog);
    searchText='';onlySelected=false;categoryFilter='';
    home();if(!dialog.open)dialog.showModal();
  }
  function button(parent){
    const b=action(parent,'ƒx Indikator',()=>open());
    b.className='amy-indicator-open';parent.prepend(b);
  }
  function defer(c){
    const v=views.get(c);
    if(v&&(c.drawingTimeBoundary<v.cutoff||c.indicatorSource!==v.sourceId||
        c.options.timeframeSeconds!==v.step||blind(c)||c.cutMode?.active))update(c,[]);
  }
  root.AmyIndicators={button,open,update,tick,paint,ict,defer,dispose(c){
    const v=views.get(c);if(v){invalidate(v);clearTimeout(v.pending);cancelAnimationFrame(v.raf);v.legend.remove();v.canvas.remove();views.delete(c)}
  }};
})(window);
