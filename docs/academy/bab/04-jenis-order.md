# Bab 04 · Masuk sekarang atau menunggu harga?
<!-- jenis-order@1 -->
> Pilih perintah yang sesuai dengan arah transaksi dan letak harga pemicu, lalu periksa bagaimana perintah itu diisi.

## Kalimat sebelum tombol

Ada dua orang melihat emas di harga yang sama. Keduanya ingin BUY. Yang satu berkata, “Saya mau beli kalau harganya turun ke 2.396.” Yang lain berkata, “Saya baru mau beli kalau harganya naik sampai 2.404.” Kalau hanya menulis BUY di catatan, kamu kehilangan perbedaan paling penting.

Kita pakai kuotasi demo Bid 2.400,00 dan Ask 2.400,25. Ada tiga keadaan yang perlu dibedakan.

- Kamu meminta transaksi sekarang pada harga yang tersedia. Ini **market order**. Harga yang benar-benar didapat bisa berbeda dari yang terlihat saat menekan tombol.
- Kamu menitipkan syarat kepada broker untuk kemudian hari. Ini **pending order**. Selama belum terisi, masih ada pesanan yang perlu dipantau, tetapi belum ada posisi dari pesanan itu.
- Broker melaporkan pelaksanaan sebagian atau seluruh volume. Setiap pelaksanaan disebut **deal**. Baru dari sini kamu dapat memeriksa harga masuk sebenarnya dan posisi yang terbentuk atau berubah.

Bayangkan memesan sepuluh unit tetapi baru mendapat enam. Kalau kamu menghitung risiko hanya dari enam unit, periksa dulu apakah empat sisanya masih menunggu untuk terisi.

## Mulai dari sisi harga yang dipakai

Orang pertama meminta membeli lebih murah daripada Ask 2.400,25. Ia memilih **Buy Limit** di 2.396. Batas itu menyatakan harga tertinggi yang mau ia bayar. Orang kedua menunggu kenaikan sebagai pemicu pembelian. Ia memilih **Buy Stop** di 2.404. Ketika pemicu tercapai, transaksi dapat terlaksana lebih tinggi, misalnya 2.404,20 jika harga meloncat.

Balik ke sisi jual. Sekarang bandingkan dengan Bid 2.400,00.

| Tujuan dalam simulasi | Jenis | Harga yang diawasi |
|---|---|---|
| Beli lebih rendah | Buy Limit | Ask ≤ 2.396 |
| Beli setelah naik | Buy Stop | Ask ≥ 2.404 |
| Jual lebih tinggi | Sell Limit | Bid ≥ 2.404 |
| Jual setelah turun | Sell Stop | Bid ≤ 2.396 |

Perhatikan satu harga 2.404. Untuk orang yang ingin membeli, itu pemicu kenaikan. Untuk orang yang ingin menjual, itu harga jual yang lebih tinggi. Begitu arah berubah, nama pesanannya berubah juga.

!sim order

Cobalah harga tepat di antara Bid dan Ask. Jika kamu ingin membeli, harga itu lebih rendah dari Ask. Jika ingin menjual, harga itu lebih tinggi dari Bid. Ini baru klasifikasi. Batas jarak minimum, langkah harga dan aturan broker dapat membuat order sedekat itu ditolak.

## Tersentuh belum tentu terisi

Kembali ke Buy Limit 2.396. Di grafik Bid, angka terendah 2.395,95. Saat itu Ask masih 2.396,35. Apakah pesananmu sudah harus terisi? Harga untuk membeli belum turun ke 2.396. Bahkan jika harga pemicu sudah terpenuhi, ketersediaan transaksi, ketentuan akun dan kebijakan pengisian turut menentukan hasilnya.

Order limit menjaga batas harga, tetapi berisiko tidak terisi. Order stop biasa mengaktifkan permintaan pada ambang harga, dengan risiko mendapat harga berbeda. Selisih harga yang diharapkan dengan pelaksanaan nyata disebut **slippage**. MT5 juga mengenal *stop limit*, yang setelah pemicunya tercapai memasang limit. Untuk latihan pertama, cukup kenali mengapa kata kedua itu mengubah kemungkinan terisi.

Jangan tertukar dengan **Stop Loss (SL)** yang bertugas menutup posisi saat risiko mencapai batas rencana. **Take Profit (TP)** juga untuk keluar, di sisi sasaran keuntungan. Pada contoh kontrak dua sisi, BUY ditutup dengan Bid, SELL ditutup dengan Ask. Harga SL yang dipasang tidak menjamin hasil akhir persis pada angka tersebut.

## Periksa tanpa menekan kirim

Buka formulir saja pada akun yang jelas bertanda demo. Cocokkan simbol dan volume dalam lot. Pilih jenis pesanan, periksa harga pemicu bila ada, batas kerugian, sasaran dan masa berlaku. Jika rencanamu hanya untuk pagi ini, pesanan yang belum kedaluwarsa sore nanti masih bisa aktif. Batalkan pesanan yang alasannya sudah hilang dan pastikan status pembatalannya diterima.

Kalau aplikasi sempat kehilangan sambungan setelah kamu mengirim permintaan, periksa daftar pesanan, posisi dan riwayat lebih dahulu. Menekan ulang sebelum tahu statusnya bisa menggandakan risiko. Pada latihan ini kita tidak perlu mengirim apa pun.

## Praktik · Pesanan untuk layar yang sama

Simulasi MT5 dua sisi. Bid 2.425,00, Ask 2.425,30. Anggap jarak dan langkah harga memenuhi syarat. Baca setiap rencana secara terpisah.

1. Beli hanya jika Ask turun ke 2.420. | Buy Limit | Market Buy | Buy Stop
2. Jual bila Bid turun melewati 2.419. | Sell Limit | Sell Stop | Buy Limit
3. Jual pada 2.431 atau lebih tinggi. | Sell Limit | Buy Stop | Sell Stop
4. Buy Stop 2.429 masih menunggu. Bid 2.428,90 dan Ask 2.429,20. Apa yang sudah terpenuhi? | Pengisian pasti di 2.429 | Batas Bid untuk jual | Pemicu pembelian
5. Batas waktu rencana berakhir dan limit belum terisi. Apa yang perlu diperiksa? | Penutupan posisi baru | Pembatalan pesanan | Pengurangan saldo akibat SL

<details>
<summary>Periksa setiap instruksi</summary>

1. A · Kamu membatasi harga beli di bawah Ask. Buy Stop akan dipakai untuk kenaikan.
2. B · Menjual setelah Bid turun memerlukan Sell Stop. Sell Limit menunggu harga jual lebih tinggi.
3. A · Harga yang diminta berada di atas Bid dan menjadi batas minimal harga jual.
4. C · Ask sudah melewati pemicu. Laporan deal diperlukan untuk mengetahui harga dan volume aktual.
5. B · Periksa pembatalan atau kedaluwarsa, lalu pastikan tidak ada pengisian yang berlomba dengan permintaan batal.

</details>

## Uji paham

1. Kamu ingin membeli sekarang dan menerima kemungkinan harga bergeser. Pilih perintahnya. | Buy Limit | Market Buy | Buy Stop
2. Dari Ask 2.412, permintaan membeli setelah Ask mencapai 2.415 memakai apa? | Buy Limit | Sell Limit | Buy Stop
3. Buy Limit di 2.402. Bid menyentuh 2.402, Ask terendah 2.402,20. Mengapa belum terpicu? | Ask masih di atas limit | TP terlalu dekat | Bid belum melewati level
4. Ketika harga melompati pemicu Sell Stop, apa yang dapat terjadi? | Terisi lebih rendah | Berubah menjadi Sell Limit | Harga terkunci di pemicu
5. Tiket tampak hilang sesudah jaringan putus. Langkah pertama? | Ganti jenis order dahulu | Periksa status di server | Ulangi dengan volume sama

<details>
<summary>Periksa perbedaan pemicu dan pelaksanaan</summary>

1. B/1 · Market meminta pelaksanaan sekarang. Dua alternatif memasang syarat harga untuk nanti.
2. C/2 · Harga pemicu beli di atas Ask sekarang. Sell Limit bisa berada pada angka yang sama, namun arahnya jual.
3. A/3 · Pada contoh ini sisi yang bisa kamu beli belum mencapai batas. Melihat grafik Bid saja dapat menyesatkan.
4. A/3 · Stop biasa memicu transaksi pada kondisi yang tersedia. Harga jual berikutnya dapat lebih rendah.
5. B/4 · Konfirmasi yang tidak tampil di ponsel belum berarti server menolak permintaan. Cek pesanan, posisi dan riwayat.

</details>

<details>
<summary>Catatan untuk peninjau</summary>
MT5 Basic Principles dan Executing Trades. Contoh OTC dua sisi. Ketentuan produk bursa dan kebijakan eksekusi dapat berbeda.
</details>
