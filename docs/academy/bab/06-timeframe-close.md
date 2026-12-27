# Bab 06 · Kapan sebuah candle selesai?
<!-- timeframe-close@1 -->
> Susun satu M15 dari tiga M5 dan tentukan informasi yang tersedia pada detik keputusan.

## Mengapa dua grafik bisa berbeda warna?

Pukul 09.14 kamu membuka dua grafik emas dari sumber yang sama. Grafik lima menit menunjukkan harga turun. Grafik lima belas menit masih naik. Periksa titik awal yang dipakai masing-masing sebelum menganggap salah satunya terlambat.

Jangka waktu yang diwakili satu candle disebut **timeframe** atau TF. M1 merangkum satu menit, M5 lima menit, M15 lima belas menit. Huruf H menunjuk jam, misalnya H1 dan H4. D1 merangkum satu hari perdagangan dan W1 satu pekan. M5 menunjukkan berapa lama satu batang dibangun. Memperbesar gambar dengan dua jari hanya mengubah ukuran tampilannya.

Kita akan memakai jam WITA dan interval yang sejajar. Candle berlabel 09.00 pada grafik M5 **mulai** pukul 09.00. Ia mencakup harga sejak 09.00 sampai tepat sebelum 09.05. Perubahan yang waktunya persis 09.05 masuk ke interval berikutnya. Beberapa penyedia menampilkan waktu akhir, jadi periksa arti cap waktunya.

## Susun potongannya sendiri

Ini tiga candle M5 simulasi. Lihat betapa berbedanya pertanyaan “dimulai di mana?” dengan “sempat mencapai mana?”.

| Mulai | O | H | L | C |
|---|---|---|---|---|
| 09.00 | 100 | 104 | 99 | 103 |
| 09.05 | 103 | 108 | 102 | 107 |
| 09.10 | 107 | 108 | 101 | 102 |

!chart 100/104/99/103 103/108/102/107 107/108/101/102

Untuk membuat M15 mulai 09.00, ambil open paling awal yaitu 100. Telusuri semua high dan pilih yang terbesar, 108. Dari semua low ambil yang paling kecil, 99. Terakhir ambil close pada akhir potongan ketiga, 102. Hasil gabungannya **100, 108, 99, 102**.

Batang terakhir turun dari 107 ke 102. Seluruh lima belas menit masih naik dari 100 ke 102. Tidak ada pertentangan. Harga awal kedua pengamatan berbeda. Mengambil rata-rata tiga close akan membuat angka baru yang tidak mewakili harga akhir.

## Bekukan jam di 09.14

Sekarang tutupi angka akhir baris ketiga. Pada 09.14 harga sementara 106. Ada garis di 105 dan aturan latihan meminta **M15 ditutup di atas 105**. M5 kedua memang sudah ditutup di 107. Satu menit lagi harga bisa bertahan, turun, atau naik lebih jauh.

!sim clock

Ketika data lengkap untuk 09.15 tersedia, kita baru tahu hasil akhir 102. Garis 105 sempat dilampaui. Syarat close M15 di atas garis belum terpenuhi. Kalau kamu memutuskan berdasarkan 106 pada 09.14, artinya kamu memakai aturan lain, yaitu harga berjalan.

Harga bergerak yang menyentuh batas tetap berguna, misalnya untuk peringatan atau pengelolaan risiko. Stop yang sudah dipasang dapat bekerja selama candle terbentuk. Menunggu konfirmasi penutupan untuk analisis tidak menunda kewajiban melindungi posisi.

## Kapan penutupan belum bisa dibuktikan?

Bayangkan aplikasi kehilangan sambungan pada 09.08. Jam di ponsel sudah 09.16, tetapi candle terakhir yang masuk berasal dari 09.05. Waktu interval memang berlalu. Kita masih belum memegang rekaman lengkap. Periksa waktu data terakhir, status candle dari penyedia dan kesinambungan interval. Kadang tampilan baru menandai candle selesai ketika kuotasi berikutnya masuk.

Ada perbedaan antara tidak ada perdagangan selama jeda resmi dan ada rekaman yang hilang sewaktu pasar aktif. Jangan menambal keduanya dengan candle rekaan. Jika membangun H1 dari M15, pastikan empat slot berada pada **jam yang sama** dan memakai sumber serta sisi harga yang sama. Empat batang berurutan dari 09.15 sampai 10.15 tidak otomatis mewakili jam 09.00–10.00.

## Praktik · Apa yang diketahui pukul 14.12?

Simulasi satu sumber. Cap waktu adalah awal candle M5. Dua baris pertama final. Baris ketiga baru lengkap pada 14.15.

| Awal | O | H | L | C akhir |
|---|---|---|---|---|
| 14.00 | 50 | 55 | 49 | 54 |
| 14.05 | 54 | 56 | 48 | 49 |
| 14.10 | 49 | 53 | 47 | 52 |

1. Pada 14.12, berapa M5 dari kelompok ini yang seharusnya sudah selesai? | #batang
2. Pada 14.12, bagaimana status close M15 mulai 14.00? | Belum tersedia | Final di 49 | Final di 52
3. Setelah seluruh data diterima, apa OHLC M15 itu? | 49, 56, 47, 54 | 50, 56, 47, 52 | 50, 55, 49, 52
4. Jika baris kedua hilang, angka mana masih dapat diketahui dari dua baris yang tersisa? | High dan low seluruh interval | Seluruh OHLC final | Harga awal dan akhir

<details>
<summary>Ulangi dengan menutup baris yang belum tersedia</summary>

1. 2 · Penutupan pertama di 14.05 dan kedua di 14.10. Yang ketiga belum selesai.
2. A · 49 menutup M5 kedua. Harga akhir 52 belum boleh dipakai pada 14.12.
3. B · Open pertama 50, maksimum 56, minimum 47 dan close terakhir 52.
4. C · Baris awal dan akhir tetap memberi kedua ujung. Tanpa bagian tengah, kita tak bisa memastikan semua ekstrem meski hasilnya tampak masuk akal.

</details>

## Uji paham

1. M15 berlabel waktu buka 10.30. Kapan interval berikutnya dimulai? | 10.45 | 11.00 | 10.35
2. M5 terakhir turun tetapi M15 naik. Mengapa mungkin? | Sumber harga harus berbeda | M15 merata-ratakan tiga close | Harga awalnya berbeda
3. Tiga high M5 berturut-turut 21, 24 dan 22. Berapa high gabungan? | 21 | 22 | 24
4. Rencana menunggu H1 close di atas 120. Pukul 10.55 M5 terakhir sudah ditutup di 121. Keputusan untuk H1 mulai 10.00? | Gunakan close M5 | Tunggu H1 selesai | Batalkan seluruh jam
5. Empat M15 untuk membangun H1 dimulai 08.00, 08.15, 08.45 dan 09.00. Apa masalahnya? | Volume tiap slot berbeda | Satu slot hilang | Belum ada candle harian

<details>
<summary>Pembahasan waktu</summary>

1. A/1 · Tambahkan lima belas menit ke waktu awal pada interval yang dinyatakan.
2. C/2 · Penurunan lima menit belum tentu menghapus kenaikan sepuluh menit sebelumnya.
3. C/2 · High gabungan mengambil nilai tertinggi di semua potongan, termasuk yang di tengah.
4. B/3 · Syarat ditulis untuk jam penuh. Candle yang lebih pendek hanya memberi informasi sementara tentang jam itu.
5. B/4 · Tidak ada 08.30. Candle 09.00 berada di jam berikutnya dan tidak menggantikan slot tersebut.

</details>

<details>
<summary>Catatan untuk peninjau</summary>
Pengelompokan memakai batas awal inklusif dan akhir eksklusif. Contoh pasar aktif dengan seluruh interval selaras, tanpa jeda resmi.
</details>
