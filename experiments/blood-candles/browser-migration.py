import json,urllib.parse,pathlib,sys
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
fixture=json.loads(pathlib.Path(sys.argv[1]).read_text())
executable=sys.argv[2]
base=sys.argv[3] if len(sys.argv)>3 else 'http://127.0.0.1:8872'
mode=sys.argv[4] if len(sys.argv)>4 else 'verify'
local=urllib.parse.urlparse(base).netloc
def route(r):
 u=urllib.parse.urlparse(r.request.url)
 if u.netloc==local:r.continue_()
 elif u.hostname=='biquote.io' and u.path=='/api/XAUUSD/ohlc':
  tf=urllib.parse.parse_qs(u.query).get('interval',[''])[0]; d={'5m':'M5','15m':'M15','1h':'H1'}
  bars=[dict(c,openTime=datetime.fromtimestamp(c['time'],timezone.utc).isoformat().replace('+00:00','Z'),isOpen=False) for c in fixture.get(d.get(tf,''),[])]
  r.fulfill(json={'symbol':'XAUUSD','interval':tf,'bars':bars},headers={'Access-Control-Allow-Origin':'*'})
 else:r.abort()
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=executable,headless=True,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':420,'height':900})
 page.route('**/*',route)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script('const fixture='+json.dumps(fixture)+'; Date.now=()=>fixture.now*1000; for(const tf of ["M5","M15","H1"]) localStorage.setItem("amyfx.biquote.compat.candles."+tf,JSON.stringify({time:Date.now(),values:fixture[tf]}));')
 page.goto(base+'/apps/mapping/index.html?blood='+mode,wait_until='domcontentloaded',timeout=60000)
 page.wait_for_function("window.AmyBloodNumeric?.status().status==='ready' && window.AmyBloodNumeric.status().kernels.nextgen_metrics.calls>0",timeout=35000)
 print('MAPPING',json.dumps(page.evaluate('({numeric:AmyBloodNumeric.status(),canvas:document.querySelectorAll("#chart canvas").length,barCount:window.amyfxLastCandles?.length||0})')),flush=True)
 page.close()
 replay=browser.new_page(viewport={'width':420,'height':900})
 replay.route('**/*',route)
 replay.on('pageerror',lambda e:errors.append(str(e)))
 replay.goto(base+'/apps/academy/trading-practice/candle-replay.html?blood='+mode,wait_until='domcontentloaded',timeout=60000)
 replay.wait_for_function("window.AmyBloodNumeric?.status().status==='ready' && window.AmyBloodNumeric.status().kernels.aggregate_ohlc.calls>0",timeout=35000)
 print('REPLAY_INITIAL',json.dumps(replay.evaluate('({state:AmyBloodNumeric.status(),bar:document.querySelector("#replayBarCounter")?.textContent,canvas:document.querySelectorAll("#chart canvas").length,status:document.querySelector("#replayStatus")?.textContent})')),flush=True)
 replay.evaluate('''()=>{for(const k of ['ema20','vwap','bb']) {const el=document.querySelector('[data-indicator='+k+']');el.checked=true;el.dispatchEvent(new Event('change',{bubbles:true}));}}''')
 replay.wait_for_function("['ema_series','vwap_series','bollinger_series'].every(k=>AmyBloodNumeric.status().kernels[k].calls>0)",timeout=30000)
 before=replay.evaluate('document.querySelector("#replayBarCounter").textContent')
 replay.evaluate("()=>document.querySelector('[data-step=\"1\"]').click()")
 replay.wait_for_timeout(500)
 forward=replay.evaluate('document.querySelector("#replayBarCounter").textContent')
 replay.evaluate("()=>document.querySelector('[data-step=\"-1\"]').click()")
 replay.wait_for_timeout(500)
 backward=replay.evaluate('document.querySelector("#replayBarCounter").textContent')
 replay.evaluate("()=>document.querySelector('[data-tf=\"M5\"]').click()")
 replay.wait_for_timeout(800)
 print('REPLAY_FINAL',json.dumps(replay.evaluate('({numeric:AmyBloodNumeric.status(),canvas:document.querySelectorAll("#chart canvas").length,tf:document.querySelector("[data-tf].is-active")?.dataset.tf})')),flush=True)
 print('STEPS',before,forward,backward,flush=True)
 # A controlled page failure keeps old JS working with the same packaged sample.
 broken=browser.new_page(viewport={'width':420,'height':900})
 broken.route('**/*',route)
 broken.route('**/blood-numeric.wasm',lambda r:r.fulfill(status=404,body='missing'))
 broken.goto(base+'/apps/academy/trading-practice/candle-replay.html?blood=1',wait_until='domcontentloaded')
 broken.wait_for_function("window.AmyBloodNumeric?.status().status==='failed' && document.querySelectorAll('#chart canvas').length>0 && !document.querySelector('#replayStatus')?.textContent.includes('Memuat')",timeout=35000)
 print('FALLBACK',json.dumps(broken.evaluate('({status:AmyBloodNumeric.status(),canvas:document.querySelectorAll("#chart canvas").length,bar:document.querySelector("#replayBarCounter")?.textContent})')),flush=True)
 print('ERRORS',errors[:15],flush=True)
 browser.close()
