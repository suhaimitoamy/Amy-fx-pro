# Bab 08 · Dasar Manajemen Risiko dan Akun Demo
<!-- risiko-demo@4 -->
<!-- evaluasi-level -->
> Memahami batas kerugian, ukuran posisi, risiko gabungan dan tujuan latihan demo.

Trading selalu melibatkan kemungkinan memperoleh keuntungan dan mengalami kerugian. Pengetahuan mengenai chart tidak menghilangkan ketidakpastian arah harga. Manajemen risiko diperlukan untuk menentukan seberapa besar konsekuensi yang dapat diterima sebelum suatu keputusan dibuat.

## 8.1 Pengertian Risiko Transaksi

Risiko transaksi adalah kemungkinan terjadinya kerugian akibat keputusan membuka posisi.

Batas risiko yang direncanakan tidak sama dengan margin bebas pada akun. Margin bebas berkaitan dengan dana yang tersedia sebagai jaminan. Batas risiko berkaitan dengan kerugian yang bersedia ditanggung berdasarkan rencana.

Oleh karena itu, kemampuan membuka suatu posisi belum tentu berarti posisi tersebut sesuai dengan kemampuan menanggung kerugian.

!illustration margin-vs-risk

## 8.2 Menentukan Risiko Sebelum Transaksi

Perencanaan risiko diawali dengan menentukan kondisi yang membuat alasan memegang posisi tidak berlaku lagi. Kondisi tersebut menjadi dasar penetapan batas keluar, yang dapat dibantu dengan instruksi Stop Loss.

Jarak antara harga masuk dan harga keluar yang direncanakan kemudian dikaitkan dengan ukuran posisi. Dalam kontrak emas yang menggunakan dolar per troy ounce, risiko kotor sederhana dapat dihitung melalui hubungan berikut.

**Risiko kotor = Jarak harga × Jumlah troy ounce**

Biaya transaksi yang belum tercermin pada harga masuk dan keluar juga perlu diperhitungkan. Penggunaan harga Bid dan Ask yang sebenarnya sudah mencakup pengaruh kedua sisi harga, sehingga spread tidak boleh dihitung dua kali.

!illustration risk-flow

!illustration risk-position-size

Apabila ukuran transaksi minimum membuat risiko terlalu besar dibandingkan batas yang direncanakan, keputusan untuk tidak membuka posisi merupakan bagian dari pengelolaan risiko. Menaikkan leverage tidak mengurangi risiko harga pada ukuran posisi yang sama.

## 8.3 Batas Rencana dan Risiko Sebenarnya

Stop Loss membantu menentukan batas keluar yang direncanakan. Namun, hasil penutupan tidak selalu sama dengan harga Stop Loss. Ketika harga melompat atau transaksi tidak tersedia pada harga tertentu, posisi dapat ditutup pada harga pelaksanaan yang berbeda.

Akibatnya, kerugian sebenarnya dapat melampaui perkiraan awal.

!illustration stop-slippage

Risiko juga dapat bertambah ketika beberapa posisi dan pending order terbuka atau aktif secara bersamaan.

Penilaian risiko perlu memperhitungkan kemungkinan kerugian gabungan, khususnya jika beberapa posisi bergantung pada pergerakan instrumen yang sama.

!illustration combined-risk

## 8.4 Fungsi Akun Demo dalam Pembelajaran

Akun demo memungkinkan trader berlatih menggunakan dana virtual. Tujuannya meliputi pemahaman prosedur transaksi, pembacaan chart, perhitungan risiko dan evaluasi kedisiplinan.

Ketika hasil latihan ditinjau, terdapat perbedaan antara hasil transaksi dan kualitas keputusan. Keuntungan yang diperoleh dengan melanggar batas risiko tidak membuktikan bahwa prosedur yang digunakan telah benar.

Sebaliknya, suatu keputusan dapat dibuat sesuai rencana tetapi tetap menghasilkan kerugian karena arah harga tidak dapat dipastikan.

!illustration demo-process

Dana untuk kebutuhan hidup, pembayaran utang dan pengeluaran penting tidak seharusnya digunakan untuk belajar menanggung risiko uang sungguhan. Kondisi eksekusi, biaya dan tekanan emosi pada akun real dapat berbeda dari akun demo.

## 8.5 Kesiapan Melanjutkan Level

Fondasi trading meliputi pemahaman harga, kontrak, ukuran posisi, jenis order, candlestick, timeframe, zona waktu dan risiko. Seluruhnya saling berhubungan.

Sebelum melanjutkan ke struktur pasar, pemahaman dasar perlu diperiksa melalui evaluasi Level 1. Evaluasi tersebut menggunakan kasus pembelajaran dan bukan rekomendasi untuk membuka transaksi.

## Praktik · Evaluasi Level 1

### Latihan terapan

Kerjakan soal berikut menggunakan asumsi yang tertulis. Semua angka transaksi adalah simulasi tanpa perubahan harga pelaksanaan, kecuali bila disebutkan. Tidak ada transaksi yang dikirim ke broker.

1. XAU/USD menunjukkan harga emas dalam satuan apa? | Saldo akun | USD per troy ounce | Rupiah per gram
2. Bid $2.400,00 dan Ask $2.400,30. Berapa spread dalam dolar per oz? | #USD
3. 0,01 lot pada kontrak 100 oz per lot mewakili berapa oz? | #oz
4. BUY 1 oz dibuka pada Ask $2.400,30 dan ditutup pada Bid $2.401,00. Berapa hasil kotor tanpa biaya lain? | #USD
5. Trader ingin membeli pada Ask yang lebih rendah dari Ask sekarang. Jenis pending order mana yang sesuai? | Sell Limit | Buy Limit | Buy Stop
6. Tiga candle M5 pada soal ini mulai 23.45, 23.50 dan 23.55. Kapan M15 tersebut selesai? | 00.05 tanggal 31 Des | 23.55 tanggal 30 Des | 00.00 tanggal 31 Des
7. Candle M5 mempunyai Open 3540,493 dan Close 3539,504. Jenis candle apa itu? | Bullish | Doji | Bearish
8. NY memakai EST. Pukul 17.00 New York menjadi pukul berapa WITA? | 06.00 esok | 17.00 hari yang sama | 05.00 esok
9. Risiko terencana $3,50 melewati batas latihan $2. Apa tindakan yang sesuai dengan rencana? | Naikkan leverage | Lewatkan transaksi | Perlebar stop
10. Balance $100, floating loss $5, margin terpakai $24; tanpa kredit atau biaya tambahan. Berapa free margin? | #USD

<details>
<summary>Pembahasan latihan Level 1</summary>

1. B · XAU/USD menyatakan nilai emas per troy ounce dalam dolar Amerika Serikat.
2. 0.3 · Ask dikurangi Bid, yaitu 2400,30 − 2400,00.
3. 1 · Lot dikalikan ukuran kontrak: 0,01 × 100.
4. 0.7 · Untuk posisi BUY, harga jual akhir dikurangi harga beli awal; jangan mengurangi spread sekali lagi.
5. B · Buy Limit menunggu kemungkinan pembelian pada harga yang lebih rendah atau lebih baik.
6. C · Periode M15 yang mulai 23.45 berlangsung sampai 00.00, dengan perubahan tanggal.
7. C · Close lebih rendah daripada open, sehingga bearish.
8. A · EST ke WITA adalah +13 jam. 17.00 + 13 jam = 06.00 keesokan hari.
9. B · Risiko terencana melampaui batas; leverage tidak mengubah kerugian per unit harga pada volume yang sama.
10. 71 · Equity 100 − 5 = 95, lalu free margin 95 − 24 = 71.

</details>

## Uji paham · Level 1

1. Jika harga emas tidak berubah setelah membuka SELL, mengapa posisi dapat langsung negatif? | Karena penutupan SELL memakai Ask, pembukaannya memakai Bid | Karena candle belum terbentuk | Penyebabnya pasti leverage
2. Lot tetap sama dan leverage dinaikkan. Dalam model margin sederhana, apa yang berubah? | Stop Loss otomatis mengecil | Kebutuhan margin dapat berkurang, risiko perubahan harga tetap | Jumlah oz bertambah
3. Harga telah menyentuh pemicu sebuah stop order. Apa yang harus dipahami? | Candle wajib menutup dulu | Harga pelaksanaan dapat berbeda dari pemicu | Selalu terisi persis di harga pemicu
4. M5 sudah tutup, tetapi M15 yang merangkumnya masih berjalan. Pernyataan yang tepat? | M15 juga pasti tutup | Semua timeframe harus menampilkan warna yang sama | M15 belum memberikan konfirmasi penutupannya sendiri
5. Mengapa akun demo digunakan dalam pembelajaran? | Untuk menghindari kebutuhan menghitung risiko | Untuk menjamin keuntungan akun real | Untuk melatih prosedur dan disiplin menggunakan dana virtual

<details>
<summary>Pembahasan kuis Level 1</summary>

1. A/1 · BUY dan SELL sama-sama dipengaruhi oleh perbedaan harga yang digunakan untuk membuka dan menutup posisi.
2. B/2 · Untuk ukuran posisi yang tetap, leverage dapat mengubah margin, bukan sensitivitas P/L terhadap harga.
3. B/2 · Stop order biasa menggunakan pemicu; harga pelaksanaan dapat berbeda karena kondisi pasar dan aturan eksekusi.
4. C/3 · Setiap timeframe mempunyai batas interval dan penutupan sendiri.
5. C/4 · Demo membantu melatih prosedur; hasilnya bukan jaminan keberhasilan di akun real.

</details>


