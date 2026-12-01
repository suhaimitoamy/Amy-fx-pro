/* Amy FX Academy — Bagian II: Struktur Pasar & Peta Likuiditas (Bab 07–12)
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
      title: 'Struktur Pasar Murni: Swing High/Low, Tren Naik, Tren Turun & Konsolidasi',
      subtitle: 'Cara membaca kerangka pergerakan harga langsung dari candlestick tanpa indikator: definisi mekanis 3-Candle Swing, klasifikasi tiga kondisi pasar, serta perbedaan Strong vs Weak Point.',
      readMinutes: 10,
      diagramId: 'market-structure-basic',
      diagramAfterSection: 1,
      summary: 'Pahami cara menentukan Swing High/Low secara objektif (aturan 3-candle fraktal), membedakan tren naik (HH–HL), tren turun (LH–LL), dan konsolidasi, serta mengenali Strong vs Weak High/Low di XAU/USD.',
      bookSections: [
        {
          number: '7.1',
          heading: 'Pengertian Struktur Pasar dan Definisi Objektif Swing (Aturan 3-Candle)',
          paragraphs: [
            '**Struktur Pasar (*Market Structure*)** adalah susunan puncak dan lembah harga yang menunjukkan arah dominasi pasar dari waktu ke waktu. Harga di pasar keuangan tidak bergerak dalam satu garis lurus, melainkan membentuk rangkaian ayunan naik menuju puncak (**Swing High**) dan ayunan turun menuju lembah (**Swing Low**).',
            'Agar penandaan puncak dan lembah tidak berdasarkan perkiraan subjektif, metodologi ICT menggunakan **Aturan Mekanis 3-Candle Fraktal** (standar Larry Williams) yang memiliki kriteria objektif:'
          ],
          exampleBox: {
            title: 'Definisi Mekanis 3-Candle Fraktal',
            rows: [
              {
                label: 'Swing High Valid',
                detail: 'Satu candle tengah memiliki titik **High lebih tinggi** daripada candle tepat di sebelah kiri **dan** candle tepat di sebelah kanannya. Kondisi ini menandakan tekanan beli sempat mencapai puncak lalu gagal dilanjutkan pada candle ketiga.'
              },
              {
                label: 'Swing Low Valid',
                detail: 'Satu candle tengah memiliki titik **Low lebih rendah** daripada candle tepat di sebelah kiri **dan** candle tepat di sebelah kanannya. Kondisi ini menandakan tekanan jual sempat mencapai titik terendah lalu gagal dilanjutkan pada candle ketiga.'
              },
              {
                label: 'Syarat Konfirmasi',
                detail: 'Swing High atau Swing Low baru dinyatakan sah **setelah candle ke-3 selesai ditutup (*Candle Close*)**. Candle yang masih berjalan belum boleh dilabeli sebagai swing resmi.'
              }
            ]
          }
        },
        {
          number: '7.2',
          heading: 'Tiga Kondisi Struktur Pasar: Bullish, Bearish, dan Konsolidasi',
          paragraphs: [
            'Dengan menghubungkan urutan Swing High dan Swing Low dari kiri ke kanan, pergerakan harga pada seluruh instrumen — termasuk Gold (`XAU/USD`) — terbagi menjadi tiga kondisi struktur:',
            '1. **Tren Naik (*Bullish Structure*):** Harga secara konsisten membentuk puncak lebih tinggi (**Higher High / HH**) diikuti lembah koreksi yang lebih tinggi daripada lembah sebelumnya (**Higher Low / HL**). 2. **Tren Turun (*Bearish Structure*):** Harga membentuk puncak pantulan lebih rendah (**Lower High / LH**) diikuti penembusan ke lembah baru yang lebih rendah (**Lower Low / LL**). 3. **Konsolidasi (*Sideways / Range*):** Harga bergerak mendatar di dalam rentang atas dan bawah yang relatif sejajar tanpa mencetak `HH` maupun `LL` baru. Di Gold, fase ini paling sering muncul pada **Sesi Asia** sebelum volume Eropa dan AS masuk.'
          ],
          table: {
            caption: 'Klasifikasi 3 Kondisi Struktur Pasar pada XAU/USD',
            headers: ['Kondisi Pasar', 'Urutan Swing', 'Dominasi Pasar', 'Prioritas Keputusan Trader'],
            rows: [
              ['Tren Naik (Bullish)', 'HH → HL → HH → HL', 'Pembeli mengendalikan arah; penurunan bersifat koreksi', 'Prioritaskan peluang BUY saat harga koreksi ke area Discount'],
              ['Tren Turun (Bearish)', 'LH → LL → LH → LL', 'Penjual mengendalikan arah; kenaikan bersifat koreksi', 'Prioritaskan peluang SELL saat harga koreksi ke area Premium'],
              ['Konsolidasi (Sideways)', 'High & Low sejajar', 'Akumulasi order; belum ada pihak yang menguasai arah', 'Hindari entry di tengah range; tunggu tembusan valid atau sweep batas luar']
            ]
          }
        },
        {
          number: '7.3',
          heading: 'Perbedaan Strong High/Low dan Weak High/Low',
          paragraphs: [
            'Dalam sebuah tren yang sedang berjalan, tidak setiap puncak dan lembah memiliki fungsi yang sama. Membedakan titik kuat (*Strong*) dan titik lemah (*Weak*) sangat penting untuk menentukan batas validitas struktur dan target harga:',
            '1. **Pada Tren Naik (`HH → HL → HH`):** Titik **Higher Low (`HL`)** yang menjadi asal dorongan hingga berhasil menembus puncak sebelumnya disebut **Strong Low** — titik ini melindungi kelanjutan tren naik dan menjadi batas invalidasi struktur. Sebaliknya, puncak terbaru (**Higher High / HH**) disebut **Weak High** karena dalam arus Bullish titik tersebut berprobabilitas tinggi untuk ditembus kembali oleh dorongan berikutnya. 2. **Pada Tren Turun (`LH → LL → LH`):** Titik **Lower High (`LH`)** yang menjadi asal penurunan hingga berhasil menembus lembah sebelumnya disebut **Strong High** (batas invalidasi tren turun), sedangkan lembah terbaru (**Lower Low / LL**) disebut **Weak Low** (target kelanjutan penurunan).'
          ],
          exampleBox: {
            title: 'Contoh Penentuan Strong Low dan Weak High di M15 XAU/USD',
            rows: [
              {
                label: 'Gelombang 1',
                detail: 'Gold naik dari `2.640,00` (Swing Low awal) ke `2.655,00` (Swing High pertama), lalu terkoreksi ke `2.646,00`.'
              },
              {
                label: 'Gelombang 2 (Terbentuknya Strong Low)',
                detail: 'Dari `2.646,00`, dorongan beli menembus dan menutup candle di `2.662,00` (melewati `2.655,00`). Titik **`2.646,00` resmi menjadi Strong Low**, sedangkan **`2.662,00` menjadi Weak High**.'
              },
              {
                label: 'Implikasi Analisis',
                detail: 'Selama harga bertahan di atas `2.646,00`, struktur tetap sah **Bullish**. Penurunan setelah `2.662,00` dibaca sebagai koreksi dengan target kelanjutan menembus Weak High `2.662,00`.'
              }
            ]
          }
        },
        {
          number: '7.4',
          heading: 'Menghindari Over-Labeling pada Koreksi Minor',
          paragraphs: [
            'Kesalahan umum saat mulai memetakan struktur adalah melabeli setiap 1–2 candle koreksi kecil sebagai perubahan arah tren. Akibatnya, chart dipenuhi label `HH/HL/LH/LL` yang saling bertentangan.',
            'Bedakan secara tegas antara **swing struktural utama** (gelombang yang benar-benar menghasilkan penembusan High atau Low sebelumnya) dengan **koreksi minor** di tengah perjalanan harga. Pada **Bab 08** kita akan menyatukan struktur ini lintas timeframe (`H4/H1`, `M15`, `M5`), lalu pada **Bab 10** kita akan membingkainya ke dalam *Dealing Range* agar struktur selalu terbaca rapi.'
          ],
          callout: {
            tone: 'info',
            title: 'Latihan Praktis Pemetaan Struktur',
            body: 'Buka chart XAU/USD timeframe M15 atau H1 tanpa indikator tambahan. Tandai 5 Swing High dan 5 Swing Low utama yang memenuhi aturan 3-candle, lalu klasifikasikan apakah rangkaiannya membentuk tren Bullish (`HH–HL`), Bearish (`LH–LL`), atau Konsolidasi.'
          }
        }
      ],
      keyTakeaways: [
        '**Swing High** valid = 1 candle tengah dengan `High` lebih tinggi dari candle kiri & kanan; **Swing Low** valid = 1 candle tengah dengan `Low` lebih rendah dari kiri & kanan (wajib menunggu candle ke-3 close).',
        'Struktur pasar terbagi menjadi 3 kondisi: **Bullish (`HH–HL`)**, **Bearish (`LH–LL`)**, dan **Konsolidasi** (High & Low sejajar).',
        '**Strong Low** (tren naik) atau **Strong High** (tren turun) adalah titik asal dorongan yang menembus struktur lama dan menjadi batas validitas tren, sedangkan **Weak High/Low** menjadi target kelanjutan.',
        'Fokus pada swing struktural utama yang menciptakan break struktur, bukan pada setiap 1–2 candle koreksi minor.'
      ],
      bridgeNext: 'Setelah mampu membaca struktur `HH–HL` dan `LH–LL` pada satu timeframe, tantangan berikutnya muncul ketika arah di `H1` tampak berbeda dari `M5`. Di **Bab 08**, kita mempelajari **Analisis Multi-Timeframe (Top-Down)** untuk menyatukan `H4/H1`, `M15`, dan `M5` secara terukur.',
      conceptBlocks: [
        {
          heading: 'Aturan 3-Candle Swing, HH/HL vs LH/LL & Strong/Weak Point',
          paragraphs: [
            'Swing High valid memiliki High lebih tinggi daripada candle kiri dan kanannya; Swing Low valid memiliki Low lebih rendah daripada kiri dan kanannya.',
            'Tren Naik membentuk HH–HL (Strong Low dilindungi, Weak High ditargetkan); Tren Turun membentuk LH–LL (Strong High dilindungi, Weak Low ditargetkan); Konsolidasi bergerak mendatar dalam range.'
          ]
        }
      ],
      mappingSteps: [
        'Buka chart XAU/USD bersih tanpa indikator agar gelombang harga terlihat jelas.',
        'Tandai Swing High dan Swing Low yang memenuhi aturan mekanis 3-candle fraktal.',
        'Identifikasi kondisi tren aktif (HH–HL Bullish, LH–LL Bearish, atau Sideways) lalu tandai Strong Point terakhir sebagai batas validitas struktur.'
      ],
      decisionTree: [
        {
          condition: 'Harga mencetak HH baru lalu terkoreksi, tetapi masih bertahan di atas Strong Low (HL) sebelumnya.',
          action: 'Struktur masih sah Bullish; perlakukan penurunan sebagai koreksi (pullback), bukan perubahan tren.'
        },
        {
          condition: 'Harga bergerak bolak-balik di antara batas atas dan bawah yang sejajar tanpa mencetak HH maupun LL baru.',
          action: 'Klasifikasikan sebagai Konsolidasi (Sideways) dan hindari membuka posisi di tengah range.'
        }
      ],
      failedCase: {
        context: 'Trader langsung membuka SELL hanya karena muncul 2 candle merah kecil di tengah tren naik M15 yang masih jauh di atas Strong Low.',
        whyFailed: 'Menganggap koreksi minor sebagai perubahan tren membuat trader melawan arus pembeli utama.'
      },
      validRules: [
        'Tunggu candle ke-3 selesai ditutup untuk mengonfirmasi Swing High/Low 3-candle.',
        'Gunakan Strong Low (tren naik) atau Strong High (tren turun) sebagai batas validitas struktur.'
      ],
      invalidRules: [
        'Melabeli candle yang masih berjalan (belum close) sebagai swing resmi.',
        'Menganggap setiap 1–2 candle koreksi sebagai tanda reversal tren penuh.'
      ],
      xauScenario: {
        context: 'Chart M15 XAU/USD naik dari 2.640 → 2.655 → koreksi 2.646 → tembus dan close di 2.662.',
        steps: [
          'Titik 2.646 menjadi Strong Low karena berhasil meluncurkan harga menembus puncak 2.655.',
          'Titik 2.662 menjadi Weak High yang menjadi target kelanjutan setelah koreksi selesai.'
        ]
      },
      goldenRules: [
        'Struktur pasar adalah dasar objektif pertama sebelum menerapkan konsep ICT lanjutan.'
      ],
      practiceCta: {
        label: 'Latih Baca Struktur di Simulator 100 Kasus',
        description: 'Uji ketepatan membedakan tren naik, tren turun, dan konsolidasi pada chart latihan XAU/USD.',
        href: 'trading-practice/index.html'
      },
      quiz: [
        {
          question: 'Menurut aturan mekanis 3-candle fraktal, kapan sebuah **Swing High** dinyatakan sah terbentuk?',
          options: [
            'Saat satu candle hijau terlihat panjang meskipun belum selesai ditutup',
            'Saat 1 candle tengah memiliki High lebih tinggi daripada candle tepat di kiri dan kanannya, dan candle ke-3 sudah selesai close',
            'Saat harga berada di atas garis Moving Average 200',
            'Setiap kali muncul satu candle merah kecil di M1'
          ],
          answerIndex: 1,
          explanation: 'Aturan 3-candle fraktal mensyaratkan High candle tengah tertinggi dibanding kiri & kanannya, serta terkonfirmasi setelah candle ke-3 close.'
        },
        {
          question: 'Pada struktur tren naik Gold (`2.640 → 2.655 → koreksi 2.646 → tembus 2.662`), titik harga `2.646` disebut sebagai apa?',
          options: [
            'Weak Low yang pasti segera ditembus ke bawah',
            'Strong Low — titik lembah kuat asal dorongan yang menembus puncak lama dan menjadi batas validitas tren naik',
            'Konsolidasi akhir pekan',
            'Area spread rollover'
          ],
          answerIndex: 1,
          explanation: 'Karena dorongan dari 2.646 berhasil menembus puncak lama 2.655, maka 2.646 berstatus Strong Low yang melindungi tren naik.'
        },
        {
          question: 'Dalam tren naik yang sehat (`HH–HL`), mengapa puncak terbaru (`HH`) disebut **Weak High**?',
          options: [
            'Karena harganya pasti langsung jatuh ke nol',
            'Karena dalam arus tren naik, puncak tersebut cenderung kembali ditembus oleh gelombang naik berikutnya setelah koreksi selesai',
            'Karena candle puncaknya selalu berwarna merah',
            'Karena tidak boleh dijadikan target Take Profit'
          ],
          answerIndex: 1,
          explanation: 'Weak High berarti puncak tersebut tidak menahan arus tren utama dan secara probabilitas tinggi ditargetkan untuk ditembus kembali.'
        },
        {
          question: 'Ketika harga XAU/USD terus bergerak bolak-balik di antara `2.646` dan `2.654` tanpa mencetak puncak lebih tinggi maupun lembah lebih rendah, kondisi apa yang sedang terjadi?',
          options: [
            'Tren Naik (Bullish HH–HL)',
            'Tren Turun (Bearish LH–LL)',
            'Konsolidasi (Sideways / Range) — pasar sedang akumulasi tanpa arah tren jelas',
            'Sinyal wajib membuka 5 posisi sekaligus di tengah range'
          ],
          answerIndex: 2,
          explanation: 'Puncak dan lembah yang sejajar dalam satu rentang menunjukkan konsolidasi; trader disiplin menunggu arah keluar atau sweep batas luar.'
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
      title: 'Multi-Timeframe (Top-Down): Menyatukan H4/H1, M15, dan M5 Tanpa Bingung',
      subtitle: 'Memahami sifat fraktal pasar lintas timeframe, pembagian tugas tegas tiga layar Top-Down, serta matriks keputusan saat timeframe besar dan kecil berbeda arah.',
      readMinutes: 10,
      diagramId: 'mtf-alignment',
      diagramAfterSection: 2,
      summary: 'Kuasai analisis Top-Down (H4/H1 sebagai peta arah, M15 sebagai struktur kerja, M5 sebagai konfirmasi presisi), sifat fraktal pasar, dan matriks sinkronisasi 3 timeframe.',
      bookSections: [
        {
          number: '8.1',
          heading: 'Mengapa Analisis Membutuhkan Multi-Timeframe (Top-Down Analysis)',
          paragraphs: [
            'Pada Bab 05 telah dijelaskan bahwa 1 candle `H1` tersusun dari 4 candle `M15` dan 12 candle `M5`. Dalam pengambilan keputusan trading, mengandalkan satu timeframe saja selalu menimbulkan keterbatasan struktural:',
            '1. **Hanya melihat timeframe kecil (`M5` / `M1`):** Detail pergerakan jangka pendek terlihat jelas, tetapi arah tren utama dan level penahanan besar di `H1/H4` tidak tampak sehingga mudah terjebak membuka posisi melawan arus besar. 2. **Hanya melihat timeframe besar (`D1` / `H4`):** Arah utama terlihat jelas, tetapi jarak Stop Loss struktural terlalu lebar (`$15–$30` di Gold) untuk eksekusi intraday.',
            'Solusi bakunya adalah **Top-Down Analysis**: selalu mulai membaca struktur dari **timeframe besar terlebih dahulu** untuk menetapkan arah dan target, lalu turun bertahap ke **timeframe lebih kecil** untuk mencari zona tunggu dan titik eksekusi yang presisi.'
          ]
        },
        {
          number: '8.2',
          heading: 'Sifat Fraktal Pasar: Perbedaan Tampilan Koreksi di H1 vs M5',
          paragraphs: [
            'Pasar keuangan bersifat **fraktal**, artinya struktur `HH–HL` dan `LH–LL` berulang di setiap skala waktu. Konsekuensi langsungnya: **satu fase koreksi sehat pada timeframe besar selalu tersusun dari satu tren mini lengkap pada timeframe kecil.**',
            'Perhatikan contoh perbandingan satu pergerakan Gold (`XAU/USD`) yang sama pada dua layar berbeda berikut:'
          ],
          exampleBox: {
            title: 'Satu Pergerakan Harga yang Sama di H1 vs M5 (XAU/USD)',
            rows: [
              {
                label: 'Tampilan di Layar H1 (Arah Utama)',
                detail: 'Gold naik kuat dari `2.640,00` ke `2.680,00` (`+$40`). Selanjutnya harga terkoreksi selama 2 jam menuju `2.658,00` — masih jauh di atas Strong Low `2.640,00`. Struktur H1 tetap **100% Bullish**.'
              },
              {
                label: 'Tampilan di Layar M5 (Detail Internal)',
                detail: 'Penurunan koreksi `$22` (`2.680 → 2.658`) selama 2 jam tersebut terdiri dari **24 batang candle M5** yang membentuk struktur turun rapi (`LH → LL → LH → LL`). Trader yang hanya memantau M5 keliru menganggap pasar sedang tren turun kuat lalu membuka SELL tepat di dasar koreksi H1.'
              },
              {
                label: 'Kelanjutan Pergerakan',
                detail: 'Saat harga menyentuh zona permintaan H1 di `2.658,00`, tekanan beli institusi kembali masuk dan mendorong harga naik ke `2.685,00`, menyapu seluruh posisi SELL counter-trend M5.'
              }
            ]
          },
          paragraphsAfter: [
            'Prinsip operasionalnya jelas: **ketika timeframe kecil (`M5`) bergerak berlawanan dengan timeframe besar (`H1/M15`), perlakukan gerak `M5` sebagai fase koreksi, bukan sinyal untuk melawan arus utama.** Tunggu hingga `M5` selesai terkoreksi di area kerja dan kembali berbalik searah dengan `H1/M15`.'
          ]
        },
        {
          number: '8.3',
          heading: 'Protokol 3-Layar Top-Down untuk Trading Intraday & Scalping Gold',
          paragraphs: [
            'Membuka terlalu banyak timeframe sekaligus dari `Monthly` hingga `M1` justru menghasilkan sinyal saling bertabrakan (*analysis paralysis*). Untuk trading intraday dan scalping XAU/USD (sejalan dengan panel 3-TF pada Cockpit Mapping Amy FX Pro), bagi peran secara tegas pada **tiga lapisan timeframe**:'
          ],
          table: {
            caption: 'Pembagian Peran 3 Lapisan Timeframe Top-Down XAU/USD',
            headers: ['Lapisan', 'Timeframe', 'Tugas Utama', 'Hal yang Dihindari'],
            rows: [
              ['1. Peta Besar (HTF)', 'H4 / H1', 'Menentukan arah arus utama (Bullish/Bearish) dan target Liquidity besar (PDH/PDL, Swing H1/H4)', 'Mencari titik entry langsung di H4 karena jarak Stop Loss terlalu lebar ($15–$30)'],
              ['2. Struktur Kerja (MTF)', 'M15', 'Membaca struktur intraday aktif, membingkai Dealing Range, dan menandai zona tunggu (POI)', 'Masuk posisi di tengah range sebelum harga mencapai zona POI atau saat M15 belum selaras'],
              ['3. Eksekusi Presisi (LTF)', 'M5', 'Mengamati reaksi harga di zona M15/H1 dan menunggu konfirmasi balik arah searah arus utama', 'Melawan arah H1/M15 hanya berdasarkan 2–3 candle cepat di M5']
            ]
          }
        },
        {
          number: '8.4',
          heading: 'Matriks Sinkronisasi: Kapan Eksekusi Penuh vs Kapan Wajib WAIT',
          paragraphs: [
            'Sebelum mengambil keputusan transaksi, cocokkan hubungan arah antara `H1`, `M15`, dan `M5` menggunakan tiga skenario objektif berikut:'
          ],
          exampleBox: {
            title: '3 Skenario Sinkronisasi H1 · M15 · M5',
            rows: [
              {
                label: 'Skenario 1: H1 Bullish + M15 Bullish + M5 Bullish (Selaras 3/3)',
                detail: '**Kualitas Tertinggi (A+).** Arus besar, struktur kerja, dan momentum eksekusi mendukung satu arah yang sama. Layak eksekusi penuh dengan risiko baku (0,5%–1%).'
              },
              {
                label: 'Skenario 2: H1 Bullish + M15 Bullish + M5 Bearish (Fase Koreksi)',
                detail: '**Status: SIAGA / TUNGGU.** Jangan membuka SELL melawan arah di M5. Biarkan M5 menyelesaikan penurunan menuju area Discount M15, lalu cari BUY setelah M5 berbalik kembali menjadi Bullish.'
              },
              {
                label: 'Skenario 3: H1 Bullish + M15 Bearish (Konflik Arah Utama)',
                detail: '**Status: WAIT.** H1 sedang mengalami koreksi dalam (*deep pullback*) atau melemah. Tunggu hingga M15 kembali selaras dengan H1, atau hingga H1 resmi mengonfirmasi perubahan struktur.'
              }
            ]
          },
          callout: {
            tone: 'warn',
            title: 'Risiko Melawan Arus Utama (Counter-Trend) di Gold',
            body: 'Pada instrumen bervolatilitas tinggi seperti Gold, posisi counter-trend di M5 yang melawan arah H1/M15 sangat rentan. Ketika aliran order institusi H1 kembali aktif, satu candle M5 dapat melompat $8 hingga $15 dalam beberapa menit dan langsung menembus Stop Loss.'
          }
        }
      ],
      keyTakeaways: [
        'Gunakan **Top-Down Analysis** berurutan: **H4/H1** (peta arah) → **M15** (struktur & zona kerja) → **M5** (konfirmasi eksekusi).',
        'Karena pasar bersifat **fraktal**, koreksi normal pada `H1` tampil sebagai tren penuh pada `M5` — hindari membuka posisi melawan arah HTF.',
        'Peluang kualitas tertinggi muncul saat **M5 menyelesaikan koreksi lalu berbalik selaras** dengan `H1` dan `M15` (sinkronisasi 3/3).',
        'Jika `H1` dan `M15` saling bertabrakan arah, keputusan paling rasional adalah **WAIT** sampai struktur kembali selaras.'
      ],
      bridgeNext: 'Setelah memahami penyelarasan `H4/H1`, `M15`, dan `M5`, langkah krusial berikutnya adalah memastikan apakah penembusan sebuah Swing High atau Swing Low benar-benar valid atau sekadar jebakan. Di **Bab 09**, kita membedah aturan mekanis **Break of Structure (BOS) Valid vs Liquidity Sweep**.',
      conceptBlocks: [
        {
          heading: 'Alur Top-Down H4/H1 → M15 → M5 & Sifat Fraktal Pasar',
          paragraphs: [
            'H4/H1 menentukan arah arus utama dan target besar, M15 membingkai struktur kerja dan zona tunggu, sedangkan M5 bertugas mencari konfirmasi saat harga tiba di zona M15.',
            'Koreksi pada H1 selalu terlihat seperti tren penuh pada M5; trader disiplin menunggu M5 berbalik kembali searah H1/M15 daripada melawan arus utama.'
          ]
        }
      ],
      mappingSteps: [
        'Buka H4/H1 terlebih dahulu untuk menentukan apakah arus besar sedang Bullish, Bearish, atau Range.',
        'Turun ke M15 untuk membaca struktur kerja aktif dan menandai area tunggu searah H1.',
        'Turun ke M5 hanya saat harga sudah menyentuh area M15 untuk menunggu konfirmasi searah H1/M15.'
      ],
      decisionTree: [
        {
          condition: 'H1 Bullish dan M15 Bullish, tetapi M5 sedang turun membentuk LH–LL menuju area M15.',
          action: 'Hindari SELL counter-trend di M5. Tunggu M5 selesai terkoreksi di area M15 lalu berbalik Bullish untuk mencari BUY.'
        },
        {
          condition: 'H1 dan M15 saling berlawanan arah tanpa struktur jelas.',
          action: 'Pilih WAIT hingga M15 kembali selaras dengan arah H1 atau H1 resmi berpindah struktur.'
        }
      ],
      failedCase: {
        context: 'Trader hanya memantau layar M5, melihat penurunan $18 selama 1,5 jam, lalu membuka SELL tepat saat harga menyentuh zona beli H1.',
        whyFailed: 'Tidak mengecek H1 bahwa penurunan M5 tersebut hanyalah koreksi dalam tren naik H1; saat pembeli H1 masuk kembali, posisi SELL langsung terkena SL.'
      },
      validRules: [
        'Selalu baca chart dari timeframe besar ke kecil (Top-Down) sebelum mengambil keputusan.',
        'Prioritaskan setup ketika H1, M15, dan M5 kembali selaras ke satu arah.'
      ],
      invalidRules: [
        'Menentukan arah utama hanya dari chart M5 atau M1.',
        'Melawan arus M15/H1 di M5 saat koreksi mendekati zona permintaan HTF.'
      ],
      xauScenario: {
        context: 'H1 Gold naik 2.640 → 2.680 lalu koreksi ke 2.658; di M5 koreksi tampil sebagai tren turun.',
        steps: [
          'Pertahankan bias H1 Bullish selama harga berada di atas Strong Low 2.640.',
          'Pantau M5 saat harga tiba di 2.658: tunggu M5 berhenti mencetak LL dan berbalik naik sebelum membuka BUY.'
        ]
      },
      goldenRules: [
        'Timeframe besar menetapkan arah utama; timeframe kecil menyediakan presisi eksekusi searah timeframe besar.'
      ],
      practiceCta: {
        label: 'Bandingkan H1, M15 & M5 di Cockpit Mapping',
        description: 'Amati bagaimana panel 3-TF (H1, M15, M5) menyelaraskan arah Gold secara real-time.',
        href: '../mapping/index.html'
      },
      quiz: [
        {
          question: 'Mengapa penurunan koreksi `$22` di chart `H1` yang masih Bullish sering membuat trader pemula keliru membuka SELL?',
          options: [
            'Karena broker menonaktifkan chart H1',
            'Karena sifat fraktal pasar: koreksi 2 jam di H1 tampil sebagai tren turun rapi (`LH–LL`) sepanjang 24 candle di layar M5',
            'Karena M5 selalu lebih dominan daripada H1',
            'Karena Gold tidak pernah mengalami koreksi'
          ],
          answerIndex: 1,
          explanation: 'Satu fase koreksi pada HTF (H1) tersusun dari tren mini pada LTF (M5). Tanpa mengecek H1, trader M5 rawan menjual tepat di dasar koreksi.'
        },
        {
          question: 'Dalam protokol 3-layar Top-Down (`H4/H1 → M15 → M5`), apa tugas utama timeframe **M5**?',
          options: [
            'Menentukan arah tren mingguan dan bulanan',
            'Mengamati reaksi harga dan menunggu konfirmasi balik arah saat harga sudah tiba di area kerja M15/H1',
            'Menggantikan seluruh analisis H1 dan M15',
            'Menentukan jadwal tutup akhir pekan'
          ],
          answerIndex: 1,
          explanation: 'H4/H1 menetapkan arah utama, M15 membingkai struktur & area tunggu, dan M5 digunakan untuk konfirmasi presisi di area tersebut.'
        },
        {
          question: 'Kondisi layar menunjukkan: **H1 Bullish**, **M15 Bullish**, namun **M5 sedang turun (Bearish)** mendekati zona tunggu M15. Apa tindakan paling tepat?',
          options: [
            'Segera buka SELL besar di M5 karena candle merah sedang kuat',
            'SIAGA / TUNGGU: biarkan M5 menyelesaikan koreksinya ke area M15, lalu cari peluang BUY setelah M5 berbalik naik searah H1/M15',
            'Menutup akun trading',
            'Membuka BUY dan SELL bersamaan pada harga yang sama'
          ],
          answerIndex: 1,
          explanation: 'M5 yang turun dalam arus H1/M15 Bullish adalah koreksi sehat. Tunggu M5 kembali selaras Bullish untuk setup probabilitas tinggi.'
        },
        {
          question: 'Manakah kondisi sinkronisasi Multi-Timeframe yang memberikan kualitas setup tertinggi (A+)?',
          options: [
            'H1 Bullish, M15 Bearish, M5 Sideways',
            'H1, M15, dan M5 ketiganya selaras ke satu arah yang sama',
            'Hanya melihat M1 tanpa memperhatikan H1 maupun M15',
            'Saat H1 dan M15 saling bertabrakan menjelang rilis data CPI'
          ],
          answerIndex: 1,
          explanation: 'Keselarasan 3/3 (H1 + M15 + M5 searah) memastikan arus besar, struktur kerja, dan momentum eksekusi saling mendukung.'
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
      subtitle: 'Cara membedakan Break of Structure (BOS) yang valid dengan Liquidity Sweep (breakout palsu), ciri-ciri keduanya, serta langkah praktis agar tidak terjebak di chart XAU/USD.',
      readMinutes: 10,
      diagramId: 'bos-vs-sweep',
      diagramAfterSection: 2,
      summary: 'Pahami perbedaan Break of Structure (BOS) Valid dengan Liquidity Sweep melalui tabel perbandingan, ciri-ciri masing-masing, cara praktis menghindari jebakan breakout palsu, kasus transisi di Gold, dan studi kasus XAU/USD.',
      bookSections: [
        {
          number: '9.1',
          heading: 'Pengertian dan Perbandingan BOS Valid vs Liquidity Sweep',
          paragraphs: [
            'Dalam analisis teknikal ICT, membedakan **Break of Structure (BOS) yang valid** dengan **Liquidity Sweep (breakout palsu)** adalah kunci utama agar kamu tidak terjebak menjadi likuiditas pasar.',
            'Secara singkat, **BOS Valid** terjadi ketika harga menutup **badan candle (*Body Close*)** di atas Swing High atau di bawah Swing Low sebelumnya dengan momentum kuat. Sebaliknya, **Liquidity Sweep** terjadi ketika harga hanya menembus level tersebut menggunakan **sumbu (*Wick*)**, lalu badan candle ditutup kembali di dalam area lama dan harga segera berbalik arah.'
          ],
          table: {
            caption: 'Perbandingan Break of Structure (BOS) Valid vs Liquidity Sweep',
            headers: ['Karakteristik', 'Break of Structure (BOS) Valid', 'Liquidity Sweep (Breakout Palsu)'],
            rows: [
              ['Penutupan Candle', 'Badan candle (**Body**) menutup penuh melewati level struktur (Swing High atau Swing Low)', 'Harga hanya menembus level menggunakan sumbu (**Wick**), lalu Body ditutup kembali di dalam area lama'],
              ['Momentum & Volume', 'Diikuti candle berbadan besar (**Displacement**) dan sering meninggalkan **Fair Value Gap (FVG)**', 'Terjadi penolakan (*rejection*) tajam dan cepat setelah menyentuh area Liquidity'],
              ['Tujuan Pasar', 'Mengonfirmasi kelanjutan tren (*trend continuation*) ke arah baru', 'Mengambil pesanan Stop Loss trader ritel (*stop hunt*) sebelum bergerak ke arah sebenarnya'],
              ['Reaksi Harga Berikutnya', 'Harga biasanya melakukan pullback sehat ke area **Order Block** atau **FVG**, lalu melanjutkan tren', 'Harga langsung berbalik arah secara agresif dan menembus struktur berlawanan (memicu **Market Structure Shift / MSS**)']
            ]
          }
        },
        {
          number: '9.2',
          heading: 'Ciri-Ciri Break of Structure (BOS) yang Valid',
          paragraphs: [
            'BOS Valid menandakan bahwa pembeli (*buyer*) atau penjual (*seller*) benar-benar memegang kendali dan siap mendorong harga lebih jauh. Berikut ciri utama yang perlu kamu periksa:',
            '1. **Body Close (Wajib):** Pastikan ada minimal satu candle pada timeframe yang kamu gunakan yang menutup badannya di luar titik tertinggi atau terendah sebelumnya. Jika yang melewati level hanya sumbu (*wick*), struktur belum dianggap patah secara valid.',
            '2. **Adanya Displacement:** Pergerakan penembusan terlihat impulsif dan bertenaga dengan badan candle yang besar, bukan merangkak perlahan menggunakan deretan candle kecil yang lemah.',
            '3. **Meninggalkan Imbalance (FVG):** Dorongan penembusan yang kuat sering menyisakan celah ketidakseimbangan harga (*Fair Value Gap*) yang nantinya menjadi area ideal untuk mencari peluang entry saat harga melakukan pullback.',
            '4. **Didukung Candle Berikutnya (*Follow-Through*):** Setelah candle penembus ditutup di luar level, candle berikutnya bertahan di area baru atau hanya melakukan koreksi ringan — bukan langsung berbalik tajam masuk kembali ke dalam rentang harga lama.'
          ]
        },
        {
          number: '9.3',
          heading: 'Ciri-Ciri Liquidity Sweep (Breakout Palsu)',
          paragraphs: [
            'Liquidity Sweep adalah jebakan klasik di mana pelaku pasar besar mencari kumpulan Stop Loss di atas resistance atau di bawah support agar pesanan besar mereka bisa terisi. Di atas Swing High berkumpul Stop Loss posisi SELL sekaligus Buy Stop trader breakout, sedangkan di bawah Swing Low berkumpul Stop Loss posisi BUY dan Sell Stop.',
            'Berikut ciri-ciri Liquidity Sweep yang paling sering muncul di chart Gold (`XAU/USD`):',
            '1. **Sumbu Panjang (*Long Wick*):** Harga menembus Swing High atau Swing Low hanya beberapa pips/poin untuk menyapu Stop Loss, lalu ditarik kembali dengan cepat sebelum candle ditutup sehingga meninggalkan wick panjang.',
            '2. **Terjadi di Area Liquidity Jelas:** Sangat sering muncul di puncak sejajar (*Equal Highs / EQH*), dasar sejajar (*Equal Lows / EQL*), Swing High/Low mencolok, atau level tertinggi dan terendah hari sebelumnya (`PDH` / `PDL`).',
            '3. **Diikuti Pembalikan Cepat (MSS):** Setelah menyapu Liquidity, harga tidak melanjutkan tren ke arah tembusan, melainkan berbalik cepat dan mematahkan struktur internal ke arah sebaliknya (*Market Structure Shift / MSS*).'
          ]
        },
        {
          number: '9.4',
          heading: 'Cara Praktis Menghindari Jebakan Liquidity Sweep',
          paragraphs: [
            'Agar tidak sering masuk posisi tepat di ujung breakout palsu, terapkan lima langkah praktis berikut setiap kali harga mendekati Swing High atau Swing Low:',
            '1. **Tunggu Penutupan Candle (*Candle Close*):** Jangan terburu-buru masuk pasar (*FOMO*) saat harga baru saja menembus garis struktur sementara candle masih berjalan. Tunggu hingga waktu candle benar-benar selesai dan resmi tertutup.',
            '2. **Perhatikan Timeframe Lebih Tinggi (HTF):** Jika penembusan terjadi tepat saat harga menyentuh area penting timeframe besar (seperti `H4/H1 Order Block`, `FVG HTF`, atau `PDH/PDL`), kemungkinan besar itu adalah Liquidity Sweep, bukan BOS kelanjutan.',
            '3. **Cari Konfirmasi Kedua (Retest & Reaksi):** Setelah terjadi BOS Valid, jangan langsung mengejar harga di ujung candle. Tunggu harga melakukan koreksi (*pullback*) ke area Order Block atau FVG dan menunjukkan reaksi penolakan sebelum membuka posisi.',
            '4. **Waspadai Penutupan Body Terlalu Tipis (*Weak Break*):** Pada Gold, jika badan candle hanya ditutup tipis sekali melewati level (`< $0,30` atau `< 3 pips`) disertai sumbu penolakan yang jauh lebih panjang dari badannya, jangan langsung menyimpulkan BOS kuat. Tunggu 1 candle berikutnya untuk memastikan apakah harga benar-benar bertahan di luar level.',
            '5. **Kenali Perubahan Status pada Candle Kedua:** Jika candle pertama hanya menyapu level dengan wick, tetapi candle kedua mendorong kuat dan menutup **Body penuh** di atas puncak candle pertama, maka statusnya berubah dari Liquidity Sweep menjadi **BOS Valid**. Sebaliknya, jika candle kedua langsung bergerak menjauh kembali ke dalam area lama, maka candle pertama terkonfirmasi sebagai **Liquidity Sweep**.'
          ],
          callout: {
            tone: 'warn',
            title: 'Jangan Menyimpulkan BOS Sebelum Candle Ditutup',
            body: 'Pada timeframe M15 XAU/USD, candle yang tampak naik `+$4,00` di atas Swing High pada menit ke-10 masih bisa berbalik penuh sebelum menit ke-15 berakhir hingga hanya menyisakan sumbu atas panjang. **BOS Valid hanya sah setelah candle resmi ditutup.**'
          }
        },
        {
          number: '9.5',
          heading: 'Studi Kasus XAU/USD pada Level Swing High 2.660,00',
          paragraphs: [
            'Perhatikan bagaimana satu level Swing High yang sama (`2.660,00`) pada chart M15 Gold menghasilkan dua keputusan trading yang berlawanan berdasarkan cara penutupan candle-nya:'
          ],
          exampleBox: {
            title: 'Dua Skenario pada Swing High 2.660,00 (M15 XAU/USD)',
            rows: [
              {
                label: 'Skenario A — BOS Valid (Kelanjutan Tren Naik)',
                detail: 'Candle M15 menembus `2.660,00` dengan body besar dan **ditutup (*Close*) di `2.663,80`** sambil meninggalkan Bullish FVG di `2.658,50 – 2.661,00`. Pembeli terkonfirmasi memegang kendali. **Tindakan:** Struktur Bullish berlanjut; hindari mengejar BUY di `2.663,80`, lalu tunggu pullback sehat ke area FVG/Order Block untuk mencari peluang BUY.'
              },
              {
                label: 'Skenario B — Liquidity Sweep (Breakout Palsu)',
                detail: 'Candle M15 sempat naik ke High `2.662,90` (menyapu Stop Loss di atas `2.660,00`), lalu langsung ditarik turun hingga **ditutup (*Close*) di `2.658,40`** dengan wick atas `$4,50`. **Tindakan:** Jangan membuka BUY breakout; amati pembalikan arah turun dan tunggu konfirmasi **MSS Bearish** di timeframe eksekusi (`M5`) sebelum mencari peluang SELL.'
              }
            ]
          }
        }
      ],
      keyTakeaways: [
        '**BOS Valid** terjadi ketika **badan candle (*Body Close*)** menutup penuh melewati Swing High atau Swing Low sebelumnya dengan momentum kuat (**Displacement**) dan sering meninggalkan **FVG**.',
        '**Liquidity Sweep** terjadi ketika hanya **sumbu (*Wick*)** yang menembus level untuk menyapu Stop Loss sementara badan candle ditutup kembali di dalam area lama.',
        'Selalu tunggu **penutupan candle (*Candle Close*)**, cek konteks **HTF**, dan cari konfirmasi kedua saat retest agar tidak terjebak FOMO di ujung breakout palsu.',
        'Penutupan body tipis (`< $0,30` di Gold) dengan sumbu panjang perlu dikonfirmasi 1 candle berikutnya; sedangkan jika candle kedua menutup body tegas melewati puncak sweep pertama, statusnya berubah menjadi BOS Valid.'
      ],
      bridgeNext: 'Setelah bisa membedakan penembusan valid (`BOS`) dari breakout palsu (`Liquidity Sweep`), langkah berikutnya adalah membingkai rentang harga aktif setelah BOS agar area koreksi dan target selalu jelas. Di **Bab 10**, kita mempelajari **Dealing Range: Arena Eksternal (ERL) vs Internal (IRL)**.',
      conceptBlocks: [
        {
          heading: 'BOS Valid (Body Close) vs Liquidity Sweep (Wick-Only)',
          paragraphs: [
            'BOS Valid membutuhkan badan candle (Body Close) menutup penuh melewati Swing High atau Swing Low sebelumnya dengan momentum (Displacement) untuk mengonfirmasi kelanjutan tren.',
            'Liquidity Sweep hanya menembus level dengan sumbu (Wick) lalu menutup body kembali di dalam area lama untuk mengambil Stop Loss sebelum berbalik arah memicu MSS.'
          ]
        }
      ],
      mappingSteps: [
        'Tarik garis horizontal tepat di ujung Swing High atau Swing Low yang sedang diuji.',
        'Tunggu candle benar-benar selesai ditutup (Candle Close) sebelum mengambil kesimpulan.',
        'Cek posisi penutupan: Body penuh di luar level + Displacement = BOS Valid; hanya Wick di luar sementara Body kembali di dalam = Liquidity Sweep.',
        'Periksa lokasi HTF (PDH/PDL, Order Block, atau FVG H1/H4) dan tunggu pullback/retest sebagai konfirmasi kedua sebelum entry.'
      ],
      decisionTree: [
        {
          condition: 'Candle M15 menembus Swing High dengan wick $3 lalu body ditutup kembali di bawah Swing High.',
          action: 'Itu Liquidity Sweep (breakout palsu), bukan BOS. Jangan BUY breakout dan pantau konfirmasi pembalikan (MSS Bearish).'
        },
        {
          condition: 'Candle M15 menutup body penuh $3,50 di atas Swing High sebelumnya sambil meninggalkan FVG.',
          action: 'Itu Bullish BOS Valid. Tandai struktur baru dan tunggu pullback sehat ke area FVG/Order Block untuk peluang BUY.'
        }
      ],
      failedCase: {
        context: 'Trader langsung membuka BUY pada menit ke-9 candle M15 karena harga sedang berada di atas Swing High 2.660,00.',
        whyFailed: 'Saat menit ke-15 berakhir, candle ditutup di 2.658,40 (Liquidity Sweep); posisi BUY terbuka tepat di ujung sumbu penolakan.'
      },
      validRules: [
        'Selalu tunggu Candle Close untuk membedakan BOS Valid dan Liquidity Sweep.',
        'Akui BOS Valid jika Body Close tegas melewati level swing sebelumnya dengan momentum (Displacement).'
      ],
      invalidRules: [
        'Menyebut penembusan sumbu (wick-only) sebagai Break of Structure.',
        'Masuk posisi breakout saat candle masih berjalan sebelum ditutup.'
      ],
      xauScenario: {
        context: 'Swing High M15 Gold berada di 2.660,00.',
        steps: [
          'Jika candle close di 2.663,80 (Body di atas 2.660,00 + FVG) → BOS Valid Bullish, tunggu pullback untuk BUY.',
          'Jika candle sempat ke 2.662,90 lalu close di 2.658,40 → Liquidity Sweep, hindari BUY dan pantau MSS Bearish.'
        ]
      },
      goldenRules: [
        'Sumbu (wick) hanya mengambil likuiditas; penutupan badan candle (Body Close) yang menentukan arah penerimaan harga.'
      ],
      practiceCta: {
        label: 'Uji Mata: BOS Valid vs Sweep di Latihan Kasus',
        description: 'Latih ketepatan membedakan Body Close BOS dan Wick Sweep pada skenario chart Gold nyata.',
        href: 'trading-practice/index.html'
      },
      quiz: [
        {
          question: 'Apa syarat utama agar penembusan Swing High diakui sebagai **Break of Structure (BOS) Valid**?',
          options: [
            'Cukup ujung sumbu (wick) menyentuh $0,50 di atas Swing High',
            'Badan candle (Body) harus selesai ditutup (Close) melewati Swing High sebelumnya dengan momentum kuat',
            'Harga bergerak cepat di menit ke-3 meski candle belum ditutup',
            'Indikator RSI melewati angka 70'
          ],
          answerIndex: 1,
          explanation: 'Dalam ICT, BOS hanya sah apabila badan candle (Body Close) ditutup penuh melewati swing sebelumnya setelah candle resmi close.'
        },
        {
          question: 'Swing High M15 XAU/USD berada di `2.660,00`. Candle M15 sempat naik ke `2.663,20`, namun saat menit ke-15 selesai candle ditutup di `2.658,70`. Peristiwa apa ini?',
          options: [
            'Bullish BOS Valid yang sangat kuat',
            'Liquidity Sweep (breakout palsu) karena hanya wick yang melewati 2.660 sementara body ditutup kembali di dalam area lama',
            'Konsolidasi pasar tutup',
            'Sinyal wajib BUY tanpa Stop Loss'
          ],
          answerIndex: 1,
          explanation: 'Hanya sumbu (wick) yang menembus 2.660 sementara body ditutup di 2.658,70 — ini adalah ciri utama Liquidity Sweep.'
        },
        {
          question: 'Mengapa kamu tidak boleh menyimpulkan BOS pada menit ke-10 saat candle M15 masih berjalan?',
          options: [
            'Karena MT5 melarang eksekusi di menit ke-10',
            'Karena sebelum candle benar-benar ditutup, harga masih bisa berbalik penuh dan hanya menyisakan sumbu Liquidity Sweep',
            'Karena menit ke-10 tidak memiliki spread',
            'Karena BOS hanya berlaku pada hari Jumat'
          ],
          answerIndex: 1,
          explanation: 'Status BOS atau Liquidity Sweep hanya sah ditentukan dari harga Close resmi setelah durasi candle selesai.'
        },
        {
          question: 'Jika candle pertama hanya menyapu Swing High dengan sumbu (wick), lalu candle kedua mendorong kuat dan **menutup body penuh** di atas puncak candle pertama, bagaimana statusnya?',
          options: [
            'Tetap Liquidity Sweep selamanya walaupun harga naik $30',
            'Harga terkonfirmasi diterima di luar level — statusnya berubah menjadi BOS Valid',
            'Chart sedang error dan perlu dimulai ulang',
            'Pasar otomatis masuk mode sideways'
          ],
          answerIndex: 1,
          explanation: 'Jika candle berikutnya menutup body secara tegas melampaui puncak sweep pertama, penerimaan harga terjadi dan struktur sah berlanjut (BOS).'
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
            'Dalam pendekatan institusional seperti **Smart Money Concepts (SMC)** dan metodologi **Inner Circle Trader (ICT)**, pergerakan harga tidak dipandang sebagai pergerakan acak atau sekadar pantulan indikator. Harga digerakkan oleh algoritma pengiriman harga (*price delivery*) yang memiliki dua tujuan utama: **mengambil likuiditas** dan **menyeimbangkan ketidakefisienan harga**.',
            'Pada instrumen **Gold (XAUUSD)** yang memiliki volatilitas tinggi, spread dinamis, serta sumbu (*wick*) manipulasi yang panjang—terutama saat pembukaan sesi London dan New York—memahami **Dealing Range**, **IRL**, dan **ERL** adalah fondasi utama agar trader tidak menjadi "likuiditas" itu sendiri.',
            '**Dealing Range** adalah rentang harga spesifik (batas atas/High dan batas bawah/Low) di mana algoritma pasar sedang bekerja untuk mendistribusikan atau mengakumulasi order sebelum melakukan ekspansi ke arah berikutnya. Secara sederhana, Dealing Range adalah "kotak arena" atau peta kerja harga saat ini. Selama harga belum keluar dan membentuk struktur baru yang valid, seluruh fluktuasi harga di dalam kotak tersebut hanyalah proses *rebalancing* (penyeimbangan) dan pengumpulan bahan bakar (likuiditas).',
            '**Syarat Terbentuknya Dealing Range yang Valid:** Tidak semua swing high dan swing low adalah Dealing Range. Agar valid, khususnya pada XAUUSD, sebuah Dealing Range harus memenuhi kriteria berikut: 1. **Liquidity Sweep (Pengambilan Likuiditas):** Rentang dimulai ketika harga menyapu (*sweep*) titik tinggi lama (**Buy-Side Liquidity / BSL**) atau titik rendah lama (**Sell-Side Liquidity / SSL**). 2. **Displacement (Pergerakan Impulsif):** Setelah menyapu likuiditas, harga bergerak cepat dan agresif ke arah berlawanan dengan candle berbadan besar yang meninggalkan **Fair Value Gap (FVG)** atau *imbalance*. 3. **Break of Structure / Reaching Opposing Liquidity:** Pergerakan impulsif tersebut menembus struktur internal (**Market Structure Shift / MSS**) atau mencapai titik likuiditas di sisi berlawanan, lalu mulai melambat untuk melakukan koreksi (*retracement*).',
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
            'Di dalam dan di sekitar Dealing Range, terdapat dua jenis likuiditas yang saling berkaitan erat: **ERL** dan **IRL**.',
            '**A. External Range Liquidity (ERL):** ERL adalah likuiditas yang berada di batas luar (ekstrem) dari sebuah Dealing Range. Ini adalah tempat di mana kumpulan pesanan Stop Loss trader ritel dan pesanan Breakout (*Buy Stop / Sell Stop*) menumpuk. Bentuk-bentuk ERL meliputi:',
            '• **Range High / Old High:** Menyimpan **Buy-Side Liquidity (BSL)**.',
            '• **Range Low / Old Low:** Menyimpan **Sell-Side Liquidity (SSL)**.',
            '• **Equal Highs (EQH) & Equal Lows (EQL):** Titik *double top/bottom* yang terlihat seperti *support/resistance* kuat bagi trader ritel, sehingga menyimpan likuiditas sangat besar bagi Smart Money.',
            '• **Key Session/Timeframe Levels:** Previous Day High/Low (`PDH/PDL`), Previous Week High/Low (`PWH/PWL`), serta Asian/London Session High & Low.',
            '**B. Internal Range Liquidity (IRL):** IRL adalah area likuiditas atau ketidakefisienan harga yang berada di dalam batas Dealing Range (di antara titik terendah dan tertinggi rentang tersebut).',
            '**Catatan Teknis Penting:** Terdapat dua nuansa definisi IRL yang sering ditemui dalam komunitas trading, dan memahami keduanya akan membuat analisis Anda jauh lebih tajam: 1. **Perspektif ICT Murni (Imbalance):** IRL merujuk utamanya pada **Fair Value Gap (FVG)**—baik **BISI** (*Bullish FVG*) maupun **SIBI** (*Bearish FVG*)—serta **Order Block (OB)** atau *Volume Imbalance* yang berada di dalam Dealing Range. Ini adalah area yang harus "diisi ulang" atau dimitigasi oleh algoritma. 2. **Perspektif SMC Modern (Internal Structure):** Selain FVG/OB, titik-titik Swing High dan Swing Low kecil yang terbentuk di dalam Dealing Range (*Internal Swing Points*) juga dianggap sebagai likuiditas internal atau **Inducement (IDM)**. Harga sering menyapu *internal swing* ini terlebih dahulu sebelum benar-benar menyentuh FVG/OB terdalam di zona Discount/Premium.'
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
              ['Tujuan Algoritma', '**Rebalancing / Mitigation:** Menyeimbangkan harga yang tidak efisien dan mengisi ulang order institusi.', '**Liquidity Purge / Expansion:** Mengumpulkan volume likuiditas besar (Stop Loss & Breakout orders) untuk mendorong atau membalikkan harga.'],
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
            'Inti dari pemahaman Dealing Range adalah hukum pergerakan harga yang bersifat siklis. Harga selalu bergerak dari satu jenis likuiditas ke jenis likuiditas lainnya: **`ERL → IRL → ERL`**, atau dalam bentuk kebalikannya: **`IRL → ERL → IRL`**.',
            '**Cara Membaca Siklus Ini untuk Menentukan Bias (Draw on Liquidity):**',
            '1. **Jika Harga Baru Saja Menyapu ERL:** Contoh pada XAUUSD timeframe `H4`, harga baru saja menyapu *Previous Day Low* (`ERL / SSL`) lalu ditutup kembali di atas level tersebut (*rejection/sweep*). **Ekspektasi:** Karena likuiditas eksternal sudah diambil, magnet harga berikutnya (*Draw on Liquidity*) adalah **IRL terdekat** di dalam Dealing Range (misalnya *Bearish FVG* di area Premium).',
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
            '1. **Terkecoh Turtle Soup (Fake Breakout pada ERL):** Saat harga mencapai ERL (*Range High/Low*), Gold sangat sering menembus level tersebut sejauh `20 – 50 pips` hanya untuk mengambil likuiditas, lalu berbalik arah drastis. Perhatikan **Body Close**, bukan sekadar *wick*. Penutupan candle di dalam range setelah menyapu ERL adalah sinyal pembalikan kuat, bukan kelanjutan tren.',
            '2. **Mengabaikan Inducement di Dalam Dealing Range:** Jika terdapat dua FVG di zona Discount (satu di dekat `50%` dan satu lagi di dekat `70% – 79%` / *Optimal Trade Entry*), Gold sangat sering menembus FVG pertama untuk memicu Stop Loss trader yang terburu-buru, baru kemudian memantul dari FVG yang lebih dalam.',
            '3. **Tidak Memperhatikan Waktu (Killzones):** Pergerakan dari IRL menuju ERL paling bersih terjadi pada **London Open (`14:00–17:00 WIB`)** dan **New York Open (`19:00–22:00 WIB`)**. Di luar jam ini (seperti sesi Asia atau NY Lunch), harga cenderung berkonsolidasi di tengah Dealing Range.',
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
        '**Dealing Range** yang valid di XAUUSD wajib memenuhi 3 syarat: **Liquidity Sweep (BSL/SSL)**, **Displacement** berbadan besar yang meninggalkan FVG, dan **MSS / mencapai likuiditas berlawanan**, lalu dibagi dengan garis `50%` menjadi **Premium (`> 50%`)** dan **Discount (`< 50%`)**.',
        '**ERL** berada di batas luar range (`BSL/SSL`, `EQH/EQL`, `PDH/PDL`, `PWH/PWL`, `Asia/London H-L`) sebagai target profit/pemicu sweep, sedangkan **IRL** berada di dalam range mencakup perspektif ICT (`FVG/IFVG/OB`) sekaligus perspektif SMC (*Internal Swing* / **Inducement**).',
        'Harga bergerak siklis mengikuti hukum **`ERL → IRL → ERL`**: setelah menyapu ERL, harga cenderung terkoreksi menuju IRL; setelah memitigasi IRL di zona yang tepat, magnet harga berikutnya adalah ERL di sisi berlawanan.',
        'Waspadai 4 jebakan utama Gold (**Turtle Soup** perhatikan *Body Close*, **Inducement** FVG dangkal dekat `50%`, jam di luar **Killzones** London/NY, dan **Seek and Destroy** saat NFP/CPI/FOMC), serta selalu penuhi 4 checklist eksekusi sebelum entry.'
      ],
      bridgeNext: 'Setelah memahami Dealing Range, perbedaan IRL vs. ERL, siklus `ERL → IRL → ERL`, serta jebakan khusus di XAUUSD, langkah selanjutnya adalah memetakan seluruh titik kumpulan Stop Loss yang menjadi magnet utama Gold. Di **Bab 11**, kita mendalami **Peta Liquidity Gold (`BSL/SSL`, `EQH/EQL`, `PDH/PDL`, `PWH/PWL`, dan `Asia Range`)**.',
      conceptBlocks: [
        {
          heading: 'Dealing Range, IRL vs. ERL & Hukum Siklus ERL → IRL → ERL',
          paragraphs: [
            'Dealing Range yang valid di XAUUSD dimulai dari Liquidity Sweep, diikuti Displacement yang meninggalkan FVG, lalu MSS/mencapai likuiditas berlawanan dan dibagi menjadi Premium (>50%), EQ (50%), serta Discount (<50%).',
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
        'Pastikan Dealing Range memenuhi 3 syarat valid: Liquidity Sweep, Displacement ber-FVG, dan MSS / mencapai likuiditas berlawanan.',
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
            '**Liquidity Sweep (BSL/SSL)**, **Displacement** berbadan besar yang meninggalkan FVG, serta **MSS / mencapai likuiditas berlawanan**',
            'Dua candle M1 berturut-turut dengan warna sama di sesi Asia',
            'Jarak harga tepat 10 pips tanpa perlu melihat struktur pasar'
          ],
          answerIndex: 1,
          explanation: 'Tidak semua swing high dan swing low adalah Dealing Range. Dealing Range valid di XAUUSD diawali Liquidity Sweep, diikuti Displacement ber-FVG, lalu menembus struktur internal (MSS) atau mencapai likuiditas berlawanan.'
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
                detail: '*Previous Week High / Low* — batas likuiditas mingguan utama.'
              },
              {
                label: 'PDH / PDL',
                detail: '*Previous Day High / Low* — batas likuiditas harian yang menjadi acuan utama pasar global.'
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
                '**Anatomi Candle (HTF)**',
                'Harga menembus level BSL/SSL hanya dengan sumbu (*wick*), lalu **Candle Body ditutup kembali di dalam range**.',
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
                detail: 'Harga bergerak lambat, tersendat-sendat (*choppy*), dan penuh dengan sumbu atas-bawah.'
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
            '**1. The Asian Range Sweep (Judas Swing):** Pada sesi Asia (`06:00–13:00 WIB`), Gold sering membentuk konsolidasi (*Asian Range*) yang membangun BSL di atas dan SSL di bawah. Saat memasuki pembukaan **London Killzone** (`14:00 WIB`) atau **New York Killzone** (`19:00 WIB`), Gold sangat sering melakukan gerakan palsu (*Judas Swing*) untuk menyapu salah satu sisi *Asian Range* terlebih dahulu sebelum bergerak ke arah tren harian yang sebenarnya.',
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
          condition: 'Jalur menuju target Liquidity dipenuhi Order Block lama, swing acak, dan berlawanan arah tren HTF (HRLR) sehingga harga bergerak choppy penuh sumbu.',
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
        context: 'Sesi Asia (06:00–13:00 WIB) membentuk konsolidasi dengan BSL di atas Asian High dan SSL di bawah Asian Low dekat angka bulat 2650.00. Saat London Killzone (14:00 WIB), Gold menyapu SSL 25 pips di bawah 2650.00 lalu menutup body kembali di dalam range.',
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
          question: 'Apa perbedaan utama antara **Liquidity Sweep (Reversal)** dan **Liquidity Run (Continuation)** pada anatomi candle HTF serta struktur LTF (`M5`/`M1`)?',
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
      subtitle: 'Panduan mendalam membedakan niat institusional (Sweep vs. Run), anatomi teknis keduanya (Wick/IFVG vs. Solid Body/FVG Respect), matriks perbandingan 6 parameter, 4 faktor prediktif (DOL, SMT Divergence, Killzones, Tipe Pool), jebakan Delayed Sweep Gold, dan SOP eksekusi lengkap.',
      readMinutes: 14,
      diagramId: 'inducement-trap',
      diagramAfterSection: 1,
      summary: 'Kuasai cara membedakan Liquidity Sweep (jebakan pembalikan) dari Liquidity Run (ekspansi tren) pada XAUUSD lewat anatomi HTF/LTF, matriks 6 parameter, 4 faktor prediktif (HTF Narrative, SMT Divergence, Killzones, Tipe Pool), jebakan Delayed Sweep, serta Playbook SOP Skenario A & B.',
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
          heading: 'Bedah Anatomi: Liquidity Sweep',
          shortTitle: 'Anatomi Liquidity Sweep',
          paragraphs: [
            '**Liquidity Sweep** terjadi ketika institusi menganggap harga sudah terlalu mahal (*Premium*) atau terlalu murah (*Discount*), atau ketika harga telah menyentuh *Point of Interest* (POI) HTF. Berikut **4 karakteristik teknis** yang menandainya:',
            '**1. Wick Rejection & Body Close di Dalam Range (HTF):** Pada *timeframe* acuan (`H1`/`H4`), *candle* menembus level BSL/SSL hanya dengan sumbu (*wick*), sementara **Body Close** ditutup kembali di dalam batas *range* sebelumnya.',
            '**2. Immediate Displacement ke Arah Berlawanan:** Setelah menyentuh area *Liquidity*, harga tidak berlama-lama di luar level tersebut. Muncul dorongan kuat (*energetic displacement*) ke arah sebaliknya yang meninggalkan *Fair Value Gap* (FVG).',
            '**3. Market Structure Shift (MSS) di LTF:** Jika Anda turun ke *Low Timeframe* (`M5` atau `M1`), struktur tren kecil yang sebelumnya mendorong harga ke atas akan langsung dipatahkan (**MSS** / *CHoCH*) disertai FVG.',
            '**4. Disrespect terhadap PDA Searah (Terbentuknya IFVG):** Jika harga naik menyapu BSL, lalu turun dengan kuat dan menembus *Bullish FVG* terakhir yang terbentuk saat kenaikan tersebut (mengubahnya menjadi *Bearish Inverse FVG* / **IFVG**), itu adalah konfirmasi valid bahwa penembusan tadi adalah **Sweep**.'
          ]
        },
        {
          number: '12.3',
          heading: 'Bedah Anatomi: Liquidity Run',
          shortTitle: 'Anatomi Liquidity Run',
          paragraphs: [
            '**Liquidity Run** terjadi ketika *Institutional Order Flow* sedang sangat dominan ke satu arah—biasanya setelah harga memitigasi *Internal Range Liquidity* (IRL) di zona yang valid dan sedang mengejar *External Range Liquidity* (ERL) yang lebih jauh. Berikut **4 karakteristik teknis** yang menandainya:',
            '**1. Solid Body Close di Luar Level (Displacement Breakout):** Pada *timeframe* acuan, *candle* menembus level BSL/SSL dengan **Body Close yang besar, solid, dan penuh** di luar level tersebut, dengan sumbu penolakan (*rejection wick*) yang sangat kecil atau hampir tidak ada.',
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
                '**Konteks HTF Narrative**',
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
            '**1. HTF Narrative & Draw on Liquidity (DOL):** Selalu tanyakan: *"Ke mana arah tujuan besar (Daily/H4) saat ini?"* Jika bias Daily adalah **Bullish** dengan target *Previous Week High* (`PWH`), dan harga `H1` baru saja memantul dari *Discount FVG*, maka seluruh *Minor Swing High* atau *Asian High* di tengah jalan memiliki probabilitas tinggi untuk mengalami **Liquidity Run** (ditembus lurus ke atas). Sebaliknya, jika harga sudah mencapai target besar (misalnya `PWH`), maka penembusan di atas `PWH` memiliki probabilitas jauh lebih tinggi untuk menjadi **Liquidity Sweep** (awal koreksi atau pembalikan).',
            '**2. SMT Divergence (Sangat Akurat di Gold):** *Smart Money Technique* (`SMT`) *Divergence* adalah perbandingan korelasi antara **Gold (`XAUUSD`)** dengan **Silver (`XAGUSD`)** atau korelasi terbalik dengan **DXY (*US Dollar Index*)**. **Sinyal Kuat Liquidity Sweep:** Jika `XAUUSD` naik menembus BSL (*Higher High*), tetapi pada waktu yang sama `XAGUSD` **gagal** menembus BSL-nya (*Lower High*), ini adalah indikasi institusional sangat kuat bahwa kenaikan Gold hanyalah **Liquidity Sweep**, bukan *Liquidity Run*. **Sinyal Kuat Liquidity Run:** Jika `XAUUSD` dan `XAGUSD` sama-sama menembus BSL secara serempak dengan *Displacement* kuat (dan `DXY` serempak menembus SSL ke bawah), maka itu adalah **Liquidity Run** yang valid.',
            '**3. Time & Price (Killzones):** Di pasar Gold, **waktu** menentukan validitas penembusan. Penembusan *Asian High/Low* tepat pada jam pembukaan **London Open** (`14:00–15:00 WIB`) atau **New York Open** (`19:00–20:30 WIB`) sangat sering berupa **Liquidity Sweep** (*Judas Swing*) untuk menjebak trader sebelum pergerakan tren harian dimulai. Sebaliknya, penembusan yang terjadi setelah *Judas Swing* selesai (misalnya pukul `21:00–22:30 WIB` saat *NY AM Expansion*) umumnya berupa **Liquidity Run** yang sangat cepat.',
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
            body: '1. Jangan mengonfirmasi *Liquidity Run* hanya dari *Body Close* tipis di `M5`/`M15`. Cek **HTF Body Close (`H1`/`H4`)** — sering kali dua *candle* `M15` yang menipu tersebut hanyalah satu sumbu (*wick*) panjang pada *candle* `H1`.\n2. Gunakan aturan **FVG Respect vs. IFVG**: selama harga tidak memantul dari *Bullish FVG* yang baru terbentuk di atas level BSL, jangan pernah berasumsi bahwa itu adalah *Liquidity Run* yang aman untuk di-entry.'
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
                label: '1. Validasi HTF Narrative',
                detail: 'Pastikan HTF Narrative jelas searah dan target **DOL** utama masih jauh.'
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
            title: 'Penutup Bagian II & Jembatan ke Bagian III',
            body: 'Seluruh fondasi **Bagian II (Bab 07–12)** kini telah lengkap: struktur pasar murni, analisis Top-Down, BOS Valid vs. Sweep, Dealing Range `IRL ↔ ERL`, Liquidity Gold, hingga membedah **Liquidity Sweep vs. Liquidity Run**. Di **Bagian III (Bab 13–17)**, kita lanjut mendalami **Draw on Liquidity (DOL)**, **Daily Bias**, serta **Killzones & Macro**.'
          }
        }
      ],
      keyTakeaways: [
        '**Niat institusional bertolak belakang:** *Liquidity Sweep* (*Raid/Purge/Turtle Soup*) menembus BSL/SSL sekadar mencari *counterparty* lalu berbalik agresif; *Liquidity Run* (*Expansion*) menembus level sebagai batu loncatan menuju target DOL HTF yang lebih jauh.',
        '**Anatomi pembeda utama:** *Sweep* = *wick* tembus + *Body Close* HTF di dalam range + **IFVG** (*Disrespect* FVG searah) + **MSS** LTF; *Run* = *Body Close* solid di luar level + FVG melintasi area *breakout* + **Respect** FVG/Breaker + **BOS** LTF berlanjut.',
        '**4 Faktor Prediktif sebelum terjadi:** *HTF Narrative & DOL*, **SMT Divergence** (`XAUUSD` vs. `XAGUSD`/`DXY`), **Time & Price (Killzones)** (`14:00–15:00` & `19:00–20:30 WIB` rawan *Judas Swing*; `21:00–22:30 WIB` sering *Liquidity Run*), dan **Tipe Liquidity Pool** (`IDM` = *Sweep*, `Trendline/EQH` searah HTF = *Run*).',
        '**Waspadai Delayed Sweep di Gold:** Jangan konfirmasi *Run* hanya dari *body close* tipis di `M15` — cek **H1/H4 Body Close** dan aturan **FVG Respect vs. IFVG**, lalu jalankan SOP Skenario A (SL ekstra `5–10 pips`, min R:R `1:2`–`1:3`) atau Skenario B (tunggu *retracement* ke FVG/Breaker, anti-FOMO).'
      ],
      bridgeNext: 'Fondasi **Bagian II (Bab 07–12)** telah tuntas. Selanjutnya di **Bagian III: Kompas Arah**, **Bab 13 — Draw on Liquidity (`DOL`)** membedah cara menentukan magnet tujuan utama harga langkah demi langkah sebelum mengeksekusi *Sweep* maupun *Run*.',
      conceptBlocks: [
        {
          heading: 'Liquidity Sweep vs. Liquidity Run dalam Trading Gold (XAUUSD)',
          paragraphs: [
            'Liquidity Sweep (Raid/Purge/Turtle Soup) memicu Stop Loss ritel lalu berbalik dengan HTF Body Close di dalam range, Immediate Displacement, MSS di M5/M1, dan terbentuknya IFVG (disrespect FVG searah).',
            'Liquidity Run (Expansion) menembus BSL/SSL dengan Body Close solid di luar level + FVG breakout + respect PDA searah + BOS berlanjut menuju target DOL yang lebih jauh, diprediksi lewat HTF Narrative, SMT Divergence (XAUUSD vs XAGUSD/DXY), Killzones, dan tipe Liquidity Pool.'
          ]
        }
      ],
      mappingSteps: [
        'Tentukan probabilitas Sweep vs. Run sebelum level tersentuh melalui 4 faktor: HTF Narrative & DOL, SMT Divergence (XAUUSD vs XAGUSD/DXY), jam Killzones (London/NY Open vs NY AM Expansion), dan tipe pool (Inducement vs Trendline/EQH searah tren).',
        'Saat level BSL/SSL ditembus, cek HTF Body Close (H1/H4) dan reaksi terhadap FVG terakhir (Disrespect menjadi IFVG = Sweep; Respect + pantulan = Run) agar terhindar dari jebakan Delayed Sweep di M15.',
        'Eksekusi sesuai SOP: untuk Sweep (Skenario A) entry Limit di FVG/IFVG pasca-MSS dengan SL +5–10 pips buffer dan R:R minimal 1:2–1:3; untuk Run (Skenario B) tunggu retracement & respect di FVG/Breaker breakout tanpa FOMO.'
      ],
      decisionTree: [
        {
          condition: 'XAUUSD menembus BSL (Higher High) pada NY Open 19:30 WIB, tetapi XAGUSD gagal menembus BSL (Lower High), lalu M5 menembus Bullish FVG terakhir menjadi Bearish IFVG.',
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
        context: 'Bias Daily Bullish ke PWH. Saat NY Open (19:30 WIB), Gold menyapu SSL Asian Low sementara Silver (XAGUSD) gagal membuat Lower Low (SMT Divergence), lalu M5 mencetak Displacement naik + MSS + Bullish FVG.',
        steps: [
          'Jalankan SOP Skenario A (Liquidity Sweep): Buy Limit pada Bullish FVG Discount dengan SL 5–10 pips di bawah ujung wick sweep.',
          'Saat pukul 21:15 WIB (NY AM Expansion) Gold & Silver serempak menembus Asian High dengan Body Close solid + FVG (Liquidity Run), hindari Sell dan gunakan retracement FVG (SOP Skenario B) menuju target PWH.'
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
          question: 'Pada anatomi **Liquidity Sweep**, apa bukti *price action* yang mengonfirmasi bahwa penembusan di atas BSL bukanlah *Liquidity Run*, melainkan jebakan pembalikan?',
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
      subtitle: 'Cara menentukan satu arah tujuan harga yang paling jelas pada Gold (XAU/USD) menggunakan konsep Origin → DOL, pemisahan target DOL 1 & DOL 2, serta aturan Wait for First Sweep.',
      readMinutes: 10,
      diagramId: 'key-liquidity-levels',
      diagramAfterSection: 1,
      summary: 'Pahami pengertian Draw on Liquidity (DOL), dua jenis target pergerakan harga (External Liquidity vs Internal Imbalance), hubungan Origin ke DOL, 4 langkah praktis menentukan DOL 1 & DOL 2, aturan Wait for First Sweep di tengah range, serta contoh skenario XAU/USD.',
      bookSections: [
        {
          number: '13.1',
          heading: 'Pengertian Draw on Liquidity (DOL) & Dua Jenis Target Harga',
          paragraphs: [
            'Pada grafik Gold (`XAU/USD`), di atas harga selalu ada `BSL` dan di bawah harga selalu ada `SSL`. Pertanyaan paling penting sebelum menyusun rencana trading bukan lagi sekadar *di mana* letak likuiditas, melainkan **sisi mana yang sedang dituju harga lebih dulu?**',
            'Dalam konsep ICT, jawaban atas pertanyaan tersebut disebut **Draw on Liquidity (`DOL`)**. Secara sederhana, **Draw on Liquidity adalah level harga spesifik yang sedang menjadi tujuan utama pergerakan pasar pada sesi atau hari tersebut**—berfungsi seperti kompas arah agar Anda tahu apakah prioritas hari ini mencari peluang *Buy* ke atas atau *Sell* ke bawah.',
            'Pada setiap timeframe, pergerakan harga hanya bergerak menuju salah satu dari **dua jenis target** berikut:'
          ],
          table: {
            caption: 'Dua Jenis Target Draw on Liquidity (DOL) dalam ICT',
            headers: ['Jenis Target DOL', 'Bentuk di Grafik', 'Fungsi dalam Pergerakan Harga'],
            rows: [
              [
                '**External Range Liquidity (`ERL`)**',
                '`Old High/Low`, `EQH/EQL`, `PDH/PDL`, `PWH/PWL`, serta `Asia High/Low` yang masih berstatus **Fresh**.',
                'Menjadi tujuan utama saat fase ekspansi tren untuk mengambil kumpulan Stop Loss di batas luar rentang harga.'
              ],
              [
                '**Internal Range Liquidity (`IRL`)**',
                '**Fair Value Gap (`FVG`)** atau **Order Block (`OB`)** yang jelas pada timeframe besar (`H1` / `H4`).',
                'Menjadi tujuan fase koreksi (*pullback*) agar harga menyeimbangkan ketidakseimbangan sebelum kembali melaju menuju `ERL`.'
              ]
            ]
          }
        },
        {
          number: '13.2',
          heading: 'Hubungan Origin → DOL: Dari Mana Harga Berasal, Ke Mana Harga Menuju',
          paragraphs: [
            'Harga di pasar Gold jarang berbalik arah secara acak di ruang kosong. Untuk menentukan **DOL** secara objektif tanpa menebak, selalu perhatikan **Origin (Titik Asal Reaksi)** terbaru terlebih dahulu:',
            '1. **Origin dari Sweep Bawah (`SSL`):** Saat harga baru saja menyapu `Asia Low` atau `PDL` lalu ditutup kembali naik dengan penolakan tegas, **Origin** berada di bawah—sehingga **DOL aktif berpindah ke sisi atas (`BSL`)**.',
            '2. **Origin dari Sweep Atas (`BSL`):** Saat harga baru saja menyapu `Asia High` atau `PDH` lalu ditutup kembali turun di bawahnya, **Origin** berada di atas—sehingga **DOL aktif berpindah ke sisi bawah (`SSL`)**.',
            '3. **Origin dari Zona Internal (`IRL`):** Saat tren `H1`/`H4` sedang naik lalu harga selesai koreksi menyentuh `FVG` atau `Order Block` di area *Discount*, zona tersebut menjadi **Origin** baru untuk mendorong harga kembali membidik `BSL` eksternal (`Old High` / `PDH`).'
          ]
        },
        {
          number: '13.3',
          heading: '4 Langkah Praktis Menentukan DOL pada Gold (XAU/USD)',
          paragraphs: [
            'Gunakan **4 langkah berurutan** ini sebelum Sesi London atau New York dibuka agar target transaksi Anda selalu terukur:',
            '1. **Cek Origin Terbaru:** Amati Liquidity Pool (`Asia High/Low`, `PDH/PDL`) atau zona `FVG`/`OB` HTF mana yang baru saja disapu atau menolak harga.',
            '2. **Cocokkan dengan Arah Timeframe Besar (`H4` / `H1`):** Pastikan arah pantulan dari Origin tersebut searah dengan struktur `H4`/`H1` agar Anda bergerak bersama arus utama pasar.',
            '3. **Bagi Target Menjadi `DOL 1` & `DOL 2` (Hanya yang Masih Fresh):** Urutan prioritas target intraday adalah `Asia High/Low` → `Session High/Low` → `EQH/EQL` → `PDH/PDL` → `PWH/PWL`. Tetapkan level **Fresh** terdekat sebagai **`DOL 1` (`TP1`)** dan level harian utama sebagai **`DOL 2` (`TP2`)**.',
            '4. **Tetapkan Batas Invalidasi:** Pastikan jarak menuju target masih memberi rasio *Risk:Reward* minimal `1:2`, lalu tandai ujung ekstrem titik Origin. Jika candle timeframe kerja (`M15`/`H1`) berbalik dan menutup **body** melewati titik Origin tersebut, skenario DOL lama langsung dinyatakan **batal**.'
          ]
        },
        {
          number: '13.4',
          heading: 'Aturan Saat Harga di Tengah Range (Wait for First Sweep)',
          paragraphs: [
            'Kesalahan yang sangat sering terjadi adalah memaksakan analisis arah saat harga `XAU/USD` masih berada tepat di tengah rentang harian (sekitar `50%` antara `PDH` dan `PDL`), sementara `Asia High` maupun `Asia Low` sama-sama belum disapu.',
            'Pada posisi tengah seperti itu, **Origin belum terbentuk sehingga DOL belum terkonfirmasi**. Memilih *Buy* atau *Sell* di tengah range sama dengan menebak tanpa keunggulan probabilitas.',
            'Solusi paling disiplin adalah aturan **Wait for First Sweep (Tunggu Sweep Pertama)**:',
            '1. Jika pembukaan London atau New York turun lebih dulu menyapu `Asia Low` atau `PDL` lalu ditutup kembali di atasnya, **Origin bawah** resmi terbentuk dan **DOL terkunci ke atas (`Asia High` → `PDH`)**.',
            '2. Jika harga naik lebih dulu menyapu `Asia High` atau `PDH` lalu ditutup kembali di bawahnya, **Origin atas** resmi terbentuk dan **DOL terkunci ke bawah (`Asia Low` → `PDL`)**.'
          ],
          callout: {
            tone: 'warn',
            title: 'Dua Kesalahan Umum Saat Memilih Target DOL',
            body: 'Pertama, hindari langsung membidik target terlalu jauh untuk gaya intraday (misalnya menargetkan `PWH` berjarak `$65` saat masih ada `EQH` dan `PDH` berjarak `$14` di depan harga). Kedua, jangan lagi memakai level yang sudah berstatus **TAKEN** sebagai target utama—selalu arahkan DOL ke Liquidity Pool yang masih **Fresh**.'
          }
        },
        {
          number: '13.5',
          heading: 'Contoh Penerapan pada Gold (XAU/USD): Menentukan DOL 1 & DOL 2',
          paragraphs: [
            'Berikut contoh nyata penerapan 4 langkah penentuan DOL pada `XAU/USD` menjelang pembukaan Sesi London:'
          ],
          exampleBox: {
            title: 'Studi Kasus Penentuan DOL 2 Tahap pada XAU/USD',
            rows: [
              {
                label: '1. Kondisi Awal (14:45 WITA / 13:45 WIB)',
                detail: 'Struktur `H1` sedang **Bullish** (`HH–HL`, Strong Low di `2.636,00`). **PDH** Fresh di `2.672,00` dan **PDL** Fresh di `2.638,00`. Rentang Asia berada di `2.646,00` (`Asia Low`) hingga `2.654,00` (`Asia High`). Harga berada di tengah kotak pada `2.650,00`—status masih **Wait for First Sweep**.'
              },
              {
                label: '2. Terbentuknya Origin (15:15 WITA / 14:15 WIB)',
                detail: 'Saat Sesi London aktif, Gold turun cepat ke `2.643,50` menyapu `Asia Low` (`2.646,00`) dengan *wick* panjang, lalu candle `M15` ditutup kembali di atas `2.647,50`. Sweep valid dan **Origin bawah** resmi terbentuk.'
              },
              {
                label: '3. Penetapan DOL 1 & DOL 2',
                detail: '**DOL 1 (`TP1` Terdekat):** `Asia High` `2.654,00` (*Fresh*, jarak `+$6,50`). **DOL 2 (`TP2` Utama):** `PDH` `2.672,00` (*Fresh*, searah dengan struktur Bullish `H1`).'
              },
              {
                label: '4. Batas Invalidasi DOL',
                detail: 'Skenario DOL ke atas dinyatakan **batal** apabila candle `M15` atau `H1` berbalik dan menutup **body** di bawah `2.643,50` (titik terendah sweep). Jika itu terjadi, arah DOL berpindah menuju `PDL` `2.638,00`.'
              }
            ]
          }
        }
      ],
      keyTakeaways: [
        '**Draw on Liquidity (`DOL`)** adalah target spesifik yang sedang dituju pasar: **External Range Liquidity (`BSL`/`SSL` Fresh)** atau **Internal Range Liquidity (`FVG`/`OB` HTF)**.',
        'Penentuan DOL selalu berangkat dari **Origin** (level likuiditas atau zona HTF yang baru saja disapu atau menolak harga), bukan dari tebakan subjektif.',
        'Ikuti **4 langkah praktis**: cek **Origin**, cocokkan arah **HTF (`H4`/`H1`)**, pisahkan target Fresh menjadi **`DOL 1` (`TP1`) & `DOL 2` (`TP2`)**, dan pasang **batas invalidasi** di ujung Origin.',
        'Saat harga masih berada di tengah range tanpa sweep Origin, terapkan aturan **Wait for First Sweep** sebelum menentukan arah.'
      ],
      bridgeNext: 'Setelah mampu menentukan tujuan utama harga (**Draw on Liquidity**), langkah berikutnya adalah menggabungkannya dengan struktur penutupan candle harian agar arah prioritas setiap hari dapat disusun sejak pagi. Pembahasannya ada di **Bab 14: Menentukan Daily Bias dan Membaca Arah Candle Harian (Next-Day Expansion)**.',
      conceptBlocks: [
        {
          heading: 'Draw on Liquidity (DOL): Hubungan Origin → Target Fresh',
          paragraphs: [
            'Draw on Liquidity adalah satu tujuan utama (External BSL/SSL Fresh atau Internal FVG/OB HTF) yang sedang dituju pergerakan harga.',
            'Tentukan DOL melalui 4 langkah: identifikasi Origin terbaru, pastikan selaras struktur H4/H1, bagi target Fresh menjadi DOL 1 (TP1) & DOL 2 (TP2), serta pasang batas invalidasi pada body close melewati ujung Origin.'
          ]
        }
      ],
      mappingSteps: [
        'Identifikasi Origin terbaru: Liquidity Pool atau zona FVG/OB HTF mana yang baru saja disapu atau menolak harga.',
        'Cocokkan arah pantulan dari Origin tersebut dengan struktur tren H4/H1.',
        'Tetapkan DOL 1 (target intraday Fresh terdekat seperti Asia H/L atau EQH/EQL), DOL 2 (target harian seperti PDH/PDL), serta batas invalidasinya.'
      ],
      decisionTree: [
        {
          condition: 'Harga berada di tengah (50%) antara PDH dan PDL serta belum menyapu Asia High maupun Asia Low.',
          action: 'Jangan menebak arah DOL. Terapkan aturan Wait for First Sweep hingga salah satu ujung Asia Range disapu lebih dulu.'
        },
        {
          condition: 'Harga baru saja menyapu Asia Low dengan penolakan tegas sementara struktur H1 Bullish dan PDH masih Fresh.',
          action: 'Tetapkan DOL ke atas: Asia High sebagai DOL 1 (TP1) dan PDH sebagai DOL 2 (TP2), dengan batas invalidasi di bawah ujung sweep.'
        }
      ],
      failedCase: {
        context: 'Trader memilih PDH sebagai target DOL Buy padahal harga baru saja menyapu PDH 30 menit sebelumnya dan ditutup kembali di bawahnya dengan wick panjang.',
        whyFailed: 'PDH sudah berubah status menjadi TAKEN sekaligus menjadi Origin sweep atas, sehingga arah DOL justru berpotensi berpindah ke bawah.'
      },
      validRules: [
        'Selalu hubungkan Origin (sisi yang baru disapu atau ditolak) dengan DOL (Liquidity Pool Fresh di sisi berlawanan).',
        'Pisahkan DOL 1 (target terdekat/TP1) dan DOL 2 (target harian utama/TP2).'
      ],
      invalidRules: [
        'Menebak arah DOL ketika harga masih di tengah range tanpa sweep Origin.',
        'Tetap menargetkan level likuiditas yang sudah berstatus TAKEN sebagai DOL baru.'
      ],
      xauScenario: {
        context: 'Pukul 15:15 WITA (14:15 WIB), struktur H1 Bullish, XAU/USD menyapu Asia Low 2.646,00 hingga 2.643,50 lalu close kembali di atas 2.647,50.',
        steps: [
          'Origin terkonfirmasi = Sweep Asia Low.',
          'DOL 1 ditetapkan pada Asia High 2.654,00 dan DOL 2 pada PDH Fresh 2.672,00; skenario batal jika body close di bawah 2.643,50.'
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
          question: 'Dalam konsep ICT, hanya ada **dua jenis target** yang menjadi tujuan pergerakan harga (**Draw on Liquidity**). Apa saja keduanya?',
          options: [
            'Mengejar garis Moving Average 50 dan menunggu indikator RSI jenuh',
            'Menuju Liquidity Pool eksternal yang masih Fresh (`Old High/Low`, `PDH/PDL`, `EQH/EQL`) atau menuju area ketidakseimbangan internal (`FVG`/`OB` HTF)',
            'Naik setiap hari Senin dan turun setiap hari Jumat',
            'Hanya bergerak saat spread melebar di jam rollover'
          ],
          answerIndex: 1,
          explanation: 'Pergerakan harga dalam ICT mengarah ke salah satu dari dua tujuan: Liquidity Pool eksternal (ERL) yang masih Fresh atau area Imbalance internal (IRL).'
        },
        {
          question: 'Struktur H1 Gold sedang Bullish, `PDH 2.672` masih Fresh, dan saat pembukaan London harga turun menyapu **Asia Low `2.646`** dengan *wick* lalu ditutup kembali di atasnya. Ke manakah **DOL 1 dan DOL 2** yang paling rasional?',
          options: [
            'Menuju bawah ke `2.600` karena tadi sempat muncul wick turun',
            'DOL 1 ke `Asia High` (Liquidity Pool Fresh terdekat di sisi atas) dan DOL 2 ke `PDH 2.672`',
            'Tidak ada target sama sekali karena Asia Low sudah hilang',
            'Menuju PWL 3 bulan lalu dalam 15 menit'
          ],
          answerIndex: 1,
          explanation: 'Setelah Origin sweep bawah (Asia Low) terbentuk selaras tren H1 Bullish, target DOL berpindah ke Liquidity Pool Fresh di atas: Asia High (DOL 1) lalu PDH (DOL 2).'
        },
        {
          question: 'Pukul `13:30 WITA` (`12:30 WIB`), harga Gold berada tepat di tengah antara PDH dan PDL, serta belum menyapu Asia High maupun Asia Low. Apa aturan paling disiplin untuk menentukan DOL?',
          options: [
            'Langsung buka BUY dan SELL bersamaan supaya pasti kena salah satu',
            'Menerapkan aturan **Wait for First Sweep** — tidak menebak arah sampai pasar menyapu salah satu ujung kotak lebih dulu untuk membentuk Origin yang jelas',
            'Menebak turun karena merasa harga sudah mahal',
            'Memperbesar lot 3 kali lipat di tengah kotak'
          ],
          answerIndex: 1,
          explanation: 'Di tengah range tanpa Origin, arah DOL belum terkonfirmasi. Menunggu sweep pertama memberi fakta objektif ke sisi mana target berpindah.'
        },
        {
          question: 'Kapan skenario DOL ke atas pasca sweep Asia Low `2.643,50` dinyatakan **resmi BATAL**?',
          options: [
            'Saat muncul 1 candle merah kecil di M1',
            'Saat candle timeframe kerja (`M15`/`H1`) berbalik dan **body close** menembus ke bawah titik ekstrem sweep `2.643,50`',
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
