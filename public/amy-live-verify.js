let install=null;
try {const raw=location.hash.slice(1); history.replaceState(null,'',location.pathname);install=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(raw.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));}catch{}
const notice=document.getElementById('status');
window.amyVerifyStart=async function(){
 try{
 if(!install||!(/^[a-f0-9]{64}$/.test(install.install)))throw Error('invalid');
 const cfg=await fetch('/api/amy-live-status',{cache:'no-store'}).then(r=>r.json());if(!cfg.available)throw Error('unavailable');
 notice.textContent='Selesaikan verifikasi.';
 turnstile.render('#challenge',{sitekey:cfg.siteKey,action:'amy_live_register',cData:install.install,callback:async token=>{
 try{const r=await fetch('/api/amy-live-register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...install,turnstile:token})}).then(r=>r.json());notice.textContent=r.ok?'Verifikasi berhasil. Kembali ke Amy FX Pro dan ketuk Mulai Suara.':'Verifikasi gagal. Muat ulang dari Amy FX Pro.';}catch{notice.textContent='Koneksi terputus. Coba lagi dari Amy FX Pro.';}
 },'error-callback':()=>{notice.textContent='Verifikasi tidak tersedia. Coba lagi nanti.';}});
 }catch{notice.textContent='Verifikasi tidak tersedia. Kembali ke Amy FX Pro.';}
}
