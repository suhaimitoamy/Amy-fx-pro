(function(root){
  'use strict';
  const paths={
    back:'M20 12H4m7-7-7 7 7 7',arrow:'M4 12h16m-7-7 7 7-7 7',next:'m9 6 6 6-6 6',
    close:'m6 6 12 12M6 18 18 6',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
    more:'M12 4v.6m0 7v.6m0 7v.6',book:'M12 6Q7 2 2 5v14q5-3 10 1 5-4 10-1V5q-5-3-10 1v14M5 16q3-1 5 1m4 0q2-2 5-1',
    path:'M7 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM22 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM4.5 15.5V13q0-3 3-3h9q3 0 3-2V7.5',
    chart:'M5 4v4m0 8v5M3 8h4v8H3zM12 6v6m0 6v4m-2-10h4v6h-4zm9-10v3m0 8v5M17 5h4v8h-4z',
    bars:'M2 20v-5h4v5zm7 0V9h4v11zm7 0V3h4v17z',check:'m4 12 5 5L20 6',note:'M11 4H5Q3 4 3 6v13q0 2 2 2h13q2 0 2-2v-7M9 12 19 2l3 3-10 10-4 1Z',
    mark:'M6 21V3h12v18l-6-4Z',layers:'m2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5',
    focus:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-14 4 2.5-5.5L16 8l-2.5 5.5Z',
    list:'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
    filter:'M2 4h20l-8 9v6l-4 2v-8Z',replay:'M3 12a9 9 0 1 0 3-7L3 8m0-5v5h5m2 0v8l6-4Z',
    award:'M4 18Q0 12 4 6m16 12q4-6 0-12M6 7 12 4l6 3v6q-1 5-6 7-5-2-6-7Zm3 5 2 2 4-5',
    time:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',tip:'M9 21h6m-5-4c0-4-4-4-4-9a6 6 0 0 1 12 0c0 5-4 5-4 9Z'
  };
  const icon=(key,cls='')=>`<svg viewBox="0 0 24 24" class="ico ${cls}" aria-hidden="true"><path d="${paths[key]||paths.next}" ${key==='more'?'stroke-width="3"':''}/></svg>`;
  const {esc}=AmyCourse;
  const price=x=>x.toLocaleString('id-ID',{maximumFractionDigits:3});
  function candles(rows,labels=[],pins=[],bands=[],interactive=false){
    if(!rows.length)return '<p>Belum ada candle tertutup.</p>';
    const hi=Math.max(...rows.map(r=>r[1])),lo=Math.min(...rows.map(r=>r[2])),dx=282/rows.length;
    const y=p=>16+(hi-p)*166/(hi-lo||1),x=i=>9+dx*(i+.5),width=Math.min(36,.59*dx);
    const line=(x,y,a,b,stroke,w=1)=>`<path d="M${x} ${y}L${a} ${b}" stroke="${stroke}" stroke-width="${w}"/>`;
    return `<svg class="candle" viewBox="0 0 338 211" role="img" aria-label="Grafik candlestick. Rincian tersedia pada daftar harga.">
      ${[0,1,2,3,4].map(i=>line(6,16+i*41.5,291,16+i*41.5,'var(--lg-line)')+`<text x="335" text-anchor="end" y="${20+i*41.5}" style="font-size:10px">${price(hi-i*(hi-lo)/4)}</text>`).join('')}
      ${bands.map(([a,b])=>`<rect x="8" width="282" y="${y(Math.max(a,b))}" height="${Math.abs(y(a)-y(b))}" fill="var(--lg-accent)" opacity=".22"/>`).join('')}
      ${rows.map(([o,h,l,c],i)=>{
        const color=c>=o?'var(--lg-buy)':'var(--lg-sell)';
        return line(x(i),y(h),x(i),y(l),color,1.6)+`<rect x="${x(i)-width/2}" y="${y(Math.max(o,c))}" width="${width}" height="${Math.max(1,Math.abs(y(o)-y(c)))}" fill="${color}"/>`+
          (labels[i]?`<text x="${x(i)}" y="203" text-anchor="middle">${esc(labels[i])}</text>`:'');
      }).join('')}
      ${pins.map(([i,k])=>`<circle cx="${x(i)}" cy="${y(rows[i][k])}" r="5" fill="var(--lg-solid)" stroke="var(--lg-accent)" stroke-width="2"/>`).join('')}
      ${interactive?rows.map((r,i)=>[1,2].map(k=>{const mid=(y(r[1])+y(r[2]))/2;return `<rect data-point="${i},${k}" x="${x(i)-dx/2}" y="${k===1?0:mid}" height="${k===1?mid:190-mid}" width="${dx}" fill="transparent"/>`}).join('')).join(''):''}
    </svg>`;
  }
  function marketLabels(rows,market){
    return rows.map((_,i)=>{
      const m=(market.start+i*market.interval)%1440;
      return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
    });
  }
  function marketCandles(rows,labels,pins,bands,levels=[],window=null,zone=null,symbol="XAU/USD"){
    const high=Math.max(...rows.map(r=>r[1])),low=Math.min(...rows.map(r=>r[2]));
    const span=high-low||1,hi=high+span*.16,lo=low-span*.16;
    const left=7,right=296,top=21,bottom=225,dx=(right-left)/rows.length;
    const x=i=>left+(i+.5)*dx,y=v=>top+(hi-v)*(bottom-top)/(hi-lo),w=Math.max(2,Math.min(9,dx*.68));
    const line=(x1,y1,x2,y2,color,stroke=1,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${stroke}"${dash?' stroke-dasharray="'+dash+'"':''}/>`;
    const digits=symbol==='XAG/USD'?3:2;
    const fmt=v=>v.toLocaleString('en-US',{useGrouping:false,minimumFractionDigits:digits,maximumFractionDigits:digits});
    const ticks=[0,1,2,3,4,5].map(i=>lo+(hi-lo)*i/5);
    const tagValues=[...new Set([...levels,...(zone?[zone[1],zone[2]]:[]),...bands.flatMap(([a,b])=>[a,(a+b)/2,b])])].sort((a,b)=>b-a);
    const tagPositions=tagValues.map(v=>y(v));
    for(let i=1;i<tagPositions.length;i++)tagPositions[i]=Math.max(tagPositions[i],tagPositions[i-1]+17);
    if(tagPositions.length&&tagPositions.at(-1)>bottom-8){
      tagPositions[tagPositions.length-1]=bottom-8;
      for(let i=tagPositions.length-2;i>=0;i--)tagPositions[i]=Math.min(tagPositions[i],tagPositions[i+1]-17);
    }
    const tagY=v=>tagPositions[tagValues.indexOf(v)];
    const priceTag=(v,bg,fg)=>`${tagY(v)!==y(v)?line(right,y(v),right+3,tagY(v),bg,1):''}<rect x="${right+3}" y="${tagY(v)-8}" width="61" height="16" rx="2" fill="${bg}"/><text x="356" text-anchor="end" y="${tagY(v)+3.4}" style="font:600 10px system-ui;fill:${fg}">${fmt(v)}</text>`;
    const timeIndices=[0,Math.round((rows.length-1)/3),Math.round((rows.length-1)*2/3),rows.length-1].filter((i,j,a)=>a.indexOf(i)===j);
    return `<svg class="candle" viewBox="0 0 360 254" role="img" aria-label="Chart candlestick historis ${symbol} dengan sumbu waktu WITA dan level harga">
      <rect width="360" height="254" rx="9" fill="#0d1420"/>
      <text x="9" y="14" style="font:600 10px system-ui;fill:#dce6f3">${symbol} · historis</text>
      ${window?`<rect x="${left+dx*window[0]}" y="${top}" width="${dx*(window[1]-window[0]+1)}" height="${bottom-top}" fill="#6387ba" opacity=".16"/>`:""}
      ${timeIndices.map((i,j)=>line(x(i),top,x(i),bottom,'#253244',.65)+`<text x="${x(i)}" y="245" text-anchor="${j===0?'start':j===timeIndices.length-1?'end':'middle'}" style="font:10px system-ui;fill:#95a1b4">${labels[i]}</text>`).join('')}
      ${ticks.map(v=>line(left,y(v),right,y(v),'#253244',.65)+(tagPositions.some(q=>Math.abs(q-y(v))<12)?'':`<text x="356" y="${y(v)+3.5}" text-anchor="end" style="font:10px system-ui;fill:#95a1b4">${fmt(v)}</text>`)).join('')}
      ${bands.map(([a,b])=>`<rect x="${left}" y="${y(b)}" width="${right-left}" height="${y(a)-y(b)}" fill="#7c90b5" opacity=".06"/>`+[a,(a+b)/2,b].map((v,i)=>line(left,y(v),right,y(v),i===1?'#8192a7':'#e8bf63',i===1?.7:1.4,i===1?'3 4':'5 3')+priceTag(v,i===1?'#344459':'#e8bf63',i===1?'#dce6f3':'#182132')).join('')).join('')}
      ${levels.map(v=>line(left,y(v),right,y(v),'#56b8d5',1.2,'5 3')+priceTag(v,'#307b92','#fff')).join('')}
      ${zone?(()=>{const [i,a,b,dir]=zone,xx=left+dx*(i+1),c=dir==='bull'?'#34bca3':'#ef7975',bg=dir==='bull'?'#226b62':'#884946';return `<rect x="${xx}" y="${y(b)}" width="${right-xx}" height="${y(a)-y(b)}" fill="${c}" opacity=".20" stroke="${c}" stroke-width="1"/>`+priceTag(a,bg,'#fff')+priceTag(b,bg,'#fff');})():''}
      ${rows.map(([o,h,l,c],i)=>{const color=c>=o?'#26a69a':'#ef5350';return line(x(i),y(h),x(i),y(l),color,1.05)+`<rect x="${x(i)-w/2}" y="${y(Math.max(o,c))}" width="${w}" height="${Math.max(1,Math.abs(y(o)-y(c)))}" fill="${color}"/>`;}).join('')}
      ${pins.map(([i,k])=>{const px=x(i),py=y(rows[i][k]),dy=k===1?-7:11,anchor=px>right*.7?'end':px<left+30?'start':'middle';return `<circle cx="${px}" cy="${py}" r="2.8" stroke="#f3d88e" stroke-width="1.4" fill="#0d1420"/><text x="${px}" y="${py+dy}" text-anchor="${anchor}" style="font:600 9px system-ui;fill:#f3d88e;paint-order:stroke;stroke:#0d1420;stroke-width:2px">${k===1?'SH':'SL'}</text>`;}).join('')}
      ${line(right,top,right,bottom,'#526078',.8)}${line(left,bottom,right,bottom,'#526078',.8)}
    </svg>`;
  }
  function chart(rows,interactive=false,{pins=[],bands=[],market=null,levels=[],window=null,zone=null}={}){
    const labels=market?marketLabels(rows,market):rows.map((_,i)=>String.fromCharCode(65+i));
    const marks=pins.map(([i,k])=>`${labels[i]} · ${k===1?'high':'low'} ${price(rows[i][k])}`);
    const range=bands.map(([lo,hi])=>`Range ${price(lo)}–${price(hi)}`);
    const annotation=[...(window?[`Periode disorot ${labels[window[0]]}–${labels[window[1]]} (awal candle)`]:[]),...range,...(zone?[`Zona ${zone[3]==='bull'?'bullish':'bearish'} ${price(zone[1])}–${price(zone[2])} · tersedia setelah candle ${labels[zone[0]]} selesai`]:[]),...levels.map(v=>`Level ${price(v)}`),...marks].join(' · ');
    return `<figure class="lesson-chart"><div class="flex"><small>${market?(market.symbol||'XAU/USD')+' · '+(market.interval>=60?'H'+market.interval/60:'M'+market.interval)+' · WITA':'Chart ilustratif · OHLC'}</small><button class="icon" data-do="expand" aria-label="Perbesar chart">${icon('expand')}</button></div>${market&&!interactive?marketCandles(rows,labels,pins,bands,levels,window,zone,market.symbol):candles(rows,labels,pins,bands,interactive)}
      ${annotation?`<p class="chart-annotation"><small>${esc(annotation)}</small></p>`:''}
      <details><summary>Lihat data OHLC</summary><div class="scroll"><table><thead><tr><th>Batang</th><th>O</th><th>H</th><th>L</th><th>C</th></tr></thead><tbody>${rows.map((r,i)=>'<tr><th>'+labels[i]+'</th>'+r.map(v=>'<td>'+price(v)+'</td>').join('')+'</tr>').join('')}</tbody></table></div></details><figcaption>${market?('Candle historis tertutup, bukan harga real-time.'+(pins.length?' SH = Swing High · SL = Swing Low.':'')):'Simulasi pendidikan, bukan harga real-time.'}</figcaption></figure>`;
  }
  const sims={
    price:['Harga keluar · masuk 2.400',2395,2405,2403,.5,v=>`Harga ${price(v)} · BUY ${price(v-2400)} USD/oz · SELL ${price(2400-v)} USD/oz sebelum biaya.`],
    spread:['Spread · Bid tetap 2.400',.05,1,.25,.05,v=>`Bid 2.400 · Ask ${price(2400+v)} · spread $${price(v)}/oz.`],
    leverage:['Leverage · kontrak satu oz, nilai $2.400',50,500,100,50,v=>`1:${v} · Margin $${price(2400/v)} · P/L saat harga bergerak $1 tetap $1 (lot tetap, sebelum biaya).`],
    order:['Harga pemicu · Bid 2.400 dan Ask 2.400,25',2396,2404,2398,.25,v=>`${price(v)} · BUY: ${v===2400.25?'Market':v>2400.25?'Stop':'Limit'} · SELL: ${v===2400?'Market':v>2400?'Limit':'Stop'}.`],
    clock:['Jumlah M5 tertutup dalam M15',0,3,2,1,v=>`${v*5} menit · ${v===3?'M15 selesai':'M15 masih berjalan'}.`],
    equilibrium:['Harga dalam range 2.410–2.430',2410,2430,2422,.5,v=>`EQ 2.420 · ${price((v-2410)*5)}% · ${v===2420?'Equilibrium':v<2420?'Discount':'Premium'}.`],
    ote:['Kedalaman retracement impuls naik 2.410→2.430',0,100,61.8,.1,v=>`${price(v)}% · Harga ${price(2430-20*v/100)} · ${v>=61.8&&v<=78.6?'Di dalam pita OTE':'Di luar pita OTE'} (pita 2.414,28–2.417,64).`],
    'nested-range':['Harga: H4 2.420–2.480; M15 2.430–2.440',2430,2440,2437,.1,v=>`H4: ${price((v-2420)/60*100)}% discount · M15: ${price((v-2430)*10)}% ${v===2435?'EQ':v<2435?'discount':'premium'}.`],
    'capstone-range':['Harga: H4 2.420–2.480; M15 2.430–2.440',2430,2440,2437,.1,v=>`H4 EQ 2.450, discount · M15 EQ 2.435, ${v===2435?'EQ':v<2435?'discount':'premium'}. Dua range, satu harga.`],
    timezone:['Waktu New York (0=EDT, 1=EST)',0,1,1,1,v=>v?`EST UTC−5: 03.00 NY = 16.00 WITA (+13 jam).`:`EDT UTC−4: 03.00 NY = 15.00 WITA (+12 jam).`],
    overlap:['Tepi atas OB · bawah 2.471; FVG 2.473–2.476',2471,2477,2474,.1,v=>`OB 2.471–${price(v)} · FVG 2.473–2.476 · ${Math.min(v,2476)>2473?'Irisan 2.473–'+price(Math.min(v,2476)):'Tidak ada irisan berlebar positif'}.`],
    'atr-buffer':['ATR sebelumnya',.5,7,2,.1,v=>`30% × ATR = ${price(v*.3)}; buffer dibatasi 0,40–1,50 = ${price(Math.max(.4,Math.min(1.5,v*.3)))}.`],
    rr:['Biaya sebelum harga eksekusi · reward $4, risiko $2',0,1,.35,.05,v=>`Risiko net $${price(2+v)} · Reward net $${price(4-v)} · RR ${price((4-v)/(2+v))}R.`],
    'position-size':['Jarak stop · risiko $25; biaya $0,35/oz',.5,6,2,.1,v=>{const oz=Math.floor(25/(v+.35));return `Risiko/oz $${price(v+.35)} · Lot maksimum ${price(oz/100)} · Risiko estimasi $${price(oz*(v+.35))}.`;}],
    scaling:['Volume tambahan dalam oz · tiket A 2 oz; anggaran $20',0,3,1,1,v=>`A $12,60 + B $${price(v*4.3)} = $${price(12.6+v*4.3)} · ${12.6+v*4.3<=20?'Dalam anggaran':'Di atas anggaran'}.`],
    breakeven:['Harga exit sisa BUY 5 oz, entry 2.400',2399.8,2400.8,2400.35,.05,v=>`Gerak $${price(v-2400)}/oz · P/L bersih sisa $${price(5*(v-2400-.35))}, biaya contoh $0,35/oz.`],
    equity:['Equity setelah puncak $110',80,110,94,1,v=>`Drawdown $${price(110-v)} atau ${price((110-v)/110*100)}% dari puncak $110.`],
    compounding:['Penurunan dari modal $1.000 (%)',0,90,20,5,v=>`Sisa $${price(1000*(1-v/100))} · Kenaikan yang diperlukan untuk kembali ${price(100*v/(100-v))}%.`]
  };
  function demo(type){
    const spec=sims[type]; if(!spec)return '';
    const [title,min,max,value,step,output]=spec;
    return `<figure class="lesson-sim"><small>Simulasi interaktif · bukan data real-time</small><label>${esc(title)}<input type="range" data-sim="${esc(type)}" min="${min}" max="${max}" value="${value}" step="${step}" aria-label="${esc(title)}"></label><output aria-live="polite">${esc(simOutput(output,value))}</output></figure>`;
  }
  function simOutput(output,value){
    try{
      if(typeof output==='function'&&Number.isFinite(value))return output(value);
    }catch{}
    return 'Simulasi belum tersedia. Kamu tetap bisa melanjutkan membaca.';
  }
  function simulate(el){
    const spec=sims[el.dataset.sim], target=el.parentElement?.nextElementSibling;
    if(!target)return;
    const [,,,,,output]=spec||[];
    target.textContent=simOutput(output,Number(el.value));
  }
  // Chapter-authored directives have replaced illustrations tied to old chapter numbers.
  function illustration(){return '';}
  root.StudyVisual={icon,candles,chart,demo,illustration,simulate};
})(globalThis);
