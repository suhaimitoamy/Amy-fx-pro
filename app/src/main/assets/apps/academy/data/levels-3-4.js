/* Amy FX Academy — Level 3 & Level 4 (Pelajaran 11–20)
 * Kurikulum Zero to Scalper ICT XAU/USD (Standar Waktu WITA)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AmyAcademyPart2 = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const LEVELS = [
    {
      id: 3,
      code: 'Level 03',
      title: 'Mesin Pengiriman Harga ICT (PD Array)',
      tagline: 'Kuasai jejak algoritma sejati: Displacement, FVG + 50% CE, Order Block + Mean Threshold, CISD vs MSS, dan Premium/Discount.'
    },
    {
      id: 4,
      code: 'Level 04',
      title: '4 Model Entry Scalper A+',
      tagline: 'Ubah teori jadi eksekusi presisi dengan 4 playbook utama: Sweep-FVG, Order Block Sniper, Inversion FVG, dan Turtle Soup.'
    }
  ];

  const LESSONS = [
    // ═══════════════════════════════════════════════════════════════
    // BAGIAN IV — MESIN ZONA ENTRY ICT (PD ARRAYS): BAB 18, 19, 21, 23, 24
    // (Bab 20 berada di bawah dalam file ini; Bab 22 ada di mastery-advanced.js)
    // ═══════════════════════════════════════════════════════════════
    {
      id: 'displacement-jejak-institusi',
      number: 18,
      levelId: 3,
      title: 'Displacement: Mengenali Jejak Dorongan Institusi yang Sah',
      subtitle: 'Panduan mendalam mekanisme repricing institusional di balik Displacement, 4 parameter objektif (Body ≥65%, FVG, Pematahan Struktur, Konteks Sweep/Killzone), matematika R:R mengejar ujung candle vs retracement FVG, 3 pengecualian candle besar, dan checklist verifikasi.',
      readMinutes: 13,
      diagramId: 'displacement-signature',
      bookFormat: true,
      diagramAfterSection: 1,
      summary: 'Kuasai Displacement sebagai fondasi seluruh PD Array ICT: mengapa algoritma meninggalkan Imbalance (*FVG*) saat *repricing*, 4 parameter objektif pembeda Displacement sah vs pergerakan merayap, 4 langkah verifikasi di XAU/USD, perbandingan R:R Market Order di ujung candle vs Buy Limit FVG, serta 3 pengecualian candle besar.',
      bookSections: [
        {
          number: '18.1',
          heading: 'Mekanisme Institusional di Balik Displacement: Mengapa Harga Melompat Cepat?',
          shortTitle: 'Mekanisme Displacement',
          paragraphs: [
            '**Displacement** adalah dorongan harga yang sangat cepat, tegas, dan satu arah—dibentuk oleh 1 hingga 3 batang candle berbadan dominan (*strong body*) dengan *Wick* berlawanan yang minimal—yang mematahkan level struktur penting sekaligus meninggalkan celah ketidakseimbangan harga (**`Fair Value Gap / FVG`**).',
            'Sebelum menggambar kotak `FVG`, `iFVG`, `Order Block`, atau `Breaker Block` di grafik `XAU/USD`, **Displacement** adalah saringan paling mendasar yang wajib dipenuhi terlebih dahulu. Mengapa *Displacement* menjadi jejak khas uang institusi? Karena bank besar dan algoritma *IPDA* tidak mendorong harga seperti trader ritel. Ketika algoritma selesai mengumpulkan Liquidity lawan (*Sweep SSL/BSL*), ia melakukan *repricing* agresif dengan menyapu habis antrean limit di buku order sehingga harga melompat cepat sebelum trader ritel sempat bereaksi. Celah kosong di belakang dorongan cepat itulah tanda tangan objektif bahwa uang besar baru saja masuk pasar.',
            'Sebaliknya, penembusan level yang berjalan lambat dalam deretan 6–10 candle kecil berhimpitan tanpa celah `FVG` menunjukkan pasar hanya digerakkan oleh arus ritel yang ragu-ragu—dan sangat rentan berbalik arah.'
          ]
        },
        {
          number: '18.2',
          heading: 'Empat Parameter Objektif: Displacement Sah vs Pergerakan Merayap',
          shortTitle: '4 Parameter Displacement',
          paragraphs: [
            'Pada pasar emas yang fluktuatif, tidak semua candle hijau atau merah yang agak panjang adalah *Displacement*. Gunakan **4 parameter objektif** berikut untuk menyaring dorongan institusi yang sah dari pergerakan merayap:'
          ],
          table: {
            caption: 'Matriks Evaluasi: Displacement Sah vs Pergerakan Merayap (Skip)',
            headers: ['Parameter Evaluasi', 'Displacement Sah (Valid)', 'Pergerakan Merayap / Lemah (Skip)', 'Makna Arus Order Institusional'],
            rows: [
              ['**1. Proporsi & Dominasi Body**', '`1–3` candle dengan body dominan (`≥ 65%` dari tinggi total) dan ukuran `1,5×–2×` rata-rata candle konsolidasi sebelumnya.', 'Deretan `5–9` candle kecil saling bertumpuk dengan banyak *Wick* panjang atas-bawah.', 'Menunjukkan injeksi order institusional satu arah secara serentak tanpa perlawanan berarti.'],
              ['**2. Meninggalkan Celah (`FVG`)**', 'Wajib mencetak **Fair Value Gap (`FVG`)** yang bersih (`≥ $0,80–$1,00` di M5/M15 Gold) di belakang kaki dorongan.', 'Tidak ada celah; ujung *wick* candle ke-3 menutup rapat bertemu *wick* candle ke-1.', 'Repricing berlangsung terlalu cepat sehingga sisi order berlawanan belum sempat terisi penuh.'],
              ['**3. Dampak Struktur Nyata**', 'Menutup **Body Close** menembus *Swing High/Low* (`BOS`/`MSS`) atau garis `Open` rangkaian lawan (`CISD`).', 'Berjalan di dalam rentang lama atau hanya menusuk swing dengan *wick* lalu kembali masuk.', 'Membuktikan komitmen riil menggeser kendali pasar menuju `DOL`, bukan sekadar pantulan sesaat.'],
              ['**4. Konteks Sweep & Killzone**', 'Muncul tepat sesudah **Liquidity Sweep** (`Asia H/L`, `PDH/PDL`) atau sentuhan **POI HTF** di dalam jam **Killzone**.', 'Muncul acak di tengah konsolidasi sepi sesi Asia atau pada *Dead Zone* tanpa pemicu Liquidity.', 'Liquidity lawan telah diserap sebagai bahan bakar sebelum dorongan ekspansi diluncurkan.']
            ]
          }
        },
        {
          number: '18.3',
          heading: 'Empat Langkah Praktis Memverifikasi Displacement di Grafik XAU/USD',
          shortTitle: '4 Langkah Verifikasi',
          paragraphs: [
            'Setiap kali melihat lonjakan candle di `XAU/USD` (`M15` atau `M5`), tahan diri Anda dari menekan tombol order dan jalankan 4 langkah verifikasi berurutan ini:',
            '1. **Cek Pemicu & Jendela Waktu:** Pastikan dorongan tersebut lahir setelah harga menyapu Liquidity Pool (`Asia H/L`, `PDH/PDL`, `SSL/BSL`) atau memitigasi `POI HTF`, serta berada di dalam jendela **Killzone** (bukan di detik rilis `News Lock`).',
            '2. **Ukur Proporsi Body (`≥ 65%`):** Periksa apakah 1–3 candle pendorong benar-benar memiliki badan penuh yang mencolok (`1,5×–2×` candle sebelumnya), bukan candle dengan *wick* panjang di kedua sisi.',
            '3. **Konfirmasi Pematahan Struktur + FVG:** Pastikan dorongan tersebut menutup *body* melewati level struktur (`BOS`/`MSS`/`CISD`) **sekaligus** meninggalkan celah `FVG` bersih di belakangnya.',
            '4. **Kunci Zona Retracement (Bukan Ujung Candle):** Setelah ketiga syarat di atas lulus, barulah Anda menandai `FVG` atau `Order Block` yang terbentuk di kaki dorongan tersebut sebagai rencana entry saat harga terkoreksi.'
          ]
        },
        {
          number: '18.4',
          heading: 'Matematika R:R: Mengapa Dilarang Mengejar Ujung Candle Displacement',
          shortTitle: 'Bahaya Kejar Ujung Candle',
          paragraphs: [
            'Penyakit paling umum setelah trader belajar mengenali *Displacement* adalah **takut ketinggalan kereta (*FOMO*)**: melihat 2 candle `M5` hijau melesat `$7`, lalu langsung menekan **Market Buy** tepat di puncak candle yang baru saja tertutup.',
            'Ingat pembagian tugas baku dalam ICT: **Displacement bertugas mengonfirmasi arah, sedangkan Retracement (koreksi kembali ke `FVG` atau `OB` di area Discount/Premium) bertugas memberi titik entry berisiko sempit dengan rasio `R:R` minimal `1 : 2`.** Perhatikan perbedaan angka nyata pada `XAU/USD` berikut:'
          ],
          exampleBox: {
            title: 'Studi Kasus XAU/USD: Market Buy di Ujung Candle vs Buy Limit di FVG',
            rows: [
              {
                label: 'Situasi Grafik (`M5` Sesi London · 15:20 WITA / 14:20 WIB)',
                detail: 'Gold menyapu `Asia Low` di `2.642,00`. Muncul 2 candle bullish `M5` berbadan dominan melaju cepat dari `2.642,00` ke **`2.649,00`** (`+$7,00` dalam 10 menit), memecah Swing High `2.646,50`, dan meninggalkan **Bullish FVG di `2.644,00 – 2.646,50`**. Target `DOL` terdekat berada di `Asia High 2.656,00`.'
              },
              {
                label: 'Trader A — FOMO Market Buy di Ujung Candle (`2.649,00`)',
                detail: 'Masuk di `2.649,00` dengan SL struktural di bawah titik sweep `2.641,50` → jarak risiko melebar menjadi **`$7,50` (`75 pips`)**. Sisa jarak menuju `2.656,00` tinggal **`+$7,00`** → rasio **`R:R = 1 : 0,93`** (lebih besar risiko daripada target!) dan akun langsung terseret *floating minus* saat koreksi wajar turun ke FVG.'
              },
              {
                label: 'Trader B — Sabar Buy Limit di Tengah FVG (`2.645,50`)',
                detail: 'Menunggu harga melakukan *rebalance* ke FVG dengan Buy Limit di **`2.645,50`** dan SL struktural yang sama di `2.641,50` → jarak risiko menyusut menjadi **`$4,00` (`40 pips`)**. Potensi profit menuju `2.656,00` meningkat menjadi **`+$10,50` (`+105 pips`)** → **`R:R = 1 : 2,62`**!'
              }
            ]
          }
        },
        {
          number: '18.5',
          heading: 'Tiga Pengecualian Kritis: Candle Besar yang Bukan Sinyal Displacement',
          shortTitle: '3 Pengecualian Candle Besar',
          paragraphs: [
            'Di pasar `XAU/USD`, ukuran candle yang besar belum tentu aman diperlakukan sebagai sinyal entry. Saring ketat **3 pengecualian** berikut sebelum menandai zona:',
            '1. **Lonjakan Detik Rilis Berita High Impact (`CPI` / `NFP` / `FOMC`):** Candle `$15` dalam 60 detik saat rilis data ekonomi dipicu penarikan Liquidity (*Liquidity Void*) dan pelebaran spread ekstrem. Patuhi **Protokol News Lock (Bab 17)**: tunggu 15–30 menit hingga spread normal sebelum mengevaluasi struktur.',
            '2. **Candle Panjang Tunggal di Tengah Konsolidasi Asia Tanpa Sweep:** Satu candle agak tebal pukul `10:30 WITA` di dalam kotak Asia tanpa didahului sweep atau sentuhan POI HTF sering kehabisan tenaga lalu terseret kembali ke `50%` range.',
            '3. **Exhaustion Move (Dorongan Penghabisan di Ujung Target DOL):** Jika `XAU/USD` sudah bergerak searah `$25–$35` sepanjang sesi lalu mencetak satu candle raksasa yang langsung menabrak target `PDH`/`PWH`, dorongan itu kerap menjadi fase penutupan order (*climax/exhaustion*) yang rawan dibanting balik oleh profit-taking institusional.'
          ]
        },
        {
          number: '18.6',
          heading: 'Jebakan Wick Panjang, Rasio 5-Bar vs Multi-Candle Displacement & Checklist',
          paragraphs: [
            'Jebakan klasik lain di `XAU/USD` adalah **candle dengan *wick* panjang yang menyumbang >50% tinggi candle** (misalnya candle naik `$6`, tetapi separuhnya berupa *Upper Wick* karena ditolak `Supply`). Secara sekilas terlihat besar, padahal *body*-nya tipis (`< 50%`). Itu bukan *Displacement*, melainkan tanda penolakan! Selalu pastikan penutupan badan candle tebal dan bersih di dekat ujungnya.',
            'Sebaliknya, pahami juga **Multi-Candle Displacement & Uji Rasio 5-Bar**: dorongan institusional tidak harus selalu berupa satu candle marubozu tunggal `$8`. Rangkaian **`2–3` candle sewarna berurutan** yang masing-masing berbadan tebal (`≥ 65%` body, tanpa *wick* lawan panjang) dan berukuran `1,5×–2×` rata-rata `5` batang candle konsolidasi sebelumnya **tetap sah sebagai Displacement penuh** selama rangkaian tersebut menembus struktur dan melahirkan celah `FVG` bersih. Justru dorongan 2–3 candle terstruktur semacam ini jauh lebih sehat daripada satu lonjakan jarum ekstrem akibat *News Climax*.'
          ],
          callout: {
            tone: 'warn',
            kicker: 'Aturan Inti',
            title: 'Tidak Ada Displacement = Tidak Ada Zona Entry Berkualitas',
            body: 'Jadikan **Displacement** sebagai gerbang saringan pertama sebelum menandai FVG, iFVG, Order Block, Breaker Block, atau MSS. Pastikan selalu:\n☐ Apakah didahului **Sweep Liquidity / POI HTF** di jam **Killzone**?\n☐ Apakah **body candle dominan (`≥ 65%`)** dan bukan *wick* penolakan?\n☐ Apakah dorongan mencetak **FVG** sekaligus **mematahkan struktur (`BOS`/`MSS`/`CISD`)**?\n☐ Apakah saya menunggu **retracement**, bukan mengejar ujung candle?'
          }
        }
      ],
      keyTakeaways: [
        '**Displacement** adalah dorongan cepat 1–3 candle berbadan dominan (`≥ 65%` body, `1,5×–2×` candle konsolidasi) yang memecah struktur dan wajib meninggalkan **Fair Value Gap (`FVG`)** pasca-Sweep atau sentuhan POI HTF.',
        'Pergerakan merayap 5–9 candle kecil bertumpuk tanpa `FVG` menunjukkan komitmen institusional yang lemah dan harus dilewati (*skip*).',
        '**Displacement mengonfirmasi arah; retracement memberikan harga masuk:** mengejar Market Order di ujung candle memperlebar jarak SL dan merusak `R:R` di bawah `1 : 1`, sedangkan menunggu pullback ke `FVG`/`OB` menjaga `R:R ≥ 1 : 2`.',
        'Saring 3 pengecualian candle besar (`News Lock` rilis CPI/NFP, candle acak Asia tanpa sweep, dan *Exhaustion Move* tepat di target `PDH/PWH`) serta tolak candle ber-wick penolakan >50%.'
      ],
      bridgeNext: 'Tanda tangan paling jelas dari Displacement yang sah adalah celah ketidakseimbangan harga 3 candle yang tertinggal di belakangnya. Cara menggambar, mengukur garis keseimbangan `50% CE`, dan memilih kotak terbaik saat muncul Multi-FVG dibahas tuntas di **Bab 19: Fair Value Gap (BISI/SIBI), 50% Consequent Encroachment & Memilih Multi-FVG**.',
      practiceCta: {
        label: 'Amati Displacement Live di Chart Gold',
        description: 'Buka Chart Gold M5/M15 di Mapping Cockpit dan bedakan candle dorongan dominan yang mencetak FVG dari deretan candle merayap.',
        href: '../mapping/index.html'
      },
      conceptBlocks: [
        {
          heading: 'Displacement Sebagai Syarat Validasi Seluruh PD Array ICT',
          paragraphs: [
            'Displacement adalah repricing cepat 1–3 candle berbadan dominan (≥ 65% body, 1,5×–2× candle konsolidasi) pasca-sweep Liquidity atau sentuhan POI HTF yang memecah struktur (BOS/MSS/CISD) sekaligus meninggalkan Fair Value Gap (FVG).',
            'Displacement mengonfirmasi arah, sedangkan retracement ke FVG/OB memberikan titik masuk berisiko ringkas dengan R:R ≥ 1 : 2. Saring lonjakan detik rilis berita, gerakan acak Asia, dan exhaustion move di target DOL.'
          ]
        }
      ],
      mappingSteps: [
        'Pastikan harga baru saja melakukan Liquidity Sweep (Asia/PDH/PDL) atau menyentuh POI HTF di dalam jam Killzone (bukan di jendela News Lock).',
        'Verifikasi 1–3 candle berbadan dominan (≥ 65% body, bukan wick penolakan >50%) yang menembus struktur terdekat dan mencetak celah FVG.',
        'Jangan kejar ujung candle; tandai FVG atau Order Block di belakang Displacement untuk rencana entry saat retracement.'
      ],
      decisionTree: [
        {
          condition: 'Harga menembus Swing High dengan 6 candle kecil saling tumpang tindih tanpa FVG.',
          action: 'SKIP — tidak ada Displacement yang sah; penembusan merayap sangat rentan gagal.'
        },
        {
          condition: 'Muncul candle besar $15 tepat pada menit rilis US CPI pukul 20:30 WITA (19:30 WIB).',
          action: 'Patuhi Protokol News Lock (-15m s.d. +30m); jangan langsung menganggap lonjakan rilis berita sebagai sinyal Displacement untuk dikejar.'
        },
        {
          condition: 'XAU/USD sudah reli +$30 sepanjang hari dan mencetak candle besar terakhir menabrak tepat ke PDH/PWH.',
          action: 'Waspadai Exhaustion Move di ujung target DOL — hindari mengejar entry searah di puncak ekspansi.'
        }
      ],
      validRules: [
        'Body candle dominan ≥ 65% dan berukuran 1,5×–2× lebih besar dari candle konsolidasi sebelumnya.',
        'Meninggalkan Fair Value Gap (FVG) yang bersih serta memecahkan level struktur (BOS/MSS/CISD) di dalam konteks Killzone.'
      ],
      invalidRules: [
        'Penembusan merayap tanpa FVG, candle ber-wick penolakan >50%, atau muncul acak di konsolidasi Asia tanpa Liquidity Sweep.',
        'Mengejar Market Order di ujung candle Displacement yang sudah bergerak jauh sehingga memperlebar jarak SL.'
      ],
      xauScenario: {
        context: 'Sesi London (15:20 WITA / 14:20 WIB): Sweep Asia Low 2.642,00 diikuti 2 candle M5 bullish dominan ke 2.649,00 mencetak FVG 2.644,00–2.646,50.',
        steps: [
          'Konfirmasi 4 bukti Displacement terpenuhi (pemicu sweep di Killzone, body ≥ 65%, pecah swing 2.646,50, terbentuk FVG bersih).',
          'Pasang Buy Limit di 2.645,50 dengan SL struktural 2.641,50 ($4,00) menuju target Asia High 2.656,00 (+$10,50, R:R 1 : 2,62).'
        ]
      },
      failedCase: {
        title: 'Kasus Gagal: Entry di Ujung Candle Displacement',
        context: 'Trader membuka Market Buy di 2.649,00 tepat di ujung candle Displacement tanpa menunggu pullback.',
        whyFailed: 'SL melebar menjadi $7,50 sementara sisa target hanya $7,00 (R:R 1 : 0,93) dan posisi langsung mengalami floating minus saat harga melakukan pullback normal ke FVG.'
      },
      goldenRules: [
        'Tidak ada Displacement = Tidak ada zona entry berkualitas = Tidak ada transaksi.',
        'Displacement mengonfirmasi arah; retracement memberikan harga masuk dan R:R yang terukur.'
      ],
      quiz: [
        {
          question: 'Manakah **empat bukti objektif** yang membedakan **Displacement sah** dari pergerakan merayap pada grafik `XAU/USD`?',
          options: [
            'Deretan 6 candle doji kecil + banyak wick + muncul di luar Killzone',
            'Candle berbadan dominan (`≥ 65%` body, `1,5×–2×` rata-rata) + meninggalkan celah **FVG** + mematahkan struktur (`BOS`/`MSS`/`CISD`) + konteks **Sweep/POI HTF di Killzone**',
            'Satu candle hijau di sesi Asia meskipun tidak meninggalkan FVG',
            'Indikator osilator menyentuh area jenuh beli'
          ],
          answerIndex: 1,
          explanation: 'Displacement yang sah selalu menggabungkan body candle dominan (≥ 65%), celah Imbalance (FVG), pematahan struktur, serta konteks Sweep/POI HTF di jam Killzone.'
        },
        {
          question: 'Harga `XAU/USD` menembus Swing High `M5` dengan 7 candle kecil merayap yang saling bertumpuk tanpa meninggalkan `FVG`. Apa keputusan yang tepat?',
          options: [
            'Langsung membuka Market Buy karena level sudah tertembus',
            '**Lewati (*Skip*)** karena pergerakan merayap tanpa Displacement menunjukkan komitmen institusi yang lemah dan rawan gagal',
            'Menggandakan ukuran lot agar cepat mencapai target',
            'Menghapus Stop Loss agar tidak mudah tersentuh'
          ],
          answerIndex: 1,
          explanation: 'Tanpa Displacement dan FVG, penembusan merayap menandakan dorongan lemah yang sangat rentan berbalik arah.'
        },
        {
          question: 'Setelah sweep `Asia Low 2.642,00`, `XAU/USD` melonjak dengan Displacement ke `2.649,00` (`FVG` di `2.644,00–2.646,50`, target `Asia High 2.656,00`). Mengapa kita menunggu pullback ke `FVG` alih-alih mengejar Market Buy di `2.649,00`?',
          options: [
            'Karena MT5 tidak mendukung Market Buy saat sesi London',
            'Karena mengejar ujung candle memperlebar SL menjadi `$7,50` dan merusak `R:R` (`1 : 0,93`), sedangkan menunggu pullback ke `FVG` (`2.645,50`) menekan risiko menjadi `$4,00` dengan `R:R 1 : 2,62`',
            'Karena harga tidak pernah melanjutkan tren setelah Displacement',
            'Karena FVG hanya berlaku menjelang penutupan hari Jumat'
          ],
          answerIndex: 1,
          explanation: 'Displacement mengonfirmasi arah, sementara retracement ke FVG/OB memberikan titik entry berisiko sempit dengan rasio R:R jauh lebih sehat.'
        },
        {
          question: 'Manakah candle besar berikut yang **TIDAK** boleh langsung diperlakukan sebagai sinyal entry Displacement normal?',
          options: [
            'Dorongan M5 dominan pasca-sweep Asia Low di sesi London yang mencetak MSS + FVG',
            'Lonjakan `$15` tepat pada menit rilis berita **US CPI / NFP** (*News Lock*), candle acak di sesi Asia tanpa sweep, atau **Exhaustion Move** yang langsung menabrak target `PDH`/`PWH`',
            'Dorongan M15 bersih setelah harga menyentuh H1 Order Block di NY AM Killzone',
            'Dorongan 2 candle dominan pasca-sweep PDL pada jendela Silver Bullet'
          ],
          answerIndex: 1,
          explanation: 'Lonjakan detik rilis berita High Impact USD berada dalam jendela News Lock, sedangkan dorongan akhir yang menabrak target DOL sering berupa exhaustion move.'
        },
        {
          question: 'Muncul satu candle bullish panjang `$6,00` di `M5`, namun **`55%` dari total tingginya berupa Upper Wick** karena ditolak Supply. Apakah candle tersebut memenuhi syarat *Displacement*?',
          options: [
            'Ya, selama panjang totalnya besar tidak peduli ukuran wick-nya',
            '**Tidak** — karena porsi *body*-nya di bawah `65%` dan *Upper Wick* panjang menunjukkan adanya **penolakan (rejection)**, bukan dorongan dominan satu arah',
            'Ya, dan langsung pasang lot 3× lipat',
            'Hanya berlaku jika spread di atas `$1,00`'
          ],
          answerIndex: 1,
          explanation: 'Displacement menuntut proporsi body dominan (≥ 65%); candle dengan *Wick* penolakan >50% justru menunjukkan perlawanan keras di area ujung.'
        }
      ]
    },
    {
      id: 'fvg-bisi-sibi-ce-50',
      number: 19,
      levelId: 3,
      title: 'Fair Value Gap (BISI/SIBI), 50% Consequent Encroachment & Memilih Multi-FVG',
      subtitle: 'Panduan mendalam mekanisme Liquidity di balik Fair Value Gap (BISI & SIBI), cara ukur presisi 3 candle + saringan lebar minimal XAU/USD, aturan validasi 50% Consequent Encroachment (CE), klasifikasi 4 jenis FVG saat muncul Multi-FVG, serta studi kasus lengkap sesi London.',
      readMinutes: 13,
      diagramId: 'fvg-ce-anatomy',
      bookFormat: true,
      diagramAfterSection: 1,
      summary: 'Kuasai Fair Value Gap secara menyeluruh: mekanisme ketidakseimbangan BISI/SIBI, cara ukur 3 candle + filter lebar minimum Gold (≥ $0,80–$1,00), garis keseimbangan 50% Consequent Encroachment (CE), aturan menyaring Multi-FVG (Breakaway, Measuring, Discount/Origin, Exhaustion), serta studi kasus XAU/USD.',
      bookSections: [
        {
          number: '19.1',
          heading: 'Mengapa Algoritma Wajib Kembali Mengisi Celah? (Mekanisme BISI & SIBI)',
          shortTitle: 'Struktur BISI & SIBI',
          paragraphs: [
            '**Fair Value Gap (`FVG`)** adalah celah ketidakseimbangan harga (*Price Imbalance / Inefficiency*) pada pola 3 candle yang tertinggal di belakang dorongan **Displacement** (berbentuk **`BISI`** saat dorongan naik dan **`SIBI`** saat dorongan turun), dengan titik tengah `50%` yang disebut **Consequent Encroachment (`CE`)**. Ketika harga melaju terlalu cepat ke satu arah dalam satu batang candle, hanya sisi pembeli (atau penjual saja) yang terlayani secara penuh di rentang harga tersebut.',
            'Dalam teori pengiriman harga efisien (*IPDA*), pasar menyukai keseimbangan dua arah. Oleh karena itu, celah yang belum terisi dua arah bertindak sebagai magnet internal (**`IRL`**) yang menarik harga mundur sementara (*retracement*) untuk mengisi ulang order institusi yang tertinggal sebelum melaju kembali menuju `ERL`.',
            'Setiap `FVG` selalu diukur dari **3 batang candlestick berurutan** (`Candle 1`, `Candle 2` = batang Displacement, dan `Candle 3`):',
            '1. **Bullish FVG — `BISI`** (*Buyside Imbalance, Sellside Inefficiency*): Terbentuk saat dorongan naik agresif. Celah diukur dari **High (ujung wick atas) Candle 1** hingga **Low (ujung wick bawah) Candle 3**. Karena pada rentang ini hanya terjadi pembelian tanpa penawaran jual yang cukup, saat harga turun kembali ke kotak `BISI`, institusi mempertahankannya untuk melanjutkan kenaikan.',
            '2. **Bearish FVG — `SIBI`** (*Sellside Imbalance, Buyside Inefficiency*): Terbentuk saat dorongan turun agresif. Celah diukur dari **Low (ujung wick bawah) Candle 1** hingga **High (ujung wick atas) Candle 3**. Saat harga naik kembali ke kotak `SIBI`, institusi mempertahankannya sebagai area jual untuk melanjutkan penurunan.'
          ]
        },
        {
          number: '19.2',
          heading: 'Saringan Lebar FVG Realistis di XAU/USD & Pentingnya Status Fresh',
          shortTitle: 'Filter Lebar & Fresh FVG',
          paragraphs: [
            'Pada grafik `XAU/USD` timeframe `M5` dan `M15`, hampir setiap hari muncul puluhan celah kecil antar-*Wick* candle sebesar `$0,10` hingga `$0,30`. Jika Anda menandai semua celah mikro tersebut, layar akan penuh kotak yang tidak bermakna.',
            'Terapkan dua saringan kualitas berikut khusus untuk Gold:',
            '• **Batas Lebar Minimum (`≥ $0,80 – $1,00`):** Pada `M5`/`M15` XAU/USD, prioritaskan FVG dengan lebar celah minimal **`$0,80–$1,00`** (`8–10 pips`) yang lahir dari *Displacement* jelas (`≥ 65%` body). Celah tipis di bawah `$0,50` sering kali hanya *noise* spread atau jeda mikro tanpa bobot institusional.',
            '• **Aturan Sentuhan Pertama (`FRESH` vs Sudah Diuji):** Setiap kotak FVG menyimpan sisa order institusional terbanyak pada **kunjungan pertama (`FRESH`)**. Semakin sering sebuah kotak FVG disentuh bolak-balik (`1×`, `2×`, `3×`), cadangan order penahannya semakin habis terpakai—sehingga risiko jebol pada sentuhan kedua atau ketiga meningkat tajam.'
          ]
        },
        {
          number: '19.3',
          heading: 'Garis 50% Consequent Encroachment (CE): Barometer Sah vs Gagalnya FVG',
          shortTitle: 'Garis 50% CE FVG',
          paragraphs: [
            'Bagaimana cara menilai apakah sebuah FVG masih dihormati oleh institusi atau mulai jebol ketika harga mengujinya? Metodologi ICT memakai titik tengah **`50%`** dari tinggi kotak FVG yang disebut **Consequent Encroachment (`CE`)**.',
            '**Rumus Eksak CE:** `CE = (Batas Atas FVG + Batas Bawah FVG) ÷ 2`. Contoh: bila Bullish FVG (`BISI`) terbentuk pada `2.644,00` (`High C1`) hingga `2.648,00` (`Low C3`), maka garis **`50% CE`** berada tepat di **`2.646,00`**.',
            '**Tiga Jenis Reaksi Harga Terhadap Garis `50% CE`:**',
            '1. **Mantul di Tepi Depan Kotak (Sebelum Menyentuh CE):** Menandakan tekanan tren sangat agresif; harga bahkan tidak sempat masuk hingga separuh celah sebelum langsung melaju ke `DOL`.',
            '2. **Wick Menusuk hingga `50% CE`, namun `Body Close` Bertahan di Sisi Sehat:** Kondisi FVG tetap **valid sangat kuat**! Pada `XAU/USD` yang terkenal dengan *Wick* panjangnya, garis `50% CE` sering menjadi titik entry limit paling presisi untuk mempersempit jarak SL.',
            '3. **Body Close Menembus Penuh Keluar Sisi Belakang Kotak:** Fungsi awal FVG dinyatakan **gagal (*Disrespected*)**. Jika terjadi sesudah *sweep* atau di POI HTF, FVG yang jebol tersebut berpotensi berubah peran menjadi **Inversion FVG (`iFVG`)** yang kita bedah di Bab 20.'
          ]
        },
        {
          number: '19.4',
          heading: 'Klasifikasi 4 Peran FVG & Aturan Memilih Saat Muncul Multi-FVG',
          shortTitle: 'Jenis FVG & Multi-FVG',
          paragraphs: [
            'Dalam satu dorongan impulsif `XAU/USD` sejauh `$12–$20`, sangat sering terbentuk 2 hingga 3 kotak FVG bertumpuk dari bawah ke atas. Trader pemula kerap bingung harus memasang Limit di kotak paling atas, tengah, atau paling bawah. Pahami **4 peran FVG** berikut agar pilihan Anda selalu objektif:'
          ],
          table: {
            caption: 'Klasifikasi 4 Peran FVG & Prioritas Memilih Saat Muncul Multi-FVG di XAU/USD',
            headers: ['Jenis / Lokasi FVG', 'Posisi pada Kaki Dorongan', 'Perilaku Harga di XAU/USD', 'Keputusan Eksekusi'],
            rows: [
              ['**1. Breakaway Gap**', 'FVG pertama yang keluar langsung dari area sweep atau konsolidasi awal.', 'Pada momentum ekstrem sering **tidak diisi penuh** (*left open*); harga hanya menyentuh tepi depannya.', 'Bisa dipantau dengan konfirmasi M5 jika tren sedang sangat cepat (atau bila berada di dekat `OB`).'],
              ['**2. Measuring Gap (Mid-Leg)**', 'FVG di sekitar **pertengahan (`40%–60%`)** jarak ekspansi menuju `DOL`.', 'Sering berperan sebagai titik simetri proyeksi dan bereaksi pada tepi atau garis `50% CE`.', 'Valid dipakai **hanya bila** posisinya tetap berada di sisi **Discount** (Buy) atau **Premium** (Sell).'],
              ['**3. Discount / Origin FVG (Multi-FVG)**', 'FVG terdalam di bawah `50%` (**Discount** untuk Buy) atau di atas `50%` (**Premium** untuk Sell) dekat `OB`/`OTE`.', 'Memberi harga masuk terbaik dengan jarak SL paling ringkas dan rasio `R:R` tertinggi.', '**Prioritas #1!** FVG dangkal di zona salah (misal Buy di 75% Premium) kerap ditembus (*Inducement*) sebelum harga memantul dari FVG Discount.'],
              ['**4. Exhaustion Gap**', 'FVG yang baru lahir ketika harga hampir menabrak target akhir `DOL` (`PDH`/`PDL`/`PWH`).', 'Sangat sering langsung ditembus berbalik arah karena ruang ekspansi hampir nol.', '**SKIP TOTAL** — jangan jadikan pijakan entry di ujung perjalanan harga.']
            ]
          }
        },
        {
          number: '19.5',
          heading: 'Studi Kasus Lengkap XAU/USD: Memilih 1 dari 2 Bullish FVG Bertumpuk',
          shortTitle: 'Studi Kasus Multi-FVG',
          paragraphs: [
            'Perhatikan bagaimana aturan `50% Equilibrium` + `Discount FVG` + `50% CE` menyelamatkan trader dari *Stop Loss* palsu saat muncul dua FVG sekaligus di grafik `M5` Sesi London:'
          ],
          exampleBox: {
            title: 'Seleksi FVG #1 (Premium 75%) vs FVG #2 (Discount 33%) — XAU/USD M5 London',
            rows: [
              {
                label: '1. Peta Dorongan (`15:25 WITA` / `14:25 WIB`)',
                detail: 'Pasca-sweep `Asia Low 2.640,00`, XAU/USD mencetak `MSS` naik ke `2.652,00` (total kaki dorongan `$12,00`, titik **`50% Equilibrium = 2.646,00`**). Terbentuk **2 Bullish FVG**: **FVG #1** di `2.648,50 – 2.650,00` (berada di **75% Premium**) dan **FVG #2** di `2.643,00 – 2.645,00` (berada di **33% Discount**, berdekatan dengan `OB`).'
              },
              {
                label: '2. Mengapa FVG #1 Wajib Dilewati (*Skip*)?',
                detail: 'Meskipun FVG #1 tampak rapi, letaknya berada **di atas Equilibrium `2.646,00`** (zona mahal untuk Buy) dan sangat berisiko berfungsi sebagai **Inducement** bagi trader FOMO sebelum harga turun menyeimbangkan zona Discount.'
              },
              {
                label: '3. Eksekusi Presisi pada FVG #2 (Discount)',
                detail: 'Fokus dikunci ke **FVG #2 (`2.643,00 – 2.645,00`)** dengan garis **`50% CE = 2.644,00`**. Pasang Buy Limit di `2.644,50` (atau konfirmasi M1/M5 saat menyentuh `CE`), SL struktural di bawah titik sweep `2.639,20` (risiko **`$5,30`**), target `Asia High 2.656,00` (`+$11,50` → **`R:R 1 : 2,17`**).'
              }
            ]
          }
        },
        {
          number: '19.6',
          heading: 'Nested Multi-TF FVG, Partial vs Full Mitigation & Checklist 4 Langkah',
          paragraphs: [
            'Selaraskan juga peran FVG berdasarkan timeframe-nya: **FVG `H1`/`H4`** berperan sebagai **peta zona pantau utama (`IRL` HTF)** di mana harga cenderung bereaksi keras, sedangkan **FVG `M15`/`M5`** berperan sebagai **pemicu eksekusi presisi** di dalam zona HTF tersebut. Kondisi probabilitas tertinggi disebut **Nested Multi-TF FVG** — yaitu ketika sebuah kotak **FVG `M5` atau `M15` terbentuk tepat bersarang di dalam area FVG `H1`** yang belum termitigasi. Pertemuan dua timeframe pada pita harga yang sama memicu reaksi institusional sangat tajam.',
            'Pahami pula perbedaan **Partial Mitigation (`20%–50%` isi kotak)** vs **Full Mitigation (`100%` isi kotak)**: di pasar Gold yang sedang bertren kuat, algoritma **tidak wajib** mengisi FVG hingga `100%` ke dasar kotak! Sangat sering harga hanya menyentuh tepi depan (`20%–35%`) atau garis `50% CE` lalu langsung melesat. Karena itu, bila tren sangat agresif, utamakan entry di tepi depan kotak atau konfirmasi `M5` alih-alih menunggu *full fill* di dasar terdalam. Waspadai pula dua kesalahan klasik di Gold: **(1) memasang Buy Limit di FVG yang sudah pernah diuji `2–3` kali**, dan **(2) tetap memaksakan entry di FVG yang sudah terhalang `OB/Supply` HTF tepat di depan harga (`HRLR`)**.'
          ],
          callout: {
            tone: 'tip',
            kicker: 'Checklist 4 Langkah Pemetaan FVG Berkualitas',
            title: 'Verifikasi Wajib Sebelum Memasang Limit di FVG',
            body: '☐ Apakah FVG lahir dari **Displacement sah (`≥ 65%` body)** pasca-Sweep di jam Killzone?\n☐ Apakah lebar celah memenuhi standar Gold (**`≥ $0,80–$1,00`**) dan berstatus **FRESH**?\n☐ Apakah posisi FVG berada di sisi tepat (**Discount `< 50%`** untuk Buy / **Premium `> 50%`** untuk Sell), bukan *Exhaustion Gap* di depan target DOL?\n☐ Apakah `Body Close` saat *retest* tetap menghormati garis **`50% CE`**?'
          }
        }
      ],
      keyTakeaways: [
        '**`BISI` (Bullish FVG)** diukur dari `High C1` ke `Low C3`; **`SIBI` (Bearish FVG)** dari `Low C1` ke `High C3`—saring hanya celah realistis (`≥ $0,80–$1,00` di Gold) yang berstatus **FRESH**.',
        '**`50% Consequent Encroachment (CE)`** adalah titik tengah kotak FVG: *wick* boleh menusuk CE, namun **`Body Close`** wajib menghormatinya dan tidak menembus keluar sisi belakang kotak.',
        'Saat muncul **Multi-FVG**, tolak kotak dangkal di sisi salah (Premium untuk Buy / Discount untuk Sell) karena berisiko menjadi *Inducement*, dan prioritaskan **FVG Fresh di zona Discount/Premium** yang berkonfluensi dengan `OB`/`OTE`.',
        'Hindari **Exhaustion Gap** yang muncul tepat di depan target akhir `DOL` (`PDH`/`PDL`/`PWH`) karena ruang pergerakan hampir habis.'
      ],
      bridgeNext: 'Jika pada bagian 19.3 sebuah kotak FVG ternyata ditembus penuh oleh *Body Close* candle lawan dan gagal menahan harga, kegagalan itu justru melahirkan peluang pembalikan arus order yang sangat tajam. Kita bahas tuntas di **Bab 20: Inversion Fair Value Gap (iFVG): Saat FVG Gagal Berubah Jadi Peluang**.',
      practiceCta: {
        label: 'Latih Deteksi FVG & 50% CE di Backtest',
        description: 'Uji ketepatan membedakan BISI/SIBI valid, 50% CE, dan saringan Multi-FVG di 100 Studi Kasus ICT.',
        href: 'trading-practice/index.html'
      },
      conceptBlocks: [
        {
          heading: 'Struktur BISI/SIBI, 50% Consequent Encroachment & Seleksi Multi-FVG',
          paragraphs: [
            'Bullish FVG (BISI) diukur dari High C1 ke Low C3; Bearish FVG (SIBI) dari Low C1 ke High C3 dengan filter lebar realistis Gold (≥ $0,80–$1,00) dan garis 50% CE sebagai barometer validitas Body Close.',
            'Saat muncul Multi-FVG dalam satu kaki dorongan, hindari FVG dangkal di zona salah dan Exhaustion Gap di ujung DOL; prioritaskan FVG Fresh di area Discount (Buy) atau Premium (Sell).'
          ]
        }
      ],
      mappingSteps: [
        'Pastikan FVG lahir dari dorongan Displacement sah pasca-sweep Liquidity di dalam Killzone.',
        'Tandai celah 3 candle: High C1–Low C3 (BISI) atau Low C1–High C3 (SIBI) dengan lebar realistis (≥ $0,80–$1,00 di XAU/USD) dan status FRESH.',
        'Tarik garis tengah 50% Consequent Encroachment (CE) tepat di tengah kotak FVG.',
        'Jika muncul Multi-FVG, pilih FVG Fresh di sisi Discount (Buy) atau Premium (Sell) yang jauh dari target DOL akhir dan konfluensi dengan OB/OTE.'
      ],
      decisionTree: [
        {
          condition: 'Ada 2 Bullish FVG dalam 1 kaki naik: FVG atas di 75% Premium, FVG bawah di 33% Discount.',
          action: 'Prioritaskan FVG bawah (Discount); FVG atas di area Premium rawan ditembus (Inducement) saat harga melakukan retracement ke Discount.'
        },
        {
          condition: 'Body candle M5 ditutup penuh menembus sisi belakang kotak FVG.',
          action: 'FVG asal dinyatakan gagal; jangan memaksakan entry searah FVG lama — pantau potensi berubah peran menjadi Inversion FVG (iFVG).'
        },
        {
          condition: 'FVG baru muncul ketika harga tinggal $2 menyentuh target akhir DOL (PDH/PWH).',
          action: 'SKIP — itu adalah Exhaustion Gap di penghujung perjalanan harga.'
        }
      ],
      validRules: [
        'FVG masih Fresh, lahir dari Displacement pasca-sweep, lebar realistis (≥ $0,80–$1,00), dan berada di sisi Discount/Premium yang tepat.',
        'Body Close candle menghormati batas kotak atau garis 50% CE saat retracement.'
      ],
      invalidRules: [
        'Celah mikro tipis (< $0,50) di tengah sideways tanpa Displacement atau kotak FVG yang sudah berkali-kali diuji.',
        'Exhaustion Gap yang muncul terlalu dekat dengan target akhir DOL.'
      ],
      xauScenario: {
        context: 'Sesi London (15:25 WITA / 14:25 WIB): Setelah MSS Bullish M5 dari 2.640 ke 2.652, terbentuk FVG #1 di 2.648,50–2.650,00 (Premium) dan FVG #2 di 2.643,00–2.645,00 (Discount).',
        steps: [
          'Lewati FVG #1 karena berada di area Premium 75% (rawan Inducement).',
          'Tandai 50% CE FVG #2 di 2.644,00 dan pasang Buy Limit di 2.644,50 dengan SL struktural 2.639,20 ($5,30) menuju Asia High 2.656,00 (+$11,50, R:R 1 : 2,17).'
        ]
      },
      failedCase: {
        title: 'Kasus Gagal: Entry di FVG Dangkal Area Premium',
        context: 'Trader memasang Buy Limit di FVG #1 (2.649,00) padahal di bawahnya tersedia FVG #2 di area Discount.',
        whyFailed: 'FVG #1 masih berada di sisi mahal (Premium 75%); harga menembus FVG #1 untuk mengisi FVG #2 di area Discount sebelum melanjutkan kenaikan.'
      },
      goldenRules: [
        'Hanya ambil FVG Fresh yang lahir dari Sweep + Displacement di lokasi Discount/Premium yang tepat.',
        'Hormati garis 50% CE: wick boleh menyentuh, tetapi Body Close harus tetap menghormatinya.'
      ],
      quiz: [
        {
          question: 'Pada pola 3 candle **Bullish FVG (`BISI`)**, celah ketidakseimbangan harga diukur dari titik mana ke titik mana?',
          options: [
            'Dari Low Candle 1 ke High Candle 3',
            'Dari **High (ujung wick atas) Candle 1** ke **Low (ujung wick bawah) Candle 3**',
            'Dari Open Candle 2 ke Close Candle 2 saja',
            'Dari High hari kemarin ke Low hari ini'
          ],
          answerIndex: 1,
          explanation: 'Pada BISI (dorongan naik), ruang Imbalance berada di antara puncak (High) Candle 1 dan dasar (Low) Candle 3.'
        },
        {
          question: 'Sebuah Bullish FVG `XAU/USD` memiliki batas bawah `2.644,00` dan batas atas `2.648,00`. Di harga berapa garis **`50% Consequent Encroachment (CE)`** berada, dan bagaimana syarat sehatnya?',
          options: [
            'Di `2.646,00` — wick boleh menyentuh `CE`, tetapi **`Body Close`** harus tetap menghormatinya dan tidak tutup menembus keluar sisi belakang kotak',
            'Di `2.642,00` — body wajib menutup di bawah `2.640,00`',
            'Di `2.648,00` — wick tidak boleh menyentuh kotak sama sekali',
            'Di `2.650,00` — semakin sering ditembus bolak-balik semakin bagus'
          ],
          answerIndex: 0,
          explanation: 'CE = `(2.644 + 2.648) ÷ 2 = 2.646,00`. FVG yang sehat mempertahankan penutupan body tetap menghormati garis 50% CE.'
        },
        {
          question: 'Dalam satu kaki dorongan naik `XAU/USD` dari `2.640` ke `2.652`, muncul 2 Bullish FVG: FVG #1 di `2.648,50–2.650,00` (Premium 75%) dan FVG #2 di `2.643,00–2.645,00` (Discount 33%). Mana prioritas utama trader ICT?',
          options: [
            'FVG #1 karena paling dekat dengan harga sekarang',
            'Membuka Buy di keduanya dengan lot penuh sekaligus',
            '**FVG #2 (`Discount 33%`)** — karena FVG #1 di area mahal (`Premium`) rawan ditembus sebagai *Inducement* saat harga retracement ke `Discount`',
            'Menunggu sampai kedua FVG ditembus turun lalu baru Buy'
          ],
          answerIndex: 2,
          explanation: 'Saat Multi-FVG muncul, prioritaskan FVG Fresh di area Discount (untuk Buy) atau Premium (untuk Sell) agar R:R lebih sehat dan terhindar dari jebakan Inducement.'
        },
        {
          question: 'Apa risiko terbesar dari **Exhaustion Gap** yang baru terbentuk ketika harga tinggal `$2` lagi menyentuh target akhir `DOL` (`PDH`/`PWH`)?',
          options: [
            'Spread otomatis berubah menjadi nol',
            'Ruang ekspansi menuju target hampir habis sehingga FVG tersebut sangat rawan langsung ditembus balik akibat profit-taking institusional',
            'FVG tersebut akan bertahan selama 3 minggu',
            'Broker tidak mengizinkan pemasangan Take Profit'
          ],
          answerIndex: 1,
          explanation: 'Begitu harga mendekati atau menyentuh target DOL akhir, institusi cenderung merealisasikan profit dan membalik arah — bukan memulai ekspansi baru.'
        },
        {
          question: 'Mengapa FVG berstatus **FRESH** (belum pernah diuji) jauh lebih diutamakan daripada FVG yang sudah disentuh `2–3` kali di `XAU/USD`?',
          options: [
            'Karena FVG yang sudah disentuh tidak terlihat di layar HP',
            'Karena pada setiap kunjungan ulang, cadangan order penahan di dalam celah semakin habis termitigasi sehingga probabilitas jebol pada sentuhan berikutnya jauh lebih besar',
            'Karena FVG Fresh otomatis memberi spread $0,00',
            'Karena FVG hanya boleh disentuh pada hari Senin'
          ],
          answerIndex: 1,
          explanation: 'Order institusi tersisa pada ketidakseimbangan FVG paling padat pada pengujian pertama (Fresh), dan terus menipis setiap kali disentuh ulang.'
        }
      ]
    },
    {
      id: 'order-block-valid-mean-threshold',
      number: 21,
      levelId: 3,
      title: 'Order Block (OB) Bermutu Tinggi vs Trap OB & 50% Mean Threshold',
      subtitle: 'Panduan mendalam mekanisme akumulasi institusional di balik Order Block (single maupun rangkaian candle), 4 kriteria wajib High-Probability OB vs Trap OB, rumus 50% Mean Threshold (Body OB) vs 50% CE (FVG), Propulsion Block, serta perbandingan angka Open OB vs 50% MT di XAU/USD.',
      readMinutes: 13,
      diagramId: 'order-block-mt',
      bookFormat: true,
      diagramAfterSection: 1,
      summary: 'Kuasai Order Block secara presisi di XAU/USD: cara menandai 1 atau rangkaian candle berlawanan terakhir sebelum Displacement, 4 saringan pembeda High-Probability OB vs Trap OB, pengukuran 50% Mean Threshold pada Body OB, Propulsion Block, perbandingan angka Open OB vs 50% MT, dan batas kegagalan OB.',
      bookSections: [
        {
          number: '21.1',
          heading: 'Mekanisme Institusional di Balik Order Block: Mengapa Harga Harus Mundur Dulu?',
          shortTitle: 'Mekanisme Order Block',
          paragraphs: [
            '**Order Block (`OB`)** adalah satu candle atau rangkaian candle berlawanan arah terakhir tepat sebelum dorongan **Displacement** yang mematahkan struktur—menjadi jejak area tempat institusi menyerap likuiditas dan menanam order besarnya, dengan garis tengah `50%` bodi candle yang disebut **Mean Threshold (`MT`)**.',
            'Order Block sekaligus menjadi konsep paling sering disalahgunakan di trading Gold: sebagian besar trader hanya menandai *setiap* candle merah terakhir sebelum candle hijau sebagai *Bullish OB*, lalu heran mengapa kotak mereka ditembus puluhan kali dalam sehari. Secara institusional, pelaku besar (*Smart Money*) tidak bisa langsung memasukkan ratusan hingga ribuan lot sekaligus pada satu titik tanpa memicu *slippage* yang merugikan harga rata-rata mereka. Karena itu, sebelum meluncurkan harga naik, algoritma terlebih dahulu menekan harga turun ke bawah untuk memicu *Sell Stop* ritel dan menyapu Liquidity—kemudian menyerapnya untuk mengisi order **Buy** mereka.',
            'Secara bentuk visual pada grafik `XAU/USD`, Order Block terbagi dua:',
            '1. **Bullish Order Block (`+OB`):** Satu candle turun (*down-close*) atau **rangkaian `2–3` candle turun berurutan** tepat sebelum dorongan **Displacement naik** yang mematahkan struktur.',
            '2. **Bearish Order Block (`-OB`):** Satu candle naik (*up-close*) atau **rangkaian `2–3` candle naik berurutan** tepat sebelum dorongan **Displacement turun** yang mematahkan struktur.',
            '*Aturan Rangkaian Candle & Wick-Only Rejection Block:* Apabila tepat sebelum *Displacement* naik terdapat 2 atau 3 candle turun berurutan tanpa diselingi candle naik, **seluruh rangkaian itu dihitung sebagai satu blok Order Block**, dengan batas atas diambil dari **`Open` candle turun pertama** (atau puncak wick bila dipakai sebagai zona penuh). Bagaimana jika sebelum Displacement naik yang menyapu `SSL` hanya ada **satu *Long Lower Wick* pada candle hijau** (tanpa candle merah)? Di layar `M5/M1`, ekor bawah panjang tersebut sebenarnya berisi rangkaian candle merah — sehingga di `H1/M15` area badan ke ujung wick bawah itu tetap dapat ditandai sebagai **Rejection / Wick Order Block**, dengan titik validasi `50%` pada pertengahan wick-nya.'
          ]
        },
        {
          number: '21.2',
          heading: '4 Kriteria Mutlak: High-Probability OB vs Trap OB (Inducement OB)',
          shortTitle: 'High-Prob OB vs Trap OB',
          paragraphs: [
            'Mengapa sebagian Order Block langsung memantul keras `150 pips`, sedangkan yang lain jebol dalam satu candle `M5`? Jawabannya terletak pada apakah Order Block tersebut sekadar **Trap OB (umpan Inducement)** atau **High-Probability OB**. Uji setiap calon OB dengan **4 kriteria wajib** pada tabel berikut:'
          ],
          table: {
            caption: 'Matriks Evaluasi: High-Probability Order Block vs Trap OB (Skip)',
            headers: ['Kriteria Uji', 'High-Probability OB (Valid)', 'Trap OB / Inducement OB (Skip)', 'Alasan Institusional'],
            rows: [
              ['**1. Pemicu Liquidity (`Sweep`)**', 'Candle OB **baru saja menyapu Liquidity** (`Asia H/L`, `PDH/PDL`, `Swing`) atau terbentuk tepat di dalam **POI HTF**.', 'Terbentuk menggantung di tengah range tanpa menyapu level apa pun.', 'Tanpa *sweep* atau POI HTF, tidak ada bukti pengumpulan Liquidity lawan; OB mudah dijadikan umpan *Inducement*.'],
              ['**2. Melahirkan `Displacement` + `FVG`**', 'Dorongan keluar dari OB langsung mencetak **Displacement (`≥ 65%` body) + FVG bersih**.', 'Keluar lambat merayap tanpa `FVG` (candle bertumpuk rapat).', '`FVG` adalah bukti objektif bahwa order institusi benar-benar tertinggal dan belum terisi penuh di OB tersebut.'],
              ['**3. Mematahkan Struktur (`BOS`/`MSS`)**', 'Dorongan keluarnya **menutup Body Close** mematahkan *Swing High/Low* atau batas `CISD`.', 'Gagal menembus swing penting mana pun.', 'Membuktikan OB memiliki kekuatan riil menggeser kendali arah menuju `DOL`.'],
              ['**4. Status Fresh & Lebar Proporsional**', 'Masih **FRESH** (belum diuji) dan lebarnya wajar (`≤ $6–$8` pada `M5`/`M15` Gold).', 'Sudah diuji `2–3` kali atau terlalu tebal (`> $12` di `M5`).', 'Setiap pengujian ulang menguras sisa order mitigasi; OB terlalu lebar merusak rasio `R:R` dan melebarkan SL.']
            ]
          }
        },
        {
          number: '21.3',
          heading: 'Garis 50% Mean Threshold (Body OB) vs 50% CE (FVG) & Propulsion Block',
          shortTitle: '50% Mean Threshold vs CE',
          paragraphs: [
            'Banyak trader mencampuradukkan dua garis `50%` dalam ICT. **50% Consequent Encroachment (`CE`)** mengukur titik tengah **kotak FVG** (dari *wick* ke *wick*), sedangkan pada **Order Block**, garis tengah `50%` disebut **Mean Threshold (`MT`)**.',
            '**Cara Mengukur `50% Mean Threshold`:** Ukur titik tengah `50%` **hanya dari BODY (`Open` ke `Close`)** candle Order Block—**bukan** dari ujung wick terjauh! **Rumusnya:** `MT = (Open OB + Close OB) ÷ 2`. Contoh: Bullish OB `M15` memiliki `Open = 2.646,00`, `Close = 2.642,00`, dan `Wick Low = 2.640,00`. Maka **`50% Mean Threshold` = `(2.646,00 + 2.642,00) ÷ 2 = 2.644,00`**.',
            '**Aturan Validitas MT:** Saat harga mundur menguji Bullish OB, **wick boleh menusuk hingga atau sedikit di bawah `2.644,00`**, namun **Body Close candle uji wajib tetap bertahan di atas `50% MT`**. Jika *Body Close* menembus jauh di bawah `50% MT` hingga keluar sisi bawah OB, OB gagal dan berpotensi berubah kutub menjadi **Breaker Block (`BB`)**.',
            '**Bonus — Propulsion Block (`PB`):** Bila harga pernah menguji OB pertama yang valid, memantul, lalu satu candle turun kembali menyentuh tepat ke dalam OB tersebut dan langsung melesat naik lagi, candle turun penguji terakhir itu disebut **Propulsion Block**—yang garis `50% MT`-nya sangat sensitif untuk kelanjutan tren agresif!'
          ]
        },
        {
          number: '21.4',
          heading: 'Empat Langkah Praktis Memetakan OB & Memilih Open OB vs 50% MT',
          shortTitle: '4 Langkah Praktis OB',
          paragraphs: [
            'Jalankan urutan kerja 4 langkah berikut sebelum menempatkan *Pending Order* atau menunggu konfirmasi pada Order Block `XAU/USD`:',
            '1. **Verifikasi Pemicu & Jam Sesi:** Pastikan calon OB terbentuk tepat pada kaki **Liquidity Sweep** (`Asia H/L`, `PDH/PDL`, `Swing`) atau di dalam POI `H1`/`H4` pada jam **Killzone**.',
            '2. **Konfirmasi Jejak `Displacement + FVG + Break`:** Tanpa adanya celah `FVG` yang keluar langsung dari OB tersebut dan pematahan struktur, coret calon OB tersebut dari chart.',
            '3. **Tandai Rangkaian Blok, `Open`, dan `50% MT`:** Gabungkan 2–3 candle berlawanan berurutan bila ada, tandai `Open` candle pertama serta **`50% Mean Threshold` body-nya**, lalu pastikan letaknya berada di sisi tepat (**Discount `< 50%`** untuk Buy / **Premium `> 50%`** untuk Sell).',
            '4. **Pilih Titik Entry Sesuai Lebar Body:** Gunakan **Open OB** saat body OB ringkas (`≤ $3,50`) agar peluang terjemput tinggi, atau **`50% MT`** saat body OB lebih lebar (`$4–$6`) agar jarak SL struktural di balik wick tetap ringkas dan `R:R ≥ 1 : 2`.'
          ]
        },
        {
          number: '21.5',
          heading: 'Studi Kasus XAU/USD: Simulasi Angka Entry Open OB vs 50% Mean Threshold',
          shortTitle: 'Open OB vs 50% MT Entry',
          paragraphs: [
            'Perhatikan perbedaan konkret antara masuk di tepi **Open OB** versus di garis **`50% Mean Threshold`** pada skenario Bullish OB `M15` Gold berikut:'
          ],
          exampleBox: {
            title: 'Simulasi XAU/USD M15 (Sesi London · 15:30 WITA / 14:30 WIB): Open 2.646,00 · Close 2.642,00 · Wick Low 2.640,00',
            rows: [
              {
                label: 'Opsi A — Buy Limit di Open OB (`2.646,00` · Konservatif)',
                detail: 'Order diletakkan pada batas atas body OB (`2.646,00` + napas spread `+$0,40` → `2.646,40`). SL struktural di bawah wick sweep (`2.639,20` → risiko **`$7,20`**). Target `Asia High 2.660,00` (`+$13,60` → **`R:R = 1 : 1,89`**). **Kelebihan:** hampir pasti terjemput bahkan saat pullback dangkal.'
              },
              {
                label: 'Opsi B — Buy Limit di `50% Mean Threshold` (`2.644,00` · Presisi)',
                detail: 'Order diletakkan lebih dalam pada garis `MT` (`2.644,00` + napas spread → `2.644,40`). SL tetap di `2.639,20` → risiko mengecil menjadi **`$5,20`**. Target `2.660,00` (`+$15,60` → **`R:R melonjak menjadi 1 : 3,00`**!). **Konsekuensi:** bisa tertinggal bila harga hanya mencium `Open OB`.'
              },
              {
                label: 'Strategi Gabungan Terbaik (`LTF Confirmation`)',
                detail: 'Jika Anda berada di depan layar pada jam Killzone, pasang alarm di `Open OB` (`2.646,00`). Begitu harga menyentuh area `Open OB` hingga `50% MT`, turun ke `M5`/`M1` dan eksekusi setelah muncul **MSS/CISD balik**—mendapatkan kepastian reaksi sekaligus SL ringkas.'
              }
            ]
          }
        },
        {
          number: '21.6',
          heading: 'Jebakan Klasik Order Block di Gold & Checklist Verifikasi',
          paragraphs: [
            'Dua jebakan yang paling sering menjerat trader emas pada Order Block adalah: **(1) Mengambil OB di posisi *Inducement*** (ada OB rapi di tengah range `50%`, padahal di bawahnya masih ada `FVG/OB` ekstrem di `70,5%–78,6%` OTE yang menjadi target sweep sebenarnya), dan **(2) Memasang SL pas di ujung `wick` tanpa memberi napas spread**, padahal *Aggressive Wick Engineering* di `XAU/USD` kerap menusuk `3–6 pips` melewati ujung OB sebelum memantul.'
          ],
          callout: {
            tone: 'tip',
            kicker: 'Pembeda Dua Garis 50% ICT',
            title: 'Jangan Tertukar: 50% CE untuk FVG, 50% MT untuk Body Order Block',
            body: 'Biasakan mengecek 4 hal sebelum memakai Order Block:\n☐ Apakah OB lahir tepat di ujung **Sweep Liquidity / POI HTF** (bukan *Trap OB* di tengah range)?\n☐ Apakah dorongan keluarnya mencetak **Displacement + FVG + Break Struktur**?\n☐ Apakah OB masih **FRESH** dan berada di sisi tepat (**Discount `< 50%`** Buy / **Premium `> 50%`** Sell)?\n☐ Sudahkah saya mengukur **`50% Mean Threshold` dari body (Open–Close)** dan memberi napas spread pada Limit/SL?'
          }
        }
      ],
      keyTakeaways: [
        '**Bullish OB** adalah 1 atau rangkaian `2–3` candle turun terakhir sebelum Displacement naik; **Bearish OB** adalah 1 atau rangkaian candle naik terakhir sebelum Displacement turun.',
        'Order Block bermutu tinggi wajib lolos 4 saringan: **Sweep Liquidity / POI HTF**, **melahirkan Displacement + FVG**, **mematahkan struktur (`BOS`/`MSS`)**, dan **masih FRESH dengan lebar proporsional**.',
        '**`50% Mean Threshold (MT)`** diukur dari **body (`Open–Close`)** OB—berbeda dengan `50% CE` yang diukur dari kotak FVG. Selama `Body Close` uji tidak menembus penuh `MT`, OB tetap valid.',
        'Gunakan **Open OB** saat body OB ringkas (`≤ $3,50`), **`50% MT`** saat body lebih lebar (`$4–$6`), atau tunggu konfirmasi `M5`/`M1` di dalam zona OB pada jam Killzone.'
      ],
      bridgeNext: 'Apa yang terjadi apabila sebuah Order Block yang terbentuk pasca-sweep justru gagal menahan harga dan ditembus penuh melewati `50% MT`-nya oleh Displacement berlawanan? Zona yang gagal tersebut berubah kutub menjadi jebakan balik arah yang sangat kuat—dibahas tuntas di **Bab 22: Breaker Block (BB), Mitigation Block & ICT Unicorn Model**.',
      practiceCta: {
        label: 'Pantau OB & 50% MT di Chart Gold',
        description: 'Aktifkan layer Order Block di Chart Gold Mapping Cockpit untuk melihat zona OB aktif, garis 50% MT, dan jejak sentuhannya secara langsung.',
        href: '../mapping/index.html'
      },
      conceptBlocks: [
        {
          heading: 'High-Probability Order Block, Trap OB & 50% Mean Threshold',
          paragraphs: [
            'Order Block valid adalah candle atau rangkaian 2–3 candle berlawanan terakhir yang baru menyapu Liquidity / menyentuh POI HTF dan langsung melahirkan Displacement + FVG serta pematahan struktur.',
            'Validitas OB diukur oleh 50% Mean Threshold (titik tengah Body Open–Close), dengan pilihan entry di Open OB (body ringkas) atau 50% MT (body lebar).'
          ]
        }
      ],
      mappingSteps: [
        'Tandai candle atau rangkaian 2–3 candle berlawanan terakhir tepat di ujung Sweep Liquidity sebelum Displacement.',
        'Verifikasi ada celah FVG yang langsung lahir keluar dari OB dan mematahkan struktur (BOS/MSS), serta pastikan statusnya masih FRESH.',
        'Tarik garis Open OB dan 50% Mean Threshold di tengah body (Open–Close) OB, cek posisi Discount/Premium, lalu tempatkan SL struktural di luar ujung wick OB + napas spread.'
      ],
      decisionTree: [
        {
          condition: 'Ada candle bearish sebelum candle bullish, tetapi tidak menyapu Liquidity dan tidak mencetak FVG.',
          action: 'SKIP — itu Low-Probability / Trap OB (tanpa Sweep dan tanpa FVG), bukan High-Probability Order Block.'
        },
        {
          condition: 'Body OB cukup lebar ($5–$6 di M5 Gold) sehingga entry di Open OB membuat R:R di bawah 1 : 2.',
          action: 'Gunakan titik 50% Mean Threshold (MT) sebagai batas entry atau tunggu konfirmasi M5 di dalam area OB.'
        },
        {
          condition: 'Body Close candle uji menembus jauh melewati 50% Mean Threshold hingga keluar sisi belakang OB.',
          action: 'Order Block gagal — hentikan rencana entry searah OB lama dan pantau perubahan fungsi menjadi Breaker Block.'
        }
      ],
      validRules: [
        'OB menyapu Liquidity atau berada di POI HTF, diikuti Displacement + FVG, mematahkan struktur, dan masih FRESH.',
        'Body Close candle menghormati batas Open OB atau garis 50% Mean Threshold saat diuji ulang.'
      ],
      invalidRules: [
        'Menandai sembarang candle terakhir di tengah konsolidasi tanpa Sweep dan tanpa FVG.',
        'Memakai OB yang sudah diuji berulang kali, terlalu lebar (> $12 di M5), atau berposisi sebagai Inducement sebelum OTE.'
      ],
      xauScenario: {
        context: 'Sesi London (15:30 WITA / 14:30 WIB): Bullish OB M15 XAU/USD pasca-sweep Asia Low dengan Open 2.646,00, Close 2.642,00, Wick Low 2.640,00 diikuti Displacement + FVG.',
        steps: [
          'Hitung 50% Mean Threshold = (2.646,00 + 2.642,00) ÷ 2 = 2.644,00.',
          'Entry pada 2.644,40 (MT + napas spread) dengan SL struktural di 2.639,20 ($5,20) menuju target Asia High 2.660,00 (+$15,60, R:R 1 : 3,00).'
        ]
      },
      failedCase: {
        title: 'Kasus Gagal: Entry di Trap OB Tanpa Sweep & FVG',
        context: 'Trader menandai candle bearish biasa di tengah tren tanpa sweep Liquidity dan tanpa FVG.',
        whyFailed: 'OB tersebut tidak lahir dari Sweep Liquidity dan tidak meninggalkan FVG; harga langsung menembusnya menuju Liquidity dan OB valid di bawahnya.'
      },
      goldenRules: [
        'Tanpa Sweep dan tanpa FVG setelahnya, sebuah candle bukanlah High-Probability Order Block.',
        'Bedakan dua titik 50%: CE untuk kotak FVG, Mean Threshold untuk body Order Block.'
      ],
      quiz: [
        {
          question: 'Kombinasi syarat manakah yang membedakan **High-Probability Order Block** dari **Trap OB**?',
          options: [
            'Candle kecil di tengah sesi Asia tanpa FVG dan tanpa pematahan struktur',
            '**Sweep Liquidity / menyentuh POI HTF** + langsung diikuti **Displacement yang mencetak FVG** + **mematahkan struktur (`BOS`/`MSS`)** + masih **FRESH**',
            'Sudah diuji harga sebanyak 4 kali pada hari yang sama',
            'Memiliki tinggi body lebih dari $15 pada timeframe M5'
          ],
          answerIndex: 1,
          explanation: 'Empat bukti institusional (Sweep/POI + Displacement/FVG + Structural Break + Fresh) menyaring mayoritas Order Block lemah/Inducement.'
        },
        {
          question: 'Sebuah candle Bullish Order Block `M15` XAU/USD memiliki `Open = 2.650,00`, `Close = 2.646,00`, dan ujung wick bawah (`Low`) = `2.643,00`. Di harga berapakah garis **`50% Mean Threshold (MT)`** berada?',
          options: [
            '`2.646,50` (tengah dari Open ke Wick Low)',
            '**`2.648,00`** — yaitu titik tengah `50%` dari **body (`Open` ke `Close`)**: `(2.650 + 2.646) ÷ 2`',
            '`2.644,50` (tengah dari Close ke Wick Low)',
            '`2.652,00` (di atas Open)'
          ],
          answerIndex: 1,
          explanation: 'Mean Threshold diukur tepat di 50% body (Open ke Close) candle Order Block, bukan termasuk ujung wick.'
        },
        {
          question: 'Jika tepat sebelum Displacement naik terdapat **3 candle bearish berurutan** tanpa diselingi candle bullish, bagaimana cara menandai Bullish Order Block yang benar dalam ICT?',
          options: [
            'Hanya candle bearish paling kecil yang dipakai',
            'Dianggap tidak ada Order Block sama sekali',
            'Keseluruhan **rangkaian 3 candle bearish berurutan** itu dihitung sebagai **satu blok Order Block** dengan batas atas dari `Open` candle bearish pertama',
            'Dibagi menjadi 3 transaksi terpisah secara acak'
          ],
          answerIndex: 2,
          explanation: 'Dalam ICT, rangkaian candle berlawanan berurutan sebelum Displacement diperlakukan sebagai satu kesatuan blok akumulasi institusi.'
        },
        {
          question: 'Apa perbedaan paling mendasar antara **`50% CE`** dan **`50% Mean Threshold (MT)`** dalam metodologi ICT?',
          options: [
            'Tidak ada perbedaan sama sekali',
            '**`50% CE`** mengukur titik tengah **kotak FVG** (antar-wick), sedangkan **`50% Mean Threshold`** mengukur titik tengah **body (`Open–Close`) Order Block**',
            '`50% MT` hanya dipakai di pasar kripto, sedangkan `50% CE` hanya di saham',
            '`50% MT` dihitung dari High harian ke Low harian'
          ],
          answerIndex: 1,
          explanation: 'Consequent Encroachment (CE) adalah 50% dari FVG/Wick/Gap, sedangkan Mean Threshold (MT) adalah 50% dari Body Order Block.'
        },
        {
          question: 'Apa konsekuensi paling langsung jika sebuah Bullish Order Block ditembus penuh oleh **Body Close** candle bearish jauh melewati `50% Mean Threshold` dan sisi bawahnya?',
          options: [
            'Bullish OB menjadi dua kali lebih kuat untuk Buy',
            'Bullish OB tersebut **resmi gagal (*Failed OB*)** dan berpotensi berubah kutub menjadi **Bearish Breaker Block (`-BB`)**',
            'Otomatis mengaktifkan Take Profit',
            'Menandakan pasar libur akhir pekan'
          ],
          answerIndex: 1,
          explanation: 'Penutupan body yang menembus penuh OB menandakan arus order telah berbalik dan membuka skenario Breaker Block.'
        }
      ]
    },
    {
      id: 'cisd-vs-mss-sinyal-awal',
      number: 23,
      levelId: 3,
      title: 'CISD vs Market Structure Shift (MSS): Dua Tingkat Konfirmasi Pembalikan Arah',
      subtitle: 'Panduan mendalam dua tingkat konfirmasi pembalikan arus order ICT: mekanisme Change in State of Delivery (CISD) pada garis Open rangkaian candle terakhir, perbedaannya dengan MSS penuh pada Swing struktural, tabel 5 parameter, panduan kapan memakai CISD dini vs menunggu MSS, serta studi kasus XAU/USD M5.',
      readMinutes: 13,
      diagramId: 'cisd-vs-mss',
      bookFormat: true,
      diagramAfterSection: 1,
      summary: 'Kuasai CISD vs MSS pada XAU/USD: mengapa menunggu swing jauh merusak R:R, mekanisme 3 langkah membaca CISD dari garis Open rangkaian candle sweep, tabel perbandingan 5 parameter CISD vs MSS, panduan memilih CISD dini vs MSS penuh, studi kasus kronologis M5, serta jebakan CISD tanpa Sweep/POI HTF.',
      bookSections: [
        {
          number: '23.1',
          heading: 'Mengapa Menunggu Swing Struktur Jauh Terkadang Terlambat di Gold?',
          shortTitle: 'Fungsi CISD di XAU/USD',
          paragraphs: [
            '**CISD (*Change in State of Delivery*)** adalah sinyal awal perubahan kendali pengiriman harga yang terjadi ketika `Body Close` candle berlawanan menembus garis `Open` rangkaian candle pendorong terakhir sesudah *Sweep*/POI HTF; sedangkan **MSS (*Market Structure Shift*)** adalah konfirmasi perubahan struktur penuh ketika harga menembus *Swing High/Low* struktural disertai **Displacement** dan `FVG`.',
            'Pada grafik `M5` Gold (`XAU/USD`), sangat sering terjadi skenario klasik: harga turun cepat menyapu `PDL` atau `Asia Low` (`-$8` dalam 2 candle), sehingga **Swing High** struktural terdekat tertinggal `$8–$12` jauh di atas titik terendah sweep. Jika Anda secara kaku hanya mau masuk setelah Swing High sejauh `$12` tersebut ditembus (**`MSS`**), sering kali saat `MSS` baru terkonfirmasi harga sudah menempuh separuh perjalanan menuju target `DOL`—membuat jarak `SL` melebar dan rasio `R:R` menyusut.',
            'Karena itulah metodologi ICT membedakan **dua tingkat konfirmasi pembalikan arah** yang bekerja berurutan:',
            '1. **`CISD` (*Change in State of Delivery*):** Sinyal perubahan kendali pengiriman harga lebih awal pada level **rangkaian candle**.',
            '2. **`MSS` (*Market Structure Shift*):** Sinyal konfirmasi struktur yang lebih ketat pada level **Swing High/Low** disertai *Displacement* dan `Fair Value Gap`.'
          ]
        },
        {
          number: '23.2',
          heading: 'Mekanisme Change in State of Delivery (CISD) & Aturan Eksak Garis Open Rangkaian',
          shortTitle: 'Aturan Mekanis CISD',
          paragraphs: [
            'Istilah *State of Delivery* berarti arah pengiriman harga yang sedang menguasai chart: deretan candle turun (*down-close*) mengirimkan harga ke bawah, sedangkan deretan candle naik (*up-close*) mengirimkan harga ke atas. **`CISD`** terjadi tepat ketika kendali pengiriman tersebut direbut oleh pihak lawan sebelum *Swing* struktural jauh sempat patah.',
            'Validasi `CISD` tidak boleh dikira-kira; jalankan **3 langkah mekanis** ini secara persis:',
            '1. **Wajib Didahului Pemicu (`Sweep` atau `POI HTF`):** Pastikan harga baru saja menyapu `BSL/SSL` penting (`PDH/PDL`, `Asia H/L`, `EQH/EQL`) atau menyentuh `POI H1/H4` di dalam jam **Killzone**.',
            '2. **Aturan Eksak Garis `Open` pada Rangkaian Multi-Candle:** Untuk **`Bullish CISD`**, cari seluruh rangkaian candle turun berurutan (*down-close*) terakhir yang mendorong harga ke titik terendah sweep — misalnya `3` batang candle merah `C1 → C2 → C3` tanpa jeda candle hijau. **Tarik garis horizontal WAJIB tepat pada `Open` Candle Pertama (`C1`)**, bukan `Open` Candle ke-3! Mengapa? Karena `Open C1` adalah titik asal pengiriman harga jual pada kaki sweep tersebut. *(Jika di antara candle merah terselip 1 candle hijau pemotong, maka hitungan rangkaian baru dimulai dari candle merah setelah candle hijau tersebut.)* Untuk **`Bearish CISD`**, terapkan kebalikannya pada **`Open` candle naik pertama** rangkaian *up-close* yang menyapu puncak.',
            '3. **Tunggu `Body Close` Penuh Melewati Garis `Open`:** `CISD` resmi sah **hanya jika** candle berlawanan menutup **`Body Close`** melewati garis Open tersebut. Tusukan *wick* saja tidak pernah mengesahkan `CISD`!'
          ]
        },
        {
          number: '23.3',
          heading: 'Perbandingan Teknis 5 Parameter: CISD vs Market Structure Shift (MSS)',
          shortTitle: 'Perbandingan CISD vs MSS',
          paragraphs: [
            'Tabel berikut membedah perbedaan presisi antara **`CISD`** dan **`MSS`** beserta bagaimana keduanya saling memperkuat dalam satu alur eksekusi:'
          ],
          table: {
            caption: 'Matriks Perbandingan 5 Parameter: CISD vs Market Structure Shift (MSS)',
            headers: ['Parameter Teknis', 'CISD (Level Rangkaian Candle)', 'MSS (Level Struktur Swing)', 'Sinergi Gabungan'],
            rows: [
              ['**1. Titik Acuan Ditembus**', '**Harga `Open`** candle pertama pada rangkaian searah terakhir yang menyapu Liquidity.', '**Swing High / Swing Low** struktural yang valid (pola 3 candle).', '`CISD` memberi peringatan dini, lalu `MSS` mengunci sahnya pergantian tren.'],
              ['**2. Syarat Candle Close**', 'Wajib **`Body Close`** penuh melewati garis Open (bukan wick).', 'Wajib **`Body Close` + `Displacement` (`FVG`)** menembus Swing.', 'Keduanya tegas menolak *wick-only break*.'],
              ['**3. Kecepatan Muncul**', '**Lebih cepat (`1–3` candle pasca-sweep)** — ideal saat Swing jauh.', 'Lebih lambat (`4–10` candle) karena harus melewati seluruh kaki ayunan.', 'Memungkinkan entry awal tanpa menunggu harga lari jauh.'],
              ['**4. Jarak SL & `R:R`**', 'Titik masuk lebih dekat ke ekstrem sweep sehingga SL ringkas & **`R:R` tinggi (`1:3+`)**.', 'Jarak SL sedikit lebih lebar, namun risiko sinyal palsu lebih rendah.', 'Dapat entry parsial di `CISD` atau menunggu *pullback* FVG pasca-`MSS`.'],
              ['**5. Risiko False Signal**', 'Sedang — **rentan jebol** bila dipakai di tengah range tanpa Sweep/POI HTF.', '**Rendah (Paling Aman)** — standar konfirmasi baku untuk pemula s.d. pro.', 'Wajib `Sweep`/`POI HTF` di latar belakang untuk kedua sinyal.']
            ]
          }
        },
        {
          number: '23.4',
          heading: 'Kapan Memakai CISD Dini vs Wajib Menunggu MSS + FVG Penuh (Trade-Off R:R)?',
          shortTitle: 'Panduan Memilih CISD vs MSS',
          paragraphs: [
            'Agar Anda tidak terburu-buru masuk di `CISD` palsu sekaligus tidak tertinggal peluang terbaik saat swing jauh, pegang **3 aturan penggunaan** berikut:',
            '1. **Wajib Tunggu `MSS + FVG` Penuh pada 30–50 Transaksi Pertama atau Setup *Counter-Trend*:** Ketika Anda masih melatih konsistensi atau setup melawan arah sementara `H1`, jangan bersandar pada `CISD` tunggal—tunggu pematahan Swing penuh yang mencetak `FVG` bersih.',
            '2. **Gunakan `CISD` Dini Hanya Jika Konteks HTF Lengkap & Swing Jauh (`$8–$12`):** Syarat izin memakai `CISD` awal adalah **(a)** berada di `POI H1/H4` atau pasca-sweep `PDH/PDL` yang jelas, **(b)** di dalam jam Killzone, **(c)** searah `Daily Bias`, dan **(d)** candle penembus `CISD` juga mencetak `FVG` mini atau `OB` yang rapi. Secara matematis, lihat perbandingan *trade-off* R:R-nya: pada sweep `2.637,60` dengan target `PDH 2.665,00`, entry berbasis **`CISD` di `2.642,00`** (`SL 2.637,00` = risiko `$5,00`) menghasilkan **`R:R 1 : 4,60`**, sementara menunggu **`MSS` di `2.645,50`** (`SL 2.637,00` = risiko `$8,50`) menghasilkan **`R:R 1 : 2,29`** — `CISD` unggul pada R:R ketika konteks HTF sangat kuat, sedangkan `MSS` unggul pada kepastian struktur.',
            '3. **Filter Anti-Fake `CISD` di Sesi Asia:** Di jam sepi **Asia Range (`08:00–13:00 WITA`)**, candle `M5` sering berganti warna merah-hijau-merah setiap 10 menit sehingga garis `Open` terus tertembus bolak-balik tanpa ada niat ekspansi. **Jangan pernah melabeli pergantian warna candle di tengah Asia Range tanpa Sweep Liquidity sebagai `CISD` institusional.**'
          ]
        },
        {
          number: '23.5',
          heading: 'Studi Kasus Kronologis XAU/USD M5: Bullish CISD Diperkuat Bullish MSS',
          shortTitle: 'Studi Kasus CISD + MSS',
          paragraphs: [
            'Amati urutan nyata bagaimana **`Bullish CISD`** lahir lebih dulu tepat di dasar sweep `PDL`, sekaligus membentuk **Bullish Order Block** yang mengantar ke **`Bullish MSS`** pada `XAU/USD M5`:'
          ],
          exampleBox: {
            title: 'Urutan Teknis XAU/USD M5 (Sesi London · 15:15 WITA / 14:15 WIB) Pasca-Sweep PDL 2.638,00',
            rows: [
              {
                label: 'Tahap 1 — Sweep & Penarikan Garis Open CISD',
                detail: 'XAU/USD turun menyapu `PDL 2.638,00` dengan **rangkaian 2 candle bearish berurutan** yang dimulai dari **`Open = 2.641,50`** hingga menyentuh ekstrem `2.637,60`. Sementara itu, **Swing High `M5`** terdekat masih jauh di **`2.646,50`**.'
              },
              {
                label: 'Tahap 2 — Kelahiran `Bullish CISD` (Sinyal Dini)',
                detail: 'Candle bullish `M5` berikutnya menutup **`Body Close` di `2.642,80`** (menembus garis Open `2.641,50`). **`Bullish CISD` resmi terkonfirmasi!** Rangkaian 2 candle bearish `2.637,60–2.641,50` seketika menjadi **Bullish Order Block** yang valid.'
              },
              {
                label: 'Tahap 3 — Penguatan oleh `Bullish MSS + FVG`',
                detail: 'Satu candle `M5` berikutnya melonjak dan menutup **`Body Close` di `2.647,80`** (mematahkan Swing High `2.646,50` sekaligus meninggalkan **`Bullish FVG` di `2.642,00–2.644,80`**). **`Bullish MSS` terkonfirmasi penuh!** Entry Buy Limit di FVG `2.643,50` dengan SL di `2.637,00` (`$6,50`) menuju `PDH 2.665,00` (`+$21,50` → **`R:R 1 : 3,31`**).'
              }
            ]
          }
        },
        {
          number: '23.6',
          heading: 'Jebakan Klasik CISD di Gold & Checklist Verifikasi',
          paragraphs: [
            'Kesalahan terbesar pada `CISD` di emas adalah **menarik garis `Open` dari candle tunggal acak** yang tidak melakukan sweep apa pun, salah menarik garis di `Open` candle terakhir alih-alih candle pertama rangkaian, atau **masuk sebelum candle penembus `M5` benar-benar menutup (`close`)**. Di `XAU/USD`, candle `M5` sering terlihat sudah menembus garis Open pada menit ke-3, tetapi pada menit ke-5 ditarik turun menjadi wick penolakan dan menutup kembali di bawahnya!'
          ],
          callout: {
            tone: 'tip',
            kicker: 'Panduan Disiplin Konfirmasi',
            title: 'Checklist 4 Syarat Sebelum Mempercayai CISD atau MSS',
            body: '☐ Apakah harga **sudah menyapu `BSL`/`SSL`** atau menyentuh **`POI H1/H4`** di jam **Killzone**?\n☐ Apakah garis `CISD` ditarik tepat pada **`Open` candle pertama** rangkaian yang menyapu ekstrem (bukan candle acak)?\n☐ Apakah candle `M5`/`M15` **sudah selesai close** dan menutup **`Body Close`** penuh melewati garis `Open` (`CISD`) atau `Swing` (`MSS`)?\n☐ Jika masih pemula atau *counter-trend*, sudahkah saya menunggu **`MSS + Displacement + FVG`** penuh?'
          }
        }
      ],
      keyTakeaways: [
        '**`CISD`** (*Change in State of Delivery*) sah ketika **`Body Close`** menembus **`Open` candle pertama** dari rangkaian searah terakhir yang menyapu Liquidity.',
        '**`MSS`** (*Market Structure Shift*) sah ketika **`Body Close + Displacement (FVG)`** menembus **Swing High/Low struktural**.',
        'Baik `CISD` maupun `MSS` **wajib didahului `Sweep Liquidity` atau sentuhan `POI HTF`**; tanpa konteks Liquidity, keduanya di tengah konsolidasi bukan sinyal valid.',
        'Urutan terkuat di pasar: **`CISD` muncul lebih awal** (sekaligus mengesahkan *Order Block* di dasar sweep), lalu segera diperkuat oleh **`MSS + FVG`** searah.'
      ],
      bridgeNext: 'Seluruh komponen PD Array dan konfirmasi pembalikan arah kini telah dibahas lengkap: `Displacement` (Bab 18), `FVG + 50% CE` (Bab 19), `iFVG` (Bab 20), `Order Block + 50% MT` (Bab 21), `Breaker/Mitigation/Unicorn` (Bab 22), serta `CISD vs MSS` (Bab 23). Langkah penutup Bagian IV menyatukan semuanya ke dalam filter lokasi dan peringkat prioritas zona di **Bab 24: Premium, Discount, Equilibrium (50%), OTE (62%–79%) & Hierarki PD Array**.',
      practiceCta: {
        label: 'Latih Bedakan CISD vs MSS di 100 Kasus',
        description: 'Buka Latihan 100 Kasus pilar Market Structure untuk melatih ketepatan membaca CISD dan MSS pada chart Gold.',
        href: 'trading-practice/index.html'
      },
      conceptBlocks: [
        {
          heading: 'CISD vs MSS: Dua Tingkat Konfirmasi Pembalikan Arah',
          paragraphs: [
            'CISD membaca perpindahan kendali pengiriman harga lebih awal ketika Body Close menembus Open candle pertama rangkaian lawan terakhir pasca-sweep; MSS menuntut penembusan Swing struktural dengan Body Close, Displacement, dan FVG.',
            'Utamakan MSS + FVG pada 30–50 transaksi awal atau setup counter-trend, dan gunakan CISD dini hanya ketika konteks HTF lengkap dan jarak Swing terlalu jauh.'
          ]
        }
      ],
      mappingSteps: [
        'Tunggu Sweep Liquidity (PDH/PDL/Asia) atau sentuhan POI HTF terlebih dahulu di dalam Killzone.',
        'Tandai garis Open candle pertama dari rangkaian terakhir menuju ekstrem sweep (acuan CISD) dan Swing terdekat (acuan MSS).',
        'Tunggu candle M5/M15 selesai tutup (Body Close penuh melewati acuan tersebut) sebelum menyiapkan rencana retracement ke FVG atau Order Block.'
      ],
      decisionTree: [
        {
          condition: 'Ada candle bullish menutup di atas 1 candle bearish di tengah konsolidasi Asia tanpa Sweep atau POI HTF.',
          action: 'SKIP — bukan CISD valid karena tidak didahului Sweep Liquidity atau sentuhan POI HTF.'
        },
        {
          condition: 'Masih berada pada 30–50 transaksi pertama atau setup melawan tren H1 dan baru muncul CISD tipis tanpa MSS.',
          action: 'Tunggu konfirmasi penuh MSS + Displacement + FVG agar risiko sinyal palsu terkendali.'
        },
        {
          condition: 'Harga baru menyapu PDL pada jam Killzone searah Daily Bias Bullish, lalu mencetak Bullish CISD sementara Swing High masih $10 jauhnya.',
          action: 'Tandai rangkaian bearish terakhir sebagai Bullish OB dan pantau retest/penguatan menuju Bullish MSS + FVG.'
        }
      ],
      validRules: [
        'CISD dan MSS sama-sama mensyaratkan Body Close penuh setelah candle selesai tutup, bukan sekadar tusukan wick.',
        'Wajib didahului Sweep Liquidity atau sentuhan POI timeframe besar (H1/H4) di dalam jam Killzone.'
      ],
      invalidRules: [
        'Menganggap setiap candle yang menembus Open candle sebelumnya di tengah range sebagai CISD.',
        'Masuk posisi sebelum candle pemicu CISD atau MSS selesai tutup (close).'
      ],
      xauScenario: {
        context: 'Sesi London (15:15 WITA / 14:15 WIB): Sweep PDL 2.638,00 dengan 2 candle bearish dimulai dari Open 2.641,50; Swing High M5 terdekat di 2.646,50.',
        steps: [
          'Body Close M5 di 2.642,80 mengonfirmasi Bullish CISD lebih awal sekaligus membentuk Bullish OB 2.637,60–2.641,50.',
          'Body Close M5 berikutnya di 2.647,80 disertai FVG 2.642,00–2.644,80 mengonfirmasi Bullish MSS penuh menuju PDH 2.665,00 (R:R 1 : 3,31).'
        ]
      },
      failedCase: {
        title: 'Kasus Gagal: CISD Tanpa Konteks HTF & Belum Close',
        context: 'Trader mengeksekusi CISD M5 di tengah Dealing Range tanpa Sweep Liquidity saat candle M5 belum selesai close.',
        whyFailed: 'Candle M5 berbalik sebelum penutupan dan tanpa Sweep/POI HTF tren utama langsung berlanjut menyentuh SL.'
      },
      goldenRules: [
        'CISD mengonfirmasi perubahan kendali pada level rangkaian candle; MSS mengonfirmasi pematahan struktur pada level swing.',
        'Tanpa Sweep Liquidity atau sentuhan POI HTF, CISD maupun MSS tidak memiliki konteks probabilitas tinggi.'
      ],
      quiz: [
        {
          question: 'Secara mekanis, titik harga manakah yang harus ditembus oleh **`Body Close`** agar **`Bullish CISD`** sah terkonfirmasi setelah harga menyapu `PDL`?',
          options: [
            'Ujung wick bawah candle paling rendah',
            '**Harga `Open`** dari candle turun (*down-close*) **pertama** pada rangkaian candle bearish terakhir yang mendorong sweep `PDL`',
            'Harga penutupan pekan lalu',
            'Titik tertinggi sesi Asia 3 hari yang lalu'
          ],
          answerIndex: 1,
          explanation: 'Bullish CISD sah ketika Body Close candle bullish ditutup di atas harga Open candle pertama dari rangkaian candle bearish terakhir yang melakukan sweep.'
        },
        {
          question: 'Apa perbedaan kecepatan dan tingkat validasi utama antara **`CISD`** dan **`MSS`**?',
          options: [
            'MSS selalu muncul lebih dulu daripada CISD',
            '**`CISD`** muncul lebih awal karena mengukur penutupan melewati `Open` rangkaian candle (bagus saat Swing jauh `$8–$12`), sedangkan **`MSS`** lebih lambat namun validasinya lebih ketat karena mematahkan `Swing` dengan `Displacement + FVG`',
            'CISD cukup memakai wick sedangkan MSS tidak perlu candle close',
            'Keduanya hanya berlaku pada timeframe Bulanan'
          ],
          answerIndex: 1,
          explanation: 'CISD mendeteksi perubahan kendali pengiriman pada level candle lebih awal; MSS mengonfirmasi pematahan struktur pada level swing.'
        },
        {
          question: 'Harga menyapu `PDL 2.638,00` dengan 2 candle bearish (`Open` awal `2.641,50`), lalu candle bullish `M5` sempat menyentuh `2.643,00` tetapi **ditutup (`Close`) di `2.640,80`**. Apakah `Bullish CISD` sudah valid?',
          options: [
            'Sudah valid karena wick-nya sempat naik ke `2.643,00`',
            '**Belum valid** — karena `CISD` mensyaratkan **`Body Close`** di atas `2.641,50`, bukan sekadar tusukan wick',
            'Sudah valid dan langsung pasang lot 2× lipat',
            'Otomatis berubah menjadi Bearish MSS'
          ],
          answerIndex: 1,
          explanation: 'Sama seperti BOS dan MSS, CISD mewajibkan Body Close melewati garis Open, bukan sekadar ekor candle.'
        },
        {
          question: 'Untuk trader yang sedang membangun konsistensi pada `30–50` transaksi pertamanya (atau saat setup *counter-trend*), standar konfirmasi pembalikan mana yang paling aman digunakan?',
          options: [
            'Masuk sebelum candle selesai tutup',
            'Menjadikan **`Sweep + MSS + Displacement + FVG`** penuh sebagai standar wajib sebelum memakai `CISD` dini secara mandiri',
            'Menggunakan `CISD` di tengah konsolidasi Asia tanpa melihat HTF',
            'Mengabaikan struktur dan menebak puncak atau dasar'
          ],
          answerIndex: 1,
          explanation: 'MSS disertai Displacement dan FVG pasca-sweep memberikan validasi struktur paling jelas dan menekan risiko sinyal palsu.'
        },
        {
          question: 'Mengapa kemunculan **`Bullish CISD`** di dasar sweep `PDL` juga berguna bagi pemetaan **Order Block**?',
          options: [
            'Karena CISD menghapus semua Order Block di grafik',
            'Karena rangkaian candle turun yang `Open`-nya baru ditembus oleh `Bullish CISD` itulah yang otomatis tervalidasi menjadi **kandidat `Bullish Order Block`** di dasar sweep',
            'Karena Order Block hanya boleh digambar pada hari Minggu',
            'Karena CISD otomatis mengganti spread menjadi nol'
          ],
          answerIndex: 1,
          explanation: 'Rangkaian candle lawan terakhir yang mengantar sweep sebelum ditembus oleh CISD merupakan blok akumulasi asal (Order Block) bila diikuti Displacement.'
        }
      ]
    },
    {
      id: 'premium-discount-equilibrium',
      number: 24,
      levelId: 3,
      title: 'Premium, Discount, Equilibrium (50%), OTE (62%–79%) & Hierarki PD Array',
      subtitle: 'Panduan mendalam filter lokasi harga matematis pada Dealing Range: logika harga murah vs mahal institusional, Equilibrium (50%) sebagai zona R:R buruk, setting baku Fibonacci OTE (61,8%–70,5%–78,6%), Hierarki PD Array Matrix lengkap, studi kasus matematis XAU/USD, serta jebakan lokasi.',
      readMinutes: 13,
      diagramId: 'premium-discount-ote',
      bookFormat: true,
      diagramAfterSection: 1,
      summary: 'Kuasai filter lokasi & prioritas zona ICT di XAU/USD: membagi Dealing Range ke Discount (<50%) dan Premium (>50%), setting Fibonacci OTE baku (61,8%–70,5%–78,6%), Hierarki 6 peringkat PD Array (Unicorn > BB > iFVG > OB+FVG > FVG > MB), 4 langkah penyaringan Multi-Zona, serta studi kasus matematis $20 range.',
      bookSections: [
        {
          number: '24.1',
          heading: 'Logika Harga Murah vs Mahal: Premium, Discount & Zona Terlarang Equilibrium (50%)',
          shortTitle: 'Premium vs Discount',
          paragraphs: [
            '**Premium** adalah wilayah harga mahal di bagian atas (`> 50%`) sebuah Dealing Range yang menjadi area ideal untuk mencari **SELL**, **Discount** adalah wilayah harga murah di bagian bawah (`< 50%`) yang menjadi area ideal untuk mencari **BUY**, **Equilibrium (`50%`)** adalah garis tengah keseimbangan, sedangkan **OTE (*Optimal Trade Entry*)** adalah sabuk koreksi terdalam paling presisi pada rentang **`61,8%–78,6%`** (titik emas `70,5%`).',
            'Mengetahui bentuk `FVG`, `Order Block`, atau `Breaker Block` saja belum cukup bila Anda masih memasang order di lokasi harga yang salah. Institusi beroperasi dengan prinsip dagang paling dasar: **beli di harga murah (*Discount*) dan jual di harga mahal (*Premium*)**. Ketika sebuah gelombang impulsif naik sudah terbentuk di `H1` atau `M15`, tarik alat ukur **Fibonacci Retracement** dari pangkal ke ujung gelombang lalu bagi menjadi tiga wilayah:',
            '1. **Zona Discount (`< 50%`):** Wilayah harga murah. Untuk skenario **BUY**, Anda hanya diizinkan membidik `PD Array` (`FVG`, `OB`, `BB`, `iFVG`) yang terletak di bawah garis `50%`.',
            '2. **Zona Premium (`> 50%`):** Wilayah harga mahal. Untuk skenario **SELL**, Anda hanya diizinkan membidik `PD Array` yang terletak di atas garis `50%`.',
            '3. **Zona Equilibrium (`45%–55%` / `No-Trade Middle`):** Area nilai wajar di tengah rentang. Secara matematis, membuka posisi di `50%` membuat jarak SL ke pangkal (`100%`) sama persis dengan jarak TP ke ujung range (`0%`)—sehingga rasio `R:R` mentok sekitar **`1 : 1`**. Kecuali ada konfluensi POI HTF sangat kuat, abaikan area tengah dan bersabarlah menunggu harga masuk ke wilayah ekstrem!'
          ]
        },
        {
          number: '24.2',
          heading: 'Optimal Trade Entry (`OTE 61,8%–78,6%`) & Setting Baku MT5 / TradingView',
          shortTitle: 'Zona OTE (62%–79%)',
          paragraphs: [
            'Di dalam wilayah Discount atau Premium, metodologi ICT menetapkan sabuk koreksi mendalam **`61,8%` hingga `78,6%`** sebagai **Optimal Trade Entry (`OTE`)**, dengan titik keseimbangan presisi tepat di **`70,5%`**.',
            'Mengapa angka `61,8%–78,6%` begitu menguntungkan secara matematis di `XAU/USD`? Karena pada kedalaman retracement tersebut, jarak SL di balik titik invalidasi `100%` tinggal `21%–38%` dari lebar range, sedangkan jarak menuju target konservatif `0%` mencapai `62%–79%`—otomatis menghasilkan **`R:R 1 : 2` hingga `1 : 3,5`** sebelum harga bahkan perlu memecahkan *High/Low* lama!',
            '**Peringatan Wajib:** **`OTE` bukanlah sinyal entry berdiri sendiri!** Garis `70,5%` di ruang kosong tanpa `FVG`, `Order Block`, atau `Breaker` tidak layak dipasang Limit Order. Probabilitas tinggi hanya lahir ketika **`PD Array` valid bertemu tepat di dalam sabuk `OTE 61,8%–78,6%`**.',
            '**Setting Baku Fibonacci OTE:** Hapus semua angka bawaan yang mengganggu pandangan (`23,6%`, `38,2%`, `161,8%`, dll.). Sisakan **6 level** berikut—untuk **BUY** tarik dari **Swing Low (`1`) ke Swing High (`0`)**, dan untuk **SELL** tarik dari **Swing High (`1`) ke Swing Low (`0`)**:'
          ],
          table: {
            caption: 'Setting Angka Baku Fibonacci OTE pada MT5 & TradingView',
            headers: ['Angka Level', 'Label di Chart', 'Fungsi Operasional di XAU/USD'],
            rows: [
              ['`0`', 'Target Konservatif (0%)', 'Ujung gelombang impulsif — titik `TP1` konservatif sebelum `DOL 2`.'],
              ['`0.5`', 'Equilibrium (50%)', 'Batas pemisah tegas antara wilayah **Discount** (bawah) dan **Premium** (atas).'],
              ['`0.618`', 'OTE Awal (61,8%)', 'Pintu masuk sabuk *Optimal Trade Entry*.'],
              ['`0.705`', 'Sweet Spot OTE (70,5%)', 'Titik tengah emas sabuk `OTE` — prioritas utama bila berhimpitan dengan `FVG`/`OB`.'],
              ['`0.786`', 'OTE Dalam (78,6%)', 'Batas terdalam retracement sehat (dekat dengan `Extreme OB`/`Sweep`).'],
              ['`1`', 'Invalidation (100%)', 'Pangkal gelombang asal — garis batas batal struktur (`SL` ditempatkan di luar `100%`).']
            ]
          }
        },
        {
          number: '24.3',
          heading: 'Hierarki PD Array (PD Array Matrix): Memilih Zona Terbaik Saat Bertumpuk',
          shortTitle: 'Hierarki PD Array',
          paragraphs: [
            'Pada grafik nyata `XAU/USD`, satu kaki gelombang di wilayah Discount atau Premium sering menampilkan lebih dari satu zona sekaligus: ada `FVG`, ada `Order Block`, dan mungkin ada `Breaker Block`. Untuk menentukan mana yang layak diutamakan, gunakan **Hierarki PD Array Matrix** berikut (urutan prioritas yang selaras dengan mesin **Mapping Cockpit Amy FX Pro**):'
          ],
          table: {
            caption: 'Hierarki PD Array Matrix (Peringkat Kekuatan dari S+ hingga Standar)',
            headers: ['Peringkat', 'Jenis PD Array', 'Alasan Kekuatan Institusional', 'Catatan Eksekusi di XAU/USD'],
            rows: [
              ['**#1 (S+)**', '**ICT Unicorn (`BB + FVG`)**', 'Konfluensi ganda: bekas OB gagal berbalik kutub (**Breaker**) beririsan tepat dengan celah ketidakseimbangan (**FVG**).', 'Prioritas tertinggi bila berada di `Discount`/`Premium` (`OTE`) dan searah `DOL`.'],
              ['**#2 (A+)**', '**Breaker Block (`BB`)**', 'Terbentuk pasca-*Sweep Liquidity* yang ditembus balik dengan Displacement; penolakan biasanya cepat & tajam.', 'Ditampilkan sebagai `+BB` (cyan) / `-BB` (oranye) di Chart Gold Mapping.'],
              ['**#3 (A+)**', '**Inversion FVG (`iFVG`)**', 'Bukti konkret kegagalan zona lawan sesudah Sweep / POI HTF; kendali arus order berpindah seketika.', 'Sangat efektif pada momentum kencang `NY AM Killzone` & `Silver Bullet`.'],
              ['**#4 (A)**', '**Order Block Valid + `FVG`**', 'Jejak akumulasi order di pangkal dorongan yang langsung terkonfirmasi celah `FVG` bersih.', 'Gunakan `Open OB` (bila ringkas) atau `50% MT` (bila lebar), ideal di `61,8%–78,6%` OTE.'],
              ['**#5 (A-)**', '**Fair Value Gap (`FVG`) Fresh**', 'Celah 3 candle yang belum pernah tersentuh; tulang punggung model ICT 2022 & Silver Bullet.', 'Pastikan berada di sisi Discount/Premium yang benar dan hormati `50% CE`.'],
              ['**#6 (B+)**', '**Mitigation Block (`MB`)**', 'Terbentuk tanpa *sweep* pada puncak/lembah sebelumnya sehingga akumulasi Liquidity-nya lebih sedikit.', 'Hanya layak dipertimbangkan bila beririsan `FVG` dan 100% searah Bias `H1`/`H4`.']
            ]
          }
        },
        {
          number: '24.4',
          heading: 'Empat Langkah Praktis Menyaring Multi-Zona Menjadi 1 Titik Entry',
          shortTitle: '4 Langkah Praktis OTE',
          paragraphs: [
            'Gunakan prosedur 4 langkah ini setiap kali grafik memperlihatkan beberapa kotak PD Array dalam satu gelombang:',
            '1. **Tarik Fibonacci `OTE` pada Dealing Range Aktif:** Untuk **Buy**, tarik dari Swing Low (`1`) ke Swing High (`0`); untuk **Sell**, dari Swing High (`1`) ke Swing Low (`0`).',
            '2. **Buang Semua Zona di Sisi Salah & Equilibrium:** Hapus atau abaikan seluruh kotak Buy yang berada di atas `50%` (Premium) dan seluruh kotak Sell di bawah `50%` (Discount).',
            '3. **Cocokkan dengan Sabuk `OTE 61,8%–78,6%`:** Periksa PD Array **FRESH** mana yang paling tepat berhimpitan dengan sabuk `61,8%–78,6%` atau garis `70,5%`.',
            '4. **Pilih Peringkat Tertinggi di Hierarki PD Array:** Bila masih tersisa dua zona di dalam Discount/Premium, utamakan peringkat tertinggi (`Unicorn > Breaker > iFVG > OB+FVG > FVG Fresh > Mitigation`), dan pastikan `SL` di balik `100%` menjaga **`R:R ≥ 1 : 2`**.'
          ]
        },
        {
          number: '24.5',
          heading: 'Studi Kasus Matematis XAU/USD M15: Dealing Range $20 + OTE 70,5% + FVG',
          shortTitle: 'Studi Kasus Lengkap OTE',
          paragraphs: [
            'Perhatikan bagaimana perhitungan Dealing Range, titik tengah `50%`, sabuk `OTE`, dan `Bullish FVG` menyatu menjadi satu rencana eksekusi presisi pada grafik `M15` Gold:'
          ],
          exampleBox: {
            title: 'Hitungan Presisi OTE + Bullish FVG di XAU/USD M15 (Sesi London · 15:40 WITA / 14:40 WIB · Range $20)',
            rows: [
              {
                label: '1. Gelombang Impulsif Dealing Range (`$20,00`)',
                detail: 'XAU/USD `M15` meluncurkan Displacement naik dari Swing Low **`2.640,00`** (`1` / Invalidasi) menuju Swing High **`2.660,00`** (`0` / Target Konservatif) dengan lebar rentang tepat **`$20,00`**.'
              },
              {
                label: '2. Koordinat Equilibrium & Sabuk OTE',
                detail: '• **`50%` Equilibrium (`0.5`):** `2.660,00 - (50% × $20)` = **`2.650,00`** (di atas ini dilarang Buy!).\n• **`61,8%` OTE Awal (`0.618`):** `2.660,00 - $12,36` = **`2.647,64`**.\n• **`70,5%` Sweet Spot OTE (`0.705`):** `2.660,00 - $14,10` = **`2.645,90`**.\n• **`78,6%` OTE Dalam (`0.786`):** `2.660,00 - $15,72` = **`2.644,28`**.'
              },
              {
                label: '3. Pertemuan Konfluensi & Rasio Risiko-Imbal Hasil',
                detail: 'Pada **`2.645,00 – 2.647,00`** terdapat **Bullish FVG Fresh** yang menimpa tepat titik `70,5%` OTE (`2.645,90`). Rencana order: **Buy Limit di `2.646,00`**, SL struktural di bawah pangkal `100%` **`2.639,50`** (risiko **`$6,50`**), `TP1` konservatif di **`2.660,00`** (`+$14,00` → **`R:R = 1 : 2,15`**) sebelum runner ke `DOL 2`!'
              }
            ]
          }
        },
        {
          number: '24.6',
          heading: 'Aturan Redraw Expanding Dealing Range, Jebakan Lokasi & Checklist PD Array',
          paragraphs: [
            'Satu detail praktis yang sering terlewat saat memakai Fibonacci OTE di Gold adalah **Aturan *Expanding Dealing Range* (Redraw Fibo)**: misalkan kamu sudah menarik Fibo dari `2.640` (`1`) ke `2.660` (`0`), tetapi sebelum harga sempat turun ke bawah `50%` (`2.650`), pembeli kembali mendorong mencetak puncak baru di **`2.668,00`**. Pada saat itu, **tarikan Fibo lama otomatis basi!** Kamu WAJIB menggeser ujung `0%` ke `2.668,00` sehingga `50% Equilibrium` bergeser naik menjadi **`2.654,00`** dan sabuk `OTE` ikut menyesuaikan ke `2.646,00–2.650,70`.',
            'Jauhi dua kesalahan lokasi paling fatal di `XAU/USD`: **(1) FOMO Buy di 70% Premium** hanya karena melihat candle M5 hijau (padahal harga sedang bersiap koreksi turun `$10–$14` ke `OTE Discount`), dan **(2) Memasang Limit buta pada garis `70,5%`** di ruang kosong tanpa kehadiran `FVG`, `OB`, atau `Breaker`.'
          ],
          callout: {
            tone: 'tip',
            kicker: 'Checklist Validasi PD Array',
            title: 'Seluruh Saringan Zona Entry (PD Arrays) Wajib Terpenuhi',
            body: '☐ Apakah ada **Displacement + FVG** yang sah?\n☐ Apakah zona `FVG/iFVG/OB/BB/Unicorn` masih **FRESH** dan berada di sisi **Discount (`< 50%`)** untuk Buy atau **Premium (`> 50%`)** untuk Sell?\n☐ Apakah zona pilihan menempati sabuk **`OTE 61,8%–78,6%`** dan memiliki peringkat tertinggi di **Hierarki PD Array**?\n☐ Apakah konfirmasi **`CISD` / `MSS`** sudah siap menyambungkan peta zona ini ke eksekusi?'
          }
        }
      ],
      keyTakeaways: [
        '**Aturan Lokasi Mutlak:** Cari **BUY** hanya di zona **Discount (`< 50%`)** dan **SELL** hanya di zona **Premium (`> 50%`)**; jauhi area tengah **Equilibrium (`45%–55%`)** karena rasio `R:R` buruk.',
        '**Zona `OTE` (`61,8%–78,6%`, titik tengah `70,5%`)** adalah sabuk koreksi optimal untuk mempersempit jarak `SL` di balik `100%` dan mendongkrak `R:R ≥ 1 : 2`—namun **wajib berhimpitan dengan PD Array valid**.',
        '**Hierarki PD Array Matrix:** `ICT Unicorn (BB+FVG) > Breaker Block > iFVG > Order Block + FVG > FVG Fresh > Mitigation Block`.',
        'Apabila harga langsung lari menuju `DOL` tanpa mau terkoreksi masuk ke wilayah Discount/Premium yang sehat, **ikhlaskan peluang tersebut** alih-alih mengejar posisi di harga buruk.'
      ],
      bridgeNext: 'Dengan selesainya Bab 24, seluruh komponen pembentuk zona entry di **Bagian IV (Bab 18–24)** sudah dikuasai sepenuhnya. Memasuki **Bagian V (Model Eksekusi, Filter Gagal & Manajemen Trade)**, kita merakit seluruh panduan Bias, waktu, dan PD Array tersebut menjadi sistem eksekusi langkah demi langkah—dimulai di **Bab 25: Model Entry Utama (ICT 2022): Merakit Sweep → MSS/CISD → FVG/OB dari Nol**.',
      practiceCta: {
        label: 'Cek Posisi Premium/Discount Live di Mapping',
        description: 'Lihat persentase Dealing Range live dan prioritas zona BB/iFVG/OB/FVG di Mapping Cockpit Amy FX Pro.',
        href: '../mapping/index.html'
      },
      conceptBlocks: [
        {
          heading: 'Premium, Discount, Equilibrium (50%), OTE (62%–79%) & Hierarki PD Array',
          paragraphs: [
            'Buy hanya dilakukan di bawah 50% (Discount) dan Sell hanya di atas 50% (Premium), menjauhi Equilibrium (45%–55%) yang menghasilkan R:R buruk (~1:1).',
            'Prioritaskan konfluensi PD Array Fresh di sabuk OTE (61,8%–78,6%, titik tengah 70,5%) mengikuti Hierarki: Unicorn (BB+FVG) > Breaker > iFVG > OB+FVG > FVG Fresh > Mitigation Block.'
          ]
        }
      ],
      mappingSteps: [
        'Tarik Fibonacci dari awal hingga ujung gelombang impulsif (Dealing Range) dengan 6 level baku: 0, 0.5, 0.618, 0.705, 0.786, dan 1.',
        'Saring hanya PD Array FRESH yang berada di zona Discount (< 50% untuk Buy) atau Premium (> 50% untuk Sell) — terutama di sabuk OTE 61,8%–78,6%.',
        'Apabila muncul beberapa PD Array bersamaan, pilih berdasarkan Hierarki: Unicorn > Breaker > iFVG > OB+FVG > FVG Fresh > Mitigation, lalu pastikan SL di luar 100% menjaga R:R ≥ 1 : 2.'
      ],
      decisionTree: [
        {
          condition: 'Muncul Bullish FVG rapi di 70% Premium saat tren naik.',
          action: 'SKIP — posisi terlalu mahal (Premium); tunggu koreksi ke bawah 50% Discount atau lewati setup.'
        },
        {
          condition: 'Harga menyentuh garis 70,5% OTE, tetapi di titik tersebut tidak ada FVG, OB, maupun Breaker.',
          action: 'Jangan langsung entry — OTE adalah filter lokasi, tetap wajib ada PD Array dan konfirmasi struktur.'
        },
        {
          condition: 'Di dalam zona Discount OTE muncul FVG Fresh dan tepat di sebelahnya ada Unicorn (BB + FVG).',
          action: 'Prioritaskan Unicorn (Peringkat #1 S+) karena menggabungkan mitigasi Breaker dan Imbalance FVG.'
        }
      ],
      validRules: [
        'Buy hanya di zona Discount (< 50%) dan Sell hanya di zona Premium (> 50%), idealnya berhimpitan dengan OTE 61,8%–78,6%.',
        'Mengutamakan PD Array dengan peringkat hierarki lebih tinggi (Unicorn, Breaker, iFVG, atau OB+FVG).'
      ],
      invalidRules: [
        'Membeli pada area > 50% (Premium) atau menjual pada area < 50% (Discount), atau memaksakan entry di Equilibrium.',
        'Menggunakan garis Fibonacci 70,5% sebagai sinyal tunggal tanpa kehadiran PD Array.'
      ],
      xauScenario: {
        context: 'Sesi London (15:40 WITA / 14:40 WIB): Gelombang naik XAU/USD M15 dari 2.640,00 ke 2.660,00 ($20).',
        steps: [
          'Equilibrium 50% = 2.650,00; Sabuk OTE 61,8%–78,6% = 2.647,64 – 2.644,28 (titik tengah 70,5% = 2.645,90).',
          'Bullish FVG Fresh di 2.645–2.647 menimpa 70,5% OTE → Buy Limit 2.646,00, SL struktural 2.639,50 ($6,50), TP1 2.660,00 (+$14,00, R:R 1 : 2,15).'
        ]
      },
      failedCase: {
        title: 'Kasus Gagal: Entry di Fibonacci Tanpa PD Array & di Equilibrium',
        context: 'Trader memasang Sell Limit tepat di garis 70,5% tanpa FVG/OB atau terburu-buru masuk di 50% Equilibrium saat struktur M5 belum berbalik.',
        whyFailed: 'Tanpa PD Array dan tanpa R:R di zona ekstrem, harga menembus level 70,5% melanjutkan tren atau menyambar SL pada R:R 1:1.'
      },
      goldenRules: [
        'Jika harga tidak memberi area Discount/Premium yang sah, lewati setup tersebut daripada memaksakan R:R sempit.',
        'Pertemuan PD Array bermutu tinggi di dalam zona OTE (61,8%–78,6%) memberikan efisiensi risiko-imbal hasil terbaik.'
      ],
      quiz: [
        {
          question: 'XAU/USD mencetak gelombang Displacement naik dari `2.600,00` ke `2.640,00`. Di area harga berapakah Anda boleh mencari PD Array (`FVG`/`OB`) untuk **BUY**, dan mengapa area `2.620,00` (`50%`) sebaiknya dihindari?',
          options: [
            'Di atas `2.630,00` (Premium) agar dekat dengan puncak',
            '**Di bawah `2.620,00` (`Zona Discount < 50%`)** — area `2.620,00` adalah *Equilibrium* di mana jarak SL ke `2.600` sama dengan jarak TP ke `2.640` sehingga `R:R` mentok di **`1 : 1`**',
            'Tepat di puncak `2.640,00`',
            'Di mana saja asalkan muncul candle bullish'
          ],
          answerIndex: 1,
          explanation: 'Titik 50% Equilibrium berada di 2.620,00; seluruh area di bawah 2.620,00 adalah Discount yang memberi R:R jauh lebih sehat daripada entry di tengah Equilibrium.'
        },
        {
          question: 'Berapakah rentang persentase resmi **Sabuk Optimal Trade Entry (`OTE`)** beserta titik *sweet spot*-nya dalam metodologi ICT?',
          options: [
            '`10% – 25%` (titik tengah `15%`)',
            '**`61,8% – 78,6%`** dengan titik tengah **`70,5%`**',
            '`45% – 55%` saja',
            '`90% – 100%`'
          ],
          answerIndex: 1,
          explanation: 'Sabuk OTE terletak pada koreksi mendalam 61,8% hingga 78,6% dengan titik tengah 70,5%.'
        },
        {
          question: 'Menurut **Hierarki PD Array (`PD Array Matrix`)** yang juga digunakan di Mapping Cockpit Amy FX Pro, manakah urutan kekuatan yang benar dari terkuat ke standar?',
          options: [
            'Mitigation Block > FVG Tunggal > ICT Unicorn',
            '**`ICT Unicorn (BB + FVG) > Breaker Block > iFVG > Order Block + FVG > FVG Fresh > Mitigation Block`**',
            'Semua PD Array kekuatannya sama persis sehingga bisa dipilih acak',
            'Indikator osilator > Breaker Block > Order Block'
          ],
          answerIndex: 1,
          explanation: 'Konfluensi ganda Unicorn (BB+FVG) dan zona balik kutub (Breaker & iFVG) menempati peringkat hierarki teratas dibanding zona tunggal maupun Mitigation Block tanpa sweep.'
        },
        {
          question: 'Harga `XAU/USD` menyentuh tepat garis `70,5%` OTE, tetapi di sekitar titik tersebut **tidak ada `FVG`, `Order Block`, ataupun `Breaker Block`**. Apa tindakan yang benar?',
          options: [
            'Langsung Market Order karena `70,5%` pasti memantul 100%',
            '**Tidak langsung entry** — karena `OTE` hanyalah filter lokasi Discount/Premium; tetap wajib ada **PD Array valid** dan konfirmasi struktur',
            'Menggandakan ukuran lot agar cepat balik modal',
            'Memindahkan Fibonacci ke candle acak agar cocok'
          ],
          answerIndex: 1,
          explanation: 'Fibonacci OTE adalah alat ukur lokasi, bukan pemicu entry tunggal tanpa kehadiran PD Array institusional.'
        },
        {
          question: 'Pada Dealing Range naik dari `2.640,00` (`1`) ke `2.660,00` (`0`), di harga berapakah titik tengah **`70,5%` OTE** berada?',
          options: [
            '`2.650,00`',
            '**`2.645,90`** (`2.660,00 - (70,5% × $20,00) = 2.660,00 - $14,10`)',
            '`2.654,10`',
            '`2.641,00`'
          ],
          answerIndex: 1,
          explanation: 'Rentang $20,00 × 0,705 = $14,10 retracement dari puncak 2.660,00, menghasilkan level tepat di 2.645,90.'
        }
      ]
    },

    // ═══════════════════════════════════════════════════════════════
    // BAGIAN V — MODEL EKSEKUSI, FILTER GAGAL & MANAJEMEN TRADE: BAB 25, 26, 27
    // ═══════════════════════════════════════════════════════════════
    {
      id: 'model-sweep-mss-fvg',
      number: 25,
      levelId: 4,
      title: 'Model Entry Utama (ICT 2022): Merakit Sweep → MSS/CISD → FVG/OB dari Nol',
      readMinutes: 14,
      diagramId: 'model-sweep-fvg',
      bookFormat: true,
      diagramAfterSection: 1,
      summary: 'Alur lengkap 4 tahap sebab-akibat Model ICT 2022 di XAU/USD (Liquidity Sweep → Displacement + MSS/CISD → Repricing Discount/Premium → SL Struktural & Target DOL), kalibrasi Limit Order terhadap spread Bid/Ask dan kasus Multi-FVG, hukum Cancel Rule berbasis selesainya Sweep Liquidity, serta studi kasus mendalam XAU/USD sesi NY AM.',
      bookSections: [
        {
          number: '25.1',
          heading: 'Mengapa ICT 2022 Bukan Sekadar Pola: Logika Sebab-Akibat Algoritmik',
          shortTitle: 'Logika ICT 2022',
          paragraphs: [
            '**Model Entry ICT 2022** adalah kerangka eksekusi utama (*flagship model*) yang menyusun urutan mekanis **Liquidity Sweep → Displacement + MSS/CISD → Retracement ke FVG/OB di Discount/Premium → Target Draw on Liquidity (`DOL`)** di dalam jam aktif Killzone.',
            'Model ini tidak bertumpu pada tebakan visual atau pola candlestick tunggal, melainkan pada **rantai sebab-akibat Liquidity**. Secara institusional, keempat tahapnya mencerminkan empat proses riil yang harus diselesaikan algoritma sebelum menggerakkan harga jauh: **(1) Pengumpulan Bahan Bakar (*Liquidity Sweep*)** untuk mengeksekusi order counterparty; **(2) Komitmen Reposisi (*Displacement + MSS/CISD + FVG*)** yang meninggalkan ketidakseimbangan harga; **(3) Diskon Harga (*Retracement ke Discount/Premium*)** untuk menambah muatan tanpa mengejar harga mahal; dan **(4) Pengiriman Menuju Tujuan (*Draw on Liquidity / DOL*)**.',
            'Pada grafik XAU/USD, disiplin menunggu rangkaian **H1/M15 Konteks → M5 Eksekusi** secara otomatis menyaring hingga sekitar 70–80% sinyal palsu di tengah konsolidasi. Anda tidak perlu memprediksi puncak atau lembah harian sebelum waktunya; bila salah satu dari empat syarat wajib tidak muncul dengan tegas, keputusan terbaik secara statistik adalah menahan jari dan membiarkan sesi lewat.'
          ]
        },
        {
          number: '25.2',
          heading: 'Prosedur 4 Tahap Mekanis ICT 2022 (Top-Down H1 → M15 → M5)',
          shortTitle: 'Prosedur 4 Tahap',
          paragraphs: [
            'Jalankan keempat tahap berikut secara berurutan dari atas ke bawah. Setiap tahap menjadi kunci pembuka bagi tahap berikutnya sehingga tidak boleh ada satu pun langkah yang diloncati:'
          ],
          table: {
            caption: 'Rantai Eksekusi Mekanis Model Utama ICT 2022 (XAU/USD · H1 → M15 → M5)',
            headers: ['Tahap', 'Timeframe & Fokus', 'Syarat Wajib Terpenuhi', 'Filter Penolakan (Auto-Skip)'],
            rows: [
              ['**1. Konteks & Liquidity Sweep**', 'H1 / M15 (dalam Killzone)', 'Daily Bias & target DOL jelas, di luar News Lock, serta terjadi **Liquidity Sweep** nyata pada level kunci (`Asia H/L`, `London H/L`, `PDH/PDL`, `EQH/EQL`) atau sentuhan **POI H1/H4**', '**Lewati.** Sinyal M5 yang muncul di tengah range tanpa Sweep atau POI HTF hanyalah noise dua arah'],
              ['**2. Konfirmasi Balik Arah**', 'M5 (konfirmasi M15)', 'Muncul candle **Displacement** (`≥ 65%` body tebal) yang mencetak **Body Close** mematahkan Swing (**MSS**) atau Open rangkaian candle sweep (**CISD**) sambil meninggalkan **FVG segar**', '**Lewati.** Koreksi merayap pelan dengan *Wick* acak dan tanpa FVG tidak menunjukkan komitmen institusi'],
              ['**3. Zona Retracement PD**', 'M5 (Dealing Range Kaki MSS)', 'Tarik Fibonacci dari ekstrem sweep hingga akhir kaki dorongan → **FVG / OB** pilihan berada di **Discount (`< 50%`)** untuk Buy atau **Premium (`> 50%`)** untuk Sell (ideal di OTE `61,8%–78,6%`)', '**Lewati** bila satu-satunya FVG berada di area mahal (`> 50%` untuk Buy) dan tidak ada OB tervalidasi di zona tepat'],
              ['**4. Proteksi & Target DOL**', 'M5 (SL) → M15/H1 (TP)', 'SL di luar ujung wick ekstrem sweep (+ buffer spread), `TP1` di Liquidity Pool terdekat (`≥ 1 : 2R`), dan `TP2` di target **DOL utama** (`PDH/PDL`, `London/Asia H-L`)', '**Batalkan setup** bila jarak ruang realistis sebelum rintangan HTF lawan hanya memberi R:R `< 1 : 2`']
            ]
          },
          paragraphsAfter: [
            'Perhatikan bahwa **Timeframe M5** dipilih sebagai kanvas eksekusi utama Gold karena M1 pada XAU/USD terlalu rentan terhadap *spike spread* broker dan noise mikro yang memicu MSS semu hampir setiap 5 menit. Jika struktur M5 tampak sedikit melebar saat sesi New York aktif, Anda tetap dapat membaca struktur yang sama di **M15** dengan logika keempat tahap yang identik.'
          ]
        },
        {
          number: '25.3',
          heading: 'Kalibrasi Titik Entry: Tepi FVG, Multi-FVG, 50% CE, dan Efek Spread Bid/Ask',
          shortTitle: 'Kalibrasi Limit Order',
          paragraphs: [
            'Setelah keempat tahap tervalidasi, presisi profitabilitas jangka panjang di XAU/USD sangat ditentukan oleh cara Anda menempatkan `Limit Order`. Banyak trader memiliki arah analisis benar, tetapi ordernya tertinggal `$0,25` (*missed fill*) atau terjemput terlalu mahal sehingga R:R menyusut:',
            '1. **Memilih di Antara Banyak FVG (*Multi-FVG Selection*):** Saat Displacement XAU/USD memanjang `$8–$12` dalam dua candle M5, sering tercipta 2 kotak FVG bertumpuk. Jangan asal memasang Buy Limit di FVG paling atas yang masih berada di zona **Premium (`> 50%`)**. Pilihlah **FVG paling bawah yang berada di zona Discount (`< 50%`)** atau yang bersinggungan langsung dengan zona **OTE (`61,8%–78,6%`)** serta tepat di atas Order Block pangkal.',
            '2. **Kapan Tepi FVG vs `50% CE` vs `Open OB`:** Apabila ketebalan FVG wajar (`$1,20 – $3,00`), gunakan **tepi pertama FVG** di sisi Discount/Premium untuk menjaga rasio keterjemputan (*fill rate*) tinggi. Namun bila FVG sangat lebar (`> $4,00`), memasang order di tepi pertama membuat jarak SL terlalu lebar dan memotong R:R — geser Limit Order ke garis **`50% Consequent Encroachment (CE)`** atau **`Open Order Block`** tepat di belakangnya.',
            '3. **Kalibrasi Spread Bid/Ask XAU/USD:** Di platform trading (chart default menampilkan harga **Bid**), **Buy Limit** dieksekusi oleh harga **Ask** (`Bid + spread`), sedangkan **Sell Limit** dieksekusi oleh harga **Bid**. Artinya: untuk **Buy Limit** di XAU/USD dengan spread normal `3–4 pips` (`$0,30–$0,40`), geser harga Limit sedikit ke atas **`+$0,40` di atas batas atas BISI/OB** agar saat harga Bid menyentuh zona, Ask tidak menggantung meleset. Sebaliknya, pada posisi **Sell**, Letakkan Stop Loss di atas ujung wick sweep ditambah **buffer spread `+$0,50 – $0,80`** supaya pelebaran spread Ask sesaat tidak menjilat SL sebelum harga jatuh.'
          ]
        },
        {
          number: '25.4',
          heading: 'Hukum Cancel Rule: Mengapa Limit Order Kadaluarsa Menjadi Perangkap Counterparty',
          shortTitle: 'Hukum Cancel Rule',
          paragraphs: [
            'Salah satu kebocoran ekuitas paling senyap pada trader ICT 2022 terjadi bukan karena salah baca tren, melainkan karena **malas menghapus Pending Limit Order yang sudah kadaluarsa**. Saat harga melakukan dorongan cepat menuju target Liquidity (`TP1` atau `DOL`) tanpa sempat menarik mundur ke kotak FVG Anda, tujuan utama pergerakan harga tersebut sebenarnya telah **selesai tuntas**.',
            'Begitu target Liquidity tersapu, institusi mulai merealisasikan profit (*take profit*) atau berbalik arah mengumpulkan Liquidity sisi sebaliknya. Apabila Limit Order lama Anda dibiarkan aktif dan baru terjemput satu jam kemudian saat fase balik arah sudah berjalan, Anda justru menjadi **Liquidity pengumpan (*counterparty liquidity*)** bagi gelombang baru yang bergerak melawan posisi Anda.',
            'Karena itu, terapkan **3 Hukum Cancel Rule Mutlak** berikut tanpa kompromi:',
            '1. **Aturan 80%–100% Target Liquidity (*Objective Completed*):** Jika harga sudah menempuh minimal `80%` jarak menuju `TP1` atau sudah menyapu pool tujuan (`PDH/PDL`, `London/Asia High-Low`) sebelum menjemput Limit Order Anda → **segera batalkan (`Cancel`) order tersebut**.',
            '2. **Batas Jendela Waktu & News Lock:** Apabila order belum tereksekusi hingga jendela Killzone berakhir (misalnya lewat pukul `24:00 WITA / 23:00 WIB` EDT untuk NY AM), atau tinggal `15–30 menit` menjelang rilis data High-Impact USD → **segera batalkan**.',
            '3. **Invalidasi Struktur Mikro Berlawanan:** Jika sebelum menyentuh FVG entry Anda, harga malah membentuk Displacement + MSS berlawanan arah yang merusak kaki setup awal → **segera batalkan**.'
          ]
        },
        {
          number: '25.5',
          heading: 'Studi Kasus Lengkap XAU/USD: Bearish ICT 2022 Sesi NY AM (Angka Riil)',
          shortTitle: 'Studi Kasus ICT 2022',
          paragraphs: [
            'Perhatikan bagaimana keempat tahap mekanis, seleksi FVG di zona Premium, kalibrasi spread Ask pada SL, serta target bertingkat dirangkai utuh pada sesi New York AM XAU/USD:'
          ],
          exampleBox: {
            title: 'Eksekusi Model ICT 2022 — Bearish XAU/USD M5 (NY AM · 20:45 WITA / 19:45 WIB)',
            rows: [
              {
                label: 'Tahap 1 — Konteks HTF & Liquidity Sweep',
                detail: 'Daily Bias dan H1 **Bearish** membidik target DOL utama **`PDL 2.632,00`**; kalender ekonomi bebas News Lock. Pukul `20:35 WITA / 19:35 WIB`, harga melonjak menyapu **London High `2.652,50`** hingga ujung wick **`2.654,00`** tepat menyentuh H1 Bearish Supply, lalu berbalik tajam.'
              },
              {
                label: 'Tahap 2 — Displacement + MSS + FVG (M5)',
                detail: 'Dua candle bearish M5 berbadan padat (`> 70%` body) menutup **Body Close** di bawah Swing Low **`2.649,00`** (**Bearish MSS**), membentuk dua gap: SIBI bawah di `2.646,80–2.648,20` dan SIBI atas di **`2.650,20–2.652,00`**. Dealing range kaki dorongan `2.654,00 → 2.646,00` menempatkan **Equilibrium `50%` di `2.650,00`**. Maka SIBI bawah ditolak (zona Discount `>50%` untuk Sell berarti terlalu murah), dan **SIBI atas `2.650,20–2.652,00`** dipilih karena berada utuh di zona **Premium (`61,8%–75%` OTE)**.'
              },
              {
                label: 'Tahap 3 & 4 — Limit Order, Buffer SL Ask & Target Bertingkat',
                detail: 'Pasang **Sell Limit** di **`2.650,50`** (sedikit di dalam tepi bawah SIBI Premium). **SL** diletakkan di **`2.654,80`** (ujung wick sweep `2.654,00` + buffer spread Ask **`$0,80`** → risiko total **`$4,30` / 43 pips**). Pukul `20:55 WITA`, pullback menjemput `2.650,50` dengan presisi, lalu turun menghantam **TP1 SSL internal `2.641,50`** (**`+$9,00` = `+2,09R`**, amankan 50% lot & geser SL ke BEP+) dan meluncur ke **TP2 `PDL 2.632,50`** (**`+$18,00` = `+4,19R`**; dinaikkan `+$0,50` di atas PDL agar Ask tereksekusi mulus).'
              }
            ]
          }
        },
        {
          number: '25.6',
          heading: '3 Jebakan Terbesar ICT 2022 & Checklist Eksekusi Mekanis',
          shortTitle: 'Jebakan & Checklist',
          paragraphs: [
            'Pastikan Anda terhindar dari tiga jebakan yang paling sering merusak performa Model ICT 2022 pada XAU/USD:',
            '1. **Mengejar FVG di Zona Salah (*Chasing Discount Sell / Premium Buy*):** Memasang Sell Limit di gap paling bawah yang masih berada di area Discount hanya karena takut tertinggal. Biasanya harga justru memantul menembus gap bawah itu untuk menguji SIBI Premium di atasnya sebelum benar-benar jatuh.',
            '2. **Menganggap Setiap Break Swing Kecil Sebagai MSS:** Patah struktur tanpa Sweep Liquidity di belakangnya dan tanpa candle Displacement tebal hanyalah rotasi internal biasa (*liquidity churn*).',
            '3. **Lupa Memperhitungkan Ask pada TP Sell & SL Sell:** Menaruh TP Sell persis di angka PDL `2.632,00` sering gagal menutup posisi ketika harga Bid berhenti di `2.632,10` (Ask `2.632,45`) lalu langsung memantul keras.'
          ],
          callout: {
            tone: 'tip',
            kicker: 'Checklist Wajib 4 Langkah ICT 2022',
            title: 'Kunci 30 Sampel Murni Sebelum Beralih ke Model Lain',
            body: 'Pastikan seluruh checklist terpenuhi sebelum menempatkan Limit Order: **(1)** Sweep level kunci / POI H1 nyata dalam Killzone; **(2)** Displacement ≥ 65% + Body Close MSS/CISD + FVG segar di M5; **(3)** Entry di FVG/OB yang berada di sisi **Discount (< 50%)** untuk Buy atau **Premium (> 50%)** untuk Sell, terkalibrasi spread Bid/Ask; **(4)** SL di luar wick ekstrem + buffer spread, R:R ≥ 1:2, dan siap eksekusi **Cancel Rule** bila target DOL tersentuh lebih dulu.'
          }
        }
      ],
      keyTakeaways: [
        '**Model ICT 2022** adalah rantai sebab-akibat 4 tahap berurutan: **Sweep/POI HTF di Killzone → Displacement + Body Close MSS/CISD + FVG → Retracement ke FVG/OB di Discount/Premium → SL Struktural (+ buffer spread) & TP bertingkat ke DOL**.',
        'Jika terdapat **Multi-FVG** pada satu kaki dorongan, selalu pilih FVG yang berada di zona **Discount/Premium** (ideal OTE `61,8%–78,6%`), bukan mengejar FVG paling luar yang berisiko memicu SL lebih cepat.',
        'Kalibrasikan order terhadap **spread Bid/Ask Gold**: tambah buffer `+$0,40` pada Buy Limit/TP Sell dan `+$0,50–$0,80` di luar wick sweep untuk SL Sell.',
        '**Hukum Cancel Rule:** Wajib segera membatalkan Pending Limit Order bila harga sudah mencapai `80%–100%` target Liquidity (`TP1/DOL`), keluar jendela Killzone, mendekati News Lock, atau terjadi struktur balik arah.'
      ],
      bridgeNext: 'Model ICT 2022 sudah mampu menangkap mayoritas setup harian paling bersih. Namun ketika momentum Gold meluncur begitu agresif sehingga harga hanya memberi koreksi dangkal tanpa kembali ke FVG baru, atau berbalik tajam tepat di level ekstrem mingguan, Anda memerlukan 3 senjata pelengkap di **Bab 26: Model Entry Alternatif: iFVG Entry, Unicorn Setup & Turtle Soup (SMR)**.',
      practiceCta: {
        label: 'Latih Model ICT 2022 di Replay Lab',
        description: 'Praktikkan alur Sweep → MSS → FVG → Cancel Rule bar-by-bar di Backtest Replay Lab XAU/USD pada sesi London dan NY.',
        href: 'trading-practice/candle-replay.html'
      },
      conceptBlocks: [
        {
          heading: 'Rantai Sebab-Akibat 4 Tahap ICT 2022',
          paragraphs: [
            'Model ICT 2022 memastikan Anda masuk hanya setelah pihak institusi menyerap Liquidity (Sweep), menunjukkan komitmen reposisi (Displacement + MSS/CISD + FVG), dan mengembalikan harga ke zona nilai wajar (Discount/Premium).',
            'Dengan menyaring Multi-FVG ke zona OTE/Discount-Premium, mengkalibrasi spread Bid/Ask, serta disiplin menjalankan Cancel Rule ketika target DOL tercapai lebih dulu, Anda menghindari sebagian besar perangkap counterparty di XAU/USD.'
          ]
        }
      ],
      mappingSteps: [
        'Verifikasi Daily Bias, target DOL H1/M15, bebas News Lock, dan tunggu Liquidity Sweep nyata (Asia/London/PDH/PDL) atau sentuhan POI HTF di dalam Killzone.',
        'Tunggu konfirmasi Displacement (≥ 65% body) + Body Close MSS atau CISD di M5 yang meninggalkan FVG segar.',
        'Tarik Dealing Range kaki dorongan; pilih FVG/OB yang murni di Discount (<50%) untuk Buy atau Premium (>50%) untuk Sell, lalu pasang Limit Order terkalibrasi spread dengan SL di luar wick ekstrem (+ buffer spread) dan R:R ≥ 1:2.',
        'Pantau Cancel Rule: segera hapus Limit Order bila harga sudah menyentuh 80–100% jarak TP1/DOL, memasuki News Lock, atau jendela Killzone berakhir.'
      ],
      decisionTree: [
        {
          condition: 'Terdapat 2 kotak SIBI M5 setelah Bearish MSS, satu di 35% range (Discount) dan satu di 68% range (Premium).',
          action: '**Pilih SIBI di 68% (Premium)** — abaikan gap dangkal di sisi Discount agar tidak terkena pullback penjemputan sebelum turun.'
        },
        {
          condition: 'Sell Limit di Bearish FVG belum terjemput, tetapi harga sudah langsung turun menyapu 90%–100% target PDL.',
          action: '**Segera batalkan (`Cancel`) Sell Limit** — tujuan algorithmic DOL telah selesai sehingga limit kadaluarsa rawan tersapu reversal.'
        },
        {
          condition: 'Muncul FVG M5 rapi, tetapi sebelumnya tidak ada Sweep Liquidity maupun sentuhan POI HTF.',
          action: '**Lewati (`Skip`)** — tahap 1 sebagai bahan bakar pergerakan belum terpenuhi.'
        }
      ],
      validRules: [
        'Wajib didahului Sweep Liquidity nyata (Asia High/Low, London High/Low, PDH/PDL, EQH/EQL) atau sentuhan POI HTF sebelum MSS/CISD.',
        'FVG/OB entry berada di zona Discount (< 50%) untuk Buy atau Premium (> 50%) untuk Sell dengan R:R ≥ 1 : 2.',
        'Limit Order, TP Sell, dan SL memperhitungkan jarak spread Bid/Ask riil XAU/USD.'
      ],
      invalidRules: [
        'Membiarkan pending Limit Order aktif setelah harga menyelesaikan target Draw on Liquidity.',
        'Mengejar kotak FVG yang salah sisi (Buy di Premium / Sell di Discount) karena takut ketinggalan gerak.',
        'Menganggap patah struktur M1/M5 tanpa Displacement dan tanpa Sweep sebagai sinyal MSS yang sah.'
      ],
      xauScenario: {
        context: 'Sesi NY AM (20:45 WITA / 19:45 WIB), Bias H1 Bearish menuju PDL 2.632,00.',
        steps: [
          'Sweep London High 2.652,50 hingga 2.654,00 → Displacement + Bearish MSS M5 di bawah 2.649,00 mencetak dua SIBI; dipilih SIBI atas 2.650,20–2.652,00 di zona Premium OTE.',
          'Sell Limit 2.650,50, SL 2.654,80 (+$0,80 buffer spread Ask → risiko $4,30), TP1 2.641,50 (+2,09R), TP2 2.632,50 (+$0,50 buffer Ask di atas PDL → +4,19R).'
        ]
      },
      failedCase: {
        title: 'Kasus Gagal: Limit Order Kadaluarsa & Memilih FVG Salah Sisi',
        context: 'Trader menaruh Sell Limit di SIBI bawah (area Discount) lalu membiarkannya aktif ketika harga langsung menyentuh PDL dan berbalik naik.',
        whyFailed: 'Order terlambat terjemput justru saat fase distribusi/reversal baru dimulai setelah target DOL selesai tereksekusi.'
      },
      goldenRules: [
        'Setiap tahap Model ICT 2022 adalah prasyarat sebab-akibat bagi tahap berikutnya — jangan pernah meloncati tahap 1 (Sweep/POI) maupun tahap 3 (Discount/Premium).',
        'Kunci minimal 30 sampel murni hanya dengan Model ICT 2022 sebelum menambahkan model alternatif lain.'
      ],
      quiz: [
        {
          question: 'Secara mekanisme institusional, mengapa **Model ICT 2022** mewajibkan **Liquidity Sweep** sebelum MSS/FVG dan tidak langsung masuk hanya karena melihat FVG?',
          options: [
            'Karena broker hanya membuka order setelah ada tiga *Wick* panjang',
            'Karena **Liquidity Sweep** menyediakan bahan bakar order *counterparty* bagi institusi untuk mengisi posisi besar sebelum melakukan *Displacement* ke arah tujuan DOL',
            'Karena FVG hanya sah bila terbentuk di atas garis SMA 200',
            'Supaya trader harus menunggu hingga akhir pekan'
          ],
          answerIndex: 1,
          explanation: 'Tanpa Sweep Liquidity atau sentuhan POI HTF, dorongan mikro sering kali sekadar fluktuasi acak yang tidak memiliki bahan bakar order institusional.'
        },
        {
          question: 'Setelah Bearish MSS M5 dari `2.654,00` ke `2.646,00` (Equilibrium `2.650,00`), terbentuk dua SIBI: SIBI A (`2.647,00–2.648,50`) dan SIBI B (`2.650,50–2.652,20`). Di mana **Sell Limit** seharusnya dipasang?',
          options: [
            'Di SIBI A karena paling dekat dengan harga berjalan agar pasti cepat terjemput',
            'Di **SIBI B (`2.650,50–2.652,20`)** karena berada utuh di zona **Premium (`> 50%`)**, sementara SIBI A masih di area Discount yang rawan tertembus pullback',
            'Memasang Buy Stop di SIBI A sekaligus Sell Stop di SIBI B',
            'Langsung Market Sell di `2.646,00`'
          ],
          answerIndex: 1,
          explanation: 'Dalam kondisi Multi-FVG, selalu prioritaskan kotak yang berada di sisi nilai wajar benar (Premium untuk Sell, Discount untuk Buy).'
        },
        {
          question: 'Pada setup **Sell** XAU/USD dengan target teknikal **`PDL 2.632,00`** dan spread normal `$0,35–$0,45`, bagaimana penempatan **SL** dan **TP** yang benar terhadap mekanisme Bid/Ask?',
          options: [
            'SL tepat di ujung wick dan TP di `2.631,50` di bawah PDL',
            'Tambahkan **buffer spread** di luar ujung wick atas untuk SL (karena SL Sell dieksekusi harga **Ask**), serta naikkan TP sedikit di atas PDL (`2.632,45–2.632,50`) agar Bid tidak terhalang spread sebelum menutup order',
            'Hilangkan SL dan TP supaya tidak pernah tersentuh spread',
            'Kurangi target TP menjadi `$0,50` saja'
          ],
          answerIndex: 1,
          explanation: 'Posisi Sell dibuka di Bid dan ditutup (baik SL maupun TP) oleh harga Ask, sehingga sisi atas SL dan tepi target TP wajib memperhitungkan napas spread Ask.'
        },
        {
          question: 'Anda memasang `Sell Limit` di SIBI Premium, tetapi sebelum menjemput order Anda harga sudah meluncur turun hingga menyapu **100% target PDL**. Apa tindakan wajib sesuai **Cancel Rule**?',
          options: [
            'Membiarkan Sell Limit aktif sampai malam karena masih di dalam Killzone',
            '**Segera menghapus (`Cancel`) Sell Limit tersebut** — karena target DOL sudah selesai tercapai dan order yang baru terjemput belakangan rawan menjadi umpan pembalikan arah',
            'Mengganti lot menjadi 3× lebih besar pada Sell Limit yang sama',
            'Mengubahnya menjadi Buy Limit tanpa konfirmasi MSS'
          ],
          answerIndex: 1,
          explanation: 'Setelah tujuan Liquidity tuntas diraih, alasan dasar di balik setup lama berakhir dan pullback berikutnya sering menjadi awal tren balik.'
        },
        {
          question: 'Mengapa pada XAU/USD kerangka eksekusi **Model ICT 2022** lebih mengutamakan struktur **M5** (dengan konteks H1/M15) dibanding langsung mengejar setiap MSS di M1?',
          options: [
            'Karena grafik M1 dilarang di pasar komoditas',
            'Karena pada emas, timeframe **M1 terlalu sering memicu false MSS dan fluktuasi spread**, sedangkan M5 menyaring noise sekaligus tetap menjaga rasio R:R tajam minimal `1 : 2`',
            'Karena M5 selalu menghasilkan 20 sinyal per jam',
            'Karena Moving Average tidak bekerja di M1'
          ],
          answerIndex: 1,
          explanation: 'M5 menyeimbangkan kecepatan sinyal harian dengan ketahanan struktur yang jauh lebih andal terhadap noise dan pelebaran spread emas.'
        }
      ]
    },
    {
      id: 'model-order-block-sniper',
      number: 17,
      levelId: 4,
      title: 'Model 2: Order Block + Mean Threshold Sniper',
      readMinutes: 5,
      diagramId: 'model-ob-sniper',
      summary: 'Saat Displacement begitu cepat sehingga FVG sangat tipis atau harga menembus FVG lebih dalam, Order Block + 50% Mean Threshold adalah benteng masuk presisi tinggi.',
      conceptBlocks: [
        {
          heading: 'Kapan Memakai Model Order Block Dibanding FVG?',
          paragraphs: [
            'Sering kali pada XAU/USD, harga sweep Liquidity lalu melesat dengan FVG kecil yang berada di atas OB, atau harga melakukan koreksi sedikit lebih dalam menembus FVG untuk menjemput Order Block di pangkal dorongan.',
            'Model 2 membidik reaksi di Open Order Block atau tepat di garis 50% Mean Threshold (MT) dari body OB. Karena posisinya lebih dalam ke arah ekstrem, jarak Stop Loss jauh lebih ketat — menghasilkan R:R 1:3 hingga 1:5.'
          ]
        },
        {
          heading: 'Filter Wajib: OB Harus Punya FVG & Sweep',
          paragraphs: [
            'Order Block yang berdiri sendirian tanpa FVG tepat di atas/bawahnya adalah OB lemah. Pada Model 2, kita mencari keselarasan "OB + FVG berdempetan": FVG membuktikan kecepatan, sedangkan OB di pangkalnya menjadi lantai pijakan terakhir institusi.'
          ]
        }
      ],
      validRules: [
        'OB adalah candle berlawanan terakhir yang langsung sweep Liquidity sebelum Displacement.',
        'Terdapat FVG yang terbentuk persis keluar dari OB tersebut.',
        'Entry di Open OB (konservatif) atau 50% Mean Threshold (sniper) dengan SL di luar wick OB.'
      ],
      invalidRules: [
        'Memakai OB di tengah-tengah jalan (continuation OB) yang sudah pernah disentuh.',
        'Memaksa entry di Mean Threshold jika harga sudah memantul kuat dari Open OB dan mencetak struktur baru.',
        'Ukuran candle OB terlalu raksasa (misal >$10 di M5) sehingga risiko terlalu besar.'
      ],
      xauScenario: {
        context: 'Sesi London (16:15 WITA), XAU/USD sweep PDL 2.635 dengan 1 candle bearish M5 (Open 2.638,50, Close 2.636,00, Wick Low 2.634,50) lalu meledak naik mencetak MSS + FVG.',
        steps: [
          'Tandai Bullish OB: Open 2.638,50, Mean Threshold (50% body) = 2.637,25.',
          'Saat harga turun mengisi FVG dan menusuk masuk ke 2.637,50 (dekat MT) dengan ekor penolakan, Buy Limit terjemput.',
          'SL di 2.633,80 ($3,70 risiko). Target Asia High 2.651,00 (+$13,50) menghasilkan R:R 1:3,6.'
        ]
      },
      goldenRules: [
        'OB terbaik selalu menjadi "pelaku" yang sweep Liquidity dan melahirkan FVG.',
        'Gunakan Open OB jika ingin peluang terjemput lebih tinggi; gunakan 50% MT jika ingin R:R lebih tajam.'
      ],
      quiz: [
        {
          question: 'Apa keuntungan utama menaruh entry di 50% Mean Threshold dibanding Open Order Block?',
          options: [
            'Pasti terjemput 100% di setiap trade',
            'Jarak ke Stop Loss lebih sempit sehingga rasio Risk:Reward (R:R) jauh lebih besar',
            'Tidak perlu memasang Stop Loss',
            'Bisa melawan tren H1 dengan aman'
          ],
          answerIndex: 1,
          explanation: 'Masuk lebih dalam di 50% MT memperkecil jarak SL dan memperlebar jarak TP, dengan kompromi sesekali tertinggal jika harga hanya menyentuh Open OB.'
        },
        {
          question: 'Ciri apa yang wajib menyertai sebuah Order Block pada Model 2 agar tidak terjebak OB palsu?',
          options: [
            'OB tersebut sweep Liquidity dan langsung melahirkan Displacement + FVG',
            'OB berada di atas 80% Premium untuk posisi Buy',
            'OB sudah pernah diuji 3 kali sebelumnya',
            'OB terbentuk saat spread rollover subuh'
          ],
          answerIndex: 0,
          explanation: 'Sweep + FVG membuktikan adanya injeksi order institusional nyata di candle OB tersebut.'
        },
        {
          question: 'Jika candle M5 pada Bullish OB memiliki Open 2.650 dan Close 2.646, di harga berapa garis 50% Mean Threshold-nya?',
          options: [
            '2.649',
            '2.648',
            '2.644',
            '2.652'
          ],
          answerIndex: 1,
          explanation: 'Titik tengah antara Open 2.650 dan Close 2.646 adalah (2.650 + 2.646) / 2 = 2.648.'
        }
      ]
    },
    {
      id: 'model-ifvg-inversion',
      number: 20,
      levelId: 3,
      title: 'Inversion Fair Value Gap (iFVG): Saat FVG Gagal Berubah Jadi Peluang',
      subtitle: 'Panduan mendalam mekanisme perpindahan kendali arus order di balik Inversion Fair Value Gap (+iFVG & -iFVG), kondisi SIBI/BISI yang tertembus Body Close penuh pasca-Sweep, perbandingan strategis iFVG vs FVG biasa vs Breaker, 4 langkah praktis di NY AM, studi kasus XAU/USD, dan filter kegagalan.',
      readMinutes: 13,
      diagramId: 'model-ifvg-flip',
      bookFormat: true,
      diagramAfterSection: 1,
      summary: 'Kuasai Inversion Fair Value Gap (+iFVG & -iFVG) pada XAU/USD: mengapa kegagalan FVG lawan membuktikan pergeseran arus order institusi, tabel kriteria validasi Body Close pasca-Sweep/POI HTF, perbandingan iFVG vs FVG vs Breaker, 4 langkah eksekusi cepat di NY AM Killzone, studi kasus +iFVG lengkap, dan filter jebakan sideways.',
      bookSections: [
        {
          number: '20.1',
          heading: 'Arus Order di Balik iFVG: Mengapa FVG yang Jebol Justru Berubah Menjadi Benteng?',
          shortTitle: 'Mekanisme iFVG',
          paragraphs: [
            '**Inversion Fair Value Gap (`iFVG`)** adalah bekas kotak **Fair Value Gap (`FVG`)** yang gagal menahan harga dan ditembus penuh oleh **`Body Close`** candle lawan, sehingga fungsinya **berbalik kutub** — bekas Bearish FVG (`SIBI`) berubah menjadi pijakan naik (**`+iFVG`**), dan bekas Bullish FVG (`BISI`) berubah menjadi atap turun (**`-iFVG`**).',
            'Perhatikan mekanismenya saat `XAU/USD` baru saja menyapu `Asia Low` atau `PDL` (*SSL*), dan tepat di atas titik sweep tersebut tertinggal sebuah kotak **Bearish FVG (`SIBI`)** dari kaki penurunan terakhirnya. Jika penjual masih memegang kendali pasar, `Bearish FVG` tersebut harus menolak harga yang memantul naik. Namun apabila gelombang pembeli begitu agresif hingga sebuah candle bullish menutup **`Body Close` menembus penuh melewati batas atas `SIBI`**, itu adalah bukti telak bahwa dinding jual institusi di dalam `SIBI` telah dilindas habis (*disrespected*) dan kendali buku order telah berpindah tangan.',
            'Pada detik penutupan itulah bekas `Bearish FVG (SIBI)` yang gagal resmi berbalik kutub menjadi **Bullish Inversion Fair Value Gap (`+iFVG`)**—bekas area penolakan turun berubah menjadi pijakan penopang naik! Sebaliknya, bekas `Bullish FVG (BISI)` yang ditembus penuh ke bawah oleh `Body Close` berubah menjadi **Bearish Inversion Fair Value Gap (`-iFVG`)**. *(Pada Chart Gold Mapping Cockpit Amy FX Pro, zona ini tampil sebagai `+iFVG` ungu untuk Buy dan `-iFVG` amber untuk Sell.)*'
          ]
        },
        {
          number: '20.2',
          heading: 'Cara Validasi: iFVG Sah vs FVG Tertembus di Tengah Sideways',
          shortTitle: 'Syarat Mutlak iFVG',
          paragraphs: [
            'Kesalahan terbesar trader setelah mengenal `iFVG` adalah menganggap **semua** FVG yang tertembus di grafik `M5` merupakan sinyal balik arah. Di pasar mendatar (*sideways*), kotak FVG memang akan ditembus bolak-balik tanpa arti institusional. Saring ketat menggunakan tabel kriteria berikut:'
          ],
          table: {
            caption: 'Kriteria Validasi +iFVG (Bullish), -iFVG (Bearish) & Penolakan Palsu',
            headers: ['Jenis iFVG', 'Asal Kotak', 'Syarat Sah Perubahan Kutub', 'Konteks Wajib di Latar Belakang'],
            rows: [
              ['**Bullish `+iFVG`**', 'Bekas **Bearish FVG (`SIBI`)** pada kaki penurunan terakhir.', 'Candle bullish menutup **`Body Close`** penuh di atas batas atas `SIBI` (bukan sekadar tusukan wick).', 'Wajib terjadi tepat setelah **Sweep `SSL`** (`Asia Low`, `PDL`, `EQL`) atau sentuhan **POI Bullish HTF** di Killzone.'],
              ['**Bearish `-iFVG`**', 'Bekas **Bullish FVG (`BISI`)** pada kaki kenaikan terakhir.', 'Candle bearish menutup **`Body Close`** penuh di bawah batas bawah `BISI` (bukan sekadar tusukan wick).', 'Wajib terjadi tepat setelah **Sweep `BSL`** (`Asia High`, `PDH`, `EQH`) atau sentuhan **POI Bearish HTF** di Killzone.'],
              ['**Bukan iFVG (`SKIP`)**', 'FVG yang hanya ditembus **wick** atau tertembus di tengah konsolidasi sepi Asia.', 'Belum ada `Body Close` di luar kotak atau tidak didahului *Sweep* / POI HTF.', 'FVG asal masih aktif atau pasar sedang *choppy* tanpa arah institusional.']
            ]
          }
        },
        {
          number: '20.3',
          heading: 'Perbandingan Strategis: iFVG vs FVG Normal vs Breaker & Chain Inversion',
          shortTitle: 'iFVG vs FVG vs Breaker',
          paragraphs: [
            'Kapan Anda mengandalkan `iFVG` dibanding menunggu `FVG` baru atau `Breaker Block`? Ketiganya tidak saling bertentangan, melainkan bekerja pada ritme momentum yang berbeda:',
            '• **`iFVG` vs `FVG` Normal:** `FVG` normal membutuhkan dorongan lanjutan yang sudah melahirkan celah baru dan sering menarik koreksi lebih dalam ke `50%` range. **`iFVG` muncul lebih awal** tepat pada momen dinding FVG lawan ditembus—sehingga sangat berguna saat momentum `XAU/USD` melaju kencang tanpa memberi *pullback* dalam.',
            '• **`iFVG` vs `Breaker Block`:** Kedua konsep ini sama-sama berbasis *kegagalan zona lawan*, hanya objeknya yang berbeda (`iFVG` = bekas celah ketidakseimbangan `FVG` yang gagal; `Breaker Block` = bekas blok candle `Order Block` yang gagal). Jika keduanya bertumpuk pada harga yang sama, kekuatan pantulannya berlipat ganda!',
            '• **Fenomena *Chain Inversion* (Inversi Berantai):** Pada hari tren kuat Gold (`NY AM Expansion`), gelombang beli sering menembus **`2` hingga `3` kotak `SIBI` berturut-turut** dalam 20 menit. Setiap `SIBI` yang tumbang berturut-turut menjadi tangga `+iFVG` berantai yang mengonfirmasi agresivitas *Order Flow* institusional. Jika kamu ketinggalan `+iFVG` pertama, `+iFVG` kedua yang baru ditembus sering menjadi pijakan *re-entry* cepat selama masih ada ruang gerak (*Room-to-Run*) menuju `DOL`.'
          ]
        },
        {
          number: '20.4',
          heading: '4 Langkah Praktis Eksekusi iFVG & Fungsi Ganda sebagai Sinyal Early Exit',
          shortTitle: '4 Langkah Praktis iFVG',
          paragraphs: [
            'Di pasar Gold pada **NY AM Killzone (`19:00–22:00 WITA` EDT / `20:00–23:00 WITA` EST)** atau **NY AM Silver Bullet (`22:00–23:00 WITA` EDT / `23:00–00:00 WITA` EST)**, harga kerap memantul sangat cepat pasca-sweep sehingga tidak mau turun lagi ke pangkal bawah. Ikuti 4 langkah ini untuk menangkapnya lewat `iFVG`:',
            '1. **Tunggu Pemicu Sweep / POI HTF:** Pastikan harga baru saja menyapu `Asia H/L`, `PDH/PDL`, `London H/L`, atau menyentuh `FVG/OB H1–H4` searah `Daily Bias`.',
            '2. **Kunci FVG Lawan Terakhir di Kaki Sweep:** Tandai `SIBI` (atau `BISI`) terakhir yang mengantar harga menyapu level Liquidity tersebut.',
            '3. **Wajib Tunggu `Body Close` Penuh Menembus Kotak:** Jangan masuk saat candle masih berjalan di menit ke-2! Tunggu candle `M5` (atau `M1` bila di dalam POI `M15`) menutup badannya penuh melewati sisi belakang kotak FVG lawan. *(Bila ada 2 FVG lawan yang tertembus serentak, utamakan **iFVG pertama paling dekat titik sweep** selama `R:R` tetap `≥ 1 : 2`.)*',
            '4. **Masuk di Retest Tepi Luar / `50% CE` Kotak `iFVG`:** Pasang limit atau eksekusi saat *retest* singkat ke tepi luar kotak `iFVG` (atau titik `50% CE`-nya), dengan **SL struktural di balik ujung ekstrem sweep (+ napas spread)**.',
            '**Fungsi Ganda `iFVG` sebagai Sinyal *Early Exit / Active-Trade Invalidation*:** Selain untuk membuka entry baru, trader institusional memakai `iFVG` untuk **melindungi posisi yang sedang berjalan**. Misalkan kamu sedang memegang posisi **BUY** dari sesi London yang sudah profit `+1,5R`, lalu saat harga menyentuh `PDH` muncul candle `M5` merah yang menutup `Body Close` menembus penuh `Bullish FVG` terakhir ke bawah (**`-iFVG`**). Kemunculan `-iFVG` di depan target HTF itu adalah alarm keras bahwa kendali pembeli baru saja patah — sinyal ideal untuk langsung *Take Profit* atau mengamankan sebagian besar posisi sebelum profitnya tergerus habis.'
          ]
        },
        {
          number: '20.5',
          heading: 'Studi Kasus Lengkap XAU/USD: Bullish `+iFVG` Pasca-Sweep Asia Low',
          shortTitle: 'Studi Kasus +iFVG Gold',
          paragraphs: [
            'Berikut alur kejadian dan hitungan risiko riil ketika memanfaatkan **`+iFVG`** pada sesi NY AM di grafik `M5` Gold:'
          ],
          exampleBox: {
            title: 'Eksekusi +iFVG M5 XAU/USD (NY AM · 21:10 WITA / 20:10 WIB EDT)',
            rows: [
              {
                label: 'Tahap 1 — Sweep SSL & Identifikasi SIBI Lawan',
                detail: 'Bias `H1` **Bullish** menuju `DOL` `NY High 2.658,50`. Harga turun menyapu **`Asia Low 2.644,00`** dengan ujung wick mencapai **`2.643,80`**, meninggalkan **Bearish FVG (`SIBI`)** bersih di **`2.646,50 – 2.648,00`** (`50% CE = 2.647,25`).'
              },
              {
                label: 'Tahap 2 — Penembusan SIBI oleh `Body Close`',
                detail: 'Dari `2.643,80`, pembeli membalikkan arah dengan 1 candle bullish `M5` dominan yang menutup **`Body Close` di `2.649,20`**—melampaui penuh batas atas `SIBI 2.648,00`. Kotak `2.646,50–2.648,00` resmi berubah fungsi menjadi **Bullish `+iFVG`**.'
              },
              {
                label: 'Tahap 3 — Retest Terukur & Hitungan `R:R`',
                detail: 'Candle `M5` berikutnya mundur sesaat menyentuh batas atas `+iFVG` di **`2.648,00`**. Entry **Buy di `2.648,00`**, SL struktural di bawah ujung sweep **`2.643,40`** (risiko **`$4,60` / `46 pips`** termasuk napas spread), target `NY High` **`2.658,50`** (`+$10,50` → **`R:R = 1 : 2,28`**).'
              }
            ]
          }
        },
        {
          number: '20.6',
          heading: 'Dua Jebakan Utama iFVG (Fake Inversion & Melawan HTF DOL) + Checklist',
          paragraphs: [
            'Waspadai dua penyebab kegagalan utama `iFVG` di Gold: **(1) Fake Inversion (`wick-only break`)** — di `XAU/USD`, candle `M5` sering menusuk keluar batas atas `SIBI` di tengah perjalanan, lalu pada 30 detik terakhir sebelum tutup candle justru ditarik turun dan menutup body *di dalam* atau *di bawah* `SIBI`. Selama body gagal ditutup penuh di luar kotak, `SIBI` lama tetap aktif! **(2) Failed `iFVG` Melawan `HTF DOL`** — bila `Daily` dan `H4` sedang Bearish sangat kuat mengejar `PDL` yang belum tersentuh, kemunculan `+iFVG` kecil di `M5` di tengah jalan hanyalah jeda koreksi dangkal yang sangat rawan dilindas habis begitu arus jual `H4` kembali menekan menuju `PDL`.'
          ],
          callout: {
            tone: 'warn',
            kicker: 'Filter Wajib iFVG',
            title: 'Checklist 4 Syarat Sebelum Mengeksekusi iFVG',
            body: '☐ Apakah ada **Sweep Liquidity (`BSL`/`SSL`)** atau sentuhan **POI `H1`/`H4`** di dalam jam **Killzone** sebagai pemicu?\n☐ Apakah candle `M5`/`M15` sudah selesai tutup dan mencetak **`Body Close` penuh** melewati sisi belakang kotak FVG lawan?\n☐ Apakah entry *retest* di tepi `iFVG` / `50% CE` memberi ruang **`R:R ≥ 1 : 2`** dengan SL di balik ujung sweep?\n☐ Apakah masih searah (atau tidak menabrak keras) `DOL` & Daily Bias?'
          }
        }
      ],
      keyTakeaways: [
        '**Inversion FVG (`iFVG`)** lahir saat FVG lawan gagal menahan harga dan ditembus penuh oleh **`Body Close`** (bukan sekadar wick).',
        'Bekas **Bearish FVG (`SIBI`)** yang ditembus `Body Close` ke atas berubah menjadi **Bullish `+iFVG`**; bekas **Bullish FVG (`BISI`)** yang ditembus `Body Close` ke bawah berubah menjadi **Bearish `-iFVG`**.',
        'Syarat mutlak `iFVG` bermutu tinggi: **wajib didahului Sweep Liquidity (`BSL`/`SSL`) atau sentuhan `POI HTF` di jam Killzone**—bukan FVG tertembus di tengah *sideways* Asia.',
        '`iFVG` unggul di momentum cepat `NY AM` / `Silver Bullet` ketika `XAU/USD` tidak memberi koreksi dalam ke Order Block awal.'
      ],
      bridgeNext: 'Setelah memahami FVG normal (Bab 19) dan FVG yang berbalik kutub menjadi `iFVG` (Bab 20), kita mundur satu langkah ke pangkal dorongan tempat akumulasi order institusi berlangsung sebelum FVG tercipta—yakni **Bab 21: Order Block (OB) Bermutu Tinggi vs Trap OB & 50% Mean Threshold**.',
      practiceCta: {
        label: 'Pantau Zona +iFVG / -iFVG di Chart Gold',
        description: 'Buka Chart Gold di Mapping Cockpit untuk melihat zona +iFVG (ungu) dan -iFVG (amber) beserta garis 50% CE secara otomatis.',
        href: '../mapping/index.html'
      },
      conceptBlocks: [
        {
          heading: 'Mekanisme Balik Kutub Inversion FVG (+iFVG & -iFVG)',
          paragraphs: [
            'Saat FVG lawan (SIBI/BISI) ditembus penuh oleh Body Close pasca-sweep Liquidity atau sentuhan POI HTF di jam Killzone, kendali arus order berbalik dan kotak tersebut berubah fungsi menjadi Inversion FVG (+iFVG atau -iFVG).',
            'iFVG menangkap perpindahan kendali lebih awal pada momentum cepat sesi NY AM ketika harga tidak sempat koreksi dalam menuju Order Block awal.'
          ]
        }
      ],
      mappingSteps: [
        'Pastikan harga baru saja menyapu level Liquidity (BSL/SSL) atau menyentuh POI HTF di dalam Killzone.',
        'Tandai FVG lawan terakhir pada kaki sweep, lalu tunggu candle selesai tutup dengan Body Close menembus penuh seluruh kotak FVG tersebut.',
        'Gunakan retest ke sisi luar kotak iFVG (atau garis 50% CE) sebagai titik entry dengan SL struktural di balik ujung sweep (+ napas spread).'
      ],
      decisionTree: [
        {
          condition: 'Wick candle menembus Bearish FVG, tetapi Body Close kembali ditutup di dalam kotak.',
          action: 'Belum sah menjadi iFVG — jangan entry dulu; tunggu Body Close menembus penuh melewati seluruh kotak FVG.'
        },
        {
          condition: 'FVG tertembus penuh di tengah konsolidasi Asia tanpa Sweep Liquidity atau POI HTF.',
          action: 'SKIP — tanpa konteks Liquidity, iFVG di area konsolidasi sangat rawan whipsaw.'
        },
        {
          condition: 'Ada 2 SIBI berturut-turut di kaki sweep SSL yang keduanya ditembus Body Close bullish sekaligus.',
          action: 'Prioritaskan +iFVG pertama yang paling dekat dengan titik sweep selama SL di balik sweep masih menjaga R:R ≥ 1 : 2.'
        }
      ],
      validRules: [
        'Didahului Sweep Liquidity (BSL/SSL) atau sentuhan POI H1/M15 di dalam jam Killzone.',
        'FVG lawan ditembus penuh oleh Body Close setelah candle close (bukan sekadar wick).'
      ],
      invalidRules: [
        'Mengambil iFVG di tengah pasar sideways tanpa konteks Sweep atau POI HTF.',
        'Masuk sebelum candle penembus kotak FVG benar-benar selesai tutup (close).'
      ],
      xauScenario: {
        context: 'NY AM (21:10 WITA / 20:10 WIB EDT): Sweep Asia Low 2.644,00 (ekor 2.643,80) meninggalkan Bearish FVG 2.646,50–2.648,00.',
        steps: [
          'Candle bullish M5 menutup Body Close di 2.649,20 menembus penuh Bearish FVG → sah menjadi Bullish +iFVG.',
          'Retest ke 2.648,00: Buy dengan SL struktural 2.643,40 ($4,60) dan target NY High 2.658,50 (+$10,50, R:R 1 : 2,28).'
        ]
      },
      failedCase: {
        title: 'Kasus Gagal: iFVG di Tengah Konsolidasi',
        context: 'Trader mengambil iFVG M5 pada jam sepi Asia tanpa sweep Liquidity dan tanpa arah H1.',
        whyFailed: 'Di pasar sideways, FVG sering ditembus bolak-balik tanpa komitmen arah institusi.'
      },
      goldenRules: [
        'FVG lawan yang ditembus penuh oleh Body Close pasca-sweep membuktikan perpindahan kontrol arus order.',
        'Wajib menunggu Body Close penuh keluar dari kotak FVG — bukan sekadar wick.'
      ],
      quiz: [
        {
          question: 'Bagaimana syarat mutlak agar sebuah **Bearish FVG (`SIBI`)** sah berubah kutub menjadi **Bullish Inversion FVG (`+iFVG`)**?',
          options: [
            'Harga naik menyentuh kotak SIBI lalu turun kembali',
            'Setelah **Sweep `SSL` atau sentuhan POI HTF**, candle bullish menutup **`Body Close`** menembus penuh di atas seluruh kotak `SIBI`',
            'Hanya ujung wick atas yang menyentuh garis 50% CE',
            'Terbentuk 3 candle bearish baru di bawahnya'
          ],
          answerIndex: 1,
          explanation: 'Perubahan kutub iFVG mewajibkan Body Close menembus penuh sisi belakang kotak FVG lawan setelah Sweep Liquidity atau sentuhan POI HTF.'
        },
        {
          question: 'Mengapa **`iFVG`** sering diandalkan trader `XAU/USD` pada sesi **NY AM / Silver Bullet** dibanding menunggu retracement ke Order Block pangkal?',
          options: [
            'Karena tidak membutuhkan Stop Loss',
            'Karena memberikan konfirmasi perubahan arus order lebih cepat saat emas bergerak kencang tanpa sempat melakukan retracement dalam ke OB awal',
            'Karena bisa dipakai saat pasar tutup akhir pekan',
            'Karena akurasinya selalu 100% tanpa pernah menyentuh SL'
          ],
          answerIndex: 1,
          explanation: 'Pada momentum cepat XAU/USD, iFVG menangkap perpindahan arus order pasca-sweep lebih awal ketika koreksi dangkal saja.'
        },
        {
          question: 'Kapan sebuah FVG yang tertembus penuh **TIDAK BOLEH** dieksekusi sebagai sinyal `iFVG`?',
          options: [
            'Saat muncul tepat setelah sweep Asia Low di NY AM Killzone',
            'Saat muncul di tengah pasar *sideways*/konsolidasi tanpa latar belakang **Sweep Liquidity** maupun **POI HTF**',
            'Saat searah dengan Daily Bias dan R:R di atas 1:2',
            'Saat terjadi retest bersih di tepi luar kotak iFVG'
          ],
          answerIndex: 1,
          explanation: 'Tanpa Sweep Liquidity atau POI HTF, FVG di area konsolidasi sering ditembus bolak-balik tanpa arah institusional yang jelas.'
        },
        {
          question: 'Jika pada kaki *sweep* SSL terdapat **2 kotak `SIBI`** berdekatan yang langsung ditembus penuh oleh *Displacement* bullish, kotak `+iFVG` mana yang lebih tepat diprioritaskan?',
          options: [
            'Selalu yang paling jauh hingga tidak terjemput',
            '**`+iFVG` pertama yang paling dekat dengan titik sweep** selama jarak ke SL di balik ujung sweep masih menjaga **`R:R ≥ 1 : 2`**',
            'Membuka entry di keduanya sekaligus tanpa menghitung lot',
            'Menunggu sampai akhir bulan baru entry'
          ],
          answerIndex: 1,
          explanation: 'Memprioritaskan iFVG pertama yang paling dekat titik sweep menjaga SL lebih ringkas dan memastikan order lebih mudah terjemput saat retest singkat.'
        },
        {
          question: 'Dalam studi kasus `XAU/USD` (`+iFVG` di `2.646,50–2.648,00` pasca-sweep `Asia Low 2.643,80`), di mana penempatan **Stop Loss struktural** paling logis saat entry Buy di retest `2.648,00`?',
          options: [
            'Di `2.647,90` (jarak `$0,10`)',
            '**Di bawah ujung ekstrem wick sweep** (misalnya `2.643,40`, memberi napas di bawah `2.643,80`)',
            'Di atas target NY High `2.658,50`',
            'Tidak perlu memasang Stop Loss'
          ],
          answerIndex: 1,
          explanation: 'Ujung ekstrem sweep adalah batas invalidasi struktural — jika harga kembali menembusnya, skenario pembalikan resmi batal.'
        }
      ]
    },
    // =========================================================================
    // BAB 26 (BAGIAN V) — MODEL ENTRY ALTERNATIF: iFVG, UNICORN & TURTLE SOUP
    // =========================================================================
    {
      id: 'model-turtle-soup-smr',
      number: 26,
      levelId: 4,
      bookFormat: true,
      title: 'Model Entry Alternatif: iFVG Entry, Unicorn Setup & Turtle Soup (SMR)',
      subtitle: 'Tiga mesin eksekusi pelengkap saat momentum XAU/USD menolak memberi koreksi dalam ke FVG baru atau berbalik seketika dari level Liquidity ekstrem.',
      readMinutes: 14,
      diagramId: 'model-turtle-soup',
      diagramAfterSection: 1,
      summary: 'Logika order flow di balik 3 model entry alternatif di luar ICT 2022 (iFVG Momentum Entry, ICT Unicorn Setup, dan Turtle Soup / Smart Money Reversal), analisis komparatif pemicu & profil R:R, 3 syarat pengaman mutlak Turtle Soup + One-Attempt Rule, studi kasus XAU/USD sesi London Silver Bullet, serta 3 jebakan fatal & checklist eksekusi.',
      bookSections: [
        {
          number: '26.1',
          heading: 'Mengapa Membutuhkan 3 Model Alternatif di Luar ICT 2022',
          shortTitle: 'Mengapa 3 Model Alternatif',
          paragraphs: [
            '**Model Entry Alternatif ICT** adalah tiga variasi pemicu eksekusi mikro (`iFVG Entry`, `ICT Unicorn`, dan `Turtle Soup / SMR`) yang dirancang untuk menangkap pergerakan cepat saat pasar tidak memberikan koreksi dalam ala Model ICT 2022 (`Sweep → MSS/CISD → Retracement FVG/OB`).',
            'Ada dua situasi klasik di mana trader ICT 2022 sering tertinggal di pinggir lapangan: **(1) Pasar melesat dengan urgensi institusional tinggi** setelah menyerap Liquidity sehingga koreksi hanya sangat dangkal, atau **(2) Harga memantul tajam berbentuk V-Shape** tepat di batas ekstrem mingguan/harian sehingga kaki pembalikannya langsung meluncur tanpa membentuk struktur pullback dalam. Untuk menjawab dua kondisi tersebut tanpa mengorbankan disiplin konteks (**Killzone + Bias HTF + Sweep/POI HTF**), kenali definisi ketiganya:',
            '1. **iFVG Momentum Entry (*Inversion FVG*):** Model masuk tepat ketika ketidakseimbangan lawan dihancurkan oleh *Body Close* bervolume besar — tanda bahwa algoritma bergegas menggeser *inventory* dan tidak memberi diskon dalam.',
            '2. **ICT Unicorn Setup (*Breaker Block + FVG*):** Model masuk berpresisi tinggi saat posisi counterparty yang terjebak (*Breaker Block*) dan celah ketidakseimbangan (*FVG*) bertumpuk pada satu pita harga sempit `$1,50–$3,00`.',
            '3. **Turtle Soup / Smart Money Reversal (`SMR`):** Model pembalikan agresif yang masuk tepat setelah sapuan *Liquidity* di level kunci (`PWH/PWL` atau `PDH/PDL`) memicu order breakout ritel lalu harga segera ditarik balik masuk ke dalam range.'
          ]
        },
        {
          number: '26.2',
          heading: 'Mekanisme Order Flow & Perbandingan Komparatif Ketiga Model + ICT 2022',
          shortTitle: 'Mekanisme & Perbandingan',
          paragraphs: [
            'Meskipun ketiga model ini sama-sama bisa memberikan R:R tinggi, **konteks kapan mereka muncul** sama sekali tidak boleh dicampuradukkan. Memakai `iFVG` di tengah range sideways atau memaksakan `Turtle Soup` melawan rilis data inflasi hanya menghasilkan rentetan Stop Loss. Pelajari peta perbandingan presisi berikut:'
          ],
          table: {
            caption: 'Matriks Mekanis 3 Model Alternatif vs ICT 2022 pada XAU/USD (M5)',
            headers: ['Model Eksekusi', 'Pemicu Order Flow Utama', 'Kapan Terbaik Digunakan', 'Jebakan Terbesar', 'Karakteristik R:R'],
            rows: [
              [
                '**ICT 2022** (Jangkar Utama)',
                'Sweep → Displacement + MSS → Repricing Discount/Premium ke FVG/OB',
                'Mayoritas hari tren terstruktur di London & NY AM KZ',
                'Tertinggal jika momentum sangat cepat tanpa pullback dalam',
                '`1 : 2` s.d. `1 : 3,5`'
              ],
              [
                '**iFVG Momentum**',
                'FVG lawan ditembus penuh **Body Close** pasca-Sweep/POI → berubah menjadi zona pertahanan searah',
                'Momentum agresif NY AM / Silver Bullet ketika FVG baru terlalu tinggi/rendah',
                'Memakai inversi FVG mikro di tengah konsolidasi tanpa adanya Sweep pendahulu',
                '`1 : 2` s.d. `1 : 3`'
              ],
              [
                '**ICT Unicorn**',
                'Irisan tumpang-tindih antara **Breaker Block** (order terjebak) + **FVG** (ketidakseimbangan baru)',
                'Pasca-Sweep tajam diikuti MSS tegas yang meninggalkan pita irisan `$1,50–$3,00`',
                'Menggambar Breaker paksa pada candle biasa yang tidak pernah menyapu swing',
                '`1 : 2,5` s.d. `1 : 4+`'
              ],
              [
                '**Turtle Soup (SMR)**',
                'Sweep level ekstrem mingguan/harian → **Absorption Wick** + gagal Body Close di luar → **CISD M5**',
                'Pembukaan London / NY pada **PWH/PWL**, **PDH/PDL**, berhimpitan **POI H1/H4**',
                'Menangkap pisau jatuh melawan candle marubozu berita tanpa menunggu penolakan',
                '`1 : 3` s.d. `1 : 5+`'
              ]
            ]
          }
        },
        {
          number: '26.3',
          heading: 'Perbedaan Teknis: iFVG Momentum, Unicorn Overlap & Dinamika Turtle Soup',
          shortTitle: 'Detail Tiap Model',
          paragraphs: [
            'Agar tidak salah menerapkan pemicunya di chart XAU/USD secara langsung, pahami alasan mekanis di balik perilaku masing-masing model:',
            '1. **Mengapa iFVG Tidak Memerlukan Retracement Dalam:** Ketika harga menyapu SSL lalu mematahkan Bearish SIBI ke atas dengan penutupan body penuh, seluruh trader yang menjual pada SIBI tersebut mendadak mengalami kerugian terbuka (*trapped shorts*). Penutupan paksa posisi mereka ditambah order beli algoritmik menciptakan dorongan searah yang cepat sehingga harga sering kali hanya menyentuh tipis bagian atas `+iFVG` sebelum terbang.',
            '2. **Mengapa ICT Unicorn Memiliki Rasio Tahan Banting Tinggi:** Pada zona **Unicorn**, dua kelompok kekuatan pasar menekan di titik harga yang persis sama: (a) Pelaku beli yang terjebak di puncak sebelum sweep (`-BB`) berusaha keluar di *breakeven* (menambah tekanan jual), dan (b) Algoritma datang menyeimbangkan kekosongan Liquidity (`SIBI`) untuk menambah posisi jual baru. Tumpukan ganda inilah yang membuat pantulan Unicorn sering langsung merespons pada sentuhan pertama (*first touch*).',
            '3. **Mengapa Turtle Soup (SMR) Bersifat Brutal dan V-Shaped:** Strategi klasik breakout menempatkan ribuan `Buy Stop` tepat di atas `PDH/PWH` dan `Sell Stop` tepat di bawah `PDL/PWL`. Ketika institusi mendorong harga menembus batas itu `$1,50–$3,00` untuk menyerap kumpulan stop order tersebut tepat di dalam POI H4, mereka tidak memiliki niat melanjutkan tren — begitu kuota kontrak terpenuhi, Liquidity penawar menghilang dan harga jatuh kembali ke dalam range dalam hitungan menit.'
          ]
        },
        {
          number: '26.4',
          heading: 'Aturan Disiplin Turtle Soup (SMR): 3 Syarat Pengaman & One-Attempt Rule',
          shortTitle: '3 Syarat Turtle Soup',
          paragraphs: [
            'Dari ketiga model alternatif, **Turtle Soup (SMR)** berpotensi memberikan imbal hasil terbesar (`1 : 4+`), sekaligus paling berbahaya jika disalahgunakan menjadi kebiasaan melawan tren kuat (*counter-trend guessing*). Untuk menjaga agar eksekusi SMR tetap terukur secara institusional, patuhi **3 Syarat Pengaman Mutlak**:',
            '1. **Lokasi Level HTF Ekstrem Saja (*Zero Internal Noise*):** Hanya eksekusi Turtle Soup pada level Liquidity utama (**PWH/PWL**, **PDH/PDL**, atau **Asia High/Low**) yang **berhimpitan langsung dengan POI H1/H4** (Order Block atau FVG timeframe besar). Dilarang keras memakai teknik SMR pada swing kecil di tengah sesi.',
            '2. **Bukti Penyerapan Nyata (*Absorption + Failed Body Close + CISD*):** Jangan pernah menaruh Limit Order buta sebelum harga menunjukkan ekor penolakan (*Absorption Wick*), gagal menutup **Body Close** M5/M15 secara penuh di luar level yang disapu, dan mencetak **CISD M5** masuk kembali ke dalam range.',
            '3. **Aturan 1 Percobaan (*One-Attempt Rule*):** Pada satu level ekstrem yang sama, Anda hanya berhak melakukan **maksimal 1 kali eksekusi**. Apabila posisi terkena Stop Loss karena harga melanjutkan ekspansi tren dengan penutupan body tebal, hentikan seluruh niat pembalikan pada level tersebut dan jangan pernah melakukan *re-entry* atau *averaging* melawan gelombang ekspansi.'
          ]
        },
        {
          number: '26.5',
          heading: 'Studi Kasus XAU/USD: Turtle Soup (SMR) di PWL 2.618,00 + H4 Bullish OB',
          shortTitle: 'Studi Kasus Turtle Soup',
          paragraphs: [
            'Perhatikan contoh perhitungan presisi Turtle Soup (SMR) pada XAU/USD ketika pembukaan **London Silver Bullet (`15:00 WITA / 14:00 WIB` EDT)** bertemu batas mingguan **Previous Week Low (`PWL`)** di dalam konteks H4 Bullish:'
          ],
          exampleBox: {
            title: 'Eksekusi Turtle Soup (SMR) XAU/USD — London Silver Bullet (15:05 WITA / 14:05 WIB)',
            rows: [
              {
                label: '1. Validasi Lokasi HTF (Syarat 1)',
                detail: '**PWL** mingguan berada di **`2.618,00`** dan berhimpitan persis dengan **H4 Bullish Order Block (`2.614,50–2.618,50`)**. Kalender ekonomi bebas rilis data High-Impact USD dalam 60 menit ke depan.'
              },
              {
                label: '2. Sweep Ekstrem & Absorption (Syarat 2A)',
                detail: 'Pukul `15:05 WITA / 14:05 WIB`, lonjakan pembukaan London menyapu `PWL 2.618,00` turun hingga **`2.616,00`** (`-$2,00` di bawah PWL), memicu kumpulan sell-stop retail, lalu mendadak ditarik naik meninggalkan ekor bawah panjang dan menutup **Body M5 di `2.619,80`** (kembali di atas PWL).'
              },
              {
                label: '3. Konfirmasi Bullish CISD & Entry M5 (Syarat 2B)',
                detail: 'Candle M5 berikutnya ditutup solid di atas Open rangkaian candle sweep merah terakhir → mengonfirmasi **Bullish CISD**. Posisi **Buy** dibuka di **`2.619,50`** (atau melalui Buy Limit tipis pada retest `50%` body candle CISD).'
              },
              {
                label: '4. SL Struktural + Napas Spread & Target DOL',
                detail: '**SL** diletakkan di **`2.615,20`** (ujung wick ekstrem `2.616,00` dikurangi buffer napas **`$0,80`** → total risiko **`$4,30` / 43 pips**). **TP1** menuju **Asia High `2.630,00`** menghasilkan **`+$10,50` (`+2,44R`)**, dan **TP2** menuju **PDH `2.642,00`** menghasilkan **`+$22,50` (`+5,23R`)**.'
              }
            ]
          }
        },
        {
          number: '26.6',
          heading: '3 Jebakan Fatal Model Alternatif & Checklist Validasi',
          shortTitle: 'Jebakan & Checklist',
          paragraphs: [
            'Sebagian besar kerugian pada model alternatif muncul ketika trader menjadikannya alasan untuk melanggar kesabaran:',
            '1. **Memakai `iFVG` Sebagai Alasan Masuk Sebelum Ada Sweep:** Melihat FVG kecil ditembus di tengah sesi Asia lalu langsung entry tanpa sweep level kunci menghasilkan tingkat kegagalan sangat tinggi.',
            '2. **Menggambar `Unicorn` Palsu:** Menyebut setiap candle berwarna berlawanan sebagai Breaker Block padahal candle itu tidak pernah menyapu swing sebelumnya atau belum ditembus dengan Displacement nyata.',
            '3. **Melanggar One-Attempt Rule Saat Breakout Sesungguhnya Terjadi:** Ketika `PWL` ditembus oleh candle M15 berbadan tebal penuh tanpa ekor penolakan dan menembus hingga `-100 pips` setelah berita USD, memaksa Buy berulang-ulang di setiap -$3 adalah cara tercepat menguras ekuitas.'
          ],
          callout: {
            tone: 'warn',
            kicker: 'Pagar Pengaman Model Alternatif',
            title: 'Kuasai Model Utama ICT 2022 Sebelum Mengaktifkan Model Alternatif',
            body: 'Pastikan Anda telah membukukan minimal 30 transaksi bersih pada Model ICT 2022 sebelum memasukkan **iFVG**, **Unicorn**, atau **Turtle Soup** ke playbook aktif. Saat memakai Turtle Soup, apabila **candle M15 menutup Body Close tebal dan penuh** jauh di luar PDH/PDL tanpa ekor penolakan, skenario pembalikan resmi **BATAL** dan dilarang melakukan percobaan kedua.'
          }
        }
      ],
      keyTakeaways: [
        '**iFVG Momentum** mengatasi kondisi gerak cepat tanpa pullback dalam; **ICT Unicorn** mengunci irisan **Breaker Block + FVG**; **Turtle Soup (SMR)** menangkap pembalikan V-Shape setelah sweep ekstrem HTF.',
        'Ketiga model alternatif tetap wajib berdiri di atas fondasi konteks yang sama dengan ICT 2022: **Killzone + HTF Bias + Sweep Liquidity / POI H1-H4**.',
        '**3 Syarat Pengaman Mutlak Turtle Soup:** hanya pada level besar (`PWH/PWL/PDH/PDL` + POI H1/H4), menunggu bukti nyata (*Absorption Wick* + gagal Body Close di luar + **CISD M5**), dan patuh pada **One-Attempt Rule** (maksimal 1 percobaan).',
        'Penutupan body candle M15 yang penuh dan tebal di luar level Liquidity menandakan ekspansi tren lanjutan sehingga skenario Turtle Soup resmi batal.'
      ],
      bridgeNext: 'Memiliki empat model yang lengkap justru berisiko membuat Anda goyah jika sering berganti strategi setelah mengalami 2 kali loss. Mari kunci **1 Model Fokus** secara matematis dan pasang benteng **5 Bendera Merah Auto-Skip** pada **Bab 27: Filter Setup Gagal (5 Bendera Merah Auto-Skip) & Memilih 1 Model Fokus**.',
      conceptBlocks: [
        {
          heading: 'Order Flow di Balik 3 Model Pelengkap ICT',
          paragraphs: [
            'iFVG Momentum memanfaatkan posisi counterparty yang langsung terjebak ketika FVG lawan dihancurkan oleh Body Close searah bias. ICT Unicorn menggabungkan order terjebak (Breaker Block) dan kekosongan harga (FVG) dalam satu pita sempit.',
            'Turtle Soup (SMR) bekerja dengan menyerap breakout stop order di PWH/PWL atau PDH/PDL yang berhimpitan POI H1/H4, wajib divalidasi Absorption Wick + CISD M5 dan dibatasi 1 percobaan saja.'
          ]
        }
      ],
      mappingSteps: [
        'Pastikan konteks HTF, Killzone, bebas News Lock, dan terjadi Sweep Liquidity pada level kunci atau sentuhan POI H1/H4.',
        'Pilih pemicu sesuai kecepatan pasar: iFVG bila FVG lawan ditembus Body Close penuh tanpa pullback; Unicorn bila Breaker Block dan FVG beririsan; atau Turtle Soup bila sweep PWH/PWL/PDH/PDL di POI H4 langsung membentuk Absorption Wick + CISD M5.',
        'Pasang SL di luar titik invalidasi sweep (+ buffer spread) dan batasi maksimal 1 kali percobaan pada level Turtle Soup yang sama.'
      ],
      decisionTree: [
        {
          condition: 'Harga menyapu PWL di dalam H4 Bullish OB lalu membentuk ekor panjang bawah, gagal Body Close di bawah PWL, dan M5 mencetak Bullish CISD.',
          action: '**Eksekusi Turtle Soup Buy (1 percobaan)** — targetkan Asia High (TP1) dan PDH (TP2) dengan SL di bawah ujung wick sweep + buffer spread.'
        },
        {
          condition: 'Candle M15 menutup Body Close penuh dan tebal jauh di bawah PWL tanpa penolakan berarti.',
          action: '**Batalkan skenario Turtle Soup** — pasar mengonfirmasi ekspansi bearish lanjutan.'
        },
        {
          condition: 'Pasca-Sweep & MSS M5, harga bergerak sangat cepat menghancurkan Bearish FVG lawan dengan Body Close atas tanpa sempat membentuk FVG baru yang ter-retest.',
          action: '**Gunakan iFVG Momentum Buy** pada penutupan atau retest tipis tepi atas `+iFVG`.'
        }
      ],
      validRules: [
        'Hanya menjalankan Turtle Soup di level ekstrem besar (PWH/PWL, PDH/PDL, Asia High/Low) yang berhimpitan langsung dengan POI H1/H4.',
        'Menunggu bukti penyerapan nyata (Absorption Wick + gagal Body Close di luar level + konfirmasi CISD M5) dan patuh pada One-Attempt Rule.',
        'Untuk ICT Unicorn, memastikan Breaker Block dan FVG benar-benar saling beririsan pada satu pita harga pasca-Sweep & MSS.'
      ],
      invalidRules: [
        'Menghajar Buy melawan candle M15 berbadan tebal penuh yang menembus PDL tanpa ekor penolakan.',
        'Menggunakan iFVG di tengah konsolidasi tanpa didahului Liquidity Sweep atau POI HTF.',
        'Melakukan re-entry atau averaging berkali-kali di level Turtle Soup yang sama setelah terkena SL pertama.'
      ],
      xauScenario: {
        context: 'XAU/USD sweep PWL 2.618,00 yang berhimpitan dengan H4 Bullish OB pada London Silver Bullet (15:05 WITA / 14:05 WIB EDT).',
        steps: [
          'Sweep menyentuh 2.616,00 lalu kembali menutup body M5 di atas PWL (2.619,80) meninggalkan Absorption Wick bawah panjang.',
          'Candle M5 berikutnya mengonfirmasi Bullish CISD; Buy 2.619,50, SL 2.615,20 ($4,30 risiko).',
          'TP1 Asia High 2.630,00 (+$10,50 / +2,44R) dan TP2 PDH 2.642,00 (+$22,50 / +5,23R).'
        ]
      },
      failedCase: {
        title: 'Kasus Gagal: Melanggar One-Attempt Rule Saat Breakout Valid',
        context: 'Trader terus memaksa Buy Turtle Soup saat PWL ditembus body M15 tebal penuh dan terkena 3 kali SL beruntun.',
        whyFailed: 'Mengabaikan bukti penolakan dan tidak membatasi maksimal 1 percobaan saat institusi benar-benar melakukan ekspansi tren baru.'
      },
      goldenRules: [
        'Turtle Soup bukan menebak pembalikan saat pisau jatuh — ia menunggu bukti kegagalan breakout (Absorption Wick + CISD M5) dan berhenti setelah 1 percobaan.',
        'Jangan gunakan model alternatif sebagai pelarian sebelum menuntaskan minimal 30 sampel bersih Model Utama ICT 2022.'
      ],
      practiceCta: {
        label: 'Latih Pola iFVG, Unicorn & Turtle Soup di Practice Arena',
        description: 'Uji ketepatan membedakan pembalikan SMR valid melawan breakout kuat pada skenario XAU/USD interaktif.',
        href: 'trading-practice/index.html'
      },
      quiz: [
        {
          question: 'Secara mekanisme order flow, mengapa **ICT Unicorn Setup** (irisan **Breaker Block + FVG**) sering memberikan reaksi pantulan tajam tepat pada sentuhan pertama?',
          options: [
            'Karena warnanya di grafik selalu hijau terang',
            'Karena pada pita harga yang sama terjadi konvergensi ganda: **trader terjebak dari Breaker Block** yang menutup breakeven searah dengan **algoritma yang mengisi ulang ketidakseimbangan FVG**',
            'Karena tidak membutuhkan Sweep Liquidity sebelumnya',
            'Karena selalu muncul setiap pukul 06:00 WITA'
          ],
          answerIndex: 1,
          explanation: 'Pertemuan antara pelepasan posisi terjebak (Breaker) dan repricing algoritmik (FVG) di pita harga sempit memicu tekanan order flow searah yang sangat kuat.'
        },
        {
          question: 'Kapankah **iFVG Momentum Entry** paling tepat menggantikan menunggu retracement standar Model ICT 2022?',
          options: [
            'Saat pasar sideways sempit di awal sesi Asia sebelum London buka',
            'Saat pasca-Sweep/POI di Killzone harga bergerak begitu agresif hingga langsung **menghancurkan FVG lawan dengan Body Close penuh**, sehingga tidak memberi koreksi dalam ke FVG baru',
            'Setiap kali ada berita NFP keluar',
            'Ketika Stop Loss sebelumnya baru saja tersentuh'
          ],
          answerIndex: 1,
          explanation: 'Penembusan penuh Body Close atas FVG lawan menunjukkan urgensi institusional tinggi, sehingga iFVG dipakai ketika harga menolak menarik mundur terlalu dalam.'
        },
        {
          question: 'Apa fungsi utama **One-Attempt Rule** pada penerapan **Turtle Soup (SMR)** di XAU/USD?',
          options: [
            'Membatasi trader agar maksimal hanya boleh profit 1 kali seminggu',
            'Mencegah kerugian beruntun akibat melawan tren (*revenge re-entry*) bila ternyata penembusan PWH/PWL tersebut benar-benar merupakan ekspansi tren lanjutan, bukan sekadar sweep',
            'Mengharuskan pemasangan lot 10× lebih besar pada satu posisi',
            'Menghapus kebutuhan akan Stop Loss'
          ],
          answerIndex: 1,
          explanation: 'Jika level ekstrem gagal membalik dan justru menyentuh SL pertama, artinya pasar sedang melakukan ekspansi breakout sungguhan sehingga percobaan pembalikan harus berhenti.'
        },
        {
          question: 'Harga XAU/USD menembus `PDH` lalu menutup **body candle M15 penuh dan tebal** jauh di atas `PDH` tanpa ekor penolakan atas. Apa status skenario **Turtle Soup Sell**?',
          options: [
            'Aktif penuh — langsung Sell karena harga sudah terlihat mahal',
            '**Batal mutlak** — penutupan body M15 penuh di luar level tanpa Absorption Wick membuktikan dorongan ekspansi lanjutan, bukan jebakan sweep',
            'Tetap Sell dengan menggeser SL `$30` ke atas',
            'Masuk Buy dan Sell bersamaan di angka tersebut'
          ],
          answerIndex: 1,
          explanation: 'Turtle Soup mensyaratkan bukti kegagalan bertahan di luar level; Body Close M15 yang kokoh menandakan penerimaan harga baru.'
        },
        {
          question: 'Dalam studi kasus Turtle Soup di `PWL 2.618,00` (Buy `2.619,50`, SL struktural + buffer di `2.615,20` = risiko `$4,30`), berapakah R:R saat mencapai **TP1 Asia High `2.630,00`** dan **TP2 PDH `2.642,00`**?',
          options: [
            '`TP1 +1,0R` dan `TP2 +2,0R`',
            '**`TP1 +2,44R` (`+$10,50`)** dan **`TP2 +5,23R` (`+$22,50`)**',
            '`TP1 +0,8R` dan `TP2 +1,5R`',
            '`TP1 +10R` dan `TP2 +15R`'
          ],
          answerIndex: 1,
          explanation: '$10,50 ÷ $4,30 = +2,44R pada TP1 Asia High, dan $22,50 ÷ $4,30 = +5,23R pada TP2 PDH.'
        }
      ]
    },

    // =========================================================================
    // BAB 27 (BAGIAN V) — FILTER SETUP GAGAL & MEMILIH 1 MODEL FOKUS
    // =========================================================================
    {
      id: 'memilih-1-model-dan-filter-gagal',
      number: 27,
      levelId: 4,
      bookFormat: true,
      title: 'Filter Setup Gagal (5 Bendera Merah Auto-Skip) & Memilih 1 Model Fokus',
      subtitle: 'Matematika Expectancy di balik disiplin 1 model fokus selama 30–50 sampel pertama serta 5 gerbang auto-skip untuk memutus siklus System Hopping.',
      readMinutes: 13,
      diagramId: 'model-selection-matrix',
      diagramAfterSection: 1,
      summary: 'Matematika varians statistik yang membuktikan mengapa System Hopping merusak keunggulan trading, prinsip mengunci 1 Model Utama selama 30–50 sampel, matriks pemilihan model berdasarkan jadwal kerja WITA/WIB, 5 Bendera Merah Auto-Skip XAU/USD, Checklist 30 Detik (5× Ya), dan audit komparatif Grade A+ vs Grade B− vs Grade D.',
      bookSections: [
        {
          number: '27.1',
          heading: 'Matematika System Hopping: Mengapa Ganti Model Setelah 2 Loss Menghancurkan Edge',
          shortTitle: 'Matematika System Hopping',
          paragraphs: [
            '**Filter Setup Gagal (*Auto-Skip*)** adalah aturan penyaringan objektif berisi lima tanda bahaya (*5 Bendera Merah*) yang secara otomatis membatalkan rencana entry sebelum klik tombol order, sedangkan **System Hopping** adalah kebiasaan merusak berupa gonta-ganti model entry setiap kali terkena `2–3` kali Stop Loss beruntun.',
            'Secara matematis, sebuah model ICT berkualitas tinggi dengan **Win Rate `45%` dan rata-rata R:R `1 : 2,5`** memiliki nilai harapan positif sangat kuat (`Expectancy = (0,45 × 2,5) − (0,55 × 1) = +0,575R` per transaksi, atau `+17,25R` per 30 transaksi). Namun dalam probabilitas acak, sistem dengan Win Rate `45%` hampir pasti mengalami **rantai 4 hingga 5 kali loss beruntun** minimal satu kali di dalam seri 30–50 transaksi tersebut.',
            'Trader yang terkena 3 Stop Loss beruntun lalu melompat ke model lain secara tidak sadar hanya mengambil **fase varians rugi** dari Model A, melompat tepat sebelum Model A memasuki fase profitnya, lalu kembali mengambil fase varians rugi Model B. Akibatnya, jurnal transaksi Anda menjadi campur aduk tak terbaca dan Anda tidak pernah tahu apakah kerugian terjadi karena kelemahan model, salah pilih jam WITA/WIB, atau salah eksekusi.'
          ]
        },
        {
          number: '27.2',
          heading: 'Prinsip 1 Model Utama & Matriks Pemilihan Sesuai Jadwal WITA/WIB',
          shortTitle: 'Pilih 1 Model Fokus',
          paragraphs: [
            'Putus siklus tersebut dengan **Prinsip 1 Model Utama**: kunci **satu model saja** selama minimal **30 hingga 50 transaksi pertama** (dimulai di Demo atau Akun Cent terukur). Gunakan matriks di bawah ini untuk memilih model yang paling realistis dengan ritme waktu luang Anda di Indonesia (WITA / WIB):'
          ],
          table: {
            caption: 'Matriks Pemilihan 1 Model Fokus ICT (XAU/USD · Zona Waktu WITA; WIB −1 Jam)',
            headers: ['Model Eksekusi', 'Profil Kesesuaian & Jadwal', 'Frekuensi Sinyal', 'Jendela Operasional Utama (WITA)', 'Rekomendasi Tahap'],
            rows: [
              [
                '**ICT 2022** (`Sweep → MSS → FVG`)',
                'Pekerja kantor maupun trader aktif; aturan paling jernih, pullback Limit Order ramah di-set-and-forget',
                'Sedang (`3–5×` / minggu)',
                'London (`14:00–17:00` EDT / `15:00–18:00` EST) & NY AM (`19:00–22:00` EDT / `20:00–23:00` EST)',
                '**Model Utama #1** untuk 30–50 transaksi awal semua trader'
              ],
              [
                '**iFVG Momentum**',
                'Trader yang bisa memantau close M5 langsung pada jam puncak New York',
                'Sedang–Tinggi (`4–6×` / minggu)',
                'NY AM Silver Bullet (`22:00–23:00` EDT / `23:00–00:00` EST)',
                'Pelengkap pertama setelah lulus 50 sampel ICT 2022'
              ],
              [
                '**ICT Unicorn** (`Breaker + FVG`)',
                'Trader sabar dengan frekuensi klik sangat rendah tetapi selektivitas konfluensi tinggi',
                'Rendah (`1–3×` / minggu)',
                'London KZ & NY AM KZ',
                'Filter presisi di dalam keluarga struktur ICT 2022'
              ],
              [
                '**Turtle Soup (SMR)**',
                'Trader berpengalaman yang disiplin menahan tangan menunggu level ekstrem PWH/PWL & patuh 1 percobaan',
                'Rendah (`1–2×` / minggu)',
                'Pembukaan London & NY pada **PWH/PWL/PDH/PDL**',
                'Tahap lanjutan — tidak disarankan menjadi model pertama pemula'
              ]
            ]
          }
        },
        {
          number: '27.3',
          heading: '5 Bendera Merah (Auto-Skip Gates) Khusus Volatilitas XAU/USD',
          shortTitle: '5 Bendera Merah',
          paragraphs: [
            'Keuntungan bersih trader konsisten tidak hanya datang dari posisi profitnya, melainkan terutama dari **puluhan posisi buruk yang berhasil ia tolak**. Sebelum menyentuh tombol order, pindai **5 Bendera Merah** berikut. Jika **satu saja** aktif, status setup otomatis gugur tanpa tawar-menawar:',
            '1. **Bendera Merah 1 — Terjebak di Tengah Range (`40%–60%` Equilibrium) Tanpa Sweep:** Tidak ada serapan Liquidity Pool utama maupun sentuhan POI H1/H4 di belakang sinyal M5. Ini adalah zona bolak-balik mesin algoritma tempat stop order kedua sisi disapu.',
            '2. **Bendera Merah 2 — Entry Menabrak Tembok POI H1/H4 Lawan:** Misalnya muncul sinyal Buy M5 rapi tepat `$2,50` di bawah H4 Bearish Order Block atau `PDH` yang belum ditembus. Rasio R:R menuju rintangan pertama menjadi terlalu sempit.',
            '3. **Bendera Merah 3 — Di Dalam Jendela News Lock (`-15 Menit` s.d. `+30 Menit`):** Menjelang rilis CPI, NFP, PCE, atau FOMC (Bab 17), spread Gold dapat melebar hingga `15–30 pips` dan slippage merusak titik SL struktural Anda.',
            '4. **Bendera Merah 4 — R:R Aktual ke Liquidity Pool Terdekat `< 1 : 1,8`:** Mengakali SL agar lebih sempit dari ujung wick sweep atau memaksa TP melampaui ADR tanpa target Liquidity nyata demi memanipulasi angka R:R dilarang keras.',
            '5. **Bendera Merah 5 — Circuit Breaker Harian (`2× SL` atau `-2%`) Tercapai:** Setelah menyentuh batas kerugian harian, kemampuan penilaian objektif menurun tajam akibat dorongan membalas kerugian (*revenge trading*). Tutup aplikasi grafik hingga hari perdagangan berikutnya.'
          ]
        },
        {
          number: '27.4',
          heading: 'Protokol Gerbang Eksekusi: Checklist 30 Detik (5× Ya Wajib)',
          shortTitle: 'Checklist 30 Detik',
          paragraphs: [
            'Jadikan lima pertanyaan berantai berikut sebagai gerbang mekanis sebelum mengirim `Limit Order` atau klik `Market Execution`. Waktu total yang dibutuhkan hanya 30 detik, tetapi dampaknya menyelamatkan seluruh bulan perdagangan Anda:',
            '1. **Gerbang Waktu & Berita:** Apakah saya berada di dalam jendela **Killzone** aktif (London / NY AM / Silver Bullet) dan benar-benar bebas dari jendela **News Lock (`-15m / +30m`)**?',
            '2. **Gerbang Bias & Ruang Napas:** Apakah arah eksekusi searah **Daily Bias / DOL HTF**, dan tidak berhadapan langsung dengan tembok POI H1/H4 lawan dalam jarak dekat?',
            '3. **Gerbang Bahan Bakar:** Apakah benar-benar telah terjadi **Liquidity Sweep nyata** (Asia/London/PDH/PDL) atau sentuhan **POI H1/H4** sebelum MSS terbentuk?',
            '4. **Gerbang Model & R:R:** Apakah pemicu **1 Model Fokus** saya lengkap (bukan hasil mencocok-cocokkan) dengan lokasi entry di sisi Discount/Premium yang benar dan R:R realistis **minimal `1 : 2`**?',
            '5. **Gerbang Kapasitas Risiko:** Apakah kuota risiko harian masih bersih (belum menyentuh `2× SL` atau `-2%` hari ini)?'
          ]
        },
        {
          number: '27.5',
          heading: 'Studi Kasus Audit Setup: Grade A+ vs Grade B− vs Grade D (Auto-Skip)',
          shortTitle: 'Audit Grade A+ vs D',
          paragraphs: [
            'Banyak trader bingung membedakan setup yang benar-benar matang (`Grade A+`) dengan setup tanggung yang menipu (`Grade B−`) serta setup cacat total (`Grade D`). Bandingkan ketiga skenario nyata XAU/USD berikut:'
          ],
          exampleBox: {
            title: 'Audit Kualitas Setup XAU/USD — Mengapa Grade A+ Layak & Grade B−/D Ditolak',
            rows: [
              {
                label: 'Kasus A — Grade A+ (Layak Eksekusi 1%)',
                detail: 'Pukul `15:20 WITA / 14:20 WIB` (London KZ) · Daily Bias & H1 **Bullish** menuju `PDH` · Baru saja terjadi Sweep **Asia Low** diikuti **Displacement + Bullish MSS M5** + BISI bersih di zona **Discount (`68%` OTE)** · Kalender bebas News Lock · Ruang ke Liquidity Pool terdekat memberi **R:R `1 : 2,6`** · Kuota harian bersih → **5× Ya terpenuhi; eksekusi penuh disiplin**.'
              },
              {
                label: 'Kasus B — Grade B− (Tanggung / Sebaiknya Skip)',
                detail: 'Terjadi Sweep + MSS searah Bias H1 di dalam London KZ, tetapi FVG M5 hanya terbentuk di area `38%` (masih agak mahal untuk Buy) dan ruang ke High terdekat memberi **R:R hanya `1 : 1,5`** sebelum terhalang `H1 Bearish Supply`. → **Bendera Merah 2 & 4 berdekatan; lewati atau tunggu pullback lebih dalam ke OB Discount jika benar-benar terkonfirmasi ulang**.'
              },
              {
                label: 'Kasus C — Grade D (Auto-Skip Mutlak)',
                detail: 'Terdapat kotak SIBI M5 terlihat rapi pukul `12:40 WITA` (Dead Zone Asia-London) pada posisi **`52%` tengah range** tanpa sweep pendahulu, 10 menit sebelum rilis **CPI USD**, dan trader sudah kalah 2× di pagi hari → **4 Bendera Merah aktif bersamaan; tulis "No Setup" di jurnal dan tutup chart**.'
              }
            ]
          }
        },
        {
          number: '27.6',
          heading: 'Mengubah "No Setup" Menjadi Kemenangan Psikologis & Checklist Mingguan',
          shortTitle: 'Disiplin No Setup',
          paragraphs: [
            'Di dalam jurnal profesional, baris bertuliskan **`NO TRADE — Setup Tidak Memenuhi Checklist 5× Ya`** sama berharganya dengan baris transaksi profit. Setiap kali Anda berhasil menolak setup Grade C/D yang berujung mengenai Stop Loss, Anda sebenarnya baru saja mengamankan `+1R` modal Anda dari kerugian tak perlu.',
            'Evaluasilah kesetiaan Anda pada **1 Model Fokus** setiap akhir pekan (Bab 30 akan memandu protokol 100 sampel secara rinci) tanpa membiarkan hasil emosi jangka pendek menggeser aturan yang sudah terbukti secara mekanis.'
          ],
          callout: {
            tone: 'tip',
            kicker: 'Komitmen 1 Model Fokus',
            title: 'Satu Model Terukur Mengalahkan Sepuluh Model Setengah Matang',
            body: 'Pilih **1 Model Fokus** hari ini (rekomendasi kuat: **Model ICT 2022**), jalankan **Checklist 30 Detik (`5× Ya`)** pada setiap peluang, dan tolak tanpa kompromi begitu satu saja dari **5 Bendera Merah** menyala. Konsistensi ekuitas lahir dari kesabaran mengulang proses yang membosankan tetapi terukur.'
          }
        }
      ],
      keyTakeaways: [
        '**System Hopping** membuat Anda hanya menelan fase varians rugi dari berbagai model sekaligus merusak kejelasan data **Expectancy** di jurnal.',
        'Kunci **1 Model Utama** (rekomendasi terbaik: **ICT 2022**) minimal **30–50 transaksi pertama** sesuai jadwal aktif **WITA/WIB** Anda.',
        'Tolak setup seketika bila muncul salah satu **5 Bendera Merah**: posisi tengah range (`40%–60%`) tanpa sweep, berhadapan langsung dengan POI H1/H4 lawan, dalam **News Lock (`-15m/+30m`)**, R:R aktual `< 1 : 1,8`, atau batas rugi harian (`2× SL` / `-2%`) sudah tercapai.',
        'Jalankan **Checklist 30 Detik (`5× Ya`)** sebelum setiap order — satu jawaban "Tidak" berarti catat **"No Setup"** dan simpan amunisi modal Anda.'
      ],
      bridgeNext: 'Setelah menentukan 1 Model Fokus dan memiliki gerbang filter yang menyaring setup lemah, saatnya masuk ke rekayasa proteksi modal paling krusial di emas: menetapkan Stop Loss struktural, memperhitungkan napas spread Ask/Bid riil XAU/USD, serta memetakan TP1/TP2 di **Bab 28: Stop Loss Struktural, Napas Spread & Target Liquidity Bertingkat (TP1/TP2)**.',
      conceptBlocks: [
        {
          heading: 'Matematika 1 Model Fokus & 5 Bendera Merah Auto-Skip',
          paragraphs: [
            'Model dengan Win Rate 45% dan R:R 1:2,5 memiliki Expectancy positif +0,575R per trade, namun tetap wajar mengalami 4–5 loss beruntun secara acak. Mengunci 1 Model Utama selama 30–50 transaksi memastikan evaluasi statistik bersih tanpa distorsi System Hopping.',
            'Lima Bendera Merah (tengah range tanpa sweep, menabrak POI HTF lawan, News Lock, R:R < 1:1,8, dan batas 2× SL harian) berfungsi sebagai rem objektif yang memblokir setup Grade C/D sebelum merusak ekuitas.'
          ]
        }
      ],
      mappingSteps: [
        'Tentukan 1 Model Utama sesuai jadwal WITA/WIB (utamakan ICT 2022 untuk 30–50 sampel pertama) dan komitmen dilarang berpindah model sebelum kuota sampel genap.',
        'Pindai 5 Bendera Merah Auto-Skip sebelum menganalisis detail entry M5 — hentikan proses jika salah satu menyala.',
        'Jalankan Checklist 30 Detik (5× Ya): Killzone/Non-News, Searah Bias & Ruang Gerak, Sweep/POI Nyata, Validitas Model + R:R ≥ 1:2, dan Kuota Risiko Harian Aman.',
        'Catat "No Setup" pada jurnal apabila kondisi tidak lolos seluruh 5 gerbang tersebut.'
      ],
      decisionTree: [
        {
          condition: 'Model ICT 2022 baru saja terkena 2 kali Stop Loss beruntun dalam seminggu terakhir.',
          action: '**Audit eksekusi di jurnal, BUKAN ganti model** — pastikan kedua SL terjadi pada setup Grade A+ yang lolos Checklist 5× Ya dan lanjutkan sampai genap 30–50 sampel.'
        },
        {
          condition: 'Setup M5 lolos 4 poin Checklist, namun berada di depan tembok H4 Bearish OB dengan R:R maksimal hanya 1 : 1,2.',
          action: '**Auto-Skip (Bendera Merah 2 & 4)** — tidak ada pengecualian bagi setup dengan ruang napas terblokir POI HTF lawan.'
        },
        {
          condition: 'Akun sudah terkena 2× Stop Loss (-2%) pada sesi London hari ini, lalu muncul setup baru di NY AM.',
          action: '**Tutup chart dan berhenti (Bendera Merah 5)** — jaga kondisi psikologis dan ekuitas untuk hari perdagangan berikutnya.'
        }
      ],
      validRules: [
        'Mengunci 1 Model Utama selama minimal 30–50 transaksi untuk mendapatkan data Win Rate dan Expectancy yang sah secara statistik.',
        'Seluruh 5 poin Checklist 30 Detik wajib terjawab "Ya" tanpa memaksakan kecocokan istilah.',
        'Mendisiplinkan catatan "No Setup" di jurnal sebagai bagian resmi dari manajemen risiko.'
      ],
      invalidRules: [
        'Melakukan System Hopping setelah 1–3 kali Stop Loss berturut-turut.',
        'Masuk di area tengah 40%–60% range tanpa sweep atau 10 menit menjelang berita High-Impact USD.',
        'Tetap memaksakan trading setelah kuota kerugian harian 2× SL / -2% tercapai.'
      ],
      xauScenario: {
        context: 'Audit komparatif Grade A+ vs Grade D pada XAU/USD (WITA/WIB).',
        steps: [
          'Grade A+ (15:20 WITA / 14:20 WIB London KZ): Sweep Asia Low + MSS M5 + BISI di 68% OTE + Bias H1 Bullish + bebas News Lock + R:R 1:2,6 + kuota harian aman → Eksekusi 1%.',
          'Grade D (12:40 WITA Dead Zone): SIBI di 52% range tanpa sweep + 10 menit sebelum CPI + kuota 2× SL habis → Auto-Skip.'
        ]
      },
      failedCase: {
        title: 'Kasus Gagal: System Hopping di Tengah Varians Alami',
        context: 'Trader berganti dari ICT 2022 ke Turtle Soup setelah 3 loss beruntun, lalu berganti lagi ke iFVG minggu depannya.',
        whyFailed: 'Secara probabilitas ia terus-menerus memutus model tepat sebelum sampel memadai tercapai, sehingga jurnal tidak menghasilkan satu pun keunggulan terukur.'
      },
      goldenRules: [
        'Jangan menilai sebuah model dari 3–5 transaksi; kumpulkan minimal 30–50 sampel murni yang seluruhnya lolos Checklist 5× Ya.',
        'Menghindari transaksi buruk adalah cara paling murah dan tercepat menaikkan kurva ekuitas Anda.'
      ],
      practiceCta: {
        label: 'Uji Filter 5 Bendera Merah di Cockpit Mapping',
        description: 'Gunakan Cockpit Mapping untuk menyaring kondisi sesi, News Lock, dan POI HTF secara otomatis sebelum mengambil keputusan entry.',
        href: '../mapping/index.html'
      },
      quiz: [
        {
          question: 'Diketahui sebuah model memiliki **Win Rate `45%`** dan rata-rata **R:R `1 : 2,5`**. Secara matematis, mengapa trader yang melakukan *System Hopping* setelah terkena **3 SL beruntun** hampir selalu gagal jangka panjang?',
          options: [
            'Karena broker membekukan akun jika strategi diganti',
            'Karena rantai 3–5 loss beruntun adalah **varians statistik wajar** di dalam 30–50 transaksi sistem bermuatan positif (`+0,575R/trade`); berpindah model membuatnya hanya memanen fase rugi tanpa pernah memanen fase profit model tersebut',
            'Karena model dengan Win Rate 45% mustahil menghasilkan profit',
            'Karena setiap indikator hanya bekerja pada bulan genap'
          ],
          answerIndex: 1,
          explanation: 'Expectancy positif hanya terealisasi melampaui rentang varians acak pada sampel yang konsisten (minimal 30–50 transaksi).'
        },
        {
          question: 'Manakah skenario yang wajib langsung ditolak oleh **Bendera Merah (Auto-Skip)** meskipun struktur FVG M5 tampak simetris?',
          options: [
            'London Killzone, Sweep Asia Low searah H1 Bullish, BISI di Discount OTE, R:R `1 : 2,7`',
            'Muncul di **tengah range (`52%`) tanpa Sweep**, **10 menit sebelum rilis CPI USD**, dan R:R menuju POI lawan hanya **`1 : 1,2`**',
            'NY AM Killzone, Sweep London High searah Daily Bearish, SIBI di 70% Premium, R:R `1 : 2,4`',
            'NY Silver Bullet, iFVG terbentuk setelah Sweep PDH dengan ruang R:R `1 : 2,2`'
          ],
          answerIndex: 1,
          explanation: 'Tengah range tanpa sweep, berada dalam jendela News Lock, dan R:R < 1:1,8 merupakan pelanggaran tiga Bendera Merah sekaligus.'
        },
        {
          question: 'Pada **Checklist 30 Detik (`5× Ya`)**, Anda mendapat 4 jawaban "Ya", tetapi poin ke-2 ("Apakah ruang gerak bebas dari POI H1/H4 lawan terdekat?") terjawab **"Tidak"** karena entry Buy berhadapan tepat dengan H4 Bearish Order Block. Apa keputusan yang sah?',
          options: [
            'Tetap masuk menggunakan setengah lot sebagai uji coba',
            '**Lewati / Batalkan (`Skip`)** — seluruh gerbang bersifat wajib; satu jawaban "Tidak" menggugurkan setup tanpa kompromi',
            'Tetap Buy sambil menghapus Stop Loss agar punya ruang napas',
            'Langsung balik menjadi Sell tanpa menunggu Sweep atau MSS'
          ],
          answerIndex: 1,
          explanation: 'Checklist bekerja sebagai gerbang AND (semua harus terpenuhi); berhadapan langsung dengan tembok POI HTF lawan menghambat ruang menuju target.'
        },
        {
          question: 'Jika akun Anda sudah terkena batas **Circuit Breaker Harian (`2× SL` atau `-2%`)** pada sesi London pukul `16:30 WITA`, lalu pukul `21:00 WITA` terlihat setup Model ICT 2022 yang tampak bagus, apa tindakan benar sesuai Bendera Merah ke-5?',
          options: [
            'Masuk dengan lot 2× lebih besar supaya impas hari itu juga',
            '**Tidak masuk posisi (`Stop Trading Hari Ini`)** dan biarkan sesi berakhir demi menjaga disiplin serta mencegah keputusan emosional',
            'Masuk menggunakan akun lain tanpa Stop Loss',
            'Meminta sinyal langsung ke grup media sosial'
          ],
          answerIndex: 1,
          explanation: 'Batas rugi harian adalah pagar pelindung modal dan psikologis yang tidak boleh dilanggar dengan alasan setup "terlihat bagus".'
        },
        {
          question: 'Bagi trader XAU/USD yang ingin membangun konsistensi pertama dengan jadwal aktif sore hingga malam (**London & NY AM WITA/WIB**) serta struktur aturan paling jernih, model mana yang paling tepat dikunci sebagai **1 Model Utama**?',
          options: [
            'Menggabungkan 4 model sekaligus setiap hari supaya sering entry',
            '**Model ICT 2022 (`Sweep → Displacement + MSS/CISD → Retracement FVG/OB`)** selama 30–50 sampel pertama',
            'Langsung fokus Turtle Soup tanpa filter POI H4',
            'Scalping random di timeframe M1 saat sesi rollover'
          ],
          answerIndex: 1,
          explanation: 'Model ICT 2022 memiliki urutan sebab-akibat paling terstruktur, mudah dievaluasi di jurnal, dan ideal bagi sebagian besar jadwal sesi WITA/WIB.'
        }
      ]
    }
  ];

  return { LEVELS, LESSONS };
});
