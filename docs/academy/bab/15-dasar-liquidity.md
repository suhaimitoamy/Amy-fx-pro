# Bab 15 · Dasar Liquidity pada XAU/USD

[Belajar](../ACADEMY_CURRICULUM.md) · Level 3 · Liquidity · Dasar liquidity

## 1. Apa yang diukur oleh likuiditas?
Dua pedagang ingin membeli emas pada harga yang sama. Yang pertama cukup membeli satu unit. Yang kedua membutuhkan seratus. Kalau hanya ada tiga unit yang ditawarkan pada harga terbaik, keduanya menghadapi kondisi eksekusi yang berbeda meski layar menunjukkan angka yang sama. **Likuiditas** menyangkut seberapa mudah suatu ukuran transaksi dapat dilaksanakan dengan perubahan harga yang kecil.

## 2. Mengapa kita menandai high dan low?
Bayangkan penjual yang membatasi kerugian di atas puncak kemarin dan pembeli yang menunggu penembusan puncak itu. Alasan mereka berbeda, tetapi keduanya bisa memicu pembelian di sisi yang sama. Dalam pembacaan ICT, lokasi seperti ini disebut *liquidity pool*.

Pada grafik emas, pisahkan tiga catatan. **Terlihat** berarti harga pernah mencapai suatu ekstrem. **Diduga** berarti order mungkin terkumpul di sekitarnya. **Belum diketahui** mencakup ukuran order, pemiliknya dan respons harga ketika kembali. Bahkan candle dengan ekor panjang tidak mengisi dua kolom terakhir.

## 3. Apa yang sebenarnya terlihat di bawah garis itu?

> Buka peta terakhir [Bab 14](14-h4-h1-m15-dan-m5.md). Bid XAU/USD simulasi, M5, pukul 09.50 WITA. Jangan buka candle 09.50. Kita akan membaca ulang gambar yang sama dengan pertanyaan berbeda.

## 4. Saya ingin kamu mengetuk angka 2.478,00

Kamu mungkin langsung menyentuh ujung bawah candle pukul 09.20. Kalau layarmu sempit, gunakan daftar ini untuk memeriksanya.

| Waktu mulai | Low |
|---|---:|
| 09.15 | 2.481,00 |
| 09.20 | 2.478,00 |
| 09.25 | 2.481,00 |
| 09.30 | 2.479,00 |
| 09.35 | 2.482,00 |
| 09.40 | 2.483,00 |
| 09.45 | 2.478,50 |

Sekarang, dengan jari yang sama, tunjukkan **berapa banyak order** yang sedang menunggu di bawah 2.478,00.

Coba berhenti sebentar. Kalau saya mengganti pertanyaan menjadi “berapa jarak low terakhir ke garis itu?”, kamu bisa menjawabnya. Kalau saya bertanya “kapan kita tahu dasar itu sudah menjadi mayor?”, kamu juga punya cara untuk mencarinya.

Mengapa pertanyaan tentang jumlah order terasa berbeda?

<details>
<summary>Buka informasi yang memang ada di gambar</summary>

Low terakhir 2.478,50 berada 0,50 di atas garis. Dari latihan sebelumnya, kita tahu titik 09.20 terkonfirmasi sebagai low minor pada 09.30 dan sebagai low mayor pada 09.40.

Untuk menghitung jarak, kita punya dua harga. Untuk menentukan waktu konfirmasi, kita punya urutan candle. Untuk menghitung jumlah order yang menunggu, kita memerlukan informasi yang tidak ada di tabel itu.

Menambah jumlah garis di chart yang sama tidak akan membuka daftar order.

</details>

Coba baca lagi kalimat di akhir Level 2. “Banyak order menunggu di bawah 2.478,00.” Ada bagian yang bisa kita simpan, ada bagian yang harus kita ubah, dan ada bagian yang harus kita lepaskan. Di akhir bab ini kamu akan menulis ulang kalimat itu sendiri.

## 5. Satu harga di layar, dua jumlah yang berbeda

Kita tinggalkan chart sebentar. Bayangkan saya minta kamu membeli dua unit barang dari beberapa penjual. Ini simulasi sederhana untuk memahami apa yang terjadi ketika jumlah yang kita inginkan bertemu dengan jumlah yang tersedia.

Di dua tempat, harga termurah yang terlihat sama, yaitu 100 per unit. Penawaran bisa langsung diambil, tidak berubah selama latihan, dan tidak ada biaya lain.

| Harga per unit | Tempat A | Tempat B |
|---|---:|---:|
| 100 | 5 unit | 1 unit |
| 101 | 5 unit | 1 unit |
| 102 | 5 unit | 3 unit |

Kalau kamu hanya membeli satu unit, berapa yang kamu bayar di masing-masing tempat? Sekarang mulai lagi dari persediaan awal. Kali ini kamu butuh empat unit sekaligus dan bersedia mengambil penawaran termurah yang tersisa sampai jumlahnya lengkap.

Sebelum menghitung rata-rata, tunjukkan dulu dari baris mana saja kamu mengambil barang.

<details>
<summary>Susun dua nota belanja</summary>

Untuk satu unit kamu membayar 100 di kedua tempat.

Untuk empat unit di A, kamu mengambil empat dari lima yang tersedia di harga 100. Total 400, rata-rata 100.

Di B kamu mengambil satu di 100, satu di 101 dan dua di 102. Total 405, rata-rata **101,25**. Harga termurah yang pertama kali terlihat tetap sama.

Perhatikan apa yang berubah ketika kebutuhanmu bertambah. Di tempat B, harga pertama tidak menyediakan seluruh jumlah yang kamu butuhkan.

</details>

Dalam pasar, ketika kita membicarakan **likuiditas** atau *liquidity*, salah satu hal yang kita perhatikan adalah seberapa mudah suatu jumlah bisa ditransaksikan tanpa banyak menggeser harga yang diperoleh. Jumlah, waktu, jarak harga beli dan jual, serta apa yang tersedia di berbagai harga ikut berpengaruh.

Pada contoh tadi saya sengaja membuka jumlah di tiap baris. Sekarang hapus kedua kolom jumlah dan tinggalkan angka 100 sebagai harga terendah yang terlihat. Bisakah kamu membedakan A dari B? Apa kamu masih bisa menjamin rata-rata pembelian empat unit?

Itu persis bagian yang ingin saya bawa kembali ke chart. Tabel barang tadi membantu kita memahami mengapa jumlah penting. Kita tidak menerima tabel semacam itu ketika yang dibuka hanya empat harga sebuah candle XAU/USD.

## 6. Mengapa kita tetap menandai high dan low?

Mungkin sekarang kamu berpikir, “Kalau kita tidak bisa melihat order, buat apa menarik garis di sini?”

Kembali ke 2.478,00. Bayangkan dua peserta simulasi yang melihat dasar yang sama. Saya akan memberi tahu kamu rencana mereka supaya kamu tidak perlu menebak niatnya.

Yang pertama sudah punya posisi BUY. Dalam rencananya, kalau harga turun melewati dasar itu, ia ingin keluar. Untuk menutup posisi belinya, transaksi apa yang ia perlukan?

Yang kedua masih di luar. Ia baru tertarik menjual kalau harga melewati dasar itu ke bawah. Transaksi apa yang ia pikirkan?

<details>
<summary>Bandingkan tindakan dan alasan mereka</summary>

Peserta pertama perlu menjual untuk menutup posisi BUY. Peserta kedua ingin menjual untuk membuka posisi SELL. Keduanya bisa memperhatikan sisi bawah dari dasar yang sama, walaupun keadaan awal dan alasan mereka berbeda.

Kita tahu rencana dua orang ini karena saya menyebutkannya dalam cerita. Pada chart asli latihan tidak ada nama, ukuran posisi, harga pemicu, atau keterangan bahwa mereka benar-benar memasang order.

</details>

Sekarang pikirkan seseorang yang justru bersedia membeli di sekitar sana. Keberadaan dua rencana jual dalam cerita kita belum menjelaskan berapa banyak pihak yang bersedia membeli, di harga berapa mereka bersedia melakukannya atau bagaimana harga akan bergerak setelah sampai di sana.

Ketika Mapping menandai lokasi liquidity, kita memakai titik harga yang bisa ditemukan kembali untuk menyusun **dugaan lokasi aktivitas order**. Pada contoh kita, dua orang bisa menunjuk dasar yang sama dan mengamati apa yang terjadi kalau harga mendekatinya. Kita punya acuan yang bisa diuji.

Ada satu perbedaan yang perlu kamu ingat. Dalam contoh barang, jumlah yang tersedia di harga tertentu sudah saya berikan. Pada gambar struktur, kita hanya menandai tempat yang mungkin diperhatikan. Garis yang terlihat jelas tidak memberi kita ukuran likuiditas aktual. Begitu juga order stop yang mungkin terpicu, kita belum tahu jumlah yang tersedia untuk memenuhi order itu.

## 7. Coba tulis ulang pesan tadi

Saya akan menambahkan harga penutupan terakhir. Saat 09.50, Bid baru saja ditutup di **2.478,80**. Low candle itu 2.478,50.

Buat tiga baris pendek. Baris pertama harus bisa diperiksa dari harga. Baris kedua boleh berisi dugaan yang ada alasannya. Baris ketiga menyebutkan satu hal yang belum bisa kita ketahui.

<details>
<summary>Bandingkan dengan catatan saya</summary>

**Terlihat.** Low mayor 09.20 ada di 2.478,00. Sesudah terbentuk sampai 09.50, harga terendah berikutnya 2.478,50. Close terakhir masih 0,80 di atas garis.

**Dugaan.** Area di bawah dasar ini bisa menarik perhatian orang yang memakai dasar tersebut sebagai acuan untuk keluar atau memulai transaksi. Saya tandai untuk diamati.

**Belum diketahui.** Saya tidak tahu jumlah order yang menunggu, apakah semuanya masih aktif, atau apakah harga akan sampai ke sana.

Kalau kamu memakai kata “banyak”, coba sebutkan satuan dan sumber angkanya. Kalau kamu memakai kata “pasti”, coba tunjuk candle yang memberi kepastian tentang perjalanan yang belum terjadi.

</details>

## 8. Dua jarak dari satu candle

Saya beri kamu dua tombol pada gambar yang sama. Tombol pertama meletakkan penggaris dari close terakhir. Tombol kedua meletakkannya dari low terakhir.

| Penggaris | Titik awal | Garis tujuan |
|---|---:|---:|
| Dari harga penutupan | 2.478,80 | 2.478,00 |
| Dari ujung terendah | 2.478,50 | 2.478,00 |

Kalau saya bertanya “seberapa dekat harga **pernah** sampai dalam lima menit tadi?”, tombol mana yang kamu gunakan? Kalau saya bertanya “berapa jarak **saat penutupan**?”, apakah jawabanmu tetap sama?

<details>
<summary>Periksa fungsi kedua penggaris</summary>

Kedekatan terbaik pada candle itu terbaca dari low, yaitu 0,50. Jarak pada penutupan 0,80. Dua jawaban itu mengukur hal berbeda.

Keduanya juga menunjukkan bahwa garis 2.478,00 belum tersentuh selama candle itu. Untuk menyatakan hal yang sama sejak titik terbentuk, kita masih harus memeriksa semua candle sesudah 09.20. Itulah fungsi tabel di awal.

</details>

Sekarang saya ubah **satu angka** di salinan latihan. Low 09.45 menjadi 2.478,00 persis. Close tetap 2.478,80. Jangan mengubah harga yang lain.

Apakah tadi kita masih bisa menulis “belum tersentuh”? Apakah garis itu sudah ditembus dengan close? Apakah kita bisa menghitung berapa order yang terlaksana tepat di sana?

<details>
<summary>Periksa tiga pertanyaan secara terpisah</summary>

Sekarang ada sentuhan tepat di garis. Catatan “belum tersentuh” harus diperbarui. Untuk daftar kandidat dari swing lama, Mapping menyisihkan level yang sudah dicapai kembali, termasuk saat angkanya sama persis.

Close masih di atas garis. Belum ada penembusan struktur dengan close terhadap 2.478,00. Dan jumlah order yang terlaksana tetap tidak diketahui.

Kata “terambil” yang akan sering kamu lihat nanti menjelaskan status level pada peta kita. Dari sentuhan itu saja kita tidak bisa memastikan seluruh order di suatu area sudah habis.

</details>

Kembalikan low terakhir ke 2.478,50. Salinan sudah kita tutup.

## Praktik mandiri · Sunting catatan pengamat

Layar baru. Data Bid XAU/USD M5 simulasi. Pada 11.15, puncak 11.05 sudah terkonfirmasi. Sekarang jam **11.30**. Periksa semua high sesudah puncak itu.

| Mulai | High | Close |
|---|---:|---:|
| 11.00 | 2.509,20 | 2.508,70 |
| 11.05 | 2.510,40 | 2.509,50 |
| 11.10 | 2.509,80 | 2.509,10 |
| 11.15 | 2.509,90 | 2.509,40 |
| 11.20 | 2.510,35 | 2.509,80 |
| 11.25 | 2.510,10 | 2.509,70 |

Seorang pengamat menulis kalimat berikut.

> Ada puncak di 2.510,40. Harga tinggal 0,05 lagi saat ditutup. Ribuan order ada di atasnya. Karena itu harga pasti naik dulu.

Tunjuk bagian yang bisa dipertahankan. Perbaiki kedua jarak, kemudian ganti pernyataan tentang order dan arah dengan bahasa yang bisa dipertanggungjawabkan. Tulis jawabanmu sebelum membuka catatan saya.

<details>
<summary>Periksa lima bagian hasil suntingan</summary>

1. Puncak 11.05 di 2.510,40 benar. Kedua tetangganya lebih rendah.
2. Jarak terkecil sesudahnya **0,05** berasal dari high 11.20 di 2.510,35. Belum ada sentuhan ulang.
3. Pada 11.30 close terakhir 2.509,70 masih **0,70** di bawah puncak.
4. Kita boleh menandai area di atas puncak sebagai kandidat lokasi order. Angka “ribuan” tidak punya sumber di tabel.
5. Perjalanan menuju puncak tetap kemungkinan. Kita belum tahu apakah harga akan naik ke sana lebih dahulu.

Kalau kamu ingin mempertahankan 0,05 sebagai jarak saat ini, tutup kolom high dan baca angka terakhir yang tersisa. Kalau kamu memilih 2.510,35 sebagai puncak minor lain, itu juga bisa kamu buktikan. Pertanyaan tadi khusus menilai catatan tentang puncak 11.05.

</details>

## Uji paham

**1.** Di dua tempat harga terendah sama. Saat mengambil jumlah lebih besar, rata-rata harga yang diperoleh berbeda. Informasi apa yang membantu menjelaskannya?

- **A.** Nama tempatnya.
- **B.** Jumlah yang tersedia pada tiap harga.
- **C.** Harga tertinggi sehari sebelumnya saja.

<details>
<summary>Periksa 1</summary>

**B.** Ketika jumlah di harga pertama kurang, sebagian kebutuhan dipenuhi di harga lain dalam simulasi.

</details>

**2.** Apa yang bisa diperiksa langsung dari OHLC setelah sebuah dasar terbentuk?

- **A.** Berapa order yang dibatalkan.
- **B.** Siapa yang menempatkan order terbesar.
- **C.** Apakah low berikutnya mencapai harga dasar itu.

<details>
<summary>Periksa 2</summary>

**C.** Kita membandingkan dua harga yang tersedia. Identitas dan jumlah order tidak ikut tercatat.

</details>

**3.** Low terbaru tepat menyamai dasar lama, close di atasnya. Apa yang benar?

- **A.** Ada sentuhan tanpa close di bawah dasar itu.
- **B.** Pasti terjadi BOS turun.
- **C.** Semua order sudah terpenuhi.

<details>
<summary>Periksa 3</summary>

**A.** Kita bisa memeriksa sentuhan dan posisi close. Pernyataan tentang seluruh order memerlukan informasi lain.

</details>

**4.** Seseorang menjual untuk keluar dari BUY. Orang lain menjual untuk memulai SELL. Apa yang mereka miliki bersama dalam contoh ini?

- **A.** Tujuan dan ukuran posisi.
- **B.** Harga eksekusi yang pasti sama.
- **C.** Sisi transaksi yang diperlukan.

<details>
<summary>Periksa 4</summary>

**C.** Keduanya memerlukan transaksi jual walaupun tujuan mereka berbeda.

</details>

**5.** Di jurnal tertulis “area di atas puncak ini mungkin diperhatikan peserta lain”. Bagaimana kamu menyimpannya?

- **A.** Sebagai ukuran volume yang sudah terverifikasi.
- **B.** Sebagai dugaan yang terpisah dari angka puncak.
- **C.** Sebagai bukti harga pasti mencapainya.

<details>
<summary>Periksa 5</summary>

**B.** Letak puncak bisa diukur. Rencana pihak lain masih dugaan.

</details>

Targetkan empat dari lima pada teori dan empat dari lima pada suntingan secara terpisah. Bila kamu masih menyimpulkan jumlah order dari candle, coba ulangi tabel dua tempat dengan kolom jumlah tertutup.

## Sekarang lihat ke atas

Buka lagi peta 09.50. Pertahankan garis bawah **2.478,00** dan garis atas **2.487,00**. Kalau tadi kita membayangkan seseorang menutup BUY di bawah dasar, bayangkan sekarang seseorang menutup SELL di atas puncak.

Tindakan apa yang diperlukan untuk menutup SELL? Simpan jawabanmu. Di Bab 16 kita akan menamai kedua sisi itu dan mencari satu lagi puncak yang lebih dekat di layar M5.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Untuk Tap to Identify, gunakan sepuluh M5 ujian Level 2. Kunci waktu pada 09.50. Pisahkan penunjuk harga, kartu dugaan dan pilihan “tidak tersedia dari OHLC”. Jangan menampilkan angka volume rekaan. Reset low 09.45 setelah latihan sentuhan agar tidak mencemari kasus berikutnya.

Untuk pengulangan, ubah jumlah unit yang diminta tanpa mengganti tabel, atau beri dua penggaris dengan titik awal yang dapat dipilih. Nilai lima bagian suntingan, pisahkan dari skor teori. Jangan meminta arah entry.

[Rujukan konsep likuiditas dan kemudahan transaksi · CME Group](https://www.cmegroup.com/education/courses/trading-and-analysis/liquidity-and-immediacy) dan [istilah order stop · CME Group](https://www.cmegroup.com/education/glossary) digunakan untuk konteks umum. Simulasi barang tidak merepresentasikan buku order XAU/USD broker. Untuk status swing gunakan [poolsFor](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) dan [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
