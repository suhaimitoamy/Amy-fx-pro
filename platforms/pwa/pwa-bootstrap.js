(function () {
  'use strict';

  if (window.__amyfxPwaBootstrapped) return;
  window.__amyfxPwaBootstrapped = true;

  const scriptUrl = new URL(document.currentScript?.src || 'pwa-bootstrap.js', location.href);
  const appRootUrl = new URL('./', scriptUrl);
  const appRootPath = appRootUrl.pathname.endsWith('/') ? appRootUrl.pathname : `${appRootUrl.pathname}/`;
  const serviceWorkerUrl = new URL('service-worker.js', appRootUrl);
  const NOTIFY_DISMISS_KEY = 'amyfx.pwa.notify.dismissed.until.v1';

  const state = {
    deferredPrompt: null,
    registration: null,
    updateReady: false,
    config: null,
    pushSyncing: false
  };

  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const currentPath = location.pathname.replace(/index\.html$/, '');
  const isRoot = currentPath === appRootPath || currentPath === appRootPath.replace(/\/$/, '') || currentPath === new URL('assets/', appRootUrl).pathname;
  const supportsPush = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

  function toast(message, kind) {
    if (window.AmyPlatform && window.AmyPlatform.toast) {
      window.AmyPlatform.toast(message, { kind: kind || 'info', duration: 4200 });
      return;
    }
    console.log(message);
  }

  function injectInstallStyles() {
    if (document.getElementById('amy-pwa-install-styles')) return;
    const style = document.createElement('style');
    style.id = 'amy-pwa-install-styles';
    style.textContent = `
      .amy-pwa-install,.amy-pwa-notify{position:fixed;left:12px;right:12px;bottom:calc(86px + env(safe-area-inset-bottom));z-index:2147482000;max-width:560px;margin:auto;padding:13px 14px;border:1px solid rgba(212,175,55,.45);border-radius:15px;background:rgba(8,8,8,.96);box-shadow:0 16px 42px rgba(0,0,0,.55);color:#fff;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;backdrop-filter:blur(14px)}
      .amy-pwa-install strong,.amy-pwa-notify strong{display:block;color:#f9f1c8;font-size:14px;margin-bottom:3px}.amy-pwa-install p,.amy-pwa-notify p{margin:0;color:#d6d0c6;font-size:13px;line-height:1.45}.amy-pwa-install-actions,.amy-pwa-notify-actions{display:flex;gap:8px;margin-top:10px}.amy-pwa-install button,.amy-pwa-notify button{border:1px solid rgba(212,175,55,.45);border-radius:10px;min-height:44px;padding:9px 12px;background:#24211b;color:#f9f1c8;font-weight:800;font-size:12px}.amy-pwa-install button.primary,.amy-pwa-notify button.primary{background:#d4af37;color:#080808}.amy-pwa-install button.dismiss,.amy-pwa-notify button.dismiss{margin-left:auto;background:transparent;color:#d7d1c6}
      html[data-amyfx-theme="light"] body.amyfx-module :is(.amy-pwa-install,.amy-pwa-notify)>strong{color:#f9f1c8!important}
      html[data-amyfx-theme="light"] body.amyfx-module :is(.amy-pwa-install,.amy-pwa-notify)>p{color:#d6d0c6!important}
      .amy-pwa-guest-control{min-height:44px;width:100%;margin-top:10px;padding:10px 12px}.amy-pwa-guest-control:disabled{opacity:.6}
      .amy-pwa-notify.is-busy button{pointer-events:none;opacity:.6}.amy-pwa-notify-status{display:block;min-height:16px;margin-top:7px;color:#e5d28d;font-size:11px}
      .amy-pwa-update{position:fixed;left:12px;right:12px;top:calc(10px + env(safe-area-inset-top));z-index:2147483647!important;pointer-events:auto!important;max-width:560px;margin:auto;padding:11px 12px;border:1px solid rgba(212,175,55,.55);border-radius:13px;background:rgba(8,8,8,.96);color:#fff;font:700 12px/1.4 system-ui,sans-serif;display:flex;align-items:center;gap:10px;box-shadow:0 14px 36px rgba(0,0,0,.48)}
      .amy-pwa-update button{margin-left:auto;flex-shrink:0;min-height:44px;pointer-events:auto!important;border:0;border-radius:9px;padding:8px 10px;background:#d4af37;color:#080808;font-weight:900}
      .amy-pwa-update button:disabled{opacity:.65;cursor:wait}
      body.amy-pwa-update-visible #amy-local-root #amy-local-fab{visibility:hidden!important;pointer-events:none!important}
    `;
    document.head.appendChild(style);
  }

  function installHintDismissed() {
    try { return localStorage.getItem('amyfx.pwa.install.dismissed') === '1'; } catch (_) { return false; }
  }

  function dismissInstallHint(node) {
    try { localStorage.setItem('amyfx.pwa.install.dismissed', '1'); } catch (_) {}
    if (node) node.remove();
  }

  function notificationPromptDismissed() {
    try { return Number(localStorage.getItem(NOTIFY_DISMISS_KEY) || 0) > Date.now(); }
    catch (_) { return false; }
  }

  function dismissNotificationPrompt(node) {
    try { localStorage.setItem(NOTIFY_DISMISS_KEY, String(Date.now() + 24 * 60 * 60 * 1000)); } catch (_) {}
    node?.remove();
  }

  function clearNotificationPromptDismissal() {
    try { localStorage.removeItem(NOTIFY_DISMISS_KEY); } catch (_) {}
  }

  function showInstallHint() {
    if (!isRoot || isStandalone || installHintDismissed()) return;
    if (document.querySelector('.amy-pwa-install')) return;
    injectInstallStyles();

    const box = document.createElement('section');
    box.className = 'amy-pwa-install';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Pasang Amy FX');

    const text = isIOS
      ? 'Di Safari, tekan tombol Bagikan lalu pilih Tambahkan ke Layar Utama.'
      : 'Pasang Amy FX agar terbuka seperti aplikasi dan dapat memakai cache offline.';

    box.innerHTML = `<strong>Pasang Amy FX</strong><p>${text}</p><div class="amy-pwa-install-actions"></div>`;
    const actions = box.querySelector('.amy-pwa-install-actions');

    if (!isIOS) {
      const install = document.createElement('button');
      install.className = 'primary';
      install.type = 'button';
      install.textContent = 'Pasang';
      install.addEventListener('click', installApp);
      actions.appendChild(install);
    }

    const close = document.createElement('button');
    close.className = 'dismiss';
    close.type = 'button';
    close.textContent = 'Nanti';
    close.addEventListener('click', function () { dismissInstallHint(box); });
    actions.appendChild(close);
    document.body.appendChild(box);
  }

  async function installApp() {
    if (!state.deferredPrompt) {
      if (isIOS) toast('Safari: Bagikan → Tambahkan ke Layar Utama.');
      else toast('Pilihan pemasangan belum tersedia. Buka menu browser lalu pilih Instal aplikasi.');
      return false;
    }

    state.deferredPrompt.prompt();
    const result = await state.deferredPrompt.userChoice;
    state.deferredPrompt = null;
    document.querySelector('.amy-pwa-install')?.remove();
    return result && result.outcome === 'accepted';
  }

  function reloadForUpdate() {
    if (refreshing) return;
    refreshing = true;
    window.clearTimeout(updateActivationTimer);
    location.reload();
  }

  function activateWaitingUpdate(registration, button) {
    if (refreshing || button.disabled) return;
    const worker = registration.waiting;
    // The worker can auto-activate between displaying the banner and a tap.
    if (!worker) { reloadForUpdate(); return; }
    button.disabled = true;
    button.textContent = 'Memperbarui…';
    const retry = () => {
      button.disabled = false;
      button.textContent = 'Perbarui';
    };
    try {
      worker.postMessage({ type: 'SKIP_WAITING' });
    } catch (_) {
      if (!registration.waiting) reloadForUpdate();
      else retry();
      return;
    }
    window.clearTimeout(updateActivationTimer);
    updateActivationTimer = window.setTimeout(() => {
      if (!registration.waiting && registration.active?.state === 'activated') reloadForUpdate();
      else retry();
    }, 10000);
  }

  function showUpdateReady(registration) {
    if (state.updateReady || !registration || !registration.waiting) return;
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', () => showUpdateReady(registration), { once: true });
      return;
    }
    state.updateReady = true;
    injectInstallStyles();

    const banner = document.createElement('div');
    banner.className = 'amy-pwa-update';
    banner.setAttribute('role', 'status');
    banner.setAttribute('aria-live', 'polite');
    banner.innerHTML = '<span>Versi Amy FX terbaru sudah siap.</span>';
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Perbarui';
    button.addEventListener('click', function () { activateWaitingUpdate(registration, button); });
    banner.appendChild(button);
    document.body.classList.add('amy-pwa-update-visible');
    document.body.appendChild(banner);
  }

  function watchRegistration(registration) {
    state.registration = registration;
    if (registration.waiting) showUpdateReady(registration);

    registration.addEventListener('updatefound', function () {
      const worker = registration.installing;
      if (!worker) return;
      worker.addEventListener('statechange', function () {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) {
          showUpdateReady(registration);
        }
      });
    });
  }

  async function registerServiceWorker() {
    if (!('serviceWorker' in navigator) || !window.isSecureContext) return null;
    try {
      const registration = await navigator.serviceWorker.register(serviceWorkerUrl.href, {
        scope: appRootPath,
        updateViaCache: 'none'
      });
      watchRegistration(registration);
      return registration;
    } catch (error) {
      console.error('Amy FX service worker gagal didaftarkan', error);
      return null;
    }
  }

  function urlBase64ToUint8Array(value) {
    const padding = '='.repeat((4 - value.length % 4) % 4);
    const base64 = (value + padding).replace(/-/g, '+').replace(/_/g, '/');
    const raw = atob(base64);
    return Uint8Array.from(raw, character => character.charCodeAt(0));
  }

  async function loadPushConfig() {
    if (state.config) return state.config;
    if (window.AmyFXAuth?.ready) await window.AmyFXAuth.ready;
    state.config = window.AmyFXAuth?.getConfig?.() || window.AMYFX_PWA_CONFIG || {};
    return state.config;
  }

  function pushPlatform() {
    if (isIOS) return isStandalone ? 'ios-pwa' : 'ios-browser';
    if (/Android/i.test(ua)) return isStandalone ? 'android-pwa' : 'android-browser';
    return isStandalone ? 'desktop-pwa' : 'desktop-browser';
  }

  async function pushRegistration() {
    if (state.registration) return state.registration;
    return registerServiceWorker();
  }

  // Guest ownership is bound to this browser installation, not a member account.
  const guestDbName = 'amyfx-guest-web-push-v1';
  let guestDbPromise;
  function guestDb() {
    if (!guestDbPromise) guestDbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(guestDbName, 1);
      request.onupgradeneeded = () => request.result.createObjectStore('identity');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return guestDbPromise;
  }
  async function guestIdentity(create = false) {
    const db = await guestDb();
    const existing = await new Promise((resolve, reject) => {
      const request = db.transaction('identity').objectStore('identity').get('installation');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    if (existing || !create) return existing;
    const keys = await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'}, false, ['sign','verify']);
    const identity = {id:crypto.randomUUID(),privateKey:keys.privateKey,publicKey:await crypto.subtle.exportKey('jwk',keys.publicKey),consent:false,endpoint:null};
    // An add transaction makes concurrent tabs adopt a single installation identity.
    try {
      await new Promise((resolve,reject)=>{
        const tx=db.transaction('identity','readwrite');
        tx.objectStore('identity').add(identity,'installation');
        tx.oncomplete=resolve; tx.onerror=()=>reject(tx.error);
      });
      return identity;
    } catch (_) { return guestIdentity(false); }
  }
  async function saveGuest(identity) {
    const db=await guestDb();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('identity','readwrite');
      tx.objectStore('identity').put(identity,'installation');
      tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);
    });
  }
  async function guestRequest(config, identity, action, data) {
    if (!config.guestWebPushEnabled || !String(config.guestWebPushEndpoint || '').startsWith('https://'))
      throw new Error('Layanan notifikasi tamu belum tersedia.');
    async function post(body) {
      const response=await fetch(config.guestWebPushEndpoint, {method:'POST',cache:'no-store',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      const result=await response.json().catch(()=>({}));
      if (!response.ok || !result.ok) {
        const error = new Error(result.error === 'member_endpoint_conflict' ? 'Perangkat masih terdaftar sebagai member. Masuk dan nonaktifkan notifikasi member terlebih dahulu.' : 'Pendaftaran notifikasi tamu gagal. Coba lagi saat online.');
        error.code = result.error; throw error;
      }
      return result;
    }
    const common={installationId:identity.id,publicKey:identity.publicKey,action};
    const {nonce}=await post({...common,operation:'challenge'});
    const {endpoint,p256dh='',auth='',expirationTime=null,enabled=false}=data;
    const message=JSON.stringify(['amyfx-guest-push-v1',identity.id,nonce,action,endpoint,p256dh,auth,expirationTime,enabled]);
    const signed=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},identity.privateKey,new TextEncoder().encode(message));
    const signature=btoa(String.fromCharCode(...new Uint8Array(signed))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    return post({...common,...data,operation:'apply',nonce,signature});
  }
  async function registerGuest(config, subscription, explicit=false) {
    const identity=await guestIdentity(explicit);
    if (!identity || (!identity.consent && !explicit)) return false;
    const serialized=subscription.toJSON();
    // If the response is lost after the server writes, ownership and opt-out
    // remain recoverable from the persisted pending registration.
    const pending={...identity,consent:true,endpoint:serialized.endpoint,pendingRegister:true,pendingRevoke:false};
    await saveGuest(pending);
    try {
      await guestRequest(config,pending,'register',{endpoint:serialized.endpoint,p256dh:serialized.keys.p256dh,auth:serialized.keys.auth,expirationTime:serialized.expirationTime??null,enabled:true});
    } catch(error) {
      if (['member_endpoint_conflict','ownership_conflict'].includes(error.code)) await saveGuest({...identity,consent:false,endpoint:null,pendingRegister:false,pendingRevoke:false});
      throw error;
    }
    await saveGuest({...pending,pendingRegister:false,lastSynced:Date.now()});
    return true;
  }
  async function revokeGuest(config,identity) {
    // Persist opt-out before network access: the browser will retry a failed revoke
    // without accidentally registering again on an online event.
    const pending={...identity,consent:false,pendingRegister:false,pendingRevoke:true};
    await saveGuest(pending);
    if (identity.endpoint) await guestRequest(config,identity,'revoke',{endpoint:identity.endpoint,enabled:false});
    await saveGuest({...pending,endpoint:null,pendingRevoke:false});
  }
  async function guestConsent() {
    try { return await guestIdentity(false); } catch (_) { return null; }
  }

  async function registerSubscription(subscription) {
    const config = await loadPushConfig();
    const session = window.AmyFXAuth?.getSession?.();
    if (!session?.access_token) throw new Error('Silakan masuk kembali ke akun Amy FX.');
    if (!String(config.webPushRegisterEndpoint || '').startsWith('https://')) {
      throw new Error('Layanan notifikasi belum dikonfigurasi.');
    }

    const serialized = subscription.toJSON();
    const response = await fetch(config.webPushRegisterEndpoint, {
      method: 'POST',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify({
        subscription: serialized,
        platform: pushPlatform(),
        userAgent: ua
      })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.ok === false) throw new Error(data.error || 'Pendaftaran notifikasi gagal.');
    return data;
  }

  async function syncExistingSubscription() {
    if (state.pushSyncing || !supportsPush) return false;
    const config = await loadPushConfig();
    if (!config.webPushEnabled) return false;
    state.pushSyncing = true;
    try {
      const guest=await guestConsent();
      if (guest?.pendingRevoke || (guest?.consent && Notification.permission !== 'granted')) {
        await revokeGuest(config,guest);
        return false;
      }
      if (Notification.permission !== 'granted') return false;
      const registration = await pushRegistration();
      let subscription = await registration?.pushManager.getSubscription();
      if (guest?.consent) {
        if (!subscription) { await revokeGuest(config,guest); return false; } // re-subscribe only on a new user gesture
        if (guest.pendingRegister || guest.endpoint !== subscription.endpoint || Date.now()-(guest.lastSynced||0)>6*60*60*1000) {
          if (!(await registerGuest(config,subscription))) return false;
        }
      } else {
        if (!subscription || !window.AmyFXAuth?.isAuthenticated?.()) return false;
        await registerSubscription(subscription);
      }
      clearNotificationPromptDismissal();
      document.querySelector('.amy-pwa-notify')?.remove();
      return true;
    } catch (error) {
      console.error('Sinkronisasi Web Push gagal',error);
      return false;
    } finally { state.pushSyncing=false; }
  }

  async function enableNotifications() {
    if (state.pushSyncing) return false;
    // Safari requires the permission request to originate from the tap
    // itself, before IndexedDB or any network round trip.
    let permissionRequest = null;
    if (state.config?.webPushEnabled && supportsPush && window.isSecureContext &&
        !(isIOS && !isStandalone) && Notification.permission === 'default') {
      permissionRequest = Notification.requestPermission();
    }
    const config = await loadPushConfig();
    if (!config.webPushEnabled) {
      toast('Web Push belum aktif pada server Amy FX.', 'error');
      return false;
    }
    if (!supportsPush || !window.isSecureContext) {
      toast('Browser ini belum mendukung Web Push.', 'error');
      return false;
    }
    if (isIOS && !isStandalone) {
      showInstallHint();
      toast('Di iPhone, pasang Amy FX ke Layar Utama lalu buka dari ikonnya.', 'error');
      return false;
    }

    if (window.AmyFXAuth?.ready) await window.AmyFXAuth.ready;
    const member = window.AmyFXAuth?.isAuthenticated?.();
    if (!member && (!config.guestWebPushEnabled || config.authRequired)) {
      if (config.authRequired) window.AmyFXAuth?.openLogin?.();
      toast('Notifikasi background belum tersedia. Pengingat lokal tetap dapat digunakan.');
      return false;
    }

    if (state.pushSyncing) return false;
    state.pushSyncing=true;
    const node = document.querySelector('.amy-pwa-notify');
    const status = node?.querySelector('.amy-pwa-notify-status');
    node?.classList.add('is-busy');
    if (status) status.textContent = 'Meminta izin notifikasi...';

    try {
      let permission = permissionRequest ? await permissionRequest : Notification.permission;
      if (permission === 'default') permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        if (permission === 'denied') throw new Error('Izin ditolak. Aktifkan notifikasi Amy FX dari pengaturan browser.');
        throw new Error('Izin notifikasi belum diberikan.');
      }

      const registration = await pushRegistration();
      if (!registration) throw new Error('Service worker Amy FX belum siap.');
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        const publicKey = String(config.webPushVapidPublicKey || '');
        if (!publicKey) throw new Error('Kunci Web Push belum tersedia.');
        if (status) status.textContent = 'Menghubungkan perangkat...';
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicKey)
        });
      }

      if (status) status.textContent = 'Menyimpan perangkat...';
      const guest = await guestConsent();
      if (member) {
        // A guest remains a guest on login until an explicit enable action.
        if (guest?.consent || guest?.pendingRevoke) await revokeGuest(config,guest);
        await registerSubscription(subscription);
      } else {
        await registerGuest(config, subscription, true);
      }
      clearNotificationPromptDismissal();
      node?.remove();
      toast('Notifikasi news Amy FX sudah aktif.', 'success');
      window.dispatchEvent(new CustomEvent('amyfx:web-push-change', { detail: { enabled: true } }));
      return true;
    } catch (error) {
      console.error('Aktivasi Web Push gagal', error);
      if (status) status.textContent = error.message || 'Aktivasi notifikasi gagal.';
      toast(error.message || 'Aktivasi notifikasi gagal.', 'error');
      return false;
    } finally {
      state.pushSyncing=false;
      node?.classList.remove('is-busy');
      updateGuestControl().catch(()=>{});
    }
  }

  async function disableNotifications() {
    if (!supportsPush || state.pushSyncing) return false;
    const registration = await pushRegistration();
    const subscription = await registration?.pushManager.getSubscription();
    const config = await loadPushConfig();
    const guest=await guestConsent();
    let revoked=true;
    try {
      if (guest?.consent || guest?.pendingRevoke) await revokeGuest(config,guest);
      else if (subscription) {
        const session = window.AmyFXAuth?.getSession?.();
        if (session?.access_token && String(config.webPushRegisterEndpoint || '').startsWith('https://')) {
          const response=await fetch(config.webPushRegisterEndpoint,{method:'DELETE',cache:'no-store',headers:{'Content-Type':'application/json',Authorization:`Bearer ${session.access_token}`},body:JSON.stringify({endpoint:subscription.endpoint,action:'unsubscribe'})});
          revoked=response.ok;
        }
      }
    } catch (_) { revoked=false; }
    if (subscription) await subscription.unsubscribe();
    window.dispatchEvent(new CustomEvent('amyfx:web-push-change',{detail:{enabled:false}}));
    toast(revoked?'Notifikasi news Amy FX dinonaktifkan.':'Notifikasi browser dinonaktifkan; pencabutan server akan dicoba kembali saat online.');
    return true;
  }

  async function showNotificationPrompt() {
    const config = await loadPushConfig();
    if (!config.webPushEnabled || !supportsPush || !window.AmyFXAuth?.isAuthenticated?.()) return;
    if (Notification.permission === 'denied' || notificationPromptDismissed()) return;
    if (isIOS && !isStandalone) {
      showInstallHint();
      return;
    }

    const registration = await pushRegistration();
    const existing = await registration?.pushManager.getSubscription();
    if (existing) {
      if (await syncExistingSubscription()) return;
    }
    if (document.querySelector('.amy-pwa-notify')) return;

    injectInstallStyles();
    const box = document.createElement('section');
    box.className = 'amy-pwa-notify';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Aktifkan notifikasi news');
    box.innerHTML = `
      <strong>Aktifkan Notifikasi News</strong>
      <p>Terima breaking news publik XAU/USD meski Amy FX sedang tidak dibuka. Tidak memerlukan akun atau data pribadi; dapat dinonaktifkan kapan saja.</p>
      <span class="amy-pwa-notify-status" aria-live="polite"></span>
      <div class="amy-pwa-notify-actions">
        <button type="button" class="primary">Aktifkan</button>
        <button type="button" class="dismiss">Nanti</button>
      </div>`;
    box.querySelector('.primary').addEventListener('click', enableNotifications);
    box.querySelector('.dismiss').addEventListener('click', function () { dismissNotificationPrompt(box); });
    document.body.appendChild(box);
  }

  async function updateGuestControl() {
    if (!isRoot) return;
    const host=document.getElementById('amy-pwa-guest-control-host');
    if (!host) return;
    const config=await loadPushConfig();
    if (!config.guestWebPushEnabled || config.authRequired) { host.hidden=true; return; }
    const guest=await guestConsent();
    // Reuse the existing Settings > Notifications panel, never a floating
    // button over the bottom navigation or the update banner.
    if (!guest?.consent && !guest?.pendingRevoke && window.AmyFXAuth?.isAuthenticated?.()) {host.hidden=true;return;}
    host.hidden=false;
    let button=host.querySelector('.amy-pwa-guest-control');
    if (!button) {
      injectInstallStyles();
      const label=document.createElement('p');
      label.className='profile-subtle';
      label.textContent='Notifikasi breaking news publik XAU/USD. Tidak memerlukan login.';
      button=document.createElement('button');
      button.className='amy-pwa-guest-control profile-btn-primary';
      button.type='button';
      button.addEventListener('click',async ()=>{
        button.disabled=true;
        try {
          if (button.dataset.action === 'revoke') await disableNotifications();
          else await enableNotifications();
        } finally { button.disabled=false; await updateGuestControl(); }
      });
      host.append(label,button);
    }
    if (!supportsPush || (isIOS && !isStandalone)) {
      button.disabled=true;
      button.textContent=isIOS&&!isStandalone?'Pasang ke Layar Utama untuk notifikasi':'Browser tidak mendukung Web Push';
    } else {
      button.disabled=false;
      button.textContent=guest?.pendingRevoke?'Selesaikan nonaktif notifikasi':guest?.consent?(guest.pendingRegister?'Batalkan aktivasi News':'Nonaktifkan News'):'Aktifkan News';
    }
    button.dataset.action=guest?.consent || guest?.pendingRevoke ? 'revoke' : 'enable';
    button.setAttribute('aria-label', button.textContent);
  }

  // Root screen navigation replaces the content container, including settings.
  function observeGuestSettings() {
    const content=document.getElementById('main-content');
    if (isRoot && content && typeof MutationObserver === 'function') {
      const observer=new MutationObserver(()=>updateGuestControl().catch(()=>{}));
      observer.observe(content,{childList:true});
      updateGuestControl().catch(()=>{});
    }
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',observeGuestSettings,{once:true});
  else observeGuestSettings();

  function scheduleNotificationPrompt(delay) {
    window.setTimeout(function () {
      showNotificationPrompt().catch(error => console.error('Prompt Web Push gagal', error));
      updateGuestControl().catch(()=>{});
    }, delay || 1200);
  }

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    state.deferredPrompt = event;
    showInstallHint();
  });

  window.addEventListener('appinstalled', function () {
    state.deferredPrompt = null;
    document.querySelector('.amy-pwa-install')?.remove();
    toast('Amy FX berhasil dipasang.', 'success');
    scheduleNotificationPrompt(600);
  });

  window.addEventListener('amyfx:auth-change', function (event) {
    scheduleNotificationPrompt(700);
  });

  window.addEventListener('amyfx:web-push-change',()=>updateGuestControl().catch(()=>{}));
  window.addEventListener('online', function () {
    toast('Koneksi kembali online.', 'success');
    syncExistingSubscription().then(()=>updateGuestControl()).catch(function () {});
  });
  window.addEventListener('offline', function () { toast('Koneksi terputus. Data cache tetap dapat digunakan.', 'error'); });

  let refreshing = false;
  let updateActivationTimer = 0;
  let hasController = Boolean(navigator.serviceWorker?.controller);
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', function(event) {
      if (event.data?.type === 'AMYFX_PUSH_SUBSCRIPTION_CHANGED') syncExistingSubscription().catch(()=>{});
    });
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      // The first installation must not reload a page the user just opened.
      if (!hasController) { hasController = true; return; }
      reloadForUpdate();
    });
  }

  window.AmyPWA = Object.freeze({
    install: installApp,
    enableNotifications,
    disableNotifications,
    syncNotifications: syncExistingSubscription,
    guestNotificationStatus: async function() { const guest=await guestConsent(); return Boolean(guest?.consent || guest?.pendingRevoke); },
    notificationPermission: function () { return supportsPush ? Notification.permission : 'unsupported'; },
    registration: function () { return state.registration; },
    appRootUrl: appRootUrl.href,
    appRootPath,
    isStandalone,
    isIOS
  });

  registerServiceWorker().then(function () {
    window.setTimeout(showInstallHint, 1400);
    // Also process pending opt-outs if permission was denied while the app was closed.
    syncExistingSubscription().catch(()=>{});
    if (window.AmyFXAuth?.ready) {
      window.AmyFXAuth.ready.then(function () {
        scheduleNotificationPrompt(1000);
      });
    } else scheduleNotificationPrompt(1000);
  });
})();
