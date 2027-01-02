/* Amy FX Backtest Lab — packaged sample + Cloud 2019-2026 + local ZIP/CSV/JSON historical pack provider. */
(function (root) {
  'use strict';

  if (root.AmyPracticeData) return;
  var scriptUrl = (typeof document !== 'undefined' && document.currentScript && document.currentScript.src)
    ? document.currentScript.src
    : (typeof location !== 'undefined' ? location.href : 'http://localhost/');
  var sampleUrl = new URL('../data/xauusd-m1-sample.json', scriptUrl).href;
  var core = root.AmyPracticeCore;
  var storage = root.AmyPracticeStorage;
  var SAMPLE_ID = 'packaged:XAUUSD:M1';
  var STITCHED_ALL_ID = 'stitched:XAUUSD:ALL';
  var SELECTED_KEY = 'amy.practice.v2.selectedSource';
  var samplePromise = null;
  var candleCache = new Map();
  var CACHE_LIMIT = 4;
  var cloudManifestCache = null;
  var cloudManifestFetchedAt = 0;
  var cloudManifestPending = null;
  var cloudCatalogState = { mode: 'idle', reason: '', partial: false };
  var RELEASE_TAG = 'amyfx-market-dataset-8years';
  var RELEASE_REPOS = [
    { sourceId: 'legacy', name: 'Amy-fx' },
    { sourceId: 'pro', name: 'Amy-fx-pro' }
  ];
  var MONTH_ARCHIVE = /^XAUUSD_(\d{4})_(0[1-9]|1[0-2])_[A-Za-z0-9_-]+\.zip$/;
  var MONTH_LABELS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  function formatMonthLabel(timestampSec) {
    var ts = Number(timestampSec || 0);
    if (!ts) return 'Sample Lokal';
    try {
      return new Intl.DateTimeFormat('id-ID', {
        timeZone: 'UTC', month: 'short', year: 'numeric'
      }).format(new Date(ts * 1000));
    } catch (_) {
      return new Date(ts * 1000).toISOString().slice(0, 7);
    }
  }

  function unpackSample(payload) {
    var candles = core.normalizeCandles((payload && payload.candles) || []);
    var start = candles.length ? candles[0].time : null;
    var end = candles.length ? candles[candles.length - 1].time : null;
    var periodLabel = formatMonthLabel(start);
    return {
      id: SAMPLE_ID,
      kind: 'sample',
      symbol: String(payload.symbol || 'XAUUSD').toUpperCase(),
      timeframe: String(payload.baseTimeframe || 'M1').toUpperCase(),
      source: 'Sample Bawaan XAU/USD (' + periodLabel + ')',
      sampleOnly: true,
      timezone: payload.timezone || 'UTC',
      start: start,
      end: end,
      rowCount: candles.length,
      label: 'Sample · ' + periodLabel + ' (' + candles.length.toLocaleString('id-ID') + ' M1)',
      candles: candles
    };
  }

  function loadSample() {
    if (!samplePromise) {
      var candidateUrls = [
        sampleUrl,
        typeof location !== 'undefined' ? new URL('assets/data/xauusd-m1-sample.json', location.href).href : null,
        typeof location !== 'undefined' ? new URL('../data/xauusd-m1-sample.json', location.href).href : null
      ].filter(Boolean);

      samplePromise = (async function () {
        for (var i = 0; i < candidateUrls.length; i += 1) {
          try {
            var resp = await fetch(candidateUrls[i], { cache: 'no-store' });
            if (resp.ok) {
              var json = await resp.json();
              return unpackSample(json);
            }
          } catch (_) {}
        }
        return {
          id: SAMPLE_ID, kind: 'sample', symbol: 'XAUUSD', timeframe: 'M1',
          source: 'Sample Lokal', sampleOnly: true, start: null, end: null, rowCount: 0,
          label: 'Sample Lokal', candles: []
        };
      })();
    }
    return samplePromise;
  }

  function selectedSourceId() {
    try { return localStorage.getItem(SELECTED_KEY) || SAMPLE_ID; }
    catch (_) { return SAMPLE_ID; }
  }

  function setSelectedSourceId(value) {
    var id = String(value || SAMPLE_ID);
    try { localStorage.setItem(SELECTED_KEY, id); } catch (_) {}
    return id;
  }

  function timeframeRank(timeframe) { return core.timeframeSeconds(timeframe) || Number.MAX_SAFE_INTEGER; }

  function sourceLabel(meta) {
    if (meta && meta.sampleOnly) {
      return meta.label || ('Sample · ' + formatMonthLabel(meta.start));
    }
    var date = meta && meta.start ? new Date(Number(meta.start) * 1000) : null;
    var ym = date && Number.isFinite(date.getTime())
      ? date.toISOString().slice(0, 7)
      : 'tanpa tanggal';
    return ym + ' · ' + Number(meta && meta.rowCount || 0).toLocaleString('id-ID') + ' bar (M1–D1)';
  }

  function cachePut(id, value) {
    if (candleCache.has(id)) candleCache.delete(id);
    candleCache.set(id, value);
    while (candleCache.size > CACHE_LIMIT) candleCache.delete(candleCache.keys().next().value);
    return value;
  }

  function cacheDelete(id) { candleCache.delete(id); }

  function compatibleCsv(text) {
    var value = String(text || '').replace(/^\uFEFF/, '');
    var newline = value.indexOf('\n');
    var head = newline >= 0 ? value.slice(0, newline) : value;
    var rest = newline >= 0 ? value.slice(newline) : '';
    head = head.replace(/^(timestamp_utc|datetime_utc|time_utc)(?=,|;|\t)/i, 'timestamp');
    return head + rest;
  }

  function metadataFromCsv(text) {
    var clean = compatibleCsv(text).trim();
    if (!clean) throw new Error('CSV harus berisi header dan minimal 2 candle.');

    var firstNl = clean.indexOf('\n');
    if (firstNl < 0) throw new Error('CSV harus berisi header dan minimal 2 candle.');

    var header = clean.slice(0, firstNl).trim();
    var firstLine = null;
    var lineStart = firstNl + 1;
    var lineEnd = clean.indexOf('\n', lineStart);

    while (lineStart < clean.length) {
      var candidateEnd = lineEnd < 0 ? clean.length : lineEnd;
      var candidate = clean.slice(lineStart, candidateEnd).trim();
      if (candidate.length > 0) {
        firstLine = candidate;
        break;
      }
      if (lineEnd < 0) break;
      lineStart = lineEnd + 1;
      lineEnd = clean.indexOf('\n', lineStart);
    }

    var lastNl = clean.lastIndexOf('\n');
    var lastLine = clean.slice(lastNl + 1).trim();

    if (!firstLine || !lastLine || lastNl <= firstNl) {
      throw new Error('CSV harus berisi header dan minimal 2 candle.');
    }

    var first = core.parseCsv(header + '\n' + firstLine);
    var last = core.parseCsv(header + '\n' + lastLine);
    if (!first.length || !last.length) throw new Error('CSV tidak memiliki candle OHLC valid.');

    var rowCount = 0;
    var prevPos = firstNl;
    var nextPos = clean.indexOf('\n', prevPos + 1);
    while (prevPos !== -1) {
      var end = nextPos === -1 ? clean.length : nextPos;
      var hasContent = false;
      for (var i = prevPos + 1; i < end; i += 1) {
        if (clean.charCodeAt(i) > 32) {
          hasContent = true;
          break;
        }
      }
      if (hasContent) rowCount += 1;
      prevPos = nextPos;
      if (nextPos !== -1) nextPos = clean.indexOf('\n', nextPos + 1);
    }

    if (rowCount < 2) throw new Error('CSV harus berisi header dan minimal 2 candle.');

    return { start: first[0].time, end: last[last.length - 1].time, rowCount: rowCount };
  }

  function metadataFromJson(text) {
    var parsed = JSON.parse(text);
    var candles = core.normalizeCandles(Array.isArray(parsed) ? parsed : parsed && parsed.candles);
    if (candles.length < 20) throw new Error('Dataset JSON harus berisi minimal 20 candle OHLC valid.');
    return { start: candles[0].time, end: candles[candles.length - 1].time, rowCount: candles.length, candles: candles };
  }

  function packMeta(options) {
    var meta = {
      symbol: String(options.symbol || 'XAUUSD').toUpperCase(),
      timeframe: String(options.timeframe || 'M1').toUpperCase(),
      source: options.source,
      fileName: options.fileName,
      format: options.format,
      entryPath: options.entryPath || null,
      start: Number(options.start),
      end: Number(options.end),
      rowCount: Number(options.rowCount || 0),
      size: Number(options.size || 0),
      provenance: options.provenance || options.source,
      repairedAudited: /REPAIRED[_ -]?AUDITED/i.test(String(options.provenance || options.source || options.fileName || '')),
      importedAt: Date.now()
    };
    meta.id = storage.packId(meta);
    meta.label = sourceLabel(meta);
    return meta;
  }

  async function saveZipPack(blob, entry, provenance, timeframe, results) {
    var archive = await root.AmyZipArchive.open(blob);
    var text = await archive.text(entry);
    var info = metadataFromCsv(text);
    var meta = packMeta({
      symbol: 'XAUUSD', timeframe: timeframe || 'M1', source: provenance,
      provenance: provenance, fileName: blob.name || entry.name.replace(/\.csv$/i, '.zip'),
      format: 'zip', entryPath: entry.name,
      start: info.start, end: info.end, rowCount: info.rowCount, size: blob.size
    });
    await storage.saveHistoricalPack(meta, blob);
    cacheDelete(STITCHED_ALL_ID + ':' + meta.symbol);
    results.push(meta);
    return meta;
  }

  async function saveTextPack(blob, options, results) {
    var text = await blob.text();
    var info = options.format === 'json' ? metadataFromJson(text) : metadataFromCsv(text);
    if (info.rowCount < 20) throw new Error('Dataset harus berisi minimal 20 candle OHLC valid.');
    var meta = packMeta({
      symbol: options.symbol || 'XAUUSD', timeframe: options.timeframe || 'M1',
      source: options.source, provenance: options.source, fileName: options.fileName,
      format: options.format, start: info.start, end: info.end, rowCount: info.rowCount, size: blob.size
    });
    await storage.saveHistoricalPack(meta, blob);
    cacheDelete(STITCHED_ALL_ID + ':' + meta.symbol);
    results.push(meta);
    return meta;
  }

  async function scanZip(blob, context, depth, results, onProgress, fallbackTimeframe) {
    if (!root.AmyZipArchive) throw new Error('ZIP reader belum dimuat.');
    if (depth > 5) throw new Error('Struktur ZIP terlalu dalam. Maksimal 5 lapisan.');
    var archive = await root.AmyZipArchive.open(blob);
    var entries = archive.list();
    var csvEntries = entries.filter(root.AmyZipArchive.isM1CsvEntry);
    var detectedTf = 'M1';
    if (!csvEntries.length) {
      csvEntries = entries.filter(root.AmyZipArchive.isCsvEntry);
      detectedTf = fallbackTimeframe || 'M1';
    }

    if (csvEntries.length === 1) {
      if (onProgress) onProgress({ stage: 'validate', fileName: context.name, message: 'Memvalidasi ' + context.name });
      await saveZipPack(blob, csvEntries[0], context.provenance, detectedTf, results);
      if (onProgress) onProgress({ stage: 'saved', fileName: context.name, packCount: results.length, message: results[results.length - 1].label + ' tersimpan' });
      return;
    }

    if (csvEntries.length > 1) {
      for (var m = 0; m < csvEntries.length; m += 1) {
        if (onProgress) onProgress({ stage: 'extract', fileName: csvEntries[m].name, index: m + 1, total: csvEntries.length, message: 'Mengekstrak ' + csvEntries[m].name });
        var csvBytes = await archive.extract(csvEntries[m]);
        var csvBlob = new Blob([csvBytes], { type: 'text/csv' });
        var childSource = context.provenance + ' → ' + csvEntries[m].name;
        await saveTextPack(csvBlob, { symbol: 'XAUUSD', timeframe: detectedTf, source: childSource, fileName: csvEntries[m].name, format: 'csv' }, results);
        if (onProgress) onProgress({ stage: 'saved', fileName: csvEntries[m].name, packCount: results.length, message: results[results.length - 1].label + ' tersimpan' });
        await new Promise(function (resolve) { setTimeout(resolve, 16); });
      }
      return;
    }

    var nested = entries.filter(root.AmyZipArchive.isZipEntry);
    if (!nested.length) throw new Error('Tidak ditemukan file CSV atau ZIP turunan di ' + context.name + '.');
    for (var i = 0; i < nested.length; i += 1) {
      if (onProgress) onProgress({ stage: 'extract', fileName: nested[i].name, message: 'Membuka ' + nested[i].name });
      var bytes = await archive.extract(nested[i]);
      var childBlob = new Blob([bytes], { type: 'application/zip' });
      try { Object.defineProperty(childBlob, 'name', { value: nested[i].name }); } catch (_) {}
      await scanZip(childBlob, {
        name: nested[i].name,
        provenance: context.provenance + ' → ' + nested[i].name
      }, depth + 1, results, onProgress, fallbackTimeframe);
      await new Promise(function (resolve) { setTimeout(resolve, 16); });
    }
  }

  async function importFiles(files, options, onProgress) {
    options = options || {};
    var list = Array.prototype.slice.call(files || []);
    if (!list.length) throw new Error('Pilih file ZIP, CSV, atau JSON terlebih dahulu.');
    var results = [];
    for (var i = 0; i < list.length; i += 1) {
      var file = list[i];
      var name = String(file.name || 'dataset-' + (i + 1));
      if (onProgress) onProgress({ stage: 'file', fileName: name, index: i + 1, total: list.length, message: 'Memproses ' + name });
      if (/\.zip$/i.test(name) || file.type === 'application/zip') {
        await scanZip(file, { name: name, provenance: name }, 0, results, onProgress, options.timeframe || 'M1');
      } else if (/\.json$/i.test(name) || file.type === 'application/json') {
        await saveTextPack(file, { symbol: options.symbol || 'XAUUSD', timeframe: options.timeframe || 'M1', source: 'Impor lokal: ' + name, fileName: name, format: 'json' }, results);
      } else {
        await saveTextPack(file, { symbol: options.symbol || 'XAUUSD', timeframe: options.timeframe || 'M1', source: 'Impor lokal: ' + name, fileName: name, format: 'csv' }, results);
      }
      await new Promise(function (resolve) { setTimeout(resolve, 0); });
    }
    if (!results.length) throw new Error('Tidak ada pack candle yang berhasil ditemukan.');
    return results;
  }

  // Provider-specific dated Labor Day break. The archive itself must prove the no-quote
  // minutes and every active minute in each affected bucket. Never return flat bars as prices.
  function verifiedReplayCalendar(candles, meta, dukascopy) {
    if (!dukascopy || meta.symbol !== 'XAUUSD' || meta.timeframe !== 'M1') return null;
    // https://www.dukascopy.com/europe/english/about/ournews/market-closures-on-labor-day-in-the-united-states-dbl203555/
    // The exact minute boundaries are from the audited XAUUSD archive (UTC).
    const from=Date.parse('2026-09-07T18:29:00Z')/1000, to=Date.parse('2026-09-07T22:00:00Z')/1000;
    const raw=new Map(candles.filter(b=>b.time>=from-14400&&b.time<to+14400).map(b=>[b.time,b]));
    const flat=b=>b && b.volume===0 && b.high===b.low;
    for(let t=from;t<to;t+=60) if(!flat(raw.get(t))) return null;
    const replayNoTradeBuckets={};
    for(const [tf,sec] of [['M5',300],['M15',900],['H1',3600],['H4',14400]]){
      const skipped=[];
      for(let t=Math.floor(from/sec)*sec;t<to;t+=sec){
        let complete=true;
        for(let m=t;m<t+sec;m+=60){
          const b=raw.get(m),closed=m>=from&&m<to;
          if(!b || (closed?!flat(b):flat(b))){complete=false;break;}
        }
        if(complete) skipped.push(t);
      }
      replayNoTradeBuckets[tf]=skipped;
    }
    return {replayNoTradeBuckets,replayNoTradeBreaks:[[from,to]]};
  }

  async function loadPackCandles(id) {
    if (candleCache.has(id)) return candleCache.get(id);
    var stored = await storage.loadHistoricalPack(id);
    if (!stored) throw new Error('Pack historis tidak ditemukan di perangkat.');
    var meta = stored.meta;
    var text;
    var candles;
    if (meta.format === 'zip') {
      if (!root.AmyZipArchive) throw new Error('ZIP reader belum dimuat.');
      var archive = await root.AmyZipArchive.open(stored.blob);
      text = await archive.text(meta.entryPath);
      candles = core.parseCsv(compatibleCsv(text));
    } else if (meta.format === 'json') {
      text = await stored.blob.text();
      var parsed = JSON.parse(text);
      candles = core.normalizeCandles(Array.isArray(parsed) ? parsed : parsed && parsed.candles);
    } else {
      text = await stored.blob.text();
      candles = core.parseCsv(compatibleCsv(text));
    }
    const dukascopy=/dukascopy/i.test([meta.source,meta.fileName,meta.entryPath,meta.provenance].join(' '));
    const replayCalendar=verifiedReplayCalendar(candles,meta,dukascopy);
    if(dukascopy)candles=candles.filter(b=>!(b.volume===0&&b.high===b.low));
    if (candles.length < 20) throw new Error('Pack historis rusak atau tidak lagi memiliki candle valid.');
    return cachePut(id, {
      id: id, kind: 'pack', symbol: meta.symbol, timeframe: meta.timeframe,
      dukascopy,replayCalendar,source: meta.source, sampleOnly: false, start: meta.start, end: meta.end,
      rowCount: meta.rowCount, candles: candles, aggregatedByTf: {}
    });
  }

  async function loadStitchedAll(symbol) {
    var requested = String(symbol || 'XAUUSD').toUpperCase();
    var cacheKey = STITCHED_ALL_ID + ':' + requested;
    if (candleCache.has(cacheKey)) return candleCache.get(cacheKey);
    var packs = (await storage.listHistoricalPacks()).filter(function (item) {
      return item.symbol === requested;
    }).sort(function (a, b) {
      return Number(a.start || 0) - Number(b.start || 0);
    });
    if (!packs.length) return loadSample();
    if (new Set(packs.map(p=>p.timeframe || 'M1')).size>1)
      throw Error('Pilih satu pack. Timeframe dasar berbeda tidak dapat digabung tanpa mengubah urutan harga.');
    var seriesList = [], calendars = [];
    var finestTf = 'D1';
    for (var i = 0; i < packs.length; i += 1) {
      var loaded = await loadPackCandles(packs[i].id);
      if (loaded && Array.isArray(loaded.candles) && loaded.candles.length) {
        seriesList.push(loaded.candles);
        if(loaded.replayCalendar) calendars.push(loaded.replayCalendar);
        if (timeframeRank(loaded.timeframe || 'M1') < timeframeRank(finestTf)) {
          finestTf = loaded.timeframe || 'M1';
        }
      }
    }
    var merged = core.mergeCandleSeries(seriesList);
    var replayCalendar=calendars.length===1?calendars[0]:null;
    if(replayCalendar&&merged.some(b=>replayCalendar.replayNoTradeBreaks.some(([from,to])=>b.time>=from&&b.time<to)))replayCalendar=null;
    if (!merged.length) return loadSample();
    var startTs = merged[0].time;
    var endTs = merged[merged.length - 1].time;
    var startYm = new Date(startTs * 1000).toISOString().slice(0, 7);
    var endYm = new Date(endTs * 1000).toISOString().slice(0, 7);
    return cachePut(cacheKey, {
      id: STITCHED_ALL_ID,
      kind: 'stitched',
      symbol: requested,
      timeframe: finestTf,
      dukascopy:packs.every(p=>/dukascopy/i.test([p.source,p.fileName,p.entryPath,p.provenance].join(' '))),
      replayCalendar,
      source: 'Lintas Bulan ' + startYm + ' → ' + endYm + ' (' + packs.length + ' pack)',
      sampleOnly: false,
      start: startTs,
      end: endTs,
      rowCount: merged.length,
      candles: merged,
      aggregatedByTf: {}
    });
  }

  async function listSources(symbol) {
    var requested = String(symbol || 'XAUUSD').toUpperCase();
    var sample = null;
    try { sample = await loadSample(); } catch (_) {}
    var packs = [];
    try {
      packs = (await storage.listHistoricalPacks()).filter(function (item) { return item.symbol === requested; }).map(function (item) {
        return Object.assign({ kind: 'pack', sampleOnly: false }, item);
      }).sort(function (a, b) { return Number(a.start || 0) - Number(b.start || 0); });
    } catch (_) {}
    var output = [];
    if (packs.length >= 2 && packs.every(p=>p.timeframe===packs[0].timeframe)) {
      var firstYm = packs[0].start ? new Date(Number(packs[0].start) * 1000).toISOString().slice(0, 7) : '';
      var lastYm = packs[packs.length - 1].end ? new Date(Number(packs[packs.length - 1].end) * 1000).toISOString().slice(0, 7) : '';
      var totalRows = packs.reduce(function (acc, p) { return acc + Number(p.rowCount || 0); }, 0);
      output.push({
        id: STITCHED_ALL_ID,
        kind: 'stitched',
        symbol: requested,
        timeframe: packs[0].timeframe || 'M1',
        source: 'Lintas Bulan ' + firstYm + ' → ' + lastYm + ' (' + packs.length + ' pack)',
        sampleOnly: false,
        start: packs[0].start,
        end: packs[packs.length - 1].end,
        rowCount: totalRows,
        label: 'Semua Pack Berurutan (' + firstYm + ' → ' + lastYm + ' · ' + packs.length + ' bln)'
      });
    }
    if (sample && sample.symbol === requested && (sample.rowCount > 0 || !packs.length)) {
      output.push({
        id: sample.id, kind: 'sample', symbol: sample.symbol, timeframe: sample.timeframe,
        source: sample.source, sampleOnly: true, start: sample.start, end: sample.end,
        rowCount: sample.rowCount, label: sample.label
      });
    }
    return output.concat(packs);
  }

  async function resolveSource(symbol, sourceId) {
    var id = String(sourceId || selectedSourceId() || SAMPLE_ID);
    if (id === STITCHED_ALL_ID) {
      return loadStitchedAll(symbol);
    }
    if (id === SAMPLE_ID) {
      var s = await loadSample();
      if (!s.aggregatedByTf) s.aggregatedByTf = {};
      return s;
    }
    if (id.indexOf('pack:') === 0) return loadPackCandles(id);
    setSelectedSourceId(SAMPLE_ID);
    var fallback = await loadSample();
    if (!fallback.aggregatedByTf) fallback.aggregatedByTf = {};
    return fallback;
  }

  async function sourceFor(symbol, timeframe, sourceId) {
    var targetSeconds = timeframeRank(timeframe);
    var source = await resolveSource(symbol, sourceId);
    await root.AmyBloodNumeric?.wait();
    var sourceSeconds = timeframeRank(source.timeframe || 'M1');
    if (sourceSeconds > targetSeconds || targetSeconds % sourceSeconds !== 0) {
      throw new Error('Pack ' + (source.timeframe || 'M1') + ' tidak dapat dipakai untuk ' + timeframe + '.');
    }
    return source;
  }

  function fullAggregated(source, timeframe) {
    if (!source.aggregatedByTf) source.aggregatedByTf = {};
    if (!source.aggregatedByTf[timeframe]) {
      source.aggregatedByTf[timeframe] = core.aggregateCandles(source.candles, timeframe, {
        sourceTimeframe: source.timeframe,
        nyCloseDst: true,
        trustedSeries: true
      });
    }
    return source.aggregatedByTf[timeframe];
  }

  // Fast O(log n) visible candle slice for replay playback (eliminates full-dataset re-aggregation on every step!)
  function fastVisibleCandles(source, timeframe, cursor) {
    var tfSec = core.timeframeSeconds(timeframe);
    var srcSec = core.timeframeSeconds(source.timeframe || 'M1');
    var full = fullAggregated(source, timeframe);
    if (cursor == null) return full.slice();

    if (tfSec === srcSec) {
      var lo = 0, hi = full.length;
      while (lo < hi) {
        var mid = (lo + hi) >> 1;
        if (full[mid].time <= cursor) lo = mid + 1;
        else hi = mid;
      }
      return full.slice(0, lo);
    }

    // Binary search last fully completed bar where lastSourceTime <= cursor
    var l = 0, h = full.length;
    while (l < h) {
      var m = (l + h) >> 1;
      var lastTs = full[m].lastSourceTime != null ? full[m].lastSourceTime : full[m].time;
      if (lastTs <= cursor) l = m + 1;
      else h = m;
    }
    var result = full.slice(0, l);

    // Check if next bar is partially formed at cursor (intra-candle MTF parity without future leak)
    if (l < full.length && full[l].time <= cursor) {
      var bucketStart = full[l].time;
      var src = source.candles;
      var sLo = 0, sHi = src.length;
      while (sLo < sHi) {
        var sm = (sLo + sHi) >> 1;
        if (src[sm].time < bucketStart) sLo = sm + 1;
        else sHi = sm;
      }
      var partial = null;
      for (var k = sLo; k < src.length; k += 1) {
        var c = src[k];
        if (c.time > cursor) break;
        if (!partial) {
          partial = {
            time: bucketStart, open: c.open, high: c.high, low: c.low, close: c.close,
            ...(Number.isFinite(c.volume) ? {volume:c.volume} : {}),
            ...(c.cisdIneligible?{cisdIneligible:true}:{}), sourceCount: 1, lastSourceTime: c.time
          };
        } else {
          if (c.high > partial.high) partial.high = c.high;
          if (c.low < partial.low) partial.low = c.low;
          partial.close = c.close;
          if(c.cisdIneligible)partial.cisdIneligible=true;
          if (Number.isFinite(partial.volume) && Number.isFinite(c.volume)) partial.volume += c.volume;
          else delete partial.volume;
          partial.sourceCount += 1;
          partial.lastSourceTime = c.time;
        }
      }
      if (partial) result.push(partial);
    }

    return result;
  }

  async function getCandles(options) {
    options = options || {};
    var timeframe = String(options.timeframe || 'M15').toUpperCase();
    var source = await sourceFor(options.symbol || 'XAUUSD', timeframe, options.sourceId);
    var cursor = options.cursor == null ? null : core.finite(options.cursor);
    var candles = fastVisibleCandles(source, timeframe, cursor);
    var last = candles[candles.length-1];
    var lastTime = last && (last.lastSourceTime ?? last.time);
    var low = 0, high = source.candles.length;
    while (low<high) {
      var mid = (low+high) >> 1;
      if (source.candles[mid].time < lastTime) low=mid+1;
      else high=mid;
    }
    let replayCalendar=source.replayCalendar||null;
    if(replayCalendar&&cursor!=null){
      const closedThrough=cursor+core.timeframeSeconds(source.timeframe);
      const breaks=replayCalendar.replayNoTradeBreaks.filter(([,to])=>to<=closedThrough);
      replayCalendar=breaks.length?{
        replayNoTradeBreaks:breaks,
        replayNoTradeBuckets:Object.fromEntries(Object.entries(replayCalendar.replayNoTradeBuckets).map(([tf,slots])=>
          [tf,slots.filter(t=>t+core.timeframeSeconds(tf)<=closedThrough)]))
      }:null;
    }
    return {
      sourceId: source.id,
      baseCandle: last && source.candles[low]?.time===lastTime ? source.candles[low] : null,
      symbol: source.symbol,
      timeframe: timeframe,
      sourceTimeframe: source.timeframe,
      source: source.source,
      dukascopy:source.dukascopy,
      replayCalendar,
      sampleOnly: Boolean(source.sampleOnly),
      start: source.start,
      end: source.end,
      rowCount: source.rowCount || source.candles.length,
      candles: candles
    };
  }

  async function getTimeline(options) {
    var result = await getCandles(Object.assign({}, options, { cursor: null }));
    return result.candles.map(function (candle) { return candle.lastSourceTime == null ? candle.time : candle.lastSourceTime; });
  }

  // Fast O(log n) fine-grained base candles strictly inside (fromTime, cursor] for exact M1 SL/TP evaluation
  async function getSubCandles(options) {
    options = options || {};
    var source = await resolveSource(options.symbol || 'XAUUSD', options.sourceId);
    var raw = source && Array.isArray(source.candles) ? source.candles : [];
    if (!raw.length) return [];
    var cursor = options.cursor == null ? null : core.finite(options.cursor);
    var fromTime = options.fromTime == null ? null : core.finite(options.fromTime);

    var endIdx = raw.length;
    if (cursor != null) {
      var lo = 0, hi = raw.length;
      while (lo < hi) {
        var mid = (lo + hi) >> 1;
        if (raw[mid].time <= cursor) lo = mid + 1;
        else hi = mid;
      }
      endIdx = lo;
    }

    var startIdx = 0;
    if (fromTime != null) {
      var sLo = 0, sHi = endIdx;
      while (sLo < sHi) {
        var sMid = (sLo + sHi) >> 1;
        if (raw[sMid].time <= fromTime) sLo = sMid + 1;
        else sHi = sMid;
      }
      startIdx = sLo;
    }
    return raw.slice(startIdx, endIdx);
  }

  async function deleteSource(id) {
    if (String(id || '').indexOf('pack:') !== 0) return false;
    await storage.deleteHistoricalPack(id);
    cacheDelete(id);
    cacheDelete(STITCHED_ALL_ID + ':XAUUSD');
    if (selectedSourceId() === id) setSelectedSourceId(SAMPLE_ID);
    return true;
  }

  function isAndroidCloudOrigin() {
    return typeof location !== 'undefined' && location.origin === 'https://appassets.androidplatform.net';
  }

  function supportsManualCloudCatalogue() {
    return Boolean(root.AmyPlatform && root.AmyPlatform.isPWA) || isAndroidCloudOrigin();
  }

  var REPLAY_WORKER = 'https://amy-backtest.suhaimitoamy.workers.dev/api/candles';

  function usesReplayWorker() {
    return isAndroidCloudOrigin() || (typeof location !== 'undefined' && location.origin === 'https://suhaimitoamy.github.io' && Boolean(root.AmyPlatform && root.AmyPlatform.isPWA));
  }

  function cloudApiBase() {
    if (usesReplayWorker()) return REPLAY_WORKER;
    if (typeof location !== 'undefined') {
      var proto = String(location.protocol || '').toLowerCase();
      var host = String(location.hostname || '').toLowerCase();
      // On any HTTP/HTTPS deployment (localhost, Vercel, preview URL), always use relative /api/candles
      if ((proto === 'http:' || proto === 'https:') && host && host !== 'appassets.androidplatform.net') {
        return '/api/candles';
      }
    }
    return 'https://amy-fx.vercel.app/api/candles';
  }

  function catalogueError(message) {
    var err = new Error(message);
    err.cloudCatalogue = true;
    return err;
  }

  async function fetchCatalogueJson(url) {
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 9000) : null;
    try {
      var resp = await fetch(url, { cache: 'no-store', signal: controller ? controller.signal : undefined });
      if (!resp.ok) {
        var status = Number(resp.status);
        if (status === 402) throw catalogueError('Layanan Cloud mencapai batas paket (HTTP 402).');
        if (status === 429) throw catalogueError('Batas permintaan Cloud tercapai (HTTP 429).');
        if (status >= 500) throw catalogueError('Layanan Cloud bermasalah (HTTP ' + status + ').');
        throw catalogueError('Katalog tidak tersedia (HTTP ' + status + ').');
      }
      try { return await resp.json(); }
      catch (err) {
        if (controller && controller.signal.aborted) throw err;
        throw catalogueError('Respons katalog tidak valid (bukan JSON).');
      }
    } catch (err) {
      if (err && err.cloudCatalogue) throw err;
      if ((controller && controller.signal.aborted) || (err && ['AbortError', 'TimeoutError'].includes(err.name))) {
        throw catalogueError('Waktu tunggu katalog habis.');
      }
      throw catalogueError('Koneksi katalog gagal (jaringan atau akses browser).');
    } finally {
      if (timer !== null) clearTimeout(timer);
    }
  }

  function validCatalogueEntry(year, item) {
    if (!item || typeof item.file !== 'string') return null;
    var match = MONTH_ARCHIVE.exec(item.file);
    if (!match || match[1] !== year || Number(match[2]) !== Number(item.month)) return null;
    if (!Number.isSafeInteger(item.size) || item.size <= 0) return null;
    if (item.sourceId != null && !RELEASE_REPOS.some(function (r) { return r.sourceId === item.sourceId; })) return null;
    var month = Number(match[2]);
    return { file: item.file, size: item.size, sizeKb: Math.ceil(item.size / 1024),
      month: month, monthStr: match[2], label: match[2] + ' - ' + MONTH_LABELS[month - 1],
      sourceId: item.sourceId || null, digest: /^sha256:[a-f0-9]{64}$/.test(item.digest || '') ? item.digest : null };
  }

  function normalizeCatalogue(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
    var manifest = {};
    Object.keys(data).filter(function (year) { return /^\d{4}$/.test(year) && Array.isArray(data[year]); }).forEach(function (year) {
      var months = new Map();
      data[year].forEach(function (item) {
        var valid = validCatalogueEntry(year, item);
        if (!valid) return;
        var prev = months.get(valid.month);
        if (!prev || (valid.sourceId === 'legacy' && prev.sourceId !== 'legacy')) months.set(valid.month, valid);
      });
      if (months.size) manifest[year] = Array.from(months.values()).sort(function (a, b) { return a.month - b.month; });
    });
    return Object.keys(manifest).length ? manifest : null;
  }

  function releaseBase(repo) {
    return 'https://github.com/suhaimitoamy/' + repo.name + '/releases/download/' + RELEASE_TAG + '/';
  }

  function catalogueFromRelease(data, repo) {
    if (!data || data.tag_name !== RELEASE_TAG || data.draft !== false || !Array.isArray(data.assets)) return null;
    var years = {};
    data.assets.forEach(function (asset) {
      if (!asset || asset.state !== 'uploaded' || typeof asset.name !== 'string') return;
      var match = MONTH_ARCHIVE.exec(asset.name);
      // Only accept exact official download URLs; never trust arbitrary URLs in metadata.
      if (!match || asset.browser_download_url !== releaseBase(repo) + asset.name) return;
      var entry = validCatalogueEntry(match[1], { file: asset.name, month: Number(match[2]), size: asset.size, sourceId: repo.sourceId, digest: asset.digest });
      if (entry) (years[match[1]] || (years[match[1]] = [])).push(entry);
    });
    return years;
  }

  async function loadReleaseCatalogue() {
    var results = await Promise.allSettled(RELEASE_REPOS.map(async function (repo) {
      var url = 'https://api.github.com/repos/suhaimitoamy/' + repo.name + '/releases/tags/' + RELEASE_TAG;
      var catalogue = catalogueFromRelease(await fetchCatalogueJson(url), repo);
      if (!catalogue) throw catalogueError('Metadata rilis GitHub tidak valid.');
      return catalogue;
    }));
    var merged = {};
    // Promise.allSettled keeps legacy first; normalizeCatalogue also preserves source priority.
    results.forEach(function (result) {
      if (result.status !== 'fulfilled') return;
      Object.keys(result.value).forEach(function (year) {
        (merged[year] || (merged[year] = [])).push.apply(merged[year], result.value[year]);
      });
    });
    return { manifest: normalizeCatalogue(merged), partial: results.some(function (r) { return r.status === 'rejected'; }),
      reason: results.map(function (r, i) { return r.status === 'rejected' ? RELEASE_REPOS[i].name + ': ' + r.reason.message : ''; }).filter(Boolean).join(' ') };
  }

  function getCloudCatalogState() {
    return Object.assign({}, cloudCatalogState);
  }

  function getCloudArchiveDownloadUrl(year, file) {
    if (cloudCatalogState.mode !== 'manual' || !cloudManifestCache) return null;
    var item = (cloudManifestCache[String(year)] || []).find(function (m) { return m.file === String(file); });
    var repo = item && RELEASE_REPOS.find(function (r) { return r.sourceId === item.sourceId; });
    return repo ? releaseBase(repo) + encodeURIComponent(item.file) : null;
  }

  async function loadCloudManifest(force) {
    if (cloudManifestPending) return cloudManifestPending;
    if (!force && (cloudManifestCache || cloudCatalogState.mode === 'unavailable') && Date.now() - cloudManifestFetchedAt < 300000) return cloudManifestCache;
    cloudCatalogState = { mode: 'loading', reason: '', partial: false };
    cloudManifestPending = (async function () {
      try {
        var raw = await fetchCatalogueJson(cloudApiBase() + '?manifest=1');
        if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.error ||
            (Object.keys(raw).length && !Object.keys(raw).some(function (year) { return /^\d{4}$/.test(year) && Array.isArray(raw[year]); }))) {
          throw catalogueError('Struktur katalog tidak valid.');
        }
        var data = normalizeCatalogue(raw);
        if (usesReplayWorker() && data) {
          var verified = Object.values(data).flat();
          if (verified.some(function (item) { return item.sourceId !== 'pro' || !item.digest; })) {
            throw catalogueError('Katalog Cloud tidak mempunyai checksum resmi.');
          }
        }
        if (!data) throw catalogueError('Katalog kosong atau tidak berisi arsip bulanan yang valid.');
        cloudManifestCache = data;
        cloudManifestFetchedAt = Date.now();
        cloudCatalogState = { mode: 'proxy', reason: '', partial: false };
        return data;
      } catch (err) {
        var reason = err.message;
        // Release ZIPs cannot reliably be fetched from the PWA or Android
        // WebView origin. On those two app platforms only, offer public CORS
        // metadata and explicit download/import, not a new install mechanism.
        if (supportsManualCloudCatalogue()) {
          var fallback = await loadReleaseCatalogue();
          if (fallback.manifest) {
            cloudManifestCache = fallback.manifest;
            cloudManifestFetchedAt = Date.now();
            cloudCatalogState = { mode: 'manual', reason: reason, partial: fallback.partial, details: fallback.reason };
            return cloudManifestCache;
          }
          if (fallback.reason) reason += ' ' + fallback.reason;
        }
        cloudManifestCache = null;
        cloudManifestFetchedAt = Date.now();
        cloudCatalogState = { mode: 'unavailable', reason: reason, partial: false };
        return null;
      }
    })();
    try { return await cloudManifestPending; }
    finally { cloudManifestPending = null; }
  }

  async function downloadSingleCloudZip(item, year, onProgress, results) {
    var fileName = item.file;
    var sourceId = item.sourceId === 'legacy' || item.sourceId === 'pro' ? item.sourceId : null;
    var query = '?file=' + encodeURIComponent(fileName) + (sourceId ? '&source=' + sourceId : '');
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 30000) : null;
    var blob;
    try {
      var resp = await fetch(cloudApiBase() + query, { cache: 'no-store', signal: controller ? controller.signal : undefined });
      if (!resp.ok) {
        if (!usesReplayWorker()) cloudManifestCache = null;
        throw new Error('Gagal mengunduh ' + fileName + ' dari Cloud (HTTP ' + resp.status + ').');
      }
      blob = await resp.blob();
    } finally { if (timer !== null) clearTimeout(timer); }
    if (item.size && blob.size !== item.size) {
      if (!usesReplayWorker()) cloudManifestCache = null;
      throw new Error('Ukuran arsip berubah sejak katalog dimuat. Buka kembali katalog Cloud atau impor file lokal.');
    }
    if (usesReplayWorker()) {
      if (!item.digest || !root.crypto || !root.crypto.subtle) throw new Error('Checksum arsip tidak dapat diperiksa.');
      var hash = await root.crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
      var actual = 'sha256:' + Array.from(new Uint8Array(hash), function (byte) { return byte.toString(16).padStart(2, '0'); }).join('');
      if (actual !== item.digest) throw new Error('Checksum arsip tidak cocok. File tidak disimpan.');
    }
    var provenance = 'Cloud XAUUSD ' + year + ' (' + fileName + ')' +
      (sourceId === 'pro' ? ' · GitHub Amy-fx-pro' : sourceId === 'legacy' ? ' · GitHub Amy-fx' : '');
    try { Object.defineProperty(blob, 'name', { value: fileName }); } catch (_) {}
    await scanZip(blob, { name: fileName, provenance: provenance }, 0, results, onProgress, 'M1');
  }

  // Download only the monthly archives listed in the latest available catalogue.
  // The full-year archive can exceed the serverless proxy payload limit.
  async function installCloudPack(year, monthOption, onProgress) {
    if (!root.AmyZipArchive) throw new Error('ZIP reader belum dimuat.');
    var results = [];
    var y = String(year || '2025');
    var manifest = await loadCloudManifest();
    var months = manifest && Array.isArray(manifest[y]) ? manifest[y] : [];
    if (!months.length) throw new Error('Daftar arsip bulanan belum tersedia. Coba buka kembali katalog atau gunakan impor ZIP/CSV lokal.');
    if (cloudCatalogState.mode !== 'proxy') throw new Error('Pemasangan otomatis tidak tersedia. Unduh ZIP dari GitHub lalu impor file lokal.');

    var selected = !monthOption || monthOption === 'ALL' ? months : months.filter(function (item) {
      return item.file === String(monthOption);
    });
    if (!selected.length) throw new Error('Arsip bulan ini belum tersedia di Cloud. Gunakan impor file lokal jika memilikinya.');
    for (var i = 0; i < selected.length; i += 1) {
      var item = selected[i];
      if (onProgress) onProgress({
        stage: 'download', index: i + 1, total: selected.length,
        message: 'Mengunduh ' + (i + 1) + '/' + selected.length + ': ' + item.label + ' (' + item.sizeKb + ' KB)…'
      });
      try { await downloadSingleCloudZip(item, y, onProgress, results); }
      catch (err) {
        if (usesReplayWorker()) cloudCatalogState = { mode: 'manual', reason: err.message || 'Unduhan Cloud gagal.', partial: false, failedFile: item.file };
        throw err;
      }
      await new Promise(function (resolve) { setTimeout(resolve, 25); });
    }
    if (onProgress) onProgress({ stage: 'done', packCount: results.length, message: results.length + ' pack berhasil dipasang!' });
    return results;
  }

  root.AmyPracticeData = Object.freeze({
    SAMPLE_ID: SAMPLE_ID,
    STITCHED_ALL_ID: STITCHED_ALL_ID,
    loadSample: loadSample,
    listSources: listSources,
    selectedSourceId: selectedSourceId,
    setSelectedSourceId: setSelectedSourceId,
    getCandles: getCandles,
    getSubCandles: getSubCandles,
    getTimeline: getTimeline,
    importFiles: importFiles,
    deleteSource: deleteSource,
    sourceFor: sourceFor,
    sourceLabel: sourceLabel,
    cloudApiBase: cloudApiBase,
    isAndroidCloudOrigin: isAndroidCloudOrigin,
    supportsManualCloudCatalogue: supportsManualCloudCatalogue,
    loadCloudManifest: loadCloudManifest,
    getCloudCatalogState: getCloudCatalogState,
    getCloudArchiveDownloadUrl: getCloudArchiveDownloadUrl,
    installCloudPack: installCloudPack
  });
})(typeof window !== 'undefined' ? window : globalThis);
