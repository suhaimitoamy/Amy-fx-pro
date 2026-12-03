/* Amy FX Academy — Mastery ICT Lanjutan & Mapping Mandiri (Modul 37–43)
 * 100% Materi ICT Baru (0% Duplikasi dari Modul 01–36):
 * 37. Breaker Block, Mitigation Block & ICT Unicorn Model
 * 38. Balanced Price Range (BPR), Volume Imbalance (VI) & NWOG/NDOG
 * 39. SMT Divergence (XAU/USD vs XAG/USD Silver & DXY)
 * 40. Market Maker Buy & Sell Model (MMXM)
 * 41. ICT Macros (xx:50–xx:10), Weekly Profile (TGIF) & IPDA Lookback (20/40/60 Hari)
 * 42. Standard Deviation Projections (-1/-2/-2.5/-4) & Candle Range Theory (CRT / OHLC)
 * 43. Capstone: Protokol Mapping Mandiri dari Chart Kosong (Zero-Indicator)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AmyAcademyPart4 = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const LEVELS = [
    {
      id: 7,
      code: 'Fase 07',
      title: 'ICT Institusional Lanjutan & Mapping Mandiri',
      tagline: 'Materi ICT lanjutan yang melengkapi fondasi eksekusi, ditutup dengan protokol pemetaan mandiri dari chart kosong.'
    }
  ];

  const LESSONS = [
    {
      id: 'breaker-mitigation-unicorn',
      levelId: 3,
      number: 22,
      title: 'Breaker Block (BB), Mitigation Block & ICT Unicorn Model',
      subtitle: 'Panduan mendalam mekanisme terjebaknya arus order di balik Breaker Block (+BB / -BB), perbedaan struktural mutlak Breaker (ada Sweep) vs Mitigation Block (tanpa Sweep), sinergi ganda ICT Unicorn Model (irisan Breaker + FVG), 4 langkah pemetaan presisi, dan studi kasus XAU/USD NY Open.',
      readMinutes: 13,
      diagramId: 'breaker-mitigation-unicorn',
      bookFormat: true,
      diagramAfterSection: 1,
      summary: 'Kuasai Breaker Block (+BB/-BB), Mitigation Block (+MB/-MB), dan ICT Unicorn Model pada XAU/USD: mekanisme Order Block gagal berbalik kutub, 1 pembeda struktural mutlak (Sweep vs Tanpa Sweep), cara menyempitkan entry via irisan Unicorn (BB + FVG), 4 langkah pemetaan, dan studi kasus NY Open.',
      bookSections: [
        {
          number: '22.1',
          heading: 'Mekanisme Order Flow di Balik Breaker Block (+BB & -BB)',
          shortTitle: 'Mekanisme Breaker Block',
          paragraphs: [
            '**Breaker Block (`BB`)** adalah bekas **Order Block** yang gagal menahan harga sesudah terjadi *Liquidity Sweep* dan ditembus balik oleh **Displacement** (`MSS`), sehingga berbalik kutub menjadi zona pantul kuat; **Mitigation Block (`MB`)** adalah pola serupa tetapi **tanpa *Sweep***; sedangkan **ICT Unicorn Model** adalah konfluensi super-presisi saat **Breaker Block (`BB`)** beririsan tepat dengan **Fair Value Gap (`FVG`)**.',
            'Pahami logika *order flow* di balik **Bearish Breaker Block (`-BB`)**: pertama, harga didorong naik menyapu Liquidity atas (`BSL` di atas *Old High*). Pada fase ini, banyak trader ritel *breakout* membeli di atas High dan sebagian pelaku besar sempat meninggalkan order Buy pada rangkaian candle naik terakhirnya. Sesaat kemudian, harga dibanting turun keras oleh *Displacement* hingga **menutup `Body Close` mematahkan Swing Low sebelumnya (`MSS`)**. Rangkaian candle naik terakhir tepat sebelum puncak sweep itu kini terperangkap dalam kerugian—dan resmi berubah fungsi menjadi **Bearish Breaker Block (`-BB`)**.',
            'Ketika harga terkoreksi naik menyentuh kembali kotak `-BB`, pelaku besar yang sempat terjebak di posisi Buy menutup posisi mereka pada titik impas (*breakeven*, yaitu menjual), bersamaan dengan masuknya posisi Sell baru searah pembalikan! Gabungan tekanan jual itulah yang membuat harga sering terpental sangat cepat dari Breaker Block. Kualitas mitigasi ini paling tajam apabila rangkaian candle lawan sebelum sweep memiliki **body sehat dengan volume sesi aktif** (bukan candle doji tipis) dan pada **sentuhan pertama (*first mitigation*)** di tepi proksimal kotak `-BB`. *(Hal sebaliknya berlaku untuk **Bullish Breaker Block (`+BB`)** pasca-sweep `SSL`! Pada Chart Gold Mapping Cockpit, zona ini tampil otomatis sebagai `+BB` cyan dan `-BB` oranye.)*'
          ]
        },
        {
          number: '22.2',
          heading: 'Perbedaan Struktural Mutlak: Breaker Block (BB) vs Mitigation Block (MB)',
          shortTitle: 'Breaker vs Mitigation',
          paragraphs: [
            'Sekilas di chart, bentuk huruf "M" pada *Bearish Breaker* dan *Bearish Mitigation* tampak sangat mirip. Namun keduanya dipisahkan oleh **satu syarat struktural mutlak** yang menentukan seberapa kuat daya pantulnya pada `XAU/USD`:'
          ],
          table: {
            caption: 'Perbandingan Struktural: Breaker Block (BB) vs Mitigation Block (MB)',
            headers: ['Parameter Struktural', 'Breaker Block (`BB` · Prioritas Tinggi)', 'Mitigation Block (`MB` · Prioritas Standar)', 'Dampak Eksekusi di Gold'],
            rows: [
              ['**1. Syarat Sweep Liquidity**', '**WAJIB ada `Sweep`:** untuk `-BB` wajib mencetak High lebih tinggi (**`HH`** menyapu `BSL`); untuk `+BB` wajib mencetak Low lebih rendah (**`LL`** menyapu `SSL`).', '**TIDAK ada `Sweep`:** harga gagal melampaui puncak/lembah lama (mencetak **`Lower High`** untuk `-MB`, atau **`Higher Low`** untuk `+MB`).', '`Breaker` punya bahan bakar penuh dari kolam Stop Loss; `Mitigation` tidak.'],
              ['**2. Pematahan Swing Tengah**', 'Wajib ditembus balik oleh **`Displacement` (`Body Close`)** melewati Swing tengah.', 'Wajib ditembus balik oleh **`Displacement` (`Body Close`)** melewati Swing tengah.', 'Keduanya tetap menolak tusukan *wick-only* tanpa *Body Close*.'],
              ['**3. Peringkat di Hierarki PD Array**', '**Peringkat #2 (`A+`)** — sangat kuat bila berkonfluensi dengan FVG.', '**Peringkat #6 (`B+`)** — daya tolak lebih lunak dan rawan tembus jika melawan HTF.', 'Breaker bisa diandalkan di POI utama; Mitigation wajib punya FVG & searah penuh dengan `H1`/`H4`.'],
              ['**4. Rumus Urutan Bearish**', '`Swing Low` → **`Sweep High Baru (HH)`** → `Tembus Swing Low`.', '`Swing Low` → **`Gagal High Baru (LH)`** → `Tembus Swing Low`.', 'Selalu cek apakah puncak ayunan menyapu High sebelumnya atau tidak!']
            ]
          }
        },
        {
          number: '22.3',
          heading: 'ICT Unicorn Model, Konfluensi OTE & Transisi Failed Breaker',
          shortTitle: 'Unicorn, OTE & Failed BB',
          paragraphs: [
            '**ICT Unicorn Model** (Peringkat `#1 S+` dalam Hierarki PD Array) adalah setup berprobabilitas tertinggi ketika **kotak Breaker Block (`BB`) beririsan tumpang tindih (*overlap*) dengan kotak Fair Value Gap (`FVG`)** yang lahir dari dorongan *Displacement* pematah struktur yang sama.',
            'Mengapa irisan **`Unicorn` (`BB + FVG`)** menjadi favorit trader institusional di `XAU/USD`?',
            '1. **Dua Mekanisme Bekerja di Satu Harga:** Pembeli/penjual yang terjebak menutup posisi pada garis *Breaker Block* tepat di koordinat yang sama ketika algoritma menyeimbangkan celah *Imbalance (`FVG`)*—menghasilkan efek pegas penolakan yang tajam.',
            '2. **Sinergi `Unicorn + OTE (61,8%–78,6%)` untuk Presisi `R:R`:** Bila kotak Breaker agak tebal (misalnya `$5–$7`), tarik Fibonacci retracement pada kaki *Displacement* pematah struktur. Saat irisan kotak `Unicorn (BB + FVG)` jatuh tepat di dalam kantong **OTE `61,8%–78,6%`** (khususnya `70,5%`), Anda mendapatkan konfluensi 3 lapis (*Triple Confluence*) yang memangkas jarak SL dan mengangkat **`R:R`** ke **`1 : 3` hingga `1 : 4`**.',
            '3. **Membaca *Failed Breaker* (Kapan Breaker Batal & Berubah Jadi Continuation):** Apabila sebuah Bearish Breaker (`-BB`) di `M5/M15` terbentuk *melawan* tren ekspansi `H4/Daily` yang sangat kuat lalu candle menutup **`Body Close` penuh di atas tepi belakang `-BB`**, itu adalah ***Failed Breaker*** — tanda bahwa institusi menyerap seluruh tekanan jual dan siap melanjutkan reli ke atas. Jangan pernah melawan *Failed Breaker* dengan menambah posisi Sell.'
          ]
        },
        {
          number: '22.4',
          heading: 'Empat Langkah Praktis Memetakan Breaker Block & Zona Unicorn',
          shortTitle: '4 Langkah Praktis Breaker',
          paragraphs: [
            'Terapkan 4 langkah sistematis berikut untuk mengidentifikasi `Breaker Block` dan irisan `Unicorn` di `M15` atau `M5` Gold:',
            '1. **Cek Sweep di Ujung Ayunan:** Identifikasi swing ekstrem yang baru menyapu `BSL` (atau `SSL`) beserta Swing lawan tepat di sebelahnya. Jika ujung ayunan ternyata *Lower High* (atau *Higher Low*) tanpa sweep, catat sebagai **Mitigation Block** (perketat saringannya!).',
            '2. **Tunggu `Displacement` Mematahkan Swing Lawan (`MSS`):** Pastikan harga berbalik tegas dan menutup **`Body Close`** melewati Swing lawan tersebut sambil mencetak celah `FVG`.',
            '3. **Gambar Kotak Breaker & Cari Irisan `FVG` (`Unicorn`):** Tarik kotak pada rangkaian candle searah terakhir tepat sebelum puncak/dasar sweep sebagai `Breaker Block`, lalu cek apakah ada kotak `FVG` yang beririsan di dalamnya.',
            '4. **Atur Entry & Batas Invalidasi Mutlak:** Pasang limit di tepi `Breaker` atau di dalam **irisan `Unicorn`**, letakkan `SL` struktural di balik puncak/dasar sweep (+ napas spread), dan batalkan total bila **`Body Close`** menembus keluar sisi belakang kotak Breaker.'
          ]
        },
        {
          number: '22.5',
          heading: 'Studi Kasus Lengkap XAU/USD: Bearish Unicorn di Sesi NY Open',
          shortTitle: 'Studi Kasus Unicorn Gold',
          paragraphs: [
            'Perhatikan langkah demi langkah penyusunan setup **Bearish Unicorn** lengkap dengan hitungan risiko dan target bertingkat di `XAU/USD`:'
          ],
          exampleBox: {
            title: 'Eksekusi Bearish Unicorn M5 XAU/USD (NY Open · 20:35 WITA / 19:35 WIB EDT)',
            rows: [
              {
                label: 'Tahap 1 — Sweep `BSL` & Pematahan Struktur (`MSS`)',
                detail: 'Bias `H1` **Bearish** menuju `DOL PDL 2.632,00`. Harga naik cepat menyapu **`London High 2.654,50`** (mencetak High baru → syarat Sweep terpenuhi!), lalu dibanting turun dengan *Displacement* menutup **`Body Close` di bawah Swing Low `2.648,00`**.'
              },
              {
                label: 'Tahap 2 — Menandai `-BB`, `SIBI`, & Irisan Unicorn',
                detail: '• **Bearish Breaker Block (`-BB`):** Rangkaian candle bullish terakhir sebelum puncak sweep pada **`2.650,00 – 2.652,40`**.\n• **Bearish FVG (`SIBI`):** Celah hasil dorongan turun pada **`2.649,20 – 2.651,80`**.\n• **Zona ICT Unicorn (Irisan):** Rentang tumpang tindih keduanya di **`2.650,00 – 2.651,80`**.'
              },
              {
                label: 'Tahap 3 — Eksekusi, SL & Target Bertingkat',
                detail: 'Harga terkoreksi naik menyentuh **`2.650,80`** (masuk ke irisan Unicorn) dan langsung ditolak. Entry **Sell di `2.650,50`**, SL struktural di atas puncak sweep **`2.655,00`** (risiko **`$4,50`** termasuk buffer spread). **`TP1`** di `2.641,50` (`+$9,00`, **`R:R 1 : 2`**) dan **`TP2`** di `PDL 2.632,50` (`+$18,00`, **`R:R 1 : 4`**).'
              }
            ]
          }
        },
        {
          number: '22.6',
          heading: 'Jebakan Breaker/Mitigation di Gold & Checklist Batas Batal',
          paragraphs: [
            'Jebakan terbesar saat memakai Breaker di emas adalah **menyebut sembarang *support/resistance* yang tertembus sebagai Breaker Block**, padahal tidak ada *Sweep Liquidity* di puncaknya dan tidak ada *Displacement + FVG* saat berbalik arah. Selain itu, jangan pernah tetap menahan posisi apabila candle `M5`/`M15` menutup `Body Close` keluar sisi belakang kotak Breaker.'
          ],
          callout: {
            tone: 'warn',
            kicker: 'Batas Invalidasi Mutlak',
            title: 'Body Close Menembus Keluar Kotak Breaker = Setup Batal Total',
            body: 'Verifikasi 4 hal sebelum masuk di Breaker atau Unicorn:\n☐ Apakah ujung ayunan benar-benar melakukan **Sweep Liquidity (`HH`/`LL` baru)** (bukan *Mitigation Block* tanpa sweep)?\n☐ Apakah pembalikan arah menutup **`Body Close` + `Displacement` (`FVG`)** melewati Swing tengah?\n☐ Apakah terdapat **irisan Unicorn (`BB + FVG`)** di area *Discount/Premium* untuk mempersempit entry?\n☐ Jika `Body Close` menembus keluar sisi belakang kotak Breaker, siap langsung **batal tanpa kompromi**?'
          }
        }
      ],
      keyTakeaways: [
        '**Breaker Block (`BB`)** adalah bekas Order Block yang ditembus balik secara tegas oleh *Displacement* **sesudah melakukan Sweep Liquidity (`HH` untuk `-BB`, `LL` untuk `+BB`)**.',
        '**Mitigation Block (`MB`)** gagal menyapu ekstrem sebelumnya (`LH` untuk `-MB`, `HL` untuk `+MB`), sehingga daya pantulnya lebih lemah dan wajib berkonfluensi dengan `FVG` serta searah `H1`.',
        '**ICT Unicorn Model** (`Peringkat #1 S+`) adalah irisan tumpang tindih (*overlap*) antara **Breaker Block** dan **Fair Value Gap (`FVG`)** dari dorongan *Displacement* yang sama.',
        'Pasang `SL` struktural di luar puncak/dasar sweep (+ napas spread), dan batalkan setup seketika apabila **`Body Close`** menembus keluar sisi belakang kotak Breaker.'
      ],
      bridgeNext: 'Setelah menguasai empat zona entry utama ICT (`FVG`, `iFVG`, `Order Block`, dan `Breaker/Mitigation/Unicorn`), langkah berikutnya adalah memahami dua tingkat pemicu objektif yang mengonfirmasi perubahan arah harga pasca-sweep, yaitu di **Bab 23: CISD vs Market Structure Shift (MSS): Dua Tingkat Konfirmasi Pembalikan Arah**.',
      practiceCta: {
        label: 'Pantau Zona +BB / -BB Live di Chart Gold',
        description: 'Buka Chart Gold di Mapping Cockpit untuk melihat deteksi otomatis Breaker Block (+BB cyan / -BB oranye) beserta prioritasnya.',
        href: '../mapping/index.html'
      },
      conceptBlocks: [
        {
          heading: 'Breaker Block (+BB/-BB), Mitigation Block & ICT Unicorn Model',
          paragraphs: [
            'Breaker Block wajib didahului Liquidity Sweep (HH/LL baru) sebelum ditembus balik oleh Displacement melewati Swing tengah; Mitigation Block tidak memiliki sweep di ujung ayunan; dan ICT Unicorn adalah irisan tumpang tindih Breaker Block + Fair Value Gap.',
            'Unicorn menggabungkan penutupan posisi pelaku yang terjebak dengan penyeimbangan Imbalance FVG sehingga mempersempit entry dan meningkatkan R:R.'
          ]
        }
      ],
      mappingSteps: [
        'Tandai swing terakhir yang baru saja melakukan Liquidity Sweep (BSL/SSL) beserta Swing lawan tepat di sebelahnya.',
        'Tunggu dorongan Displacement tegas yang menutup Body Close menembus Swing lawan tersebut (MSS) dan mencetak FVG.',
        'Tarik kotak pada rangkaian candle lawan terakhir sebelum puncak/dasar sweep sebagai Breaker Block, lalu cari irisan FVG membentuk Zona Unicorn.',
        'Eksekusi saat retracement ke tepi Breaker atau irisan Unicorn dengan SL struktural di luar puncak/dasar sweep (+ napas spread).'
      ],
      decisionTree: [
        {
          condition: 'Harga menembus Swing dengan Displacement, tetapi puncak sebelumnya tidak menyapu High lama (melainkan Lower High).',
          action: 'Itu Mitigation Block, bukan Breaker Block. Wajib ada FVG yang bertumpuk dan searah Bias H1 — jika tidak, lewati (*skip*).'
        },
        {
          condition: 'Kotak Breaker cukup lebar ($6–$8) dan terdapat FVG yang beririsan di dalamnya.',
          action: 'Fokuskan entry pada area irisan Unicorn (overlap Breaker + FVG) agar jarak SL ringkas dan R:R minimal 1 : 2.'
        },
        {
          condition: 'Candle M5 menutup Body Close penuh menembus keluar sisi belakang kotak Breaker.',
          action: 'Setup batal — jangan menahan posisi atau menambah lot melawan struktur baru.'
        }
      ],
      validRules: [
        'Bearish Breaker wajib mengikuti urutan: Swing Low → Sweep High baru (BSL) → Displacement menembus Swing Low dengan Body Close.',
        'Bullish Breaker wajib mengikuti urutan: Swing High → Sweep Low baru (SSL) → Displacement menembus Swing High dengan Body Close.',
        'ICT Unicorn wajib memiliki overlap nyata antara kotak Breaker Block dan kotak FVG hasil dorongan Displacement.'
      ],
      invalidRules: [
        'Menyebut sembarang support/resistance tertembus sebagai Breaker tanpa Sweep dan tanpa Displacement.',
        'Menggunakan Mitigation Block tanpa FVG untuk melawan Bias H1.',
        'Menahan posisi ketika Body Close sudah menembus keluar sisi belakang kotak Breaker.'
      ],
      xauScenario: {
        context: 'NY Open (20:35 WITA / 19:35 WIB EDT), Bias H1 Bearish menuju PDL 2.632: XAU/USD menyapu London High 2.654,50 lalu menembus Swing Low 2.648,00.',
        steps: [
          'Bearish Breaker Block di 2.650,00–2.652,40 beririsan dengan Bearish FVG 2.649,20–2.651,80 → Zona Unicorn 2.650,00–2.651,80.',
          'Sell di 2.650,50, SL di 2.655,00 ($4,50), TP1 2.641,50 (1 : 2) dan TP2 PDL 2.632,50 (1 : 4).'
        ]
      },
      failedCase: {
        title: 'Kasus Gagal: Breaker Palsu di Tengah Konsolidasi Asia',
        context: 'Sesi Asia pukul 10:15 WITA (09:15 WIB), harga menembus micro-low M5 tanpa menyapu High sesi mana pun dan tanpa Displacement/FVG.',
        whyFailed: 'Tanpa sweep Liquidity, tanpa FVG (bukan Unicorn), dan berada di luar Killzone, pembukaan sesi London langsung menyapu rentang Asia dan menyentuh SL.'
      },
      goldenRules: [
        'Breaker Block = Sweep Liquidity + Pematahan Struktur Tegas. Tanpa sweep di ujung ayunan, zona tersebut adalah Mitigation Block.',
        'ICT Unicorn (irisan Breaker + FVG) menghadirkan konfluensi dua PD Array sekaligus efisiensi jarak Stop Loss.'
      ],
      quiz: [
        {
          question: 'Apa syarat struktur mutlak yang membedakan **Bearish Breaker Block (`-BB`)** dari **Bearish Mitigation Block (`-MB`)**?',
          options: [
            '**Breaker Block** wajib didahului **Sweep membentuk High baru (`HH` mengambil `BSL`)** sebelum menembus Swing Low, sedangkan **Mitigation Block** gagal membentuk High baru (*Lower High*)',
            'Breaker Block hanya muncul di timeframe Daily, sedangkan Mitigation Block hanya di M1',
            'Mitigation Block tidak memerlukan Displacement, sedangkan Breaker tidak perlu mematahkan struktur',
            'Keduanya sama persis, hanya berbeda warna kotak'
          ],
          answerIndex: 0,
          explanation: 'Perbedaan inti ICT: Breaker selalu diawali Liquidity Sweep (HH atau LL baru) sebelum ditembus balik, sedangkan Mitigation gagal mencapai swing ekstrem sebelumnya.'
        },
        {
          question: 'Dalam **ICT Unicorn Model**, dua elemen apa yang wajib tumpang tindih (*overlap*) pada rentang harga yang sama?',
          options: [
            'Indikator osilator dan Moving Average 200',
            '**Breaker Block** dan **Fair Value Gap (`FVG`)** hasil dorongan Displacement yang sama',
            'Asia High dan Weekly Open saja',
            'Dua candlestick Doji yang bersebelahan'
          ],
          answerIndex: 1,
          explanation: 'ICT Unicorn adalah irisan tumpang tindih antara kotak Breaker Block dengan kotak FVG dari dorongan Displacement yang mematahkan struktur.'
        },
        {
          question: 'Harga membentuk Bullish Breaker di `2.640–2.642` (setelah sweep SSL `2.637` dan menembus Swing High `2.645`). Saat retracement, candle `M5` menutup **`Body Close` penuh di `2.638,50`**. Apa keputusan mekanis yang benar?',
          options: [
            'Langsung Buy dua kali lipat karena harga makin murah',
            'Menunggu 5 candle lagi sambil menghapus Stop Loss',
            '**Setup Bullish Breaker batal sepenuhnya** karena `Body Close` sudah menembus keluar batas bawah Breaker — jangan entry Buy',
            'Pindah ke M1 untuk mencari alasan tetap Buy'
          ],
          answerIndex: 2,
          explanation: 'Body Close yang menembus keluar seluruh rentang Breaker Block menandakan institusi tidak lagi mempertahankan zona tersebut.'
        },
        {
          question: 'Anda menemukan Bearish **Mitigation Block** (tanpa sweep di puncak) pada `M5`, namun tidak ada `FVG` yang bertumpuk dan Bias `H1` sedang **Bullish** kuat. Tindakan terbaik?',
          options: [
            'Tetap Sell karena Mitigation Block selalu akurat 90%',
            '**Lewati (*skip*) setup** — Mitigation Block tanpa sweep, tanpa FVG, dan melawan Bias H1 memiliki probabilitas rendah',
            'Entry Sell dengan lot 2× lebih besar',
            'Menggeser garis supaya terlihat seperti Breaker Block'
          ],
          answerIndex: 1,
          explanation: 'Mitigation Block memiliki daya tolak lebih rendah daripada Breaker dan wajib didukung FVG serta searah Bias HTF.'
        },
        {
          question: 'Di mana penempatan **Stop Loss** paling logis saat mengeksekusi **Bearish Unicorn** (Breaker `2.650–2.652,40` + FVG `2.649,20–2.651,80`, puncak sweep di `2.654,50`)?',
          options: [
            'Tepat di `2.651,90` supaya jarak SL sangat tipis `$0,50`',
            '**Di atas puncak sweep** (misalnya `2.655,00` termasuk buffer spread) atau minimal di atas batas atas Breaker jika puncak terlalu jauh',
            'Tanpa SL karena Unicorn tidak mungkin gagal',
            'Di bawah harga entry saat ini'
          ],
          answerIndex: 1,
          explanation: 'Puncak sweep adalah titik invalidasi struktural. Menempatkan SL di atas puncak sweep + buffer spread melindungi posisi dari retest wick XAU/USD.'
        }
      ]
    },
    // =========================================================================
    // BAGIAN VI — BAB 31: BALANCED PRICE RANGE (BPR), VOLUME IMBALANCE & NWOG/NDOG
    // =========================================================================
    {
      id: 'bpr-nwog-ndog-imbalance',
      levelId: 5,
      number: 31,
      bookFormat: true,
      title: 'Balanced Price Range (BPR), Volume Imbalance & Gap Pembukaan (NWOG / NDOG)',
      subtitle: 'Ketidakseimbangan institusional tingkat lanjut: bagaimana irisan FVG ganda (BPR), celah body (VI), serta magnet pembukaan mingguan/harian (NWOG/NDOG) memandu reaksi presisi XAU/USD.',
      readMinutes: 14,
      diagramId: 'bpr-nwog-ndog',
      diagramAfterSection: 1,
      summary: 'Mekanisme efisiensi harga ganda di balik Balanced Price Range (BPR), perbedaan presisi Volume Imbalance (VI) vs FVG dan gap data feed broker, kalibrasi jam rollover 17:00 NY → 18:00 NY (WITA/WIB EDT & EST) untuk NWOG/NDOG, aturan batas lebar minimum $1,50, larangan mengejar gap Senin pagi saat spread melebar 5–10×, serta studi kasus XAU/USD London → NWOG.',
      bookSections: [
        {
          number: '31.1',
          heading: 'Struktur Balanced Price Range (BPR): Mengapa Irisan Dua FVG Mengalahkan Order Block di Belakangnya',
          shortTitle: 'Mekanisme BPR',
          paragraphs: [
            '**Balanced Price Range (`BPR`)** adalah zona irisan tumpang-tindih antara dua **Fair Value Gap (`SIBI` dan `BISI`)** berlawanan arah yang lahir dari pembalikan cepat berbentuk `"V"` atau `"Λ"`, **Volume Imbalance (`VI`)** adalah celah kosong di antara *body* dua candle berurutan yang tidak saling bertemu, sedangkan **NWOG (*New Week Opening Gap*)** dan **NDOG (*New Day Opening Gap*)** adalah celah harga antara penutupan sesi lama dan pembukaan minggu/hari perdagangan baru.',
            'Secara mekanis, **BPR adalah irisan tumpang-tindih (*intersection*) antara `SIBI` dan `BISI`** pada rentang tersebut. Misalkan penurunan meninggalkan `SIBI` di `2.650,00 – 2.654,00`, lalu pembalikan naik impulsif meninggalkan `BISI` di `2.651,00 – 2.655,00` — maka pita **Bullish BPR** terletak di **`2.651,00 – 2.654,00`**. Karena pita itu telah melewati **dua kali repricing algoritmik** dengan pihak terakhir (pembeli) mengambil kendali penuh, algoritma tidak perlu lagi menarik harga hingga ke dasar Order Block lama di bawah `2.650,00`. Tepi atas BPR inilah yang sering memantulkan harga lebih awal saat sesi London atau New York.',
            'Hati-hati membedakan **True BPR** dari **Choppy Mid-Range Overlapping Imbalances**: sebuah *True BPR* hanya terdiri dari **1 kaki impuls turun + 1 kaki impuls naik** ber-Displacement tegas tepat setelah *Sweep Liquidity* atau sentuhan HTF POI. Bila di tengah konsolidasi *Seek & Destroy* harga sudah bolak-balik 4–5 kali memotong pita harga yang sama, celah tumpang tindih tersebut hanyalah *chop noise* dan tidak memiliki daya pantul institusional.'
          ]
        },
        {
          number: '31.2',
          heading: 'Perbandingan Mekanis: BPR, Volume Imbalance (VI), NWOG & NDOG pada XAU/USD',
          shortTitle: 'BPR, VI, NWOG & NDOG',
          paragraphs: [
            'Selain BPR, ada tiga ketidakseimbangan lanjutan yang muncul rutin dari struktur body candlestick maupun jeda perdagangan institusional harian/mingguan emas. Tabel berikut merangkum cara membedakan keempatnya tanpa tertukar dengan noise broker:'
          ],
          table: {
            caption: 'Matriks 4 Ketidakseimbangan Lanjutan XAU/USD (Acuan NY ke WITA / WIB)',
            headers: ['Instrumen Lanjutan', 'Struktur Objektif di Grafik', 'Aturan Validasi & Jam Acuan', 'Fungsi Eksekusi Utama'],
            rows: [
              [
                '**BPR** (*Balanced Price Range*)',
                'Irisan tumpang tindih antara **BISI** dan **SIBI** dari dua kaki impulsif berlawanan',
                'Terbentuk pada pembalikan tajam `"V"`/`"Λ"` pasca-Sweep atau sentuhan POI HTF searah Bias',
                'Area retracement presisi (`tier-1`) yang kerap memantul sebelum harga menyentuh OB belakangnya'
              ],
              [
                '**VI** (*Volume Imbalance*)',
                'Celah kosong antara **Close body candle 1** dan **Open body candle 2**, sementara Wick kedua candle masih bersentuhan',
                'Hanya sah di dalam kaki **Displacement sesi aktif** (bukan loncatan feed server broker saat jam sepi)',
                'Titik *re-entry* mikro saat tren kuat atau tepi penghenti koreksi dangkal pada garis `50% VI`'
              ],
              [
                '**NWOG** (*New Week Opening Gap*)',
                'Celah antara **Close Jumat `17:00 NY`** (`Sabtu 05:00 WITA / 04:00 WIB` EDT · `06:00 WITA / 05:00 WIB` EST) dan **Open Minggu `18:00 NY`** (`Senin 06:00 WITA / 05:00 WIB` EDT · `07:00 WITA / 06:00 WIB` EST)',
                'Tandai batas kotak + **`50% CE`** setiap Senin pagi; pertahankan garis hingga **3–4 minggu** ke depan',
                'Magnet **DOL mingguan** sekaligus pijakan S/R institusional saat London & NY aktif'
              ],
              [
                '**NDOG** (*New Day Opening Gap*)',
                'Celah antara **Close harian `17:00 NY`** dan **Open harian `18:00 NY`** (jeda rollover harian Gold 1 jam)',
                'Tandai tiap pagi Selasa–Jumat (`06:00/07:00 WITA`); jika `< $1,00`, perlakukan sebagai garis tunggal',
                'Target pullback intraday sebelum ekspansi Killzone London / NY AM berikutnya'
              ]
            ]
          }
        },
        {
          number: '31.3',
          heading: 'Hukum Operasional NWOG/NDOG: Batas Lebar $1,50 & Jebakan Spread Senin Pagi',
          shortTitle: 'Hukum NWOG & NDOG',
          paragraphs: [
            'Mengapa mayoritas trader ritel gagal saat memperdagangkan NWOG? Karena mereka terjebak mitos lama *"gap pasti tutup detik itu juga"* lalu nekat menekan tombol melawan arah gap pada **Senin pukul `06:05 WITA / 05:05 WIB`**! Pada 60 menit pembukaan pasar Senin, Liquidity interbank sangat dangkal: **spread XAU/USD melebar `5–10×` dari normal** (`$1,50–$3,50`), dan sentimen akhir pekan mudah mendorong emas lari `$20–$30` searah pembukaan sebelum akhirnya kembali menguji NWOG pada hari Selasa atau Rabu.',
            'Gunakan tiga aturan operasional profesional berikut untuk memanfaatkan **NWOG** dan **NDOG** dengan aman:',
            '1. **NWOG sebagai Magnet DOL & Pijakan, BUKAN Sinyal Entry Pagi Buta:** Lewati jam pembukaan yang sepi dan lebar spread. Tunggu hingga **London atau NY AM Killzone** membentuk Sweep + MSS/CISD M5 yang jelas mengarah ke kotak NWOG, barulah jadikan NWOG sebagai target **Draw on Liquidity**.',
            '2. **Filter Ketebalan `$1,50`:** Di XAU/USD, jika jarak Close Jumat ke Open Senin kurang dari **`$1,50`** (misalnya hanya `$0,40`), cukup gambar **1 garis horizontal tunggal (*Weekly Anchor*)**. Gunakan sebagai kotak zona dengan **`50% CE`** hanya apabila lebar NWOG **`≥ $1,50 – $2,00`**.',
            '3. **Klaster Magnetik 5-Week NWOG (Jangan Hapus Terlalu Cepat):** Praktik baku trader institusional ICT adalah menyimpan hingga **5 kotak NWOG terakhir** (sekitar satu bulan perdagangan) pada grafik `H1/H4` lengkap dengan label tanggalnya. Meskipun sudah tersentuh satu kali di hari Senin, algoritma sering memperlakukan tumpukan 2 hingga 3 NWOG yang berdekatan (misalnya bertumpuk di pita `$6–$10`) sebagai **Klaster Keseimbangan Institusional (*NWOG Cluster*)** — menjadi magnet kuat saat koreksi pertengahan bulan maupun dinding pembalikan tren mingguan.'
          ]
        },
        {
          number: '31.4',
          heading: '4 Langkah Rutinitas Pemetaan BPR, VI, NWOG & NDOG di Chart Harian',
          shortTitle: '4 Langkah Pemetaan',
          paragraphs: [
            'Gabungkan keempat instrumen ketidakseimbangan ini dalam rutinitas persiapan grafik kurang dari 3 menit setiap pagi dan sebelum Killzone:',
            '1. **Senin Pagi (`06:00–07:00 WITA / 05:00–06:00 WIB`):** Tandai **NWOG** (`Close Jumat 17:00 NY → Open Minggu 18:00 NY`) lengkap dengan garis **`50% CE`** dan biarkan aktif minimal 2–4 pekan.',
            '2. **Setiap Pagi Selasa–Jumat:** Cek jeda rollover `17:00 NY → 18:00 NY` untuk menandai **NDOG** hari itu sebagai titik referensi keseimbangan intraday.',
            '3. **Pindai Pembalikan `"V"`/`"Λ"` Saat Killzone:** Begitu harga membalik cepat setelah Sweep level kunci, periksa apakah `BISI` dan `SIBI` baru beririsan membentuk **BPR**. Tandai BPR sebagai zona reaksi utama sebelum Order Block.',
            '4. **Konfirmasi Eksekusi di M5 & Kalibrasi Ask/Bid:** Saat membidik NWOG sebagai TP untuk posisi SELL, ingat untuk selalu menaikkan garis TP **`+$0,40–$0,60`** di atas `50% CE` atau batas NWOG agar harga Ask menutup order penuh.'
          ]
        },
        {
          number: '31.5',
          heading: 'Studi Kasus Lengkap XAU/USD: Bearish BPR di London Killzone Menuju Target NWOG',
          shortTitle: 'Studi Kasus BPR → NWOG',
          paragraphs: [
            'Perhatikan sinergi antara **Bearish BPR** sebagai pemicu entry M5 yang sangat cepat dengan **NWOG Senin Pagi** sebagai target **DOL** pada skenario XAU/USD berikut:'
          ],
          exampleBox: {
            title: 'Eksekusi Bearish BPR → Target NWOG (Senin · 15:20 WITA / 14:20 WIB EDT)',
            rows: [
              {
                label: '1. Pemetaan NWOG Senin Pagi (`06:00 WITA`)',
                detail: 'Close Jumat `17:00 NY` di **`2.656,00`** dan Open Senin `06:00 WITA` di **`2.660,00`** (gap naik **`$4,00 ≥ $1,50`**). Kotak **NWOG `2.656,00–2.660,00`** digambar dengan titik tengah **`50% CE = 2.658,00`**. Trader sabar tidak melakukan Sell di pukul `06:05 WITA`.'
              },
              {
                label: '2. Pembentukan Bearish BPR di London Killzone (`15:20 WITA`)',
                detail: 'Menjelang London, harga sempat mendaki menyapu puncak pagi hingga `2.671,00` (meninggalkan `BISI 2.666,00–2.669,00`), lalu dihantam gelombang jual agresif berbentuk `"Λ"` yang mencetak `Bearish MSS` dan `SIBI 2.665,00–2.668,00`. Irisan keduanya (**`2.666,00 – 2.668,00`**) mengunci **Bearish BPR**.'
              },
              {
                label: '3. Entry Sell di BPR, SL Struktural & Target Bertingkat ke NWOG',
                detail: 'Pullback naik menyentuh tepi bawah Bearish BPR dan ditolak wick atas → **Sell di `2.666,50`**, **SL di `2.670,00`** (di atas BPR + buffer spread Ask → risiko **`$3,50`**). **TP1** diarahkan ke `50% NWOG` (+`$0,50` buffer Ask) di **`2.658,50`** (**`+$8,00` = `2,29R`**); **TP2** di batas bawah NWOG di **`2.656,50`** (**`+$10,00` = `2,86R`**).'
              }
            ]
          }
        },
        {
          number: '31.6',
          heading: '3 Jebakan BPR & Opening Gaps + Checklist Verifikasi Cepat',
          shortTitle: 'Jebakan & Checklist',
          paragraphs: [
            'Pastikan tiga kesalahan klasik berikut tidak muncul dalam catatan mingguan Anda:',
            '1. **Mengejar Tutup Gap Senin Pukul `06:00–07:00 WITA`:** Spread lebar dan ketidakseimbangan pembukaan mudah menyeret akun yang nekat counter-trend di luar Killzone.',
            '2. **Salah Mengira Celah Rollover Lokal Sebagai Volume Imbalance Institusional:** Broker yang memutus server selama 5 menit kadang mencetak gap Open–Close mikro di luar sesi aktif; Volume Imbalance valid hanya saat sesi London/NY bergerak impulsif.',
            '3. **Menghapus Semua Garis NWOG Pekan Lalu:** Banyak pembalikan penting hari Rabu–Kamis di Gold memantul persis pada NWOG 1–2 minggu sebelumnya yang sudah diabaikan trader lain.'
          ],
          callout: {
            tone: 'warn',
            kicker: 'Peringatan Pembukaan Pekan & Rollover',
            title: 'Tunggu London/NY Killzone Sebelum Mengeksekusi Skenario NWOG',
            body: 'Spread saat pembukaan Senin (`05:00–07:00 WITA / 04:00–06:00 WIB`) sering melonjak 5–10× lipat dan Liquidity belum stabil. Tandai kotak **NWOG + `50% CE`** sebagai acuan **Draw on Liquidity**, lalu hanya eksekusi entry menggunakan **BPR/FVG/OB** setelah struktur M5 terkonfirmasi di Killzone aktif.'
          }
        }
      ],
      keyTakeaways: [
        '**Balanced Price Range (BPR)** adalah irisan tumpang-tindih antara **BISI** dan **SIBI** dari pembalikan cepat dua arah (`"V"`/`"Λ"`), sering menahan pullback lebih awal daripada Order Block di belakangnya.',
        '**Volume Imbalance (VI)** adalah celah antar-body *Close candle 1* ke *Open candle 2* (meski wick bersentuhan) di dalam kaki Displacement sesi aktif — bukan akibat putus feed broker.',
        '**NWOG** (`Close Jumat 17:00 NY → Open Minggu 18:00 NY`) dan **NDOG** (`17:00 → 18:00 NY` harian) dengan **`50% CE`** dipakai sebagai target **DOL** & jangkar institusional (zona penuh bila `≥ $1,50`), bukan sinyal entry langsung di jam rollover Senin pagi.',
        'Pertahankan NWOG sepanjang pekan — bahkan hingga **3–4 minggu** ke depan — karena algoritma sering memantulkan atau menarik harga kembali ke level keseimbangan tersebut.'
      ],
      bridgeNext: 'Setelah menguasai perangkat ketidakseimbangan lanjutan (`BPR`, `VI`, `NWOG/NDOG`) di dalam satu chart XAU/USD, saatnya membuka mata ke instrumen korelasi pendamping untuk membongkar manipulasi secara objektif pada **Bab 32: SMT Divergence: Membaca Jejak Manipulasi Gold vs Silver (XAG) & DXY**.',
      practiceCta: {
        label: 'Amati BPR & Level Pembukaan di Chart Gold Mapping',
        description: 'Buka Chart Gold di Cockpit Mapping untuk menandai kotak NWOG/NDOG pembukaan dan memantau reaksi BPR saat Killzone aktif.',
        href: '../mapping/index.html'
      },
      conceptBlocks: [
        {
          heading: 'BPR, Volume Imbalance & Opening Gaps (NWOG / NDOG)',
          paragraphs: [
            'BPR terbentuk ketika pembalikan tajam berbentuk V atau Λ mencetak FVG baru tepat menimpa FVG berlawanan sebelumnya; area irisan ganda ini menjadi batas pertahanan institusi prioritas tinggi.',
            'Volume Imbalance membaca celah body Close–Open saat ekspansi sesi aktif, sedangkan NWOG dan NDOG (17:00 NY → 18:00 NY) memetakan target DOL mingguan dan harian setelah struktur Killzone terkonfirmasi.'
          ]
        }
      ],
      mappingSteps: [
        'Setiap Senin pagi (06:00/07:00 WITA), tandai NWOG (Close Jumat 17:00 NY → Open Minggu 18:00 NY) beserta 50% CE (atau garis tunggal jika < $1,50) dan simpan sepanjang minggu.',
        'Setiap pagi Selasa–Jumat, tandai NDOG (17:00 NY → 18:00 NY) sebagai titik referensi keseimbangan intraday.',
        'Identifikasi Bearish/Bullish BPR setiap terjadi pembalikan tajam "V"/"Λ" yang mempertemukan BISI dan SIBI pada satu pita harga.',
        'Gunakan BPR atau VI sebagai area entry hanya saat Killzone aktif, dan arahkan target DOL ke kotak NWOG/NDOG dengan buffer spread Ask/Bid.'
      ],
      decisionTree: [
        {
          condition: 'Senin pagi pukul 06:10 WITA (05:10 WIB), Gold membuka gap naik $12 membentuk NWOG lebar.',
          action: '**Jangan Sell langsung saat pembukaan** — spread masih melebar 5–10×. Tandai NWOG + 50% CE dan tunggu Sweep + Bearish MSS M5 di London/NY Killzone.'
        },
        {
          condition: 'Di zona Discount/Premium muncul irisan BPR dan sedikit di belakangnya ada Order Block lama.',
          action: '**Pantau reaksi pada tepi BPR terlebih dahulu** — kekuatan repricing ganda BPR kerap langsung memantulkan harga tanpa menjemput OB di belakangnya.'
        },
        {
          condition: 'Jarak Close Jumat ke Open Senin hanya $0,35 (sangat sempit).',
          action: '**Gambar sebagai garis anchor tunggal** saja, tidak perlu dipecah menjadi zona kotak tebal dengan 50% CE.'
        }
      ],
      validRules: [
        'BPR wajib terbentuk dari dua kaki impulsif berlawanan arah (BISI & SIBI) yang rentangnya benar-benar saling beririsan.',
        'NWOG diukur tepat dari Close Jumat 17:00 NY ke Open Minggu 18:00 NY (WITA/WIB menyesuaikan DST) dan tetap dipertahankan minimal 1–4 minggu.'
      ],
      invalidRules: [
        'Melakukan trade counter-trend menutup NWOG pada 15 menit pertama pembukaan Senin ketika spread broker sedang melebar.',
        'Menganggap celah candle acak di sesi Asia mati sebagai Volume Imbalance institusional atau menghapus NWOG begitu tersentuh sekali.'
      ],
      xauScenario: {
        context: 'Senin London KZ (15:20 WITA / 14:20 WIB EDT): NWOG 2.656,00–2.660,00 (50% CE = 2.658,00), muncul pembalikan Λ membentuk Bearish BPR 2.666,00–2.668,00.',
        steps: [
          'Retest Bearish BPR → Sell 2.666,50, SL 2.670,00 ($3,50 risiko).',
          'TP1 di 50% NWOG terkalibrasi Ask 2.658,50 (+2,29R) dan TP2 batas bawah NWOG 2.656,50 (+2,86R).'
        ]
      },
      failedCase: {
        title: 'Kasus Gagal: FOMO Fade Gap Senin Pukul 06:05 WITA',
        context: 'Muncul NWOG naik $15 pada Senin pagi; trader langsung menekan Sell di pukul 06:05 WITA sebelum sesi London.',
        whyFailed: 'Spread pembukaan yang melebar memotong modal langsung, lalu arus pembukaan berlanjut naik $25 lagi menuju puncak sesi Asia sebelum akhirnya kembali ke NWOG dua hari kemudian.'
      },
      goldenRules: [
        'BPR menggabungkan kekuatan dua ketidakseimbangan berlawanan ke dalam kendali impuls terakhir — selalu periksa lapis BPR sebelum OB.',
        'Gap pembukaan (NWOG/NDOG) adalah magnet Liquidity untuk dieksekusi saat Killzone, bukan alasan memburu gap di jam pembukaan yang sepi.'
      ],
      quiz: [
        {
          question: 'Mengapa **Balanced Price Range (BPR)** sering memantulkan harga lebih awal sebelum retracement sempat menjangkau Order Block di belakangnya?',
          options: [
            'Karena BPR selalu berada tepat di garis pembukaan bulan',
            'Karena pita harga BPR telah mengalami **repricing dua arah (irisan BISI dan SIBI)** sehingga pihak terakhir memegang kendali penuh dan mempertahankan tepi zona itu secara agresif',
            'Karena Order Block tidak berfungsi di XAU/USD',
            'Karena spread pada BPR selalu nol'
          ],
          answerIndex: 1,
          explanation: 'Irisan ganda antara BISI dan SIBI menandakan area keseimbangan baru dengan tekanan order flow dominan mengikuti impuls pembalikan terakhir.'
        },
        {
          question: 'Harga turun cepat meninggalkan `SIBI` (`2.650,00–2.654,00`), lalu membalik tajam naik meninggalkan `BISI` (`2.651,00–2.655,00`). Di rentang harga berapa zona **Bullish BPR** terbentuk?',
          options: [
            'Seluruh `2.650,00 – 2.655,00`',
            '**`2.651,00 – 2.654,00`** (pita irisan tumpang-tindih antara batas bawah tertinggi hingga batas atas terendah)',
            'Hanya di bawah `2.650,00`',
            'Hanya di atas `2.655,00`'
          ],
          answerIndex: 1,
          explanation: 'Intersection dua rentang adalah [max(low1, low2), min(high1, high2)] yaitu 2.651,00 hingga 2.654,00.'
        },
        {
          question: 'Bagaimana ciri objektif yang membedakan **Volume Imbalance (VI)** yang valid dengan **FVG standar** serta gap noise broker?',
          options: [
            'VI adalah celah murni antar-body **Close candle 1 dan Open candle 2** (walau wick masih bersentuhan) yang terjadi di dalam kaki Displacement sesi aktif, berbeda dari FVG yang harus menyisakan jarak bebas antar-wick candle 1 dan 3',
            'VI harus memiliki jarak kosong minimal `$20` tanpa wick',
            'VI hanya boleh diukur di antara Jumat dan Senin',
            'VI dan FVG persis identik tanpa perbedaan'
          ],
          answerIndex: 0,
          explanation: 'Volume Imbalance membaca diskontinuitas harga antara penutupan body candle pertama dan pembukaan body candle kedua selama ekspansi bervolume tinggi.'
        },
        {
          question: 'Senin pagi pukul `06:10 WITA / 05:10 WIB`, Gold dibuka dengan gap naik `$12` di atas Close Jumat (`NWOG`). Apa sikap paling tepat?',
          options: [
            'Langsung menekan Sell Market di `06:10 WITA` karena seluruh gap selalu tutup sebelum jam `08:00`',
            'Menandai kotak **NWOG + garis `50% CE`** sebagai target DOL potensial, menghindari trading saat spread pembukaan melebar `5–10×`, lalu menunggu Sweep + Bearish MSS M5 di **London atau NY AM Killzone**',
            'Menghapus seluruh garis historis NWOG dari pekan lalu',
            'Menganggap gap pembukaan sebagai tanda pasar tutup'
          ],
          answerIndex: 1,
          explanation: 'NWOG berfungsi sebagai referensi mingguan dan target DOL dalam Killzone, bukan pemicu entry spekulatif pada jam pembukaan dengan Liquidity tipis.'
        },
        {
          question: 'Setelah menyentuh satu kali di hari Senin siang, apakah garis batas dan **`50% CE` NWOG** langsung dihapus dari chart?',
          options: [
            'Ya, langsung hapus agar chart bersih',
            '**Tidak** — pertahankan NWOG sepanjang pekan (bahkan 2–4 pekan ke depan) karena algoritma sering menggunakannya berulang kali sebagai titik reaksi atau target DOL',
            'Hanya dipakai di timeframe M1 saja',
            'Hapus setiap jam `12:00 WITA`'
          ],
          answerIndex: 1,
          explanation: 'NWOG bertahan sebagai referensi keseimbangan institusional multi-minggu yang kerap memengaruhi pergerakan XAU/USD hingga akhir minggu bahkan bulan.'
        }
      ]
    },

    // =========================================================================
    // BAGIAN VI — BAB 32: SMT DIVERGENCE (XAU/USD VS SILVER XAG & DXY)
    // =========================================================================
    {
      id: 'smt-divergence-gold',
      levelId: 5,
      number: 32,
      bookFormat: true,
      title: 'SMT Divergence: Membaca Jejak Manipulasi Gold vs Silver (XAG) & DXY',
      subtitle: 'Konfirmasi antar-aset (Smart Money Technique) untuk membongkar rekayasa stop-run pada satu instrumen melalui keretakan korelasi XAU/USD, XAG/USD, dan DXY pada jam Killzone.',
      readMinutes: 14,
      diagramId: 'smt-divergence-gold',
      diagramAfterSection: 1,
      summary: 'Logika ketidaksinkronan Order Flow di balik SMT Divergence (Smart Money Technique), matriks polaritas XAU vs XAG (searah) dan XAU vs DXY (terbalik) beserta konsep kekuatan relatif, konfirmasi 3 aset, 3 syarat ketat anti-noise, 4 langkah praktis di chart, serta studi kasus konfluensi ganda NY AM + 3 jebakan fatal.',
      bookSections: [
        {
          number: '32.1',
          heading: 'Mengapa SMT Divergence Terjadi: Ketidaksinkronan Order Flow Lintas Pasar',
          shortTitle: 'Mekanisme SMT Divergence',
          paragraphs: [
            '**SMT Divergence (*Smart Money Technique*)** adalah ketidaksinkronan struktur puncak atau lembah pada **waktu (*timestamp*) yang sama** antara dua instrumen berkorelasi erat (`XAU/USD` vs `XAG/USD` searah, atau `XAU/USD` vs `DXY` berlawanan) — yang membocorkan jejak manipulasi institusional (*stop-run*) di level kunci.',
            'Dalam kondisi pasar normal yang digerakkan oleh arus makro murni, instrumen dengan korelasi erat akan menembus batas puncak maupun lembah secara bersamaan. Namun ketika institusi besar ingin membangun posisi berlawanan di level kunci (`PDH/PDL`, `Asia/London High-Low`, atau `POI H1/H4`), mereka sering hanya mendorong **satu instrumen** melewati garis Liquidity untuk menyapu stop order, sementara instrumen pasangannya tertahan tepat sebelum menembus batas yang sama.',
            'Yang membuat SMT sangat berharga bagi trader Gold adalah **pembacaan kekuatan relatif**: ketika `XAU/USD` menembus ke *Lower Low* di bawah PDL sedangkan `XAG/USD` menolak ikut turun (*Higher Low*), Silver menunjukkan **penyerapan beli institusional (*relative strength*)** — menandakan penurunan Gold itu hanyalah umpan penyedot Liquidity jual (*SSL Sweep*) sebelum reli naik bersama.'
          ]
        },
        {
          number: '32.2',
          heading: 'Matriks Polaritas XAU/USD: Gold vs Silver (Searah) dan Gold vs DXY (Terbalik)',
          shortTitle: 'Polaritas XAG & DXY',
          paragraphs: [
            'Anda hanya memerlukan dua instrumen pembanding untuk memvalidasi arah Gold: **Silver (`XAG/USD`)** yang berkorelasi **positif (searah)** sesama logam mulia, dan **Indeks Dolar AS (`DXY`)** yang berkorelasi **negatif (terbalik)** karena harga emas dibanderol dalam USD:'
          ],
          table: {
            caption: 'Matriks Polaritas & Pembacaan Kekuatan Relatif SMT untuk XAU/USD',
            headers: ['Sinyal SMT untuk Gold', 'Pembanding', 'Pergerakan XAU/USD', 'Pergerakan Pembanding (Timestamp Sama)', 'Makna Order Flow Institusional'],
            rows: [
              [
                '**Bullish SMT** (Potensi Naik)',
                '**XAG/USD** (*Searah*)',
                'Mencetak **Lower Low** (*sweep* SSL/PDL)',
                'XAG **gagal turun** → cetak **Higher Low**',
                'Silver lebih kuat & menolak dijual lebih murah; sweep bawah Gold merupakan pengisian Buy'
              ],
              [
                '**Bearish SMT** (Potensi Turun)',
                '**XAG/USD** (*Searah*)',
                'Mencetak **Higher High** (*sweep* BSL/PDH)',
                'XAG **gagal naik** → cetak **Lower High**',
                'Silver lebih lemah & tertahan distribusi; sweep atas Gold merupakan pelepasan posisi Sell'
              ],
              [
                '**Bullish SMT** (Potensi Naik)',
                '**DXY** (*Terbalik*)',
                'Mencetak **Lower Low** (*sweep* SSL/PDL)',
                'DXY **gagal cetak HH** → cetak **Lower High**',
                'Penguatan Dolar gagal menembus puncak; melemahnya tekanan USD menjadi bahan bakar pantulan Gold'
              ],
              [
                '**Bearish SMT** (Potensi Turun)',
                '**DXY** (*Terbalik*)',
                'Mencetak **Higher High** (*sweep* BSL/PDH)',
                'DXY **gagal cetak LL** → cetak **Higher Low**',
                'Penurunan Dolar tertahan; potensi pantulan naik USD segera menekan Gold turun'
              ]
            ]
          }
        },
        {
          number: '32.3',
          heading: 'Filter Anti-Noise, Toleransi Time-Lag, Continuation SMT & Konflik XAG vs DXY',
          shortTitle: 'Filter, Continuation & Konflik',
          paragraphs: [
            'Salah satu penyebab terbesar frustrasi pemula saat memakai SMT adalah menganggap setiap perbedaan tinggi candle 20 sen di `M1` pukul `11:30 WITA / 10:30 WIB` sebagai sinyal balik arah. Tanpa konteks **Time & Price**, keretakan kecil antargrafik di tengah range (*Mid-Range Noise*) tidak memiliki bobot karena tidak ada kolam Stop Order di sana. Kuasai empat aturan operasional tingkat lanjut berikut:',
            '1. **Timestamp Sinkron & Toleransi *Time-Lag* `1–2 Candle` pada `M15/M5`:** Pada `H1`, kedua titik ekstrem idealnya terbentuk pada jam penutupan candle yang persis sama. Namun pada timeframe lebih rendah (`M15` atau `M5`), perbedaan *tick liquidity* antara spot Gold (`XAU/USD`), Silver (`XAG/USD`), dan indeks futures (`DXY`) kerap menyebabkan puncak/dasar sweep bergeser **`1` hingga maksimal `2 candle` (`5–15 menit`)** — kondisi ini tetap sah sebagai SMT selama terjadi di dalam **jendela sweep & Killzone yang sama** (berbeda total dengan kesalahan fatal membandingkan puncak sesi London dengan puncak sesi NY yang terpisah 5 jam!).',
            '2. **Wajib di Key Level + Killzone (`Reversal SMT`) vs `Continuation / Hidden SMT`:** *Reversal SMT* klasik hanya sah di ujung **Key Level** (`PWH/PWL`, `PDH/PDL`, `Asia/London High-Low`, atau `POI H1/H4`) di dalam Killzone London atau NY AM. Selain itu, kenali pula **Continuation SMT (SMT Lanjutan)** di tengah tren kuat: misalnya saat `H1` sedang Bullish dan harga terkoreksi ke Discount FVG, `XAU/USD` mencetak *Higher Low* sementara `XAG/USD` turun tipis mencetak *Lower Low* lokal (atau sebaliknya) — divergensi ini menandakan akumulasi lanjutan sebelum impuls searah tren kembali meledak.',
            '3. **Hierarki Prioritas Saat `XAG` vs `DXY` Berkonflik (Anomali Safe-Haven):** Apa yang harus dilakukan bila `XAU/USD` dan `XAG/USD` bergerak serempak (tidak divergen), tetapi `DXY` mencetak divergensi, atau justru sebaliknya? Gunakan aturan rezim makro:\n• **Hari Katalis Suku Bunga / Inflasi AS (`CPI, PPI, NFP, FOMC`):** **`DXY` memegang prioritas #1** karena pergerakan emas dikemudikan langsung oleh nilai Dolar & *yield* US10Y. Bila XAU & XAG sama-sama HH namun DXY gagal LL (*Higher Low*), **Bearish SMT tetap sah**.\n• **Rezim Krisis Geopolitik / *Safe-Haven*:** Saat ketegangan global mendadak membuat Dolar AS dan Emas sama-sama diburu naik secara bersamaan (korelasi negatif DXY putus sementara), **prioritaskan divergensi `XAU/USD vs XAG/USD`** (sesama logam mulia) serta struktur murni *Price Action* Gold.',
            '4. **Penguat Konteks, Bukan Tombol Klik Instan:** Sekali SMT terkonfirmasi — baik tunggal maupun ganda — jangan langsung menekan Market Order; selalu turun ke **`M5` XAU/USD** untuk menunggu **`CISD/MSS` + `PD Array`** sebagai pemicu presisi.'
          ]
        },
        {
          number: '32.4',
          heading: '4 Langkah Praktis Pengecekan SMT Dalam 30 Detik Sebelum Eksekusi',
          shortTitle: '4 Langkah Praktis SMT',
          paragraphs: [
            'Agar pemantauan tiga aset tidak membuat Anda kebingungan saat pasar bergerak cepat di sesi New York, gunakan alur ringkas ini:',
            '1. **Siapkan Layout Dual/Triple Sinkron (`H1` / `M15`):** Aktifkan sinkronisasi *Crosshair* waktu antara chart `XAU/USD`, `XAG/USD`, dan `DXY` pada timeframe yang persis sama.',
            '2. **Hanya Cek Saat Gold Menyentuh POI/Liquidity Kunci:** Abaikan seluruh grafik pembanding ketika Gold sedang melayang di tengah range; buka chart pembanding hanya begitu alert Key Level di Killzone berbunyi.',
            '3. **Verifikasi Titik Timestamp Kembar:** Taruh garis vertikal tepat di candle sweep `XAU/USD`, lalu periksa apakah `XAG/USD` atau `DXY` di garis vertikal yang sama gagal mencetak titik ekstrem sepadan.',
            '4. **Kembali Eksekusi Murni di `M5 XAU/USD`:** Setelah konfirmasi SMT tercatat sebagai penambah keyakinan konfluensi, tutup chart Silver/DXY agar fokus 100% tertuju pada CISD/MSS M5, FVG Discount/Premium, dan perhitungan SL struktural.'
          ]
        },
        {
          number: '32.5',
          heading: 'Studi Kasus Lengkap XAU/USD: Konfluensi Ganda Bullish SMT (XAG + DXY) di NY AM',
          shortTitle: 'Studi Kasus SMT Gold',
          paragraphs: [
            'Berikut gambaran lengkap bagaimana konfirmasi ganda `XAG/USD` dan `DXY` memvalidasi pembalikan Bullish besar di pembukaan NY AM Killzone:'
          ],
          exampleBox: {
            title: 'Eksekusi Bullish SMT Ganda — NY AM Killzone (20:45 WITA / 19:45 WIB EDT)',
            rows: [
              {
                label: '1. Sweep di Level Kunci Gold (`XAU/USD`)',
                detail: 'Pukul **`20:45 WITA` (`19:45 WIB`)**, `XAU/USD` menjebol ke bawah **London Low `2.638,00`** hingga menyentuh **`2.636,50`** (*Lower Low*) tepat masuk ke dalam H1 Bullish Order Block.'
              },
              {
                label: '2. Pengecekan XAG/USD & DXY pada Timestamp `20:45 WITA` Identik',
                detail: '• Pada **`XAG/USD`**: Di jam yang persis sama, Silver tertahan di atas London Low-nya membentuk **Higher Low** (`Bullish SMT #1` — Silver menolak dijual murah).\n• Pada **`DXY`**: Indeks Dolar gagal melampaui puncak London High-nya sehingga hanya mencetak **Lower High** (`Bullish SMT #2` — tenaga beli Dolar mengering).'
              },
              {
                label: '3. Konfirmasi M5 XAU/USD, SL Struktural & Target Bertingkat',
                detail: 'Kembali ke `M5` Gold, muncul **Bullish CISD + BISI** bersih di **`2.638,20 – 2.640,00`**. Masuk **Buy `2.639,00`**, SL di **`2.635,50`** (buffer `$1,00` di bawah ujung wick `2.636,50` → risiko **`$3,50`**). **TP1** internal high **`2.646,00`** (**`+$7,00` / `2,00R`**) dan **TP2** London High **`2.653,00`** (**`+$14,00` / `4,00R`**).'
              }
            ]
          }
        },
        {
          number: '32.6',
          heading: '3 Jebakan Terbesar Pengguna SMT Divergence & Checklist Cepat',
          shortTitle: 'Jebakan & Checklist SMT',
          paragraphs: [
            'Waspadai tiga kesalahan yang membuat trader menyalahkan SMT padahal pemakaiannya yang keliru:',
            '1. **Masuk Market Order Seketika Saat Melihat SMT Tanpa Menunggu CISD/MSS:** SMT menunjukkan adanya divergensi di momen sweep, tetapi jika Gold masih punya momentum ke bawah menuju level Liquidity lebih dalam, tidak menunggu CISD M5 hanya menyambung SL.',
            '2. **Memakai SMT Saat Rilis Berita CPI/NFP Detik Pertama:** Pada menit awal rilis berita besar, korelasi normal bisa terlepas beberapa detik karena spread berbeda antar-broker (`CFD Gold vs Futures DXY`). Tunggu stabilisasi pasca-News Lock.',
            '3. **Menganggap Tidak Ada SMT Berarti Setup Batal:** SMT adalah **penguat konfluensi (*booster*)**, bukan syarat mutlak seperti Liquidity Sweep dan MSS. Jika Model ICT 2022 Anda sudah grade A+ meski XAU dan XAG bergerak simetris, setup tetap sah dieksekusi.'
          ],
          callout: {
            tone: 'tip',
            kicker: 'Aturan Utama Konfirmasi 3 Aset SMT',
            title: 'Satu Pembanding Sah (XAG atau DXY) Cukup; Selalu Kunci Timing dengan M5 CISD',
            body: 'Bila `XAU/USD` dan `XAG/USD` bergerak serempak namun **`XAU/USD` vs `DXY`** memperlihatkan divergensi pada timestamp identik tepat di `PDH/PDL` saat Killzone, sinyal SMT tetap sah. Gunakan ia sebagai filter keyakinan, lalu selalu tunggu **`CISD/MSS` + `FVG/OB` di `M5`** sebelum menekan tombol order.'
          }
        }
      ],
      keyTakeaways: [
        '**SMT Divergence** (*Smart Money Technique*) mendeteksi manipulasi *stop-run* ketika satu instrumen menyapu Liquidity Pool namun pasangan korelasinya gagal menembus level sepadan pada **timestamp yang persis sama**.',
        'Polaritas tetap Gold: **`XAU/USD` vs `XAG/USD` searah** (Silver gagal ikut LL = Bullish SMT) dan **`XAU/USD` vs `DXY` terbalik** (DXY gagal cetak HH saat Gold LL = Bullish SMT).',
        'SMT wajib memenuhi **3 filter anti-noise**: timestamp & timeframe identik (`H1/M15`), tepat di **Key Level / HTF POI**, dan terjadi di dalam **Killzone**.',
        'SMT adalah penguat konteks (*booster*), bukan tombol Market Order instan — eksekusi tetap wajib menunggu **`CISD/MSS` + `PD Array` di `M5`**.'
      ],
      bridgeNext: 'Setelah mampu mengonfirmasi titik balik manipulasi lintas aset melalui SMT Divergence, Anda siap membaca siklus lengkap harga dari Accumulation hingga Distribution dalam **Bab 33: Market Maker Buy & Sell Model (MMXM): Siklus Lengkap Harga**.',
      practiceCta: {
        label: 'Pantau Arah DXY & Kompas Fundamental Gold',
        description: 'Cek kekuatan Indeks Dolar AS (DXY) dan sentimen makro Gold di modul Market Intelligence sebagai pendamping konfirmasi SMT.',
        href: '../market-intel/index.html'
      },
      conceptBlocks: [
        {
          heading: 'SMT Divergence: Divergensi Order Flow XAU vs XAG & DXY',
          paragraphs: [
            'SMT terjadi ketika pada timestamp identik di Key Level dan jam Killzone, XAU/USD menyapu Liquidity Pool sementara pasangan korelasinya gagal menembus batas sepadan — menandakan stop-run manipulasi, bukan tren fundamental serentak.',
            'XAU vs XAG berkorelasi searah dan XAU vs DXY berkorelasi terbalik; salah satu pembanding saja sudah sah sebagai konfirmasi konteks sebelum turun mencari CISD/MSS di M5.'
          ]
        }
      ],
      mappingSteps: [
        'Buka XAU/USD bersama XAG/USD (searah) dan DXY (terbalik) pada timeframe identik (H1 atau M15) dengan crosshair waktu tersinkron.',
        'Cek pembanding hanya saat XAU/USD menyapu Key Level (PWH/PWL, PDH/PDL, Asia/London H-L) atau POI HTF di dalam Killzone.',
        'Pastikan ketidaksinkronan puncak/dasar benar-benar berada pada candle timestamp yang sama persis.',
        'Kembali fokus ke M5 XAU/USD untuk menunggu konfirmasi CISD/MSS + FVG/OB sebelum mengeksekusi entry.'
      ],
      decisionTree: [
        {
          condition: 'Terlihat perbedaan tinggi candle M5 di tengah range pukul 11:30 WITA tanpa menyentuh PDH/PDL atau POI HTF.',
          action: '**Abaikan (Noise)** — SMT tanpa Key Level dan di luar Killzone tidak memiliki bobot institusional.'
        },
        {
          condition: 'XAU dan XAG sama-sama mencetak HH di atas PDH saat NY AM, namun DXY gagal LL (mencetak Higher Low) pada jam yang sama.',
          action: '**Bearish SMT tetap valid** melalui konfirmasi langsung XAU vs DXY — turun ke M5 mencari Bearish CISD/MSS.'
        },
        {
          condition: 'Muncul Bullish SMT valid di PDL, tetapi candle M5 Gold belum mencetak CISD atau FVG ke atas.',
          action: '**Tahan diri dan tunggu CISD M5** — dilarang entry buta hanya berdasarkan SMT karena sweep bisa bergeser sedikit lebih dalam.'
        }
      ],
      validRules: [
        'Titik swing pembanding antar-aset berada pada timestamp dan timeframe yang identik.',
        'SMT muncul di Key Level / HTF POI selama Killzone London atau NY AM, lalu dikonfirmasi oleh CISD/MSS di M5.'
      ],
      invalidRules: [
        'Membandingkan puncak hari Selasa di Gold dengan puncak hari Kamis di Silver lalu menamainya SMT.',
        'Menekan Buy/Sell instan begitu melihat SMT tanpa menunggu penutupan candle konfirmasi struktur M5.'
      ],
      xauScenario: {
        context: 'NY AM Killzone 20:45 WITA (19:45 WIB EDT): XAU sweep London Low 2.638,00 ke 2.636,50 (LL), sementara pada jam yang sama XAG cetak HL dan DXY cetak LH.',
        steps: [
          'Bullish SMT ganda terkonfirmasi → turun ke M5 menunggu Bullish CISD + BISI (2.638,20–2.640,00).',
          'Buy 2.639,00, SL 2.635,50 ($3,50), TP1 2.646,00 (2,00R), TP2 London High 2.653,00 (4,00R).'
        ]
      },
      failedCase: {
        title: 'Kasus Gagal: SMT M1 Saat Sesi Asia Sepi & Entry Tanpa CISD',
        context: 'Pukul 11:30 WITA di tengah range M5, trader melihat Gold sedikit lebih tinggi daripada Silver lalu langsung Sell tanpa CISD.',
        whyFailed: 'Terjadi di luar Killzone dan jauh dari Key Level; Liquidity Asia tipis dan pembukaan London langsung mendorong harga menembus SL.'
      },
      goldenRules: [
        'Polaritas baku: XAU vs XAG searah (sekuat/selemah bersama); XAU vs DXY terbalik.',
        'SMT bekerja sebagai konfirmasi penguat di Key Level + Killzone — timing entry tetap dipegang oleh CISD/MSS M5.'
      ],
      quiz: [
        {
          question: 'Secara logika kekuatan relatif institusional, apa makna ketika `XAU/USD` mencetak **Lower Low** menyapu `PDL`, sementara pada **jam candle yang persis sama** `XAG/USD` menolak turun (*Higher Low*)?',
          options: [
            'Pasar Silver sedang error server',
            'Silver menunjukkan **kekuatan relatif (*Bullish SMT*)** yang membocorkan bahwa dorongan turun Gold di bawah PDL adalah rekayasa **penyerapan Buy (*SSL Sweep*)**, bukan tren bearish serentak',
            'Gold wajib dijual lebih agresif karena paling lemah selamanya',
            'Korelasi logam mulia sudah berakhir permanen'
          ],
          answerIndex: 1,
          explanation: 'Ketidakmampuan Silver untuk ikut mencetak Lower Low menandakan penolakan jual institusional, sehingga sweep pada Gold berpeluang besar berbalik naik.'
        },
        {
          question: 'Manakah kondisi yang mengonfirmasi **Bearish SMT Divergence** antara `XAU/USD` dan **`DXY`**?',
          options: [
            '`XAU/USD` mencetak **Higher High** menyapu `PDH`, sementara pada timestamp sama `DXY` **gagal mencetak Lower Low (membentuk Higher Low)**',
            '`XAU/USD` turun dan `DXY` juga turun bersamaan',
            '`XAU/USD` sideways di sesi Asia sementara `DXY` membentuk Doji',
            '`XAU/USD` mencetak Lower Low dan `DXY` mencetak Higher High'
          ],
          answerIndex: 0,
          explanation: 'Karena korelasi XAU dan DXY terbalik, kegagalan DXY mencetak LL saat Gold mencetak HH menandakan pelemahan USD tertahan dan Gold berisiko turun.'
        },
        {
          question: 'Saat pembukaan NY AM, `XAU/USD` dan `XAG/USD` sama-sama menembus `PDH`, namun **`DXY`** justru mencetak *Higher Low* pada timestamp yang sama. Bagaimana status SMT-nya?',
          options: [
            'Batal total karena XAU dan XAG wajib tidak serempak',
            '**Tetap VALID sebagai Bearish SMT** karena konfirmasi terhadap **DXY** langsung merefleksikan kekuatan USD yang menjadi denominasi XAU/USD',
            'Berubah menjadi sinyal Buy paksa',
            'Harus menunggu konfirmasi GBP/JPY dulu'
          ],
          answerIndex: 1,
          explanation: 'Salah satu instrumen korelasi valid (XAG atau DXY) sudah cukup mengonfirmasi SMT pada Key Level saat Killzone, terlebih DXY adalah jangkar makro utama Gold.'
        },
        {
          question: 'Anda melihat **Bullish SMT** valid antara Gold dan Silver tepat di `PDL` pukul `20:45 WITA / 19:45 WIB`. Langkah eksekusi paling disiplin adalah...',
          options: [
            'Langsung menekan Market Buy detik itu juga tanpa melihat penutupan M5',
            'Turun ke **`M5` XAU/USD** dan menunggu konfirmasi **`CISD`/`MSS` + `PD Array`** (`FVG/OB`) sebelum memasang order dan SL struktural',
            'Langsung Sell karena Gold baru mencetak Lower Low',
            'Membuka posisi Buy di `XAG` dan Sell di `XAU` bersamaan tanpa SL'
          ],
          answerIndex: 1,
          explanation: 'SMT adalah konfirmasi konteks (filter), bukan pemicu entry instan; Anda tetap perlu CISD/MSS M5 untuk memastikan kendali sudah berpindah.'
        },
        {
          question: 'Mengapa membandingkan Swing High Gold pukul `15:00 WITA` dengan Swing High Silver pukul `18:00 WITA` dinyatakan tidak valid sebagai SMT Divergence?',
          options: [
            'Karena pukul `18:00 WITA` bursa London belum buka',
            'Karena SMT mengukur keretakan aliran order pada **timestamp (jam candle) yang sama persis**; membandingkan dua waktu berbeda merusak validitas korelasinya',
            'Karena Silver tidak punya sesi perdagangan siang',
            'Karena timeframe H1 tidak boleh dipakai untuk SMT'
          ],
          answerIndex: 1,
          explanation: 'SMT hanya sah jika kedua titik ekstrem dibanding pada waktu dan timeframe yang identik tepat di Key Level dan jam Killzone.'
        }
      ]
    },

    // =========================================================================
    // BAGIAN VI — BAB 33: MARKET MAKER BUY & SELL MODEL (MMXM)
    // =========================================================================
    {
      id: 'mmxm-market-maker-model',
      levelId: 5,
      number: 33,
      bookFormat: true,
      title: 'Market Maker Buy & Sell Model (MMXM): Peta Besar Perjalanan Harga',
      subtitle: 'Siklus lengkap institusional dari pembentukan Original Consolidation, Smart Money Reversal di POI HTF, hingga Low Resistance Liquidity Run menuju Terminus.',
      readMinutes: 14,
      diagramId: 'mmxm-market-maker-model',
      diagramAfterSection: 1,
      summary: 'Logika inventory Market Maker di balik siklus MMBM dan MMSM, 4 tahap kronologis beserta perbedaan Tahap 1 SMR vs Tahap 2 Re-Accumulation/Redistribution, prinsip Side of the Curve (LRLR vs HRLR), skala fraktal MMXM (M15 harian vs H4 mingguan), 4 langkah pemetaan, serta studi kasus utuh MMBM Asia OC → Terminus.',
      bookSections: [
        {
          number: '33.1',
          heading: 'Mengapa FVG Bagus Tetap Jebol? Memahami Siklus Inventory MMBM & MMSM',
          shortTitle: 'Siklus MMBM & MMSM',
          paragraphs: [
            '**Market Maker Buy & Sell Model (`MMXM`)** adalah peta besar kurva siklus dua sisi tempat institusi mengumpulkan dan melepaskan likuiditas: **Market Maker Buy Model (`MMBM`, kurva `"V"`)** untuk siklus akumulasi beli, dan **Market Maker Sell Model (`MMSM`, kurva `"Λ"`)** untuk siklus distribusi jual — mulai dari *Original Consolidation (`OC`)* menuju titik balik *Smart Money Reversal (`SMR`)* hingga target akhir *Terminus*.',
            'Banyak trader bingung ketika mereka menemukan sebuah Bearish SIBI yang tampak sangat rapi di M15, tetapi harga justru menembusnya ke atas seolah tidak ada halangan sama sekali. Penyebabnya sederhana: mereka menilai sebuah PD Array secara terpisah tanpa membaca **posisi harga di dalam siklus besar Market Maker**.',
            'Karena institusi besar tidak bisa melepaskan seluruh Liquidity kontrak XAU/USD di satu titik rata tanpa memicu slippage ekstrem, kurva MMXM selalu berawal dari konsolidasi awal (**Original Consolidation / `OC`**), bergerak ke satu sisi (*Left Side of the Curve*) untuk merekayasa jajaran stop order menuju **HTF PD Array**, berbalik di titik ekstrem (**Smart Money Reversal / `SMR`**), lalu melesat kembali ke sisi kanan (*Right Side of the Curve*) untuk menyapu batas seberang OC sebagai tujuan akhir (**Terminus**).'
          ]
        },
        {
          number: '33.2',
          heading: '4 Tahap Kronologis MMBM & MMSM Beserta Zona Entry Tahap 1 vs Tahap 2',
          shortTitle: '4 Tahap Resmi MMXM',
          paragraphs: [
            'Kenali keempat tahap kronologis berikut agar Anda selalu tahu apakah pasar sedang membangun bahan bakar di sisi kiri atau sedang dalam perjalanan ekspansi cepat menuju Terminus di sisi kanan:'
          ],
          table: {
            caption: '4 Tahap Kronologis Market Maker Model (MMBM & MMSM XAU/USD)',
            headers: ['Tahap Siklus', 'Pada MMBM (Kurva Beli "V")', 'Pada MMSM (Kurva Jual "Λ")', 'Peran Eksekusi Trader'],
            rows: [
              [
                '**1. Original Consolidation (OC)**',
                'Rentang konsolidasi awal (sering Asia Range `M15` atau rentang Senin `H1`) sebelum harga turun keluar',
                'Rentang konsolidasi awal sebelum harga naik keluar',
                'Tandai batas seberang OC sebagai **Target Akhir (Terminus)**'
              ],
              [
                '**2. Sisi Kiri Kurva** (*Engineering*)',
                'Turun bertahap menuju `HTF POI` sambil membangun deretan **Lower High / Swing High (BSL)** rapi',
                'Naik bertahap menuju `HTF POI` sambil membangun deretan **Higher Low / Swing Low (SSL)** rapi',
                'Tandai tiap swing sisi kiri sebagai target bertingkat (TP1/TP2) pada perjalanan pulang'
              ],
              [
                '**3. Smart Money Reversal (SMR)**',
                'Menyentuh **HTF PD Array** (`PDL` / `H1`–`H4` OB/FVG) → Sweep + (opsional SMT) + `MSS` Bullish',
                'Menyentuh **HTF PD Array** (`PDH` / `H1`–`H4` OB/FVG) → Sweep + (opsional SMT) + `MSS` Bearish',
                '**Zona Entry Tahap 1:** titik awal sisi kanan dengan potensi R:R tertinggi (`1 : 3+`)'
              ],
              [
                '**4. Sisi Kanan Kurva** (*Re-Acc/Redist → Terminus*)',
                'Naik cepat melalui `1–2×` jeda **Re-Accumulation** menembus deretan BSL sisi kiri hingga menyapu atas OC',
                'Turun cepat melalui `1–2×` jeda **Redistribution** menembus deretan SSL sisi kiri hingga menyapu bawah OC',
                '**Zona Entry Tahap 2:** pullback ke jeda Re-Acc/Redist; **berhenti total** setelah OC tersapu'
              ]
            ]
          }
        },
        {
          number: '33.3',
          heading: 'Hukum Side of the Curve, LRLR vs HRLR & Skala Fraktal (M15 vs H4)',
          shortTitle: 'Side of the Curve & LRLR',
          paragraphs: [
            'Begitu tahap **SMR** terkonfirmasi melalui penutupan `CISD`/`MSS` pada M5/M15, perilaku pasar terhadap PD Array langsung berubah drastis berdasarkan hukum **Side of the Curve**:',
            '1. **Buy-Side of the Curve (Sisi Kanan MMBM):** Seluruh **Bullish PD Array baru** (`BISI`, Bullish OB, Bullish Breaker) dihormati sebagai pijakan dorong, sedangkan **Bearish PD Array bekas sisi kiri kurva ditembus tanpa perlawanan berarti**. Pergerakan cepat melewati deretan Liquidity sisi kiri yang sudah direkayasa disebut **Low Resistance Liquidity Run (`LRLR`)** — kontras dengan **High Resistance Liquidity Run (`HRLR`)** di sisi kiri yang geraknya tersendat dan penuh retracement.',
            '2. **Sell-Side of the Curve (Sisi Kanan MMSM):** Berlaku simetris — Bearish PD Array sisi kanan menjadi pijakan jatuh menuju Terminus bawah, sedangkan Bullish PD Array bekas sisi kiri jebol cepat.',
            '3. **Sifat Fraktal & *Nested MMXM* (`M5` di dalam `H1`):** MMXM bekerja identik secara bersarang (*nested*) pada dua skala sekaligus: skala intraday **`M15/M5`** (Asia OC → London SMR → NY Terminus) sering bersarang persis di dalam satu jeda **Re-Accumulation** milik `MMBM` besar skala **`H1/H4`** (konsolidasi Senin → Rabu SMR → Kamis/Jumat Terminus). Memahami sifat bersarang ini memungkinkan trader intraday memanen `1 : 3R` hanya dari satu jeda koreksi mingguan tanpa harus menangkap ujung terbawah mingguan.',
            '4. **Mengenali *Failed MMXM Curve* (Kapan SMR Gagal & Tren HTF Berlanjut):** Tidak setiap sentuhan POI HTF melahirkan SMR yang sukses. Kandidat SMR dinyatakan **gagal (*Failed MMXM*)** apabila **(a)** pasca-sweep harga gagal menutup `Body Close` mematahkan Swing internal pertama (`tidak ada CISD/MSS`), atau **(b)** segera muncul *opposing Displacement* yang menembus ujung ekstrem SMR searah tren HTF dominan. Begitu ujung SMR ditembus balik, batalkan proyeksi pulang ke OC lama karena institusi memilih melanjutkan fase ekspansi HTF (*Expansion Continuation*).'
          ]
        },
        {
          number: '33.4',
          heading: '4 Langkah Praktis Memetakan dan Mengeksekusi MMXM Tanpa Mengotori Chart',
          shortTitle: '4 Langkah Praktis MMXM',
          paragraphs: [
            'Jalankan 4 langkah terstruktur berikut agar kurva MMXM langsung terbaca jernih di chart XAU/USD Anda:',
            '1. **Tandai Original Consolidation (OC) Terakhir:** Gambar batas atas dan batas bawah konsolidasi rapi di `M15` (misalnya Asia Range) atau `H1`. Ujung seberang OC merupakan kandidat **Terminus**.',
            '2. **Biarkan Sisi Kiri Menuju HTF POI & Catat Tangga Liquidity:** Pantau harga bergerak menuju `PDH/PDL` atau `H1/H4 OB-FVG` sambil memberi tanda pada deretan Swing High/Low bersih yang ditinggalkan di sisi kiri.',
            '3. **Eksekusi Hanya Setelah SMR Terkonfirmasi di HTF POI:** Jangan menebak SMR di ruang kosong. Tunggu sentuhan HTF PD Array + Sweep + `Displacement` + `CISD/MSS` (+ SMT XAG/DXY bila muncul).',
            '4. **Pilih Entry Tahap 1 (SMR) atau Tahap 2 (*Re-Accumulation/Redistribution*) & Berhenti di Terminus:** Jika tertinggal di SMR, tunggu jeda retracement pertama di sisi kanan; arahkan target akhir ke **Terminus OC**, lalu tutup agenda entry searah begitu Terminus tersapu.'
          ]
        },
        {
          number: '33.5',
          heading: 'Studi Kasus Lengkap XAU/USD: Siklus MMBM Utuh (Asia OC → PDL SMR → Terminus LRLR)',
          shortTitle: 'Studi Kasus MMBM Gold',
          paragraphs: [
            'Simak bagaimana seluruh empat tahap **Market Maker Buy Model** terbentang presisi pada grafik `M15/M5` XAU/USD dari sesi Asia hingga New York:'
          ],
          exampleBox: {
            title: 'Peta Kurva MMBM M15 XAU/USD — Selasa Sesi London ke NY AM (WITA / WIB)',
            rows: [
              {
                label: 'Tahap 1 & 2 — Original Consolidation Asia & Engineering Sisi Kiri',
                detail: 'Konsolidasi Asia (**OC**) bergerak rapi di **`2.658,00 – 2.662,00`** (batas atas `2.662,00` ditandai sebagai **Terminus**). Pukul **`14:15 WITA` (`13:15 WIB`)**, emas meluncur turun di sisi kiri sambil mencetak dua *Swing High (BSL)* bersih di **`2.657,00`** dan **`2.651,00`** menuju pertemuan **PDL + H1 Bullish OB di `2.642,00`**.'
              },
              {
                label: 'Tahap 3 — Smart Money Reversal (SMR) & Transisi Sisi Kurva',
                detail: 'Pada **`2.641,50`**, harga menyapu PDL sejauh `$0,50` tepat masuk ke H1 Bullish OB (terkonfirmasi *Bullish SMT* terhadap XAG/USD), lalu berbalik naik tegas mencetak **Bullish MSS M5/M15** serta **BISI segar di `2.645,00 – 2.647,00`**. Pasar resmi masuk ke **Buy-Side of the Curve** (`LRLR`).'
              },
              {
                label: 'Tahap 4 — Entry Tahap 1 & Tahap 2 Hingga Menyapu Terminus OC',
                detail: '**Entry Tahap 1:** Buy **`2.646,00`** di BISI pasca-SMR (atau **Entry Tahap 2** di kotak *Re-Accumulation* `2.650,00`), **SL `2.640,50`** (buffer `$1,00` di bawah `2.641,50` → risiko **`$5,50`**). Sesuai hukum Side of the Curve, Bearish FVG bekas sisi kiri langsung ditembus mulus oleh **LRLR** — menghantam **TP1 Swing High sisi kiri `2.657,00`** (**`+$11,00` / `2,00R`**) dan **TP2 Terminus puncak OC `2.662,50`** (**`+$16,50` / `3,00R`**), lalu reli berakhir tepat setelah Terminus tersapu.'
              }
            ]
          }
        },
        {
          number: '33.6',
          heading: '3 Jebakan Terbesar MMXM & Checklist Konfirmasi Sisi Kurva',
          shortTitle: 'Jebakan & Checklist MMXM',
          paragraphs: [
            'Kenali tiga kesalahan paling mahal saat menerapkan kerangka MMXM di pasar langsung:',
            '1. **Menjual di Bearish FVG Bekas Sisi Kiri Setelah SMR Valid (*Melawan LRLR*):** Begitu sisi kanan MMBM dimulai, FVG turun sisi kiri berfungsi sebagai sasaran tembus bukan penghalang — menjual di sana hanya menyuplai Liquidity bagi pembeli institusi.',
            '2. **Mengejar Entry Searah Di Luar Terminus (*Tahap 3 Trap*):** Membeli di atas puncak Original Consolidation setelah siklus MMBM usai berarti membeli tepat di saat Market Maker menutup seluruh muatan long-nya.',
            '3. **Menyebut Setiap Pantulan Kecil Sebagai SMR:** Tanpa menyentuh **HTF PD Array / Key Liquidity** diujung sisi kiri, pantulan LTF hanya koreksi tengah kurva (*HRLR*), bukan Smart Money Reversal.'
          ],
          callout: {
            tone: 'warn',
            kicker: 'Pagar Disiplin Side of the Curve',
            title: 'Jangan Pernah Melawan LRLR dan Berhenti Seketika Saat Terminus Tersapu',
            body: 'Begitu **SMR di HTF POI** terkonfirmasi `CISD/MSS`, abaikan seluruh PD Array berlawanan bekas sisi kiri kurva karena mereka menjadi sasaran tembus **LRLR**. Ambil peluang hanya di **Tahap 1 (`SMR`)** atau **Tahap 2 (*Re-Accumulation/Redistribution*)**, lalu kunci seluruh profit begitu batas **Original Consolidation (`Terminus`)** tersapu.'
          }
        }
      ],
      keyTakeaways: [
        '**MMXM (`MMBM`/`MMSM`)** memetakan siklus lengkap institusional dalam 4 tahap: **Original Consolidation (OC)** → **Engineering Sisi Kiri** → **Smart Money Reversal (SMR di HTF POI)** → **Re-Accumulation/Redistribution & LRLR menyapu Terminus**.',
        'Hukum **Side of the Curve**: pada sisi kanan **MMBM**, seluruh Bullish PD Array baru dihormati sedangkan Bearish PD Array bekas sisi kiri ditembus cepat (**Low Resistance Liquidity Run / LRLR**).',
        'Dua titik masuk sah hanyalah **Tahap 1 (`SMR`)** dan **Tahap 2 (*Re-Accumulation/Redistribution*)**; dilarang keras mengejar posisi searah setelah **Terminus (`OC`)** tersapu.',
        'Tanpa pijakan **HTF PD Array / Key Level**, pembalikan mikro LTF bukanlah Smart Money Reversal yang valid.'
      ],
      bridgeNext: 'Setelah menguasai siklus MMXM pada skala intraday dan multi-hari, langkah selanjutnya adalah memetakan irama 5 hari perdagangan Senin hingga Jumat serta jendela batas Liquidity historis jangka menengah di **Bab 34: Weekly Profile (Classic Expansion, Midweek Reversal, TGIF) & IPDA 20/40/60**.',
      practiceCta: {
        label: 'Lacak Kurva MMBM/MMSM Bar-by-Bar di Candle Replay',
        description: 'Gunakan Candle Replay M15/H1 XAU/USD untuk melatih mata mengenali Original Consolidation, SMR, Re-Accumulation, dan Terminus secara langsung.',
        href: 'trading-practice/candle-replay.html'
      },
      conceptBlocks: [
        {
          heading: 'Market Maker Buy & Sell Model (MMXM): Inventory, Side of Curve & Terminus',
          paragraphs: [
            'MMXM menghubungkan Original Consolidation (target Terminus) → Engineering Liquidity Pool bertingkat sisi kiri → Smart Money Reversal di HTF POI → LRLR melintasi sisi kanan melalui 1–2 jeda Re-Accumulation/Redistribution.',
            'Hukum Side of the Curve menjelaskan mengapa PD Array lawan bekas sisi kiri ditembus cepat pada sisi kanan dan mengapa entry baru wajib dihentikan begitu Terminus tersapu.'
          ]
        }
      ],
      mappingSteps: [
        'Tandai Original Consolidation (OC) terakhir pada M15/H1 — ujung seberangnya menjadi kandidat Terminus.',
        'Amati sisi kiri kurva yang membentuk jajaran Swing High/Low menuju HTF PD Array (PDH/PDL, H1/H4 OB-FVG).',
        'Tunggu Smart Money Reversal (Sweep + Displacement + CISD/MSS + opsional SMT) tepat di HTF PD Array.',
        'Eksekusi hanya di Tahap 1 (SMR) atau Tahap 2 (Re-Accumulation/Redistribution), abaikan PD Array lawan bekas sisi kiri (LRLR), dan hentikan entry searah saat Terminus tersapu.'
      ],
      decisionTree: [
        {
          condition: 'Tertinggal entry di titik dasar Smart Money Reversal (Tahap 1) pada MMBM.',
          action: '**Tunggu jeda Re-Accumulation (Tahap 2)** — pullback pertama ke Bullish FVG/OB baru di sisi kanan kurva sebelum Terminus.'
        },
        {
          condition: 'Di tengah Buy-Side of the Curve muncul Bearish FVG bekas sisi kiri yang tersentuh harga.',
          action: '**Jangan digunakan untuk Sell** — sesuai hukum Side of the Curve, Bearish FVG sisi kiri cenderung ditembus cepat oleh LRLR.'
        },
        {
          condition: 'Harga baru saja menyapu penuh batas atas Original Consolidation (Terminus).',
          action: '**Siklus MMBM selesai** — tutup mayoritas profit dan dilarang mengejar Buy lanjutan di atas Terminus.'
        }
      ],
      validRules: [
        'SMR wajib terbentuk di atas HTF PD Array atau Key Liquidity Pool nyata (PDH/PDL, H1/H4 OB/FVG), bukan di tengah range kosong.',
        'Entry hanya pada Tahap 1 (SMR) atau Tahap 2 (Re-Accumulation/Redistribution) menuju target akhir batas seberang Original Consolidation (Terminus).'
      ],
      invalidRules: [
        'Melawan arus LRLR dengan menjual pada Bearish FVG bekas sisi kiri setelah MMBM mengonfirmasi SMR Bullish.',
        'Membuka posisi Buy baru setelah batas atas Original Consolidation (Terminus) sudah tersapu tuntas.'
      ],
      xauScenario: {
        context: 'MMBM M15 XAU/USD (Selasa 14:15 WITA / 13:15 WIB): Asia OC 2.658–2.662 (Terminus 2.662), turun ke PDL + H1 OB 2.642, SMR di 2.641,50.',
        steps: [
          'Buy Tahap 1 di BISI pasca-SMR 2.646,00 (atau Tahap 2 Re-Accumulation 2.650,00), SL 2.640,50 ($5,50).',
          'LRLR menembus Bearish FVG sisi kiri menuju TP1 Swing High 2.657,00 (2,00R) dan TP2 Terminus OC 2.662,50 (3,00R).'
        ]
      },
      failedCase: {
        title: 'Kasus Gagal: Melawan LRLR Sisi Kiri & Mengejar Di Atas Terminus',
        context: 'Trader menjual pada Bearish FVG sisi kiri saat MMBM baru bangkit, lalu setelah harga menembus puncak OC 2.662,50 baru sadar dan malah ikut Buy di pucuk.',
        whyFailed: 'Tidak membaca Side of the Curve membuat kedua posisi menjadi korban Liquidity institusi baik saat fase LRLR maupun saat siklus selesai di Terminus.'
      },
      goldenRules: [
        'Tentukan Sisi Kurva (Buy-Side vs Sell-Side) terlebih dahulu sebelum memilih PD Array mana yang dihormati dan mana yang akan ditembus LRLR.',
        'Hanya ada dua jendela entry sah dalam satu MMXM: Tahap 1 (SMR) dan Tahap 2 (Re-Accumulation/Redistribution) — di luar Terminus, siklus berakhir.'
      ],
      quiz: [
        {
          question: 'Dalam siklus **Market Maker Buy Model (MMBM)**, apa peran ganda **Original Consolidation (OC)** di awal dan akhir siklus?',
          options: [
            'Sebagai area pemasangan Stop Loss wajib untuk semua transaksi',
            'Sebagai **titik asal pelepasan sisi kiri sekaligus Target Akhir (Terminus)** tempat kurva Buy-Side menyelesaikan pengirimannya',
            'Sebagai zona mati yang tidak boleh disentuh sampai akhir tahun',
            'Sebagai penanda waktu pembukaan sesi Asia saja'
          ],
          answerIndex: 1,
          explanation: 'OC menampung Liquidity Pool awal yang menjadi tujuan akhir (Terminus) begitu Market Maker menyelesaikan SMR dan mengangkat harga di sisi kanan.'
        },
        {
          question: 'Mengapa pada fase **Buy-Side of the Curve** (setelah Bullish SMR valid), Bearish FVG bekas sisi kiri kurva hampir selalu tertembus cepat tanpa memantulkan harga jauh ke bawah?',
          options: [
            'Karena Bearish FVG tidak berlaku pada emas',
            'Karena memasuki fase **Low Resistance Liquidity Run (LRLR)** searah kendali Market Maker menuju Terminus — PD Array lawan sisi kiri justru berfungsi sebagai Liquidity Pool bertingkat yang disapu',
            'Karena spread mengecil menjadi nol',
            'Karena semua trader langsung menutup MT5'
          ],
          answerIndex: 1,
          explanation: 'Hukum Side of the Curve menetapkan bahwa setelah SMR, arus institusional bergerak cepat (LRLR) melewati deretan swing dan FVG lama di sisi kiri.'
        },
        {
          question: 'Anda melewatkan entry dasar **Smart Money Reversal (SMR)** pada sebuah MMBM. Di mana letak peluang entry sah **Tahap 2** sebelum harga mencapai Terminus?',
          options: [
            'Mengejar Buy tepat setelah puncak Original Consolidation ditembus jauh',
            'Menunggu fase **Re-Accumulation** (jeda retracement pertama di sisi kanan kurva ke Bullish FVG/OB baru dengan risiko terukur)',
            'Langsung Sell melawan SMR tanpa konfirmasi',
            'Masuk acak saat spread rollover subuh'
          ],
          answerIndex: 1,
          explanation: 'Tahap 2 (Re-Accumulation pada MMBM atau Redistribution pada MMSM) memberi titik masuk lanjutan yang aman sebelum Terminus tercapai.'
        },
        {
          question: 'Mengapa sebuah pembalikan M5 di tengah ruang kosong (tidak menyentuh `HTF PD Array` maupun `PDH/PDL`) tidak boleh langsung dilabeli **Smart Money Reversal (SMR)**?',
          options: [
            'Karena SMR wajib berpijak pada **HTF PD Array atau Liquidity Pool kunci** (`H1/H4 OB/FVG` atau `PDH/PDL`) sebagai titik pengisian institusional',
            'Karena SMR hanya ada pada hari Jumat',
            'Karena M5 bukan bagian dari MMXM',
            'Karena SMR butuh minimal 50 candle M15'
          ],
          answerIndex: 0,
          explanation: 'Tanpa pijakan HTF PD Array atau level Liquidity besar, pantulan kecil di LTF hanyalah retracement internal sementara (HRLR).'
        },
        {
          question: 'Kapan siklus **Market Maker Sell Model (MMSM)** resmi dianggap selesai (*cycle complete*) sehingga Anda harus menghentikan seluruh niat membuka posisi Sell baru?',
          options: [
            'Begitu candle merah pertama muncul di SMR',
            'Setelah harga **jatuh menembus dan menyapu batas bawah Original Consolidation (Terminus)**',
            'Setelah jeda Redistribution pertama baru saja dimulai',
            'Ketika indikator RSI menyentuh angka 70'
          ],
          answerIndex: 1,
          explanation: 'Begitu batas seberang Original Consolidation (Terminus) tersapu, target Liquidity kurva MMSM sudah tuntas dan pasar siap memulai siklus baru.'
        }
      ]
    },

    // =========================================================================
    // BAGIAN VI — BAB 34: WEEKLY PROFILE (CLASSIC, MIDWEEK, TGIF) & IPDA 20/40/60
    // =========================================================================
    {
      id: 'ict-macros-weekly-ipda',
      levelId: 5,
      number: 34,
      bookFormat: true,
      title: 'Weekly Profile (Classic Expansion, Midweek Reversal, TGIF) & IPDA 20/40/60',
      subtitle: 'Bagaimana satu candle mingguan Gold (Senin–Jumat) menjalankan siklus AMD makro serta cara memetakan batas batas Liquidity historis 20, 40, dan 60 hari perdagangan.',
      readMinutes: 13,
      diagramId: 'ict-macros-weekly-ipda',
      diagramAfterSection: 0,
      summary: 'Siklus AMD pada skala mingguan Senin–Jumat, 4 skenario Weekly Profile (Classic Expansion, Midweek Reversal, Consolidation Seek & Destroy, Friday TGIF retracement 20%–30%), cara kerja memori IPDA Data Range Lookback 20/40/60 hari perdagangan (bukan hari kalender!), integrasi NY Macro 20 menit, serta studi kasus Rabu vs Jumat WITA/WIB.',
      bookSections: [
        {
          number: '34.1',
          heading: 'Satu Minggu = Satu Siklus AMD Makro: Mengapa Jadwal Harian Memerlukan Bias Mingguan',
          shortTitle: 'Bias Mingguan AMD',
          paragraphs: [
            '**Weekly Profile** adalah templat pola pembentukan satu candle mingguan (`Senin–Jumat`) yang memetakan hari manipulasi (*High/Low of the Week*), hari ekspansi utama, dan hari realisasi profit (`TGIF`), sedangkan **IPDA Lookback `20/40/60`** adalah jendela tinjau historis `20`, `40`, dan `60` hari perdagangan untuk menandai kolam likuiditas makro (*Open Float*) yang diburu algoritma.',
            'Trader profesional tidak pernah membaca sinyal intraday hari Rabu atau Jumat dalam ruang hampa. Sebuah sinyal Macro `21:50 WITA` bisa meluncur `+120 pips` jika muncul pada fase ekspansi Rabu, atau langsung berbalik menabrak SL jika Anda mengejarnya pada hari Jumat setelah tren mingguan berjalan `+$100`. Sebagaimana satu candle Daily menjalankan siklus **AMD** (*Akumulasi Asia → Manipulasi London → Distribusi NY*), **satu candle Weekly (Senin–Jumat)** juga menjalankan siklus AMD pada skala 5 hari: **Senin** lazim membentuk *Accumulation/Opening Range*, **Selasa atau Rabu pagi** sering mencetak *Manipulation / Low-High of the Week*, dan **Rabu–Kamis** menjadi jantung fase *Expansion*, sebelum **Jumat** ditutup oleh aksi realisasi profit.',
            'Kunci pembacaan harga murah/mahal sepanjang pekan adalah garis **True Week Open (`Minggu 18:00 NY` → `Senin 06:00 WITA / 05:00 WIB` EDT · `07:00 WITA / 06:00 WIB` EST)**: persis seperti *Midnight Open* membelah satu hari perdagangan, **True Week Open** menjadi sumbu *Premium/Discount* mingguan. Pada pekan berbias **Bullish**, peluang *Buy* berprobabilitas tertinggi lahir saat manipulasi **Selasa London (`14:00–17:00 WITA / 13:00–16:00 WIB`)** atau **Selasa/Rabu NY AM (`19:30–22:00 WITA / 18:30–21:00 WIB`)** mendorong harga turun **di bawah True Week Open** (*Judas Swing* mingguan) menyapu Senin Low masuk ke POI H4/Daily untuk membentuk *Low of the Week*. Sebaliknya, pada pekan **Bearish**, peluang *Sell* terbaik lahir saat harga didorong naik **di atas True Week Open** untuk mencetak *High of the Week* sebelum jatuh hingga Kamis.',
            'Membaca **Weekly Profile** bersama garis **True Week Open** menyaring dua pemborosan energi terbesar trader XAU/USD: memaksakan target besar di hari Senin yang sempit, dan mengejar breakout mahal jauh dari True Week Open pada Jumat malam.'
          ]
        },
        {
          number: '34.2',
          heading: 'Template Weekly Profile Utama XAU/USD: Membedakan Minggu Ekspansi vs Minggu Jebakan',
          shortTitle: 'Template Weekly Profile',
          paragraphs: [
            'Hampir seluruh pekan perdagangan XAU/USD selama setahun terpetakan ke dalam pola-pola profil mingguan berikut. Mengenali jenis pekannya sejak Minggu malam membantu Anda menyesuaikan ukuran target maupun frekuensi transaksi:'
          ],
          table: {
            caption: 'Template Weekly Profile XAU/USD (Senin–Jumat · Integrasi Kalender Ekonomi AS)',
            headers: ['Weekly Profile', 'Perilaku Senin – Selasa', 'Perilaku Rabu – Kamis', 'Perilaku Jumat & Taktik Terbaik'],
            rows: [
              [
                '**1. Classic Expansion** (*Paling Ideal*)',
                '**Senin** konsolidasi Opening Range; **Selasa** (atau Rabu London) menyapu ekstrem melewati **True Week Open** membentuk **Low/High of the Week**',
                'Fase **ekspansi terbersih** searah bias mingguan menuju PDH/PDL dan IPDA Lookback',
                'Mencapai target atau mendatar; pusatkan 80% agresivitas pada **Selasa–Kamis**'
              ],
              [
                '**2. Midweek Reversal** (*Pekan CPI / FOMC*)',
                'Senin–Selasa bergerak searah menyapu Liquidity hingga menyentuh **HTF PD Array** besar',
                '**Rabu** (bertepatan rilis **CPI / FOMC / PPI**) memicu **pembalikan arah utama mingguan**',
                'Kamis–Jumat meneruskan tren baru pasca-pembalikan; jangan melawan tren baru sejak Rabu'
              ],
              [
                '**3. Friday TGIF** (*Thank God It’s Friday*)',
                'Senin–Kamis tren sudah berlari sangat jauh (`+$80 s.d. +$120` di Gold) ke zona target',
                'Puncak rentang mingguan tercapai pada Kamis sore atau Jumat pagi',
                'Jumat NY sering melakukan **retracement `20%–30%`** akibat *profit-taking*; **stop kejar breakout** dan amankan TP lebih awal'
              ],
              [
                '**4. Pra-NFP Consolidation** (*Seek & Destroy*)',
                'Menjelang minggu rilis **NFP Jumat** atau **FOMC**, Senin–Kamis kerap bergerak bolak-balik mengocok atas-bawah',
                'Breakout cepat berbalik arah sebelum mencapai DOL jauh',
                'Gunakan target konservatif (`TP1 1,5R–2R`) atau pilih wait-and-see hingga berita NFP merilis arah'
              ]
            ]
          }
        },
        {
          number: '34.3',
          heading: 'Jendela Data Algoritma: IPDA Lookback (20 / 40 / 60 Hari) & Konsep Open Float',
          shortTitle: 'IPDA 20/40/60 & Open Float',
          paragraphs: [
            'Kesalahan pemula saat membuka grafik Daily adalah menarik puluhan garis *swing* tua dari 2 atau 3 tahun lalu sehingga grafik terlihat penuh sesak. Algoritma pengiriman harga antarbank (**IPDA — *Interbank Price Delivery Algorithm***) memprioritaskan jendela batas Liquidity historis yang sangat terstruktur berdasarkan **jumlah hari perdagangan** (*trading days*, **Sabtu–Minggu tidak dihitung**):',
            '1. **Jendela 20 Hari Perdagangan (`≈ 1 Bulan` · Prioritas #1):** Tandai High tertinggi dan Low terendah di dalam 20 candle Daily terakhir. Inilah Liquidity Pool makro paling aktif yang menjadi medan tarik-menarik utama bulan berjalan.',
            '2. **Jendela 40 Hari Perdagangan (`≈ 2 Bulan` · Prioritas #2):** Baru diaktifkan sebagai target berikutnya apabila harga telah menembus dan menutup body melampaui High atau Low 20 hari.',
            '3. **Jendela 60 Hari Perdagangan (`≈ 1 Kuartal / 3 Bulan` · Prioritas #3):** Mengunci struktur Liquidity triwulanan saat emas bergerak dalam tren makro kuat. Jika di sisi kiri bahkan hingga `IPDA 60 Hari` tidak ada lagi High di atas harga (*All-Time High*), kita beralih ke **Standard Deviation** di Bab 35.',
            '4. **Membaca *IPDA Open Float* (Tumpukan Stop Order di Atas/Bawah Rentang):** Dalam terminologi institusional, seluruh tumpukan order `BSL` yang menggantung di atas puncak tertinggi `20/40/60` hari dan `SSL` di bawah dasar terendah `20/40/60` hari disebut ***Open Float***. Algoritma selalu membandingkan ketebalan *Open Float* di kedua sisi: apabila *Open Float* bawah (`SSL 20-Hari`) baru saja tersapu bersih lalu langsung memunculkan penolakan tegas di Daily/H4, sasaran aliran order berikutnya sangat sering berbalik menyedot *Open Float* di sisi atas (`BSL 20-Hari`).'
          ]
        },
        {
          number: '34.4',
          heading: '4 Langkah Rutinitas Minggu Malam: Menggabungkan Kalender, IPDA & Macro 20 Menit',
          shortTitle: 'Rutinitas Minggu Malam',
          paragraphs: [
            'Jalankan rutinitas 5 menit setiap Minggu malam sebelum pembukaan pasar Senin pagi (`06:00 WITA` EDT / `07:00 WITA` EST):',
            '1. **Petakan IPDA 20/40/60 pada Daily (`D1`):** Hitung mundur 20 candle Daily terakhir untuk menandai High & Low aktif (`IPDA #1`). Tambahkan batas 40 dan 60 hari hanya bila harga berada di dekat ujung 20 hari.',
            '2. **Diagnosa Kalender Ekonomi Tengah Pekan:** Lihat apakah hari Rabu atau Kamis ada rilis **CPI, PPI, FOMC, atau NFP**. Pekan dengan rilis besar di Rabu berpeluang tinggi membentuk **Midweek Reversal**; pekan normal cenderung membentuk **Classic Expansion**.',
            '3. **Atur Tempo Eksekusi Senin–Jumat:** Jadikan **Senin** sebagai observasi Opening Range + NWOG (target pendek saja), alokasikan tenaga penuh pada **Selasa–Kamis** di jendela **Killzone & ICT Macro 20 menit (`xx:50–xx:10 NY`)**, dan turunkan ekspektasi di hari Jumat.',
            '4. **Pasang Alarm Rem Friday TGIF:** Cek total rentang High–Low mingguan pada Jumat siang. Bila sudah melewati **`+$80 – $120`** searah, aktifkan larangan mengejar posisi searah di sesi New York malam.'
          ]
        },
        {
          number: '34.5',
          heading: 'Studi Kasus Komparatif XAU/USD: NY Macro Rabu Expansion vs Jumat TGIF',
          shortTitle: 'Studi Kasus Rabu vs Jumat',
          paragraphs: [
            'Lihat bagaimana jendela timing yang persis sama — **NY Macro (`21:50–22:10 WITA` / `20:50–21:10 WIB` EDT, atau `22:50–23:10 WITA` / `21:50–22:10 WIB` EST)** — menghasilkan probabilitas bertolak belakang karena konteks Weekly Profile yang berbeda:'
          ],
          exampleBox: {
            title: 'NY Macro 21:50 WITA (EDT) — Mengapa Rabu Meledak & Jumat Justru Berbalik',
            rows: [
              {
                label: 'Kasus A — Rabu `21:50 WITA` (Classic Bullish Expansion)',
                detail: 'Selasa London sudah membentuk *Low of the Week* menyapu `PDL` dan `IPDA 20-day Low`. Rabu pukul **`21:50 WITA` (`20:50 WIB`)**, harga masuk ke M15 Bullish FVG `2.655,00`, menyapu *micro-low* `2.654,20`, dan mencetak M5 CISD → **Buy `2.656,00`**, **SL `2.653,00`** (`$3,00`). Harga melesat menyapu **TP1 `2.662,00`** (**`+$6,00` / `2,00R`**) dan **TP2 High harian `2.668,00`** (**`+$12,00` / `4,00R`**) hanya dalam 25 menit.'
              },
              {
                label: 'Kasus B — Jumat `21:50 WITA` Setelah Reli `+$90` (Jebakan TGIF)',
                detail: 'Sejak Senin hingga Kamis, Gold sudah melambung **`+$90`** menyentuh IPDA 40-day High. Trader hanya melihat jam NY Macro lalu menekan Buy breakout di puncak. Akibat aksi *profit-taking* akhir pekan (**TGIF**), harga menarik mundur **`-25%` rentang mingguan (`-$22,50`)** tepat saat sesi NY berjalan dan langsung menghantam Stop Loss.'
              }
            ]
          }
        },
        {
          number: '34.6',
          heading: '3 Jebakan Mingguan & Checklist Pengendalian Tempo Trading',
          shortTitle: 'Jebakan & Checklist',
          paragraphs: [
            'Hindari tiga kesalahan ritme mingguan berikut agar profit Selasa–Kamis tidak terbuang sia-sia di hari Senin atau Jumat:',
            '1. **Memaksa Target +4R pada Senin Siang Saat Opening Range:** Senin pagi–siang kerap sempit untuk membangun rentang minggu; memaksa target besar sering berujung posisi balik modal atau kena SL.',
            '2. **Melanjutkan Bias Awal Setelah Midweek Reversal Rabu CPI/FOMC Terkonfirmasi:** Begitu rilis Rabu membalik struktur Daily/H4 di POI besar, bertahan pada bias Senin–Selasa membuat Anda melawan arus paruh kedua pekan.',
            '3. **Menghitung Hari Kalender Biasa (7 Hari/Minggu) untuk IPDA Lookback:** IPDA menghitung `20 / 40 / 60` **candle Daily (hari bursa Senin–Jumat)**, bukan 20 hari kalender yang mencakup Sabtu–Minggu.'
          ],
          callout: {
            tone: 'tip',
            kicker: 'Aturan Emas Tempo Mingguan',
            title: 'Senin Observasi · Selasa–Kamis Ekspansi · Jumat Realisasi & Waspada TGIF',
            body: 'Selalu sinkronkan sinyal Killzone & Macro harian Anda dengan posisi hari di **Weekly Profile**: perlakukan Senin dengan sabar, kerahkan fokus terbaik di **Selasa–Kamis**, hormati **Midweek Reversal** saat CPI/FOMC Rabu, dan hindari mengejar breakout pada Jumat malam setelah rentang mingguan sudah jenuh (**TGIF `20%–30%`**).'
          }
        }
      ],
      keyTakeaways: [
        'Satu minggu perdagangan menjalankan siklus AMD: **Weekly Profile** utama terbagi menjadi **Classic Expansion** (Selasa/Rabu bentuk ekstrem → Rabu–Kamis ekspansi), **Midweek Reversal** (Rabu CPI/FOMC membalik arah), dan **Friday TGIF** (retracement `20%–30%` pada Jumat setelah tren `+$80–$120`).',
        '**IPDA Data Range Lookback (`20 / 40 / 60` hari perdagangan Daily)** menyaring batas Liquidity makro 1 bulan, 2 bulan, dan 1 kuartal terakhir tanpa mengotori chart dengan level tua.',
        'Jendela **ICT Macro 20 menit (`xx:50–xx:10 NY`)** bekerja optimal di hari ekspansi **Selasa–Kamis**, dan rawan menjadi jebakan bila dipakai mengejar puncak saat **Friday TGIF**.'
      ],
      bridgeNext: 'Bagaimana bila kekuatan tren mingguan mendorong `XAU/USD` menembus melewati batas **IPDA 20, 40, hingga 60 hari** ke wilayah harga baru (**All-Time High**) di mana tidak ada lagi referensi Swing High historis di sebelah kiri? Jawabannya ada pada **Bab 35: Standard Deviation Projections (-1 / -2 / -2,5 / -4) & Candle Range Theory (CRT)**.',
      practiceCta: {
        label: 'Cek Jadwal Berita Mingguan untuk Deteksi Midweek Reversal',
        description: 'Buka Kalender Ekonomi di Market Intelligence setiap Minggu malam untuk menandai hari rilis CPI/FOMC pemicu Midweek Reversal.',
        href: '../market-intel/index.html'
      },
      conceptBlocks: [
        {
          heading: 'Weekly Profile & IPDA 20/40/60 Hari Perdagangan',
          paragraphs: [
            'Satu candle mingguan Gold (Senin–Jumat) mengikuti siklus AMD: Senin membentuk Opening Range, Selasa/Rabu awal membentuk ekstrem minggu (Classic Expansion) atau Rabu membalik tren akibat CPI/FOMC (Midweek Reversal), lalu Jumat rentan profit-taking TGIF 20%–30%.',
            'IPDA Data Range Lookback memfokuskan level makro Daily pada 20, 40, dan 60 candle hari perdagangan terakhir sehingga chart tetap relevan terhadap aliran order aktif.'
          ]
        }
      ],
      mappingSteps: [
        'Setiap Minggu malam di Daily, hitung mundur 20 candle Daily (IPDA #1) untuk menandai High & Low aktif; tambahkan 40 & 60 hari perdagangan bila harga mendekati batas 20 hari.',
        'Periksa kalender ekonomi Rabu/Kamis (CPI, FOMC, PPI, NFP) guna mengantisipasi Classic Expansion vs Midweek Reversal vs Pra-NFP Consolidation.',
        'Alokasikan agresivitas utama pada Selasa–Kamis di Killzone/Macro 20 menit; kurangi target pada Senin Opening Range dan hentikan kejar breakout pada Jumat TGIF.'
      ],
      decisionTree: [
        {
          condition: 'Hari Senin pagi–sore chart XAU/USD bergerak sempit bolak-balik tanpa Displacement jauh.',
          action: '**Kondisi Opening Range normal** — jangan paksa mencari +4R; tunggu Selasa/Rabu London membentuk ekstrem mingguan.'
        },
        {
          condition: 'Rabu malam CPI/FOMC membalik arah di atas HTF PD Array setelah Senin–Selasa bergerak satu arah.',
          action: '**Aktifkan skenario Midweek Reversal** — tinggalkan bias awal pekan dan ikuti struktur arah baru menuju Kamis–Jumat.'
        },
        {
          condition: 'Jumat malam setelah Gold naik +$95 sejak Senin, muncul sinyal Buy breakout di puncak.',
          action: '**Auto-Skip (Filter TGIF)** — hindari mengejar breakout karena rentan terkena retracement profit-taking 20%–30% rentang mingguan.'
        }
      ],
      validRules: [
        'Mengukur IPDA Lookback berdasarkan jumlah candle Daily (20, 40, dan 60 hari perdagangan Senin–Jumat), bukan hari kalender.',
        'Menyelaraskan agresivitas sinyal Macro & Killzone harian dengan posisi hari dalam Weekly Profile.'
      ],
      invalidRules: [
        'Mengejar breakout pada Jumat malam setelah rentang mingguan emas sudah meregang +$80 s.d. +$120.',
        'Memaksa mempertahankan bias hari Senin meskipun Midweek Reversal hari Rabu sudah mematahkan struktur H4/Daily.'
      ],
      xauScenario: {
        context: 'Komparasi NY Macro 21:50 WITA (EDT): Rabu Classic Bullish Expansion vs Jumat TGIF pasca reli +$90.',
        steps: [
          'Rabu (Selasa sudah cetak Low of the Week di IPDA 20D Low): M15 FVG 2.655,00 + micro-sweep → CISD M5 → Buy 2.656,00, SL 2.653,00 ($3,00) → TP1 2.662,00 (2R), TP2 2.668,00 (4R).',
          'Jumat (+$90 reli mingguan): mengejar breakout puncak berujung retracement TGIF -25% (-$22,50) menembus SL.'
        ]
      },
      failedCase: {
        title: 'Kasus Gagal: Mengejar Breakout di Puncak Jumat TGIF',
        context: 'Jumat pukul 21:50 WITA setelah Gold naik +$90 sepanjang Senin–Kamis, trader memaksa Buy breakout hanya karena memasuki jam NY Macro.',
        whyFailed: 'Mengabaikan konteks Weekly Profile: institusi sedang melakukan profit-taking akhir pekan menarik harga retrace 25% dari rentang mingguan.'
      },
      goldenRules: [
        'Senin untuk membaca batas, Selasa–Kamis untuk memanen ekspansi utama, dan Jumat untuk mengamankan profit dari risiko TGIF.',
        'IPDA Lookback 20/40/60 hari perdagangan menjaga peta makro Anda tajam tanpa kebisingan puluhan garis historis usang.'
      ],
      quiz: [
        {
          question: 'Pada pola **Classic Bullish Expansion Weekly Profile**, di hari apakah **Low of the Week** (titik manipulasi bawah sebelum reli utama mingguan) paling sering terbentuk?',
          options: [
            'Jumat malam tepat sebelum pasar tutup akhir pekan',
            '**Selasa** (atau paling lambat **Rabu sesi London**), setelah Senin membangun konsolidasi *Opening Range*',
            'Sabtu siang',
            'Selalu pada menit pertama hari Senin pukul 06:00 WITA'
          ],
          answerIndex: 1,
          explanation: 'Dalam pola klasik mingguan, Senin berkonsolidasi, Selasa atau Rabu pagi menyapu Liquidity bawah untuk Low of the Week, lalu Rabu–Kamis berekspansi.'
        },
        {
          question: 'Apa mekanisme di balik fenomena **Friday TGIF (*Thank God It’s Friday*)** pada XAU/USD?',
          options: [
            'Emas selalu naik tambahan `$100` lagi setiap Jumat malam',
            '**Retracement balik `20%–30%` dari rentang mingguan** pada hari Jumat akibat institusi merealisasikan keuntungan (*profit-taking*) setelah tren Senin–Kamis berjalan ekstrem (`+$80 s.d. +$120`)',
            'Larangan memasang Stop Loss di hari Jumat',
            'Pergeseran waktu sesi London menjadi jam 08:00 WITA'
          ],
          answerIndex: 1,
          explanation: 'Setelah target mingguan tersentuh menjelang akhir pekan, pengurangan posisi oleh pemain besar memicu retracement TGIF sebesar 20%–30%.'
        },
        {
          question: 'Saat menghitung jendela **IPDA Data Range Lookback (`20 / 40 / 60`)** di grafik Daily, apa yang dihitung mundur dari candle hari ini?',
          options: [
            'Hari kalender penuh termasuk Sabtu dan Minggu',
            '**20, 40, dan 60 hari perdagangan aktif (`candle Daily` Senin–Jumat)** — merepresentasikan ≈ 1 bulan, 2 bulan, dan 1 kuartal transaksi riil',
            'Hanya jam sesi Asia',
            'Jumlah minggu dalam setahun'
          ],
          answerIndex: 1,
          explanation: 'IPDA mengukur batas Liquidity historis berdasarkan jumlah candle hari perdagangan bursa pada chart Daily.'
        },
        {
          question: 'Pada pekan yang berisi jadwal **CPI atau FOMC hari Rabu**, Senin–Selasa terus bergerak naik menyapu Liquidity ke dalam H4 Bearish Supply. Profil mingguan apa yang wajib Anda antisipasi?',
          options: [
            'Harga mustahil berbalik arah sampai bulan depan',
            '**Midweek Reversal** — data Rabu berpotensi memicu pembalikan arah besar untuk menguasai perdagangan Kamis–Jumat',
            'Friday TGIF terjadi pada hari Selasa pagi',
            'Pasar langsung tutup sampai Jumat'
          ],
          answerIndex: 1,
          explanation: 'Katalis makro pertengahan pekan sering menjadi pemicu Midweek Reversal setelah Liquidity awal minggu selesai diserap.'
        },
        {
          question: 'Jumat pukul `21:50 WITA / 20:50 WIB` (bertepatan jendela **NY Macro**), Gold sudah mencatat reli naik **`+$90`** sejak Senin. Trader mempertimbangkan Buy breakout baru di puncak karena jam Macro baru dimulai. Keputusan paling bijak?',
          options: [
            'Wajib Buy karena setiap NY Macro pasti mencetak tren baru',
            '**Lewati (*Skip* Buy breakout)** — konteks **Weekly Profile TGIF** lebih tinggi hierarkinya daripada sinyal timing mikro; area puncak Jumat sangat rawan profit-taking `20%–30%` (`-$18 s.d. -$27`)',
            'Masuk dengan lot `3×` lebih besar',
            'Hapus Stop Loss lalu biarkan terbuka melewati akhir pekan'
          ],
          answerIndex: 1,
          explanation: 'Timing Macro hanya kuat bila selaras dengan konteks hari dan Weekly Profile; mengejar ujung tren di Jumat TGIF berisiko tinggi.'
        }
      ]
    },

    // =========================================================================
    // BAGIAN VI — BAB 35: STANDARD DEVIATION PROJECTIONS & CANDLE RANGE THEORY (CRT)
    // =========================================================================
    {
      id: 'stdev-crt-profiling',
      levelId: 5,
      number: 35,
      bookFormat: true,
      title: 'Standard Deviation Projections (-1 / -2 / -2,5 / -4) & Candle Range Theory (CRT)',
      subtitle: 'Kalkulasi target Take Profit objektif ketika XAU/USD mencetak rekor All-Time High tanpa Swing High di kiri, berpadu struktur candle H4/Daily (OLHC/OHLC & pola 3-candle CRT).',
      readMinutes: 14,
      diagramId: 'stdev-crt-profiling',
      diagramAfterSection: 1,
      summary: 'Mekanika Algorithmic Range Mirroring saat All-Time High di atas batas IPDA 60 hari, pengaturan presisi Fibonacci Standard Deviation (-1, -1,5, -2, -2,5, -4) dari Manipulation Leg beserta angka bulat .00/.50 Gold, formasi OLHC/OHLC candle H4 & Daily, hukum ketat Body Close CRT 3-candle, 4 langkah praktis, serta studi kasus XAU/USD di atas 2.710,00.',
      bookSections: [
        {
          number: '35.1',
          heading: 'Masalah All-Time High: Bagaimana Memetakan Target Saat Sebelah Kiri Kosong',
          shortTitle: 'Target di All-Time High',
          paragraphs: [
            '**Standard Deviation Projections (`-1 / -2 / -2,5 / -4`)** adalah metode proyeksi target Take Profit berbasis kelipatan **kaki manipulasi terakhir (*Manipulation Leg*)** saat harga melaju di wilayah *All-Time High* tanpa acuan kiri, sedangkan **Candle Range Theory (`CRT`)** adalah kerangka membaca tiga batang candle HTF (`C1` Range → `C2` Sweep/Manipulasi → `C3` Ekspansi) untuk mengeksekusi pembalikan presisi di timeframe kecil.',
            'Salah satu momen tersulit bagi trader `XAU/USD` adalah ketika emas menembus rekor harga tertinggi sepanjang masa (**All-Time High / ATH**). Di titik ini, seluruh acuan Liquidity masa lalu — `PDH`, `PWH`, hingga **IPDA 20/40/60 Hari** — berada jauh di bawah harga sehingga di sebelah kiri grafik tidak ada satu pun Swing High historis untuk dijadikan target Take Profit.',
            'Tanpa alat ukur matematis, trader mudah menutup posisi terlalu cepat di `+$5` sebelum reli besar atau menahan tanpa target jelas hingga profit terhapus. Dengan **Fibonacci Standard Deviation** pada *Manipulation Leg* tepat sebelum `MSS`/`CISD`, target ekspansi tetap terukur secara objektif.'
          ]
        },
        {
          number: '35.2',
          heading: 'Kalibrasi Fibonacci Standard Deviation (-1 / -2 / -2,5 / -4) & Pertemuan Angka Bulat Gold',
          shortTitle: 'Level Std Dev & Angka Bulat',
          paragraphs: [
            'Atur parameter tool *Fibonacci Retracement* Anda pada angka: **`0`**, **`1`**, **`-1`**, **`-1,5`**, **`-2`**, **`-2,5`**, dan **`-4`**. Tarik tepat pada **Manipulation Leg** sehingga level negatif memanjang ke arah target:',
            '1. **Proyeksi Bullish (Target Atas ATH):** Letakkan **`1,0` di Low ekstrem Sweep** dan **`0,0` di Origin Swing High** terakhir sebelum kaki sweep turun → angka `-1`, `-2`, `-2,5`, `-4` memanjang ke atas.',
            '2. **Proyeksi Bearish (Target Bawah):** Letakkan **`1,0` di High ekstrem Sweep** dan **`0,0` di Origin Swing Low** terakhir sebelum kaki sweep naik → angka negatif memanjang ke bawah.',
            '3. **Aturan Eksak Jangkar *Manipulation Leg* vs *Dealing Range* Utama:** Jangan pernah menarik Fibonacci Standard Deviation pada *seluruh rentang harian* (misalnya `$35`) karena proyeksi `-2,0` akan melambung `$70` jauh melampaui ADR emas! Ukur **HANYA kaki *Manipulation Leg*** terakhir yang secara langsung menyapu Liquidity tepat sebelum `CISD/MSS`. Bila kaki M5 terlalu mungil (`< $2,50`), naikkan ke kaki manipulasi `M15` (`$5–$12`) agar target `-2,0/-2,5` proporsional dengan ADR. Ingat pemisahan fungsinya: **Dealing Range (`0%–100%`)** dipakai mencari area **Entry** (*Discount/Premium/OTE*), sedangkan **Manipulation Leg Std Dev (`-1 / -2 / -2,5 / -4`)** dipakai khusus memproyeksikan **Target Keluar (TP)**.'
          ],
          table: {
            caption: 'Makna Statistik Level Standard Deviation pada XAU/USD & Rencana Keluar',
            headers: ['Level Std Dev', 'Rumus Matematis dari Origin', 'Perilaku Umum Harga Gold', 'Keputusan Manajemen Posisi'],
            rows: [
              ['**`-1,0` Std Dev**', '`Origin ± (1,0 × Leg)`', 'Pijakan awal sesudah MSS; sering menciptakan jeda **Re-Accumulation / Redistribution**', 'Evaluasi **Partial awal / BEP+** apabila rasio R:R sudah `≥ 1,5R`'],
              ['**`-2,0` s.d. `-2,5`**', '`Origin ± (2,0–2,5 × Leg)`', '**Zona Terminus Utama (`70%+` hari ekspansi Gold berhenti/berbalik di rentang ini)**, apalagi bila sejajar angka bulat **`.00` / `.50`**', '**Tutup mayoritas posisi (`70%–100%`)** — zona realisasi profit paling optimal'],
              ['**`-4,0` Std Dev**', '`Origin ± (4,0 × Leg)`', 'Batas ekspansi ekstrem — umumnya hanya tersentuh saat dorongan makro NFP/CPI/Perang kuat', 'Biarkan khusus sisa *runner* kecil (`10%–20%`) dengan SL trailing']
            ]
          }
        },
        {
          number: '35.3',
          heading: 'Struktur Candle H4/Daily (OLHC/OHLC) & Anatomi Lengkap 3-Candle CRT + Entry LTF',
          shortTitle: 'OLHC/OHLC & 3-Candle CRT',
          paragraphs: [
            'Selain proyeksi target, membaca struktur internal candle timeframe tinggi (`H4` dan `Daily`) membantu Anda memahami **kapan** harga sedang melakukan manipulasi pembukaan sebelum ekspansi:',
            '1. **Struktur Candle Bullish (`O – L – H – C`):** Setiap candle Bullish sehat dibuka di *Open* (`O`), bergerak **turun di bawah Open** membentuk *Lower Wick* manipulasi (*Low* / `L`), barulah melesat mencetak puncak (*High* / `H`) dan tutup (*Close* / `C`) dekat atas. Implikasinya jelas: saat bias harian Bullish, **area Buy bernilai R:R terbaik berada di bawah atau dekat garis harga Open `H4`/`Daily`** (jangan mengejar beli ketika candle H4 sudah terbang jauh di atas Open).',
            '2. **Struktur Candle Bearish (`O – H – L – C`):** Sebaliknya, pada hari Bearish, candle naik terlebih dahulu **di atas Open** membentuk *Upper Wick* manipulasi (*High*), baru jatuh jauh ke *Low* — sehingga entry Sell ideal dilakukan di atas atau dekat garis Open.',
            '3. **Anatomi Lengkap 3-Candle CRT (*Candle Range Theory*) pada `H4` / `Daily`:**\n• **Candle 1 (`C1` — *Accumulation / Reference Range*):** Membentuk kotak batas *CRT High* dan *CRT Low* acuan (sering kali candle H4 sesi Asia `06:00–10:00 WITA / 05:00–09:00 WIB` EDT atau candle Daily kemarin).\n• **Candle 2 (`C2` — *Manipulation / Turtle Soup*):** Melakukan *sweep* menembus salah satu ujung `C1` dengan *Wick* pada jam Killzone, lalu **WAJIB MENUTUP BODY KEMBALI DI DALAM RENTANG `C1`**. Apabila *body* `C2` ditutup solid **di luar** batas `C1`, itu tanda ekspansi lanjutan — **bukan CRT** dan haram dilawan!\n• **Candle 3 (`C3` — *Distribution / Expansion*):** Dibuka di dalam range, melakukan retracement dangkal (`OLHC`/`OHLC`), lalu meluncur menyapu **`50% Range C1` (`TP1`)** hingga ujung seberang **CRT High/Low `C1` (`TP2`)**.',
            '4. **Dua Mode Eksekusi LTF (`M15/M5`) untuk CRT:** **(a) Mode Konservatif (Disarankan):** Tunggu `C2` H4 selesai tutup dengan body di dalam range `C1`, lalu turun ke `M15/M5` pada awal `C3` untuk entry di FVG/OB searah ekspansi menuju seberang `C1`. **(b) Mode Agresif (Di Dalam Wick `C2`):** Hanya ketika ujung sweep `C2` menyentuh **HTF POI (`PDL/PDH` atau `H4 OB`)** tepat di Killzone London/NY, Anda boleh turun ke `M5` menunggu **Sweep + CISD/MSS** yang tegas untuk masuk lebih awal sebelum `C2` selesai tutup — dengan risiko tetap terkunci di bawah ujung wick `C2`.'
          ]
        },
        {
          number: '35.4',
          heading: '4 Langkah Praktis Memadukan Std Dev & CRT di Chart XAU/USD',
          shortTitle: '4 Langkah Praktis',
          paragraphs: [
            'Satukan kedua alat ini secara cepat sebelum memasuki Killzone London atau NY AM:',
            '1. **Tandai Harga Open Daily & Open H4 Terkini:** Bila bias Bullish, tunggu wick manipulasi turun di bawah garis Open (`O-L-H-C`) terlebih dahulu sebelum melirik konfirmasi M5; bila Bearish, tunggu wick naik di atas garis Open (`O-H-L-C`).',
            '2. **Verifikasi Penutupan Body Candle 2 CRT:** Jika candle H4 ke-2 menyapu High/Low H4 sebelumnya, jangan menebak sebelum candle H4 itu benar-benar **close** kembali masuk di dalam range H4 ke-1.',
            '3. **Tarik Fibonacci Std Dev pada Manipulation Leg:** Begitu M5/M15 mencetak Sweep + MSS/CISD, ukur jarak dari `Origin (0,0)` ke `ujung sweep (1,0)` ke arah target.',
            '4. **Kunci Zona `-2,0` hingga `-2,5` + Angka Bulat Gold:** Apabila `-2,2` berada tepat di `2.725,00` atau `2.730,00`, prioritaskan level psikologis institusional `.00`/`.50` tersebut sebagai garis TP utama.'
          ]
        },
        {
          number: '35.5',
          heading: 'Studi Kasus XAU/USD All-Time High: Proyeksi Std Dev di Atas 2.710,00',
          shortTitle: 'Studi Kasus Std Dev ATH',
          paragraphs: [
            'Perhatikan perhitungan eksak proyeksi **Standard Deviation** saat XAU/USD mencetak rekor ATH baru di sesi NY AM tanpa satu pun Swing High di sebelah kiri:'
          ],
          exampleBox: {
            title: 'Proyeksi Target All-Time High XAU/USD — NY AM (20:30 WITA / 19:30 WIB EDT · Leg $8,00)',
            rows: [
              {
                label: '1. Mengukur Manipulation Leg (`0,0` ke `1,0`)',
                detail: 'Pukul **`20:30 WITA` (`19:30 WIB`)**, sebelum Bullish MSS M5 terjadi, Gold turun dari **Origin `2.708,00` (`0,0`)** menyapu SSL di bawah Open NY hingga **Low Manipulasi `2.700,00` (`1,0`)** → panjang Manipulation Leg = **`$8,00`**.'
              },
              {
                label: '2. Proyeksi Matematis Standard Deviation ke Wilayah Kosong ATH',
                detail: '• **`-1,0` Std Dev:** `2.708,00 + (1,0 × $8,00)` = **`2.716,00`**\n• **`-2,0` Std Dev:** `2.708,00 + (2,0 × $8,00)` = **`2.724,00`**\n• **`-2,5` Std Dev:** `2.708,00 + (2,5 × $8,00)` = **`2.728,00`** (**Zona Terminus Utama** di sekitar angka psikologis `2.725–2.730`)\n• **`-4,0` Std Dev:** `2.708,00 + (4,0 × $8,00)` = **`2.740,00`**'
              },
              {
                label: '3. Eksekusi, Partial -1,0 & Tutup Penuh Zona -2,0/-2,5',
                detail: 'Entry **Buy** di Bullish FVG **`2.706,50`**, **SL `2.699,00`** (buffer `$1,00` di bawah `2.700,00` → risiko **`$7,50`**). Partial di `-1,0` (`2.716,00` = `+$9,50` / `1,27R`) + geser BEP+. Mayoritas posisi ditutup di zona **`-2,0` (`2.724,00` = `+$17,50` / `2,33R`)** s.d. **`-2,5` (`2.728,00` = `+$21,50` / `2,87R`)**. Harga mencetak puncak `2.727,60` lalu berbalik koreksi tajam `$14`.'
              }
            ]
          }
        },
        {
          number: '35.6',
          heading: '3 Jebakan Terbesar Std Dev & CRT + Checklist Validasi',
          shortTitle: 'Jebakan & Checklist',
          paragraphs: [
            'Hindari tiga kesalahan paling sering ketika trader baru menggunakan Standard Deviation dan CRT:',
            '1. **Menahan 100% Posisi Menunggu `-4,0` Std Dev:** Pada emas, `-4,0` hanya tercapai pada hari volatilitas berita ekstrem. Memaksa menahan seluruh lot melewati zona `-2,0/-2,5` sangat sering membuat profit +2,8R menguap kembali.',
            '2. **Entry CRT Sebelum Candle 2 H4 Menutup Body:** Ketika Candle 2 sedang menyapu Low Candle 1 namun belum tutup (*still running*), candle tersebut berisiko menutup body jauh di bawah Low Candle 1 dan melanjutkan tren turun.',
            '3. **Salah Membalik Titik `0,0` dan `1,0`:** Ingat selalu — angka negatif (`-1`, `-2`, `-2,5`) harus memanjang ke **arah target** sehingga titik **`0,0`** selalu berada di sisi **Origin menuju target**.'
          ],
          callout: {
            tone: 'warn',
            kicker: 'Aturan Disiplin Target ATH',
            title: 'Realisasikan 70%–100% Profit di Zona -2,0 hingga -2,5 Std Dev',
            body: 'Saat XAU/USD berada di wilayah **All-Time High**, rentang **`-2,0` hingga `-2,5` Standard Deviation** dari Manipulation Leg adalah koordinat keluar paling presisi dan realistis. Untuk **CRT H4/Daily**, jangan pernah mengasumsikan pembalikan valid sebelum **Body Close Candle 2** kembali masuk ke dalam rentang Candle 1.'
          }
        }
      ],
      keyTakeaways: [
        'Saat `XAU/USD` menembus **All-Time High (ATH)** tanpa referensi *swing* historis di sebelah kiri, proyeksikan target TP memakai **Fibonacci Standard Deviation** dari **Manipulation Leg** (`1,0` di ujung *sweep*, `0,0` di Origin mengarah ke target).',
        'Zona **`-2,0` s.d. `-2,5` Std Dev** adalah **Zona Target Utama** (`70%+` ekspansi intraday selesai di sini, makin kuat bila sejajar angka bulat `.00`/`.50`); `-1,0` untuk evaluasi Partial/BEP; `-4,0` hanya sisa *runner* pada hari ekstrem.',
        'Profil candle `H4`/`Daily`: Bullish = **`O–L–H–C`** (cari Buy di bawah atau dekat Open), Bearish = **`O–H–L–C`** (cari Sell di atas atau dekat Open).',
        '**Hukum CRT 3-Candle:** Candle 2 wajib menyapu ujung Candle 1 dengan wick lalu **menutup body kembali di dalam rentang Candle 1** — jika Body Close di luar range, skenario CRT gugur.'
      ],
      bridgeNext: 'Seluruh 35 bab teori mekanis, konteks makro/waktu, PD Array, model eksekusi, psikologi 100 sampel, hingga perangkat institusional lanjutan kini berada di genggaman Anda. Bab penutup menyatukan seluruhnya menjadi **1 Protokol Kerja Top-Down 10 Menit tanpa indikator** pada **Bab 36: Ujian Praktik Akhir (Capstone): Protokol Mapping Mandiri dari Chart Kosong**.',
      practiceCta: {
        label: 'Uji Proyeksi Std Dev & CRT di Candle Replay',
        description: 'Latih penarikan Standard Deviation (-1/-2/-2,5) pada hari ekspansi Gold dan amati formasi OLHC/OHLC candle H4 di Replay Lab.',
        href: 'trading-practice/candle-replay.html'
      },
      conceptBlocks: [
        {
          heading: 'Standard Deviation Projections & CRT / OLHC',
          paragraphs: [
            'Pada All-Time High tanpa Swing High historis di kiri, tarik Fib Standard Deviation pada Manipulation Leg (1,0 di ekstrem sweep, 0,0 di Origin) untuk mendapatkan koordinat target objektif: -1,0 (Partial/BEP+), -2,0 s.d. -2,5 (Zona Realisasi Utama), dan -4,0 (ekstrem).',
            'Formasi H4/Daily OLHC mengarahkan Buy di bawah/dekat Open pada hari Bullish, dan pola 3-candle CRT mensyaratkan Body Close Candle 2 kembali ke dalam rentang Candle 1.'
          ]
        }
      ],
      mappingSteps: [
        'Tandai garis Open H4 dan Open Daily; tunggu wick manipulasi di bawah Open (Bullish OLHC) atau di atas Open (Bearish OHLC).',
        'Jika melihat pola H4/Daily CRT, tunggu hingga Candle 2 selesai tutup (Body Close wajib kembali di dalam rentang Candle 1).',
        'Setelah Sweep + MSS/CISD M5 terkonfirmasi, tarik Fib (0, 1, -1, -2, -2,5, -4) pada Manipulation Leg mengarah ke target.',
        'Evaluasi Partial di -1,0 Std Dev lalu amankan 70%–100% profit di zona -2,0 s.d. -2,5 Std Dev (perhatikan pertemuan angka bulat .00/.50).'
      ],
      decisionTree: [
        {
          condition: 'Harga bereaksi tajam menolak turun di -2,2 Std Dev dekat angka bulat 2.725,00, padahal Anda memasang TP di -4,0.',
          action: '**Amankan mayoritas/seluruh profit (70%–100%) di zona `-2,0 s.d. -2,5` Std Dev** — jangan serakah menunggu -4,0 pada hari normal.'
        },
        {
          condition: 'Candle 2 H4 menyapu Low Candle 1 lalu menutup body merah penuh jauh di bawah Low Candle 1.',
          action: '**Bukan CRT Bullish** — Body Close di luar range menunjukkan ekspansi bearish lanjutan; batalkan niat Buy reversal.'
        },
        {
          condition: 'Saat menyalakan chart sesi London, harga H4 sudah terbang jauh di atas harga Open tanpa membentuk wick manipulasi bawah.',
          action: '**Jangan mengejar Buy mahal jauh di atas Open** — tunggu koreksi menuju Open / FVG Discount atau lewati ke peluang sesi berikutnya.'
        }
      ],
      validRules: [
        'Standard Deviation selalu diukur dari Manipulation Leg (kaki sweep terakhir tepat sebelum MSS/CISD balik arah).',
        'Pola CRT valid hanya bila Candle 2 menyapu ujung Candle 1 dengan wick dan menutup body kembali di dalam rentang Candle 1.'
      ],
      invalidRules: [
        'Menahan 100% lot melewati zona -2,0/-2,5 demi target -4,0 Std Dev tanpa pengamanan.',
        'Mengeksekusi CRT ketika Candle 2 belum tutup atau menutup body di luar rentang Candle 1.'
      ],
      xauScenario: {
        context: 'XAU/USD All-Time High di atas 2.710 (NY AM 20:30 WITA / 19:30 WIB): Manipulation Leg $8,00 (Origin 2.708,00 → Sweep Low 2.700,00).',
        steps: [
          'Proyeksi Fib: -1,0 = 2.716,00, -2,0 = 2.724,00, -2,5 = 2.728,00, -4,0 = 2.740,00.',
          'Buy FVG 2.706,50, SL 2.699,00 ($7,50); Partial di 2.716,00 (+1,27R) dan tutup mayoritas di zona 2.724,00–2.728,00 (2,33R–2,87R) sebelum harga koreksi dari 2.727,60.'
        ]
      },
      failedCase: {
        title: 'Kasus Gagal: Tidak Memakai Proyeksi Std Dev di ATH & Entry CRT Sebelum Close',
        context: 'Trader terus menahan posisi profit +$20 di 2.728 (-2,5 Std Dev) tanpa batas hingga berbalik rugi, atau Buy H4 CRT sebelum Candle 2 menutup body.',
        whyFailed: 'Di wilayah ATH hanya proyeksi matematis Manipulation Leg yang memberi batas keluar rasional, sementara CRT tanpa Body Close hanyalah tebakan melawan candle ekspansi.'
      },
      goldenRules: [
        'Di All-Time High tanpa swing referensi di sebelah kiri, zona -2,0 hingga -2,5 Std Dev dari Manipulation Leg adalah target keluar utama.',
        'Bullish = O-L-H-C (beli dekat/di bawah Open); Bearish = O-H-L-C (jual dekat/di atas Open); CRT menuntut Body Close Candle 2 kembali masuk ke range Candle 1.'
      ],
      quiz: [
        {
          question: 'Dari kaki pergerakan mana proyeksi **Fibonacci Standard Deviation** ICT wajib diukur untuk memetakan target Take Profit saat Gold di All-Time High?',
          options: [
            'Dari puncak tertinggi tahun lalu ke dasar terendah bulan ini',
            'Dari **Manipulation Leg** (kaki Liquidity Sweep terakhir tepat sebelum terjadi **MSS/CISD** balik arah)',
            'Dari lebar Asia Range dikalikan lima',
            'Dari dua candle hijau acak di tengah sesi'
          ],
          answerIndex: 1,
          explanation: 'Panjang Manipulation Leg mencerminkan skala rekayasa institusional yang menjadi pengali algoritma menuju level -1, -2, -2,5, hingga -4.'
        },
        {
          question: 'Rentang **Standard Deviation** manakah yang menjadi **Zona Terminus Utama** (tempat ~`70%+` ekspansi harian XAU/USD berakhir atau berbalik koreksi)?',
          options: [
            '`-0,25` hingga `-0,5`',
            '**`-2,0` hingga `-2,5` Standard Deviation** (terutama bila bersinggungan dengan angka bulat `.00`/`.50`)',
            '`-10,0` hingga `-12,0`',
            '`+0,5` saja'
          ],
          answerIndex: 1,
          explanation: 'Zona -2,0 hingga -2,5 Std Dev merupakan titik realisasi mayoritas (70%–100% posisi) paling konsisten di XAU/USD.'
        },
        {
          question: 'Pada struktur candle **`O – L – H – C`** (`H4/Daily Bullish`), mengapa trader sabar lebih memilih mencari Buy **di bawah atau dekat garis harga Open** dibanding mengejar saat candle H4 sudah terbang jauh di atas Open?',
          options: [
            'Karena broker hanya mengeksekusi Buy di bawah garis Open',
            'Karena gerak turun di bawah Open adalah **fase manipulasi pembentukan wick bawah (*Low*)** sebelum ekspansi naik — memberi entry di sisi diskon dengan R:R jauh lebih tajam',
            'Karena candle Bullish tidak pernah punya *Upper Wick*',
            'Karena Open Daily selalu berubah setiap 5 menit'
          ],
          answerIndex: 1,
          explanation: 'Membeli di fase wick manipulasi bawah (dekat/di bawah Open) menghindari keharusan mengejar harga mahal di puncak ekspansi.'
        },
        {
          question: 'Pada **Candle Range Theory (CRT)** 3-candle di timeframe H4, apa syarat penutupan mutlak pada **Candle 2** agar skenario pembalikan Bullish CRT dinyatakan sah?',
          options: [
            'Candle 2 menutup **body merah tebal jauh di bawah Low Candle 1**',
            'Candle 2 menyapu Low Candle 1 dengan *Wick*, lalu **wajib menutup body kembali di dalam rentang harga Candle 1**',
            'Candle 2 tidak boleh menyentuh High maupun Low Candle 1',
            'Candle 2 harus lebih pendek dari 5 candle M1'
          ],
          answerIndex: 1,
          explanation: 'Penutupan body kembali di dalam range Candle 1 mengonfirmasi penolakan Liquidity (sweep), sedangkan Body Close di luar range berarti kelanjutan tren.'
        },
        {
          question: 'XAU/USD menembus All-Time High. **Manipulation Leg** turun berukuran **`$6,00`** (`Origin 2.720,00 [0,0]` ke `Low 2.714,00 [1,0]`) lalu membalik MSS Bullish. Berapa harga proyeksi **`-2,0` Std Dev** dan **`-2,5` Std Dev**?',
          options: [
            '`2.726,00` dan `2.729,00`',
            '**`2.732,00` (`-2,0`)** dan **`2.735,00` (`-2,5`)** — dihitung `2.720,00 + (2 × $6,00)` dan `2.720,00 + (2,5 × $6,00)`',
            '`2.714,00` dan `2.708,00`',
            '`2.744,00` dan `2.760,00`'
          ],
          answerIndex: 1,
          explanation: 'Dengan leg $6,00 dihitung dari Origin 2.720,00: -1,0 = 2.726,00; -2,0 = 2.732,00; -2,5 = 2.735,00; dan -4,0 = 2.744,00.'
        }
      ]
    },

    // =========================================================================
    // BAGIAN VI — BAB 36 (CAPSTONE): PROTOKOL MAPPING MANDIRI DARI CHART KOSONG
    // =========================================================================
    {
      id: 'capstone-mapping-mandiri',
      levelId: 5,
      number: 36,
      bookFormat: true,
      title: 'Ujian Praktik Akhir (Capstone): Protokol Mapping Mandiri dari Chart Kosong',
      subtitle: 'Menyatukan seluruh ilmu Bab 01 hingga Bab 35 ke dalam 1 alur Top-Down 10 menit di atas chart polos tanpa indikator — menghasilkan 1 Skenario Bias, 1 DOL, 1 POI, 1 Invalidasi, dan 1 Rencana Eksekusi terukur.',
      readMinutes: 15,
      diagramId: 'capstone-blank-chart-mapping',
      diagramAfterSection: 1,
      summary: 'SOP kerja mandiri bebas indikator (Bottom-Up vs Top-Down), protokol baku 6 langkah 10 menit (Kalender/Weekly → Daily/IPDA → H1/MMXM → M15/Liquidity → M5 Killzone → Risiko ≤ 1%), aturan Chart Bersih maksimal 5 elemen + 4 kriteria seleksi POI tunggal, protokol Bias Netral & prioritas News Lock, 5 daftar periksa kelulusan, serta simulasi komplit Rabu London WITA/WIB.',
      bookSections: [
        {
          number: '36.1',
          heading: 'Dari Ketergantungan Indikator Menuju Kemandirian Chart Kosong (Top-Down vs Bottom-Up)',
          shortTitle: 'Kemandirian Chart Kosong',
          paragraphs: [
            '**Protokol Mapping Mandiri Top-Down** adalah prosedur kerja baku `6 langkah` (`10 menit`) membaca grafik **`XAU/USD` polos tanpa indikator** dari timeframe besar ke kecil (`Weekly → Daily → H1 → M15 → M5`) hingga menghasilkan **5 output tertulis wajib**: **1 Kalimat Bias, 1 Target DOL, 1–2 POI Terbaik, 1 Garis Invalidasi mutlak, dan 1 Model Eksekusi**.',
            'Ujian sejati pemahaman seorang trader bukanlah saat menatap grafik yang sudah penuh label otomatis, melainkan ketika ia membuka layar **`XAU/USD` polos** dan mampu mengambil keputusan jernih dalam hitungan menit. Mengapa mayoritas trader panik ketika indikator dimatikan? Karena mereka membalik alur analisis (*Bottom-Up*): langsung membuka grafik `M5` atau `M1`, menggambar 6 kotak `FVG` ke atas dan 6 kotak ke bawah sekaligus, lalu kebingungan sendiri menentukan apakah harga ingin naik atau turun. Ketika terlalu banyak informasi mikro bertabrakan tanpa jangkar timeframe besar, yang muncul adalah *analysis paralysis* atau klik impulsif.'
          ]
        },
        {
          number: '36.2',
          heading: 'Protokol Baku 6 Langkah Mapping Mandiri (10 Menit · Weekly → Daily → H1 → M15 → M5)',
          shortTitle: 'Protokol 6 Langkah 10 Menit',
          paragraphs: [
            'Jalankan keenam langkah berikut **secara berurutan tanpa dibalik** sekitar 20 menit sebelum pembukaan **London Killzone (`±13:30 WITA / 12:30 WIB` EDT)** atau **NY AM (`±19:00 WITA / 18:00 WIB` EDT)**:'
          ],
          table: {
            caption: 'Prosedur 10 Menit Mapping Mandiri Zero-Indicator XAU/USD',
            headers: ['Langkah & Alokasi Waktu', 'Timeframe / Sumber', 'Tugas Mekanis Wajib', 'Output Tertulis Baku'],
            rows: [
              [
                '**1. Makro & Weekly** (`1 menit`)',
                'Kalender Ekonomi + Weekly',
                'Catat jam **News Lock (`-15m / +30m`)** untuk CPI/NFP/FOMC dan tentukan posisi hari di **Weekly Profile** (Senin OR / Selasa–Kamis Ekspansi / Jumat TGIF)',
                'Daftar jam terlarang + ekspektasi rentang hari ini'
              ],
              [
                '**2. Peta Daily & IPDA** (`2 menit`)',
                'Daily (`D1`)',
                'Tandai **PDH/PDL**, **PWH/PWL**, **NWOG/NDOG** (Bab 31), & **IPDA 20 Hari** (Bab 34). Baca Origin kemarin → target **DOL** hari ini (Bab 14)',
                '**1 Kalimat Bias** + **1 Target DOL** + **1 Garis Invalidasi H1**'
              ],
              [
                '**3. Peta H1 & MMXM** (`2 menit`)',
                '`H1`',
                'Tarik **Dealing Range H1** (`0%–50%–100%`), verifikasi sisi kurva **MMXM** (Bab 33), lalu pilih **1–2 POI terkuat** hanya di Discount/Premium',
                'Zona kerja resmi (`< 50%` Buy / `> 50%` Sell)'
              ],
              [
                '**4. Peta M15 & Liquidity** (`2 menit`)',
                '`M15`',
                'Tandai **Asia High/Low**, `EQH/EQL`, dan **Short-Term High/Low (`STH/STL`)** tepat di depan `POI` pilihan Anda sebagai kolam bahan bakar',
                'Peta kolam **Liquidity** spesifik yang ditunggu untuk di-Sweep'
              ],
              [
                '**5. Trigger M5 di Killzone** (`2 menit`)',
                '`M5` (Killzone / Macro)',
                'Hanya aktif di **London KZ / NY AM / Silver Bullet**. Tunggu **Sweep + (opsional SMT XAG/DXY) + CISD/MSS + 1 Model Fokus** + verifikasi **Checklist 5× Ya**',
                'Keputusan eksekusi valid atau catat **"No Setup"**'
              ],
              [
                '**6. Risiko & Target** (`1 menit`)',
                'Rumus Lot + Jurnal',
                'Kunci risiko **≤ `0,5%–1%`**, SL struktural + *buffer spread Bid/Ask* (Bab 28), TP1 (`≥ 2R` Partial 70% + BEP+), TP2 DOL (atau `-2,0/-2,5` Std Dev di ATH)',
                'Order terpasang + langsung dicatat lengkap di **Jurnal Trading**'
              ]
            ]
          }
        },
        {
          number: '36.3',
          heading: 'Standar Chart Bersih (Maks 5 Elemen), 4 Saringan POI & Prioritas Bias Netral / News Lock',
          shortTitle: 'Chart Bersih & 4 Saringan',
          paragraphs: [
            'Layar yang penuh 30 kotak dan garis akan menghancurkan ketajaman mata Anda saat harga bergerak cepat. Pastikan setelah 10 menit pemetaan, chart polos Anda **hanya menampilkan maksimal 5 elemen**: (1) `PDH/PDL` & `DOL`, (2) `Asia Range & STH/STL`, (3) `1–2 POI Utama`, (4) `1 Garis Invalidasi Bias`, dan (5) area pemicu `M5`. Gunakan tiga aturan penyaringan ini:',
            '1. **4 Saringan Memilih 1 POI dari Banyak FVG/OB:** Jika terlihat 3 atau 4 kotak FVG sekaligus, pilih hanya **satu kotak terkuat** yang memenuhi keempatnya: (a) searah Bias & berada di sisi Discount/Premium, (b) masih *Fresh* belum teruji, (c) memiliki **kolam Liquidity (`Asia L/H`, `EQL/EQH`, atau `STL/STH`) tepat di depannya** untuk disapu sebelum menyentuh POI, dan (d) punya konfluensi ganda (`OTE 61,8%–78,6%`, `Unicorn`, atau `BPR`). Hapus kotak sisanya!',
            '2. **Kewenangan Menetapkan Bias Netral (*Inside Bar Discipline*):** Ketika candle Daily dan H1 terkurung *inside bar* di tengah range tanpa arah dominan, trader mandiri tidak memaksa menebak arah. Tuliskan **`Bias Netral`** — tunggu sesi London menyapu `Asia High` atau `Asia Low` lebih dulu sebagai pembuka arah.',
            '3. **Prioritas Mutlak Protokol News Lock:** Meski seluruh langkah 1 sampai 5 sempurna, apabila waktu tersisa **kurang dari 15 menit menuju rilis CPI/NFP/FOMC**, **News Lock (`-15m s.d. +30m`) mengalahkan seluruh sinyal teknikal tanpa pengecualian**.'
          ]
        },
        {
          number: '36.4',
          heading: '5 Daftar Periksa Kelulusan Mandiri (Capstone Gate) Sebelum Menekan Order',
          shortTitle: '5 Gate Kelulusan Mandiri',
          paragraphs: [
            'Sebelum menekan tombol order pada chart kosong, pastikan seluruh lima gerbang kemandirian ini terjawab tuntas:',
            '1. **Visual Chart Bersih (`≤ 5 Elemen`):** Tidak ada indikator oscillator pengganggu dan tidak ada puluhan garis tua di luar IPDA 20/40/60.',
            '2. **1 Skenario Bias Objektif Tertulis:** Anda sudah menulis satu kalimat tegas berisi **Bias, DOL, dan Garis Invalidasi `H1`** sebelum sesi dimulai (bukan mengubah-ubah asumsi di tengah trade).',
            '3. **Time & Macro Lock Bersih:** Berada di dalam Killzone/Macro aktif dan bebas 100% dari jendela News Lock `-15m / +30m`.',
            '4. **Konfirmasi Model Fokus Tunggal:** Harga benar-benar menyapu Liquidity di depan POI lalu membentuk `CISD/MSS + PD Array` M5 sesuai **1 Model Utama** pilihan Anda — lolos semua 5 Bendera Merah.',
            '5. **Eksekusi Terkalibrasi Spread & Dicatat ke Jurnal:** Lot `≤ 1%`, SL + napas spread Ask/Bid (termasuk kenaikan TP SELL `+$0,40–$0,60`), Partial + BEP+ di TP1, dan siap masuk ke **Protokol 100 Sample** di Jurnal Trading.'
          ]
        },
        {
          number: '36.5',
          heading: 'Simulasi Komplit 10 Menit dari Chart Kosong XAU/USD (Rabu London WITA/WIB)',
          shortTitle: 'Simulasi Capstone 10 Menit',
          paragraphs: [
            'Berikut praktik nyata menjalankan keenam langkah dari detik pertama membuka chart kosong hingga rencana order aktif terpasang:'
          ],
          exampleBox: {
            title: 'Simulasi Mapping Mandiri 10 Menit — Rabu 13:40 WITA / 12:40 WIB (EDT · Pra-London)',
            rows: [
              {
                label: 'Langkah 1 & 2 (3 Menit) — Kalender, Weekly Profile & Daily IPDA',
                detail: 'Kalender hari Rabu bebas rilis High Impact AS (nol News Lock); hari berada pada **Rabu Classic Bullish Expansion**. Daily kemarin tutup bullish kuat setelah menyapu PDL (`Origin = Sweep PDL`), membidik target segar **`PDH 2.674,00`**. **Skenario Bias Tertulis:** *"Bias Bullish membidik DOL PDH `2.674,00`. Invalidasi mutlak bila candle `H1` Body Close di bawah `2.650,00`."*'
              },
              {
                label: 'Langkah 3 & 4 (4 Menit) — H1 Dealing Range & M15 Liquidity Mapping',
                detail: '`Dealing Range H1` membentang di `2.648,00 – 2.668,00` (`Equilibrium 50% = 2.658,00`). Dari 3 FVG kecil yang ada, hanya **1 POI** lolos 4 saringan: **H1/M15 Bullish FVG + 70,5% OTE di `2.654,00 – 2.656,50`** (zona Discount), dengan **Asia Low (SSL)** berdiri persis di atasnya di **`2.657,00`** sebagai bahan bakar sweep.'
              },
              {
                label: 'Langkah 5 & 6 (3 Menit) — Trigger London Macro 14:35 WITA & Kalkulasi Eksak',
                detail: 'Pukul **`14:35 WITA` (`13:35 WIB`)** (London Macro), emas turun menyapu Asia Low `2.657,00`, menyentuh POI di `2.655,20` (didukung **Bullish SMT** terhadap `XAG/USD`), lalu M5 menutup **Bullish CISD + BISI `2.656,00–2.657,50`**. **Eksekusi:** Buy Limit **`2.656,50`**, **SL `2.653,00`** (di luar ujung wick sweep + buffer spread → risiko **`$3,50`** untuk `0,75%` risiko akun). **TP1** internal high **`2.663,50`** (**`+$7,00` = `2,00R`** → Partial 70% & geser BEP+), **TP2 DOL `PDH 2.674,00`** (**`+$17,50` = `5,00R`**).'
              }
            ]
          }
        },
        {
          number: '36.6',
          heading: '3 Jebakan Terbesar Setelah Lulus Teori & Langkah Praktik Menuju Konsistensi',
          shortTitle: 'Jebakan Lulusan & Penutup',
          paragraphs: [
            'Sebagai penutup kurikulum, ingatlah bahwa mengerti 36 bab barulah separuh perjalanan; setengah sisanya berada pada pelaksanaan rutin tanpa penyimpangan. Hindari tiga jebakan lulusan yang paling sering menjatuhkan trader berpengetahuan luas:',
            '1. **Kembali ke Mapping Bottom-Up Saat Sibuk:** Membuka grafik M5 di tengah sore tanpa mengecek Daily/H1 lalu menjual tepat ke dalam Asia Low / H1 Discount POI yang sebenarnya siap melambung naik.',
            '2. **Bias Subjektif (*Memelintir Invalidasi*):** Sudah menulis *"Batal bila H1 close di bawah `2.650,00`"*, tetapi saat H1 benar-benar jebol ke `2.648,00`, tetap mencari-cari alasan baru untuk Buy karena merasa sayang dengan analisis awal.',
            '3. **Over-Analysis Tanpa Eksekusi:** Menumpuk ke-36 konsep menjadi 25 syarat baru sehingga setiap minggu tidak pernah menekan tombol bahkan pada setup Grade A+ yang lolos Checklist 5× Ya.'
          ],
          callout: {
            tone: 'tip',
            kicker: 'Kelulusan Kurikulum · 36 dari 36 Bab Tuntas',
            title: 'Dari Chart Kosong Menuju 100 Sampel Disiplin',
            body: 'Seluruh 36 Bab **Amy FX Academy** kini tuntas utuh — dari fondasi XAU/USD & risiko (**Bab 01–06**), mekanisme Market Maker & Liquidity (**Bab 07–12**), Daily Bias, AMD, Killzone & News Lock (**Bab 13–17**), PD Arrays (**Bab 18–24**), Model Entry, SL/Spread/TP, Partial & Protokol 100 Sample (**Bab 25–30**), hingga BPR/NWOG, SMT, MMXM, Weekly Profile/IPDA, Std Dev/CRT & Capstone Mapping (**Bab 31–36**). Uji peta mandiri Anda sekarang melawan **Cockpit Mapping**, tuntaskan **50 Backtest Replay**, dan jaga akuntabilitasnya di **Jurnal Trading**!'
          }
        }
      ],
      keyTakeaways: [
        'Urutan baku **Top-Down Mapping 10 Menit** dari chart kosong: **Kalender/Weekly → Daily (`PDH/PDL`, `Origin → DOL`, `1 Garis Invalidasi`) → `H1` (`Dealing Range` & `1–2 POI` hasil 4 saringan) → `M15` (`Asia Range & STH/STL`) → `M5` (`Sweep + CISD/MSS` di Killzone) → Risiko `≤ 1%` terkalibrasi spread**.',
        'Standar **Chart Bersih maksimal 5 elemen** — hasil akhirnya harus ringkas menjadi **1 Skenario Bias, 1 DOL, 1–2 POI terkuat, 1 Garis Invalidasi tertulis, dan 1 Model Fokus**.',
        'Memilih **Bias Netral** saat *inside bar* dan memprioritaskan **Protokol News Lock (`-15m / +30m`)** di atas sinyal teknikal apa pun adalah tanda kedewasaan trader mandiri.',
        'Begitu **Garis Invalidasi `H1`** ditembus oleh Body Close, batalkan skenario bias lama secara objektif tanpa tawar-menawar.'
      ],
      bridgeNext: 'Selamat! Anda telah menuntaskan seluruh **36 Bab Kurikulum Amy FX Academy**. Langkah selanjutnya adalah menerapkan **Protokol 100 Sample** secara nyata: bandingkan pemetaan chart kosong Anda melawan analisis otomatis di **Cockpit Mapping**, kumpulkan **50 Sample Backtest di Candle Replay**, dan evaluasi **Profit Factor** serta kebocoran disiplin di **Jurnal Trading**.',
      practiceCta: {
        label: 'Bandingkan Mapping Mandiri Anda di Cockpit Mapping',
        description: 'Uji hasil peta mandiri dari chart kosong Anda melawan pembacaan struktur, POI, dan verifikasi live di Cockpit Mapping Amy FX Pro.',
        href: '../mapping/index.html'
      },
      conceptBlocks: [
        {
          heading: 'Protokol 6 Langkah Mapping Mandiri (Zero-Indicator · 10 Menit)',
          paragraphs: [
            'Bab 36 merangkai seluruh Bab 01–35 menjadi satu pipeline Top-Down 10 menit dari chart kosong: (1) Kalender/News Lock & Weekly Profile, (2) Daily PDH/PDL, NWOG, IPDA 20D, Origin → DOL & Garis Invalidasi, (3) H1 Dealing Range, MMXM & 1–2 POI terkuat, (4) M15 Asia Range & STH/STL, (5) M5 Sweep + CISD/MSS di Killzone, dan (6) Lot ≤ 1% + SL spread + TP1/TP2.',
            'Chart dijaga tetap bersih maksimal 5 elemen dengan kewenangan menetapkan Bias Netral dan tunduk mutlak pada Protokol News Lock (-15m/+30m).'
          ]
        }
      ],
      mappingSteps: [
        'Bersihkan chart XAU/USD dari semua indikator lalu cek News Lock (Kalender Ekonomi) serta posisi hari di Weekly Profile.',
        'Di Daily, tandai PDH/PDL, PWH/PWL, NWOG, IPDA 20D dan tulis 1 Skenario Bias + 1 Target DOL + 1 Garis Invalidasi H1 (atau Bias Netral bila inside bar).',
        'Di H1, tarik Dealing Range & pastikan sisi kurva MMXM, lalu pangkas POI dengan 4 saringan menjadi maksimal 1–2 zona terbaik di Discount/Premium.',
        'Di M15, tandai Asia Range & Short-Term Liquidity (STH/STL) di depan POI pilihan untuk target pengamatan Sweep.',
        'Di M5 saat Killzone/Macro, tunggu Sweep + CISD/MSS sesuai 1 Model Fokus (lolos 5× Ya), lalu pasang Lot ≤ 1% terkalibrasi Bid/Ask.'
      ],
      decisionTree: [
        {
          condition: 'Daily & H1 terkurung inside bar di tengah range tanpa dominasi arah.',
          action: '**Tetapkan Bias Netral** — hindari menebak; tunggu sesi London menyapu Asia High atau Asia Low sebagai penentu arah.'
        },
        {
          condition: 'Seluruh 5 langkah teknikal sudah sempurna, tetapi 8 menit lagi rilis US CPI/NFP.',
          action: '**Patuhi News Lock (`-15m / +30m`)** — batalkan eksekusi dan tunggu 30 menit pasca-rilis hingga spread & struktur stabil.'
        },
        {
          condition: 'Candle H1 menutup Body Close menembus garis Invalidasi yang Anda tulis pagi tadi.',
          action: '**Batalkan skenario awal seketika** — lawan Bias Subjektif dengan berhenti memaksakan arah yang sudah invalid.'
        }
      ],
      validRules: [
        'Chart mapping harian dijaga bersih maksimal 5 elemen (PDH/PDL & DOL, Asia Range & STH/STL, 1–2 POI, 1 Garis Invalidasi, dan area Trigger M5).',
        'Selalu bergerak Top-Down (Weekly/Daily → H1 → M15 → M5) serta tunduk penuh pada Garis Invalidasi H1 dan News Lock.'
      ],
      invalidRules: [
        'Bottom-Up mapping: langsung membuka M5 di jam sepi tanpa mengecek Daily/H1 lalu menjual ke arah Asia Low / H1 Discount.',
        'Mengubah-ubah Garis Invalidasi atau mencari alasan mempertahankan bias lama setelah H1 close menembusnya.'
      ],
      xauScenario: {
        context: 'Rabu 13:40 WITA / 12:40 WIB (Chart Polos): Daily Origin Sweep PDL → DOL PDH 2.674,00 (Batal bila H1 close < 2.650,00); H1 Discount POI 2.654–2.656,50 + Asia Low 2.657,00.',
        steps: [
          'London Macro 14:35 WITA: sweep Asia Low 2.657,00 → sentuh POI 2.655,20 (+ Bullish SMT XAG) → M5 CISD + BISI.',
          'Buy 2.656,50, SL 2.653,00 ($3,50 / 0,75% risiko) → TP1 2.663,50 (+$7,00 / 2,00R Partial & BEP+), TP2 PDH 2.674,00 (+$17,50 / 5,00R).'
        ]
      },
      failedCase: {
        title: 'Kasus Gagal: Bottom-Up Mapping & Memelintir Garis Invalidasi',
        context: 'Trader langsung membuka M5 pukul 13:50 WITA menjual micro-break menuju Asia Low 2.657, lalu setelah kena SL terus melawan bias Bullish harian.',
        whyFailed: 'Menjual tepat ke dalam area SSL Asia Low + H1 Discount POI yang merupakan tempat pembalikan pembeli institusional menuju PDH 2.674.'
      },
      goldenRules: [
        'Chart bersih mendukung pikiran jernih: 1 Bias tertulis, 1 DOL, 1–2 POI, 1 Garis Invalidasi, dan 1 Model Fokus.',
        'Kemandirian seorang trader terukur saat ia mampu membuat peta yang konsisten di atas chart kosong lalu mengujinya disiplin lewat 100 sampel jurnal.'
      ],
      quiz: [
        {
          question: 'Urutan baku **Top-Down Mapping Mandiri 10 Menit** dari chart XAU/USD kosong tanpa indikator adalah...',
          options: [
            '`M1 → M5 → M15` → baru mengecek Daily setelah terkena SL',
            '**Data/Weekly Profile → Daily (`PDH/PDL`, `Origin → DOL`, `Invalidasi`) → H1 (`Dealing Range/MMXM` & `1–2 POI`) → M15 (`Asia Range & STH/STL`) → M5 (`Sweep + CISD/MSS` di Killzone) → Risiko `≤ 1%`**',
            'Memasang 6 indikator oscillator terlebih dahulu sebelum menggambar kotak FVG',
            'Menggambar 15 kotak FVG di M5 lalu memilih yang paling dekat harga berjalan'
          ],
          answerIndex: 1,
          explanation: 'Alur Top-Down selalu mengunci konteks makro, waktu, Liquidity besar, dan batas invalidasi sebelum turun ke M15 dan pemicu M5.'
        },
        {
          question: 'Pukul `08:30 WITA` saat melakukan mapping Daily & H1, pasar terkunci *inside bar* di tengah range tanpa dominasi bias yang jelas. Sikap paling profesional adalah...',
          options: [
            'Menebak salah satu arah secara acak supaya tetap memiliki transaksi pagi itu',
            'Menetapkan **Bias Netral** secara tertulis dan menunggu pembukaan sesi London menyapu `Asia High` atau `Asia Low` terlebih dahulu untuk membuka arah',
            'Menaikkan ukuran lot supaya profit cepat meski struktur datar',
            'Membuka Buy dan Sell sekaligus pada harga yang sama'
          ],
          answerIndex: 1,
          explanation: 'Mengakui kondisi netral mencegah pemaksaan setup berprobabilitas rendah saat konteks HTF belum berpihak.'
        },
        {
          question: 'Anda melihat 4 Bullish FVG berbeda di H1/M15 dalam satu kaki naik. Kriteria saringan mana yang paling tepat untuk memilih **1 POI Utama** sebelum menghapus sisanya?',
          options: [
            'Pilih FVG tertinggi yang berada di area `90%` Premium',
            'Pilih FVG yang **masih Fresh, di zona Discount (`< 50%`), punya Asia Low / SSL tepat di depannya sebagai bahan bakar sweep, serta didukung konfluensi** (`OTE` / `Unicorn` / `BPR`)',
            'Pasang Buy Limit serentak di keempat FVG tanpa filter',
            'Pilih FVG yang sudah tertembus body dua kali sebelumnya'
          ],
          answerIndex: 1,
          explanation: 'Keempat saringan menyaring POI berprobabilitas tinggi: lokasi diskon benar, kesegaran zona, ada Liquidity di depannya untuk disapu, dan konfluensi ganda.'
        },
        {
          question: 'Apa fungsi krusial menuliskan **1 Garis Invalidasi `H1`** secara eksplisit pada awal mapping pagi?',
          options: [
            'Agar grafik tampak rumit seperti milik analis profesional',
            'Sebagai pagar objektif anti-bias subjektif — begitu `H1` menutup body menembus garis tersebut, skenario bias lama otomatis batal sehingga Anda tidak bertahan melawan pasar',
            'Sebagai titik untuk menggandakan ukuran lot (*martingale*) saat ditembus',
            'Hanya hiasan opsional untuk hari Jumat'
          ],
          answerIndex: 1,
          explanation: 'Garis Invalidasi mencegah ego mempertahankan asumsi yang sudah dipatahkan oleh struktur harga aktual.'
        },
        {
          question: 'Seluruh 5 langkah mapping (Bias, DOL, POI Discount, Sweep Asia Low, Killzone) sudah selaras sempurna, namun kalender menunjukkan **8 menit lagi rilis data US CPI (High Impact)**. Keputusan final yang tepat adalah...',
          options: [
            'Segera menekan entry sekarang sebelum berita keluar agar mendapat posisi awal',
            '**Menahan entry sesuai aturan mutlak Protokol News Lock (`-15 menit` s.d. `+30 menit`)** lalu meninjau ulang setelah volatilitas dan spread kembali stabil',
            'Menghapus Stop Loss sementara lalu memasangnya kembali setelah CPI rilis',
            'Pindah ke grafik M1 untuk menebak arah detik rilis data'
          ],
          answerIndex: 1,
          explanation: 'Pelebaran spread ekstrem dan slippage saat rilis CPI/NFP/FOMC melampaui struktur teknikal mana pun; News Lock selalu memegang prioritas tertinggi.'
        }
      ]
    }
  ];

  return Object.freeze({ LEVELS, LESSONS });
});
