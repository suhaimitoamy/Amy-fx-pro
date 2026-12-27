export const ACTIONS = new Set(['register', 'preferences', 'revoke']);
export const uuid = v => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v);
export const b64 = v => Uint8Array.from(atob(v.replace(/-/g,'+').replace(/_/g,'/') + '='.repeat((4-v.length%4)%4)), c=>c.charCodeAt(0));
export const encode = v => btoa(String.fromCharCode(...new Uint8Array(v))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const keyPattern = /^[A-Za-z0-9_-]+$/;
export function allowedEndpoint(value) {
  if (typeof value !== 'string' || value.length > 2048 || !value.startsWith('https://') || /[\s\\]/.test(value)) return false;
  try {
    const u = new URL(value);
    if (u.protocol !== 'https:' || u.username || u.password || u.port || u.hash || u.search || u.href !== value) return false;
    const h = u.hostname;
    return ((h === 'fcm.googleapis.com' || h === 'android.googleapis.com') && /^\/fcm\/send\/.+/.test(u.pathname)) ||
      ((h === 'updates.push.services.mozilla.com' || h === 'push.services.mozilla.com') && /^\/wpush\/v[12]\/.+/.test(u.pathname)) ||
      ((h === 'web.push.apple.com' || /^[a-z0-9-]+\.push\.apple\.com$/.test(h)) && u.pathname.length > 1) ||
      ((h === 'wns.windows.com' || /^[a-z0-9-]+\.notify\.windows\.com$/.test(h)) && u.pathname.length > 1);
  } catch { return false; }
}
export function validKeys(p, a) {
  try { return typeof p === 'string' && typeof a === 'string' && keyPattern.test(p) && keyPattern.test(a) && b64(p).length === 65 && b64(p)[0] === 4 && b64(a).length === 16; } catch { return false; }
}
export function canonical(id, nonce, action, endpoint, p='', a='', expiry=null, enabled=false) {
  return JSON.stringify(['amyfx-guest-push-v1',id,nonce,action,endpoint,p,a,expiry,enabled]);
}
export async function publicIdentity(jwk) {
  if (!jwk || jwk.kty !== 'EC' || jwk.crv !== 'P-256' || typeof jwk.x !== 'string' || typeof jwk.y !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(jwk.x) || !/^[A-Za-z0-9_-]{43}$/.test(jwk.y) || 'd' in jwk) throw Error('invalid_key');
  const key = await crypto.subtle.importKey('jwk', {kty:'EC',crv:'P-256',x:jwk.x,y:jwk.y}, {name:'ECDSA',namedCurve:'P-256'}, false, ['verify']);
  const fingerprint = encode(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(jwk.x+':'+jwk.y)));
  return {key,fingerprint};
}
