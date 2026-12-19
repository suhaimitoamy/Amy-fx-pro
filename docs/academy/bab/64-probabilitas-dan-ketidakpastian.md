# Bab 64 · Probabilitas dan Ketidakpastian

[Belajar](../ACADEMY_CURRICULUM.md) · Level 9 · Psikologi dan evaluasi · Probabilitas dan ketidakpastian

## 1. Memisahkan Kualitas Keputusan dari Hasil Akhir

Ambil dua salinan grafik yang identik sampai pukul `16.00` WITA. Pada salinan A, candle berikutnya langsung menyentuh TP1. Pada salinan B, harga berbalik menyentuh SL. Karena seluruh informasi yang tersedia sebelum pukul `16.00` sama persis, **penilaian terhadap kualitas keputusan awal wajib identik**.

Di dalam jurnal, kepatuhan terhadap rencana dan hasil uang harus dicatat pada dua kolom terpisah sehingga membentuk empat kemungkinan evaluasi:

| Kepatuhan proses | Hasil untung | Hasil rugi |
|---|---|---|
| **Patuh aturan** | Kemenangan berkualitas (ulangi proses) | Kerugian wajar (biaya probabilitas) |
| **Melanggar aturan** | Kemenangan berbahaya (*bad reward*) | Pelanggaran merugikan (wajib koreksi) |

## 2. Mengapa Data Statistik Tidak Menjamin Satu Transaksi Tunggal

Data historis memperlihatkan bahwa konsep likuiditas dan konfirmasi bekerja secara probabilistik, bukan pasti:

- Dalam pengujian *ICT Bootcamp* pada aset likuid, sekitar **80%** hari berjalan mengambil *high* atau *low* hari sebelumnya (`~84%` mingguan, `~86%` bulanan).
- Pengujian mekanis 5 tahun (~3.200 transaksi dengan target `2:1 R:R`) menunjukkan pembelian buta di area *pullback* hanya menghasilkan *win rate* **`33%`** (impas sebelum biaya), sedangkan penambahan **model *trigger* (sweep → MSB → displacement → FVG)** meningkatkannya menjadi **`42%`** (`+26R` per 100 transaksi sebelum filter tambahan).

Angka-angka tersebut berlaku pada **sampel besar**. Satu kekalahan tunggal tidak membuktikan sistem gagal, sebagaimana satu kemenangan pelanggaran tidak membuktikan kebiasaan buruk itu menguntungkan.

## 3. Membandingkan Kepatuhan K dan M Sebelum Membuka Hasil

> Simulasi XAU/USD, WITA. Gunakan tiga lembar K, L, dan M yang sudah dikunci pada [Bab 63](63-ujian-praktik-mandiri.md).

- **Pada K:** keputusan menunggu kontak dan konfirmasi, memeriksa biaya, lalu membuka BUY `2.460,00`, SL `2.458,00`, TP1 tunggal `2.464,50`, volume `0,10` lot (risiko `23,50 USD`).
- **Pada M:** peserta hipotetis langsung mengambil BUY `2.389,70` walaupun kalender masih `UNVERIFIED`, kontak pertama baru terjadi pada candle *break*, dan tidak ada tiket risiko lengkap.

<details>
<summary>Akhir K · Selasa 14.40</summary>

Candle M5 berikut membuka `2.460,00`, *high* `2.460,40`, *low* `2.457,80`, dan *close* `2.458,30`. Target tidak tercapai. Simulasi menutup BUY di SL `2.458,00`: `10 × (−2,35) =` **`−23,50 USD` (`−1R`)**.

Hasil negatif pada pukul `14.40` tidak mengubah fakta bahwa seluruh syarat pukul `14.35` sudah terpenuhi.

</details>

<details>
<summary>Akhir M · Kamis 17.10</summary>

Harga bergerak naik dan menyentuh `2.395,00`. Pada jalur yang patuh aturan, tidak ada transaksi dari sinyal `16.50`. Pergerakan harga pada pukul `17.10` tidak pernah mengubah fakta bahwa kalender pukul `16.50` berstatus `UNVERIFIED` dan kontak pertama belum lengkap. Tanpa tiket risiko yang sah, pergerakan tersebut tidak boleh dicatat sebagai laba dalam satuan R.

</details>

## 4. Arti Rasio Imbal Hasil dan Batas Frekuensi Sampel

Rasio `1,77R` pada rekaman K menggambarkan perbandingan potensi laba terhadap risiko bila target tercapai—bukan menyatakan peluang menang `77%` atau kewajiban bahwa kerugian kali ini akan langsung dibalas kemenangan berikutnya.

Analogi sederhana: sebuah kantong berisi enam kartu menang dan empat kartu rugi. Sebelum kartu pertama ditarik secara acak, frekuensi kartu menang adalah `60%`, tetapi tarikan pertama tetap sangat mungkin berupa kartu rugi. Kesalahan eksekusi (seperti entry sebelum *close*) dapat langsung dikoreksi dari satu catatan, sedangkan penilaian terhadap kinerja strategi membutuhkan sampel yang cukup dan sebanding.

## 5. Membuka Rekaman L (Rabu `20.40–20.55`)

<details>
<summary>L · Rabu 20.40 sampai 20.55</summary>

SELL L terisi di `2.530,00`. Candle M5 pertama memiliki *high* **`2.530,20`** dan *low* `2.525,90`. TP1 `2.526,00` tercapai sehingga setengah posisi ditutup. Seorang peserta menulis: *“Sisa posisi dibiarkan sampai 20.55 karena sesudah candle pertama tidak ada high yang mencapai BE 2.529,65.”*

</details>

<details>
<summary>Periksa apakah OHLC mendukung cerita tersebut</summary>

*High* `2.530,20` pada candle pertama sudah berada di atas BE SELL (`2.529,65`). Dari data empat harga OHLC tanpa urutan *tick*, tidak diketahui apakah *high* terjadi sebelum atau sesudah TP1. Sesuai asumsi *replay* konservatif, sisa posisi diselesaikan pada BE di candle tersebut.

Hasil bagian pertama: `5 × 3,65 = 18,25 USD`. Sisa pada BE model: `0,00`. Total akhir: **`+18,25 USD` (`≈ +0,78R`)**. Asumsi urutan dan keterbatasan OHLC wajib ditulis di jurnal.

</details>

## Praktik · Menilai Dua Catatan Tanpa Nama

Catatan **P** mematuhi seluruh syarat dan menjaga risiko `1R`. Catatan **Q** melebarkan SL setelah harga mendekati batas tanpa mengurangi posisi. Keduanya merupakan simulasi baru.

<details>
<summary>Buka hasil yang berlawanan</summary>

- **P** berakhir **`−1R`**.
- **Q** pulih dan keluar **`+0,4R`** terhadap risiko awal.

</details>

<details>
<summary>Nilai lima bukti</summary>

1. P patuh berdasarkan bukti sebelum entry.
2. Q melanggar batas risiko yang sudah dikunci.
3. Pertahankan pemeriksaan pra-entry dan disiplin risiko P; simpan `−1R` pada kolom hasil.
4. Pada Q, simpan `+0,4R` pada kolom hasil tetapi tandai pelebaran SL sebagai pelanggaran yang wajib diperbaiki.
5. Dua sampel ini belum membuktikan peluang menang sistem ataupun membenarkan kebiasaan melebarkan SL.

Sasaran minimal empat dari lima bukti.

</details>

## Uji paham Bab 64

**1.** Apa yang dinyatakan oleh rasio RR awal pada rekaman K?

- **A.** Persentase kemenangan.
- **B.** Perbandingan potensi hasil terhadap risiko.
- **C.** Jumlah kemenangan berikutnya.

<details>
<summary>Periksa 1</summary>

**B.** Ukuran pembayaran dan probabilitas kejadian adalah dua besaran berbeda.

</details>

**2.** Rekaman M kemudian mencapai sasaran harga. Bagaimana menilai keputusan menunggu pukul `16.50`?

- **A.** Tetap tepat sesuai informasi yang tersedia saat itu.
- **B.** Otomatis salah.
- **C.** Dicatat sebagai transaksi menang.

<details>
<summary>Periksa 2</summary>

**A.** Pengaman kalender dan urutan waktu belum terpenuhi ketika keputusan diambil.

</details>

**3.** Kesalahan apa yang dapat langsung diperiksa dari satu catatan transaksi tunggal?

- **A.** Peluang menang sepanjang tahun.
- **B.** Hasil seratus transaksi berikutnya.
- **C.** Apakah entry mendahului penutupan candle yang diwajibkan.

<details>
<summary>Periksa 3</summary>

**C.** Ketepatan waktu dapat diverifikasi langsung dari dua catatan jam.

</details>

**4.** Satu candle M5 menyentuh dua batas tanpa urutan *tick*. Hal apa yang wajib dicatat?

- **A.** Urutan yang paling menguntungkan.
- **B.** Asumsi *replay* dan keterbatasan bukti OHLC.
- **C.** Anggapan bahwa *high* selalu terjadi lebih dahulu.

<details>
<summary>Periksa 4</summary>

**B.** Data OHLC tidak merekam urutan detik demi detik.

</details>

**5.** Enam kemenangan dari sepuluh transaksi menyatakan...

- **A.** Frekuensi di dalam sampel sepuluh transaksi tersebut.
- **B.** Jaminan transaksi berikutnya.
- **C.** Kewajiban menang sesudah satu kekalahan.

<details>
<summary>Periksa 5</summary>

**A.** Kesimpulan yang lebih luas menuntut sampel yang jauh lebih besar dan seragam.

</details>

Catat nilai teori terpisah dengan sasaran minimal empat dari lima.

## Melanjutkan ke Godaan Mengejar Harga

Melihat rekaman M mencapai tujuan tanpa membawa posisi sering memunculkan dorongan untuk tidak melewatkan pergerakan berikutnya. Pada [Bab 65](65-fomo-dan-chasing.md), biaya nyata dari mengejar harga (**FOMO dan *chasing***) diukur secara tepat dengan angka.

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Gunakan [advancePosition](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js) dalam mode riwayat tertutup untuk L. Pisahkan keluaran model dari riwayat broker. Jangan memberi nilai uang pada M yang dilewatkan. Pertahankan rubrik K, L dan M sebelum membuka hasil.

</details>
