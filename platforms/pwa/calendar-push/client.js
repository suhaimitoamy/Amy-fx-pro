// Optional explicit calendar-notification workflow; no auto-mount, no network on import.
// Separate child service-worker scope avoids changing guest/member Breaking News subscriptions.
const dbName='amyfx-calendar-owner-v1';
const text=new TextEncoder();
const hex=x=>Array.from(new Uint8Array(x),v=>v.toString(16).padStart(2,'0')).join('');
const secret=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
async function db(){return new Promise((ok,no)=>{const r=indexedDB.open(dbName,1);r.onupgradeneeded=()=>{r.result.createObjectStore('state');r.result.createObjectStore('delivered');};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});}
async function state(write){
 const d=await db();try{return await new Promise((ok,no)=>{const tx=d.transaction('state',write===undefined?'readonly':'readwrite'),store=tx.objectStore('state');
 const r=write===undefined?store.get('owner'):store.put(write,'owner');tx.oncomplete=()=>ok(write===undefined?r.result:write);tx.onerror=()=>no(tx.error);});}finally{d.close();}
}
async function mutate(fn){
 const d=await db();try{return await new Promise((ok,no)=>{const tx=d.transaction('state','readwrite'),store=tx.objectStore('state');let next;
 const r=store.get('owner');r.onsuccess=()=>{next=fn(r.result);if(next!==undefined)store.put(next,'owner');};
 tx.oncomplete=()=>ok(next);tx.onerror=()=>no(tx.error);});}finally{d.close();}
}
function config(){
 const c=window.AmyFXAuth?.getConfig?.()||window.AMYFX_PWA_CONFIG||{};
 let url;try{url=new URL(c.calendarPushEndpoint);}catch{return null;}
 if(c.calendarPushEnabled!==true||url.protocol!=='https:'||url.username||url.password||url.hash||url.search||url.pathname!=='/'||!/^[a-z0-9.-]+\.workers\.dev$/.test(url.hostname)||!c.calendarPushVapidPublicKey)return null;
 return {origin:url.origin,key:c.calendarPushVapidPublicKey};
}
function b64(value){return Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-value.length%4)%4)),c=>c.charCodeAt(0));}
function supported(){return Boolean(window.isSecureContext&&navigator.serviceWorker&&window.Notification&&window.PushManager&&window.indexedDB&&window.crypto?.subtle);}
async function request(route,body,owner){
 const c=config();if(!c||!owner)return {ok:false};
 const r=await fetch(c.origin+'/v1/'+route,{method:'POST',redirect:'error',credentials:'omit',cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+owner.secret},body:JSON.stringify({installation:owner.id,...body})});
 return r.ok?await r.json():{ok:false,code:'request_failed'};
}
async function dedicatedRegistration(){
 const scope=new URL('./',import.meta.url),script=new URL('sw.js',scope);
 const r=await navigator.serviceWorker.register(script.href,{scope:scope.href});
 if(r.scope!==scope.href)throw Error('calendar_scope_mismatch');
 if(!r.active){const w=r.installing||r.waiting;if(!w)throw Error('calendar_worker_unavailable');
  await new Promise((ok,no)=>{const timer=setTimeout(()=>no(Error('calendar_worker_timeout')),8000);w.addEventListener('statechange',()=>{if(w.state==='activated'){clearTimeout(timer);ok();}else if(w.state==='redundant'){clearTimeout(timer);no(Error('calendar_worker_unavailable'));}});if(w.state==='activated'){clearTimeout(timer);ok();}});}
 return r;
}
export async function prepare(explicit=false){
 const c=config();if(!explicit||!supported()||!c)return {ok:false,code:'disabled'};
 // Invoke permission call synchronously from the caller's explicit user gesture.
 const p=Notification.permission==='default'?Notification.requestPermission():Promise.resolve(Notification.permission);
 if(await p!=='granted')return {ok:false,code:'permission_denied'};
 const reg=await dedicatedRegistration();
 let sub=await reg.pushManager.getSubscription();
 if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(c.key)});
 const generated={id:crypto.randomUUID(),secret:secret(),consent:false,until:0,epoch:0};
 // Existing opt-in cannot silently claim a new browser endpoint.
 const targetHash=hex(await crypto.subtle.digest('SHA-256',text.encode(sub.endpoint)));
 const owner=await mutate(current=>{
   const base=current||generated;
   if(base.pendingRevoke||base.pendingEnroll||base.consent&&base.targetHash!==targetHash)return undefined;
   return {...base,targetHash};
 });
 if(!owner)return {ok:false,code:'explicit_revoke_required'};
 return {ok:true,installation:owner.id,platform:'web',targetHash};
}
export async function enroll(invite,explicit=false){
 if(!explicit||!config()||!/^[a-f0-9]{64}$/.test(invite||''))return {ok:false};
 const owner=await state();if(!owner||owner.consent||owner.pendingRevoke||owner.pendingEnroll||Notification.permission!=='granted')return {ok:false};
 const reg=await dedicatedRegistration(),sub=await reg.pushManager.getSubscription();
 if(!sub)return {ok:false};
 const j=sub.toJSON(),targetHash=hex(await crypto.subtle.digest('SHA-256',text.encode(j.endpoint)));
 if(owner.targetHash!==targetHash)return {ok:false};
 const ticket=await mutate(current=>{
  if(!current||current.id!==owner.id||current.pendingEnroll||current.pendingRevoke||current.consent)return undefined;
  return {...current,epoch:(current.epoch||0)+1,pendingEnroll:true};
 });
 if(!ticket)return {ok:false};
 let result;
 try{result=await request('enroll',{invite,platform:'web',target:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth,expiresAt:j.expirationTime??null,consent:true},ticket);}catch{result={ok:false};}
 const final=await mutate(current=>{
  if(!current||current.id!==ticket.id||current.epoch!==ticket.epoch||!current.pendingEnroll)return undefined;
  return {...current,pendingEnroll:false,consent:result.ok===true,until:result.ok?result.expiresAt:0};
 });
 if(!final&&result.ok){await request('revoke',{},ticket).catch(()=>{});return {ok:false,code:'consent_changed'};}
 return result;
}
async function own(){const s=await state();return s?.consent&&s.until>Date.now()&&Notification.permission==='granted'?s:null;}
export async function events(){const owner=await own();return owner?request('events',{},owner):{ok:false};}
export async function schedule(eventId,revision,lead,explicit=false){const owner=await own();return explicit&&owner&&[5,15].includes(lead)?request('schedule',{eventId,revision,lead},owner):{ok:false};}
export async function cancel(jobId,explicit=false){const owner=await own();return explicit&&owner?request('cancel',{jobId},owner):{ok:false};}
export async function revoke(explicit=false){
 const owner=await state();if(!explicit||!owner)return {ok:false};
 const revoked=await mutate(current=>current?.id===owner.id?{...current,epoch:(current.epoch||0)+1,consent:false,until:0,pendingEnroll:false,pendingRevoke:true}:undefined);
 if(!revoked)return {ok:false};
 // This getRegistration only looks up this child's scope; do not touch root/member/guest registration.
 const wanted=new URL('./',import.meta.url).href,reg=await navigator.serviceWorker.getRegistration(wanted);
 if(reg?.scope===wanted){const sub=await reg.pushManager.getSubscription();if(sub)await sub.unsubscribe();}
 const result=await request('revoke',{},owner).catch(()=>({ok:false}));if(result.ok)await mutate(current=>current?.id===owner.id&&current.epoch===revoked.epoch?{...current,pendingRevoke:false}:undefined);
 return result;
}
export const available=()=>Boolean(config()&&supported());
