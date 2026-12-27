# Bab 38 · Fresh, tested, mitigated dan invalidated
<!-- status-zona@1 -->
> Bedakan waktu pembentukan, rangkaian kunjungan, tingkat pengisian dan kriteria melepas zona.

## Kotak punya riwayat, bukan hanya warna

Misalkan bearish OB 2480,60–2485,80 lahir pada 14.30 ketika candle penembus selesai. Lima belas menit kemudian, pukul 14.45, FVG bearish 2481,20–2482,40 baru terbentuk. Kedua kotak tumpang tindih. Apakah keduanya memiliki riwayat yang sama?

Candle yang mulai pukul 14.30 dan berakhir pukul 14.45 memiliki high 2481,20. Untuk OB, harga itu sudah masuk 0,60 ke area setelah jam pembentukannya. OB **tested**. Untuk FVG, high itu merupakan bagian candle pembentuk ketiga. FVG baru lahir pada 14.45 dan masih **fresh**. Kita tidak boleh menghitung pembentuknya sendiri sebagai retest.

Istilah mitigasi memiliki penggunaan yang berbeda dalam dunia ICT. Di sini kita membedakan status supaya catatan dapat diuji:

| Status | Arti dalam pencatatan ini |
|---|---|
| Fresh | Zona belum dikunjungi setelah terbentuk |
| Tested | Zona sudah bersinggungan sesudah terbentuk |
| Mitigated/terisi | Tingkat kunjungan harga ke dalam zona; penuh bila mencapai tepi jauh menurut model |
| Invalidated/retired | Zona tidak lagi lolos kriteria pemantauan model tertentu |

Tidak berarti semua order sungguhan telah terisi. “Terisi penuh” berbicara tentang jangkauan harga dalam zona, bukan jumlah order. Methreshold atau consequent encroachment (CE) pada tengah zona dapat menjadi referensi kedalaman; jangan memperlakukannya sebagai invalidasi universal.

## Satu kunjungan bisa terdiri dari beberapa candle

Pada model Mapping pro.521, kunjungan M15 berturut-turut yang masih overlap dihitung sebagai satu rangkaian. Kunjungan baru baru terjadi setelah satu candle dengan rentang yang sepenuhnya di luar area. Uji kedua zona yang berbeda berikut; semua candle sesudah pembentukan, low tetap di bawah kedua area sehingga high menentukan sentuhan dari bawah.

| Waktu close | High | OB | FVG |
|---|---:|---|---|
| 14.45 | 2481,20 | Kunjungan pertama | Baru terbentuk |
| 15.00 | 2481,60 | Lanjutan kunjungan 1 | Kunjungan pertama |
| 15.15 | 2481,00 | Lanjutan kunjungan 1 | Di luar |
| 15.30 | 2480,50 | Di luar | Di luar |
| 15.45 | 2481,80 | Kunjungan kedua | Kunjungan kedua |

Jika model menerima hanya maksimal satu rangkaian kunjungan, kedua area pada 15.45 dilepas dari daftar kandidat aktif. Ini aturan penyaringan model, bukan bukti area tidak lagi mampu bereaksi. Perhatikan bahwa keluar dari FVG belum tentu keluar dari OB. Setiap kotak menyimpan riwayatnya sendiri.

Untuk full fill, perhatikan tepi jauh relatif arah kedatangan. Pada SELL dari bawah, high menyentuh tepi atas. Pada BUY dari atas, low menyentuh tepi bawah. Jika high mencapai 2482,40 tepat, FVG sudah terisi penuh menurut konvensi ini, sedangkan OB 2480,60–2485,80 belum mencapai tepi jauhnya. Close di bawah tidak memulihkan status fill. Aplikasi juga dapat menggunakan candle M5 yang sudah tertutup untuk membuktikan pengisian penuh lebih awal, sementara kelompok kunjungan tetap memakai resolusi M15. Jelaskan skala ketika mencatat.

## Praktik · Catat kunjungan dari atas

FVG BUY 2413,20–2414,70 terbentuk 09.45. High setiap candle di atas 2414,70. Low berturut-turut 10.00 = 2414,70; 10.15 = 2413,30; 10.30 = 2414,80; 10.45 = 2414,60. Tidak ada bukti fill lain.

1. Tepi yang pertama didatangi dari atas? | Tengah saja | 2413,20 | 2414,70
2. Apakah 10.00 dan 10.15 dua kunjungan terpisah? | Ya | Tidak, keduanya bersinggungan berurutan | Ya karena candle berbeda
3. Baris pemisah di luar zona? | 10.30 | 10.00 | 10.15
4. Pada 10.45 status dengan batas satu kunjungan? | Fresh | Gugur pada kunjungan kedua | Tidak tersentuh
5. Jika low 10.15 tepat 2413,20, kapan fill penuh? | Tidak pernah | 10.45 | 10.15

<details>
<summary>Pembahasan riwayat zona</summary>

1. C · Harga dari atas menemui tepi atas terlebih dahulu.
2. B · Belum ada candle pemisah.
3. A · Low 2414,80 lebih tinggi daripada tepi atas.
4. B · Harga kembali memasuki area sesudah pemisah.
5. C · Tepi jauh BUY tercapai tepat.

</details>

## Uji paham

1. Sentuhan candle yang membentuk FVG termasuk retest sesudah pembentukan? | Tidak | Ya jika candle merah | Ya
2. Tiga candle berurutan overlap dalam model kunjungan M15. Berapa rangkaian? | Tiga | Nol | Satu
3. Full fill pada FVG SELL 110–112 jika datang dari bawah? | High mencapai 112 | Close di 111 harus invalidasi | High mencapai 110
4. Apakah dua kotak tumpang tindih wajib memiliki status sama? | Ya jika arah sama | Ya | Tidak
5. Zona full fill menurut model tetapi close balik. Apakah fresh kembali? | Ya jika wick panjang | Tidak | Ya

<details>
<summary>Jawaban</summary>

1. A/1 · Retest hanya dapat terjadi setelah area tersedia.
2. C/2 · Kelompok overlap berurutan satu kunjungan.
3. A/2 · Tepi atas merupakan tepi jauh dari bawah.
4. C/1 · Waktu lahir dan batasnya berbeda.
5. B/2 · Riwayat pengisian tidak hilang.

</details>

