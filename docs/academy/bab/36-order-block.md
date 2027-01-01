# Bab 36 · Order Block dan Mean Threshold
<!-- order-block@3 -->
<!-- materi-saja -->
> Menemukan kandidat candle lawan yang relevan dengan displacement dan break struktur.

## 36.1 Berawal dari bukti break

Dalam pembacaan ICT, **Order Block (OB)** adalah kandidat area harga terkait dorongan yang berangkat dari candle atau kelompok candle yang relevan sebelum perubahan struktur. Bukan setiap candle merah di awal kenaikan adalah OB. Bukan pula setiap candle hijau di awal penurunan.

Untuk latihan yang dapat diulang, kita memakai satu konvensi: pilih candle terakhir yang berlawanan arah dalam jendela sekitar origin sampai sebelum candle penembus (boleh satu candle sebelum origin), kemudian validasi penutupan melewati struktur dan batas OB pada arah dorongan. Seleksi kualitas sweep, displacement, dan lokasi dilakukan kemudian. Konvensi ini bukan satu-satunya definisi ICT.

### Peran CISD dalam membaca kandidat OB

CISD dapat membantu mengenali perubahan dari dorongan naik menjadi dorongan turun, atau sebaliknya. Pada diagram, dua candle bullish berurutan dibuka di 104 dan 106. Ketika harga menutup di bawah 104 (open terendah rangkaian), kita mencatat CISD bearish sesuai konvensi latihan Bab 16. Namun protected low 100 belum ditembus: MSS bearish belum terkonfirmasi.

!illustration l5-cisd-ob

Pada panel kedua, candle berikutnya menutup kuat di bawah 100. Jika penembusan swing relevan memenuhi syarat displacement, barulah model Academy mencatat MSS bearish. ICT mengaitkan perubahan delivery dengan pembacaan order block. Dalam latihan ini, candle bullish terakhir menjadi kandidat bearish OB; validasinya tetap membutuhkan penutupan melewati struktur dan batas OB sesuai konvensi di atas. CISD bukan syarat entry tambahan dan tidak menggantikan aturan OB.

!illustration l5-ob-bull

Chart M15 tanggal 30 Desember berhenti pada pukul 23.00. High 3551,210 pada candle 22.15 sudah terkonfirmasi ketika candle 22.30 selesai. Swing low origin ada pada candle 22.30 di 3540,145. Candle 22.45 menutup di 3557,030 sehingga high struktur ditembus.

Candle turun terakhir dalam jendela latihan adalah 22.15. High 3551,210 dan low 3543,473 menjadi batas kandidat bullish OB **3543,473–3551,210** berdasarkan wick penuh. Baru setelah close 23.00 kita mencatatnya sebagai OB sesuai aturan latihan. Tidak menganggap kotak tersebut sah sejak 22.15.

## 36.2 Menandai bearish OB

!illustration l5-ob-bear

Perhatikan dorongan turun M15 sesudahnya. Origin high 3558,897 terbentuk pada 23.00. Candle naik terakhir yang relevan dalam jendela latihan adalah candle 22.45, dengan high 3558,681 dan low 3546,819.

Low struktur lama 3540,145 ditembus ketika candle 23.45 selesai (00.00 WITA), close 3537,700. Menurut konvensi latihan, kandidat bearish OB memakai area **3546,819–3558,681**. Kotak berasal dari candle naik, tetapi menunggu bukti dorongan turun. Origin dan candle OB tidak harus sama.

## 36.3 Wick, body dan Mean Threshold (MT)

!illustration l5-ob-anatomy

Pembacaan OB memiliki variasi batas. Ada model yang memakai rentang sumbu penuh, ada yang menggunakan open/close atau body. Diagram membandingkan candle yang sama: wick 100–106 dengan body 102–104,5. Titik tengah wick 103 dan titik tengah body 103,25.

Kita menggunakan titik tengah area yang **sudah dipilih** sebagai Mean Threshold (MT) dalam latihan ini. Pada OB bullish historis, MT wick = (3543,473 + 3551,210) ÷ 2 = 3547,3415. MT bukan harga yang pasti memantul. Ukur kedalaman kunjungan secara konsisten; jika model menetapkan batas menggunakan body, jangan memakai tengah wick diam-diam.

## 36.4 Break dan kandidat OB bukan selalu sah bersamaan

!illustration l5-ob-filter

Pada diagram, Swing High 108 sudah dikonfirmasi oleh candle kanan yang high-nya lebih rendah sebelum candle calon OB dengan high 109. Close 108,5 memang telah menembus struktur, tetapi belum menutup di atas 109. Dalam aturan ketat latihan, calon OB belum disahkan. Dengan close di atas 109, kedua syarat terpenuhi.

Pilih candle sesuai gerakan yang dipetakan, jangan menengok terlalu jauh untuk menemukan warna yang cocok. OHLC tidak membuktikan bahwa sebuah bank meninggalkan order tertentu, sehingga kotak hanya menandai calon area reaksi.

Rujukan: The Inner Circle Trader, ICT Mentorship Core Content Month 04 — Orderblocks.
