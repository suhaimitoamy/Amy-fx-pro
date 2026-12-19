# Bab 08 · Swing Minor dan Swing Mayor

[Belajar](../ACADEMY_CURRICULUM.md) · Level 2 · Market structure · Swing minor dan mayor

## 1. Pengertian Swing Minor dan Swing Mayor
Tidak semua *Swing High* dan *Swing Low* memiliki bobot kepentingan yang sama. Di atas satu *timeframe*, terdapat dua tingkatan titik balik:
- **Swing Minor (Internal):** Titik balik kecil yang terbentuk oleh pantulan singkat di dalam satu kaki pergerakan harga utama.
- **Swing Mayor (Eksternal):** Titik balik besar yang benar-benar mengendalikan arah tren atau menjadi batas utama sebuah rentang harga (*range*).

Ibarat sebuah perjalanan menaiki gunung, **swing mayor** adalah puncak bukit dan lembah besarnya, sedangkan **swing minor** adalah anak tangga kecil di sepanjang jalur pendakian.

## 2. Perbedaan Ciri dan Peran di Grafik
| Aspek | Swing Minor | Swing Mayor |
| --- | --- | --- |
| **Lokasi** | Di dalam *leg* antara dua titik mayor | Di ujung awal dan ujung akhir pergerakan utama |
| **Waktu konfirmasi** | Lebih cepat (sering hanya butuh 3 candle) | Lebih lambat (menunggu struktur yang lebih luas terbukti) |
| **Fungsi utama** | Pemicu konfirmasi masuk (*MSS/CHoCH*) di *timeframe* kecil | Menentukan arah tren besar (*bias*) dan batas invalidasi utama |

## 3. Cara Membedakan Keduanya pada XAU/USD
Misalkan **XAU/USD H1** bergerak naik dari **2.440,00** ke **2.465,00**:
- Di dalam kenaikan $25 tersebut, harga sempat turun sebentar dari `2.452,00` ke `2.449,00`, lalu lanjut naik menembus `2.452,00` menuju `2.465,00`.
- Titik **`2.440,00`** dan **`2.465,00`** membentuk kerangka utama (**swing mayor**).
- Titik **`2.452,00`** dan **`2.449,00`** adalah riak kecil di dalam perjalanan naik tersebut (**swing minor**).

Jika harga turun menembus `2.449,00`, pergerakan naik kecil memang terganggu, tetapi **tren utama H1 baru benar-benar patah** apabila harga menembus batas mayor **`2.440,00`**.

## 4. Hubungan dengan *Timeframe* Lebih Tinggi
Sering kali, sebuah *swing minor* di grafik **H1** akan terlihat seperti *swing mayor* yang sangat jelas saat dibuka di grafik **M5** atau **M15**. Karena itu, saat menentukan *bias* atau menarik *dealing range*, selalu pastikan **level swing mana yang menjadi patokan utama** agar tidak mudah tertipu oleh patahan kecil.

## Praktik mandiri · Ada satu titik yang sengaja saya lewati

Kita pindah ke rekaman M5 lain. Semua baris di bawah sudah selesai saat jam menunjukkan 11.00. Saya hanya menampilkan high karena tugasmu khusus memeriksa puncak. Angka ini milik simulasi terpisah.

| Mulai | High |
|---|---:|
| 10.00 | 2.419,00 |
| 10.05 | 2.421,00 |
| 10.10 | 2.420,00 |
| 10.15 | 2.423,00 |
| 10.20 | 2.422,00 |
| 10.25 | 2.424,00 |
| 10.30 | 2.421,50 |
| 10.35 | 2.420,50 |
| 10.40 | 2.422,50 |
| 10.45 | 2.421,00 |
| 10.50 | 2.420,00 |
| 10.55 | 2.419,50 |

Saya mengirim catatan berikut.

> “Puncak 10.15 adalah mayor. Saya membandingkannya dengan 10.05 dan 10.40. Keduanya lebih rendah.”

Kalau kamu hanya memeriksa tiga harga yang saya sebutkan, hitungan saya tampak benar. Tunjukkan di mana saya salah memilih pembanding. Susun daftar puncak minor, pilih puncak mayor yang sah dan tulis kapan kamu boleh memakainya.

<details>
<summary>Periksa daftar minor sebelum membandingkan hasil akhir</summary>

| Letak puncak | High | Diketahui sebagai minor |
|---|---:|---|
| 10.05 | 2.421,00 | 10.15 |
| 10.15 | 2.423,00 | 10.25 |
| 10.25 | 2.424,00 | 10.35 |
| 10.40 | 2.422,50 | 10.50 |

Saya melewati puncak **10.25**. Padahal itulah tetangga kanan langsung untuk puncak 10.15 dalam daftar minor. Karena 2.424,00 lebih tinggi dari 2.423,00, usulan saya gagal.

Sekarang geser satu baris. Di antara 10.15, 10.25 dan 10.40, yang paling tinggi adalah **10.25**. Puncak kanannya baru terkonfirmasi setelah candle 10.45 selesai. Jadi puncak 10.25 diketahui sebagai mayor pada **10.50**.

</details>

Sekarang putar ulang dan berhenti di 10.47. Puncak 10.40 sudah terlihat jelas. Kita bahkan tahu dari rekaman tadi bagaimana ceritanya berakhir. Apakah kamu tetap akan menampilkan tanda mayor pada 10.25?

<details>
<summary>Periksa apa yang boleh terlihat di 10.47</summary>

Belum. Candle 10.45 baru berjalan dua menit. Kamu boleh menampilkan tanda minor di 10.25 karena buktinya sudah lengkap sejak 10.35. Untuk tanda mayor, kamu masih membutuhkan konfirmasi minor di kanan.

Kalau kamu langsung tahu harus menunggu tetapi kesulitan membaca jam, tuliskan label candle kanan yang terakhir kamu perlukan, lalu tambahkan durasi M5. Di sini 10.45 ditambah lima menit menjadi 10.50.

</details>

## Uji paham

Berikan satu poin untuk setiap jawaban benar.

**1.** Saat memeriksa apakah sebuah Swing High minor juga merupakan puncak mayor, apa yang menjadi pembandingnya?

- **A.** Swing High minor tepat sebelumnya dan sesudahnya.
- **B.** Dua candle dengan badan paling panjang di sekitarnya.
- **C.** Swing Low terdekat di setiap sisi.

<details>
<summary>Periksa jawaban 1</summary>

**A.** Periksa urutan puncak minor. Titik rendah tidak digunakan untuk mengurutkan tinggi puncak.

</details>

**2.** Tiga low minor berurutan yang sudah terkonfirmasi adalah 2.440,20, 2.439,90 dan 2.439,90. Apa status titik tengah?

- **A.** Kehilangan status minor.
- **B.** Menjadi mayor karena lebih rendah dari titik kiri.
- **C.** Tetap minor dan tidak lolos sebagai mayor.

<details>
<summary>Periksa jawaban 2</summary>

**C.** Titik kanan setara. Pemeriksaan kedua gagal sementara bukti pada tiga candle untuk masing-masing minor tetap berlaku.

</details>

**3.** High minor di kanan berlabel 08.35 pada M5. Candle 08.40 menjadi bukti terakhir yang dibutuhkan. Kapan paling awal high mayor di tengah dapat diketahui jika syarat harga terpenuhi?

- **A.** 08.35
- **B.** 08.45
- **C.** 08.40

<details>
<summary>Periksa jawaban 3</summary>

**B.** Candle bukti baru selesai pukul 08.45. Jam itu berlaku untuk konfirmasi minor kanan sekaligus konfirmasi mayor di tengah.

</details>

**4.** Untuk menguji tiga low minor pada M5, apa yang perlu dilakukan terhadap timeframe?

- **A.** Tetap di M5 dan tampilkan daftar low minor.
- **B.** Pindah ke M15 karena ada tiga titik.
- **C.** Pindah ke H1 karena kata mayor selalu berarti satu jam.

<details>
<summary>Periksa jawaban 4</summary>

**A.** Kita mengubah kumpulan titik yang diperiksa. Mengganti timeframe akan membentuk kumpulan candle lain.

</details>

**5.** Puncak terakhir lebih tinggi dari seluruh puncak di kiri. Belum ada puncak minor yang terkonfirmasi di kanan. Apa yang bisa kamu simpulkan?

- **A.** Otomatis mayor karena paling tinggi di layar.
- **B.** Perbandingan mayor masih kekurangan satu puncak di kanan.
- **C.** Sudah mayor selama ada satu low minor sesudahnya.

<details>
<summary>Periksa jawaban 5</summary>

**B.** Menjadi puncak tertinggi yang terlihat belum melengkapi urutan tiga puncak minor.

</details>

Empat jawaban benar memenuhi ambang teori. Untuk praktik, coba susun lagi daftar puncak pada 10.47 dan 10.50. Tunjukkan satu titik yang mendapat keterangan baru tanpa berpindah harga.

## Sekarang baca dari kiri ke kanan

Kita kembali ke chart utama pukul 16.15. Tampilkan semua puncak minor. Selain B, E dan H, sekarang ada L. Coba buktikan sendiri dengan high K, L dan M di atas.

| Puncak | B | E | H | L |
|---|---:|---:|---:|---:|
| Harga | 2.452,30 | 2.453,20 | 2.452,85 | 2.453,45 |

Tadi kita bertanya apakah E lebih tinggi dari **dua** puncak di sisinya. Sekarang saya akan mengubah pertanyaannya. Kalau kamu berdiri di H dan hanya boleh menoleh ke **satu puncak sebelumnya**, apakah H lebih tinggi atau lebih rendah?

Kenapa jawabanmu bisa berubah kalau kamu tanpa sengaja membandingkan H dengan B? Di Bab 09 kita akan memberi nama pada hubungan antartitik ini, lalu melakukan hal yang sama pada dasar D, G, J dan N.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

**Interaksi.** Gunakan data A–I dari jalur utama Bab 07, tambah J–O sesuai tabel dan teks. Simpan waktu observasi saat menyalakan atau meredupkan lapisan minor dan mayor. Label tiap titik memuat lokasi serta waktu bukti tersedia. Untuk layar sempit, sediakan daftar vertikal dengan pemilihan tiga titik sejenis. Jangan memindahkan posisi candle ketika penanda disaring.

**Validasi.** Pakai hasil high, low, majorHigh dan majorLow dari fungsi swings pada candle selesai dengan interval yang tepat. Tanda mayor mengikuti indeks known dari minor kanan. Pada kasus perubahan N pulihkan harga asli sebelum pelajaran berikutnya. Contoh 10.00–10.55 hanya menilai high. Jangan menambahkan low rekaan untuk dinilai.

**Umpan balik.** Jika peserta memilih titik yang dilewati, tampilkan urutan minor lengkap. Jika memilih waktu terlalu dini, sembunyikan candle yang belum selesai. Catat secara terpisah kemampuan mengenali minor, memilih pembanding sejenis, menolak nilai setara dan menentukan saat konfirmasi. Jangan menguji arah tren di sini.

**Rujukan**

- [Aturan struktur Academy](../ACADEMY_TRADING_RULES.md)
- [Mapping · Pemeriksaan minor, mayor dan waktu konfirmasi](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js)
- [Mapping · Skala struktur tiap timeframe](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js)

</details>
