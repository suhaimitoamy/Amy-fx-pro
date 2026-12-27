(function (g) {
  'use strict';
  if (g.AmyDisciplineReminder) return;
  const CONFIG = 'amyfx.discipline.reminder.v1';
  const LAST = 'amyfx.discipline.reminder.last.v1';
  const HABITS = 'amy_habits_v2';
  const COMPLETE = 'amy_completed_dates_v2';
  const TAG = 'amyfx-discipline-daily';
  const DEFAULT_IDS = Array.from({length: 7}, (_, i) => 'h' + (i + 1));
  const validTime = t => typeof t === 'string' && /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(t);
  function witaParts(now = Date.now()) {
    const wita = new Date(Number(now) + 8 * 3600000).toISOString();
    return { day: wita.slice(0, 10), time: wita.slice(11, 16) };
  }
  function read(k, fallback) {
    try { return JSON.parse(g.localStorage.getItem(k) || 'null') ?? fallback; }
    catch (_) { return fallback; }
  }
  function save(k, value) {
    try {
      g.localStorage.setItem(k, JSON.stringify(value));
      return g.localStorage.getItem(k) === JSON.stringify(value);
    } catch (_) { return false; }
  }
  function normalizeConfig(v) {
    return { enabled: v?.enabled === true, time: validTime(v?.time) ? v.time : '20:00' };
  }
  function snapshot(habits, completed, date = witaParts().day) {
    // Duplicate completed IDs and deleted habits never inflate the count.
    const ids = new Set(Array.isArray(habits) ? habits.filter(x => x?.id && x.active !== false && x.enabled !== false).map(x => String(x.id)) : DEFAULT_IDS);
    const counts = {};
    if (completed && typeof completed === 'object') {
      for (const [key, value] of Object.entries(completed)) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || key < date || !Array.isArray(value)) continue;
        counts[key] = new Set(value.map(String).filter(x => ids.has(x))).size;
      }
    }
    return { total: ids.size, counts };
  }
  function decision(config, status, last, now = Date.now()) {
    const { day, time } = witaParts(now);
    const done = status.counts[day] || 0;
    return { day, done, total: status.total, due: config.enabled && time >= config.time &&
      last !== day && status.total > 0 && done < status.total };
  }
  function isNative() {
    return !g.AmyPlatform?.isPWA && typeof g.Android?.configureDisciplineReminder === 'function';
  }
  function current() {
    if (isNative()) {
      try {
        const native = JSON.parse(g.Android.disciplineReminderSettings());
        return {...normalizeConfig(native), allowed: native.allowed === true, exact: native.exact === true};
      } catch (_) {}
    }
    return {...normalizeConfig(read(CONFIG, {})), allowed: g.Notification?.permission === 'granted', exact: false};
  }
  function cancelNotice() {
    g.document?.getElementById('amyfx-discipline-notice')?.remove();
    try {
      if (g.navigator?.serviceWorker?.getRegistration)
        g.navigator.serviceWorker.getRegistration().then(reg => reg?.getNotifications?.({tag: TAG})).then(notices => notices?.forEach(n => n.close())).catch(() => {});
    } catch (_) {}
  }
  function journalUrl() {
    // Both GitHub Pages repository subpaths and appassets retain their base.
    return new URL('../journal/index.html?view=habits&reminder=' + witaParts().day, scriptUrl).href;
  }
  async function showNotice(d) {
    const title = 'Disiplin hari ini belum lengkap';
    const body = d.done + ' dari ' + d.total + ' rutinitas sudah selesai. Yuk, lengkapi jurnal hari ini.';
    const stillDue = () => {
      const latest = decision(current(), readSnapshot(), '', Date.now());
      return latest.day === d.day && latest.due && read(LAST, '') === d.day;
    };
    if (!stillDue()) return;
    if (g.Notification?.permission === 'granted' && g.navigator?.serviceWorker?.getRegistration) {
      try {
        const reg = await g.navigator.serviceWorker.getRegistration();
        if (!stillDue()) return;
        if (reg) {
          await reg.showNotification(title, {body, tag: TAG, data: {url: journalUrl()}});
          // If unchecked status changed during asynchronous OS delivery, remove the notice.
          if (!stillDue()) cancelNotice();
          return;
        }
      } catch (_) {}
    }
    // Foreground fallback remains useful if OS notifications are unavailable.
    const area = g.document?.body;
    if (area && stillDue()) {
      const node = g.document.createElement('aside');
      node.id = 'amyfx-discipline-notice';
      node.setAttribute('role', 'status');
      node.style.cssText = 'position:fixed;z-index:9999;bottom:max(70px,env(safe-area-inset-bottom));left:12px;right:12px;max-width:460px;margin:auto;border:1px solid #60a5fa;border-radius:12px;background:#112438;color:#f3f6fa;padding:14px;box-shadow:0 5px 25px #0007;font:inherit';
      const heading = g.document.createElement('strong'); heading.textContent = title;
      const detail = g.document.createElement('p'); detail.textContent = body;
      const link = g.document.createElement('a'); link.textContent = 'Buka Disiplin'; link.href = journalUrl();
      link.style.color = '#a6d7ff'; link.style.marginRight = '14px';
      const close = g.document.createElement('button'); close.type = 'button'; close.textContent = 'Tutup'; close.onclick = () => node.remove();
      node.append(heading, detail, link, close); area.append(node);
    }
  }
  function readSnapshot() { return snapshot(read(HABITS, null), read(COMPLETE, {})); }
  let busy = false;
  async function tick() {
    if (busy || g.document?.hidden) return;
    const config = current(), counts = readSnapshot();
    if (isNative()) {
      try { g.Android.syncDisciplineReminder(JSON.stringify(counts)); } catch (_) {}
      return;
    }
    if (!config.enabled || counts.total === 0 || (counts.counts[witaParts().day] || 0) >= counts.total) {
      cancelNotice();
      return;
    }
    const run = async () => {
      const d = decision(current(), readSnapshot(), read(LAST, ''));
      if (d.due && save(LAST, d.day)) await showNotice(d);
    };
    busy = true;
    try {
      // Cross-tab locking where available; the persisted WITA-day gate survives navigation.
      if (g.navigator?.locks?.request) await g.navigator.locks.request(TAG, run);
      else await run();
    } finally { busy = false; }
  }
  function configure(enabled, time) {
    const config = normalizeConfig({enabled, time});
    if (isNative()) {
      try {
        const result = JSON.parse(g.Android.configureDisciplineReminder(config.enabled, config.time));
        tick();
        return {...normalizeConfig(result), allowed: result.allowed === true, exact: result.exact === true, error: result.error === true};
      } catch (_) { return {...current(), error: true}; }
    }
    if (!save(CONFIG, config)) return {...current(), error: true};
    if (!config.enabled) cancelNotice();
    else if (g.Notification?.permission === 'default') {
      try { Promise.resolve(g.Notification.requestPermission()).then(() => { render(); tick(); }).catch(() => {}); } catch (_) {}
    }
    tick();
    return current();
  }
  function render(config = current()) {
    const toggle = g.document?.getElementById('jDisciplineReminderEnabled');
    const time = g.document?.getElementById('jDisciplineReminderTime');
    const note = g.document?.getElementById('jDisciplineReminderStatus');
    if (!toggle || !time || !note) return;
    toggle.checked = config.enabled;
    time.value = config.time;
    note.textContent = config.error ? 'Pengaturan gagal disimpan. Coba lagi.' :
      !config.enabled ? 'Nonaktif.' : isNative() ? (!config.allowed ? 'Izin notifikasi belum aktif. Aktifkan di Pengaturan Android.' :
      config.exact ? 'Pengingat Android aktif, termasuk saat aplikasi ditutup.' : 'Android dapat menunda alarm jika izin alarm tepat waktu tidak tersedia.') :
      'Pengingat saat PWA aktif atau dibuka. Notifikasi saat tertutup tidak dijamin.' +
        (config.allowed ? '' : ' Izin notifikasi belum aktif; pengingat tampil di dalam aplikasi.');
  }
  let mounted = false;
  function mount() {
    const toggle = g.document?.getElementById('jDisciplineReminderEnabled'), time = g.document?.getElementById('jDisciplineReminderTime');
    if (!toggle || !time) return;
    if (!mounted) {
      toggle.addEventListener('change', () => render(configure(toggle.checked, time.value)));
      time.addEventListener('change', () => render(configure(toggle.checked, time.value)));
      mounted = true;
    }
    render();
    tick();
  }

  const scriptUrl = g.document?.currentScript?.src || g.location?.href || 'https://appassets.androidplatform.net/assets/apps/shared/discipline-reminder.js';
  const api = {witaParts, normalizeConfig, snapshot, decision, current, configure, mount, sync: tick};
  g.AmyDisciplineReminder = api;
  if (g.document) {
    const refresh = () => { render(); tick().catch(() => {}); };
    if (g.document.readyState === 'loading') g.document.addEventListener('DOMContentLoaded', refresh, {once: true});
    else refresh();
    g.document.addEventListener('visibilitychange', refresh);
    g.addEventListener('pageshow', refresh);
    g.addEventListener('focus', refresh);
    g.addEventListener('storage', ev => { if ([CONFIG, HABITS, COMPLETE, LAST].includes(ev.key)) refresh(); });
    if (!isNative()) g.setInterval(refresh, 30000);
  }
})(typeof window === 'undefined' ? globalThis : window);
