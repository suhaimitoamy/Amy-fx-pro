// Serverless proxy for historical candle archives hosted on GitHub Releases.
// Provides CORS headers and CDN edge caching for Safari PWA, Android WebView, and desktop clients.

export const DATASET_RELEASE_BASES = Object.freeze([
  'https://github.com/suhaimitoamy/Amy-fx/releases/download/amyfx-market-dataset-8years',
  'https://github.com/suhaimitoamy/Amy-fx-pro/releases/download/amyfx-market-dataset-8years'
]);

export async function fetchDualSource(subPath, options = {}) {
  let lastResponse = null;
  let lastError = null;
  for (const base of DATASET_RELEASE_BASES) {
    try {
      const url = `${base}/${subPath}`;
      const resp = await fetch(url, options);
      if (resp.ok) {
        return { response: resp, sourceBase: base };
      }
      lastResponse = resp;
    } catch (err) {
      lastError = err;
    }
  }
  if (lastResponse) return { response: lastResponse, sourceBase: null };
  throw lastError || new Error('All dataset upstream sources failed');
}

const DATASET_SOURCE_IDS = Object.freeze(['legacy', 'pro']);
const MONTH_FILE = /^XAUUSD_(\d{4})_(0[1-9]|1[0-2])_[A-Za-z0-9_-]+\.zip$/;

export function mergeDatasetManifests(sources) {
  const merged = {};
  for (const { manifest, sourceId } of sources) {
    if (!manifest || typeof manifest !== 'object' || !DATASET_SOURCE_IDS.includes(sourceId)) continue;
    for (const [year, items] of Object.entries(manifest)) {
      if (!/^\d{4}$/.test(year) || !Array.isArray(items)) continue;
      for (const item of items) {
        if (!item || typeof item.file !== 'string') continue;
        const match = MONTH_FILE.exec(item.file);
        if (!match || match[1] !== year || Number(match[2]) !== Number(item.month)) continue;
        if (!Number.isSafeInteger(item.size) || item.size <= 0) continue;
        const month = Number(match[2]);
        const months = merged[year] ||= new Map();
        // Keep the configured source priority for duplicates, even when its filename differs.
        if (months.has(month)) continue;
        months.set(month, { ...item, month, monthStr: match[2], sourceId });
      }
    }
  }
  return Object.fromEntries(Object.entries(merged).map(([year, months]) =>
    [year, [...months.values()].sort((a, b) => a.month - b.month)]));
}

export async function fetchDatasetManifest() {
  const responses = await Promise.allSettled(DATASET_RELEASE_BASES.map(async (base, index) => {
    const response = await fetch(`${base}/manifest_months.json`, {
      headers: { 'User-Agent': 'AmyFX-Cloud-Candles-Proxy/1.0' },
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return { manifest: await response.json(), sourceId: DATASET_SOURCE_IDS[index] };
  }));
  const sources = responses.filter(result => result.status === 'fulfilled').map(result => result.value);
  const manifest = mergeDatasetManifests(sources);
  if (!Object.keys(manifest).length) throw new Error('No valid monthly dataset manifest');
  return { manifest, sources: sources.map(source => source.sourceId) };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'method_not_allowed' });

  const { file, manifest, source } = req.query;

  // 1. Serve Manifest
  if (manifest === '1' || manifest === 'true') {
    try {
      const { manifest: json, sources } = await fetchDatasetManifest();
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
      res.setHeader('X-AmyFX-Dataset-Source', sources.join(','));
      return res.status(200).json(json);
    } catch (err) {
      return res.status(502).json({ error: 'failed_to_load_manifest', message: String(err.message || err) });
    }
  }

  // 2. Serve Archive ZIP file
  if (!file) {
    return res.status(400).json({ error: 'missing_file_parameter' });
  }

  // Security whitelist: filename must match XAUUSD standard archive naming
  const cleanFile = String(file).trim();
  if (!/^XAUUSD_\d{4}_[A-Za-z0-9_-]+\.zip$/.test(cleanFile)) {
    return res.status(400).json({ error: 'invalid_file_name' });
  }

  try {
    const options = { headers: { 'User-Agent': 'AmyFX-Cloud-Candles-Proxy/1.0' } };
    let upstream, sourceBase;
    if (source != null) {
      const index = DATASET_SOURCE_IDS.indexOf(source);
      if (index === -1) return res.status(400).json({ error: 'invalid_dataset_source' });
      sourceBase = DATASET_RELEASE_BASES[index];
      // An advertised pack must come from its selected release, not a different archive
      // that happens to have the same name.
      upstream = await fetch(`${sourceBase}/${encodeURIComponent(cleanFile)}`, options);
    } else {
      const result = await fetchDualSource(encodeURIComponent(cleanFile), options);
      upstream = result.response;
      sourceBase = result.sourceBase;
    }

    if (!upstream.ok) {
      return res.status(upstream.status).json({ error: 'upstream_not_found', status: upstream.status });
    }

    const arrayBuffer = await upstream.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${cleanFile}"`);
    res.setHeader('Content-Length', buffer.length);
    res.setHeader('Cache-Control', 'public, s-maxage=3600, max-age=300');
    if (sourceBase) res.setHeader('X-AmyFX-Dataset-Source', sourceBase);

    return res.status(200).send(buffer);
  } catch (err) {
    return res.status(502).json({ error: 'download_failed', message: String(err.message || err) });
  }
}
