# Bab 65 · FOMO dan Chasing

[Belajar](../ACADEMY_CURRICULUM.md) · Level 9 · Psikologi dan evaluasi · FOMO dan chasing

## 1. Membedakan Perasaan dari Tindakan Eksekusi

Ketika harga meninggalkan area tunggu dengan cepat tanpa membawa posisi, sering muncul rasa takut tertinggal peluang yang disebut **Fear of Missing Out (FOMO)**. Perasaan ini wajar dialami. Kesalahan baru terjadi ketika perasaan tersebut berubah menjadi tindakan **chasing**—yakni menerima harga masuk baru di luar rencana sehingga syarat rasio, jarak, atau struktur tiket sudah gagal.

Kerangka *ICT Bootcamp* mengingatkan dua jebakan yang memperkuat perilaku *chasing*:

- **Mentalitas lotre (*lottery brain*):** memperlakukan pasar seperti perburuan jackpot tunggal daripada bisnis berbasis probabilitas.
- **Efek kasino (*sometimes the casino pays*):** ketika tindakan mengejar harga buruk sesekali berakhir profit, lonjakan dopamin memperkuat kebiasaan salah tersebut.

## 2. Mengukur Ongkos Mengejar Satu Dolar

Pada tiket BUY XAU/USD dengan acuan `2.400,00`, SL `2.398,00`, TP1 `2.404,00`, dan biaya `0,35`, nilai RR net awal sekitar **`1,55`**. Apabila harga sudah naik menjadi **`2.401,00`**:

- Hasil bersih tersisa menyusut menjadi `3,00 − 0,35 = 2,65`.
- Risiko bersih membesar menjadi `3,00 + 0,35 = 3,35`.
- Rasio turun tajam menjadi `2,65 ÷ 3,35 ≈` **`0,79`**.

Menggeser harga masuk sejauh satu dolar saja langsung merusak keunggulan matematis transaksi.

## 3. Saat Harga Menjauh Sebelum Rencana Tersentuh

> Simulasi XAU/USD, WITA. Melanjutkan konteks [Bab 64](64-probabilitas-dan-ketidakpastian.md) pada salinan tiket [Bab 60](60-trading-plan-lengkap.md).

Tepat pukul `17.45`, layar menampilkan `2.417,00`, sehingga tiket menunggu *retracement* ke **`2.416,35`**. SL berada di `2.415,10`, TP1 `2.420,50`, dan biaya `0,35`. Pada `17.47`, candle M5 yang masih berjalan bergerak naik ke **`2.418,00`** tanpa pernah kembali ke acuan.

<details>
<summary>Ukur apa yang hilang ketika harga 2.416,35 diganti menjadi 2.418,00</summary>

| Harga BUY | Risiko net | Ruang net ke TP1 | RR net |
|---|---:|---:|---:|
| 2.416,35 | 1,60 | 3,80 | 2,375 |
| 2.418,00 | 3,25 | 2,15 | ≈ 0,66 |

Harga baru berjarak `1,65` dari acuan kembali. Risiko uang untuk `10` troy ounce melonjak dari **`16,00 USD`** menjadi **`32,50 USD`**. Tidak ada struktur baru yang selesai dan level TP1 tidak berubah; satu-satunya hal yang bertambah hanyalah keinginan untuk ikut bergerak.

</details>

## 4. Mengapa Menurunkan Ukuran Lot Tidak Memperbaiki *Chasing*

Apabila volume diturunkan menjadi `0,04` lot (`4` troy ounce × `3,25` = `13,00 USD`) agar kembali di bawah batas uang `16,00 USD`, apakah harga `2.418,00` menjadi layak?

<details>
<summary>Periksa dua syarat yang tetap gagal</summary>

Tidak. Harga belum kembali sesuai metode, dan perbandingan hasil terhadap risiko tetap `8,60 ÷ 13,00 ≈` **`0,66`**. Menggeser TP1 ke `2.430,00` juga keliru karena level likuiditas valid `2.420,50` masih utuh di grafik.

</details>

Perlu dibedakan pula antara *chasing* dan selisih kecil yang masih diizinkan. Apabila pada saat pemeriksaan pertama harga berbeda tipis dari *close* tetapi tetap lolos metode, toleransi jarak, rasio, risiko, dan pengaman, selisih tersebut bukan pelanggaran.

## 5. Kapan Status Menunggu Berakhir?

<details>
<summary>Majukan ke penutupan 17.50</summary>

Candle M5 pukul `17.45–17.50` mencatat *low* `2.416,70`, *high* **`2.420,60`**, dan *close* `2.419,90`. Lima menit berikutnya harga turun kembali tepat ke `2.416,35`.

</details>

<details>
<summary>Periksa alasan berakhirnya tiket</summary>

Pada pukul `17.50`, TP1 `2.420,50` sudah tercapai lebih dahulu sebelum harga menyentuh acuan masuk. Status tiket berakhir sebagai **`MISSED`** tanpa pengisian. Kembalinya harga ke `2.416,35` pada `17.55` terjadi dalam keadaan tujuan awal sudah terambil sehingga tiket lama tidak boleh diaktifkan kembali.

Nilai `38,00 USD` tidak boleh dicatat sebagai kerugian atau “uang yang hilang” karena pengisian di `2.416,35` tidak pernah tersedia selama tiket berlaku.

</details>

## Praktik · Tiga Catatan dari Simulasi SELL

Close acuan `2.530,00`, SL `2.532,00`, TP1 `2.526,00`, biaya `0,35`, toleransi *direct* `0,80`, dorongan biasa. Semua pengaman lolos:

- **Sari** memeriksa pertama kali di `2.529,80`, menulis RR sekitar `1,55`, lalu memakai *direct*.
- **Rafi** menunggu *retracement* ke `2.531,00`, melihat harga turun ke `2.528,60` tanpa kontak, lalu membuka SELL karena takut tertinggal.
- **Dina** sempat ingin masuk di `2.528,60`, memeriksa ulang tiketnya, tetap menunggu, hingga TP1 tercapai sebelum kontak.

Evaluasi ketiga tindakan dan tunjukkan satu perhitungan yang mengoreksi klaim pada pesan pertama.

<details>
<summary>Cocokkan lima bukti</summary>

1. Selisih `0,20` milik Sari lolos toleransi jarak, tetapi hasil hitungnya wajib diverifikasi ulang.
2. Rafi mengganti metode dan mengejar harga tanpa kontak (*chasing*).
3. Dina mencatat `MISSED` tanpa pelanggaran; perasaan ingin masuk terpisah dari tindakan.
4. Pada **`2.529,80`**, hasil bersih `3,45` dan risiko bersih `2,55` → **`3,45 ÷ 2,55 ≈ 1,35`** (gagal syarat `1,5`; klaim `1,55` pada pesan Sari keliru).
5. Kalimat kendali yang tepat untuk posisi Dina: *“Selama tujuan masih utuh, tunggu acuan. Setelah tujuan tercapai, akhiri tiket.”*

Sebagai perbandingan, pada harga `2.529,98`, hasil `3,63 ÷ 2,37 ≈ 1,53` lolos toleransi dan rasio. Sasaran minimal empat dari lima poin.

</details>

## Uji paham Bab 65

**1.** Seorang pelaku simulasi merasa takut tertinggal tetapi tetap mengikuti aturan rencana. Hal apa yang terbukti?

- **A.** Muncul perasaan tanpa pelanggaran eksekusi.
- **B.** Pasti terjadi *chasing*.
- **C.** Pasti ada transaksi baru.

<details>
<summary>Periksa 1</summary>

**A.** Perasaan dan kepatuhan tindakan dinilai terpisah.

</details>

**2.** Mengecilkan volume lot pada contoh BUY `2.418,00` hanya memperbaiki...

- **A.** Waktu kontak.
- **B.** Jumlah uang yang berisiko.
- **C.** Jarak ke target.

<details>
<summary>Periksa 2</summary>

**B.** Rasio imbal hasil terhadap risiko per unit tetap `0,66`.

</details>

**3.** Apa yang mengakhiri tiket tunggu pada pukul `17.50`?

- **A.** Harga bergerak cepat.
- **B.** Ada pihak lain yang masuk pasar.
- **C.** TP1 tercapai sebelum harga menyentuh entry.

<details>
<summary>Periksa 3</summary>

**C.** Tujuan utama tiket lama sudah terambil.

</details>

**4.** Bukti paling kuat untuk menguji dugaan *chasing* adalah...

- **A.** Harga serta metode awal, perubahan yang dibuat, dan waktu bukti baru.
- **B.** Hanya hasil uang akhir.
- **C.** Jumlah pesan yang masuk.

<details>
<summary>Periksa 4</summary>

**A.** Bandingkan tindakan langsung terhadap syarat tiket yang sudah dikunci.

</details>

**5.** Apabila rasio pada sebuah laporan tidak cocok dengan data harga, langkah pertama yang tepat adalah...

- **A.** Menerima bila labelnya berwarna hijau.
- **B.** Menghitung ulang menggunakan harga dan biaya yang sama.
- **C.** Menyimpulkan motif penulis pesan.

<details>
<summary>Periksa 5</summary>

**B.** Selalu periksa fakta hitungan yang dapat diuji.

</details>

Catat nilai teori terpisah dari praktik tiga pesan dengan sasaran minimal empat dari lima.

## Melangkah ke Risiko Balas Dendam Setelah Rugi

Apabila dorongan FOMO muncul setelah melewatkan peluang, dorongan **revenge trading** dan **overtrading** justru sering muncul tepat setelah menelan kerugian. Analisis dan pagar strukturalnya dibahas pada [Bab 66](66-revenge-trading-dan-overtrading.md).

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Pesan Sari sengaja memuat hasil hitung keliru. Perlihatkan koreksi dalam pembahasan. Gunakan [netRR](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js) dan [checkEntry](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js). Jangan menyimpulkan motif dari jarak saja.

</details>
