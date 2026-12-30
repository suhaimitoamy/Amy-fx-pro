(function () {
  const VERSION = window.AmyFXAppVersion || { name: '2.0.0-pro.552', code: 950552 };
  const CURRENT_VERSION_CODE = Number(VERSION.code) || 950552;
  const CURRENT_VERSION_NAME = String(VERSION.name || '2.0.0-pro.552');
  const UPDATE_URL = window.AmyFXUpdateManifestUrl
    || 'https://raw.githubusercontent.com/suhaimitoamy/Amy-fx-pro/main/update.json';
  const CHECK_INTERVAL_MS = 15 * 60 * 1000;
  const RESUME_DELAY_MS = 900;
  const RESUME_COOLDOWN = 15 * 1000;

  let lastCheckAt = 0;
  let hiddenAt = 0;
  let popupOpen = false;
  let checkingPromise = null;
  let nativeUi = null;

  const DISMISSED_VERSION_KEY = 'amy_fx_update_dismissed_version';

  function getDismissedVersion() {
    try { return Number(localStorage.getItem(DISMISSED_VERSION_KEY) || '0'); } catch (_) { return 0; }
  }

  function setDismissedVersion(code) {
    try { localStorage.setItem(DISMISSED_VERSION_KEY, String(code || 0)); } catch (_) {}
  }

  function css(el, styles) {
    Object.keys(styles).forEach(key => el.style[key] = styles[key]);
    return el;
  }

  function createButton(text, primary) {
    const btn = document.createElement('button');
    btn.textContent = text;
    css(btn, {
      flex: '1',
      border: primary ? '1px solid var(--amy-accent, #69B7FF)' : '1px solid var(--amy-border, rgba(255,255,255,.18))',
      borderRadius: '14px',
      padding: '13px 10px',
      fontWeight: '900',
      background: primary ? 'var(--amy-accent, #69B7FF)' : 'var(--amy-surface-soft, rgba(255,255,255,.06))',
      color: primary ? '#07111d' : 'var(--amy-text, #fff)'
    });
    return btn;
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
  }

  function notify(message) {
    if (window.showToast) window.showToast(message);
    else console.log(message);
  }

  function displayVersionName(name) {
    return String(name || '').replace(/-(?:preview|pro|amyfx)(?:\.|-)?/i, ' · build ');
  }

  function humanBytes(value) {
    const bytes = Number(value);
    if (!Number.isFinite(bytes) || bytes < 0) return '-';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function isBrokerBeta() {
    try { return window.Android?.isBrokerBeta?.() === true; } catch (_) { return false; }
  }
  function hasNativeUpdater() {
    return !isBrokerBeta() && Boolean(window.Android && typeof window.Android.startAppUpdate === 'function');
  }

  function setNativeState(state, message) {
    const ui = nativeUi;
    if (!ui) return;
    ui.status.textContent = message || state || 'Memproses pembaruan...';

    if (state === 'starting' || state === 'downloading' || state === 'verifying') {
      ui.downloading = true;
      ui.progressWrap.style.display = 'block';
      ui.updateBtn.disabled = true;
      ui.updateBtn.textContent = state === 'verifying' ? 'Memverifikasi...' : 'Mengunduh...';
      ui.cancelBtn.textContent = 'Batalkan';
    } else if (state === 'permission') {
      ui.downloading = false;
      ui.updateBtn.disabled = true;
      ui.updateBtn.textContent = 'Menunggu izin...';
      ui.cancelBtn.textContent = 'Tutup';
    } else if (state === 'ready') {
      ui.downloading = false;
      ui.progressWrap.style.display = 'block';
      ui.bar.style.width = '100%';
      ui.percent.textContent = '100%';
      ui.updateBtn.disabled = true;
      ui.updateBtn.textContent = 'Membuka installer...';
      ui.cancelBtn.textContent = 'Tutup';
    } else if (state === 'cancelled') {
      ui.downloading = false;
      ui.updateBtn.disabled = false;
      ui.updateBtn.textContent = 'Coba Lagi';
      ui.cancelBtn.textContent = 'Tutup';
    }
  }

  window.AmyFXUpdateNative = {
    onProgress(percent, downloaded, total) {
      const ui = nativeUi;
      if (!ui) return;
      ui.progressWrap.style.display = 'block';
      const safePercent = Number(percent);
      if (Number.isFinite(safePercent) && safePercent >= 0) {
        const value = Math.max(0, Math.min(100, safePercent));
        ui.bar.style.width = `${value}%`;
        ui.percent.textContent = `${value}%`;
      } else {
        ui.bar.style.width = '22%';
        ui.percent.textContent = '...';
      }
      const received = humanBytes(downloaded);
      const expected = Number(total) > 0 ? humanBytes(total) : 'ukuran belum diketahui';
      ui.bytes.textContent = `${received} dari ${expected}`;
    },
    onState(state, message) {
      setNativeState(String(state || ''), String(message || ''));
    },
    onError(message) {
      const ui = nativeUi;
      if (!ui) {
        notify(String(message || 'Pembaruan gagal.'));
        return;
      }
      ui.downloading = false;
      ui.status.textContent = String(message || 'Pembaruan gagal.');
      ui.status.style.color = '#ff8f8f';
      ui.updateBtn.disabled = false;
      ui.updateBtn.textContent = 'Coba Lagi';
      ui.cancelBtn.textContent = 'Tutup';
    }
  };

  function announceNativeUpdate(latestCode, latestName) {
    if (typeof window.Android?.announceProUpdate === 'function') {
      window.Android.announceProUpdate(latestCode, String(latestName));
      return;
    }
    const key = 'amy_fx_update_notified_' + latestCode;
    try {
      if (localStorage.getItem(key) === '1') return;
    } catch (_) {}
    const message = 'Amy FX ' + displayVersionName(latestName) + ' siap dipasang.';
    try {
      if (window.Android && typeof window.Android.showNotification === 'function') {
        window.Android.showNotification('Update Amy FX Tersedia', message);
      } else {
        notify(message);
      }
      try { localStorage.setItem(key, '1'); } catch (_) {}
    } catch (_) {
      notify(message);
    }
  }

  function showUpdatePopup(data, latestCode, latestName) {
    if (popupOpen) return;
    popupOpen = true;

    const forceUpdate = Boolean(data.force_update ?? data.mandatory);
    const overlay = document.createElement('div');
    overlay.id = 'amy-fx-update-overlay';
    css(overlay, {
      position: 'fixed',
      inset: '0',
      zIndex: '2147483647',
      background: 'rgba(0,0,0,.72)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px',
      overflowY: 'auto',
      boxSizing: 'border-box',
      fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif'
    });

    const box = document.createElement('div');
    css(box, {
      width: '100%',
      maxWidth: '420px',
      maxHeight: 'min(90vh, 620px)',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--amy-surface-strong, #101925)',
      color: 'var(--amy-text, #fff)',
      border: '1px solid var(--amy-border-strong, rgba(177,214,255,.26))',
      borderRadius: '22px',
      padding: '20px',
      boxSizing: 'border-box',
      boxShadow: '0 20px 60px rgba(0,0,0,.55)'
    });

    const notes = Array.isArray(data.release_notes)
      ? data.release_notes
      : (Array.isArray(data.changelog) ? data.changelog : []);

    box.innerHTML = `
      <div style="color:var(--amy-accent, #69B7FF);font-weight:850;font-size:20px;margin-bottom:8px;flex-shrink:0;">Pembaruan Amy FX Tersedia</div>
      <div style="color:var(--amy-text-muted, #9fb0c6);line-height:1.5;margin-bottom:12px;flex-shrink:0;font-size:13px;">
        Versi kamu: <b style="color:var(--amy-text, #eef4fc);">${escapeHtml(displayVersionName(CURRENT_VERSION_NAME))}</b> (${CURRENT_VERSION_CODE})<br>
        Versi terbaru: <b style="color:var(--amy-text, #eef4fc);">${escapeHtml(displayVersionName(latestName || latestCode))}</b> (${latestCode})
      </div>
      <div style="background:var(--amy-surface-soft, #162131);border:1px solid var(--amy-border, rgba(148,163,184,.2));border-radius:14px;padding:12px;margin-bottom:12px;overflow-y:auto;max-height:160px;-webkit-overflow-scrolling:touch;flex-shrink:1;">
        <div style="font-weight:900;margin-bottom:6px;font-size:13px;color:var(--amy-text, #eef4fc);">Perubahan:</div>
        ${notes.length ? '<ul style="margin:0;padding-left:18px;color:var(--amy-text-muted, #9fb0c6);line-height:1.5;font-size:12.5px;">' + notes.map(x => `<li>${escapeHtml(x)}</li>`).join('') + '</ul>' : '<div style="color:var(--amy-text-muted, #9fb0c6);font-size:12px;">Tidak ada catatan perubahan.</div>'}
      </div>`;

    const progressWrap = document.createElement('div');
    css(progressWrap, {
      display: 'none',
      background: 'var(--amy-surface-soft, #162131)',
      border: '1px solid var(--amy-border, rgba(177,214,255,.16))',
      borderRadius: '14px',
      padding: '12px',
      marginBottom: '12px'
    });
    const status = document.createElement('div');
    status.textContent = 'Menunggu unduhan...';
    css(status, { color: 'var(--amy-text, #eef4fc)', fontWeight: '800', marginBottom: '9px', lineHeight: '1.4' });
    const track = document.createElement('div');
    css(track, { height: '10px', background: 'var(--amy-border, rgba(148,163,184,.25))', borderRadius: '999px', overflow: 'hidden' });
    const bar = document.createElement('div');
    css(bar, { width: '0%', height: '100%', background: 'var(--amy-accent, #69B7FF)', borderRadius: '999px', transition: 'width .18s ease' });
    track.appendChild(bar);
    const details = document.createElement('div');
    css(details, { display: 'flex', justifyContent: 'space-between', gap: '10px', marginTop: '8px', color: 'var(--amy-text-muted, #9fb0c6)', fontSize: '12px' });
    const bytes = document.createElement('span');
    bytes.textContent = '0 MB';
    const percent = document.createElement('strong');
    percent.textContent = '0%';
    percent.style.color = 'var(--amy-accent, #69B7FF)';
    details.appendChild(bytes);
    details.appendChild(percent);
    progressWrap.appendChild(status);
    progressWrap.appendChild(track);
    progressWrap.appendChild(details);
    box.appendChild(progressWrap);

    const note = document.createElement('div');
    note.textContent = hasNativeUpdater()
      ? 'APK diunduh ke cache Amy FX, diverifikasi, lalu Android meminta konfirmasi instalasi. File tidak menumpuk di folder Download.'
      : 'Versi Amy FX ini berjalan di browser. Gunakan APK Android untuk pembaruan otomatis di dalam aplikasi.';
    css(note, { color: 'var(--amy-text-muted, #9fb0c6)', fontSize: '11px', lineHeight: '1.4', marginBottom: '14px', flexShrink: '0' });
    box.appendChild(note);

    const row = document.createElement('div');
    css(row, { display: 'flex', gap: '10px', flexShrink: '0', marginTop: 'auto' });

    const updateBtn = createButton('Unduh & Perbarui', true);
    const cancelBtn = createButton(forceUpdate ? 'Nanti' : 'Batal', false);

    function closePopup() {
      popupOpen = false;
      if (nativeUi?.overlay === overlay) nativeUi = null;
      overlay.remove();
    }

    function startDownload() {
      const downloadUrl = data.apk_url || data.downloadUrl || 'https://github.com/suhaimitoamy/Amy-fx-pro/releases/latest';
      status.style.color = 'var(--amy-text, #eef4fc)';
      if (hasNativeUpdater()) {
        nativeUi = {
          overlay,
          progressWrap,
          status,
          bar,
          bytes,
          percent,
          updateBtn,
          cancelBtn,
          downloading: true
        };
        setNativeState('starting', `Menyiapkan unduhan Amy FX ${displayVersionName(latestName)}...`);
        const expectedSha = String(data.sha256 || data.apk_sha256 || '').trim();
        try {
          if (expectedSha) {
            window.Android.startAppUpdate(String(downloadUrl), String(latestName), Number(latestCode), expectedSha);
          } else {
            window.Android.startAppUpdate(String(downloadUrl), String(latestName), Number(latestCode));
          }
        } catch (error) {
          window.AmyFXUpdateNative.onError(error?.message || 'Updater native tidak dapat dijalankan.');
        }
        return;
      }

      updateBtn.disabled = true;
      updateBtn.textContent = 'Membuka unduhan...';
      window.location.href = downloadUrl;
      setTimeout(() => {
        updateBtn.disabled = false;
        updateBtn.textContent = 'Unduh & Perbarui';
      }, 4000);
    }

    updateBtn.onclick = startDownload;
    cancelBtn.onclick = function () {
      if (nativeUi?.overlay === overlay && nativeUi.downloading && window.Android?.cancelAppUpdate) {
        try { window.Android.cancelAppUpdate(); } catch (_) {}
      }
      if (!forceUpdate) setDismissedVersion(latestCode);
      closePopup();
    };
    row.appendChild(updateBtn);
    row.appendChild(cancelBtn);
    box.appendChild(row);
    overlay.appendChild(box);
    document.body.appendChild(overlay);
  }

  async function checkUpdate(options = {}) {
    if (isBrokerBeta()) return { status: 'beta_disabled' };
    const force = Boolean(options.force);
    const announce = Boolean(options.announce);
    const now = Date.now();

    if (!force && !hasNativeUpdater()) return { status: 'web_skipped' };
    if (checkingPromise) return checkingPromise;
    if (!force && now - lastCheckAt < 10000) return { status: 'throttled' };
    lastCheckAt = now;

    checkingPromise = (async () => {
      try {
        let data;
        for (const url of [UPDATE_URL + '?_=' + now,
          'https://api.github.com/repos/suhaimitoamy/Amy-fx-pro/contents/update.json?ref=main']) {
          const abort = new AbortController();
          const timer = setTimeout(() => abort.abort(), 12000);
          try {
            const res = await fetch(url, {cache:'no-store', signal:abort.signal,
              headers: {Accept:'application/vnd.github.raw+json'}});
            if (!res.ok) continue;
            const item = await res.json();
            if (Number(item.latest_version_code ?? item.versionCode) > 0) {
              data = item;
              break;
            }
          } catch (_) {
            continue;
          } finally { clearTimeout(timer); }
        }
        if (!data) throw new Error('Manifest tidak tersedia');
        if (data.enabled === false) return { status: 'disabled' };
        const latestCode = Number(data.latest_version_code ?? data.versionCode ?? 0);
        const latestName = data.latest_version_name ?? data.version ?? latestCode;
        const forceUpdate = Boolean(data.force_update ?? data.mandatory);

        if (latestCode > CURRENT_VERSION_CODE) {
          if (!force && !forceUpdate && getDismissedVersion() >= latestCode) {
            return { status: 'dismissed', latestCode, latestName };
          }
          announceNativeUpdate(latestCode, latestName);
          showUpdatePopup(data, latestCode, latestName);
          return { status: 'update_available', latestCode, latestName };
        }

        if (announce) notify(`Amy FX v${displayVersionName(CURRENT_VERSION_NAME)} (${CURRENT_VERSION_CODE}) sudah versi terbaru.`);
        return { status: 'up_to_date', latestCode, latestName };
      } catch (error) {
        if (announce) notify('Gagal memeriksa pembaruan. Coba lagi saat koneksi stabil.');
        console.log('Update check skipped:', error?.message || error);
        return { status: 'error', error };
      } finally {
        checkingPromise = null;
      }
    })();

    return checkingPromise;
  }

  function scheduleCheck() {
    if (!hasNativeUpdater()) return;
    if (new URLSearchParams(window.location.search).has('checkUpdate')) {
      checkUpdate({force:true,announce:true});
      return;
    }
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(() => checkUpdate(), { timeout: 5000 });
    } else {
      setTimeout(() => checkUpdate(), 4000);
    }
  }

  window.AmyFXUpdate = {
    currentVersion: Object.freeze({ name: CURRENT_VERSION_NAME, code: CURRENT_VERSION_CODE }),
    nativeDownloadSupported: hasNativeUpdater,
    checkNow: options => checkUpdate({ force: true, announce: true, ...(options || {}) })
  };

  document.addEventListener('visibilitychange', () => {
    if (!hasNativeUpdater()) return;
    if (document.hidden) {
      hiddenAt = Date.now();
      return;
    }
    const now = Date.now();
    const wasAway = hiddenAt && now - hiddenAt > 1200;
    hiddenAt = 0;
    if (wasAway && now - lastCheckAt > RESUME_COOLDOWN) {
      setTimeout(() => checkUpdate({ force: false }), RESUME_DELAY_MS);
    }
  });

  window.addEventListener('pageshow', event => {
    if (!hasNativeUpdater()) return;
    const now = Date.now();
    if (event.persisted && now - lastCheckAt > RESUME_COOLDOWN) {
      setTimeout(() => checkUpdate({ force: false }), RESUME_DELAY_MS);
    }
  });

  if (hasNativeUpdater()) setInterval(() => {
    if (!document.hidden) checkUpdate({ force: false });
  }, CHECK_INTERVAL_MS);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleCheck, { once: true });
  } else {
    scheduleCheck();
  }
})();
