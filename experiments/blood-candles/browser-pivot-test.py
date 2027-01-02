import json, urllib.parse, pathlib, sys
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
fixture=json.loads(pathlib.Path(sys.argv[1]).read_text())
executable=sys.argv[2]
base=sys.argv[3] if len(sys.argv)>3 else 'http://127.0.0.1:8871'
local=urllib.parse.urlparse(base).netloc
url=base+'/apps/mapping/index.html'
def response(tf):
 d={'5m':'M5','15m':'M15','1h':'H1'}
 bars=[]
 for c in fixture.get(d.get(tf,''),[]):
  bars.append(dict(c,openTime=datetime.fromtimestamp(c['time'],timezone.utc).isoformat().replace('+00:00','Z'),isOpen=False))
 return {'symbol':'XAUUSD','interval':tf,'bars':bars}
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=executable,headless=True,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':420,'height':900})
 seed_js='const fixture='+json.dumps(fixture)+'; Date.now=()=>fixture.now*1000; for(const tf of ["M5","M15","H1"]) localStorage.setItem("amyfx.biquote.compat.candles."+tf,JSON.stringify({time:Date.now(),values:fixture[tf]}));'
 page.add_init_script(seed_js)
 def route(r):
  u=urllib.parse.urlparse(r.request.url)
  if u.netloc==local: r.continue_()
  elif u.hostname=='biquote.io' and u.path=='/api/XAUUSD/ohlc':
   tf=urllib.parse.parse_qs(u.query).get('interval',[''])[0]
   r.fulfill(json=response(tf),headers={'Access-Control-Allow-Origin':'*'})
  else: r.abort()
 page.route('**/*',route)
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(url+'?blood=verify',wait_until='domcontentloaded',timeout=45000)
 page.wait_for_timeout(1500)
 print('INITIAL',page.evaluate('({status:window.amyBloodPivotStatus?.(),bars:window.amyfxLastCandles?.length,error:document.querySelector("#chart-error")?.textContent})'),errors[:5],flush=True)
 page.wait_for_function("window.amyBloodPivotStatus?.().calls>0",timeout=15000)
 results={}
 for tf in ['M15','M5','H1','H4']:
  before=page.evaluate('window.amyBloodPivotStatus().calls')
  if tf!='M15':
   page.evaluate("tf=>document.querySelector('[data-gold-tf='+tf+']').click()",tf)
   page.wait_for_function("(tf)=>document.querySelector('#timeframe').value===tf",arg=tf,timeout=10000)
  if tf!='H4':
   page.wait_for_function('(before)=>window.amyBloodPivotStatus().calls>before',arg=before-1 if tf=='M15' else before,timeout=45000)
  after=page.evaluate('window.amyBloodPivotStatus()')
  results[tf]={'before':before,'after':after,'chartCanvas':page.locator('#chart canvas').count(),'bars':page.evaluate('window.amyfxLastCandles?.length || 0')}
  print('TF',tf,json.dumps(results[tf]),flush=True)
 print('CHART',json.dumps(results),flush=True)
 if len(sys.argv)>4: page.screenshot(path=sys.argv[4])
 # Full actual analyze path within the browser engine. Interleave modes; same data, compare full output.
 bench=page.evaluate('''async (fixture)=>{
 const prefix='/apps/mapping/js/ict-workspace/';
 const e=await import(prefix+'engine.js'),b=await import(prefix+'blood-pivot.js');
 const options={tf:'M15',candles:fixture.M15,context:fixture.H1,now:fixture.now};
 const modes=['js','js-batch','1'], data=Object.fromEntries(modes.map(k=>[k,[]]));
 await b.initBloodPivot({selectedMode:'js'}); const baseline=JSON.stringify(e.analyze(options));
 let checks=0;
 for(let i=0;i<40;i++){
  for(const mode of modes.slice(i%3).concat(modes.slice(0,i%3))){
   await b.initBloodPivot({selectedMode:mode});
   const calls=b.bloodPivotStatus().calls; const t=performance.now(),r=e.analyze(options),elapsed=performance.now()-t; if(mode==='1'&&b.bloodPivotStatus().calls<=calls)throw Error('Blood fallback, not a benchmark');
   if(JSON.stringify(r)!==baseline)throw new Error('Mismatch '+mode);
   checks++;if(i>=10)data[mode].push(elapsed);
  }
 }
 const stats=Object.fromEntries(Object.entries(data).map(([k,v])=>{v.sort((a,b)=>a-b);return [k,{p50:v[15],p95:v[28]}]}));
 return {checks,stats,status:b.bloodPivotStatus(),input:[fixture.M15.length,fixture.H1.length]};
 }''',fixture)
 print('BENCH',json.dumps(bench),flush=True)
 # Actual page startup with WASM 404; original JS chart must still render.
 broken=browser.new_page(viewport={'width':420,'height':900})
 broken.add_init_script(seed_js)
 broken.route('**/*',route)
 broken.route('**/pivot.wasm',lambda r:r.fulfill(status=404,body='missing'))
 broken.goto(url+'?blood=1',wait_until='domcontentloaded')
 broken.wait_for_function("window.amyBloodPivotStatus?.().status==='failed' && document.querySelectorAll('#chart canvas').length>0",timeout=45000)
 print('FALLBACK',json.dumps(broken.evaluate('({status:window.amyBloodPivotStatus(),bars:window.amyfxLastCandles?.length||0,canvas:document.querySelectorAll("#chart canvas").length})')),flush=True)
 print('ERRORS',json.dumps(errors[:10]),flush=True)
 browser.close()
