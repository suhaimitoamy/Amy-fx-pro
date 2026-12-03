/* Amy FX Academy — Bagian II: Struktur Pasar & Peta Liquidity (Bab 07–12)
 * Format Buku Trading Interaktif (Single-Flow Textbook · Nol Skip · Nol Duplikasi)
 * Catatan: Entri `level-likuiditas-kunci-xauusd` tetap dipertahankan sementara di akhir file
 * untuk Bab 13 (Bagian III) sampai penulisan ulang Tahap 3.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AmyAcademyPart1 = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const LEVELS = [
    {
      id: 1,
      code: 'Bagian II',
      title: 'Struktur Pasar & Peta Liquidity',
      tagline: 'Membaca struktur harga murni tanpa indikator, menyatukan H4/H1/M15/M5, membedakan BOS valid vs sweep palsu, Dealing Range, peta BSL/SSL, hingga Liquidity Sweep vs Liquidity Run.'
    }
  ];

  const LESSONS = [
    // =========================================================================
    // BAB 07 — STRUKTUR PASAR MURNI
    // =========================================================================
    {
      id: 'struktur-pasar-dasar',
      number: 7,
      levelId: 1,
      bookFormat: true,
      title: 'Market Structure Murni: Swing High/Low, Bullish, Bearish & Sideways',
      subtitle: 'Membaca kerangka pergerakan harga langsung tanpa indikator menggunakan aturan mekanis 3-Candle Swing, klasifikasi kondisi market, Strong vs Weak Point, dan filter koreksi minor.',
      readMinutes: 13,
      diagramId: 'market-structure-basic',
      diagramAfterSection: 1,
      summary: 'Kuasai aturan objektif 3-Candle Swing High/Low, 3 kondisi Market Structure (Bullish HH–HL, Bearish LH–LL, Consolidation), Strong High/Low vs Weak High/Low sebagai batas invalidasi dan target, pemisahan Internal vs Swing Structure, serta studi kasus XAU/USD M15.',
      bookSections: [
        {
          number: '7.1',
          heading: 'Aturan Objektif 3-Candle Fractal, Inside Bar & Outside Bar',
          paragraphs: [
            '**Market Structure** (Struktur Pasar) adalah susunan titik balik tertinggi (**Swing High**) dan titik balik terendah (**Swing Low**) yang memetakan siapa pengendali arus order di grafik. Harga tidak bergerak lurus dari titik A ke B, melainkan bergelombang naik-turun meninggalkan jejak puncak dan lembah akibat siklus akumulasi, ekspansi, dan *profit-taking* institusional.',
            'Agar pembacaan puncak dan lembah tidak bergantung pada perasaan mata — yang sering berubah-ubah setiap kali zoom chart digeser — trader institusional memakai **Aturan Mekanis 3-Candle Fractal**. Aturan ini mengunci definisi Swing High dan Swing Low secara hitam-putih:',
            'Selain 3 candle standar, pada grafik `XAU/USD` kamu akan sering menjumpai dua kasus khusus yang wajib dipahami agar penandaan Swing tidak meleset: **Inside Bar** (candle yang seluruh rentang *High–Low*-nya berada di dalam rentang candle sebelumnya) dan **Outside Bar / Engulfing** (candle yang sekaligus menembus High dan Low candle sebelumnya). **Inside Bar tidak boleh langsung dianggap sebagai candle konfirmasi ke-3** jika ia gagal memperjelas penolakan arah; tunggu candle berikutnya keluar dari rentang *mother bar*. Sementara pada **Outside Bar**, bila satu candle menyapu puncak lalu langsung menutup rendah, posisi *Close* candle tersebut menentukan sisi mana yang lebih dulu selesai dieksekusi oleh pasar.'
          ],
          exampleBox: {
            title: 'Definisi Objektif 3-Candle Fractal & Penanganan Kasus Khusus',
            rows: [
              {
                label: 'Swing High Valid',
                detail: 'Satu candle tengah memiliki **High lebih tinggi** daripada candle di sebelah kiri **dan** candle di sebelah kanannya → tanda tekanan beli sempat memuncak lalu gagal berlanjut pada candle ke-3.'
              },
              {
                label: 'Swing Low Valid',
                detail: 'Satu candle tengah memiliki **Low lebih rendah** daripada candle di sebelah kiri **dan** candle di sebelah kanannya → tanda tekanan jual sempat menukik lalu gagal berlanjut pada candle ke-3.'
              },
              {
                label: 'Syarat Sah Penandaan',
                detail: 'Wajib menunggu **candle ke-3 benar-benar selesai tutup (*Candle Close*)**. Candle yang masih berjalan belum boleh dilabeli sebagai Swing resmi, berapa pun panjang Wick sementaranya.'
              },
              {
                label: 'Filter Inside Bar & Outside Bar',
                detail: 'Abaikan *Inside Bar* murni sebagai pemicu Swing baru sampai rentang induknya tertembus; pada *Outside Bar*, prioritaskan arah **Body Close** dan tunggu candle lanjutan mengunci puncak/lembah utamanya.'
              }
            ]
          }
        },
        {
          number: '7.2',
          heading: '3 Kondisi Market Structure & Jebakan Konsolidasi Lebar Khas Gold',
          paragraphs: [
            'Dengan menghubungkan urutan **Swing High** dan **Swing Low** yang sudah *close* dari kiri ke kanan, grafik `XAU/USD` di timeframe mana pun hanya berada di salah satu dari tiga kondisi berikut. Kunci utamanya bukan sekadar menghafal singkatan, melainkan menyesuaikan *playbook* aksi dengan rezim struktur yang sedang berlangsung.',
            'Khusus di **Gold (`XAU/USD`)**, pemula sering tertipu oleh **Konsolidasi Lebar (`$15–$25` / `150–250 pips`)**. Karena di pair Forex mayor rentang `$20` sudah terasa seperti tren besar, banyak trader mengira kenaikan `$18` di tengah kotak sideways `H1` adalah tren Bullish baru. Padahal, selama puncak dan lembah besar kotak `H1` belum tertembus dengan **Body Close**, seluruh kenaikan `$18` itu masih berada di dalam zona **Consolidation** dan rawan langsung dibanting kembali ke sisi berlawanan saat menyentuh batas atas range.'
          ],
          table: {
            caption: 'Klasifikasi 3 Kondisi Market Structure pada XAU/USD',
            headers: ['Kondisi Market', 'Urutan Swing', 'Kendali Order Flow', 'Prioritas Aksi Trader'],
            rows: [
              ['**Bullish** (Tren Naik)', '`HH → HL → HH → HL`', 'Pembeli menguasai market; penurunan hanya *pullback* sementara untuk mengisi ulang order beli', 'Fokus mencari peluang **BUY** saat *pullback* ke zona **Discount**; dilarang agresif SELL melawan arus'],
              ['**Bearish** (Tren Turun)', '`LH → LL → LH → LL`', 'Penjual menguasai market; kenaikan hanya *pullback* sementara untuk distribusi ulang', 'Fokus mencari peluang **SELL** saat *pullback* ke zona **Premium**; dilarang menangkap pisau jatuh'],
              ['**Consolidation** (Sideways / Range)', 'High & Low sejajar mendatar (di Gold bisa selebar `$15–$25`)', 'Akumulasi order dua sisi (*engineering liquidity*); belum ada pemenang arah dominan', '**Hindari entry di tengah range**; tunggu breakout valid (*Body Close* + *Displacement*) atau *Sweep* batas luar']
            ]
          }
        },
        {
          number: '7.3',
          heading: 'Strong Point vs Weak Point & Mekanisme Pergeseran Strong Point',
          paragraphs: [
            'Di dalam sebuah tren aktif, bobot setiap puncak dan lembah tidaklah sama. Kamu wajib membedakan **Strong Point** (titik pelindung tren yang memvalidasi arah) dari **Weak Point** (titik sasaran tembus berikutnya yang rentan ditembus):',
            '1. **Pada Tren Bullish (`HH → HL`):** Titik **Higher Low (`HL`)** yang menjadi tempat peluncuran dorongan beli hingga berhasil menembus High lama disebut **Strong Low** — selama level ini belum ditembus ke bawah oleh *Body Close*, tren Bullish masih utuh (sekaligus menjadi batas invalidasi struktur). Sebaliknya, puncak baru (**HH**) disebut **Weak High** karena probabilitas tingginya akan ditembus lagi pada dorongan berikutnya.',
            '2. **Pada Tren Bearish (`LH → LL`):** Titik **Lower High (`LH`)** asal dorongan turun yang berhasil menembus Low lama disebut **Strong High** (batas invalidasi tren turun), sedangkan lembah terbaru (**LL**) disebut **Weak Low** (target kelanjutan penurunan).',
            '3. **Aturan Pergeseran Strong Point (*Strong Point Shifting*):** Ini detail yang paling sering salah diterapkan! Sebuah lembah `HL` baru **BELUM** otomatis mengambil alih status `Strong Low` hanya karena harga memantul naik dari sana. **`Strong Low` hanya boleh digeser naik ke `HL` baru SETELAH dorongan dari `HL` baru tersebut benar-benar menutup `Body Close` melewati `Weak High` lama (terjadi BOS Valid).** Jika harga memantul dari `HL` baru namun gagal menembus `Weak High` lalu turun menembus `HL` baru, tren Bullish utama sejatinya belum patah selama `Strong Low` sebelumnya masih utuh.'
          ]
        },
        {
          number: '7.4',
          heading: 'Swing Structure vs Internal Structure (`Swing BOS` vs `iBOS`)',
          paragraphs: [
            'Kesalahan yang sangat sering membuat pemula pusing saat menandai struktur adalah melabeli **setiap 1–2 candle koreksi kecil** sebagai `HH/HL/LH/LL` baru. Akibatnya, chart dipenuhi label zig-zag mikro yang saling menabrak dan memicu kepanikan seolah tren berubah arah setiap 30 menit.',
            'Bedakan secara tegas antara **Swing Structure (struktur utama)** dan **Internal Structure (struktur koreksi di dalam kaki ayunan aktif)**:',
            '• **Swing Structure (`Swing BOS`):** Hanya dihitung dari puncak dan lembah utama yang mendefinisikan batas `Strong Point` dan `Weak Point`. Setiap penembusan `Weak Point` oleh *Body Close* adalah **Swing BOS** yang resmi menggeser batas `Strong Point` dan membuka rentang harga baru.',
            '• **Internal Structure (`iBOS`):** Seluruh gelombang kecil yang terjadi di antara `Strong Point` dan `Weak Point`. Ketika tren utama `H1/M15` sedang Bullish lalu harga turun koreksi mencetak 2–3 gelombang kecil menurun (`iBOS` Bearish), itu **bukan pembalikan tren utama**, melainkan kendaraan alami pasar untuk mengantar harga turun menyapu *Inducement* dan mengisi *Fair Value Gap / Order Block* di zona **Discount**. Begitu zona Discount terisi, `iBOS` Bullish kecil biasanya menjadi sinyal awal bahwa koreksi internal selesai dan gelombang utama siap menyerang `Weak High`.'
          ]
        },
        {
          number: '7.5',
          heading: 'Studi Kasus Lengkap M15 XAU/USD: Dari Tren Bullish Sehat Hingga Bearish MSS',
          paragraphs: [
            'Perhatikan contoh perjalanan 4 fase struktur lengkap pada chart `M15` Gold berikut — mulai dari konfirmasi **Strong Low** pertama, pergeseran Strong Low, fase **Failed HH**, hingga momen tren resmi berbalik arah menjadi **Bearish MSS**:'
          ],
          exampleBox: {
            title: 'Walkthrough Numerik 4 Fase Struktur M15 XAU/USD (`2.640,00 → 2.668,00 → 2.649,00`)',
            rows: [
              {
                label: 'Fase 1 — Konfirmasi Strong Low Pertama',
                detail: 'Gold naik dari Swing Low awal **`2.640,00`** ke Swing High **`2.655,00`**, lalu *pullback* membentuk lembah di **`2.646,00`**. Dari `2.646,00`, dorongan beli menutup **Body Close di `2.662,00`** (Swing BOS 1). Kini **`2.646,00` resmi menjadi Strong Low**, dan **`2.662,00` menjadi Weak High**.'
              },
              {
                label: 'Fase 2 — Internal Pullback & Shifting Strong Low',
                detail: 'Harga turun koreksi membentuk 3 candle merah (`iBOS` kecil) ke **`2.653,00`** (masih aman di atas `2.646,00`). Dari `2.653,00`, pembeli kembali mendorong dan menutup **Body Close di `2.668,00`** (Swing BOS 2). Karena `Weak High 2.662,00` telah tertembus tegas, **`Strong Low` resmi bergeser naik dari `2.646,00` ke `2.653,00`**, dan **`2.668,00` menjadi Weak High baru**.'
              },
              {
                label: 'Fase 3 — Tanda Kelelahan (`Failed HH` / Lower High)',
                detail: 'Dari `2.668,00`, harga turun ke `2.656,00` lalu mencoba naik lagi, tetapi tekanan beli terhenti di **`2.664,50`** (gagal menembus `Weak High 2.668,00`). Di titik ini, `Strong Low` **TETAP di `2.653,00`** (bukan `2.656,00`, karena `2.656,00` gagal mencetak `HH` baru).'
              },
              {
                label: 'Fase 4 — Perubahan Arah Resmi (`Bearish MSS`)',
                detail: 'Dari puncak gagal **`2.664,50`**, gelombang jual mendorong kuat menembus `2.656,00` lalu menutup **Body Close di `2.649,50`** (di bawah `Strong Low 2.653,00`). Struktur resmi berubah dari Bullish menjadi **Bearish MSS**; puncak **`2.664,50`** kini menjadi **Strong High** baru dan `2.649,50` menjadi target lanjutan (*Weak Low*).'
              }
            ]
          }
        },
        {
          number: '7.6',
          heading: 'Checklist Validasi Struktur & 4 Kesalahan Klasik yang Wajib Dihindari',
          paragraphs: [
            'Sebelum menggambar garis tren atau menentukan bias harian dari Market Structure, jalankan 3 pemeriksaan cepat: **(1)** Apakah candle ke-3 dari 3-Candle Fractal sudah *Close* dan bukan sekadar *Inside Bar*? **(2)** Apakah `Strong Point` yang saya tandai benar-benar melahirkan **Body Close BOS** melewati `Weak Point` lama? **(3)** Apakah pergerakan saat ini menembus batas `Swing Structure` atau masih sekadar `iBOS` internal di dalam kaki ayunan aktif?',
            'Hindari empat kesalahan klasik pembacaan struktur pada Gold: **(1)** melabeli candle yang belum *close* sebagai Swing, **(2)** langsung membuka SELL hanya karena muncul 2 candle merah kecil (`iBOS`) padahal masih jauh di atas Strong Low, **(3)** terburu-buru menggeser Strong Low ke lembah yang belum melahirkan `HH` baru (seperti titik `2.656,00` di Fase 3 di atas), dan **(4)** mengejar entry di tengah kotak *Consolidation* lebar `$15–$25` tanpa menunggu *Sweep* atau *Breakout* valid.'
          ],
          callout: {
            tone: 'info',
            title: 'Latihan Pemetaan Struktur Chart Polos (10 Menit)',
            body: 'Buka grafik `XAU/USD` di timeframe `M15` atau `H1` tanpa indikator apa pun. Tandai **5 Swing High dan 5 Swing Low utama** menggunakan aturan 3-Candle Fractal (abaikan Inside Bar), tandai **Strong Point** yang sudah mengonfirmasi BOS, lalu lingkari area mana saja yang sebenarnya hanyalah koreksi *Internal Structure*.'
          }
        }
      ],
      keyTakeaways: [
        '**Swing High/Low 3-Candle Fractal** sah hanya setelah **candle ke-3 selesai Close** (`High` tertinggi di tengah = Swing High; `Low` terendah di tengah = Swing Low).',
        'Market Structure terbagi 3 kondisi: **Bullish (`HH–HL`)**, **Bearish (`LH–LL`)**, dan **Consolidation** (hindari entry di tengah range).',
        '**Strong Low** (Bullish) dan **Strong High** (Bearish) adalah titik asal dorongan penembusan yang berfungsi sebagai **batas invalidasi tren**, sedangkan **Weak High/Low** menjadi target kelanjutan.',
        'Bedakan **Swing Structure utama** dari **Internal Structure** agar tidak terkena *over-labeling* pada koreksi minor.'
      ],
      bridgeNext: 'Setelah mampu membaca struktur `HH–HL` dan `LH–LL` pada satu timeframe, langkah berikutnya adalah menyelaraskan struktur antar layar waktu agar tidak salah baca antara koreksi besar dan kecil di **Bab 08: Multi-Timeframe (Top-Down): Menyatukan H4/H1, M15, dan M5**.',
      conceptBlocks: [
        {
          heading: '3-Candle Fractal, Strong/Weak Point & Swing vs Internal Structure',
          paragraphs: [
            'Swing High/Low 3-Candle Fractal menunggu candle ke-3 close sebelum valid. Tren Bullish (HH–HL) dilindungi Strong Low dan menargetkan Weak High; Bearish (LH–LL) dilindungi Strong High dan menargetkan Weak Low.',
            'Memisahkan Swing Structure dari koreksi Internal mencegah trader melawan tren hanya karena muncul 2 candle koreksi minor.'
          ]
        }
      ],
      mappingSteps: [
        'Buka chart XAU/USD bersih (H1 atau M15) dan tandai Swing High/Low yang sudah memenuhi 3-Candle Fractal (candle ke-3 close).',
        'Klasifikasikan kondisi market aktif (Bullish HH–HL, Bearish LH–LL, atau Consolidation).',
        'Tandai Strong Point terakhir (asal penembusan struktur) sebagai batas invalidasi tren dan Weak Point sebagai target kelanjutan.'
      ],
      decisionTree: [
        {
          condition: 'Harga terkoreksi turun setelah mencetak HH baru, namun bertahan di atas Strong Low sebelumnya.',
          action: 'Market masih sah Bullish; perlakukan penurunan sebagai pullback internal untuk mencari peluang BUY searah tren.'
        },
        {
          condition: 'Harga memantul mendatar sejajar di batas atas dan bawah tanpa mencetak HH maupun LL baru.',
          action: 'Status Consolidation (Sideways) — tahan jari dari tengah range sampai ada Sweep ekstrem atau breakout Body Close.'
        }
      ],
      failedCase: {
        title: 'Menjual di Tengah Koreksi Minor Tren Bullish M15',
        context: 'Trader langsung membuka SELL melihat 2 candle merah kecil turun dari 2.662,00 padahal Strong Low masih aman di 2.646,00.',
        whyFailed: 'Koreksi minor internal selesai di zona Discount lalu gelombang beli utama langsung menyapu puncak 2.662,00 dan mengenai SL posisi SELL.'
      },
      validRules: [
        'Tunggu candle ke-3 selesai Close untuk mengonfirmasi Swing High/Low 3-Candle Fractal.',
        'Jadikan Strong Low (Bullish) atau Strong High (Bearish) sebagai batas invalidasi struktur.'
      ],
      invalidRules: [
        'Melabeli candle berjalan sebelum tutup sebagai Swing High/Low resmi.',
        'Menyebut 1–2 candle koreksi minor di dalam range sebagai perubahan tren penuh.'
      ],
      xauScenario: {
        context: 'M15 XAU/USD naik 2.640 → 2.655 → pullback ke 2.646 → Body Close tembus di 2.662.',
        steps: [
          'Titik 2.646 menjadi Strong Low karena berhasil meluncurkan harga menembus puncak 2.655.',
          'Titik 2.662 berstatus Weak High yang menjadi target kelanjutan berikutnya pasca-pullback.'
        ]
      },
      goldenRules: [
        'Strong Point melindungi validitas tren; Weak Point adalah sasaran tembus berikutnya.',
        'Jangan menandai setiap koreksi kecil — fokus pada Swing Structure yang mematahkan level sebelumnya.'
      ],
      practiceCta: {
        label: 'Latih Baca Struktur di Simulator 100 Kasus',
        description: 'Uji ketepatan membedakan tren naik, tren turun, dan konsolidasi pada chart latihan XAU/USD.',
        href: 'trading-practice/index.html'
      },
      quiz: [
        {
          question: 'Menurut aturan objektif **3-Candle Fractal**, kapan sebuah **Swing High** dinyatakan sah?',
          options: [
            'Saat candle tengah baru naik panjang meski candle ke-3 belum tutup',
            '**Saat candle tengah memiliki High lebih tinggi daripada candle kiri & kanannya, dan candle ke-3 sudah selesai Close**',
            'Saat harga menembus garis EMA 50',
            'Setiap ada 1 candle merah kecil di timeframe M1'
          ],
          answerIndex: 1,
          explanation: 'Konfirmasi 3-Candle Fractal mewajibkan candle tengah mencetak puncak tertinggi dan candle ke-3 telah selesai ditutup.'
        },
        {
          question: 'Pada struktur tren naik Gold (`2.640 → 2.655 → pullback 2.646 → Body Close 2.662`), titik harga **`2.646`** berfungsi sebagai apa?',
          options: [
            'Weak Low yang pasti segera ditembus turun',
            '**Strong Low** — titik lembah asal dorongan yang menembus puncak `2.655` dan menjadi **batas invalidasi tren Bullish**',
            'Area Consolidation akhir pekan',
            'Batas Spread Rollover'
          ],
          answerIndex: 1,
          explanation: 'Karena dorongan beli dari 2.646 berhasil menembus High 2.655, titik 2.646 menjadi Strong Low pelindung tren naik.'
        },
        {
          question: 'Dalam struktur **Bullish (`HH–HL`)**, mengapa puncak tertinggi terbaru (`HH`) justru disebut **Weak High**?',
          options: [
            'Karena harganya akan jatuh ke nol',
            'Karena dalam arus Bullish yang masih menjaga Strong Low-nya, puncak `HH` tersebut **berprobabilitas tinggi untuk ditembus lagi ke atas** setelah fase pullback selesai',
            'Karena candle puncaknya selalu kecil',
            'Karena tidak boleh dipakai sebagai target Take Profit'
          ],
          answerIndex: 1,
          explanation: 'Weak High menunjukkan titik puncak yang tidak menahan kelanjutan tren utama dan menjadi target gelombang dorong berikutnya.'
        },
        {
          question: 'Kapan sebuah tren Bullish mulai menunjukkan sinyal perubahan arah nyata (**Market Structure Shift / MSS**)?',
          options: [
            'Saat baru muncul 1 candle merah kecil di tengah range',
            'Saat harga **gagal menembus Weak High** lalu mendorong turun **menembus `Strong Low` dengan `Body Close` tegas**',
            'Saat Asia Range bergerak mendatar `$5`',
            'Saat timeframe M1 membuat Wick pendek'
          ],
          answerIndex: 1,
          explanation: 'Selama Strong Low bertahan, penurunan hanyalah pullback; perubahan arah terjadi ketika Strong Low tertembus tegas oleh Body Close.'
        },
        {
          question: 'Jika harga XAU/USD bergerak bolak-balik datar di antara `2.646` dan `2.654` tanpa mencetak `HH` maupun `LL` baru, keputusan disiplin apa yang harus diambil?',
          options: [
            'Buka posisi BUY dan SELL bergantian tepat di tengah range `2.650`',
            'Klasifikasikan sebagai **Consolidation (Sideways)** — **hindari entry di tengah range** sampai terjadi Sweep ekstrem atau breakout Body Close keluar range',
            'Gunakan Lot `3×` lebih besar agar cepat profit',
            'Turun ke M1 untuk menebak puncak dan dasar setiap 3 menit'
          ],
          answerIndex: 1,
          explanation: 'Tengah range Consolidation berisi pergerakan dua arah tak menentu dengan rasio R:R buruk; tunggu Sweep batas luar atau tembusan jelas.'
        }
      ]
    },

    // =========================================================================
    // BAB 08 — MULTI-TIMEFRAME (TOP-DOWN)
    // =========================================================================
    {
      id: 'multi-timeframe-h1-m15-m5',
      number: 8,
      levelId: 1,
      bookFormat: true,
      title: 'Multi-Timeframe (Top-Down): Menyatukan H4/H1, M15, dan M5 Tanpa Konflik',
      subtitle: 'Memanfaatkan sifat fraktal market antar-timeframe, pembagian tugas 3 layar Top-Down (HTF Bias · MTF Struktur · LTF Trigger), serta matriks keputusan ketika H1 dan M5 berbeda arah.',
      readMinutes: 12,
      diagramId: 'mtf-alignment',
      diagramAfterSection: 2,
      summary: 'Kuasai kelemahan trading 1 timeframe, mekanisme sifat fraktal market (koreksi HTF = mikro-tren LTF), protokol 3-layar Top-Down (H4/H1 → M15 → M5), matriks sinkronisasi 3-TF (Eksekusi Penuh vs Wait), serta bahaya entry counter-trend di Gold.',
      bookSections: [
        {
          number: '8.1',
          heading: 'Kelemahan Trading 1 Timeframe & Hierarki Pasangan Timeframe',
          paragraphs: [
            '**Analisis Multi-Timeframe (*Top-Down Analysis*)** adalah metode membaca grafik secara berurutan dari timeframe besar ke timeframe kecil (`H4/H1 → M15 → M5`) agar arah tren utama, area zona tunggu, dan titik pemicu entry saling selaras. Karena `1 candle H1 = 4 candle M15 = 12 candle M5`, memaksakan trading hanya dengan menatap satu layar selalu menghasilkan dua jebakan ekstrem:',
            '1. **Terjebak Hanya di Timeframe Kecil (`M5 / M1`):** Detail candle terlihat sangat cepat, tetapi kamu buta terhadap tembok **Resistance/Supply** atau **Support/Demand** `H1/H4` di depan mata. Akibatnya kamu sering klik BUY tepat di bawah Supply H4 yang tinggal berjarak `$2` lalu langsung terpantul rugi dalam hitungan menit.',
            '2. **Terjebak Hanya di Timeframe Besar (`D1 / H4`):** Arah makro terlihat sangat bersih, tetapi jarak Stop Loss struktural mencapai `$15–$30` (`150–300 pips`) sehingga ukuran Lot harus dikecilkan drastis dan potensi `R:R` untuk target harian menjadi kurang efisien bagi *intraday trader*.',
            'Solusi bakunya adalah **Top-Down Analysis** dengan pasangan timeframe konsisten: untuk **Intraday Utama Gold** pakai triad **`H4/H1` (Bias & DOL) → `M15` (Struktur & POI) → `M5` (Trigger Entry)**; sedangkan untuk **Swing** pakai **`D1 → H1 → M15`**, dan untuk **Precision Killzone** pakai **`H1 → M15 → M5/M1`**. Jangan pernah mencampur triad secara acak (misalnya membaca bias `D1` lalu langsung eksekusi di `M1` tanpa lewat `H1/M15`) karena jembatan struktur di tengahnya hilang.'
          ]
        },
        {
          number: '8.2',
          heading: 'Sifat Fraktal Market: Pullback Sehat vs Awal Reversal Berantai (`M5 → M15 → H1`)',
          paragraphs: [
            'Pergerakan market bersifat **fraktal** — susunan `HH–HL` dan `LH–LL` berulang persis di setiap skala waktu. Artinya, **satu fase *pullback* wajar di `H1` selalu dibentuk oleh satu tren kecil lengkap di `M5`**. Trader yang gagal memahami sifat fraktal ini hampir selalu tertipu membuka posisi melawan tren utama tepat di ujung koreksi.',
            'Namun muncul pertanyaan penting: *jika koreksi `H1` terlihat sebagai tren turun di `M5`, bukankah pembalikan tren `H1` yang asli juga selalu dimulai dari `M5`?* **Benar!** Setiap reversal besar memang berawal dari **Reaksi Berantai (*Chain Reaction*):** `M5` patah arah terlebih dahulu → mendorong `M15` mencetak `MSS` → barulah `H1` mematahkan `Strong Point`-nya. Lalu bagaimana membedakan **pullback biasa** dari **benih reversal HTF**? Jawabannya terletak pada **LOKASI**: jika `M5` berbalik turun di tengah ruang kosong (*mid-range*), anggap itu *pullback* biasa; tetapi jika `M5` berbalik turun **tepat setelah harga menyapu `PDH/PWH` atau menabrak `Bearish OB / Supply H4`**, maka perhatikan potensi reaksi berantai `M5 → M15` dengan serius.'
          ],
          exampleBox: {
            title: 'Satu Pergerakan Sama di H1 vs M5 pada XAU/USD (`2.640 → 2.680 → 2.658`)',
            rows: [
              {
                label: 'Layar H1 (Tren Utama Tetap Bullish)',
                detail: 'Gold melesat dari **`2.640,00`** ke **`2.680,00`** (`+$40`), lalu turun koreksi selama 2 jam menuju **`2.658,00`**. Karena `Strong Low 2.640,00` masih jauh dan utuh, struktur **H1 100% Bullish**.'
              },
              {
                label: 'Layar M5 (Terlihat Seperti Tren Turun)',
                detail: 'Penurunan `$22` selama 2 jam itu tersusun dari **24 batang candle M5** membentuk `LH → LL → LH → LL`. Trader yang hanya melihat M5 menyangka pasar sedang *crash* bearish dan menekan SELL di `2.659,00`.'
              },
              {
                label: 'Reaksi Institusi di POI H1 (`2.658,00`)',
                detail: 'Tepat saat menyentuh zona Demand `H1` di `2.658,00`, order beli institusi aktif kembali dan mendorong harga menembus **`2.685,00`**, menyapu seluruh posisi SELL *counter-trend* M5.'
              }
            ]
          }
        },
        {
          number: '8.3',
          heading: 'Pembagian Peran 3 Layar Top-Down & Aturan Room-to-Run',
          paragraphs: [
            'Jangan membuka 7 timeframe dari Monthly sampai M1 bersamaan karena justru memicu *analysis paralysis*. Bagi tugas secara ketat pada tiga lapisan timeframe berikut (sesuai panel **3-TF Matrix** pada Cockpit Mapping):',
            'Tambahkan satu filter wajib sebelum klik order: **Aturan Room-to-Run (Ruang Gerak Bersih)**. Meskipun `H1`, `M15`, dan `M5` sudah selaras Bullish `3/3`, periksa jarak antara titik entry-mu dengan **Opposing POI HTF** terdekat di depan (misalnya `Bearish OB H4`, `PDH`, atau `Supply H1`). Jika jarak SL-mu `$4,00` tetapi tembok Supply `H4` sudah berdiri hanya `$3,50` di atas entry (`R:R < 1:1`), **batalkan entry!** Ruang gerak bersih menuju opposing POI idealnya minimal **`2×` jarak Stop Loss (`R:R ≥ 1:2`)**.'
          ],
          table: {
            caption: 'Pembagian Peran 3 Lapisan Timeframe Top-Down XAU/USD',
            headers: ['Lapisan', 'Timeframe', 'Tugas Teknis Utama', 'Larangan Utama'],
            rows: [
              ['**1. HTF (Bias & DOL)**', '`H4 / H1`', 'Menetapkan arah **Market Bias**, **Strong Point**, target **Liquidity Pool** (`PDH/PDL`), serta **Opposing POI** (*Room-to-Run*)', 'Dilarang klik entry buta di `H4` karena jarak SL `$15–$30` terlalu lebar'],
              ['**2. MTF (Zona Kerja)**', '`M15`', 'Memetakan **Dealing Range**, menandai **POI** (`FVG/OB/Supply-Demand`), dan memantau **Liquidity Sweep** sesi', 'Dilarang entry di tengah range M15 sebelum harga tiba di POI'],
              ['**3. LTF (Trigger Entry)**', '`M5`', 'Menunggu konfirmasi balik arah (**CISD / MSS**) di dalam POI M15/H1 agar SL ketat (`$3–$6`) & R:R tajam', 'Dilarang melawan arus `H1/M15` hanya berbekal 2 candle cepat M5']
            ]
          }
        },
        {
          number: '8.4',
          heading: 'Matriks Konflik & Sinkronisasi 3-TF (Termasuk Skenario Bertingkat H4/H1/M15)',
          paragraphs: [
            'Dalam praktik nyata di Gold, ketiga timeframe jarang sekali langsung searah sepanjang hari. Sebelum menentukan keputusan order, cocokkan kombinasi layar **`H4 / H1 / M15 / M5`** ke dalam empat skenario operasional berikut:'
          ],
          exampleBox: {
            title: '4 Skenario Matriks Sinkronisasi & Konflik Multi-Timeframe',
            rows: [
              {
                label: 'Skenario 1: H1 Bullish + M15 Bullish + M5 Bullish (Selaras 3/3)',
                detail: '**Setup Kualitas Tertinggi (`A+`).** Arus makro, struktur intraday, dan pemicu LTF mendukung arah yang sama dengan *Room-to-Run* terbuka. Layak eksekusi penuh sesuai risiko `0,5%–1%`.'
              },
              {
                label: 'Skenario 2: H1 Bullish + M15 Bullish + M5 Bearish (Fase Pullback)',
                detail: '**Status: SIAGA / TUNGGU.** Jangan tekan SELL di M5. Biarkan M5 menyelesaikan penurunan hingga menyentuh POI Discount M15, lalu **BUY** begitu M5 berbalik mencetak MSS Bullish.'
              },
              {
                label: 'Skenario 3: H4 Bearish · H1 Bullish · M15 Bearish (Konflik Bertingkat)',
                detail: '**Koreksi H1 di dalam Tren Turun H4.** Jika harga baru saja menyentuh **Supply / Premium H4** lalu `M15` patah Bearish, otoritas `H4` kembali mengambil alih — peluang **SELL** valid selama target pertama dihentikan di `Strong Low / Demand H1` (bukan langsung mengincar target terlalu jauh). Jika harga masih di tengah range H4 tanpa menyentuh POI, **status WAIT**.'
              },
              {
                label: 'Skenario 4: H1 Bullish + M15 Bearish di Tengah Range (Konflik Tanpa POI)',
                detail: '**Status: WAIT Penuh.** H1 sedang koreksi dalam atau konsolidasi tidak rapi. Tunggu hingga harga menyentuh POI `H1` dan `M15` kembali berbalik Bullish, atau `H1` resmi mematahkan Strong Low.'
              }
            ]
          }
        },
        {
          number: '8.5',
          heading: 'Studi Kasus Lengkap Sesi London–New York (`WITA / WIB`) & Bahaya Counter-Trend',
          paragraphs: [
            'Pada instrumen bervolatilitas tinggi seperti `XAU/USD`, trading melawan arah `H1` (*counter-trend*) hanya karena `M5` tampak bearish memberi tingkat kegagalan tinggi. Ketika *Order Flow* beli `H1` aktif kembali dari zona Demand, satu candle `M5` emas bisa melonjak `$8–$15` dalam 5 menit dan langsung melompati Stop Loss posisi SELL counter-trend.',
            'Bayangkan alur 1 hari transaksi nyata pada Gold: pukul **`14:30 WITA (13:30 WIB)`** menjelang London Open, kamu cek `H1` → struktur Bullish dengan `Strong Low 2.642,00` dan target `PDH 2.678,00`. Turun ke `M15` → terlihat `Bullish FVG + OB` di **`2.651,00–2.654,00`** (*Discount*). Saat London Open **`15:30 WITA (14:30 WIB)`**, layar `M5` turun tajam mencetak 6 candle merah berturut-turut menuju `2.652,50`. Trader pemula panik ikut SELL di `2.653,00`; trader Top-Down justru menyiapkan jari untuk **BUY** karena `M5` baru saja mengantar harga ke POI `M15`. Pukul **`16:05 WITA (15:05 WIB)`**, `M5` menyapu *Asian Low*, lalu mencetak `MSS Bullish` di `2.655,20` dengan jarak SL `$4,20` dan *Room-to-Run* `$22,80` menuju `PDH 2.678,00` (`R:R > 1:5`). Di sesi NY **`20:45 WITA (19:45 WIB)`**, target `PDH` tercapai bersih.'
          ],
          callout: {
            tone: 'warn',
            title: 'Tunggu M5 Berbalik Searah Sebelum Masuk',
            body: 'Ketika `M5` sedang turun berlawanan dengan `H1/M15` Bullish, posisinya bukan sinyal untuk ikut SELL, melainkan fase **diskon harga menuju zona BUY**. Bersabar menunggu M5 berhenti membuat Lower Low dan menutup MSS Bullish memberi probabilitas menang jauh lebih tinggi.'
          }
        },
        {
          number: '8.6',
          heading: 'Prosedur 30 Detik Reset Timeframe Saat Grafik Membingungkan',
          paragraphs: [
            'Jika suatu sore kamu menatap chart `M5` lalu merasa bingung arah (*"ini mau naik atau turun?"*), hentikan analisis LTF seketika dan lakukan **Reset Top-Down**:',
            '1. **Naik ke `H1` / `H4`:** Hapus sementara kotak-kotak mikro M5. Lihat di mana harga berada terhadap **PDH/PDL**, **Strong Low/High H1**, dan apakah masih ada *Room-to-Run* sebelum Opposing POI.',
            '2. **Turun ke `M15`:** Pastikan di sisi mana *Liquidity* baru disapu atau sedang dituju, lalu tandai maksimal 1–2 kotak POI terbaik searah bias HTF.',
            '3. **Kembali ke `M5` Hanya Jika Harga Sudah di Area POI:** Bila harga masih mengambang di tengah ruang kosong tanpa POI M15/H1, tutup chart dan pasang alarm harga di zona tunggu — tidak ada trade yang wajib dipaksakan.'
          ]
        }
      ],
      keyTakeaways: [
        'Gunakan **Top-Down Analysis** berurutan: **`H4/H1`** (Bias & Target DOL) → **`M15`** (Dealing Range & POI) → **`M5`** (Trigger & SL ketat).',
        'Sifat **fraktal market** menyebabkan koreksi sehat di `H1` tampil sebagai tren mini lengkap di `M5` — perlakukan gerak berlawanan `M5` sebagai fase pullback, bukan tren baru.',
        'Peluang probabilitas tertinggi terjadi saat `M5` selesai terkoreksi di POI `M15` lalu berbalik selaras **3/3 (`H1 + M15 + M5` searah)**.',
        'Bila `H1` dan `M15` saling berlawanan arah tanpa konfirmasi jelas, putuskan **WAIT** atau lakukan **Reset Top-Down** kembali ke `H1`.'
      ],
      bridgeNext: 'Setelah mampu menyelaraskan ketiga layar timeframe, pertanyaan kritis berikutnya adalah bagaimana membedakan tembusan struktur yang benar-benar valid dengan jebakan *breakout* palsu di **Bab 09: Break of Structure (BOS) Valid vs Liquidity Sweep**.',
      conceptBlocks: [
        {
          heading: 'Protokol 3-Layar Top-Down & Sifat Fraktal Market',
          paragraphs: [
            'H4/H1 menentukan arah Market Bias dan target Liquidity besar, M15 membingkai struktur & POI kerja, sementara M5 memberi konfirmasi entry presisi dengan SL terukur.',
            'Karena market bersifat fraktal, pullback H1 terlihat sebagai tren penuh di M5. Selalu tunggu M5 kembali selaras H1/M15 sebelum menekan order.'
          ]
        }
      ],
      mappingSteps: [
        'Buka H4/H1 terlebih dahulu untuk menetapkan Bias utama (Bullish/Bearish) dan batas Strong Point.',
        'Turun ke M15 untuk memetakan struktur kerja, Dealing Range, serta POI searah H1.',
        'Turun ke M5 hanya saat harga menyentuh POI M15 untuk mencari konfirmasi MSS searah H1/M15.'
      ],
      decisionTree: [
        {
          condition: 'H1 Bullish dan M15 Bullish, sedangkan M5 sedang turun LH–LL menuju POI M15.',
          action: 'Jangan membuka SELL counter-trend di M5. Tunggu M5 selesai pullback di POI M15 lalu berbalik mencetak MSS Bullish.'
        },
        {
          condition: 'H1 Bullish dan M15 sudah patah Bearish tanpa struktur jelas.',
          action: 'Status WAIT — tunggu hingga M15 kembali selaras Bullish atau H1 resmi mematahkan Strong Low.'
        }
      ],
      failedCase: {
        title: 'Terjebak Counter-Trend Karena Hanya Membaca M5',
        context: 'Trader hanya melihat penurunan M5 selama 2 jam ($22) lalu SELL di 2.658,00 tanpa mengecek layar H1.',
        whyFailed: 'Di H1, titik 2.658,00 justru merupakan POI Demand di dalam tren Bullish kuat; gelombang beli H1 langsung melompat ke 2.685,00 menyapu SL.'
      },
      validRules: [
        'Selalu mulai membaca struktur dari timeframe besar ke kecil (H4/H1 → M15 → M5).',
        'Prioritaskan eksekusi ketika H1, M15, dan M5 selaras 3/3 setelah koreksi M5 berakhir.'
      ],
      invalidRules: [
        'Mengambil bias harian semata-mata dari pergerakan cepat M5 atau M1.',
        'Melawan arus H1/M15 saat M5 baru saja menyentuh POI HTF.'
      ],
      xauScenario: {
        context: 'H1 Gold naik 2.640 → 2.680 lalu koreksi ke 2.658; layar M5 menampilkan struktur turun LH–LL.',
        steps: [
          'Pertahankan bias Bullish H1 karena Strong Low 2.640 tetap aman.',
          'Saat harga menyentuh Demand M15/H1 di 2.658, tunggu M5 berhenti mencetak LL lalu cetak MSS Bullish untuk entry BUY target 2.685.'
        ]
      },
      goldenRules: [
        'HTF menentukan arah & tujuan harga; LTF memberi presisi waktu entry & jarak Stop Loss ringkas.',
        'Saat bingung melihat M5, segera lakukan Reset Top-Down naik kembali ke H1.'
      ],
      practiceCta: {
        label: 'Bandingkan H1, M15 & M5 di Cockpit Mapping',
        description: 'Amati bagaimana panel 3-TF (H1, M15, M5) menyelaraskan arah Gold secara real-time.',
        href: '../mapping/index.html'
      },
      quiz: [
        {
          question: 'Mengapa penurunan koreksi `$22` di chart `H1` yang masih Bullish sering menjebak trader pemula membuka **SELL**?',
          options: [
            'Karena broker menonaktifkan chart H1 saat malam',
            'Karena **sifat fraktal market**: fase *pullback* 2 jam di H1 tampil sebagai **tren turun rapi (`LH–LL`) sepanjang 24 candle di layar M5**',
            'Karena M5 lebih menentukan arah harian daripada H1',
            'Karena Gold tidak pernah melakukan pullback'
          ],
          answerIndex: 1,
          explanation: 'Satu kaki pullback pada timeframe besar selalu tersusun dari tren mini di timeframe kecil; tanpa cek HTF, trader M5 mudah menjual di dasar koreksi.'
        },
        {
          question: 'Dalam protokol 3-layar Top-Down (`H4/H1 → M15 → M5`), apa tugas spesifik timeframe **`M5`**?',
          options: [
            'Menentukan target bulanan dan kuartalan',
            'Memantau reaksi harga ketika sudah menyentuh **POI `M15/H1`** serta **konfirmasi MSS searah arus utama** agar jarak SL tetap ketat',
            'Menggantikan seluruh pembacaan D1/H4/H1',
            'Mengatur jadwal pergantian DST'
          ],
          answerIndex: 1,
          explanation: 'H4/H1 menetapkan Bias & DOL, M15 membingkai Dealing Range & POI, sedangkan M5 mengeksekusi pemicu secara presisi.'
        },
        {
          question: 'Layar menunjukkan **`H1` Bullish** dan **`M15` Bullish**, sementara **`M5` sedang turun** menuju kotak POI Discount `M15`. Apa keputusan tepat?',
          options: [
            'Langsung tekan SELL agresif di M5 sebelum harga menyentuh POI',
            '**SIAGA / TUNGGU:** Biarkan M5 menuntaskan pullback hingga menyentuh POI M15, lalu **BUY** saat M5 kembali mencetak MSS Bullish (selaras `3/3`)',
            'Tutup aplikasi dan hapus akun',
            'Pasang Buy Stop dan Sell Stop di angka yang sama'
          ],
          answerIndex: 1,
          explanation: 'Gerak turun M5 di dalam H1/M15 Bullish adalah diskon harga; menunggu M5 berbalik searah memberi peluang probabilitas tertinggi.'
        },
        {
          question: 'Mengapa entry *counter-trend* di `M5` melawan arah `H1` memiliki tingkat bahaya tinggi di `XAU/USD`?',
          options: [
            'Karena spread BUY dan SELL berbeda `100×` lipat',
            'Karena saat **Order Flow** utama `H1` kembali masuk dari zona Demand/Supply HTF, satu candle Gold M5 dapat melompat **`$8–$15` dalam menit** dan langsung menembus SL',
            'Karena MT5 menolak order melawan tren',
            'Karena posisi counter-trend bebas dari Stop Loss'
          ],
          answerIndex: 1,
          explanation: 'Volatilitas XAU/USD membuat impuls HTF bergerak sangat cepat melindas order LTF yang melawan arus utama.'
        },
        {
          question: 'Apa tindakan paling efektif saat kamu menatap layar `M5` lalu mendadak bingung menentukan apakah harga sedang naik atau turun?',
          options: [
            'Turun lebih dalam ke grafik `15 detik`',
            'Lakukan **Reset Top-Down**: naik kembali ke `H1/D1`, cek posisi terhadap PDH/PDL dan Strong Point, lalu turun ke `M15` menandai POI jelas',
            'Tambahkan 4 indikator Stochastic dan Bollinger Bands',
            'Langsung klik Market BUY dengan lot minimal'
          ],
          answerIndex: 1,
          explanation: 'Kebingungan selalu bersumber dari terlalu sempitnya sudut pandang LTF; naik kembali ke H1 langsung memulihkan kejelasan struktur.'
        }
      ]
    },

    // =========================================================================
    // BAB 09 — BOS VALID VS LIQUIDITY SWEEP
    // =========================================================================
    {
      id: 'bos-valid-vs-sweep-palsu',
      number: 9,
      levelId: 1,
      bookFormat: true,
      title: 'Break of Structure (BOS) Valid vs Liquidity Sweep (Breakout Palsu)',
      subtitle: 'Membedakan tembusan tren sah (Body Close + Displacement) melawan jebakan Liquidity Sweep (Wick-Only Stop Hunt), aturan Weak Break, serta 5 langkah menghindari fake breakout.',
      readMinutes: 13,
      diagramId: 'bos-vs-sweep',
      diagramAfterSection: 2,
      summary: 'Kuasai perbedaan BOS Valid vs Liquidity Sweep, 4 parameter objektif BOS Valid, 4 ciri Liquidity Sweep di Gold, filter Weak Break (< $0,30) & transisi candle kedua, studi kasus level 2.660,00 XAU/USD, serta 5 prosedur penyaringan fake breakout.',
      bookSections: [
        {
          number: '9.1',
          heading: 'Perbedaan Inti BOS Valid (`Body Close`) vs Liquidity Sweep (`Wick Only`)',
          paragraphs: [
            '**Break of Structure (`BOS`)** adalah peristiwa penembusan resmi titik puncak (*Swing High*) atau lembah (*Swing Low*) sebelumnya yang dikonfirmasi oleh penutupan tubuh candle (**`Body Close`**) penuh sebagai bukti bahwa tren sedang berlanjut secara sah. Sebaliknya, **Liquidity Sweep** adalah penembusan palsu (*fake breakout*) ketika hanya sumbu (**`Wick`**) candle yang menusuk melewati level Swing High/Low untuk menyapu kumpulan Stop Loss dan *pending breakout order* ritel, lalu tubuh candle (**`Body`**) kembali ditutup di dalam area struktur sebelumnya.',
            'Perbedaan penutupan candle ini adalah kunci agar kamu tidak lagi menjadi korban jebakan *breakout* di `XAU/USD`. Pada **`BOS Valid`**, `Body Close` yang didukung dorongan **Displacement** membuktikan penerimaan harga (*price acceptance*) menuju target tren berikutnya; sedangkan pada **`Liquidity Sweep`**, penolakan cepat (*price rejection*) menandakan institusi baru saja menyerap likuiditas sebelum membalikkan arah harga.',
            'Perhatikan juga **konteks batas sesi (*Session Boundary*)**: penembusan terhadap `PDH/PDL` atau `Asia High/Low` tepat pada jam pembukaan London (`15:00 WITA / 14:00 WIB`) atau New York (`20:00 WITA / 19:00 WIB`) memiliki kecurigaan **Liquidity Sweep** jauh lebih tinggi dibanding penembusan Swing internal di tengah ekspansi tren. Karena itu, level batas sesi wajib diperiksa dengan disiplin *Body Close* paling ketat.'
          ],
          table: {
            caption: 'Matriks Perbandingan BOS Valid vs Liquidity Sweep di XAU/USD',
            headers: ['Parameter Teknis', 'Break of Structure (`BOS`) Valid', 'Liquidity Sweep (Fake Breakout)'],
            rows: [
              ['Penutupan Candle', '**`Body Close`** menutup tegas melewati Swing High/Low (di M15 Gold umumnya `> $1,50` dengan body ≥ `65%`)', 'Hanya **`Wick`** menembus level; `Body` ditutup kembali di dalam range'],
              ['Momentum & Imbalance', 'Didorong candle **Displacement** bertenaga dan sering mencetak **FVG** sebagai jejak volume', 'Terjadi **Rejection** tajam & cepat segera setelah menyapu area **Liquidity**'],
              ['Fungsi Order Flow', 'Mengonfirmasi kelanjutan tren (*Trend Continuation*) menuju target baru', 'Menyerap *counterparty order* (**Stop Hunt**) sebelum membalik arah'],
              ['Langkah Eksekusi Lanjutan', 'Tunggu **Pullback** ke **Order Block** atau **FVG** searah untuk lanjut mengikuti tren', 'Hindari FOMO breakout; pantau pembalikan balik memicu **MSS** berlawanan']
            ]
          }
        },
        {
          number: '9.2',
          heading: '4 Syarat Objektif Break of Structure (`BOS`) Valid vs Weak Break',
          paragraphs: [
            'Jangan pernah menamai setiap geseran harga melewati garis Swing sebagai BOS. Pada `M15` XAU/USD, bedakan secara objektif antara **Institutional Displacement Break** dengan **Weak Break (`< $0,30`)** melalui keempat syarat berikut:',
            '1. **`Body Close` Tegas:** Minimal satu candle penuh pada timeframe yang dianalisis harus menutup Body secara meyakinkan di luar puncak/lembah lama (`Close > Swing High` untuk Bullish BOS; `Close < Swing Low` untuk Bearish BOS). Penutupan tipis `+$0,15–$0,25` disertai Wick panjang di atasnya bukan bukti penerimaan harga.',
            '2. **Didukung `Displacement` Berbadan Tebal:** Candle penembus memiliki rasio badan minimal `≥ 65%` dari total tinggi candle, bukan 3–4 candle kecil merayap dengan Wick panjang saling tumpang tindih.',
            '3. **Menyisakan `Fair Value Gap (FVG)`:** Dorongan institusional yang kuat lazim meninggalkan celah ketidakseimbangan FVG yang melintasi area penembusan sebagai pijakan *retest*.',
            '4. **Ada *Follow-Through* Tanpa *Immediate Reclamation*:** Candle berikutnya tetap mempertahankan harga di luar level lama (atau pullback ringan ke FVG tanpa menutup kembali ke dalam range), bukan langsung dibanting *Engulfing* masuk ke dalam range lama.'
          ]
        },
        {
          number: '9.3',
          heading: '4 Karakteristik Liquidity Sweep & Fenomena Double Sweep di Gold',
          paragraphs: [
            'Di atas puncak Swing High berkumpul SL posisi SELL bersama order BUY Stop trader breakout; di bawah Swing Low berkumpul SL posisi BUY bersama order SELL Stop. Institusi membutuhkan kumpulan **Liquidity** tersebut untuk mengisi ukuran kontrak besar mereka tanpa *slippage* parah:',
            '1. **`Long Wick` Tajam:** Harga hanya melampaui level kunci sebentar (`$1,00–$4,00` di emas) untuk memicu order, lalu langsung ditarik kembali sebelum Candle Close.',
            '2. **Sering Muncul di Pool Jelas (`EQH/EQL`, `PDH/PDL`, `Asia H/L`):** Puncak kembar, dasar kembar, atau High/Low harian kemarin adalah magnet paling sering mengalami Sweep.',
            '3. **Terjadi Tepat di dalam `HTF POI`:** Jika sebuah Swing High `M15` baru ditembus saat harga tepat menyentuh **Supply / Bearish OB H1**, besar kemungkinannya itu **Liquidity Sweep**, bukan awal tren naik baru.',
            '4. **Waspadai Fenomena `Double Sweep` (Sapuan Ganda) Khas Gold:** Berbeda dari pair Forex yang sering langsung jatuh setelah 1 kali Sweep, Gold sering menyapu Swing High pertama kali dengan Wick `$2,00` lalu memantul turun sebentar — memancing *early sellers* masuk terlalu dini dengan Stop Loss ketat di atas Wick ke-1. Lima belas menit kemudian, Gold kembali melonjak `$1,50` lebih tinggi untuk menyapu *Wick* pertama (**Double Sweep**) sebelum benar-benar mencetak **MSS Bearish** dan jatuh deras. Karena itu, **jangan pernah masuk hanya karena melihat 1 Wick Sweep — wajib tunggu `MSS` berlawanan terkonfirmasi!**'
          ]
        },
        {
          number: '9.4',
          heading: 'Filter `Weak Break` (`< $0,30`) & Aturan Candle Kedua (*Follow-Through vs Reclamation*)',
          paragraphs: [
            'Pada grafik `M15` XAU/USD, situasi abu-abu paling sering muncul ketika badan candle ditutup sangat tipis di luar level (`< $0,30` / `< 3 Pips`) atau ketika candle pertama hanya menyapu lewat Wick namun tekanan masih kuat. Gunakan **Aturan Candle Kedua** dan cek bingkai **`H1`**:',
            '1. **Sweep → Berubah Menjadi BOS Valid (*Confirmed Follow-Through*):** Jika candle ke-1 hanya menembus memakai Wick, tetapi **candle ke-2 mendorong kuat dan menutup `Body Close` penuh** di atas puncak Wick candle ke-1 sambil membentuk FVG → pasar resmi menerima harga di atas level, sehingga status berubah menjadi **BOS Valid**.',
            '2. **Weak Break → Terkonfirmasi Sweep (*Immediate Reclamation*):** Jika candle ke-1 hanya tutup tipis `+$0,20` di atas High lama lalu **candle ke-2 langsung berbalik menutup *Engulfing* merah masuk kembali ke dalam range** → abaikan sinyal breakout-nya! Bila kamu mengecek layar **`H1`**, gabungan dua candle `M15` penipu tersebut biasanya hanyalah **satu batang Wick panjang `H1`** yang tetap menutup Body di bawah garis.'
          ]
        },
        {
          number: '9.5',
          heading: 'Studi Kasus 3 Skenario M15 XAU/USD pada Level Swing High `2.660,00`',
          paragraphs: [
            'Lihat perbandingan langsung tiga variasi penutupan nyata pada satu garis yang sama (`2.660,00`) di chart `M15` Gold agar kamu tidak lagi tertipu oleh *Weak Break* maupun *Double Sweep*:'
          ],
          exampleBox: {
            title: 'Tiga Skenario pada Swing High `2.660,00` (M15 XAU/USD)',
            rows: [
              {
                label: 'Skenario A — BOS Valid (Kelanjutan Tren Bullish)',
                detail: 'Candle M15 mendorong naik menembus `2.660,00` dengan body tebal (`78%` dari tinggi candle) dan **ditutup (`Close`) di `2.663,80`** (`+$3,80` di atas level) sambil mencetak Bullish FVG di `2.658,50 – 2.661,00`. Pembeli memegang kendali penuh → **jangan FOMO BUY di `2.663,80`**, tunggu *pullback* ke FVG/OB untuk mencari posisi BUY.'
              },
              {
                label: 'Skenario B — Single Liquidity Sweep (Breakout Palsu)',
                detail: 'Candle M15 melompat ke High `2.662,90` (menyapu Stop Loss di atas `2.660,00`), lalu dibanting turun sebelum menit ke-15 dan **ditutup (`Close`) di `2.658,40`** meninggalkan Wick atas `$4,50`. → **Dilarang BUY breakout!** Tunggu konfirmasi **MSS Bearish** di `M5` untuk mencari peluang SELL.'
              },
              {
                label: 'Skenario C — Weak Break & Double Sweep (*Delayed Reclamation*)',
                detail: 'Candle M15 ke-1 tutup tipis di **`2.660,25`** (`+$0,25`, *Weak Break*) dengan Wick `2.662,40`. Early sellers langsung SELL dengan SL `2.662,80`. Candle M15 ke-2 melonjak lebih dulu ke **`2.663,60`** (menyapu SL early sellers = *Double Sweep*), lalu jatuh keras menutup **`Close` di `2.657,90`** (*Immediate Reclamation*). Di layar `H1`, seluruh drama 30 menit ini tercatat sebagai **1 Wick panjang Sweep murni**.'
              }
            ]
          }
        },
        {
          number: '9.6',
          heading: '5 Langkah Teknis Menghindari Jebakan Fake Breakout & Double Sweep di Gold',
          paragraphs: [
            'Jadikan lima langkah ini kebiasaan mekanis setiap kali harga mendekati Swing High/Low, `PDH/PDL`, atau `Asia High/Low`:',
            '1. **Haram Masuk Saat Candle Belum Close:** Tahan jari hingga timer penutupan candle `M15/M5` menyentuh `00:00` — di emas, 2 menit terakhir sebelum penutupan sering membalikkan seluruh badan candle menjadi Wick.',
            '2. **Cek Latar Belakang `H1/H4` & Jam Sesi:** Bila penembusan menabrak langsung Supply/Demand HTF atau terjadi tepat di awal London/NY Open, curigai sebagai Liquidity Sweep lebih dulu.',
            '3. **Tunggu Pullback Pasca-BOS:** Jangan kejar harga di ujung candle BOS Valid; pasang Limit / tunggu reaksi di `FVG` atau `Order Block` yang tertinggal di belakangnya.',
            '4. **Terapkan Aturan Candle ke-2 Saat *Weak Break* & Tunggu `MSS` Pasca-Sweep:** Bila penutupan Body `< $0,30`, tunggu Candle ke-2; bila terjadi Sweep, tunggu `MSS` berlawanan agar tidak menjadi korban *Double Sweep*.',
            '5. **Gabungkan dengan Dealing Range:** Setelah BOS Valid terkonfirmasi, segera bingkai rentang `High–Low` barunya agar area diskon & tujuan target tetap terukur.'
          ],
          callout: {
            tone: 'warn',
            title: 'BOS Sah Hanya Dihitung dari Body Close Resmi',
            body: 'Di `XAU/USD M15`, candle yang tampak naik `$4,00` di atas Swing High pada menit ke-10 sering kali berakhir tutup di bawah garis saat menit ke-15 usai. Menunggu **Candle Close** plus konfirmasi *Follow-Through* atau `MSS` adalah garis batas pertama antara trader sistematis dan korban FOMO.'
          }
        }
      ],
      keyTakeaways: [
        '**`BOS Valid`** membutuhkan **Body Close** penuh melewati Swing High/Low + **Displacement** (+ **FVG**) sebagai konfirmasi kelanjutan tren.',
        '**`Liquidity Sweep`** terjadi saat hanya **Wick** yang menembus level lalu **Body Close** kembali di dalam range — bertujuan menyedot Stop Loss sebelum berbalik.',
        'Jika terjadi **`Weak Break` (`< $0,30`)**, tunggu **Candle ke-2** (*Body Close* di atas puncak ke-1 = sah BOS; *Engulfing* masuk ke range = konfirmasi Sweep).',
        'Setelah BOS Valid, tunggu **pullback ke FVG/OB** — jangan mengejar breakout di ujung candle penembus.'
      ],
      bridgeNext: 'Setelah mampu memisahkan penembusan tren sah (`BOS Valid`) dari jebakan sapuan order (`Liquidity Sweep`), langkah berikutnya di Bab 10 adalah membingkai ruang gerak harga aktif menggunakan **Dealing Range: Arena Eksternal (`ERL`) vs Internal (`IRL`)**.',
      conceptBlocks: [
        {
          heading: 'BOS Valid (Body Close + Displacement) vs Liquidity Sweep (Wick-Only)',
          paragraphs: [
            'BOS Valid menuntut Body Close tegas melewati Swing High/Low sebelumnya dengan Displacement dan meninggalkan FVG, diikuti pullback sehat ke FVG/OB untuk melanjutkan tren.',
            'Liquidity Sweep hanya menembus memakai Wick lalu menutup Body kembali ke dalam range untuk menyapu Stop Loss sebelum memicu MSS berlawanan arah.'
          ]
        }
      ],
      mappingSteps: [
        'Tarik garis horizontal tepat pada ujung Swing High/Low, EQH/EQL, atau PDH/PDL yang sedang diuji.',
        'Tunggu timer candle benar-benar selesai ditutup (Candle Close) sebelum mengklasifikasikan hasilnya.',
        'Periksa tipe penutupan: Body Close tegas + Displacement + FVG = BOS Valid (tunggu pullback); Wick-Only + Body kembali di dalam = Liquidity Sweep (pantau MSS balik arah).',
        'Jika Body Close sangat tipis (< $0,30), gunakan konfirmasi Candle ke-2 sebelum menyimpulkan BOS.'
      ],
      decisionTree: [
        {
          condition: 'Candle M15 menembus Swing High dengan Wick $3 lalu Body ditutup kembali di bawah Swing High.',
          action: 'Teridentifikasi Liquidity Sweep (fake breakout). Tolak entry BUY dan pantau konfirmasi Bearish MSS di M5.'
        },
        {
          condition: 'Candle M15 menutup Body penuh +$3,80 di atas Swing High disertai Displacement & FVG.',
          action: 'Terkonfirmasi Bullish BOS Valid. Tandai Dealing Range baru dan tunggu pullback ke area FVG/OB untuk BUY.'
        },
        {
          condition: 'Candle ke-1 menembus lewat Wick saja, lalu Candle ke-2 menutup Body penuh di atas puncak Wick ke-1.',
          action: 'Harga terkonfirmasi diterima di luar range — status berubah menjadi BOS Valid.'
        }
      ],
      failedCase: {
        title: 'Entry FOMO Breakout Sebelum M15 Close di Level 2.660,00',
        context: 'Trader langsung BUY di menit ke-9 saat harga menyentuh 2.662,90 di atas Swing High 2.660,00.',
        whyFailed: 'Pada menit ke-15 candle M15 ditutup turun di 2.658,40 meninggalkan Wick atas panjang (Liquidity Sweep); posisi BUY tersangkut tepat di pucuk.'
      },
      validRules: [
        'Wajib menunggu Candle Close resmi sebelum menilai BOS Valid atau Liquidity Sweep.',
        'BOS Valid menuntut Body Close melewati level + Displacement bertenaga, lalu entry hanya via pullback ke FVG/OB.'
      ],
      invalidRules: [
        'Menganggap penembusan Wick-Only atau Weak Break < $0,30 tanpa follow-through sebagai BOS sah.',
        'Membuka posisi breakout saat candle masih berjalan sebelum ditutup.'
      ],
      xauScenario: {
        context: 'Swing High M15 Gold berada di 2.660,00.',
        steps: [
          'Skenario BOS: Candle M15 Close di 2.663,80 dengan Displacement & FVG 2.658,50–2.661,00 → tunggu pullback untuk BUY.',
          'Skenario Sweep: Candle M15 melompat ke 2.662,90 lalu Close kembali di 2.658,40 → hindari BUY dan tunggu MSS Bearish di M5.'
        ]
      },
      goldenRules: [
        'Wick mengambil Liquidity; Body Close menentukan penerimaan arah market yang sah.',
        'Saat terjadi Weak Break di Gold, konfirmasi Candle Kedua menyelamatkanmu dari Delayed Sweep.'
      ],
      practiceCta: {
        label: 'Uji Mata: BOS Valid vs Sweep di Latihan Kasus',
        description: 'Latih ketepatan membedakan Body Close BOS dan Wick Sweep pada skenario chart Gold nyata.',
        href: 'trading-practice/index.html'
      },
      quiz: [
        {
          question: 'Apa syarat utama agar penembusan Swing High diakui secara objektif sebagai **Break of Structure (`BOS`) Valid**?',
          options: [
            'Cukup ujung **Wick** menyentuh `$0,50` di atas Swing High',
            '**Body candle menutup penuh (`Body Close`)** melewati Swing High setelah candle selesai, didukung **Displacement**',
            'Harga bergerak cepat pada menit ke-3 meski candle belum tutup',
            'Indikator RSI menembus angka 70'
          ],
          answerIndex: 1,
          explanation: 'BOS Valid mensyaratkan Body Close melewati level struktur dengan dorongan Displacement bertenaga setelah durasi candle resmi selesai.'
        },
        {
          question: 'Swing High M15 XAU/USD ada di `2.660,00`. Candle M15 sempat naik ke `2.663,20`, namun saat menit ke-15 berakhir candle justru **Close di `2.658,70`**. Peristiwa apa ini?',
          options: [
            'Bullish BOS Valid sangat kuat',
            '**Liquidity Sweep (Breakout Palsu)** karena hanya Wick yang menembus `2.660,00` untuk mengambil SL sementara Body ditutup balik ke dalam area lama',
            'Consolidation pasar tutup',
            'Sinyal wajib langsung BUY tanpa SL'
          ],
          answerIndex: 1,
          explanation: 'Menusuk level dengan Wick lalu menutup Body kembali di dalam range adalah definisi klasik Liquidity Sweep.'
        },
        {
          question: 'Jika penembusan terjadi tepat saat harga menabrak **Supply / Bearish OB timeframe `H1/H4`**, kemungkinan mana yang wajib lebih dicurigai?',
          options: [
            'Pasti berlanjut naik `+500 pips` tanpa koreksi',
            'Kemungkinan besar merupakan **Liquidity Sweep** di zona HTF — tahan BUY breakout dan pantau konfirmasi **MSS Bearish** di `M5`',
            'Chart sedang error feed broker',
            'Timeframe `H1` tidak memengaruhi `M15`'
          ],
          answerIndex: 1,
          explanation: 'Sweep level M15 tepat di dalam zona Supply/Demand H1/H4 sering menjadi pemicu pembalikan arah institusional.'
        },
        {
          question: 'Candle M15 ke-1 hanya menyapu Swing High memakai Wick, lalu **Candle M15 ke-2 mendorong kuat dan menutup `Body Close` penuh di atas puncak Wick ke-1**. Bagaimana statusnya?',
          options: [
            'Tetap Sweep palsu walaupun harga terus naik',
            'Penerimaan harga terkonfirmasi — statusnya **berubah resmi menjadi BOS Valid**',
            'Harus menunggu 1 minggu baru dihitung',
            'Pasar otomatis libur'
          ],
          answerIndex: 1,
          explanation: 'Aturan Candle Kedua mengonfirmasi penerimaan harga ketika Body Close berikutnya mampu menembus penuh di atas ujung sweep sebelumnya.'
        },
        {
          question: 'Setelah **Bullish BOS Valid** terkonfirmasi dengan candle tebal yang meninggalkan kotak FVG di bawahnya, apa langkah entry paling profesional?',
          options: [
            'Langsung tekan Market BUY di puncak candle penembus dengan SL jauh',
            'Sabar menunggu **pullback masuk ke area `FVG` atau `Order Block`** di belakangnya untuk mendapat entry berisiko ketat & R:R sehat',
            'Langsung buka posisi SELL melawan BOS',
            'Menggunakan Lot `3×` lipat karena sudah pasti profit'
          ],
          answerIndex: 1,
          explanation: 'Mengejar ujung candle Displacement memberi SL terlalu lebar dan R:R buruk; tunggu retracement ke FVG/OB.'
        }
      ]
    },

    // =========================================================================
    // BAB 10 — DEALING RANGE, IRL, DAN ERL DALAM TRADING GOLD (XAUUSD)
    // =========================================================================
    {
      id: 'internal-external-dealing-range',
      number: 10,
      levelId: 1,
      bookFormat: true,
      title: 'Dealing Range, IRL, dan ERL dalam Trading Gold (XAUUSD)',
      subtitle: 'Panduan mendalam algoritma price delivery, syarat Dealing Range valid, pembagian Premium vs. Discount, perbedaan IRL vs. ERL, hukum siklus ERL → IRL → ERL, studi kasus bullish XAUUSD, jebakan umum, dan checklist eksekusi.',
      readMinutes: 13,
      diagramId: 'dealing-range-ie',
      diagramAfterSection: 1,
      summary: 'Panduan mendalam Dealing Range, Internal Range Liquidity (IRL), dan External Range Liquidity (ERL) pada XAUUSD mencakup 3 syarat validasi, zona Premium–Discount, perbandingan lengkap IRL vs. ERL, hukum siklus ERL → IRL → ERL, studi kasus bullish NY Open, 4 jebakan umum Gold, dan checklist eksekusi.',
      bookSections: [
        {
          number: '10.1',
          heading: 'Apa Itu Dealing Range dalam Trading Gold?',
          paragraphs: [
            'Dalam pendekatan institusional seperti **Smart Money Concepts (SMC)** dan metodologi **Inner Circle Trader (ICT)**, pergerakan harga tidak dipandang sebagai pergerakan acak atau sekadar pantulan indikator. Harga digerakkan oleh algoritma pengiriman harga (*price delivery*) yang memiliki dua tujuan utama: **mengambil Liquidity** dan **menyeimbangkan ketidakefisienan harga**.',
            'Pada instrumen **Gold (XAUUSD)** yang memiliki volatilitas tinggi, spread dinamis, serta *Wick* manipulasi yang panjang—terutama saat pembukaan sesi London dan New York—memahami **Dealing Range**, **IRL**, dan **ERL** adalah fondasi utama agar trader tidak menjadi "Liquidity" bagi pihak lawan.',
            '**Dealing Range** adalah rentang harga spesifik (batas atas/High dan batas bawah/Low) di mana algoritma pasar sedang bekerja untuk mendistribusikan atau mengakumulasi order sebelum melakukan ekspansi ke arah berikutnya. Secara sederhana, Dealing Range adalah "kotak arena" atau peta kerja harga saat ini. Selama harga belum keluar dan membentuk struktur baru yang valid, seluruh fluktuasi harga di dalam kotak tersebut hanyalah proses *rebalancing* (penyeimbangan) dan pengumpulan bahan bakar (Liquidity).',
            '**Syarat Terbentuknya Dealing Range yang Valid:** Tidak semua swing high dan swing low adalah Dealing Range. Agar valid, khususnya pada XAUUSD, sebuah Dealing Range harus memenuhi kriteria berikut: 1. **Liquidity Sweep (Pengambilan Liquidity):** Rentang dimulai ketika harga menyapu (*sweep*) titik tinggi lama (**Buy-Side Liquidity / BSL**) atau titik rendah lama (**Sell-Side Liquidity / SSL**). 2. **Displacement (Pergerakan Impulsif):** Setelah menyapu Liquidity, harga bergerak cepat dan agresif ke arah berlawanan dengan candle berbadan besar yang meninggalkan **Fair Value Gap (FVG)** atau *imbalance*. 3. **Break of Structure / Reaching Opposing Liquidity:** Pergerakan impulsif tersebut menembus struktur internal (**Market Structure Shift / MSS**) atau mencapai titik Liquidity di sisi berlawanan, lalu mulai melambat untuk melakukan koreksi (*retracement*).',
            '**Pembagian Zona Dealing Range (Premium vs. Discount):** Setelah titik terendah (`0%`) dan tertinggi (`100%`) dari Dealing Range teridentifikasi menggunakan alat *Fibonacci Retracement*, rentang tersebut dibagi menjadi tiga zona utama:',
            '• **Premium Zone (`> 50%`):** Area harga "mahal". Institusi cenderung mencari posisi jual (**Sell**) atau melakukan *take profit* dari posisi beli di zona ini.',
            '• **Equilibrium / EQ (`50%`):** Titik keseimbangan atau nilai wajar (*Fair Value*).',
            '• **Discount Zone (`< 50%`):** Area harga "murah". Institusi cenderung mencari posisi beli (**Buy**) atau melakukan *take profit* dari posisi jual di zona ini.'
          ],
          callout: {
            tone: 'tip',
            title: 'Mengapa Dealing Range Sangat Krusial di Gold (XAUUSD)?',
            body: 'Gold sangat sering melakukan gerakan ekspansi puluhan hingga ratusan pips dalam satu sesi, lalu memantul tajam. Tanpa memetakan Dealing Range, trader ritel sering terjebak melakukan **Buy di zona Premium** (karena FOMO melihat candle hijau besar) atau **Sell di zona Discount**, tepat sebelum harga melakukan retracement tajam yang menyapu Stop Loss mereka.'
          }
        },
        {
          number: '10.2',
          heading: 'Memahami ERL dan IRL Secara Mendalam',
          paragraphs: [
            'Di dalam dan di sekitar Dealing Range, terdapat dua jenis Liquidity yang saling berkaitan erat: **ERL** dan **IRL**.',
            '**A. External Range Liquidity (ERL):** ERL adalah Liquidity yang berada di batas luar (ekstrem) dari sebuah Dealing Range. Ini adalah tempat di mana kumpulan pesanan Stop Loss trader ritel dan pesanan Breakout (*Buy Stop / Sell Stop*) menumpuk. Bentuk-bentuk ERL meliputi:',
            '• **Range High / Old High:** Menyimpan **Buy-Side Liquidity (BSL)**.',
            '• **Range Low / Old Low:** Menyimpan **Sell-Side Liquidity (SSL)**.',
            '• **Equal Highs (EQH) & Equal Lows (EQL):** Titik *double top/bottom* yang terlihat seperti *support/resistance* kuat bagi trader ritel, sehingga menyimpan Liquidity sangat besar bagi Smart Money.',
            '• **Key Session/Timeframe Levels:** Previous Day High/Low (`PDH/PDL`), Previous Week High/Low (`PWH/PWL`), serta Asian/London Session High & Low.',
            '**B. Internal Range Liquidity (IRL):** IRL adalah area Liquidity atau ketidakefisienan harga yang berada di dalam batas Dealing Range (di antara titik terendah dan tertinggi rentang tersebut).',
            '**Catatan Teknis Penting:** Terdapat dua nuansa definisi IRL yang sering ditemui dalam komunitas trading, dan memahami keduanya akan membuat analisis Anda jauh lebih tajam: 1. **Perspektif ICT Murni (Imbalance):** IRL merujuk utamanya pada **Fair Value Gap (FVG)**—baik **BISI** (*Bullish FVG*) maupun **SIBI** (*Bearish FVG*)—serta **Order Block (OB)** atau *Volume Imbalance* yang berada di dalam Dealing Range. Ini adalah area yang harus "diisi ulang" atau dimitigasi oleh algoritma. 2. **Perspektif SMC Modern (Internal Structure):** Selain FVG/OB, titik-titik Swing High dan Swing Low kecil yang terbentuk di dalam Dealing Range (*Internal Swing Points*) juga dianggap sebagai Liquidity internal atau **Inducement (IDM)**. Harga sering menyapu *internal swing* ini terlebih dahulu sebelum benar-benar menyentuh FVG/OB terdalam di zona Discount/Premium.'
          ]
        },
        {
          number: '10.3',
          heading: 'Perbandingan Mendalam: IRL vs. ERL',
          paragraphs: [
            'Tabel berikut merangkum perbedaan fundamental dan fungsional antara **Internal Range Liquidity (IRL)** dan **External Range Liquidity (ERL)**:'
          ],
          table: {
            caption: 'Perbandingan Fundamental & Fungsional: IRL vs. ERL pada XAUUSD',
            headers: ['Aspek Perbandingan', 'Internal Range Liquidity (IRL)', 'External Range Liquidity (ERL)'],
            rows: [
              ['Lokasi Harga', 'Di dalam batas Dealing Range (antara `0%` hingga `100%`).', 'Di batas luar/ekstrem Dealing Range (tepat di atas High atau di bawah Low).'],
              ['Elemen Utama', 'Fair Value Gap (`FVG`), Inverse FVG (`IFVG`), Order Block (`OB`), Internal Swing (**Inducement**).', 'Swing High/Low utama (`BSL/SSL`), Equal Highs/Lows (`EQH/EQL`), `PDH/PDL`, `PWH/PWL`.'],
              ['Tujuan Algoritma', '**Rebalancing / Mitigation:** Menyeimbangkan harga yang tidak efisien dan mengisi ulang order institusi.', '**Liquidity Purge / Expansion:** Mengumpulkan volume Liquidity besar (Stop Loss & Breakout orders) untuk mendorong atau membalikkan harga.'],
              ['Peran dalam Trading', 'Umumnya digunakan sebagai **Area Entry** (*Point of Interest / POI*) untuk mengikuti tren/bias.', 'Umumnya digunakan sebagai **Target Profit** (*Draw on Liquidity / DOL*) atau titik pemicu pembalikan (*Reversal/Sweep*).'],
              ['Kondisi Pasar', 'Harga sedang dalam fase **Retracement / Koreksi** (berjalan melambat atau zig-zag).', 'Harga sedang dalam fase **Ekspansi / Impulsif** (berjalan cepat menembus level).'],
              ['Karakteristik di Gold (XAUUSD)', 'Gold sering menyentuh batas terluar FVG (*Consequent Encroachment / 50% FVG*) atau menyapu **Inducement** dulu sebelum memantul keras.', 'Gold sangat sering melakukan **Stop Hunt** (*wick* panjang menembus ERL lalu *close* di dalam range) sebelum berbalik arah drastis.']
            ]
          }
        },
        {
          number: '10.4',
          heading: 'Hukum Siklus Pasar: ERL → IRL → ERL',
          paragraphs: [
            'Inti dari pemahaman Dealing Range adalah hukum pergerakan harga yang bersifat siklis. Harga selalu bergerak dari satu jenis Liquidity ke jenis Liquidity lainnya: **`ERL → IRL → ERL`**, atau dalam bentuk kebalikannya: **`IRL → ERL → IRL`**.',
            '**Cara Membaca Siklus Ini untuk Menentukan Bias (Draw on Liquidity):**',
            '1. **Jika Harga Baru Saja Menyapu ERL:** Contoh pada XAUUSD timeframe `H4`, harga baru saja menyapu *Previous Day Low* (`ERL / SSL`) lalu ditutup kembali di atas level tersebut (*rejection/sweep*). **Ekspektasi:** Karena Liquidity eksternal sudah diambil, magnet harga berikutnya (*Draw on Liquidity*) adalah **IRL terdekat** di dalam Dealing Range (misalnya *Bearish FVG* di area Premium).',
            '2. **Jika Harga Baru Saja Memitigasi IRL:** Contoh dalam tren bullish, harga melakukan koreksi turun ke zona Discount dan menyentuh *Bullish FVG* (`IRL`) di timeframe `H1`, lalu menunjukkan reaksi penolakan kuat. **Ekspektasi:** Karena ketidakefisienan internal sudah diseimbangkan, magnet harga berikutnya adalah **ERL di sisi berlawanan** (yaitu *Range High / BSL*).'
          ]
        },
        {
          number: '10.5',
          heading: 'Aplikasi Praktis di Pasar Gold (XAUUSD)',
          paragraphs: [
            'Karena XAUUSD sangat menghormati struktur **Multi-Timeframe (MTF)**, kombinasi **HTF** (*High Timeframe*) untuk peta dan **LTF** (*Low Timeframe*) untuk eksekusi adalah metode yang paling efektif.',
            '**Pemetaan Pasangan Timeframe (Timeframe Alignment):**',
            '• **Swing / Position:** `Daily` (Dealing Range & IRL/ERL) → `H1` (Konfirmasi Entry).',
            '• **Intraday (Paling Populer untuk Gold):** `H4` atau `H1` (Dealing Range & IRL/ERL) → `M15` atau `M5` (Konfirmasi Entry).',
            '• **Scalping (Sesi NY/London):** `M15` (Dealing Range & IRL/ERL) → `M1` (Konfirmasi Entry).'
          ],
          exampleBox: {
            title: 'Studi Kasus Skenario Bullish di Gold (XAUUSD) — Pembukaan Sesi New York',
            rows: [
              {
                label: '1. Identifikasi Bias & Sweep ERL (H1)',
                detail: 'Harga XAUUSD turun menyapu *Asian Session Low* (`ERL/SSL`) di sekitar level **`$2620`**, lalu langsung melonjak tajam ke **`$2645`** dengan meninggalkan candle impulsif besar.'
              },
              {
                label: '2. Tentukan Dealing Range',
                detail: 'Tarik Fibonacci dari titik terendah sweep (**`$2620 = 0%`**) ke titik tertinggi dorongan (**`$2645 = 100%`**). Titik **Equilibrium (`50%`)** berada di **`$2632.5`**.'
              },
              {
                label: '3. Cari IRL di Zona Discount (< 50%)',
                detail: 'Di bawah `$2632.5`, Anda menemukan **Bullish FVG (IRL)** di rentang **`$2626 – $2629`**, dengan satu *internal swing low* (**Inducement**) tepat di atasnya (**`$2630`**).'
              },
              {
                label: '4. Tunggu Harga Masuk ke IRL',
                detail: 'Jangan Buy saat harga masih di **`$2640` (Premium)**. Tunggu harga turun menyapu *inducement* di **`$2630`** dan masuk ke FVG **`$2626 – $2629`**.'
              },
              {
                label: '5. Konfirmasi Eksekusi (M5 / M1)',
                detail: 'Saat harga masuk ke FVG H1, turun ke `M5`/`M1`. Tunggu terjadinya **Market Structure Shift (MSS)** ke atas disertai FVG kecil sebagai sinyal bahwa institusi mulai masuk.'
              },
              {
                label: '6. Target Profit (ERL)',
                detail: 'Letakkan Stop Loss di bawah struktur low LTF (atau di bawah FVG H1). Targetkan **ERL terdekat**, yaitu *Range High* di **`$2645` (BSL)**.'
              }
            ]
          }
        },
        {
          number: '10.6',
          heading: 'Jebakan Umum (Pitfalls) Khusus di Trading Gold & Checklist Eksekusi',
          paragraphs: [
            'Saat menerapkan Dealing Range, IRL, dan ERL di XAUUSD, waspadai empat jebakan berikut:',
            '1. **Terkecoh Turtle Soup (Fake Breakout pada ERL):** Saat harga mencapai ERL (*Range High/Low*), Gold sangat sering menembus level tersebut sejauh `20 – 50 pips` hanya untuk mengambil Liquidity, lalu berbalik arah drastis. Perhatikan **Body Close**, bukan sekadar *wick*. Penutupan candle di dalam range setelah menyapu ERL adalah sinyal pembalikan kuat, bukan kelanjutan tren.',
            '2. **Mengabaikan Inducement di Dalam Dealing Range:** Jika terdapat dua FVG di zona Discount (satu di dekat `50%` dan satu lagi di dekat `70% – 79%` / *Optimal Trade Entry*), Gold sangat sering menembus FVG pertama untuk memicu Stop Loss trader yang terburu-buru, baru kemudian memantul dari FVG yang lebih dalam.',
            '3. **Tidak Memperhatikan Waktu (Killzones):** Pergerakan dari IRL menuju ERL paling bersih terjadi pada **London Open (`15:00–18:00 WITA` / `14:00–17:00 WIB`)** dan **New York Open (`20:00–23:00 WITA` / `19:00–22:00 WIB`)**. Di luar jam ini (seperti sesi Asia atau NY Lunch), harga cenderung berkonsolidasi di tengah Dealing Range.',
            '4. **Rilis Berita High-Impact (NFP, CPI, FOMC):** Pada hari rilis berita besar AS, Gold sering kali menyapu kedua sisi ERL (baik High maupun Low dari Dealing Range sebelumnya) secara bersamaan (**Seek and Destroy**) sebelum menentukan arah sebenarnya. Sebaiknya tunggu Dealing Range baru terbentuk setelah volatilitas berita mereda.'
          ],
          callout: {
            tone: 'tip',
            title: 'Ringkasan Checklist Eksekusi (4 Pertanyaan Wajib Sebelum Buy/Sell XAUUSD)',
            body: '☐ Di mana batas **Dealing Range** saat ini pada *High Timeframe*?\n☐ Apakah harga baru saja menyentuh **ERL** (siap koreksi ke IRL) atau baru saja memitigasi **IRL** (siap ekspansi ke ERL)?\n☐ Apakah area entry saya berada di zona yang tepat (**Discount** untuk Buy, **Premium** untuk Sell)?\n☐ Apakah ada **Target ERL** yang jelas untuk memberikan rasio *Risk-to-Reward* minimal **`1:2`**?'
          }
        }
      ],
      keyTakeaways: [
        '**Dealing Range** yang valid di XAUUSD wajib memenuhi 3 syarat: **Liquidity Sweep (BSL/SSL)**, **Displacement** berbadan besar yang meninggalkan FVG, dan **MSS / mencapai Liquidity berlawanan**, lalu dibagi dengan garis `50%` menjadi **Premium (`> 50%`)** dan **Discount (`< 50%`)**.',
        '**ERL** berada di batas luar range (`BSL/SSL`, `EQH/EQL`, `PDH/PDL`, `PWH/PWL`, `Asia/London H-L`) sebagai target profit/pemicu sweep, sedangkan **IRL** berada di dalam range mencakup perspektif ICT (`FVG/IFVG/OB`) sekaligus perspektif SMC (*Internal Swing* / **Inducement**).',
        'Harga bergerak siklis mengikuti hukum **`ERL → IRL → ERL`**: setelah menyapu ERL, harga cenderung terkoreksi menuju IRL; setelah memitigasi IRL di zona yang tepat, magnet harga berikutnya adalah ERL di sisi berlawanan.',
        'Waspadai 4 jebakan utama Gold (**Turtle Soup** perhatikan *Body Close*, **Inducement** FVG dangkal dekat `50%`, jam di luar **Killzones** London/NY, dan **Seek and Destroy** saat NFP/CPI/FOMC), serta selalu penuhi 4 checklist eksekusi sebelum entry.'
      ],
      bridgeNext: 'Setelah memahami Dealing Range, perbedaan IRL vs. ERL, siklus `ERL → IRL → ERL`, serta jebakan khusus di XAUUSD, langkah selanjutnya adalah memetakan seluruh titik kumpulan Stop Loss yang menjadi magnet utama Gold. Di **Bab 11**, kita mendalami **Peta Liquidity Gold (`BSL/SSL`, `EQH/EQL`, `PDH/PDL`, `PWH/PWL`, dan `Asia Range`)**.',
      conceptBlocks: [
        {
          heading: 'Dealing Range, IRL vs. ERL & Hukum Siklus ERL → IRL → ERL',
          paragraphs: [
            'Dealing Range yang valid di XAUUSD dimulai dari Liquidity Sweep, diikuti Displacement yang meninggalkan FVG, lalu MSS/mencapai Liquidity berlawanan dan dibagi menjadi Premium (>50%), EQ (50%), serta Discount (<50%).',
            'Harga bergerak siklis dalam pola ERL → IRL → ERL: gunakan IRL di zona Discount/Premium (termasuk memperhatikan Inducement) sebagai area entry setelah konfirmasi LTF, dan targetkan ERL berlawanan sebagai Draw on Liquidity.'
          ]
        }
      ],
      mappingSteps: [
        'Identifikasi batas Dealing Range valid pada High Timeframe (H4/H1 untuk intraday) setelah terjadi Liquidity Sweep + Displacement + MSS.',
        'Tarik Fibonacci 0%–50%–100% untuk memisahkan Zona Premium (>50%), Equilibrium (50%), dan Zona Discount (<50%).',
        'Tandai IRL (FVG/OB beserta Internal Swing / Inducement) di zona Discount untuk Buy atau Premium untuk Sell, lalu tunggu konfirmasi MSS di LTF (M15/M5/M1).',
        'Arahkan Take Profit ke ERL terdekat yang memberikan R:R minimal 1:2, dan hindari entry di luar Killzones atau saat berita High-Impact (Seek and Destroy).'
      ],
      decisionTree: [
        {
          condition: 'XAUUSD H1 baru saja menyapu Asian Low ($2620) lalu melonjak ke $2645 (EQ $2632.5), harga kini di $2640 (Premium).',
          action: 'Jangan Buy di zona Premium. Tunggu koreksi menyapu Inducement ($2630) dan masuk ke Bullish FVG Discount ($2626–$2629).'
        },
        {
          condition: 'Harga masuk ke Bullish FVG H1 di Discount ($2626–$2629) lalu M5/M1 mencetak MSS bullish disertai FVG kecil.',
          action: 'Eksekusi Buy dengan SL di bawah low struktur LTF/FVG H1 dan targetkan ERL terdekat di Range High $2645 (BSL).'
        },
        {
          condition: 'Harga menembus ERL sejauh 20–50 pips dengan wick panjang lalu Body Close kembali di dalam Dealing Range.',
          action: 'Waspadai Turtle Soup (Fake Breakout) — penutupan body di dalam range adalah sinyal pembalikan kuat menuju IRL, bukan kelanjutan tren.'
        }
      ],
      failedCase: {
        context: 'Pada Dealing Range Bullish $2620–$2645 (EQ $2632.5), trader langsung Buy di $2640 (Premium) atau terburu-buru masuk di FVG dangkal dekat 50% tanpa memperhatikan Inducement di atas FVG Discount terdalam.',
        whyFailed: 'Gold menyapu Inducement dan menembus FVG pertama untuk memicu Stop Loss trader yang terburu-buru, baru kemudian memantul kuat dari FVG terdalam di zona Discount menuju ERL $2645.'
      },
      validRules: [
        'Pastikan Dealing Range memenuhi 3 syarat valid: Liquidity Sweep, Displacement ber-FVG, dan MSS / mencapai Liquidity berlawanan.',
        'Entry hanya di zona tepat (Discount <50% untuk Buy, Premium >50% untuk Sell) pada jam Killzones dengan target ERL minimal 1:2.'
      ],
      invalidRules: [
        'Mengejar Buy di zona Premium (>50%) atau menganggap wick 20–50 pips di luar ERL sebagai breakout valid tanpa Body Close.',
        'Memaksakan entry saat rilis berita High-Impact (NFP, CPI, FOMC) yang rentan memicu Seek and Destroy menyapu kedua sisi ERL.'
      ],
      xauScenario: {
        context: 'Sesi New York Open: XAUUSD H1 menyapu Asian Low di $2620 (ERL/SSL) lalu melonjak ke $2645 (EQ 50% di $2632.5).',
        steps: [
          'Tunggu harga turun dari $2640 (Premium) menyapu Inducement di $2630 dan masuk ke Bullish FVG Discount $2626–$2629.',
          'Turun ke M5/M1, tunggu MSS ke atas + FVG kecil → entry Buy dengan SL di bawah struktur LTF/FVG H1 dan target ERL Range High $2645 (BSL).'
        ]
      },
      goldenRules: [
        'Ikuti hukum siklus ERL → IRL → ERL pada High Timeframe, eksekusi di zona Discount/Premium saat Killzones, dan selalu cek 4 checklist sebelum Buy/Sell.'
      ],
      practiceCta: {
        label: 'Lihat Dealing Range Live di Cockpit Mapping',
        description: 'Amati tampilan Dealing Range aktif dan posisi harga live secara langsung di Chart Gold.',
        href: '../mapping/index.html'
      },
      quiz: [
        {
          question: 'Manakah **tiga syarat utama** agar sebuah **Dealing Range** dianggap valid pada XAUUSD?',
          options: [
            'Indikator RSI overbought, persilangan Moving Average, dan candle Doji',
            '**Liquidity Sweep (BSL/SSL)**, **Displacement** berbadan besar yang meninggalkan FVG, serta **MSS / mencapai Liquidity berlawanan**',
            'Dua candle M1 berturut-turut dengan warna sama di sesi Asia',
            'Jarak harga tepat 10 pips tanpa perlu melihat struktur pasar'
          ],
          answerIndex: 1,
          explanation: 'Tidak semua swing high dan swing low adalah Dealing Range. Dealing Range valid di XAUUSD diawali Liquidity Sweep, diikuti Displacement ber-FVG, lalu menembus struktur internal (MSS) atau mencapai Liquidity berlawanan.'
        },
        {
          question: 'Bagaimana perbedaan **dua perspektif definisi IRL** (ICT Murni vs. SMC Modern) di dalam Dealing Range?',
          options: [
            'ICT Murni hanya memakai indikator MACD, sedangkan SMC Modern memakai Bollinger Bands',
            'ICT Murni merujuk utamanya pada **Imbalance (`FVG/OB/Volume Imbalance`)**, sedangkan SMC Modern juga memasukkan **Internal Swing Points (Inducement / IDM)** yang sering disapu sebelum menyentuh FVG/OB terdalam',
            'Keduanya sama-sama berarti titik High dan Low di luar Dealing Range',
            'IRL hanya berlaku pada hari Jumat saja'
          ],
          answerIndex: 1,
          explanation: 'Memahami kedua nuansa IRL (Imbalance FVG/OB dari perspektif ICT dan Internal Swing/Inducement dari perspektif SMC) membantu Anda tidak terburu-buru masuk sebelum Inducement disapu.'
        },
        {
          question: 'Pada studi kasus bullish XAUUSD sesi New York (`$2620` = 0% hingga `$2645` = 100%, EQ `$2632.5`), jika harga masih berada di `$2640` dengan Bullish FVG di `$2626–$2629` dan Inducement di `$2630`, langkah paling tepat adalah:',
          options: [
            'Langsung Buy di `$2640` agar tidak ketinggalan kereta',
            'Menunggu harga turun meninggalkan zona Premium, menyapu **Inducement (`$2630`)**, masuk ke **FVG Discount (`$2626–$2629`)**, lalu menunggu konfirmasi **MSS di M5/M1** menuju target ERL `$2645`',
            'Membuka Sell tanpa Stop Loss menuju `$2500`',
            'Menghapus Dealing Range dan pindah ke timeframe bulanan'
          ],
          answerIndex: 1,
          explanation: 'Level $2640 masih berada di Zona Premium (>50%). Disiplin menunggu sweep Inducement ($2630) + mitigasi IRL Discount ($2626–$2629) + konfirmasi MSS M5/M1 memberi R:R optimal menuju ERL $2645.'
        },
        {
          question: 'Gold menembus batas **ERL (Range High)** sejauh `35 pips` dengan *wick* panjang lalu **Body Close** kembali di dalam Dealing Range. Berdasarkan jebakan umum Gold, apa artinya?',
          options: [
            'Konfirmasi breakout tren naik yang sangat aman untuk langsung Buy',
            'Sinyal **Turtle Soup (Fake Breakout / Stop Hunt)** yang menandakan pembalikan kuat kembali menuju IRL, bukan kelanjutan tren',
            'Tanda pasar tutup dan tidak akan bergerak lagi',
            'Sinyal untuk memperbesar lot menjadi 10× lipat searah wick'
          ],
          answerIndex: 1,
          explanation: 'Pada XAUUSD, selalu perhatikan Body Close dan bukan sekadar wick. Penutupan body di dalam range setelah menyapu ERL 20–50 pips adalah karakteristik Turtle Soup yang memicu pembalikan arah.'
        }
      ]
    },

    // =========================================================================
    // BAB 11 — LIQUIDITY DALAM TRADING GOLD (XAUUSD)
    // =========================================================================
    {
      id: 'bsl-dan-ssl-liquidity',
      number: 11,
      levelId: 1,
      bookFormat: true,
      title: 'Liquidity dalam Trading Gold (XAUUSD)',
      subtitle: 'Panduan mendalam mekanisme counterparty institusional, BSL vs. SSL, empat bentuk Liquidity Pool (EQH/EQL, Trendline, Key Levels, Inducement), perbedaan Liquidity Sweep vs. Run, LRLR vs. HRLR, karakteristik khusus Gold, serta alur eksekusi 3 langkah.',
      readMinutes: 13,
      diagramId: 'bsl-ssl-pools',
      diagramAfterSection: 1,
      summary: 'Pahami esensi Liquidity sebagai bahan bakar pergerakan harga XAUUSD, mekanisme BSL vs. SSL, 4 bentuk Liquidity Pool, tabel pembeda Liquidity Sweep vs. Liquidity Run, konsep LRLR vs. HRLR, 3 karakteristik unik Gold, dan strategi praktis 3 langkah.',
      bookSections: [
        {
          number: '11.1',
          heading: 'Esensi Liquidity: Mengapa Institusi Membutuhkannya?',
          paragraphs: [
            'Dalam mekanisme pasar institusional (*Smart Money Concepts* / ICT), **Liquidity** adalah bahan bakar utama yang menggerakkan harga. Jika *Market Structure* adalah peta jalan dan *Dealing Range* adalah batas arenanya, maka **Liquidity** adalah tujuan akhir (*destination*) ke mana algoritma pasar akan membawa harga.',
            'Di pasar Gold (`XAUUSD`), memahami di mana *Liquidity* berada jauh lebih penting daripada menghafal pola *candlestick* atau indikator teknikal. Secara mekanis, setiap transaksi di pasar membutuhkan pihak lawan (*counterparty*):',
            '1. Jika *Smart Money* (bank sentral, *hedge fund*, *market maker*) ingin melakukan **Buy** dalam volume masif (ratusan hingga ribuan lot di `XAUUSD`), mereka membutuhkan tumpukan order **Sell** yang sama besarnya pada harga tersebut agar tidak terjadi *slippage* yang merugikan mereka.',
            '2. Sebaliknya, jika mereka ingin melakukan **Sell** dalam volume besar, mereka membutuhkan tumpukan order **Buy**.',
            'Di mana tumpukan order masif ini selalu berkumpul secara konsisten? **Di area *Stop Loss* dan *Breakout Pending Order* milik trader ritel.** Proses memicu *Stop Loss* ritel untuk mengisi order institusi inilah yang dikenal sebagai **Liquidity Grab**, **Liquidity Sweep**, atau **Stop Hunt**.'
          ],
          callout: {
            tone: 'warn',
            title: 'Prinsip Dasar Liquidity yang Wajib Dipegang',
            body: '"Jika Anda tidak tahu di mana letak *Liquidity* di chart, maka posisi *Stop Loss* Anda adalah *Liquidity* itu sendiri."'
          }
        },
        {
          number: '11.2',
          heading: 'Klasifikasi Utama: BSL vs. SSL',
          paragraphs: [
            'Secara garis besar, seluruh *Liquidity Pool* (kolam penampungan order) di pasar dibagi menjadi dua sisi utama, yakni **Buy-Side Liquidity (BSL)** di atas area puncak dan **Sell-Side Liquidity (SSL)** di bawah area lembah.'
          ],
          exampleBox: {
            title: 'Dua Sisi Utama Liquidity Pool: BSL vs. SSL',
            rows: [
              {
                label: 'A. Buy-Side Liquidity (BSL) — Lokasi',
                detail: 'Berada tepat di atas *Old Highs*, *Swing High*, area *Resistance*, atau *Equal Highs*.'
              },
              {
                label: 'A. Buy-Side Liquidity (BSL) — Isi Order',
                detail: '**(1) Stop Loss dari Short Sellers (Trader Sell):** Untuk menutup posisi *Sell*, sistem broker secara otomatis mengeksekusi **Buy Stop**. **(2) Breakout Buyers:** Trader ritel yang memasang **Buy Stop** di atas *resistance* dengan harapan harga akan *breakout* naik.'
              },
              {
                label: 'A. Buy-Side Liquidity (BSL) — Cara Institusi Memanfaatkannya',
                detail: 'Saat harga didorong naik menembus area BSL, jutaan order *Buy* ritel tereksekusi secara bersamaan. Institusi memanfaatkan gelombang *Buy* ini sebagai *counterparty* untuk memasukkan posisi **Sell** raksasa mereka, lalu menjatuhkan harga.'
              },
              {
                label: 'B. Sell-Side Liquidity (SSL) — Lokasi',
                detail: 'Berada tepat di bawah *Old Lows*, *Swing Low*, area *Support*, atau *Equal Lows*.'
              },
              {
                label: 'B. Sell-Side Liquidity (SSL) — Isi Order',
                detail: '**(1) Stop Loss dari Long Buyers (Trader Buy):** Untuk menutup posisi *Buy*, sistem broker mengeksekusi **Sell Stop**. **(2) Breakout Sellers:** Trader ritel yang memasang **Sell Stop** di bawah *support* karena mengira harga akan *breakdown*.'
              },
              {
                label: 'B. Sell-Side Liquidity (SSL) — Cara Institusi Memanfaatkannya',
                detail: 'Saat harga dijatuhkan menembus area SSL, gelombang order *Sell* ritel tereksekusi. Institusi menyerap seluruh order *Sell* tersebut untuk mengisi posisi **Buy** mereka dengan harga murah (*Discount*), lalu menerbangkan harga ke atas.'
              }
            ]
          }
        },
        {
          number: '11.3',
          heading: 'Bentuk-Bentuk Liquidity Pool di Chart Gold',
          paragraphs: [
            'Di chart `XAUUSD`, *Liquidity* tidak tersebar secara acak, melainkan terkonsentrasi pada pola-pola spesifik berikut:',
            '**1. Equal Highs (EQH) & Equal Lows (EQL):** Dalam analisis teknikal konvensional, ini disebut *Double Top/Bottom* atau *Triple Top/Bottom*. Bagi ritel, ini dianggap *Support/Resistance* yang sangat kuat. Bagi algoritma pasar, EQH dan EQL (termasuk *Relative Equal Highs/Lows* yang tingginya hampir sejajar) adalah **magnet Liquidity terbesar** karena sangat banyak *Stop Loss* yang diletakkan tepat beberapa pips di atas/bawahnya.',
            '**2. Trendline Liquidity:** Garis tren (*trendline*) yang disentuh `3` kali atau lebih menciptakan ilusi keamanan bagi trader ritel. Setiap pantulan di *trendline* membuat trader menggeser *Stop Loss* mereka tepat di bawah garis tersebut (untuk *uptrend*) atau di atasnya (untuk *downtrend*). Algoritma sering kali menyapu seluruh rangkaian *Stop Loss* sepanjang *trendline* ini dalam satu gerakan impulsif yang cepat.',
            '**3. Structural & Time-Based Liquidity (Key Levels):** Level-level berbasis waktu memiliki bobot *Liquidity* yang sangat tinggi karena dipantau oleh trader institusional di seluruh dunia:'
          ],
          exampleBox: {
            title: 'Level Kunci Structural & Time-Based Liquidity di Gold (XAUUSD)',
            rows: [
              {
                label: 'PWH / PWL',
                detail: '*Previous Week High / Low* — batas Liquidity mingguan utama.'
              },
              {
                label: 'PDH / PDL',
                detail: '*Previous Day High / Low* — batas Liquidity harian yang menjadi acuan utama pasar global.'
              },
              {
                label: 'Session Liquidity (Sangat Krusial di Gold)',
                detail: '*Asian Range High/Low*, *London Session High/Low*, dan *New York Session High/Low*.'
              }
            ]
          },
          paragraphsAfter: [
            '**4. Inducement (IDM):** *Inducement* adalah *Minor Liquidity* (biasanya berupa *internal swing high/low* atau *Order Block* pertama yang terlihat terlalu "sempurna") yang berada tepat di depan *Point of Interest* (POI) sebenarnya. Fungsinya adalah sebagai **umpan** untuk memancing trader masuk terlalu cepat (*early buyers/sellers*) agar *Stop Loss* mereka disapu terlebih dahulu sebelum harga benar-benar bereaksi di zona *Extreme POI*.'
          ]
        },
        {
          number: '11.4',
          heading: 'Perbedaan Krusial: Liquidity Sweep vs. Liquidity Run',
          paragraphs: [
            'Salah satu kesalahan terbesar saat trading Gold adalah gagal membedakan apakah penembusan *Liquidity* merupakan **jebakan pembalikan (*Sweep*)** atau **kelanjutan tren (*Run/Breakout*)**. Perhatikan empat indikator analisis berikut sebelum mengambil keputusan:'
          ],
          table: {
            caption: 'Perbandingan Liquidity Sweep / Raid (Reversal) vs. Liquidity Run / Expansion (Continuation)',
            headers: ['Indikator Analisis', 'Liquidity Sweep / Raid (Reversal)', 'Liquidity Run / Expansion (Continuation)'],
            rows: [
              [
                '**Struktur Candle (HTF)**',
                'Harga menembus level BSL/SSL hanya dengan *Wick*, lalu **Candle Body ditutup kembali di dalam range**.',
                'Harga menembus level BSL/SSL dengan **Candle Body yang besar dan solid** (*Displacement*) ditutup di luar range.'
              ],
              [
                '**Kecepatan & Reaksi**',
                'Terjadi penolakan (*rejection*) instan dan agresif setelah menyentuh level *Liquidity*.',
                'Harga terus melanjutkan dorongan atau melakukan *consolidation/retracement* kecil di luar level tanpa penolakan kuat.'
              ],
              [
                '**Struktur LTF (M5/M1)**',
                'Setelah *sweep*, segera terbentuk **Market Structure Shift (MSS)** ke arah berlawanan yang disertai FVG.',
                'Struktur LTF tetap searah dengan arah tembusan (*Break of Structure* / BOS berlanjut).'
              ],
              [
                '**Konteks Dealing Range**',
                'Sering terjadi saat harga berada di ujung ekstrem (*Premium* untuk BSL, *Discount* untuk SSL) atau setelah mencapai target HTF.',
                'Sering terjadi saat harga baru saja memitigasi IRL (FVG/OB) di zona yang tepat dan sedang menuju target ERL yang lebih jauh.'
              ]
            ]
          }
        },
        {
          number: '11.5',
          heading: 'Konsep Lanjutan: LRLR vs. HRLR',
          paragraphs: [
            'Dalam menentukan target *Liquidity* (*Draw on Liquidity* / DOL), Anda perlu memahami tingkat kesulitan harga untuk mencapai target tersebut. Jalur menuju target dibagi menjadi dua kondisi kontras: **Low Resistance Liquidity Run (LRLR)** dan **High Resistance Liquidity Run (HRLR)**.'
          ],
          exampleBox: {
            title: 'Perbandingan LRLR vs. HRLR dalam Penentuan Target Gold',
            rows: [
              {
                label: 'A. Low Resistance Liquidity Run (LRLR) — Definisi',
                detail: 'Kondisi di mana pergerakan harga menuju target *Liquidity* sangat bersih, cepat, dan minim hambatan (*resistance*).'
              },
              {
                label: 'A. Low Resistance Liquidity Run (LRLR) — Karakteristik',
                detail: 'Terjadi ketika harga bergerak searah dengan tren utama HTF dan baru saja menyapu *Liquidity* di sisi berlawanan, lalu meninggalkan rangkaian *swing high/low* yang rapi atau *Equal Highs/Lows*.'
              },
              {
                label: 'A. Low Resistance Liquidity Run (LRLR) — Aplikasi di Gold',
                detail: 'Ini adalah kondisi **terbaik** untuk melakukan *entry*. Harga `XAUUSD` akan melesat cepat menuju target tanpa banyak *pullback* yang menguji mental.'
              },
              {
                label: 'B. High Resistance Liquidity Run (HRLR) — Definisi',
                detail: 'Kondisi di mana jalur menuju target *Liquidity* dipenuhi oleh banyak hambatan (seperti *Order Block* lama, *Swing Points* yang acak, atau berlawanan dengan tren HTF).'
              },
              {
                label: 'B. High Resistance Liquidity Run (HRLR) — Karakteristik',
                detail: 'Harga bergerak lambat, tersendat-sendat (*choppy*), dan penuh dengan *Wick* atas-bawah.'
              },
              {
                label: 'B. High Resistance Liquidity Run (HRLR) — Aplikasi di Gold',
                detail: 'Sebaiknya hindari trading atau gunakan target profit yang lebih konservatif saat kondisi pasar berada dalam fase HRLR.'
              }
            ]
          }
        },
        {
          number: '11.6',
          heading: 'Karakteristik Khusus Liquidity di Pasar Gold (XAUUSD)',
          paragraphs: [
            'Gold memiliki "kepribadian" unik dalam memburu *Liquidity* dibandingkan pasangan mata uang mayor seperti `EURUSD`:',
            '**1. The Asian Range Sweep (Judas Swing):** Pada sesi Asia (`20:00–00:00 NY`, yaitu `08:00–12:00 WITA` / `07:00–11:00 WIB` saat EDT atau `09:00–13:00 WITA` / `08:00–12:00 WIB` saat EST), Gold sering membentuk konsolidasi (*Asian Range*) yang membangun BSL di atas dan SSL di bawah. Saat memasuki pembukaan **London Killzone** (`02:00–05:00 NY`: `14:00–17:00 WITA` / `13:00–16:00 WIB` EDT; `15:00–18:00 WITA` / `14:00–17:00 WIB` EST) atau **New York Killzone** (`07:00–11:00 NY`: `19:00–23:00 WITA` / `18:00–22:00 WIB` EDT; `20:00–00:00 WITA` / `19:00–23:00 WIB` EST), Gold sangat sering melakukan gerakan palsu (*Judas Swing*) untuk menyapu salah satu sisi *Asian Range* terlebih dahulu sebelum bergerak ke arah tren harian yang sebenarnya.',
            '**2. Psychological Round Numbers:** Level angka bulat pada `XAUUSD` (seperti `2600.00`, `2650.00`, `2700.00`, atau kelipatan `10` dan `20` seperti `2620.00`) selalu menjadi tempat berkumpulnya *Institutional Liquidity* dan *Stop Loss* ritel. Gold sering menembus angka bulat ini sekitar `15–40 pips` (`$1.5–$4.0` poin) untuk mengambil *Liquidity* sebelum berbalik arah.',
            '**3. Aggressive Wick Engineering:** Karena volatilitasnya, Gold sering melakukan *Stop Hunt* yang lebih dalam dibandingkan Forex. Meletakkan *Stop Loss* persis di ujung *wick* (hanya berjarak `2–5 pips`) pada `XAUUSD` sangat berisiko terkena *sweep* tipis sebelum harga bergerak sesuai prediksi.'
          ]
        },
        {
          number: '11.7',
          heading: 'Strategi Praktis: Mengubah Liquidity Menjadi Setup Trading',
          paragraphs: [
            'Agar tidak menjadi korban *Liquidity*, gunakan alur kerja berbasis **3 Langkah** ini setiap kali menganalisis `XAUUSD`:',
            '**1. Tentukan Draw on Liquidity (DOL):** Lihat *timeframe* `H4` atau `H1`. Tanyakan: *Di mana Liquidity Pool besar terdekat yang belum disentuh (`EQH`, `EQL`, `PDH`, `PDL`, atau `Session High/Low`)?* Itulah target (*Take Profit*) Anda.',
            '**2. Tunggu Liquidity Sweep / Inducement Terjadi:** Jangan masuk pasar sebelum ada pihak yang dirugikan (*Stop Loss* tersapu). Tunggu harga menyapu SSL (jika bias *Bullish*) atau menyapu BSL (jika bias *Bearish*), atau minimal tunggu *Inducement* di depan POI Anda diambil.',
            '**3. Eksekusi Setelah Konfirmasi Displacement:** Setelah *Liquidity* tersapu, turun ke *timeframe* eksekusi (`M5`/`M1`). Pastikan ada *Displacement* kuat dan *Market Structure Shift* (MSS) yang meninggalkan FVG. Masuk saat harga melakukan *retracement* ke FVG tersebut, dengan target menuju DOL yang sudah Anda petakan di Langkah 1.'
          ],
          callout: {
            tone: 'tip',
            title: 'Ringkasan Alur Kerja 3 Langkah (XAUUSD)',
            body: '1. Petakan **Draw on Liquidity (DOL)** di `H4`/`H1` (`EQH`, `EQL`, `PDH`, `PDL`, atau `Session High/Low`) sebagai target *Take Profit*.\n2. Tunggu **Liquidity Sweep** (SSL untuk *Bullish* / BSL untuk *Bearish*) atau minimal **Inducement (IDM)** di depan POI diambil terlebih dahulu.\n3. Turun ke `M5`/`M1`, konfirmasi **Displacement + MSS** yang meninggalkan **FVG**, lalu entry saat *retracement* ke FVG menuju DOL.'
          }
        }
      ],
      keyTakeaways: [
        '**Liquidity adalah bahan bakar pasar:** Smart Money membutuhkan tumpukan *Stop Loss* & *Breakout Pending Order* ritel sebagai *counterparty* — di atas puncak ada **BSL** (untuk mengisi **Sell** institusi), dan di bawah lembah ada **SSL** (untuk mengisi **Buy** institusi).',
        'Empat bentuk *Liquidity Pool* utama di `XAUUSD`: **EQH/EQL**, **Trendline Liquidity** (≥3 sentuhan), **Key Levels berbasis waktu** (`PWH/PWL`, `PDH/PDL`, `Asian/London/NY Session High/Low`), dan **Inducement (IDM)** sebagai umpan sebelum *Extreme POI*.',
        'Bedakan **Liquidity Sweep** (*wick* tembus, *body close* di dalam range, *rejection* agresif + `MSS` LTF) dari **Liquidity Run** (*body close* solid di luar range + *Displacement* + `BOS` berlanjut); utamakan kondisi **LRLR** (jalur bersih searah HTF) dan hindari fase **HRLR** yang *choppy*.',
        'Hormati 3 karakter khas Gold (**Asian Range Sweep / Judas Swing**, **Psychological Round Numbers** tembus `15–40 pips`, dan **Aggressive Wick Engineering**), lalu jalankan alur **3 Langkah**: Tentukan DOL (`H4`/`H1`) → Tunggu Sweep/Inducement → Eksekusi *retracement* FVG setelah `Displacement + MSS` (`M5`/`M1`).'
      ],
      bridgeNext: 'Setelah memahami seluruh peta Liquidity Gold — dari BSL/SSL, EQH/EQL, Trendline, Inducement, hingga LRLR vs. HRLR — **Bab 12** membedah lebih dalam praktik membedakan *Liquidity Sweep (Purge & Revert)* dari *Liquidity Run (Expansion)* di berbagai skenario sesi harian XAUUSD.',
      conceptBlocks: [
        {
          heading: 'Liquidity dalam Trading Gold (XAUUSD)',
          paragraphs: [
            'Liquidity adalah tujuan akhir (destination) pergerakan algoritma pasar. Smart Money memicu Stop Loss dan breakout pending order ritel di area BSL (di atas Old Highs/EQH) untuk mengisi posisi Sell, serta SSL (di bawah Old Lows/EQL) untuk mengisi posisi Buy.',
            'Kenali 4 bentuk Liquidity Pool (EQH/EQL, Trendline Liquidity, Key Levels PWH/PWL/PDH/PDL/Session, dan Inducement), bedakan Sweep vs. Run serta LRLR vs. HRLR, dan terapkan alur 3 langkah: Tentukan DOL -> Tunggu Sweep/IDM -> Eksekusi FVG setelah Displacement + MSS.'
          ]
        }
      ],
      mappingSteps: [
        'Tentukan Draw on Liquidity (DOL) di timeframe H4/H1: cari Liquidity Pool besar terdekat yang belum disentuh (EQH, EQL, PDH, PDL, atau Session High/Low) sebagai target Take Profit.',
        'Tunggu Liquidity Sweep (SSL untuk bias Bullish, BSL untuk bias Bearish) atau minimal Inducement (IDM) di depan Extreme POI tersapu terlebih dahulu, lalu evaluasi apakah jalurnya LRLR (bersih) atau HRLR (choppy).',
        'Turun ke M5/M1 setelah sweep, tunggu konfirmasi Displacement kuat + Market Structure Shift (MSS) yang meninggalkan FVG, lalu masuk saat retracement ke FVG menuju DOL.'
      ],
      decisionTree: [
        {
          condition: 'Harga XAUUSD menembus BSL di atas PDH/EQH hanya dengan wick lalu Candle Body HTF ditutup kembali di dalam range, disusul MSS + FVG turun di M5.',
          action: 'Ini adalah **Liquidity Sweep / Raid (Reversal)** — hindari mengejar breakout; tunggu retracement ke FVG M5 untuk peluang SELL menuju target SSL / DOL di bawah.'
        },
        {
          condition: 'Jalur menuju target Liquidity dipenuhi Order Block lama, swing acak, dan berlawanan arah tren HTF (HRLR) sehingga harga bergerak choppy penuh *Wick*.',
          action: 'Hindari memaksakan entry atau turunkan target profit secara konservatif; fokuskan modal hanya pada kondisi **LRLR** yang bersih searah tren HTF.'
        }
      ],
      failedCase: {
        context: 'Trader masuk BUY terlalu cepat di Order Block pertama (Inducement) dekat angka bulat 2650.00 dan memasang Stop Loss sangat tipis (3 pips) tepat di ujung wick.',
        whyFailed: 'Gold memiliki karakter Aggressive Wick Engineering dan sering menembus Psychological Round Numbers 15–40 pips ($1.5–$4.0) untuk menyapu Inducement dan SL tipis sebelum benar-benar bereaksi di Extreme POI.'
      },
      validRules: [
        'Selalu petakan Draw on Liquidity (DOL) di H4/H1 sebelum turun ke M5/M1 untuk mencari eksekusi.',
        'Tunggu Liquidity Sweep (SSL/BSL) atau Inducement (IDM) diambil terlebih dahulu, lalu pastikan ada Displacement + MSS + FVG di M5/M1 sebelum entry.'
      ],
      invalidRules: [
        'Memasang Stop Loss terlalu tipis (2–5 pips) tepat di ujung wick atau di balik EQH/EQL dan trendline 3 sentuhan pada XAUUSD.',
        'Memaksakan entry di fase High Resistance Liquidity Run (HRLR) yang choppy dan melawan tren utama HTF.'
      ],
      xauScenario: {
        context: 'Sesi Asia (20:00–00:00 NY: 08:00–12:00 WITA / 07:00–11:00 WIB EDT; 09:00–13:00 WITA / 08:00–12:00 WIB EST) membentuk konsolidasi dengan BSL di atas Asian High dan SSL di bawah Asian Low dekat angka bulat 2650.00. Saat London Killzone (02:00–05:00 NY: 14:00–17:00 WITA / 13:00–16:00 WIB EDT; 15:00–18:00 WITA / 14:00–17:00 WIB EST), Gold menyapu SSL 25 pips di bawah 2650.00 lalu menutup body kembali di dalam range.',
        steps: [
          'Identifikasi sweep SSL (Judas Swing) di bawah Asian Low + Psychological Round Number 2650.00, dengan jalur naik bersih (LRLR) menuju EQH/PDH di atas.',
          'Turun ke M5/M1, konfirmasi Displacement naik + MSS yang meninggalkan Bullish FVG, lalu masuk BUY saat retracement ke FVG dengan target DOL di Asian High / PDH.'
        ]
      },
      goldenRules: [
        'Jika Anda tidak tahu di mana letak Liquidity di chart, maka posisi Stop Loss Anda adalah Liquidity itu sendiri — selalu tunggu Sweep/Inducement dan konfirmasi Displacement + MSS sebelum masuk pasar.'
      ],
      practiceCta: {
        label: 'Amati PDH/PDL & Asia High/Low di Chart Gold',
        description: 'Lihat garis PWH/PWL, PDH/PDL, dan Asia Range yang terpetakan otomatis pada Cockpit Mapping.',
        href: '../mapping/index.html'
      },
      quiz: [
        {
          question: 'Secara mekanis (*counterparty*), mengapa institusi mendorong harga naik menembus **Buy-Side Liquidity (BSL)** di atas *Old Highs* atau *Equal Highs* sebelum menjatuhkan harga?',
          options: [
            'Untuk membantu trader ritel meraih profit breakout lebih cepat',
            'Untuk memicu gelombang **Buy Stop** (dari Stop Loss *short sellers* dan *breakout buyers*) sebagai *counterparty* guna mengisi posisi **Sell** raksasa institusi tanpa *slippage* merugikan',
            'Karena institusi hanya boleh bertransaksi di atas garis moving average',
            'Karena SSL tidak pernah ada di pasar Gold (XAUUSD)'
          ],
          answerIndex: 1,
          explanation: 'Saat harga menembus BSL, jutaan order Buy Stop ritel tereksekusi bersamaan. Institusi memanfaatkan gelombang Buy tersebut sebagai pihak lawan (counterparty) untuk mengisi order Sell raksasa mereka lalu menjatuhkan harga.'
        },
        {
          question: 'Dalam bentuk *Liquidity Pool* di chart Gold, apa fungsi utama dari **Inducement (IDM)** yang muncul tepat di depan *Extreme POI*?',
          options: [
            'Sebagai tanda bahwa tren HTF sudah berakhir permanen',
            'Sebagai **umpan** (*minor liquidity*) untuk memancing *early buyers/sellers* masuk terlalu cepat agar *Stop Loss* mereka disapu terlebih dahulu sebelum harga benar-benar bereaksi di *Extreme POI*',
            'Sebagai indikator untuk menutup seluruh akun trading',
            'Sebagai pengganti level PWH dan PWL mingguan'
          ],
          answerIndex: 1,
          explanation: 'Inducement (IDM) adalah minor liquidity atau Order Block pertama yang terlihat terlalu sempurna di depan Extreme POI untuk memancing trader masuk prematur sebelum SL mereka disapu.'
        },
        {
          question: 'Apa perbedaan utama antara **Liquidity Sweep (Reversal)** dan **Liquidity Run (Continuation)** pada struktur candle HTF serta struktur LTF (`M5`/`M1`)?',
          options: [
            'Keduanya selalu ditutup dengan candle doji tanpa perubahan struktur',
            'Sweep hanya menembus dengan *wick* lalu **body close di dalam range** disusul **MSS + FVG** berlawanan di LTF; sedangkan Run menembus dengan **body solid (*Displacement*) di luar range** dan struktur LTF melanjutkan **BOS** searah',
            'Sweep selalu terjadi saat berita NFP saja, sedangkan Run hanya saat sesi Asia',
            'Run selalu berbalik arah tajam, sedangkan Sweep selalu melanjutkan tren'
          ],
          answerIndex: 1,
          explanation: 'Liquidity Sweep ditandai penembusan wick + body close kembali di dalam range dan MSS berlawanan di LTF, sedangkan Liquidity Run ditandai body solid (Displacement) di luar range dengan BOS searah berlanjut.'
        },
        {
          question: 'Mengapa kondisi **LRLR (Low Resistance Liquidity Run)** lebih diutamakan daripada **HRLR**, dan berapa jauh Gold biasanya menembus **Psychological Round Numbers** (seperti `2650.00`) untuk mengambil *Liquidity*?',
          options: [
            'LRLR bergerak sangat lambat dan choppy; Gold tidak pernah menembus angka bulat lebih dari 1 pip',
            'LRLR memberi jalur bersih dan cepat searah tren HTF menuju target (sementara HRLR penuh hambatan/*choppy*); Gold sering menembus angka bulat sekitar **`15–40 pips` (`$1.5–$4.0` poin)** untuk menyapu *Liquidity* sebelum berbalik arah',
            'HRLR adalah kondisi terbaik untuk entry agresif dengan SL 2 pips di ujung wick',
            'LRLR hanya berlaku pada pasangan EURUSD dan tidak berlaku pada XAUUSD'
          ],
          answerIndex: 1,
          explanation: 'LRLR adalah kondisi terbaik untuk entry karena minim hambatan searah HTF, sedangkan HRLR choppy dan sebaiknya dihindari. Pada XAUUSD, angka bulat psikologis sering ditembus 15–40 pips ($1.5–$4.0) sebelum berbalik.'
        }
      ]
    },

    // =========================================================================
    // BAB 12 — LIQUIDITY SWEEP VS. LIQUIDITY RUN DALAM TRADING GOLD (XAUUSD)
    // =========================================================================
    {
      id: 'inducement-idm-umpan-ritel',
      number: 12,
      levelId: 1,
      bookFormat: true,
      title: 'Liquidity Sweep vs. Liquidity Run dalam Trading Gold (XAUUSD)',
      subtitle: 'Panduan mendalam membedakan niat institusional (Sweep vs. Run), karakter teknis keduanya (Wick/IFVG vs. Solid Body/FVG Respect), matriks perbandingan 6 parameter, 4 faktor prediktif (DOL, SMT Divergence, Killzones, Tipe Pool), jebakan Delayed Sweep Gold, dan SOP eksekusi lengkap.',
      readMinutes: 14,
      diagramId: 'inducement-trap',
      diagramAfterSection: 1,
      summary: 'Kuasai cara membedakan Liquidity Sweep (jebakan pembalikan) dari Liquidity Run (ekspansi tren) pada XAUUSD lewat struktur HTF/LTF, matriks 6 parameter, 4 faktor prediktif (HTF Market Context, SMT Divergence, Killzones, Tipe Pool), jebakan Delayed Sweep, serta Playbook SOP Skenario A & B.',
      bookSections: [
        {
          number: '12.1',
          heading: 'Perbedaan Esensial: Niat Algoritma (Institutional Intent)',
          shortTitle: 'Niat Algoritma (Sweep vs Run)',
          paragraphs: [
            'Salah satu keterampilan tersulit sekaligus paling menguntungkan dalam metodologi *Smart Money Concepts* (SMC) dan *Inner Circle Trader* (ICT) adalah kemampuan membedakan apakah penembusan sebuah level *High* atau *Low* merupakan **Liquidity Sweep** (jebakan pembalikan) atau **Liquidity Run** (dorongan kelanjutan tren).',
            'Di pasar Gold (`XAUUSD`) yang penuh dengan volatilitas tajam, salah membaca kedua fenomena ini akan berakibat fatal: Anda bisa melakukan *Counter-Trend* tepat di tengah **Liquidity Run** yang kuat, atau justru terkena *FOMO Breakout* tepat di puncak **Liquidity Sweep**.',
            'Secara visual di *chart*, baik *Liquidity Sweep* maupun *Liquidity Run* diawali dengan kejadian yang sama: **harga menembus level BSL (*Buy-Side Liquidity*) atau SSL (*Sell-Side Liquidity*)**. Namun, tujuan institusi (*Institutional Intent*) di balik keduanya bertolak belakang:'
          ],
          exampleBox: {
            title: 'Dua Tujuan Institusional yang Bertolak Belakang',
            rows: [
              {
                label: 'Liquidity Sweep (Raid / Purge / Turtle Soup)',
                detail: 'Harga sengaja didorong melewati level *Liquidity* semata-mata untuk memicu *Stop Loss* dan *Breakout Order* ritel guna mendapatkan *counterparty* (bahan bakar), lalu **segera membalikkan arah harga** secara agresif.'
              },
              {
                label: 'Liquidity Run (Expansion / Run on Stops)',
                detail: 'Harga menembus level *Liquidity* dengan kekuatan penuh untuk **melanjutkan ekspansi tren** menuju target *Draw on Liquidity* (DOL) yang jauh lebih besar di *High Timeframe* (HTF). Level yang ditembus bukanlah titik balik, melainkan sekadar "batu loncatan" (*stepping stone*).'
              }
            ]
          }
        },
        {
          number: '12.2',
          heading: 'Detail Teknis: Liquidity Sweep',
          shortTitle: 'Struktur Liquidity Sweep',
          paragraphs: [
            '**Liquidity Sweep** terjadi ketika institusi menganggap harga sudah terlalu mahal (*Premium*) atau terlalu murah (*Discount*), atau ketika harga telah menyentuh *Point of Interest* (POI) HTF. Berikut **4 karakteristik teknis** yang menandainya:',
            '**1. Wick Rejection & Body Close di Dalam Range (HTF):** Pada *timeframe* acuan (`H1`/`H4`), *candle* menembus level BSL/SSL hanya dengan *Wick*, sementara **Body Close** ditutup kembali di dalam batas *range* sebelumnya.',
            '**2. Immediate Displacement ke Arah Berlawanan:** Setelah menyentuh area *Liquidity*, harga tidak berlama-lama di luar level tersebut. Muncul dorongan kuat (*energetic displacement*) ke arah sebaliknya yang meninggalkan *Fair Value Gap* (FVG).',
            '**3. Market Structure Shift (MSS) di LTF:** Jika Anda turun ke *Low Timeframe* (`M5` atau `M1`), struktur tren kecil yang sebelumnya mendorong harga ke atas akan langsung dipatahkan (**MSS** / *CHoCH*) disertai FVG.',
            '**4. Disrespect terhadap PDA Searah (Terbentuknya IFVG):** Jika harga naik menyapu BSL, lalu turun dengan kuat dan menembus *Bullish FVG* terakhir yang terbentuk saat kenaikan tersebut (mengubahnya menjadi *Bearish Inverse FVG* / **IFVG**), itu adalah konfirmasi valid bahwa penembusan tadi adalah **Sweep**.'
          ]
        },
        {
          number: '12.3',
          heading: 'Detail Teknis: Liquidity Run',
          shortTitle: 'Struktur Liquidity Run',
          paragraphs: [
            '**Liquidity Run** terjadi ketika *Institutional Order Flow* sedang sangat dominan ke satu arah—biasanya setelah harga memitigasi *Internal Range Liquidity* (IRL) di zona yang valid dan sedang mengejar *External Range Liquidity* (ERL) yang lebih jauh. Berikut **4 karakteristik teknis** yang menandainya:',
            '**1. Solid Body Close di Luar Level (Displacement Breakout):** Pada *timeframe* acuan, *candle* menembus level BSL/SSL dengan **Body Close yang besar, solid, dan penuh** di luar level tersebut, dengan *rejection Wick* yang sangat kecil.',
            '**2. Pembentukan FVG Tepat di Area Penembusan:** Saat menembus BSL/SSL, harga meninggalkan *Fair Value Gap* (`BISI` untuk *Bullish*, `SIBI` untuk *Bearish*) tepat melintasi level *Liquidity* yang baru ditembus. Ini menandakan ketidakseimbangan order yang ekstrem.',
            '**3. Respect terhadap PDA Searah:** Ketika harga melakukan *retracement* kecil kembali ke area *Liquidity* yang baru ditembus, harga justru **memantul (respect)** dari FVG atau *Breaker Block* searah, lalu kembali melesat melanjutkan tren.',
            '**4. Struktur LTF Tetap Searah:** Di *timeframe* `M5`/`M1`, tidak ada *MSS* ke arah berlawanan. Yang terjadi hanyalah konsolidasi singkat (*re-accumulation* / *re-distribution*) diikuti *Break of Structure* (BOS) lanjutan.'
          ]
        },
        {
          number: '12.4',
          heading: 'Matriks Perbandingan: Liquidity Sweep vs. Liquidity Run',
          shortTitle: 'Matriks Perbandingan',
          paragraphs: [
            'Gunakan tabel ini sebagai *checklist* cepat saat mengamati reaksi harga `XAUUSD` di level *Key Liquidity* (`PDH`/`PDL`, *Session High/Low*, atau `EQH`/`EQL`):'
          ],
          table: {
            caption: 'Matriks 6 Parameter: Liquidity Sweep (Reversal) vs. Liquidity Run (Continuation)',
            headers: ['Parameter Analisis', 'Liquidity Sweep (Reversal)', 'Liquidity Run (Continuation)'],
            rows: [
              [
                '**HTF Candle Close**',
                'Menembus dengan *wick*, **Body Close di dalam range**.',
                '**Body Close solid di luar range** dengan *Displacement*.'
              ],
              [
                '**Reaksi Terhadap FVG Terakhir**',
                '**Disrespect** (FVG searah ditembus balik menjadi **IFVG**).',
                '**Respect** (Harga *retest* ke FVG searah lalu memantul lanjut).'
              ],
              [
                '**Struktur LTF (M5/M1)**',
                'Terjadi **MSS** (patah struktur) ke arah berlawanan.',
                'Terjadi **BOS** lanjutan searah dengan penembusan.'
              ],
              [
                '**HTF Market Context**',
                'Harga baru saja menyentuh HTF POI (OB/FVG) atau target DOL utama sudah tercapai.',
                'Harga baru saja meninggalkan HTF POI dan masih dalam perjalanan menuju target DOL yang lebih jauh.'
              ],
              [
                '**Posisi di Dealing Range**',
                'Umumnya terjadi di ujung ekstrem (*Premium* untuk BSL, *Discount* untuk SSL).',
                'Umumnya terjadi pada *Internal High/Low* atau saat menembus *Equilibrium* (`50%`) menuju ERL utama.'
              ],
              [
                '**Tipe Pergerakan**',
                '*Turtle Soup* / *Stop Hunt* / *Judas Swing*.',
                '*Low Resistance Liquidity Run* (LRLR) / *Expansion*.'
              ]
            ]
          }
        },
        {
          number: '12.5',
          heading: 'Empat Faktor Penentu (Cara Memprediksi Sebelum Terjadi)',
          shortTitle: '4 Faktor Prediktif',
          paragraphs: [
            'Trader profesional tidak sekadar menunggu *candle* selesai terbentuk, melainkan sudah memiliki probabilitas tinggi sejak awal mengenai apakah sebuah level akan di-**Sweep** atau di-**Run**. Berikut **4 kuncinya**:',
            '**1. HTF Market Context & Draw on Liquidity (DOL):** Selalu tanyakan: *"Ke mana arah tujuan besar (Daily/H4) saat ini?"* Jika bias Daily adalah **Bullish** dengan target *Previous Week High* (`PWH`), dan harga `H1` baru saja memantul dari *Discount FVG*, maka seluruh *Minor Swing High* atau *Asian High* di tengah jalan memiliki probabilitas tinggi untuk mengalami **Liquidity Run** (ditembus lurus ke atas). Sebaliknya, jika harga sudah mencapai target besar (misalnya `PWH`), maka penembusan di atas `PWH` memiliki probabilitas jauh lebih tinggi untuk menjadi **Liquidity Sweep** (awal koreksi atau pembalikan).',
            '**2. SMT Divergence (Sangat Akurat di Gold):** *Smart Money Technique* (`SMT`) *Divergence* adalah perbandingan korelasi antara **Gold (`XAUUSD`)** dengan **Silver (`XAGUSD`)** atau korelasi terbalik dengan **DXY (*US Dollar Index*)**. **Sinyal Kuat Liquidity Sweep:** Jika `XAUUSD` naik menembus BSL (*Higher High*), tetapi pada waktu yang sama `XAGUSD` **gagal** menembus BSL-nya (*Lower High*), ini adalah indikasi institusional sangat kuat bahwa kenaikan Gold hanyalah **Liquidity Sweep**, bukan *Liquidity Run*. **Sinyal Kuat Liquidity Run:** Jika `XAUUSD` dan `XAGUSD` sama-sama menembus BSL secara serempak dengan *Displacement* kuat (dan `DXY` serempak menembus SSL ke bawah), maka itu adalah **Liquidity Run** yang valid.',
            '**3. Time & Price (Killzones):** Di pasar Gold, **waktu** menentukan validitas penembusan. Penembusan *Asian High/Low* tepat pada jam pembukaan **London Open** (`15:00–16:00 WITA` / `14:00–15:00 WIB`) atau **New York Open** (`20:00–21:30 WITA` / `19:00–20:30 WIB`) sangat sering berupa **Liquidity Sweep** (*Judas Swing*) untuk menjebak trader sebelum pergerakan tren harian dimulai. Sebaliknya, penembusan yang terjadi setelah *Judas Swing* selesai (misalnya pukul `22:00–23:30 WITA` / `21:00–22:30 WIB` saat *NY AM Expansion*) umumnya berupa **Liquidity Run** yang sangat cepat.',
            '**4. Tipe Liquidity Pool yang Ditembus:** **Inducement (IDM) di depan POI** hampir selalu berakhir sebagai **Liquidity Sweep**, karena fungsinya memang sekadar membersihkan *early traders* sebelum harga menyentuh *Extreme Order Block* / FVG. Sementara **Trendline Liquidity / Equal Highs searah tren HTF** cenderung mengalami **Liquidity Run** (`LRLR`) yang eksplosif begitu *order* mulai terpicu.'
          ]
        },
        {
          number: '12.6',
          heading: 'Jebakan Khusus di Gold (XAUUSD): The "Delayed Sweep"',
          shortTitle: 'Jebakan Delayed Sweep',
          paragraphs: [
            'Berbeda dengan pasangan mata uang Forex yang sering langsung memantul dalam satu *candle*, Gold memiliki sifat agresif yang sering memunculkan **Delayed Sweep** (*Sweep* bertahap / *multi-candle*):',
            '**1. Candle Pertama (Pancingan):** Pada *timeframe* `M15`, Gold menembus BSL dan menutup *Body* tipis di atas level tersebut. Trader ritel mengira ini adalah **Liquidity Run** lalu langsung masuk *Buy*.',
            '**2. Candle Berikutnya (Reversal Tajam):** Tepat pada *candle* `M15` berikutnya, Gold langsung mencetak *Bearish Engulfing* besar yang menutup kembali jauh di bawah level BSL tersebut.'
          ],
          callout: {
            tone: 'warn',
            title: 'Cara Menghindari Jebakan "Delayed Sweep" di Gold (XAUUSD)',
            body: '1. Jangan mengonfirmasi *Liquidity Run* hanya dari *Body Close* tipis di `M5`/`M15`. Cek **HTF Body Close (`H1`/`H4`)** — sering kali dua *candle* `M15` yang menipu tersebut hanyalah satu *Wick* panjang pada *candle* `H1`.\n2. Gunakan aturan **FVG Respect vs. IFVG**: selama harga tidak memantul dari *Bullish FVG* yang baru terbentuk di atas level BSL, jangan pernah berasumsi bahwa itu adalah *Liquidity Run* yang aman untuk di-entry.'
          }
        },
        {
          number: '12.7',
          heading: 'Playbook Eksekusi (SOP Trading)',
          shortTitle: 'Playbook SOP Eksekusi',
          paragraphs: [
            'Gunakan dua SOP eksekusi terpisah berikut agar Anda merespons **Liquidity Sweep** dan **Liquidity Run** secara disiplin pada `XAUUSD`:',
            '**Skenario A — Cara Trading Liquidity Sweep (Reversal Setup):**',
            '1. Identifikasi level *Key Liquidity* (`PDH`/`PDL`, *Session High/Low*, atau HTF POI). 2. Tunggu harga menembus level tersebut (sebaiknya disertai *SMT Divergence* dengan `XAGUSD`). 3. Turun ke `M5`/`M1`, lalu tunggu **Displacement** balik ke dalam *range* yang membentuk **MSS** atau **IFVG**. 4. **Entry:** Letakkan *Limit Order* pada FVG / IFVG yang baru terbentuk di zona *Premium* (untuk *Sell*) atau *Discount* (untuk *Buy*). 5. **Stop Loss:** Di atas/bawah titik ekstrem *wick* hasil *Sweep* (beri jarak ekstra `5–10 pips` khusus untuk *spread* & volatilitas Gold). 6. **Take Profit:** Targetkan *Opposing Liquidity* (IRL terdekat atau ERL di sisi seberang) dengan minimal Risk-to-Reward `1:2` atau `1:3`.'
          ],
          exampleBox: {
            title: 'Skenario B — Cara Trading Liquidity Run (Continuation Setup)',
            rows: [
              {
                label: '1. Validasi HTF Market Context',
                detail: 'Pastikan HTF Market Context jelas searah dan target **DOL** utama masih jauh.'
              },
              {
                label: '2. Tunggu Displacement Breakout',
                detail: 'Tunggu harga menembus level *Liquidity* dengan **Candle Body solid** dan meninggalkan **FVG** (*Displacement*).'
              },
              {
                label: '3. Anti-FOMO & Tunggu Retracement',
                detail: '**Jangan FOMO Entry di ujung candle!** Tunggu harga melakukan *retracement* ringan kembali ke FVG yang melintasi area *breakout* (atau ke *Breaker Block* di area tersebut).'
              },
              {
                label: '4. Konfirmasi Respect di M1/M5',
                detail: 'Pastikan di `M1`/`M5` harga menunjukkan reaksi penolakan (**respect**) di dalam FVG tersebut tanpa menembusnya.'
              },
              {
                label: '5. Entry, Stop Loss & Target ERL',
                detail: 'Masuk searah tren dengan **Stop Loss** di balik struktur *swing* LTF/FVG, dan targetkan level **Next External Liquidity (ERL)** berikutnya.'
              }
            ]
          },
          callout: {
            tone: 'info',
            title: 'Penutup Bagian II & Persiapan ke Bagian III',
            body: 'Seluruh fondasi **Bagian II (Bab 07–12)** kini telah lengkap: struktur pasar murni, analisis Top-Down, BOS Valid vs. Sweep, Dealing Range `IRL ↔ ERL`, Liquidity Gold, hingga membedah **Liquidity Sweep vs. Liquidity Run**. Di **Bagian III (Bab 13–17)**, kita lanjut mendalami **Draw on Liquidity (DOL)**, **Daily Bias**, serta **Killzones & Macro**.'
          }
        }
      ],
      keyTakeaways: [
        '**Niat institusional bertolak belakang:** *Liquidity Sweep* (*Raid/Purge/Turtle Soup*) menembus BSL/SSL sekadar mencari *counterparty* lalu berbalik agresif; *Liquidity Run* (*Expansion*) menembus level sebagai batu loncatan menuju target DOL HTF yang lebih jauh.',
        '**Pembeda utama:** *Sweep* = *wick* tembus + *Body Close* HTF di dalam range + **IFVG** (*Disrespect* FVG searah) + **MSS** LTF; *Run* = *Body Close* solid di luar level + FVG melintasi area *breakout* + **Respect** FVG/Breaker + **BOS** LTF berlanjut.',
        '**4 Faktor Prediktif sebelum terjadi:** *HTF Market Context & DOL*, **SMT Divergence** (`XAUUSD` vs. `XAGUSD`/`DXY`), **Time & Price (Killzones)** (`15:00–16:00` & `20:00–21:30 WITA` / `14:00–15:00` & `19:00–20:30 WIB` rawan *Judas Swing*; `22:00–23:30 WITA` / `21:00–22:30 WIB` sering *Liquidity Run*), dan **Tipe Liquidity Pool** (`IDM` = *Sweep*, `Trendline/EQH` searah HTF = *Run*).',
        '**Waspadai Delayed Sweep di Gold:** Jangan konfirmasi *Run* hanya dari *body close* tipis di `M15` — cek **H1/H4 Body Close** dan aturan **FVG Respect vs. IFVG**, lalu jalankan SOP Skenario A (SL ekstra `5–10 pips`, min R:R `1:2`–`1:3`) atau Skenario B (tunggu *retracement* ke FVG/Breaker, anti-FOMO).'
      ],
      bridgeNext: 'Fondasi **Bagian II (Bab 07–12)** telah tuntas. Selanjutnya di **Bagian III: Panduan Bias & Waktu**, **Bab 13 — Draw on Liquidity (`DOL`)** membedah cara menentukan magnet tujuan utama harga langkah demi langkah sebelum mengeksekusi *Sweep* maupun *Run*.',
      conceptBlocks: [
        {
          heading: 'Liquidity Sweep vs. Liquidity Run dalam Trading Gold (XAUUSD)',
          paragraphs: [
            'Liquidity Sweep (Raid/Purge/Turtle Soup) memicu Stop Loss ritel lalu berbalik dengan HTF Body Close di dalam range, Immediate Displacement, MSS di M5/M1, dan terbentuknya IFVG (disrespect FVG searah).',
            'Liquidity Run (Expansion) menembus BSL/SSL dengan Body Close solid di luar level + FVG breakout + respect PDA searah + BOS berlanjut menuju target DOL yang lebih jauh, diprediksi lewat HTF Market Context, SMT Divergence (XAUUSD vs XAGUSD/DXY), Killzones, dan tipe Liquidity Pool.'
          ]
        }
      ],
      mappingSteps: [
        'Tentukan probabilitas Sweep vs. Run sebelum level tersentuh melalui 4 faktor: HTF Market Context & DOL, SMT Divergence (XAUUSD vs XAGUSD/DXY), jam Killzones (London/NY Open vs NY AM Expansion), dan tipe pool (Inducement vs Trendline/EQH searah tren).',
        'Saat level BSL/SSL ditembus, cek HTF Body Close (H1/H4) dan reaksi terhadap FVG terakhir (Disrespect menjadi IFVG = Sweep; Respect + pantulan = Run) agar terhindar dari jebakan Delayed Sweep di M15.',
        'Eksekusi sesuai SOP: untuk Sweep (Skenario A) entry Limit di FVG/IFVG pasca-MSS dengan SL +5–10 pips buffer dan R:R minimal 1:2–1:3; untuk Run (Skenario B) tunggu retracement & respect di FVG/Breaker breakout tanpa FOMO.'
      ],
      decisionTree: [
        {
          condition: 'XAUUSD menembus BSL (Higher High) pada NY Open 20:30 WITA / 19:30 WIB, tetapi XAGUSD gagal menembus BSL (Lower High), lalu M5 menembus Bullish FVG terakhir menjadi Bearish IFVG.',
          action: 'Konfirmasi kuat **Liquidity Sweep (Reversal)** lewat SMT Divergence + IFVG — eksekusi SOP Skenario A (Sell Limit di IFVG/FVG Premium, SL 5–10 pips di atas ujung wick sweep).'
        },
        {
          condition: 'Bias Daily/H4 Bullish menuju PWH, XAUUSD & XAGUSD serempak menembus Asian High dengan Body Close solid meninggalkan Bullish FVG, lalu harga retest dan memantul dari FVG tersebut.',
          action: 'Konfirmasi **Liquidity Run (Continuation)** — hindari Counter-Trend; jalankan SOP Skenario B untuk entry BUY searah tren menuju Next ERL / PWH.'
        }
      ],
      failedCase: {
        context: 'Candle M15 Gold menutup body tipis di atas BSL, trader langsung FOMO BUY mengira terjadi Liquidity Run tanpa menunggu H1 close atau reaksi FVG.',
        whyFailed: 'Terjebak **Delayed Sweep** khas Gold: candle M15 berikutnya langsung mencetak Bearish Engulfing kembali jauh di bawah BSL (yang pada H1 hanyalah satu wick panjang).'
      },
      validRules: [
        'Selalu kombinasikan HTF Body Close (H1/H4) dengan aturan FVG Respect vs. IFVG untuk menyaring jebakan Delayed Sweep pada M15.',
        'Gunakan buffer Stop Loss ekstra 5–10 pips di atas/bawah ujung wick Sweep khusus untuk spread dan volatilitas XAUUSD, dengan target minimal R:R 1:2 atau 1:3.'
      ],
      invalidRules: [
        'Melakukan Counter-Trend di tengah Liquidity Run saat XAUUSD dan XAGUSD serempak menembus BSL/SSL dengan Displacement menuju target DOL HTF.',
        'FOMO Entry di ujung candle breakout Liquidity Run tanpa menunggu retracement dan konfirmasi respect pada FVG atau Breaker Block.'
      ],
      xauScenario: {
        context: 'Bias Daily Bullish ke PWH. Saat NY Open (20:30 WITA / 19:30 WIB), Gold menyapu SSL Asian Low sementara Silver (XAGUSD) gagal membuat Lower Low (SMT Divergence), lalu M5 mencetak Displacement naik + MSS + Bullish FVG.',
        steps: [
          'Jalankan SOP Skenario A (Liquidity Sweep): Buy Limit pada Bullish FVG Discount dengan SL 5–10 pips di bawah ujung wick sweep.',
          'Saat pukul 22:15 WITA / 21:15 WIB (NY AM Expansion) Gold & Silver serempak menembus Asian High dengan Body Close solid + FVG (Liquidity Run), hindari Sell dan gunakan retracement FVG (SOP Skenario B) menuju target PWH.'
        ]
      },
      goldenRules: [
        'Cek HTF Body Close dan aturan FVG Respect vs. IFVG — Disrespect FVG + MSS/SMT menandai Liquidity Sweep, sedangkan Solid Body Close + FVG Respect searah DOL menandai Liquidity Run.'
      ],
      practiceCta: {
        label: 'Latih Deteksi Stop Hunt & Sweep di 100 Kasus',
        description: 'Uji ketepatan membedakan Liquidity Sweep (Reversal) valid dari jebakan Delayed Sweep dan Liquidity Run pada kasus XAU/USD.',
        href: 'trading-practice/index.html'
      },
      quiz: [
        {
          question: 'Pada struktur **Liquidity Sweep**, apa bukti *price action* yang mengonfirmasi bahwa penembusan di atas BSL bukanlah *Liquidity Run*, melainkan jebakan pembalikan?',
          options: [
            'Harga terus bertahan di atas BSL dengan body solid dan memantul dari Bullish FVG',
            'HTF *candle* hanya menembus dengan *wick* lalu **Body Close di dalam range**, diikuti *Immediate Displacement* turun, **MSS** di LTF, dan **Disrespect** terhadap *Bullish FVG* terakhir menjadi **Bearish IFVG**',
            'Volume transaksi hilang total selama 24 jam',
            'Terbentuk dua candle bullish berturut-turut di atas BSL'
          ],
          answerIndex: 1,
          explanation: 'Konfirmasi kuat Liquidity Sweep meliputi HTF Body Close kembali di dalam range, Immediate Displacement berlawanan, MSS di M5/M1, dan ditembusnya FVG searah menjadi Inverse FVG (IFVG).'
        },
        {
          question: 'Bagaimana **SMT Divergence** antara **Gold (`XAUUSD`)** dan **Silver (`XAGUSD`)** membantu memprediksi **Liquidity Sweep** vs. **Liquidity Run**?',
          options: [
            'Jika `XAUUSD` menembus BSL (*Higher High*) tetapi `XAGUSD` **gagal** menembus BSL-nya (*Lower High*), itu sinyal kuat **Liquidity Sweep**; jika keduanya serempak menembus BSL dengan *Displacement* kuat (dan `DXY` menembus SSL), itu sinyal **Liquidity Run**',
            'SMT Divergence hanya berlaku jika harga Gold dan Silver berada di angka persis sama',
            'Kegagalan `XAGUSD` menembus BSL menandakan Liquidity Run yang sangat kuat di Gold',
            'SMT Divergence hanya digunakan untuk menentukan ukuran lot'
          ],
          answerIndex: 0,
          explanation: 'Divergensi korelasi (XAUUSD Higher High sementara XAGUSD Lower High) adalah jejak manipulasi institusional (Liquidity Sweep), sedangkan penembusan serempak mengonfirmasi Liquidity Run.'
        },
        {
          question: 'Apa yang dimaksud dengan jebakan **"Delayed Sweep"** pada Gold (`XAUUSD`), dan bagaimana cara paling efektif menghindarinya?',
          options: [
            'Spread broker yang terlambat muncul di hari Minggu',
            'Candle `M15` pertama menutup *body* tipis di luar BSL (memancing *FOMO Buy*) lalu candle `M15` berikutnya langsung mencetak *Bearish Engulfing* jauh ke dalam range — hindari dengan mengecek **HTF Body Close (`H1`/`H4`)** dan aturan **FVG Respect vs. IFVG**',
            'Harga yang bergerak sangat lambat di sesi Asia tanpa pernah menyentuh BSL/SSL',
            'Keterlambatan eksekusi Limit Order lebih dari 5 detik'
          ],
          answerIndex: 1,
          explanation: 'Dua candle M15 yang menipu pada Delayed Sweep sering kali hanyalah satu wick panjang di H1. Mengecek HTF Body Close serta menunggu apakah FVG dihormati (Respect) atau ditembus (IFVG) mencegah jebakan ini.'
        },
        {
          question: 'Menurut **Playbook Eksekusi (SOP Trading)** Bab 12, bagaimana penempatan entry dan proteksi yang benar pada **Skenario A (Liquidity Sweep)** dan **Skenario B (Liquidity Run)**?',
          options: [
            'Pada kedua skenario langsung klik Market Order di ujung candle penembusan tanpa Stop Loss',
            '**Skenario A (Sweep):** Limit Order di FVG/IFVG pasca-MSS, SL di luar ekstrem *wick* sweep + jarak ekstra **`5–10 pips`** untuk Gold, target *Opposing Liquidity* min R:R **`1:2`–`1:3`**; **Skenario B (Run):** jangan FOMO di ujung candle, tunggu *retracement* & *respect* pada FVG/Breaker area *breakout* menuju *Next ERL*',
            '**Skenario A:** SL cukup 1 pip di ujung wick; **Skenario B:** langsung Counter-Trend Sell di setiap FVG',
            'Keduanya hanya boleh dieksekusi di timeframe Monthly tanpa melihat M5/M1'
          ],
          answerIndex: 1,
          explanation: 'SOP Skenario A mensyaratkan konfirmasi MSS/IFVG + buffer SL 5–10 pips khas Gold (R:R min 1:2–1:3), sementara SOP Skenario B melarang FOMO di ujung candle dan menunggu retracement + respect di FVG/Breaker searah tren.'
        }
      ]
    },

    // =========================================================================
    // BAB 13 (BAGIAN III) — DRAW ON LIQUIDITY (DOL)
    // =========================================================================
    {
      id: 'level-likuiditas-kunci-xauusd',
      number: 13,
      levelId: 2,
      bookFormat: true,
      title: 'Draw on Liquidity (DOL): Cara Menentukan Tujuan Utama Pergerakan Harga',
      subtitle: 'Panduan mendalam membaca magnet utama harga (ERL vs. IRL), hierarki Liquidity Pool pada Gold (XAU/USD), mekanisme perpindahan Origin → DOL, penilaian jalur LRLR vs. HRLR, aturan Wait for First Sweep, serta studi kasus penetapan DOL 1 & DOL 2.',
      readMinutes: 13,
      diagramId: 'key-liquidity-levels',
      diagramAfterSection: 1,
      summary: 'Kuasai Draw on Liquidity (DOL) sebagai penentu target pergerakan harga XAU/USD: dua kutub magnet (ERL vs IRL), hierarki 5 tingkat Liquidity Pool Gold, mekanisme Origin → DOL, filter kualitas jalur LRLR vs HRLR, aturan Wait for First Sweep di tengah range, serta penetapan DOL 1 (TP1), DOL 2 (TP2), dan batas invalidasi.',
      bookSections: [
        {
          number: '13.1',
          heading: 'Esensi Draw on Liquidity (DOL): Mengapa "Tujuan" Lebih Penting dari "Sinyal"?',
          paragraphs: [
            '**Draw on Liquidity (`DOL`)** adalah level harga spesifik—baik berupa *Liquidity Pool* eksternal (`PDH/PDL`, `EQH/EQL`, `Asia/London High-Low`) maupun ketidakseimbangan harga internal (`FVG`, `Order Block`)—yang sedang menjadi **magnet tujuan utama** ke mana algoritma pasar menarik harga pada sesi atau hari tersebut.',
            'Pada grafik Gold (`XAU/USD`), hampir selalu ada `BSL` (*Buy-Side Liquidity*) di atas harga dan `SSL` (*Sell-Side Liquidity*) di bawah harga. Kebanyakan trader langsung mencari pola candle atau sinyal entry di timeframe kecil (`M5`/`M1`) tanpa pernah menjawab pertanyaan paling mendasar: **sebenarnya, ke sisi mana algoritma pasar sedang menarik harga hari ini?**',
            'Memahami `DOL` mengubah cara Anda memandang grafik secara total. Alih-alih bertanya *"pola apa yang muncul di M5 sekarang?"*, trader institusional bertanya: ***"Dari mana harga baru saja mengambil Liquidity (`Origin`), dan ke Liquidity Pool mana harga harus dikirimkan berikutnya (`DOL`)?"*** Tanpa `DOL` yang jelas, setiap setup `FVG` atau `Order Block` hanyalah tebakan arah tanpa target objektif.',
            'Secara mekanis, algoritma pengiriman harga hanya pernah bergerak menuju salah satu dari **dua kutub magnet** berikut:'
          ],
          table: {
            caption: 'Dua Kutub Magnet Draw on Liquidity (DOL) pada XAU/USD',
            headers: ['Jenis Magnet DOL', 'Bentuk Konkret di Chart Gold', 'Kondisi Pasar Saat Menuju Target', 'Peran bagi Trader'],
            rows: [
              [
                '**External Range Liquidity (`ERL`)**',
                '`PWH/PWL`, `PDH/PDL`, `London/Asia High-Low`, `EQH/EQL`, dan *Old Swing High/Low* yang masih berstatus **Fresh**.',
                'Fase **Ekspansi / Impulse**: harga melesat untuk memicu tumpukan *Stop Loss* dan *Breakout Order* di batas luar rentang.',
                'Menjadi target **Take Profit Utama (`DOL 2`)** atau titik pemicu pembalikan setelah tersapu.'
              ],
              [
                '**Internal Range Liquidity (`IRL`)**',
                '**Fair Value Gap (`FVG`)**, **Order Block (`OB`)**, atau **Balanced Price Range (`BPR`)** yang belum termitigasi di `H4`/`H1`/`M15`.',
                'Fase **Retracement / Koreksi**: harga mundur melambat untuk menyeimbangkan ketidakefisienan dan mengisi ulang order institusi.',
                'Menjadi target koreksi (*counter-move*) sekaligus **Area Pantul Entry** sebelum kembali menuju `ERL`.'
              ]
            ]
          }
        },
        {
          number: '13.2',
          heading: 'Hierarki Target Liquidity di Gold (XAU/USD): Mana yang Lebih Kuat?',
          paragraphs: [
            'Tidak semua titik High atau Low memiliki daya tarik yang sama. Pada `XAU/USD` yang sanggup bergerak `$25–$60` per hari, Anda wajib menyusun urutan kekuatan magnet Liquidity agar tidak membidik level kecil yang sudah lemah atau sebaliknya memasang target terlalu jauh di luar jangkauan sesi:',
            '1. **Tier 1 — Mingguan (`PWH` / `PWL`) & Swing Utama `H4`/`Daily`:** Menyimpan volume *Stop Loss* terbesar dari *swing trader* dan dana institusional. Biasanya menjadi target multi-hari atau penentu titik balik mingguan.',
            '2. **Tier 2 — Harian (`PDH` / `PDL`) & `EQH`/`EQL` Timeframe `H1`/`H4`:** Ini adalah **magnet intraday nomor satu** di pasar Gold. Hampir setiap hari perdagangan normal, algoritma mengarahkan harga menuju `PDH` atau `PDL` yang masih *Fresh*.',
            '3. **Tier 3 — Liquidity Sesi (`Asia High/Low` & `London High/Low`):** Magnet jangka pendek yang sangat cepat disapu saat pergantian sesi (`14:00–16:00 WITA` dan `20:00–22:00 WITA`), sering menjadi `DOL 1` (`TP1`) bagi scalper.',
            '4. **Tier 4 — Ketidakseimbangan Internal HTF (`FVG`/`OB` di `H1`/`H4`):** Ketika harga baru saja menyapu `ERL` dan mulai berbalik, `FVG` atau `OB` besar terdekat di dalam rentang langsung menjadi magnet penarik koreksi (*rebalancing*).'
          ],
          callout: {
            tone: 'warn',
            title: 'Aturan Emas Status Pool: Hanya Targetkan Level yang Masih FRESH!',
            body: 'Begitu sebuah level `PDH`, `PDL`, atau `Asia High/Low` sudah disentuh dan disapu oleh harga, statusnya berubah dari **FRESH** menjadi **TAKEN**. Kolam order di sana sudah terkuras. Jangan pernah lagi menjadikan level yang sudah `TAKEN` sebagai alasan utama target `DOL` berikutnya—alihkan target Anda ke Liquidity Pool **Fresh** selanjutnya!'
          }
        },
        {
          number: '13.3',
          heading: 'Mekanisme Origin → DOL: Membaca Perpindahan Target (DOL) Secara Objektif',
          paragraphs: [
            'Harga emas tidak pernah berbalik arah secara kebetulan di ruang hampa. Cara paling objektif mengunci `DOL` tanpa menebak-nebak adalah selalu mencari **Origin (Titik Asal Reaksi)** terbaru terlebih dahulu. Begitu *Origin* terkonfirmasi, sisi magnet `DOL` langsung terlihat jelas:'
          ],
          exampleBox: {
            title: 'Tiga Pola Perpindahan Origin → DOL pada Grafik XAU/USD',
            rows: [
              {
                label: 'Skenario 1 — Origin dari Sweep SSL Bawah (`Asia Low` / `PDL`)',
                detail: 'Harga turun menembus `Asia Low` atau `PDL` hanya dengan *Wick*, lalu candle `M15`/`H1` menutup *body* kembali di atasnya disertai penolakan agresif. Artinya Sell-Side Liquidity (SSL) sudah diserap institusi sebagai bahan bakar **Buy** → **DOL berpindah ke atas (`Asia High` / `PDH` / `BSL` Fresh)**.'
              },
              {
                label: 'Skenario 2 — Origin dari Sweep BSL Atas (`Asia High` / `PDH`)',
                detail: 'Harga melonjak menembus `Asia High` atau `PDH` dengan *Wick* panjang lalu menutup *body* kembali di bawahnya. Kolam `Buy Stop` di atas sudah habis dimakan untuk mengisi order **Sell** institusi → **DOL berpindah ke bawah (`Asia Low` / `PDL` / `SSL` Fresh)**.'
              },
              {
                label: 'Skenario 3 — Origin dari Mitigasi IRL Searah Tren HTF',
                detail: 'Pada tren `H1`/`H4` *Bullish*, harga terkoreksi masuk ke `Bullish FVG` atau `Order Block` `H1` di zona *Discount* lalu memantul mencetak `Displacement` naik. Zona `IRL` tersebut resmi menjadi **Origin** baru untuk mendorong harga melanjutkan perjalanan menuju **`ERL` atas (`PDH` / `PWH`)**.'
              }
            ]
          }
        },
        {
          number: '13.4',
          heading: 'Menilai Kualitas Jalur (LRLR vs. HRLR) & Aturan Wait for First Sweep',
          paragraphs: [
            'Mengetahui ke mana harga ingin pergi saja belum cukup—Anda juga harus memeriksa **seberapa bersih jalan menuju `DOL` tersebut** serta **apakah harga saat ini sudah punya Origin atau masih terjebak di tengah range**:',
            '• **Low Resistance Liquidity Run (`LRLR` — Jalur Bersih):** Jika di antara harga saat ini dan target `DOL` terdapat deretan puncak/lembah rapi (*Equal Highs/Lows* atau *swing* menurun yang bersih saat naik) serta searah dengan struktur `H4`/`H1`, harga `XAU/USD` cenderung melaju cepat dalam garis lurus. Ini adalah kondisi terbaik untuk menahan posisi hingga `DOL 2`.',
            '• **High Resistance Liquidity Run (`HRLR` — Jalur Berbatu):** Jika di depan harga menumpuk banyak `Order Block` lawan, `FVG` berlawanan yang belum termitigasi, atau targetnya melawan tren `H4`, perjalanan menuju `DOL` akan tersendat penuh tarikan balik. Dalam fase `HRLR`, turunkan target cukup di `DOL 1` atau tunggu konfirmasi lebih ketat.',
            '• **Aturan Tengah Range (*Wait for First Sweep*):** Pukul `12:00–14:00 WITA`, `XAU/USD` sangat sering berada tepat di tengah rentang harian (`±50%` antara `PDH` dan `PDL`), di mana `Asia High` maupun `Asia Low` sama-sama belum tersapu. Pada posisi ini, **Origin belum lahir sehingga DOL belum terkunci**. Jangan pernah menebak di tengah kotak—disiplinlah menunggu pembukaan London atau NY menyapu salah satu sisi lebih dulu.'
          ]
        },
        {
          number: '13.5',
          heading: '4 Langkah Praktis Menetapkan DOL 1, DOL 2 & Batas Invalidasi (Studi Kasus Gold)',
          paragraphs: [
            'Jalankan 4 langkah sistematis ini sebelum memasuki Sesi London (`15:00/16:00 WITA`) atau New York (`20:00/21:00 WITA`) agar peta transaksi Anda tajam dan terukur:',
            '1. **Cek Origin Terbaru:** Lihat di `H1` dan `M15`: level `ERL` mana yang baru saja disapu (*wick sweep + body close* di dalam) atau zona `IRL` mana yang baru saja dimitigasi dengan reaksi tegas.',
            '2. **Verifikasi Keselarasan Tren `H4`/`H1`:** Pastikan arah pantulan dari *Origin* sejalan dengan struktur mayor `H4`/`H1` (atau berada di tepi ekstrem Dealing Range jika *counter-trend*).',
            '3. **Pisahkan Target Fresh Menjadi `DOL 1` & `DOL 2`:** Tetapkan Liquidity Pool *Fresh* terdekat (misal `Asia High/Low` atau `EQH/EQL` M15) sebagai **`DOL 1` (`TP1` / titik BEP)**, dan target harian utama (`PDH`/`PDL` atau `FVG H4`) sebagai **`DOL 2` (`TP2`)**.',
            '4. **Kunci Titik Invalidasi Origin:** Tandai harga ekstrem dari *Origin* (ujung ekor sweep atau batas bawah `FVG` HTF). Apabila candle `M15`/`H1` ternyata menutup **body** melewati titik ekstrem Origin tersebut, skenario `DOL` langsung dianggap **batal**.'
          ],
          exampleBox: {
            title: 'Studi Kasus Lengkap Penetapan DOL — XAU/USD Sesi London (WITA / WIB)',
            rows: [
              {
                label: '1. Peta Awal Pra-London (14:45 WITA / 13:45 WIB)',
                detail: 'Struktur `H1` **Bullish** (`HH–HL`, *Strong Low* di `2.636,00`). `PDH` masih **Fresh** di `2.672,00`, `PDL` di `2.638,00`. Rentang Asia terkunci di `2.646,00` (`Asia Low`) – `2.654,00` (`Asia High`). Harga berada di `2.650,00` (tengah kotak) → status wajib **Wait for First Sweep**.'
              },
              {
                label: '2. Kelahiran Origin (15:15 WITA / 14:15 WIB)',
                detail: 'Saat Sesi London terbuka, harga turun cepat menembus `Asia Low` (`2.646,00`) hingga titik terendah `2.643,50`, lalu candle `M15` menutup *body* kembali di `2.647,80`. Sweep `SSL` sah → **Origin bawah** resmi terbentuk di `2.643,50`.'
              },
              {
                label: '3. Kunci Target DOL 1 & DOL 2',
                detail: 'Jalur ke atas bersih (`LRLR`, bebas hambatan `OB H1`). **`DOL 1` (`TP1`):** `Asia High` `2.654,00` (jarak `+$6,20` / `+62 pips`). **`DOL 2` (`TP2`):** `PDH` Fresh `2.672,00` (jarak `+$24,20` / `+242 pips`), selaras tren `H1` Bullish.'
              },
              {
                label: '4. Batas Invalidasi Objektif',
                detail: 'Skenario `DOL` ke atas **BATAL** apabila candle `M15` atau `H1` berbalik menutup **body** di bawah **`2.643,50`**. Jika batal, arah `DOL` berbalik membidik `PDL` `2.638,00`.'
              }
            ]
          }
        },
        {
          number: '13.6',
          heading: '3 Jebakan Klasik Penentuan DOL di Gold & Checklist 4 Pertanyaan',
          paragraphs: [
            'Meskipun konsep `DOL` terlihat sederhana, di pasar `XAU/USD` tiga kesalahan berikut paling sering membuat target trader meleset:',
            '1. **Target Terlalu Jauh (*Overreaching*) Saat Range Harian Sudah Habis:** Jika *Average Daily Range* (`ADR`) Gold rata-rata `$45` dan harga hari ini sudah bergerak `$40`, memaksakan target `PWH` yang masih berjarak `$35` lagi sangat berisiko berbalik sebelum menyentuh TP. Selalu utamakan `DOL 1` yang realistis dalam jangkauan ADR sesi.',
            '2. **Membidik Level yang Sudah Berstatus TAKEN:** Jika `PDH` sudah tersapu saat sesi Asia atau pagi hari, jangan lagi menjadikannya target utama sesi malam kecuali terbentuk `EQH` baru atau struktur baru menuju `PWH`.',
            '3. **Mengabaikan Hambatan `IRL` HTF di Tengah Jalan:** Misalnya `DOL 2` Anda di `PDH`, tetapi tepat `40 pips` di bawah `PDH` terdapat `Bearish Order Block H4` yang masih segar. Ketika harga menyentuh `OB H4` tersebut, pastikan Anda sudah mengamankan *Partial Profit* atau `BEP`, karena `IRL` HTF sering memicu koreksi tajam sebelum `PDH` tercapai.'
          ],
          callout: {
            tone: 'tip',
            title: 'Checklist 4 Pertanyaan Wajib Sebelum Menarik Garis Target DOL',
            body: '☐ Apakah **Origin** terbaru sudah jelas (`Sweep ERL` atau `Mitigasi IRL`), atau harga masih di tengah range tanpa sweep?\n☐ Apakah target `DOL 1` dan `DOL 2` saya berstatus **FRESH** (bukan level yang sudah *TAKEN*)?\n☐ Apakah jalur menuju target bersifat **LRLR** (bersih searah `H4`/`H1`) atau terhalang **HRLR** (`OB/FVG` HTF berlawanan)?\n☐ Di mana **harga invalidasi** (ujung Origin) yang secara objektif menggugurkan skenario `DOL` hari ini?'
          }
        }
      ],
      keyTakeaways: [
        '**Draw on Liquidity (`DOL`)** adalah magnet tujuan utama harga: **External (`ERL`: `PWH/PWL`, `PDH/PDL`, `Session H/L`, `EQH/EQL` Fresh)** saat fase ekspansi, atau **Internal (`IRL`: `FVG/OB/BPR` HTF)** saat fase koreksi.',
        'Hanya targetkan Liquidity Pool yang masih **FRESH**; level yang sudah tersapu berubah menjadi **TAKEN** dan tidak lagi menyimpan tumpukan order utama.',
        'Penetapan `DOL` wajib berangkat dari **Origin** terbaru (`Origin → DOL → Batas Invalidasi`), dengan memisahkan target menjadi **`DOL 1` (`TP1`)** dan **`DOL 2` (`TP2`)** serta memeriksa jalur **LRLR vs HRLR**.',
        'Saat harga masih di tengah range (`±50%`) tanpa sweep di kedua sisi, terapkan aturan **Wait for First Sweep** hingga pembukaan London/NY membentuk Origin yang sah.'
      ],
      bridgeNext: 'Setelah mampu memetakan magnet tujuan harga (`DOL 1` & `DOL 2`) dari Origin yang sah, langkah berikutnya adalah menggabungkan peta Liquidity tersebut dengan struktur candle harian agar bias arah setiap pagi bisa tersusun sebelum sesi aktif dibuka. Kita bahas tuntas di **Bab 14: Menentukan Daily Bias & Membaca Arah Candle Harian (Next-Day Expansion)**.',
      conceptBlocks: [
        {
          heading: 'Draw on Liquidity (DOL): Magnet ERL vs IRL & Mekanisme Origin → DOL',
          paragraphs: [
            'Draw on Liquidity adalah level tujuan utama yang menarik pergerakan algoritma pasar: External Range Liquidity (ERL Fresh: PWH/PWL, PDH/PDL, Asia/London H-L, EQH/EQL) untuk fase ekspansi, atau Internal Range Liquidity (IRL: FVG/OB/BPR HTF) untuk fase koreksi.',
            'Selalu berangkat dari Origin terbaru (sweep ujung range atau mitigasi IRL HTF), nilai kebersihan jalur (LRLR vs HRLR), pisahkan DOL 1 (TP1) & DOL 2 (TP2), dan tetapkan batas invalidasi pada ujung Origin.'
          ]
        }
      ],
      mappingSteps: [
        'Tandai level ERL Fresh (PWH/PWL, PDH/PDL, Asia/London High-Low, EQH/EQL) serta zona IRL HTF (FVG/OB H1–H4) yang belum termitigasi.',
        'Identifikasi Origin terbaru: sisi mana yang baru disapu dengan wick + body close kembali di dalam range, atau IRL mana yang baru memantul searah H4/H1.',
        'Evaluasi jalur menuju target (LRLR bersih vs HRLR terhalang), tetapkan DOL 1 (TP1 terdekat) dan DOL 2 (TP2 harian), lalu kunci batas invalidasi di ujung Origin.'
      ],
      decisionTree: [
        {
          condition: 'Harga berada di tengah (50%) antara PDH dan PDL serta belum menyapu Asia High maupun Asia Low.',
          action: 'Jangan menebak arah DOL. Terapkan aturan Wait for First Sweep hingga salah satu ujung Asia Range disapu lebih dulu.'
        },
        {
          condition: 'Harga baru saja menyapu Asia Low dengan penolakan tegas sementara struktur H1 Bullish dan PDH masih Fresh (jalur LRLR).',
          action: 'Tetapkan DOL ke atas: Asia High sebagai DOL 1 (TP1) dan PDH sebagai DOL 2 (TP2), dengan batas invalidasi body close di bawah ujung sweep.'
        },
        {
          condition: 'Di tengah jalan menuju PDH (DOL 2) terdapat Bearish Order Block H4 yang masih segar dan ADR harian sudah mencapai 85%.',
          action: 'Jalur tergolong HRLR/mendekati batas ADR — prioritaskan amankan profit di DOL 1 atau sebelum menyentuh OB H4 tersebut.'
        }
      ],
      failedCase: {
        context: 'Trader memilih PDH sebagai target DOL Buy padahal harga baru saja menyapu PDH 30 menit sebelumnya dan ditutup kembali di bawahnya dengan wick panjang.',
        whyFailed: 'PDH sudah berubah status menjadi TAKEN sekaligus menjadi Origin sweep atas, sehingga arah DOL justru berpotensi berpindah ke bawah menuju IRL atau SSL Fresh.'
      },
      validRules: [
        'Selalu hubungkan Origin (sisi yang baru disapu atau ditolak) dengan DOL Fresh di sisi berlawanan yang selaras dengan H4/H1.',
        'Pisahkan DOL 1 (target terdekat/TP1) dan DOL 2 (target harian utama/TP2), serta cek ruang ADR yang tersisa.'
      ],
      invalidRules: [
        'Menebak arah DOL ketika harga masih di tengah range tanpa sweep Origin.',
        'Tetap menargetkan level Liquidity yang sudah berstatus TAKEN sebagai DOL baru.'
      ],
      xauScenario: {
        context: 'Pukul 15:15 WITA (14:15 WIB), struktur H1 Bullish, XAU/USD menyapu Asia Low 2.646,00 hingga 2.643,50 lalu close kembali di atas 2.647,80.',
        steps: [
          'Origin terkonfirmasi = Sweep Asia Low di 2.643,50 dengan jalur LRLR ke atas.',
          'DOL 1 ditetapkan pada Asia High 2.654,00 (+62 pips) dan DOL 2 pada PDH Fresh 2.672,00 (+242 pips); skenario batal jika M15/H1 body close di bawah 2.643,50.'
        ]
      },
      goldenRules: [
        'Penentuan tujuan harga (DOL) selalu berangkat dari bukti titik asal reaksi (Origin) menuju Liquidity Pool Fresh terdekat, bukan dari perkiraan subjektif.'
      ],
      practiceCta: {
        label: 'Lihat Target DOL Live di Cockpit Mapping',
        description: 'Bandingkan langsung target DOL aktif, Liquidity Pool BSL/SSL Fresh, dan status Dealing Range Gold di Cockpit Mapping.',
        href: '../mapping/index.html'
      },
      quiz: [
        {
          question: 'Dalam konsep ICT, mengapa sebuah level `PDH` atau `Asia High` yang baru saja ditembus dan disapu bersih tidak boleh lagi dijadikan target `DOL` utama berikutnya?',
          options: [
            'Karena statusnya sudah berubah dari **FRESH** menjadi **TAKEN**, sehingga kolam *Stop Loss* dan order di level tersebut sudah terkuras',
            'Karena MT5 otomatis menghapus garis horizontal setelah disentuh',
            'Karena `PDH` hanya berlaku pada hari Senin pagi saja',
            'Karena setelah disentuh harga pasti diam di tempat sepanjang minggu'
          ],
          answerIndex: 0,
          explanation: 'Begitu Liquidity Pool tersapu, statusnya berubah dari FRESH menjadi TAKEN. Algoritma akan mengarahkan tarikan DOL ke Liquidity Pool FRESH berikutnya atau kembali menyeimbangkan IRL.'
        },
        {
          question: 'Struktur `H1` Gold sedang **Bullish**, `PDH 2.672` masih Fresh, dan saat pembukaan London harga turun menyapu **Asia Low `2.646`** dengan *wick* hingga `2.643,50` lalu menutup *body* di atasnya. Bagaimana susunan `Origin → DOL 1 → DOL 2` yang tepat?',
          options: [
            'Origin di `2.672`, target turun ke `2.600`',
            'Origin bawah di `2.643,50` (sweep SSL) → **`DOL 1` ke `Asia High` (`2.654`)** → **`DOL 2` ke `PDH` Fresh (`2.672`)**',
            'Tidak ada DOL karena Asia Low sudah hilang',
            'Langsung targetkan PWL 3 bulan lalu sejauh -$120'
          ],
          answerIndex: 1,
          explanation: 'Setelah Origin sweep bawah (Asia Low) terbentuk selaras tren H1 Bullish, target DOL berpindah ke Liquidity Pool Fresh di atas secara bertahap: Asia High (DOL 1) lalu PDH (DOL 2).'
        },
        {
          question: 'Apa perbedaan kondisi jalur **LRLR** vs **HRLR** saat Anda membidik target `DOL 2` pada `XAU/USD`?',
          options: [
            '`LRLR` hanya muncul saat pasar tutup akhir pekan',
            '**`LRLR`** adalah jalur bersih minim hambatan searah HTF (cocok menahan posisi ke `DOL 2`), sedangkan **`HRLR`** dipenuhi banyak OB/FVG berlawanan atau melawan tren H4 sehingga lebih aman mengambil profit di `DOL 1`',
            '`HRLR` selalu melesat 200 pips dalam 2 menit tanpa pullback',
            'Keduanya tidak memengaruhi penentuan TP1 dan TP2'
          ],
          answerIndex: 1,
          explanation: 'Menilai kebersihan jalur (LRLR vs HRLR) mencegah Anda menahan TP2 secara nekat tepat di depan zona OB/FVG HTF berlawanan yang rawan membalikkan harga.'
        },
        {
          question: 'Pukul `13:30 WITA` (`12:30 WIB`), harga Gold berada tepat di tengah (`50%`) antara `PDH` dan `PDL`, serta belum menyapu `Asia High` maupun `Asia Low`. Apa aturan paling disiplin?',
          options: [
            'Langsung buka BUY dan SELL bersamaan supaya pasti kena salah satu',
            'Menerapkan aturan **Wait for First Sweep** — tidak menebak arah sampai pasar menyapu salah satu ujung kotak lebih dulu untuk membentuk **Origin** yang sah',
            'Menebak turun karena merasa harga sudah mahal',
            'Memperbesar lot 3 kali lipat di tengah kotak'
          ],
          answerIndex: 1,
          explanation: 'Di tengah range tanpa Origin, arah DOL belum terkonfirmasi. Menunggu sweep pertama memberi fakta objektif ke sisi mana magnet target berpindah.'
        },
        {
          question: 'Kapan skenario `DOL` ke atas pasca-sweep Asia Low `2.643,50` dinyatakan **resmi BATAL**?',
          options: [
            'Saat muncul 1 candle merah kecil di M1',
            'Saat candle timeframe kerja (`M15`/`H1`) berbalik dan **menutup body** menembus ke bawah titik ekstrem Origin `2.643,50`',
            'Saat harga baru naik $2 menuju Asia High',
            'Saat spread berada di angka normal $0,25'
          ],
          answerIndex: 1,
          explanation: 'Jika titik ekstrem Origin ditembus oleh body close, penolakan awal dinyatakan gagal dan target DOL beralih ke Liquidity Pool bawah berikutnya.'
        }
      ]
    }
  ];

  return { LEVELS, LESSONS };
});
