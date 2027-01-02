// Optional local browser regression. Build the PWA first and provide Playwright externally.
// All provider traffic is fulfilled from the bundled sample or blocked.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const android=process.env.AMY_ANDROID_ASSETS==='1';
const root=path.resolve(android?'app/src/main':process.env.AMY_PWA_ROOT || 'build/pwa'),folder=root+'/assets/apps/academy/trading-practice/assets/';
const cat=require(folder+'js/indicator-catalog.json').indicators,raw=require(folder+'data/xauusd-m1-sample.json').candles;
const base=android?'https://appassets.androidplatform.net':'http://localhost:8123';
const home=base+(android?'/assets':'')+'/index.html';
async function run(browser,mode){
  const live=mode.startsWith('live');
  const p=await browser.newPage({isMobile:true,hasTouch:true,deviceScaleFactor:2,viewport:{width:390,height:844}});
  p.setDefaultTimeout(15000);
  const lwc=mode.endsWith('-lwc')?require('./verify-lwc-mobile.cjs'):null;
  if(lwc)await p.addInitScript(lwc.observe);
  // Asset and route preflight only. This does not emulate WebView isolation or APK signing.
  if(android)await p.addInitScript(()=>{window.Android={hasSandboxedIndicators:()=>true}});
  const errors=[];
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  let loads=0;
  await p.route('**/*',async r=>{
    const u=new URL(r.request().url());
    if(u.origin===base){
      const file=path.resolve(root,'.'+decodeURIComponent(u.pathname));
      if(file.startsWith(root+'/')&&fs.existsSync(file)&&fs.statSync(file).isFile()){
        if(file.endsWith('.pine'))loads++;
        return r.fulfill({path:file});
      }
    }
    if(u.pathname.endsWith('/XAUUSD/ohlc')){
      const interval=u.searchParams.get('interval');
      if(mode==='live-missing'&&['1m','5m'].includes(interval))return r.abort();
      const step=parseInt(interval)*({m:60,h:3600,d:86400}[interval.slice(-1)]),bars=[];
      for(const [tm,open,high,low,close] of raw){
        const openTime=new Date(Math.floor(tm/step)*step*1000).toISOString(),b=bars.at(-1);
        if(b?.openTime===openTime){b.close=close;b.high=Math.max(b.high,high);b.low=Math.min(b.low,low)}
        else bars.push({openTime,open,high,low,close,isOpen:false});
      }
      return r.fulfill({json:{symbol:'XAUUSD',interval,bars:bars.slice(-Number(u.searchParams.get('limit')))},headers:{'access-control-allow-origin':'*'}});
    }
    return r.abort();
  });
  await p.addInitScript(()=>{
    function intercept(e){
      const state=window.race;
      if(!state||e.origin!=='null'||!e.data?.out?.objects?.length)return;
      e.stopImmediatePropagation();
      window.removeEventListener('message',intercept,true);
      state.future=e.data.out.objects.length;
      state.release=()=>window.dispatchEvent(new MessageEvent('message',{
        data:e.data,origin:e.origin,source:e.source
      }));
    }
    window.addEventListener('message',intercept,true);
    window.results=[];window.blanks=0;
    window.addEventListener('message',e=>{
      if(e.origin!=='null')return;
      const o=e.data.out;
      results.push([o?.note||e.data.error||e.data.fatal,o?.lines?.length,o?.objects?.length,o?.warnings]);
    });
    new MutationObserver(rows=>{
      for(const r of rows)if(r.target.className==='amy-indicator-canvas'&&r.target.hidden)window.blanks++;
    }).observe(document,{subtree:true,attributeFilter:['hidden']});
  });
  const wait=t=>p.waitForTimeout(t),click=q=>p.locator(q).first().click(),btn=x=>click('[data-r="'+x+'"]:visible');
  const check=i=>click('.ai-check input[aria-label="'+cat[i].name+'"]');
  const open=async()=>{
    if(live)await click('#btn-chart-layers');else {await btn('analysis');await btn('indicators')}
    await p.waitForSelector('.amy-indicators[open] .ai-check');
  };
  async function dismiss(){if(await p.locator('.rs-shade:visible').count())await btn('close')}
  async function close(){await click('.amy-indicators header button');await dismiss()}
  async function setMode(x){await click('.rs-header [data-r="replay"]');await btn(x);await dismiss()}
  async function selectTf(tf){
    if(live){await click('#lv-tf');await click('[data-gold-tf="'+tf+'"]:visible')}
    else {await btn('tf');await click('#tfSegBar [data-tf="'+tf+'"]')}
    await wait(450);
  }
  const legend='#chart .amy-indicator-legend',canvas='#chart .amy-indicator-canvas';
  async function stats(tag){
    const data=await p.evaluate(()=>{
      const el=document.querySelector('#chart .amy-indicator-canvas');
      const labels=[...document.querySelectorAll('.amy-indicator-legend')].map(x=>{
        const r=x.getBoundingClientRect();
        return [x.parentElement.id,x.innerText,getComputedStyle(x).visibility,Math.round(r.width),Math.round(r.height)];
      });
      const pixels=el.hidden?[]:el.getContext('2d').getImageData(0,0,el.width,el.height).data;
      let ink=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i])ink++;
      return {labels,hidden:el.hidden,ink,blanks,count:results.length,errors:results.filter(x=>x[1]==null).map(x=>x[0]),last:results.at(-1)?.slice(0,3)};
    });
    console.log(mode,tag,loads,JSON.stringify(data));return data;
  }
  async function ready(){
    await p.waitForSelector(legend+' .ai-ok');
    await p.waitForSelector(canvas+':visible');
    await wait(150);
  }
  async function seek(key){
    await click('.rs-header [data-r="replay"]');
    await p.locator('#replayScrubber').press(key);
    await wait(300);await dismiss();
  }
  try{
    if(live)await p.clock.setFixedTime(new Date('2025-01-06T21:01:00Z'));
    await p.goto(home);await wait(900);
    if(await p.getByText('Nanti',{exact:true}).count())await p.getByText('Nanti',{exact:true}).first().click();
    if(live)await click('[data-target="chart"]');else await p.getByText('Backtest',{exact:true}).first().click();
    await p.waitForSelector('#chart');await wait(1300);
    if(mode==='guided-lwc'){
      await click('.rs-nav [data-r="more"]');
      await click('a[href="guided-practice.html"]:visible');
      await p.waitForSelector('#exerciseCategory');
    }
    if(android){
      assert.ok(p.url().startsWith(base+'/assets/apps/'));
      assert.equal(await p.evaluate(()=>!!window.AmyPlatform?.isPWA),false);
    }
    if(lwc)await lwc.verify({mode,p,click,btn,open,check,close,selectTf,stats,ready,dismiss,wait,cat,raw,home,setMode});
    if(mode==='race'){
      // Hold the real iframe response at the page boundary. The original worker,
      // runtime, chart controls and IndexedDB remain in use.
      await seek('End');
      assert.match(await p.locator('#replayBarCounter').textContent(),/^Bar 288 \/ 288/);
      await p.evaluate(()=>{
        window.race={violations:[],phase:'future'};
        const state=window.race;
        const legend=document.querySelector('#chart .amy-indicator-legend');
        const canvas=document.querySelector('#chart .amy-indicator-canvas');
        function inspect(){
          if(state.phase==='future')return;
          if(legend.querySelector('.ai-ok,.ai-error'))state.violations.push('wrong status');
          if(state.phase==='blind'&&(!canvas.hidden||!legend.textContent.includes('Blind')||
              legend.querySelector('button,.ai-name')))state.violations.push('blind leak');
        }
        new MutationObserver(inspect).observe(document.querySelector('#chart'),{
          childList:true,attributes:true,subtree:true,characterData:true
        });
        for(const method of ['fillText','stroke','fillRect','strokeRect']){
          const draw=CanvasRenderingContext2D.prototype[method];
          CanvasRenderingContext2D.prototype[method]=function(...args){
            if(this.canvas===canvas&&state.phase!=='future')state.violations.push(method);
            return draw.apply(this,args);
          };
        }
      });
      await open();await check(3);await close();
      await p.waitForFunction(()=>window.race.future>0);
      assert.equal(await p.evaluate(()=>race.future),7);
      await p.evaluate(()=>{race.phase='rewound'});
      await seek('Home');
      await setMode('blind');
      await p.evaluate(()=>{race.phase='blind'});
      const b=await stats('held in Blind');
      assert.ok(b.hidden);assert.match(b.labels[0][1],/^1 indikator disembunyikan · Blind$/);
      assert.equal(await p.locator(legend+' button').count(),0);
      assert.equal(await p.locator('.ai-check input:checked').count(),1);
      await p.evaluate(()=>{race.phase='manual'});
      await setMode('manual');
      assert.equal(await p.locator('#replayScrubber').inputValue(),'0');
      assert.match(await p.locator('#replayBarCounter').textContent(),/^Bar 1 \/ 288/);
      assert.equal(await p.evaluate(()=>results.length),0,'old result still held');
      await p.evaluate(()=>race.release());
      await p.waitForFunction(()=>results.length>=2&&document.querySelector('#chart .ai-name')?.textContent.includes('Menunggu pola'));
      await wait(250);
      const end=await stats('after delayed worker');
      assert.deepEqual(await p.evaluate(()=>race.violations),[]);
      assert.equal(end.ink,0);assert.equal(end.last[2],0);
      assert.deepEqual(await p.evaluate(()=>results.map(r=>r[2])),[7,0]);
      await p.reload();await wait(1100);await open();
      assert.ok(await p.locator('.ai-check input[aria-label="Amy-Selective-Swing-Signals-V4"]').isChecked());
      await close();
    }
    if(mode==='live-missing'){
      await open();await check(41);await check(0);await close();await ready();
      await p.waitForSelector(legend+' .ai-error');
      const s=await stats('no M5');
      assert.match(s.labels[0][1],/Perlu M5/);assert.ok(s.ink>0);
    }
    if(mode==='blind'){
      await setMode('blind');await open();await check(60);await close();
      await p.reload();await wait(1200);await open();
      assert.ok(await p.locator('.ai-check input[aria-label="Amy-SMC-D"]').isChecked());
      await close();const b=await stats('reload');
      assert.equal(loads,0);assert.equal(b.hidden,true);assert.match(b.labels[0][1],/Blind/);assert.doesNotMatch(b.labels[0][1],/SMC/);
      await setMode('manual');await ready();assert.ok((await stats('manual')).ink>0);
      const box=await p.locator(legend).boundingBox(),plot=await p.locator(canvas).boundingBox();
      assert.ok(box.x>=plot.x&&box.x+box.width<=plot.x+plot.width);
      assert.equal(await p.locator(legend+' .ai-name').evaluate(el=>getComputedStyle(el).pointerEvents),'none');
      await click(legend+' button');assert.match(await p.locator('.amy-indicators section').innerText(),/Amy-SMC-D/);await close();
    }
    if(mode==='live'||mode==='replay'){
      await open();for(const i of [60,59,61,35,36,37,41,50])await check(i);
      await p.waitForFunction(()=>document.querySelectorAll('.ai-check input:checked').length===8&&
        [...document.querySelectorAll('.ai-check input:checked')].every(el=>el.parentElement.textContent.includes('Aktif')),null,{timeout:25000});
      await close();await ready();
      const before=await stats('M15');assert.deepEqual(before.errors,[]);assert.ok(before.ink>0);
      await click(legend+' button');assert.equal(await p.locator('.amy-indicators .ai-summary').count(),8);await close();
      await selectTf('M5');await ready();
      if(!live){await btn('speed');await p.getByText('10×',{exact:true}).filter({visible:true}).first().click()}
      await p.evaluate(()=>window.blanks=0);
      if(live){
        await p.evaluate(async()=>{
          for(let i=0;i<40;i++){
            window.dispatchEvent(new CustomEvent('amyfx:live-price-display',{detail:{price:2638.86+i*.01,capturedAt:Date.now()}}));
            await new Promise(r=>setTimeout(r,110));
          }
        });
      }else{await click('#playToggle');await wait(2700);await click('#playToggle')}
      const after=await stats('motion');assert.equal(after.blanks,0);assert.ok(after.ink>0);
      if(!live){await seek('Home');await wait(1000);const rewind=await stats('rewind');assert.ok(rewind.blanks>0)}
    }
    if(mode==='split'){
      await btn('analysis');await btn('layout');await btn('layout4');await wait(600);
      await open();
      for(const [i,name] of ['Utama','Split','Pane 3','Pane 4'].entries()){
        await p.locator('.ai-panes button').getByText(name,{exact:true}).click();await check([60,0,5,3][i]);
      }
      await close();await p.waitForFunction(()=>document.querySelectorAll('.amy-indicator-canvas:not([hidden])').length===4);const s=await stats('four');
      assert.equal(s.labels.length,4);
      assert.equal(await p.locator('.amy-indicator-legend:visible').count(),4);
      await setMode('blind');await wait(300);const hidden=await stats('blind');
      assert.equal(await p.locator('.amy-indicator-canvas:visible').count(),0);
      assert.ok(hidden.labels.every(a=>a[1].includes('Blind')));
      await setMode('manual');await p.waitForFunction(()=>document.querySelectorAll('.amy-indicator-canvas:not([hidden])').length===4);await stats('reset');
      assert.equal(await p.locator('.amy-indicator-canvas:visible').count(),4);
    }
    if(mode==='limit'){
      await selectTf('M1');await seek('End');await open();await check(60);await check(0);
      await p.waitForFunction(()=>document.querySelector('.amy-indicators section').textContent.includes('Batas komputasi Pine'),null,{timeout:15000});
      await close();await ready();const s=await stats('M1 cap');assert.ok(s.ink>0);
      assert.ok(s.labels[0][1].includes('Batas hitung'));
      await seek('Home');await wait(1300);const back=await stats('reset');assert.ok(!back.labels[0][1].includes('Batas hitung'));
    }
    if(mode==='empty'){
      await seek('Home');await open();await check(3);await close();await wait(750);
      const s=await stats('start');assert.equal(s.ink,0);assert.ok(s.labels[0][1].includes('Menunggu pola'));
      await seek('End');await ready();const end=await stats('end');assert.ok(end.ink>0);
    }

    if(mode==='catalog'||mode==='live-catalog'){
      await open();
      await p.evaluate(()=>{for(let i=0;i<66;i++)document.querySelectorAll('.ai-check input')[i].click()});
      await p.waitForFunction(()=>[...document.querySelectorAll('.ai-check input:checked')].every(el=>
        !/Menghitung|Memperbarui|Menunggu data/.test(el.parentElement.innerText)),null,{timeout:80000});
      await close();await wait(250);
      const s=await stats('all');assert.equal(loads,66);assert.ok(s.count>=66);assert.deepEqual(s.errors,[]);
      assert.ok(s.labels[0][1].includes('+64'));assert.ok(s.ink>0);
      await click(legend+' button');assert.equal(await p.locator('.amy-indicators .ai-summary').count(),66);
    }
    assert.deepEqual(errors,[]);
  }catch(e){await stats('failure').catch(()=>{});throw e}
  finally{await p.close()}
}
(async()=>{
  const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
  try{for(const mode of process.argv.length>2?process.argv.slice(2):['race','blind','replay','split','live','limit','empty','live-missing','catalog','live-catalog'])await run(browser,mode)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
