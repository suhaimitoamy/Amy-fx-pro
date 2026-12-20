(() => {
  'use strict';
  const main = document.querySelector('main');
  const key = 'amyfx.academy.liquidity.v1';
  const pad = n => String(n).padStart(2, '0');
  const levels = ['Fondasi trading','Market structure','Liquidity','Dealing range dan OTE','Point of Interest','Konfirmasi entry M5','Risiko dan pengelolaan posisi','Full trading model','Psikologi dan evaluasi','Pendalaman dan sistem profesional'];
  const ends = [6,14,23,29,37,46,55,63,70,78];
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
    main.innerHTML=(progress?hero(tab, items, passed, last):'')+
      (progress||drill?'<div class="card card-lab"><div class="tag">XAU/USD · Simulasi offline</div><h2>Latihan chart interaktif</h2><p>Petakan struktur, uji keputusan M5 dan kelola posisi. Lihat keterampilan yang perlu kamu ulang berdasarkan kesalahanmu.</p><a class="btn primary" href="lab/index.html">'+(progress?'Progres latihan chart':'Buka latihan chart')+'</a></div>':'')+
      (progress?'<div class="card card-continue"><strong>'+items+' bab sudah dibaca</strong><progress max="'+book.length+'" value="'+items+'"></progress><p>'+passed+' kuis mencapai 4/5 atau lebih.</p><small>Nilai kuis dan catatan praktik disimpan di perangkat ini. Riwayat kurikulum sebelumnya tetap di arsip.</small></div><h2>Penanda dan latihan ulang</h2>'+
      (book.filter(c=>status(c.n).mark||status(c.n).score<4).map(c=>line(c,status(c.n).score<4?'latihan':'bab')).join('')||'<p class="dim">Belum ada bab ditandai atau kuis yang perlu diulang.</p>'):
      '<div class="card card-continue"><div class="tag"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></svg>Level '+(last.level+1)+' · Bab '+pad(last.n)+'</div><h2>'+esc(last.title)+'</h2>'+
      '<progress aria-label="Progres membaca" value="'+items+'" max="'+book.length+'"></progress><p>'+items+' dari '+book.length+' bab dibaca</p>'+
      link(mode+'/'+last.n,drill?'Mulai latihan':status(last.n).visited?'Lanjutkan membaca':'Mulai belajar',true)+'</div>')+
      '<h2 class="lux-syllabus">Kurikulum</h2><input type="search" placeholder="Cari nomor, judul, atau topik" aria-label="Cari bab"><section></section>'+
      '<h2>Pendalaman dan arsip</h2><a class="archive-link" href="../index.html?legacy=1">Advanced ICT, Fundamental Makro dan progres lama<span>→</span></a>';
    function list(q){
      main.querySelector('section').innerHTML=levels.map((title,i)=>{
        const group=book.filter(c=>c.level===i);
        const rows=group.filter(c=>(pad(c.n)+' '+c.title+' '+title+' '+c.lesson).toLowerCase().includes(q));
        const a=i?ends[i-1]+1:1;
        if(q&&!rows.length)return '';
        const readCount=group.filter(c=>status(c.n).read).length;
        const pct=Math.round((readCount/group.length)*100);
        return '<details class="level-card" '+(q?'open':'')+'><summary><span class="level-badge">'+pad(i+1)+'</span><span class="level-head">'+title+'<small>Bab '+pad(a)+'–'+ends[i]+' · '+readCount+'/'+group.length+' dibaca</small><span class="level-bar"><i style="width:'+pct+'%"></i></span></span><span class="level-chev" aria-hidden="true">›</span></summary>'+rows.map(c=>line(c,mode)).join('')+'</details>';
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
  function diagram(level){
    const map={
      1:{title:'Struktur Harga: BOS & MSS',sub:'Level 2 · Market Structure',svg:
        '<svg viewBox="0 0 320 132" role="img" aria-label="Diagram BOS dan MSS">'+
        '<rect width="320" height="132" fill="#0a111d" rx="10"/>'+
        '<line x1="94" y1="48" x2="210" y2="48" stroke="#6be0be" stroke-width="1.2" stroke-dasharray="4 3"/>'+
        '<text x="150" y="42" fill="#6be0be" font-size="9" text-anchor="middle" font-weight="600">BOS</text>'+
        '<line x1="128" y1="90" x2="292" y2="90" stroke="#ff9d8a" stroke-width="1.2" stroke-dasharray="4 3"/>'+
        '<text x="272" y="84" fill="#ff9d8a" font-size="9" text-anchor="middle" font-weight="600">MSS</text>'+
        '<polyline points="24,104 68,68 94,88 134,36 164,72 210,28 242,106 286,96" fill="none" stroke="#e9eef7" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>'+
        '<circle cx="134" cy="36" r="3" fill="#6be0be"/><circle cx="210" cy="28" r="3" fill="#6be0be"/>'+
        '<circle cx="164" cy="72" r="3" fill="#f5c46b"/><circle cx="242" cy="106" r="3" fill="#ff9d8a"/>'+
        '<text x="68" y="61" fill="#9fb0c7" font-size="8" text-anchor="middle">HH</text>'+
        '<text x="94" y="100" fill="#9fb0c7" font-size="8" text-anchor="middle">HL</text>'+
        '<text x="134" y="28" fill="#6be0be" font-size="8" text-anchor="middle">HH</text>'+
        '<text x="164" y="84" fill="#f5c46b" font-size="8" text-anchor="middle">HL</text>'+
        '<text x="242" y="119" fill="#ff9d8a" font-size="8" text-anchor="middle">LL</text>'+
        '</svg>'},
      2:{title:'Likuiditas: BSL Sweep (Stop Hunt)',sub:'Level 3 · Liquidity',svg:
        '<svg viewBox="0 0 320 132" role="img" aria-label="Diagram Liquidity Sweep BSL">'+
        '<rect width="320" height="132" fill="#0a111d" rx="10"/>'+
        '<rect x="24" y="34" width="272" height="14" fill="rgba(245,196,107,0.14)"/>'+
        '<line x1="24" y1="48" x2="296" y2="48" stroke="#f5c46b" stroke-width="1.3" stroke-dasharray="4 3"/>'+
        '<text x="82" y="29" fill="#f5c46b" font-size="9" text-anchor="middle" font-weight="600">BSL · Equal Highs</text>'+
        '<polyline points="24,104 62,48 94,86 130,48 164,84 198,20 226,76 266,112 296,98" fill="none" stroke="#e9eef7" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>'+
        '<circle cx="198" cy="20" r="3.5" fill="#ff9d8a"/>'+
        '<text x="206" y="19" fill="#ff9d8a" font-size="9" font-weight="600">Sweep!</text>'+
        '<text x="266" y="124" fill="#6be0be" font-size="8" text-anchor="middle">Rejeksi turun</text>'+
        '</svg>'},
      3:{title:'Dealing Range & Zona OTE (0.62–0.79)',sub:'Level 4 · Dealing Range',svg:
        '<svg viewBox="0 0 320 132" role="img" aria-label="Diagram Dealing Range dan OTE">'+
        '<rect width="320" height="132" fill="#0a111d" rx="10"/>'+
        '<rect x="28" y="18" width="224" height="46" fill="rgba(255,157,138,0.12)"/>'+
        '<rect x="28" y="64" width="224" height="50" fill="rgba(107,224,190,0.08)"/>'+
        '<rect x="28" y="80" width="224" height="18" fill="rgba(245,196,107,0.22)" stroke="#f5c46b" stroke-width="1"/>'+
        '<line x1="28" y1="18" x2="252" y2="18" stroke="#ff9d8a" stroke-width="1.2"/>'+
        '<line x1="28" y1="64" x2="252" y2="64" stroke="#9fb0c7" stroke-width="1.2" stroke-dasharray="4 3"/>'+
        '<line x1="28" y1="114" x2="252" y2="114" stroke="#6be0be" stroke-width="1.2"/>'+
        '<text x="260" y="21" fill="#ff9d8a" font-size="8">1.00 High</text>'+
        '<text x="260" y="67" fill="#e9eef7" font-size="8">0.50 EQ</text>'+
        '<text x="260" y="92" fill="#f5c46b" font-size="8" font-weight="700">OTE</text>'+
        '<text x="260" y="117" fill="#6be0be" font-size="8">0.00 Low</text>'+
        '<text x="140" y="42" fill="#ff9d8a" font-size="9" text-anchor="middle" opacity="0.9">Premium</text>'+
        '<text x="140" y="92" fill="#f5c46b" font-size="9" text-anchor="middle" font-weight="700">OTE 0.62 – 0.79</text>'+
        '<text x="140" y="109" fill="#6be0be" font-size="8" text-anchor="middle" opacity="0.9">Discount</text>'+
        '<polyline points="44,114 96,18 148,88 214,34" fill="none" stroke="#e9eef7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'+
        '<circle cx="148" cy="88" r="3.5" fill="#f5c46b"/>'+
        '</svg>'},
      4:{title:'Point of Interest: Order Block + FVG',sub:'Level 5 · POI',svg:
        '<svg viewBox="0 0 320 132" role="img" aria-label="Diagram Order Block dan Fair Value Gap">'+
        '<rect width="320" height="132" fill="#0a111d" rx="10"/>'+
        '<rect x="64" y="84" width="212" height="22" fill="rgba(245,196,107,0.16)" stroke="#f5c46b" stroke-width="1" stroke-dasharray="3 2"/>'+
        '<text x="268" y="98" fill="#f5c46b" font-size="8" text-anchor="end" font-weight="700">Order Block (OB)</text>'+
        '<rect x="108" y="48" width="168" height="26" fill="rgba(107,224,190,0.16)" stroke="#6be0be" stroke-width="1"/>'+
        '<text x="268" y="64" fill="#6be0be" font-size="8" text-anchor="end" font-weight="700">FVG Gap</text>'+
        '<line x1="78" y1="78" x2="78" y2="112" stroke="#ff9d8a" stroke-width="1.5"/>'+
        '<rect x="71" y="84" width="14" height="22" fill="#ff9d8a" rx="2"/>'+
        '<line x1="110" y1="30" x2="110" y2="108" stroke="#6be0be" stroke-width="1.5"/>'+
        '<rect x="103" y="38" width="14" height="62" fill="#6be0be" rx="2"/>'+
        '<line x1="142" y1="22" x2="142" y2="54" stroke="#6be0be" stroke-width="1.5"/>'+
        '<rect x="135" y="28" width="14" height="20" fill="#6be0be" rx="2"/>'+
        '<path d="M168,36 Q192,62 198,86" fill="none" stroke="#f5c46b" stroke-width="1.6" stroke-dasharray="3 2"/>'+
        '<circle cx="198" cy="86" r="3" fill="#f5c46b"/>'+
        '<text x="198" y="30" fill="#9fb0c7" font-size="8" text-anchor="middle">Retrace ke POI</text>'+
        '</svg>'}
    };
    const d=map[level];
    return d?'<figure class="acd-diagram">'+d.svg+'<figcaption><strong>'+d.title+'</strong><span>'+d.sub+'</span></figcaption></figure>':'';
  }
  let persist=()=>{};
  function read(c,drill){
    state.last=c.n;
    const t=state.chapters[c.n] ||= {};
    t.visited=true;t.answers ||= {};save();
    main.innerHTML='<div class="row">'+link(drill?'praktik':'belajar','‹ Daftar bab')+'<button id="mark"></button></div><div class="tag">Bab '+pad(c.n)+' · '+levels[c.level]+'</div><h1>'+esc(c.title)+'</h1>'+
      (drill?'<div class="row"><a class="btn" href="lab/index.html#'+(c.n<=8?'tap':c.n<=14?'structure':c.n<=23?'hunt':c.n<=29?'fib':c.n<=35?'zone':c.n<=51?'replay':c.n<=55?'manage':'blind')+'">Berlatih di chart simulasi</a></div>':'')+
      (drill?'':diagram(c.level))+'<article>'+renderText(drill?c.practice:c.lesson)+'</article>'+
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
