# Bab 62 · Mapping dari Chart Kosong

[Belajar](../ACADEMY_CURRICULUM.md) · Level 8 · Full trading model · Mapping chart kosong

## 1. Urutan Membangun Peta dan Daftar Periksa *Daily Bias*

Peta pasar yang dapat diaudit selalu dibangun dari kerangka besar menuju rincian kecil (*top-down*):

1. **Waktu dan kesehatan data:** pastikan sesi terbuka, data segar, kalender aman, dan batas harian tidak terkunci.
2. **Peta HTF (*Daily Bias*):** tandai *Draw on Liquidity* (DOL) utama, periksa arah pivot H4 dan H1 yang sudah tertutup, serta kenali posisi penutupan candle sebelumnya terhadap rentangnya.
3. **Bingkai M15:** tarik *dealing range* dari *swing* mayor M15 yang sah beserta titik tengah keseimbangan (**EQ 50%**).
4. **Likuiditas dan zona prioritas:** tandai level yang masih utuh (*unspent*) dan yang sudah terambil (*spent*), lalu saring zona **OB/FVG/OTE** sesuai bias.
5. **Konfirmasi M5:** periksa kontak pertama setelah zona sah tersedia, lalu tunggu rangkaian konfirmasi struktur sebelum menilai tiket.

Pengujian sederhana untuk memeriksa kekuatan peta adalah menghapus satu lapisan: bila kotak POI disembunyikan, arah besar harus tetap dapat dijelaskan; bila penanda waktu disembunyikan, bukti kapan zona dan *range* sah terbentuk menjadi hilang.

## 2. Membangun Peta dari Data Mentah (Kamis `11.30` WITA)

> Simulasi baru XAU/USD, Kamis `11.30` WITA. Sesi terbuka, data lengkap, kalender latihan `SAFE`, dan jurnal tidak terkunci.

Catat terlebih dahulu setiap temuan dalam tiga kolom terpisah: (1) bukti yang terlihat, (2) keputusan, dan (3) batas pembatalan. Simpan catatan awal sebelum membuka pembahasan agar selisih pertama dapat dilacak dengan tepat.

## 3. Memeriksa Pasangan Pivot Mayor H4 dan H1

Semua pivot berikut sudah terkonfirmasi tanpa *break* mayor tambahan sesudah pasangan terakhir:

| Seri | High | Low |
|---|---|---|
| H4 | `2.550 → 2.534` | `2.498 → 2.486` |
| H1 | `2.532 → 2.524` | `2.502 → 2.496` |

Pada pukul `11.30`, candle H4 yang dibuka `08.00` masih berjalan (`08.00–12.00`), sedangkan candle H1 yang dibuka `10.00` sudah selesai pukul `11.00`.

## 4. Bingkai M15 dan Level Likuiditas

*High* mayor M15 `2.520,00` diketahui pukul `09.30` dan *low* mayor `2.500,00` diketahui pukul `10.00`. Harga sekarang dan *close* terakhir berada di **`2.508,00`**.

| Harga | Bukti pada 11.30 |
|---|---|
| 2.517,00 | *High* internal utuh |
| 2.507,00 | *Low* yang disamai lagi pukul `11.20` |
| 2.505,00 | *Low* minor M5 utuh |
| 2.500,00 | Batas bawah utama utuh |

## 5. Mengkonstruksi FVG dan Irisan OB Secara Manual

Tiga candle M15 berurutan tercatat sebagai berikut:

| Buka | High | Low | Close |
|---|---:|---:|---:|
| 10.15 | 2.516,80 | 2.515,00 | 2.515,40 |
| 10.30 | 2.515,60 | 2.512,00 | 2.512,20 |
| 10.45 | 2.513,00 | 2.508,40 | 2.509,00 |

Mesin struktur memvalidasi satu **OB SELL** di **`2.514,00–2.518,00`** yang baru terkonfirmasi oleh *break* pada penutupan **`10.45`** tanpa pengisian penuh ataupun kunjungan kedua. **OTE SELL** berada di `2.514,60–2.516,20`, dan terdapat **OB BUY** utuh di `2.501,00–2.503,00`.

## Praktik · Mengunci Sepuluh Tanda Sebelum Membuka Pembanding

Sesudah pukul `11.00` sampai `11.30`, *high* tertinggi M5 adalah **`2.512,90`** dan ATR14 M5 pada `11.30` sebesar **`1,50`**. Kuncilah kesepuluh tanda berikut: waktu H4/H1, arah bias, batas dan EQ, persentase harga, tujuan, FVG, POI prioritas, waktu ketersediaan, zona lawan/batas batal, serta keputusan akhir.

<details>
<summary>Nyalakan lapisan waktu dan struktur</summary>

1. H4 tertutup terakhir berakhir **`08.00`**, H1 berakhir **`11.00`** (kelompok H4 `08.00–12.00` belum selesai).
2. *High* dan *low* mayor kedua seri sama-sama turun → bias **`SELL`**.
3. *Dealing range* M15 **`2.500,00–2.520,00`** tersedia pukul `10.00`, dengan **EQ `2.510,00`**.
4. Harga `2.508,00` berada `8,00` dari dasar rentang `20,00` (**`40%`**, zona *discount*). Lokasi SELL ideal berada lebih tinggi di zona *premium*.

</details>

<details>
<summary>Nyalakan lapisan likuiditas dan zona</summary>

5. *Low* `2.507,00` sudah terambil pukul `11.20`. Tujuan terdekat adalah **`2.505,00`**, sementara batas utama `2.500,00` berada lebih jauh.
6. *High* candle kanan (`2.513,00`) lebih rendah dari *low* candle kiri (`2.515,00`). **FVG SELL** membentang pada **`2.513,00–2.515,00`**.
7. Irisan OB (`2.514,00–2.518,00`) dan FVG (`2.513,00–2.515,00`) adalah **`2.514,00–2.515,00`** (sebagian menyentuh OTE; seluruh irisan dipertahankan).
8. Candle kanan selesai pukul **`11.00`**, saat OB dan *range* sudah sah diketahui. Pemeriksaan kontak gabungan dimulai sejak `11.00`.
9. OB BUY `2.501,00–2.503,00` diberi peran **zona reaksi**. Apabila *high* mencapai `2.515,00`, FVG habis terisi sehingga gabungan dilepas dan OB dinilai ulang.

</details>

<details>
<summary>Buka keputusan pada pukul 11.30</summary>

10. *High* M5 sesudah `11.00` baru mencapai `2.512,90` (belum menyentuh `2.514,00`). Jarak harga saat ini `6,00`, lebih besar dari ATR `1,50`. Status keputusan: **`WATCH` (tunggu)**.

Target minimal delapan dari sepuluh tanda. Jika sebelumnya memilih entry sebelum kontak, perbaiki keputusan tersebut meskipun sembilan tanda lain sudah benar.

</details>

<details>
<summary>Menguji variasi ketika OB SELL dimulai di 2.515,00</summary>

Jika tepi bawah OB SELL digeser ke `2.515,00` (atas tetap `2.518,00`), OB dan FVG `2.513,00–2.515,00` hanya bertemu di **satu titik harga** tanpa lebar positif. Irisan gabungan tidak terbentuk. Karena keduanya sama-sama menyentuh OTE, pada harga `2.508,00` kandidat tunggal yang lebih dekat (**FVG `2.513,00–2.515,00`**) dipilih terlebih dahulu.

</details>

## Uji paham Bab 62

**1.** Mengapa catatan peta awal wajib disimpan sebelum membuka pembanding?

- **A.** Agar dapat melacak keputusan pertama yang berbeda.
- **B.** Agar semua jawaban otomatis dinilai benar.
- **C.** Agar jam penutupan candle dapat diubah.

<details>
<summary>Periksa 1</summary>

**A.** Perbedaan pertama menunjukkan bagian analisis yang paling perlu dilatih.

</details>

**2.** Pada pukul `11.30`, kapan candle H4 yang sedang berjalan selesai?

- **A.** `11.00`.
- **B.** `12.00`.
- **C.** `11.30`.

<details>
<summary>Periksa 2</summary>

**B.** Kelompok `08.00` membutuhkan empat jam lengkap hingga `12.00`.

</details>

**3.** Apa yang membentuk batas bawah gabungan SELL pada contoh utama?

- **A.** *Low* dari *dealing range*.
- **B.** Batas bawah OTE.
- **C.** Batas bawah OB (`2.514,00`) yang lebih tinggi dari dasar FVG (`2.513,00`).

<details>
<summary>Periksa 3</summary>

**C.** Di titik `2.514,00` kedua bentuk zona mulai tumpang tindih.

</details>

**4.** Dua zona hanya bersentuhan di satu titik harga. Bagaimana hasil uji gabungannya?

- **A.** Tidak terbentuk irisan berlebar positif.
- **B.** Otomatis menjadi prioritas pertama.
- **C.** Seluruh area OB dipakai otomatis.

<details>
<summary>Periksa 4</summary>

**A.** Keduanya tetap dapat dievaluasi sebagai zona tunggal terpisah.

</details>

**5.** Apa syarat agar perbandingan dua peta grafik bersifat adil?

- **A.** Warna garis yang identik.
- **B.** Waktu berhenti dan masukan data yang sama.
- **C.** Hasil akhir pergerakan harga sudah terlihat.

<details>
<summary>Periksa 5</summary>

**B.** Tambahan satu candle saja dapat mengubah daftar level valid yang masih tersedia.

</details>

Catat nilai teori terpisah dari praktik sepuluh tanda dengan sasaran minimal empat dari lima.

## Melangkah ke Ujian Praktik Mandiri

Pada [Bab 63](63-ujian-praktik-mandiri.md), tidak ada pembagian lapisan bantuan. Tiga rekaman baru (K, L, dan M) dikerjakan secara utuh untuk mengunci keputusan sebelum satu pun hasil masa depan dibuka.

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Tampilkan pivot terkonfirmasi dan data harga tanpa label jawaban. Gunakan [chooseZone dan dealingRange](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) dan [selectAreas](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js). OB dan OTE adalah input terverifikasi terpisah. Tiga candle hanya digunakan untuk mengenali FVG. Pertahankan keadaan awal ketika membuka pembanding.

</details>
