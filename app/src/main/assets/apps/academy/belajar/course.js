(function(root){
  "use strict";
  const pad = n => String(n).padStart(2, '0');
  const levels = ['Fondasi trading','Market structure','Liquidity','Dealing range dan bias','Point of Interest','Waktu dan konteks','Risiko dan pengelolaan posisi','Model eksekusi','Latihan dan evaluasi','Trader mandiri'];
  const ends = [8,16,25,34,42,49,58,66,72,78];
  const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  function formula(text){
    if(!text.startsWith('$$'))return text;
    return text.slice(2,-2).replace(/(?:\\text|\text)\{([^{}]*)\}/g,'$1')
      .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g,'($1) / ($2)').replace(/_\{M5\}/g,' M5')
      .replace(/\\times/g,'×').replace(/\\le/g,'≤').replace(/\\ge/g,'≥').replace(/\\quad/g,' ')
      .replace(/\\min/g,'min').replace(/\\%/g,'%').replace(/\\ /g,' ');
  }
  const inline = text => esc(formula(text))
    .replace(/\*\*\*([^*\n]+)\*\*\*/g,'<strong><em>$1</em></strong>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_,label,href) => {
      const id = href.match(/^(?:\.\/)?(\d\d)-/);
      return id && +id[1]<=book.length ? '<a href="#bab/'+book[Number(id[1])-1].id+'">'+label+'</a>' : label;
    })
    .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<em>$2</em>').replace(/`([^`]+)`/g,'<code>$1</code>');
  function renderText(text) {
    const lines=text.trim().split('\n');
    const out=[];
    for(let i=0;i<lines.length;i++){
      const line=lines[i].trim();
      if(!line || line==='---' || line.startsWith('<!--')) continue;
      if(line.startsWith('!chart ')){const {rows,pins,bands,market}=chartSpec(line);out.push(root.StudyVisual?.chart(rows,false,{pins,bands,market})||'');continue;}
      if(line.startsWith('!sim ')){out.push(root.StudyVisual?.demo(line.slice(5).trim())||'');continue;}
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
  const goals=[];
  const targets=['Pahami transaksi dan akun demo.','Baca swing, arah dan bukti break.','Peta lokasi likuiditas dan perubahan status.','Hubungkan range, posisi, bias dan narasi.','Nilai bentuk, lokasi dan status zona.','Gunakan waktu dan konteks tanpa memaksa entry.','Tentukan risiko sebelum volume dan kelola posisi.','Susun rencana eksekusi terukur.','Uji proses pada sampel dan data yang tersedia.','Bangun kebiasaan dan sistem mandiri.'];
  const labs={5:'tap',9:'tap',10:'tap',11:'structure',12:'structure',13:'structure',14:'structure',15:'structure',17:'hunt',18:'hunt',19:'hunt',20:'hunt',21:'hunt',22:'hunt',23:'hunt',24:'hunt',25:'hunt',26:'fib',27:'fib',28:'fib',29:'fib',30:'fib',31:'fib',35:'zone',36:'zone',38:'zone',39:'zone',40:'zone',41:'zone',42:'zone',50:'manage',52:'manage',56:'manage',57:'manage',59:'blind',60:'replay',61:'replay',62:'replay',63:'replay',64:'replay',65:'replay',66:'blind',67:'blind',68:'blind'};
  const skills={tap:'Menentukan swing',structure:'Menghubungkan struktur',zone:'Menandai FVG',hunt:'Menentukan Liquidity',fib:'Menarik Fibonacci dan OTE',replay:'Keputusan M5',manage:'Kelola posisi',blind:'Bias H4 dan H1'};
  const references={tap:9,structure:13,zone:35,hunt:24,fib:29,replay:62,manage:56,blind:32};
  const subjects=['Harga dan akun','Struktur','Liquidity','Range dan bias','POI','Waktu dan konteks','Manajemen posisi','Model eksekusi','Latihan dan evaluasi','Kemandirian'];
  const clean=t=>t.replace(/[*`]/g,'').replace(/^\d+\.\s*/,'');
  const book=[];
  function chartSpec(text){
    const line=text.split('\n').find(x=>x.startsWith('!chart '));
    if(!line)return {rows:[],pins:[],bands:[]};
    const [data,...options]=line.slice(7).trim().split(/\s+\|\s+/);
    const rows=data.split(/\s+/).map(x=>x.split('/').map(Number));
    if(rows.some(r=>r.length!==4||!r.every(Number.isFinite)||r[1]<Math.max(r[0],r[3])||r[2]>Math.min(r[0],r[3])))throw Error('OHLC tidak valid');
    const pins=[],bands=[];let market=null;
    for(const option of options){
      if(option.startsWith('pins=')){
        if(pins.length)throw Error('Anotasi chart ganda');
        for(const pin of option.slice(5).split(',')){
          const m=/^([A-Z]):([HL])$/.exec(pin);
          if(!m||m[1].charCodeAt(0)-65>=rows.length)throw Error('Titik chart tidak valid');
          pins.push([m[1].charCodeAt(0)-65,m[2]==='H'?1:2]);
        }
      }else if(option.startsWith('range=')){
        const values=option.slice(6).split(':').map(Number);
        const min=Math.min(...rows.map(r=>r[2])),max=Math.max(...rows.map(r=>r[1]));
        if(bands.length||values.length!==2||!values.every(Number.isFinite)||values[0]>=values[1]||values[0]<min||values[1]>max)throw Error('Batas chart tidak valid');
        bands.push(values);
      }else if(option.startsWith('market=')){
        const m=/^(\d{2}):(\d{2})\/(\d+)$/.exec(option.slice(7));
        if(market||!m||+m[1]>23||+m[2]>59||![1,5,15,30,60,240].includes(+m[3])||rows.length>96)throw Error('Waktu chart tidak valid');
        market={start:+m[1]*60+(+m[2]),interval:+m[3]};
      }else throw Error('Anotasi chart tidak dikenal');
    }
    return {rows,pins,bands,market};
  }
  function chartData(text){return chartSpec(text).rows;}
  function questionBlock(text, mode, n){
    const answerBlock=/<details>\s*<summary>[^]*?<\/summary>([^]*?)<\/details>/.exec(text);
    if(!answerBlock)throw Error('Kunci '+mode+' Bab '+n+' belum lengkap');
    const promptBlock=text.slice(0,answerBlock.index),reasonBlock=answerBlock[1];
    const matches=[...promptBlock.matchAll(/^(\d+)\. (.+?) \| (.+)$/gm)];
    const answers=[...reasonBlock.matchAll(/^(\d+)\. ([^·\n]+?) · (.+)$/gm)];
    const rows=chartData(promptBlock);
    let last=0;
    const questions=matches.map((m,i)=>{
      const [,id,prompt,raw]=m, key=answers[i]?.[2].trim(), a=/^([ABC])(?:\/(\d+))?$/.exec(key||'');
      let options,answer,type='choice';
      if(raw.startsWith('#')){type='number';answer=Number(key);options=[];if(!Number.isFinite(answer))throw Error('Kunci angka Bab '+n);}
      else if(raw.startsWith('@')){type='chart';answer=key;options=rows.map((r,k)=>({key:String.fromCharCode(65+k),v:'Batang '+String.fromCharCode(65+k)+(raw==='@high'?' · High '+r[1]:raw==='@low'?' · Low '+r[2]:'')}));if(!options.some(o=>o.key===answer))throw Error('Kunci chart Bab '+n);}
      else{options=raw.split(' | ').map((v,k)=>({key:String.fromCharCode(65+k),v:v.trim()}));answer=a?.[1];if(!options.some(o=>o.key===answer))throw Error('Kunci pilihan Bab '+n);}
      if(+id!==i+1||+answers[i]?.[1]!==+id)throw Error('Urutan soal Bab '+n);
      const before=promptBlock.slice(last,m.index).replace(/^## .*$/m,'').trim();last=m.index+m[0].length;
      return {id:+id,prompt,options,answer,type,unit:type==='number'?raw.slice(1):'',reason:answers[i][3],part:Math.max(0,Number(a?.[2]||1)-1),before};
    });
    if(!questions.length||answers.length!==questions.length||mode==='quiz'&&(questions.length!==5||questions.some(q=>q.type!=='choice'||q.options.length!==3)))throw Error('Soal '+mode+' Bab '+n+' belum lengkap');
    return {questions, intro:promptBlock.slice(0,matches[0].index).trim(), rows, closing:text.slice(answerBlock.index+answerBlock[0].length).trim()};
  }
  function parse(text,n){
    const title=text.split('\n')[0].split(' · ').slice(1).join(' · ');
    const ident=text.match(/^<!-- ([a-z0-9-]+)@(\d+) -->$/m);
    const goal=text.match(/^> (.+)$/m)?.[1]||'';
    const practiceHeading=/^## (?:Ujian praktik|Praktik)(?:\s|$)/mi.exec(text),quizHeading=/^## Uji paham(?:\s|$)/mi.exec(text);
    if(!ident||!practiceHeading||!quizHeading||quizHeading.index<=practiceHeading.index)throw Error('Struktur Bab '+pad(n));
    const body=text.slice(text.indexOf('\n',text.indexOf(ident[0]))+1,practiceHeading.index).trim();
    const practiceText=text.slice(practiceHeading.index,quizHeading.index), quizText=text.slice(quizHeading.index);
    const exercise=questionBlock(practiceText,'praktik',n),quiz=questionBlock(quizText,'quiz',n);
    const chapters=(body+(exercise.closing?'\n\n'+exercise.closing:'')).trim().split(/(?=^## )/m).map(x=>x.trim()).filter(Boolean);
    const parts=chapters.map((text,i)=>({text,label:clean(text.split('\n')[0].replace(/^## /,''))||'Pengantar',i}));
    if(!title||!parts.length)throw Error('Materi Bab '+pad(n));
    quiz.questions.forEach(q=>q.part=Math.min(q.part,parts.length-1));
    goals[n-1]=goal;
    return {n,id:ident[1],revision:+ident[2],title,level:ends.findIndex(end=>n<=end),parts,practice:exercise.intro,practiceQuestions:exercise.questions,practiceRows:exercise.rows,questions:quiz.questions,closing:quiz.closing.replace(/<details>\s*<summary>Catatan untuk peninjau<\/summary>[^]*?<\/details>/gi,'').trim(),goal,lab:labs[n]};
  }
  function open(raw){
    if(!Array.isArray(raw)||raw.length!==78)throw Error('Materi belum lengkap.');
    const decode=new TextDecoder();book.length=0;
    raw.forEach((v,i)=>book.push(parse(decode.decode(Uint8Array.from(atob(v),c=>c.charCodeAt(0))),i+1)));
    if(new Set(book.map(c=>c.id)).size!==78)throw Error('Identitas materi ganda.');
    return book;
  }
  const checkPractice=(q,value)=>q.type==='number'?String(value??'').trim()!==''&&Number.isFinite(Number(String(value).replace(',','.')))&&Math.abs(Number(String(value).replace(',','.'))-q.answer)<1e-6:value===q.answer;
  const scorePractice=(c,answers)=>Math.round(c.practiceQuestions.filter(q=>checkPractice(q,answers[q.id])).length*100/c.practiceQuestions.length);
  const passed=t=>Math.max(t.best??-1,t.score??-1)>=4;
  const complete=t=>!!(t.read&&t.practiced&&t.grade>=80&&passed(t));
  function next(c,t){
    if(t.pendingReview!=null)return ['bab/'+c.n+'/'+t.pendingReview,'Ulangi bagian '+(t.pendingReview+1)];
    if(t.quizActive)return ['kuis/'+c.n,'Lanjutkan kuis'];
    if(t.redo||!t.practiced&&(t.practiceAnswers||t.draft||t.revealed||t.visual))return ['latihan/'+c.n,'Lanjutkan praktik'];
    if(!t.read)return ['bab/'+c.n,t.visited?'Lanjutkan membaca':'Mulai belajar'];
    if(!t.practiced)return ['latihan/'+c.n,'Mulai praktik'];
    if(t.score!=null&&!passed(t))return ['selesai/'+c.n,'Tinjau kuis'];
    if(!passed(t))return ['kuis/'+c.n,'Mulai kuis'];
    return ['selesai/'+c.n,'Lihat hasil bab'];
  }
  root.AmyCourse={goals,open,parse,book,levels,ends,targets,skills,subjects,references,passed,complete,next,esc,pad,inline,clean,renderText,chartData,chartSpec,checkPractice,scorePractice};
})(globalThis);
