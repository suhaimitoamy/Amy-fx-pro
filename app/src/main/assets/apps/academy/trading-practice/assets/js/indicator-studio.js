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
  const views=new Map(),scripts=new Map();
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
        if(!row){refresh();resolve();return}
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
  function secureWorker(){
    let worker;
    const finish=data=>{worker?.terminate();parent.postMessage(data,'*')};
    onmessage=e=>{
      if(e.source!==parent)return;
      if(!worker){
        const url=URL.createObjectURL(new Blob([e.data.engine],{type:'text/javascript'}));
        worker=new Worker(url);URL.revokeObjectURL(url);
        worker.onerror=()=>finish({error:'Worker tidak tersedia.'});
        worker.onmessage=event=>finish(event.data);
        worker.postMessage(e.data.job);
      }
    };
  }
  function workerMain(){
    onmessage=e=>{
      try{postMessage({out:globalThis.AmyIndicatorEngine.calculate(e.data)})}
      catch(err){postMessage({error:String(err.message).slice(0,220)})}
    };
  }
  function engine(){
    if(!sourcePromise)sourcePromise=fetch(file,{credentials:'omit',redirect:'error'}).then(r=>{
      if(!r.ok)throw Error('Mesin indikator belum tersedia.');
      return r.text();
    }).then(code=>code+'\n;('+workerMain.toString()+')();').catch(e=>{sourcePromise=null;throw e});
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
  async function run(job){
    if(job.id==='custom'&&root.Android&&!root.Android.hasSandboxedIndicators?.())
      throw Error('Sandbox multiproses WebView diperlukan.');
    if(job.source.length*2>1048576)throw Error('Memori teks melebihi 1 MiB.');
    const code=await engine();
    return new Promise((resolve,reject)=>{
      const frame=document.createElement('iframe');
      frame.hidden=true;frame.setAttribute('sandbox','allow-scripts');
      const done=(error,out)=>{
        clearTimeout(timeout);root.removeEventListener('message',receive);frame.remove();
        if(error)reject(Error(error));else resolve(out);
      };
      const timeout=setTimeout(()=>done('Waktu komputasi habis. Coba lagi.'),2200);
      function receive(e){
        if(e.source!==frame.contentWindow||e.origin!=='null')return;
        try{
          if(e.data.error)done(String(e.data.error));
          else done(null,validate(e.data.out,job.bars.length));
        }catch(error){done(error.message)}
      }
      root.addEventListener('message',receive);
      frame.onload=()=>frame.contentWindow.postMessage({engine:code,job},'*');
      frame.srcdoc='<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; worker-src blob:; connect-src \'none\'"><script>('+secureWorker.toString()+')();<\/script>';
      document.body.append(frame);
    });
  }

  const jobs=new Map();
  let running=0;
  function drain(){
    while(running<2&&jobs.size){
      const [key,task]=jobs.entries().next().value;
      jobs.delete(key);running++;
      task().finally(()=>{running--;drain()});
    }
  }
  function job(x,v,source){
    const base=x.id==='custom'&&v.rows.length?Math.floor(v.rows[0].time/86400)*86400:0;
    const bars=base?v.rows.map(row=>({...row,time:row.time-base})):v.rows;
    return {id:x.id,param:x.param,bin:x.bin,step:v.step,bars,source:source??scripts.get(x.script)?.source??''};
  }
  function update(c,rows=c?.candles){
    if(!c||!['chart','chartSecondary','labChart3','labChart4'].includes(c.container.id))return;
    if(page==='Replay' && pane(c)==='Utama'){
      for(const [other,view] of views)if(other!==c && other.drawingTimeBoundary!==c.drawingTimeBoundary){
        view.revision++;view.rows=[];view.outputs.clear();view.canvas.hidden=true;
      }
    }
    let v=views.get(c);
    if(!v){
      const canvas=document.createElement('canvas');
      canvas.className='amy-indicator-canvas';
      c.container.insertBefore(canvas,c.overlay);
      v={canvas,outputs:new Map(),revision:0};
      views.set(c,v);
    }
    v.raw=rows;v.step=c.options.timeframeSeconds;
    v.revision++;
    const ticket=v.revision;
    v.outputs.clear();paint(c);
    const list=layouts[pane(c)].filter(x=>active(x)&&x.id!=='ICT');
    if(c.cutMode?.active||!rows?.length){v.rows=[];return}
    const cutoff=page==='Live'?Infinity:c.drawingTimeBoundary;
    const primary=[...views.keys()].find(view=>pane(view)==='Utama');
    if(cutoff==null||page==='Replay'&&primary&&primary.drawingTimeBoundary!==cutoff){v.rows=[];return}
    // Only chart-visible prices are passed. The interpreter has no timestamp primitive.
    v.rows=rows.filter(x=>(x.lastSourceTime??x.time)<=cutoff).slice(-4096)
      .map(({time,open,high,low,close,volume})=>({time,open,high,low,close,volume:Number.isFinite(volume)?volume:null}));
    if(!v.rows.length)return;
    for(const x of list){
      jobs.set(x.uid,async()=>{
        if(ticket!==v.revision||!c.container.isConnected||!c.container.getClientRects().length)return;
        let result;
        try{result=await run(job(x,v))}
        catch(e){result={error:e.message}}
        if(ticket!==v.revision)return;
        v.outputs.set(x.uid,result);paint(c);
        const status=document.getElementById('indicator-'+x.uid);
        if(status)status.textContent=describe(result);
      });
    }
    drain();
  }
  function paint(c){
    const v=views.get(c);
    if(!v||v.raf)return;
    v.raf=requestAnimationFrame(()=>{
      v.raf=null;
      if(!v.outputs.size){v.canvas.hidden=true;return}
      v.canvas.hidden=false;
      const w=c.plotWidth(),h=c.plotHeight(),dpr=Math.min(2,devicePixelRatio||1);
      if(!w||!h)return;
      const ctx=v.canvas.getContext('2d');
      v.canvas.width=w*dpr;v.canvas.height=h*dpr;
      v.canvas.style.width=w+'px';v.canvas.style.height=h+'px';
      ctx.scale(dpr,dpr);ctx.font='10px system-ui';
      const x=i=>c.timeToX(v.rows[i].time),price=a=>c.series.priceToCoordinate(a);
      let bottom=h,top=12;
      const list=layouts[pane(c)].filter(t=>v.outputs.has(t.uid));
      const scale=Math.min(1,h*.56/Math.max(1,list.reduce((s,t)=>s+(t.panel?t.height:0),0)));
      for(const t of list.sort((a,b)=>Number(a.panel)-Number(b.panel))){
        const o=v.outputs.get(t.uid);
        if(o.error){ctx.fillStyle='#ffb49c';ctx.fillText(t.id+' · '+o.error,6,top,w-12);top+=13;continue}
        ctx.save();
        let y=price;
        const hist=o.lines.some(l=>l.kind==='hist');
        if(t.panel){
          const height=t.height*scale;
          const a=bottom-height;
          ctx.fillStyle='rgba(12,23,40,.87)';ctx.fillRect(0,a,w,height);
          let min=hist?0:Infinity,max=-Infinity;
          for(const l of o.lines)for(const values of [l.values,l.other||[]])for(const n of values){
            if(Number.isFinite(n)){min=Math.min(min,n);max=Math.max(max,n)}
          }
          if(t.id==='RSI'){min=0;max=100}
          y=n=>bottom-3-(n-min)/Math.max(.00001,max-min)*(height-9);
          ctx.strokeStyle='#77889b';
          if(t.id==='RSI')for(const r of [30,70])ctx.strokeRect(0,y(r),w,.35);
          if(t.label){ctx.fillStyle=t.color;ctx.fillText(o.note||scripts.get(t.script)?.name||t.id,5,a+11,w-10)}
        }
        ctx.globalAlpha=t.alpha/100;ctx.fillStyle=ctx.strokeStyle=t.color;
        if(t.label&&!t.panel){ctx.fillText(o.note||scripts.get(t.script)?.name||t.id,6,top,w-12);top+=13}
        const pos=new Map();
        const px=i=>{if(!pos.has(i))pos.set(i,x(i));return pos.get(i)};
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
        for(const l of o.lines){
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
  function refresh(){
    document.documentElement.classList.toggle('amy-ict-off',!ict());
    for(const [c,v] of views){
      c.setIctLevels(c.lastIctLevels);c.refreshIct?.();c.renderDrawings();update(c,v.raw);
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
  action(head,'Tutup',()=>dialog.close());
  const foot=create(dialog,'footer'),notice=create(foot,'output');
  const msg=t=>notice.textContent=t;
  const current=()=>[...views].find(([c])=>pane(c)===chosen)?.[1];
  const describe=r=>r?.error||r?.note||(r?.lines?.length||r?.zones?.length?'Aktif':'Menunggu data atau pola');
  function reset(label){
    main.replaceChildren();title.textContent=label+' · '+page+' / '+chosen;
    foot.replaceChildren(notice);msg(storageError);main.scrollTop=0;
  }
  function editor(existing,copy=false){
    reset('Editor');
    const name=create(main,'input');name.placeholder='Nama indikator';name.value=(existing?.name||'Momentum')+(copy?' · salinan':'');
    const code=create(main,'textarea');
    code.wrap='off';code.spellcheck=false;code.autocomplete='off';
    code.value=existing?.source??'let cepat = ema(close, param)\nplot(cepat)';
    const where=create(main,'small');
    const cursor=()=>{const text=code.value.slice(0,code.selectionStart).split('\n');where.textContent='Baris '+text.length+' · Kolom '+(text.at(-1).length+1)};
    code.onkeyup=code.onclick=code.oninput=cursor;cursor();
    const help=create(main,'details');create(help,'summary','Bahasa Amy · API v1');
    create(help,'p','Satu perintah per baris. let nama = ekspresi atau input nama = angka. Tersedia open, high, low, close, volume, bar, na dan param. close[1] membaca bar sebelumnya. Operasi + − * /, perbandingan, if(kondisi, a, b), abs(x), atr(n), sma, ema, rsi, highest, lowest (seri, n), crossover(a,b). mtf(H1,high) mengagregasi sampai bar saat ini. Pilih M5, M15, H1 atau H4 yang selaras. plot(x), line(x), hist(x), label(x), band(a,b). Gunakan // untuk catatan. Tidak menjalankan JavaScript atau Pine.');
    create(help,'pre','input n = 14\nlet nilai = rsi(close, n)\nplot(nilai)\nline(70)\nline(30)');
    let busy=false;
    async function apply(save){
      if(busy)return;
      const source=code.value,caption=name.value.trim(),v=current();
      if(!caption)return msg('Isi nama indikator.');
      const x=instance('custom',existing?.uid);
      busy=true;msg('Memeriksa…');
      try{
        const result=await run(job(x,{rows:v?.rows?.length?v.rows:[],step:v?.step||300},source));
        if(code.value!==source||name.value.trim()!==caption)return msg('Draf berubah. Periksa ulang.');
        if(!save)return msg('Valid · '+result.lines.map(l=>l.name+' '+(l.values.at(-1)?.toFixed(3)??'—')).join(' / '));
        const uid=copy||!existing?uuid():existing.uid;
        const entry={name:caption,uid,source,language:1,revision:copy?1:(existing?.revision||0)+1,updatedAt:Date.now()};
        await persist('script/'+uid,entry);
        scripts.set(uid,entry);
        if(!layouts[chosen].some(t=>t.script===uid))layouts[chosen].push({...x,script:uid});
        refresh();home();msg('Script tersimpan. Simpan default untuk memuat susunan ini saat dibuka ulang.');
      }catch(e){msg(e.message)}finally{busy=false}
    }
    action(foot,'Kembali',home);action(foot,'Pratinjau',()=>apply(false));action(foot,'Simpan & pakai',()=>apply(true));
  }
  function card(x){
    const set=layouts[chosen],row=create(main,'details',null,'ai-card');
    const summary=create(row,'summary',(scripts.get(x.script)?.name||x.id)+' · '+(active(x)?'aktif':'nonaktif'));
    if(x.id!=='ICT'){
      const state=create(row,'small',describe(current()?.outputs.get(x.uid)));state.id='indicator-'+x.uid;
    }
    const field=(label,key,type,min,max,step)=>{
      const wrap=create(row,'label',label),el=create(wrap,'input');el.type=type;
      if(type==='checkbox')el.checked=x[key];else el.value=x[key];
      if(min!=null)el.min=min;if(max!=null)el.max=max;if(step)el.step=step;
      el.onchange=()=>{
        if(!el.checkValidity()||!el.value){el.reportValidity();el.value=x[key];return}
        x[key]=type==='checkbox'?el.checked:type==='color'?el.value:el.valueAsNumber;
        refresh();summary.textContent=(scripts.get(x.script)?.name||x.id)+' · '+(active(x)?'aktif':'nonaktif');
      };
    };
    field('Aktifkan','enabled','checkbox');
    if(x.id!=='ICT'){
      field('Terlihat','visible','checkbox');field('Label','label','checkbox');
      field(catalog[x.id][1],'param','number',1,x.id==='SND'?3:x.id==='AMD'?17:undefined);
      if(x.id==='Order Flow')field('Lebar bin harga','bin','number',.001,undefined,.001);
      field('Warna','color','color');field('Opasitas','alpha','range',5,100);
      if(['RSI','Volume','custom'].includes(x.id)){
        field('Panel bawah','panel','checkbox');field('Tinggi panel','height','number',35,300);
      }
      action(row,'Duplikat',()=>{set.push({...x,uid:uuid()});refresh();home()});
      action(row,'Naik',()=>{const i=set.indexOf(x);if(i>0)set.splice(i-1,0,...set.splice(i,1));refresh();home()});
    }else create(row,'p',catalog.ICT[1]);
    action(row,'Lepas',()=>{set.splice(set.indexOf(x),1);refresh();home()});
  }
  function home(){
    reset('Indikator');
    if(page==='Replay'){
      for(const k of panes)action(main,k,()=>{chosen=k;home()});
      action(main,chosen==='Utama'?'Salin dari Split':'Salin dari Utama',()=>{
        layouts[chosen]=layouts[chosen==='Utama'?'Split':'Utama'].map(t=>({...t,uid:uuid()}));refresh();home();
      });
    }
    create(main,'h3','Susunan aktif');
    for(const x of layouts[chosen])card(x);
    create(main,'h3','Bawaan');
    const search=create(main,'input');search.placeholder='Cari indikator';
    const list=create(main,'div',null,'ai-list');
    for(const id in catalog)if(id!=='custom')action(list,'+ '+id,()=>{
      const existing=layouts[chosen].find(t=>t.id===id);
      if(existing)existing.enabled=existing.visible=true;
      else layouts[chosen].push(instance(id));
      refresh();home();
    });
    search.oninput=()=>{for(const b of list.children)b.hidden=!b.textContent.toLowerCase().includes(search.value.toLowerCase())};
    create(main,'p','Overlay memakai hingga 4.096 bar yang sudah terlihat. Wave dan pola adalah kandidat. Volume mengikuti ketersediaan feed. Profil merupakan estimasi OHLC atau TPO, tanpa order book.');
    create(main,'h3','Script saya');
    action(main,'+ Tulis script',()=>editor());
    for(const s of scripts.values()){
      const row=create(main,'details',null,'ai-card');create(row,'summary',s.name+' · v'+s.revision);
      action(row,'+ Pakai',()=>{layouts[chosen].push(instance('custom',s.uid));refresh();home()});
      action(row,'Edit',()=>editor(s));action(row,'Salin',()=>editor(s,true));
      action(row,'Hapus',async()=>{
        if(!confirm('Hapus script dan lepaskan dari susunan tersimpan Live dan Replay?'))return;
        try{
          await new Promise((resolve,reject)=>{
            const tx=db.transaction('records','readwrite'),store=tx.objectStore('records');
            for(const key of ['Live','Replay']){
              const read=store.get(key);
              read.onsuccess=()=>{
                if(!read.result)return;
                const config=read.result;for(const k of panes)if(config[k])config[k]=config[k].filter(x=>x.script!==s.uid);
                store.put(config,key);
              };
            }
            store.delete('script/'+s.uid);tx.oncomplete=resolve;tx.onabort=()=>reject(Error('Penghapusan gagal.'));
          });
          for(const k of panes)layouts[k]=layouts[k].filter(x=>x.script!==s.uid);
          scripts.delete(s.uid);refresh();home();
        }catch(e){msg(e.message)}
      });
    }
    action(foot,'Coba ulang',()=>{refresh();home()});
    action(foot,'Simpan default',async()=>{
      try{await persist(page,layouts);msg('Default '+page+' tersimpan.')}
      catch(e){msg(e.message)}
    });
  }
  function button(parent){
    const b=action(parent,'ƒx  Koleksi & editor',async()=>{
      await local;if(!dialog.isConnected)document.body.append(dialog);
      home();dialog.showModal();
    });
    b.className='amy-indicator-open';parent.prepend(b);
  }
  root.AmyIndicators={button,update,paint,ict,dispose(c){
    const v=views.get(c);if(v){v.revision++;cancelAnimationFrame(v.raf);v.canvas.remove();views.delete(c)}
  }};
})(window);
