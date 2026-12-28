/* Separate calendar-only scope. Consent checked locally on every push. */
const base=new URL('../',self.registration.scope);
const dbName='amyfx-calendar-owner-v1';
async function claim(id,now){
 const db=await new Promise((ok,no)=>{const r=indexedDB.open(dbName,1);r.onupgradeneeded=()=>{r.result.createObjectStore('state');r.result.createObjectStore('delivered');};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
 try{return await new Promise((ok,no)=>{
  const t=db.transaction(['state','delivered'],'readwrite');let accepted=false;
  const st=t.objectStore('state').get('owner');st.onsuccess=()=>{
   if(!st.result?.consent||st.result.until<=now)return;
   const seen=t.objectStore('delivered'),read=seen.get(id);read.onsuccess=()=>{if(!read.result){seen.put(now,id);accepted=true;}};
  };
  t.oncomplete=()=>ok(accepted);t.onerror=()=>no(t.error);
 });}finally{db.close();}
}
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',event=>event.waitUntil((async()=>{
 let p;try{p=event.data?.json();}catch{return;}
 const now=Date.now(),expiry=Number(p?.expires_at);
 if(p?.type!=='calendar_reminder'||p.notification_type!=='calendar_reminder'||!(/^[a-f0-9]{48}$/.test(p?.event_id||''))||p.title!=='Pengingat kalender USD'||
   typeof p.body!=='string'||!p.body.trim()||p.body.length>240||!Number.isFinite(expiry)||expiry<=now||expiry>now+5*60000)return;
 if(!await claim(p.event_id,now).catch(()=>false))return;
 await self.registration.showNotification(p.title,{body:p.body,tag:'amyfx-calendar-'+p.event_id.slice(0,32),renotify:false,icon:new URL('icons/amy-fx-192.png',base).href,data:{type:'calendar_reminder'}});
})()));
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const target=new URL('assets/apps/market-intel/index.html#calendar',base).href;
 event.waitUntil((async()=>{for(const c of await self.clients.matchAll({type:'window',includeUncontrolled:true})){
   if(c.url.startsWith(base.href)&&'focus' in c&&'navigate' in c){await c.navigate(target);return c.focus();}
 }return self.clients.openWindow(target);})());
});
