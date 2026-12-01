/* Amy FX Academy — Bagian I: Fondasi Pemula & Cara Kerja Pasar Gold (Bab 01–06)
 * Format Buku Trading Mengalir (Single-Flow Textbook Prose · Zero-Skip · Verified XAU/USD Math)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AmyAcademyPart0 = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const LEVELS = [
    {
      id: 0,
      code: 'Bagian I',
      title: 'Fondasi Pemula & Cara Kerja Pasar Gold',
      tagline: 'Mulai dari nol mutlak seperti membaca buku: apa itu trading Gold, pips, bid/ask, spread, rumus lot 1%, cara pakai MT5, candlestick, hingga ritme sesi pasar dunia.'
    }
  ];

  const LESSONS = [
    // ═══════════════════════════════════════════════════════════════════════
    // BAB 01 — APA ITU TRADING, BROKER & JENIS AKUN
    // ═══════════════════════════════════════════════════════════════════════
    {
      id: 'kenal-trading-broker-akun',
      number: 1,
      code: '01',
      levelId: 0,
      bookFormat: true,
      title: 'Apa Itu Trading Gold, Mekanisme Broker & Memilih Jenis Akun (Demo, Cent, Standard)',
      subtitle: 'Mekanisme transaksi dua arah XAU/USD (BUY & SELL), alur eksekusi order di broker, syarat legalitas dana, serta urutan bertahap dari Akun Demo, Cent, hingga Standard.',
      readMinutes: 12,
      diagramId: 'zero-account-types',
      diagramAfterSection: 2,
      summary: 'Pahami kontrak XAU/USD sebagai instrumen dua arah, peran dan model eksekusi broker (STP/ECN vs Market Maker), standar legalitas & segregated account, perbandingan Akun Demo vs Cent (USC) vs Standard, hukum probabilitas & Risk-to-Reward (R:R), serta checklist persiapan modal awal.',
      bookSections: [
        {
          number: '1.1',
          heading: 'Mekanisme Trading Gold (XAU/USD) dan Transaksi Dua Arah',
          paragraphs: [
            '**Trading** adalah aktivitas jual beli instrumen keuangan (seperti komoditas emas, mata uang forex, indeks, atau kripto) dalam jangka pendek hingga menengah untuk mengambil keuntungan dari selisih perubahan harga. Berbeda dengan **investasi** yang menahan kepemilikan aset bertahun-tahun menunggu kenaikan nilai perusahaan atau logam fisik, trading memfokuskan eksekusi aktif pada fluktuasi harga harian menggunakan analisis teknikal dan kalender data ekonomi.',
            'Di seluruh kurikululum Academy ini, instrumen utama yang digunakan adalah **Emas Dunia terhadap Dolar AS (`XAU/USD`)**. Kode **XAU** merepresentasikan **1 troy ounce emas murni (~31,1 gram)** dan **USD** adalah Dolar Amerika Serikat. Jika layar platform menampilkan harga `2.650,00`, berarti nilai kontrak 1 troy ounce emas dunia pada detik tersebut adalah **$2.650,00**.',
            'Karena yang diperdagangkan adalah **kontrak selisih harga (*Contract for Difference / CFD*)** dan bukan menyimpan emas batangan fisik, posisi trading bisa dibuka **dua arah**: kamu tetap bisa mencetak profit baik saat harga emas bergerak naik (**BUY**) maupun saat harga emas bergerak turun (**SELL**).'
          ],
          exampleBox: {
            title: 'Simulasi Profit Dua Arah pada XAU/USD',
            rows: [
              {
                label: 'Posisi BUY (Long)',
                detail: 'Mengambil keuntungan ketika harga **naik**. Contoh: buka **BUY** di `2.650,00`, lalu *Close* di `2.660,00` → selisih kenaikan **+$10,00 (100 pips)**.'
              },
              {
                label: 'Posisi SELL (Short)',
                detail: 'Mengambil keuntungan ketika harga **turun** (menjual kontrak di harga tinggi lebih dulu, lalu menutupnya dengan membeli balik di harga lebih rendah). Contoh: buka **SELL** di `2.660,00`, lalu *Close* di `2.650,00` → selisih penurunan **+$10,00 (100 pips)**.'
              }
            ]
          }
        },
        {
          number: '1.2',
          heading: 'Cara Kerja Broker & Sumber Pendapatan Transaksi',
          paragraphs: [
            'Trader ritel individu tidak bisa langsung melempar order ke pasar antarbank (*interbank*) karena syarat modal dan infrastruktur institusional yang sangat besar. **Broker** berfungsi sebagai perantara resmi yang menyediakan akses harga pasar serta mengeksekusi pesananmu melalui empat tugas inti:',
            '1. **Menyediakan Platform Eksekusi:** Broker memberikan aplikasi grafik dan order — umumnya **MetaTrader 5 (MT5)** — untuk melihat perubahan harga *real-time* serta mengirim order **BUY, SELL, Stop Loss (SL), dan Take Profit (TP)**.',
            '2. **Mengalirkan Order ke Pasar:** Saat kamu menekan tombol order, broker meneruskannya ke **Liquidity Provider** (bank besar atau penyedia harga institusi) melalui model *STP/ECN*, atau mencocokkan order antar-nasabah di sistem internal (*Market Maker*).',
            '3. **Sumber Pendapatan Broker Resmi:** Broker menghasilkan pendapatan operasional dari **Spread** (selisih harga jual dan harga beli saat order dibuka), **Komisi** per volume Lot (khusus akun Raw/ECN), dan **Swap** (biaya menginap bila posisi terbuka melewati pergantian hari pasar).',
            '4. **Menyediakan Leverage:** Fasilitas daya ungkit modal agar dengan saldo kecil (misal `$100`) kamu tetap mampu membuka kontrak emas standar bernilai ribuan dolar dengan hanya menahan sebagian kecil dana sebagai **Margin**.'
          ]
        },
        {
          number: '1.3',
          heading: 'Standar Legalitas Broker & Keamanan Dana Nasabah',
          paragraphs: [
            'Sebelum menyetor satu rupiah pun, verifikasi keamanan broker adalah prioritas mutlak agar hasil tradingmu benar-benar dapat ditarik (*withdrawal*) tanpa kendala.',
            'Untuk trader di Indonesia, periksa legalitas broker yang diawasi resmi oleh **Bappebti / OJK** sesuai regulasi terbaru, atau broker berlisensi regulator tier-1 internasional yang menerapkan **Segregated Account** (rekening dana nasabah dipisahkan secara hukum dari rekening operasional perusahaan broker). Seluruh proses deposit dan penarikan dana **wajib menggunakan rekening bank atas nama pemilik akun sendiri**.'
          ],
          callout: {
            tone: 'warn',
            title: 'Waspada Skema Titip Dana & Janji Profit Tetap',
            body: 'Di pasar keuangan riil, tidak ada sistem atau trader mana pun yang mampu menjamin **profit tetap harian atau bulanan tanpa risiko rugi**. Hindari pihak mana pun yang menawarkan program titip dana, robot pasti untung 100%, atau mengganti rekening transfer ke nama perorangan. Kelola akun MT5-mu sendiri sepenuhnya.'
          }
        },
        {
          number: '1.4',
          heading: 'Tahapan Jenis Akun: Demo → Akun Cent (USC) → Akun Standard',
          paragraphs: [
            'Kesalahan pemula yang paling cepat menghabiskan modal adalah menyetor `$20–$50` langsung ke **Akun Standard** `XAU/USD`. Pada Akun Standard, ukuran volume terkecil (`0.01 lot`) bernilai **$1,00 untuk setiap gerak $1,00** pada harga emas — terlalu berat untuk modal kecil. Ikuti urutan tiga jenis akun ini secara bertahap:'
          ],
          table: {
            caption: 'Perbandingan Akun Demo, Akun Cent (USC), dan Akun Standard pada XAU/USD',
            headers: ['Parameter Akun', 'Akun Demo', 'Akun Cent (USC / Sen)', 'Akun Standard'],
            rows: [
              ['Jenis Dana', 'Saldo simulasi virtual (tidak nyata)', 'Uang asli ditampilkan dalam **Cent** (`$1 = 100 USC`)', 'Uang asli penuh dalam USD (`$1 = $1`)'],
              ['Nilai `0.01 Lot` per Gerak `$1` Gold', '$1,00 virtual', '**$0,01 (`1 USC`)** — 100× lebih ringan', '**$1,00** — langsung menggerus modal kecil'],
              ['Tekanan Psikologi', 'Nol (tidak terasa saat rugi)', 'Ada tekanan nyata uang asli, tetapi risiko sangat aman', 'Penuh — wajib hanya setelah konsisten & teruji'],
              ['Tujuan Penggunaan', 'Menguasai tombol MT5, SL/TP, dan aturan setup', 'Melatih eksekusi & kontrol emosi uang asli bermodal `$15–$50`', 'Trading jangka panjang dengan **uang dingin**']
            ]
          },
          paragraphsAfter: [
            'Gunakan **Akun Demo** sampai kamu nol kesalahan menekan tombol Buy/Sell/Limit/SL/TP. Lanjutkan ke **Akun Cent** untuk merasakan pengalaman uang asli dengan batas risiko `0,5%–1%` yang presisi. Baru naik ke **Akun Standard** setelah statistik minimal 30 transaksi di Jurnal Trading terbukti stabil.'
          ]
        },
        {
          number: '1.5',
          heading: 'Hukum Probabilitas, Win Rate & Risk-to-Reward (R:R)',
          paragraphs: [
            'Trading bukanlah menebak siapa yang 100% selalu benar. Bahkan institusi besar dan trader konsisten tetap mengalami **Stop Loss** setiap minggu. Kekalahan kecil yang sudah dikunci Stop Loss sejak awal adalah **biaya operasional normal**, bukan tanda sistem gagal.',
            'Profitabilitas akun ditentukan oleh kombinasi **Win Rate** (persentase transaksi profit) dan **Risk-to-Reward Ratio (`R:R`)** (perbandingan jarak rugi terhadap jarak target). Dengan `R:R 1 : 2` (risiko `$10` untuk target `$20`), **Win Rate 45%–50% saja sudah menghasilkan pertumbuhan akun bersih**.'
          ],
          exampleBox: {
            title: 'Simulasi Expectancy 10 Transaksi (R:R 1:2 · Win Rate 50%)',
            rows: [
              {
                label: '5 Transaksi Kena Stop Loss (-1R)',
                detail: '`5 × (-$10,00)` = **-$50,00**'
              },
              {
                label: '5 Transaksi Kena Take Profit (+2R)',
                detail: '`5 × (+$20,00)` = **+$100,00**'
              },
              {
                label: 'Hasil Bersih Akun',
                detail: '`+$100,00 − $50,00` = **+$50,00 Net Profit** (*Expectancy `+0,50R` per transaksi*)'
              }
            ]
          }
        },
        {
          number: '1.6',
          heading: 'Aturan Uang Dingin & 4 Kebiasaan Wajib Hari Pertama',
          paragraphs: [
            'Sebelum melangkah ke angka harga dan eksekusi MT5 di bab berikutnya, kunci empat aturan dasar ini sejak hari pertama:',
            '1. **Wajib Pakai Uang Dingin:** Dilarang keras memakai dana kebutuhan pokok, biaya sekolah, uang pinjaman/pinjol, atau uang tagihan bulanan untuk trading. Tekanan uang panas memicu ketakutan berlebih dan membuatmu menggeser Stop Loss.',
            '2. **Satu Broker Resmi, Satu Akun Demo Terlebih Dahulu:** Buka satu akun Demo XAU/USD di broker terpercaya dengan saldo simulasi yang mendekati modal rencanamu nanti (misalnya `$500` atau `$1.000`, bukan `$100.000`).',
            '3. **Setiap Posisi Wajib Memakai Stop Loss:** Jangan pernah membuka transaksi BUY atau SELL tanpa batas rugi yang terukur.',
            '4. **Catat Semua Transaksi di Jurnal:** Biasakan mencatat alasan masuk, jarak SL, jarak TP, dan hasil akhirnya sejak simulasi Demo.'
          ]
        }
      ],
      keyTakeaways: [
        'Trading **XAU/USD** memperdagangkan kontrak selisih harga emas secara dua arah (**BUY** saat naik, **SELL** saat turun) berbasis **probabilitas** dan **Risk-to-Reward (`R:R`)**.',
        'Broker mengalirkan order ke **Liquidity Provider**, mengambil biaya dari **Spread/Komisi/Swap**, dan wajib teregulasi (**Bappebti/OJK** atau regulator tier-1 dengan *Segregated Account*).',
        'Urutan akun yang aman: **Demo** (latih tombol & aturan) → **Akun Cent (`USC`)** (latih psikologi uang asli skala kecil) → **Standard** (setelah teruji, wajib pakai uang dingin).',
        'Dengan **`R:R 1 : 2`**, akurasi **`50%` Win Rate** tetap mencetak pertumbuhan ekuitas positif karena hasil profit lebih besar daripada rugi.'
      ],
      bridgeNext: 'Setelah memahami cara kerja pasar XAU/USD dua arah, peran broker, dan urutan akun, langkah teknis berikutnya adalah membaca angka harga Gold dan biaya transaksinya secara akurat di **Bab 02: Pips, Point, Bid, Ask, Spread & Biaya Transaksi Gold**.',
      conceptBlocks: [
        {
          heading: 'Mekanisme XAU/USD Dua Arah, Broker & Tahapan Akun',
          paragraphs: [
            'Trading XAU/USD memperdagangkan selisih harga 1 troy ounce emas terhadap USD secara dua arah (BUY dan SELL) berlandaskan probabilitas dan rasio R:R.',
            'Tahapan akun aman bagi trader baru selalu berjalan berurutan: Akun Demo → Akun Cent (USC) → Akun Standard dengan uang dingin.'
          ]
        }
      ],
      mappingSteps: [
        'Pilih broker teregulasi dengan rekening terpisah (Segregated Account) dan buka Akun Demo XAU/USD bersaldo realistis.',
        'Latih membuka dan menutup posisi BUY maupun SELL di Akun Demo hingga paham alur untung saat naik dan saat turun.',
        'Pindah ke Akun Cent (USC) saat pertama kali menguji uang asli agar eksposur 0.01 Cent Lot tetap ringan.'
      ],
      decisionTree: [
        {
          condition: 'Modal latihan masih $20–$50 dan ingin mulai merasakan psikologi uang asli.',
          action: 'Gunakan Akun Cent (USC) agar risiko 0,5%–1% per transaksi dapat dihitung presisi, bukan Akun Standard.'
        },
        {
          condition: 'Menemukan penawaran titip dana dengan iming-iming profit tetap harian 100% aman.',
          action: 'Tolak sepenuhnya — pasar keuangan bersifat probabilistik dan tidak ada profit tetap tanpa risiko.'
        }
      ],
      validRules: [
        'Tuntaskan latihan teknis di Akun Demo, lanjutkan ke Akun Cent (USC) untuk melatih kontrol emosi uang asli.',
        'Gunakan hanya uang dingin dan pastikan penarikan dana memakai rekening atas nama sendiri.'
      ],
      invalidRules: [
        'Menyetor modal kecil ($10–$50) ke Akun Standard untuk XAU/USD.',
        'Trading memakai dana pinjaman, uang dapur, atau menitipkan modal pada pihak ketiga.'
      ],
      xauScenario: {
        context: 'Pemula dengan modal latihan $25 ingin belajar konsisten XAU/USD secara aman.',
        steps: [
          'Tahap 1 (Demo): latih eksekusi BUY/SELL + SL/TP pada grafik XAUUSD minimal 2 minggu.',
          'Tahap 2 (Cent USC): deposit $25 tampil menjadi 2.500 USC sehingga risiko 1% (25 USC) aman menghadapi rentetan Stop Loss.'
        ]
      },
      failedCase: {
        title: 'Modal Kecil $25 Langsung Masuk Akun Standard',
        context: 'Trader membuka 0.01 lot BUY di Akun Standard XAUUSD tanpa paham nilai kontrak.',
        whyFailed: 'Di Akun Standard, 0.01 lot bernilai $1 per gerak $1 Gold. Dua kali harga turun $10 langsung memotong $20 (80% modal habis).'
      },
      goldenRules: [
        'Demo untuk menguasai mekanik platform, Cent untuk melatih psikologi uang asli, Standard untuk skalabilitas sistem teruji.',
        'Stop Loss kecil yang terukur adalah bagian normal dari sistem probabilitas dengan R:R positif.'
      ],
      practiceCta: {
        label: 'Buka Lab Latihan Chart Pemula',
        description: 'Uji pemahaman dasar arah harga dan skenario chart tanpa risiko kehilangan uang asli di simulator latihan.',
        href: 'trading-practice/index.html'
      },
      quiz: [
        {
          question: 'Saat harga Gold (`XAU/USD`) diprediksi turun dari `2.660,00` ke `2.650,00`, jenis posisi apa yang dibuka untuk meraih profit dari penurunan tersebut?',
          options: [
            'Posisi BUY, karena trading hanya menghasilkan profit saat harga naik',
            '**Posisi SELL**, karena kontrak XAU/USD memungkinkan eksekusi dua arah dan mencetak profit saat harga turun',
            'Tidak bisa bertransaksi sebelum menyimpan emas fisik di rumah',
            'Menunggu pasar tutup di akhir pekan lebih dulu'
          ],
          answerIndex: 1,
          explanation: 'XAU/USD diperdagangkan dua arah: posisi BUY profit saat harga naik, posisi SELL profit saat harga turun.'
        },
        {
          question: 'Seorang trader mengeksekusi 10 transaksi dengan **`R:R 1 : 2`** (rugi `-$10` saat SL, profit `+$20` saat TP). Jika hasilnya `5 Win` dan `5 Loss` (`Win Rate 50%`), bagaimana hasil akhir akunnya?',
          options: [
            'Impas `$0` karena jumlah Win dan Loss sama',
            'Rugi `-$50` karena 5 kali terkena Stop Loss',
            '**Profit bersih `+$50`** karena total Win (`+$100`) lebih besar dari total Loss (`-$50`)',
            'Akun otomatis terkena Stop Out'
          ],
          answerIndex: 2,
          explanation: '(5 × +$20) − (5 × $10) = +$50 bersih, membuktikan kekuatan R:R positif dalam sistem probabilitas.'
        },
        {
          question: 'Dengan modal latihan **`$25`**, mengapa pemula sangat disarankan memilih **Akun Cent (`USC`)** daripada langsung membuka Akun Standard `XAU/USD`?',
          options: [
            'Karena Akun Cent bebas dari pergerakan harga pasar',
            'Karena `$25` berubah menjadi **`2.500 USC`** sehingga `0.01 Cent Lot` hanya bernilai **`$0,01` per gerak `$1`** — jauh lebih aman daripada `$1,00` di Akun Standard',
            'Karena Akun Cent tidak memerlukan Stop Loss',
            'Karena di Akun Cent spread selalu nol'
          ],
          answerIndex: 1,
          explanation: 'Akun Cent memperkecil nilai kontrak 100× sehingga modal $25 bisa menerapkan manajemen risiko ≤1% per transaksi dengan leluasa.'
        },
        {
          question: 'Manakah ciri utama skema investasi ilegal berkedok trading yang wajib ditolak?',
          options: [
            'Broker menyediakan Akun Demo gratis',
            'Deposit dan withdrawal wajib memakai rekening atas nama pemilik akun',
            'Skema **titip dana yang menjanjikan profit tetap harian** tanpa risiko rugi',
            'Broker menayangkan harga Bid dan Ask secara real-time di MT5'
          ],
          answerIndex: 2,
          explanation: 'Pergerakan pasar finansial bersifat probabilistik; tidak ada pihak mana pun yang bisa menjanjikan profit pasti setiap hari tanpa risiko.'
        },
        {
          question: 'Apa syarat utama sumber dana ketika mulai trading menggunakan Akun Standard uang asli?',
          options: [
            'Dana pinjaman berbunga agar cepat balik modal',
            '**Uang dingin** di luar kebutuhan pokok yang kerugiannya tidak mengganggu kehidupan harian, serta tetap dibatasi **Stop Loss** di setiap posisi',
            'Seluruh tabungan darurat keluarga digabung dalam 1 transaksi',
            'Modal kartu kredit dengan target profit harian tetap'
          ],
          answerIndex: 1,
          explanation: 'Menggunakan uang dingin menjaga kejernihan mental eksekusi sehingga kamu tetap disiplin mematuhi Stop Loss tanpa panik.'
        }
      ]
    },

    // ═══════════════════════════════════════════════════════════════════════
    // BAB 02 — PIPS, POINT, BID, ASK, SPREAD & BIAYA TRANSAKSI GOLD
    // ═══════════════════════════════════════════════════════════════════════
    {
      id: 'bid-ask-spread-pips-gold',
      number: 2,
      code: '02',
      levelId: 0,
      bookFormat: true,
      title: 'Pips, Point, Bid, Ask & Spread di Gold (XAU/USD)',
      subtitle: 'Satuan hitung jarak harga XAU/USD, aturan eksekusi Bid vs Ask, efek Spread pada SL/TP posisi SELL, serta biaya Swap, Komisi Raw/ECN, dan Slippage.',
      readMinutes: 12,
      diagramId: 'zero-bid-ask-spread',
      diagramAfterSection: 2,
      summary: 'Kuasai satuan Point & Pip XAU/USD (2.650,00), rumus jarak pips (Selisih $ × 10), mekanisme eksekusi Bid vs Ask, dampak Spread pada SL/TP BUY & SELL, biaya Swap (Triple Swap Rabu malam), Komisi Raw/ECN, dan risiko Slippage.',
      bookSections: [
        {
          number: '2.1',
          heading: 'Struktur Digit Harga Gold (XAU/USD): Point dan Pips',
          paragraphs: [
            'Agar jarak Stop Loss dan Take Profit bisa dihitung tepat di semua platform broker, perubahan harga diukur menggunakan dua satuan standar: **Point** dan **Pip** (*Percentage in Point*).',
            'Harga **Gold (`XAU/USD`)** di sebagian besar broker ditampilkan dalam format **dua angka di belakang koma**, misalnya **`2.650,00`**. Setiap posisi digitnya memiliki nilai baku berikut:'
          ],
          table: {
            caption: 'Struktur Digit Harga Gold XAU/USD (Acuan 2.650,00)',
            headers: ['Posisi Digit Harga', 'Nama Satuan', 'Kesetaraan Nilai di Gold'],
            rows: [
              ['`0,01` (digit ke-2 di belakang koma)', '**1 Point**', 'Satuan pergerakan terkecil pada kutipan Gold 2 desimal'],
              ['`0,10` (digit ke-1 di belakang koma)', '**1 Pip**', '`1 Pip = 10 Point`'],
              ['`$1,00` (digit satuan dolar)', '**10 Pips**', '`$1,00 = 10 Pips = 100 Point`'],
              ['`$10,00` (digit puluhan dolar)', '**100 Pips**', '`$10,00 = 100 Pips = 1.000 Point` (*target scalping Gold*)']
            ]
          }
        },
        {
          number: '2.2',
          heading: 'Rumus Cepat Mengukur Jarak Pips di Gold (`Selisih $ × 10`)',
          paragraphs: [
            'Untuk mengonversi pergerakan harga emas menjadi satuan Pips secara instan di *Crosshair* MT5, cukup cari selisih harga dalam dolar lalu **kalikan 10**: **`Jarak Pips = Selisih Harga ($) × 10`**.'
          ],
          exampleBox: {
            title: '3 Latihan Hitung Jarak Pips XAU/USD',
            rows: [
              {
                label: 'Kasus 1 (`2.650,00` → `2.650,10`)',
                detail: 'Selisih `$0,10` → `$0,10 × 10` = **1 Pip** (`10 Point`).'
              },
              {
                label: 'Kasus 2 (`2.650,00` → `2.653,50`)',
                detail: 'Selisih `$3,50` → `$3,50 × 10` = **35 Pips** (`350 Point`).'
              },
              {
                label: 'Kasus 3 (`2.640,00` → `2.650,00`)',
                detail: 'Selisih `$10,00` → `$10,00 × 10` = **100 Pips** (`1.000 Point`).'
              }
            ]
          }
        },
        {
          number: '2.3',
          heading: 'Mekanisme Dua Harga Pasar: Bid vs Ask',
          paragraphs: [
            'Di jendela *Quotes* MT5, setiap instrumen selalu memunculkan **dua harga berjalan secara bersamaan**: **Bid** dan **Ask** (misalnya **Bid `2.650,00`** dan **Ask `2.650,30`**).',
            'Aturan eksekusinya bersifat mutlak: harga **Ask** (lebih tinggi) adalah harga beli — dipakai saat membuka **BUY** dan saat menutup **SELL**. Sebaliknya, harga **Bid** (lebih rendah) adalah harga jual — dipakai saat membuka **SELL** dan saat menutup **BUY**.'
          ],
          table: {
            caption: 'Aturan Eksekusi Bid vs Ask saat Buka & Tutup Posisi',
            headers: ['Arah Order', 'Harga Saat BUKA Posisi', 'Harga Saat TUTUP (Manual / SL / TP)'],
            rows: [
              ['**BUY**', 'Dieksekusi di harga **Ask** (garis atas, mis. `2.650,30`)', 'Ditutup di harga **Bid** (garis chart standar)'],
              ['**SELL**', 'Dieksekusi di harga **Bid** (garis bawah, mis. `2.650,00`)', 'Ditutup di harga **Ask** (`Bid + Spread`)']
            ]
          }
        },
        {
          number: '2.4',
          heading: 'Fisika Spread pada BUY vs SELL (Kenapa SL & TP SELL Terkena Efek Ask)',
          paragraphs: [
            'Selisih antara **Ask (`2.650,30`)** dan **Bid (`2.650,00`)** sebesar **`$0,30` (3,0 Pips / 30 Point)** adalah **Spread** — biaya masuk transaksi yang langsung dibebankan pada detik pertama order terbuka.',
            'Karena grafik candlestick MT5 hanya menggambar garis **Bid**, pemahaman terhadap pasangan Bid–Ask menjelaskan dua kejadian teknis paling sering membingungkan pemula:'
          ],
          exampleBox: {
            title: '2 Efek Langsung Spread Bid/Ask di Chart Gold',
            rows: [
              {
                label: '1. Order baru buka langsung merah (`Floating Minus`)',
                detail: 'Saat klik BUY di Ask `2.650,30`, nilai tutup instanmu adalah Bid `2.650,00`. Artinya posisi langsung menanggung spread `-3 Pips (-$0,30)`. Harga harus naik melebihi `$0,30` dulu baru menyentuh `$0` (*Breakeven*).'
              },
              {
                label: '2. SL & TP Posisi SELL dieksekusi oleh garis Ask (bukan Bid)',
                detail: 'Misalkan spread Gold `3,4 pips` (`$0,34`). Bila kamu menaruh **SL SELL** pas di `2.652,00`, maka saat puncak wick Bid baru naik menyentuh `2.651,66`, garis **Ask sudah menyentuh `2.652,00`** (`2.651,66 + 0,34`) sehingga SL langsung jebol duluan. Sebaliknya pada **TP SELL** di `2.640,00`, bila Bid menyentuh `2.640,10` lalu memantul, Ask baru `2.640,44` sehingga TP gagal tertutup (*ghost missed TP*).'
              }
            ]
          }
        },
        {
          number: '2.5',
          heading: 'Biaya Transaksi Lain: Swap, Komisi Raw/ECN & Slippage',
          paragraphs: [
            'Selain Spread, ada tiga komponen biaya dan kondisi eksekusi di broker yang memengaruhi hasil bersih tradingmu:',
            '1. **Swap (Biaya Menginap Harian):** Jika posisi ditahan melewati pergantian hari pasar (**Rollover**, sekitar `05:00 WITA` EDT / `06:00 WITA` EST), broker mengenakan biaya bunga harian bernama **Swap**. Pada malam **Rabu ke Kamis**, berlaku **Triple Swap** (`3×` biaya harian sekaligus untuk menggantikan hari Sabtu–Minggu).',
            '2. **Komisi pada Akun Raw / ECN:** Akun Standard membebankan biaya penuh di Spread (`±2,5–3,5 pips`), sedangkan **Akun Raw / ECN** memberi Spread sangat tipis (`±0,5–1,5 pips`) ditambah **Komisi tetap** (umumnya `$6–$7` per `1.00 lot` buka-tutup, atau sekitar `$0,06–$0,07` pada `0.01 lot`).',
            '3. **Slippage:** Saat terjadi rilis data ekonomi besar (CPI, NFP, FOMC) atau pembukaan pasar Senin pagi, harga melompat cepat sehingga order Stop / SL terisi di harga yang sedikit bergeser akibat kekosongan **Liquidity** sesaat.'
          ],
          table: {
            caption: 'Perbandingan Biaya Efektif: Akun Standard/Cent vs Akun Raw/ECN',
            headers: ['Komponen Biaya', 'Akun Standard / Cent', 'Akun Raw / ECN', 'Dampak untuk Scalper XAU/USD'],
            rows: [
              ['Spread Normal', '`±2,5 – 3,5 Pips`', '`±0,5 – 1,5 Pips`', 'Raw lebih presisi untuk eksekusi Limit Order & SL ketat'],
              ['Komisi per Lot', '`$0` (masuk ke spread)', '`±$6 – $7 / 1.00 lot`', 'Total biaya efektif (Spread + Komisi) hampir setara'],
              ['Swap Harian', 'Berlaku lewat Rollover', 'Berlaku lewat Rollover', 'Tutup sebelum Rollover agar bebas Swap (atau pakai akun *Swap-Free*)'],
              ['Slippage', 'Tinggi saat News & Rollover', 'Tinggi saat News & Rollover', 'Hindari entry saat rilis berita & jam rollover subuh']
            ]
          }
        },
        {
          number: '2.6',
          heading: 'Pengaturan Wajib `Show Ask Line` & Buffer Spread pada Order SELL',
          paragraphs: [
            'Untuk mencegah SL tersentuh Ask dan TP meleset pada XAU/USD, terapkan dua kebiasaan teknis sejak hari pertama: nyalakan garis Ask di MT5 dan sisipkan **buffer spread (`$0,40–$0,60`)** setiap menempatkan level SELL maupun Buy Limit.'
          ],
          callout: {
            tone: 'tip',
            title: 'Checklist Teknis Bid/Ask MT5 Sebelum Entry',
            body: 'Buka **Settings / Chart Properties MT5 → centang `Show Ask Line`** agar garis Bid (bawah) dan Ask (atas) tampil bersamaan. Saat pasang **SL SELL**, naikkan minimal **`+$0,40 – $0,60`** di atas puncak wick. Saat pasang **TP SELL** di batas bawah target, naikkan **`+$0,40 – $0,50`** di atas target agar garis Ask benar-benar menyentuhnya.'
          }
        }
      ],
      keyTakeaways: [
        'Pada **Gold (`XAU/USD`)**: `0,01 = 1 Point`, `0,10 = 1 Pip (10 Point)`, `$1,00 = 10 Pips`, dan rumus cepatnya **`Selisih Harga ($) × 10 = Pips`**.',
        '**BUY** dibuka di **Ask** dan ditutup di **Bid**; **SELL** dibuka di **Bid** dan ditutup (SL maupun TP) di **Ask**.',
        'Karena grafik standar menampilkan **Bid**, wajib beri **buffer spread** di atas SL SELL (`+$0,40–$0,60`) maupun di atas TP SELL (`+$0,40–$0,50`), serta aktifkan **`Show Ask Line`** di MT5.',
        'Perhatikan komponen biaya lain: **Swap** (`Triple Swap` Rabu malam), **Komisi** di Akun Raw/ECN, dan **Slippage** saat rilis berita besar atau jam Rollover.'
      ],
      bridgeNext: 'Setelah mampu menghitung jarak pergerakan harga dalam Pips serta memahami biaya Spread Bid/Ask, langkah berikutnya adalah menerjemahkan jarak Stop Loss tersebut menjadi ukuran volume transaksi yang aman di **Bab 03: Lot, Leverage, Margin, Balance vs Equity & Rumus Risiko 1%**.',
      conceptBlocks: [
        {
          heading: 'Pips, Point, Bid, Ask, Spread & Biaya Transaksi Gold',
          paragraphs: [
            'Pada Gold (XAU/USD): 0,01 = 1 Point, 0,10 = 1 Pip, dan $1,00 = 10 Pips. Selisih harga dalam dolar dikali 10 langsung menghasilkan jarak Pips.',
            'BUY dibuka di Ask dan ditutup di Bid; SELL dibuka di Bid dan ditutup (SL maupun TP) di Ask. Selisih Ask − Bid adalah Spread yang wajib diberi buffer pada order SELL.'
          ]
        }
      ],
      mappingSteps: [
        'Aktifkan fitur Show Ask Line pada Chart Settings MT5 agar dua garis harga (Bid & Ask) tampil bersama.',
        'Ukur jarak SL atau TP menggunakan Crosshair lalu konversikan selisih dolar × 10 ke dalam Pips.',
        'Selalu tambahkan buffer spread +$0,40–$0,60 di atas batas invalidasi saat memasang SL SELL, dan +$0,40–$0,50 di atas target dasar untuk TP SELL.'
      ],
      decisionTree: [
        {
          condition: 'Memasang SL posisi SELL menempel persis di puncak wick tertinggi tanpa buffer.',
          action: 'Naikkan SL minimal +$0,40 hingga +$0,60 di atas puncak wick agar pelebaran harga Ask tidak memicu SL sebelum struktur ditembus Bid.'
        },
        {
          condition: 'Spread Gold melebar tajam dari normal 3 pips menjadi 12–20 pips saat jam rollover atau rilis berita.',
          action: 'Tunda eksekusi baru hingga spread kembali normal agar biaya transaksi tidak memangkas rasio R:R.'
        }
      ],
      validRules: [
        'Aktifkan garis Ask di MT5 agar lebar spread terlihat real-time di grafik.',
        'Berikan buffer spread pada SL SELL dan TP SELL untuk mengompensasi eksekusi harga Ask.'
      ],
      invalidRules: [
        'Memasang SL SELL pas tepat pada puncak wick Bid tanpa menghitung selisih Ask.',
        'Membuka transaksi baru saat spread melebar ekstrem pada jam rollover atau menit rilis berita.'
      ],
      xauScenario: {
        context: 'Bid XAU/USD = 2.650,00 dan Ask = 2.650,34 (spread 3,4 pips / $0,34). Invalidasi atas di 2.652,00 dan target dasar bawah di 2.640,00.',
        steps: [
          'Untuk SELL di 2.650,00, SL tidak ditaruh di 2.652,00 melainkan dinaikkan +$0,50 menjadi 2.652,50.',
          'TP tidak ditaruh di 2.640,00 melainkan dinaikkan +$0,45 menjadi 2.640,45 agar saat Bid menyentuh area 2.640,10, harga Ask (2.640,44) menutup profit penuh.'
        ]
      },
      failedCase: {
        title: 'SL Sell Tersentuh Prematur & TP Sell Gagal Tertutup Akibat Ask',
        context: 'Trader menaruh SL Sell persis di 2.652,00 dan TP Sell di 2.640,00 pada spread $0,34.',
        whyFailed: 'SL tersentuh saat Bid baru mencapai 2.651,66 (Ask = 2.652,00), atau saat turun Bid memantul di 2.640,10 sehingga Ask hanya menyentuh 2.640,44 dan gagal menutup TP.'
      },
      goldenRules: [
        'Selisih $1,00 pada Gold = 10 Pips = 100 Point.',
        'Posisi SELL dieksekusi keluar oleh harga Ask — selalu sisipkan buffer spread pada SL dan TP SELL.'
      ],
      practiceCta: {
        label: 'Amati Pergerakan Bid/Ask Live di Cockpit Mapping',
        description: 'Perhatikan perubahan angka harga Gold secara langsung sebelum melatih perhitungan Lot dan risiko di Bab 03.',
        href: '../mapping/index.html'
      },
      quiz: [
        {
          question: 'Harga `XAU/USD` bergerak dari `2.650,00` menuju `2.654,50`. Berapakah jarak pergerakan tersebut dalam satuan **Pips** dan **Point**?',
          options: [
            '`4,5 Pips` (45 Point)',
            '**`45 Pips` (`450 Point`)** — karena `$4,50 × 10 = 45 Pips`',
            '`450 Pips` (`4.500 Point`)',
            '`0,45 Pips` (`4,5 Point`)'
          ],
          answerIndex: 1,
          explanation: 'Setiap $1,00 pada Gold setara 10 Pips (100 Point). Jadi $4,50 × 10 = 45 Pips = 450 Point.'
        },
        {
          question: 'Kutipan MT5 menunjukkan `Bid = 2.650,00` dan `Ask = 2.650,34`. Jika kamu klik **BUY**, di harga mana order masuk dan berapa besar spread-nya?',
          options: [
            'Masuk di `2.650,00` dengan spread `34 Pips`',
            '**Masuk di `2.650,34` (`Ask`)** dengan **spread `3,4 Pips` (`$0,34`)**',
            'Masuk di `2.650,17` tanpa spread',
            'Masuk di `2.650,00` dengan spread `$0`'
          ],
          answerIndex: 1,
          explanation: 'Order BUY dieksekusi pada harga Ask (2.650,34). Selisih Ask - Bid sebesar $0,34 = 3,4 Pips.'
        },
        {
          question: 'Kamu memiliki posisi **SELL** dengan **SL di `2.652,00`**. Jika spread sedang **`$0,34` (`3,4 Pips`)**, pada harga **Bid** berapa SL tersebut langsung aktif tertutup?',
          options: [
            'Saat Bid menembus `2.652,34`',
            'Saat Bid mencapai `2.652,00` persis',
            '**Saat Bid menyentuh `2.651,66`** karena pada saat itu harga **Ask (`2.651,66 + 0,34`) sudah mencapai `2.652,00`**',
            'SL posisi SELL tidak terpengaruh oleh garis Ask'
          ],
          answerIndex: 2,
          explanation: 'Posisi SELL ditutup memakai harga Ask, sehingga Ask mencapai 2.652,00 lebih dulu ketika Bid baru di 2.651,66.'
        },
        {
          question: 'Mengapa disarankan menaikkan garis **Take Profit SELL** sekitar `+$0,40–$0,50` di atas dasar target teknikal (misal pasang TP di `2.640,45` saat target di `2.640,00`)?',
          options: [
            'Karena broker melarang angka `.00`',
            'Karena TP SELL dieksekusi oleh harga **Ask (`Bid + Spread`)**; tanpa buffer ke atas, harga Bid bisa menyentuh `2.640,10` lalu memantul tanpa sempat menjemput Ask',
            'Supaya jarak profit berkurang tanpa alasan',
            'Karena MT5 menutup BUY dan SELL di harga yang sama'
          ],
          answerIndex: 1,
          explanation: 'Memberi buffer spread pada TP SELL memastikan harga Ask ikut menyentuh garis TP meskipun Bid berhenti sedikit di atas dasar target.'
        },
        {
          question: 'Kapan beban biaya **Triple Swap** (`3×` biaya inap harian) umumnya dikenakan bila posisi dibiarkan terbuka melewati jam Rollover?',
          options: [
            'Setiap Senin pagi jam `08:00 WITA`',
            '**Malam Rabu ke Kamis** saat melewati jam Rollover (`17:00 NY`) untuk menghitung periode libur akhir pekan',
            'Setiap Jumat pukul `12:00 WITA`',
            'Hanya terjadi jika memakai Akun Demo'
          ],
          answerIndex: 1,
          explanation: 'Secara standar kliring pasar spot, malam Rabu ke Kamis menghitung penyelesaian T+2 melewati Sabtu–Minggu sehingga Swap dikenakan 3× lipat.'
        }
      ]
    },

    // ═══════════════════════════════════════════════════════════════════════
    // BAB 03 — LOT, LEVERAGE, MARGIN, BALANCE VS EQUITY & RUMUS RISIKO 1%
    // ═══════════════════════════════════════════════════════════════════════
    {
      id: 'lot-leverage-margin-equity',
      number: 3,
      code: '03',
      levelId: 0,
      bookFormat: true,
      title: 'Lot, Leverage, Margin, Balance vs Equity & Rumus Risiko 1%',
      subtitle: 'Menentukan nilai uang per Pip lewat ukuran Lot, mekanisme Leverage dan Margin, membaca kesehatan Equity di MT5, serta rumus Position Sizing risiko 0,5%–1%.',
      readMinutes: 13,
      diagramId: 'zero-lot-margin-meter',
      diagramAfterSection: 2,
      interactiveLabAfterSection: 3,
      summary: 'Kuasai satuan kontrak Lot XAU/USD (Standard vs Cent), cara kerja Leverage & Margin, perbedaan Balance, Equity, dan Free Margin, mekanisme Margin Call & Stop Out, serta rumus Position Sizing agar risiko terkunci 0,5%–1% modal.',
      bookSections: [
        {
          number: '3.1',
          heading: 'Satuan Ukuran Kontrak Lot dan Nilai Dolar per Pip di Gold',
          paragraphs: [
            'Jika **Pips** mengukur jarak harga yang ditempuh grafik, maka **Lot** adalah satuan volume transaksi yang menentukan **berapa nilai dolar dari setiap pergerakan Pip tersebut**.',
            'Pada kontrak **Akun Standard Gold (`XAU/USD`)**, **1.00 Standard Lot = 100 troy ounce emas**. Artinya, setiap perubahan harga emas sebesar `$1,00` (10 Pips) pada `1.00 Lot` bernilai `100 × $1 = $100,00`. Ukuran ini bisa dipecah hingga kelipatan minimum **0.01 Lot (*Micro Lot*)**:'
          ],
          table: {
            caption: 'Nilai Uang per Pergerakan Harga Gold (Akun Standard vs Akun Cent)',
            headers: ['Ukuran Lot', 'Nilai Kontrak Emas', 'Gerak 1 Pip ($0,10)', 'Gerak $1,00 (10 Pips)', 'Gerak $5,00 (50 Pips)'],
            rows: [
              ['**1.00 Lot** (Standard)', '100 oz', '$10,00', '$100,00', '$500,00'],
              ['**0.10 Lot** (Standard)', '10 oz', '$1,00', '$10,00', '$50,00'],
              ['**0.01 Lot** (Standard)', '1 oz', '$0,10', '$1,00', '$5,00'],
              ['**0.01 Lot** (Cent / USC)', '0,01 oz', '0,1 USC (`$0,001`)', '1 USC (`$0,01`)', '5 USC (`$0,05`)']
            ]
          }
        },
        {
          number: '3.2',
          heading: 'Mekanisme Leverage dan Margin (Daya Ungkit vs Jaminan)',
          paragraphs: [
            'Pada harga emas `$2.650`, nilai kontrak riil `0.01 Standard Lot` (1 troy ounce) adalah `$2.650`. Namun berkat fasilitas **Leverage** dari broker, kamu tetap bisa membuka posisi tersebut walau saldo akun hanya `$100`.',
            'Dengan Leverage, broker hanya menahan sebagian kecil dana sebagai **jaminan sementara (Margin)**: **`Margin = Nilai Kontrak ÷ Leverage`**. Dengan Leverage **1:500**, Margin untuk `0.01 lot` Gold hanya **`$2.650 ÷ 500 = $5,30`**, dan uang `$5,30` itu otomatis kembali bebas begitu posisi ditutup.',
            'Aturan teknis yang wajib diingat: **Leverage hanya mengecilkan jaminan Margin, TIDAK mengecilkan nilai untung/rugi per Pip**. Baik memakai Leverage `1:100` maupun `1:2000`, membuka `0.01 Standard Lot` tetap untung atau rugi persis **$5,00** saat harga bergerak `$5,00`.'
          ]
        },
        {
          number: '3.3',
          heading: 'Balance, Floating P/L, Equity, Free Margin & Margin Level',
          paragraphs: [
            'Di tab **Trade** MetaTrader 5 terdapat lima angka real-time yang menunjukkan kekuatan akunmu. Misalkan saldomu `$1.000`, sedang membuka `0.02 lot` Gold dengan Margin terpakai `$10,60`, dan posisi sedang *floating* rugi `-$30,00`:'
          ],
          exampleBox: {
            title: 'Pembacaan Real-Time Tab Trade MT5 (Posisi Aktif 0.02 Lot)',
            rows: [
              {
                label: 'Balance = $1.000,00',
                detail: 'Total saldo murni dari semua posisi yang **sudah ditutup**. Tidak berubah saat posisi masih terbuka.'
              },
              {
                label: 'Floating P/L = -$30,00',
                detail: 'Profit atau rugi sementara dari order yang masih berjalan sebelum tombol Close / SL / TP tersentuh.'
              },
              {
                label: 'Equity = $970,00',
                detail: 'Nilai bersih akun yang sesungguhnya detik ini (`Balance + Floating P/L` = `$1.000 − $30`).'
              },
              {
                label: 'Free Margin = $959,40 & Margin Level = 9.150%',
                detail: '`Free Margin = Equity − Margin` (`$970 − $10,60 = $959,40`). **`Margin Level = (Equity ÷ Margin) × 100%`** adalah indikator utama kesehatan akun terhadap ancaman Stop Out.'
              }
            ]
          }
        },
        {
          number: '3.4',
          heading: 'Mekanisme Margin Call, Stop Out & Bahaya Over-Lot',
          paragraphs: [
            'Jika trader membuka ukuran Lot kelewat besar tanpa Stop Loss lalu harga berbalik tajam, **Equity** menyusut cepat mendekati **Margin** yang ditahan. Saat **Margin Level** jatuh ke level peringatan broker (lazimnya `80%–100%`), MT5 memberi sinyal merah (**Margin Call** — kamu tidak bisa lagi membuka order baru).',
            'Bila penurunan berlanjut menyentuh batas bawah (**Stop Out Level**, umumnya `20%–50%`), sistem broker akan **menutup paksa seluruh posisi aktif dalam kondisi rugi** untuk mencegah saldo berhutang minus.'
          ],
          callout: {
            tone: 'warn',
            title: 'Jangan Pernah Trading Tanpa Stop Loss Meski Leverage Tinggi',
            body: 'Leverage besar seperti `1:1000` atau `1:2000` justru menjadi jebakan bila digunakan untuk menumpuk Lot besar tanpa **Stop Loss**. Sekali Gold melompat `$15` saat rilis berita USD, seluruh modal bisa habis terkena **Stop Out** dalam beberapa menit.'
          }
        },
        {
          number: '3.5',
          heading: 'Rumus Position Sizing: Mengunci Risiko 0,5% – 1% per Transaksi',
          paragraphs: [
            'Ukuran Lot tidak pernah ditebak berdasarkan keinginan cepat kaya. Trader profesional membalik urutannya: tentukan **batas rugi maksimal (`0,5%–1%` dari Equity)**, ukur **jarak Stop Loss di chart**, lalu hitung ukuran Lot dengan rumus baku:',
            '**`Lot = Risiko ($) ÷ (Jarak SL dalam $ × 100)`** *(selalu bulatkan ke bawah agar tidak melampaui batas risiko!)*',
            'Pelajari simulasi perhitungan tiga skala modal berikut, lalu uji langsung di **Kalkulator Lot Interaktif** tepat di bawah kotak contoh:'
          ],
          exampleBox: {
            title: '3 Simulasi Position Sizing XAU/USD (Risiko 1% Modal)',
            rows: [
              {
                label: 'Modal `$1.000` (Akun Standard · Risiko 1% = `$10`)',
                detail: 'Jarak SL struktural = **`$5,00`** (50 Pips). Hitung: `$10 ÷ (5 × 100) =` **0.02 Lot**. Uji balik: `0.02 × $5 × 100 = $10` (`1,0%`).'
              },
              {
                label: 'Modal `$500` (Akun Standard · Risiko 1% = `$5`)',
                detail: 'Jarak SL struktural = **`$5,00`** (50 Pips). Hitung: `$5 ÷ (5 × 100) =` **0.01 Lot**. Uji balik: `0.01 × $5 × 100 = $5` (`1,0%`).'
              },
              {
                label: 'Modal `$50` (Mengapa Harus Akun Cent?)',
                detail: 'Risiko 1% = `$0,50`. Jika memaksa `0.01 lot` di Akun Standard dengan SL `$5`, risikonya `$5` (**10% modal dalam 1 klik!**). Di **Akun Cent (`$50 = 5.000 USC`)**, `1% = 50 USC` → pakai **0.10 Cent Lot** (`0.10 × $5 × 100 = 50 USC = $0,50`, presisi `1%`).'
              }
            ]
          },
          paragraphsAfter: [
            'Gunakan kalkulator interaktif di bawah ini untuk menguji berbagai kombinasi modal, persentase risiko, dan jarak Stop Loss Gold:'
          ]
        },
        {
          number: '3.6',
          heading: 'Dynamic Lot Scaling: Menyesuaikan Lot Saat Jarak SL Berubah',
          paragraphs: [
            'Jarak Stop Loss struktural Gold tidak selalu `$5,00`. Pada sesi London yang lebih tenang, jarak SL bisa hanya `$3,00`, sedangkan pada sesi New York yang lebih aktif jarak SL bisa `$6,50` atau `$8,00`.',
            'Aturannya mutlak: **jarak Stop Loss mengikuti struktur chart; ukuran Lot yang menyesuaikan**. Pada modal `$1.000` dengan batas rugi `$10` (`1%`): jika jarak SL `$3,00`, gunakan `0.03 lot` (`-$9`); jika jarak SL `$8,00`, turunkan ke `0.01 lot` (`-$8`). Dengan begitu, kerugian satu Stop Loss tidak pernah membengkak di atas rencana.'
          ]
        }
      ],
      keyTakeaways: [
        'Pada Akun Standard XAU/USD: `0.01 lot = $1` per gerak `$1`, `0.10 lot = $10` per gerak `$1`, dan `1.00 lot = $100` per gerak `$1`.',
        '**Leverage** hanya mengecilkan jaminan **Margin**, tidak mengecilkan nilai untung/rugi per Pip.',
        'Pantau **Equity** (`Balance + Floating P/L`) dan **Margin Level** untuk mencegah **Margin Call** dan **Stop Out**.',
        'Rumus baku **Position Sizing**: **`Lot = Risiko ($) ÷ (Jarak SL dalam $ × 100)`** — bulatkan ke bawah dan wajib turun ke **Akun Cent** jika angka di bawah `0.01` Standard.'
      ],
      bridgeNext: 'Setelah mampu menghitung ukuran Lot yang mengunci risiko maksimal 1%, saatnya mempraktikkan cara memasangnya langsung di platform transaksi pada **Bab 04: Panduan Praktis MetaTrader 5 (MT5) & 5 Jenis Order (Market, Limit, Stop)**.',
      conceptBlocks: [
        {
          heading: 'Lot, Leverage, Margin & Rumus Position Sizing 1% XAU/USD',
          paragraphs: [
            'Di Akun Standard XAU/USD, 1.00 lot = 100 oz ($100 per gerak $1), 0.10 lot = $10 per gerak $1, dan 0.01 lot = $1 per gerak $1.',
            'Rumus Position Sizing: Lot = Risiko ($) ÷ (Jarak SL $ × 100), dibulatkan ke bawah. Jika hasil di bawah 0.01 Standard Lot, gunakan Akun Cent (USC) agar risiko 0,5%–1% tetap terjaga.'
          ]
        }
      ],
      mappingSteps: [
        'Tentukan batas risiko maksimal per transaksi (0,5%–1% dari Equity).',
        'Ukur jarak Stop Loss dalam dolar ($) menggunakan Crosshair dari titik entry ke level invalidasi.',
        'Masukkan ke rumus Risiko ($) ÷ (Jarak SL $ × 100) dan bulatkan ke bawah; gunakan Akun Cent jika modal menghasilkan < 0.01 Standard Lot.'
      ],
      decisionTree: [
        {
          condition: 'Perhitungan rumus menghasilkan 0.004 Standard Lot (di bawah minimum 0.01 lot).',
          action: 'Jangan membulatkan naik ke 0.01 Standard karena risiko melonjak 2,5×. Pakai Akun Cent (USC) supaya risiko tetap ≤ 1%.'
        },
        {
          condition: 'Jarak SL setup M15 melebar menjadi $8,00 (lebih lebar daripada $4,00 biasa).',
          action: 'Turunkan ukuran Lot menjadi setengahnya via rumus sehingga nominal risiko dolar tetap sama.'
        }
      ],
      validRules: [
        'Ukuran Lot wajib selalu dihitung mundur dari batas risiko 0,5%–1% dan jarak Stop Loss aktual.',
        'Selalu bulatkan ukuran Lot ke bawah dan periksa Equity saat posisi terbuka.'
      ],
      invalidRules: [
        'Memakai ukuran Lot tetap (misal selalu 0.05 lot) meskipun jarak Stop Loss berubah dari $3 menjadi $10.',
        'Memilih Leverage 1:2000 dengan anggapan kerugian per pip menjadi lebih kecil.'
      ],
      xauScenario: {
        context: 'Modal Akun Standard $1.000, batas risiko 1% ($10), dan jarak Stop Loss di chart XAU/USD = $4,50 (45 pips).',
        steps: [
          'Hitung batas risiko: 1% × $1.000 = $10,00.',
          'Hitung Lot: $10 ÷ ($4,50 × 100) = $10 ÷ 450 = 0.022 → dibulatkan ke bawah menjadi 0.02 Lot.',
          'Verifikasi risiko aktual: 0.02 × $4,50 × 100 = -$9,00 (0,90% — aman di bawah batas 1%).'
        ]
      },
      failedCase: {
        title: 'Over-Lot di Modal $100 Hingga Terkena Stop Out',
        context: 'Trader bermodal $100 di Akun Standard membuka 0.05 lot tanpa Stop Loss dengan Leverage 1:1000.',
        whyFailed: 'Pada 0.05 lot, penurunan $18 saja sudah menghabiskan -$90 sehingga Margin Level jatuh melewati batas Stop Out dan seluruh posisi tertutup paksa.'
      },
      goldenRules: [
        'Jarak SL ditentukan struktur grafik; ukuran Lot ditentukan rumus Position Sizing 1% — tidak boleh terbalik.',
        'Leverage besar tidak memperkecil risiko; hanya Stop Loss dan ukuran Lot yang mengendalikan risiko.'
      ],
      practiceCta: {
        label: 'Catat Aturan Risiko 1% di Jurnal Trading',
        description: 'Catat modal, ukuran lot, dan batas risiko harian sebelum mengeksekusi transaksi.',
        href: '../journal/index.html'
      },
      quiz: [
        {
          question: 'Pada Akun Standard `XAU/USD`, kamu membuka `0.01 lot` BUY dan harga naik `$6,00` (`60 Pips`). Berapa keuntungan kotor posisi tersebut?',
          options: [
            '`$0,60`',
            '**`$6,00`** (`0.01 lot = $1 per gerak $1 Gold`)',
            '`$60,00`',
            '`$600,00`'
          ],
          answerIndex: 1,
          explanation: 'Di Akun Standard XAU/USD, 0.01 lot setara 1 troy ounce ($1 per perubahan $1). Pergerakan $6,00 = $6,00.'
        },
        {
          question: 'Modal Akun Standard = **`$1.000`**, batas risiko = **`1%` (`$10`)**, dan jarak Stop Loss = **`$4,50` (`45 Pips`)**. Berapa ukuran Lot yang benar setelah pembulatan aman?',
          options: [
            '`0.22 lot`',
            '**`0.02 lot`** (`$10 ÷ [$4,50 × 100] = 0.022`, dibulatkan ke bawah agar risiko `$9,00 ≤ $10`)',
            '`0.03 lot` (risiko menjadi `$13,50`)',
            '`0.10 lot`'
          ],
          answerIndex: 1,
          explanation: 'Membulatkan ke bawah (0.02 lot) menjaga risiko riil $9,00 tetap aman di bawah batas maksimal $10.'
        },
        {
          question: 'Balance akun tertulis `$1.000,00`, sementara ada posisi aktif sedang floating rugi `-$45,00` dengan Margin terpakai `$15,00`. Berapakah **Equity** dan **Free Margin** saat ini?',
          options: [
            'Equity `$1.000`, Free Margin `$985`',
            '**Equity `$955,00`** (`$1.000 − $45`) dan **Free Margin `$940,00`** (`$955 − $15`)',
            'Equity `$1.045`, Free Margin `$1.030`',
            'Equity `$45`, Free Margin `$15`'
          ],
          answerIndex: 1,
          explanation: 'Equity = Balance + Floating P/L ($955), dan Free Margin = Equity − Margin terpakai ($940).'
        },
        {
          question: 'Apa perbedaan nyata antara memilih **Leverage `1:2000`** dibanding **`1:200`** jika ukuran Lot yang dibuka sama-sama `0.01 Standard Lot`?',
          options: [
            'Leverage `1:2000` membuat rugi per Pip 10× lebih kecil',
            '**Leverage `1:2000` hanya mengecilkan dana Margin yang ditahan sebagai jaminan**, sedangkan nilai untung/rugi per Pip (`$1 per $1 Gold`) tetap persis sama',
            'Leverage `1:2000` mencegah terjadinya Margin Call walau tanpa SL',
            'Leverage `1:200` otomatis menggandakan Spread'
          ],
          answerIndex: 1,
          explanation: 'Nilai untung dan rugi per Pip ditentukan sepenuhnya oleh Lot, bukan rasio Leverage.'
        },
        {
          question: 'Ketika jarak Stop Loss struktural pada satu setup melebar dari `$4,00` menjadi **`$8,00`**, apa penyesuaian wajib sesuai aturan *Dynamic Lot Scaling*?',
          options: [
            'Memotong SL tetap ke `$4,00` agar Lot bisa tetap sama',
            '**Menurunkan ukuran Lot menjadi setengahnya** lewat rumus Position Sizing sehingga total risiko dolar tetap terkunci `1%`',
            'Menambah Lot menjadi 2× lipat',
            'Menghapus Stop Loss'
          ],
          answerIndex: 1,
          explanation: 'Jarak SL mengikuti struktur market, sedangkan ukuran Lot disesuaikan agar nominal risiko tidak membengkak.'
        }
      ]
    },

    // ═══════════════════════════════════════════════════════════════════════
    // BAB 04 — PANDUAN PRAKTIS MT5 & 5 JENIS ORDER
    // ═══════════════════════════════════════════════════════════════════════
    {
      id: 'panduan-mt5-lima-jenis-order',
      number: 4,
      code: '04',
      levelId: 0,
      bookFormat: true,
      title: 'Panduan Teknis MetaTrader 5 (MT5) & 5 Jenis Order (Market, Limit, Stop)',
      subtitle: 'Operasional 4 layar utama MT5, perbedaan mekanis Market Execution vs 4 Pending Order (Buy/Sell Limit & Stop), fungsi server Stop Loss, penyebab error eksekusi, serta setup Clean Chart XAU/USD.',
      readMinutes: 13,
      diagramId: 'zero-mt5-order-types',
      diagramAfterSection: 1,
      summary: 'Kuasai 4 tab MT5 (Quotes, Chart, Trade, History), 5 jenis order (Market Execution, Buy Limit, Sell Limit, Buy Stop, Sell Stop), proteksi server-side SL/TP, cara mengatasi tombol Place abu-abu & Freeze Level, serta setup Clean Chart XAUUSD + 4 alat gambar inti.',
      bookSections: [
        {
          number: '4.1',
          heading: 'Empat Menu Utama pada MetaTrader 5 (MT5)',
          paragraphs: [
            '**MetaTrader 5 (MT5)** adalah terminal eksekusi standar untuk membaca grafik harga dan mengirim pesanan langsung ke server broker. Baik di aplikasi HP maupun desktop, seluruh alur kerjamu bertumpu pada empat tab utama:',
            '1. **Quotes (Daftar Harga):** Menampilkan pasangan instrumen seperti `XAUUSD` beserta harga **Bid** dan **Ask** serta selisih **Spread** *real-time*.',
            '2. **Chart (Grafik Harga):** Kanvas membaca candlestick, berpindah Timeframe (`M5`, `M15`, `H1`, `H4`, `D1`), dan menggambar level kunci.',
            '3. **Trade (Posisi Berjalan):** Memantau **Balance, Equity, Free Margin**, posisi terbuka (*Floating P/L*), serta daftar *Pending Order* yang belum tersentuh.',
            '4. **History (Riwayat Transaksi):** Rekap permanen transaksi yang sudah tutup (*Closed*) untuk audit Jurnal Trading dan evaluasi statistik.'
          ]
        },
        {
          number: '4.2',
          heading: '5 Jenis Order di MT5: Market Execution vs Pending Order',
          paragraphs: [
            'Di jendela *New Order*, order dibagi menjadi **Market Execution** (masuk detik itu juga di harga berjalan) dan **4 Pending Order** (pesanan antre otomatis di harga tertentu). Posisi harga antrean terhadap harga pasar saat ini menentukan jenis ordernya — misalkan harga `XAU/USD` sekarang di **`2.650,00`**:'
          ],
          table: {
            caption: 'Perbandingan 5 Jenis Order MT5 pada Gold (Harga Berjalan = 2.650,00)',
            headers: ['Jenis Order', 'Letak Harga Order', 'Kapan Terpicu & Tujuan Strateginya'],
            rows: [
              ['**Market Execution**', 'Tepat di harga sekarang (`2.650,00`)', 'Eksekusi instan saat konfirmasi struktur selesai: BUY di Ask atau SELL di Bid'],
              ['**Buy Limit**', 'Di **BAWAH** harga sekarang (mis. `2.642,00`)', 'Menunggu harga turun ke zona Support/Discount, lalu otomatis **BUY** mengharapkan pantulan naik'],
              ['**Sell Limit**', 'Di **ATAS** harga sekarang (mis. `2.658,00`)', 'Menunggu harga naik ke zona Resistance/Premium, lalu otomatis **SELL** mengharapkan penolakan turun'],
              ['**Buy Stop**', 'Di **ATAS** harga sekarang (mis. `2.655,00`)', 'Menunggu harga menembus naik ke atas level itu, lalu otomatis **BUY** mengikuti momentum breakout'],
              ['**Sell Stop**', 'Di **BAWAH** harga sekarang (mis. `2.645,00`)', 'Menunggu harga menembus turun ke bawah level itu, lalu otomatis **SELL** mengikuti momentum breakout']
            ]
          },
          paragraphsAfter: [
            'Prinsip eksekusinya sangat tegas: gunakan **Limit Order (`Buy Limit` / `Sell Limit`)** saat ingin masuk di harga lebih murah/mahal melalui *pullback*; gunakan **Stop Order (`Buy Stop` / `Sell Stop`)** hanya bila ingin mengejar kelanjutan breakout. Mayoritas setup presisi ICT memakai **Buy Limit**, **Sell Limit**, atau **Market Execution** saat retest.'
          ]
        },
        {
          number: '4.3',
          heading: 'Proteksi Server-Side: Fungsi Stop Loss (SL) dan Take Profit (TP)',
          paragraphs: [
            'Tepat di sebelah kotak pengisian Lot MT5 tersedia kolom **Stop Loss (SL)** dan **Take Profit (TP)**. Kedua angka ini disimpan langsung di **server broker** — bukan di HP-mu. Artinya, walaupun HP mati, baterai habis, atau sinyal terputus, broker tetap mengeksekusi SL dan TP secara otomatis saat harga menyentuhnya.',
            'Aturan arah pengisiannya bersifat mutlak: untuk posisi **BUY**, SL wajib di **bawah** entry dan TP di **atas** entry. Sebaliknya untuk posisi **SELL**, SL wajib di **atas** entry dan TP di **bawah** entry.'
          ],
          exampleBox: {
            title: 'Simulasi Pengisian Order Buy Limit Lengkap di MT5 (XAU/USD)',
            rows: [
              {
                label: 'Harga Pasar & Target Entry',
                detail: 'Harga sekarang `2.650,00`. Rencana menunggu *pullback* turun ke `2.642,00` → pilih **Buy Limit** harga **`2.642,00`**.'
              },
              {
                label: 'Volume Lot',
                detail: 'Modal `$1.000`, risiko `1%` (`$10`), jarak SL `$5,00` → isi volume **`0.02 Lot`**.'
              },
              {
                label: 'Stop Loss (`SL`) & Take Profit (`TP`)',
                detail: 'Isi **SL = `2.637,00`** (`-$5,00` di bawah `2.642,00` → rugi maks `$10`) dan **TP = `2.652,00`** (`+$10,00` di atas `2.642,00` → target `$20`, **`R:R = 1 : 2`**).'
              }
            ]
          }
        },
        {
          number: '4.4',
          heading: 'Troubleshooting Error Order MT5: Tombol Place Abu-Abu & Stop Level',
          paragraphs: [
            'Pemula sering panik ketika tombol **Place** berubah menjadi **abu-abu (tidak bisa diklik)** atau muncul pesan **`Invalid Stops` / `Off Quotes`**. Penyebab teknisnya hampir selalu salah satu dari tiga hal berikut:',
            '1. **Salah Pilih Limit vs Stop:** Memilih *Buy Limit* tetapi mengetik harga di atas harga pasar saat ini — MT5 otomatis memblokir tombol Place sampai jenis ordernya dibenarkan.',
            '2. **SL / TP Terbalik:** Mengisi angka TP di bawah entry untuk posisi BUY, atau mengisi SL di bawah entry untuk posisi SELL.',
            '3. **Menabrak `Stop Level / Freeze Level` Broker:** Beberapa akun Standard mensyaratkan jarak minimal antara harga pasar dan Pending Order/SL/TP (misalnya minimal `5–10 pips` / `$0,50–$1,00`). Jika SL terlalu menempel ke harga berjalan, geser sedikit menjauh hingga tombol Place kembali aktif.'
          ]
        },
        {
          number: '4.5',
          heading: 'Setup Clean Chart MT5 & 4 Alat Gambar Teknis Inti',
          paragraphs: [
            'Hindari memenuhi layar HP dengan belasan indikator warna-warni yang justru menutupi harga candlestick. Selesaikan empat pengaturan standar Clean Chart berikut sebelum mempelajari struktur pasar:',
            '1. **Tambahkan Simbol Emas Resmi Akunmu:** Di tab *Quotes*, ketuk **`+`** dan cari `XAUUSD` (atau kode spesifik broker seperti `XAUUSDc` untuk Cent, `XAUUSDm`, atau `GOLD`).',
            '2. **Nyalakan Garis Ask (`Show Ask Line`) & Hapus Indikator Bawaan:** Aktifkan garis Ask agar spread terlihat real-time, lalu bersihkan RSI, Moving Average, atau MACD bawaan agar layar fokus 100% ke struktur candlestick.',
            '3. **Gunakan Hanya 4 Alat Gambar Inti:** Buka menu *Objects* MT5 atau panel alat TradingView, lalu simpan keempat alat ini ke daftar favorit: **(a) `Crosshair`** (ukur jarak pips & dolar), **(b) `Horizontal Line`** (tandai level kunci), **(c) `Rectangle`** (tandai zona area tunggu), dan **(d) `Fibonacci Retracement`** (ukur rasio range di Bab 24).'
          ],
          callout: {
            tone: 'tip',
            title: 'Layar Bersih = Keputusan Cepat Tanpa Ragu',
            body: 'Empat alat standar (**Crosshair**, **Horizontal Line**, **Rectangle**, dan **Fibonacci Retracement**) sudah cukup mengcover seluruh kebutuhan analisis dari pemula hingga mahir tanpa perlu satu pun indikator tambahan.'
          }
        },
        {
          number: '4.6',
          heading: 'Prosedur Verifikasi 4 Titik Sebelum Menekan Tombol Eksekusi',
          paragraphs: [
            'Biasakan pemeriksaan 10 detik sebelum menekan Place/Buy/Sell agar terhindar dari kesalahan fatal salah ketik (*fat-finger error*):',
            '1. **Simbol Benar:** Pastikan jendela order menampilkan `XAUUSD` / `XAUUSDc`, bukan pair lain.',
            '2. **Angka Desimal Lot Tepat:** Cek dua kali agar `0.02` tidak tertulis `0.20` (`10×` lebih besar!).',
            '3. **Posisi SL & TP Terisi:** Pastikan kolom SL dan TP sudah diisi sebelum order dikirim.',
            '4. **Jenis Order Sesuai Rencana:** Pastikan apakah ingin eksekusi instan (*Market Execution*) atau menunggu *pullback* (**Limit Order**).'
          ]
        }
      ],
      keyTakeaways: [
        'Operasional MT5 bertumpu pada 4 menu utama: **Quotes**, **Chart**, **Trade**, dan **History**.',
        '**`Buy Limit`** di bawah harga & **`Sell Limit`** di atas harga (menunggu *pullback*); **`Buy Stop`** di atas harga & **`Sell Stop`** di bawah harga (mengejar *breakout*).',
        '**SL dan TP berjalan di server broker** (tetap melindungi akun meski HP mati), serta pastikan **tidak terbalik arah** atau melanggar **Stop Level**.',
        'Atur **Clean Chart (`XAUUSD` + `Show Ask Line`)** tanpa indikator bawaan, cukup gunakan **Crosshair**, **Horizontal Line**, **Rectangle**, dan **Fibonacci Retracement**.'
      ],
      bridgeNext: 'Setelah menguasai navigasi MT5 dan mekanisme 5 jenis order, kini kita siap membedah cara membaca candlestick dan hubungan matematis antar-Timeframe pada **Bab 05: Membaca Chart, Struktur Candlestick (OHLC, Body vs Wick) & Konsep Timeframe**.',
      conceptBlocks: [
        {
          heading: 'Operasional MT5, 5 Jenis Order & Troubleshooting Eksekusi',
          paragraphs: [
            'MT5 berjalan lewat 4 layar utama (Quotes, Chart, Trade, History) dan 5 tipe order: Market Execution, Buy Limit, Sell Limit, Buy Stop, serta Sell Stop.',
            'SL/TP tersimpan di server broker. Jika tombol Place abu-abu, periksa kesalahan pilih Limit vs Stop, SL/TP terbalik, atau batas Stop Level broker.'
          ]
        }
      ],
      mappingSteps: [
        'Buka tab Quotes MT5, tambahkan simbol XAUUSD/XAUUSDc, dan aktifkan Show Ask Line di Chart Settings.',
        'Siapkan 4 alat gambar inti di Favorit: Crosshair, Horizontal Line, Rectangle, dan Fibonacci Retracement.',
        'Latih di Akun Demo memasang 1 Buy Limit, 1 Sell Limit, lengkap dengan SL dan TP, lalu coba modifikasi atau hapus lewat tab Trade.'
      ],
      decisionTree: [
        {
          condition: 'Tombol Place berwarna abu-abu saat menyetel Pending Order di MT5.',
          action: 'Cek posisi harga terhadap harga berjalan (Buy Limit wajib di bawah, Sell Limit wajib di atas), cek SL/TP tidak terbalik, dan pastikan jarak minimal tidak melanggar Stop Level.'
        },
        {
          condition: 'Ingin entry BUY hanya jika harga turun menjemput zona lebih murah di bawah harga saat ini.',
          action: 'Pasang Buy Limit lengkap dengan SL di bawah entry dan TP di atas entry daripada mengeklik Market Execution terlalu cepat.'
        }
      ],
      validRules: [
        'Cek simbol, angka desimal Lot (`0.02` vs `0.20`), serta kolom SL dan TP sebelum menekan tombol eksekusi.',
        'Gunakan Clean Chart dengan Show Ask Line aktif tanpa indikator tambahan.'
      ],
      invalidRules: [
        'Membuka posisi tanpa mengisi Stop Loss atau membiarkan salah ketik desimal Lot.',
        'Memasang Buy Stop padahal sebenarnya ingin menunggu harga turun lebih dulu (Buy Limit).'
      ],
      xauScenario: {
        context: 'Harga XAU/USD berjalan di 2.650,00. Rencana menunggu pullback ke 2.642,00 dengan SL $5 dan TP $10.',
        steps: [
          'Buka New Order → pilih Buy Limit pada 2.642,00 (di bawah 2.650,00).',
          'Isi Volume 0.02 Lot, SL 2.637,00, dan TP 2.652,00 (R:R 1:2).',
          'Verifikasi 4 titik (simbol, desimal Lot, SL/TP, tipe Limit) lalu tekan Place.'
        ]
      },
      failedCase: {
        title: 'Fat-Finger Lot 0.20 Alih-Alih 0.02 & Tanpa SL',
        context: 'Trader terburu-buru mengetik 0.20 lot menggantikan 0.02 lot tanpa mengisi kolom Stop Loss.',
        whyFailed: 'Risiko melonjak 10× lipat di luar rencana; gerak turun $5 langsung merugikan -$100 bukan -$10.'
      },
      goldenRules: [
        'LIMIT menunggu pullback di harga lebih menguntungkan; STOP mengejar tembusan breakout.',
        'Verifikasi desimal Lot dan kolom SL sebelum tombol order ditekan.'
      ],
      practiceCta: {
        label: 'Amati Level Harga di Cockpit Mapping',
        description: 'Perhatikan level harga aktif pada chart Gold untuk mempraktikkan penentuan titik Buy Limit dan Sell Limit.',
        href: '../mapping/index.html'
      },
      quiz: [
        {
          question: 'Harga `XAU/USD` saat ini di `2.650,00`. Kamu ingin menunggu harga turun dulu ke `2.642,00` lalu otomatis terbuka posisi **BUY**. Jenis order MT5 mana yang dipilih?',
          options: [
            '`Buy Stop`',
            '**`Buy Limit`** (dipasang di bawah harga berjalan menunggu pantulan naik)',
            '`Sell Limit`',
            '`Sell Stop`'
          ],
          answerIndex: 1,
          explanation: 'Buy Limit dipasang di bawah harga saat ini untuk otomatis membuka BUY saat harga turun menyentuh level target.'
        },
        {
          question: 'Harga `XAU/USD` sekarang `2.650,00`. Kamu ingin menunggu harga naik dulu menyentuh Resistance `2.658,00` baru otomatis membuka posisi **SELL**. Jenis order mana yang tepat?',
          options: [
            '**`Sell Limit`** (dipasang di atas harga berjalan menunggu penolakan turun)',
            '`Sell Stop`',
            '`Buy Limit`',
            '`Market Execution`'
          ],
          answerIndex: 0,
          explanation: 'Sell Limit dipasang di atas harga berjalan agar order SELL baru aktif setelah harga menjemput zona atas.'
        },
        {
          question: 'Kamu menaruh `Buy Limit` di `2.642,00` dengan risiko `$5` dan target `1:2`. Di mana posisi **Stop Loss (SL)** dan **Take Profit (TP)** yang sah?',
          options: [
            'SL di `2.652,00` (atas) dan TP di `2.637,00` (bawah)',
            '**SL di `2.637,00` (bawah entry)** dan **TP di `2.652,00` (atas entry)**',
            'SL dan TP keduanya di `2.642,00`',
            'Tidak perlu mengisi SL selama ada TP'
          ],
          answerIndex: 1,
          explanation: 'Posisi BUY membutuhkan SL di bawah entry untuk membatasi rugi saat turun, dan TP di atas entry untuk mengunci profit saat naik.'
        },
        {
          question: 'Saat menyetel Pending Order di MT5, tombol **`Place`** berubah menjadi **abu-abu (nonaktif)**. Apa dua penyebab teknis paling umum?',
          options: [
            'HP kehabisan memori internal',
            '**Tertukar antara tipe Limit vs Stop terhadap harga berjalan, atau letak SL/TP terbalik / terlalu dekat melanggar Stop Level broker**',
            'Akun Demo melarang memasang Pending Order',
            'Jarak Take Profit terlalu menguntungkan'
          ],
          answerIndex: 1,
          explanation: 'MT5 menonaktifkan tombol Place ketika harga order salah sisi terhadap tipe Limit/Stop atau posisi SL/TP melanggar aturan arah & Stop Level.'
        },
        {
          question: 'Jika HP milikmu tiba-tiba mati kehabisan baterai saat sedang memiliki posisi BUY aktif lengkap dengan **SL dan TP**, apakah SL dan TP tetap bisa tertutup otomatis?',
          options: [
            'Tidak, posisi akan mengambang tanpa batas sampai HP hidup lagi',
            '**Ya, tetap berjalan normal** karena **SL dan TP tersimpan langsung di server broker**, bukan bergantung pada aplikasi HP yang terbuka',
            'Hanya SL yang aktif, TP otomatis terhapus',
            'Semua order langsung dibatalkan otomatis saat aplikasi tertutup'
          ],
          answerIndex: 1,
          explanation: 'SL dan TP bertindak sebagai order proteksi di sisi server broker, sehingga tetap dieksekusi meskipun terminal MT5 di HP dimatikan.'
        }
      ]
    },

    // ═══════════════════════════════════════════════════════════════════════
    // BAB 05 — MEMBACA CHART, STRUKTUR CANDLESTICK & TIMEFRAME
    // ═══════════════════════════════════════════════════════════════════════
    {
      id: 'membaca-chart-candlestick-nol',
      number: 5,
      code: '05',
      levelId: 0,
      bookFormat: true,
      title: 'Membaca Chart, Struktur Candlestick (Body vs Wick) & Konsep Timeframe',
      subtitle: 'Empat data harga OHLC pada setiap candlestick, perbedaan makna Body Close vs Wick Rejection, aturan wajib menunggu Candle Close, serta hierarki matematis antar Timeframe.',
      readMinutes: 12,
      diagramId: 'candlestick-anatomy',
      diagramAfterSection: 1,
      summary: 'Kuasai struktur OHLC pada candlestick, arti teknikal Body Close (penerimaan harga) vs Wick (penolakan/stop run), aturan wajib menunggu Candle Close, hubungan fraktal D1 → H4 → H1 → M15 → M5, serta peran masing-masing timeframe.',
      bookSections: [
        {
          number: '5.1',
          heading: 'Struktur Candlestick & 4 Data Harga Baku (`OHLC`)',
          paragraphs: [
            '**Candlestick** adalah bentuk grafik batang yang merangkum pertempuran order beli dan order jual dalam satu blok waktu tertentu. Setiap batang candle selalu menyimpan tepat **empat data harga (`OHLC`)**:',
            '1. **`Open`:** Harga pertama saat periode candle baru saja dibuka.',
            '2. **`High`:** Titik harga tertinggi yang sempat tercapai sebelum candle berakhir.',
            '3. **`Low`:** Titik harga terendah yang sempat tersentuh sebelum candle berakhir.',
            '4. **`Close`:** Harga penutupan resmi tepat saat detik terakhir periode candle habis.',
            'Kotak tebal di antara Open dan Close disebut **Body** (jika `Close > Open` menghasilkan candle **Bullish** naik; jika `Close < Open` menghasilkan candle **Bearish** turun), sedangkan garis tipis yang mencuat di atas atau di bawah kotak disebut **Wick** (ekor penolakan harga).'
          ]
        },
        {
          number: '5.2',
          heading: 'Body Close vs Wick Rejection: Cara Membaca Kendali Pasar Tanpa Hafalan Pola',
          paragraphs: [
            'Di metodologi trading ICT, kamu **tidak perlu menghafal 30 nama pola candlestick klasik** (*Morning Star*, *Harami*, *Three White Soldiers*). Pembacaan harga jauh lebih objektif karena hanya berfokus pada **perbandingan `Body` terhadap `Wick`**:',
            '1. **`Body Close` Menunjukkan Penerimaan Harga (*Acceptance*):** Ketika harga menembus garis Resistance atau Support lalu **Body candle benar-benar menutup di luar level tersebut**, berarti pihak yang mengendalikan pasar mampu mempertahankan harga di wilayah baru.',
            '2. **`Long Wick` Menunjukkan Penolakan (*Rejection / Stop Run*):** Ketika harga sempat melonjak melewati level kunci, namun sebelum candle berakhir ditarik balik dengan keras sehingga hanya menyisakan **Wick panjang** sementara Body ditutup kembali di dalam range, artinya terjadi penolakan kuat.'
          ],
          callout: {
            tone: 'warn',
            title: 'Jangan Pernah Mengambil Keputusan Sebelum Candle Close',
            body: 'Pada menit ke-6 candle `M15`, harga bisa terlihat menembus level atas dengan Body hijau besar. Namun bila tekanan jual menghantam di menit ke-12, candle tersebut akhirnya tutup sebagai **Wick atas panjang**. Hanya harga penutupan resmi (**`Candle Close`**) yang sah dihitung sebagai konfirmasi struktur.'
          }
        },
        {
          number: '5.3',
          heading: 'Simulasi Pembacaan 1 Batang Candle M15 XAU/USD Secara Matematis',
          paragraphs: [
            'Biasakan langsung menerjemahkan ukuran `Body` dan `Wick` ke dalam satuan dolar Gold agar matamu terbiasa mengukur kekuatan sebuah candle dalam satu lirikan:'
          ],
          exampleBox: {
            title: 'Pembacaan OHLC Candle Bullish M15 XAU/USD (14:00 – 14:15 WITA)',
            rows: [
              {
                label: 'Open = `2.650,00` · Low = `2.648,50`',
                detail: 'Pukul `14:00 WITA` dibuka di `2.650,00`, lalu sempat turun **`-$1,50`** ke `2.648,50` sebelum pembeli menyerap tekanan jual → membentuk **Wick bawah `$1,50`**.'
              },
              {
                label: 'High = `2.655,00` · Close = `2.654,20`',
                detail: 'Pembeli mendorong naik hingga `2.655,00` lalu candle resmi ditutup di `2.654,20` → terbentuk **Body Bullish `$4,20`** dengan **Wick atas hanya `$0,80`** (`70%` rentang total candle adalah Body tebal → dominasi beli kuat).'
              }
            ]
          }
        },
        {
          number: '5.4',
          heading: 'Konsep Timeframe & Susunan Fraktal dari D1 hingga M5',
          paragraphs: [
            'Pilihan **M1, M5, M15, H1, H4, D1, W1** di bagian atas chart MT5 adalah **Timeframe** — durasi waktu pembentukan satu batang candlestick (`M5` = 5 menit/candle, `M15` = 15 menit/candle, `H1` = 1 jam/candle, `D1` = 1 hari/candle).',
            'Semua timeframe memotret pasar XAU/USD yang **sama persis**, hanya berbeda tingkat perbesaran (*zoom*). Secara matematis, **1 candle timeframe besar tersusun dari beberapa candle timeframe kecil di dalamnya**: misalnya **`1 candle H1 = 4 candle M15 = 12 candle M5 = 60 candle M1`**.'
          ],
          table: {
            caption: 'Hierarki Timeframe & Pembagian Tugas di Trading Gold ICT',
            headers: ['Timeframe', 'Durasi 1 Candle', 'Komposisi di Dalamnya', 'Fungsi Teknis di Desk Trading'],
            rows: [
              ['**D1 (Daily)**', '1 Hari Bursa', '`~23` candle H1', 'Menentukan **Daily Bias** dan batas **PDH / PDL**'],
              ['**H4 (4 Jam)**', '4 Jam', '`4` H1 / `16` M15', 'Membaca **Market Structure** mayor & zona institusional HTF'],
              ['**H1 (1 Jam)**', '1 Jam', '`4` M15 / `12` M5', 'Menetapkan **Dealing Range** & **POI** area tunggu utama'],
              ['**M15 (15 Menit)**', '15 Menit', '`3` M5 / `15` M1', 'Memantau struktur intraday & **Sweep** sesi London/NY'],
              ['**M5 (5 Menit)**', '5 Menit', '`5` M1', 'Timeframe eksekusi untuk konfirmasi balik arah & SL ketat']
            ]
          }
        },
        {
          number: '5.5',
          heading: 'Cara 4 Candle M15 Menyusun 1 Candle H1 di Grafik Nyata',
          paragraphs: [
            'Bayangkan sebuah candle `H1` dibuka di `2.650,00`, sempat turun ke `2.647,00` membentuk wick bawah, lalu naik dan tutup di `2.660,00`. Bila kamu menurunkan *zoom* layar ke **M15**, kejadian 1 jam tersebut tampil sebagai 4 candle berurutan: **M15 ke-1** turun dulu menguji `2.647,00`, **M15 ke-2** berbalik naik melewati `2.650,00`, dan **M15 ke-3 & ke-4** terus menanjak hingga menutup H1 di `2.660,00`.',
            'Inilah alasan mengapa trader ICT menunggu reaksi di level `H1/M15` baru kemudian memperbesar ke `M5` untuk masuk lebih presisi dengan Stop Loss lebih kecil.'
          ]
        },
        {
          number: '5.6',
          heading: 'Alur Kerja Top-Down & Bahaya Terjebak di Timeframe M1 Gold',
          paragraphs: [
            'Pemula hampir selalu terjebak membuka **`M1`** sebagai chart utama karena tergoda banyaknya candle bergerak setiap menit. Pada `XAU/USD`, fluktuasi spread dan pergerakan acak di `M1` memicu sinyal tembus palsu berkali-kali dalam satu jam.',
            'Disiplinkan aturan **Top-Down**: baca arah dari **`D1 / H4 / H1`** terlebih dahulu, tandai struktur kerja di **`M15`**, dan gunakan **`M5`** sebagai timeframe konfirmasi eksekusi harian.'
          ]
        }
      ],
      keyTakeaways: [
        'Setiap candlestick merangkum **4 data harga (`OHLC`)**: *Open, High, Low, Close* dalam satu periode Timeframe.',
        '**`Body Close`** menandakan penerimaan harga (*Acceptance*), sedangkan **`Wick` panjang** menandakan penolakan harga (*Rejection*) — keputusan analisis wajib menunggu **`Candle Close`**.',
        'Setiap timeframe bersifat **fraktal**: **`1 H1 = 4 M15 = 12 M5`** — timeframe besar menentukan arah & POI, sedangkan `M5` menjaga presisi eksekusi & SL ketat.',
        'Hindari menjadikan `M1` sebagai chart utama analisis Gold karena sangat rentan *noise* dan pelebaran spread.'
      ],
      bridgeNext: 'Setelah memahami cara membaca candlestick dan hierarki timeframe, penutup Bagian I membahas ritme pasar emas sepanjang 24 jam agar kamu tidak salah jam trading di **Bab 06: Karakter Volatilitas Gold (XAU/USD), Sesi Pasar Dunia (WITA/WIB) & Aturan Akhir Pekan**.',
      conceptBlocks: [
        {
          heading: 'Candlestick OHLC, Body Close vs Wick Rejection & Hierarki Timeframe',
          paragraphs: [
            'Candlestick merekam Open, High, Low, dan Close. Body Close yang tegas menandakan penerimaan harga, sedangkan Wick panjang menandakan penolakan atau stop run sementara.',
            'Satu candle H1 tersusun dari 4 candle M15 dan 12 candle M5. Keputusan analisis selalu menunggu Candle Close dan menghindari noise M1.'
          ]
        }
      ],
      mappingSteps: [
        'Buka chart XAUUSD di H1 lalu catat titik Open, High, Low, dan Close dari 1 candle terakhir yang sudah selesai.',
        'Turun ke M15 dan amati bagaimana 4 batang candle M15 menyusun 1 candle H1 tersebut.',
        'Tandai mana candle yang menutup Body penuh melewati level (Acceptance) dan mana yang hanya menyisakan Wick panjang (Rejection).'
      ],
      decisionTree: [
        {
          condition: 'Harga terlihat menembus batas atas di chart M15, tetapi sisa waktu penutupan candle masih 7 menit.',
          action: 'Tunggu hingga menit ke-15 berakhir dan Candle Close resmi terjadi sebelum menyimpulkan breakout.'
        },
        {
          condition: 'Harga sempat naik menembus batas atas $3, lalu saat tutup meninggalkan Wick atas panjang dan Body di bawah level.',
          action: 'Baca sebagai penolakan harga (Rejection), bukan penerimaan harga untuk BUY.'
        }
      ],
      validRules: [
        'Selalu tunggu Candle Close resmi sebelum menilai tembusan level.',
        'Gunakan alur Top-Down (D1/H4/H1 untuk arah → M15/M5 untuk konfirmasi entry).'
      ],
      invalidRules: [
        'Membuka posisi breakout di tengah candle berjalan sebelum waktu tutup selesai.',
        'Mengambil sinyal utama dari chart M1 tanpa membaca konteks H1 dan M15.'
      ],
      xauScenario: {
        context: 'Candle M15 XAU/USD (14:00–14:15 WITA): Open 2.650,00, Low 2.648,50, High 2.655,00, Close 2.654,20.',
        steps: [
          'Wick bawah $1,50 (2.650,00 → 2.648,50) menunjukkan penolakan terhadap penurunan.',
          'Body Bullish $4,20 (2.650,00 → 2.654,20) dengan Wick atas tipis $0,80 membuktikan pembeli menguasai penuh sesi 15 menit tersebut.'
        ]
      },
      failedCase: {
        title: 'Entry Breakout Sebelum Candle Close M15',
        context: 'Trader langsung klik BUY di menit ke-6 saat M15 tampak hijau +$4,00 menembus Resistance.',
        whyFailed: 'Di sisa waktu 9 menit harga berbalik turun hingga saat Candle Close hanya tertinggal Wick atas panjang dan posisi langsung rugi.'
      },
      goldenRules: [
        'Body Close adalah fakta penerimaan pasar; Wick panjang adalah jejak penolakan.',
        '1 candle H1 = 4 candle M15 = 12 candle M5 — fokuskan analisis eksekusi di M15/M5 bukan M1.'
      ],
      practiceCta: {
        label: 'Amati Candlestick Live M15 & M5 di Beranda',
        description: 'Bandingkan langsung bentuk Body dan Wick candle Gold pada tombol pergantian M15 dan M5.',
        href: '../../index.html'
      },
      quiz: [
        {
          question: 'Candle M15 `XAU/USD` mencatat `Open 2.650,00`, `Low 2.648,50`, `High 2.655,00`, dan `Close 2.654,20`. Berapa panjang **Body Bullish** dan **Wick bawah** candle tersebut?',
          options: [
            'Body `$1,50` dan Wick bawah `$4,20`',
            '**Body `$4,20`** (`2.654,20 − 2.650,00`) dan **Wick bawah `$1,50`** (`2.650,00 − 2.648,50`)',
            'Body `$6,50` dan Wick bawah `$0,80`',
            'Body `$0,80` dan Wick bawah `$5,00`'
          ],
          answerIndex: 1,
          explanation: 'Body diukur dari Open ke Close ($4,20), sedangkan Wick bawah diukur dari Open (untuk candle Bullish) ke Low ($1,50).'
        },
        {
          question: 'Mengapa aturan teknis mewajibkan menunggu **Candle Close** sebelum menyimpulkan sebuah Resistance tertembus valid?',
          options: [
            'Karena MT5 melarang eksekusi di menit ganjil',
            'Karena sebelum waktu candle selesai, harga masih dapat berbalik tajam hingga pada saat penutupan hanya tersisa **Wick Rejection**',
            'Karena harga Bid hanya muncul setelah candle tutup',
            'Karena warna candle selalu berubah di detik terakhir'
          ],
          answerIndex: 1,
          explanation: 'Pergerakan di tengah durasi candle belum mengonfirmasi penerimaan harga; hanya Candle Close resmi yang sah dijadikan bukti.'
        },
        {
          question: 'Secara matematis, berapa jumlah batang candle `M15` dan `M5` yang berada di dalam **1 candle `H1`**?',
          options: [
            '`2` M15 atau `6` M5',
            '**`4` candle M15 atau `12` candle M5** (`60 menit ÷ 15` dan `60 menit ÷ 5`)',
            '`6` M15 atau `15` M5',
            '`15` M15 atau `60` M5'
          ],
          answerIndex: 1,
          explanation: 'Satu jam terdiri dari 4 blok 15 menit (M15) dan 12 blok 5 menit (M5).'
        },
        {
          question: 'Dalam pembacaan candlestick ICT, apa arti perbedaan utama antara **`Body Close`** melewati level dengan **`Long Wick`**?',
          options: [
            '**`Body Close`** menunjukkan penerimaan & kendali harga di wilayah baru (*Acceptance*), sedangkan **`Long Wick`** menunjukkan penolakan atau sapuan order sesaat (*Rejection*)',
            '`Wick` lebih sah daripada `Body Close` sebagai bukti kelanjutan tren',
            '`Body` hanya berguna untuk Akun Demo',
            'Keduanya memiliki makna yang sama persis'
          ],
          answerIndex: 0,
          explanation: 'Body yang ditutup melampaui level menunjukkan dominasi nyata pihak pembeli/penjual; Wick panjang menunjukkan harga ditolak kembali.'
        },
        {
          question: 'Mengapa trader `XAU/USD` disarankan memilih **`M5`** sebagai timeframe konfirmasi entry terendah dan menghindari ketergantungan pada `M1`?',
          options: [
            'Karena chart `M1` tidak menampilkan warna candle',
            'Karena `M1` pada emas sangat mudah memicu *noise* mikro dan efek fluktuasi spread, sedangkan **`M5`** menjaga kejernihan struktur sekaligus tetap memberi jarak SL presisi',
            'Karena `M1` hanya buka di akhir pekan',
            'Karena `M5` bergerak lebih lambat dari `D1`'
          ],
          answerIndex: 1,
          explanation: 'Timeframe M5 menyeimbangkan kecepatan sinyal harian dengan keandalan struktur, terhindar dari sinyal palsu berlebihan di M1.'
        }
      ]
    },

    // ═══════════════════════════════════════════════════════════════════════
    // BAB 06 — KARAKTER UNIK GOLD, SESI PASAR DUNIA & ATURAN AKHIR PEKAN
    // ═══════════════════════════════════════════════════════════════════════
    {
      id: 'karakter-xauusd-spread-wita',
      number: 6,
      code: '06',
      levelId: 0,
      bookFormat: true,
      title: 'Karakter Gold (XAU/USD), Sesi Pasar Dunia (WITA/WIB) & Aturan Akhir Pekan',
      subtitle: 'Volatilitas harian XAU/USD, 4 penggerak fundamental emas, jadwal 3 sesi pasar dunia dalam konversi waktu NY → WITA & WIB (EDT vs EST), bahaya jam Rollover, dan aturan Weekend Closure.',
      readMinutes: 12,
      diagramId: 'xau-volatility-sessions',
      diagramAfterSection: 2,
      summary: 'Kuasai rentang gerak harian (ADR) XAU/USD vs Forex mayor, 4 katalis makro emas (DXY, The Fed/US10Y, CPI/NFP/FOMC, Geopolitik), konversi WITA (+12 EDT / +13 EST) & WIB, karakter Asia/London/NY, bahaya Spread jam Rollover, dan jadwal Weekend Closure.',
      bookSections: [
        {
          number: '6.1',
          heading: 'Profil Volatilitas Gold (XAU/USD) vs Pasangan Mata Uang Mayor',
          paragraphs: [
            '**Gold (`XAU/USD`)** memiliki karakter pergerakan yang jauh lebih cepat dan lebar dibandingkan pair forex mayor seperti `EUR/USD` atau `GBP/USD`. Jika forex mayor lazim menempuh `50–80 pips` sehari, Gold secara rutin mencetak rentang harian (**ADR**) **`$25 hingga $55` (`250–550 pips`)** — dan sanggup bergerak `$15–$25` hanya dalam 15 menit ketika data ekonomi AS dirilis.',
            'Kecepatan ini menciptakan potensi rasio **`Risk : Reward` (`1:2` s.d. `1:4`)** yang sangat menarik bagi *intraday scalper*, namun sekaligus menghabiskan saldo dengan cepat bagi trader yang masuk tanpa Stop Loss atau salah memilih waktu pasar.'
          ]
        },
        {
          number: '6.2',
          heading: '4 Penggerak Makro Utama Harga Emas Dunia',
          paragraphs: [
            'Meskipun analisis eksekusi bertumpu pada struktur harga, setiap trader Gold wajib memahami empat mesin fundamental yang menggerakkan *Order Flow* XAU/USD:',
            '1. **Kekuatan Indeks Dolar AS (`DXY`):** Karena emas dihargai dalam Dolar AS, penguatan `DXY` cenderung menekan XAU/USD turun, sedangkan pelemahan `DXY` cenderung mendorong emas naik.',
            '2. **Kebijakan Suku Bunga The Fed & Imbal Hasil Obligasi (`US10Y`):** Emas tidak memberi imbal hasil bunga (*non-yielding asset*). Ekspektasi kenaikan suku bunga The Fed membuat Dolar & obligasi lebih menarik sehingga menekan harga emas.',
            '3. **Data Inflasi & Ketenagakerjaan AS (`CPI, PCE, NFP, FOMC`):** Jadwal rilis rutin dari AS yang memicu lonjakan volume institusional dan pelebaran spread sesaat.',
            '4. **Status *Safe-Haven* & Ketegangan Geopolitik:** Konflik perang atau krisis perbankan sering memicu lonjakan awal harga emas (*flight to safety*), meski pada eskalasi yang memicu lonjakan minyak/inflasi emas bisa berbalik tertekan jika The Fed bersikap *hawkish* (dibahas tuntas di Bab 17).'
          ]
        },
        {
          number: '6.3',
          heading: 'Konversi Waktu New York → WITA (`UTC+8`) & WIB (`UTC+7`) Saat EDT vs EST',
          paragraphs: [
            'Pasar emas global mengikuti jam pusat keuangan dunia dengan acuan **waktu New York (`ET`)**. Untuk mengonversinya secara presisi ke **WITA (`UTC+8`)** maupun **WIB (`UTC+7`)**, wajib perhatikan pergantian **Daylight Saving Time (`DST`)** Amerika Serikat yang bergeser 1 jam dua kali setahun:',
            '1. **Musim Panas AS (`EDT`, UTC−4 · Maret – awal November):** **`WITA = NY + 12 Jam`** (sedangkan `WIB = NY + 11 Jam`). Contoh: `08:00 NY = 20:00 WITA / 19:00 WIB`.',
            '2. **Musim Dingin AS (`EST`, UTC−5 · awal November – Maret):** **`WITA = NY + 13 Jam`** (sedangkan `WIB = NY + 12 Jam`). Contoh: `08:00 NY = 21:00 WITA / 20:00 WIB`.',
            'Kesalahan 1 jam saat pergantian musim membuat trader masuk sebelum sesi institusi dibuka atau terlambat menghadapi pembukaan pasar New York.'
          ]
        },
        {
          number: '6.4',
          heading: 'Karakter Order Flow 3 Sesi Dunia (Asia, London & New York)',
          paragraphs: [
            'Meskipun grafik bergerak 24 jam dari Senin hingga Jumat, konsentrasi **Liquidity** dan kualitas arah pergerakan terbagi jelas ke dalam tiga sesi berurutan:'
          ],
          table: {
            caption: 'Jadwal & Karakter 3 Sesi Pasar Dunia XAU/USD (Acuan NY → WITA; WIB −1 Jam)',
            headers: ['Sesi Pasar', 'Jam WITA (EDT · +12)', 'Jam WITA (EST · +13)', 'Karakteristik Order Flow di XAU/USD'],
            rows: [
              ['**Sesi Asia**', '`08:00 – 12:00 WITA`', '`09:00 – 13:00 WITA`', 'Volume cenderung tenang & sempit (`Consolidation`), membentuk batas atas/bawah **Asia Range** sebagai target Sweep sesi berikutnya'],
              ['**Sesi London**', '`14:00 – 17:00 WITA`', '`15:00 – 18:00 WITA`', 'Volume institusi Eropa masuk; sering melakukan *Sweep* batas Asia Range lalu memulai ekspansi searah bias'],
              ['**Sesi New York**', '`19:00 – 23:00 WITA`', '`20:00 – 00:00 WITA`', 'Volume puncak harian akibat *London–NY Overlap* serta rilis berita utama USD (`08:30 NY`)']
            ]
          },
          callout: {
            tone: 'tip',
            title: 'Jangan Memaksakan Entry di Tengah Asia Range yang Sepi',
            body: 'Di luar sesi London dan New York (terutama tengah Asia Range maupun jam transisi `12:00–14:00 WITA`), **Order Flow** sering bergerak lambat dan bolak-balik tanpa tujuan jelas. Rincian jendela waktu presisi (*Killzone*, *Silver Bullet*, & *Macro*) dibahas lengkap di **Bab 16**.'
          }
        },
        {
          number: '6.5',
          heading: 'Dua Zona Waktu Berbahaya: Jam Rollover Harian & Tutup Akhir Pekan',
          paragraphs: [
            'Selain memilih jam aktif, trader Gold wajib menghafal dua jadwal berbahaya berikut agar modal tidak tergerus biaya tak terduga:',
            '1. **Jam Rollover Harian (`17:00 – 18:00 NY`):** Setara pukul **`05:00–06:00 WITA` (EDT)** atau **`06:00–07:00 WITA` (EST)** (`04:00–05:00` / `05:00–06:00 WIB`). Pada jam kliring bank harian ini, pasar jeda sementara dan **Liquidity** sangat tipis. Akibatnya **Spread melebar `5–10×` lipat** (`$1,50–$3,00`) dan mudah memicu Stop Loss ketat.',
            '2. **Tutup Akhir Pekan (*Weekend Closure*):** Pasar Gold dunia tutup penuh mulai **Jumat `17:00 NY`** (`Sabtu 05:00 WITA` EDT / `06:00 WITA` EST) hingga **Minggu `17:00 NY`** (`Senin 05:00 WITA` EDT / `06:00 WITA` EST). Menahan posisi scalping melewati akhir pekan berisiko terkena lompatan pembukaan Senin pagi (**Weekend Gap**) yang melompati harga Stop Loss-mu.'
          ]
        },
        {
          number: '6.6',
          heading: 'Studi Kasus Intraday Asia → London & Panduan Jadwal Trader Indonesia',
          paragraphs: [
            'Perhatikan contoh nyata bagaimana menggabungkan kesadaran jam sesi **WITA/WIB** untuk menyaring peluang berkualitas tanpa duduk menatap layar 18 jam sehari:'
          ],
          exampleBox: {
            title: 'Alur Harian Efisien Trader Indonesia (Hari Selasa · Musim EDT +12 WITA)',
            rows: [
              {
                label: 'Pagi (`08:00 – 12:00 WITA` / `07:00 – 11:00 WIB` · Sesi Asia)',
                detail: 'Emas bergerak datar sempit `$6` antara `2.648,00 – 2.654,00`. Trader disiplin **tidak entry di tengah range**, cukup menggambar garis **Asia High `2.654,00`** dan **Asia Low `2.648,00`**.'
              },
              {
                label: 'Sore (`14:00 – 17:00 WITA` / `13:00 – 16:00 WIB` · Sesi London)',
                detail: 'Volume London masuk tepat pukul `14:00 WITA`, menyapu `Asia Low 2.648,00` lalu berbalik naik cepat. Di jendela waktu inilah trader mulai mencari setup tervalidasi.'
              },
              {
                label: 'Subuh Sebelum `05:00 WITA` (Pra-Rollover)',
                detail: 'Seluruh posisi scalping intraday ditutup atau diamankan jauh dari harga berjalan sebelum pelebaran Spread **Rollover** dimulai.'
              }
            ]
          }
        }
      ],
      keyTakeaways: [
        'Gold (`XAU/USD`) menempuh **`$25–$55/hari`**, dipengaruhi oleh **DXY**, suku bunga **The Fed (`US10Y`)**, data AS (**CPI/NFP/FOMC**), dan isu geopolitik.',
        'Konversi **WITA (`UTC+8`)** terhadap New York adalah **`+12 jam` saat EDT (Mar–Nov)** dan **`+13 jam` saat EST (Nov–Mar)** (`WIB −1 jam` dari WITA).',
        'Fokuskan trading di **Sesi London** dan **Sesi New York** saat volume tinggi, bukan di tengah sempitnya Sesi Asia.',
        'Hindari eksekusi/SL tipis saat **Rollover harian (`17:00–18:00 NY`)** karena Spread melebar ekstrem, dan jangan tahan posisi scalping melewati **Weekend Closure (`Jumat 17:00 NY – Minggu 17:00 NY`)**.'
      ],
      bridgeNext: 'Selamat! Seluruh materi fondasi **Bagian I (`Bab 01–06`)** kini sudah lengkap. Mulai **Bab 07 (Bagian II)**, kita melangkah ke analisis grafik murni tanpa indikator lewat **Struktur Pasar Murni: Swing High/Low, Tren Naik, Tren Turun & Konsolidasi**.',
      conceptBlocks: [
        {
          heading: 'Volatilitas Gold, 3 Sesi WITA/WIB & Aturan Rollover / Weekend',
          paragraphs: [
            'XAU/USD bergerak agresif ($25–$55/hari) digerakkan DXY, US10Y/The Fed, CPI/NFP/FOMC, dan sentimen Safe-Haven.',
            'Sesi Asia membentuk rentang awal, sementara London dan New York adalah puncak volume. Perhitungkan DST (EDT +12 / EST +13 ke WITA) serta hindari Rollover (17:00–18:00 NY) dan Weekend Closure.'
          ]
        }
      ],
      mappingSteps: [
        'Cek apakah kalender AS sedang berada di musim EDT (+12 WITA / +11 WIB) atau EST (+13 WITA / +12 WIB).',
        'Tandai Asia High & Asia Low di pagi hari tanpa overtrading di tengah range.',
        'Fokuskan pemantauan pada pembukaan London & New York, dan tutup order scalping sebelum jam Rollover atau Jumat 17:00 NY.'
      ],
      decisionTree: [
        {
          condition: 'Jam menunjukkan pukul 05:15 WITA (EDT) / jam Rollover dan muncul candle sinyal.',
          action: 'Tunda dan jangan entry — Spread jam Rollover bisa melebar 5–10× lipat dan menendang SL ketat.'
        },
        {
          condition: 'Hari Sabtu atau Minggu dan chart berhenti bergerak.',
          action: 'Weekend Closure resmi (Jumat 17:00 NY – Minggu 17:00 NY). Fokus evaluasi Jurnal Trading dan Backtest Replay.'
        }
      ],
      validRules: [
        'Alokasikan fokus analisis dan eksekusi hanya di jendela aktif Sesi London dan New York sesuai DST WITA/WIB.',
        'Tandai batas Asia Range setiap pagi untuk mengamati Sweep di sesi London.'
      ],
      invalidRules: [
        'Membuka posisi scalping ber-SL ketat tepat di jam Rollover harian.',
        'Membiarkan posisi jangka pendek terbuka melewati Weekend Closure hari Jumat malam dengan risiko Weekend Gap.'
      ],
      xauScenario: {
        context: 'Selasa (Musim EDT, +12 WITA). Sesi Asia 08:00–12:00 WITA bergerak sempit $6 di antara 2.648,00–2.654,00.',
        steps: [
          'Tidak membuka posisi di tengah Asia Range yang sempit dan lambat.',
          'Saat Sesi London buka (14:00 WITA / 13:00 WIB), pantau arah Sweep batas 2.648,00 atau 2.654,00 lalu cari konfirmasi.'
        ]
      },
      failedCase: {
        title: 'SL Tersapu Pelebaran Spread saat Jam Rollover',
        context: 'Trader menahan scalping dengan SL $2,00 melewati pukul 05:00 WITA (17:00 NY EDT).',
        whyFailed: 'Spread broker melebar mendadak dari $0,30 menjadi $2,50 di jam kliring bank sehingga posisi langsung terkena SL meski harga tengah hampir datar.'
      },
      goldenRules: [
        'Trading membutuhkan dua hal bersama: struktur harga yang tepat dan jam sesi ber-Liquidity tinggi (London & New York).',
        'Wajib perhatikan pergeseran 1 jam DST (EDT vs EST) dan jadwal tutup Jumat 17:00 NY – Minggu 17:00 NY.'
      ],
      practiceCta: {
        label: 'Pantau Jam Sesi Aktif di Cockpit Mapping',
        description: 'Amati pembagian sesi Asia, London, dan New York secara langsung pada chart XAU/USD.',
        href: '../mapping/index.html'
      },
      quiz: [
        {
          question: 'Saat Amerika Serikat berada di musim panas (**`EDT`**, Maret–November), pukul `02:00 NY` setara dengan jam berapa di **WITA (`UTC+8`)** dan **WIB (`UTC+7`)**?',
          options: [
            '`12:00 WITA / 11:00 WIB`',
            '**`14:00 WITA` (`NY + 12 jam`) / `13:00 WIB` (`NY + 11 jam`)**',
            '`15:00 WITA / 14:00 WIB`',
            '`19:00 WITA / 18:00 WIB`'
          ],
          answerIndex: 1,
          explanation: 'Pada musim panas AS (EDT, UTC−4), WITA (UTC+8) lebih cepat +12 jam dan WIB (UTC+7) lebih cepat +11 jam.'
        },
        {
          question: 'Ketika Amerika Serikat masuk ke musim dingin (**`EST`**, November–Maret), bagaimana pergeseran jadwal seluruh sesi di WITA dibandingkan saat EDT?',
          options: [
            'Maju 1 jam lebih cepat di WITA (`NY + 11`)',
            '**Bergeser 1 jam lebih lambat di WITA (`NY + 13 jam`)**, misalnya pembukaan London bergeser dari `14:00` ke `15:00 WITA`',
            'Tidak pernah bergeser sepanjang tahun',
            'Bergeser 5 jam lebih awal'
          ],
          answerIndex: 1,
          explanation: 'Saat EST (UTC−5), selisih ke WITA (UTC+8) bertambah menjadi +13 jam sehingga seluruh jadwal jam sesi ikut bergeser 1 jam lebih malam.'
        },
        {
          question: 'Mengapa hubungan antara **Indeks Dolar AS (`DXY`)** dan **`XAU/USD`** pada kondisi normal cenderung bergerak **berlawanan arah**?',
          options: [
            'Karena Gold hanya diperdagangkan di Eropa',
            'Karena harga emas dunia diukur dalam **USD (`XAU/USD`)**; saat USD (`DXY`) menguat dan suku bunga The Fed tinggi, daya tarik aset tanpa bunga seperti emas tertekan',
            'Karena broker membalik grafiknya',
            'Karena emas tidak dipengaruhi oleh Dolar AS'
          ],
          answerIndex: 1,
          explanation: 'Gold berdenominasi USD dan bersifat non-yielding asset, sehingga penguatan DXY atau kenaikan imbal hasil US10Y umumnya menekan XAU/USD.'
        },
        {
          question: 'Mengapa scalper Gold dilarang membuka posisi baru atau menahan SL ketat di jam **Rollover harian (`17:00–18:00 NY`)**?',
          options: [
            'Karena harga Gold pasti naik `$50` tiap pagi',
            'Karena pada jam kliring harian **Liquidity** menipis sehingga **Spread melebar `5–10×` lipat** dan rentan menjilat SL ketat secara tidak wajar',
            'Karena Akun Demo dihapus tiap jam 5 pagi',
            'Karena timeframe M15 tidak tersedia'
          ],
          answerIndex: 1,
          explanation: 'Jam Rollover menyebabkan Liquidity interbank menipis sesaat dan spread melonjak tajam.'
        },
        {
          question: 'Kapankah jadwal tutup resmi akhir pekan (**Weekend Closure**) pasar `XAU/USD` dunia berlangsung?',
          options: [
            'Sabtu `12:00 NY` hingga Minggu `12:00 NY`',
            '**Jumat `17:00 NY` hingga Minggu `17:00 NY`** (`Sabtu subuh hingga Senin subuh WITA/WIB`)',
            'Jumat `08:00 WITA` hingga Senin `14:00 WITA`',
            'Pasar emas tetap buka penuh hari Sabtu'
          ],
          answerIndex: 1,
          explanation: 'Pasar Gold spot tutup setiap akhir pekan dari Jumat 17:00 NY sampai Minggu 17:00 NY.'
        }
      ]
    }
  ];

  return { LEVELS, LESSONS };
});
