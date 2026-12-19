# Bab 51 · Position Sizing pada XAU/USD

[Belajar](../ACADEMY_CURRICULUM.md) · Level 7 · Risiko dan pengelolaan posisi · Position sizing

## 1. Menelusuri satuan dari USD ke lot
Mulai dari anggaran risiko simulasi dalam USD. Bagi dengan risiko net per troy ounce untuk mendapatkan jumlah ounce. Bagi lagi dengan jumlah ounce per lot sesuai spesifikasi kontrak latihan. Periksa volume minimum dan langkah perubahan volume sebelum mencatat ukuran akhir.

## 2. Apa akibat pembulatan satu langkah?
Anggaran 25 USD dan risiko 2,35 USD per ounce memberi kapasitas sekitar 10,638 ounce. Andaikan satu lot berisi 100 ounce dengan langkah 0,01 lot. Volume 0,10 lot berisiko 23,50 USD, sedangkan 0,11 lot berisiko 25,85 USD.

Bulatkan ke bawah dan hitung ulang. Jika ukuran minimum sudah berlebihan, catat bahwa volume yang sesuai tidak tersedia. Spesifikasi contoh ini hanya berlaku pada kartu latihan.

## 3. Uji satu langkah di atas 0,10 lot

> XAU/USD, akun latihan USD. Pakai tiket pertama [Bab 50](50-rr-setelah-biaya.md). Anggaran dan spesifikasi di sini diberikan untuk latihan hitung. Angka itu tidak menentukan berapa risiko yang sesuai untuk akun pribadi.

Kamu menulis **0,10 lot**. Saya belum akan memberi tanda benar. Saya ingin kamu menekan tombol tambah satu kali pada tiket latihan yang belum dikirim. Angkanya menjadi 0,11 lot.

Sekarang jawab dengan uang. Berapa perbedaan risiko antara dua angka yang terlihat hampir sama itu?

## 4. Baca satuan di belakang 2,35

BUY 2.400,00. SL 2.398,00. Biaya 0,35. Kita mendapatkan **2,35 USD per troy ounce** bila harga keluar sesuai batas pada model. Kamu diberi anggaran risiko 25,00 USD untuk latihan ini.

Coba bagi 25,00 dengan 2,35. Hasilnya sekitar 10,6383. Sebelum menulis di kolom lot, ucapkan satuannya.

<details>
<summary>Ikuti satuannya sampai selesai</summary>

Setiap troy ounce menghabiskan 2,35 USD dari anggaran. Dengan 25,00 USD, perhitungan mentah memberi ruang sekitar **10,6383 troy ounce**.

Kolom volume meminta lot. Kita masih perlu membaca berapa troy ounce yang diwakili satu lot di simbol latihan ini. Kalau langsung mengetik 10,63 di kolom lot, kamu sedang menukar dua satuan yang berbeda.

</details>

Buka kembali [Bab 03](03-lot-leverage-margin-balance-dan-equity.md) jika kamu perlu membedakan volume, leverage dan jaminan. Di kartu latihan ini kita memakai hubungan linear antara perubahan harga XAU/USD dan jumlah troy ounce.

| Spesifikasi latihan | Nilai |
|---|---:|
| Ukuran kontrak satu lot | 100 troy ounce |
| Volume minimum | 0,01 lot |
| Langkah perubahan | 0,01 lot |
| Volume maksimum per transaksi | 2,00 lot |
| Mata uang akun | USD |

Tidak ada posisi atau order lain. Batas volume gabungan dan margin tidak menghalangi contoh ini. Pada simbol lain periksa kembali ukuran kontrak, satuan, aturan volume dan metode perhitungan. Jangan mengambil angka 100 hanya dari nama XAU/USD.

## 5. Hitung dari dua arah

Dari jumlah emas tadi, bagi 10,6383 dengan 100. Volume mentah sekitar **0,106383 lot**. Sekarang coba dari arah sebaliknya. Satu lot mewakili 100 troy ounce. Risiko model untuk satu lot berarti 100 × 2,35 = 235,00 USD. Bagi anggaran 25,00 dengan 235,00. Kamu kembali ke angka volume yang sama.

Di kalkulator, kalau kamu membulatkan seperti biasa ke dua desimal, angka yang tampil bisa 0,11. Mari kita periksa akibatnya sebelum memilih.

| Volume | Troy ounce | Risiko USD |
|---|---:|---:|
| 0,09 | 9 | 21,15 |
| 0,10 | 10 | 23,50 |
| 0,11 | 11 | 25,85 |

Selisih satu langkah sama dengan satu troy ounce, jadi jawabannya **2,35 USD**. Volume 0,11 melampaui anggaran sebesar 0,85. Volume 0,10 menyisakan 1,50.

Dalam tugas mencari volume terbesar yang masih muat, kita turun ke langkah sah yang tidak melewati anggaran, lalu hitung ulang risikonya. Tidak ada kewajiban menghabiskan sisa 1,50 itu. Volume lebih kecil bisa tetap memenuhi batas. Pertanyaan latihan ini meminta yang terbesar supaya kamu bisa membuktikan batasnya.

## 6. Jangan pindahkan SL untuk menyelamatkan angka lot

Pegang volume 0,10 sebentar. Pada salinan lain, struktur yang sudah diperiksa memberi SL lebih jauh di 2.397,00. Entry dan biaya tetap. Hitung lagi risiko untuk sepuluh troy ounce.

<details>
<summary>Geser garis SL pada salinan saja</summary>

Jarak ke SL sekarang 3,00. Tambahkan 0,35 sehingga risiko per troy ounce 3,35. Sepuluh troy ounce memerlukan **33,50 USD**. Anggaran sudah terlampaui.

Untuk uji ukuran saja, 25,00 ÷ 335,00 ≈ 0,07463 lot. Volume 0,07 memberi 23,45 USD dan 0,08 memberi 26,80 USD.

</details>

Apakah dengan mengganti volume menjadi 0,07 kita sudah boleh menerima tiket baru itu?

<details>
<summary>Buka kembali TP1 di 2.404,00</summary>

Potensi hasil bersih masih 3,65 per troy ounce. Risiko kini 3,35. RR net sekitar 1,09. Jadi harga itu gagal. Mengurangi volume menurunkan jumlah uang pada kedua sisi secara sebanding. Rasio per satuannya tetap.

Simpan 0,07 sebagai hasil latihan ukuran. Keputusan tiket ini **tanpa entry pada harga tersebut**. Kembalikan SL asli untuk latihan berikutnya.

</details>

Ini alasan saya ingin kamu bisa menunjukkan dua bukti terpisah. Satu membandingkan risiko dengan hasil di chart. Satu lagi membandingkan risiko uang dengan anggaran. Angka yang baik pada satu pemeriksaan tidak menutup kekurangan pada pemeriksaan lain.

## 7. Ketika tombol minus sudah mentok

Gunakan tiket awal tetapi ganti hanya anggaran simulasi menjadi 2,00 USD. Di langkah terkecil 0,01 lot, risiko model sudah 2,35. Kalau kamu menekan minus sekali lagi, berapa volume positif yang tersedia di bawah minimum?

Tidak ada. Catat **tidak ada volume yang memenuhi**. Jangan menaikkan anggaran diam-diam, memindahkan ekstrem struktur atau menganggap leverage yang lebih besar mengurangi perubahan nilai sepuluh troy ounce untuk gerakan harga yang sama.

Bahkan ketika hitungan muat, itu tetap perkiraan berdasarkan harga dan biaya yang diberikan. Model tidak menjamin pengisian persis di SL. Margin, pembatasan volume dan spesifikasi akun juga harus diperiksa tersendiri. Jika mata uang hasil berbeda dari mata uang anggaran, kita memerlukan konversi yang sesuai sebelum membandingkan keduanya.

## Praktik · nama simbol mirip, kontrak berubah

Pada kartu simulasi lain satu lot mewakili **50 troy ounce**, minimum 0,02 lot, langkah 0,02 dan maksimum 1,00 lot. Akun USD, tidak ada posisi lain. Risiko per troy ounce 2,35 dan anggaran 25,00 USD. Syarat lain pada kartu lolos.

Hitung risiko satu lot, volume mentah, volume sah terbesar, risiko pada volume pilihan dan bukti satu langkah di atasnya.

<details>
<summary>Periksa dengan menukar tampilan lot ke troy ounce</summary>

1. Satu lot memberi risiko 50 × 2,35 = 117,50 USD.
2. Volume mentah 25,00 ÷ 117,50 ≈ 0,212766 lot.
3. Langkah 0,02 membawa kita ke 0,20 lot. Angka 0,21 tidak ada di urutan langkah.
4. Volume 0,20 mewakili 10 troy ounce dan risiko 23,50 USD.
5. Langkah berikut 0,22 mewakili 11 troy ounce dan risiko 25,85 USD. Terlalu besar.

Sasaran empat dari lima. Jika kamu memilih 0,21, tulis tiga angka berurutan mulai 0,18 dengan menambah 0,02. Jika kamu menyalin 0,10, hitung berapa troy ounce yang diwakilinya pada kontrak baru. Memilih volume yang melampaui anggaran harus diperbaiki sebelum lanjut.

</details>

Pada dua kartu, volume lot berbeda tetapi jumlah emas yang kita pakai dalam latihan akhirnya sama. Itulah mengapa saya meminta jawaban dalam uang di awal bab.

## Uji paham Bab 51

**1.** Anggaran USD dibagi risiko USD per troy ounce menghasilkan apa?

- **A.** Jumlah troy ounce.
- **B.** Lot tanpa perlu spesifikasi.
- **C.** Persentase margin.

<details>
<summary>Periksa 1</summary>

**A.** Kita masih perlu mengubah jumlah emas menjadi lot sesuai kontrak.

</details>

**2.** Volume mentah 0,10638, langkah 0,01. Berapa volume terbesar yang tidak melampaui hasil mentah jika batas lainnya lolos?

- **A.** 0,11.
- **B.** 0,10.
- **C.** 0,10638.

<details>
<summary>Periksa 2</summary>

**B.** Uji langkah sah ke bawah dengan menghitung ulang uang.

</details>

**3.** Minimum sudah melampaui anggaran risiko. Apa keputusan?

- **A.** Ambil minimum karena tersedia.
- **B.** Hilangkan biaya.
- **C.** Tidak ada volume positif yang memenuhi.

<details>
<summary>Periksa 3</summary>

**C.** Batas anggaran tetap berlaku pada langkah terkecil.

</details>

**4.** Dengan biaya per satuan tetap, bisakah mengurangi lot memperbaiki RR net yang gagal?

- **A.** Tidak, kedua sisi berubah sebanding.
- **B.** Bisa, karena jarak TP bertambah.
- **C.** Bisa, karena SL otomatis mendekat.

<details>
<summary>Periksa 4</summary>

**A.** Perubahan ukuran tidak memindahkan garis harga.

</details>

**5.** Mengapa ukuran kontrak perlu dibaca lagi pada simbol lain?

- **A.** Untuk menentukan arah pasar.
- **B.** Untuk mengetahui jumlah unit yang diwakili satu lot.
- **C.** Untuk memilih target terjauh.

<details>
<summary>Periksa 5</summary>

**B.** Volume lot saja belum menyatakan perubahan nilai dalam uang.

</details>

Target teori empat dari lima, terpisah dari latihan hitung.

## Bagi dua di kepala dulu

Bawa kembali kartu 100 troy ounce per lot, minimum dan langkah 0,01. Posisi latihan 0,10 lot mudah dibagi dua. Coba ulangi dengan 0,09 lot. Di mana kamu akan menemukan tombol 0,045? Di Bab 52 kita perlu mengecek pembagian itu sebelum mengandalkannya di TP1.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Gunakan risiko per satuan dari [netRR dan openPosition](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js). Lapisan latihan mengubahnya ke USD sesuai kartu kontrak. Jangan menyatakan Mapping mengetahui otomatis spesifikasi atau anggaran broker. Untuk produk dan akun lain periksa metode hitung serta mata uang hasil. Rujukan teknis [MQL5 tentang kontrak dan batas volume](https://www.mql5.com/en/book/automation/symbols/symbols_volume) dan [estimasi hasil dalam mata uang akun](https://www.mql5.com/en/book/automation/experts/experts_ordercalcprofit). Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
