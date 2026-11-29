// Serverless public catalog & streaming redirect proxy for Amy FX Pro Cloud Videos hosted on GitHub.
// Completely independent (Vercel serverless compatible), zero PAT required for viewers.

export const DEFAULT_VIDEO_REPOS = Object.freeze([
  'suhaimitoamy/Amy-fx',
  'suhaimitoamy/Amy-fx-pro'
]);

export const DEFAULT_VIDEO_BRANCH = 'cloud-videos';
export const MANIFEST_REL_PATH = 'videos/manifest.json';

const REPO_SEGMENT_RE = /^[A-Za-z0-9_.-]{1,100}$/;
const BRANCH_RE = /^[A-Za-z0-9._/-]{1,100}$/;
const VIDEO_FILE_RE = /^[A-Za-z0-9._-]{1,180}\.(mp4|webm|ogg|mov|m4v)$/i;
const ALLOWED_VIDEO_URL_PREFIXES = [
  'https://raw.githubusercontent.com/',
  'https://cdn.jsdelivr.net/gh/',
  'https://github.com/'
];
const SAFE_DATA_IMAGE_RE = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i;

export function parseRepoSlug(raw) {
  const cleaned = String(raw || '').trim().replace(/^\/+|\/+$/g, '');
  if (!cleaned || cleaned.includes('..') || cleaned.includes('://')) return null;
  const parts = cleaned.split('/');
  if (parts.length !== 2) return null;
  const [owner, name] = parts;
  if (!REPO_SEGMENT_RE.test(owner) || !REPO_SEGMENT_RE.test(name) || owner === '.' || name === '.') return null;
  return { owner, name, slug: `${owner}/${name}` };
}

export function sanitizeBranch(raw) {
  const b = String(raw || DEFAULT_VIDEO_BRANCH).trim();
  if (!b || !BRANCH_RE.test(b) || b.startsWith('/') || b.endsWith('/') || b.includes('..') || b.includes('//')) {
    return null;
  }
  return b;
}

export function isSafeVideoUrl(url) {
  const u = String(url || '').trim();
  if (!u || u.length > 1000) return false;
  if (u.startsWith('/api/cloud-videos?')) return true;
  return ALLOWED_VIDEO_URL_PREFIXES.some((prefix) => u.startsWith(prefix));
}

export function isSafeThumbUrl(url) {
  const u = String(url || '').trim();
  if (!u || u.length > 90000) return false;
  if (SAFE_DATA_IMAGE_RE.test(u)) return true;
  if (u.startsWith('https://raw.githubusercontent.com/') && !/["'()\\\r\n]/.test(u)) return true;
  return false;
}

export function sanitizeManifestVideo(entry, fallbackRepo, fallbackBranch) {
  if (!entry || typeof entry !== 'object') return null;
  const fileName = String(entry.fileName || entry.mediaName || '').trim();
  const cloudPath = String(entry.cloudPath || '').trim().replace(/^\/+/, '');
  const sha256 = String(entry.sha256 || entry.contentHash || '').trim().toLowerCase();
  let mediaUrl = String(entry.mediaUrl || entry.cloudUrl || '').trim();

  if (!mediaUrl && cloudPath && fallbackRepo && fallbackBranch) {
    const encodedPath = cloudPath.split('/').map(encodeURIComponent).join('/');
    mediaUrl = `https://raw.githubusercontent.com/${fallbackRepo}/${encodeURIComponent(fallbackBranch)}/${encodedPath}`;
  }

  if (!isSafeVideoUrl(mediaUrl)) return null;

  const rawThumb = String(entry.thumbnailUrl || entry.videoThumb || '').trim();
  const thumbnailUrl = isSafeThumbUrl(rawThumb) ? rawThumb : '';
  const tags = Array.isArray(entry.tags)
    ? entry.tags.map((t) => String(t || '').trim().slice(0, 32)).filter(Boolean).slice(0, 8)
    : ['Video', 'Cloud'];

  return {
    id: String(entry.id || (sha256 ? `cloud_vid_${sha256.slice(0, 16)}` : `cloud_vid_${Date.now()}`)).slice(0, 120),
    sha256: /^[a-f0-9]{64}$/.test(sha256) ? sha256 : '',
    title: String(entry.title || fileName.replace(/\.[^/.]+$/, '') || 'Video Trading').slice(0, 180),
    category: String(entry.category || 'Setup XAU').slice(0, 60),
    tags,
    notes: String(entry.notes || '').slice(0, 500),
    fileName: fileName.slice(0, 180),
    cloudPath: cloudPath.slice(0, 240),
    mediaUrl,
    thumbnailUrl,
    mediaType: String(entry.mediaType || 'video/mp4').startsWith('video/') ? String(entry.mediaType) : 'video/mp4',
    size: Math.max(0, Number(entry.size || entry.mediaSize || 0) || 0),
    uploadedAt: String(entry.uploadedAt || entry.createdAt || ''),
    updatedAt: String(entry.updatedAt || entry.uploadedAt || '')
  };
}

async function fetchManifestFromRepo(repoSlug, branch, fetchImpl = fetch) {
  const parsed = parseRepoSlug(repoSlug);
  if (!parsed) return { ok: false, status: 400 };
  const rawUrl = `https://raw.githubusercontent.com/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.name)}/${encodeURIComponent(branch)}/${MANIFEST_REL_PATH}`;

  try {
    const rawRes = await fetchImpl(rawUrl, {
      headers: { 'User-Agent': 'AmyFX-Cloud-Videos-Proxy/1.0', Accept: 'application/json' },
      cache: 'no-store'
    });
    if (rawRes.ok) {
      const json = await rawRes.json();
      return { ok: true, status: 200, sourceRepo: parsed.slug, branch, data: json };
    }
    if (rawRes.status !== 404) {
      return { ok: false, status: rawRes.status };
    }
  } catch (_) {}

  // Fallback to GitHub Contents API (bypasses raw.githubusercontent.com 5-min cache right after first upload)
  const apiUrl = `https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.name)}/contents/${MANIFEST_REL_PATH}?ref=${encodeURIComponent(branch)}`;
  try {
    const apiRes = await fetchImpl(apiUrl, {
      headers: {
        'User-Agent': 'AmyFX-Cloud-Videos-Proxy/1.0',
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28'
      },
      cache: 'no-store'
    });
    if (apiRes.ok) {
      const payload = await apiRes.json();
      const rawText = Buffer.from(String(payload?.content || '').replace(/\s+/g, ''), 'base64').toString('utf8');
      const json = JSON.parse(rawText);
      return { ok: true, status: 200, sourceRepo: parsed.slug, branch, data: json };
    }
    return { ok: false, status: apiRes.status };
  } catch (_) {
    return { ok: false, status: 502 };
  }
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  const query = req.query || {};
  const branch = sanitizeBranch(query.branch || DEFAULT_VIDEO_BRANCH);
  if (!branch) {
    return res.status(400).json({ ok: false, error: 'invalid_branch' });
  }

  const customRepo = query.repo ? parseRepoSlug(query.repo) : null;
  if (query.repo && !customRepo) {
    return res.status(400).json({ ok: false, error: 'invalid_repo' });
  }
  const candidateRepos = customRepo ? [customRepo.slug] : [...DEFAULT_VIDEO_REPOS];

  // 1. Stream redirect for a specific cloud video file (0 MB Vercel serverless payload overhead)
  if (query.file) {
    const cleanFile = String(query.file).trim();
    if (!VIDEO_FILE_RE.test(cleanFile)) {
      return res.status(400).json({ ok: false, error: 'invalid_video_file_name' });
    }
    const targetRepo = candidateRepos[0];
    const [owner, name] = targetRepo.split('/');
    const targetUrl = `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/${encodeURIComponent(branch)}/videos/${encodeURIComponent(cleanFile)}`;
    res.setHeader('Cache-Control', 'public, s-maxage=300, max-age=300');
    res.setHeader('Location', targetUrl);
    if (typeof res.redirect === 'function') {
      return res.redirect(302, targetUrl);
    }
    return res.status(302).end();
  }

  // 2. Serve public Cloud Video catalog manifest (default when ?manifest=1 or no file param)
  const fetchImpl = req.__fetchImpl || fetch;
  let lastStatus = 404;

  for (const repoSlug of candidateRepos) {
    const result = await fetchManifestFromRepo(repoSlug, branch, fetchImpl);
    if (result.ok && result.data && typeof result.data === 'object') {
      const rawVideos = Array.isArray(result.data.videos) ? result.data.videos : [];
      const seenHashes = new Set();
      const videos = [];
      for (const item of rawVideos) {
        const clean = sanitizeManifestVideo(item, result.sourceRepo, result.branch);
        if (!clean) continue;
        const dedupeKey = clean.sha256 || clean.cloudPath || clean.id;
        if (seenHashes.has(dedupeKey)) continue;
        seenHashes.add(dedupeKey);
        videos.push(clean);
      }

      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=300');
      res.setHeader('X-AmyFX-Video-Source', `${result.sourceRepo}@${result.branch}`);
      return res.status(200).json({
        ok: true,
        schemaVersion: 1,
        repo: result.sourceRepo,
        branch: result.branch,
        updatedAt: String(result.data.updatedAt || ''),
        count: videos.length,
        videos
      });
    }
    lastStatus = result.status || lastStatus;
  }

  // Fresh repo with no cloud-videos branch yet -> return clean empty catalog (HTTP 200, zero console error)
  if (lastStatus === 404) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=120');
    return res.status(200).json({
      ok: true,
      schemaVersion: 1,
      empty: true,
      repo: candidateRepos[0],
      branch,
      updatedAt: '',
      count: 0,
      videos: []
    });
  }

  return res.status(502).json({
    ok: false,
    error: 'failed_to_load_video_catalog',
    status: lastStatus
  });
}
