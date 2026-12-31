(() => {
  'use strict';
  const $=s=>document.querySelector(s), main=$('main'), nav=$('nav'), dialog=$('dialog');
  const {book,levels,ends,targets,skills,references,passed,complete,next,esc,pad,inline,renderText:md}=AmyCourse;
  const {icon,candles,illustration,simulate}=StudyVisual, Store=AmyStudyData, glossary=window.AmyAcademyGlossary;
  const terms=[{id:'xau',term:'XAU/USD',fullName:'Emas terhadap dolar AS',simple:'Harga satu troy ounce emas dalam dolar AS.',example:'Jika XAU/USD bergerak dari 2.400 ke 2.401, selisihnya satu dolar per troy ounce.'},...glossary?.TERMS||[]];
  let data,readOnly=false,saveTimer,scrollTimer,current,kind,part,stats,session,replay,variant='guided',filter=0,returnQuiz=false;
  let persist=()=>{},snapshot;
  if(typeof ResizeObserver==='function')new ResizeObserver(()=>{
    document.documentElement.style.setProperty('--reader-nav',nav.offsetHeight+'px');
  }).observe(nav);
  const tabs={belajar:['Belajar','book'],jalur:['Jalur','path'],praktik:['Praktik','chart'],progres:['Progres','bars']};
  const get=n=>data.chapters[book[n-1]?.id]||{};
  const done=c=>complete(get(c.n),c);
  const count=(list=book)=>list.filter(done).length;
  const group=i=>book.filter(c=>c.level===i);
  const percent=(a,b)=>b?Math.round(a*100/b)+'%':'Belum dinilai';
  const bar=(a,b)=>`<progress max="${b}" value="${a}" aria-label="${a} dari ${b}"></progress>`;
  const label=c=>'Bab '+pad(c.n);
  const tier=c=>'Level '+(c.level+1)+' · '+label(c);
  const chapterRoutes=['bab','isi','latihan','kuis','selesai'];
  const canonical=path=>{
    const [route,id,...tail]=path.split('/');
    const c=chapterRoutes.includes(route)&&/^\d+$/.test(id||'')?book[Number(id)-1]:null;
    return c?[route,c.id,...tail].join('/'):path;
  };
  const link=(path,name,cls='action primary')=>`<a class="${cls}" href="#${canonical(path)}">${name}</a>`;
  const btn=(act,name,cls='action primary',extra='')=>`<button class="${cls}" data-do="${act}" ${extra}>${name}</button>`;
  const ib=(act,name,id,on=false)=>btn(act,icon(id),'icon'+(on?' gold':''),'aria-label="'+esc(name)+'"');
  const jump=path=>path.startsWith('!')?'data-do="'+path.slice(1)+'"':'href="'+(path.startsWith('.')?path:'#'+canonical(path))+'"';
  const item=(path,id,title,sub='',active=false)=>`<${path.startsWith('!')?'button':'a'} class="item${active?' activeRow':''}" ${jump(path)}>
    ${id}<span class="fill"><b>${title}</b>${sub?'<small>'+sub+'</small>':''}</span>${icon('next')}</${path.startsWith('!')?'button':'a'}>`;
  const num=(v,ok,active)=>`<span class="number ${ok?'done good':active?'gold':''}">${ok?icon('check'):pad(v)}</span>`;
  const previewText=text=>String(text??'').replace(/^\s*>\s*/,'').trim();
  const mentor=(name,text)=>`<aside class="mentor">${icon('focus')}<div><strong>${name}</strong><p>${esc(previewText(text))}</p></div></aside>`;
  const message=msg=>{$('footer').textContent=msg};
  function save(){
    clearTimeout(saveTimer);
    if(readOnly)return;
    try{
      if(localStorage.getItem(Store.study)!==snapshot){
        readOnly=true;
        message('Ada perubahan dari sesi lain. Buka kembali Academy untuk membaca data terbaru.');
        return;
      }
      const raw=JSON.stringify(data);
      if(snapshot!==raw){localStorage.setItem(Store.study,raw);snapshot=raw}
      message('');
    }
    catch{message('Progres belum tersimpan. Periksa ruang penyimpanan sebelum menutup halaman.')}
  }
  const later=()=>{clearTimeout(saveTimer);saveTimer=setTimeout(save,300)};
  function auxiliary(k){
    try{return JSON.parse(localStorage.getItem(k)||'null')||{}}catch{return {}}
  }
  function extras(){
    stats=auxiliary(Store.chart);
    session=auxiliary(Store.session);
    replay=auxiliary(Store.replay);
  }
  function flush(){clearTimeout(scrollTimer);persist();save()}
  function go(route,replace=false){
    if(dialog.open){dialog.close();replace=true}
    history[replace?'replaceState':'pushState']({},'','#'+canonical(route));
    render();
  }
  function closeSheet(){
    if(!dialog.open)return;
    dialog.close();
    if(history.state?.sheet)history.back();
  }
  function sheet(title,content,wide=false){
    if(!dialog.open&&!history.state?.sheet)history.pushState({sheet:true},'',location.href);
    dialog.className=wide?'wide':'';
    dialog.innerHTML=`<div class="flex"><h2 id="sheetTitle">${esc(title)}</h2>${ib('close','Tutup','close')}</div>${content}`;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
  }
  function frame(title,back='belajar',eyebrow='Amy FX Pro',tools=''){
    const home=kind==='belajar';
    $('header').innerHTML=`<div><a class="icon" href="${home?'../../../index.html':'#'+canonical(back)}" aria-label="${home?'Beranda':'Kembali'}">${icon('back')}</a>
      <div class="brand"><span class="k">${esc(eyebrow)}</span><strong>${esc(title)}</strong></div>
      ${tools||ib('search','Cari bab','search')}${ib('menu','Menu Academy','more')}</div>`;
    const tab=kind==='level'?'jalur':kind;
    nav.className=tabs[tab]?'':'tools';
    nav.innerHTML=tabs[tab]?Object.entries(tabs).map(([path,[name,id]])=>`<a href="#${canonical(path)}" class="tab" ${path===tab?'aria-current="page"':''}>${icon(id)}${name}</a>`).join(''):'';
  }
  const bookmarks=t=>Object.keys(t.marks||{}).filter(k=>t.marks[k]);
  const marked=t=>t.mark||bookmarks(t).length;
  const saved=t=>marked(t)||t.note||Object.values(t.notes||{}).some(Boolean);
  function status(c){
    const t=get(c.n);
    if(c.materialOnly)return t.read?'Selesai membaca':t.visited?'Bagian '+((t.part||0)+1)+' dari '+c.parts.length:'Belum dimulai';
    if(c.levelAssessment){if(complete(t))return 'Evaluasi Level '+(c.level+1)+' lulus';if(t.read)return 'Materi dibaca · Evaluasi belum lulus';}
    if(complete(t))return 'Selesai · Kuis '+t.best+'/5';
    if(t.pendingReview!=null)return 'Ulangi bagian '+(t.pendingReview+1);
    if(t.quizActive)return 'Kuis · '+Object.keys(t.answers).length+'/5 dijawab';
    if(t.practiced)return t.read?'Praktik selesai':'Lanjutkan membaca';
    if(t.read||t.draft)return passed(t)?'Kuis lulus · Lengkapi praktik':'Lanjut ke praktik';
    return t.visited?'Bagian '+((t.part||0)+1)+' dari '+c.parts.length:'Belum dimulai';
  }
  function row(c,open=false){
    const t=get(c.n),active=c.n===data.last;
    return item(open?'bab/'+c.n:done(c)&&!c.materialOnly?'selesai/'+c.n:next(c,t)[0],num(c.n,done(c),active),esc(c.title),status(c)+(marked(t)?' · Ditandai':''),active);
  }
  function activeChapter(){
    const last=book[data.last-1];
    if(!done(last)||get(last.n).quizActive||get(last.n).redo)return last;
    return book.find(c=>c.n>last.n&&!done(c))||book.find(c=>!done(c))||last;
  }
  const labLink=(id,c,style=variant)=>'./lab/index.html?from='+c.n+'&style='+(['guided','solo','blind'].includes(style)?style:'guided')+'#'+id;
  function resume(){
    const lab=Object.hasOwn(skills,session.mode)&&!session.finished&&Number.isInteger(session.index);
    const sim=replay.chapter&&book[replay.chapter-1]&&!replay.result;
    if(lab&&session.at>(data.at||0)&&(!sim||session.at>replay.at))return [labLink(session.mode,book[session.from-1]||activeChapter(),session.style),'Lanjut latihan chart',skills[session.mode]];
    if(sim&&replay.at>(data.at||0))return ['./replay.html?bab='+Number(replay.chapter),'Lanjutkan Backtest',label(book[replay.chapter-1])+' · Replay'];
  }
  function home(){
    frame('Academy');
    const c=activeChapter(),t=get(c.n),[path,title]=next(c,t),total=count(),finished=total===78&&!t.quizActive&&!t.redo,activity=resume();
    const part=(c.parts[t.part]?.i||0)+1,len=c.parts.length;
    const stage=t.quizActive?['Kuis',Object.keys(t.answers).length,5]:['Bagian',part,len];
    const sub=activity?activity[2]:finished?'78 dari 78 bab selesai':t.read&&!t.quizActive?status(c):stage[0]+' '+stage[1]+' dari '+stage[2];
    const after=c.materialOnly?'Bab berikutnya':c.levelAssessment?'Evaluasi Level '+(c.level+1):t.quizActive?'Lihat pembahasan':!t.read?'Praktik bab':!t.practiced?'Kuis · 5 soal':t.pendingReview!=null?'Coba kuis lagi':'Lihat hasil';
    main.innerHTML=`<section class="hero"><span class="k">${finished?'Seluruh level selesai':tier(c)}</span>${icon(finished?'award':'book','art')}
      <h1>${finished?'Academy selesai':esc(c.title)}</h1><small>${sub}</small>${finished?bar(78,78):bar(stage[1],stage[2])}
      ${!t.read&&!t.quizActive&&!finished?'<p>'+esc(c.parts[part-1].label)+'</p>':''}
      ${activity?'<a class="action primary" href="'+esc(activity[0])+'">'+activity[1]+icon('arrow')+'</a>':finished?link('tamat','Lihat hasil akhir'):link(path,title+icon('arrow'))}</section>
      ${activity?item(path,icon('book'),title,esc(c.title)):''}
      ${finished||previewText(c.goal)!==previewText(c.parts[part-1]?.label)?mentor(finished?'Latihan berikutnya':'Fokus kita',finished?'Periksa kembali kesalahan yang masih muncul di latihan chart.':c.goal):''}
      ${finished?item('praktik',icon('chart'),'Latihan mandiri'):item('isi/'+c.n,icon('layers'),'Setelah ini',after+' · '+label(c))}
      ${item('jalur',icon('path'),'Jalur belajar',total+' dari 78 bab selesai · 10 level')}
      ${item('!saved',icon('mark'),'Tersimpan','Penanda dan catatan')}`;
  }
  function roadmap(){
    frame('Jalur belajar');
    const c=activeChapter();
    main.innerHTML=`<div class="flex"><b>${count()} dari 78 bab selesai</b>${btn('search','Semua bab','textlink')}</div>${bar(count(),78)}
      <div class="journey">${levels.map((title,i)=>{
        const list=group(i),total=count(list),active=i===c.level&&total!==list.length;
        return item('level/'+(i+1),num(i+1,total===list.length,active),title,
          'Bab '+pad(list[0].n)+'–'+pad(ends[i])+' · '+total+'/'+list.length+' selesai'+(active?' · Saat ini':''),active);
      }).join('')}</div>`;
  }
  function segments(names,selected,action){
    return '<div class="segments">'+names.map((s,i)=>btn(action+':'+i,s,'','aria-pressed="'+(i===selected)+'"')).join('')+'</div>';
  }
  function level(i){
    frame('Level '+(i+1),'jalur');
    const list=group(i),a=count(list),b=list.length;
    main.innerHTML=`<span class="k">Bab ${pad(list[0].n)}–${pad(ends[i])}</span><h1>${levels[i]}</h1>
      <p>${targets[i]}</p><small>${a} dari ${b} bab selesai</small>${bar(a,b)}
      ${a===b?link('lulus/'+(i+1),'Lihat hasil level'):list.find(c=>c.levelAssessment&&get(c.n).read)?link('latihan/'+ends[i],'Evaluasi Level '+(i+1)):''}
      ${segments(['Semua','Tersisa','Ditandai'],filter,'filter')}
      ${list.filter(c=>filter===1?!done(c):filter===2?marked(get(c.n)):true).map(c=>row(c)).join('')||'<p class="empty">Tidak ada bab dengan filter ini.</p>'}`;
  }
  function contents(c,t){
    frame(label(c),'level/'+(c.level+1));
    main.innerHTML=`<h1>${esc(c.title)}</h1>${c.parts.map(p=>item('bab/'+c.n+'/'+p.i,num(p.i+1,t.seen?.includes(p.i)),esc(p.label),'',t.part===p.i)).join('')}
      ${c.materialOnly?'':item('latihan/'+c.n,icon('chart'),c.levelAssessment?'Latihan Level '+(c.level+1):'Praktik',t.practiced?'Selesai':'')+item('kuis/'+c.n,icon('check'),c.levelAssessment?'Kuis Level '+(c.level+1):'Kuis',t.best>=0?'Terbaik '+t.best+'/5':'5 soal')+(t.history?.length?item('selesai/'+c.n,icon('award'),'Hasil dan pembahasan'):'')}
      ${book[c.n]?link('bab/'+(c.n+1),'Buka '+label(book[c.n]),'textlink'):link('progres','Lihat progres','textlink')}`;
  }


  function remember(c,p){
    const title=label(c)+' · '+c.title,url=new URL('index.html#bab/'+c.id+'/'+p.i,location.href).href;
    const lesson={version:4,chapterId:c.id,revision:c.revision,number:c.n,partId:p.i,title,url,section:p.label,openedAt:Date.now()};
    try{
      localStorage.setItem('amy.lastLesson.v4',JSON.stringify(lesson));
      for(const [k,v] of Object.entries({title,url,section:p.label,time:lesson.openedAt}))localStorage.setItem('amy_last_opened_'+k,String(v));
    }catch{}
    try{
      if(window.Android?.recordOpenedLessonV3)window.Android.recordOpenedLessonV3(JSON.stringify(lesson));
      else window.Android?.recordLastStudiedLesson?.(title,url,p.label);
    }catch{}
  }
  function position(t,key){
    const elements=[...main.querySelectorAll('article details')],blocks=[...main.querySelectorAll('article > *')];
    const saved=t[key]||{};
    elements.forEach((el,i)=>{if(saved.open?.includes(i))el.open=true});
    const anchor=blocks[saved.anchor],top=el=>el.getBoundingClientRect().top-$('header').offsetHeight;
    scrollTo(0,anchor?top(anchor)+(saved.delta||0):saved.y||0);
    persist=()=>{
      const anchor=blocks.findIndex(el=>top(el)+el.offsetHeight>0);
      t[key]={y:scrollY,open:elements.flatMap((el,i)=>el.open?[i]:[]),anchor,delta:anchor<0?0:-top(blocks[anchor])};
    };
  }
  function migrateScroll(c,t){
    if(t.part!=null||!t.reading?.y)return;
    const old=document.createElement('article');
    old.style.visibility='hidden';
    old.innerHTML=c.parts.map(p=>'<section>'+md(p.text)+'</section>').join('');
    main.replaceChildren(old);
    const sections=[...old.children];
    t.part=Math.max(0,sections.filter(el=>el.offsetTop<=t.reading.y+80).length-1);
    t.positions={[t.part]:{y:Math.max(0,t.reading.y-sections[t.part].offsetTop+100),open:t.reading.open}};
    old.remove();
  }
  function reader(c,t,id){
    migrateScroll(c,t);
    part=c.parts[id]?.i??c.parts[t.part]?.i??0;
    const p=c.parts[part],last=part===c.parts.length-1;
    const review=t.pendingReview===part;
    const mark=!!(t.marks?.[part]||part===0&&t.mark);
    frame(label(c),returnQuiz?'kuis/'+c.n:'level/'+(c.level+1),'Level '+(c.level+1),
      ib('mark',mark?'Hapus penanda':'Tandai bagian','mark',mark)+ib('settings','Tampilan baca','layers'));
    const policy='';
    main.innerHTML=`<span class="k">Bagian ${part+1} dari ${c.parts.length}</span>${bar(part+1,c.parts.length)}
      <h1>${esc(c.title)}</h1>${policy?'<p class="advice">'+policy+'</p>':''}
      <article>${md(p.text)}</article>
      <div class="flex">${link('isi/'+c.n,'Isi bab','textlink')}
      ${last?(c.materialOnly?btn('nextPart','Bab berikutnya','textlink'):c.levelAssessment?btn('nextPart','Evaluasi Level '+(c.level+1),'textlink'):(book[c.n]?link('bab/'+(c.n+1)+'/0','Bab berikutnya','textlink'):link('progres','Progres','textlink'))):''}</div>`;
    if(glossary)for(const el of main.querySelectorAll('article p,article li')){
      if(!el.querySelector('a,button,li'))el.innerHTML=glossary.annotateTermsHtml(el.innerHTML)
        .replace(/\bXAU\/USD\b/,'<button class="acd-term-btn" data-glossary-term="xau">XAU/USD</button>');
    }
    const back=part?'bab/'+c.n+'/'+(part-1):c.n>1?'bab/'+(c.n-1)+'/'+(book[c.n-2].parts.length-1):null;
    nav.classList.add('reader-pair');
    nav.innerHTML='<div>'+ib('toc','Daftar isi','list')+ib('note','Catatan','note',!!t.notes?.[part])+'</div>'+
      (back?link(back,'Sebelumnya','action plain'):'<button class="action plain" disabled>Sebelumnya</button>')+
      btn(returnQuiz?'returnQuiz':review?'retry':'nextPart',(returnQuiz?'Kembali ke soal':review?'Ulangi kuis':last?(c.materialOnly?'Bab berikutnya':c.levelAssessment?'Evaluasi Level '+(c.level+1):'Lanjut praktik'):'Berikutnya'));
    if(!returnQuiz){
      t.part=part;t.positions||={};t.seen=[...new Set([...(t.seen||[]),part])];
      remember(c,p);
    }
    main.querySelectorAll('[data-sim]').forEach(simulate);
    if(!returnQuiz)position(t.positions,part);
  }
  function practice(c,t){
    frame(c.levelAssessment?'Latihan Level '+(c.level+1):'Praktik','isi/'+c.n,tier(c),ib('note','Catatan','note'));
    const answers=t.practiceAnswers||={};
    const locked=!!t.practiceLocked&&!t.redo;
    const questions=c.practiceQuestions;
    const examFigures=c.levelAssessment&&c.n===8?{"2":["eval-level1-soal-02.svg","Harga Ask 2.400,30 dolar dan Bid 2.400,00 dolar. Berapa selisihnya?"],"3":["eval-level1-soal-03.svg","Ukuran kontrak 100 oz per lot dan volume posisi 0,01 lot."],"4":["eval-level1-soal-04.svg","Posisi BUY 1 oz, dibuka pada Ask 2.400,30 dan ditutup pada Bid 2.401,00."],"5":["eval-level1-soal-05.svg","Harga pembelian yang diinginkan berada di bawah Ask sekarang."],"6":["eval-level1-soal-06.svg","Tiga candle M5 XAU/USD Biquote dimulai pada 23.45, 23.50 dan 23.55 WITA tanggal 30 Desember 2026."],"7":["eval-level1-soal-07.svg","Satu candle dengan Open 3540,493 dan Close 3539,504; warna netral."],"8":["eval-level1-soal-08.svg","Saat New York memakai EST, jam menunjukkan 17.00. Waktu WITA belum diisi."],"9":["eval-level1-soal-09.svg","Batas risiko latihan 2 dolar; risiko terencana 3,50 dolar."],"10":["eval-level1-soal-10.svg","Balance 100 dolar, floating loss 5 dolar, margin terpakai 24 dolar."]}:c.levelAssessment&&c.n===16?{"1":["l2-exam-01.svg","Tiga candle M15 tertutup: high A 3563,361, B 3568,364, C 3560,924."],"2":["l2-exam-02.svg","Candle mulai 21.00, 21.15 dan 21.30 WITA. Tiga candle sudah tertutup, waktu akhir tidak ditulis."],"3":["l2-exam-03.svg","Lembah X 3521,487 pada 21.15; lembah Y 3540,145 pada 22.30."],"4":["l2-exam-04.svg","High A 3529,695 pada 00.30; high B 3522,697 pada 01.05."],"5":["l2-exam-05.svg","Diagram konsep dengan puncak dan lembah berulang di dekat dua batas."],"6":["l2-exam-06.svg","Acuan low 3522,178. Candle X mulai 00.55 close 3519,836."],"7":["l2-exam-07.svg","High luas 3522,697, high internal 3520,027. Candle X mulai 02.15 close 3520,358."],"8":["l2-exam-08.svg","Acuan 3540,145; candle X mulai 23.30 dengan low 3538,599 dan close 3540,747."],"9":["l2-exam-09.svg","Level 3522,697; A adalah candle 02.25, B candle 02.30."],"10":["l2-exam-10.svg","Candle konsep O 2500, H 2502,5, L 2499,5, C 2502,2. Hitung proporsi body terhadap range."]}:c.levelAssessment&&c.n===25?{"1":["l3-exam-01.svg","Diagram konsep: arsiran X di atas high, arsiran Y di bawah low."],"2":["l3-exam-02.svg","Dua ekstrem lokal. X pada high, Y pada low."],"3":["l3-exam-03.svg","Diagram konsep: dua high terkonfirmasi 2500,00 dan 2500,08; toleransi 0,10."],"4":["l3-exam-04.svg","Asia 09.00–13.00 WITA. High periode 3556,587; X di luar jendela."],"5":["l3-exam-05.svg","Diagram konsep: range 100–120; X 108, Y 120."],"6":["l3-exam-06.svg","High X 3558,897, close X 3553,210, level 3558,681."],"7":["l3-exam-07.svg","Low X melewati 3540,145, close kembali di atas. Tidak ada label jawaban."],"8":["l3-exam-08.svg","Candle penutupan setelah level acuan 3540,145. Perhatikan arah penutupan dan ekstrem."],"9":["l3-exam-09.svg","Diagram konsep: X dan Y adalah level yang sudah terbentuk sebelumnya."],"10":["l3-exam-10.svg","M5 berhenti pada 23.40. Acuan bawah 3521,487 belum tercapai; tidak ada candle masa depan."]}:c.levelAssessment&&c.n===34?{"1":["l4-exam-01.svg","A, B, C merupakan titik wick; garis X ditembus candle 22.45."],"2":["l4-exam-02.svg","Range 100–120; titik X di 110, close acuan 112."],"3":["l4-exam-03.svg","Snapshot M15 sampai 23.00: high terakhir 3558,681."],"4":["l4-exam-04.svg","A 100, B 120; garis X 110, Y 107,6, Z 104,2."],"5":["l4-exam-05.svg","Close 3537,700 terhadap X 3540,145 dan range besar."],"6":["l4-exam-06.svg","Range besar 100–140; kecil 104–114; harga 111."],"7":["l4-exam-07.svg","Dua struktur di skala berbeda; baca urutan swing masing-masing."],"8":["l4-exam-08.svg","Open 2440, high 2480, low 2420, close 2445."],"9":["l4-exam-09.svg","X 3522,178, Y 3521,487; akhir snapshot 00.45."],"10":["l4-exam-10.svg","Close terbaru 3519,836; dua batas X dan Y."]}:c.levelAssessment&&c.n===49?{"1":["l6-exam-01.svg","Diagram konsep. Harga acuan range high 110, range low 100; label X/P menunjukkan candle terakhir."],"2":["l6-exam-02.svg","Diagram konsep. Amati perubahan candle P, Q dan R terhadap range 100–110."],"3":["l6-exam-03.svg","Diagram konsep. Jendela X memakai waktu New York pada tanggal hipotetis 15 Juli (EDT)."],"4":["l6-exam-04.svg","M15 historis. Arsiran X mengikuti London Killzone 15.00–18.00 WITA; waktu bawah adalah bukaan candle."],"5":["l6-exam-05.svg","M5. Area horizontal muncul saat C3 (23.30) selesai. Jendela X berakhir 00.00."],"6":["l6-exam-06.svg","XAU/USD dan XAG/USD, timeframe dan timestamp sama. Perhatikan High A dan B masing-masing aset."],"7":["l6-exam-07.svg","M5. A adalah high acuan 3558,681; B adalah wick 3558,897; C adalah close 3553,210."],"8":["l6-exam-08.svg","M5 historis; kalender arsip mencatat jadwal rilis 23.30 WITA. Data order tidak ditampilkan."],"9":["l6-exam-09.svg","M5. Zona lama A–B; konteks model mengharuskan trigger M5 tambahan sebelum rencana digunakan."],"10":["l6-exam-10.svg","Diagram konsep SELL. P 110, Q 102, SL 115, TP 100. Spread, slippage, dan komisi tidak dihitung."]}:c.levelAssessment&&c.n===58?{"1":["l7-exam-01.svg","M5 pada close 02.45. A high dan B low terkonfirmasi."],"2":["l7-exam-02.svg","Simulasi candle Bid melewati garis X namun menutup di atas Y."],"3":["l7-exam-03.svg","Simulasi previous close 96, H 102, L 98."],"4":["l7-exam-04.svg","M15 close 23.30; dua kandidat bawah, X dan Y."],"5":["l7-exam-05.svg","Simulasi BUY; risiko harga dan reward dihitung dari entry ke SL/TP."],"6":["l7-exam-06.svg","Input hitungan lot: batas risiko, jarak stop dan biaya."],"7":["l7-exam-07.svg","Simulasi A 2 oz, B 1 oz, SL sama; biaya 0,30 per oz."],"8":["l7-exam-08.svg","Input simulasi break-even runner."],"9":["l7-exam-09.svg","M5 saat 02.45; HL B, high A dan close C, stop lama 3519,00."],"10":["l7-exam-10.svg","Input perhitungan batas risiko harian."]}:c.levelAssessment&&c.n===66?{"1":["l8-exam-01.svg","Panel A H1 tutup 01.00; panel B M5 tutup 01.15. X 3521,487 dan Y 3522,697."],"2":["l8-exam-02.svg","Area X 100–104, low A 105, B 104, C 104,4."],"3":["l8-exam-03.svg","X 3517,721; candle terakhir high 3518,856 dan close 3517,516."],"4":["l8-exam-04.svg","X 3517,721; Y 3520,027; close 3519,869."],"5":["l8-exam-05.svg","Candle terakhir O 109, H 111,4, L 108,8, C 111; X 110."],"6":["l8-exam-06.svg","Kedua panel tutup 02.45. X 3523,564; Y 3529,695. Close yang sama 3528,537."],"7":["l8-exam-07.svg","Candle terakhir open 3522,805, close 3528,537."],"8":["l8-exam-08.svg","Entry 100, stop 97, target 105; biaya belum tercermin 0,25 per unit."],"9":["l8-exam-09.svg","Harga tunggu 120; target 126. Low semua candle >120, high terakhir 126."],"10":["l8-exam-10.svg","X high candle terakhir 3534,032; Y acuan 3529,695; close 3533,593."]}:c.levelAssessment&&c.n===78?{"1":["l10-exam-01.svg","A dan B adalah high H4 dari dua swing terkonfirmasi. Candle H4 berjalan tidak ditampilkan."],"2":["l10-exam-02.svg","A = high 3529,695; C = close 3533,593. Snapshot historis M15."],"3":["l10-exam-03.svg","Zona bullish semula terbentuk ketika candle 03.15 selesai. C adalah close terakhir."],"4":["l10-exam-04.svg","Range besar 100–140; range kecil 104–120; harga C 112 sebagai harga acuan."],"5":["l10-exam-05.svg","Harga tunggu ditetapkan setelah 02.50. Tidak ada fill yang tercatat."],"6":["l10-exam-06.svg","Data rencana hipotetis BUY. Biaya belum tercakup dalam harga."],"7":["l10-exam-07.svg","Volume harus dibulatkan ke bawah agar estimasi risiko tidak melampaui anggaran."],"8":["l10-exam-08.svg","Posisi berikutnya direncanakan dengan risiko 3R untuk memulihkan loss."],"9":["l10-exam-09.svg","Dana cadangan tidak boleh digunakan untuk evaluasi atau trading."],"10":["l10-exam-10.svg","Nilai risiko tambahan belum tercermin pada equity; slippage dan cadangan belum diperhitungkan."]}:c.levelAssessment&&c.n===42?{"1":["l5-exam-01.svg","Diagram konsep. High A 104, low C 105."],"2":["l5-exam-02.svg","Diagram konsep. High pertama 104, low ketiga 103,5."],"3":["l5-exam-03.svg","Diagram konsep candle B dengan high 106 dan low 100."],"4":["l5-exam-04.svg","Diagram konsep. Struktur X 108, high calon OB Y 109, close terakhir 108,5."],"5":["l5-exam-05.svg","FVG bullish tua X 3525,711 sampai Y 3525,989, close terakhir 3522,499."],"6":["l5-exam-06.svg","Diagram konsep zona 100–104 dengan lima candle berurutan."],"7":["l5-exam-07.svg","Diagram konsep range 2460–2480, zona BUY 2469–2472."],"8":["l5-exam-08.svg","Diagram konsep A 2471–2474 dan B 2473–2476."],"9":["l5-exam-09.svg","Diagram konsep A OB asli yang belum gagal, B FVG, rentang diketahui."],"10":["l5-exam-10.svg","Diagram konsep zona BUY 102–104, low terakhir 104,2."]}:c.levelAssessment&&c.n===72?{"1":["l9-exam-01.svg","A 3572,974; B 3521,487; C 3558,897; close 3519,836 sejak 01.00."],"2":["l9-exam-02.svg","X adalah low candle terakhir M15 pukul 01.00, ditutup 01.15."],"3":["l9-exam-03.svg","Area 3523,234–3525,279; candle terakhir low 3525,259 dan close 3525,265."],"4":["l9-exam-04.svg","Simulasi pending BUY 104; TP 109; SL 101; open 106,20; candle range 103,8–109."],"5":["l9-exam-05.svg","Dua transaksi hipotetis."],"6":["l9-exam-06.svg","Data jurnal satu trade."],"7":["l9-exam-07.svg","BE didefinisikan hasil bersih nol."],"8":["l9-exam-08.svg","Saldo awal $100, kemudian $110, kemudian $94."],"9":["l9-exam-09.svg","Satuan observasi dan trade terisi berbeda."],"10":["l9-exam-10.svg","Dua periode terpisah."]}:{};
    const choiceText=(q,value)=>q.options.find(o=>o.key===value)?.v||String(value??'—');
    main.innerHTML=`<article>${md(c.practice)}</article>
      <form id="practiceForm" autocomplete="off">
        ${questions.map(q=>{
          const value=answers[q.id];
          const correct=AmyCourse.checkPractice(q,value);
          const field=q.type==='number'?`<label>Jawaban (${esc(q.unit)})<input name="practice-${q.id}" data-practice="${q.id}" inputmode="decimal" placeholder="Masukkan angka" type="text" value="${esc(value??'')}" ${locked?'disabled':''} required></label>`:
            q.options.map(o=>`<label class="option ${locked?o.key===q.answer?'good':o.key===value?'bad':'':''}"><b>${esc(o.key)}</b><span>${inline(o.v)}</span><input type="radio" name="practice-${q.id}" data-practice="${q.id}" value="${esc(o.key)}" ${o.key===value?'checked':''} ${locked?'disabled':''} required></label>`).join('');
          return `<fieldset class="practice-question"><legend>${q.id}. ${inline(q.prompt)}</legend>
             ${examFigures[q.id]?'<figure class="exam-figure"><img src="assets/'+esc(examFigures[q.id][0])+'" alt="'+esc(examFigures[q.id][1])+'" style="display:block;width:100%;height:auto;border-radius:10px"></figure>':''}
             ${q.type==='chart'?'<div data-practice-chart="'+q.id+'">'+StudyVisual.chart(c.practiceRows,!locked)+'</div>':''}
             ${field}
             ${locked?`<p class="${correct?'good':'bad'}" role="status">${correct?'Tepat':'Jawaban tepat: '+esc(choiceText(q,q.answer))} · ${inline(q.reason)}</p>`:''}
          </fieldset>`;
        }).join('')}
      </form>
      ${locked?`<section id="checklist" class="panel"><h2>Hasil praktik: ${t.grade}%</h2><p>${t.practiced?'Lulus. Kamu bisa melanjutkan ke kuis.':'Belum mencapai 80%. Tinjau pembahasan dan kerjakan ulang.'}</p>${btn('redo','Kerjakan ulang','textlink')}</section>`:'<small>Jawab seluruh soal; kunci jawaban dan pembahasan muncul setelah kamu mengunci hasil.</small>'}
      ${t.attempts?.length?'<details><summary>Riwayat praktik</summary>'+t.attempts.map(a=>'<p>'+esc(gradeLine(a))+'</p>').join('')+'</details>':''}
      ${c.lab?item(labLink(c.lab,c),icon('chart'),'Latihan chart tambahan',skills[c.lab]):''}`;
    nav.innerHTML=ib('toc','Daftar isi','list')+(locked?(t.practiced?btn('grade','Lanjut ke kuis'+icon('arrow')):btn('redo','Ulangi praktik')):btn('lockPractice','Kunci jawaban'+icon('check')));
    position(t,'exercise');
  }
  function quiz(c,t){
    frame(c.levelAssessment?'Kuis Level '+(c.level+1):'Kuis','isi/'+c.n,tier(c),ib('toc','Daftar isi','list'));
    t.quizActive=true;
    const q=c.questions.find(q=>q.id===t.reviewing)||c.questions.find(q=>!t.answers[q.id])||c.questions[4];
    const selected=t.answers[q.id],locked=!!selected,correct=q.answer===selected;
    const end=Object.keys(t.answers).length===5;
    t.question=q.id;
    const steps=c.questions.map(a=>'<i class="'+(a.id===q.id?'here':!t.answers[a.id]?'':t.answers[a.id]===a.answer?'ok':'miss')+'"></i>').join('');
    main.innerHTML=`<b>Soal ${q.id} dari 5</b><div class="steps">${steps}</div>
      ${md(q.before)}<h1>${inline(q.prompt)}</h1>
      ${q.options.map(({key,v})=>`<label class="option ${locked?key===q.answer?'good':key===selected?'bad':'':''}">
        <b>${key}</b><span>${inline(v)}</span><input type="radio" name="answer" value="${key}" ${locked?'disabled':''} ${(selected||t.choice)===key?'checked':''}></label>`).join('')}
      ${locked?`<section id="reason" class="panel" role="status"><strong class="${correct?'good':'bad'}">${correct?'Jawaban tepat':'Jawabanmu '+esc(selected)+' · yang tepat '+q.answer}</strong>
        ${md(q.reason)}${c.levelAssessment?'<small>Rujuk Bab '+pad(q.referenceChapter)+'</small>':link('bab/'+c.n+'/'+q.part+'/soal','Baca bagian '+(q.part+1)+' · '+esc(c.parts[q.part].label),'textlink')}</section>`:''}`;
    nav.innerHTML=locked?btn('nextQuestion',(end?'Lihat hasil':'Soal berikutnya')+icon('arrow')):btn('answer','Periksa jawaban','action primary',t.choice?'':'disabled');
  }
  function finishQuiz(c,t){
    if(!t.quizActive)return;
    t.quizActive=false;
    t.score=c.questions.filter(q=>t.answers[q.id]===q.answer).length;
    t.best=Math.max(t.best??-1,t.score);
    t.history.push({at:Date.now(),score:t.score,answers:{...t.answers}});
    if(!c.levelAssessment&&t.score<4&&!passed(t))t.pendingReview=c.questions.find(q=>t.answers[q.id]!==q.answer).part;
    save();go('selesai/'+c.n,true);
  }


  const gradeLine=t=>t.grade!=null?t.grade+'% · objektif':t.practiced?'Tercatat':'Belum dinilai';
  function result(c,t){
    frame(c.levelAssessment?'Hasil evaluasi Level '+(c.level+1):'Hasil bab','isi/'+c.n,tier(c));
    const ok=complete(t),all=count(group(c.level))===group(c.level).length;
    const following=group(c.level).find(x=>x.n>c.n&&!done(x))||group(c.level).find(x=>!done(x));
    const [path,cta]=ok?all?['lulus/'+(c.level+1),'Lihat hasil level']:
      [next(following,get(following.n))[0],'Lanjut ke '+label(following)]:next(c,t);
    const previous=t.history.at(-1);
    const failed=t.score!=null&&!passed(t)&&t.pendingReview==null;
    const review=failed?c.questions.find(q=>t.answers[q.id]!==q.answer)?.part??0:null;
    main.innerHTML=`<section class="finish">${icon(ok?'award':'book')}<h1>${c.levelAssessment?'Evaluasi Level '+(c.level+1):label(c)} ${ok?'selesai':passed(t)?'· Kuis lulus':'· Ayo tinjau lagi'}</h1>
      <p>${esc(c.title)}</p><strong class="large">${previous?previous.score+'/5':'—'}</strong>
      <small>Kuis terakhir · Lulus 4/5${t.best>=0?' · Terbaik '+t.best+'/5':''}</small></section>
      <div class="panel"><p>Materi · ${t.read?'Sudah dibaca':'Belum selesai'}</p><p>Praktik · ${gradeLine(t)}</p>
      ${t.visual?.answers?.length===3?'<p>Chart · '+t.visual.answers.filter(x=>x.ok).length+'/3 tepat</p>':''}</div>
      ${t.grade<80?mentor('Perlu latihan','Coba lagi praktik ini dan periksa bukti yang tadi terlewat.'):''}
      ${previous?`<h2>Pembahasan kuis</h2>${c.questions.map(q=>`<details><summary class="${q.answer===previous.answers?.[q.id]?'good':'bad'}">Soal ${q.id} · ${q.answer===previous.answers?.[q.id]?'Benar':'Tinjau lagi'}</summary>
        ${md(q.prompt)}<p>Jawabanmu · ${esc(previous.answers?.[q.id]||'—')}</p>${md(q.reason)}
        ${c.levelAssessment?link('bab/'+q.referenceChapter+'/0','Baca Bab '+pad(q.referenceChapter),'textlink'):link('bab/'+c.n+'/'+q.part,esc(c.parts[q.part].label),'textlink')}</details>`).join('')}
        <article>${md(c.closing)}</article>${c.n===72?mentor('Berlanjut ke Level 10','Level 10 melanjutkan perkembangan kebiasaan dan sistem mandiri.'):''}`:''}
      ${btn('replay','Latih di Backtest','action')}
      ${item('latihan/'+c.n,icon('chart'),'Tinjau praktik')+item('bab/'+c.n+'/0',icon('book'),'Baca dari awal')}
      ${t.quizActive?link('kuis/'+c.n,'Lanjutkan kuis','textlink'):previous?btn('retry','Ulangi kuis','textlink'):''}`;
    nav.innerHTML=failed?(c.levelAssessment?btn('retry','Ulangi kuis Level '+(c.level+1)):btn('review:'+review,'Ulangi bagian '+(review+1))):link(path,cta+icon('arrow'));
  }
  function passedLevel(i,final=false){
    const list=final?book:group(i),total=count(list),doneAll=total===list.length;
    const after=i<9?i+1:levels.findIndex((_,j)=>group(j).some(c=>!done(c)));
    frame(final?'Hasil akhir':'Hasil level',final?'progres':'level/'+(i+1));
    const graded=list.filter(c=>!c.materialOnly),avg=graded.reduce((s,c)=>s+Math.max(0,get(c.n).best||0),0);
    main.innerHTML=`<section class="finish">${icon('award')}<span class="k">Amy FX Academy</span>
      <h1>${final?'Academy':'Level '+(i+1)} ${doneAll?'selesai':'masih berjalan'}</h1>
      <p>${final?'10 level · 78 bab':levels[i]}</p>
      <div class="panel"><b>${total} dari ${list.length} bab selesai</b>${bar(total,list.length)}
      ${doneAll?'<p>Rata-rata kuis terbaik · '+percent(avg,graded.length*5)+'</p>':''}</div></section>
      ${mentor(doneAll?'Refleksi':'Langkah berikutnya',doneAll?'Coba jelaskan satu keputusan yang berubah setelah latihan ini. Bukti apa yang membuatmu berubah pikiran?':'Selesaikan materi, praktik dan kuis dari bab yang tersisa.')}
      ${list.filter(c=>!done(c)||!c.materialOnly&&(get(c.n).grade<80||get(c.n).best<5)).map(c=>row(c)).join('')}
      ${doneAll&&after>=0&&!final?item('level/'+(after+1),icon('path'),'Level '+(after+1),levels[after]):''}
      ${item('progres',icon('bars'),'Statistik belajar')}`;
    nav.innerHTML=!doneAll?link('jalur','Kembali ke jalur'):final?link('praktik','Lanjut latihan mandiri'):
      after<0?link('tamat','Lihat hasil akhir'):link('level/'+(after+1),'Buka Level '+(after+1)+icon('arrow'));
  }
  const metrics=id=>stats[id]?.total?percent(stats[id].right,stats[id].total)+' · '+Number(stats[id].total)+' soal':'Belum dicoba';
  function weakest(){
    return Object.keys(skills).filter(k=>stats[k]?.debt>0).sort((a,b)=>stats[b].debt-stats[a].debt)[0];
  }
  function hub(){
    frame('Praktik');
    const c=activeChapter(),id=weakest()||c.lab,styles=['guided','solo','blind'];
    const target=variant==='blind'?'blind':id;
    const start=c.materialOnly?link('level/'+(c.level+1),'Baca materi level'):target?'<a class="action primary" href="'+labLink(target,c)+'">Mulai latihan '+icon('arrow')+'</a>':link('latihan/'+c.n,'Latihan '+label(c));
    main.innerHTML=`${segments(['Terbimbing','Mandiri','Blind'],styles.indexOf(variant),'style')}
      <section class="hero"><span class="k">${weakest()&&target===id?'Perlu diulang':'Rekomendasi'}</span>
      <h1>${esc(skills[target]||c.title)}</h1>
      <p>${variant==='blind'?'Kunci setiap keputusan. Pembahasan terbuka di akhir.':variant==='solo'?'Tentukan jawaban sendiri, lalu periksa alasannya.':target?'Ikuti petunjuk chart dan periksa setiap langkah.':esc(c.goal)}</p>${start}</section>
      ${Object.hasOwn(skills,session.mode)&&!session.finished?item(labLink(session.mode,book[session.from-1]||c,session.style),icon('time'),'Lanjutkan sesi',skills[session.mode]):''}
      ${c.materialOnly?'':item('latihan/'+c.n,icon('book'),'Praktik '+label(c),esc(c.title))}
      ${item('!replay',icon('replay'),'Latih di Backtest','Replay XAU/USD · Sesi terpisah')}
      <h2>Latihan chart</h2><small>Simulasi offline · Setiap kesalahan perlu dua jawaban benar untuk diperbaiki.</small>
      ${Object.entries(skills).map(([key,name])=>item(labLink(key,book[references[key]-1]),icon('chart'),name,metrics(key))).join('')}
      ${item('../trading-practice/guided-practice.html',icon('layers'),'100 studi kasus','Praktik terpandu')}`;
  }
  function progress(){
    frame('Progres belajar');
    const total=count(),read=book.filter(c=>get(c.n).read).length,quiz=book.filter(c=>!c.materialOnly&&passed(get(c.n))).length;
    const tests=book.filter(c=>!c.materialOnly).map(c=>get(c.n)).filter(t=>t.best>=0),practices=book.filter(c=>!c.materialOnly).map(c=>get(c.n)).filter(t=>t.grade!=null);
    const average=(a,b)=>b?Math.round(a*100/b):null;
    const chart=ids=>average(...['right','total'].map(key=>ids.reduce((v,id)=>v+Number(stats[id]?.[key]||0),0)));
    const values=[average(tests.reduce((s,t)=>s+t.best,0),tests.length*5),chart(['tap','structure','zone','hunt','fib']),
      average(practices.reduce((s,t)=>s+t.grade,0),practices.length*100),chart(['blind','replay','manage'])];
    const weak=weakest(),redo=book.find(c=>!c.materialOnly&&(get(c.n).pendingReview!=null||get(c.n).grade<80));
    const ready=values.every(x=>x!==null)&&values[2]>=80;
    const index=values.reduce((s,x,k)=>s+x*[.2,.25,.35,.2][k],0);
    main.innerHTML=`<section class="hero"><span class="k">Kurikulum</span><div class="large">${total}<small style="display:inline"> / 78 bab selesai</small></div>
      ${bar(total,78)}<small>${read} dibaca · ${quiz} kuis lulus · ${book.filter(c=>!c.materialOnly&&get(c.n).practiced).length} praktik</small>
      ${total===78?link('tamat','Hasil akhir'):''}</section>
      ${weak?item(labLink(weak,book[references[weak]-1]),icon('focus'),'Perkuat '+skills[weak],Number(stats[weak].debt)+' koreksi tersisa'):redo?row(redo):!total?mentor('Mulai dari satu bab','Baca materinya, coba praktik, lalu jawab lima soal. Nilai akan muncul setelah ada hasil.'):''}
      <h2>Pemahaman</h2><div class="panel">${['Teori · kuis terbaik','Visual · chart','Praktik · hasil objektif','Keputusan · simulasi'].map((name,k)=>`<div class="flex"><span>${name}</span><b>${values[k]==null?'Belum dinilai':values[k]+'%'}</b></div>${bar(values[k]||0,100)}`).join('')}
      <b>Indeks belajar · ${ready?Math.round(index)+'%':'Belum dinilai'}</b>
      <small>Bobot 20% teori, 25% visual, 35% praktik dan 20% keputusan. Hanya hasil yang tersedia dihitung per kategori. Indeks membutuhkan empat kategori dan rata-rata praktik minimal 80%.</small></div>
      <details><summary>Rincian keterampilan</summary>${Object.keys(skills).map(id=>item(labLink(id,book[references[id]-1]),icon('chart'),skills[id],metrics(id))).join('')}</details>
      <details><summary>Riwayat kuis · ${tests.length} bab</summary>${book.filter(c=>!c.materialOnly&&get(c.n).history?.length).map(c=>item('selesai/'+c.n,num(c.n,done(c)),esc(c.title),get(c.n).history.map(a=>a.score+'/5').join(' → '))).join('')||'Belum ada kuis selesai.'}</details>
      ${item('!saved',icon('note'),'Catatan dan penanda')+item('jalur',icon('path'),'Progres per level')}
      ${item('../index.html?legacy=1',icon('book'),'Arsip dan progres lama')}`;
  }


  function settings(){
    const name=window.AmyFXTheme?.preference;
    sheet('Tampilan baca',`<h3>Ukuran huruf</h3>${segments(['16','17','18','19'],(data.font||17)-16,'font')}
      <h3>Jarak baris</h3>${segments(['Rapat','Normal','Lega'],data.leading??1,'leading')}
      <article>Amati candle yang sudah ditutup. Apa yang berubah?</article>
      <h3>Tema aplikasi</h3>${segments(['Gelap','Terang','Sistem'],['dark','light','system'].indexOf(name),'theme')}`);
  }
  function typography(){
    document.documentElement.style.setProperty('--fs',([16,17,18,19].includes(data.font)?data.font:17)+'px');
    document.documentElement.style.setProperty('--lh',[1.55,1.79,2][data.leading]||1.79);
  }
  function search(isTerm){
    sheet(isTerm?'Glosarium':'Cari di 78 bab','<input type="search" aria-label="Kata kunci" placeholder="'+(isTerm?'Istilah teknis':'Nomor bab, judul atau topik')+'"><div id="found"></div>');
    const input=$('dialog input');
    input.oninput=()=>{
      const q=input.value.trim().toLowerCase(),hit=text=>text.toLowerCase().includes(q);
      const rows=isTerm?terms.filter(t=>hit(t.term+' '+t.fullName)).map(t=>item('!term:'+t.id,icon('book'),esc(t.term),esc(t.fullName))):
        book.filter(c=>hit(label(c))||hit(c.title)||hit(levels[c.level])||c.n===+q||c.parts.some(p=>hit(p.label))).map(c=>row(c,true));
      $('#found').innerHTML=rows.join('')||'<p class="empty">Belum ada hasil. Coba kata lain.</p>';
    };
    input.oninput();input.focus();
  }
  function savedItems(){
    const entries=book.filter(c=>saved(get(c.n))).map(c=>{
      const t=get(c.n);
      return '<h3>'+label(c)+' · '+esc(c.title)+'</h3>'+
        (t.note||t.mark?item('bab/'+c.n,icon('mark'),'Penanda dan catatan bab',esc(t.note||'')):'')+
        c.parts.filter(p=>t.marks?.[p.i]||t.notes?.[p.i]).map(p=>item('bab/'+c.n+'/'+p.i,icon(t.marks?.[p.i]?'mark':'note'),esc(p.label),esc(t.notes?.[p.i]||''))).join('');
    });
    const archives=Object.entries(data.legacy||{}).map(([n,a])=>{
      const e=a.evidence||{}, mapped=book.find(c=>c.id===a.lessonId);
      return '<details><summary>Bab lama '+esc(n)+' · '+esc(a.title)+'</summary><p>Arsip riwayat: '+(e.read?'pernah dibaca':'belum selesai')+'; kuis terbaik '+esc(e.best??e.score??'—')+'/5.</p>'+
      (mapped?link('bab/'+mapped.id+'/0','Baca materi baru','textlink'):'')+'</details>';
    });
    if(archives.length)entries.push('<h3>Riwayat kurikulum lama (tidak dihitung sebagai kelulusan baru)</h3>'+archives.join(''));
    sheet('Tersimpan',entries.join('')||'<p class="empty">Gunakan ikon penanda atau catatan saat membaca. Semuanya akan muncul di sini.</p>');
  }
  function showTerm(id){
    const term=terms.find(x=>x.id===id);
    if(!term)return;
    sheet(term.term,`<h3>${esc(term.fullName)}</h3><article><p>${esc(term.simple)}</p></article>
      ${current?.materialOnly?'':'<div class="advice">'+esc(term.example)+'</div>'}${btn('close','Kembali')}${btn('glossary','Semua istilah','textlink')}`);
  }
  function replaySheet(c){
    const other=replay.chapter&&+replay.chapter!==c.n&&book[replay.chapter-1]&&!replay.result;
    sheet('Latih di Backtest',`<span class="k">${tier(c)}</span><h3>${esc(c.title)}</h3><p>${esc(c.goal)}</p>
      <p>Amati H4 dan H1, tandai POI M15 lalu periksa M5. Kunci alasanmu sebelum membuka pembanding Mapping Replay.</p>
      <small>Sesi latihan terpisah. Saldo, posisi, gambar, Jurnal dan Mapping Live tidak berubah. Data historis dibaca dari perangkat.</small>
      ${other?'<a class="action" href="replay.html?bab='+Number(replay.chapter)+'">Lanjut sesi Bab '+pad(+replay.chapter)+'</a>':''}
      <a class="action primary" href="replay.html?bab=${c.n}">Buka Backtest ${label(c)}${icon('arrow')}</a>
      ${btn('close','Nanti','textlink')}`);
  }
  function action(act,element){
    const [key,arg]=act.split(':'),i=Number(arg),c=current||activeChapter(),t=get(c.n);
    switch(key){
      case 'close':save();closeSheet();break;
      case 'search':search(false);break;
      case 'glossary':search(true);break;
      case 'term':showTerm(arg);break;
      case 'settings':settings();break;
      case 'font':case 'leading':case 'theme':
        if(key==='theme')window.AmyFXTheme?.set(['dark','light','system'][i]);
        else data[key]=key==='font'?16+i:i;
        typography();save();settings();break;
      case 'menu':
        sheet('Academy',item('belajar',icon('book'),'Belajar')+item('jalur',icon('path'),'Jalur belajar')+
          item('!search',icon('search'),'Cari bab')+item('!saved',icon('mark'),'Tersimpan')+
          item('!glossary',icon('list'),'Glosarium')+item('!settings',icon('layers'),'Tampilan baca')+
          item('../index.html?view=cheatsheet',icon('note'),'Cheat sheet')+
          item('../index.html?legacy=1',icon('book'),'Arsip dan progres lama','Advanced ICT dan Fundamental Makro'));break;
      case 'saved':savedItems();break;
      case 'replay':replaySheet(c);break;
      case 'toc':
        sheet(label(c),c.parts.map(p=>item('bab/'+c.n+'/'+p.i,num(p.i+1,t.seen?.includes(p.i)),esc(p.label),'',kind==='bab'&&p.i===part)).join('')+
          (c.materialOnly?'':item('latihan/'+c.n,icon('chart'),c.levelAssessment?'Latihan Level '+(c.level+1):'Praktik')+item('kuis/'+c.n,icon('check'),c.levelAssessment?'Kuis Level '+(c.level+1):'Kuis'))+item('level/'+(c.level+1),icon('path'),'Daftar bab'));break;
      case 'mark':
        t.marks||={};t.marks[part]=!(t.marks[part]||part===0&&t.mark);
        if(part===0)t.mark=false;
        element.classList.toggle('gold',t.marks[part]);
        element.setAttribute('aria-label',t.marks[part]?'Hapus penanda':'Tandai bagian');save();break;
      case 'note':
        sheet('Catatan '+label(c),`${kind==='bab'?'<label>Bagian '+(part+1)+'<textarea id="partNote">'+esc(t.notes?.[part]||'')+'</textarea></label>':''}
          <label>Seluruh bab<textarea id="chapterNote">${esc(t.note||'')}</textarea></label>${btn('close','Selesai')}`);break;
      case 'expand':sheet('Grafik latihan','<div class="scroll">'+element.closest('figure').querySelector('svg.candle').outerHTML+'</div>',true);break;
      case 'table':sheet('Tabel materi',element.previousElementSibling.outerHTML,true);break;
      case 'style':variant=['guided','solo','blind'][i];hub();break;
      case 'filter':filter=i;level(+location.hash.split('/')[1]-1);break;
      case 'returnQuiz':go('kuis/'+c.n,true);break;
      case 'nextPart':
        if(part<c.parts.length-1)go('bab/'+c.n+'/'+(part+1),true);
        else{t.read=true;if(c.materialOnly)go(book[c.n]?'bab/'+(c.n+1)+'/0':'level/'+(c.level+1));else go('latihan/'+c.n)}break;
      case 'pin':{
        const chart=element.closest('[data-practice-chart]');
        if(!chart||t.practiceLocked)return;
        const qid=Number(chart.dataset.practiceChart);
        const candidate=String.fromCharCode(65+Number(arg.split(',')[0]));
        const input=document.querySelector('input[name="practice-'+qid+'"][value="'+candidate+'"]');
        if(input){input.checked=true;(t.practiceAnswers||={})[qid]=candidate;save();}
        break;
      }
      case 'lockPractice':{
        const form=$('#practiceForm');if(!form.reportValidity())return;
        const values=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k.replace('practice-',''),v]));
        if(c.practiceQuestions.some(q=>String(values[q.id]??'').trim()===''))return;
        t.practiceAnswers=values;t.grade=AmyCourse.scorePractice(c,values);
        t.practiceLocked=true;t.practiced=t.grade>=80;t.redo=false;
        save();render();$('#checklist')?.scrollIntoView({block:'nearest'});break;
      }
      case 'redo':
        (t.attempts||=[]).push({answers:{...t.practiceAnswers},grade:t.grade,at:Date.now()});
        t.practiceAnswers={};delete t.grade;t.practiceLocked=false;t.practiced=false;t.redo=true;
        delete t.exercise;render();break;
      case 'grade':
        if(t.practiced&&t.grade>=80&&t.practiceLocked)go((t.score!=null?'selesai/':'kuis/')+c.n);break;
      case 'answer':
        if(!t.choice||t.answers[t.question])break;
        t.answers[t.question]=t.choice;delete t.choice;t.reviewing=t.question;
        save();quiz(c,t);$('#reason').scrollIntoView({block:'nearest'});break;
      case 'nextQuestion':
        delete t.reviewing;
        if(Object.keys(t.answers).length===5)finishQuiz(c,t);
        else{save();quiz(c,t);scrollTo(0,0)}break;
      case 'review':
        t.pendingReview=i;go('bab/'+c.n+'/'+i);break;
      case 'retry':
        t.answers={};t.quizActive=true;delete t.score;delete t.reviewing;delete t.choice;delete t.pendingReview;
        go('kuis/'+c.n,true);break;
    }
  }
  function render(){
    persist();persist=()=>{};clearTimeout(scrollTimer);extras();
    let [route,id,section,context]=location.hash.slice(1).split('/');
    if(chapterRoutes.includes(route)&&/^\d+$/.test(id||'')){
      const c=Store.fromLegacy(id);
      if(c){id=c.id;section='0';context=undefined;history.replaceState({},'','#'+route+'/'+id+(route==='bab'?'/0':''))}
      else {route='belajar';history.replaceState({},'','#belajar')}
    }
    if(kind!==route)filter=0;
    kind=route;current=chapterRoutes.includes(route)?book.find(c=>c.id===id):null;returnQuiz=context==='soal';
    scrollTo(0,0);main.classList.remove('in');
    if(kind==='jalur')roadmap();
    else if(kind==='level'&&levels[+id-1])level(+id-1);
    else if(kind==='praktik')hub();
    else if(kind==='progres')progress();
    else if(kind==='lulus'&&levels[+id-1])passedLevel(+id-1);
    else if(kind==='tamat')passedLevel(9,true);
    else if(current&&['bab','isi','latihan','kuis','selesai'].includes(kind)){
      const c=current,t=data.chapters[c.id]||=Store.newChapter(c);
      if(c.materialOnly&&['latihan','kuis','selesai'].includes(kind)){kind='bab';section='0';returnQuiz=false;history.replaceState({},'','#bab/'+c.id+'/0')}
      if(!returnQuiz&&kind!=='isi'){data.last=c.n;data.lastId=c.id;data.at=t.at=Date.now();t.visited=true;t.title=c.title}
      if(kind==='isi')contents(c,t);
      if(kind==='bab')reader(c,t,section);
      if(kind==='latihan')practice(c,t);
      if(kind==='kuis'&&t.score!=null&&!t.quizActive){kind='selesai';history.replaceState({},'','#selesai/'+c.id)}
      if(kind==='kuis')quiz(c,t);
      if(kind==='selesai')result(c,t);
    }else{kind='belajar';home()}
    main.querySelectorAll('article .scroll').forEach(el=>el.insertAdjacentHTML('afterend',btn('table',icon('expand')+' Perbesar tabel','textlink')));
    main.focus({preventScroll:true});main.classList.add('in');save();
  }
  try{AmyCourse.open(window.academyChapters)}
  catch{
    main.innerHTML='<h1>Materi belum tersedia</h1><p>Paket bab belum lengkap. Progres tetap tersimpan.</p><button class="action primary">Coba lagi</button><a class="plain" href="../index.html?legacy=1">Buka arsip</a>';
    $('main button').onclick=()=>location.reload();return;
  }
  try{snapshot=localStorage.getItem(Store.study);data=Store.load(localStorage);
    for(const c of book){const t=data.chapters[c.id];if(!t)continue;
      if(c.materialOnly)continue;
      t.history=(t.history||[]).filter(h=>c.questions.every(q=>h.answers?.[q.id])).map(h=>({...h,score:c.questions.filter(q=>h.answers[q.id]===q.answer).length}));
      t.best=t.history.reduce((best,h)=>Math.max(best,h.score),-1);
      if(t.score!=null)t.score=c.questions.filter(q=>t.answers?.[q.id]===q.answer).length;
      if(t.practiceLocked){t.grade=AmyCourse.scorePractice(c,t.practiceAnswers||{});t.practiced=t.grade>=80&&c.practiceQuestions.every(q=>String(t.practiceAnswers?.[q.id]??'').trim()!=='');}
      else t.practiced=false;
    }
  }
  catch{readOnly=true;data={last:1,chapters:{}};message('Data belum bisa dibaca. Mode sementara aktif agar data lama tetap aman.')}
  history.scrollRestoration='manual';
  document.addEventListener('click',e=>{
    const el=e.target.closest('button,a,[data-point]');
    if(!el){if(e.target===dialog&&e.clientY<dialog.getBoundingClientRect().top)closeSheet();return}
    if(el.getAttribute('href')?.startsWith('#')){e.preventDefault();go(el.hash.slice(1));return}
    if(el.dataset.glossaryTerm)showTerm(el.dataset.glossaryTerm);
    else if(el.dataset.point)action('pin:'+el.dataset.point,el);
    else if(el.dataset.do)action(el.dataset.do,el);
  });
  document.addEventListener('input',e=>{
    const el=e.target;
    if(el.dataset.sim){simulate(el);return}
    if(!current)return;
    const t=get(current.n);
    if(el.id==='chapterNote')t.note=el.value;
    else if(el.id==='partNote'){(t.notes||={})[part]=el.value;$('nav [data-do="note"]').classList.toggle('gold',!!el.value)}
    else if(el.dataset.practice){if(!t.practiceLocked)(t.practiceAnswers||={})[el.dataset.practice]=el.value;}
    else if(el.name==='answer'){t.choice=el.value;$('[data-do="answer"]').disabled=false}
    else return;
    later();
  });
  dialog.addEventListener('cancel',e=>{e.preventDefault();closeSheet()});
  addEventListener('scroll',()=>{clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{persist();save()},350)},{passive:true});
  addEventListener('popstate',()=>{
    if(dialog.open){dialog.close();save();return}
    if(!history.state?.sheet)render();
  });
  addEventListener('pagehide',flush);
  addEventListener('pageshow',e=>{if(e.persisted){if(dialog.open)dialog.close();render()}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
  typography();render();
})();
