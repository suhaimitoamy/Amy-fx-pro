import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

await import('../apps/shared/github-cloud-sync.js');
await import('../apps/shared/cloud-video-sync.js');
const cloudVideosApi = (await import('../lib/api-cloud-videos.mjs')).default;

const CV = globalThis.AmyCloudVideoSync;

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial).map(([k, v]) => [k, String(v)]));
  return {
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    removeItem(k) { map.delete(k); },
    dump() { return Object.fromEntries(map.entries()); }
  };
}

test('computeSha256Hex matches Node crypto SHA-256 for binary video buffers', async () => {
  const bytes = new Uint8Array([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x6d, 0x70, 0x34, 0x32, 0xde, 0xad, 0xbe, 0xef]);
  const expected = crypto.createHash('sha256').update(bytes).digest('hex');
  const actual = await CV.computeSha256Hex(bytes);
  assert.equal(actual, expected);
  assert.equal(actual.length, 64);
});

test('multi-layer anti-duplicate detects renamed identical bytes, same cloud path, and same name+size', () => {
  const existing = [
    {
      id: 'cloud_vid_abc123',
      sha256: 'a'.repeat(64),
      cloudPath: 'videos/aaaaaaaaaaaaaaaa_setup-london.mp4',
      fileName: 'Setup London.mp4',
      title: 'Setup London',
      size: 123456
    }
  ];

  // 1. Renamed file with identical SHA-256 content -> DUPLICATE
  const byHash = CV.findDuplicateVideo(
    { sha256: 'a'.repeat(64), fileName: 'copy_totally_different_name.mp4', size: 123456 },
    existing
  );
  assert.equal(byHash.duplicate, true);
  assert.equal(byHash.reason, 'same_content_hash');

  // 2. Same cloud path -> DUPLICATE
  const byPath = CV.findDuplicateVideo(
    { sha256: 'b'.repeat(64), cloudPath: 'videos/aaaaaaaaaaaaaaaa_setup-london.mp4', fileName: 'other.mp4', size: 999 },
    existing
  );
  assert.equal(byPath.duplicate, true);
  assert.equal(byPath.reason, 'same_cloud_path');

  // 3. Normalized name + exact byte size (when hash missing on legacy item) -> DUPLICATE
  const byNameSize = CV.findDuplicateVideo(
    { sha256: '', fileName: 'setup-london.MP4', size: 123456 },
    existing
  );
  assert.equal(byNameSize.duplicate, true);
  assert.equal(byNameSize.reason, 'same_name_and_size');

  // 4. Truly distinct video -> NOT duplicate
  const distinct = CV.findDuplicateVideo(
    { sha256: 'c'.repeat(64), fileName: 'Setup NY Silver Bullet.mp4', size: 222222 },
    existing
  );
  assert.equal(distinct.duplicate, false);
});

test('sanitizeCloudVideoEntry blocks XSS/javascript/untrusted URLs while allowing valid GitHub raw videos', () => {
  const badJs = CV.sanitizeCloudVideoEntry({
    id: 'bad1',
    title: 'Evil',
    mediaUrl: 'javascript:alert(1)',
    thumbnailUrl: 'javascript:alert(2)'
  });
  assert.equal(badJs, null);

  const badHost = CV.sanitizeCloudVideoEntry({
    id: 'bad2',
    title: 'Evil Host',
    mediaUrl: 'https://evil.example.com/hack.mp4'
  });
  assert.equal(badHost, null);

  const goodWithBadThumb = CV.sanitizeCloudVideoEntry({
    id: 'ok1',
    sha256: 'f'.repeat(64),
    title: 'Setup NY Valid',
    cloudPath: 'videos/ffffffffffffffff_setup-ny.mp4',
    mediaUrl: 'https://raw.githubusercontent.com/suhaimitoamy/Amy-fx/cloud-videos/videos/ffffffffffffffff_setup-ny.mp4',
    thumbnailUrl: 'https://evil.com/x.png") ; background:red'
  });
  assert.ok(goodWithBadThumb);
  assert.equal(goodWithBadThumb.thumbnailUrl, '');
  assert.equal(goodWithBadThumb.mediaUrl.startsWith('https://raw.githubusercontent.com/'), true);

  const goodWithSafeThumb = CV.sanitizeCloudVideoEntry({
    id: 'ok2',
    sha256: 'e'.repeat(64),
    title: 'Setup Asia',
    cloudPath: 'videos/eeeeeeeeeeeeeeee_setup-asia.mp4',
    thumbnailUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRg=='
  });
  assert.ok(goodWithSafeThumb);
  assert.equal(goodWithSafeThumb.thumbnailUrl, 'data:image/jpeg;base64,/9j/4AAQSkZJRg==');
});

test('mergeLocalAndCloudVideos deduplicates local+cloud matches into a single synced card and appends cloud-only videos', () => {
  const hash1 = '1'.repeat(64);
  const hash2 = '2'.repeat(64);
  const locals = [
    {
      id: 'local_1',
      title: 'Sweep London',
      mediaKind: 'video',
      fileId: 'file_1',
      contentHash: hash1,
      mediaName: 'sweep-london.mp4',
      mediaSize: 50000
    }
  ];
  const clouds = [
    {
      id: 'cloud_vid_1111',
      sha256: hash1,
      title: 'Sweep London',
      cloudPath: 'videos/1111_sweep-london.mp4',
      mediaUrl: 'https://raw.githubusercontent.com/suhaimitoamy/Amy-fx/cloud-videos/videos/1111_sweep-london.mp4',
      size: 50000
    },
    {
      id: 'cloud_vid_2222',
      sha256: hash2,
      title: 'Judas Swing NY',
      cloudPath: 'videos/2222_judas-swing.mp4',
      mediaUrl: 'https://raw.githubusercontent.com/suhaimitoamy/Amy-fx/cloud-videos/videos/2222_judas-swing.mp4',
      size: 80000
    }
  ];

  const merged = CV.mergeLocalAndCloudVideos(locals, clouds);
  assert.equal(merged.length, 2, 'must merge into exactly 2 items with zero duplicates');

  const syncedLocal = merged.find((m) => m.id === 'local_1');
  assert.equal(syncedLocal.cloudSynced, true);
  assert.equal(syncedLocal.isCloudOnly, false);
  assert.equal(syncedLocal.fileId, 'file_1');

  const cloudOnly = merged.find((m) => m.id === 'cloud_vid_2222');
  assert.equal(cloudOnly.isCloudOnly, true);
  assert.equal(cloudOnly.cloudSynced, true);
  assert.equal(cloudOnly.collection, 'Cloud Video');
});

test('uploadVideoToCloud auto-creates orphan branch, uploads video once, skips duplicate re-upload, and deletes cleanly', async () => {
  const storage = createMemoryStorage({
    amy_github_sync_config_v1: JSON.stringify({
      repo: 'suhaimitoamy/amyfx-private-sync',
      branch: 'main',
      token: 'ghp_shared_test_token'
    })
  });

  const remoteState = {
    branchExists: false,
    files: new Map(),
    videoPutCalls: 0
  };

  const mockFetch = async (url, init = {}) => {
    const method = (init.method || 'GET').toUpperCase();
    assert.equal(init.headers.Authorization, 'Bearer ghp_shared_test_token');

    if (url.endsWith('/branches/cloud-videos') && method === 'GET') {
      return remoteState.branchExists
        ? { ok: true, status: 200, json: async () => ({ name: 'cloud-videos' }) }
        : { ok: false, status: 404, json: async () => ({ message: 'Not Found' }) };
    }
    if (url.endsWith('/git/blobs') && method === 'POST') {
      return { ok: true, status: 201, json: async () => ({ sha: 'blob_init' }) };
    }
    if (url.endsWith('/git/trees') && method === 'POST') {
      return { ok: true, status: 201, json: async () => ({ sha: 'tree_init' }) };
    }
    if (url.endsWith('/git/commits') && method === 'POST') {
      return { ok: true, status: 201, json: async () => ({ sha: 'commit_init' }) };
    }
    if (url.endsWith('/git/refs') && method === 'POST') {
      remoteState.branchExists = true;
      return { ok: true, status: 201, json: async () => ({ ref: 'refs/heads/cloud-videos' }) };
    }

    const matchContents = url.match(/\/contents\/([^?]+)/);
    if (matchContents) {
      const filePath = decodeURIComponent(matchContents[1]);
      if (method === 'GET') {
        if (!remoteState.files.has(filePath)) {
          return { ok: false, status: 404, json: async () => ({ message: 'Not Found' }) };
        }
        const rec = remoteState.files.get(filePath);
        return { ok: true, status: 200, json: async () => ({ sha: rec.sha, content: rec.content }) };
      }
      if (method === 'PUT') {
        const body = JSON.parse(init.body);
        if (filePath !== 'videos/manifest.json') remoteState.videoPutCalls += 1;
        const nextSha = `sha_${Date.now()}_${Math.random()}`;
        remoteState.files.set(filePath, { sha: nextSha, content: body.content });
        return { ok: true, status: 200, json: async () => ({ content: { sha: nextSha } }) };
      }
      if (method === 'DELETE') {
        remoteState.files.delete(filePath);
        return { ok: true, status: 200, json: async () => ({}) };
      }
    }
    return { ok: false, status: 500, json: async () => ({}) };
  };

  const sampleVideoBytes = new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112, 109, 112, 52, 50, 1, 2, 3, 4, 5, 6]);
  const item1 = { id: 'loc_1', title: 'Setup Asian Sweep', mediaName: 'asian-sweep.mp4', mediaType: 'video/mp4', mediaSize: sampleVideoBytes.length };

  // 1. First upload creates branch + uploads binary + writes manifest
  const up1 = await CV.uploadVideoToCloud(item1, sampleVideoBytes, { fetchImpl: mockFetch, storage });
  assert.equal(up1.ok, true);
  assert.equal(up1.duplicate, false);
  assert.equal(remoteState.branchExists, true);
  assert.equal(remoteState.videoPutCalls, 1);
  assert.equal(CV.getCachedCatalog(storage).videos.length, 1);

  // 2. Second upload with SAME bytes but DIFFERENT filename -> blocked by SHA-256 anti-duplicate!
  const itemRenamed = { id: 'loc_2', title: 'Duplikat Rename', mediaName: 'renamed-copy.mp4', mediaType: 'video/mp4', mediaSize: sampleVideoBytes.length };
  const up2 = await CV.uploadVideoToCloud(itemRenamed, sampleVideoBytes, { fetchImpl: mockFetch, storage });
  assert.equal(up2.ok, true);
  assert.equal(up2.duplicate, true);
  assert.equal(up2.reason, 'same_content_hash');
  assert.equal(remoteState.videoPutCalls, 1, 'must NOT re-upload binary on duplicate');

  // 3. Delete from Cloud removes binary + updates manifest to 0
  const del = await CV.deleteCloudVideo(up1.entry.id, { fetchImpl: mockFetch, storage });
  assert.equal(del.ok, true);
  assert.equal(del.totalCloudCount, 0);
  assert.equal(CV.getCachedCatalog(storage).videos.length, 0);
});

test('/api/cloud-videos serverless handler validates inputs, blocks traversal, and serves sanitized manifest', async () => {
  function runHandler(req) {
    return new Promise((resolve) => {
      const headers = {};
      let status = 200;
      const res = {
        setHeader: (k, v) => { headers[k] = v; },
        status: (c) => { status = c; return res; },
        redirect: (c, loc) => { status = c; headers.Location = loc; resolve({ status, headers, body: null }); },
        json: (body) => resolve({ status, headers, body }),
        end: (body) => resolve({ status, headers, body })
      };
      cloudVideosApi(req, res);
    });
  }

  // 1. Block path traversal & non-video extensions
  const badFile = await runHandler({ method: 'GET', query: { file: '../secret.env' } });
  assert.equal(badFile.status, 400);

  const badRepo = await runHandler({ method: 'GET', query: { manifest: '1', repo: 'https://evil.com/x' } });
  assert.equal(badRepo.status, 400);

  // 2. Valid file redirect points strictly to raw.githubusercontent.com
  const redir = await runHandler({ method: 'GET', query: { file: 'abc123_setup.mp4' } });
  assert.equal(redir.status, 302);
  assert.equal(
    redir.headers.Location,
    'https://raw.githubusercontent.com/suhaimitoamy/Amy-fx/cloud-videos/videos/abc123_setup.mp4'
  );

  // 3. Manifest fetch deduplicates & sanitizes entries
  const mockManifestFetch = async (url) => {
    if (url.includes('raw.githubusercontent.com')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          updatedAt: '2026-11-28T10:00:00.000Z',
          videos: [
            {
              id: 'v1',
              sha256: 'a'.repeat(64),
              title: 'Valid Cloud Video',
              cloudPath: 'videos/aaaa_valid.mp4',
              mediaUrl: 'https://raw.githubusercontent.com/suhaimitoamy/Amy-fx/cloud-videos/videos/aaaa_valid.mp4',
              size: 1024
            },
            {
              id: 'v1_dup',
              sha256: 'a'.repeat(64),
              title: 'Duplicate Should Be Filtered',
              cloudPath: 'videos/aaaa_valid.mp4',
              mediaUrl: 'https://raw.githubusercontent.com/suhaimitoamy/Amy-fx/cloud-videos/videos/aaaa_valid.mp4',
              size: 1024
            },
            {
              id: 'v_xss',
              title: 'XSS',
              mediaUrl: 'javascript:alert(1)'
            }
          ]
        })
      };
    }
    return { ok: false, status: 404, json: async () => ({}) };
  };

  const okMan = await runHandler({
    method: 'GET',
    query: { manifest: '1' },
    __fetchImpl: mockManifestFetch
  });
  assert.equal(okMan.status, 200);
  assert.equal(okMan.body.ok, true);
  assert.equal(okMan.body.count, 1);
  assert.equal(okMan.body.videos[0].title, 'Valid Cloud Video');

  // 4. Fresh repo 404 returns clean empty 200 catalog
  const emptyMan = await runHandler({
    method: 'GET',
    query: { manifest: '1' },
    __fetchImpl: async () => ({ ok: false, status: 404, json: async () => ({}) })
  });
  assert.equal(emptyMan.status, 200);
  assert.equal(emptyMan.body.empty, true);
  assert.deepEqual(emptyMan.body.videos, []);
});

test('backupAllLocalVideosToCloud fails fast on 403 fallback token with actionable error message', async () => {
  const storage = createMemoryStorage({
    amy_github_sync_config_v1: JSON.stringify({
      repo: 'suhaimitoamy/amyfx-private-sync',
      branch: 'main',
      token: 'github_pat_private_only'
    }),
    'tradingLibraryManager.items.v1': JSON.stringify([
      { id: 'v1', fileId: 'f1', title: 'Video 1', mediaKind: 'video', mediaName: 'v1.mp4', mediaType: 'video/mp4', mediaSize: 16 }
    ])
  });

  let fetchCalls = 0;
  const mockFetch = async () => {
    fetchCalls += 1;
    return { ok: false, status: 403, json: async () => ({ message: 'Resource not accessible by personal access token' }) };
  };

  const res = await CV.backupAllLocalVideosToCloud({
    fetchImpl: mockFetch,
    storage,
    openDb: async () => null
  });
  assert.equal(res.ok, false);
  assert.equal(res.preflightFailed, true);
  assert.equal(fetchCalls, 1);
  assert.match(res.error, /Token PAT Video/i);
  assert.match(res.error, /suhaimitoamy\/Amy-fx/);
});

test('backupAllLocalVideosToCloud uploads in parts with single manifest commit per part and checkpoints immediately', async () => {
  const items = [1, 2, 3, 4, 5].map((n) => ({
    id: `vid_${n}`,
    fileId: `file_${n}`,
    title: `Setup ${n}`,
    mediaKind: 'video',
    mediaName: `setup-${n}.mp4`,
    mediaType: 'video/mp4',
    mediaSize: 12
  }));
  const storage = createMemoryStorage({
    [CV.CONFIG_STORAGE_KEY]: JSON.stringify({
      repo: 'suhaimitoamy/Amy-fx',
      branch: 'cloud-videos',
      token: 'ghp_video_write_token',
      batchSize: 2
    }),
    'tradingLibraryManager.items.v1': JSON.stringify(items)
  });

  const fakeBlobs = new Map(items.map((it, idx) => [
    it.fileId,
    { id: it.fileId, blob: new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112, 109, 112, 52, idx + 1]) }
  ]));
  const fakeDb = {
    objectStoreNames: { contains: () => true },
    close() {},
    transaction: () => ({
      objectStore: () => ({
        get: (id) => {
          const req = { result: id === 'items.v2' ? { id, value: JSON.parse(storage.getItem('tradingLibraryManager.items.v1')) } : fakeBlobs.get(id) };
          queueMicrotask(() => req.onsuccess?.());
          return req;
        },
        put: (val) => {
          if (val?.id === 'items.v2') storage.setItem('tradingLibraryManager.items.v1', JSON.stringify(val.value));
          const req = { result: true };
          queueMicrotask(() => req.onsuccess?.());
          return req;
        }
      })
    })
  };

  let branchExists = true;
  let manifestPutCalls = 0;
  const remoteFiles = new Map();
  const mockFetch = async (url, init = {}) => {
    const method = (init.method || 'GET').toUpperCase();
    if (url.endsWith('/repos/suhaimitoamy/Amy-fx') && method === 'GET') {
      return { ok: true, status: 200, json: async () => ({ private: false, permissions: { push: true } }) };
    }
    if (url.endsWith('/branches/cloud-videos') && method === 'GET') {
      return branchExists
        ? { ok: true, status: 200, json: async () => ({ name: 'cloud-videos' }) }
        : { ok: false, status: 404, json: async () => ({}) };
    }
    const m = url.match(/\/contents\/([^?]+)/);
    if (m) {
      const p = decodeURIComponent(m[1]);
      if (method === 'GET') {
        if (!remoteFiles.has(p)) return { ok: false, status: 404, json: async () => ({}) };
        const rec = remoteFiles.get(p);
        return { ok: true, status: 200, json: async () => ({ sha: rec.sha, content: rec.content }) };
      }
      if (method === 'PUT') {
        const body = JSON.parse(init.body);
        if (p === 'videos/manifest.json') manifestPutCalls += 1;
        const sha = `sha_${p}_${manifestPutCalls}_${Math.random()}`;
        remoteFiles.set(p, { sha, content: body.content });
        return { ok: true, status: 200, json: async () => ({ content: { sha } }) };
      }
    }
    return { ok: false, status: 500, json: async () => ({}) };
  };

  // Part 1: uploads 2 videos, 1 manifest commit, 3 remaining
  const p1 = await CV.backupAllLocalVideosToCloud({
    fetchImpl: mockFetch,
    storage,
    openDb: async () => fakeDb,
    batchSize: 2,
    interUploadDelayMs: 0
  });
  assert.equal(p1.ok, true);
  assert.equal(p1.uploadedCount, 2);
  assert.equal(p1.syncedLocalCount, 2);
  assert.equal(p1.remainingCount, 3);
  assert.equal(manifestPutCalls, 1);

  // Part 2: uploads next 2 videos, 1 remaining
  const p2 = await CV.backupAllLocalVideosToCloud({
    fetchImpl: mockFetch,
    storage,
    openDb: async () => fakeDb,
    batchSize: 2,
    interUploadDelayMs: 0
  });
  assert.equal(p2.ok, true);
  assert.equal(p2.uploadedCount, 2);
  assert.equal(p2.syncedLocalCount, 4);
  assert.equal(p2.remainingCount, 1);
  assert.equal(manifestPutCalls, 2);

  // Part 3: uploads final 1 video, 0 remaining
  const p3 = await CV.backupAllLocalVideosToCloud({
    fetchImpl: mockFetch,
    storage,
    openDb: async () => fakeDb,
    batchSize: 2,
    interUploadDelayMs: 0
  });
  assert.equal(p3.ok, true);
  assert.equal(p3.uploadedCount, 1);
  assert.equal(p3.syncedLocalCount, 5);
  assert.equal(p3.remainingCount, 0);
  assert.equal(p3.totalCloudCount, 5);
  assert.equal(manifestPutCalls, 3);
});

test('resolveMediaSource in app.js prioritizes local offline sources (nativeUri & fileId) before Cloud https URL', () => {
  const appPath = path.resolve(process.cwd(), 'app/src/main/assets/app.js');
  const src = fs.readFileSync(appPath, 'utf8');
  const start = src.indexOf('async function resolveMediaSource(item, trackSet)');
  const end = src.indexOf('function applyVideoThumbToEl', start);
  assert.ok(start !== -1 && end !== -1 && end > start, 'resolveMediaSource block must exist in app.js');
  const fnBlock = src.slice(start, end);

  const blobIdx = fnBlock.indexOf('if (item.blob)');
  const nativeIdx = fnBlock.indexOf('if (nativeUri)');
  const fileIdIdx = fnBlock.indexOf('if (item.fileId)');
  const remoteIdx = fnBlock.indexOf('if (isRemoteHttp)');

  assert.ok(blobIdx !== -1 && nativeIdx !== -1 && fileIdIdx !== -1 && remoteIdx !== -1, 'all resolution branches must exist');
  assert.ok(blobIdx < nativeIdx, 'in-memory blob must be checked before nativeUri');
  assert.ok(nativeIdx < fileIdIdx, 'nativeUri must be checked before IndexedDB fileId');
  assert.ok(fileIdIdx < remoteIdx, 'IndexedDB fileId must be checked before remote Cloud https URL');
});
