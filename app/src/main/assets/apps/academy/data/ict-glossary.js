/* Amy FX Academy — Kamus Istilah Gold & ICT Klik Instan + Smart Paragraph Splitter
 * Pure UMD module (Browser window.AmyAcademyGlossary + Node module.exports)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AmyAcademyGlossary = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  const CATEGORIES = Object.freeze([
    { id: 'all', label: 'Semua' },
    { id: 'dasar', label: 'Dasar Gold' },
    { id: 'struktur', label: 'Struktur & Liquidity' },
    { id: 'waktu', label: 'Waktu & Bias' },
    { id: 'pdarray', label: 'Zona Entry (PD Array)' },
    { id: 'eksekusi', label: 'Eksekusi & Risiko' },
    { id: 'lanjutan', label: 'ICT Lanjutan' }
  ]);

  // Urutan definisi istilah Gold & ICT lengkap dengan penjelasan bahasa awam + contoh nyata XAU/USD
  const TERMS = Object.freeze([
    // ── Dasar Gold ───────────────────────────────────────────────────────────
    {
      id: 'pips',
      term: 'Pips',
      fullName: 'Percentage in Point (Satuan Jarak Harga)',
      category: 'dasar',
      simple: 'Satuan jarak harga. Definisi pip XAU/USD mengikuti spesifikasi broker; di Academy, contoh dengan 1 pip = 0,10 disebutkan secara eksplisit.',
      example: 'Jika satu pip = 0,10, kenaikan harga 2650,00 ke 2655,00 berarti 50 pip.',
      lessonId: 'bid-ask-spread-pips-gold',
      matchExact: ['Pips']
    },
    {
      id: 'spread',
      term: 'Spread',
      fullName: 'Selisih Harga Ask dan Bid',
      category: 'dasar',
      simple: 'Biaya transaksi broker berupa selisih tipis antara harga beli (Ask) dan harga jual (Bid). Itulah kenapa posisi baru dibuka langsung sedikit minus.',
      example: 'Bid 2.650,00 & Ask 2.650,30 berarti Spread = $0,30: 3 pip bila 1 pip = 0,10; 30 pip bila 1 pip = 0,01.',
      lessonId: 'bid-ask-spread-pips-gold',
      matchExact: ['Spread']
    },
    {
      id: 'lot',
      term: 'Lot',
      fullName: 'Ukuran Kontrak Transaksi',
      category: 'dasar',
      simple: 'Ukuran posisi. Nilai perubahan harga bergantung contract size, jumlah lot, dan mata uang akun.',
      example: 'Jika 1 lot = 100 troy ounce, posisi 0,01 lot setara 1 ounce; gerak harga 1 dolar bernilai 1 dolar sebelum biaya.',
      lessonId: 'lot-leverage-margin-equity',
      matchExact: []
    },
    {
      id: 'leverage',
      term: 'Leverage',
      fullName: 'Daya Ungkit Modal Broker',
      category: 'dasar',
      simple: 'Leverage mengurangi margin yang dibutuhkan, bukan mengurangi kerugian untuk ukuran posisi yang sama.',
      example: 'Dengan contract size 100 ounce per lot, posisi 0,01 lot pada harga 2650 dan leverage 1:500 membutuhkan sekitar 5,30 dolar bila broker memakai rumus sederhana itu.',
      lessonId: 'lot-leverage-margin-equity',
      matchExact: ['Leverage']
    },
    {
      id: 'margin',
      term: 'Margin',
      fullName: 'Uang Jaminan Sementara Transaksi',
      category: 'dasar',
      simple: 'Dana yang ditahan sementara oleh broker selama posisimu terbuka, lalu dikembalikan otomatis saat posisi ditutup.',
      example: 'Saat posisi ditutup, Margin kembali ke Free Margin akunmu.',
      lessonId: 'lot-leverage-margin-equity',
      matchExact: ['Free Margin']
    },
    {
      id: 'equity',
      term: 'Equity',
      fullName: 'Nilai Riil Akun Saat Ini',
      category: 'dasar',
      simple: 'Balance ditambah atau dikurangi profit/rugi posisi yang masih berjalan (floating). Inilah saldo asli akunmu detik ini.',
      example: 'Balance $1.000 tapi floating -$30 berarti Equity = $970.',
      lessonId: 'lot-leverage-margin-equity',
      matchExact: ['Equity']
    },
    {
      id: 'ohlc',
      term: 'OHLC',
      fullName: 'Open, High, Low, Close',
      category: 'dasar',
      simple: 'Empat harga wajib dalam satu candle: harga buka (Open), tertinggi (High), terendah (Low), dan harga tutup (Close).',
      example: 'Candle M15 baru sah dibaca sebagai BOS kalau Close-nya sudah lewat garis.',
      lessonId: 'membaca-chart-candlestick-nol',
      matchExact: ['OHLC']
    },
    {
      id: 'swap',
      term: 'Swap',
      fullName: 'Biaya Inap Posisi Lewat Ganti Hari (Rollover)',
      category: 'dasar',
      simple: 'Biaya atau kredit jika posisi terbuka melewati waktu rollover broker. Tarif dan hari penggandaan mengikuti instrumen dan broker.',
      example: 'Cek jadwal, tarif dan kondisi akun sebelum menahan posisi semalam.',
      lessonId: 'bid-ask-spread-pips-gold',
      matchExact: ['Swap', 'Triple Swap']
    },
    {
      id: 'komisi-raw',
      term: 'Komisi / Raw Spread',
      fullName: 'Biaya Tetap per Lot pada Akun Raw / ECN',
      category: 'dasar',
      simple: 'Beberapa jenis akun membebankan komisi terpisah dari spread. Tarif, spread, dan biaya minimum bergantung broker.',
      example: 'Jika komisi pulang-pergi 7 dolar per lot, 0,01 lot secara proporsional bernilai 0,07 dolar sebelum biaya lain.',
      lessonId: 'bid-ask-spread-pips-gold',
      matchExact: ['Raw / ECN', 'Raw Spread']
    },
    {
      id: 'slippage',
      term: 'Slippage',
      fullName: 'Geseran Harga Eksekusi Saat Pasar Loncat',
      category: 'dasar',
      simple: 'Selisih antara harga yang diharapkan dan harga eksekusi aktual. Dapat terjadi karena kondisi pasar, gap atau ketersediaan transaksi.',
      example: 'Stop Loss dapat tereksekusi pada harga berbeda dari batas yang diminta, terutama ketika harga meloncat.',
      lessonId: 'bid-ask-spread-pips-gold',
      matchExact: ['Slippage']
    },
    {
      id: 'margin-call',
      term: 'Margin Call / Stop Out',
      fullName: 'Peringatan & Penutupan Paksa Akun Broker',
      category: 'dasar',
      simple: 'Margin Call adalah peringatan sesuai aturan broker; Stop Out adalah penutupan paksa ketika margin level mencapai batas tertentu.',
      example: 'Ukuran posisi kecil dan Stop Loss membantu membatasi risiko, tetapi tidak menjamin terhindar dari Stop Out, gap atau slippage.',
      lessonId: 'lot-leverage-margin-equity',
      matchExact: ['Margin Call', 'Stop Out']
    },
    {
      id: 'rollover',
      term: 'Rollover',
      fullName: 'Jam Pergantian Hari Pasar Global (17:00 NY)',
      category: 'waktu',
      simple: 'Pergantian hari perdagangan dan perhitungan biaya sesuai jadwal broker. Konvensi 17.00 New York adalah 05.00 WITA saat EDT atau 06.00 WITA saat EST.',
      example: 'Periksa jadwal dan spread nyata; jangan menganggap semua broker memiliki waktu dan biaya sama.',
      lessonId: 'karakter-xauusd-spread-wita',
      matchExact: ['Rollover']
    },

    // ── Struktur & Liquidity ─────────────────────────────────────────────────
    {
      id: 'bos',
      term: 'BOS',
      fullName: 'Break of Structure',
      category: 'struktur',
      simple: 'Break of Structure: penutupan melewati swing relevan searah struktur yang digunakan, bukan sekadar wick. Aturan tambahan dapat berbeda antarmodel.',
      example: 'Close di atas high relevan pada struktur naik dapat menjadi BOS bullish pada timeframe tersebut.',
      lessonId: 'bos-valid-vs-sweep-palsu',
      matchExact: ['BOS']
    },
    {
      id: 'mss',
      term: 'MSS',
      fullName: 'Market Structure Shift',
      category: 'struktur',
      simple: 'Market Structure Shift: perubahan struktur lokal atau mayor melalui break swing relevan ke arah berlawanan, biasanya disertai displacement pada model ICT.',
      example: 'Sweep low, lalu candle M5 close di atas swing high internal dengan displacement dapat mendukung MSS bullish M5, belum otomatis mengubah H4.',
      lessonId: 'cisd-vs-mss-sinyal-awal',
      matchExact: ['MSS']
    },
    {
      id: 'cisd',
      term: 'CISD',
      fullName: 'Change in State of Delivery',
      category: 'pdarray',
      simple: 'Change in State of Delivery: perubahan arah delivery yang dinilai dari penutupan terhadap open candle atau rangkaian candle acuan, sesuai model.',
      example: 'CISD dapat menjadi bukti awal untuk dievaluasi; tidak menjamin reversal atau MSS.',
      lessonId: 'cisd-vs-mss-sinyal-awal',
      matchExact: ['CISD']
    },
    {
      id: 'liquidity',
      term: 'Liquidity',
      fullName: 'Liquidity / Liquidity Pool',
      category: 'struktur',
      simple: 'Kemudahan transaksi tanpa menggeser harga besar. Dalam ICT, Liquidity Pool adalah calon kumpulan stop order di atas high atau di bawah low, bukan jumlah order yang terlihat langsung pada candlestick.',
      example: 'Di atas EQH ada kandidat buy stop dari stop loss SELL dan entry breakout.',
      lessonId: 'bsl-dan-ssl-liquidity',
      matchExact: []
    },
    {
      id: 'sweep',
      term: 'Liquidity Sweep',
      fullName: 'Sapuan Stop Loss / Breakout Palsu',
      category: 'struktur',
      simple: 'Wick melampaui high atau low acuan, kemudian candle timeframe tersebut menutup kembali di sisi dalam. Ini model pengenalan sweep, bukan bukti pasti semua stop habis.',
      example: 'Wick mencapai 2672 melewati high 2670, tetapi close 2668: sweep atas.',
      lessonId: 'bos-valid-vs-sweep-palsu',
      matchExact: ['Liquidity Sweep']
    },
    {
      id: 'bsl',
      term: 'BSL',
      fullName: 'Buy-Side Liquidity',
      category: 'struktur',
      simple: 'Calon kelompok buy stop di atas high: stop loss posisi SELL dan buy stop breakout. Harga dapat melewatinya lalu kembali atau berlanjut.',
      example: 'BSL dipetakan di atas wick PDH, PWH, Asia High atau EQH; jumlah order tidak diketahui.',
      lessonId: 'bsl-dan-ssl-liquidity',
      matchExact: ['BSL']
    },
    {
      id: 'ssl',
      term: 'SSL',
      fullName: 'Sell-Side Liquidity',
      category: 'struktur',
      simple: 'Calon kelompok sell stop di bawah low: stop loss posisi BUY dan sell stop breakout. Harga dapat melewatinya lalu kembali atau berlanjut.',
      example: 'SSL dipetakan di bawah wick PDL, PWL, Asia Low atau EQL; jumlah order tidak diketahui.',
      lessonId: 'bsl-dan-ssl-liquidity',
      matchExact: ['SSL']
    },
    {
      id: 'eqh-eql',
      term: 'EQH / EQL',
      fullName: 'Equal Highs / Equal Lows',
      category: 'struktur',
      simple: 'Dua atau lebih swing high/low terkonfirmasi yang sama atau relatif setara dalam toleransi yang ditentukan. Calon pool berada di luar ekstrem kelompok.',
      example: 'High 2665,10 dan 2665,30 relatif setara bila toleransi setidaknya 0,20.',
      lessonId: 'bsl-dan-ssl-liquidity',
      matchExact: ['EQH', 'EQL']
    },
    {
      id: 'pdh-pdl',
      term: 'PDH / PDL',
      fullName: 'Previous Day High / Previous Day Low',
      category: 'struktur',
      simple: 'High dan low hari perdagangan sebelumnya yang selesai. Batas contoh Academy 17.00 New York, yaitu 05.00 WITA EDT atau 06.00 WITA EST.',
      example: 'Calon BSL berada di atas PDH dan calon SSL di bawah PDL; status kunjungan perlu diperiksa.',
      lessonId: 'bsl-dan-ssl-liquidity',
      matchExact: ['PDH', 'PDL']
    },
    {
      id: 'pwh-pwl',
      term: 'PWH / PWL',
      fullName: 'Previous Week High / Previous Week Low',
      category: 'struktur',
      simple: 'High dan low minggu perdagangan sebelumnya yang sudah selesai.',
      example: 'Calon BSL di atas PWH dan SSL di bawah PWL; keduanya tidak harus menjadi tujuan terdekat.',
      lessonId: 'bsl-dan-ssl-liquidity',
      matchExact: ['PWH', 'PWL']
    },
    {
      id: 'dealing-range',
      term: 'Dealing Range',
      fullName: 'Rentang Harga Acuan',
      category: 'struktur',
      simple: 'Rentang antara dua ekstrem relevan yang dipilih untuk membaca konteks atau mengukur impuls. Jangan memilih batas hanya karena paling jauh di layar.',
      example: 'Range konteks lebih besar dapat berbeda dari impuls lokal pembentuk close-break.',
      lessonId: 'internal-external-dealing-range',
      matchExact: ['Dealing Range']
    },
    {
      id: 'erl',
      term: 'ERL',
      fullName: 'External Range Liquidity',
      category: 'struktur',
      simple: 'External Range Liquidity: calon pool di luar high dan low dari range yang dipilih.',
      example: 'Arsiran BSL di atas range high; arsiran SSL di bawah range low. Tujuan harga adalah hipotesis.',
      lessonId: 'internal-external-dealing-range',
      matchExact: ['ERL']
    },
    {
      id: 'irl',
      term: 'IRL',
      fullName: 'Internal Range Liquidity',
      category: 'struktur',
      simple: 'Internal Range Liquidity: acuan di dalam range, termasuk imbalance seperti FVG pada pemakaian ICT. Swing internal juga dapat memiliki pool stop tersendiri.',
      example: 'FVG di dalam range bukan kelompok stop yang sama dengan SSL/BSL di luar swing internal.',
      lessonId: 'internal-external-dealing-range',
      matchExact: ['IRL']
    },
    {
      id: 'liquidity-run',
      term: 'Liquidity Run',
      fullName: 'Liquidity Run vs Sweep (Purge & Revert)',
      category: 'struktur',
      simple: 'Pergerakan yang melewati level Liquidity dan melanjutkan ekspansi. Bedakan melalui penutupan dan bukti sesudahnya, bukan tebak dari warna.',
      example: 'Close melewati high dan gerakan lanjutan mendukung run; wick keluar lalu close kembali mendukung sweep.',
      lessonId: 'inducement-idm-umpan-ritel',
      matchExact: ['Liquidity Run', 'Purge & Revert', 'Stop Hunt']
    },

    // ── Waktu & Bias ─────────────────────────────────────────────────────────
    {
      id: 'dol',
      term: 'DOL',
      fullName: 'Draw on Liquidity (Magnet Tujuan Harga)',
      category: 'waktu',
      simple: 'Draw on Liquidity: hipotesis arah atau tujuan harga berdasarkan struktur, range, status pool dan konteks. Bukan jaminan target tercapai.',
      example: 'Setelah PDL dikunjungi, evaluasi kandidat lain dan bukti reaksi; jangan otomatis memindah DOL ke atas.',
      lessonId: 'level-likuiditas-kunci-xauusd',
      matchExact: ['DOL']
    },
    {
      id: 'amd',
      term: 'AMD / PO3',
      fullName: 'Accumulation, Manipulation, Distribution (Power of Three)',
      category: 'waktu',
      simple: 'Model ICT Accumulation, Manipulation dan Distribution untuk membaca konsolidasi, pergerakan melewati batas dan ekspansi. Urutan tidak selalu terjadi di setiap sesi.',
      example: 'Tandai range awal, bukti sapuan dan ekspansi. Candlestick tidak membuktikan siapa pelaku atau niatnya.',
      lessonId: 'siklus-amd-judas-swing',
      matchExact: ['AMD', 'PO3', 'Judas Swing']
    },
    {
      id: 'killzone',
      term: 'Killzone',
      fullName: 'Jendela Waktu ICT',
      category: 'waktu',
      simple: 'Jendela waktu New York yang dipakai dalam kerangka ICT; bukan jaminan kesempatan atau volatilitas.',
      example: 'NY AM Killzone 07.00–10.00 New York: 19.00–22.00 WITA EDT atau 20.00–23.00 EST.',
      lessonId: 'jadwal-killzone-wita-silver-bullet',
      matchExact: ['Killzone', 'Silver Bullet']
    },
    {
      id: 'htf-ltf',
      term: 'HTF / LTF',
      fullName: 'Higher Timeframe / Lower Timeframe',
      category: 'waktu',
      simple: 'HTF ialah timeframe yang lebih tinggi relatif terhadap skala kerja; LTF ialah skala yang lebih rendah. Struktur dan konfirmasi berbeda per timeframe.',
      example: 'Model Academy: H4/H1 konteks, M15 range/POI, dan M5 reaksi serta konfirmasi.',
      lessonId: 'multi-timeframe-h1-m15-m5',
      matchExact: ['HTF', 'LTF']
    },

    // ── Zona Entry (PD Arrays) ───────────────────────────────────────────────
    {
      id: 'pd-array',
      term: 'PD Array',
      fullName: 'Premium / Discount Array (Zona Referensi ICT)',
      category: 'pdarray',
      simple: 'Kelompok area referensi harga dalam model ICT, termasuk FVG, iFVG, OB, Breaker dan BPR.',
      example: 'Lokasi area dan statusnya diperiksa bersama struktur; bukan sinyal entry tersendiri.',
      lessonId: 'premium-discount-equilibrium',
      matchExact: ['PD Array', 'PD Arrays']
    },
    {
      id: 'poi',
      term: 'POI',
      fullName: 'Point of Interest (Area Tunggu Entry)',
      category: 'pdarray',
      simple: 'Point of Interest: area yang dipilih untuk mengamati reaksi berdasarkan konteks, arah, lokasi dan status.',
      example: 'FVG atau OB dapat menjadi POI M15; tunggu bukti reaksi sesuai aturan.',
      lessonId: 'fvg-bisi-sibi-ce-50',
      matchExact: ['POI']
    },
    {
      id: 'displacement',
      term: 'Displacement',
      fullName: 'Dorongan Harga Kuat',
      category: 'pdarray',
      simple: 'Dorongan yang relatif kuat dibanding candle sekitarnya, dengan penutupan tegas dan sering menyisakan imbalance. Tidak membuktikan identitas pelaku.',
      example: 'Cek ukuran relatif, close dan struktur, bukan angka dolar tetap.',
      lessonId: 'displacement-jejak-institusi',
      matchExact: ['Displacement']
    },
    {
      id: 'fvg',
      term: 'FVG',
      fullName: 'Fair Value Gap (Imbalance 3 Candle)',
      category: 'pdarray',
      simple: 'Imbalance tiga candle: bullish ketika low candle ketiga di atas high pertama; bearish ketika high ketiga di bawah low pertama. Konfirmasi setelah candle ketiga selesai.',
      example: 'Zona berada di celah antar-wick candle pertama dan ketiga; bukan seluruh badan candle tengah.',
      lessonId: 'fvg-bisi-sibi-ce-50',
      matchExact: ['FVG', 'BISI', 'SIBI']
    },
    {
      id: 'ce',
      term: 'CE (50%)',
      fullName: 'Consequent Encroachment (Titik Tengah 50% FVG)',
      category: 'pdarray',
      simple: 'Consequent Encroachment: titik tengah suatu imbalance, termasuk FVG. Sentuhan tengah adalah informasi kedalaman, bukan kepastian reaksi.',
      example: 'CE FVG 100–104 adalah 102.',
      lessonId: 'fvg-bisi-sibi-ce-50',
      matchExact: ['50% CE', 'Consequent Encroachment']
    },
    {
      id: 'ifvg',
      term: 'iFVG',
      fullName: 'Inversion Fair Value Gap',
      category: 'pdarray',
      simple: 'FVG yang gagal menurut aturan invalidasi dan menjadi kandidat perubahan fungsi pada sisi sebaliknya. Retest dan reaksi harus dinilai terpisah.',
      example: 'FVG bearish ditembus close di atas batas atasnya; kandidat iFVG bullish, belum jaminan support.',
      lessonId: 'model-ifvg-inversion',
      matchExact: ['iFVG']
    },
    {
      id: 'ob',
      term: 'OB',
      fullName: 'Order Block',
      category: 'pdarray',
      simple: 'Order Block: candle lawan arah atau rangkaian candle relevan sebelum dorongan yang mematahkan struktur menurut model. Batas zona harus didefinisikan.',
      example: 'Candle bearish sebelum dorongan bullish pembentuk break dapat menjadi kandidat bullish OB; bukan semua candle merah.',
      lessonId: 'order-block-valid-mean-threshold',
      matchExact: ['OB', 'Order Block']
    },
    {
      id: 'mt',
      term: 'Mean Threshold',
      fullName: 'Titik Tengah 50% Body Order Block (MT)',
      category: 'pdarray',
      simple: 'Mean Threshold: titik tengah batas OB yang dipilih. Model wick memakai high–low; model body memakai open–close. Jangan mencampur batas atau menyamakan dengan CE FVG.',
      example: 'Jika body OB punya open 2650 dan close 2646, MT body = 2648.',
      lessonId: 'order-block-valid-mean-threshold',
      matchExact: ['Mean Threshold']
    },
    {
      id: 'bb',
      term: 'Breaker Block (BB)',
      fullName: 'Breaker Block (kandidat perubahan fungsi)',
      category: 'pdarray',
      simple: 'Breaker Block: OB yang gagal dan menjadi kandidat fungsi berlawanan ketika struktur dan reaksi mendukung. Tidak setiap OB gagal otomatis breaker.',
      example: 'Bullish OB yang ditembus ke bawah dapat menjadi kandidat bearish breaker, retest bukan jaminan berhasil.',
      lessonId: 'breaker-mitigation-unicorn',
      matchExact: ['Breaker Block', 'Unicorn']
    },
    {
      id: 'ote',
      term: 'OTE',
      fullName: 'Optimal Trade Entry (62%–79% Fib)',
      category: 'pdarray',
      simple: 'Optimal Trade Entry: pita retracement yang dipakai model ICT, dengan 62%, 70,5% dan 79%. Sebagian alat menampilkan 61,8% dan 78,6%; gunakan satu konvensi konsisten.',
      example: 'Tarik A origin ke B ujung; 0% di B, 100% di A. OTE tidak menjamin pantulan atau R:R.',
      lessonId: 'premium-discount-equilibrium',
      matchExact: ['OTE']
    },
    {
      id: 'discount-premium',
      term: 'Discount / Premium',
      fullName: 'Posisi Harga di Bawah atau di Atas EQ',
      category: 'pdarray',
      simple: 'Posisi terhadap titik tengah range. Premium di atas EQ; discount di bawah EQ; outside range berarti harga di luar batas.',
      example: 'Harga premium bukan otomatis SELL dan discount bukan otomatis BUY. Periksa skala, struktur dan reaksi.',
      lessonId: 'premium-discount-equilibrium',
      matchExact: ['Equilibrium']
    },

    // ── Eksekusi & Risiko ────────────────────────────────────────────────────
    {
      id: 'rr',
      term: 'R:R',
      fullName: 'Risk to Reward Ratio',
      category: 'eksekusi',
      simple: 'Perbandingan risiko terencana dan potensi imbal hasil setelah memperhitungkan biaya. R:R bukan ukuran tunggal profitabilitas.',
      example: 'Risiko bersih 10 dolar dan imbal hasil bersih 25 dolar setara 1:2,5; win rate, biaya dan realisasi tetap menentukan hasil.',
      lessonId: 'sl-struktural-napas-spread-tp',
      matchExact: ['R:R']
    },
    {
      id: 'bep',
      term: 'BEP',
      fullName: 'Breakeven Point (SL di Harga Entry)',
      category: 'eksekusi',
      simple: 'Break-even berarti hasil bersih mendekati nol setelah biaya. Memindahkan SL ke entry tidak menjamin bebas risiko karena spread, komisi, gap dan slippage.',
      example: 'Hitung harga break-even sesuai arah, biaya dan eksekusi aktual.',
      lessonId: 'manajemen-trade-partial-bep-notrade',
      matchExact: ['BEP']
    },
    {
      id: 'smr',
      term: 'SMR / Turtle Soup',
      fullName: 'Smart Money Reversal',
      category: 'eksekusi',
      simple: 'Model reaksi setelah sweep level penting yang mengamati perubahan struktur atau delivery; tidak otomatis terjadi setelah setiap sweep.',
      example: 'Nilai bukti konfirmasi dan risiko sebelum mempertimbangkan simulasi entry.',
      lessonId: 'model-turtle-soup-smr',
      matchExact: ['Turtle Soup', 'SMR']
    },

    // ── ICT Lanjutan ─────────────────────────────────────────────────────────
    {
      id: 'bpr',
      term: 'BPR',
      fullName: 'Balanced Price Range',
      category: 'lanjutan',
      simple: 'Balanced Price Range: bagian irisan antara FVG bullish dan bearish yang saling bertumpuk pada acuan yang sama.',
      example: 'Jika FVG 100–104 dan 102–106, irisan BPR 102–104. Reaksi belum pasti.',
      lessonId: 'bpr-nwog-ndog-imbalance',
      matchExact: ['BPR']
    },
    {
      id: 'nwog-ndog',
      term: 'NWOG / NDOG',
      fullName: 'New Week / New Day Opening Gap',
      category: 'lanjutan',
      simple: 'Opening gap antara sesi sebelumnya dan sesi yang dibuka kembali pada pasar/data yang relevan. Pastikan jam dan feed benar.',
      example: 'Ukur gap dari close sebelumnya ke open berikutnya; tidak semua gap akan terisi.',
      lessonId: 'bpr-nwog-ndog-imbalance',
      matchExact: ['NWOG', 'NDOG']
    },
    {
      id: 'smt',
      term: 'SMT',
      fullName: 'Smart Money Technique (Divergence Antar Aset)',
      category: 'lanjutan',
      simple: 'Divergence struktur dua aset yang berkaitan, dibandingkan pada timeframe dan jendela waktu yang sama. Tidak membuktikan manipulasi atau arah berikutnya.',
      example: 'Gold membuat LL, Silver tidak melewati low pembanding pada periode sama; kandidat divergence untuk dianalisis.',
      lessonId: 'smt-divergence-gold',
      matchExact: ['SMT']
    },
    {
      id: 'mmxm',
      term: 'MMXM',
      fullName: 'Market Maker Buy / Sell Model (MMBM / MMSM)',
      category: 'lanjutan',
      simple: 'Peta utuh satu siklus perjalanan harga: Konsolidasi Awal → Penurunan/Kenaikan ke HTF POI → Reversal (SMR) → Distribusi balik ke Konsolidasi Awal.',
      example: 'Membantu melihat posisi kita sekarang ada di sisi kiri kurva (menuju POI) atau sisi kanan (menuju target).',
      lessonId: 'mmxm-market-maker-model',
      matchExact: ['MMXM', 'MMBM', 'MMSM']
    },
    {
      id: 'ipda',
      term: 'IPDA',
      fullName: 'Interbank Price Delivery Algorithm (Lookback 20/40/60)',
      category: 'lanjutan',
      simple: 'Kerangka referensi ICT yang mengamati ekstrem periode lihat-balik seperti 20, 40 atau 60 hari perdagangan. Tidak membuktikan algoritma pasar yang sebenarnya.',
      example: 'Gunakan data hari selesai dan tandai high/low sebagai kandidat acuan, bukan kepastian.',
      lessonId: 'ict-macros-weekly-ipda',
      matchExact: ['IPDA']
    },
    {
      id: 'crt',
      term: 'CRT',
      fullName: 'Candle Range Theory',
      category: 'lanjutan',
      simple: 'Kerangka yang mengamati range candle, sapuan batas dan kemungkinan ekspansi. Pola tidak selalu selesai sesuai arah yang diperkirakan.',
      example: 'Jika candle kedua sweep low dan close kembali, amati bukti berikutnya tanpa langsung menentukan entry.',
      lessonId: 'stdev-crt-profiling',
      matchExact: ['CRT']
    }
  ]);

  const termMap = new Map();
  const aliasMap = new Map();

  for (const item of TERMS) {
    termMap.set(item.id, item);
    aliasMap.set(item.id.toLowerCase(), item);
    aliasMap.set(item.term.toLowerCase(), item);
    for (const m of item.matchExact || []) {
      aliasMap.set(m.toLowerCase(), item);
    }
  }

  // Build single regex sorted longest-first for safe inline annotation
  const exactTokenPairs = [];
  for (const item of TERMS) {
    for (const tok of item.matchExact || []) {
      exactTokenPairs.push({ tok, id: item.id });
    }
  }
  exactTokenPairs.sort((a, b) => b.tok.length - a.tok.length);

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  const INLINE_MATCH_RE = exactTokenPairs.length
    ? new RegExp(
        `(?<![A-Za-z0-9_/-])(${exactTokenPairs.map((p) => escapeRegex(p.tok)).join('|')})(?![A-Za-z0-9_])`,
        'g'
      )
    : null;

  const TOKEN_TO_ID = new Map(exactTokenPairs.map((p) => [p.tok, p.id]));

  function lookupTerm(key) {
    const clean = String(key || '').trim();
    if (!clean) return null;
    return termMap.get(clean) || aliasMap.get(clean.toLowerCase()) || null;
  }

  function filterGlossary(query, category) {
    const cat = String(category || 'all').trim().toLowerCase();
    const q = String(query || '').trim().toLowerCase();
    return TERMS.filter((item) => {
      if (cat && cat !== 'all' && item.category !== cat) return false;
      if (!q) return true;
      const hay = `${item.term} ${item.fullName} ${item.simple} ${item.example} ${(item.matchExact || []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }

  /**
   * Annotate already-escaped + markdown-formatted HTML by wrapping the FIRST occurrence
   * of each recognized ICT term/acronym per paragraph in a clickable <button>.
   * Strictly skips HTML tags, <code>...</code> spans, and existing <button> elements.
   */
  function annotateTermsHtml(safeHtml) {
    if (!safeHtml || !INLINE_MATCH_RE) return String(safeHtml || '');
    const seenIds = new Set();
    // Tokenize into HTML tags / code spans / plain text chunks
    const chunks = String(safeHtml).split(/(<code\b[^>]*>[\s\S]*?<\/code>|<button\b[^>]*>[\s\S]*?<\/button>|<[^>]+>)/gi);
    return chunks
      .map((chunk) => {
        if (!chunk || chunk.startsWith('<')) return chunk;
        return chunk.replace(INLINE_MATCH_RE, (matched) => {
          const id = TOKEN_TO_ID.get(matched);
          if (!id || seenIds.has(id)) return matched;
          seenIds.add(id);
          const item = termMap.get(id);
          const titleAttr = item ? `${item.term} — ${item.fullName}` : matched;
          const escTitle = titleAttr.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
          return `<button type="button" class="acd-term-btn" data-glossary-term="${id}" title="${escTitle}" aria-label="Lihat arti istilah ${escTitle}">${matched}</button>`;
        });
      })
      .join('');
  }

  /**
   * Split long dense paragraphs into crisp, book-like readable blocks without
   * mutating underlying data or breaking markdown/numbers/quotes.
   * Returns an array of blocks: { type: 'p', text } | { type: 'list', items: string[] }
   */
  function splitReadableParagraph(rawText, options) {
    const text = String(rawText || '').trim();
    if (!text) return [];
    const opts = options || {};
    const maxLen = Math.max(200, Number(opts.maxLen) || 285);
    const minChunk = Math.max(45, Number(opts.minChunk) || 65);

    // 1. Detect inline numbered list inside a single paragraph: "1. **...** ... 2. **...**"
    const numberedListMatch = text.match(/^(.*?)(?:^|\s)1\.\s+([\s\S]+)$/);
    if (numberedListMatch && /\s2\.\s+/.test(text)) {
      const lead = (numberedListMatch[1] || '').trim();
      const rest = `1. ${numberedListMatch[2]}`.trim();
      const items = rest
        .split(/(?:^|\s)(?=\d+\.\s+(?:\*\*|[A-Z]))/)
        .map((s) => s.replace(/^\d+\.\s+/, '').trim())
        .filter(Boolean);
      if (items.length >= 2) {
        const blocks = [];
        if (lead) blocks.push({ type: 'p', text: lead });
        blocks.push({ type: 'list', items });
        return blocks;
      }
    }

    // Short/medium paragraphs stay untouched
    if (text.length <= maxLen) {
      return [{ type: 'p', text }];
    }

    // 2. Find safe sentence boundaries (ignore decimals, abbreviations, inside **bold** or quotes)
    const boundaries = [];
    let inBold = false;
    let inCode = false;
    let parenDepth = 0;
    let quoteOpen = false;

    for (let i = 0; i < text.length - 1; i += 1) {
      const ch = text[i];
      const next = text[i + 1];
      if (ch === '`') {
        inCode = !inCode;
        continue;
      }
      if (inCode) continue;
      if (ch === '*' && next === '*') {
        inBold = !inBold;
        i += 1;
        continue;
      }
      if (ch === '(') parenDepth += 1;
      else if (ch === ')' && parenDepth > 0) parenDepth -= 1;
      else if (ch === '"') quoteOpen = !quoteOpen;

      if (inBold || parenDepth > 0 || quoteOpen) continue;

      if ((ch === '.' || ch === '!' || ch === '?') && next === ' ') {
        // Avoid splitting after decimal/abbreviations like "mis." or "No." or "1."
        const before = text.slice(Math.max(0, i - 6), i + 1);
        if (/(?:mis|dll|dsb|dst|no|dr|mr|vs|s\.d)\.$|\b\d+\.$/i.test(before)) continue;
        // Check that after space starts a new sentence (capital, **bold**, quote, digit)
        const after = text.slice(i + 2, i + 5);
        if (!/^(?:\*\*|"|“|\*|[A-Z0-9])/.test(after)) continue;
        boundaries.push(i + 1);
      }
    }

    if (!boundaries.length) {
      return [{ type: 'p', text }];
    }

    // Partition greedily into balanced chunks <= maxLen (or split near midpoint for 2-way split)
    const targetParts = text.length > maxLen * 1.85 ? 3 : 2;
    const idealStep = text.length / targetParts;
    const result = [];
    let start = 0;

    for (let part = 1; part < targetParts; part += 1) {
      const idealPos = idealStep * part;
      let best = -1;
      let bestDist = Infinity;
      for (const b of boundaries) {
        if (b - start < minChunk) continue;
        if (text.length - b < minChunk) continue;
        const dist = Math.abs(b - idealPos);
        if (dist < bestDist) {
          bestDist = dist;
          best = b;
        }
      }
      if (best > start) {
        result.push(text.slice(start, best).trim());
        start = best;
      }
    }

    const tail = text.slice(start).trim();
    if (tail) result.push(tail);

    return result.filter(Boolean).map((p) => ({ type: 'p', text: p }));
  }

  return Object.freeze({
    CATEGORIES,
    TERMS,
    lookupTerm,
    filterGlossary,
    annotateTermsHtml,
    splitReadableParagraph
  });
});
