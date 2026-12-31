import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const source=fs.readFileSync('app/src/main/assets/apps/shared/amy-local-assistant.js','utf8');
function runtime(values={}){const c={setTimeout,clearTimeout,URL,localStorage:{getItem:k=>values[k]??null}};c.window=c;vm.createContext(c);vm.runInContext(source,c);vm.runInContext(fs.readFileSync('app/src/main/assets/apps/shared/amy-local-knowledge.js','utf8'),c);return c;}
test('empty data never invents market or journal',async()=>{const c=runtime();assert.match((await c.AmyLocalAssistant.ask('harga mapping')).text,/Belum ada snapshot/);assert.match((await c.AmyLocalAssistant.ask('jurnal saya')).text,/Belum ada jurnal/);});
test('old snapshots force WAIT and hide actionable price levels',()=>{const a=runtime().AmyLocalAssistant;const t=a.mapping('entry mapping',{tf:'M5',fresh:true,sourceTime:10,signal:'BUY',plan:{entry:999,sl:1,tp:2000}},Date.now());assert.match(t,/WAIT/);assert.doesNotMatch(t,/Entry 999/);});
test('fresh market context describes evidence without a trade entry',()=>{const now=Date.now(),c=runtime({'amyfx.biquote.market-context.v1':JSON.stringify({version:'amyfx-gold-context-v1',fresh:true,source:{M1:now/1000-60},h1:{bias:'BULLISH',health:'WEAKENING'},m15:{control:'SELLER'},m1:{status:'WAITING'},primary:{label:'BELI GOLD',area:{low:2490,high:2495},invalidation:2480},execution:{status:'NOT READY',reason:'M15 berlawanan arah.'}})});const t=c.AmyLocalAssistant.mapping('mapping',null,now);assert.match(t,/2\.490/);assert.match(t,/belum siap|Belum siap|BELUM SIAP/);assert.doesNotMatch(t,/entry historis|Belum fill/);});
test('journal analytics use actual journal outcomes and amounts',async()=>{const c=runtime({'tradingLibraryManager.journals.v1':JSON.stringify([{result:'Win',profit:100},{result:'Loss',loss:40},{result:'BE'},{result:'Belum selesai'}])});const r=await c.AmyLocalAssistant.ask('evaluasi jurnal saya');assert.match(r.text,/1 win, 1 loss, 1 BE, 1 belum/);assert.match(r.text,/33,33%/);assert.match(r.text,/selisih bersih 60/);assert.doesNotMatch(r.text,/snapshot Mapping/);});
test('journal setup questions do not route into market',()=>{assert.deepEqual(Array.from(runtime().AmyLocalAssistant.intent('setup jurnal saya')),['journal']);});
test('progress uses actual attempt records and review topics',async()=>{const c=runtime({'amy_read_topics':'["a","a","b"]','amy-guided-v2-summary':JSON.stringify({results:[{correct:true},{correct:false}],review:[{title:'FVG'}]})});const t=(await c.AmyLocalAssistant.ask('progres belajar saya')).text;assert.match(t,/Progres Amy FX Academy/);assert.match(t,/1\/2 benar/);assert.match(t,/FVG/);});
test('news remains a timestamped cached feed and supports keyword filtering',async()=>{const c=runtime({'amyfx.assistant.news.v1':JSON.stringify({updated:'2026-09-13T00:00:00Z',items:[{text:'Inflasi CPI meningkat',time:'2026-09-13T00:00:00Z'},{text:'Gold melemah'}]})});const t=(await c.AmyLocalAssistant.ask('berita CPI')).text;assert.match(t,/Inflasi CPI/);assert.doesNotMatch(t,/Gold melemah/);assert.match(t,/salinan feed terakhir/);});
test('concept queries retrieve packaged lessons instead of unrelated live mapping',async()=>{const c=runtime();const t=await c.AmyLocalAssistant.ask('apa itu FVG');assert.match(t.text,/Dari materi Academy/);assert.ok(t.links[0].path.startsWith('apps/academy/'));assert.doesNotMatch(t.text,/Belum ada snapshot/);});
test('follow-up retains last data topic',async()=>{const c=runtime();await c.AmyLocalAssistant.ask('progres belajar');assert.match((await c.AmyLocalAssistant.ask('jelaskan lagi')).text,/Progres Amy FX Academy/);});
test('unsupported question does not fabricate an answer',async()=>{assert.match((await runtime().AmyLocalAssistant.ask('resep nasi goreng')).text,/belum bisa menentukan/);});
test('no provider requests in local assistant and public OS ask delegates locally',()=>{assert.doesNotMatch(source,/\bfetch\s*\(|XMLHttpRequest|AmyNativeAI|callProvider/);const blueprint=fs.readFileSync('app/src/main/assets/apps/shared/amyfx-blueprint-v1.js','utf8');const ask=blueprint.slice(blueprint.indexOf('  async function ask('),blueprint.indexOf('  let mentor ='));assert.doesNotMatch(ask,/callProvider/);assert.match(ask,/AmyLocalAssistant.ask/);});
test('all active module entry points load local assistant',()=>{for(const p of ['index.html','apps/mapping/index.html','apps/market-intel/index.html','apps/journal/index.html','apps/academy/index.html']){const text=fs.readFileSync('app/src/main/assets/'+p,'utf8');assert.match(text,/amy-local-assistant.js/);assert.doesNotMatch(text,/src="[^"]*amyfx-provider-detection/);}});
test('server context is persisted for cross-page access and old mapping plans are retired',()=>{const mapping=fs.readFileSync('app/src/main/assets/apps/mapping/js/ict-workspace/app.js','utf8');const panel=fs.readFileSync('app/src/main/assets/apps/mapping/js/ict-workspace/context-panel.js','utf8');assert.match(mapping,/localStorage.removeItem\('amyfx.biquote.ict.mapping.v1'/);assert.match(panel,/localStorage.setItem\('amyfx.biquote.market-context.v1'/);assert.match(panel,/currentContext\(payload\)/);});

test('natural-language reading and news questions keep relevant intent',async()=>{const c=runtime({'amyfx.assistant.news.v1':JSON.stringify({items:[{text:'Gold menguat'}]})});assert.match((await c.AmyLocalAssistant.ask('ada berita apa sekarang')).text,/Gold menguat/);assert.match((await c.AmyLocalAssistant.ask('terakhir aku baca apa')).text,/Progres Amy FX Academy/);assert.match((await c.AmyLocalAssistant.ask('jelasin FVG dong')).text,/Dari materi Academy/);});

test('IndexedDB query falls back from journals.v2 to items.v2 for assistant journal analysis (item 1.59)', async () => {
  const storeMap = new Map();
  storeMap.set('items.v2', { value: [{ result: 'Win', profit: 250, market: 'XAUUSD', title: 'Legacy Trade' }] });
  
  const mockDb = {
    objectStoreNames: { contains: name => name === 'metadata' },
    transaction: () => ({
      objectStore: () => ({
        get: key => {
          const req = {};
          setTimeout(() => {
            req.result = storeMap.get(key);
            req.onsuccess?.();
          }, 0);
          return req;
        }
      })
    }),
    close: () => {}
  };

  const mockIndexedDB = {
    open: () => {
      const req = {};
      setTimeout(() => {
        req.result = mockDb;
        req.onsuccess?.();
      }, 0);
      return req;
    }
  };

  const c = {
    setTimeout, clearTimeout, URL,
    localStorage: { getItem: () => null },
    indexedDB: mockIndexedDB
  };
  c.window = c;
  c.globalThis = c;
  vm.createContext(c);
  vm.runInContext(source, c);
  vm.runInContext(fs.readFileSync('app/src/main/assets/apps/shared/amy-local-knowledge.js', 'utf8'), c);

  const res = await c.AmyLocalAssistant.ask('evaluasi jurnal saya');
  assert.match(res.text, /Legacy Trade/);
  assert.match(res.text, /Total profit 250/);
});

test('Smart Journal Winrate, Profit Factor, Best Hour, and Emotional Reflection Summary (item 2.29)', async () => {
  const journalEntries = [
    {
      result: 'Win',
      profit: 300,
      pnlPips: 30,
      actualEntryTime: '2026-10-18T12:30:00Z', // 20:30 WITA
      pair: 'XAU/USD',
      emotion: 'Disiplin menunggu MSS'
    },
    {
      result: 'Loss',
      loss: 100,
      pnlPips: -10,
      actualEntryTime: '2026-10-18T06:00:00Z', // 14:00 WITA
      pair: 'XAU/USD',
      emotion: 'FOMO kejar candle hijau'
    },
    {
      result: 'Win',
      profit: 200,
      pnlPips: 20,
      actualEntryTime: '2026-10-18T13:00:00Z', // 21:00 WITA
      pair: 'XAU/USD',
      mistake: 'Sedikit Overtrade tapi masih TP'
    }
  ];

  const c = runtime({
    'tradingLibraryManager.journals.v1': JSON.stringify(journalEntries)
  });

  // Test intent and profit factor metrics
  const evalRes = await c.AmyLocalAssistant.ask('evaluasi performa jurnal saya');
  assert.match(evalRes.text, /Profit Factor:\s*5/); // 500 / 100 = 5
  assert.match(evalRes.text, /Net Pips:\s*40/); // 30 - 10 + 20 = 40
  assert.match(evalRes.text, /Jam Terbaik:\s*20:00 WITA/); // best hour
  assert.match(evalRes.text, /Rasio:\s*2,5/); // avgWin (250) / avgLoss (100) = 2.5

  // Test emotion reflection intent
  const emotionRes = await c.AmyLocalAssistant.ask('bagaimana emosi trading saya?');
  assert.match(emotionRes.text, /Pola Emosi & Disiplin|Refleksi Emosi/);
  assert.match(emotionRes.text, /FOMO \(1x\)/);
  assert.match(emotionRes.text, /Overtrade \(1x\)/);
  assert.match(emotionRes.text, /Disiplin|Saran/);
});
test('Local Assistant: FAB button displays AMY label and accessibility aria-label (item 1.39)', () => {
  const code = fs.readFileSync('app/src/main/assets/apps/shared/amy-local-assistant.js', 'utf8');
  assert.match(code, /id="amy-local-fab"[\s\S]*?type="button"[\s\S]*?aria-label="Buka Asisten Amy"/);
  assert.match(code, /<span>AMY<\/span>/);
  assert.doesNotMatch(code, /<span>CS<\/span>/, 'CS label must be removed to avoid confusion with Customer Service');
});

test('Mapping answers use observed zones and never revive cached automatic entry plans',()=>{
  const c=runtime(),now=Date.now();
  c.AmyMarketContext={version:'amyfx-gold-context-v1',primary:{label:'SELL LAMA'}};
  const decision={code:'WAIT_RETRACEMENT',stage:'Terkonfirmasi',reason:'Tunggu retracement.',fresh:true,expiresAt:now+1000};
  c.AmyAdaptivePlaybook={liquidity:true,price:2405,decision,plan:{side:'BUY',fillPrice:2402,sl:2399,tp1:2410}};
  const answer=()=>c.AmyLocalAssistant.mapping('entry mapping',null,now);
  // Both a waiting and an apparently confirmed legacy ticket must be ignored.
  assert.match(answer(),/Konteks Mapping lama/);
  Object.assign(decision,{code:'ENTRY_READY',confirmed:true,stage:'Siap dievaluasi',reason:'Periksa harga broker.'});
  assert.match(answer(),/Konteks Mapping lama/);
  assert.doesNotMatch(answer(),/SELL LAMA|Tunggu retracement|Entry 2|SL|TP1/);
  // Current observation is descriptive, even if the old plan is still present.
  Object.assign(decision,{code:'OBSERVING',confirmed:false,reason:'H1 bullish, M15 koreksi.'});
  const observation={fresh:true,price:2405,closest:{kind:'FVG',lo:2403,hi:2406,status:'Tested',position:'Di dalam',location:'Discount'}};
  c.AmyAdaptivePlaybook.observation=observation;
  assert.match(answer(),/Area potensi FVG M15/);
  assert.match(answer(),/Di dalam/);
  assert.match(answer(),/bukan sinyal entry/);
  assert.doesNotMatch(answer(),/SELL LAMA|SL|TP1/);
  decision.expiresAt=now;
  assert.match(answer(),/tertunda/);
  decision.expiresAt=now+1000;observation.fresh=false;
  assert.match(answer(),/tertunda/);
});

test('Academy assistant counts revised material chapters and end-level evaluation separately',()=>{
 const catalogJson=JSON.parse(fs.readFileSync('app/src/main/assets/apps/shared/academy-catalog.json','utf8'));
 const catalog=catalogJson.chapters,ends=new Set([8,16,25,34,42,49,58,66,72,78]);
 function withProgress(records){
  const c=runtime({'amyfx.academy.study.v3':JSON.stringify({last:8,lastId:catalog[7].id,chapters:records})});
  vm.runInContext(fs.readFileSync('app/src/main/assets/apps/shared/academy-catalog.js','utf8'),c);
  vm.runInContext(fs.readFileSync('app/src/main/assets/apps/shared/academy-store.js','utf8'),c);
  return c.AmyLocalAssistant.academy();
 }
 const read=lesson=>({lessonId:lesson.id,revision:lesson.revision,read:true});
 const complete=lesson=>({...read(lesson),practiced:true,grade:100,best:5,score:5,practiceLocked:true,practiceAnswers:{1:'A'}});
 const first=catalog[0],eval1=catalog[7];
 assert.match(withProgress({[first.id]:read(first),[eval1.id]:{...complete(eval1),best:3,score:3}}),/1\/78 bab selesai · 2 dibaca · 0 kuis lulus/);
 const full=Object.fromEntries(catalog.map(l=>[l.id,ends.has(l.n)?complete(l):read(l)]));
 assert.match(withProgress(full),/78\/78 bab selesai · 78 dibaca · 10 kuis lulus/);
 full[first.id].revision--;
 assert.match(withProgress(full),/77\/78 bab selesai · 77 dibaca · 10 kuis lulus/);
});
test('all pages with the local assistant also load the Academy catalog and store',()=>{
 const root='app/src/main/assets';
 function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(dir+'/'+e.name):[dir+'/'+e.name]);}
 for(const file of walk(root).filter(p=>p.endsWith('.html'))){
  const html=fs.readFileSync(file,'utf8');
  if(!/<script[^>]+src="[^"]*amy-local-assistant\.js"/.test(html))continue;
  for(const filename of ['academy-catalog.js','academy-store.js'])assert.ok(html.indexOf(filename)>=0&&html.indexOf(filename)<html.indexOf('amy-local-assistant.js'),file+' '+filename);
 }
});
