# Bab 07 · Swing High dan Swing Low (Sistem Tiga Candle)

[Belajar](../ACADEMY_CURRICULUM.md) · Level 2 · Market structure · Swing High dan Swing Low

## 1. Pengertian Swing High dan Swing Low
**Swing High (SH)** dan **Swing Low (SL)** adalah titik balik utama yang membentuk kerangka dasar dari pergerakan harga. Jika seluruh candle diibaratkan sebagai dagingnya, maka *swing high* dan *swing low* adalah **tulang penyangga** yang memperlihatkan alur pasang surut pasar secara visual.

Tanpa menandai *swing points*, grafik hanya terlihat seperti kumpulan candle yang naik-turun acak. Dengan menandainya, trader bisa langsung membaca di mana pembeli dan penjual sebelumnya berbalik arah.

## 2. Aturan Sistem Tiga Candle (*Three-Candle Swing*)
Untuk menjaga penilaian tetap objektif dan seragam, penandaan titik balik menggunakan **sistem tiga candle berurutan** pada *timeframe* yang sama:

| Jenis Titik Balik | Posisi Candle Kiri | Posisi Candle Tengah | Posisi Candle Kanan |
| --- | --- | --- | --- |
| **Swing High (SH)** | *High* lebih rendah dari tengah | *High* **paling tinggi** | *High* lebih rendah dari tengah |
| **Swing Low (SL)** | *Low* lebih tinggi dari tengah | *Low* **paling rendah** | *Low* lebih tinggi dari tengah |

Perbandingan **hanya melihat nilai ekstrem (*high* untuk SH, *low* untuk SL)**, bukan warna atau badan (*body*) candle.

## 3. Syarat Wajib: Candle Kanan Harus Selesai (*Close*)
Sebuah puncak atau lembah **belum sah menjadi Swing High/Low** selama candle di sebelah kanannya masih berjalan.

Contoh pada **XAU/USD M5** pukul **15.12**:
- **Candle 15.00 (kiri):** *High* di `2.451,70` *(selesai)*
- **Candle 15.05 (tengah):** *High* di `2.452,30` *(selesai)*
- **Candle 15.10 (kanan):** *High* sementara `2.451,80` *(masih berjalan)*

Pada pukul **15.12**, candle `15.05` **baru berstatus calon Swing High**. Jika pada pukul `15.14` harga naik ke `2.452,40`, maka syarat puncak di tengah langsung batal. Baru setelah candle `15.10` **tutup (*close*) pukul 15.15** dengan *high* tetap di bawah `2.452,30`, titik `2.452,30` resmi menjadi **Swing High yang terkonfirmasi**.

## 4. Bagaimana Jika Ada Dua High atau Low yang Sama Persis?
Jika *high* candle tengah sama tinggi dengan *high* candle kanan atau kiri (misalnya sama-sama `2.452,30`), maka bentuk tersebut **bukan** *Swing High* tiga candle yang murni, melainkan tanda adanya dua puncak sejajar (*equal highs*). Hal yang sama berlaku pada *low* yang kembar (*equal lows*).

## Ujian kecil tanpa label bantuan

Sekarang gunakan rekaman lain. Semua candle M5 di bawah sudah selesai. Waktu pengamatan 17.35 WITA. Kamu boleh menandai sebanyak mungkin titik yang memenuhi aturan, termasuk jika ada dua tanda pada satu candle.

| Mulai | High | Low |
|---|---:|---:|
| 17.00 | 2.460,70 | 2.460,10 |
| 17.05 | 2.461,20 | 2.459,90 |
| 17.10 | 2.461,20 | 2.460,30 |
| 17.15 | 2.460,90 | 2.460,00 |
| 17.20 | 2.461,60 | 2.459,70 |
| 17.25 | 2.461,10 | 2.460,15 |
| 17.30 | 2.462,00 | 2.460,50 |

Untuk setiap tanda, tuliskan harga, label candle dan waktu paling awal kamu mengetahuinya. Lalu jawab satu pertanyaan tambahan. Jika baris 17.25 hilang dari sumber data, bolehkah kita langsung memasangkan 17.20 dengan 17.30?

<details>
<summary>Buka daftar lengkap dan telusuri titik yang kamu lewatkan</summary>

| Jenis | Letak | Harga | Diketahui |
|---|---|---:|---|
| Swing Low | 17.05 | 2.459,90 | 17.15 |
| Swing High | 17.20 | 2.461,60 | 17.30 |
| Swing Low | 17.20 | 2.459,70 | 17.30 |

High 17.05 dan 17.10 sama-sama 2.461,20. Masing-masing memiliki tetangga yang sama tinggi sehingga keduanya gagal untuk tanda atas. Kesetaraan itu tidak menghalangi pemeriksaan low 17.05.

Low 17.15 memang lebih rendah dari 17.10, tetapi masih lebih tinggi dari 17.20. High 17.30 paling tinggi dari seluruh tabel, namun belum punya candle kanan.

Jika baris 17.25 hilang, 17.30 berjarak sepuluh menit dari 17.20. Kita kehilangan satu M5. Kedua tanda 17.20 harus menunggu data yang hilang. Tanda 17.05 tetap sah karena tiga candle yang dibutuhkannya masih lengkap.

</details>

## Uji paham

Pilih jawaban berdasarkan informasi yang sudah tersedia di setiap soal.

**1.** High tiga M5 yang selesai berurutan adalah 2.470,20, 2.470,80 dan 2.470,80. Apa status candle tengah?

- **A.** Swing High karena lebih tinggi dari kiri.
- **B.** Swing High jika badannya lebih besar.
- **C.** Tidak memenuhi syarat Swing High karena sama tinggi dengan kanan.

<details>
<summary>Periksa jawaban 1</summary>

**C.** Kedua perbandingan harus lolos. Besar badan tidak memecahkan kesetaraan high.

</details>

**2.** M5 tengah berlabel 11.10. Jika pola lengkap dan data langsung tersedia, kapan paling awal swing itu terkonfirmasi?

- **A.** 11.20
- **B.** 11.15
- **C.** 11.10

<details>
<summary>Periksa jawaban 2</summary>

**A.** Candle kanan berlabel 11.15 dan selesai pada 11.20.

</details>

**3.** Tiga low berturut-turut adalah 2.480,20, 2.479,90 dan 2.480,10. Ketiganya sudah tutup. Candle tengah bullish. Apa hasil pemeriksaannya?

- **A.** Gagal karena badan naik.
- **B.** Swing Low pada 2.479,90.
- **C.** Tunggu candle keempat untuk menentukan warna.

<details>
<summary>Periksa jawaban 3</summary>

**B.** Ujung bawah di tengah lebih rendah dari kedua ujung di sampingnya. Ketiga candle sudah selesai.

</details>

**4.** Tiga M5 yang kamu terima berlabel 13.00, 13.05 dan 13.15. Apa yang kurang untuk menguji titik 13.05?

- **A.** Candle 13.10.
- **B.** Warna candle 13.15.
- **C.** Harga Ask terbaru.

<details>
<summary>Periksa jawaban 4</summary>

**A.** Tetangga kanan langsung dari 13.05 pada M5 adalah 13.10. Urutan tampilan daftar belum menjamin urutan waktunya lengkap.

</details>

**5.** Satu candle memenuhi syarat Swing High sekaligus Swing Low. Apa yang diketahui dari OHLC ketiga candle itu?

- **A.** Puncak terjadi dulu karena H ditulis sebelum L.
- **B.** Dasar terjadi dulu jika candle tengah ditutup naik.
- **C.** Kedua ekstrem memenuhi syarat, tetapi urutan di dalam candle tengah belum diketahui.

<details>
<summary>Periksa jawaban 5</summary>

**C.** Kita bisa memeriksa lokasi kedua ujung. Urutan kejadian di dalam candle memerlukan bukti tambahan.

</details>

Empat jawaban benar dari lima memenuhi ambang teori. Di latihan chart, periksa letak dan waktu konfirmasi secara terpisah. Kalau titikmu sudah tepat tetapi muncul satu candle terlalu cepat, ulangi dengan ujung kanan chart tertutup sampai waktunya tiba.

## Tutup dulu semua tanda di bawah harga

Kembali ke chart utama pukul 15.45. Saya sisakan tiga penanda di atas candle.

| Titik | Letak | High | Konfirmasi |
|---|---|---:|---|
| B | 15.05 | 2.452,30 | 15.15 |
| E | 15.20 | 2.453,20 | 15.30 |
| H | 15.35 | 2.452,85 | 15.45 |

Ketiganya lolos aturan yang sama. Sekarang, kalau saya ingin menyederhanakan chart dan hanya mempertahankan satu puncak yang menonjol di antara **tiga puncak ini**, mana yang akan kamu pilih?

Ada pertanyaan kedua yang lebih menarik. Kalau kamu memilih E, apakah kamu sudah bisa mengambil keputusan itu pada 15.30 ketika E pertama kali mendapat tanda?

Di Bab 08 kita akan menggeser waktu mundur dan melihat kapan tiga tanda ini benar-benar sudah tersedia.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

**Penyajian.** Gunakan penanda berlabel calon dan terkonfirmasi dengan bentuk berbeda. Tampilkan waktu mulai candle dan waktu pengamatan secara terpisah. Seluruh tabel merupakan data Bid simulasi. Untuk bagian yang hanya memberi high dan low, gunakan diagram rentang harga dengan ujung bernilai, tanpa mengarang open atau close. Pertahankan skala saat mengganti akhir I, II dan III. Pulihkan akhir I dan high D asli untuk rangkaian utama.

**Penilaian.** Gunakan fungsi swings dengan jarak 300 detik pada M5 tertutup. Indeks known menunjuk candle bukti, sehingga waktu bukti tersedia mengikuti akhir candle itu. Cek daftar high dan low terpisah. Terima dua tanda pada satu candle jika keduanya memenuhi syarat. Nilai lokasi, sisi, harga, kelengkapan waktu dan waktu konfirmasi. Jangan memberi nilai berdasarkan arah harga sesudahnya.

**Umpan balik.** Jika memilih ekstrem di tepi kanan, minta pembaca menunjuk candle di kanannya. Untuk nilai setara tampilkan garis mendatar di kedua wick. Untuk celah data, tampilkan slot kosong pada skala waktu. Jika konfirmasi dipindah ke masa lalu, hentikan replay pada waktu keputusan dan minta pembaca menunjukkan bukti yang tersedia.

**Rujukan**

- [Aturan Academy · Struktur dan waktu konfirmasi](../ACADEMY_TRADING_RULES.md)
- [Mapping · Pemeriksaan swing dan struktur](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js)
- [Mapping · Pemilihan candle dan konteks waktu](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js)

</details>
