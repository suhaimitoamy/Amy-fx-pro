# Bab 02 · Dua harga di layar, satu hasil transaksi
<!-- bid-ask@1 -->
> Ikuti satu transaksi dari harga masuk sampai harga keluar, lalu ubah selisihnya ke satuan yang tepat.

## Mengapa posisi yang baru dibuka bisa merah?

Kamu baru menekan BUY di akun demo. Grafik hampir diam, tetapi angka hasil sudah berwarna merah. Sebelum menyimpulkan bahwa grafik salah, bayangkan loket valuta asing. Saat kamu membeli dolar, kamu membayar harga jual loket. Kalau langsung kamu kembalikan, loket membelinya dengan harga yang lebih rendah.

Begitu juga pada contoh kuotasi emas dua sisi ini. Lihat dari sisi **kamu**.

| Tindakan sekarang | Nama harga | USD per oz |
|---|---|---|
| Menjual | Bid | 2.400,00 |
| Membeli | Ask | 2.400,30 |

BUY dibuka dengan membeli di Ask 2.400,30. Jika langsung ditutup, kamu menjual di Bid 2.400,00. Selisih 0,30 dolar per oz itulah pengurang hasil saat ini. Jarak Ask dikurangi Bid disebut **spread**.

Balik arah. Untuk membuka SELL, kamu menjual di Bid 2.400,00. Kalau langsung ditutup, kamu membeli di Ask 2.400,30. Hasilnya juga negatif 0,30 per oz. Jadi jangan menghafal warna tombol. Sebutkan dulu tindakan yang perlu dilakukan.

## Bergerak benar, hasil masih kecil

Kita lanjutkan BUY tadi. Beberapa saat kemudian Bid menjadi 2.400,20 dan Ask menjadi 2.400,50. Keduanya naik 0,20. Harga yang bisa kamu terima saat menjual masih 0,10 di bawah harga belimu. Saat Bid mencapai 2.400,30, selisih transaksi tepat nol sebelum komisi atau biaya lain.

Sekarang gunakan angka keluar yang berbeda.

| Catatan BUY satu oz | Harga |
|---|---|
| Beli pada Ask awal | 2.400,30 |
| Jual pada Bid akhir | 2.401,00 |
| Hasil sebelum biaya lain | +0,70 |

Jika kamu kembali mengurangi 0,30 dari hasil itu, kamu mengenakan spread dua kali. Harga nyata yang dipakai saat membeli dan menjual sudah memperhitungkan kedua sisi. Nanti ketika menilai rencana dengan satu garis acuan saja, kita perlu membuat estimasi biaya yang belum masuk.

## Grafik mana yang kamu lihat?

Pada banyak grafik kontrak ritel, garis yang terlihat adalah Bid. Periksa pengaturan simbol. Ada pula grafik berdasarkan harga transaksi terakhir (*Last*). Jangan menyimpulkan Ask dari warna candle.

Coba gunakan penggeser. Kita pertahankan Bid sambil mengubah jarak kedua harga. Perhatikan apa yang terjadi pada biaya untuk menutup SELL.

!sim spread

Misalkan Bid tetap 2.400,00. Ketika spread melebar dari 0,25 ke 0,80, Ask naik dari 2.400,25 ke 2.400,80. Posisi SELL yang akan kamu tutup kini membutuhkan harga beli lebih mahal walaupun garis Bid tampak tenang. Inilah salah satu alasan mengapa batas penutupan SELL bisa terpicu tanpa tersentuh garis yang sedang kamu amati.

## Tiga satuan yang sering tertukar

Bayangkan dua layar menampilkan perubahan harga yang sama persis, dari 2.400 ke 2.401. Layar pertama memakai dua angka desimal. Langkah pada digit terakhir sebesar 0,01 disebut satu **point** pada contoh ini. Perubahan satu dolar berarti 100 point. Layar kedua memakai tiga desimal sehingga point bernilai 0,001 dan perubahan yang sama terbaca 1.000 point.

Lalu ada **tick size**, langkah perubahan harga yang diperbolehkan untuk instrumen. Simbol bisa menampilkan dua desimal tetapi hanya menerima perubahan kelipatan 0,05. Tampilan 2.400,03 dapat ditulis dengan dua desimal, namun tidak cocok dengan tangga harga tersebut.

**Pip** adalah satuan percakapan yang memerlukan kesepakatan. Pada EUR/USD lazim dipakai 0,0001. Pada contoh emas di Academy, bila kita menyebut pip, patokannya 0,10 dolar per oz. Dengan patokan ini perubahan 2.400,00 ke 2.401,00 sama dengan 10 pip. Broker atau komunitas lain bisa memakai definisi berbeda. Untuk menghindari salah ukuran, catat selisih harga aslinya terlebih dahulu.

Jika kamu mendengar “rugi 30 point”, ada dua hal yang belum kamu ketahui. Berapa nilai satu point pada simbol itu dan seberapa besar posisi yang dipegang? Kita akan menjawab yang kedua di bab berikutnya.

## Praktik · Selidiki hasil SELL

Dalam simulasi satu oz, posisi SELL dibuka ketika Bid 2.410,00 dan Ask 2.410,40. Saat ditutup, Bid 2.408,50 dan Ask 2.409,10. Tidak ada komisi atau selisih eksekusi. Satu point 0,01 dan satu pip 0,10.

1. Berapa spread saat masuk dalam point? | #point
2. Harga mana yang menutup posisi? | 2.409,10 | 2.408,50 | 2.410,40
3. Berapa hasil transaksi dalam dolar? | #USD
4. Berapa pip hasil tersebut untuk satu oz? | #pip
5. Mengapa memakai Bid awal dan Bid akhir menghasilkan angka terlalu tinggi? | Point berubah saat keluar | Biaya komisi hilang | Pembelian kembali memakai Ask

<details>
<summary>Telusuri harga di kedua sisi</summary>

1. 40 · Selisih awal 0,40 dibagi 0,01. Angka 60 point adalah spread saat keluar.
2. A · SELL ditutup dengan membeli. Gunakan Ask yang tersedia saat keluar.
3. 0.9 · Harga jual 2.410,00 dikurangi harga beli 2.409,10. Selisih 1,50 hanya mengukur perpindahan Bid.
4. 9 · Bagi 0,90 dengan 0,10. Membagi dengan 0,01 menghasilkan point.
5. C · Pada saat keluar, Ask lebih tinggi 0,60 daripada Bid. Selisih itu menjelaskan perbedaan kedua perhitungan.

</details>

## Uji paham

1. Tampil Bid 2.398,10 dan Ask 2.398,35. BUY pasar pada kuotasi ini memakai harga mana? | 2.398,25 | 2.398,10 | 2.398,35
2. BUY masuk 2.396,50. Bid kini 2.396,40 dan Ask 2.396,80. Berapa hasil per oz jika ditutup sekarang? | −0,10 | −0,40 | +0,30
3. Bid tetap dan spread bertambah. Harga untuk menutup SELL bergerak ke mana? | Turun | Naik | Tetap
4. Simbol punya point 0,01 dan tick size 0,05. Mana harga yang sejajar dengan langkah dari 2.400,00? | 2.400,05 | 2.400,09 | 2.400,02
5. Seseorang menyebut pergerakan 20 pip emas. Apa yang harus disepakati sebelum menghitung selisih harga? | Ukuran lot awal | Besar leverage akun | Nilai satu pip

<details>
<summary>Periksa alasannya</summary>

1. C/1 · BUY mengambil penawaran jual yang tersedia, yaitu Ask. Contoh menganggap harga tidak berubah selama eksekusi.
2. A/2 · Bid 2.396,40 dikurangi harga beli 2.396,50. Ask sekarang diperlukan untuk membeli, sedangkan kamu sedang menjual kembali.
3. B/3 · Ask sama dengan Bid ditambah spread. Jika Bid tetap, kenaikan spread seluruhnya masuk ke Ask.
4. A/4 · Hanya selisih 0,05 di antara pilihan yang merupakan kelipatan tick. Banyak digit tidak menjamin semua harga bisa dipesan.
5. C/4 · Dua puluh kali satuan harga memberi jarak. Lot baru diperlukan ketika jarak dikonversi ke nilai uang.

</details>

<details>
<summary>Catatan untuk peninjau</summary>
Acuan MT5 Price Data dan Basic Principles. Nilai pip emas 0,10 hanya konvensi contoh. Semua pengisian ilustratif.
</details>
