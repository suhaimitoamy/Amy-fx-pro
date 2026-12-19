# Bab 34 · Konfluensi Zona dengan OTE

[Belajar](../ACADEMY_CURRICULUM.md) · Level 5 · Point of Interest · Konfluensi dengan OTE

## 1. Menguji Pertemuan Zona terhadap Pita OTE
Sebelum menambahkan keterangan **OTE** pada sebuah kandidat *Point of Interest* (POI), batas kotak kandidat harus **dikunci terlebih dahulu** agar pengukuran tetap objektif. Pada simulasi XAU/USD M15 pukul `15.00` WITA (harga terakhir **`2.480,30`**):

| Lapisan | Batas Harga | Keterangan |
|---|---|---|
| **OB SELL** | `2.480,60–2.485,80` | Aktif |
| **FVG SELL** | `2.481,20–2.482,40` | Aktif |
| **OB + FVG SELL** | `2.481,20–2.482,40` | Jarak **`0,90`**, titik tengah **`2.481,80`** |

Pada pita OTE turun **`2.480,89–2.483,58`**, seluruh kotak gabungan OB + FVG berada di dalam pita. Satu harga uji seperti `2.482,00` berada di dalam OB, di dalam FVG, dan sekaligus di dalam pita OTE.

## 2. Irisan Sebagian Tidak Memotong Batas Kotak Asal
Apabila pita pembanding digeser menjadi **`2.482,00–2.484,00`**, hanya sebagian kotak OB + FVG (`2.482,00–2.482,40`, lebar **`0,40`**) yang berada di dalam pita, bahkan titik tengah kotak (`2.481,80`) berada di bawah pita. Meski demikian:
- Kandidat **tetap memenuhi syarat konfluensi OTE** karena terdapat harga yang dimiliki bersama (contoh: `2.482,20`).
- **Batas kandidat tetap dipertahankan `2.481,20–2.482,40`** (titik tengah tetap `2.481,80`, jarak tetap `0,90`). Memotong kotak menjadi `2.482,00–2.482,40` akan mengubah dua metrik lokasi secara keliru.

## 3. Perbedaan Syarat Sentuhan Satu Titik (Bab 33 vs Bab 34)
Bandingkan dua aturan presisi yang berbeda:

| Tujuan Pemeriksaan | Kasus Ujung Tepat Bertemu (`2.482,40`) | Keputusan |
|---|---|---|
| **Membentuk area baru OB + FVG** (Bab 33) | Tinggi irisan nol (`2.482,40–2.482,40`) | **Tidak terbentuk** (wajib lebar positif `> 0`) |
| **Menguji apakah zona menyentuh pita OTE** (Bab 34) | Satu harga bersama (`2.482,40`) | **Sah mengenai OTE** (cukup minimal satu harga bersama) |

## 4. Uji Presisi 0,01 *Point* dan Pewarisan Label
Jika tepi bawah pita digeser `0,01` ke **`2.482,41–2.484,00`**, ketiga kandidat harus diuji secara **independen**:

| Kandidat | Tepi Atas | Bertemu Pita `2.482,41–2.484,00`? |
|---|---:|---|
| **OB SELL** | `2.485,80` | **Ya** (contoh bukti: `2.483,00`) |
| **FVG SELL** | `2.482,40` | **Tidak** (kurang `0,01`) |
| **OB + FVG SELL** | `2.482,40` | **Tidak** (kurang `0,01`) |

Keterangan OTE pada OB tunggal **tidak otomatis diwariskan** ke kotak gabungan. Akibatnya, dalam urutan prioritas Mapping (Bab 37), **OB tunggal yang mengenai OTE** akan mendahului **gabungan OB + FVG yang tidak mengenai OTE**.

## 5. Pita OTE Disembunyikan vs Impuls Aktif Hilang
Tidak adanya pita OTE di layar dapat disebabkan dua hal berbeda:
1. **Pengaturan tampilan disembunyikan:** data pita sebenarnya masih aktif; penilaian pertemuan OTE **tidak berubah**.
2. **Impuls aktif sudah batal** (karena *close* mencapai asal): pita OTE untuk sisi tersebut memang tidak tersedia. OB, FVG, dan gabungannya tetap dapat dinilai menggunakan aturan lain tanpa label OTE, dan analis **dilarang meminjam** pita lama atau pita arah sebaliknya.

## Praktik mandiri · Matikan lapisan bantuan

Simulasi BUY baru. Batas mayor M15 2.430,00 dan 2.450,00. Harga terakhir 2.441,00. OB 2.431,00–2.434,50 dan FVG 2.433,00–2.436,00. Keduanya masih berlaku. Anggap waktu pengamatan sudah melewati pembentukan keduanya.

Gambarkan bagian bersama dahulu. Ukur titik tengah dan jarak ke tepi terdekat dari harga sekarang. Tulis angkanya sebelum membuka tiga pita.

<details>
<summary>Buka tiga salinan pengukuran BUY</summary>

| Pita | Rentang |
|---|---|
| K | 2.432,00–2.433,00 |
| L | 2.434,51–2.435,60 |
| M | 2.433,90–2.435,20 |

Untuk tiap salinan, cobalah menunjuk satu harga yang termasuk dalam OB, FVG dan pita sekaligus. Jika tidak ada, tentukan apakah salah satu area tunggal tetap mengenai pita. Untuk M, tentukan apakah titik tengah kotak gabungan ikut masuk pita.

</details>

<details>
<summary>Periksa lima bagian gambar</summary>

1. Gabungan berada di **2.433,00–2.434,50**, lebar 1,50. Keduanya utuh di sisi discount.
2. Titik tengah **2.433,75**. Dari 2.441,00 harga perlu turun 6,50 ke tepi atas kotak gabungan.
3. K bertemu gabungan tepat di 2.433,00. Angka itu termasuk dalam ketiganya.
4. L mulai 0,01 di atas ujung OB. Hanya FVG tunggal yang masih mengenai pita. Contohnya 2.435,00.
5. M bertemu gabungan dari 2.433,90 sampai 2.434,50. Titik tengah 2.433,75 di luar pita, tetapi 2.434,00 berada dalam ketiganya. Lebar, titik tengah dan jarak kotak gabungan tetap seperti semula.

Kalau kamu memilih titik tengah sebagai satu-satunya tes, periksa kembali K dan M. Pada kedua salinan, titik tengah berada di luar dan kamu tetap bisa menemukan harga bersama.

</details>

## Uji paham

**1.** Zona sudah terbentuk dan berlebar positif. OTE hanya menyentuh satu ujung zona. Apa hasil pemeriksaan OTE?

- **A.** Selalu gagal karena bagian bersama terlalu kecil.
- **B.** Memenuhi syarat pertemuan pada satu harga.
- **C.** Harus menunggu candle baru untuk memperlebar zona.

<details>
<summary>Periksa 1</summary>

**B.** Pemeriksaan ini menerima dua ujung yang sama harga.

</details>

**2.** OTE menutup sebagian kotak OB + FVG. Batas apa yang dipakai untuk mengukur jarak ke kandidat itu?

- **A.** Batas kotak OB + FVG semula.
- **B.** Hanya bagian yang tertutup OTE.
- **C.** Kedua batas rentang mayor.

<details>
<summary>Periksa 2</summary>

**A.** Keterangan OTE tidak memotong kotak menjadi zona baru.

</details>

**3.** OB mengenai OTE. Seluruh FVG berada di luar pita. Mungkinkah bagian OB yang juga berada di FVG mengenai pita tersebut?

- **A.** Ya, asal OB lebih lebar.
- **B.** Ya, jika kedua area terbentuk bersamaan.
- **C.** Tidak, setiap harga di bagian bersama juga harus berada dalam FVG.

<details>
<summary>Periksa 3</summary>

**C.** Cobalah mencari satu harga yang memenuhi ketiga batas. Tidak ada.

</details>

**4.** Pita BUY tidak tersedia tetapi zona BUY lolos pemeriksaan lainnya. Apa yang bisa dilakukan?

- **A.** Pertahankan kandidat tanpa keterangan irisan OTE.
- **B.** Pakai pita SELL.
- **C.** Ubah asal impuls sampai pitanya muncul.

<details>
<summary>Periksa 4</summary>

**A.** Kandidat tetap dapat dibandingkan dengan kandidat lain yang memenuhi syarat.

</details>

**5.** OB dan FVG hanya bersentuhan di satu titik yang juga ada di pita. Apakah ada kandidat OB + FVG?

- **A.** Ada karena OTE hadir.
- **B.** Belum ada, bagian bersama kedua zona lebarnya nol.
- **C.** Ada jika digambar dengan garis tebal.

<details>
<summary>Periksa 5</summary>

**B.** Periksa dulu apakah kotak gabungan dapat dibentuk. Sesudah itu barulah periksa pita.

</details>

Nilai teori dan praktik terpisah, masing-masing dengan sasaran empat dari lima. Untuk jawaban yang masih tertukar, tulis dua pertanyaan di pinggir chart. “Sedang membuat kotak?” atau “Sedang memeriksa apakah kotaknya mengenai pita?”

## Ada satu lapisan yang belum saya buka

Pulihkan kartu A dan pita pembanding 2.480,89–2.483,58. Kita sudah bisa menunjukkan OB + FVG SELL yang mengenai OTE. Saya baru memberi tahu kamu sekarang bahwa pada salah satu salinan, **H4 dan H1 bullish**.

Apakah kita harus menghapus kedua kotak? Kalau dibiarkan di layar, untuk apa kita memperhatikan area SELL dalam keadaan seperti itu?

Di Bab 35 kita akan memberi peran pada area yang sudah lolos pemeriksaan bentuk dan lokasi.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Gunakan [overlaps dan chooseZone](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) serta [aturan Academy](../ACADEMY_TRADING_RULES.md). Uji tinggi positif pada penggabungan OB dan FVG, lalu uji inklusif terhadap OTE searah pada masing-masing kandidat. Simpan batas, titik tengah dan jarak kandidat asal. Pita alternatif merupakan masukan uji fungsi perbandingan, tanpa mengubah riwayat impuls kartu A.

Saat latihan, kunci hasil Draw the Zone sebelum memunculkan Fibonacci. Sediakan masukan angka yang dapat ditunjuk sebagai bukti pertemuan, termasuk satu titik tepat di batas. Bedakan pilihan menyembunyikan lapisan dari keadaan salah satu pengukuran tidak tersedia. Penilaian bab ini tidak mencakup entry.

</details>
