# Bab 15 · Dasar Likuiditas (Liquidity)

[Belajar](../ACADEMY_CURRICULUM.md) · Level 3 · Liquidity · Dasar liquidity

## 1. Pengertian Likuiditas dalam Trading XAU/USD
Dalam kajian pasar keuangan umum, **likuiditas (*liquidity*)** merujuk pada seberapa mudah suatu aset dapat dibeli atau dijual dalam jumlah tertentu tanpa menggeser harga secara drastis. Pada instrumen XAU/USD, kelancaran eksekusi dipengaruhi oleh kedalaman penawaran (*order book*), waktu sesi perdagangan, lebar *spread*, serta volume transaksi yang tersedia di tiap tingkat harga.

Dalam pendekatan **ICT / Smart Money Concepts (SMC)**, istilah likuiditas digunakan secara lebih praktis untuk menunjuk **kumpulan *resting orders***—terutama *stop loss* milik pelaku pasar ritel serta *pending order breakout*—yang menumpuk di sekitar titik harga yang mudah dikenali di grafik. Kumpulan order tersebut menjadi bahan bakar (*fuel*) bagi pelaku modal besar atau institusi untuk mengisi posisi berukuran besar tanpa harus mengejar harga.

## 2. Ilustrasi Kedalaman Pasar dan Dampak Ukuran Posisi
Untuk memahami alasan likuiditas sangat menentukan kualitas harga eksekusi, perhatikan simulasi sederhana berikut. Misalkan dua penyedia likuiditas menampilkan harga jual terbaik yang identik, yaitu **`100`** per unit, tanpa biaya tambahan:

| Harga per unit | Penyedia A | Penyedia B |
|---|---:|---:|
| 100 | 5 unit | 1 unit |
| 101 | 5 unit | 1 unit |
| 102 | 5 unit | 3 unit |

- Jika kebutuhan beli hanya **1 unit**, kedua penyedia memberikan harga yang sama: **`100`**.
- Jika kebutuhan beli meningkat menjadi **4 unit sekaligus**, Penyedia A tetap memenuhi seluruh pesanan pada harga rata-rata **`100`**. Sebaliknya, Penyedia B hanya menyediakan 1 unit di `100`, 1 unit di `101`, dan 2 unit di `102`, sehingga harga rata-rata eksekusi melonjak menjadi **`101,25`**.

Pada grafik candlestick XAU/USD (OHLC), informasi jumlah unit yang tersedia di tiap tingkat harga tidak ditampilkan. Dua pasar yang sama-sama menunjukkan harga terendah `2.478,00` dapat memiliki kedalaman order yang sangat berbeda. Itulah sebabnya harga sering bergerak menuju area tertentu untuk menyerap lawan transaksi (*counterparty*) sebelum melanjutkan pergerakan utama.

## 3. Mengapa Harga Memburu Area *Stop Loss*
Di pasar emas, banyak pelaku ritel menempatkan *stop loss* di tempat yang paling mudah terlihat: tepat di bawah *swing low* atau *support* saat memegang posisi beli (BUY), dan tepat di atas *swing high* atau *resistance* saat memegang posisi jual (SELL).

Mekanisme penutupan posisi membuat kumpulan *stop loss* tersebut bertindak sebagai sumber likuiditas berlawanan arah:
- *Stop loss* milik pemegang **BUY** adalah perintah **jual (SELL)**. Ketika harga turun melewati *swing low* di **`2.478,00`**, perintah jual otomatis terpicu secara serentak. Institusi yang ingin membangun posisi beli besar dapat menyerap banjir order jual tersebut di harga rendah sebelum mendorong harga kembali naik.
- *Stop loss* milik pemegang **SELL** adalah perintah **beli (BUY)**. Ketika harga naik melewati *swing high*, perintah beli otomatis terpicu, sehingga institusi dapat melepas atau membangun posisi jual pada harga tinggi.

Karena institusi menghindari eksekusi *market order* berukuran besar secara langsung yang justru merugikan harga rata-rata mereka sendiri, struktur pasar sering memperlihatkan pembentukan level yang tampak sangat rapi (*engineered liquidity*) sebelum akhirnya disapu (*stop hunt*) diikuti dorongan kuat (*displacement*).

## 4. Batas Informasi yang Terlihat di Grafik Candlestick
Sikap analisis yang objektif menuntut pemisahan tegas antara **fakta harga yang dapat diverifikasi** dan **dugaan mengenai aktivitas order**:

| Aspek | Fakta di Grafik OHLC | Dugaan Lokasi Aktivitas | Tidak Dapat Diketahui dari OHLC |
|---|---|---|---|
| **Letak ekstrem** | *Swing low* M5 terkonfirmasi di `2.478,00` | Area di bawah `2.478,00` berpotensi diperhatikan untuk keluar atau masuk posisi | Jumlah lot atau nilai dolar order yang menunggu |
| **Sentuhan ulang** | *Low* candle berikutnya di `2.478,50` (jarak `0,50`) | Level masih utuh sebagai kandidat tujuan pada peta | Apakah order yang ada masih aktif atau sudah dibatalkan |
| **Status penutupan** | *Close* terakhir di `2.478,80` (jarak `0,80`) | Belum terjadi penembusan struktur berbasis *close* | Siapa pihak terbesar yang bersedia menjadi lawan transaksi |

Dua penggaris jarak pada satu candle harus dibedakan fungsinya. Pada candle M5 dengan *low* `2.478,50` dan *close* `2.478,80` terhadap garis `2.478,00`:
- **Jarak terdekat selama candle berlangsung** diukur dari *low* (`2.478,50 - 2.478,00 = 0,50`).
- **Jarak saat penutupan candle** diukur dari *close* (`2.478,80 - 2.478,00 = 0,80`).

Apabila *low* candle berikutnya turun tepat menyentuh **`2.478,00`** lalu *close* tetap di `2.478,80`, status level dalam pemetaan diperbarui menjadi **sudah tersentuh atau terambil**, meskipun secara struktur belum terjadi *break* berbasis penutupan badan candle (*body close*). Status "terambil" hanya menyatakan bahwa peta harga telah mencapai level tersebut kembali, bukan bukti bahwa seluruh order di dunia nyata telah habis.

## 5. Peran Konteks Waktu dan Katalis Berita
Pergerakan harga menuju area likuiditas sering dipercepat oleh katalis volatilitas seperti pembukaan sesi London atau New York, rilis data inflasi AS (CPI), laporan tenaga kerja (NFP), maupun pengumuman suku bunga Federal Reserve (FOMC). Dalam kerangka likuiditas, berita berfungsi sebagai **pemicu (*driver*)** yang mempercepat perjalanan harga menuju level tujuan, bukan sebagai pengganti pemetaan struktur dan lokasi *stop loss*.

Oleh karena itu, setiap titik *swing high* dan *swing low* XAU/USD yang belum dikunjungi kembali dicatat sebagai **kandidat lokasi likuiditas** secara netral—tanpa menyertakan angka volume rekaan ataupun klaim kepastian arah.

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
