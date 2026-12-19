(() => {
  'use strict';
  const main = document.querySelector('main');
  const key = 'amyfx.academy.liquidity.v1';
  const pad = n => String(n).padStart(2, '0');
  const levels = ['Fondasi trading','Market structure','Liquidity','Dealing range dan OTE','Point of Interest','Konfirmasi entry M5','Risiko dan pengelolaan posisi','Full trading model','Psikologi dan evaluasi'];
  const ends = [6,14,23,29,37,46,55,63,70];
  const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const inline = text => esc(text)
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_,label,href) => {
      const id = href.match(/^(?:\.\/)?(\d\d)-/);
      return id && +id[1]<=book.length ? '<a href="#bab/'+Number(id[1])+'">'+label+'</a>' : label;
    })
    .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<em>$2</em>').replace(/`([^`]+)`/g,'<code>$1</code>');
  function renderText(text) {
    const lines=text.trim().split('\n');
    const out=[];
    for(let i=0;i<lines.length;i++){
      const line=lines[i].trim();
      if(!line || line==='---') continue;
      if(['<details>','</details>'].includes(line)){out.push(line);continue}
      if(line.startsWith('<summary>')){out.push('<summary>'+inline(line.slice(9,-10))+'</summary>');continue}
      if(line.startsWith('|')){
        const cells=row=>row.trim().slice(1,-1).split('|').map(v=>inline(v.trim()));
        out.push('<div class="scroll" tabindex="0"><table><thead><tr><th>'+cells(line).join('</th><th>')+'</th></tr></thead><tbody>');
        if(/^\|\s*:?-/.test(lines[i+1]))i++;
        while(lines[i+1]?.startsWith('|'))out.push('<tr><td>'+cells(lines[++i]).join('</td><td>')+'</td></tr>');
        out.push('</tbody></table></div>');continue;
      }
      const list=line.match(/^(-|\d+\.) /);
      if(list){
        const tag=list[1]==='-'?'ul':'ol', re=tag==='ul'?/^- /:/^\d+\. /;
        out.push(tag==='ul'?'<ul>':'<ol start="'+parseInt(line)+'">');
        do{out.push('<li>'+inline(lines[i].replace(re,''))+'</li>')}while(re.test(lines[i+1])&&++i);
        out.push('</'+tag+'>');continue;
      }
      const tag=line.startsWith('### ')?'h3':line.startsWith('## ')?'h2':line.startsWith('>')?'blockquote':'p';
      out.push('<'+tag+'>'+inline(line.replace(/^(#{2,3} |>\s?)/,''))+'</'+tag+'>');
    }
    return out.join('');
  }
  const decode=new TextDecoder();
  const book=window.academyChapters.map((encoded,i)=>{
    const text=decode.decode(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)));
    const title=text.split('\n')[0].split(' · ').slice(1).join(' · ');
    const body=text.slice(text.indexOf('\n',text.indexOf('[Belajar]')));
    const quiz=body.indexOf('## Uji paham');
    const practice=body.lastIndexOf('\n## ',quiz-2);
    return {n:i+1,title,level:ends.findIndex(end=>i<end),lesson:body.slice(0,practice),practice:body.slice(practice,quiz),quiz:body.slice(quiz)};
  });
  let state={last:1,chapters:{}};
  try{const raw=JSON.parse(localStorage.getItem(key));if(raw?.chapters && book[raw.last-1])state=raw}catch{}
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{document.querySelector('footer').textContent='Penyimpanan tidak tersedia. Progres hanya berlaku selama halaman ini terbuka.'}};
  const status=n=>state.chapters[n]||{};
  const link=(href,text,primary=false)=>'<a class="btn '+(primary?'primary':'')+'" href="#'+href+'">'+text+'</a>';
  function badge(text, cls){return '<span class="badge '+cls+'">'+text+'</span>'}
  function line(c,mode){
    const t=status(c.n);
    const badges=[];
    if(t.read) badges.push(badge('Dibaca','badge-mint'));
    if(t.score!=null) badges.push(badge('Kuis '+t.score+'/5',t.score>=4?'badge-mint':'badge-danger'));
    if(t.mark) badges.push(badge('Ditandai','badge-gold'));
    if(t.note) badges.push(badge('Catatan',''));
    return '<a class="lesson" href="#'+mode+'/'+c.n+'"><b>'+pad(c.n)+'</b><span><span class="lesson-title">'+esc(c.title)+'</span>'+(badges.length?'<span class="lesson-badges">'+badges.join('')+'</span>':'')+'</span></a>';
  }
  function hero(tab, items, passed, last){
    const drill=tab==='praktik', progress=tab==='progres';
    const pct=Math.round((items/book.length)*100);
    const heading=progress?'Progres saya':drill?'Latihan per bab':'Belajar bersama Amy';
    const subtitle=progress?'Pantau penguasaan materi, skor kuis, dan bab yang perlu diulang.':drill?'Uji pemahamanmu per bab dengan catatan mandiri dan simulasi chart offline.':'Playbook XAU/USD terstruktur dari fondasi harga hingga eksekusi ICT & evaluasi.';
    return '<div class="academy-hero">'+
      '<div class="tag">XAU/USD · '+book.length+' bab · '+levels.length+' level</div>'+
      '<h1>'+heading+'</h1>'+
      '<p class="hero-sub">'+subtitle+'</p>'+
      '<progress max="'+book.length+'" value="'+items+'"></progress>'+
      '<div class="hero-stats">'+
        '<div class="stat-chip"><strong>'+items+'/'+book.length+'</strong><span>Bab dibaca ('+pct+'%)</span></div>'+
        '<div class="stat-chip"><strong>'+passed+'</strong><span>Kuis lulus ≥4/5</span></div>'+
        '<div class="stat-chip"><strong>L'+(last.level+1)+'</strong><span>Bab aktif '+pad(last.n)+'</span></div>'+
      '</div>'+
    '</div>';
  }
  function home(tab){
    const last=book[state.last-1], drill=tab==='praktik', progress=tab==='progres';
    const items=book.filter(c=>status(c.n).read).length;
    const passed=book.filter(c=>status(c.n).score>=4).length;
    const mode=drill?'latihan':'bab';
    main.innerHTML=hero(tab, items, passed, last)+
      (progress||drill?'<div class="card card-lab"><div class="tag">XAU/USD · Simulasi offline</div><h2>Latihan chart interaktif</h2><p>Petakan struktur, uji keputusan M5 dan kelola posisi. Lihat keterampilan yang perlu kamu ulang berdasarkan kesalahanmu.</p><a class="btn primary" href="lab/index.html">'+(progress?'Progres latihan chart':'Buka latihan chart')+'</a></div>':'')+
      (progress?'<div class="card card-continue"><strong>'+items+' bab sudah dibaca</strong><progress max="'+book.length+'" value="'+items+'"></progress><p>'+passed+' kuis mencapai 4/5 atau lebih.</p><small>Nilai kuis dan catatan praktik disimpan di perangkat ini. Riwayat kurikulum sebelumnya tetap di arsip.</small></div><h2>Penanda dan latihan ulang</h2>'+
      (book.filter(c=>status(c.n).mark||status(c.n).score<4).map(c=>line(c,status(c.n).score<4?'latihan':'bab')).join('')||'<p class="dim">Belum ada bab ditandai atau kuis yang perlu diulang.</p>'):
      '<div class="card card-continue"><div class="tag">Level '+(last.level+1)+' · Bab '+pad(last.n)+'</div><h2>'+esc(last.title)+'</h2>'+link(mode+'/'+last.n,drill?'Mulai latihan':status(last.n).visited?'Lanjutkan membaca':'Mulai belajar',true)+'</div>')+
      '<input type="search" placeholder="Cari nomor, judul, atau topik" aria-label="Cari bab"><section></section>'+
      '<h2>Pendalaman dan arsip</h2><a class="archive-link" href="../index.html?legacy=1">Advanced ICT, Fundamental Makro dan progres lama<span>→</span></a>';
    function list(q){
      main.querySelector('section').innerHTML=levels.map((title,i)=>{
        const group=book.filter(c=>c.level===i);
        const rows=group.filter(c=>(pad(c.n)+' '+c.title+' '+title+' '+c.lesson).toLowerCase().includes(q));
        const a=i?ends[i-1]+1:1;
        if(q&&!rows.length)return '';
        const readCount=group.filter(c=>status(c.n).read).length;
        const pct=Math.round((readCount/group.length)*100);
        return '<details class="level-card" '+(q||i===last.level?'open':'')+'><summary><span class="level-badge">L'+(i+1)+'</span><span class="level-head">'+title+'<small>Bab '+pad(a)+'–'+ends[i]+' · '+readCount+'/'+group.length+' dibaca</small><span class="level-bar"><i style="width:'+pct+'%"></i></span></span><span class="level-chev" aria-hidden="true">›</span></summary>'+rows.map(c=>line(c,mode)).join('')+'</details>';
      }).join('')||'<p class="dim">Bab tidak ditemukan.</p>';
    }
    list('');
    let searchTimer;
    main.querySelector('input').oninput=e=>{
      const val=e.target.value.trim().toLowerCase();
      if(typeof setTimeout==='function'){
        clearTimeout(searchTimer);
        searchTimer=setTimeout(()=>list(val),140);
      } else {
        list(val);
      }
    };
  }
  function quiz(c,t){
    const area=main.querySelector('#quiz');
    const pattern=/^\*\*([1-5])\.\*\* ([^\n]+)\s+(- \*\*A\.[\s\S]*?)<details>\s*<summary>.*?<\/summary>\s*(\*\*([ABC])\.\*\*[\s\S]*?)<\/details>/gm;
    let count=0;
    const temp={};
    const formatted=c.quiz.replace(pattern,(_,n,prompt,choices,reason,answer)=>{
      count++;
      const chosen=t.answers[n];
      const options=[...choices.matchAll(/^- \*\*([ABC])\.\*\* (.*)$/gm)].map(([,k,v])=>'<label><input type="radio" name="q'+n+'" value="'+k+'" '+(chosen===k?'checked ':'')+(chosen?'disabled':'')+'>'+k+'. '+inline(v)+'</label>').join('');
      temp[n]='<fieldset data-answer="'+answer+'"><strong>'+n+'. '+inline(prompt)+'</strong>'+options+'<div aria-live="polite" '+(chosen?'':'hidden')+'><b class="'+(chosen===answer?'good':'bad')+'">'+(chosen===answer?'Tepat':'Periksa kembali')+'</b>'+renderText(reason)+'</div></fieldset>';
      return '\n@@'+n+'@@\n';
    });
    if(count!==5){area.innerHTML=renderText(c.quiz);return}
    area.innerHTML=renderText(formatted).replace(/<p>@@(\d)@@<\/p>/g,(_,n)=>temp[n])+'<div id="result" class="card"></div>';
    function update(){
      const total=Object.keys(t.answers).length;
      if(total===5)t.score=[...area.querySelectorAll('fieldset')].filter((f,i)=>f.dataset.answer===t.answers[i+1]).length;
      area.querySelector('#result').innerHTML=(total===5?'<strong>Hasil kuis '+t.score+'/5 · '+(t.score>=4?'Target tercapai':'Pelajari kembali pembahasan')+'</strong><br><button id="retry">Ulangi kuis</button>':total+' dari 5 soal dijawab');
      const retry=area.querySelector('#retry');
      if(retry)retry.onclick=()=>{t.answers={};delete t.score;save();quiz(c,t);area.querySelector('h2').scrollIntoView()};
      save();
    }
    area.onchange=e=>{
      const f=e.target.closest('fieldset');if(!f)return;
      t.answers[e.target.name.slice(1)]=e.target.value;
      f.querySelectorAll('input').forEach(x=>x.disabled=true);
      const msg=f.querySelector('div');msg.hidden=false;
      if(e.target.value===f.dataset.answer){msg.firstChild.className='good';msg.firstChild.textContent='Tepat'}
      update();
    };
    update();
  }
  let persist=()=>{};
  function read(c,drill){
    state.last=c.n;
    const t=state.chapters[c.n] ||= {};
    t.visited=true;t.answers ||= {};save();
    main.innerHTML='<div class="row">'+link(drill?'praktik':'belajar','‹ Daftar bab')+'<button id="mark"></button></div><div class="tag">Bab '+pad(c.n)+' · '+levels[c.level]+'</div><h1>'+esc(c.title)+'</h1>'+
      (drill?'<div class="row"><a class="btn" href="lab/index.html#'+(c.n<=8?'tap':c.n<=14?'structure':c.n<=23?'hunt':c.n<=29?'fib':c.n<=35?'zone':c.n<=51?'replay':c.n<=55?'manage':'blind')+'">Berlatih di chart simulasi</a></div>':'')+
      '<article>'+renderText(drill?c.practice:c.lesson)+'</article>'+
      (drill?'<label>Jawaban praktik<textarea rows="4" placeholder="Catat keputusan dan bukti sebelum membuka pembahasan."></textarea></label><small>Catatan tersimpan di perangkat. Nilai praktik secara mandiri sesuai pembahasan.</small><section id="quiz"></section>':'<button id="done"></button>')+
      '<div class="row">'+(c.n>1?link('bab/'+(c.n-1),'← Bab '+pad(c.n-1)):'')+(drill?link('bab/'+c.n,'Kembali ke materi'):link('latihan/'+c.n,'Praktik dan kuis',true))+(c.n<book.length?link('bab/'+(c.n+1),'Bab '+pad(c.n+1)+' →'):link('progres','Lihat progres'))+'</div>';
    const toggle=(id,k,on,off)=>{const b=main.querySelector(id);function paint(){b.textContent=t[k]?on:off;b.setAttribute('aria-pressed',!!t[k])}paint();b.onclick=()=>{t[k]=!t[k];paint();save()}};
    toggle('#mark','mark','★ Ditandai','☆ Tandai');
    if(drill){
      const note=main.querySelector('textarea');note.value=t.note||'';note.oninput=()=>{t.note=note.value;save()};
      quiz(c,t);
    }else toggle('#done','read','✓ Sudah dibaca','Tandai sudah dibaca');
    const k=drill?'exercise':'reading';
    const panels=[...main.querySelectorAll('details')];
    const resume=t[k]||{};
    panels.forEach((el,i)=>el.open=!!resume.open?.includes(i));
    scrollTo(0,resume.y||0);
    persist=()=>{t[k]={y:scrollY,open:panels.flatMap((el,i)=>el.open?[i]:[])};save()};
  }
  history.scrollRestoration='manual';
  function route(){
    persist();persist=()=>{};
    const [mode,id]=location.hash.slice(1).split('/');
    const tab=mode==='latihan'||mode==='praktik'?'praktik':mode==='progres'?'progres':'belajar';
    document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+tab));
    scrollTo(0,0);
    if(book[id-1]&&['bab','latihan'].includes(mode))read(book[id-1],mode==='latihan');
    else home(tab);
  }
  let timer;
  addEventListener('scroll',()=>{clearTimeout(timer);timer=setTimeout(()=>persist(),300)},{passive:true});
  addEventListener('pagehide',()=>persist());
  addEventListener('hashchange',route);
  route();
})();
