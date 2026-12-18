import {modes,key,exercise,record,recommend,grade} from './engine.js';

const $=s=>document.querySelector(s), main=$('main');
const num=x=>x.toFixed(2);
const time=b=>new Date((b.t+28800)*1000).toISOString().slice(5,16).replace('T',' ');
let stats={},mode,n,steps,index,picks,tf,results,locked;
const warn=()=>{$('footer').textContent='Penyimpanan lokal tidak tersedia. Nilai hanya berlaku selama halaman terbuka.'};
try{
 const saved=JSON.parse(localStorage.getItem(key)||'{}');
 for(const id in modes)if(['total','right','debt'].every(k=>Number.isSafeInteger(saved?.[id]?.[k])))stats[id]=saved[id];
}catch{warn()}
const lesson=id=>'<a href="../index.html#bab/'+modes[id][1]+'">Baca Bab '+modes[id][1]+'</a>';
const launch=id=>'<a class="btn primary" href="#'+id+'">'+modes[id][0]+' →</a>';
function menu(){
 const next=recommend(stats);
 main.innerHTML='<div class="tag">XAU/USD · Simulasi offline</div><h1>Latihan chart</h1>'+
 '<p>Latih keputusanmu dengan data buatan. Setiap soal menilai proses. Tidak ada order yang dikirim ke broker.</p>'+
 '<section class="card"><div class="tag">Latihan adaptif</div><h2>'+(stats[next]?.debt?'Ulangi bagian yang masih sulit':'Langkah berikutnya')+'</h2>'+
 '<p>Setiap kesalahan diprioritaskan sampai kamu menjawab benar dua kali. Setelah itu kita beralih ke keterampilan yang paling jarang dilatih.</p>'+launch(next)+'</section>'+
 Object.entries(modes).map(([id,[name]])=>{
 const s=stats[id];
 return '<a class="lesson" href="#'+id+'"><b>↗</b><span>'+name+'<small>'+(s?s.right+' dari '+s.total+' benar · '+s.debt+' koreksi tersisa':'Belum dicoba')+'</small></span></a>';
 }).join('')+'<p class="dim">Tantangan blind mencatat bias di sini. Zona, liquidity dan keputusan M5 masuk ke keterampilan masing-masing.</p>';
}

function plot(q,rows){
 const width=Math.max(360,rows.length*11+64),dx=(width-64)/rows.length;
 const hi=Math.max(...rows.map(b=>b.h)),lo=Math.min(...rows.map(b=>b.l));
 const x=i=>(i+.5)*dx,y=v=>16+194*(hi-v)/(hi-lo);
 let svg='<svg role="img" aria-label="Chart '+tf+' dari kiri ke kanan" viewBox="0 0 '+width+' 242" style="min-width:'+(rows.length>24?width:0)+'px">';
 const line=(a,b,c,d,color)=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+color+'"/>';
 const label=(a,b,t)=>'<text x="'+a+'" y="'+b+'" fill="#bed0df" font-size="11">'+t+'</text>';
 for(let i=0;i<=4;i++){
   const v=lo+(hi-lo)*i/4;
   svg+=line(0,y(v),width-60,y(v),'#2d4255')+label(width-55,y(v)+4,num(v));
 }
 rows.forEach((b,i)=>{
   const c=b.c>=b.o?'#7ee2c4':'#ff8989';
   svg+=line(x(i),y(b.h),x(i),y(b.l),c)+'<rect x="'+(x(i)-dx*.3)+'" y="'+y(Math.max(b.o,b.c))+'" width="'+dx*.6+'" height="'+Math.max(1,Math.abs(y(b.c)-y(b.o)))+'" fill="'+c+'"/>';
   if(i%Math.ceil(55/dx)===0)svg+=label(x(i)-4,233,i+1);
 });
 const gold='#ffcf82';
 function shade(a,b){
   svg+='<rect width="'+(width-64)+'" y="'+Math.min(y(a),y(b))+'" height="'+Math.abs(y(a)-y(b))+'" fill="#ffcf8233"/>';
   for(const v of [a,b])svg+=line(0,y(v),width-64,y(v),gold);
 }
 for(const p of picks){
   svg+='<circle cx="'+x(p.i)+'" cy="'+y(p.value)+'" r="5" fill="'+gold+'"/>';
   if(q.id==='hunt')svg+=line(0,y(p.value),width-64,y(p.value),gold);
 }
 if(locked&&!q.choices&&!q.band){
   for(const value of q.answer){
     if(q.id==='tap')svg+=line(x(value),0,x(value),213,'#7ee2c4');
     else svg+=line(0,y(value),width-64,y(value),'#7ee2c4');
   }
 }
 if(picks.length===2){
   const [a,b]=picks;
   if(q.id==='zone')shade(a.value,b.value);
   else svg+=line(x(a.i),y(a.value),x(b.i),y(b.value),gold);
 }
 if(locked&&q.band)shade(q.band.lo,q.band.hi);
 $('#plot').innerHTML=svg+'</svg>';
 if(q.choices||locked)return;
 $('svg').onclick=e=>{
   const rect=e.currentTarget.getBoundingClientRect(),i=Math.floor((e.clientX-rect.left)*width/rect.width/dx);
   if(!rows[i])return;
   const b=rows[i],v=(e.clientY-rect.top)*242/rect.height;
   select(i,v<y((b.h+b.l)/2)?'h':'l');
 };
 function select(i,k){
   if(locked)return;
   if(picks.length===q.answer.length)picks=[];
   picks.push({i,value:rows[i][k]});
   refresh();
 }
 function refresh(){
   $('output').textContent=picks.map(p=>'#'+(p.i+1)+(q.id==='tap'?'':' · '+num(p.value))).join(' → ')||'Belum ada titik';
   $('#check').disabled=picks.length!==q.answer.length;
   plot(q,rows);
 }
 $('#undo').onclick=()=>{picks.pop();refresh()};
 $('#add').onclick=()=>{const [i,k]=$('select').value.split(':');select(+i,k)};
}

function render(){
 const q=steps[index],rows=q.views?.[tf]||q.rows,b=rows.at(-1);
 main.innerHTML='<div class="row"><a href="#">‹ Semua latihan</a><small>Simulasi · '+(index+1)+' / '+steps.length+'</small></div><h1>'+modes[mode][0]+'</h1>'+
 '<div class="tag">XAU/USD · '+tf+' · waktu buka WITA</div><p>'+q.prompt+'</p>'+
 (q.views?'<div class="row"><button id="switch">Lihat '+(tf==='H4'?'H1':'H4')+'</button><small>Geser untuk riwayat</small></div>':'')+
 '<div id="plot"></div><small>'+time(b)+' · O '+num(b.o)+' · H '+num(b.h)+' · L '+num(b.l)+' · C '+num(b.c)+'</small>'+
 '<div id="controls">'+(q.choices?'<div class="row">'+q.choices.map(c=>'<button>'+c+'</button>').join('')+'</div>':
 '<output aria-live="polite">Ketuk chart atau pilih titik di bawah.</output><div class="row"><select aria-label="Candle dan harga">'+rows.map((b,i)=> (q.id==='tap'?['h']:['h','l']).map(k=>'<option value="'+i+':'+k+'">#'+(i+1)+' '+time(b)+(q.id==='tap'?'':' '+k.toUpperCase()+' '+num(b[k]))+'</option>').join('')).join('')+'</select><button id="add">Tandai</button></div>'+
 '<div class="row"><button id="undo">Urungkan</button><button class="primary" disabled id="check">Periksa</button></div>')+'</div><section aria-live="polite" id="result"></section>';
 if(q.views)$('#switch').onclick=()=>{tf=tf==='H4'?'H1':'H4';render()};
 plot(q,rows);
 if(q.choices)document.querySelectorAll('#controls button').forEach(btn=>btn.onclick=()=>submit([btn.textContent]));
 else $('#check').onclick=()=>submit(picks);
 function submit(values){
   if(locked)return;
   locked=true;
   const ok=grade(q,values);
   stats=record(stats,q.id,ok);
   try{localStorage.setItem(key,JSON.stringify(stats))}catch{warn()}
   $('#controls').innerHTML='';
   if(q.views)$('#switch').disabled=true;
   if(!q.choices)plot(q,rows);
   const correct=q.id==='tap'?'#'+(q.answer[0]+1):q.answer.join(q.id==='zone'?' – ':' → ');
   const mine=values.map(v=>q.choices?v:q.id==='tap'?'#'+(v.i+1):num(v.value)).join(' → ');
   results.push('<div class="card"><div class="tag">'+(ok?'Tepat':'Coba periksa lagi')+' · '+q.tf+'</div><p>Jawabanmu '+mine+'</p><strong>'+correct+'</strong><p>'+q.why+'</p>'+lesson(q.id)+'</div>');
   const end=index===steps.length-1;
   $('#result').innerHTML=(mode==='blind'?(end?results.join(''):'Pilihan dikunci. Pembahasan muncul di akhir.'):results.at(-1))+
     '<div class="row"><button class="primary" id="next">'+(end?'Skenario lain':mode==='blind'?'Lanjut':'Buka candle berikutnya')+'</button>'+(end?'<a class="btn" href="#">Progres latihan</a>':'')+'</div>';
   $('#next').onclick=()=>end?start((n+1)%4):show(index+1);
   $('#result').scrollIntoView({block:'start'});
 }
}
function show(i){
 index=i;tf=steps[i].tf;picks=[];locked=false;render();window.scrollTo(0,0);
}
function start(variant){
 n=variant;steps=exercise(mode,n);results=[];show(0);
}
function route(){
 mode=location.hash.slice(1);
 if(Object.keys(modes).includes(mode))start(mode==='blind'?Math.floor(Math.random()*4):(stats[mode]?.total||0)%4);
 else {menu();window.scrollTo(0,0)}
}
window.addEventListener('hashchange',route);
route();
