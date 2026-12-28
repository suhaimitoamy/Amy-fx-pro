/* Amy FX Pro — Amy Live 2.0 (Client Bridge + Direct WS Live Voice + All-App Trading Brain + Dark/Light Mode) */
(function (root) {
  'use strict';
  if (root.__AmyGeminiLiveBridgeLoaded) return;
  root.__AmyGeminiLiveBridgeLoaded = true;

  const CHAT_STORAGE_KEY = 'amyfx.gemini.chat.v1';
  const DEFAULT_LIVE_MODEL = 'models/gemini-live-1';
  const bridgeUrl=document.currentScript?.src;
  let sessionEpoch=0,setupTimer=null,activeMode='asisten';
  const replayScope=()=>/\/(?:candle-replay|replay)\.html(?:$|[?#])/i.test(location.href)||/\/trading-practice\//i.test(location.pathname);
  const modePrompt=()=>({asisten:'Jelaskan fitur aplikasi.',mentor:'Bimbing konsep ICT secara bertahap tanpa sinyal.',latihan:'Berikan satu pertanyaan ICT, tunggu jawaban, koreksi singkat.'})[activeMode];
  const DEFAULT_CHAT_MODELS = ['gemini-3.1-flash-lite', 'gemini-4-hydrogen'];
  const DEFAULT_VOICE_NAME = 'Aoede';

  let geminiConfig = null;
  let pendingImageBase64 = '';
  let pendingImageLabel = '';

  // Live Voice State (Client-Side Direct WebSocket to Gemini BidiGenerateContent)
  let ws = null;
  let isLiveConnected = false;
  let isLiveConnecting = false;
  let isMicMuted = false;
  let micStream = null;
  let micAudioCtx = null;
  let micProcessor = null;
  let playAudioCtx = null;
  let nextPlayTime = 0;
  let activeSources = [];
  let isStreamingMic = true;
  let isUserSpeaking = false;
  let silenceTimer = null;
  let lastCanvasSentAt = 0;
  let currentLiveAiBubble = null;
  let currentLiveUserBubble = null;
  let isBubbleFullscreen = false;
  let pendingAutoResumeGreeting = '';

  const VAD_SPEECH_THRESHOLD = 0.0085;
  const VAD_SILENCE_MS = 1400;

  function isValidGeminiKey(rawKey) {
    const k = String(rawKey || '').trim();
    if (!k || k.length < 20) return false;
    if (/MY_GEMINI|YOUR_API|PLACEHOLDER|REPLACE_ME|EXAMPLE/i.test(k)) return false;
    return k.startsWith('AIza') || k.startsWith('AQ.');
  }

  function cleanPlainText(text) {
    return String(text || '')
      .replace(/^[ \t]*---+[ \t]*$/gm, '')
      .replace(/^[ \t]*#{1,6}[ \t]*/gm, '')
      .replace(/^[ \t]*[*-][ \t]+/gm, '• ')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*\n]+)\*/g, '$1')
      .replace(/[*#`]/g, '')
      .replace(/\bGold([a-zA-Z])/g, 'Gold $1')
      .replace(/([.!?])([A-Za-z])/g, '$1 $2')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function formatMarkdownSafeHtml(rawText) {
    const escaped = String(rawText || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

    const codeBlocks = [];
    let out = escaped.replace(/```(?:[a-z0-9_-]+)?\n?([\s\S]*?)```/gi, (_, code) => {
      const idx = codeBlocks.length;
      codeBlocks.push(`<pre class="amy-code-block"><code>${code.trim()}</code></pre>`);
      return `@@CODEBLOCK_${idx}@@`;
    });

    out = out.replace(/^[ \t]*#{1,6}[ \t]+(.+)$/gm, '<strong>$1</strong>');
    out = out.replace(/^[ \t]*---+[ \t]*$/gm, '');
    out = out.replace(/^[ \t]*[*-][ \t]+/gm, '• ');
    out = out.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?:;]|$)/g, '$1<em>$2</em>');
    out = out.replace(/`([^`\n]+)`/g, '<code class="amy-inline-code">$1</code>');
    out = out.replace(/\n{3,}/g, '\n\n').trim().replace(/\n/g, '<br>');
    out = out.replace(/@@CODEBLOCK_(\d+)@@/g, (_, idx) => codeBlocks[Number(idx)] || '');
    return out;
  }

  function normQuery(str) {
    return String(str ?? '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9/$.%\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function detectIntents(rawQuery) {
    const q = normQuery(rawQuery);
    const modules = [];

    const wantsLotCalc =
      /\b(hitung lot|kalkulator|ukuran lot|lot berapa|pakai lot|berapa lot|risk calculator|risiko \d|risk \d|modal \$?\d|saldo \$?\d)\b/i.test(q) ||
      (/\b(entry|sl)\b/i.test(q) && /\b(modal|saldo|risiko|risk|lot)\b/i.test(q));

    const wantsMapping =
      /\b(harga|price|mapping|xau|gold|emas|chart|grafik|candle|sinyal|signal|bias|arah|entry|setup|poi|ob|order block|fvg|bsl|ssl|pdh|pdl|pwh|pwl|asia high|asia low|dealing range|diskon|discount|premium|equilibrium|eq|bos|mss|sweep|likuiditas|liquidity|adr|no-trade|breakdown|breakout|scalp|buy|sell|sl|tp|timeframe|m15|m5|h1|respect|riwayat poi|riwayat reaksi|akhir pekan|weekend|pasar tutup|pola historis|pattern|kemiripan pola|bukti historis|gold twin)\b/i.test(q);

    const wantsMarketIntel =
      /\b(news|berita|kabar|headline|kalender|calendar|ekonomi|kompas|fundamental|makro|fomc|nfp|cpi|ppi|pce|gdp|fed|powell|yield|dxy|dollar|dolar|inflasi|pengangguran|unemployment|philly|ism|geopolitik|iran|israel|hormuz|perang|news lock|high impact)\b/i.test(q);

    const wantsJournal =
      /\b(jurnal|journal|transaksi|trade saya|riwayat trade|profit|rugi|winrate|win rate|profit factor|net pips|total pips|performa|evaluasi|kesalahan|emosi|disiplin|psikologi|fomo|overtrade|revenge|habit|kebiasaan|streak|catatan trading|daily loss|loss guard|evaluasi mingguan|mingguan|7 hari|akun real|akun sim)\b/i.test(q) ||
      (/\bloss\b/i.test(q) && !/\bstop\s*loss\b/i.test(q));

    const wantsPractice =
      /\b(practice|praktik|simulasi|latihan|replay|candle replay|chart analysis|guided|60 kasus|100 kasus|8 pilar|mastery|backtest|riwayat backtest|skor latihan|soal)\b/i.test(q);

    const wantsAcademy =
      /\b(academy|akademi|belajar|materi|modul|level \d|level 0|pemula|bab|bagian \d|pelajaran|tutorial|bacaan|progres belajar|kurikulum|glosarium|kamus|istilah|akun cent|mt5|apa itu|jelaskan konsep|pengertian|definisi|cara kerja|bedanya|perbedaan)\b/i.test(q);

    const wantsBriefing = /\b(layak entry|boleh entry|bisa entry|briefing|siap entry|kondisi gold sekarang)\b/i.test(q);
    const wantsAll = /\b(semua menu|semua modul|ringkasan aplikasi|status lengkap|cek semua|briefing lengkap|kondisi hari ini)\b/i.test(q);

    if (wantsAll) {
      modules.push('mapping', 'market_intel', 'journal', 'academy', 'practice');
    } else if (wantsBriefing) {
      modules.push('mapping', 'market_intel', 'journal');
    } else {
      if (wantsLotCalc) modules.push('risk_calc');
      if (wantsMapping) modules.push('mapping');
      if (wantsMarketIntel) modules.push('market_intel');
      if (wantsJournal) modules.push('journal');
      if (wantsPractice) modules.push('practice');
      if (wantsAcademy) modules.push('academy');
    }

    const filteredModules =
      modules.includes('journal') &&
      !wantsAll &&
      !/\b(mapping|harga|xau|gold|emas|chart|grafik|sinyal|bias|poi|ob|fvg|dealing range|bsl|ssl|respect|riwayat poi|riwayat reaksi|weekend|akhir pekan|pasar tutup)\b/i.test(q)
        ? modules.filter(m => m !== 'mapping')
        : modules;

    const explicitNav =
      /\b(buka halaman|buka menu|buka tab|pindah ke|pindahkan ke|arahkan ke|tampilkan halaman|masuk ke|pergi ke)\b/i.test(q) ||
      /^(buka|lihat|ke)\s+(halaman\s+)?(beranda|home|mapping|chart gold|berita|kalender|market intel|jurnal|academy|akademi|kalkulator|glosarium|practice|latihan|replay|indikator)\b/i.test(q);

    let navTarget = null;
    if (explicitNav) {
      if (/\b(mapping|chart gold|peta harga)\b/i.test(q)) navTarget = 'mapping';
      else if (/\b(berita|kalender|market intel|kompas)\b/i.test(q)) navTarget = 'market_intel';
      else if (/\b(jurnal|journal|habit)\b/i.test(q)) navTarget = 'journal';
      else if (/\b(practice|latihan|replay|backtest|simulasi)\b/i.test(q)) navTarget = 'practice';
      else if (/\b(kalkulator|resiko|risiko)\b/i.test(q)) navTarget = 'kalkulator';
      else if (/\b(glosarium|kamus)\b/i.test(q)) navTarget = 'glosarium';
      else if (/\b(academy|akademi|tutorial|materi)\b/i.test(q)) navTarget = 'academy';
      else if (/\b(indikator|pine)\b/i.test(q)) navTarget = 'indikator';
      else if (/\b(beranda|home)\b/i.test(q)) navTarget = 'home';
    }

    const wantsChartVision =
      /\b(chart di layar|grafik di layar|analisa chart|analisis chart|baca chart|lihat chart|candle di layar|chart gold|pola candle|struktur candle|screenshot chart)\b/i.test(q) ||
      (/\b(chart|grafik|candle)\b/i.test(q) && /\b(gold|xau|emas|m15|m5|h1|layar|sekarang|ini)\b/i.test(q));

    let switchTimeframe = null;
    if (/\b(ganti|ubah|pindah|switch)\b/i.test(q) && /\b(m5|m15|h1|5 menit|15 menit)\b/i.test(q)) {
      if (/\b(m5|5 menit)\b/i.test(q)) switchTimeframe = 'M5';
      else if (/\b(m15|15 menit)\b/i.test(q)) switchTimeframe = 'M15';
      else if (/\b(h1|1 jam)\b/i.test(q)) switchTimeframe = 'H1';
    }

    return {
      modules: [...new Set(filteredModules)],
      explicitNav,
      navTarget,
      wantsChartVision,
      wantsLotCalc,
      switchTimeframe
    };
  }

  function isTransientErrorReply(text) {
    const t = String(text || '').toLowerCase();
    return (
      !t ||
      t.includes('koneksi sedang sibuk') ||
      t.includes('gagal mengaktifkan mikrofon') ||
      t.includes('sedang disiapkan oleh server') ||
      t.includes('data belum dapat dibaca')
    );
  }

  let sessionHistory=[];
  function loadHistory(){return sessionHistory.slice(-30);}
  function saveHistory(arr){sessionHistory=(arr||[]).slice(-30);}
  function getApiBaseUrl(){return 'https://amy-fx.vercel.app';}
  function resolveAppUrl(rawPath){
    if(!rawPath)return '#';
    const clean=String(rawPath).replace(/^(\/assets\/|\.\/|\/)/,'');
    return bridgeUrl?new URL('../../'+clean,bridgeUrl).href:'/'+clean;
  }
  async function loadGuest(){
    if(root.AmyLiveGuest)return root.AmyLiveGuest;
    if(!bridgeUrl)throw Error('guest loader unavailable');
    await new Promise((resolve,reject)=>{const el=document.createElement('script');el.src=new URL('amy-live-guest.js',bridgeUrl).href;el.onload=resolve;el.onerror=reject;document.head.appendChild(el);});
    return root.AmyLiveGuest;
  }
  async function ensureGeminiConfig(){
    return (await loadGuest()).token();
  }

  let coursePromise=null,quiz=null;
  function addScript(url){return new Promise((resolve,reject)=>{const el=document.createElement('script');el.src=url;el.onload=resolve;el.onerror=reject;document.head.appendChild(el);});}
  let policyPromise=null;
  function loadPolicy(){
    if(root.AmyLivePolicy)return Promise.resolve(root.AmyLivePolicy);
    if(!policyPromise)policyPromise=addScript(new URL('amy-live-policy.js',bridgeUrl).href).then(()=>root.AmyLivePolicy).catch(()=>null);
    return policyPromise;
  }
  async function canonicalCourse(){
    if(root.AmyCourse?.book?.length===78)return root.AmyCourse.book;
    if(!coursePromise)coursePromise=(async()=>{
      if(!root.academyChapters)await addScript(new URL('../academy/belajar/chapters.js',bridgeUrl).href);
      if(!root.AmyCourse)await addScript(new URL('../academy/belajar/course.js',bridgeUrl).href);
      return root.AmyCourse.book.length===78?root.AmyCourse.book:root.AmyCourse.open(root.academyChapters);
    })().catch(()=>[]);
    return coursePromise;
  }
  async function courseFind(q){
    const all=await canonicalCourse(),lower=String(q).toLowerCase().trim();
    const number=/\bbab\s*(\d{1,2})\b/.exec(lower);
    if(number)return all.find(c=>c.n===+number[1]);
    const tokens=lower.split(/[^a-z0-9]+/).filter(x=>x.length>=3);
    return all.map(c=>({c,score:tokens.filter(t=>c.title.toLowerCase().includes(t)).length})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score)[0]?.c;
  }
  function publicChapterExcerpt(chapter,limit=2200){
    if(!chapter||!Array.isArray(chapter.parts))return '';
    const raw=chapter.parts.slice(0,3).map(p=>String(p.text||'')).join('\n\n');
    const readable=raw.split('\n').filter(line=>!/^\s*(?:!chart |!sim |<!--)/.test(line)).map(line=>line.replace(/^\s*(?:#{1,3} |>)\s*/, '').replace(/\*\*/g,'')).join('\n').trim();
    if(readable.length<=limit)return readable;
    const end=readable.lastIndexOf('\n',limit);
    return readable.slice(0,end>limit/2?end:limit).trim()+'…';
  }
  let publicMarketReaderPromise=null,latestProviderTick=null;
  root.addEventListener('amyfx:twelvedata-price',event=>{
    const t=event.detail;
    if(t?.source==='biquote-scorecm-v1'&&t.symbol==='XAU/USD'&&t.event==='price'&&
      Number.isFinite(t.price)&&t.price>0&&Number.isFinite(t.timestamp)&&
      t.timestamp<=Date.now()+5000&&Date.now()-t.timestamp<=90000&&
      (!latestProviderTick||t.timestamp>=latestProviderTick.timestamp))latestProviderTick=t;
  });
  function sharedMarketContexts(){
    let stored=null;try{stored=JSON.parse(root.localStorage.getItem('amyfx.biquote.market-context.v1')||'null');}catch{}
    return [root.amyfxLastContext,root.AmyMarketContext,stored];
  }
  async function publicMarketSnapshot(priceOnly=false){
    if(replayScope())return null;
    try{
      if(!publicMarketReaderPromise)publicMarketReaderPromise=import('./amy-live-market-context.js').then(m=>({
        reader:m.createPublicMarketReader({readContexts:sharedMarketContexts,readTick:()=>latestProviderTick||root.__amyFxLiveWsStatus}),format:m.formatPublicMarket
      })).catch(()=>{publicMarketReaderPromise=null;return null;});
      const service=await publicMarketReaderPromise;
      if(!service||replayScope())return null;
      const data=await service.reader.read({priceOnly});
      return replayScope()?null:{data,format:service.format};
    }catch{return null;}
  }
  function marketReply(snapshot,options={}){
    if(replayScope())return 'Tidak tersedia di Replay.';
    return snapshot?snapshot.format(snapshot.data,{...options,now:Date.now()}):'Konteks market belum tersedia. Coba lagi saat data Biquote siap.';
  }
  async function mappingObservation(options={}){return marketReply(await publicMarketSnapshot(options.priceOnly),options);}
  function publicCalendar(){
    if(replayScope())return 'Kalender tidak tersedia di Replay.';
    let d;try{d=JSON.parse(localStorage.getItem('amy_economic_calendar_v1'));}catch{}
    if(d?.source!=='biquote'||!Array.isArray(d?.events))return 'Kalender publik belum tersedia.';
    if(root.navigator?.onLine===false||d.calendarFreshnessPolicy!=='network-only-v2'||!d.fetchedAt||Date.now()-d.fetchedAt<0||Date.now()-d.fetchedAt>=3600000||d.lastFetchFailedAt>=d.fetchedAt||!(d.coverageStart<=Date.now()&&d.coverageEnd>Date.now()))return 'Kalender publik tersimpan belum terverifikasi.';
    const now=Date.now(),events=d.events.filter(e=>e.timeMode==='exact').map(e=>({title:String(e.title||e.event||'').slice(0,80),at:Number(e.timestampMs)||Date.parse(e.dateIso||e.date||''),actual:e.actual,forecast:e.forecast,country:e.country}));
    return events.filter(e=>Number.isFinite(e.at)&&Math.abs(e.at-now)<7*86400000&&e.title&&String(e.country||'USD').toUpperCase()==='USD').sort((a,b)=>Math.abs(a.at-now)-Math.abs(b.at-now)).slice(0,4).map(e=>e.title+' · '+new Date(e.at).toLocaleString('id-ID',{timeZone:'Asia/Makassar'})+' WITA · Forecast '+String(e.forecast??'—').slice(0,40)+(e.at<=now?' · Aktual '+String(e.actual??'—').slice(0,40):'')).join('\n')||'Tidak ada kalender USD dalam data lokal sepekan; periksa Berita & Kalender.';
  }

  function captureChartCanvasBase64() {
    try {
      const container =
        document.querySelector('#gold-chart-workspace') ||
        document.querySelector('.gold-price-panel') ||
        document.querySelector('#home-gold-chart') ||
        document.querySelector('.tv-lightweight-charts');
      if (!container) return '';
      const canvases = Array.from(container.querySelectorAll('canvas')).filter(c => c.width > 50 && c.height > 50);
      if (!canvases.length) return '';

      const rect = container.getBoundingClientRect();
      const outW = Math.min(960, Math.max(480, Math.round(rect.width || canvases[0].width)));
      const outH = Math.min(640, Math.max(280, Math.round(rect.height || canvases[0].height)));
      const out = document.createElement('canvas');
      out.width = outW;
      out.height = outH;
      const ctx = out.getContext('2d');
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, outW, outH);

      for (const c of canvases) {
        try {
          const r = c.getBoundingClientRect();
          const x = Math.max(0, Math.round(r.left - rect.left));
          const y = Math.max(0, Math.round(r.top - rect.top));
          const w = Math.round(r.width || c.width);
          const h = Math.round(r.height || c.height);
          ctx.drawImage(c, x, y, w, h);
        } catch (_) {}
      }
      return out.toDataURL('image/jpeg', 0.8).replace(/^data:image\/\w+;base64,/, '');
    } catch (_) {
      return '';
    }
  }

  function getLivePriceNumber(){
    const now=Date.now();
    return !replayScope()&&latestProviderTick&&latestProviderTick.timestamp<=now+5000&&now-latestProviderTick.timestamp<90000?latestProviderTick.price:null;
  }
  function summarizeCandles(tf) {
    try {
      const raw =
        root.localStorage.getItem(`amyfx.biquote.compat.candles.${tf}`) ||
        root.localStorage.getItem(`amyfx.candles.XAU/USD.${tf}`) ||
        root.localStorage.getItem(`amyfx.biquote.compat.candles.${tf === 'M15' ? '15min' : tf === 'M5' ? '5min' : tf}`);
      if (!raw) return '';
      const parsed = JSON.parse(raw);
      const list = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.candles)
        ? parsed.candles
        : Array.isArray(parsed?.values)
        ? parsed.values
        : [];
      if (!list.length) return '';

      const getTime = c => {
        if (!c) return 0;
        if (typeof c.time === 'number') return c.time;
        if (typeof c.timestamp === 'number') return c.timestamp;
        if (c.datetime) return new Date(String(c.datetime).replace(' ', 'T')).getTime() || 0;
        return 0;
      };
      let chronological = list;
      if (list.length > 1 && getTime(list[0]) > getTime(list[list.length - 1])) {
        chronological = [...list].reverse();
      }
      const recent = chronological.slice(-5);
      const last = recent[recent.length - 1];
      const closeVal = Number(last?.close || last?.c || 0);
      if (!Number.isFinite(closeVal) || closeVal <= 0) return '';
      const candlesText = recent
        .map(c => {
          const o = Number(c.open || c.o || 0).toFixed(2);
          const h = Number(c.high || c.h || 0).toFixed(2);
          const l = Number(c.low || c.l || 0).toFixed(2);
          const cl = Number(c.close || c.c || 0).toFixed(2);
          return `[${Number(cl) >= Number(o) ? 'BULL' : 'BEAR'} O:${o} H:${h} L:${l} C:${cl}]`;
        })
        .join(' → ');
      return `• Candle ${tf}: Close $${closeVal.toFixed(2)} | 5 Candle Terakhir: ${candlesText}`;
    } catch (_) {
      return '';
    }
  }

  let lastRequestedLesson = null;
  let lastReadLessonDetails = null;

  function resolveLessonHtmlPath(rawPath) {
    if (!rawPath) return 'apps/academy/index.html';
    let p = rawPath.replace(/^.*\/apps\/academy\//, 'apps/academy/');
    if (!p.startsWith('apps/academy/')) p = 'apps/academy/' + p;
    const hashIdx = p.indexOf('#');
    if (hashIdx !== -1) {
      const base = p.slice(0, hashIdx);
      const anchor = p.slice(hashIdx + 1);
      if (base.endsWith('/index.html') && anchor) {
        return base.replace(/\/index\.html$/, '/' + anchor + '.html');
      }
    }
    return p;
  }

  function findInLocalKnowledge(queryOrTitle, knowledgeList) {
    if (!queryOrTitle) return null;
    const knowledge = Array.isArray(knowledgeList) ? knowledgeList : root.AmyLocalKnowledge || [];
    if (!Array.isArray(knowledge) || !knowledge.length) return null;
    const q = String(queryOrTitle).toLowerCase().trim();

    let match = knowledge.find(k => k.title && k.title.toLowerCase() === q);
    if (match) return match;

    // Match Level 0 sub-lessons like "Bab 0.3", "Pelajaran 0.2", "0.4"
    const subBabMatch = q.match(/(?:pelajaran|bab|modul|bagian)?\s*\b(0\.[1-6])\b/i);
    if (subBabMatch) {
      const code = subBabMatch[1];
      match = knowledge.find(k => (k.title || '').toLowerCase().includes(`pelajaran ${code}`));
      if (match) return match;
    }

    // Match numbered lessons like "Bab 3", "Pelajaran 03", "Modul 12", "Bagian 08"
    const modMatch = q.match(/(?:pelajaran|bab|modul|bagian)\s*0?(\d{1,2})\b/i);
    if (modMatch) {
      const rawNum = String(Number(modMatch[1]));
      const padNum = rawNum.padStart(2, '0');
      match = knowledge.find(k => {
        const t = (k.title || '').toLowerCase();
        const p = (k.path || '').toLowerCase();
        return (
          t.startsWith(`pelajaran ${padNum} `) ||
          t.startsWith(`pelajaran ${padNum}—`) ||
          t.startsWith(`pelajaran ${rawNum} `) ||
          p.includes(`bagian-${padNum}`) ||
          p.includes(`modul-${padNum}`)
        );
      });
      if (match) return match;
    }

    // Match Level 0..6 ("Level 0", "Level 00", "Level 2")
    const lvlMatch = q.match(/level\s*0?(\d)\b/i);
    if (lvlMatch) {
      const n = String(Number(lvlMatch[1]));
      const pad = n.padStart(2, '0');
      match = knowledge.find(k => {
        const t = (k.title || '').toLowerCase();
        const p = (k.path || '').toLowerCase();
        return t.includes(`(level ${pad}:`) || t.includes(`(level ${n}:`) || p.includes(`level-${n}`);
      });
      if (match) return match;
    }

    const stopWords = new Set(['apa', 'itu', 'cara', 'yang', 'dan', 'di', 'ke', 'dari', 'materi', 'materinya', 'bab', 'pelajaran', 'buka', 'pelajari', 'belajar', 'jelaskan', 'ringkas', 'tampilkan', 'baca', 'lihat', 'tolong', 'coba', 'dong', 'ya', 'tentang', 'kita', 'sedang', 'bedanya', 'perbedaan', 'pengertian', 'definisi', 'arti']);
    const terms = q
      .replace(/[^a-z0-9.\s/-]/g, ' ')
      .split(/\s+/)
      .filter(t => t.length > 1 && !stopWords.has(t));
    if (terms.length) {
      const ranked = knowledge
        .map(k => {
          const title = (k.title || '').toLowerCase();
          const body = (k.text || '').toLowerCase();
          let score = 0;
          let hits = 0;
          for (const term of terms) {
            if (title.includes(term)) {
              score += 5;
              hits += 1;
            } else if (body.includes(term)) {
              score += 1;
              hits += 1;
            }
          }
          return { k, score, hits };
        })
        .filter(r => r.score > 0)
        .sort((a, b) => (b.hits - a.hits) || (b.score - a.score));
      if (ranked[0]) return ranked[0].k;
    }
    return null;
  }

  function findLessonFromChatHistory(knowledgeList) {
    const knowledge = Array.isArray(knowledgeList) ? knowledgeList : (root.AmyLocalKnowledge || (typeof window !== 'undefined' ? window.AmyLocalKnowledge : []));
    if (!Array.isArray(knowledge) || !knowledge.length) return null;
    const hist = loadHistory();
    if (!Array.isArray(hist) || !hist.length) return null;

    const candidates = knowledge.map(k => {
      const match = k.title && (k.title.match(/—\s*([^:]+):/) || k.title.match(/—\s*(.+)\s*\(/));
      const term = match ? match[1].trim() : (k.title || '');
      return { entry: k, term, fullTitle: k.title || '' };
    }).sort((a, b) => (b.term.length || b.fullTitle.length) - (a.term.length || a.fullTitle.length));

    for (let i = hist.length - 1; i >= Math.max(0, hist.length - 6); i--) {
      const text = hist[i]?.text || '';
      if (!text) continue;
      for (const { entry, term, fullTitle } of candidates) {
        if (term) {
          const escTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          if (new RegExp('\\b' + escTerm + '\\b', 'i').test(text)) return entry;
        }
        if (fullTitle) {
          const escFull = fullTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          if (new RegExp('\\b' + escFull + '\\b', 'i').test(text)) return entry;
        }
      }
    }
    return null;
  }

  function resolveLessonFromQuery(queryOrTitle) {
    const rawQ = String(queryOrTitle || '').trim();
    const q = rawQ.toLowerCase();
    const knowledge = root.AmyLocalKnowledge || (typeof window !== 'undefined' ? window.AmyLocalKnowledge : []);

    const isGenericRef =
      !q ||
      /^(buka\s+)?(materi\s+)?(itu|nya|materinya|terakhir|tadi|lanjutkan|ini)$/i.test(q) ||
      /\b(materi itu|materinya|buka materi itu|buka materinya|materi terakhir|yang tadi|materi tadi|lanjutkan materi|materi ini|bab ini)\b/i.test(q);

    if (isGenericRef) {
      if (lastRequestedLesson && lastRequestedLesson.title) return lastRequestedLesson;
      if (lastReadLessonDetails && lastReadLessonDetails.title) return lastReadLessonDetails;

      const fromHist = findLessonFromChatHistory(knowledge);
      if (fromHist) {
        const path = resolveLessonHtmlPath(fromHist.path);
        return {
          title: fromHist.title,
          relPath: path.replace(/^apps\/academy\//, ''),
          fullPath: path,
          summary: (fromHist.text || '').slice(0, 1800),
          fullText: fromHist.text || ''
        };
      }
    }

    const found = findInLocalKnowledge(rawQ, knowledge);
    if (found) {
      const path = resolveLessonHtmlPath(found.path);
      return {
        title: found.title,
        relPath: path.replace(/^apps\/academy\//, ''),
        fullPath: path,
        summary: (found.text || '').slice(0, 1800),
        fullText: found.text || ''
      };
    }

    const fallbackHist = findLessonFromChatHistory(knowledge);
    if (fallbackHist) {
      const path = resolveLessonHtmlPath(fallbackHist.path);
      return {
        title: fallbackHist.title,
        relPath: path.replace(/^apps\/academy\//, ''),
        fullPath: path,
        summary: (fallbackHist.text || '').slice(0, 1800),
        fullText: fallbackHist.text || ''
      };
    }

    return null;
  }

  async function collectAcademyReadingContext(userQuestion) {
    try {
      const out = [];
      if (root.AmyLocalAssistant?.academy) {
        const prog = root.AmyLocalAssistant.academy();
        if (prog) out.push(prog);
      }
      const requestedLesson = resolveLessonFromQuery(userQuestion);
      if (requestedLesson?.title) {
        lastRequestedLesson = requestedLesson;
        out.push(`=== MATERI ICT / ACADEMY TERKAIT ===\n• Judul: ${requestedLesson.title}\n• Isi:\n${(requestedLesson.fullText || requestedLesson.summary).slice(0, 2200)}`);
      }
      return out.join('\n\n');
    } catch (_) {
      return '';
    }
  }

  function formatCockpitSnapshotLines(cockpit, reactionToday, isWeekend) {
    const out = [];
    if (isWeekend || cockpit?.weekendClosed) {
      out.push('• STATUS PASAR: **Pasar Tutup (Akhir Pekan)** (Jumat 17:00 NY s.d. Minggu 17:00 NY) — harga terakhir adalah penutupan Jumat, jangan eksekusi live.');
    }
    if (cockpit) {
      out.push(
        `• Mapping Cockpit Aktif: Prioritas **${cockpit.prioritySide || 'NETRAL'}** | Bias H1 ${cockpit.bias?.h1 || 'NETRAL'} · M15 ${cockpit.bias?.m15 || 'NETRAL'} · M5 ${cockpit.bias?.m5 || 'NETRAL'}${cockpit.sessionGuard?.label ? ' | Sesi: ' + cockpit.sessionGuard.label : ''}`
      );
      const fmtSide = (side, plan) => {
        if (!plan || !plan.zone) return;
        const z = plan.zone;
        const v = plan.verdict ? `${plan.verdict.grade} (${plan.verdict.score}/5)` : 'WAIT';
        const touch = z.touchCount > 0 ? `Sentuh ${z.touchCount}x${z.ceTouched ? ' CE' : ''}` : (z.fresh ? 'Fresh' : '');
        const details = [
          `${side} [${z.kind} ${z.tf}]: $${Number(z.low).toFixed(2)}–$${Number(z.high).toFixed(2)} (CE $${Number(z.ce).toFixed(2)})`,
          `Verdict ${v} · ${plan.state || 'STANDBY'}${touch ? ' · ' + touch : ''}`,
          plan.sl ? `SL $${Number(plan.sl).toFixed(2)}` : '',
          plan.tp1 ? `TP1 $${Number(plan.tp1).toFixed(2)}${plan.rr1 ? ' (1:' + Number(plan.rr1).toFixed(1) + 'R)' : ''}` : '',
          plan.tp2 ? `TP2 $${Number(plan.tp2).toFixed(2)}` : ''
        ].filter(Boolean);
        out.push(`• Dual-Layer POI ${details.join(' | ')}`);
      };
      fmtSide('SELL', cockpit.sell);
      fmtSide('BUY', cockpit.buy);
    }
    if (reactionToday) {
      out.push(
        `• Riwayat Reaksi POI Hari Ini (${reactionToday.dayWita}): ${reactionToday.respected} Respected, ${reactionToday.broken} Broken${reactionToday.respectRate != null ? ` (**Respect Rate ${reactionToday.respectRate}%**)` : ''} dari ${reactionToday.total} POI.`
      );
    }
    return out;
  }

  // Synchronized Mapping Structure Summary (100% aligned with Mapping Cockpit Dealing Range, Dual-Layer POI & Valid BSL/SSL)
  async function fetchLiveMarketStructureSummary() {
    let ctx = null;
    try {
      const {loadLocalMarketContext}=await import('../mapping/js/ict-workspace/local-market-context.js');
      const data=await loadLocalMarketContext();
      const candidate=data.context;
      if(candidate?.sourceId==='biquote-scorecm-v1'){
        ctx=candidate;
        root.AmyMarketContext=ctx;
        root.localStorage.setItem('amyfx.biquote.market-context.v1',JSON.stringify(ctx));
      }
    } catch (_) {}

    if (!ctx) {
      try {
        ctx = root.AmyMarketContext || JSON.parse(root.localStorage.getItem('amyfx.biquote.market-context.v1') || 'null');
      } catch (_) {}
    }

    const livePrice = getLivePriceNumber() || Number(ctx?.price || 0);
    const snap = ctx && root.AmyLocalAssistant?.buildMappingSnapshot
      ? root.AmyLocalAssistant.buildMappingSnapshot(ctx, livePrice)
      : null;

    let cockpit = snap?.cockpit || root.AmyMappingLiveCockpit || null;
    if (!cockpit) {
      try {
        const rawC = JSON.parse(root.localStorage.getItem('amyfx.biquote.cockpit_snapshot.v1') || 'null');
        if (rawC && (Date.now() - Number(rawC.updatedAt || 0) < 6 * 3600 * 1000 || root.AmyLocalAssistant?.isWeekendClosure?.())) {
          cockpit = rawC;
        }
      } catch (_) {}
    }
    const reactionToday = snap?.reactionToday || root.AmyLocalAssistant?.getReactionHistoryToday?.() || null;
    const isWeekend = Boolean(snap?.weekendClosed || root.AmyLocalAssistant?.isWeekendClosure?.());

    const lines = [];
    if (livePrice > 0) lines.push(`• Harga Live XAU/USD: $${livePrice.toFixed(2)}`);

    if (snap) {
      lines.push(
        `• Dealing Range M15 (SINKRON COCKPIT): **${snap.zoneLabel}** | Low $${Number(snap.rangeLow || 0).toFixed(2)} — High $${Number(snap.rangeHigh || 0).toFixed(2)} | EQ 50%: $${Number(snap.eq || 0).toFixed(2)}`
      );
      const liqArr = [];
      if (snap.bslAbove) liqArr.push(`BSL Valid di Atas: ${snap.bslAbove.label} $${snap.bslAbove.level.toFixed(2)}`);
      if (snap.sslBelow) liqArr.push(`SSL Valid di Bawah: ${snap.sslBelow.label} $${snap.sslBelow.level.toFixed(2)}`);
      if (liqArr.length) lines.push(`• Likuiditas Valid (Belum Tertembus): ${liqArr.join(' | ')}`);
    } else if (cockpit?.dealingRange) {
      lines.push(
        `• Dealing Range M15 (COCKPIT): ${cockpit.dealingRange.pct}% | Low $${cockpit.dealingRange.low.toFixed(2)} — High $${cockpit.dealingRange.high.toFixed(2)} | EQ 50%: $${cockpit.dealingRange.eq.toFixed(2)}`
      );
    }

    lines.push(...formatCockpitSnapshotLines(cockpit, reactionToday, isWeekend));

    if (ctx) {
      lines.push(
        `• Bias Multi-TF: H1 ${ctx.h1?.bias || 'NEUTRAL'} (${ctx.h1?.health || ''}, Protected $${Number(ctx.h1?.protectedLevel || 0).toFixed(2)}) | M15 ${ctx.m15?.structure || ''} (Kontrol ${ctx.m15?.control || 'SEIMBANG'}, Invalidasi $${Number(ctx.m15?.invalidLevel || 0).toFixed(2)}) | M5 ${ctx.m5?.status || 'WAIT'}`
      );

      const poi = ctx.m15?.poi;
      if (poi?.low && poi?.high) {
        lines.push(
          `• Order Block M15 (${poi.label || poi.side}): $${Number(poi.low).toFixed(2)}–$${Number(poi.high).toFixed(2)} | 50% CE: $${Number(poi.ce).toFixed(2)} (${poi.lifecycle || 'FRESH'})`
        );
      }

      const freshFvgs = (ctx.indicators?.m15?.fvg || []).filter(f => f.status === 1 || f.lifecycle === 'FRESH');
      if (freshFvgs.length) {
        lines.push(
          `• FVG Fresh M15: ` +
            freshFvgs
              .slice(0, 2)
              .map(f => `${f.side} $${Number(f.low).toFixed(2)}–$${Number(f.high).toFixed(2)} (CE $${Number(f.ce).toFixed(2)})`)
              .join(' | ')
        );
      }

      if (ctx.confluence?.score != null) {
        lines.push(`• Confluence: ${ctx.confluence.score}/100 [${ctx.confluence.grade || 'WAIT'}] | Skenario Utama: ${ctx.primary?.label || 'WAIT'}`);
      }
      if (ctx.plan?.entry) {
        lines.push(
          `• Plan Pantauan: ${ctx.plan.signalName || 'Setup'} · Entry $${Number(ctx.plan.entry).toFixed(2)} | SL $${Number(ctx.plan.sl).toFixed(2)} | TP $${Number(ctx.plan.tp1).toFixed(2)} (RR ${Number(ctx.plan.rr1 || 0).toFixed(2)}R) | Status Eksekusi: ${ctx.execution?.status || 'WAIT'}`
        );
      }
      if (ctx.news?.note) {
        lines.push(`• Status Kalender Mapping: ${ctx.news.note}`);
      }
    }

    try {
      const pat = root.AmyPatternIntelligence || JSON.parse(root.localStorage.getItem('amyfx.pattern.intel.v1') || 'null');
      if (pat && pat.summary && pat.summary.total > 0 && (Date.now() - Number(pat.updatedAt || 0) < 12 * 3600 * 1000)) {
        const s = pat.summary;
        const hLabel = pat.horizon === '60m' ? '60 menit' : (pat.horizon === '30m' ? '30 menit' : '15 menit');
        lines.push(
          `• BUKTI POLA HISTORIS (2022–2026 · ${pat.tf || 'M15'} · Horizon ${hLabel} · Filter ${pat.filterMode || 'CONTEXT'}): ` +
          `Ditemukan **${s.total}** pola cocok (kemiripan rata-rata ${s.avgSimilarity}%) → **${s.downCount}** turun (${s.downPct}%), **${s.upCount}** naik (${s.upPct}%)${s.flatCount ? `, ${s.flatCount} datar` : ''}. ` +
          `Median gerak: ${s.medianRetUsd >= 0 ? '+' : ''}$${Number(s.medianRetUsd || 0).toFixed(2)}. ` +
          (Array.isArray(s.invalidationDrivers) && s.invalidationDrivers.length ? `Pemicu berbalik: ${s.invalidationDrivers[0]} ` : '') +
          (pat.brief?.conclusion || '')
        );
      }
    } catch (_) {}

    return lines.join('\n');
  }

  // Synchronized Market Intel (Live Calendar USD Aktual vs Forecast + WITA Countdown + Gold-focused News)
  async function fetchLiveMarketIntelSummary(topic) {
    const sections = [];

    // 1. Live Calendar USD High-Impact (with Market Intel localStorage fallback supporting timestampMs & dateIso)
    try {
      const {loadBiquoteCalendar}=await import('./biquote-intel.js');
      const calData=await loadBiquoteCalendar();
      const rawEvents = Array.isArray(calData?.events)
        ? calData.events.filter(e=>e.country==='USD'&&e.impact==='high'&&e.timeMode==='exact')
        : Array.isArray(calData?.items)
        ? calData.items
        : Array.isArray(calData)
        ? calData
        : [];
      if (rawEvents.length) {
        const nowMs = Date.now();
        const events = rawEvents.map(e => ({
          ...e,
          _ts: Number.isFinite(Number(e.timestampMs)) && Number(e.timestampMs) > 0
            ? Number(e.timestampMs)
            : (e.dateIso ? Date.parse(e.dateIso) : NaN)
        }));
        const upcoming = events
          .filter(e => Number.isFinite(e._ts) && e._ts > nowMs)
          .sort((a, b) => a._ts - b._ts);
        const released = events.filter(e => e.actual && String(e.actual).trim() && String(e.actual).trim() !== '—').slice(-3).reverse();

        const calLines = [calData.state==='ready'?'KALENDER EKONOMI USD (BIQUOTE):':'KALENDER USD (DATA TERSIMPAN; BELUM DIPERBARUI):'];
        if (upcoming.length) {
          upcoming.slice(0, 3).forEach(ev => {
            const diffMin = Math.max(0, Math.round((ev._ts - nowMs) / 60000));
            const h = Math.floor(diffMin / 60);
            const m = diffMin % 60;
            const cd = h > 24 ? `${Math.floor(h / 24)}h ${h % 24}j lagi` : h > 0 ? `${h}j ${m}m lagi` : `${m}m lagi`;
            const wita = ev.timeWita || new Date(ev._ts).toLocaleString('id-ID', { timeZone: 'Asia/Makassar', hour12: false }) + ' WITA';
            calLines.push(`• Upcoming: ${ev.title || ev.event} (${ev.impact || 'HIGH'}) — ${wita} (${cd}) | Forecast: ${ev.forecast || '—'}, Prev: ${ev.previous || '—'}`);
          });
        } else {
          calLines.push(calData.state==='ready'?'• Tidak ada jadwal high-impact tepat waktu dalam data tersedia.':'• Kalender belum dapat diverifikasi.');
        }
        if (released.length) {
          released.forEach(ev => {
            calLines.push(`• Rilis Aktual: ${ev.title || ev.event} → Aktual ${ev.actual} vs Forecast ${ev.forecast || '—'}${ev.goldBias ? ' [' + ev.goldBias + ']' : ''}`);
          });
        }
        sections.push(calLines.join('\n'));
      }
    } catch (_) {}

    // 1b. Live Macro Snapshot (DXY, US10Y, VIX, XAU/XAG SMT)
    try {
      let macroSnap = null;
      try {
        const mRes = await fetch(getApiBaseUrl() + '/api/macro-snapshot', {
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(4000)
        });
        if (mRes.ok) {
          const parsed = await mRes.json();
          if (parsed && parsed.quotes) {
            macroSnap = { ...parsed, _fetchedAt: Date.now() };
            try { root.localStorage.setItem('amy_macro_snapshot_v1', JSON.stringify(macroSnap)); } catch (_) {}
          }
        }
      } catch (_) {}
      if (!macroSnap) {
        try {
          macroSnap = JSON.parse(root.localStorage.getItem('amy_macro_snapshot_v1') || 'null');
        } catch (_) {}
      }
      const mc = root.AmyLocalAssistant?.macroCompass?.();
      if (mc && mc.line) {
        sections.push(`KOMPAS MAKRO XAU/USD (REAL-TIME):\n${mc.line}`);
      }
    } catch (_) {}

    // 2. Live News Fokus Gold & Kompas
    try {
      const {loadBiquoteNews}=await import('./biquote-intel.js');
      const data=await loadBiquoteNews();
      if(data.items?.length){
        const items=(data.items||[]).filter(it=>/\b(gold|xau|bullion|fed|fomc|inflation|cpi|pce|treasury|yield|dollar|nfp|payroll|jobless|gdp|oil|geopolitics)\b/i.test(it.title||it.text||''));
        if (items.length) {
          let filtered = items;
          if (topic) {
            const tLower = topic.toLowerCase();
            const matched = items.filter(it => `${it.title || ''} ${it.text || ''}`.toLowerCase().includes(tLower));
            if (matched.length) filtered = matched;
          }
          const listText = filtered
            .slice(0, 5)
            .map((it, i) => `${i + 1}. ${String(it.title || it.text || '').trim().slice(0, 240)} (${it.source || 'Market Intel'}${it.goldImpact ? ' · ' + it.goldImpact : ''})`)
            .join('\n');
          sections.push(`BERITA FOKUS GOLD & MAKRO ${data.state==='ready'?'TERKINI':'TERSIMPAN (BELUM DIPERBARUI)'}:\n${listText}`);
        }
      }
    } catch (_) {}

    return sections.join('\n\n') || 'Berita dan kalender belum dapat diverifikasi; kondisi makro tidak diketahui.';
  }

  // Smart Context Router — fetches ONLY modules relevant to the user's question (fast + free-tier quota friendly)
  function switchChartTimeframeOnPage(validTf) {
    const buttons = Array.from(document.querySelectorAll('[data-tf], .tf-btn, button'));
    for (const btn of buttons) {
      const ds = String(btn.getAttribute('data-tf') || btn.textContent || '').trim().toUpperCase();
      if (ds === validTf && (btn.closest('#gold-chart-workspace, .gold-price-panel, .tf-switch, .chart-controls') || btn.hasAttribute('data-tf'))) {
        btn.click();
        return true;
      }
    }
    const selectEl = document.querySelector('#timeframe, #home-chart-tf');
    if (selectEl) {
      selectEl.value = validTf;
      selectEl.dispatchEvent(new Event('change', { bubbles: true }));
      const refBtn = document.querySelector('#refresh, #home-chart-refresh');
      if (refBtn) refBtn.click();
      return true;
    }
    return false;
  }

  function downsampleTo16k(inputBuffer, inputSampleRate) {
    if (inputSampleRate === 16000) {
      const pcm16 = new Int16Array(inputBuffer.length);
      for (let i = 0; i < inputBuffer.length; i++) {
        const s = Math.max(-1, Math.min(1, inputBuffer[i]));
        pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
      }
      return pcm16;
    }
    const ratio = inputSampleRate / 16000;
    const newLength = Math.round(inputBuffer.length / ratio);
    const pcm16 = new Int16Array(newLength);
    let offsetResult = 0;
    let offsetInput = 0;
    while (offsetResult < pcm16.length) {
      const nextOffsetInput = Math.round((offsetResult + 1) * ratio);
      let accum = 0;
      let count = 0;
      for (let i = offsetInput; i < nextOffsetInput && i < inputBuffer.length; i++) {
        accum += inputBuffer[i];
        count++;
      }
      const sample = count > 0 ? accum / count : 0;
      const clamped = Math.max(-1, Math.min(1, sample));
      pcm16[offsetResult] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
      offsetResult++;
      offsetInput = nextOffsetInput;
    }
    return pcm16;
  }

  function playPcm24k(base64Data, onSpeakingStateChange) {
    if (!playAudioCtx) return;
    if (playAudioCtx.state === 'suspended') {
      playAudioCtx.resume().catch(() => {});
    }
    const bin = atob(base64Data);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const int16 = new Int16Array(bytes.buffer);
    const float32 = new Float32Array(int16.length);
    for (let i = 0; i < int16.length; i++) float32[i] = int16[i] / 32768.0;

    const buf = playAudioCtx.createBuffer(1, float32.length, 24000);
    buf.getChannelData(0).set(float32);

    const src = playAudioCtx.createBufferSource();
    src.buffer = buf;
    src.connect(playAudioCtx.destination);

    const now = playAudioCtx.currentTime;
    if (nextPlayTime < now) nextPlayTime = now + 0.06;
    activeSources.push(src);
    src.start(nextPlayTime);
    nextPlayTime += buf.duration;
    isStreamingMic = false;
    if (onSpeakingStateChange) onSpeakingStateChange(true);

    src.onended = () => {
      const idx = activeSources.indexOf(src);
      if (idx === -1)return;
      activeSources.splice(idx, 1);
      if (activeSources.length === 0 && onSpeakingStateChange) onSpeakingStateChange(false);
    };
  }

  function stopPlayback() {
    for (const s of activeSources) {
      s.onended=null;try { s.stop(); } catch (_) {}
    }
    activeSources = [];
    if (playAudioCtx) nextPlayTime = playAudioCtx.currentTime;
  }

  function upgradeAssistantPanel() {
    const host = document.getElementById('amy-local-root');
    if (!host) return false;
    if (host.dataset.geminiUpgraded === 'true') return true;
    host.dataset.geminiUpgraded = 'true';

    const panel = host.querySelector('#amy-local-panel');
    const fab = host.querySelector('#amy-local-fab');
    const messages = host.querySelector('#amy-local-messages');
    const form = host.querySelector('form');
    const input = form.querySelector('input');
    const promptsWrap = host.querySelector('.prompts');
    const header = panel.querySelector('header');
    const small = panel.querySelector('small');

    const extraStyle = document.createElement('style');
    extraStyle.textContent = `
      #amy-local-panel small { display: none !important; }
      #amy-local-panel header {
        padding: 12px 14px !important;
        background: rgba(12, 18, 34, 0.92) !important;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        align-items: center;
        width: 100% !important;
        max-width: none !important;
        margin: 0 !important;
        box-sizing: border-box;
      }
      #amy-local-panel .amy-brand-title {
        color: #f8fafc;
        font-weight: 800;
        font-size: 14.5px;
        letter-spacing: 0.02em;
      }
      #amy-local-panel.amy-minimized {
        height: auto !important;
        max-height: none !important;
        width: min(320px, calc(100vw - 24px)) !important;
      }
      #amy-local-panel.amy-minimized .prompts,
      #amy-local-panel.amy-minimized #amy-local-messages,
      #amy-local-panel.amy-minimized form,
      #amy-local-panel.amy-minimized #amy-attach-preview,
      #amy-local-panel.amy-minimized #amy-orb-hero {
        display: none !important;
      }

      /* FULLSCREEN BUBBLE ORB MODE */
      #amy-local-root {
        position: relative !important;
        z-index: 2147483640 !important;
        pointer-events: auto !important;
      }
      #amy-local-panel { pointer-events: auto !important; overscroll-behavior: none !important; }
      #amy-local-panel.amy-bubble-fullscreen {
        position: fixed !important;
        inset: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        width: 100vw !important;
        height: 100dvh !important;
        max-height: 100dvh !important;
        border-radius: 0 !important;
        border: none !important;
        background: radial-gradient(circle at 50% 18%, rgba(37, 35, 92, 0.88) 0%, rgba(10, 14, 26, 0.98) 54%, rgba(5, 8, 15, 1) 100%) !important;
        z-index: 2147483645 !important;
        pointer-events: auto !important;
      }
      #amy-local-panel.amy-bubble-fullscreen * { pointer-events: auto; }
      #amy-local-panel.amy-bubble-fullscreen header {
        width: 100% !important;
        max-width: none !important;
        margin: 0 !important;
        padding: 14px 20px !important;
      }
      #amy-local-panel.amy-bubble-fullscreen .prompts,
      #amy-local-panel.amy-bubble-fullscreen #amy-local-messages,
      #amy-local-panel.amy-bubble-fullscreen form,
      #amy-local-panel.amy-bubble-fullscreen #amy-attach-preview {
        width: 100%;
        max-width: 780px;
        margin-inline: auto;
        box-sizing: border-box;
      }
      #amy-local-panel.amy-bubble-fullscreen form {
        border-radius: 16px 16px 0 0;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
      }
      #amy-orb-hero {
        display: none;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 14px 16px 12px;
        text-align: center;
        position: relative;
        flex-shrink: 0;
        border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        width: 100%;
        box-sizing: border-box;
        transition: padding 0.2s ease, gap 0.2s ease;
      }
      #amy-local-panel.amy-bubble-fullscreen #amy-orb-hero { display: flex; }
      #amy-local-panel.amy-bubble-fullscreen.amy-orb-compact #amy-orb-hero {
        flex-direction: row !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 10px !important;
        padding: 8px 14px !important;
        text-align: left !important;
      }
      #amy-local-panel.amy-bubble-fullscreen.amy-orb-compact .amy-bubble-stage {
        width: 40px !important;
        height: 40px !important;
        margin: 0 !important;
        flex-shrink: 0 !important;
      }
      #amy-local-panel.amy-bubble-fullscreen.amy-orb-compact .amy-bubble-halo {
        inset: -4px !important;
        filter: blur(8px) !important;
      }
      #amy-local-panel.amy-bubble-fullscreen.amy-orb-compact .amy-bubble-core {
        width: 34px !important;
        height: 34px !important;
      }
      #amy-local-panel.amy-bubble-fullscreen.amy-orb-compact .amy-bubble-core .orb-spark {
        font-size: 14px !important;
      }
      #amy-local-panel.amy-bubble-fullscreen.amy-orb-compact .amy-orb-title {
        flex: 1 !important;
        min-width: 0 !important;
        margin-top: 0 !important;
        font-size: 12px !important;
        white-space: nowrap !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
      }
      #amy-local-panel.amy-bubble-fullscreen.amy-orb-compact .amy-vu-wrap {
        display: none !important;
      }
      #amy-local-panel.amy-bubble-fullscreen.amy-orb-compact .amy-orb-controls {
        margin-top: 0 !important;
        flex-shrink: 0 !important;
      }
      #amy-local-panel.amy-bubble-fullscreen.amy-orb-compact .amy-orb-btn {
        padding: 6px 11px !important;
        font-size: 11px !important;
      }
      .amy-bubble-stage {
        position: relative;
        width: 122px;
        height: 122px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 2px 0 6px;
        cursor: pointer;
        user-select: none;
      }
      .amy-bubble-halo {
        position: absolute;
        inset: -10px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(245, 196, 81, 0.38) 0%, rgba(99, 102, 241, 0.25) 48%, transparent 72%);
        filter: blur(16px);
        transition: transform 0.18s ease, opacity 0.25s ease, background 0.25s ease;
        opacity: 0.65;
      }
      .amy-bubble-ring {
        position: absolute;
        inset: 3px;
        border-radius: 50%;
        border: 1.5px solid rgba(245, 196, 81, 0.32);
        box-shadow: 0 0 24px rgba(245, 196, 81, 0.18), inset 0 0 14px rgba(99, 102, 241, 0.22);
        animation: amyBubblePulse 3.2s infinite ease-in-out;
      }
      .amy-bubble-core {
        position: relative;
        width: 92px;
        height: 92px;
        border-radius: 50%;
        background: radial-gradient(circle at 32% 28%, #fde68a 0%, #f59e0b 26%, #6366f1 68%, #0f172a 100%);
        box-shadow: 0 0 32px rgba(245, 196, 81, 0.4), 0 0 54px rgba(99, 102, 241, 0.3), inset 0 3px 14px rgba(255, 255, 255, 0.65), inset 0 -8px 20px rgba(15, 23, 42, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        transition: transform 0.12s ease-out, box-shadow 0.25s ease, background 0.25s ease;
      }
      .amy-bubble-core .orb-spark {
        font-size: 30px;
        line-height: 1;
        color: #fff;
        filter: drop-shadow(0 2px 8px rgba(0, 0, 0, 0.45));
      }
      .amy-bubble-stage.listening .amy-bubble-halo {
        opacity: 0.95;
        background: radial-gradient(circle, rgba(16, 185, 129, 0.65) 0%, rgba(6, 182, 212, 0.42) 52%, transparent 74%);
      }
      .amy-bubble-stage.listening .amy-bubble-core {
        background: radial-gradient(circle at 32% 28%, #a7f3d0 0%, #10b981 30%, #0284c7 72%, #0f172a 100%);
        box-shadow: 0 0 38px rgba(16, 185, 129, 0.6), inset 0 3px 14px rgba(255, 255, 255, 0.75);
      }
      .amy-bubble-stage.speaking .amy-bubble-halo {
        opacity: 1;
        background: radial-gradient(circle, rgba(236, 72, 153, 0.68) 0%, rgba(245, 196, 81, 0.48) 52%, transparent 75%);
        animation: amyBubbleSpeak 0.9s infinite alternate ease-in-out;
      }
      .amy-bubble-stage.speaking .amy-bubble-core {
        background: radial-gradient(circle at 32% 28%, #fbcfe8 0%, #ec4899 30%, #f59e0b 70%, #1e1b4b 100%);
        box-shadow: 0 0 44px rgba(236, 72, 153, 0.7), inset 0 3px 16px rgba(255, 255, 255, 0.8);
        animation: amyCoreSpeak 0.65s infinite alternate ease-in-out;
      }
      .amy-bubble-stage.thinking .amy-bubble-halo {
        opacity: 0.95;
        background: radial-gradient(circle, rgba(245, 158, 11, 0.7) 0%, rgba(99, 102, 241, 0.5) 55%, transparent 75%);
      }
      @keyframes amyBubblePulse { 0%, 100% { transform: scale(0.98); opacity: 0.7; } 50% { transform: scale(1.05); opacity: 1; } }
      @keyframes amyBubbleSpeak { 0% { transform: scale(1.02); } 100% { transform: scale(1.24); } }
      @keyframes amyCoreSpeak { 0% { transform: scale(0.98); } 100% { transform: scale(1.08); } }
      @keyframes amyDotBounce { 0%, 80%, 100% { transform: translateY(0); opacity: 0.45; } 40% { transform: translateY(-4px); opacity: 1; } }

      .amy-orb-title { font-size: 13px; font-weight: 700; letter-spacing: 0.02em; color: #e2e8f0; margin-top: 2px; }
      .amy-vu-wrap { width: 140px; height: 4px; background: rgba(255, 255, 255, 0.08); border-radius: 999px; overflow: hidden; margin-top: 7px; }
      .amy-vu-fill { height: 100%; width: 0%; background: linear-gradient(90deg, #10b981, #38bdf8, #f5c451); border-radius: 999px; transition: width 0.08s ease; }
      .amy-orb-controls { display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 10px; }
      .amy-orb-btn {
        border-radius: 999px !important;
        padding: 8px 16px !important;
        font-size: 12px !important;
        font-weight: 700 !important;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: rgba(255, 255, 255, 0.07) !important;
        color: #f8fafc !important;
        border: 1px solid rgba(255, 255, 255, 0.14) !important;
      }
      .amy-orb-btn.call-active {
        background: linear-gradient(135deg, #ef4444, #dc2626) !important;
        color: #fff !important;
        border-color: rgba(239, 68, 68, 0.75) !important;
      }
      .amy-orb-btn.muted-btn {
        background: rgba(239, 68, 68, 0.18) !important;
        color: #fca5a5 !important;
        border-color: rgba(239, 68, 68, 0.45) !important;
      }

      /* Quick Chips */
      #amy-local-panel .prompts {
        display: flex !important;
        flex-wrap: nowrap !important;
        overflow-x: auto !important;
        gap: 6px !important;
        padding: 8px 12px !important;
        scrollbar-width: none;
        border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        flex-shrink: 0;
      }
      #amy-local-panel .prompts::-webkit-scrollbar { display: none; }
      #amy-local-panel .prompts button {
        white-space: nowrap !important;
        flex-shrink: 0 !important;
        border-radius: 999px !important;
        padding: 6px 12px !important;
        min-height: 0 !important;
        height: auto !important;
        line-height: 1.2 !important;
        font-size: 11.5px !important;
        font-weight: 600 !important;
        background: rgba(255, 255, 255, 0.06) !important;
        color: #cbd5e1 !important;
        border: 1px solid rgba(255, 255, 255, 0.12) !important;
      }
      #amy-local-panel .prompts button:hover {
        border-color: rgba(245, 196, 81, 0.55) !important;
        color: #fef08a !important;
      }

      .amy-status-dot { width: 8px; height: 8px; border-radius: 50%; background: #10b981; box-shadow: 0 0 8px #10b981; display: inline-block; flex-shrink: 0; }
      .amy-status-dot.live { background: #ef4444; box-shadow: 0 0 10px #ef4444; animation: aiSparkBreathe 1.4s infinite ease-in-out; }

      /* Messages */
      #amy-local-messages {
        flex: 1 1 auto !important;
        min-height: 0 !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        -webkit-overflow-scrolling: touch;
        overscroll-behavior: contain !important;
        overscroll-behavior-y: contain !important;
        touch-action: pan-y !important;
        padding: 12px 14px !important;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      #amy-local-messages p {
        margin: 0 !important;
        padding: 11px 14px !important;
        border-radius: 16px !important;
        font-size: 13.5px !important;
        line-height: 1.55 !important;
        max-width: 92%;
        position: relative;
      }
      .amy-msg-user {
        align-self: flex-end;
        background: linear-gradient(135deg, rgba(245, 196, 81, 0.22), rgba(245, 196, 81, 0.1)) !important;
        border: 1px solid rgba(245, 196, 81, 0.35) !important;
        border-bottom-right-radius: 4px !important;
        color: #fef3c7 !important;
      }
      .amy-msg-ai {
        align-self: flex-start;
        background: rgba(255, 255, 255, 0.055) !important;
        border: 1px solid rgba(255, 255, 255, 0.1) !important;
        border-bottom-left-radius: 4px !important;
        color: #f1f5f9 !important;
      }
      .amy-msg-ai strong { color: #fde68a; font-weight: 700; }
      .amy-inline-code {
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 5px;
        padding: 1px 5px;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 12px;
      }
      .amy-code-block {
        background: rgba(5, 9, 18, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 10px;
        padding: 9px 11px;
        margin: 8px 0;
        overflow-x: auto;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 12px;
        line-height: 1.45;
        color: #e2e8f0;
      }
      .amy-msg-footer {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        margin-top: 6px;
        gap: 6px;
      }
      .amy-copy-btn {
        background: transparent !important;
        border: 1px solid rgba(255, 255, 255, 0.14) !important;
        color: #94a3b8 !important;
        border-radius: 7px !important;
        padding: 4px 10px !important;
        min-height: 0 !important;
        height: auto !important;
        line-height: 1.2 !important;
        font-size: 11px !important;
        font-weight: 600 !important;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .amy-copy-btn:hover {
        color: #f5c451 !important;
        border-color: rgba(245, 196, 81, 0.45) !important;
        background: rgba(245, 196, 81, 0.1) !important;
      }
      .amy-typing-bubble {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        color: #cbd5e1 !important;
        font-size: 12.5px !important;
      }
      .amy-typing-dots { display: inline-flex; gap: 4px; align-items: center; }
      .amy-typing-dots span {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #f5c451;
        display: inline-block;
        animation: amyDotBounce 1.2s infinite ease-in-out;
      }
      .amy-typing-dots span:nth-child(2) { animation-delay: 0.16s; }
      .amy-typing-dots span:nth-child(3) { animation-delay: 0.32s; }

      .amy-msg-img {
        display: block;
        max-width: 100%;
        max-height: 170px;
        border-radius: 10px;
        margin-bottom: 6px;
        border: 1px solid rgba(255, 255, 255, 0.15);
      }
      .amy-action-link {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: 6px;
        padding: 6px 12px;
        background: linear-gradient(135deg, rgba(245, 196, 81, 0.2), rgba(245, 196, 81, 0.08)) !important;
        border: 1px solid rgba(245, 196, 81, 0.42) !important;
        border-radius: 10px !important;
        color: #fef08a !important;
        font-weight: 700 !important;
        font-size: 12px !important;
        text-decoration: none !important;
        cursor: pointer;
        transition: all 0.18s ease;
      }
      .amy-action-link:hover {
        background: linear-gradient(135deg, rgba(245, 196, 81, 0.34), rgba(245, 196, 81, 0.16)) !important;
        border-color: #f5c451 !important;
        transform: translateY(-1px);
      }
      #amy-attach-preview {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 12px;
        background: rgba(15, 23, 42, 0.9);
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        font-size: 11px;
        color: #fde68a;
      }
      #amy-attach-preview img { width: 34px; height: 34px; object-fit: cover; border-radius: 6px; border: 1px solid rgba(245, 196, 81, 0.5); }
      .amy-hdr-btn {
        width: 32px !important;
        height: 32px !important;
        padding: 0 !important;
        border-radius: 9px !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        background: rgba(255, 255, 255, 0.06) !important;
        color: #cbd5e1 !important;
        border: 1px solid rgba(255, 255, 255, 0.1) !important;
        cursor: pointer;
      }
      .amy-hdr-btn:hover {
        background: rgba(245, 196, 81, 0.18) !important;
        color: #f5c451 !important;
        border-color: rgba(245, 196, 81, 0.4) !important;
      }
      #amy-local-panel form {
        gap: 6px !important;
        padding: 10px 10px !important;
        align-items: center;
      }
      #amy-local-panel form input {
        font-size: 13.5px !important;
        padding: 8px 11px !important;
      }
      .amy-bar-btn {
        width: 34px !important;
        height: 34px !important;
        padding: 0 !important;
        border-radius: 10px !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        flex-shrink: 0 !important;
        background: rgba(255, 255, 255, 0.06) !important;
        color: #e2e8f0 !important;
        border: 1px solid rgba(255, 255, 255, 0.12) !important;
      }
      .amy-bar-btn.active-mic {
        background: rgba(239, 68, 68, 0.25) !important;
        color: #fca5a5 !important;
        border-color: rgba(239, 68, 68, 0.7) !important;
      }
      .amy-send-btn {
        width: 36px !important;
        height: 34px !important;
        padding: 0 !important;
        border-radius: 10px !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        flex-shrink: 0 !important;
        background: linear-gradient(135deg, #f5c451, #d97706) !important;
        color: #090d16 !important;
        border: none !important;
      }

      /* Mobile 360x820 (1080x2460 @ DPR 3) Calibration */
      @media (max-width: 440px) {
        #amy-local-panel:not(.amy-bubble-fullscreen) {
          left: 8px !important;
          right: 8px !important;
          width: auto !important;
          bottom: 80px !important;
          max-height: calc(100dvh - 102px) !important;
          border-radius: 18px !important;
        }
        #amy-local-panel .prompts {
          flex-wrap: wrap !important;
          overflow-x: visible !important;
          gap: 5px !important;
          padding: 7px 10px !important;
        }
        #amy-local-panel .prompts button {
          padding: 5px 9px !important;
          font-size: 11px !important;
        }
        #amy-local-panel form {
          gap: 5px !important;
          padding: 8px 8px !important;
        }
        #amy-local-panel form input {
          font-size: 13px !important;
          padding: 8px 9px !important;
        }
        .amy-bar-btn {
          width: 32px !important;
          height: 32px !important;
        }
        .amy-send-btn {
          width: 34px !important;
          height: 32px !important;
        }
      }

      /* FULL LIGHT MODE OVERRIDES (data-amyfx-theme="light" & data-theme="light") */
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) #amy-local-fab {
        background: linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%) !important;
        color: #0f172a !important;
        border: 1px solid rgba(180, 122, 14, 0.45) !important;
        box-shadow: 0 12px 30px rgba(15, 23, 42, 0.16), 0 0 14px rgba(217, 119, 6, 0.16) !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) #amy-local-fab .ai-spark {
        color: #d97706 !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) #amy-local-panel {
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(248, 250, 252, 0.99) 100%) !important;
        border: 1px solid rgba(15, 23, 42, 0.14) !important;
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.18), 0 0 0 1px rgba(217, 119, 6, 0.12) !important;
        color: #0f172a !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) #amy-local-panel.amy-bubble-fullscreen {
        background: radial-gradient(circle at 50% 14%, rgba(254, 243, 199, 0.55) 0%, #f8fafc 48%, #f1f5f9 100%) !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) #amy-local-panel header {
        background: rgba(255, 255, 255, 0.94) !important;
        border-bottom: 1px solid rgba(15, 23, 42, 0.1) !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) #amy-local-panel .amy-brand-title {
        color: #0f172a !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) .amy-hdr-btn {
        background: #f1f5f9 !important;
        color: #334155 !important;
        border: 1px solid rgba(15, 23, 42, 0.12) !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) .amy-hdr-btn:hover {
        background: #fef3c7 !important;
        color: #b45309 !important;
        border-color: rgba(217, 119, 6, 0.4) !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) #amy-orb-hero {
        border-bottom: 1px solid rgba(15, 23, 42, 0.08) !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) .amy-orb-title {
        color: #1e293b !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) .amy-vu-wrap {
        background: rgba(15, 23, 42, 0.1) !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) .amy-orb-btn {
        background: #ffffff !important;
        color: #0f172a !important;
        border: 1px solid rgba(15, 23, 42, 0.16) !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) #amy-local-panel .prompts {
        border-bottom: 1px solid rgba(15, 23, 42, 0.08) !important;
        background: rgba(248, 250, 252, 0.9) !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) #amy-local-panel .prompts button {
        background: #ffffff !important;
        color: #334155 !important;
        border: 1px solid rgba(15, 23, 42, 0.14) !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) #amy-local-panel .prompts button:hover {
        background: #fef3c7 !important;
        color: #92400e !important;
        border-color: rgba(217, 119, 6, 0.5) !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) .amy-msg-user {
        background: linear-gradient(135deg, #fef3c7, #fde68a) !important;
        border: 1px solid rgba(180, 122, 14, 0.35) !important;
        color: #0f172a !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) .amy-msg-ai {
        background: #ffffff !important;
        border: 1px solid rgba(15, 23, 42, 0.1) !important;
        color: #1e293b !important;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) .amy-msg-ai strong {
        color: #92400e !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) .amy-inline-code {
        background: #f1f5f9 !important;
        border-color: rgba(15, 23, 42, 0.14) !important;
        color: #0f172a !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) .amy-code-block {
        background: #0f172a !important;
        color: #f8fafc !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) .amy-copy-btn {
        color: #64748b !important;
        border-color: rgba(15, 23, 42, 0.14) !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) .amy-copy-btn:hover {
        color: #b45309 !important;
        border-color: rgba(217, 119, 6, 0.45) !important;
        background: #fef3c7 !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) .amy-action-link {
        background: #fef3c7 !important;
        border: 1px solid rgba(180, 122, 14, 0.4) !important;
        color: #92400e !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) .amy-typing-bubble {
        color: #475569 !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) #amy-local-panel form {
        background: rgba(255, 255, 255, 0.96) !important;
        border-top: 1px solid rgba(15, 23, 42, 0.1) !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) #amy-local-panel form input {
        background: #f8fafc !important;
        color: #0f172a !important;
        border: 1px solid rgba(15, 23, 42, 0.16) !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) #amy-local-panel form input::placeholder {
        color: #64748b !important;
      }
      :is(html[data-amyfx-theme="light"], html[data-theme="light"]) .amy-bar-btn {
        background: #f1f5f9 !important;
        color: #334155 !important;
        border: 1px solid rgba(15, 23, 42, 0.12) !important;
      }
    `;
    document.head.appendChild(extraStyle);

    header.innerHTML = `
      <div style="flex:1;min-width:0;display:flex;align-items:center;gap:8px">
        <span id="amy-gemini-dot" class="amy-status-dot"></span>
        <strong class="amy-brand-title">✦ AMY</strong>
      </div>
      <button type="button" id="amy-btn-fullbubble" class="amy-hdr-btn" title="Layar Penuh / Normal">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
      </button>
      <button type="button" id="amy-btn-min" class="amy-hdr-btn" title="Kecilkan Panel">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>
      </button>
      <button type="button" id="amy-btn-clear" class="amy-hdr-btn" title="Bersihkan Obrolan">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
      </button>
      <button type="button" id="amy-local-close" class="amy-hdr-btn" aria-label="Tutup asisten" title="Tutup">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    `;

    small.textContent = '';

    const orbHero = document.createElement('div');
    orbHero.id = 'amy-orb-hero';
    orbHero.innerHTML = `
      <div class="amy-bubble-stage" id="amy-bubble-stage" title="Ketuk gelembung untuk bicara atau menjawab langsung">
        <div class="amy-bubble-halo" id="amy-bubble-halo"></div>
        <div class="amy-bubble-ring"></div>
        <div class="amy-bubble-core" id="amy-bubble-core">
          <span class="orb-spark">✦</span>
        </div>
      </div>
      <div class="amy-orb-title" id="amy-orb-title">Ketuk Gelembung untuk Bicara</div>
      <div class="amy-vu-wrap"><div class="amy-vu-fill" id="amy-vu-fill"></div></div>
      <div class="amy-orb-controls">
        <button type="button" id="amy-orb-call-btn" class="amy-orb-btn">Mulai Suara</button>
        <button type="button" id="amy-orb-mute-btn" class="amy-orb-btn" hidden>Mic Aktif</button>
      </div>
    `;
    panel.insertBefore(orbHero, promptsWrap);

    const modeBar=document.createElement('div');modeBar.className='prompts';modeBar.setAttribute('aria-label','Mode Amy');
    for(const [id,label] of [['asisten','Asisten'],['mentor','Mentor'],['latihan','Latihan']]){
      const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',String(activeMode===id));
      b.dataset.mode=id;
      b.onclick=()=>{stopLiveVoice();activeMode=id;for(const el of modeBar.querySelectorAll('[data-mode]'))el.setAttribute('aria-pressed',String(el===b));if(pref.checked)root.AmyLivePolicy?.writePrefs(localStorage,{optIn:true,mode:id});};modeBar.appendChild(b);
    }
    const pref=document.createElement('input');pref.type='checkbox';pref.id='amy-mode-pref';
    const prefLabel=document.createElement('label');prefLabel.append(pref,document.createTextNode(' Ingat mode di perangkat ini'));modeBar.append(prefLabel);
    pref.onchange=()=>root.AmyLivePolicy?.writePrefs(localStorage,{optIn:pref.checked,mode:activeMode});
    loadPolicy().then(policy=>{if(!policy)return;const p=policy.readPrefs(localStorage);pref.checked=p.optIn;if(p.optIn){activeMode=p.mode;for(const b of modeBar.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===activeMode));}});
    panel.insertBefore(modeBar,promptsWrap);
    const policyNote=document.createElement('small');policyNote.textContent='Suara diproses Google. Jangan ucapkan informasi pribadi atau rahasia. Jurnal, lot, dan progres pribadi hanya lokal.';panel.insertBefore(policyNote,promptsWrap);

    let dictationId='',recognition=null,lastPublicReply='';
    const localVoiceBar=document.createElement('div');localVoiceBar.className='prompts';
    const dictationBtn=document.createElement('button');dictationBtn.type='button';dictationBtn.textContent='Dikte teks';
    const speakBtn=document.createElement('button');speakBtn.type='button';speakBtn.textContent='Bacakan info publik';speakBtn.disabled=true;
    const browserRecognizer=root.SpeechRecognition||root.webkitSpeechRecognition;
    const nativeDictation=typeof root.Android?.amyStartDictation==='function';
    dictationBtn.disabled=!nativeDictation&&!browserRecognizer;
    function setPublicReply(text){lastPublicReply=String(text||'').slice(0,2000);speakBtn.disabled=!lastPublicReply||(!root.Android?.amySpeakPublic&&!root.speechSynthesis);}
    function cancelSpeech(preserveDictation=false){
      root.Android?.amyStopSpeech?.();root.speechSynthesis?.cancel?.();
      if(!preserveDictation){dictationId='';if(recognition){recognition.abort();recognition=null;}}
    }
    root.AmyLiveDictationResult=(id,text)=>{
      if(id!==dictationId)return;dictationId='';recognition=null;
      if(!panel.hidden&&text){input.value=String(text).slice(0,2000);input.focus();}
    };
    dictationBtn.onclick=()=>{
      if(dictationId||!confirm('Dikte memakai layanan suara perangkat; suara mungkin diproses penyedia layanan. Jangan ucapkan data pribadi. Lanjut?'))return;
      stopLiveVoice();const id=crypto.randomUUID?.()||String(Date.now())+'-local';dictationId=id;
      if(nativeDictation){root.Android.amyStartDictation(id);return;}
      try{const r=new browserRecognizer();recognition=r;r.lang='id-ID';r.interimResults=false;
        r.onresult=e=>root.AmyLiveDictationResult(id,e.results?.[0]?.[0]?.transcript||'');
        r.onerror=r.onend=()=>{if(dictationId===id){dictationId='';recognition=null;}};
        r.start();
      }catch{dictationId='';recognition=null;}
    };
    speakBtn.onclick=()=>{
      const text=lastPublicReply;
      if(!text||panel.hidden||!confirm('Bacakan informasi publik ini dengan layanan suara perangkat?'))return;
      cancelSpeech();
      if(root.Android?.amySpeakPublic){root.Android.amySpeakPublic(text);return;}
      if(root.speechSynthesis){const u=new SpeechSynthesisUtterance(text);u.lang='id-ID';root.speechSynthesis.speak(u);}
    };
    localVoiceBar.append(dictationBtn,speakBtn);panel.insertBefore(localVoiceBar,promptsWrap);
    const attachBar = document.createElement('div');
    attachBar.id = 'amy-attach-preview';
    attachBar.hidden = true;
    panel.insertBefore(attachBar, form);

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.hidden = true;
    panel.appendChild(fileInput);

    const btnChartSnap = document.createElement('button');
    btnChartSnap.type = 'button';
    btnChartSnap.className = 'amy-bar-btn';
    btnChartSnap.title = 'Analisa Chart Gold di layar';
    btnChartSnap.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f5c451" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`;

    const btnAttach = document.createElement('button');
    btnAttach.type = 'button';
    btnAttach.className = 'amy-bar-btn';
    btnAttach.title = 'Lampirkan gambar chart';
    btnAttach.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>`;

    const btnVoice = document.createElement('button');
    btnVoice.type = 'button';
    btnVoice.id = 'amy-btn-voice';
    btnVoice.className = 'amy-bar-btn';
    btnVoice.title = 'Suara Live (Aoede)';
    btnVoice.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>`;

    const submitBtnEl = form.querySelector('button[type="submit"]');
    submitBtnEl.className = 'amy-send-btn';
    submitBtnEl.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>`;

    input.placeholder = 'Tanya Gold, Jurnal, Lot…';
    btnChartSnap.hidden=true;
    form.insertBefore(btnChartSnap, input);
    btnAttach.hidden=true;
    form.insertBefore(btnAttach, input);
    form.insertBefore(btnVoice, submitBtnEl);

    const statusDot = header.querySelector('#amy-gemini-dot');
    const closeBtn = header.querySelector('#amy-local-close');
    const fullBubbleBtn = header.querySelector('#amy-btn-fullbubble');
    const minBtn = header.querySelector('#amy-btn-min');
    const clearBtn = header.querySelector('#amy-btn-clear');

    const bubbleStage = orbHero.querySelector('#amy-bubble-stage');
    const bubbleCore = orbHero.querySelector('#amy-bubble-core');
    const orbTitle = orbHero.querySelector('#amy-orb-title');
    const vuFill = orbHero.querySelector('#amy-vu-fill');
    const orbCallBtn = orbHero.querySelector('#amy-orb-call-btn');
    const orbMuteBtn = orbHero.querySelector('#amy-orb-mute-btn');

    function setOrbVisualState(mode, titleText) {
      bubbleStage.className = 'amy-bubble-stage' + (mode ? ' ' + mode : '');
      if (titleText) orbTitle.textContent = titleText;
      if (statusDot) {
        statusDot.className = 'amy-status-dot' + (isLiveConnected || mode ? ' live' : '');
      }
    }

    let compactToggleCooldownUntil = 0;
    function isMessagesNearBottom(threshold = 96) {
      const dist = messages.scrollHeight - messages.scrollTop - messages.clientHeight;
      return dist <= threshold;
    }
    function scrollMessagesToBottom(force = false) {
      if (force || isMessagesNearBottom(96)) {
        messages.scrollTop = messages.scrollHeight;
      }
    }
    function setCompactOrb(compact) {
      const next = Boolean(compact && isBubbleFullscreen);
      if (panel.classList.contains('amy-orb-compact') === next) return;
      compactToggleCooldownUntil = Date.now() + 340;
      panel.classList.toggle('amy-orb-compact', next);
    }
    messages.addEventListener('scroll', () => {
      if (!isBubbleFullscreen || Date.now() < compactToggleCooldownUntil) return;
      const overflow = messages.scrollHeight - messages.clientHeight;
      if (overflow <= 64) {
        if (panel.classList.contains('amy-orb-compact')) setCompactOrb(false);
        return;
      }
      const distFromBottom = messages.scrollHeight - messages.scrollTop - messages.clientHeight;
      if (distFromBottom > 48) {
        setCompactOrb(true);
      } else if (distFromBottom <= 8) {
        setCompactOrb(false);
      }
    }, { passive: true });

    function setBubbleFullscreen(enabled) {
      isBubbleFullscreen = Boolean(enabled);
      panel.classList.remove('amy-minimized');
      if (isBubbleFullscreen) {
        try { if (typeof window.AmyFXCloseVideoReel === 'function') window.AmyFXCloseVideoReel(); } catch (_) {}
        document.querySelectorAll('dialog[open]').forEach(d => {
          if (!d.closest('#amy-local-root')) {
            try { d.close(); } catch (_) {}
            d.removeAttribute('open');
            if (d.classList.contains('amy-reel-dialog')) d.style.display = 'none';
          }
        });
        panel.classList.add('amy-bubble-fullscreen');
        window.AmyScrollGuard?.lock?.('amy-live');
      } else {
        panel.classList.remove('amy-bubble-fullscreen');
        panel.classList.remove('amy-orb-compact');
      }
      setTimeout(() => { scrollMessagesToBottom(true); }, 60);
    }

    fullBubbleBtn.onclick = () => setBubbleFullscreen(!isBubbleFullscreen);
    closeBtn.onclick = () => {
      stopLiveVoice();
      setBubbleFullscreen(false);
      panel.hidden = true;
      fab.hidden = false;
      window.AmyScrollGuard?.unlock?.('amy-live');
    };
    minBtn.onclick = () => {
      if (isBubbleFullscreen) setBubbleFullscreen(false);
      panel.classList.toggle('amy-minimized');
      if (panel.classList.contains('amy-minimized')) {
        window.AmyScrollGuard?.unlock?.('amy-live');
      } else {
        window.AmyScrollGuard?.lock?.('amy-live');
      }
    };

    // Clean, non-spammy action links strictly aligned with user intent & existing routes
    function resolveActionLinks(intents, replyText) {
      if (!intents || !intents.modules.length || isTransientErrorReply(replyText)) return [];
      const curPath = window.location.pathname || '';
      const links = [];

      const addIfNotCurrent = (label, path) => {
        if (curPath.endsWith('/' + path) || curPath.endsWith(path)) return;
        links.push({ label, path });
      };

      for (const mod of intents.modules) {
        if (mod === 'mapping') addIfNotCurrent('📈 Buka Chart Gold & Mapping', 'apps/mapping/index.html');
        if (mod === 'market_intel') addIfNotCurrent('📰 Buka Berita & Kalender', 'apps/market-intel/index.html');
        if (mod === 'journal') addIfNotCurrent('📓 Buka Jurnal & Habits', 'apps/journal/index.html');
        if (mod === 'risk_calc') addIfNotCurrent('🧮 Buka Kalkulator Lot', 'apps/mapping/index.html?tool=lot-calc');
        if (mod === 'practice') addIfNotCurrent('🎯 Buka Trading Practice (100 Kasus)', 'apps/academy/trading-practice/index.html');
        if (mod === 'academy') addIfNotCurrent('🎓 Buka Amy FX Academy', 'apps/academy/index.html');
      }

      const unique = [];
      const seen = new Set();
      for (const l of links) {
        if (!seen.has(l.path)) {
          seen.add(l.path);
          unique.push(l);
        }
      }
      return unique.slice(0, 2);
    }

    let typingBubbleEl = null;
    function showTypingIndicator() {
      removeTypingIndicator();
      const p = document.createElement('p');
      p.className = 'amy-msg-ai amy-typing-bubble';
      p.innerHTML = `<span class="amy-typing-dots"><span></span><span></span><span></span></span><span>AMY sedang menganalisa…</span>`;
      const wasNearBottom = isMessagesNearBottom(96);
      messages.appendChild(p);
      if (wasNearBottom) messages.scrollTop = messages.scrollHeight;
      typingBubbleEl = p;
    }
    function removeTypingIndicator() {
      if (typingBubbleEl) {
        typingBubbleEl.remove();
        typingBubbleEl = null;
      }
    }

    function renderBubble(role, text, opts = {}) {
      const shouldAutoScroll = opts.forceScroll !== undefined
        ? Boolean(opts.forceScroll)
        : (role === 'user' || isMessagesNearBottom(96));
      const p = document.createElement('p');
      p.className = role === 'user' ? 'amy-msg-user' : 'amy-msg-ai';

      if (opts.imageBase64) {
        const img = document.createElement('img');
        img.className = 'amy-msg-img';
        img.src = 'data:image/jpeg;base64,' + opts.imageBase64;
        img.alt = 'Chart';
        p.appendChild(img);
      }

      const body = document.createElement('span');
      const rawClean =
        role === 'user'
          ? String(text || '').replace(/^Sayang:\s*/i, '').trim()
          : String(text || '').replace(/^✦\s*AMY:\s*/i, '').trim();

      if (role === 'user' || opts.plainText) {
        body.textContent = opts.plainText ? cleanPlainText(rawClean) : rawClean;
      } else {
        body.innerHTML = formatMarkdownSafeHtml(rawClean);
      }
      p.appendChild(body);

      if (Array.isArray(opts.links) && opts.links.length) {
        const linkWrap = document.createElement('div');
        linkWrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;';
        const seenPaths = new Set();
        opts.links.forEach(l => {
          if (!l || !l.path || seenPaths.has(l.path)) return;
          seenPaths.add(l.path);
          try {
            const a = document.createElement('a');
            a.className = 'amy-action-link';
            a.textContent = l.label || 'Buka Halaman';
            const targetUrl = resolveAppUrl(l.path);
            a.href = targetUrl;
            a.onclick = e => {
              e.preventDefault();
              stopLiveVoice();
              window.location.href = targetUrl;
            };
            linkWrap.appendChild(a);
          } catch (_) {}
        });
        if (linkWrap.children.length) p.appendChild(linkWrap);
      }

      if (role !== 'user' && !opts.hideCopy && rawClean.length > 12) {
        const footer = document.createElement('div');
        footer.className = 'amy-msg-footer';
        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'amy-copy-btn';
        copyBtn.textContent = 'Salin';
        copyBtn.onclick = async () => {
          const toCopy = cleanPlainText(rawClean);
          try {
            await navigator.clipboard.writeText(toCopy);
            copyBtn.textContent = 'Tersalin ✓';
            setTimeout(() => { copyBtn.textContent = 'Salin'; }, 1600);
          } catch (_) {
            copyBtn.textContent = 'Gagal';
            setTimeout(() => { copyBtn.textContent = 'Salin'; }, 1200);
          }
        };
        footer.appendChild(copyBtn);
        p.appendChild(footer);
      }

      messages.appendChild(p);
      while (messages.children.length > 40) messages.firstChild.remove();
      if (shouldAutoScroll) messages.scrollTop = messages.scrollHeight;
      return body;
    }

    function restoreSavedChat() {
      messages.innerHTML = '';
      setCompactOrb(false);
      const saved = loadHistory();
      if (!saved.length) {
        renderBubble(
          'model',
          'Halo Sayang! Saya **✦ AMY**, asisten khusus trading **XAU/USD** yang terhubung langsung ke **Chart Gold**, **Berita & Kalender**, **Jurnal & Habits**, **Hitung Lot**, dan **Practice**.\nMau cek apa hari ini?',
          { hideCopy: true, forceScroll: true }
        );
        return;
      }
      for (const item of saved) {
        renderBubble(item.role, item.text, { forceScroll: true });
      }
    }

    clearBtn.onclick = () => {
      saveHistory([]);
      restoreSavedChat();
    };

    function setPendingAttachment(base64, label) {
      pendingImageBase64 = base64;
      pendingImageLabel = label || 'Gambar Chart';
      if (!base64) {
        attachBar.hidden = true;
        attachBar.innerHTML = '';
        return;
      }
      attachBar.hidden = false;
      attachBar.innerHTML = `
        <img src="data:image/jpeg;base64,${base64}" alt="Preview">
        <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${pendingImageLabel} siap dianalisa</span>
        <button type="button" id="amy-cancel-attach" style="padding:4px 8px;font-size:11px">✕</button>
      `;
      attachBar.querySelector('#amy-cancel-attach').onclick = () => setPendingAttachment('', '');
    }

    btnAttach.onclick = () => fileInput.click();
    fileInput.onchange = e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxW = 960;
          let w = img.width;
          let h = img.height;
          if (w > maxW) {
            h = Math.round(h * (maxW / w));
            w = maxW;
          }
          canvas.width = w;
          canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          const b64 = canvas.toDataURL('image/jpeg', 0.82).replace(/^data:image\/\w+;base64,/, '');
          setPendingAttachment(b64, file.name);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
      fileInput.value = '';
    };

    btnChartSnap.onclick = () => {
      const snap = captureChartCanvasBase64();
      if (snap) {
        setPendingAttachment(snap, 'Kanvas Chart Gold Live');
        sendChatMessage('Tolong analisa Chart Gold di layar saya sekarang (struktur M15/M5, Dealing Range, BSL/SSL, dan area pantau).');
      } else {
        sendChatMessage('Bagaimana analisa struktur dan harga Gold di Mapping sekarang?');
      }
    };

    let isSending = false;
    async function sendChatMessage(rawText){
      const q=String(rawText??input.value??'').trim().slice(0,2000);
      if(isSending||!q)return;
      isSending=true;input.value='';setPublicReply('');cancelSpeech();setPendingAttachment('','');
      renderBubble('user',q);
      const epoch=sessionEpoch,intents=detectIntents(q);
      try{
        const policy=await loadPolicy();if(!policy||epoch!==sessionEpoch)return;
        if(replayScope()){
          const text='Replay: gunakan hanya candle yang sudah dibuka. Amy tidak membaca harga live, berita, atau jurnal di halaman ini. '+(root.AmyLab?.mentorObservation?.()||'Konteks candle masih dimuat.') ;
          renderBubble('model',text,{links:[{label:'Buka Academy',path:'apps/academy/belajar/index.html'}]});
          return;
        }
        if(activeMode==='latihan'&&quiz&&/^[ABC]$/i.test(q)){
          const correct=String(quiz.answer).toUpperCase()===q.toUpperCase();
          renderBubble('model',(correct?'Benar. ':'Belum tepat. ')+quiz.reason);quiz=null;return;
        }
        if(activeMode==='latihan'||intents.modules.includes('academy')){
          const chapter=await courseFind(q);if(epoch!==sessionEpoch)return;
          if(chapter){if(activeMode==='latihan'){
             quiz=chapter.questions.find(x=>x.type==='choice');
             if(quiz)renderBubble('model',quiz.prompt+'\n'+quiz.options.map(o=>o.key+'. '+o.v).join('\n')+'\nJawab A, B, atau C.');
          }else {const reply='Bab '+chapter.n+' · '+chapter.title+'\n'+publicChapterExcerpt(chapter,2500);renderBubble('model',reply,{links:[{label:'Baca bab lengkap',path:'apps/academy/belajar/index.html#bab/'+chapter.n}]});setPublicReply(reply);}
          return;}
        }
        if(intents.modules.includes('journal')&&/bulan|monthly|\b20\d{2}-\d{2}\b/i.test(q)){
          if(!root.AmyJournalAnalyticsPro)await addScript(new URL('journal-analytics-pro.js',bridgeUrl).href);
          const data=await root.AmyLocalAssistant?.readJournals?.();if(epoch!==sessionEpoch)return;
          const mode=/\b(sim|simulasi|demo|backtest)\b/i.test(q)?'SIM':'REAL';
          const month=q.match(/\b20\d{2}-\d{2}\b/)?.[0];
          const a=root.AmyJournalAnalyticsPro?.analyzeMonthly?.(data?.rows||[],{month,accountMode:mode});
          const v=a?.summary;
          if(v){renderBubble('model',mode+' · '+v.month+' (WITA)\n'+v.count+' trade tercatat · '+v.wins+'W / '+v.losses+'L / '+v.breakevens+'BE\nWin Rate '+(v.winRate===null?'—':v.winRate+'%')+(a.delta===null?'':' · perubahan '+a.delta+' pp')+'\n'+(v.limited?'Sampel terbatas. ':'')+'Berdasarkan jurnal tercatat, bukan keseluruhan akun.',{links:[{label:'Buka Jurnal bulanan',path:'apps/journal/index.html'}]});return;}
        }
        if(intents.modules.includes('mapping')&&!intents.modules.some(m=>['journal','risk_calc','practice'].includes(m))&&!(intents.explicitNav||intents.switchTimeframe)){
          const priceOnly=/\b(harga|price)\b/i.test(q)&&!/\b(arah|bias|struktur|zona|mapping|ob|fvg|bsl|ssl|dealing range)\b/i.test(q);
          const reply=await mappingObservation({priceOnly,showAreas:/\b(ob|fvg|poi|zona|area)\b/i.test(q)});if(epoch!==sessionEpoch||panel.hidden)return;renderBubble('model',reply);setPublicReply(reply);return;
        }
        if(intents.explicitNav&&intents.navTarget&&policy.permit('navigate_to_page',{explicit:true,activeScope:'live'}).status==='ok'){
          const paths={mapping:'apps/mapping/index.html',market_intel:'apps/market-intel/index.html',journal:'apps/journal/index.html',practice:'apps/academy/trading-practice/index.html',kalkulator:'apps/mapping/index.html?tool=lot-calc',glosarium:'apps/academy/index.html?view=glossary',academy:'apps/academy/belajar/index.html',home:'index.html'};
          if(paths[intents.navTarget]){renderBubble('model','Buka halaman yang diminta.',{links:[{label:'Buka halaman',path:paths[intents.navTarget]}]});return;}
        }
        if(intents.switchTimeframe&&policy.permit('switch_chart_timeframe',{explicit:true,activeScope:'live'}).status==='ok'){const ok=switchChartTimeframeOnPage(intents.switchTimeframe);renderBubble('model',ok?'Timeframe diperbarui.':'Kontrol timeframe belum tersedia.');return;}
        if(isLiveConnected&&ws?.readyState===WebSocket.OPEN&&!intents.modules.some(m=>['journal','risk_calc','practice'].includes(m))&&!/jurnal|saldo|modal|habit|disiplin|lot|akun|riwayat|pribadi/i.test(q)){
          sendLiveText(q);return;
        }
        const result=await root.AmyLocalAssistant?.ask(q);
        if(epoch===sessionEpoch)renderBubble('model',result?.text||'Data lokal belum tersedia.',{links:result?.links||[]});
      }catch{if(epoch===sessionEpoch)renderBubble('model','Data lokal belum tersedia.');}
      finally{isSending=false;input.focus();}
    }

    form.onsubmit = e => {
      e.preventDefault();
      e.stopImmediatePropagation();
      sendChatMessage(input.value);
    };

    promptsWrap.innerHTML = '';
    [
      { label: 'Konteks market', q: 'Jelaskan konteks struktur XAU/USD tanpa sinyal entry.' },
      { label: 'Chart Gold', q: 'Harga Gold sekarang berapa, di zona Dealing Range apa, dan mana level BSL/SSL serta OB terdekat?' },
      { label: 'Berita & Kalender', q: 'Apa berita fokus Gold terbaru dan jadwal kalender ekonomi USD terdekat?' },
      { label: 'Jurnal & Habits', q: 'Evaluasi performa jurnal trading, win rate, habit disiplin, dan emosi saya' },
      { label: 'Hitung Lot', q: 'Hitung lot XAU/USD untuk modal aktif saya dengan risiko profil SL 70 pips' },
      { label: 'Practice', q: 'Bagaimana skor latihan Trading Practice saya dan apa yang perlu diulang?' }
    ].forEach(item => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = item.label;
      b.onclick = () => sendChatMessage(item.q);
      promptsWrap.appendChild(b);
    });

    let currentTurn=null,turnSequence=0,turnTimer=null;
    const clearSilence=()=>{clearTimeout(silenceTimer);silenceTimer=null;};
    const clearTurnTimer=()=>{clearTimeout(turnTimer);turnTimer=null;};
    const isCurrentTurn=t=>Boolean(t&&t===currentTurn&&t.epoch===sessionEpoch&&t.socket===ws&&isLiveConnected);
    function restoreListening(){
      if(!isLiveConnected)return;
      isStreamingMic=!currentTurn&&!isMicMuted;
      setOrbVisualState(isMicMuted?'':'listening',isMicMuted?'Mic Nonaktif':'Mendengarkan…');
    }
    function startVoiceTurn(){
      if(currentTurn)return currentTurn.complete||currentTurn.interrupted?null:currentTurn;
      if(!isLiveConnected||!ws||ws.readyState!==WebSocket.OPEN)return null;
      currentTurn={id:++turnSequence,epoch:sessionEpoch,socket:ws,state:'speaking',ended:false,complete:false,cancelled:new Set()};
      return currentTurn;
    }
    function failVoiceTurn(t,reason){
      if(!isCurrentTurn(t))return;
      stopLiveVoice();
      renderBubble('model',reason||'Respons suara terhenti. Ketuk Mulai Suara untuk mencoba lagi.',{hideCopy:true});
    }
    function watchTurn(t){
      if(!isCurrentTurn(t))return;
      clearTurnTimer();
      const pendingAudio=activeSources.length&&playAudioCtx?Math.max(0,(nextPlayTime-playAudioCtx.currentTime)*1000):0;
      turnTimer=setTimeout(()=>failVoiceTurn(t),Math.max(10000,Math.min(60000,pendingAudio+10000)));
    }
    function finishTurn(t){
      if(!isCurrentTurn(t)||!t.complete||activeSources.length)return;
      clearSilence();clearTurnTimer();currentTurn=null;isUserSpeaking=false;
      currentLiveAiBubble=null;currentLiveUserBubble=null;
      restoreListening();
    }
    function serverTurn(){
      const t=startVoiceTurn();if(!t)return null;
      clearSilence();isUserSpeaking=false;isStreamingMic=false;t.state='responding';
      watchTurn(t);return t;
    }
    function commitUserSpeechTurn(t=currentTurn){
      if(!isCurrentTurn(t)||t.state!=='speaking'||t.ended||!isUserSpeaking)return;
      clearSilence();t.ended=true;t.state='waiting';isUserSpeaking=false;isStreamingMic=false;
      vuFill.style.width='0%';bubbleCore.style.transform='scale(1)';
      setOrbVisualState('thinking','Memproses…');watchTurn(t);
      try{t.socket.send(JSON.stringify({realtimeInput:{audioStreamEnd:true}}));}
      catch{failVoiceTurn(t,'Gagal mengirim suara. Mulai lagi bila perlu.');}
    }
    function sendLiveText(q){
      if(currentTurn){renderBubble('model','Tunggu respons suara sebelumnya selesai.');return;}
      const t=startVoiceTurn();if(!t)return;
      t.state='waiting';t.ended=true;isStreamingMic=false;clearSilence();
      setOrbVisualState('thinking','Memproses…');watchTurn(t);
      try{t.socket.send(JSON.stringify({realtimeInput:{text:q}}));}
      catch{failVoiceTurn(t,'Gagal mengirim teks. Mulai lagi bila perlu.');}
    }
    // --- AMY LIVE VOICE (DIRECT CLIENT WEBSOCKET TO GEMINI 3.8 LIVE · AOEDE) ---
    async function toggleLiveVoice() {
      if (isLiveConnected || isLiveConnecting) {
        stopLiveVoice();
        return;
      }

      if(replayScope()){renderBubble('model','Suara cloud tidak tersedia di Replay untuk menjaga latihan tanpa data masa depan.');return;}
      let consent=false;try{consent=localStorage.getItem('amyfx.live.voice.consent.v1')==='yes';}catch{}
      if(!consent){if(!confirm('Suara diproses Google. Jangan ucapkan data pribadi atau rahasia. Lanjut?'))return;try{localStorage.setItem('amyfx.live.voice.consent.v1','yes');}catch{}}
      if(!isBubbleFullscreen)setBubbleFullscreen(true);
      isLiveConnecting=true;const epoch=++sessionEpoch;
      setOrbVisualState('thinking','Menyambungkan…');
      setupTimer=setTimeout(()=>{if(epoch===sessionEpoch&&!isLiveConnected){stopLiveVoice();renderBubble('model','Koneksi suara belum siap. Mulai lagi bila perlu.',{hideCopy:true});}},20000);
      try{
        const policy=await loadPolicy();if(!policy||epoch!==sessionEpoch){if(epoch===sessionEpoch)stopLiveVoice();return;}
        const pendingStream = await navigator.mediaDevices.getUserMedia({
          audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true }
        });
        if(epoch!==sessionEpoch){pendingStream.getTracks().forEach(t=>t.stop());return;}
        micStream=pendingStream;
        const cfg=await ensureGeminiConfig();
        if(epoch!==sessionEpoch)return;
        if(!cfg?.ok||!cfg.token||cfg.sessionStartExpiresAt<=Date.now()){
          stopLiveVoice();
          renderBubble('model',cfg?.code==='QUOTA_LIMIT'?'Kuota suara gratis telah tercapai. Coba lagi nanti atau gunakan chat teks.':'Suara belum bisa terhubung. Coba lagi nanti atau gunakan chat teks.');
          return;
        }
        micAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
        await micAudioCtx.resume();
        if(epoch!==sessionEpoch)return;
        const nativeRate = micAudioCtx.sampleRate;

        playAudioCtx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
        await playAudioCtx.resume();
        if(epoch!==sessionEpoch)return;
        nextPlayTime = 0;

        if(epoch!==sessionEpoch)return;
        const wsUrl='wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token='+encodeURIComponent(cfg.token);
        const socket=new WebSocket(wsUrl);ws=socket;delete cfg.token;

        ws.onopen=()=>{
          if(epoch!==sessionEpoch||socket!==ws)return;
          socket.send(JSON.stringify({setup:{model:cfg.liveModel||DEFAULT_LIVE_MODEL,generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:DEFAULT_VOICE_NAME}}}},inputAudioTranscription:{},outputAudioTranscription:{},tools:[{functionDeclarations:[
            {name:'get_live_gold_price',description:'Harga XAU/USD terbaru yang terverifikasi.',parameters:{type:'OBJECT',properties:{}}},
            {name:'get_mapping_structure_details',description:'Konteks struktur publik, observasi saja, bukan sinyal.',parameters:{type:'OBJECT',properties:{}}},
            {name:'get_market_news_summary',description:'Informasi pasar publik.',parameters:{type:'OBJECT',properties:{}}},
            {name:'open_academy_material',description:'Penjelasan topik Academy tanpa berpindah halaman.',parameters:{type:'OBJECT',properties:{query:{type:'STRING'}},required:['query']}}
          ]}],systemInstruction:{parts:[{text:'Kamu Amy FX Pro. '+modePrompt()+' Untuk pertanyaan arah market sekarang selalu panggil get_mapping_structure_details; gunakan get_live_gold_price untuk harga. Jika data tidak tersedia, katakan belum terverifikasi, jangan menebak arah. Jangan beri sinyal, ajakan entry, atau angka yang tidak berasal dari tool. Jurnal, risiko, lot, dan progres pribadi hanya lokal, jangan meminta data pribadi. Jawab bahasa Indonesia.'}]}}}));
        };

        ws.onmessage = async event => {
          if(epoch!==sessionEpoch||socket!==ws)return;
          let raw = '';
          if (typeof event.data === 'string') raw = event.data;
          else if (event.data instanceof Blob) raw = await event.data.text();

          try {
            const data = JSON.parse(raw);
            if(epoch!==sessionEpoch||socket!==ws)return;
            if(data.goAway){stopLiveVoice();renderBubble('model','Sesi suara selesai. Mulai lagi bila perlu.');return;}
            if (data.setupComplete) {
              clearTimeout(setupTimer);setupTimer=null;
              isLiveConnecting = false;
              isLiveConnected = true;
              currentTurn=null;clearTurnTimer();clearSilence();
              isStreamingMic = true;
              isMicMuted = false;
              orbCallBtn.textContent = 'Akhiri';
              orbMuteBtn.hidden = false;
              orbMuteBtn.className = 'amy-orb-btn';
              orbMuteBtn.textContent = 'Mic Aktif';
              setOrbVisualState('listening', 'Mendengarkan…');

            }

            if(data.toolCallCancellation?.ids&&currentTurn){for(const id of data.toolCallCancellation.ids)currentTurn.cancelled.add(id);watchTurn(currentTurn);}
            if (data.toolCall && Array.isArray(data.toolCall.functionCalls)) {
              const toolTurn=serverTurn();if(!toolTurn)return;
              setOrbVisualState('thinking', 'Memproses…');
              const functionResponses = [],marketOptions=new Map();
              const calls=data.toolCall.functionCalls;
              const publicMarketCalls=calls.filter(fc=>['get_live_gold_price','get_mapping_structure_details'].includes(fc.name)&&policy.permit(fc.name,{channel:'cloud',activeScope:policy.scope(location.href)}).status==='ok');
              const marketJob=publicMarketCalls.length?publicMarketSnapshot(!publicMarketCalls.some(fc=>fc.name==='get_mapping_structure_details')):Promise.resolve(null);
              let marketSnapshot=null;

              for(const fc of data.toolCall.functionCalls){
                let output='Tool tidak tersedia atau dibatasi untuk melindungi privasi.';
                if(epoch!==sessionEpoch||socket!==ws||replayScope()||!isCurrentTurn(toolTurn)||toolTurn.complete||toolTurn.interrupted)return;
                if(toolTurn.cancelled.has(fc.id))continue;
                if(policy.permit(fc.name,{channel:'cloud',activeScope:policy.scope(location.href)}).status!=='ok'){functionResponses.push({id:fc.id,name:fc.name,response:{output:'DENIED: Tool dibatasi untuk melindungi privasi.'}});continue;}
                if(fc.name==='get_live_gold_price'){
                  marketSnapshot=await marketJob;marketOptions.set(fc.id,{priceOnly:true});output=marketReply(marketSnapshot,{priceOnly:true});
                }else if(fc.name==='get_mapping_structure_details'){
                  marketSnapshot=await marketJob;marketOptions.set(fc.id,{showAreas:true});output=marketReply(marketSnapshot,{showAreas:true});
                }else if(fc.name==='get_market_news_summary'){
                  output='Kalender publik tersimpan lokal (bukan feed live terverifikasi):\n'+publicCalendar();
                }else if(fc.name==='open_academy_material'){
                  const chapter=await courseFind(String(fc.args?.query||'').slice(0,120));
                  output=chapter?'Bab '+chapter.n+' · '+chapter.title+': '+publicChapterExcerpt(chapter,1800):'Materi belum ditemukan. Jangan mengarang isi Academy.';
                }
                if(!isCurrentTurn(toolTurn)||replayScope()||toolTurn.complete||toolTurn.interrupted)return;
                if(!toolTurn.cancelled.has(fc.id))functionResponses.push({id:fc.id,name:fc.name,response:{output}});
              }

              const permittedResponses=functionResponses.filter(r=>!toolTurn.cancelled.has(r.id)).map(r=>marketOptions.has(r.id)?{...r,response:{output:marketReply(marketSnapshot,marketOptions.get(r.id))}}:r);
              if (isCurrentTurn(toolTurn)&&!toolTurn.complete&&!toolTurn.interrupted&&!replayScope()&&permittedResponses.length&&ws.readyState===WebSocket.OPEN){
                ws.send(JSON.stringify({toolResponse:{functionResponses:permittedResponses}}));watchTurn(toolTurn);
              }
            }

            if (data.serverContent) {
              if(data.serverContent.interrupted){
                const t=currentTurn;
                if(isCurrentTurn(t)){
                  clearSilence();stopPlayback();isUserSpeaking=false;isStreamingMic=false;
                  t.interrupted=true;t.state='interrupted';currentLiveAiBubble=null;currentLiveUserBubble=null;
                  if(data.serverContent.turnComplete){t.complete=true;finishTurn(t);}
                  else{setOrbVisualState('thinking','Menyelesaikan giliran…');watchTurn(t);}
                }
                return;
              }
              if(currentTurn?.interrupted){
                const t=currentTurn;
                if(data.serverContent.turnComplete){t.complete=true;finishTurn(t);}
                return;
              }
              const parts = data.serverContent.modelTurn?.parts || [];
              const responseStarted=parts.length>0||Boolean(data.serverContent.outputTranscription?.text);
              const responseTurn=responseStarted?serverTurn():currentTurn;
              if(responseStarted&&!responseTurn)return;
              if(responseStarted&&activeSources.length===0)setOrbVisualState('thinking','Memproses…');
              for (const part of parts) {
                if (part.inlineData?.data) {
                  playPcm24k(part.inlineData.data, speaking => {
                    if (!isCurrentTurn(responseTurn)) return;
                    if (speaking){setOrbVisualState('speaking','AMY Berbicara…');watchTurn(responseTurn);}
                    else if(responseTurn.complete)finishTurn(responseTurn);
                    else {setOrbVisualState('thinking','Memproses…');watchTurn(responseTurn);}
                  });
                }
              }

              if (data.serverContent.inputTranscription?.text) {
                const t = data.serverContent.inputTranscription.text;
                if (!currentLiveUserBubble) {
                  currentLiveUserBubble = renderBubble('user', t, { plainText: true });
                } else {
                  const wasNearBottom = isMessagesNearBottom(96);
                  const prev = currentLiveUserBubble.textContent || '';
                  const needsSpace = prev.length > 0 && !/\s$/.test(prev) && !/^\s/.test(t) && /[a-zA-Z0-9.,!?]$/.test(prev) && /^[a-zA-Z0-9]/.test(t);
                  currentLiveUserBubble.textContent += (needsSpace ? ' ' : '') + t;
                  if (wasNearBottom) messages.scrollTop = messages.scrollHeight;
                }
              }

              if (data.serverContent.outputTranscription?.text) {
                const t = data.serverContent.outputTranscription.text.replace(/[*#`]/g, '');
                if (!currentLiveAiBubble) {
                  currentLiveAiBubble = renderBubble('model', t, { plainText: true });
                } else {
                  const wasNearBottom = isMessagesNearBottom(96);
                  const prev = currentLiveAiBubble.textContent || '';
                  const needsSpace = prev.length > 0 && !/\s$/.test(prev) && !/^\s/.test(t) && /[a-zA-Z0-9.,!?]$/.test(prev) && /^[a-zA-Z0-9]/.test(t);
                  currentLiveAiBubble.textContent += (needsSpace ? ' ' : '') + t;
                  if (wasNearBottom) messages.scrollTop = messages.scrollHeight;
                }
              }

              if (data.serverContent.turnComplete) {
                const t=currentTurn;
                if(isCurrentTurn(t)&&!t.complete){
                  clearSilence();t.complete=true;
                  const hist=loadHistory();
                  if(currentLiveUserBubble){hist.push({role:'user',text:currentLiveUserBubble.textContent});currentLiveUserBubble=null;}
                  if(currentLiveAiBubble){const cleanedFinal=cleanPlainText(currentLiveAiBubble.textContent);currentLiveAiBubble.textContent=cleanedFinal;hist.push({role:'model',text:cleanedFinal});currentLiveAiBubble=null;}
                  if(activeSources.length)watchTurn(t);else finishTurn(t);
                }
              }
            }
          } catch (_) {
            if(epoch===sessionEpoch&&socket===ws){
              const t=currentTurn;
              if(t)failVoiceTurn(t,'Respons suara tidak dapat diproses. Mulai lagi bila perlu.');
              else{stopLiveVoice();renderBubble('model','Respons suara tidak dapat diproses. Mulai lagi bila perlu.',{hideCopy:true});}
            }
          }
        };

        ws.onerror = () => {if(socket===ws){stopLiveVoice();renderBubble('model','Koneksi suara terputus. Mulai lagi bila perlu.',{hideCopy:true});}};
        ws.onclose = () => {if(socket===ws){stopLiveVoice();renderBubble('model','Sesi suara berakhir. Mulai lagi bila perlu.',{hideCopy:true});}};

        const source = micAudioCtx.createMediaStreamSource(micStream);
        micProcessor = micAudioCtx.createScriptProcessor(4096, 1, 1);
        micProcessor.onaudioprocess = e => {
          if (!isLiveConnected || !ws || ws.readyState !== WebSocket.OPEN) return;
          if (micAudioCtx && micAudioCtx.state === 'suspended') micAudioCtx.resume().catch(() => {});
          if (isMicMuted || !isStreamingMic || activeSources.length > 0) {
            vuFill.style.width = '0%';
            return;
          }

          const inputData = e.inputBuffer.getChannelData(0);
          let sum = 0;
          for (let i = 0; i < inputData.length; i++) sum += Math.abs(inputData[i]);
          const vol = sum / inputData.length;

          vuFill.style.width = Math.min(100, Math.round(vol * 650)) + '%';
          bubbleCore.style.transform = `scale(${(1 + Math.min(0.22, vol * 2.4)).toFixed(2)})`;

          const pcm16 = downsampleTo16k(inputData, nativeRate);
          const bytes = new Uint8Array(pcm16.buffer);
          let bin = '';
          for (let i = 0; i < bytes.byteLength; i++) bin += String.fromCharCode(bytes[i]);
          ws.send(JSON.stringify({ realtimeInput: { audio: { mimeType: 'audio/pcm;rate=16000', data: btoa(bin) } } }));

          if (vol > VAD_SPEECH_THRESHOLD) {
            if (!isUserSpeaking) {
              const t=startVoiceTurn();if(!t||t.state!=='speaking')return;
              isUserSpeaking = true;
              setOrbVisualState('listening', 'Mendengarkan…');
            }
            if (silenceTimer) {
              clearTimeout(silenceTimer);
              silenceTimer = null;
            }
          } else if (isUserSpeaking && !silenceTimer) {
            const t=currentTurn;silenceTimer = setTimeout(() => commitUserSpeechTurn(t), VAD_SILENCE_MS);
          }
        };
        source.connect(micProcessor);
        micProcessor.connect(micAudioCtx.destination);
      } catch (err) {
        if(epoch===sessionEpoch){renderBubble('model','Suara atau mikrofon belum tersedia.',{hideCopy:true});stopLiveVoice();}
      }
    }

    function stopLiveVoice(preserveDictation=false) {
      cancelSpeech(preserveDictation===true);setPublicReply('');
      sessionEpoch++;clearTimeout(setupTimer);setupTimer=null;clearTurnTimer();clearSilence();currentTurn=null;isStreamingMic=false;
      try { sessionStorage.removeItem('amyfx.auto_resume_live'); } catch (_) {}
      isLiveConnecting = false;
      isLiveConnected = false;
      isUserSpeaking = false;
      if (silenceTimer) {
        clearTimeout(silenceTimer);
        silenceTimer = null;
      }
      stopPlayback();
      if(ws){const old=ws;ws=null;old.onclose=null;old.onerror=null;try{old.close();}catch{}}
      if (micStream) {
        micStream.getTracks().forEach(t => t.stop());
        micStream = null;
      }
      if (micProcessor) {
        try { micProcessor.disconnect(); } catch (_) {}
        micProcessor = null;
      }
      if (micAudioCtx) {
        try { micAudioCtx.close(); } catch (_) {}
        micAudioCtx = null;
      }
      if (playAudioCtx) {
        try { playAudioCtx.close(); } catch (_) {}
        playAudioCtx = null;
      }
      btnVoice.classList.remove('active-mic');
      orbCallBtn.classList.remove('call-active');
      orbCallBtn.textContent = 'Mulai Suara';
      orbMuteBtn.hidden = true;
      vuFill.style.width = '0%';
      bubbleCore.style.transform = 'scale(1)';
      setOrbVisualState('', 'Ketuk Gelembung untuk Bicara');
      currentLiveAiBubble = null;
      currentLiveUserBubble = null;
    }

    bubbleStage.onclick = () => {
      if (!isLiveConnected && !isLiveConnecting) {
        toggleLiveVoice();
        return;
      }
      if (activeSources.length > 0) {
        stopPlayback();
        const t=currentTurn;if(t?.complete)finishTurn(t);else if(t){setOrbVisualState('thinking','Memproses…');watchTurn(t);}
        return;
      }
      commitUserSpeechTurn();
    };

    orbCallBtn.onclick = toggleLiveVoice;
    orbMuteBtn.onclick = () => {
      if (!isLiveConnected) return;
      isMicMuted = !isMicMuted;
      if (isMicMuted) {
        orbMuteBtn.className = 'amy-orb-btn muted-btn';
        orbMuteBtn.textContent = 'Mic Nonaktif';
        if(currentTurn?.state==='speaking'&&isUserSpeaking)commitUserSpeechTurn(currentTurn);
        isStreamingMic=false;
        if(!currentTurn)setOrbVisualState('', 'Mic Nonaktif');
      } else {
        orbMuteBtn.className = 'amy-orb-btn';
        orbMuteBtn.textContent = 'Mic Aktif';
        if(!currentTurn)restoreListening();
      }
    };

    btnVoice.onclick = toggleLiveVoice;
    restoreSavedChat();

    window.addEventListener('pagehide',stopLiveVoice);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stopLiveVoice(Boolean(nativeDictation&&dictationId));});
    root.AmyLiveStop=()=>stopLiveVoice();
    root.AmyLivePause=()=>stopLiveVoice(Boolean(nativeDictation&&dictationId));
    try{sessionStorage.removeItem('amyfx.auto_resume_live');}catch{}

    return true;
  }

  function schedulePanelUpgrade() {
    if (upgradeAssistantPanel()) return;
    let attempts = 0;
    const interval = setInterval(() => {
      attempts++;
      if (upgradeAssistantPanel() || attempts > 30) clearInterval(interval);
    }, 80);

    if (typeof MutationObserver !== 'undefined' && document.body) {
      const observer = new MutationObserver(() => {
        if (upgradeAssistantPanel()) observer.disconnect();
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', schedulePanelUpgrade, { once: true });
  } else {
    schedulePanelUpgrade();
  }

  if (typeof window !== 'undefined') {
    const ensureAudioUnmuted = () => {
      if (micAudioCtx && micAudioCtx.state === 'suspended') micAudioCtx.resume().catch(() => {});
      if (playAudioCtx && playAudioCtx.state === 'suspended') playAudioCtx.resume().catch(() => {});
    };
    window.addEventListener('click', ensureAudioUnmuted, { passive: true });
    window.addEventListener('touchstart', ensureAudioUnmuted, { passive: true });
    window.addEventListener('pointerdown', ensureAudioUnmuted, { passive: true });
  }
})(typeof window === 'undefined' ? globalThis : window);
