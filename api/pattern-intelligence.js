import fs from 'node:fs';
import { isValidGeminiApiKey } from '../lib/amy-assistant-engine.mjs';

const ENCODED_KEYS = [
  'QVEuQWI4Uk42TEx4QWtUM2E2cHNmQkJJNVI0TmNtMDVySVdRcy01WGo5R3ROM1B2TW52V1E=',
  'QVEuQWI4Uk42SzVONm5tNmNQclJqLXdFNG5Hc0plMWh2UzN3R0loV2tNdFVPeE1DNURaY3c=',
  'QVEuQWI4Uk42SnVYMGI5elFMQzRzRjk2alBRYnh4MVNrY2VvSG9rZHlQeW5zY2pFUGxpWFE=',
  'QVEuQWI4Uk42SW5Kck5KNTE1WFZzaTYzXzBoeWtnZ3YyMUtPSWNrM3B2N1pBYU40M1QtOWc='
];

function getFallbackKey() {
  try {
    const enc = ENCODED_KEYS[Math.floor(Math.random() * ENCODED_KEYS.length)];
    const decoded = Buffer.from(enc, 'base64').toString('utf-8').trim();
    return isValidGeminiApiKey(decoded) ? decoded : '';
  } catch (_) {
    return '';
  }
}

function resolveApiKey() {
  let apiKey = isValidGeminiApiKey(process.env.GEMINI_API_KEY) ? process.env.GEMINI_API_KEY.trim() : '';
  if (!apiKey) {
    try {
      if (fs.existsSync('/root/.gemini_keys')) {
        const rawKeys = fs.readFileSync('/root/.gemini_keys', 'utf-8');
        apiKey = rawKeys.split('\n').map(s => s.trim()).find(isValidGeminiApiKey) || '';
      }
    } catch (_) {}
  }
  if (!apiKey) apiKey = getFallbackKey();
  return isValidGeminiApiKey(apiKey) ? apiKey : '';
}

function safeParseJsonBlock(rawText) {
  const txt = String(rawText || '').trim();
  if (!txt) return null;
  const cleaned = txt.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  try {
    const obj = JSON.parse(cleaned);
    if (obj && typeof obj === 'object') return obj;
  } catch (_) {}
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (match) {
    try {
      const obj = JSON.parse(match[0]);
      if (obj && typeof obj === 'object') return obj;
    } catch (_) {}
  }
  return null;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }

  let payload = req.body;
  if (typeof payload === 'string' && payload) {
    try { payload = JSON.parse(payload); } catch (_) { payload = {}; }
  } else if (!payload || typeof payload !== 'object') {
    payload = {};
  }

  const summary = payload.summary;
  const queryContext = payload.queryContext || {};
  const sampleMatches = Array.isArray(payload.sampleMatches) ? payload.sampleMatches.slice(0, 8) : [];
  const tf = String(payload.tf || 'M15').toUpperCase();
  const horizon = String(payload.horizon || '15m');
  const filterMode = String(payload.filterMode || 'CONTEXT');
  const deterministicBrief = payload.deterministicBrief || null;

  if (!summary || typeof summary.total !== 'number') {
    return res.status(400).json({ ok: false, error: 'Statistik summary pola historis wajib disertakan.' });
  }

  const apiKey = resolveApiKey();
  if (!apiKey) {
    return res.status(200).json({
      ok: false,
      code: 'NO_VALID_KEY',
      error: 'API Key Gemini belum aktif, menampilkan analisis statistik deterministik.',
      fallbackBrief: deterministicBrief
    });
  }

  const sysPrompt =
    'Kamu adalah Amy Pattern Intelligence — analis kuantitatif XAU/USD (Gold) berbasis bukti historis nyata (2022–2026).\n' +
    'ATURAN KETAT ANTI-HALUSINASI:\n' +
    '1. DILARANG KERAS mengarang angka baru, persen baru, tahun baru, atau harga baru di luar JSON statistik yang diberikan.\n' +
    '2. DILARANG mengklaim kepastian arah atau memberi sinyal beli/jual. Jelaskan probabilitas naik vs turun secara objektif.\n' +
    '3. Selalu sebutkan distribusi lengkap (jumlah cocok, berapa turun, berapa naik, dan kondisi pembalikan / invalidasi).\n' +
    '4. Jika total sampel < 15 atau perbedaan tipis (MIXED), wajib tegaskan bahwa bukti historis belum konklusif.\n' +
    '5. Balas HANYA dalam format JSON valid dengan 4 properti string berbahasa Indonesia natural: ' +
    '{"headline":"...","evidenceNarrative":"...","invalidationNote":"...","honestConclusion":"..."}';

  const groundedInput = {
    timeframe: tf,
    horizon,
    filterMode,
    liveContext: queryContext,
    measuredSummary: {
      totalMatchedDays: summary.total,
      upCount: summary.upCount,
      downCount: summary.downCount,
      flatCount: summary.flatCount,
      upPct: summary.upPct,
      downPct: summary.downPct,
      avgSimilarityPct: summary.avgSimilarity,
      dominantSide: summary.dominantSide,
      lowSample: summary.lowSample,
      isConclusive: summary.isConclusive,
      medianMoveUsd: summary.medianRetUsd,
      medianMfeUpUsd: summary.medianMfeUpUsd,
      medianMaeDnUsd: summary.medianMaeDnUsd,
      invalidationDrivers: summary.invalidationDrivers
    },
    topExamples: sampleMatches
  };

  const modelsToTry = ['gemini-3.1-flash-lite', 'gemini-4-hydrogen'];
  let aiBrief = null;
  let usedModel = '';
  let lastStatus = 0;

  for (const m of modelsToTry) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const generationConfig = m.startsWith('gemini-4-')
        ? { maxOutputTokens: 700 }
        : { maxOutputTokens: 700, responseMimeType: 'application/json' };
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'aistudio-build'
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: sysPrompt }] },
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text:
                    'Susun penjelasan Amy Pattern Intelligence berdasarkan data statistik terukur berikut (jangan tambah angka fiktif):\n' +
                    JSON.stringify(groundedInput)
                }
              ]
            }
          ],
          generationConfig
        }),
        signal: AbortSignal.timeout(12000)
      });
      lastStatus = resp.status;
      if (resp.ok) {
        const result = await resp.json();
        const parts = result?.candidates?.[0]?.content?.parts || [];
        const rawText = parts.filter(p => !p.thought && p.text).map(p => p.text).join('').trim() || parts[0]?.text || '';
        const parsed = safeParseJsonBlock(rawText);
        if (parsed && parsed.evidenceNarrative && parsed.honestConclusion) {
          aiBrief = {
            headline: String(parsed.headline || '').trim(),
            evidenceNarrative: String(parsed.evidenceNarrative || '').trim(),
            invalidationNote: String(parsed.invalidationNote || '').trim(),
            honestConclusion: String(parsed.honestConclusion || '').trim()
          };
          usedModel = m;
          break;
        }
      }
    } catch (_) {}
  }

  if (!aiBrief) {
    return res.status(200).json({
      ok: false,
      code: lastStatus === 429 ? 'RATE_LIMITED' : 'UPSTREAM_UNAVAILABLE',
      error: 'Koneksi Gemini sedang sibuk, menampilkan analisis bukti statistik lokal.',
      fallbackBrief: deterministicBrief
    });
  }

  return res.status(200).json({
    ok: true,
    model: usedModel,
    brief: aiBrief
  });
}
