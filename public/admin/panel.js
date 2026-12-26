const el=s=>document.querySelector(s);
let page=0,session='',request;
function clear(){
  request?.abort();el('main').hidden=true;el('#cards').replaceChildren();el('tbody').replaceChildren();
}
function logout(){clear();page=0;session='';el('input').value='';el('p').textContent=''}
window.addEventListener('pagehide',logout);
el('form').onreset=logout;
el('form').onsubmit=e=>{e.preventDefault();page=0;session=el('input').value;el('input').value='';load()};
el('#prev').onclick=()=>{page--;load()};
el('#next').onclick=()=>{page++;load()};
async function load(){
  clear();request=new AbortController();
  try{
    const res=await fetch('/api/admin-stats?page='+page,{headers:{Authorization:'Bearer '+session},cache:'no-store',signal:request.signal});
    if(!res.ok)throw Error();
    const {rows,count,totals}=await res.json();
    for(const [name,n] of Object.entries({Terdaftar:count,Foreground:totals.foreground,Latar:totals.background,Offline:totals.offline,'Tanpa status':totals.unknown,'24 jam':totals.day,'7 hari':totals.week})){
      const card=document.createElement('article'),v=document.createElement('b');
      card.textContent=name;v.textContent=n;card.append(v);el('#cards').append(card);
    }
    for(const r of rows){
      const row=el('tbody').insertRow();
      for(const value of [r.installation,r.version,r.state,new Date(r.seenAt).toLocaleString('id-ID',{timeZone:'Asia/Makassar'})])row.insertCell().textContent=value;
    }
    el('#prev').disabled=!page;el('#next').disabled=(page+1)*50>=count;
    el('p').textContent='Halaman '+(page+1);el('main').hidden=false;
  }catch(e){if(e.name!=='AbortError'){logout();el('p').textContent='Akses ditolak atau layanan belum aktif.'}}
}
