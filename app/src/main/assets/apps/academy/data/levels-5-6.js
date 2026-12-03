/* Amy FX Academy — Level 5 & Level 6 (Pelajaran 21–30)
 * Kurikulum Zero to Scalper ICT XAU/USD (Standar Waktu WITA)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AmyAcademyPart3 = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const LEVELS = [
    {
      id: 5,
      code: 'Level 05',
      title: 'Waktu, Killzone WITA & Playbook Harian',
      tagline: 'Dalam ICT, Time > Price. Kuasai siklus AMD, jam emas Killzone WITA, proteksi News Lock, Daily Bias, dan SOP harian.'
    },
    {
      id: 6,
      code: 'Level 06',
      title: 'Risiko, Psikologi & Konsistensi Profit',
      tagline: 'Kunci terakhir scalper profesional: sizing lot matematis, manajemen posisi anti-panik, psikologi baja, dan protokol 100 sample.'
    }
  ];

  const LESSONS = [
    // =========================================================================
    // BAB 15 (BAGIAN III) — SIKLUS HARIAN ICT: POWER OF THREE (AMD) & JUDAS SWING
    // =========================================================================
    {
      id: 'siklus-amd-judas-swing',
      number: 15,
      levelId: 2,
      bookFormat: true,
      title: 'Siklus Harian ICT: Power of Three (AMD), NY Midnight Open & Judas Swing',
      subtitle: 'Panduan mendalam mekanisme tiga fase pembentukan candle harian (Accumulation–Manipulation–Distribution), fungsi patokan harga NY Midnight Open & True Day Open, struktur Judas Swing vs tren sah di Gold (XAU/USD), serta pengecualian di pasar live.',
      readMinutes: 13,
      diagramId: 'amd-power-of-three',
      diagramAfterSection: 1,
      summary: 'Kuasai mekanisme Liquidity di balik Power of Three (AMD), cara menggunakan garis NY Midnight Open (12:00 WITA EDT / 13:00 WITA EST) & True Day Open sebagai filter murah-mahal harian, ciri teknis Judas Swing vs breakout sah di XAU/USD, kronologi intraday lengkap, serta 3 pengecualian pola AMD.',
      bookSections: [
        {
          number: '15.1',
          heading: 'Mengapa Candle Daily Tidak Pernah Naik atau Turun Lurus? (Mekanisme Liquidity AMD)',
          paragraphs: [
            '**Power of Three (`AMD`)** adalah pola siklus pembentukan satu candle harian yang selalu berjalan dalam tiga fase berurutan: **Accumulation** (akumulasi order mendatar di Sesi Asia), **Manipulation** (gerakan tipuan melawan bias untuk menyapu likuiditas yang disebut **Judas Swing**), dan **Distribution** (ekspansi arah sebenarnya menuju target `DOL`), dengan garis **NY Midnight Open (`00:00 NY`)** sebagai patokan harga murah vs mahal intraday.',
            'Memahami siklus ini menjawab pertanyaan klasik di pasar Gold: **jika bias hari ini Bullish, mengapa saat Sesi London dibuka harga emas justru sering turun dulu `40–70 pips` menembus Low sesi Asia sebelum akhirnya terbang naik?** Bagi trader ritel yang terbiasa memakai indikator *breakout*, penurunan awal sesi tersebut terlihat seperti sinyal jual yang sangat meyakinkan. Namun dalam metodologi ICT, gerakan awal yang berlawanan dengan tren harian itulah justru **bahan bakar wajib** agar candle harian bisa bergerak besar.',
            'Secara mekanis, satu batang candle harian (`Daily`) terdiri dari empat titik harga: **Open**, **Low**, **High**, dan **Close**. Pada hari **Bullish (`OLHC`)**, algoritma jarang sekali bergerak langsung dari `Open` ke `High` tanpa *Lower Wick*. Sebaliknya, harga terlebih dahulu turun di bawah harga pembukaan untuk memicu *Sell Stop* ritel dan menjemput order *Buy* institusi di harga diskon, baru kemudian melesat ke atas.'
          ]
        },
        {
          number: '15.2',
          heading: 'Struktur Tiga Fase Power of Three (AMD) pada XAU/USD',
          paragraphs: [
            'Setiap fase dalam `Power of Three` memiliki fungsi spesifik dalam mengumpulkan dan menyalurkan Liquidity harian di pasar Gold:',
            '1. **Fase 1 — Accumulation (*Akumulasi Order*):** Berlangsung sejak pembukaan hari hingga sepanjang **Sesi Asia**. Harga bergerak menyamping dalam kotak sempit (`$5–$12` pada kondisi normal). Akibatnya, trader *range* dan *breakout* menumpuk `Buy Stop` di atas `Asia High` dan `Sell Stop` di bawah `Asia Low`. Di fase inilah "kolam bahan bakar" harian dibangun.',
            '2. **Fase 2 — Manipulation (*Judas Swing*):** Begitu Liquidity besar London (`14:00–16:00 WITA`) atau awal New York masuk, algoritma mendorong harga **berlawanan dengan Daily Bias**. Pada hari *Bullish*, harga menukik ke bawah menyapu `Asia Low` (*SSL*) untuk membentuk **Low of the Day (`LOD`)**. Pada hari *Bearish*, harga melesat ke atas menyapu `Asia High` (*BSL*) untuk membentuk **High of the Day (`HOD`)**. Gerakan tipuan inilah **Judas Swing**.',
            '3. **Fase 3 — Distribution (*Ekspansi Menuju DOL*):** Setelah sisi berlawanan tersapu dan *Smart Money* terisi penuh pada harga terbaik, harga membalik arah secara impulsif (*Displacement* + `MSS`/`CISD`), menembus sisi seberang `Asia Range`, dan bergerak menuju target **`DOL` (`PDH`/`PDL` atau `HTF Liquidity`)** membentuk badan utama candle Daily. Pada akhir hari menjelang penutupan NY, sebagian institusi melakukan *profit-taking* sehingga terbentuk sedikit *Wick* penutupan.'
          ],
          callout: {
            tone: 'warn',
            title: 'Jangan Pernah Mengira Gerakan Pertama Pembukaan Sesi Adalah Tren Harian!',
            body: 'Nama **Judas Swing** merujuk pada sifatnya yang "mengkhianati" trader *breakout* di awal sesi. Pada `XAU/USD`, gerakan tajam pertama yang menembus ujung `Asia Range` pukul `14:00–15:30 WITA` (EDT) paling sering justru berakhir sebagai **Wick manipulasi** sebelum arah harian sejati berjalan.'
          }
        },
        {
          number: '15.3',
          heading: 'NY Midnight Open (00:00 NY) & True Day Open: Filter Murah vs Mahal Intraday',
          paragraphs: [
            'Agar tidak kebingungan menentukan apakah harga sudah berada di wilayah manipulasi atau justru sudah terlambat mengejar distribusi, trader ICT menarik garis horizontal **New York Midnight Open (`00:00 NY`)**—serta membandingkannya dengan **True Day Open (`08:30 NY` / pembukaan sesi utama AS)** bila trading di sesi malam.',
            'Untuk waktu Indonesia, candle pembukaan **`00:00 NY`** lahir tepat pada pukul **`12:00 WITA` (`11:00 WIB`)** saat Musim Panas AS (`EDT`, Mar–Nov) dan pukul **`13:00 WITA` (`12:00 WIB`)** saat Musim Dingin AS (`EST`, Nov–Mar). Tarik garis horizontal dari harga **Open** candle tersebut lurus ke kanan sepanjang hari:'
          ],
          table: {
            caption: 'Aturan Eksekusi AMD Berdasarkan Posisi Harga Terhadap NY Midnight Open (00:00 NY)',
            headers: ['Daily Bias Hari Ini', 'Wilayah Manipulasi (Judas Swing)', 'Zona Eksekusi Ideal', 'Tindakan Disiplin (Anti-Chase)'],
            rows: [
              [
                '**BULLISH** (`DOL` di Atas)',
                'Harga turun **di bawah** `NY Midnight Open` untuk menyapu `Asia Low` / `SSL` (membentuk *Lower Wick* Daily).',
                'Cari setup **BUY di bawah atau tepat di sekitar `NY Midnight Open`** setelah konfirmasi `MSS`/`CISD` di `M5`.',
                'DILARANG mengejar BUY jika harga sudah melesat `+$18` di atas Midnight Open tanpa koreksi.'
              ],
              [
                '**BEARISH** (`DOL` di Bawah)',
                'Harga naik **di atas** `NY Midnight Open` untuk menyapu `Asia High` / `BSL` (membentuk *Upper Wick* Daily).',
                'Cari setup **SELL di atas atau tepat di sekitar `NY Midnight Open`** setelah konfirmasi `MSS`/`CISD` di `M5`.',
                'DILARANG mengejar SELL jika harga sudah jatuh `-$18` di bawah Midnight Open tanpa koreksi.'
              ],
              [
                '**NETRAL** (*Inside Bar / Pra-News*)',
                'Harga berayun bolak-balik melintasi `NY Midnight Open` berulang kali.',
                'Tunggu salah satu sisi (`Asia High/Low` atau `PDH/PDL`) tersapu tegas dengan *Displacement* balik.',
                'Jangan memaksa entry di sekitar garis Midnight Open ketika struktur `M15` masih datar.'
              ]
            ]
          }
        },
        {
          number: '15.4',
          heading: 'Membedakan Judas Swing dari Breakout Tren Sah di Gold (XAU/USD)',
          paragraphs: [
            'Pertanyaan kritis yang sering muncul adalah: *bagaimana cara tahu penurunan di pembukaan London itu benar-benar Judas Swing (akan berbalik naik) dan bukan awal tren turun yang sebenarnya?*',
            'Gunakan **3 saringan objektif** berikut sebelum menganggap sebuah gerakan sebagai *Judas Swing*:',
            '1. **Keselarasan Daily Bias & POI HTF:** *Judas Swing* hampir selalu bergerak berlawanan dengan Daily Bias `D1`/`H4`, lalu menabrak **POI HTF** (seperti `FVG`/`OB H1` di area *Discount*) atau menyapu **SSL/BSL** penting (`Asia Low/High`, `PDL/PDH`). Jika penurunan tersebut justru *searah* dengan tren Bearish `H4` setelah menyapu atas, itu bukan Judas Swing—melainkan fase Distribusi turun!',
            '2. **Penolakan Wick & Kegagalan Body Close Berlanjut:** Pada `XAU/USD`, *Judas Swing* menembus `Asia Low/High` `15–45 pips` lalu gagal memperpanjang penutupan body `M15` di luar level tersebut, disusul candle penolakan tajam.',
            '3. **Konfirmasi `MSS` / `CISD` Balik Melewati Batas Struktur:** Jangan pernah menebak *Judas Swing* hanya karena harga sudah melewati `NY Midnight Open`. Wajib tunggu candle `M5` atau `M15` mencetak **Market Structure Shift (`MSS`)** atau **CISD** berlawanan arah manipulasi yang meninggalkan `FVG` bersih.'
          ]
        },
        {
          number: '15.5',
          heading: 'Kronologi Lengkap Siklus AMD: Studi Kasus Hari Bullish XAU/USD',
          paragraphs: [
            'Perhatikan bagaimana ketiga fase `AMD`, garis `NY Midnight Open`, dan eksekusi `M5` saling tersambung secara kronologis pada hari normal Musim Panas (`EDT`):'
          ],
          exampleBox: {
            title: 'Kronologi Hari Bullish XAU/USD (WITA / WIB — EDT)',
            rows: [
              {
                label: '1. Accumulation (08:00 – 12:00 WITA / 07:00 – 11:00 WIB)',
                detail: 'Gold bergerak sempit di dalam kotak `2.646,00` (`Asia Low`) hingga `2.652,00` (`Asia High`). Tepat pukul `12:00 WITA` (`11:00 WIB`), candle pembukaan `00:00 NY` mencetak garis **NY Midnight Open di `2.649,00`**. Daily Bias pagi sudah ditetapkan **Bullish** menuju `PDH 2.670,00`.'
              },
              {
                label: '2. Manipulation / Judas Swing (14:15 – 15:15 WITA / 13:15 – 14:15 WIB)',
                detail: 'Begitu Sesi London dibuka, dua candle `M15` turun menembus `2.649,00` (masuk ke bawah Midnight Open = area diskon harian) dan menyapu **`Asia Low 2.646,00`** hingga `2.642,80`—tepat menyentuh `Bullish OB H1`. Trader *breakout* yang menekan Sell di `2.645,00` langsung terperangkap.'
              },
              {
                label: '3. Konfirmasi Transisi di M5 (15:25 WITA / 14:25 WIB)',
                detail: 'Dari `2.642,80`, muncul candle `M5` bullish berbadan tebal mematahkan *swing high* `2.646,20` (**`MSS Bullish`**) dan meninggalkan `Bullish FVG` di `2.644,20–2.645,80` (masih di bawah Midnight Open `2.649,00`!). Entry **Buy** diambil saat *retest* ke `2.645,00` dengan SL `2.642,00` (`30 pips`).'
              },
              {
                label: '4. Distribution Menuju DOL (15:45 – 22:30 WITA / 14:45 – 21:30 WIB)',
                detail: 'Harga melesat menembus kembali `NY Midnight Open` (`2.649,00`), menyapu **`Asia High 2.652,00`** sebagai `DOL 1`, lalu berlanjut pada sesi NY AM mencapai **`PDH 2.670,00`** (`DOL 2`, total `+250 pips` dari titik entry).'
              }
            ]
          }
        },
        {
          number: '15.6',
          heading: 'Tiga Pengecualian Pola AMD & Latihan Audit 10 Hari',
          paragraphs: [
            'Agar tidak kaku memaksakan satu pola pada setiap kondisi pasar, kenali **3 pengecualian utama** di mana siklus `AMD` klasik berubah bentuk:',
            '1. **Hari Tren Satu Arah Ekstrem (*One-Sided Expansion dari Asia*):** Ketika sejak pukul `09:00 WITA` Gold sudah melaju lebar `+$18` atau lebih searah tren tanpa konsolidasi, Sesi London sering kali tidak mencetak *Judas Swing* ke bawah `Midnight Open`, melainkan langsung melanjutkan *Re-Accumulation* atau koreksi dangkal ke `FVG M15`.',
            '2. **Hari Menjelang Berita Besar (`FOMC` / `NFP`):** Sepanjang Asia dan London harga kerap tertahan datar (*double accumulation*) karena institusi menunggu katalis malam. Dalam situasi ini, **Judas Swing** sering baru muncul beberapa menit setelah rilis data `20:30` / `21:30 WITA` pada Sesi New York.',
            '3. **London Reversal (Puncak/Lembah Terjadi di NY Open):** Kadang Sesi London masih bergerak di dalam kotak, dan manipulasi sejati baru dilancarkan oleh `NY AM Open` (`20:00–21:30 WITA`) untuk menyapu `London High/Low` sebelum distribusi malam.'
          ],
          callout: {
            tone: 'tip',
            title: 'Latihan Observasi Wajib: Audit 10 Hari NY Midnight Open',
            body: 'Buka grafik `M15` `XAU/USD` 10 hari ke belakang, pasang garis vertikal tepat pada **`00:00 NY`** (`12:00 WITA` EDT / `13:00 WITA` EST) dan garis horizontal pada harga pembukaannya. Catat berapa kali titik terendah hari *Bullish* (atau titik tertinggi hari *Bearish*) terbentuk tepat di sisi berlawanan garis Midnight Open pada jam London atau awal NY!'
          }
        }
      ],
      keyTakeaways: [
        '**Power of Three (`AMD`)** adalah struktur pembentuk candle Daily: **Accumulation** (konsolidasi Asia membangun kolam order) → **Manipulation / Judas Swing** (gerakan tipuan awal berlawanan Daily Bias membentuk *Wick* harian) → **Distribution** (ekspansi menuju DOL).',
        '**NY Midnight Open (`00:00 NY`)** = **`12:00 WITA` (`11:00 WIB`)** saat EDT atau **`13:00 WITA` (`12:00 WIB`)** saat EST berfungsi memisahkan area diskon dan premium harian: cari **Buy di bawah Midnight Open** pada hari Bullish dan **Sell di atas Midnight Open** pada hari Bearish.',
        'Jangan pernah menebak *Judas Swing* tanpa bukti: pastikan manipulasi berlawanan dengan Daily Bias `D1`/`H4`, menyapu Liquidity kunci (`Asia H/L` atau `PDH/PDL`) atau menyentuh POI HTF, dan diikuti **`MSS` / `CISD` + `FVG`** di `M5`.',
        'Kenali 3 pengecualian pola AMD: hari tren satu arah ekstrem sejak Asia, hari pra-`FOMC`/`NFP` (manipulasi tertunda ke malam), serta manipulasi di `NY Open` yang menyapu `London High/Low`.'
      ],
      bridgeNext: 'Setelah memahami bagaimana siklus harian `AMD` bekerja di sekitar `NY Midnight Open` dan mengapa manipulasi muncul pada pembukaan sesi, langkah selanjutnya adalah menguasai peta jam-jam spesifik saat algoritma paling aktif mengeksekusi order. Jadwal lengkapnya dibahas di **Bab 16: Waktu Institusional — Killzone, Silver Bullet & Macro 20 Menit (Panduan WITA)**.',
      conceptBlocks: [
        {
          heading: 'Power of Three (AMD), NY Midnight Open & Judas Swing',
          paragraphs: [
            'Satu candle harian melewati tiga fase Liquidity: Accumulation (Asia), Manipulation/Judas Swing (gerakan tipuan berlawanan Daily Bias yang membentuk *Wick* harian), dan Distribution (ekspansi arah utama menuju DOL).',
            'NY Midnight Open (00:00 NY = 12:00 WITA / 11:00 WIB EDT atau 13:00 WITA / 12:00 WIB EST) memisahkan area diskon dan premium harian: prioritaskan Buy di bawah Midnight Open pada hari Bullish dan Sell di atasnya pada hari Bearish setelah konfirmasi MSS/CISD.'
          ]
        }
      ],
      mappingSteps: [
        'Tarik garis horizontal NY Midnight Open tepat pukul 00:00 NY (12:00 WITA / 11:00 WIB EDT atau 13:00 WITA / 12:00 WIB EST).',
        'Tandai rentang Accumulation Asia (Asia High & Asia Low) dan pastikan Daily Bias + batas invalidasi H1 sudah terkunci.',
        'Biarkan fase Manipulation (Judas Swing) melewati Midnight Open serta menyapu satu sisi Asia Range, lalu tunggu konfirmasi MSS/CISD + FVG di M5 sebelum masuk fase Distribution.'
      ],
      decisionTree: [
        {
          condition: 'Daily Bias Bullish dan pada awal London harga turun melewati NY Midnight Open serta menyapu Asia Low menyentuh OB H1.',
          action: 'Fase Manipulation (Judas Swing) berpotensi selesai — tunggu konfirmasi MSS/CISD + FVG pada M5 untuk mengikuti fase Distribution ke atas.'
        },
        {
          condition: 'Daily Bias Bullish, tetapi sejak Sesi Asia harga sudah naik +$22 jauh di atas NY Midnight Open tanpa konsolidasi.',
          action: 'Hari tren satu arah (pengecualian AMD) — jangan mengejar BUY di puncak; tunggu koreksi sehat ke FVG M15 atau peluang di Sesi New York.'
        }
      ],
      failedCase: {
        context: 'Pada hari Bullish, trader langsung membuka SELL saat melihat 2 candle merah pembukaan London menembus ke bawah Asia Low tanpa melihat Daily Bias.',
        whyFailed: 'Penurunan awal sesi tersebut adalah Judas Swing (fase Manipulation) di bawah NY Midnight Open untuk menyapu SSL sebelum fase Distribution naik mencetak +250 pips.'
      },
      validRules: [
        'Gunakan NY Midnight Open sebagai filter harga harian: Buy di bawah Midnight Open pada hari Bullish, Sell di atas Midnight Open pada hari Bearish.',
        'Tunggu gerakan tajam pertama pembukaan sesi selesai menyapu Liquidity dan terkonfirmasi MSS/CISD sebelum masuk pasar.'
      ],
      invalidRules: [
        'Mengejar breakout awal pembukaan sesi ke arah berlawanan Daily Bias.',
        'Memaksakan pola AMD selesai di Sesi London pada hari pra-FOMC/NFP yang masih berkonsolidasi hingga malam.'
      ],
      xauScenario: {
        context: 'Hari Bullish XAU/USD (EDT): NY Midnight Open 2.649,00, Asia Range 2.646,00–2.652,00.',
        steps: [
          'Pukul 14:30 WITA (13:30 WIB) Judas Swing turun ke 2.642,80 (di bawah Midnight Open & menyapu Asia Low menyentuh OB H1).',
          'Setelah konfirmasi MSS/CISD + FVG naik di M5 (2.645,00), fase Distribution mendorong harga menembus 2.649,00 → Asia High 2.652,00 → PDH 2.670,00.'
        ]
      },
      goldenRules: [
        'Gerakan tajam pertama pada pembukaan sesi sering merupakan fase Manipulation (Judas Swing); tunggu sweep selesai dan terkonfirmasi MSS/CISD sebelum masuk pasar.'
      ],
      practiceCta: {
        label: 'Latih Deteksi Judas Swing di 100 Kasus ICT',
        description: 'Uji ketepatan membaca perbedaan gerakan tipuan Judas Swing dari kelanjutan tren pada skenario chart Gold.',
        href: 'trading-practice/index.html'
      },
      quiz: [
        {
          question: 'Pada hari **Daily Bullish**, mengapa candle harian pada `XAU/USD` hampir selalu membentuk *Lower Wick* lebih dulu melalui **Judas Swing** sebelum melesat naik?',
          options: [
            'Karena server broker selalu mengalami error di pembukaan London',
            'Untuk mengeksekusi fase **Manipulation**: mendorong harga turun di bawah `NY Midnight Open` guna memicu *Sell Stop* ritel di bawah `Asia Low` dan mengisi order **Buy** institusi pada harga diskon',
            'Karena semua bank di Eropa tutup di jam pembukaan London',
            'Agar indikator Moving Average bisa bersilangan ke bawah'
          ],
          answerIndex: 1,
          explanation: 'Judas Swing memicu Sell Stop di bawah Asia Low sebagai counterparty bagi order Buy institusi pada harga murah (di bawah NY Midnight Open) sebelum fase Distribution naik.'
        },
        {
          question: 'Pukul berapakah garis **NY Midnight Open (`00:00 NY`)** terbentuk dalam standar waktu **WITA (`UTC+8`)**?',
          options: [
            '00:00 WITA sepanjang tahun',
            '**`12:00 WITA`** saat Musim Panas AS (`EDT`, +12 jam) dan **`13:00 WITA`** saat Musim Dingin AS (`EST`, +13 jam)',
            '06:00 WITA saat EDT dan 07:00 WITA saat EST',
            '20:00 WITA setiap hari'
          ],
          answerIndex: 1,
          explanation: '00:00 NY ditambah 12 jam (EDT) = 12:00 WITA (11:00 WIB); ditambah 13 jam (EST) = 13:00 WITA (12:00 WIB).'
        },
        {
          question: 'Daily Bias XAU/USD hari ini **BEARISH**. Menurut aturan `NY Midnight Open`, di mana lokasi paling ideal untuk mencari entry **SELL** dan apa syarat konfirmasinya?',
          options: [
            'Jauh di bawah NY Midnight Open setelah harga sudah turun -$25',
            'Di **atas** garis `NY Midnight Open` setelah **Judas Swing** naik menyapu `Asia High`/`BSL`, lalu terkonfirmasi **`MSS`/`CISD` + `FVG`** turun di `M5`',
            'Tepat di titik terendah pekan lalu',
            'Di jam rollover ketika spread melebar'
          ],
          answerIndex: 1,
          explanation: 'Pada hari Bearish, menjual di atas NY Midnight Open menempatkan posisi di area Premium harian setelah Judas Swing terbentuk dan dikonfirmasi MSS/CISD.'
        },
        {
          question: 'Bagaimana cara membedakan penurunan awal sesi London sebagai **Judas Swing** (akan berbalik naik) vs **Distribusi Bearish sejati**?',
          options: [
            'Judas Swing hanya terjadi pada hari Jumat',
            '**Judas Swing** berlawanan dengan Daily Bias `D1`/`H4`, menyapu `Asia Low`/`SSL` atau menyentuh POI HTF dengan penolakan, lalu mencetak **`MSS`/`CISD` balik ke atas**; sedangkan distribusi sejati searah tren HTF dan melanjutkan `BOS` turun',
            'Keduanya bisa dibedakan cukup dari warna latar belakang TradingView',
            'Jika candle M1 berwarna merah maka pasti tren turun 1 minggu'
          ],
          answerIndex: 1,
          explanation: 'Konteks HTF, lokasi sweep/POI HTF, serta konfirmasi MSS/CISD balik di M5 menjadi pembeda objektif antara manipulasi Judas Swing dan kelanjutan tren.'
        },
        {
          question: 'Pada hari menjelang rilis berita makro besar seperti **FOMC** atau **NFP**, mengapa pola `AMD` tidak boleh dipaksakan selesai di Sesi London?',
          options: [
            'Karena pasar tutup total di hari berita besar',
            'Karena harga sering tertahan datar (*double accumulation*) hingga rilis malam, sehingga fase manipulasi dan distribusi baru terjadi saat **Sesi New York**',
            'Karena NY Midnight Open tidak berlaku di bulan genap',
            'Karena Gold berhenti mengikuti USD saat berita besar'
          ],
          answerIndex: 1,
          explanation: 'Pada hari katalis makro besar, pasar kerap tertahan konsolidasi panjang hingga rilis berita memicu manipulasi dan distribusi di Sesi NY.'
        }
      ]
    },

    // =========================================================================
    // BAB 16 (BAGIAN III) — WAKTU INSTITUSIONAL: KILLZONE, SILVER BULLET & MACRO WITA
    // =========================================================================
    {
      id: 'jadwal-killzone-wita-silver-bullet',
      number: 16,
      levelId: 2,
      bookFormat: true,
      title: 'Waktu Institusional: Killzone, Silver Bullet & Macro 20 Menit (Panduan WITA)',
      subtitle: 'Panduan mendalam prinsip "Time > Price" dalam algoritma IPDA: jadwal eksak Killzone, Silver Bullet 60 menit, dan ICT Macro 20 menit dalam standar WITA (EDT & EST) plus padanan WIB, syarat ruang gerak Silver Bullet, serta zona waktu berbahaya di XAU/USD.',
      readMinutes: 13,
      diagramId: 'killzones-wita-timeline',
      diagramAfterSection: 1,
      summary: 'Kuasai prinsip Time > Price pada XAU/USD: peta lengkap Killzone & Silver Bullet dalam WITA (EDT vs EST) dan WIB, mekanisme 5 jendela ICT Macro 20 menit & 09:30 NY Equities Open, struktur setup Silver Bullet, cara memilih 1 sesi fokus harian agar bebas decision fatigue, serta jam Dead Zone & Rollover.',
      bookSections: [
        {
          number: '16.1',
          heading: 'Prinsip "Time > Price": Mengapa Pola Sempurna di Jam Sepi Sering Gagal?',
          paragraphs: [
            '**Killzone** adalah jendela waktu jam sibuk institusional (London & New York) tempat sebagian besar ekspansi harian Gold terjadi, **ICT Macro** adalah jendela algoritmik 20 menit (`xx:50–xx:10 NY`) saat injeksi likuiditas memicu pembalikan atau akselerasi cepat, dan **Silver Bullet** adalah jendela fokus 60 menit berprobabilitas tinggi untuk membidik setup *Sweep + FVG*.',
            'Salah satu hukum paling terkenal dalam metodologi ICT adalah **"Time first, then Price"**—periksa jamnya terlebih dahulu sebelum Anda menilai bentuk *candlestick* atau *Fair Value Gap*. Mengapa waktu lebih menentukan daripada bentuk pola di grafik? Karena algoritma pengiriman harga (*IPDA*) tidak menyuntikkan volume Liquidity secara merata sepanjang `24` jam:',
            '1. **Di Luar Jendela Aktif (*Dead Zone*, misal `11:30–13:30 WITA` atau `17:30–19:30 WITA`):** Meja perdagangan bank besar sedang sepi atau beristirahat. `FVG` dan `Order Block` yang tampak sangat rapi di `M5` tidak memiliki dorongan volume untuk mencapai `DOL`, sehingga harga bolak-balik menggerogoti Stop Loss.',
            '2. **Di Dalam Killzone, Macro, & Silver Bullet:** Pesanan institusional Eropa atau Amerika Serikat masuk serempak membuka atau menyeimbangkan posisi harian. Pada jendela inilah pergerakan `$10–$25` (`100–250 pips`) di Gold bisa tuntas dengan bersih dalam waktu `15–60` menit.',
            'Dengan membatasi tombol eksekusi hanya di dalam jendela waktu resmi, sebagian besar sinyal palsu harian otomatis tersaring sebelum Anda mengeluarkan uang sepeser pun.'
          ]
        },
        {
          number: '16.2',
          heading: 'Peta Waktu Institusional Lengkap (NY ke WITA EDT/EST & WIB)',
          paragraphs: [
            'Amerika Serikat memberlakukan perubahan jam musim panas (**`EDT`**, Maret–November, selisih **`+12 jam` ke WITA**) dan musim dingin (**`EST`**, November–Maret, selisih **`+13 jam` ke WITA**). Selalu pastikan status musim aktif agar jam pengamatan Anda tidak meleset 1 jam—terutama saat awal November atau pertengahan Maret:'
          ],
          table: {
            caption: 'Jadwal Lengkap Killzone & Silver Bullet ICT untuk Gold (XAU/USD)',
            headers: ['Jendela Waktu ICT', 'Waktu New York', 'WITA Musim Panas (EDT · Mar–Nov)', 'WITA Musim Dingin (EST · Nov–Mar)', 'Fungsi & Karakteristik di Gold'],
            rows: [
              ['**Asia Range**', '`20:00 – 00:00 NY`', '`08:00 – 12:00 WITA`', '`09:00 – 13:00 WITA`', 'Fase Akumulasi; tandai batas `Asia High`/`Asia Low`. Abaikan setup kecil di tengah kotak.'],
              ['**London Killzone**', '`02:00 – 05:00 NY`', '`14:00 – 17:00 WITA`', '`15:00 – 18:00 WITA`', 'Pembentukan *Judas Swing*, sapuan `Asia Range`, dan sering mencetak High/Low harian Gold.'],
              ['**London Silver Bullet**', '`03:00 – 04:00 NY`', '`15:00 – 16:00 WITA`', '`16:00 – 17:00 WITA`', 'Jendela fokus 60 menit menangkap ekspansi bersih setelah pembukaan sesi Eropa stabil.'],
              ['**NY AM Killzone**', '`07:00 – 10:00 NY` (ext `11:00`)', '`19:00 – 22:00` (ext `23:00`) WITA', '`20:00 – 23:00` (ext `00:00`) WITA', 'Volume puncak harian, rilis data makro AS (`08:30 NY`), dan pembukaan saham AS (`09:30 NY`).'],
              ['**NY AM Silver Bullet**', '`10:00 – 11:00 NY`', '`22:00 – 23:00 WITA`', '`23:00 – 00:00 WITA`', 'Jendela 60 menit terbaik setelah guncangan data `08:30` & pembukaan bursa `09:30 NY` selesai.'],
              ['**London Close**', '`10:00 – 12:00 NY`', '`22:00 – 00:00 WITA`', '`23:00 – 01:00 WITA`', 'Penutupan meja Eropa; rawan *profit-taking* atau koreksi balik dari puncak/lembah hari.'],
              ['**NY PM Silver Bullet**', '`14:00 – 15:00 NY`', '`02:00 – 03:00 WITA`', '`03:00 – 04:00 WITA`', 'Ekspansi penutupan NY; bertepatan dengan dini hari Indonesia (umumnya dilewati).']
            ]
          },
          paragraphsAfter: [
            '**Konversi cepat ke WIB (`UTC+7`):** kurangi tepat **1 jam** dari seluruh angka WITA di atas (misalnya saat `EST` musim dingin: London Killzone = `14:00–17:00 WIB`, NY AM Killzone = `19:00–22:00 WIB`, dan NY AM Silver Bullet = `22:00–23:00 WIB`).'
          ]
        },
        {
          number: '16.3',
          heading: 'ICT Macros (20 Menit `xx:50–xx:10`) & Momen 09:30 NY Equities Open',
          paragraphs: [
            'Di dalam durasi Killzone 3 jam, pergerakan paling eksplosif tidak terjadi di sembarang menit, melainkan terkonsentrasi pada jendela sempit berdurasi **20 menit** yang disebut **ICT Macros** (**10 menit sebelum pergantian jam hingga 10 menit sesudahnya: `xx:50 – xx:10 NY`**) serta momen pembukaan bursa saham AS pukul `09:30 NY`.',
            'Pada menit-menit tersebut, algoritma re-pricing melakukan kalibrasi ulang kuotasi antarbank sehingga sangat sering menyapu `High`/`Low` terdekat lalu melaju cepat ke target `DOL`:'
          ],
          exampleBox: {
            title: '5 Jendela Macro & Jam Kritis Paling Tajam di Pasar Gold (XAU/USD)',
            rows: [
              {
                label: '1. London Open Macro (`02:33–03:00 NY`)',
                detail: '`14:33–15:00 WITA` (EDT) / `15:33–16:00 WITA` (EST) — pemicu utama *Judas Swing* menyapu `Asia High/Low` menjelang London Silver Bullet.'
              },
              {
                label: '2. London Mid-Session Macro (`04:03–04:23 NY`)',
                detail: '`16:03–16:23 WITA` (EDT) / `17:03–17:23 WITA` (EST) — sering membentuk kelanjutan arah atau gelombang kedua Sesi London.'
              },
              {
                label: '3. NY AM Post-News Macro (`08:50–09:10 NY`)',
                detail: '`20:50–21:10 WITA` (EDT) / `21:50–22:10 WITA` (EST) — berjalan tepat 20 menit sesudah rilis data `08:30 NY`, menyaring ke arah mana harga mulai menetap.'
              },
              {
                label: '4. 09:30 NY Equities Open (`21:30 WITA` EDT / `22:30 WITA` EST)',
                detail: 'Pembukaan bursa saham AS (NYSE/Nasdaq) kerap menyuntikkan lonjakan Liquidity dadakan di `XAU/USD` (*stop hunt* singkat) sebelum arah menuju Silver Bullet terbentuk.'
              },
              {
                label: '5. NY AM Silver Bullet Macro (`09:50–10:10 NY`)',
                detail: '`21:50–22:10 WITA` (EDT) / `22:50–23:10 WITA` (EST) — jendela Macro terpenting malam hari yang melahirkan setup **NY AM Silver Bullet (`10:00–11:00 NY`)**.'
              }
            ]
          },
          paragraphsAfter: [
            '**Aturan disiplin Macro:** Jangan pernah menekan BUY/SELL hanya karena jam sudah masuk menit `:50`. Gunakan Macro sebagai *alarm kesiapan fokus*: jika harga baru saja menyapu `SSL/BSL` dan tiba di POI HTF tepat saat jendela Macro dimulai, probabilitas konfirmasi `MSS` bersih melonjak tajam.'
          ]
        },
        {
          number: '16.4',
          heading: 'Struktur Setup ICT Silver Bullet (Jendela Fokus 60 Menit)',
          paragraphs: [
            'Model **Silver Bullet** dirancang khusus bagi trader yang hanya punya waktu `1` jam fokus per hari. Mekanismenya ringkas namun menuntut 3 syarat wajib terpenuhi sekaligus di dalam jendela 60 menit (`03:00–04:00 NY` London atau `10:00–11:00 NY` New York):',
            '1. **Syarat Ruang Gerak Minimum (`≥ $10–$15` / `100–150 pips`):** Sebelum jam Silver Bullet dimulai, periksa ke mana target `DOL` (`PDH`/`PDL`, `London H/L`, atau `EQH/EQL`). Jika jarak ke target tersisa kurang dari `$10` karena harga sudah kehabisan tenaga sejak sesi sebelumnya, **SKIP** Silver Bullet hari itu.',
            '2. **Pemicu Sweep Liquidity Sebelum atau Awal Jendela:** Idealnya terjadi *sweep* terhadap `swing high/low` sesi sebelumnya atau `inducement` menjelang atau di 20 menit awal Silver Bullet (`xx:50–xx:10`).',
            '3. **FVG Pertama Pasca-MSS (`M5` / `M1`):** Masuk hanya pada **Fair Value Gap (`FVG`) pertama** yang lahir dari *Displacement* pematahan struktur (`MSS`/`CISD`) di dalam jendela 60 menit tersebut, mengarah ke target `DOL` yang masih memiliki ruang gerak cukup.'
          ]
        },
        {
          number: '16.5',
          heading: 'Strategi Anti-Decision Fatigue: Memilih 1 Sesi Fokus Harian',
          paragraphs: [
            'Salah satu penyebab terbesar trader melanggar SOP bukanlah kurangnya teori, melainkan **kelelahan mengambil keputusan (*decision fatigue*)** akibat memelototi chart `XAU/USD` dari pukul `09:00` pagi sampai `01:00` dini hari. Pilih **satu saja** dari dua jadwal fokus paling efektif di bawah ini sesuai kesibukan Anda:'
          ],
          exampleBox: {
            title: 'Dua Pilihan Jadwal Fokus Harian Trader Indonesia (Sertakan Konversi EDT & EST)',
            rows: [
              {
                label: 'Opsi A — Fokus London Killzone (Sore Hari)',
                detail: '**EDT (`Mar–Nov`):** `14:00–17:00 WITA` (`13:00–16:00 WIB`). **EST (`Nov–Mar`):** `15:00–18:00 WITA` (`14:00–17:00 WIB`). Fokus memantau *Judas Swing* terhadap `Asia High/Low` serta setup London Silver Bullet. Pukul `17:00/18:00 WITA` tutup chart eksekusi.'
              },
              {
                label: 'Opsi B — Fokus NY AM & Silver Bullet (Malam Hari)',
                detail: '**EDT (`Mar–Nov`):** `20:30–23:00 WITA` (`19:30–22:00 WIB`). **EST (`Nov–Mar`):** `21:30–00:00 WITA` (`20:30–23:00 WIB`). Ideal bagi yang bekerja siang hari: biarkan rilis data `08:30 NY` & bursa saham `09:30 NY` selesai dulu, lalu fokus berburu setup bersih di jendela `NY AM Silver Bullet`.'
              }
            ]
          }
        },
        {
          number: '16.6',
          heading: 'Zona Waktu Berbahaya di Gold (Dead Zone, Rollover & Akhir Pekan)',
          paragraphs: [
            'Sama pentingnya dengan mengetahui kapan harus masuk, Anda wajib mengunci daftar jam di mana tombol `Buy/Sell` harus **dikunci total**:',
            '• **London Lunch & Pre-NY Dead Zone (`17:00–19:30 WITA` EDT / `18:00–20:30 WITA` EST):** Transisi sepi antara penutupan pagi Eropa dan persiapan data AS; pergerakan sering mendatar atau menipu di tengah kotak.',
            '• **NY Lunch Dead Zone (`00:00–01:30 WITA` EDT / `01:00–02:30 WITA` EST):** Liquidity AS menurun drastis saat jam makan siang New York.',
            '• **Daily Rollover Gold (`05:00–06:00 WITA` EDT / `06:00–07:00 WITA` EST · `17:00–18:00 NY`):** Pasar spot Gold tutup selama 1 jam penuh dan spread di berbagai broker bisa melompat menjadi `$1,50–$4,00`. Haram membuka transaksi baru di sekitar jam rollover!',
            '• **Penutupan Akhir Pekan (Sabtu Subuh `05:00/06:00 WITA` s.d. Senin Subuh `05:00/06:00 WITA`):** Pasar Gold libur resmi; manfaatkan akhir pekan untuk evaluasi jurnal dan *backtest*.'
          ],
          callout: {
            tone: 'tip',
            title: 'Checklist Disiplin Jam Trading Sebelum Melihat Setup',
            body: '☐ Apakah saat ini kalender AS sedang **EDT (`+12j WITA`)** atau **EST (`+13j WITA`)**?\n☐ Apakah jam sekarang berada di dalam **1 sesi fokus** saya (`London KZ` atau `NY AM + Silver Bullet`), bukan *Dead Zone* / *Rollover*?\n☐ Jika mengincar *Silver Bullet*, apakah ruang menuju `DOL` masih tersisa minimal **`$10–$15`**?\n☐ Sudahkah saya menandai jendela **Macro 20 menit (`xx:50–xx:10`)** agar fokus penuh hanya pada menit berprobabilitas tertinggi?'
          }
        }
      ],
      keyTakeaways: [
        'Prinsip **Time > Price**: pola `FVG`/`OB` paling rapi sekalipun berisiko gagal di *Dead Zone*; fokuskan transaksi hanya di dalam **Killzone**, **ICT Macro 20 menit**, dan **Silver Bullet**.',
        'Wajib cek pergeseran **DST AS**: konversi NY ke WITA adalah **`+12 jam` saat `EDT` (Mar–Nov)** dan **`+13 jam` saat `EST` (Nov–Mar)**—kurangi 1 jam untuk WIB.',
        '**ICT Macros (`xx:50–xx:10 NY`)**—khususnya `09:50–10:10 NY` pasca-pembukaan bursa saham `09:30 NY`—berfungsi sebagai alarm fokus ketika harga mendekati POI HTF, bukan sinyal masuk tanpa konfirmasi `MSS`.',
        'Pilih **1 sesi fokus** (`London KZ` sore atau `NY AM + Silver Bullet` malam), pastikan ruang gerak menuju `DOL` masih `≥ $10–$15`, dan jauhi **Dead Zone** serta **Daily Rollover (`17:00–18:00 NY`)**.'
      ],
      bridgeNext: 'Setelah menguasai jam-jam institusional (`Killzone`, `Macro 20 menit`, dan `Silver Bullet`), ada satu faktor kalender yang sanggup membatalkan semua struktur teknikal dalam 5 detik jika Anda abai: rilis data makro Amerika Serikat. Kita tutup Bagian III dengan **Bab 17: Berita Ekonomi USD (CPI, NFP, FOMC) & Protokol News Lock**.',
      conceptBlocks: [
        {
          heading: 'Killzone, Silver Bullet & ICT Macros 20 Menit (WITA / WIB)',
          paragraphs: [
            'Time > Price: eksekusi paling bersih terjadi di dalam London Killzone (02:00–05:00 NY), NY AM Killzone (07:00–10:00 NY), dan jendela 60 menit Silver Bullet (03:00–04:00 NY & 10:00–11:00 NY) dengan penyesuaian DST (+12j EDT vs +13j EST ke WITA).',
            'ICT Macros 20 menit (xx:50–xx:10 NY, terutama 09:50–10:10 NY setelah 09:30 Equities Open) menandai jendela re-pricing algoritma saat sweep dan ekspansi menuju DOL sering terjadi.'
          ]
        }
      ],
      mappingSteps: [
        'Verifikasi apakah Amerika Serikat sedang menerapkan Musim Panas (EDT, NY +12 jam WITA) atau Musim Dingin (EST, NY +13 jam WITA).',
        'Pilih 1 sesi fokus harian (London Killzone atau NY AM + Silver Bullet) dan pastikan ruang menuju DOL masih tersisa ≥ $10–$15.',
        'Tandai jendela Macro 20 menit (xx:50–xx:10 NY) sebagai titik kewaspadaan saat harga menyentuh POI atau menyapu Liquidity, lalu kunci eksekusi di luar Killzone dan jam Rollover (17:00–18:00 NY).'
      ],
      decisionTree: [
        {
          condition: 'Muncul pola menarik pukul 18:15 WITA (17:15 WIB EDT) pada jeda London Lunch sebelum Sesi NY dibuka.',
          action: 'Abaikan / Skip — itu termasuk Dead Zone; tunggu Sesi NY AM Killzone dan rilis data 08:30 NY selesai agar tidak terjebak pergerakan bolak-balik.'
        },
        {
          condition: 'Pukul 22:05 WITA (EDT · NY AM Silver Bullet) harga menyapu low M5 setelah berita 20:30 & 09:30 NY Open mereda, dengan ruang $15 menuju DOL.',
          action: 'Seluruh syarat waktu, ruang gerak, dan pemicu terpenuhi — pantau FVG pertama pasca-MSS untuk eksekusi terukur.'
        }
      ],
      failedCase: {
        context: 'Trader memaksakan 4 transaksi di luar Killzone (11:30–13:30 WITA) karena tidak sabar menunggu pembukaan Sesi London, lalu mengejar Silver Bullet ketika jarak ke PDH tinggal $3.',
        whyFailed: 'Di luar Killzone Liquidity tipis dan choppy, sementara mengejar Silver Bullet tanpa ruang gerak ≥ $10–$15 membuat harga mentok di target dan langsung berbalik kena SL.'
      },
      validRules: [
        'Fokus pada 1 jendela Killzone atau Silver Bullet yang konsisten setiap hari dengan ruang gerak menuju DOL minimal $10–$15.',
        'Sesuaikan jam lokal WITA/WIB terhadap pergantian musim AS (+12 jam WITA saat EDT vs +13 jam WITA saat EST).'
      ],
      invalidRules: [
        'Memantau grafik sepanjang hari hingga kelelahan dan memaksa entry pada Dead Zone atau Daily Rollover (17:00–18:00 NY).',
        'Membuka transaksi hanya karena jam menunjukkan menit Macro (:50–:10) tanpa sweep, POI, atau konfirmasi MSS.'
      ],
      xauScenario: {
        context: 'Jadwal fokus NY AM Silver Bullet (EDT): data 20:30 WITA dan pembukaan saham AS 21:30 WITA (09:30 NY) telah lewat; jarak ke PDH masih $18.',
        steps: [
          'Pukul 21:50–22:10 WITA (Macro 09:50–10:10 NY): harga pullback menyapu swing low M5.',
          'Pukul 22:15 WITA (dalam Silver Bullet 22:00–23:00 WITA): konfirmasi MSS + FVG pertama muncul menuju target DOL harian.'
        ]
      },
      goldenRules: [
        'Dua jam fokus di dalam Killzone jauh lebih efektif dibanding dua belas jam memantau grafik tanpa filter waktu.'
      ],
      practiceCta: {
        label: 'Pantau Status Killzone Live di Cockpit Mapping',
        description: 'Cek otomatis apakah jam sekarang sedang berada di Asia, London KZ, NY AM KZ, atau Dead Zone langsung di header Mapping.',
        href: '../mapping/index.html'
      },
      quiz: [
        {
          question: 'Jam berapakah jendela **NY AM Silver Bullet (`10:00–11:00 NY`)** jika dikonversi secara eksak ke waktu **WITA (`UTC+8`)**?',
          options: [
            '10:00–11:00 WITA sepanjang tahun',
            '**`22:00–23:00 WITA`** saat Musim Panas (`EDT`, +12 jam) dan **`23:00–00:00 WITA`** saat Musim Dingin (`EST`, +13 jam)',
            '14:00–15:00 WITA saat EDT',
            '08:00–09:00 WITA setiap pagi'
          ],
          answerIndex: 1,
          explanation: '10:00–11:00 NY + 12 jam (EDT) = 22:00–23:00 WITA (21:00–22:00 WIB); + 13 jam (EST) = 23:00–00:00 WITA (22:00–23:00 WIB).'
        },
        {
          question: 'Selain jam masuk yang tepat, apa **3 syarat wajib** agar setup **Silver Bullet** (`60 menit`) layak dieksekusi pada `XAU/USD`?',
          options: [
            'Cukup melihat warna candle M1 hijau dua kali berturut-turut',
            'Masih ada **ruang gerak minimal `$10–$15`** menuju `DOL`, didahului **Sweep Liquidity / Inducement**, dan masuk di **FVG pertama pasca-`MSS`/`CISD`** di dalam jendela 60 menit',
            'Harus terjadi saat jam Daily Rollover `17:00 NY`',
            'Spread wajib di atas `$2,00` agar pergerakan cepat'
          ],
          answerIndex: 1,
          explanation: 'Tanpa ruang gerak ≥ $10–$15 menuju DOL, harga berisiko mentok sebelum mencapai R:R sehat; pemicu sweep + FVG pertama pasca-MSS menjadi kunci presisi Silver Bullet.'
        },
        {
          question: 'Mengapa momen **`09:30 NY` (`21:30 WITA` EDT / `22:30 WITA` EST)** sering memicu lonjakan sesaat sebelum **NY AM Silver Bullet** dimulai?',
          options: [
            'Karena pasar tutup pada jam tersebut',
            'Karena merupakan jam **pembukaan bursa saham AS (*Equities Open*)** yang menyuntikkan lonjakan Liquidity dadakan dan sering menyapu *stop* singkat sebelum Macro `09:50–10:10 NY`',
            'Karena jam tersebut adalah penutupan sesi Asia',
            'Karena broker melakukan reset saldo mingguan setiap pukul 09:30 NY'
          ],
          answerIndex: 1,
          explanation: 'Pembukaan bursa saham AS pukul 09:30 NY kerap memicu volatilitas awal/stop hunt singkat sebelum arah ekspansi bersih muncul di Macro 09:50–10:10 NY.'
        },
        {
          question: 'Bagaimana cara yang benar memanfaatkan **ICT Macro 20 Menit (`xx:50–xx:10 NY`)**?',
          options: [
            'Langsung tekan BUY atau SELL setiap menit ke-50 tanpa melihat struktur',
            'Sebagai **filter penguat fokus waktu** ketika harga sedang menyapu Liquidity atau tiba di POI HTF searah `DOL`, tetap wajib menunggu konfirmasi `MSS`/`FVG`',
            'Untuk menggandakan risiko menjadi 5% per transaksi',
            'Hanya dipakai pada hari Sabtu dan Minggu'
          ],
          answerIndex: 1,
          explanation: 'Macro adalah jendela penguat ketepatan waktu yang digabungkan dengan DOL dan struktur — bukan sinyal tekan tombol buta.'
        },
        {
          question: 'Pada jam berapakah **Daily Rollover Gold** berlangsung di waktu New York, dan mengapa dilarang membuka posisi baru di sekitar jam tersebut?',
          options: [
            '`09:00–10:00 NY`, karena volume terlalu besar',
            '**`17:00–18:00 NY`** (`05:00–06:00 WITA` EDT / `06:00–07:00 WITA` EST), karena pasar Gold tutup sementara 1 jam dan **spread melebar ekstrem (`$1,50–$4,00`)**',
            '`02:00–03:00 NY`, karena sesi London belum buka',
            'Tidak pernah ada jam rollover di XAU/USD'
          ],
          answerIndex: 1,
          explanation: 'Jam 17:00–18:00 NY adalah jeda penutupan harian spot Gold dengan spread sangat lebar yang mudah menyambar SL atau memberi harga isi buruk.'
        }
      ]
    },

    // =========================================================================
    // BAB 17 (BAGIAN III) — BERITA EKONOMI USD & PROTOKOL NEWS LOCK
    // =========================================================================
    {
      id: 'protokol-news-lock-usd',
      number: 17,
      levelId: 2,
      bookFormat: true,
      title: 'Berita Ekonomi USD (CPI, NFP, FOMC) & Protokol News Lock',
      subtitle: 'Panduan mendalam rantai transmisi makro The Fed/DXY/US10Y ke Gold (XAU/USD), karakter 4 berita Red Folder USD utama, mekanisme Spread Spike/Slippage/Two-Way Whipsaw, fenomena Spike Fade pasca-lonjakan berita, serta SOP Protokol News Lock (-15m s.d. +30m).',
      readMinutes: 13,
      diagramId: 'news-lock-shield',
      diagramAfterSection: 2,
      summary: 'Kuasai rantai transmisi data makro AS (Suku Bunga -> US10Y -> DXY -> XAU/USD), karakter 4 katalis Red Folder USD (CPI, NFP, FOMC, Core PCE/ISM), 3 risiko teknis (Spread Spike, Slippage, Seek & Destroy), bahaya FOMO saat spike berita, serta SOP lengkap Protokol News Lock -15m s.d. +30m.',
      bookSections: [
        {
          number: '17.1',
          heading: 'Rantai Transmisi Makro: Mengapa Data Ekonomi AS Mengguncang Emas Seketika?',
          paragraphs: [
            '**Berita Ekonomi *Red Folder USD*** adalah rilis data makro berdampak tinggi Amerika Serikat (`CPI`, `NFP`, `FOMC`, `PCE`, `ISM`) yang menggerakkan ekspektasi suku bunga The Fed secara mendadak, sedangkan **Protokol News Lock** adalah aturan penguncian eksekusi (`-15 menit` sebelum hingga `+30 menit` sesudah rilis) agar akun terlindungi dari lonjakan spread dan *slippage* ekstrem.',
            'Karena `XAU/USD` diukur dalam **Dolar Amerika Serikat (`USD`)** dan emas sendiri adalah aset tanpa imbal hasil bunga (*non-yielding asset*), hampir setiap lonjakan ekstrem `XAU/USD` bersumber dari perubahan ekspektasi suku bunga **Federal Reserve (`The Fed`)**. Memahami rantai transmisi makro di balik layar membuat Anda tidak mudah terkecoh oleh reaksi sesaat:',
            '1. **Data Ekonomi AS Panas (Inflasi `CPI/PCE` tinggi atau `NFP` kuat):** Pasar memperkirakan The Fed harus menahan suku bunga tinggi lebih lama (*hawkish*). Imbal hasil obligasi AS (**`US10Y`**) dan indeks Dolar (**`DXY`**) melonjak → memegang emas menjadi kurang menarik → **`XAU/USD` cenderung tertekan turun**.',
            '2. **Data Ekonomi AS Melemah / Sinyal Dovish:** Ekspektasi pemangkasan suku bunga meningkat → **`US10Y` & `DXY` melemah** → biaya peluang memegang emas turun → **`XAU/USD` cenderung menguat**.',
            '3. **Mengapa Tidak Boleh Menebak dari Angka Rilis Saja?** Sering kali angka `CPI` keluar sesuai atau sedikit lebih panas dari ekspektasi, tetapi emas malah melonjak dulu `$12` menyapu `BSL` sebelum akhirnya jatuh `$30` (*Buy the Rumor, Sell the News* / jebakan Liquidity). Institusi menggunakan detik rilis berita untuk menyapu dua sisi kolam `Stop Loss` lebih dulu!'
          ]
        },
        {
          number: '17.2',
          heading: '4 Katalis Red Folder USD Utama & Karakternya di Pasar Gold',
          paragraphs: [
            'Anda tidak perlu membaca seluruh kalender ekonomi dunia. Untuk trading `XAU/USD`, fokuskan kewaspadaan penuh setiap pekan pada **4 kelompok berita High Impact (`Red Folder USD`)** berikut:'
          ],
          table: {
            caption: '4 Katalis Red Folder USD Utama & Karakteristiknya pada XAU/USD',
            headers: ['Nama Katalis', 'Fokus Data yang Dinilai Pasar', 'Jam Rilis NY', 'Jam WITA (EDT / EST)', 'Perilaku Khas di Gold (XAU/USD)'],
            rows: [
              ['**US CPI & Core CPI**', 'Laju inflasi konsumen AS bulanan & tahunan.', '`08:30 NY` (pertengahan bulan)', '`20:30` (EDT) / `21:30` (EST)', 'Sangat eksplosif; kerap menyapu `$15–$35` dalam `1–5` menit pertama dan memicu tren besar malam hari.'],
              ['**US NFP & Unemployment**', 'Penambahan tenaga kerja non-pertanian & tingkat pengangguran AS.', '`08:30 NY` (Jumat pekan ke-1)', '`20:30` (EDT) / `21:30` (EST)', 'Paling terkenal memicu *Two-Way Whipsaw* (sapu atas lalu balik sapu bawah dalam 3 menit).'],
              ['**FOMC Rate & Powell Press Conf.**', 'Keputusan suku bunga The Fed + proyeksi (*Dot Plot*) + tanya-jawab.', '`14:00 & 14:30 NY`', '`02:00 & 02:30` (EDT) / `03:00 & 03:30` (EST)', 'Selalu berpotensi **2 gelombang**: arah awal pukul `14:00 NY` sering berbalik arah total saat konferensi pers `14:30 NY`.'],
              ['**Core PCE / PPI / Jobless Claims / ISM**', 'Inflasi acuan utama The Fed, inflasi produsen, klaim pengangguran, & sektor jasa/manufaktur.', '`08:30` atau `10:00 NY`', '`20:30/22:00` (EDT) / `21:30/23:00` (EST)', 'Katalis rutin mingguan/bulanan yang kerap menjadi bahan bakar *Liquidity Sweep* di Sesi NY AM.']
            ]
          },
          paragraphsAfter: [
            '**Catatan waktu WIB (`UTC+7`):** kurangi tepat **1 jam** dari angka WITA pada tabel di atas (`08:30 NY` = `19:30 WIB` EDT / `20:30 WIB` EST). **Perhatian khusus `10:00 NY` (`ISM` / *Consumer Sentiment*):** berita ini rilis tepat di awal jendela **NY AM Silver Bullet**, sehingga News Lock tetap wajib berlaku hingga `10:30 NY`!'
          ]
        },
        {
          number: '17.3',
          heading: 'Mengapa Akun Bisa Jebol Saat Berita: Spread Spike, Slippage & Liquidity Void',
          paragraphs: [
            'Banyak trader merasa aman karena sudah memasang Stop Loss `$4,00`. Padahal saat detik rilis `CPI` atau `NFP`, penyedia Liquidity institusional menarik sementara order *limit* mereka dari buku order untuk menghindari kerugian sepihak—menyebabkan **3 bahaya teknis** sekaligus:',
            '1. **Spread Spike (`20–50 Pips`):** Spread normal Gold `$0,25–$0,35` dapat melebar mendadak menjadi **`$2,00–$5,00`**. Posisi **SELL** bisa langsung terkena SL oleh garis *Ask* padahal candle chart (garis *Bid*) belum menyentuh level SL Anda.',
            '2. **Liquidity Void & Slippage:** Karena buku order kosong di antara dua harga, harga melompat langsung melewati level SL Anda. Misalnya SL di `2.650,00` dengan rencana rugi `$10`, tetapi harga lompat dari `2.653,00` langsung ke `2.641,00`—eksekusi penutupan terjadi di `2.641,00` sehingga kerugian nyata membengkak menjadi **`$32` (`3,2×` lipat rencana risiko)**.',
            '3. **Jebakan FOMO Spike & Two-Way Seek and Destroy:** Memasang `Buy Stop + Sell Stop` sebelum rilis atau mengejar candle hijau besar detik berita sangat berbahaya. Lonjakan awal kepanikan sering dijadikan alat oleh *Smart Money* untuk menyapu kolam `BSL/SSL` ritel (*Fade the Spike*) sebelum harga dibanting berbalik arah.'
          ],
          callout: {
            tone: 'warn',
            title: 'Haram FOMO Mengejar Candle Lonjakan Berita!',
            body: 'Saat melihat candle `M1`/`M5` melonjak `$15` tepat pada menit rilis berita (atau headline geopolitik mendadak), jangan pernah langsung menekan tombol searah lonjakan tersebut. Biarkan lonjakan awal selesai menyapu Liquidity ekstrem (`Supply/Demand M15`), baru lihat apakah terbentuk **absorption wick + MSS pembalikan** atau **retracement ke FVG sah** setelah spread normal.'
          }
        },
        {
          number: '17.4',
          heading: 'SOP 3 Tahap Protokol News Lock (-15 Menit s.d. +30 Menit)',
          paragraphs: [
            'Protokol **News Lock** bukan bertujuan membuat Anda takut terhadap berita, melainkan memisahkan **jendela perjudian detik rilis** dari **jendela probabilitas tinggi pasca-berita**:'
          ],
          exampleBox: {
            title: 'SOP Lengkap Menghadapi Red Folder USD (Contoh US CPI 20:30 WITA / 19:30 WIB EDT)',
            rows: [
              {
                label: 'Tahap 1 — Pra-Rilis: News Lock Aktif (`20:15 WITA` / `-15 Menit`)',
                detail: '**DILARANG membuka posisi baru** serta hapus pending order tipis yang terlalu dekat dengan harga berjalan. Jika Anda sudah memegang posisi profit dari Sesi London, amankan minimal **`70%–100%`** profit (atau kunci `BEP+` dengan jarak aman, sadar risiko *slippage* jika tetap ditahan).'
              },
              {
                label: 'Tahap 2 — Detik Rilis s.d. `+30 Menit` (`20:30 – 21:00 WITA` · Observasi Murni)',
                detail: 'Lepas tangan dari mouse/layar order. Perhatikan dua hal saja: **(a) Liquidity Pool mana (`London High/Low`, `PDH/PDL`) yang baru disapu oleh wick lonjakan berita**, dan **(b) ke mana arah penutupan body candle `M15` setelah menit ke-30**.'
              },
              {
                label: 'Tahap 3 — Pasca-Rilis (`21:00+ WITA` · Eksekusi Terukur)',
                detail: 'Cek ulang spread di MT5 (`kembali normal $0,20–$0,35`). Jika lonjakan berita baru saja menyapu `PDH/PDL` atau `London H/L` lalu mencetak `Displacement` & **`MSS`/`CISD`** bersih, rancang entry *retracement* di `FVG`/`OB` menuju `DOL`—yang sering kali selaras sempurna dengan jendela **`NY AM Silver Bullet` (`22:00 WITA`)**!'
              }
            ]
          }
        },
        {
          number: '17.5',
          heading: 'Menangkap Setup Bersih Pasca-Berita & Aturan Khusus Hari FOMC',
          paragraphs: [
            'Setelah badai `30` menit mereda, berita ekonomi justru sering menjadi **sahabat terbaik** trader ICT. Mengapa? Karena volatilitas berita mempercepat proses Sweep Liquidity (`Sweep ERL`) yang biasanya memakan waktu berjam-jam menjadi hanya beberapa menit.',
            'Contoh paling sering di `XAU/USD`: sebelum `CPI` (`20:30 WITA`), harga mengambang di tengah range. Tepat saat `CPI` rilis, harga menukik menyapu `London Low` & `PDL` (`SSL`), lalu pukul `20:45–21:00 WITA` candle `M15` berbalik menutup *body* di atas `PDL` dengan `Bullish Displacement`. Setelah pukul `21:00 WITA` spread normal, Anda punya *Origin* bawah yang sangat kuat untuk membidik `London High`/`PDH` pada sesi `NY AM Silver Bullet`.',
            '**Pengecualian Keras Hari FOMC (`Rate Decision`):** Pada hari keputusan suku bunga `The Fed`, Sesi Asia hingga awal New York kerap mengalami kondisi **Seek and Destroy** (sapu atas lalu sapu bawah berulang tanpa arah karena seluruh bank menunggu pukul `14:00 NY` / `02:00` atau `03:00 WITA`). Pada hari FOMC, lebih bijak mengurangi risiko ke **`0,5%`** atau menjadikannya **No-Trade Day**.'
          ]
        },
        {
          number: '17.6',
          heading: 'Checklist Keselamatan Berita & Ringkasan Kerangka Bias–Waktu',
          paragraphs: [
            'Dengan menggabungkan **Draw on Liquidity (`DOL`)**, **Daily Bias & Garis Invalidasi**, siklus **AMD & NY Midnight Open**, jadwal **Killzone/Macro/Silver Bullet**, serta **Protokol News Lock**, Anda tidak lagi masuk ke pasar dengan mata tertutup. Gunakan checklist keselamatan di bawah ini setiap malam sebelum membuka sesi New York.'
          ],
          callout: {
            tone: 'tip',
            title: 'Checklist 4 Langkah Sebelum Sesi Malam (Wajib Cek Kalender Market Intel)',
            body: '☐ Apakah ada berita **Red Folder USD** (`CPI`, `NFP`, `FOMC`, `Core PCE`, `ISM`) pada sesi malam ini?\n☐ Sudahkah saya memasang alarm/pengingat **News Lock `-15 menit`** sebelum jam rilis?\n☐ Jika ada posisi aktif dari Sesi London, apakah profit sudah diamankan sebelum jendela News Lock?\n☐ Setelah `+30 menit` pasca-rilis, apakah **spread sudah normal** dan **Origin sweep berita** sudah terkonfirmasi oleh `MSS` / `CISD`?'
          }
        }
      ],
      keyTakeaways: [
        'Rantai makro emas: data AS kuat → ekspektasi suku bunga tinggi → **`US10Y` & `DXY` naik** → `XAU/USD` cenderung tertekan turun (dan sebaliknya), namun detik rilis tetap rawan jebakan sapuan dua arah.',
        'Empat katalis *Red Folder USD* utama: **US CPI**, **US NFP**, **FOMC + Konferensi Pers** (2 gelombang), dan **Core PCE / PPI / Jobless Claims / ISM**.',
        'Jangan menahan posisi SL tipis atau memasang `Buy Stop + Sell Stop` saat detik rilis karena risiko **Spread Spike (`$2–$5`)**, **Slippage (rugi 2–3× lipat rencana)**, dan **Two-Way Whipsaw**.',
        'Patuhi **Protokol News Lock (`-15 menit` s.d. `+30 menit`)**: amankan profit lama pra-rilis, amati pool mana yang disapu oleh wick berita, lalu cari entry terukur setelah spread normal dan struktur `MSS`/`CISD` terbentuk (dan kurangi risiko / skip pada hari **FOMC**).'
      ],
      bridgeNext: 'Seluruh panduan Bias dan waktu pada **Bagian III (Bab 13–17)** kini telah dikuasai sepenuhnya. Memasuki **Bagian IV (Mesin Zona Entry ICT / PD Arrays)**, kita mulai membedah alat pembentuk zona masuk paling presisi—dimulai dari syarat pertamanya di **Bab 18: Displacement — Mengenali Jejak Dorongan Institusi yang Sah**.',
      conceptBlocks: [
        {
          heading: 'Rantai Makro USD, Bahaya Detik Rilis & Protokol News Lock (-15m s.d. +30m)',
          paragraphs: [
            'Berita Red Folder USD (CPI, NFP, FOMC, Core PCE/ISM) mengubah ekspektasi suku bunga The Fed, US10Y, dan DXY dalam hitungan detik, sekaligus memicu Spread Spike, Slippage (Liquidity Void), dan Two-Way Whipsaw.',
            'Patuhi Protokol News Lock (-15 menit sebelum hingga +30 menit sesudah rilis; khusus FOMC tunggu konferensi pers selesai), amankan posisi profit sebelumnya, lalu manfaatkan Sweep Liquidity pasca-berita setelah spread normal.'
          ]
        }
      ],
      mappingSteps: [
        'Cek tab Kalender Ekonomi di modul Market Intel setiap pagi dan catat jam rilis Red Folder USD dalam WITA/WIB (EDT vs EST).',
        'Aktifkan News Lock pada -15 menit sebelum rilis: tutup/amankan posisi berjalan dan dilarang membuka posisi atau pending order baru.',
        'Pada +30 menit pasca-rilis, pastikan spread kembali normal ($0,20–$0,35) dan identifikasi Liquidity Pool yang baru disapu lonjakan berita sebelum mencari konfirmasi MSS/CISD.'
      ],
      decisionTree: [
        {
          condition: 'Tersisa 12 menit menuju rilis US CPI (20:30 WITA / 19:30 WIB EDT) dan muncul pola M5 yang tampak rapi.',
          action: 'STOP — News Lock aktif (-15m). Jangan membuka posisi baru dan jangan mengejar candle spike; tunggu hingga 21:00 WITA setelah spread stabil.'
        },
        {
          condition: 'Sudah memegang posisi BUY profit +$12 dari Sesi London, dan 20 menit lagi NFP akan rilis.',
          action: 'Amankan minimal 70%–100% profit atau tutup penuh sebelum NFP agar keuntungan tidak tergerus whipsaw dan slippage.'
        },
        {
          condition: '35 menit setelah rilis berita, spread sudah normal ($0,30) dan wick berita baru saja menyapu PDL diikuti MSS bullish bersih di M15/M5.',
          action: 'Origin sweep berita sudah terbentuk — susun entry pullback FVG/OB secara terukur menuju DOL atas di NY AM Silver Bullet.'
        }
      ],
      failedCase: {
        context: 'Trader memasang Buy Stop +$3 dan Sell Stop -$3 satu menit sebelum rilis NFP dengan Stop Loss ketat $3, serta ikut mengejar candle hijau pertama.',
        whyFailed: 'Whipsaw 15 detik pertama menyapu kedua sisi disertai spread spike $3 dan slippage Liquidity Void — kedua order tereksekusi dan merugi jauh melampaui rencana -1%.'
      },
      validRules: [
        'Periksa Kalender Ekonomi Market Intel setiap pagi sebelum membuka grafik.',
        'Patuhi News Lock -15 menit sebelum hingga +30 menit sesudah rilis Red Folder USD, dan jadikan hari FOMC sebagai mode defensif 0,5% / No-Trade Day.'
      ],
      invalidRules: [
        'Menahan posisi scalping ber-SL ketat melewati detik rilis CPI, NFP, atau FOMC.',
        'Memasang perangkap Buy Stop & Sell Stop bersamaan atau FOMO mengejar candle lonjakan detik berita.'
      ],
      xauScenario: {
        context: 'Rabu malam EDT: rilis US CPI pukul 20:30 WITA (19:30 WIB).',
        steps: [
          '20:15–21:00 WITA (19:15–20:00 WIB): News Lock aktif — tidak membuka posisi; amati bagaimana wick CPI menyapu PDL 2.635 lalu berbalik tutup di atasnya.',
          '21:00+ WITA (20:00+ WIB): Spread kembali normal dan konfirmasi MSS/FVG bullish terbentuk menuju PDH 2.665 di Sesi NY AM.'
        ]
      },
      goldenRules: [
        'Tunggu lonjakan berita selesai menyapu Liquidity dan spread kembali normal sebelum mengambil risiko eksekusi.'
      ],
      practiceCta: {
        label: 'Buka Kalender Ekonomi & News Lock',
        description: 'Cek jadwal berita merah USD hari ini dan status News Lock otomatis pada modul Market Intel.',
        href: '../market-intel/index.html'
      },
      quiz: [
        {
          question: 'Secara rantai transmisi makro, jika data inflasi **US CPI** atau **NFP** dirilis jauh **lebih kuat/panas** dari perkiraan pasar, apa efek teoretisnya terhadap **`US10Y`**, **`DXY`**, dan **`XAU/USD`**?',
          options: [
            'The Fed langsung memangkas suku bunga ke 0% sehingga Gold terbang lurus tanpa pullback',
            'Ekspektasi suku bunga The Fed bertahan tinggi → **`US10Y` & `DXY` cenderung menguat** → **menekan `XAU/USD` turun** (tetap waspadai *sweep* dua arah di menit awal)',
            'DXY langsung jatuh bebas dan emas berhenti bergerak',
            'Tidak ada hubungan antara suku bunga The Fed dengan Dolar AS'
          ],
          answerIndex: 1,
          explanation: 'Data ekonomi AS yang lebih panas mendorong ekspektasi suku bunga tinggi lebih lama, sehingga US10Y & DXY menguat dan menekan emas (non-yielding asset).'
        },
        {
          question: 'Berapa rentang waktu baku **Protokol News Lock** untuk berita **Red Folder USD** dan apa pengecualian pada hari **FOMC**?',
          options: [
            '1 menit sebelum sampai 1 menit sesudah rilis',
            '**`-15 menit` sebelum hingga `+30 menit` sesudah rilis**; khusus **FOMC** wajib waspada dua gelombang (`14:00` rilis angka & `14:30 NY` konferensi pers) sehingga lebih bijak tunggu konferensi pers selesai atau `No-Trade Day`',
            'Hanya 5 detik tepat saat angka keluar',
            'Tidak perlu News Lock selama sudah memasang SL `$3`'
          ],
          answerIndex: 1,
          explanation: 'Rentang -15m s.d. +30m melindungi dari spread spike pra-rilis dan whipsaw pasca-rilis; pada FOMC, pidato jam 14:30 NY kerap membalikkan reaksi jam 14:00 NY.'
        },
        {
          question: 'Mengapa memasang SL `$4,00` **tidak menjamin** kerugian terbatas di `$4,00` jika menahan posisi melewati detik rilis **CPI** atau **NFP**?',
          options: [
            'Karena MT5 menghapus tombol SL saat berita rilis',
            'Karena **Spread Spike (`$2–$5`)** dan **Liquidity Void / Slippage**: harga dapat melompat melewati level SL tanpa antrean Liquidity di antaranya, sehingga rugi nyata membengkak **2–3× lipat**',
            'Karena NFP hanya berlaku untuk mata uang Euro',
            'Karena SL otomatis berubah menjadi Take Profit'
          ],
          answerIndex: 1,
          explanation: 'Ketika Liquidity ditarik saat detik rilis berita besar, SL tereksekusi di harga pasar tersedia berikutnya (slippage) sehingga kerugian jauh melampaui rencana.'
        },
        {
          question: 'Anda sudah memegang posisi BUY profit `+$12` dari Sesi London, dan `20 menit` lagi **US CPI (`20:30 WITA` EDT)** akan rilis. Langkah paling disiplin adalah...',
          options: [
            'Menambah lot 2× lipat tepat sebelum CPI keluar',
            'Mengamankan minimal **`70%–100%` profit** (atau tutup penuh sebelum jendela News Lock `-15m`) daripada mempertaruhkan profit pada volatilitas acak',
            'Menghapus Stop Loss agar tidak tersentuh whipsaw',
            'Memasang Buy Stop + Sell Stop berjarak `$1`'
          ],
          answerIndex: 1,
          explanation: 'Melindungi keuntungan yang sudah diraih sebelum jendela News Lock menghindarkan akun dari pembalikan instan dan slippage.'
        },
        {
          question: 'Bagaimana cara paling cerdas memanfaatkan berita **Red Folder USD** setelah badai `30 menit` pasca-rilis selesai dan spread kembali normal (`$0,25–$0,35`)?',
          options: [
            'Menebak arah 10 detik sebelum berita bulan depan keluar',
            'Menggunakan *Wick* lonjakan berita yang menyapu **`PDH`/`PDL` atau `London H/L`** sebagai **Origin Sweep** yang sah, lalu menunggu konfirmasi **`MSS`/`CISD` + `FVG`** menuju `DOL`',
            'Langsung entry tanpa SL karena berita sudah selesai',
            'Berhenti trading selama 2 minggu penuh setelah setiap rilis CPI'
          ],
          answerIndex: 1,
          explanation: 'Volatilitas berita sering mempercepat Sweep Liquidity penting; setelah spread normal dan MSS/CISD terkonfirmasi, arah pasca-berita jauh lebih bersih untuk dieksekusi.'
        }
      ]
    },

    // =========================================================================
    // BAB 14 (BAGIAN III) — MENENTUKAN DAILY BIAS & NEXT-DAY EXPANSION
    // =========================================================================
    {
      id: 'daily-bias-draw-on-liquidity',
      number: 14,
      levelId: 2,
      bookFormat: true,
      title: 'Menentukan Daily Bias & Membaca Arah Candle Harian (Next-Day Expansion)',
      subtitle: 'Panduan mendalam menyusun Daily Bias objektif tanpa Asumsi Bias Sepihak: struktur candle Daily (OLHC/OHLC), 4 pola Next-Day Expansion + Outside Bar di Gold, konfluensi terbalik DXY & US10Y beserta anomali Safe-Haven, aturan 1 Garis Invalidasi H1, dan studi kasus pagi hari.',
      readMinutes: 13,
      diagramId: 'daily-bias-dol',
      diagramAfterSection: 1,
      summary: 'Kuasai cara objektif menyusun Daily Bias pada XAU/USD: bedah formasi OLHC/OHLC, 4 pola penutupan candle Daily kemarin (Next-Day Expansion) + Outside Bar, filter DXY/US10Y dengan kewaspadaan anomali Safe-Haven, aturan baku 1 kalimat (Origin -> DOL -> Batas Batal H1), serta studi kasus pagi dan pembatalan intraday.',
      bookSections: [
        {
          number: '14.1',
          heading: 'Prinsip Daily Bias: Filter Probabilitas Harian vs Jebakan Bias Subjektif',
          paragraphs: [
            '**Daily Bias** adalah arah prioritas transaksi untuk sesi hari ini (`Bullish`, `Bearish`, atau `Netral`) yang dibangun dari bukti struktur candle harian (**Next-Day Expansion**) dan target **`Draw on Liquidity (DOL)` Fresh** terdekat. Pahami perbedaan krusial ini: **Daily Bias BUKAN ramalan mutlak** bahwa candle Daily hari ini wajib ditutup hijau atau merah.',
            'Mengapa memperlakukan Daily Bias sebagai *ramalan mutlak* sangat berbahaya? Karena hal itu melahirkan penyakit psikologis bernama **Bias Subjektif**—yaitu ketika seorang trader sudah jatuh cinta pada opininya di pagi hari (misalnya *"hari ini Gold pasti terbang"*), sehingga ketika struktur `H1` berbalik mencetak `Bearish BOS` di Sesi London, ia tetap memaksakan entry Buy berkali-kali hingga akun hancur.',
            'Sebaliknya, Daily Bias yang sehat memberi dua manfaat sekaligus: **(1) menyaring setup berprobabilitas rendah** yang melawan arus utama, dan **(2) menyediakan garis batal objektif** untuk mengakui bahwa kondisi pasar telah berubah.'
          ]
        },
        {
          number: '14.2',
          heading: 'Struktur Candle Daily & 4 Pola Next-Day Expansion pada Gold (XAU/USD)',
          paragraphs: [
            'Cara tercepat menyusun Daily Bias setiap pagi dalam 60 detik adalah membuka grafik **Daily (`D1`)** `XAU/USD`, lalu membandingkan penutupan candle kemarin (*Previous Day Candle*) terhadap *High* dan *Low* candle 2 hari lalu (**Model Next-Day Expansion**). Prinsip utamanya sederhana: apakah pasar **menerima** harga di luar batas lama (*Body Close*) atau **menolak** setelah mengambil Liquidity (*Wick Sweep*)?'
          ],
          table: {
            caption: '4 Pola Penutupan Candle Daily (Next-Day Expansion) + Outside Bar pada XAU/USD',
            headers: ['Pola Penutupan Candle Daily Kemarin', 'Pesan Algoritma di Baliknya', 'Daily Bias Hari Ini', 'Target DOL & Langkah Praktis'],
            rows: [
              [
                '**1. Body Close Melewati High 2 Hari Lalu**',
                'Pembeli menerima harga yang lebih tinggi (*Expansion / Liquidity Run* ke atas).',
                '**BULLISH** (condong lanjut naik)',
                'Targetkan **`PDH` kemarin** / `BSL` atas; tunggu *pullback* dulu ke area *Discount* (`NY Midnight Open` / `FVG H1`).'
              ],
              [
                '**2. Wick Sweep High 2 Hari Lalu, lalu Body Close di Bawahnya**',
                'Liquidity beli di atas sudah disapu (*Origin* atas) dan pembeli gagal mempertahankan penutupan di luar range.',
                '**BEARISH** (condong berbalik turun)',
                'Targetkan **`PDL` kemarin** atau `IRL` (`FVG`/`OB H1`) di bawah; cari entry **SELL** di area *Premium* intraday.'
              ],
              [
                '**3. Wick Sweep Low 2 Hari Lalu, lalu Body Close di Atasnya**',
                'Liquidity jual di bawah sudah disapu (*Origin* bawah) dan penjual gagal menutup body di bawah level lama.',
                '**BULLISH** (condong berbalik naik)',
                'Targetkan **`PDH` kemarin** atau `IRL` (`FVG`/`OB H1`) di atas; cari entry **BUY** di area *Discount* intraday.'
              ],
              [
                '**4. Inside Bar (High & Low Terjepit di Dalam Candle Kemarinnya)**',
                'Pasar mengompres volatilitas (akumulasi energi) menjelang katalis sesi atau berita.',
                '**NETRAL (WAIT)**',
                'DILARANG menebak di pagi hari; tunggu Sesi London atau NY menyapu salah satu batas (`PDH/PDL` atau `Asia H/L`) lebih dulu.'
              ],
              [
                '**5. Outside Bar / Engulfing Dua Arah**',
                'Kemarin sudah menyapu kedua sisi (`High` dan `Low` 2 hari lalu). Perhatikan **dekat sisi mana body-nya ditutup**.',
                'Ikuti **arah Body Close dominan** atau **Netral** jika *wick* atas-bawah sama panjang',
                'Waspadai *retracement* dalam (`50%` rentang candle kemarin) sebelum ekspansi baru berjalan.'
              ]
            ]
          }
        },
        {
          number: '14.3',
          heading: 'Filter Konfluensi Lintas Aset: DXY & US10Y (Plus Pengecualian Safe-Haven)',
          paragraphs: [
            'Karena `XAU/USD` berhadapan langsung dengan Dolar AS, trader profesional selalu melirik grafik **Indeks Dolar (`DXY`)** dan imbal hasil obligasi AS 10 tahun (**`US10Y`**) pada timeframe `Daily` & `H1` sebagai filter konfirmasi pagi:',
            '• **Korelasi Normal (Berlawanan Arah):** Jika `XAU/USD` menunjukkan Bias *Bullish* (misalnya pasca-sweep Low harian) **dan pada saat yang sama `DXY` baru menyapu High harian / menabrak `Bearish FVG H1`**, keyakinan Bias *Bullish* Gold menjadi jauh lebih solid.',
            '• **Sinyal Peringatan Konflik:** Jika Anda ingin *Buy* Gold sementara `DXY` baru saja memantul agresif naik dari `SSL`/`Discount` menuju `BSL` atas, kurangi ukuran posisi atau tunggu konfirmasi tambahan di `M15`/`M5`.',
            '• **Anomali Krisis Geopolitik (*Safe-Haven Dual Rally*):** Saat pecah eskalasi perang atau kepanikan perbankan global, investor bisa memborong Dolar AS sekaligus Emas secara bersamaan (*korelasi positif sementara*). Karena itu, gunakan `DXY` hanya sebagai **filter pendukung**—struktur harga murni pada grafik `XAU/USD` tetap pengambil keputusan utama.'
          ]
        },
        {
          number: '14.4',
          heading: 'Protokol 4 Langkah Menyusun Kalimat Bias Baku & Garis Invalidasi H1',
          paragraphs: [
            'Setiap pagi sebelum sesi aktif dimulai, susun Daily Bias Anda dalam waktu kurang dari 2 menit menggunakan formula wajib **`Origin → DOL → Batas Invalidasi H1`**:',
            '1. **Baca Penutupan Candle `D1` Kemarin:** Tandai `PDH` dan `PDL`, lalu klasifikasikan apakah kemarin berbentuk *Body Close Expansion*, *Wick Sweep Reversal*, *Inside Bar*, atau *Outside Bar*.',
            '2. **Selaraskan dengan Struktur `H1` & Target `DOL`:** Cari *Strong High* atau *Strong Low* di `H1` serta pastikan target `DOL` masih berstatus **Fresh**.',
            '3. **Cek Sekilas `DXY` & Kalender Berita:** Pastikan tidak ada konflik keras dari `DXY` dan catat jam **News Lock** bila ada Red Folder USD hari ini.',
            '4. **Kunci 1 Garis Invalidasi (`H1`) Secara Tertulis:** Tentukan level `H1` tertentu yang jika ditembus **body close**, maka skenario bias pagi **otomatis gugur**. Ini adalah rem pengaman paling ampuh melawan *Bias Subjektif*.'
          ]
        },
        {
          number: '14.5',
          heading: 'Studi Kasus Lengkap Pagi Hari & Skenario Pembatalan Intraday (XAU/USD)',
          paragraphs: [
            'Perhatikan contoh nyata bagaimana seorang trader menyusun catatan pagi dan langsung mengubah sikap secara objektif ketika pasar mematahkan garis invalidasi:'
          ],
          exampleBox: {
            title: 'Catatan Daily Bias Pagi XAU/USD + Protokol Batal Real-Time',
            rows: [
              {
                label: '1. Data Grafik Pagi (08:30 WITA / 07:30 WIB)',
                detail: 'Candle `Daily` kemarin turun menyapu Low 2 hari lalu dengan *Wick* panjang lalu menutup *body* Bullish di atasnya. Di `H1`, struktur membentuk `HH–HL` dengan *Strong Low* utama di **`2.640,00`**. `PDH` masih **Fresh** di **`2.672,00`**, dan `DXY` melemah dari `Premium` menuju `SSL`.'
              },
              {
                label: '2. Rumusan Baku 1 Kalimat (Origin → DOL → Invalidasi)',
                detail: '**"Bias hari ini BULLISH (Origin: Sweep Low harian & DXY melemah) menuju DOL `PDH 2.672,00`. Skenario ini BATAL total jika candle `H1` menutup body di bawah `2.640,00`."**'
              },
              {
                label: '3. Skenario A — Berjalan Sesuai Rencana (London Killzone)',
                detail: 'Pukul `15:15 WITA`, Gold menyapu `Asia Low` di `2.645,00` (masih di atas garis batal `2.640,00`!) lalu mencetak `MSS` naik di `M5` → trader masuk **BUY** terarah menuju `PDH 2.672,00`.'
              },
              {
                label: '4. Skenario B — Garis Invalidasi Ditembus (16:00 WITA)',
                detail: 'Jika pada pukul `16:00 WITA` terjadi berita mendadak dan candle `H1` menutup **body** di `2.637,00` (jebol di bawah `2.640,00`), trader **seketika membatalkan Bias Bullish**, tidak melakukan *averaging buy*, dan beralih netral menunggu struktur baru.'
              }
            ]
          }
        },
        {
          number: '14.6',
          heading: '3 Jebakan Klasik Daily Bias di Gold & Checklist 60 Detik',
          paragraphs: [
            'Hindari tiga kesalahan paling mahal yang sering dilakukan trader saat menggunakan Daily Bias di `XAU/USD`:',
            '1. **Memaksa Mencari Arah pada Hari `Inside Bar`:** Ketika candle Daily kemarin terjepit penuh di dalam candle sebelumnya, tidak ada petunjuk ekspansi yang kuat. Memaksa menebak arah di pagi hari sama dengan menebak lemparan koin—tetapkan **Bias Netral (`WAIT`)** sampai Sesi London atau New York menyapu salah satu sisi.',
            '2. **Mengubah Bias Setiap Kali 1 Candle `M5` Berubah Warna:** Jangan mencampuradukkan *Daily Bias* dengan fluktuasi noise `M5`. Penurunan di `M5` yang masih berada di atas garis invalidasi `H1` sering kali hanyalah koreksi sehat ke zona *Discount* atau *Judas Swing* sebelum harga melesat searah bias.',
            '3. **Lupa Mengecek Sisa Ruang di Hari Jumat / Akhir Pekan (*Friday Profit-Taking*):** Jika Senin–Kamis emas sudah reli satu arah `+$70` mendekati `PWH`, waspadai pola pembalikan parsial (*Friday TGIF*) di hari Jumat—bias tidak harus selalu mengejar puncak baru ketika target mingguan sudah tercapai.'
          ],
          callout: {
            tone: 'tip',
            title: 'Checklist 60 Detik Menyusun Daily Bias Setiap Pagi',
            body: '☐ Apa pola penutupan **candle Daily kemarin** (*Body Expansion*, *Wick Sweep*, *Inside Bar*, atau *Outside Bar*)?\n☐ Apakah arah tersebut sejalan dengan struktur **`H1`** dan target **`DOL` Fresh** (`PDH`/`PDL`)?\n☐ Apakah arah **`DXY`** mendukung atau justru berkonflik dengan rencana `XAU/USD`?\n☐ Sudahkah saya menuliskan **1 Garis Invalidasi (`H1`)** di jurnal sebelum jam sesi aktif dibuka?'
          }
        }
      ],
      keyTakeaways: [
        '**Daily Bias** adalah filter arah harian (**Bullish**, **Bearish**, atau **Netral**), bukan ramalan ego—wajib disertai **1 Garis Invalidasi `H1`** dalam format **`Origin → DOL → Batas Batal`** guna mencegah *Bias Subjektif*.',
        'Model **Next-Day Expansion** di `D1`: *Body Close* melewati batas lama = condong **lanjut**; *Wick Sweep* + tutup kembali di dalam = condong **balik arah**; *Inside Bar* = **Netral (`WAIT`)**; *Outside Bar* = ikuti **arah body close dominan** atau **Netral** bila seimbang.',
        'Gunakan **`DXY` & `US10Y`** sebagai konfirmasi korelasi terbalik di pagi hari, namun tetap utamakan struktur grafik `XAU/USD` karena pada krisis geopolitik emas dan USD dapat menguat bersamaan (*safe haven*).',
        'Jangan goyah oleh fluktuasi `M5` selama garis invalidasi `H1` belum ditembus *body close*; sebaliknya, begitu garis invalidasi ditembus *body close*, wajib hentikan skenario pagi tanpa kompromi.'
      ],
      bridgeNext: 'Setelah mampu menyusun kalimat Daily Bias lengkap beserta target `DOL` dan garis invalidasinya setiap pagi, langkah berikutnya adalah memahami bagaimana pergerakan satu hari penuh terbentuk dari jam ke jam—mengapa harga kerap bergerak tipuan lebih dulu di pembukaan sesi sebelum menuju target Daily Bias. Materinya dibahas tuntas di **Bab 15: Siklus Harian ICT — Power of Three (AMD), NY Midnight Open & Judas Swing**.',
      conceptBlocks: [
        {
          heading: 'Model Next-Day Expansion, Filter DXY/US10Y & Garis Batal Daily Bias',
          paragraphs: [
            'Daily Bias dibaca objektif dari penutupan candle Daily kemarin: Body Close melewati High/Low lama mendukung kelanjutan, Wick Sweep mendukung pembalikan ke sisi lawan, Inside Bar menandakan Bias Netral, dan Outside Bar mengikuti arah body close dominan.',
            'Lengkapi Daily Bias dengan filter korelasi terbalik DXY/US10Y (waspadai pengecualian safe haven) serta satu Garis Invalidasi H1 yang tegas dalam format Origin → DOL → Batas Batal untuk mencegah Bias Subjektif.'
          ]
        }
      ],
      mappingSteps: [
        'Buka chart Daily (D1) XAU/USD setiap pagi, tandai PDH/PDL, dan klasifikasikan candle kemarin (Body Expansion, Wick Sweep, Inside Bar, atau Outside Bar).',
        'Cocokkan dengan struktur H1 (Strong High/Low), peta DOL Fresh terdekat, serta cek cepat arah DXY sebagai filter pendukung.',
        'Tuliskan 1 kalimat Daily Bias lengkap beserta 1 harga Invalidasi H1 (garis batal body close) sebelum Sesi London dibuka.'
      ],
      decisionTree: [
        {
          condition: 'Candle Daily kemarin berupa Inside Bar (terjepit penuh di dalam High–Low candle sebelumnya).',
          action: 'Tetapkan Bias NETRAL (WAIT) — jangan menebak di pagi hari sampai Sesi London/NY menyapu salah satu sisi PDH/PDL atau Asia Range lebih dulu.'
        },
        {
          condition: 'Daily Bias pagi hari Bullish dengan garis batal H1 di 2.640, lalu pukul 16:00 WITA (15:00 WIB) H1 menutup body di 2.637.',
          action: 'Batalkan bias Bullish seketika tanpa kompromi. Berhenti mencari peluang BUY dan evaluasi ulang struktur secara netral.'
        },
        {
          condition: 'Bias Gold Bullish, tetapi DXY baru saja memantul agresif naik dari SSL/Discount menuju BSL atas.',
          action: 'Konflik lintas aset — kurangi ukuran risiko atau tunggu konfirmasi lebih ketat (sweep + MSS bersih) di XAU/USD.'
        }
      ],
      failedCase: {
        context: 'Trader menetapkan Bias Bullish di pagi hari tanpa menulis garis batal H1, lalu terus memaksakan posisi BUY 3 kali meski H1 sudah mencetak Bearish BOS.',
        whyFailed: 'Terjebak Bias Subjektif karena tidak memiliki titik invalidasi objektif sehingga opini pagi mengalahkan fakta struktur pasar.'
      },
      validRules: [
        'Tentukan Daily Bias objektif dari pola penutupan candle Daily kemarin + peta DOL terdekat yang masih Fresh + filter DXY.',
        'Selalu tuliskan 1 level Invalidasi H1 pada setiap rencana harian dalam format Origin → DOL → Batas Batal.'
      ],
      invalidRules: [
        'Memaksakan opini arah pada hari Inside Bar yang masih berkonsolidasi.',
        'Terus membuka posisi searah opini pagi setelah garis invalidasi H1 ditembus oleh body close.'
      ],
      xauScenario: {
        context: 'Pagi 08:30 WITA (07:30 WIB): candle Daily kemarin menyapu Low 2 hari lalu kemudian ditutup Bullish kuat; PDH Fresh di 2.672, Strong Low H1 di 2.640, dan DXY melemah ke SSL.',
        steps: [
          'Klasifikasi Daily = Sweep bawah + penutupan Bullish → Bias BULLISH selaras pelemahan DXY.',
          'Rumusan 1 kalimat: "Bias Bullish menuju DOL PDH 2.672; batal jika H1 body close di bawah 2.640."'
        ]
      },
      goldenRules: [
        'Setiap Daily Bias wajib dilengkapi satu garis invalidasi H1 agar keputusan tetap objektif saat struktur pasar berbalik arah.'
      ],
      practiceCta: {
        label: 'Cek Bias H1 & Peta Harian di Cockpit Mapping',
        description: 'Cocokkan bacaan Daily Bias pagimu dengan panel arah H1/M15 dan level PDH/PDL live di Cockpit Mapping.',
        href: '../mapping/index.html'
      },
      quiz: [
        {
          question: 'Pada grafik Daily (`D1`) XAU/USD, candle kemarin sempat menembus puncak 2 hari lalu hanya dengan **wick panjang** lalu ditutup (**body close**) kembali di bawahnya. Menurut model *Next-Day Expansion*, ke arah mana Daily Bias hari ini lebih condong?',
          options: [
            'Bullish sangat kuat karena sempat menyentuh harga tinggi',
            '**Bearish** (potensi berbalik turun menuju `PDL` / `IRL` bawah), karena Liquidity atas baru saja disapu (*Origin* atas) dan pembeli gagal menutup body di luar range',
            'Pasti sideways selama 1 bulan penuh',
            'Tidak bisa dibaca di grafik Daily'
          ],
          answerIndex: 1,
          explanation: 'Wick Sweep pada puncak harian sebelumnya menandakan pengambilan Liquidity atas (Origin atas) dan memberi kecenderungan Bearish menuju Liquidity bawah (SSL).'
        },
        {
          question: 'Jika candle Daily kemarin membentuk **Inside Bar** (titik High dan Low-nya terjepit penuh di dalam rentang candle 2 hari lalu), sikap Daily Bias paling tepat adalah...',
          options: [
            'Memaksa mencari posisi BUY dengan lot 2 kali lebih besar',
            'Menetapkan **Bias NETRAL (`WAIT`)** dan membiarkan Sesi London/NY menyapu salah satu sisi lebih dulu',
            'Langsung membuka posisi SELL di pembukaan Sesi Asia',
            'Menghapus seluruh level PDH dan PDL'
          ],
          answerIndex: 1,
          explanation: 'Inside Bar mencerminkan kompresi/konsolidasi harian; menetapkan Bias Netral melindungi Anda dari whipsaw menebak arah di pagi hari.'
        },
        {
          question: 'Bagaimana hubungan korelasi umum antara indeks Dolar AS (**`DXY`**) dengan **`XAU/USD`**, serta pengecualian apa yang perlu diwaspadai?',
          options: [
            'Selalu bergerak searah 100% setiap detik tanpa pengecualian',
            'Umumnya **berkorelasi terbalik** (pelemahan `DXY` mendukung kenaikan `XAU/USD`), tetapi dipakai sebatas filter pendukung — pada krisis geopolitik keduanya bisa menguat bersamaan (*Safe-Haven Dual Rally*) sehingga struktur `XAU/USD` tetap nomor satu',
            'Tidak pernah berhubungan sama sekali',
            'Hanya berlaku pada hari Minggu'
          ],
          answerIndex: 1,
          explanation: 'DXY umumnya berkorelasi negatif dengan emas, namun pada kepanikan geopolitik/perbankan keduanya bisa diborong bersamaan sebagai aset lindung nilai.'
        },
        {
          question: 'Apa fungsi utama menuliskan **1 Garis Invalidasi (`H1`)** pada setiap kalimat Daily Bias pagi, dan kapan skenario pagi resmi gugur?',
          options: [
            'Untuk hiasan catatan jurnal agar terlihat panjang',
            'Mencegah **Bias Subjektif**: menjadi rem objektif untuk menghentikan skenario pagi seketika apabila candle **`H1` menutup body** melewati level batal tersebut',
            'Untuk menggantikan Stop Loss di MT5',
            'Agar bisa membuka posisi tanpa batas setiap hari'
          ],
          answerIndex: 1,
          explanation: 'Garis invalidasi objektif memutus keterikatan emosional pada opini pagi (Bias Subjektif) begitu fakta penutupan body H1 membuktikan arah pasar berbalik.'
        },
        {
          question: 'Daily Bias pagi hari **Bullish** dengan garis invalidasi `H1` di `2.640,00`. Pada pukul `15:00 WITA`, `M5` mencetak dua candle merah turun ke `2.646,00` (di atas `2.640,00`). Apakah Daily Bias sudah gugur?',
          options: [
            'Ya, langsung ubah Daily Bias menjadi Bearish setiap kali ada 2 candle merah di M5',
            'Belum — selama garis invalidasi `H1` (`2.640,00`) belum ditembus *body close*, penurunan `M5` tersebut bisa jadi hanya koreksi *Discount* atau *Judas Swing*',
            'Ya, segera buka Sell dengan lot 5× lipat',
            'Wajib langsung tutup akun trading'
          ],
          answerIndex: 1,
          explanation: 'Jangan mencampuradukkan fluktuasi M5 dengan invalidasi Daily Bias di H1; penurunan selama masih di atas Strong Low H1 kerap menjadi area diskon untuk setup Buy.'
        }
      ]
    },
    {
      id: 'sop-playbook-harian-xauusd',
      number: 25,
      levelId: 5,
      title: 'SOP Playbook Harian XAU/USD (Dari Bangun Sampai Tutup)',
      readMinutes: 5,
      diagramId: 'daily-playbook-flow',
      summary: 'Scalper profesional itu membosankan — mereka mengulang SOP 4 langkah yang sama persis setiap hari sehingga tidak ada ruang bagi kepanikan atau keputusan impulsif.',
      conceptBlocks: [
        {
          heading: 'Ritual 4 Fase Harian Terintegrasi di Amy FX Pro',
          paragraphs: [
            'Berikut alur eksekusi harian yang menghubungkan seluruh modul di aplikasimu:',
            '• **Fase 1 — Peta Pagi (08:00–08:30 WITA / 07:00–07:30 WIB, 10 menit):** Buka modul *Market Intel* cek berita merah USD. Buka modul *Mapping* tandai Daily Bias, Dealing Range H1, PDH/PDL, dan PWH/PWL. Tutup chart — jalani aktivitas normalmu.\n• **Fase 2 — London Killzone (14:00–17:00 WITA EDT / 15:00–18:00 WITA EST · 13:00–16:00 / 14:00–17:00 WIB):** Tandai kotak Asia Range (`20:00–00:00 NY`: `08:00–12:00 WITA` EDT / `09:00–13:00 WITA` EST). Tunggu apakah muncul Judas Swing sweep satu sisi Asia + konfirmasi Model Utama di M5. Jika tidak rapi, SKIP tanpa penyesalan.\n• **Fase 3 — New York AM & Silver Bullet (19:00–23:00 WITA EDT / 20:00–00:00 WITA EST · 18:00–22:00 / 19:00–23:00 WIB):** Patuhi News Lock (-15m/+30m). Tandai London High/Low, lalu buru 1 setup A+ bersih searah dorongan pasca-berita.\n• **Fase 4 — Tutup Hari & Jurnal (5 menit):** Maksimal 1–2 trade per hari (atau berhenti segera jika target harian tercapai / terkena 2x SL). Catat hasilnya di modul *Jurnal Trading* lengkap dengan sesi WITA, setup, dan catatan emosi.'
          ]
        }
      ],
      validRules: [
        'Batas maksimal 2 trade per hari (atau berhenti otomatis setelah 2x Loss beruntun).',
        'Setiap trade wajib lolos 4 gerbang: Waktu Killzone → Tidak News Lock → Arah/POI H1 → Konfirmasi Model M5.',
        'Wajib catat setiap eksekusi ke Jurnal di hari yang sama saat ingatan emosi masih segar.'
      ],
      invalidRules: [
        'Terus duduk memelototi chart setelah target harian sudah tercapai (rawan mengembalikan profit ke pasar).',
        'Masuk trade ke-4 dan ke-5 di malam hari untuk "balas dendam" kekalahan sesi London.',
        'Tidak mencatat trade yang rugi ke dalam Jurnal.'
      ],
      xauScenario: {
        context: 'Checklist 30 Detik Sebelum Klik Entry (Wajib 5x YA).',
        steps: [
          '1. Apakah sekarang di dalam Killzone WITA dan bebas News Lock? (YA)',
          '2. Apakah arah entry selaras dengan Bias H1 / tidak menabrak POI H1 lawan? (YA)',
          '3. Apakah sudah ada Sweep Liquidity nyata + konfirmasi Model Utama (MSS/CISD/FVG/IFVG)? (YA)',
          '4. Apakah Stop Loss berada di luar struktur + napas spread dan R:R ≥ 1:2? (YA)',
          '5. Apakah ukuran lot pas dengan batas risiko 0,5%–1% modal? (YA → Eksekusi!)'
        ]
      },
      goldenRules: [
        'Profesional dibayar karena mematuhi SOP yang membosankan, bukan karena sensasi adrenalin.',
        'Batas maksimal 2x SL per hari melindungi akunmu dari hari-hari pasar yang tidak ramah.'
      ],
      quiz: [
        {
          question: 'Apa tindakan paling disiplin jika kamu sudah mengalami 2 kali Stop Loss di hari yang sama?',
          options: [
            'Gunakan lot 2x lipat di trade ke-3 agar langsung impas',
            'Berhenti trading hari ini, catat di Jurnal, dan kembali besok dengan pikiran jernih',
            'Pindah ke strategi baru di YouTube malam itu juga',
            'Tunggu jam 03:00 subuh untuk balas dendam'
          ],
          answerIndex: 1,
          explanation: 'Batas harian (max 2 SL) memutus siklus revenge trading dan menjaga drawdown tetap dangkal.'
        },
        {
          question: 'Jika pada Checklist 30 Detik sebelum entry ada 4 jawaban YA dan 1 jawaban TIDAK (karena 10 menit lagi rilis NFP), apa keputusannya?',
          options: [
            'Tetap entry karena sudah 80% terpenuhi',
            'TIDAK ENTRY — semua syarat inti harus terpenuhi tanpa kompromi',
            'Entry setengah lot tanpa Stop Loss',
            'Geser jam HP agar tidak terlihat dekat NFP'
          ],
          answerIndex: 1,
          explanation: 'Satu pelanggaran besar (seperti News Lock) cukup untuk merusak seluruh keunggulan statistik setup.'
        },
        {
          question: 'Kapan waktu terbaik mencatat detail eksekusi dan kondisi emosi ke dalam Jurnal Trading?',
          options: [
            'Akhir tahun sebelum liburan',
            'Segera setelah trade selesai di hari yang sama saat alasan dan emosi masih segar',
            'Hanya mencatat trade yang Win saja agar grafik terlihat cantik',
            'Tidak perlu jurnal jika sudah hafal di kepala'
          ],
          answerIndex: 1,
          explanation: 'Mencatat segera memastikan data kesalahan dan emosi jujur serta akurat untuk Analitik Jurnal Pro.'
        }
      ]
    },

    // ═══════════════════════════════════════════════════════════════
    // LEVEL 6 — RISIKO, PSIKOLOGI & KONSISTENSI PROFIT
    // ═══════════════════════════════════════════════════════════════
    {
      id: 'sizing-lot-xauusd-risiko',
      number: 26,
      levelId: 6,
      title: 'Sizing Lot XAU/USD & Aturan Risiko 0,5%–1%',
      readMinutes: 5,
      diagramId: 'lot-sizing-math',
      summary: 'Strategi sehebat apa pun akan bangkrut jika ukuran lot-nya ngawur. Pelajari rumus matematis penentuan lot XAU/USD agar setiap SL selalu bernilai sama persis.',
      conceptBlocks: [
        {
          heading: 'Rumus Wajib Lot XAU/USD (100% Objektif)',
          paragraphs: [
            'Jangan pernah memakai lot tetap (misal selalu 0,10 lot) untuk semua trade! Jika Trade A punya jarak SL $3 dan Trade B punya jarak SL $9, memakai lot sama berarti Trade B punya risiko 3 kali lipat lebih besar.',
            'Gunakan rumus standar XAU/USD (kontrak 100 oz per 1,00 lot, di mana gerak $1 = $100 untuk 1 lot, atau $1 untuk 0,01 lot):\n**Lot = Risiko Uang ($) ÷ (Jarak SL dalam Dolar × 100)**.\nContoh: Saldo $1.000, Risiko 1% = $10. Jarak SL struktural = $5 (50 pips). Maka Lot = $10 ÷ ($5 × 100) = **0,02 lot**. (Kamu juga bisa langsung menghitungnya di Kalkulator Lot modul Jurnal atau bertanya langsung ke Amy Live!).'
          ]
        },
        {
          heading: 'Matematika Drawdown: Kenapa Maksimal 0,5%–1%?',
          paragraphs: [
            'Jika kamu merisikokan 10% per trade dan mengalami 5 loss beruntun (hal yang wajar secara statistik), akunmu langsung anjlok -50% dan butuh profit +100% cuma untuk kembali modal! Dengan risiko **0,5%–1% per trade**, 5 loss beruntun hanya menyentuh drawdown -2,5% hingga -5% — emosi tetap tenang dan pemulihan sangat ringan.'
          ]
        }
      ],
      validRules: [
        'Risiko tetap 0,5% (akun prop firm / pemula) hingga maksimal 1% (akun pribadi) per trade.',
        'Hitung ulang lot setiap trade berdasarkan jarak SL struktural aktual — bukan lot tebak-tebakan.',
        'Jika modal kecil (misal <$200) sehingga 0,01 lot melebihi 2% risiko, gunakan akun Cent (XAUUSDc) agar persentase risiko tetap terjaga.'
      ],
      invalidRules: [
        'Memakai lot tetap (misal selalu 0,05 lot) tanpa peduli lebar jarak SL.',
        'Memperkecil jarak SL secara paksa hanya supaya bisa memakai lot besar.',
        'Merisikokan 5%–20% modal dalam satu kali klik ("all-in").'
      ],
      xauScenario: {
        context: 'Perbandingan 2 setup pada akun $500 dengan batas risiko disiplin 1% ($5).',
        steps: [
          'Setup 1 (M5 Sniper): Jarak SL = $2,50 → Lot = $5 ÷ ($2,50 × 100) = 0,02 lot. Jika SL kena = -$5; jika TP 1:2,5 = +$12,50.',
          'Setup 2 (M15 Normal): Jarak SL = $5,00 → Lot = $5 ÷ ($5,00 × 100) = 0,01 lot. Jika SL kena = tetap -$5!',
          'Hasil: Keduanya memiliki tekanan psikologis identik karena risiko nominal selalu terkunci di $5.'
        ]
      },
      goldenRules: [
        'Lebar SL ditentukan oleh struktur chart; ukuran Lot ditentukan oleh rumus risiko.',
        'Akun yang aman dari drawdown besar adalah akun yang pasti punya kesempatan untuk bertumbuh.'
      ],
      quiz: [
        {
          question: 'Saldo akun $1.000 dengan risiko 1% ($10). Jarak SL struktural XAU/USD adalah $4,00 (40 pips). Berapa ukuran lot standar yang benar?',
          options: [
            '0,25 lot',
            '0,025 lot (dibulatkan aman ke 0,02 lot)',
            '0,10 lot',
            '1,00 lot'
          ],
          answerIndex: 1,
          explanation: 'Lot = $10 ÷ ($4 × 100) = $10 ÷ 400 = 0,025 lot. Selalu bulatkan ke bawah (0,02 lot) agar risiko tidak melampaui 1%.'
        },
        {
          question: 'Jika sebuah akun kehilangan 50% modalnya akibat over-leverage, berapa persen keuntungan yang dibutuhkan hanya untuk kembali ke modal awal (BEP)?',
          options: [
            '50%',
            '75%',
            '100%',
            '25%'
          ],
          answerIndex: 2,
          explanation: 'Dari $500 kembali ke $1.000 membutuhkan kenaikan +$500, yaitu +100% dari saldo tersisa. Inilah mengapa mencegah drawdown dalam adalah kunci.'
        },
        {
          question: 'Bagaimana solusi paling bijak jika modal tradingmu masih $50–$100 tetapi ingin belajar XAU/USD dengan risiko ≤1%?',
          options: [
            'Tetap pakai 0,10 lot di akun standar',
            'Gunakan akun Demo atau akun Cent (XAUUSDc) agar ukuran lot tetap proporsional dengan batas risiko 1%',
            'Pasang SL 2 pips saja',
            'Hilangkan Stop Loss'
          ],
          answerIndex: 1,
          explanation: 'Akun Cent mengecilkan nilai per lot 100x sehingga modal kecil tetap bisa menerapkan manajemen risiko profesional.'
        }
      ]
    },
    // =========================================================================
    // BAGIAN V — BAB 28: STOP LOSS STRUKTURAL, NAPAS SPREAD & TARGET LIQUIDITY
    // =========================================================================
    {
      id: 'sl-struktural-napas-spread-tp',
      number: 28,
      levelId: 4,
      title: 'Stop Loss Struktural, Buffer Spread & Target Liquidity Bertingkat (TP1/TP2)',
      readMinutes: 14,
      diagramId: 'sl-tp-engineering',
      bookFormat: true,
      diagramAfterSection: 1,
      summary: 'Mengapa jarak Stop Loss tetap ($2) keliru di XAU/USD, kalibrasi penuh mekanisme Bid vs Ask pada akun riil XAUUSD/XAUUSDc (spread 3,4 pips + napas $0,40–$1,20), skema TP1 Internal vs TP2 DOL yang dibatasi ADR 5 Hari, 4 langkah perhitungan pra-order, studi kasus BUY & SELL, serta jebakan pemotongan SL demi membesarkan lot.',
      bookSections: [
        {
          number: '28.1',
          heading: 'Hukum Struktur vs Lot: Mengapa Stop Loss Jarak Tetap ($2) Menghancurkan Akun Gold',
          shortTitle: 'SL Struktural vs Jarak Tetap',
          paragraphs: [
            '**Stop Loss Struktural** adalah batas pemutus rugi yang diletakkan di luar titik invalidasi struktur asli (`Swing/Sweep`) — bukan jarak acak tetap `$2` — dengan **Buffer Spread** sebagai ruang napas selisih Bid/Ask, sedangkan **Target Liquidity Bertingkat (`TP1/TP2`)** adalah penempatan target profit secara terukur di depan kolam likuiditas terdekat hingga `DOL` utama.',
            'Kesalahan fatal yang sangat sering terjadi di lapangan adalah membalik rumus posisi (`Lot = Risiko $ ÷ [Jarak SL $ × 100]`): **menentukan ukuran lot besar terlebih dahulu lalu memaksakan jarak SL tetap `$2,00` (20 pips)** di setiap kondisi pasar.',
            'Secara karakteristik, volatilitas XAU/USD berubah drastis antarsesi dan antarhari (kisaran **ADR 5 Hari** emas lazimnya `$25–$55` per hari). Ketika kaki Sweep + MSS M5 di sesi New York memiliki jarak invalidasi struktural `$4,50`, memaksakan SL hanya `$2,00` di tengah kotak FVG berarti menaruh order penghenti di dalam area fluktuasi normal — hasilnya Anda berulang kali terkena SL lalu menyaksikan harga terbang searah analisis Anda.',
            'Hukum baku manajemen risiko ICT bersifat searah: **struktur grafik menentukan di mana titik invalidasi (SL) harus berada, sedangkan rumus Lot yang menyesuaikan ukuran posisi** agar nominal kerugian dalam dolar tetap persis `0,5%–1%`.'
          ]
        },
        {
          number: '28.2',
          heading: 'Fisika Spread Bid/Ask di XAUUSD / XAUUSDc: Menutup Celah Ghosting & Jilatan Spread',
          shortTitle: 'Napas Spread Bid/Ask',
          paragraphs: [
            'Pada akun live MT5 emas (seperti simbol standar **XAUUSD** maupun akun cent **XAUUSDc** dengan spread normal sekitar **`3,4 pips` / `$0,34`** yang dapat melebar ke `$0,60–$1,00` saat pergantian jam), kesalahpahaman terhadap garis **Bid** dan **Ask** menyebabkan dua masalah klasik: **(1) Stop Loss SELL terjilat duluan** sebelum wick Bid benar-benar menembus puncak, dan **(2) Take Profit SELL gagal terjemput (*ghost missed TP*)** meski garis Bid sudah menyentuh dasar SSL/PDL.',
            'Penyebabnya murni mekanis: grafik candlestick standar MT5 hanya menggambar harga **Bid**. Posisi **BUY** dibuka di **Ask** (`Bid + spread`) dan ditutup (baik TP maupun SL) di **Bid**. Sebaliknya, posisi **SELL** dibuka di **Bid** dan ditutup (baik **TP** maupun **SL**) oleh harga **Ask (`Bid + spread`)**! Oleh karena itu, penyesuaian buffer wajib bersifat asimetris antara Buy dan Sell:'
          ],
          table: {
            caption: 'Standar Kalibrasi SL, Limit Order & TP terhadap Mekanisme Bid/Ask XAU/USD',
            headers: ['Arah Posisi', 'Jangkar Invalidasi Struktural', 'Kalibrasi Limit Order & SL (Napas Spread)', 'Kalibrasi Garis Take Profit (TP)'],
            rows: [
              ['**BUY**', 'Ujung wick terendah Sweep / Swing Low / dasar OB', '`Buy Limit` dinaikkan **`+$0,40 – $0,50`** di atas tepi lantai agar harga **Ask** terjemput; **SL** dikurangi **`-$0,50 – $1,00`** di bawah ujung wick (SL tereksekusi di **Bid**)', 'Tepat di depan BSL / PDH (`-$0,30 – $0,50` sebelum ekstrem atas) agar Bid menutup penuh sebelum pantulan'],
              ['**SELL**', 'Ujung wick tertinggi Sweep / Swing High / puncak OB', '`Sell Limit` ditaruh di harga **Bid** zona SIBI/Supply; **SL** dinaikkan **`+$0,80 – $1,20`** di atas ujung wick untuk menampung **Ask (`Bid + spread`)**', 'WAJIB dinaikkan **`+$0,40 – $0,60`** di atas dasar SSL / PDL agar harga **Ask** ikut menyentuh target tanpa meleset']
            ]
          }
        },
        {
          number: '28.3',
          heading: 'Slippage Berita pada SL vs TP, Plafon Lebar SL (ATR/ADR) & Skema Target Bertingkat',
          shortTitle: 'Slippage, Plafon SL & TP1/TP2',
          paragraphs: [
            'Selain spread normal harian, pahami perbedaan perilaku eksekusi **Stop Loss** dan **Take Profit** ketika pasar mengalami lonjakan volatilitas (*gap* berita): **Stop Loss** adalah *Market Stop Order* — begitu harga melompati garis SL saat rilis CPI atau NFP, broker mengeksekusi penutupan pada harga likuiditas pertama yang tersedia sehingga dapat menimbulkan ***negative slippage*** sebesar `-$1,00` hingga `-$4,00` (risiko `1%` mendadak membengkak menjadi `1,8%`). Sebaliknya, **Take Profit** adalah *Limit Order* yang hanya terisi di harga target atau lebih baik (*positive slippage*). Inilah alasan praktis mengapa aturan **News Lock** tidak terpisahkan dari rekayasa SL.',
            'Perhatikan pula **Plafon Lebar SL Berbasis ADR 5 Hari (`≤ 25%–30% ADR`)**: meskipun jarak SL wajib mengikuti struktur, tidak setiap struktur layak dikejar. Jika **ADR 5 Hari** emas hari itu `$40` dan kaki sweep M15 menuntut SL struktural selebar `$13,00` (`32,5%` ADR), maka sekadar mencapai `TP1 (2R)` saja membutuhkan gerak tambahan `$26,00` (`65%` ADR) — probabilitasnya anjlok tajam. Apabila jarak SL struktural melampaui **`25%–30% ADR`** (lazimnya `> $8–$10` pada hari normal), **tolak entry agresif di tepi atas zona**; tunggu retracement lebih dalam ke `50% CE` / `OTE (0,705)` untuk memangkas jarak SL secara sehat tanpa menggeser titik invalidasi, atau lewati setup tersebut.',
            'Sebagaimana Stop Loss berjangkar pada struktur invalidasi, **Take Profit** tidak pernah ditentukan berdasarkan kebutuhan uang pribadi ("ingin profit $50 hari ini"). Algoritma menggerakkan emas dari satu Liquidity Pool menuju Liquidity Pool berikutnya. Terapkan **Skema 2 Tingkat Target**:',
            '1. **TP1 — Liquidity Pool Internal Terdekat (`1,5R – 2,2R`):** Diletakkan tepat di depan Liquidity Pool realistis pertama searah bias (Swing High/Low M15 terbaru, Asia High/Low, atau tepi HTF FVG pertama). TP1 wajib memberi ruang minimal **`1 : 1,8 – 1 : 2`** sebagai tempat mengamankan sebagian besar posisi (*Partial Close*).',
            '2. **TP2 — Draw on Liquidity (DOL) Eksternal H1 (`3R – 5R+`):** Diletakkan tepat di depan target utama harian (`PDH/PDL`, `London High/Low`, atau `EQH/EQL` H1), dengan satu syarat mutlak: **cek ADR 5 Hari Gold**. Jika harga hari ini sudah bergerak `$42` dari total ADR `$45`, jangan memasang TP2 sejauh `$20` lagi — realistiskan keluar penuh di TP1 atau target terdekat.'
          ]
        },
        {
          number: '28.4',
          heading: '4 Langkah Rutinitas Pra-Order: Hitung SL, Lot & Buffer Bid/Ask dalam 45 Detik',
          shortTitle: '4 Langkah Hitung Pra-Order',
          paragraphs: [
            'Sebelum mengetik satu angka pun ke kolom order MT5, jalankan keempat langkah hitungan berurutan ini:',
            '1. **Kunci Titik Invalidasi + Napas Spread:** Tandai ujung wick ekstrem Sweep/Swing/OB. Kurangi `$0,50–$1,00` untuk BUY atau tambahkan `$0,80–$1,20` untuk SELL.',
            '2. **Ukur Jarak Dolar SL & Turunkan Rumus Lot:** Ukur selisih antara harga Entry dan garis SL tersebut menggunakan *Crosshair*, lalu hitung `Lot = Risiko $ ÷ (Jarak SL $ × 100)` dan **selalu bulatkan ke bawah**. (Pada Akun Cent `XAUUSDc`, gunakan pembagi yang sesuai spesifikasi kontrak cent agar risiko dolar/sen tetap konsisten `0,5%–1%`).',
            '3. **Verifikasi Rasio R:R ke TP1 & Cek ADR:** Pastikan jarak menuju TP1 (Liquidity Pool pertama) minimal **`2×` jarak SL** (`≥ 1 : 2`) dan TP2 masih berada di dalam jangkauan ADR 5 Hari.',
            '4. **Koreksi Ask/Bid Terakhir Sebelum Kirim:** Bila SELL → pastikan TP dinaikkan `+$0,40–$0,60` di atas SSL/PDL; bila BUY Limit → naikkan order `+$0,40–$0,50` di atas tepi lantai. Masukkan SL dan TP sekaligus sebelum menekan Place Order.'
          ]
        },
        {
          number: '28.5',
          heading: 'Studi Kasus Lengkap XAU/USD: Perhitungan BUY London & Kalibrasi SELL NY',
          shortTitle: 'Studi Kasus BUY & SELL',
          paragraphs: [
            'Bandingkan bagaimana rumus SL struktural, pembulatan lot aman, dan kalibrasi Bid/Ask diterapkan persis pada dua skenario berlawanan:'
          ],
          exampleBox: {
            title: 'Simulasi Perhitungan SL, Lot & Napas Spread — BUY London & SELL NY XAU/USD',
            rows: [
              {
                label: 'Skenario A — BUY XAU/USD M5 (London · 15:30 WITA / 14:30 WIB · Modal $1.000 · Risiko 1% = $10)',
                detail: 'Pasca-sweep Asia Low dengan ujung wick **`2.642,00`**, Bullish MSS terbentuk dan tepi bawah support BISI berada di `2.645,00`. Untuk menghindari meleset oleh Ask, **Buy Limit** dipasang di **`2.645,50` (`+$0,50` napas)**. **SL** ditaruh di **`2.641,00`** (`2.642,00 - $1,00` buffer) → risiko **`$4,50` (45 pips)**. Lot = `$10 ÷ ($4,50 × 100) = 0,022` → **bulatkan ke bawah `0,02 lot`** (risiko riil `$9,00`). **TP1** di depan Asia High `2.655,00` → **`2.654,50`** (`+$9,00` = **`2,00R`**); **TP2** di depan `PDH 2.664,00` → **`2.663,50`** (`+$18,00` = **`4,00R`**).'
              },
              {
                label: 'Skenario B — SELL XAU/USD M5 (NY AM · 21:00 WITA / 20:00 WIB · Spread Akun 3,4 Pips)',
                detail: 'Sweep London High di **`2.660,00`**, **Sell Limit** di SIBI Premium **`2.657,00`**. **SL** wajib menampung spread Ask → `2.660,00 + $1,00 = ` **`2.661,00`** (risiko `$4,00` = 40 pips). Target teknikal berada di **`PDL 2.646,00`**, sehingga garis TP tidak boleh ditaruh di `2.646,00` — wajib dinaikkan **`+$0,50` ke `2.646,50`** (`+$10,50` = **`2,62R`**) agar saat Bid menyentuh `2.646,15`, harga Ask (`~2.646,49`) langsung menutup profit penuh.'
              }
            ]
          }
        },
        {
          number: '28.6',
          heading: '3 Jebakan Mematikan Penentuan SL/TP & Checklist Final Pra-Order',
          shortTitle: 'Jebakan & Checklist SL/TP',
          paragraphs: [
            'Sebagian besar akun bukan hancur karena salah membaca arah, melainkan karena tiga pelanggaran penempatan SL dan TP berikut:',
            '1. **Mempersempit SL ke Tengah FVG Demi Memperbesar Lot:** Jika SL struktural seharusnya `$5,00` (`0,02 lot`), memotong SL jadi `$2,00` agar bisa klik `0,05 lot` membuat wick normal langsung menendang Anda keluar sebelum harga bergerak.',
            '2. **Menggeser SL Menjauh Saat Harga Mendekat:** Ketika harga menghampiri titik invalidasi `-1R`, alasan setup Anda sebenarnya sudah terbukti keliru pada sesi tersebut. Menarik SL mundur hanya mengubah kerugian terukur `-1R` menjadi luka fatal `-5R` hingga Margin Call.',
            '3. **Menaruh TP Melebihi Ruang ADR Tanpa Dasar Liquidity:** Memasang TP `$40` padahal hari itu Gold sudah berjalan `$38` membuat posisi yang sudah `+2,5R` berbalik habis saat sesi berakhir.'
          ],
          callout: {
            tone: 'warn',
            kicker: 'Hukum Besi SL Struktural',
            title: 'Jangan Pernah Menarik Stop Loss Mundur atau Menghapusnya',
            body: 'SL yang tersentuh di luar ujung wick sweep bukanlah kesalahan — ia bekerja menyelamatkan modal Anda tepat di `-1R` ketika skenario market berubah. Terapkan prinsip mutlak: **Struktur menentukan jarak SL + Buffer Spread Bid/Ask; Rumus 1% yang menyesuaikan Lot; TP1/TP2 dikunci pada Liquidity Pool di dalam ADR 5 Hari**.'
          }
        }
      ],
      keyTakeaways: [
        '**Struktur grafik menentukan jarak SL (ujung wick invalidasi + buffer spread), sedangkan rumus Lot menyesuaikan ukuran posisi** agar risiko tetap `0,5%–1%` — dilarang memakai SL jarak tetap `$2` secara buta.',
        'Pahami fisika **Bid vs Ask** di XAU/USD (spread normal ~`3,4 pips`): untuk **BUY**, naikkan `Buy Limit` `+$0,40–$0,50` dan beri buffer SL bawah `-$0,50–$1,00`; untuk **SELL**, naikkan SL atas `+$0,80–$1,20` dan naikkan **TP** `+$0,40–$0,60` di atas dasar SSL/PDL agar tersentuh harga Ask.',
        'Petakan **TP1** di Liquidity Pool internal terdekat (`≥ 1 : 2R`) untuk mengamankan profit, dan **TP2** di DOL H1 (`PDH/PDL`) selama masih realistis di dalam rentang **ADR 5 Hari** (`$25–$55`).',
        'Dilarang keras menggeser SL menjauh saat harga mendekati titik invalidasi atau mempersempit SL demi memperbesar Lot.'
      ],
      bridgeNext: 'Setelah order tereksekusi dengan titik Entry, SL struktural terkalibrasi spread, dan target TP1/TP2 terpasang rapi, tantangan tersulit berikutnya dimulai saat harga bergerak aktif: kapan mengambil Partial Close, kapan memindahkan SL ke BEP+, dan kapan mematikan layar untuk hari itu di **Bab 29: Manajemen Posisi Aktif: Partial Close, Breakeven (BEP) & Batas Berhenti Harian**.',
      practiceCta: {
        label: 'Lihat Rencana SL/TP1/TP2 Live di Mapping',
        description: 'Amati perhitungan otomatis SL struktural + buffer spread Gold, TP1, dan TP2 DOL pada Kartu Rencana Eksekusi Mapping Cockpit.',
        href: '../mapping/index.html'
      },
      conceptBlocks: [
        {
          heading: 'Struktur Menentukan SL, Bid/Ask Menentukan Buffer & DOL Menentukan TP',
          paragraphs: [
            'Pada XAU/USD, memaksakan jarak SL tetap (misalnya $2) agar bisa membuka lot besar menyalahi volatilitas struktur. Letakkan SL di luar titik invalidasi struktural + buffer spread, lalu kecilkan lot sesuai rumus 1%.',
            'Posisi SELL dieksekusi oleh harga Ask saat ditutup (baik SL maupun TP), sehingga wajib menambahkan napas spread di atas wick sweep untuk SL dan menaikkan garis TP +$0,40–$0,60 di atas dasar SSL/PDL agar tidak meleset.'
          ]
        }
      ],
      mappingSteps: [
        'Tentukan titik invalidasi struktural (ujung wick Sweep / Swing ekstrem) lalu tambah buffer spread (-$0,50 s.d. -$1,00 untuk BUY; +$0,80 s.d. +$1,20 untuk SELL).',
        'Hitung Lot = Risiko $ ÷ (Jarak SL $ × 100) dan bulatkan ke bawah sehingga risiko tetap 0,5%–1% modal.',
        'Petakan TP1 di Liquidity Pool terdekat (≥ 1,5R–2R) dan TP2 di DOL H1 yang masih di dalam rentang ADR 5 Hari, dengan menaikkan TP SELL +$0,40–$0,60 untuk harga Ask.'
      ],
      decisionTree: [
        {
          condition: 'Jarak SL struktural pada setup M15 adalah $6,00 (dua kali lebih lebar dari $3,00 biasa).',
          action: '**Turunkan ukuran lot menjadi setengahnya** lewat rumus Lot agar risiko tetap 1% — jangan menarik SL masuk ke tengah fluktuasi.'
        },
        {
          condition: 'Target PDL untuk posisi SELL ada di 2.646,00 sementara spread normal XAUUSDc 3,4 pips ($0,34).',
          action: '**Pasang garis TP SELL di 2.646,50** (`+$0,50` di atas PDL) agar harga Ask benar-benar memicu Take Profit ketika Bid menyentuh zona.'
        },
        {
          condition: 'Harga mendekati garis SL struktural dan muncul godaan menggeser SL $5 lebih jauh.',
          action: '**Jangan pernah menggeser SL menjauh** — titik invalidasi sudah ditetapkan secara objektif saat analisis jernih; terima rugi terukur -1R.'
        }
      ],
      validRules: [
        'SL ditempatkan di luar ujung wick invalidasi + buffer spread, sementara ukuran Lot mengikuti jarak SL tersebut.',
        'TP SELL dinaikkan +$0,40–$0,60 di atas SSL/PDL untuk mengompensasi garis Ask, dan Buy Limit dinaikkan +$0,40–$0,50 di atas lantai support.',
        'TP1 diarahkan ke Liquidity Pool terdekat (≥ 1:2R) dan TP2 di DOL H1 tetap memerhatikan sisa ruang ADR 5 Hari.'
      ],
      invalidRules: [
        'Mempersempit SL dari titik invalidasi struktural demi menaikkan ukuran lot.',
        'Menarik SL menjauh saat harga bergerak berlawanan atau menghapus SL.',
        'Memasang TP SELL pas tepat di angka bulat dasar SSL/PDL tanpa ruang napas spread Ask.'
      ],
      xauScenario: {
        context: 'Perbandingan kalibrasi BUY (London 15:30 WITA) & SELL (NY 21:00 WITA) pada XAU/USD.',
        steps: [
          'BUY: Sweep 2.642,00 → Buy Limit 2.645,50 (+$0,50 Ask), SL 2.641,00 (risiko $4,50 → 0,02 lot untuk $1.000), TP1 2.654,50 (+2R), TP2 2.663,50 (+4R).',
          'SELL: Sweep 2.660,00 → Sell Limit 2.657,00, SL 2.661,00 (+$1,00 Ask buffer → risiko $4,00), TP ke PDL 2.646,00 dinaikkan ke 2.646,50 (+$0,50 Ask buffer → +2,62R).'
        ]
      },
      failedCase: {
        title: 'Kasus Gagal: Ghost Missed TP Sell & SL Dipangkas Demi Lot Besar',
        context: 'Trader menaruh TP Sell pas di PDL 2.646,00 dan memotong SL ke $2,00 agar bisa memakai lot lebih besar.',
        whyFailed: 'Retracement wick normal menyentuh SL sempit di sebagian trade, dan saat analisis benar harga berhenti di Bid 2.646,15 (Ask 2.646,49) lalu memantul meninggalkan TP tanpa tereksekusi.'
      },
      goldenRules: [
        'Struktur grafik menentukan jarak SL dan TP; matematika 1% menentukan ukuran Lot — urutannya tidak pernah boleh dibalik.',
        'Selalu beri napas spread Ask/Bid agar eksekusi akun live MT5 sama presisinya dengan pembacaan chart.'
      ],
      quiz: [
        {
          question: 'Mengapa prinsip manajemen risiko ICT melarang kebiasaan menentukan lot besar dulu lalu memaksakan **SL jarak tetap `$2,00`** pada setiap transaksi XAU/USD?',
          options: [
            'Karena MT5 menolak jarak SL di bawah `$5,00`',
            'Karena volatilitas dan panjang *wick* Gold berubah per sesi; memotong SL di bawah titik invalidasi struktural menyebabkan posisi mudah tersapu fluktuasi wajar, seharusnya **struktur menentukan jarak SL lalu Lot menyesuaikan agar risiko tetap `0,5%–1%`**',
            'Karena `$2,00` selalu menghasilkan R:R `1 : 10`',
            'Karena ukuran Lot di Gold tidak memengaruhi nilai dolar'
          ],
          answerIndex: 1,
          explanation: 'Struktur grafik menentukan di mana analisis Anda batal; menyesuaikan ukuran Lot memastikan kerugian tetap konstan meski jarak SL berbeda-beda.'
        },
        {
          question: 'Anda membuka **SELL XAU/USD** dengan spread akun riil `3,4 pips` (`$0,34`) membidik dasar **`PDL 2.646,00`**. Harga Bid sempat menyentuh `2.646,10` lalu langsung memantul naik dan order Anda gagal Take Profit (*ghost missed TP*). Mengapa hal ini terjadi dan apa solusinya?',
          options: [
            'Broker sengaja mencuri TP sehingga lebih baik tidak memakai TP',
            'Karena **TP posisi SELL dieksekusi oleh harga Ask (`Bid + Spread ≈ 2.646,44`)**; solusinya **naikkan garis TP SELL `+$0,40–$0,60`** di atas PDL (misal ke `2.646,50`) agar Ask menyentuhnya mulus',
            'Karena posisi SELL selalu membutuhkan timeframe Bulanan',
            'Karena spread tidak memengaruhi harga Take Profit'
          ],
          answerIndex: 1,
          explanation: 'Menutup posisi Sell berarti membeli kembali pada harga Ask, sehingga garis TP Sell harus dipasang sedikit di atas level teknikal dasar SSL/PDL.'
        },
        {
          question: 'Pada setup **BUY Limit** pasca-sweep Asia Low dengan tepi lantai support di `2.645,00` dan ujung wick sweep di `2.642,00`, di mana penempatan **Entry** dan **SL** yang sudah terkalibrasi spread Gold?',
          options: [
            'Buy Limit tepat `2.645,00` dan SL tepat `2.642,00` tanpa buffer',
            '**Buy Limit dinaikkan ke `2.645,50`** (agar harga Ask mudah menjemput) dan **SL di `2.641,00`** (`-$1,00` buffer di bawah wick `2.642,00`)',
            'Buy Limit di `2.642,00` dan SL di `2.645,00`',
            'Buy Limit di `2.655,00` tanpa Stop Loss'
          ],
          answerIndex: 1,
          explanation: 'Buy Limit dieksekusi oleh harga Ask sehingga butuh sedikit napas ke atas, sementara SL Buy dieksekusi oleh Bid dan dilindungi buffer di bawah ujung wick sweep.'
        },
        {
          question: 'Pada sesi NY AM, XAU/USD sudah menempuh gerak harian `$43` padahal rata-rata **ADR 5 Hari** hanya `$45`. Anda membidik **TP2** sejauh `+$22` lagi searah tren. Keputusan penentuan target mana yang paling realistis?',
          options: [
            'Tetap memaksa menahan penuh demi TP2 `+$22` melampaui batas ADR',
            '**Mengutamakan pengamanan besar atau keluar penuh di TP1 Liquidity Pool terdekat** karena energi gerak harian hampir jenuh mendekati ADR 5 Hari',
            'Menambah lot 3× lipat supaya profit lebih cepat',
            'Menggeser SL lebih jauh `$20` ke belakang'
          ],
          answerIndex: 1,
          explanation: 'Memperhatikan ADR 5 Hari mencegah kita berharap ekspansi berlebih di penghujung hari ketika ruang gerak rata-rata emas sudah hampir habis.'
        },
        {
          question: 'Harga mulai bergerak mendekati Stop Loss struktural Anda pada posisi aktif. Tindakan mana yang **wajib dilarang mutlak**?',
          options: [
            'Membiarkan SL menutup posisi tepat di titik invalidasi `-1R`',
            '**Menarik SL menjauh** ke belakang atau menghapusnya sambil berharap harga segera memantul',
            'Mencatat hasil transaksi di Jurnal Trading setelah tertutup',
            'Mengambil jeda pendinginan 30 menit sesuai aturan disiplin'
          ],
          answerIndex: 1,
          explanation: 'Menarik SL menjauh menghilangkan batas risiko matematis Anda dan sering berujung pada drawdown ekstrem atau Margin Call.'
        }
      ]
    },
    // =========================================================================
    // BAGIAN V — BAB 29: MANAJEMEN POSISI AKTIF (PARTIAL, BEP & BATAS HARIAN)
    // =========================================================================
    {
      id: 'manajemen-trade-partial-bep-notrade',
      number: 29,
      levelId: 4,
      title: 'Manajemen Posisi Aktif: Partial Close, Breakeven (BEP) & Batas Berhenti Harian',
      readMinutes: 14,
      diagramId: 'trade-management-scale',
      bookFormat: true,
      diagramAfterSection: 1,
      summary: 'Dilema matematis pengelolaan posisi berjalan (BEP terlalu dini vs tanpa pengamanan), protokol bertingkat Partial Close 60%–75% di TP1 + BEP+ + Step-Trailing struktural di +2,5R, solusi 0,01 Standard Lot vs Akun Cent, benteng Daily Loss Guard (maks 2× SL/hari) & 3 No-Trade Days, serta simulasi komparatif 0,04 lot XAU/USD.',
      bookSections: [
        {
          number: '29.1',
          heading: 'Dilema R-Multiple: Mengapa BEP Dini (+0,4R) & Tanpa Pengamanan Sama-Sama Merugikan',
          shortTitle: 'Dilema Posisi Aktif',
          paragraphs: [
            '**Manajemen Posisi Aktif** adalah protokol mekanis untuk mengelola transaksi saat sedang berjalan (*running trade*) melalui tiga alat utama: **Partial Close** (menutup sebagian volume lot di `TP1` untuk mengunci profit riil), **Breakeven (`BEP+`)** (menggeser Stop Loss ke harga entry + spread agar sisa posisi bebas risiko), dan **Batas Berhenti Harian (*Daily Loss Guard*)** untuk menghentikan trading saat batas rugi harian tercapai.',
            'Banyak trader mengira pekerjaan mereka selesai begitu tombol Buy atau Sell ditekan. Padahal di pasar emas, cara Anda mengelola posisi selama berstatus terbuka mampu membalikkan sistem bermuatan positif menjadi rugi atau impas. Secara statistik, ada dua kutub kesalahan yang sama-sama menghancurkan kurva ekuitas XAU/USD:',
            '1. **Menggeser SL ke BEP Terlalu Dini (`+0,3R s.d. +0,6R`):** Baru melihat floating profit `$3` pada target risiko `$6`, trader panik menggeser SL ke titik entry demi "aman dari rugi". Pada emas, retracement normal M5 sebelum melanjutkan impuls hampir selalu menguji kembali batas dalam FVG/entry. Akibatnya Anda berulang kali keluar di `$0,00` padahal 15 menit kemudian harga meluncur mulus ke `+3R` (*expectancy* terpotong habis karena posisi menang Anda berubah jadi BE sementara posisi kalah tetap `-1R`).',
            '2. **Mengincar `+4R/+5R` Tanpa Partial Sama Sekali:** Di kutub berlawanan, harga sudah menyapu Liquidity Pool TP1 (`+2R`), tetapi Anda tidak menutup sepeser pun karena serakah mengejar DOL terjauh. Begitu sesi berganti atau muncul penolakan HTF, `+2R` yang sudah di depan mata berbalik menjadi `-1R` penuh. Emosi terluka akibat profit berubah jadi loss inilah pemicu terbesar *revenge trading*.'
          ]
        },
        {
          number: '29.2',
          heading: 'Protokol 3 Fase Struktur: Hands-Off → Partial 60–75% + BEP+ → Step-Trailing',
          shortTitle: 'Protokol 3 Fase Aktif',
          paragraphs: [
            'Untuk memetik hasil terbaik dari kedua kutub tersebut tanpa memotong kaki pemenang, jalankan **Protokol 3 Fase Berbasis Struktur** (bukan berdasarkan perasaan atau Trailing Stop otomatis sempit `10–15 pips` yang mudah disapu wick emas):',
            '1. **Fase 1 — Zona Bebas Sentuh (`0R` s.d. `< +1,5R`):** Jangan menyentuh SL maupun tombol close sedikit pun. Biarkan harga bernapas menguji retracement internal di dalam range. SL hanya boleh berada di titik invalidasi awal.',
            '2. **Fase 2 — Pengamanan Wajib di `TP1` (`≥ +1,5R – +2,0R`) atau Break Struktur Baru:** Begitu harga menyentuh **TP1 Liquidity Pool terdekat**, segera tutup **Partial Close `60%–75%` volume posisi** untuk mengunci uang riil masuk ke saldo akun, lalu geser SL sisa `25%–40%` lot ke **`BEP+` (`entry + spread/komisi ≈ +$0,35 s.d. +$0,50`)**. Sejak detik ini, seluruh risiko modal Anda pada transaksi tersebut nol mutlak (*risk-free*).',
            '3. **Fase 3 — *Step-Trailing* Struktural & Sinyal Keluar Dini `Opposing iFVG` (`+2,5R+`):** Ketika sisa posisi *runner* bergerak melampaui `+2,5R` dan membentuk Swing Low baru yang jelas (untuk Buy) atau Swing High baru yang jelas (untuk Sell) di M5/M15, pindahkan SL trailing secara manual tepat di belakang ayunan baru tersebut — **bukan** trailing robot jarak tetap setiap 10 pips. Pengecualian keluar dini yang sah: jika *runner* baru saja menyentuh HTF POI penghalang di depan TP2 lalu candle M5/M15 menutup **Body Close menembus balik FVG terakhir membentuk `opposing iFVG`** (misalnya `-iFVG` muncul saat Anda sedang Buy), tutup sisa *runner* secara disiplin untuk mengamankan `+2,5R` daripada menontonnya kembali menyentuh `BEP+`.',
            '4. **Aturan Ketat *Re-Entry / Scaling-In* di Hari Tren Ekstrem:** Pada hari ekspansi besar (seperti Rabu Classic Expansion saat harga membentuk jeda *Re-Accumulation* baru menuju DOL jauh), Anda **hanya boleh membuka posisi lanjutan (re-entry)** apabila dua syarat mutlak terpenuhi bersamaan: **(a)** posisi pertama sudah **bebas risiko (`BEP+`)** sehingga total risiko terbuka seluruh akun tetap tidak melampaui **`1%`**, dan **(b)** terbentuk struktur **Sweep internal + FVG/OB baru yang terpisah** di sisi kanan kurva. Dilarang keras melakukan *averaging down* atau *over-layering* saat posisi pertama masih minus atau belum risk-free.'
          ]
        },
        {
          number: '29.3',
          heading: 'Daily Loss Guard & 3 Kondisi Wajib No-Trade Days (Profil Pasar Tidak Layak)',
          shortTitle: 'Daily Guard & No-Trade Days',
          paragraphs: [
            'Pengelolaan modal profesional sama beratnya antara **mengelola trade yang sedang jalan** dengan **keberanian mematikan layar** ketika lingkungan pasar sedang beracun. Gunakan kerangka **Daily Loss Guard** (juga tertanam pada Jurnal Trading & Profil Amy FX Pro) beserta tiga hari terlarang berikut:'
          ],
          table: {
            caption: 'Batas Pengaman Harian (Daily Loss Guard) & 3 Kondisi No-Trade Days XAU/USD',
            headers: ['Pengaman / Kondisi Pasar', 'Ciri Objektif di Grafik / Kalender', 'Tindakan Wajib', 'Dampak Perlindungan Ekuitas'],
            rows: [
              ['**Daily Loss Guard**', 'Terjadi **Maks 2× SL** atau kerugian harian menyentuh **`-2% s.d. -3%`**', '**Berhenti total** hari itu, tutup aplikasi MT5, dan catat evaluasi di Jurnal', 'Memutus rantai *revenge trading* agar drawdown harian tetap dangkal'],
              ['**US Bank Holiday**', 'Libur perbankan AS (*Memorial Day, Independence Day, Labor Day, Thanksgiving*)', '**No-Trade** sepanjang sesi New York', 'Liquidity institusi AS absen sehingga pergerakan datar lambat dan penuh wick tipis'],
              ['**Pagi–Sore Hari FOMC**', 'Hari pengumuman suku bunga **FOMC** (biasanya 02:00 WITA / 01:00 WIB dini hari)', '**No-Trade** atau turunkan risiko `50%` hingga konferensi pers Powell usai', 'Pasar cenderung bolak-balik mengocok dua sisi sambil menunggu arahan kebijakan moneter'],
              ['**Profil Seek & Destroy**', 'Setelah hari ekspansi ekstrem (`> $60`), harga menyapu High lalu langsung menyapu Low berulang kali tanpa Displacement searah', '**Tutup layar** dan tunggu pembukaan hari perdagangan berikutnya', 'Menghindari kondisi paling mahal yang menyapu trader breakout maupun reversal sekaligus']
            ]
          }
        },
        {
          number: '29.4',
          heading: 'Solusi Akun Kecil (`0,01 Standard Lot` vs Akun Cent `XAUUSDc`)',
          shortTitle: 'Akun Kecil & Cent',
          paragraphs: [
            'Pertanyaan yang paling sering muncul di Indonesia: *"Bagaimana cara menjalankan Partial Close `70%/30%` jika ukuran lot minimum di broker adalah `0,01` dan perhitungan risiko 1% saya tepat menghasilkan `0,01 lot`?"*',
            'Jangan pernah nekat menaikkan lot menjadi `0,02` (yang menggandakan risiko menjadi `2%`) hanya demi bisa melakukan Partial Close! Gunakan salah satu dari dua solusi matematis yang sehat berikut:',
            '1. **Mode Single-Target `100%` di TP1 (`2,0R`) pada Akun Standard:** Apabila saldo baru mendukung `0,01 Standard Lot`, jadikan **TP1 (`2R` Liquidity Pool terdekat)** sebagai titik keluar penuh `100%`. Statistik R:R `1 : 2` murni sudah cukup memberi kurva ekuitas bertumbuh sangat stabil bila dikombinasikan Win Rate `45%–55%`.',
            '2. **Memanfaatkan Akun Cent (`XAUUSDc`, mis. `0,10` atau `0,20 Cent Lot`):** Pada akun cent, `0,20` atau `0,40 Cent Lot` setara risiko modal sangat kecil tetapi dapat dipecah persis menjadi **Partial `75%` di TP1 + Runner `25%` di `BEP+` menuju TP2**, sambil melatih kebiasaan psikologis pengelolaan bertingkat tanpa tekanan nominal dolar besar.'
          ]
        },
        {
          number: '29.5',
          heading: 'Simulasi Perhitungan Komparatif: 0,04 Lot XAU/USD (Tanpa Partial vs BEP Dini vs Protokol 3 Fase)',
          shortTitle: 'Simulasi 0,04 Lot',
          paragraphs: [
            'Perhatikan perbedaan nyata hasil bersih dari satu setup **BUY `0,04 lot` di `2.645,00`** (`SL 2.641,00` = risiko `$16,00 = 1R`; `TP1 2.653,00` = `+2R`; `TP2 2.661,00` = `+4R`) di bawah tiga gaya manajemen berbeda:'
          ],
          exampleBox: {
            title: 'Simulasi Komparatif 0,04 Lot XAU/USD — Mengapa Partial 75% + BEP+ Paling Tangguh',
            rows: [
              {
                label: 'Gaya 1 — BEP Terlalu Dini (Geser SL ke `2.645,00` saat harga baru di `2.647,00` / `+0,5R`)',
                detail: 'Harga menarik mundur sebentar ke `2.644,60` untuk me-retest FVG sebelum terbang ke `2.661,00`. Posisi Anda tertutup **`$0,00` (`0R`)** — melewatkan seluruh reli `+4R`.'
              },
              {
                label: 'Gaya 2 — Tanpa Partial (Biarkan `0,04 lot` penuh ke `TP2 2.661,00`)',
                detail: 'Harga mencapai `TP1 2.653,00` (`+$32,00` floating), tertolak Liquidity Pool tersebut lalu berbalik menembus ke bawah hingga mengenai SL awal. Floating `+2R` berubah pahit menjadi **`-$16,00` (`-1R`)**.'
              },
              {
                label: 'Gaya 3 — Protokol 3 Fase (Partial `75%` / `0,03 lot` di TP1 + Runner `0,01 lot` di `BEP+ 2.645,50`)',
                detail: 'Di `TP1 2.653,00`, profit **`+$24,00`** langsung masuk saldo; sisa `0,01 lot` bebas risiko di `BEP+`. **Skenario A (Berbalik kena BEP+):** Tetap kantongi profit bersih **`+$24,50` (`+1,53R`)**. **Skenario B (Lanjut kena TP2 `2.661,00`):** Tambah `+$16,00` → total profit **`+$40,00` (`+2,50R`)**. Tidak pernah lagi ada kemenangan `+2R` yang berubah menjadi rugi `-1R`!'
              }
            ]
          }
        },
        {
          number: '29.6',
          heading: '3 Jebakan Manajemen Aktif & Checklist Eksekusi Running Trade',
          shortTitle: 'Jebakan & Checklist',
          paragraphs: [
            'Jauhkan tiga kebiasaan berikut selama posisi Anda berstatus aktif di MT5:',
            '1. **Terus Menatap Grafik M1 Tiap Menit:** Memicu emosi cemas pada setiap retracement mini dan mendorong Anda menutup manual di `+0,4R`. Tutup layar M1 setelah memasang alert harga di level TP1.',
            '2. **Memakai Trailing Stop Ketat `10–15 Pips`:** Emas mudah bergerak `$1,50–$2,50` berlawanan sesaat di dalam satu candle M5 yang masih sehat; trailing ketat robot hampir pasti memotong runner Anda terlalu awal.',
            '3. **Menutup Posisi Hanya Karena Warna Candle Berlawanan:** Satu candle merah koreksi di dalam tren naik bukan tanda invalidasi selama SL struktural atau swing baru Anda belum tersentuh.'
          ],
          callout: {
            tone: 'tip',
            kicker: 'Aturan Emas Trade Aktif',
            title: 'Kunci Profit Nyata di TP1, Lepaskan Runner dengan Tenang',
            body: 'Biasakan tiga disiplin inti saat trade berjalan: **(1)** Tahan tangan hingga `+1,5R–2R` tanpa menggeser BEP terlalu dini; **(2)** Ambil Partial **`60%–75%`** di TP1 lalu geser sisa ke **`BEP+`** (+ spread); **(3)** Patuhi penuh **Daily Loss Guard Maks `2× SL`/hari** dan hindari **US Bank Holiday, Pra-FOMC, serta Seek & Destroy**.'
          }
        }
      ],
      keyTakeaways: [
        '**Jangan geser SL ke BEP terlalu dini (`+0,4R`)** dan hindari Trailing Stop ketat `10–15 pips`; beri ruang struktur hingga **TP1 (`≥ 1,5R–2R`)** atau terbentuk struktur baru searah posisi.',
        'Saat TP1 tercapai, lakukan **Partial Close `60%–75%`** untuk mengunci uang nyata ke saldo, lalu pindahkan SL sisa `25%–40%` ke **`BEP+`** (titik entry + buffer spread `~$0,40`).',
        'Untuk akun kecil berlot minimum `0,01`, tutup penuh `100%` di TP1 `2R` atau latih sistem Partial pada Akun Cent (`XAUUSDc`) — jangan paksakan naik lot.',
        'Patuhi **Daily Loss Guard (`Maks 2× SL` / `-2% s.d. -3%`)** dan berhenti total pada **3 No-Trade Days** (**US Bank Holiday**, **Pra-FOMC**, dan **Seek & Destroy**).'
      ],
      bridgeNext: 'Setelah seluruh mesin teknis dari pemetaan konteks, entry model, SL/TP spread, hingga manajemen posisi berjalan rapi, faktor penentu terakhir yang memisahkan akun bertumbuh dengan akun bocor adalah kendali emosi eksekusi dan pembuktian statistik di **Bab 30: Psikologi Eksekusi (Anti-FOMO/Revenge) & Protokol Jurnal 100 Sample**.',
      practiceCta: {
        label: 'Atur Daily Loss Guard di Jurnal & Profil',
        description: 'Aktifkan batas Maks SL & Maks Rugi Harian otomatis di Jurnal Trading dan praktikkan tombol Partial 50%/75% + Set BE di Replay Lab.',
        href: '../journal/index.html'
      },
      conceptBlocks: [
        {
          heading: 'Protokol 3 Fase Trade Aktif & Benteng No-Trade Days',
          paragraphs: [
            'Manajemen posisi aktif mencegah dua kesalahan ekstrem: keluar di $0 akibat BEP terlalu dini (+0,4R) dan membiarkan profit +2R berbalik menjadi -1R tanpa Partial Close.',
            'Lakukan Partial 60%–75% di TP1 (≥ 1,5R–2R), geser SL sisa lot ke BEP+, gunakan Step-Trailing di balik ayunan struktur saat mencapai +2,5R+, serta taati Daily Loss Guard maksimal 2× SL/hari.'
          ]
        }
      ],
      mappingSteps: [
        'Biarkan SL di titik invalidasi awal selama posisi belum mencapai +1,5R–2R (TP1) atau break struktur baru searah.',
        'Saat TP1 tercapai, tutup Partial 60%–75% lot dan pindahkan SL sisa ke BEP+ (+$0,35 s.d. +$0,50 di atas entry BUY / di bawah entry SELL).',
        'Gunakan Step-Trailing manual di balik Swing High/Low M5/M15 baru saat runner melewati +2,5R+ menuju TP2.',
        'Periksa status Daily Loss Guard (2× SL) dan kondisi No-Trade Days (US Bank Holiday / Pra-FOMC / Seek & Destroy) sebelum mencari peluang lanjutan.'
      ],
      decisionTree: [
        {
          condition: 'Posisi Buy baru floating +0,5R dan muncul retracement tipis di M5.',
          action: '**Jangan sentuh garis SL** — BEP dini di +0,5R hampir selalu tersapu pullback sehat Gold sebelum melaju ke TP.'
        },
        {
          condition: 'Modal hanya cukup membuka 0,01 Standard Lot pada risiko 1%, sehingga tidak bisa di-Partial.',
          action: '**Tutup 100% posisi di TP1 (2R)** atau gunakan **Akun Cent (XAUUSDc)** — dilarang menaikkan risiko menjadi 2% hanya demi mengejar lot 0,02.'
        },
        {
          condition: 'Setelah hari ekspansi kemarin > $60, hari ini London menyapu High lalu langsung menyapu Low dengan ekor panjang berulang.',
          action: '**Kondisi Seek & Destroy** — tetapkan sebagai **No-Trade Day** dan tutup platform.'
        }
      ],
      validRules: [
        'Tutup 60%–75% volume posisi di TP1 (≥ 1,5R–2R) dan geser sisa posisi ke BEP+.',
        'Hentikan seluruh transaksi harian begitu batas Daily Loss Guard (2× SL / -2% s.d. -3%) tersentuh.'
      ],
      invalidRules: [
        'Memindahkan SL ke BEP pada +0,3R–+0,6R atau memakai trailing stop otomatis 10–15 pips di XAU/USD.',
        'Membiarkan +2R tanpa Partial hingga berbalik menjadi -1R.',
        'Melakukan transaksi agresif di tengah US Bank Holiday, pagi–sore Pra-FOMC, atau hari Seek & Destroy.'
      ],
      xauScenario: {
        context: 'Buy 0,04 lot XAU/USD (NY AM · 20:30 WITA) Entry 2.645,00, SL 2.641,00 (-$16 / 1R), TP1 2.653,00 (+2R), TP2 2.661,00 (+4R).',
        steps: [
          'Fase +0,5R (2.647,00): SL tidak digeser agar retracement sehat 2.644,60 tidak menendang keluar di $0.',
          'Saat TP1 2.653,00: Partial 0,03 lot (+$24,00 masuk saldo) + geser 0,01 lot ke BEP+ 2.645,50 (berbalik kena BEP+ tetap +$24,50; kena TP2 total +$40,00).'
        ]
      },
      failedCase: {
        title: 'Kasus Gagal: BEP Dini di +0,4R & Tanpa Partial Saat +2R',
        context: 'Trader menggeser SL ke entry saat baru profit +0,4R atau membiarkan 100% lot tanpa pengamanan di TP1 +2R.',
        whyFailed: 'BEP dini memangkas peluang menang menjadi $0, sementara tanpa Partial membuat posisi unggul +2R berubah rugi -1R saat berbalik dari Liquidity Pool.'
      },
      goldenRules: [
        'Kemenangan +2R yang sudah tersentuh Liquidity Pool TP1 tidak boleh dibiarkan berubah kembali menjadi kerugian penuh -1R.',
        'Berani berhenti pada hari Seek & Destroy dan saat Daily Loss Guard aktif adalah tanda kedewasaan menjaga ekuitas.'
      ],
      quiz: [
        {
          question: 'Mengapa memindahkan Stop Loss ke titik impas (**BEP**) terlalu dini saat posisi baru floating **`+0,4R`** justru merusak performa jangka panjang XAU/USD?',
          options: [
            'Karena broker memberi denda komisi dua kali lipat',
            'Karena **retracement wajar M5** di emas sering menguji kembali batas FVG/entry sebelum melanjutkan tren; BEP terlalu dini mengubah calon pemenang `+2R/+4R` menjadi `$0` sementara trade rugi tetap `-1R`',
            'Karena BEP wajib dilakukan sebelum order terbuka',
            'Karena harga tidak pernah kembali ke titik entry'
          ],
          answerIndex: 1,
          explanation: 'Menggeser SL sebelum struktur baru terbentuk atau sebelum TP1 memotong sisi probabilitas profit tanpa mengurangi ukuran posisi kalah.'
        },
        {
          question: 'Mengapa **Trailing Stop robot jarak ketat (`10–15 pips` / `$1,00–$1,50`)** tidak cocok digunakan pada posisi *runner* XAU/USD?',
          options: [
            'Karena fitur MT5 hanya bekerja di forex mayor',
            'Karena **fluktuasi dan wick retracement normal Gold** dalam satu ayunan sehat lebih lebar dari `$1,50`, sehingga sebaiknya memakai **Step-Trailing manual di balik Swing M5/M15 baru** setelah melewati `+2,5R`',
            'Karena trailing stop menambah ukuran lot otomatis',
            'Karena `$1,50` sudah mencakup pergerakan 1 minggu'
          ],
          answerIndex: 1,
          explanation: 'Trailing berbasis struktur memberi ruang bagi fluktuasi normal emas sambil tetap mengunci profit di balik swing terbaru.'
        },
        {
          question: 'Dalam simulasi **Buy `0,04 lot` di `2.645,00`** (`SL 2.641,00`, `TP1 2.653,00`), Anda menutup **Partial `0,03 lot`** di TP1 (`+$24,00`) lalu memindahkan sisa `0,01 lot` ke **`BEP+ 2.645,50`**. Jika harga berbalik menyentuh `2.645,50`, berapa hasil akhirnya?',
          options: [
            'Rugi `-$16,00`',
            'Impas `$0,00`',
            '**Profit bersih `+$24,50` (`+1,53R`)** — aman dari kerugian meski harga berbalik penuh',
            'Rugi `-$4,00`'
          ],
          answerIndex: 2,
          explanation: 'Partial 75% di TP1 sudah merealisasikan +$24,00 ke saldo, dan buffer +$0,50 di BEP+ menjaga sisa lot tetap bersih.'
        },
        {
          question: 'Jika saldo akun Anda sesuai rumus `1%` risiko hanya cukup untuk membuka **`0,01 Standard Lot`** (tidak bisa dipecah saat TP1), solusi manajemen yang paling tepat adalah...',
          options: [
            'Memaksakan buka `0,02 Standard Lot` sehingga risiko naik menjadi `2%`',
            '**Keluar penuh `100%` di `TP1 (2R)` secara konsisten**, atau berlatih di **Akun Cent (`XAUUSDc`)** dengan lot cent terukur agar tetap bisa mempraktikkan Partial Close sesuai aturan `1%`',
            'Tidak usah memakai Stop Loss',
            'Menahan terus sampai TP5 tanpa pengamanan'
          ],
          answerIndex: 1,
          explanation: 'Jangan pernah melanggar batas risiko 1% hanya demi memperbesar lot agar bisa melakukan Partial.'
        },
        {
          question: 'Manakah kondisi pasar yang masuk kategori **No-Trade Day ("Seek & Destroy")** sehingga wajib menutup grafik?',
          options: [
            'Tren searah yang bersih pada sesi London dengan Displacement tegas',
            'Setelah hari ekspansi besar `> $60`, harga **menyapu High lalu langsung berbalik menyapu Low berulang kali** tanpa kelanjutan arah jelas (sering muncul pula pra-FOMC)',
            'Pembukaan NY Silver Bullet setelah Sweep Asia Low rapi',
            'Kondisi hari Selasa normal dengan ADR `$30`'
          ],
          answerIndex: 1,
          explanation: 'Seek & Destroy memangsa trader tren maupun trader pembalikan di kedua sisi; tidak bertransaksi adalah pelindung modal terbaik.'
        }
      ]
    },
    {
      id: 'psikologi-scalper-anti-fomo',
      number: 29,
      levelId: 6,
      title: 'Psikologi Scalper: Anti-FOMO, Revenge & Analysis Freeze',
      readMinutes: 5,
      diagramId: 'psychology-discipline-loop',
      summary: '80% kebocoran profit di Analitik Jurnal bukan berasal dari teknik yang salah — melainkan dari 4 kesalahan emosi: FOMO, Revenge Trading, Overtrading, dan Analysis Freeze.',
      conceptBlocks: [
        {
          heading: '4 Kesalahan Emosi Terbesar & Penawarnya',
          paragraphs: [
            '1. **FOMO (Takut Ketinggalan):** Muncul saat melihat candle besar melesat tanpa kamu. Penawar: ingat hukum bus — setiap minggu ada puluhan sesi London & NY; ketinggalan 1 trade saldo tetap 100% utuh, mengejar trade jelek saldo berkurang.\n2. **Revenge Trading (Balas Dendam):** Muncul tepat 5 menit setelah kena SL karena ego terluka. Penawar: aturan jeda paksa 30 menit pasca-SL + batas mutlak maks 2 SL/hari.\n3. **Analysis Freeze (Kebanyakan Mikir):** Setup A+ sudah jelas tapi takut klik karena mencari "1 konfirmasi tambahan lagi". Penawar: batasi checklist hanya 5 poin utama; jika 5 poin terpenuhi dan risiko 0,5%–1% aman, tekan tombol dan serahkan hasil ke probabilitas.\n4. **Euphoria (Terlalu Percaya Diri):** Setelah 3x Win beruntun lalu mendadak menaikkan lot 3x lipat. Penawar: risiko persentase selalu tetap sama baik saat habis menang maupun habis kalah.'
          ]
        }
      ],
      validRules: [
        'Gunakan kolom "Kesalahan" & "Emosi" di modul Jurnal Trading agar Detektor Kebocoran menghitung berapa dolar biaya riil FOMO/Revenge kamu.',
        'Terapkan jeda pendinginan 30 menit (jauhkan layar) setiap kali terkena Stop Loss.',
        'Lakukan review mingguan setiap akhir pekan untuk melihat pola emosi mana yang paling mahal.'
      ],
      invalidRules: [
        'Trading saat sedang marah, kurang tidur, dikejar tagihan mendesak, atau multitasking berat.',
        'Menaikkan ukuran lot setelah menang besar karena merasa "tak terkalahkan".',
        'Menyalahkan "bandar/broker" saat kena SL padahal diri sendiri melanggar checklist.'
      ],
      xauScenario: {
        context: 'Membaca kebocoran psikologi di Analitik Jurnal Pro Amy FX.',
        steps: [
          'Dari 20 trade bulan ini: 14 trade sesuai SOP menghasilkan +$180 (Win Rate 64%).',
          'Namun 6 trade berlabel kesalahan "FOMO" & "Revenge" menghabiskan -$135!',
          'Kesimpulan nyata: strategimu SUDAH profitabel; cukup hapus 2 kebiasaan FOMO & Revenge, maka profit bersihmu langsung melesat 4 kali lipat tanpa perlu belajar indikator baru!'
        ]
      },
      goldenRules: [
        'Satu kesalahan psikologi (FOMO/Revenge) bisa menghapus kerja keras 3 trade disiplin.',
        'Ukur keberhasilan harian dari skor disiplin SOP, bukan semata warna hijau/merah saldo hari itu.'
      ],
      quiz: [
        {
          question: 'Kamu baru saja terkena Stop Loss dan muncul dorongan kuat untuk langsung masuk posisi baru agar saldo hari ini kembali hijau. Kesalahan emosi apakah ini?',
          options: [
            'Analysis Freeze',
            'Revenge Trading (Balas Dendam)',
            'Backtest Bias',
            'Disiplin SOP'
          ],
          answerIndex: 1,
          explanation: 'Keinginan impulsif segera membalikkan kerugian dalam sesi yang sama adalah ciri khas Revenge Trading.'
        },
        {
          question: 'Apa obat paling praktis untuk mengatasi Analysis Freeze (ragu klik meski setup sudah memenuhi seluruh syarat)?',
          options: [
            'Tambahkan 8 indikator lagi supaya lebih yakin',
            'Ringkas checklist ke 5 syarat inti, kecilkan risiko ke 0,5% agar tidak takut rugi, lalu eksekusi mekanis saat 5 syarat terpenuhi',
            'Tunggu sampai harga hampir menyentuh TP baru masuk',
            'Minta orang lain yang klik'
          ],
          answerIndex: 1,
          explanation: 'Analysis Freeze lahir dari terlalu banyak filter dan rasa takut rugi; checklist ringkas + risiko kecil meluruhkan keraguan.'
        },
        {
          question: 'Bagaimana sikap yang benar setelah mencatat 4 kali Win beruntun?',
          options: [
            'Langsung lipatgandakan lot menjadi 5% risiko karena sedang hoki',
            'Pertahankan persentase risiko 0,5%–1% dan standar checklist A+ yang persis sama — waspadai overconfidence',
            'Mulai entry di luar jam Killzone',
            'Berhenti menggunakan Stop Loss'
          ],
          answerIndex: 1,
          explanation: 'Euphoria pasca-win streak sering memicu over-leverage yang menghapus seluruh profit beruntun dalam 1 trade.'
        }
      ]
    },
    // =========================================================================
    // BAGIAN V — BAB 30: PSIKOLOGI EKSEKUSI & PROTOKOL JURNAL 100 SAMPLE
    // =========================================================================
    {
      id: 'protokol-100-sample-mandiri',
      number: 30,
      levelId: 4,
      title: 'Psikologi Eksekusi (Anti-FOMO/Revenge) & Protokol Jurnal 100 Sample',
      readMinutes: 14,
      diagramId: 'graduation-100-samples',
      bookFormat: true,
      diagramAfterSection: 2,
      summary: 'Pemicu 4 kesalahan psikologi eksekusi (FOMO, Revenge Trading, Analysis Freeze, Win-Streak Euphoria) dan pagar mekanisnya, susunan Protokol 100 Sample (50 Backtest bebas Hindsight Bias + 30 Forward Demo/Cent + 20 Live Terukur), SOP Audit Akhir Pekan (Pemisahan SOP vs Kebocoran), 4 metrik kelulusan Profit Factor ≥ 1,40, serta studi kasus rapor 30 sampel.',
      bookSections: [
        {
          number: '30.1',
          heading: 'Kebocoran Eksekusi Nyata & Sinyal Peringatan Dini Live Tilt (Protokol Hard Reset)',
          shortTitle: 'Kebocoran & Sinyal Live Tilt',
          paragraphs: [
            '**Psikologi Eksekusi** adalah disiplin mengendalikan reaksi emosional (`FOMO`, `Revenge Trading`, `Analysis Freeze`, dan `Live Tilt`) memakai pagar aturan mekanis, sedangkan **Protokol Jurnal 100 Sample** adalah pengujian statistik bertahap (`50 Backtest + 30 Forward Demo/Cent + 20 Live Terukur`) untuk memverifikasi keunggulan sistem sebelum menaikkan modal.',
            'Saat meninjau tab **Performa → Kebocoran** di **Jurnal Trading Amy FX Pro**, banyak trader mendapati kenyataan mengejutkan: apabila hanya menghitung transaksi yang benar-benar memenuhi seluruh checklist (`Sesuai Plan`), sistem mereka sebenarnya menghasilkan profit yang sehat. Namun saldo total tetap minus karena **5 hingga 6 transaksi emosional** yang memakan habis keuntungan 15 transaksi disiplin. Mengandalkan "niat baik untuk sabar besok" nyaris tidak pernah berhasil — pengendaliannya menuntut **aturan pagar mekanis** yang mengunci tangan Anda sebelum klik terjadi.',
            'Kenali **5 Sinyal Peringatan Dini *Live Tilt*** (tanda bahwa otak logis Anda mulai diambil alih emosi sebelum kerugian besar terjadi): **(1)** napas pendek/jantung berdetak cepat setiap candle M5 bergerak berlawanan, **(2)** mulai terus memelototi chart **M1** detik demi detik, **(3)** mengecilkan zoom chart atau berpindah-pindah timeframe untuk "memaksa mencari alasan entry", **(4)** mulai membatin *"sekali ini saja masuk di luar Killzone"*, dan **(5)** tangan mulai gatal menggeser garis SL atau menutup profit di `+0,3R`.',
            'Begitu minimal **2 dari 5 sinyal Tilt** muncul di tengah sesi, aktifkan **Protokol *Hard Reset***: langsung tutup aplikasi MT5 dan tinggalkan meja kerja minimal **2 jam** (atau hentikan seluruh trading hingga esok hari bila sudah menyentuh Daily Loss Guard). Catat pemicu emosinya secara jujur di Jurnal, dan sebelum kembali menyentuh akun live keesokan harinya, jalankan minimal **3 latihan eksekusi mekanis di Candle Replay Lab** untuk mengembalikan ritme disiplin.'
          ]
        },
        {
          number: '30.2',
          heading: '4 Kesalahan Psikologi Eksekusi & Rem Mekanisnya di XAU/USD',
          shortTitle: '4 Kesalahan Psikologi',
          paragraphs: [
            'Pahami pemicu 4 kesalahan psikologi eksekusi utama beserta rem mekanis yang langsung menghentikannya sebelum menggerus modal:'
          ],
          table: {
            caption: '4 Kesalahan Psikologi Eksekusi XAU/USD & Rem Mekanis Wajib',
            headers: ['Kesalahan Psikologi', 'Pemicu Khas Saat Melihat Chart', 'Dampak Matematis ke Akun', 'Rem Mekanis (Wajib Dijalankan)'],
            rows: [
              ['**1. FOMO** (*Fear of Missing Out*)', 'Melihat candle M5 melesat `+$8` meninggalkan FVG tanpa order aktif → lalu menekan Market Order di ujung candle', 'SL struktural jadi sangat jauh (`$10+`), R:R jatuh ke `1 : 0,7`, rentan langsung terkena retracement', '**Hukum Bus & Probabilitas:** Terdapat `400+` sesi London/NY per tahun; melewatkan satu gerak menjaga saldo `100%` utuh'],
              ['**2. Revenge Trading** (*Balas Dendam*)', 'Muncul `5 menit` setelah kena SL `-1R` karena ingin hari ini cepat impas, sering disertai lot `2×` lipat', 'Satu kekalahan kecil `-1%` meledak menjadi `-6%` s.d. `-15%` dalam satu sore', '**Jeda Pendinginan Wajib 30 Menit** (jauhkan HP/MT5) pasca-SL + **Daily Loss Guard Maks 2× SL/hari**'],
              ['**3. Analysis Freeze** (*Ragu Klik*)', 'Semua 5 syarat Checklist terpenuhi rapi, tetapi Anda terus mencari "1 konfirmasi tambahan lagi" hingga harga terbang', 'Melewatkan setup Grade A+ lalu malah masuk terlambat pada setup Grade C demi kompensasi', 'Gunakan **Checklist 5× Ya** maksimal `30 detik` + turunkan risiko sementara ke **`0,5%`** sampai klik terasa ringan'],
              ['**4. Win-Streak Euphoria** (*Overconfidence*)', 'Baru mencatat `3–4× Win` berturut-turut → langsung menaikkan risiko menjadi `3%–5%` atau masuk di luar Killzone', 'Satu kali kekalahan berikutnya dengan lot raksasa langsung menyapu seluruh profit 4 kemenangan sebelumnya', '**Kunci Persentase Risiko Tetap (`0,5%–1%`)** baik sesudah Win beruntun maupun sesudah Loss']
            ]
          }
        },
        {
          number: '30.3',
          heading: 'Protokol 100 Sample (50–30–20) & Aturan Pemulihan Drawdown (50% Step-Down)',
          shortTitle: '100 Sample & Step-Down DD',
          paragraphs: [
            'Kepercayaan diri sejati bukan datang dari video motivasi atau menang 3 kali berturut-turut, melainkan dari **bukti data 100 sampel terstruktur** pada 1 Model Fokus Anda:',
            '1. **Tahap 1 — 50 Sample Backtest Replay (Bebas Hindsight Bias):** Gunakan **Candle Replay Lab** bar-by-bar di sesi London/NY (`WITA / WIB`) pada data historis tanpa memajukan grafik ke kanan sebelum keputusan dibuat. Wajib catat *seluruh* setup yang memicu SL maupun TP. Mengakali backtest dengan hanya mencatat contoh bagus menghancurkan persiapan mental Anda.',
            '2. **Tahap 2 — 30 Sample Forward Test (Akun Demo atau Cent `XAUUSDc`):** Eksekusi model yang sama di pasar live dengan kecepatan nyata dan pelebaran spread asli. Setiap trade wajib dicatat beserta tangkapan layar *Before–After* dan **Tag Disiplin** (`Sesuai Plan`, `FOMO`, `Revenge`, `Overtrade`, atau `Geser SL`).',
            '3. **Tahap 3 — 20 Sample Live Terukur & Scaling Bertahap:** Akun riil dengan risiko penuh `1%` (dan kenaikan bertahap) hanya boleh dibuka setelah seluruh **30 Sample Forward Test Tahap 2** lulus melampaui **4 Metrik Kelulusan Objektif** di Jurnal Trading.',
            '4. **Protokol Pemulihan Drawdown (`50% Step-Down Rule`):** Bahkan sistem terbaik dengan *Win Rate* `55%` secara matematis pasti akan menemui rentetan 4–5× kerugian beruntun dalam siklus 100 sampel. Saat ekuitas turun menyentuh **`-4%` hingga `-5%` dari puncak saldo (*High-Water Mark*)**, **potong risiko secara otomatis sebesar `50%`** (dari `1,0%` turun menjadi **`0,5%`** per trade) — BUKAN menaikkan lot untuk cepat balik modal! Jika drawdown menyentuh **`-7%`**, hentikan akun live sementara dan jalankan 10 sampel kalibrasi ulang di Demo/Cent. Risiko `1,0%` baru dikembalikan penuh setelah saldo pulih melewati setengah drawdown atau mencetak *High-Water Mark* baru. Teknik *Step-Down* ini membuat kurva penurunan melandai drastis sekaligus menjaga ketenangan psikologis saat varians buruk melanda.'
          ]
        },
        {
          number: '30.4',
          heading: 'SOP Audit Akhir Pekan & Matriks Diagnosis: Varians Wajar vs Sistem Bocor',
          shortTitle: 'Audit & Diagnosis 100 Sample',
          paragraphs: [
            'Setiap akhir pekan saat pasar Gold tutup, sisihkan 25 menit sebelum memetakan pekan baru untuk menjalankan **4 Langkah Audit Jurnal**: **(1)** verifikasi `Zero Missing Trade` memakai *Scan SS MT5*, **(2)** belah rapor `Sesuai Plan` melawan `Pelanggaran SOP` di tab *Performa → Kebocoran*, **(3)** tutup **1 kebocoran termahal lebih dulu** (misalnya larangan mutlak sesi *Dead Zone* `12:00 WITA / 11:00 WIB`), dan **(4)** gunakan matriks diagnosis berikut pada setiap blok 30–100 sampel agar Anda tidak salah membuang sistem yang sebenarnya sudah profitabel:'
          ],
          table: {
            caption: 'Matriks Diagnosis 100 Sample: Membedakan Varians Statistik Wajar vs Kebocoran Eksekusi vs Sistem Bermasalah',
            headers: ['Kondisi Rapor di Jurnal', 'Ciri Statistik Objektif (Blok 30–100 Sample)', 'Akar Penyebab Sebenarnya', 'Keputusan Perbaikan yang Benar'],
            rows: [
              ['**1. Varians Wajar** *(Sistem Sehat)*', '`SOP Adherence ≥ 90%`, R:R rata-rata `≥ 1 : 2`, sedang mengalami `3–5× SL` beruntun di minggu konsolidasi', 'Distribusi acak probabilitas (*losing streak* alami) di pasar yang kebetulan choppy', '**JANGAN ganti model!** Aktifkan **Step-Down `0,5%`** bila DD menyentuh `-4%`, pertahankan disiplin penuh'],
              ['**2. Kebocoran Psikologi** *(Eksekusi Bocor)*', 'Trade `Sesuai Plan` mencatat **`PF ≥ 1,40`**, tetapi saldo total minus karena **`SOP Adherence < 85%`** (tag FOMO/Revenge/Dead Zone)', 'Strategi teknis sudah profitabel; akun bocor murni akibat pelanggaran disiplin jam & emosi', '**Stop cari indikator baru!** Kunci rem mekanis (Jeda 30 Menit + Daily Loss Guard) & tunda naik modal 30 sampel'],
              ['**3. Ketidakcocokan Variabel** *(Perlu Kalibrasi)*', '`SOP Adherence ≥ 90%` selama penuh `30–50 sampel`, tetapi **`PF < 1,10`** atau **`Expectancy < 0`**', 'Kesalahan objektif pada 1 variabel: misalnya sering melawan Bias H1, SL terlalu sempit tanpa buffer Ask, atau salah jam sesi', 'Bedah **1 variabel** di Replay Lab (contoh: khusus cek keselarasan Bias H4/H1 atau jarak SL terhadap ADR) sebelum ubah aturan']
            ]
          }
        },
        {
          number: '30.5',
          heading: '4 Metrik Kelulusan Jurnal Pro & Simulasi Nyata Melewati 4× Losing Streak',
          shortTitle: 'Metrik Kelulusan & 4× Loss',
          paragraphs: [
            'Perhatikan bagaimana keempat indikator statistik pada Analitik Jurnal Pro menentukan kelulusan menuju Live Terukur, sekaligus bagaimana protokol *Daily Loss Guard* + *Step-Down 50%* menyelamatkan mental dan akun ketika Anda menghadapi pekan terberat **4× Losing Streak berturut-turut**:'
          ],
          exampleBox: {
            title: 'Rapor Audit 30 Sample Forward Test & Simulasi Psikologi 4× Losing Streak Beruntun',
            rows: [
              {
                label: '1. Komposisi Hasil 30 Sample (Model ICT 2022 · London & NY AM)',
                detail: '**15 Win** (rata-rata `+2,10R` = **`+31,50R`**) · **12 Loss** (`-1,00R` = **`-12,00R`**) · **3 BE** (`0R`). Dengan *Win Rate* realistis **`50%`**, pertumbuhan bersih mencapai **`+19,50R`** (setara **`+19,5%`** pada risiko `1%` per posisi).'
              },
              {
                label: '2. Evaluasi Terhadap 4 Metrik Kelulusan Wajib',
                detail: '1. **Profit Factor `≥ 1,40`:** `31,50R ÷ 12,00R` = **`2,62`** (LULUS jauh di atas standar).\n2. **Expectancy Positif (`> +0,25R/trade`):** `+19,50R ÷ 30` = **`+0,65R` per transaksi** (LULUS).\n3. **Max Drawdown Terkendali (`< 8%`):** Drawdown terburuk hanya `4%` karena tidak ada pelanggaran lot maupun geser SL.\n4. **Tingkat Pelanggaran SOP `< 10%`:** Hanya 2 transaksi terlabeli kesalahan ringan (`6,7%`) — sisanya `28/30` (`93,3%`) patuh SOP (LULUS).'
              },
              {
                label: '3. Simulasi Psikologi: Melewati 4× SL Beruntun (Senin–Kamis) dengan Step-Down 50%',
                detail: '• **Senin:** 2× SL disiplin (`-2,0%`) → **Daily Loss Guard aktif**, tutup MT5 tanpa *revenge*.\n• **Selasa:** Pasar *choppy*, tidak ada setup Grade A+ → **0 transaksi (`0%`)**.\n• **Rabu:** 1× SL (`-1,0%`, akumulasi DD `-3,0%`).\n• **Kamis London:** 1× SL ke-4 (`-1,0%`, akumulasi DD menyentuh **`-4,0%`**) → **Step-Down 50% aktif**, risiko otomatis turun ke **`0,5%`**!\n• **Kamis NY AM & Jumat London:** Karena mental tetap tenang dan tidak melakukan *revenge*, dua setup A+ berikutnya tereksekusi mulus: Win `+3,2R` (`+1,6%`) dan Win `+2,4R` (`+1,2%`). Pekan terburuk 4× SL beruntun berakhir hanya **`-1,2%`** — bandingkan dengan trader tanpa rem yang nekat *revenge* lot `3×` di Senin sore dan langsung merugi **`-14%`**!'
              }
            ]
          }
        },
        {
          number: '30.6',
          heading: '3 Jebakan Protokol 100 Sample & Checklist Disiplin Eksekusi',
          shortTitle: 'Jebakan & Checklist Disiplin',
          paragraphs: [
            'Hindari tiga kesalahan yang paling sering membuat data 100 sampel menjadi tidak jujur:',
            '1. **Cherry-Picking Saat Backtest (*Hindsight Bias*):** Hanya mencatat setup yang terlihat berhasil setelah melihat pergerakan selanjutnya, sehingga di Backtest Win Rate `80%` tetapi di Live anjlok ke `30%`.',
            '2. **Merasa Sudah Ahli Setelah 5 Win Beruntun di Demo:** Baru menang 5 kali langsung melompat deposit besar ke akun standar tanpa menuntaskan 30 Forward Test penuh — langsung hancur saat bertemu varians loss pertama.',
            '3. **Menghapus Trade Rugi dari Jurnal:** Menyembunyikan transaksi FOMO agar rapor terlihat cantik hanya menipu diri sendiri; justru baris FOMO itulah peta emas untuk memperbaiki profit.'
          ],
          callout: {
            tone: 'tip',
            kicker: 'Checklist Disiplin 100 Sample',
            title: 'Fondasi Hingga Eksekusi Inti XAU/USD Wajib Terukur',
            body: 'Pastikan seluruh elemen sistem operasional berjalan konsisten: mekanisme pasar emas, struktur Market Maker & Liquidity, panduan Daily Bias/Killzone/News Lock, PD Arrays, 1 Model Fokus + Filter 5 Bendera Merah, rekayasa SL/Spread/TP/Partial/BEP+, hingga Psikologi & Protokol 100 Sample sebelum masuk ke instrumen ICT institusional lanjutan.'
          }
        }
      ],
      keyTakeaways: [
        'Pasang rem mekanis untuk 4 kesalahan psikologi: **Hukum Probabilitas Sesi (FOMO)**, **Jeda 30 Menit + Maks 2 SL (Revenge)**, **Checklist 5× Ya + Risiko `0,5%` (Analysis Freeze)**, dan **Risiko Persentase Tetap (Euphoria)**.',
        'Bangun keyakinan eksekusi melalui **Protokol 100 Sample**: **50 Backtest Replay bar-by-bar** (jujur bebas Hindsight Bias) → **30 Forward Test (Demo/Cent)** → **20 Live Terukur**.',
        'Lakukan **Audit Akhir Pekan** untuk memisahkan hasil `Sesuai Plan` melawan kebocoran `FOMO/Revenge`, dan tutup 1 kebocoran termahal terlebih dahulu.',
        'Syarat lulus menuju scaling modal di **Analitik Jurnal Pro**: **Profit Factor `≥ 1,40`**, **Expectancy `> +0,25R`**, **Max Drawdown `< 8%`**, dan **pelanggaran SOP `< 10%`**.'
      ],
      bridgeNext: 'Setelah menuntaskan Bagian V (Bab 25–30), Anda resmi memasuki **Bagian VI: ICT Institusional Lanjutan & Mapping Mandiri (Bab 31–36)**. Kita mulai dengan membedah ketidakseimbangan pembukaan minggu/hari dan zona tumpang-tindih dua arah pada **Bab 31: Balanced Price Range (BPR), Volume Imbalance & Gap Pembukaan (NWOG / NDOG)**.',
      practiceCta: {
        label: 'Mulai 50 Sample Backtest & Audit Jurnal Pro',
        description: 'Buka Backtest Replay Lab untuk mengumpulkan 50 sample bar-by-bar, lalu evaluasi Profit Factor & Kebocoran Emosi di Jurnal Trading.',
        href: 'trading-practice/candle-replay.html'
      },
      conceptBlocks: [
        {
          heading: 'Pengendalian Psikologi Trading & Protokol 100 Sample',
          paragraphs: [
            'FOMO, Revenge Trading, Analysis Freeze, dan Win-Streak Euphoria menggerus edge yang sudah profitabel secara teknis. Setiap bias dikendalikan oleh pagar mekanis: Jeda 30 Menit pasca-SL, Daily Loss Guard Maks 2× SL, Checklist 5× Ya, dan penguncian persentase risiko tetap 0,5%–1%.',
            'Kepercayaan diri tervalidasi melalui Protokol 100 Sample (50 Backtest Replay jujur → 30 Forward Demo/Cent → 20 Live Terukur) dengan target kelulusan Profit Factor ≥ 1,40, Expectancy > +0,25R, Max Drawdown < 8%, dan Pelanggaran SOP < 10%.'
          ]
        }
      ],
      mappingSteps: [
        'Selesaikan 50 sample Backtest Replay bar-by-bar pada 1 Model Fokus tanpa melihat candle kanan dan catat seluruh TP maupun SL.',
        'Jalankan 30 sample Forward Test (Demo/Cent) dengan risiko tetap 0,5%–1% beserta tag Disiplin (Sesuai Plan / FOMO / Revenge) di Jurnal Trading.',
        'Lakukan Audit Akhir Pekan untuk menghitung selisih profit bersih SOP vs biaya kebocoran emosi.',
        'Lanjutkan ke tahap 20 Live Terukur hanya jika seluruh 4 Metrik Kelulusan (PF ≥ 1,40, Expectancy > +0,25R, Max DD < 8%, Pelanggaran < 10%) terpenuhi.'
      ],
      decisionTree: [
        {
          condition: 'Baru saja mencatat 4 kali Win berturut-turut dan muncul keinginan menaikkan lot ke 4% per transaksi.',
          action: '**Kenali Win-Streak Euphoria** — kunci risiko tetap pada `0,5%–1%` dan jaga filter Checklist 5× Ya tanpa kompromi.'
        },
        {
          condition: 'Dari 30 transaksi Forward Test, Profit Factor masih 0,95 akibat 8 trade FOMO & Revenge padahal trade Sesuai Plan untung.',
          action: '**Tunda masuk ke akun riil** — pasang jeda 30 menit pasca-SL & lakukan 30 sampel tambahan di Demo/Cent sampai kebocoran SOP turun di bawah 10%.'
        },
        {
          condition: 'Semua 5 poin Checklist terpenuhi, namun tangan ragu menekan order (Analysis Freeze).',
          action: '**Turunkan risiko ke 0,5%** untuk 10 trade berikutnya agar ketakutan rugi -1R berkurang dan eksekusi berjalan mekanis.'
        }
      ],
      validRules: [
        'Menuntaskan 50 Backtest Replay + 30 Forward Test jujur (dengan seluruh trade rugi tercatat) sebelum masuk modal live terukur.',
        'Menerapkan Jeda 30 Menit pasca-SL, Daily Loss Guard 2× SL, dan Audit Jurnal Akhir Pekan memisahkan SOP vs Kebocoran.'
      ],
      invalidRules: [
        'Melakukan cherry-picking saat backtest (menghapus SL agar Win Rate tampak tinggi) atau menyembunyikan trade FOMO dari jurnal.',
        'Menaikkan ukuran risiko setelah menang beruntun (Euphoria) atau menggandakan lot setelah kalah (Revenge).'
      ],
      xauScenario: {
        context: 'Rapor 30 transaksi Forward Test Model ICT 2022: 15 Win (+2,10R), 12 Loss (-1,00R), 3 BE.',
        steps: [
          'Profit Factor = 31,50R ÷ 12,00R = 2,62 (≥ 1,40); Expectancy = +19,50R ÷ 30 = +0,65R/trade.',
          'Max Drawdown = 4% (< 8%) dan pelanggaran SOP = 2/30 atau 6,7% (< 10%) → lulus penuh menuju 20 Sample Live Terukur.'
        ]
      },
      failedCase: {
        title: 'Kasus Gagal: Backtest Cherry-Picking & Melompat ke Live Terlalu Cepat',
        context: 'Trader hanya mencatat setup TP saat melihat grafik penuh lalu deposit besar sesudah menang 4 kali di demo.',
        whyFailed: 'Hindsight Bias menutupi kelemahan eksekusi, sehingga saat menghadapi rentetan loss wajar pertama di pasar live langsung panik dan melakukan Revenge Trading.'
      },
      goldenRules: [
        'Kejujuran mencatat setiap kerugian dan kebocoran di jurnal jauh lebih cepat menyelamatkan akun dibanding mencari indikator baru.',
        'Statistik 100 sampel tidak pernah berbohong — disiplin adalah pengali profit terbesar dalam sistem ICT.'
      ],
      quiz: [
        {
          question: 'Bagaimana urutan resmi **Protokol 100 Sample** sebelum melakukan scaling modal penuh di akun riil?',
          options: [
            'Langsung 100 transaksi di akun riil pada bulan pertama',
            '**50 Sample Backtest Replay (bar-by-bar) → 30 Sample Forward Test (Demo/Cent) → 20 Sample Live Terukur**',
            '100 kali ganti model setelah tiap SL',
            '5 kali profit besar lalu menaikkan risiko ke 10%'
          ],
          answerIndex: 1,
          explanation: 'Tahapan 50–30–20 memvalidasi keunggulan strategi secara historis sekaligus membuktikan ketahanan disiplin psikologis di kondisi spread live.'
        },
        {
          question: 'Lima menit setelah terkena SL `-1R`, Anda merasakan dorongan kuat segera membuka posisi baru dengan **lot 2× lipat** untuk membalas kerugian hari ini. Bias apa ini dan apa rem mekanisnya?',
          options: [
            'Analysis Freeze — tambah 4 indikator tambahan',
            '**Revenge Trading** — aktifkan **Jeda Pendinginan Wajib 30 Menit** menjauh dari layar dan patuhi **Daily Loss Guard Maks 2× SL/hari**',
            'Hindsight Bias — langsung ganti timeframe ke M1',
            'Euphoria — langsung ubah target jadi TP10'
          ],
          answerIndex: 1,
          explanation: 'Revenge Trading dipicu lonjakan emosi sesudah rugi; memutus akses layar selama 30 menit dan batas harian 2× SL mencegah kerusakan akun lebih dalam.'
        },
        {
          question: 'Apa obat paling tepat untuk **Analysis Freeze** ketika seluruh 5 syarat Checklist sudah terpenuhi tetapi tangan tetap ragu mengeklik order?',
          options: [
            'Menambah 8 indikator konfirmasi baru agar makin yakin',
            'Memakai **Checklist 5× Ya maksimal 30 detik** dan menurunkan risiko sementara ke **`0,5%`** hingga eksekusi kembali ringan dan objektif',
            'Menunggu sampai harga tinggal `$1` dari target baru masuk',
            'Menyuruh teman mengeklik order tanpa tahu rencananya'
          ],
          answerIndex: 1,
          explanation: 'Analysis Freeze dipicu oleh kelebihan syarat dan rasa takut akan `-1R`; meringkas ke 5 gerbang serta mengecilkan nominal risiko meredakan beban mental.'
        },
        {
          question: 'Mengapa menaikkan persentase risiko dari `1%` menjadi `4%` setelah **4 kali Win beruntun** sangat berbahaya secara statistik?',
          options: [
            'Karena broker melarang menang 5 kali berturut-turut',
            'Karena termasuk **Win-Streak Euphoria**: secara probabilitas varians loss bisa datang tepat setelah win streak, sehingga 1 kali SL di risiko `4%` langsung menghapus seluruh hasil 4 transaksi disiplin sebelumnya',
            'Karena 4% membuat spread melebar 10 kali',
            'Karena lot lebih besar memperlambat eksekusi candle'
          ],
          answerIndex: 1,
          explanation: 'Kestabilan kurva ekuitas menuntut ukuran risiko persentase tetap baik setelah kemenangan beruntun maupun setelah kekalahan.'
        },
        {
          question: 'Dalam rapor **30 Sample Forward Test** berikut: `15 Win` rata-rata `+2,10R` (`+31,50R`) dan `12 Loss` (`-12,00R`), Max DD `4%`, serta pelanggaran SOP `6,7%`. Berapakah **Profit Factor** dan apakah memenuhi syarat kelulusan Analitik Jurnal Pro?',
          options: [
            '`Profit Factor = 0,95` — Belum lulus',
            '**`Profit Factor = 2,62` (`31,50 ÷ 12,00`)** — **LULUS semua 4 metrik kelulusan** (`PF ≥ 1,40`, Expectancy `+0,65R > +0,25R`, Max DD `< 8%`, Pelanggaran `< 10%`)',
            '`Profit Factor = 1,10` — Perlu mengulang backtest',
            '`Profit Factor = 5,00` — Tetapi Max DD melewati 20%'
          ],
          answerIndex: 1,
          explanation: 'Profit Factor 2,62 melampaui batas minimal 1,40 dengan Expectancy +0,65R/trade, drawdown terkendali, dan kepatuhan SOP di atas 90%.'
        }
      ]
    }
  ];

  return { LEVELS, LESSONS };
});
