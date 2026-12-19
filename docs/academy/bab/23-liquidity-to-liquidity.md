# Bab 23 · Liquidity to Liquidity (Siklus Perjalanan Harga)

[Belajar](../ACADEMY_CURRICULUM.md) · Level 3 · Liquidity · Liquidity to Liquidity

## 1. Memahami Konsep *Liquidity to Liquidity*
Dalam analisis XAU/USD berbasis ICT, pergerakan harga dipandang sebagai rangkaian perpindahan dari satu area likuiditas ke area likuiditas berikutnya (*liquidity to liquidity*). Agar narasi perjalanan tersebut dapat diuji tanpa bias melihat masa depan (*hindsight*), pencatatan setiap jeda waktu dibagi menjadi tiga kolom utama:

| Sudah Terjadi | Masih Tersedia | Pilihan Saat Ini (DOL) |
|---|---|---|
| Harga dan waktu bukti candle tertutup | Daftar garis yang belum terambil | Tujuan searah terdekat dan syaratnya |

Baris lama selalu dibiarkan utuh sebagai arsip keputusan pada jam tersebut. Pembaruan ditambahkan pada baris baru ketika candle berikutnya selesai terbentuk.

## 2. Alur Pertama: Perjalanan dari Dalam Menuju Tepi (*IRL → ERL*)
Pada simulasi XAU/USD pukul `14.00` WITA dengan rentang mayor M15 **`2.500,00–2.520,00`**, bias H4 dan H1 *bullish*, dan *close* M5 terakhir di **`2.506,50`**:

| Waktu Tutup | Kejadian Utama M5 | Status Level | DOL Aktif (Sisi Atas) |
|---|---|---|---|
| **14.00** | *Low* `2.504,20` menyapu EQL `2.504,50` lalu *close* `2.506,50` | EQL internal terambil; `2.508,00` sudah terambil sebelumnya | **`2.511,00`** (jarak `4,50`) |
| **14.05** | *High* `2.510,95` (kurang `0,05` dari `2.511,00`), *close* `2.510,40` | `2.511,00` **masih tersedia** | Tetap **`2.511,00`** |
| **14.10** | *High* `2.511,30` (+`0,30`), *close* `2.510,70` | `2.511,00` **terambil** meski *close* di bawahnya | **`2.516,00`** (jarak `5,30`) |
| **14.15** | *High* `2.520,40`, *close* `2.519,20` (M15 kembali di dalam rentang) | `2.516,00` dan ERL High `2.520,00` **terambil** | Kosong (daftar atas habis) |

Rangkaian tersebut mencatat perjalanan lengkap dari **IRL menuju ERL**. Dua hal penting terlihat:
1. Selisih tipis `0,05` pada `14.05` belum cukup untuk mencoret level.
2. Pada `14.15`, satu candle M5 menjangkau dua garis sekaligus tanpa menyediakan informasi detik persis masing-masing sentuhan.

## 3. Alur Kedua: Perjalanan dari Tepi Menuju Dalam (*ERL → IRL*)
Pada riwayat independen dengan batas sama (`2.500,00–2.520,00`), bias H4 dan H1 *bearish*:
- **16.00:** Harga baru saja menyapu ERL High `2.520,00` (*high* `2.520,60`) dan M5 ditutup kembali di **`2.518,00`**. Di bawah tersedia `2.514,50` (M5), `2.507,50` (M15), dan `2.500,00` (ERL Low). Tujuan terdekat yang sah adalah **`2.514,50`** (jarak `3,50`).
- **16.05:** *Low* M5 menyamai **`2.514,50`** persis dan ditutup di `2.515,00`. Sentuhan tepat sudah cukup untuk mencoret `2.514,50`; DOL berpindah ke **`2.507,50`**.
- **16.10:** *Low* `2.510,00`, *close* `2.511,00`. Perjalanan **ERL → IRL pertama** sudah selesai, sedangkan jarak ke `2.507,50` masih `2,50` dari *low* (`3,50` dari *close*).

## 4. Alur Ketiga: Tujuan Tidak Tercapai dan Rentang Patah
Apabila dari keadaan `14.05` pada Alur Pertama (*high* `2.510,95`), dua candle M5 berikutnya justru turun hingga `14.15` (*low* `2.499,20`, *close* M15 **`2.499,50`** di bawah ERL Low `2.500,00`):
- **High `2.511,00`** tetap berstatus **belum terambil** (kurang `0,05`).
- **Rentang lama (`2.500,00–2.520,00`)** berstatus **patah** karena *close* M15 berakhir `0,50` di luar batas bawah.

Peristiwa ini menegaskan bahwa pilihan DOL `2.511,00` pada pukul `14.00` tetap valid berdasarkan bukti saat itu. Kualitas analisis diukur dari ketepatan membaca data yang tersedia pada waktu keputusan, bukan dari tebakan hasil akhir.

## Ujian Level 3 · Tiga kali berhenti, satu peta

Siapkan lembar kosong. Tutup semua pembahasan sampai kamu selesai menulis ketiga baris. Kita pindah ke riwayat baru, XAU/USD M5 pada 16 Desember 2026. Periode Asia selesai pada 13.00. Semua jam menunjukkan waktu **bukti tersedia**. Batas mayor M15 pada awal ujian **2.410,00 dan 2.430,00**. H4 dan H1 bearish. Arah itu bertahan sepanjang ujian.

### Jeda 1 · 15.00

M5 baru saja mencapai high 2.430,40 dari dalam rentang dan ditutup di 2.427,00. Batas atas belum pernah dicapai kembali sebelum candle itu. Low candle terakhir 2.426,20. Ini daftar garis sebelum memperbarui kejadian tadi.

| Asal | Harga | Status sebelum candle |
|---|---:|---|
| PDH | 2.435,00 | Tersedia |
| High mayor acuan | 2.430,00 | Tersedia |
| Low M5 | 2.425,50 | Terambil |
| Dua low M5 setara | 2.423,00 | Low kedua masih tersedia |
| Asia Low | 2.419,00 | Tersedia |
| Low mayor acuan | 2.410,00 | Tersedia |
| PDL | 2.405,00 | Tersedia |

Tandai kedua tepi, harga di luar dan harga di dalam. Perbarui garis atas. Tuliskan tujuan searah pertama, nama khususnya dan jaraknya. Jangan menghapus kandidat yang sekadar terletak jauh.

<details>
<summary>Buka jeda 2 · 15.05 setelah menyimpan pilihan</summary>

M5 ini memiliki high 2.427,60, low **2.423,00**, close 2.424,20. Tidak ada kandidat baru.

Apakah tujuan pertama sudah terambil? Apakah ada bukti harga melewatinya sampai di bawah? Pilih tujuan berikutnya beserta jarak dari close dan beri tahu saya apakah namanya harus diganti karena terletak di bagian dalam.

</details>

<details>
<summary>Buka jeda 3 · 15.10 setelah menyimpan pilihan kedua</summary>

Candle berikut memiliki high 2.424,80, low **2.418,40** dan close **2.420,10**. Daftar terbaru menandai Asia Low sudah terambil. Belum ada perubahan pasangan mayor atau kandidat baru.

Pilih tujuan searah berikutnya. Apakah harga sudah mencapainya? Sebutkan apakah close M15 kelompok 15.00–15.15 sudah bisa dipakai. Akhiri dengan satu kalimat tentang bukti yang belum tersedia.

</details>

<details>
<summary>Buka peta pemeriksa setelah tiga jawaban dikunci</summary>

**Pada 15.00**, kedua tepi 2.410,00 dan 2.430,00. PDH dan PDL berada di luar. Low 2.425,50, kelompok 2.423,00 dan Asia Low 2.419,00 berada di dalam. Garis 2.425,50 sudah terambil sebelumnya.

High baru sudah melewati ERL High dan close kembali ke dalam. Tujuan bawah terdekat yang masih tersedia adalah **IRL · EQL M5 di 2.423,00**. Jarak 4,00. PDL lebih jauh daripada tepi bawah. Kita belum punya alasan untuk melompati kandidat internal.

**Pada 15.05**, low tepat menyamai EQL. Garis itu terambil tanpa bukti harga melampaui ke bawah. Tujuan baru **Asia Low di 2.419,00**, jarak 5,20 dari 2.424,20. Namanya tetap Asia Low meskipun lokasinya internal.

**Pada 15.10**, low melewati Asia Low sebesar 0,60 dan close kembali di atasnya. Dengan arah yang diberikan, tujuan berikutnya **ERL Low 2.410,00**, jarak 10,10 dari harga penutupan. Low 2.418,40 masih 8,40 di atas tepi. PDL masih lebih jauh.

M15 baru akan selesai pada 15.15. Kita tidak tahu harga tutupnya dan belum punya bukti tujuan berikutnya akan tercapai. Tidak ada penilaian entry.

</details>

<details>
<summary>Nilai sepuluh bukti pada peta awalmu</summary>

Beri satu poin untuk tiap baris yang benar pada waktunya.

| Pemeriksaan | Poin |
|---|---:|
| Kedua tepi dan dua harga di luar | 1 |
| Tiga lokasi internal, termasuk riwayat 2.425,50 | 1 |
| Pengambilan tepi atas dan reaksi kembali | 1 |
| Pemilihan EQL dengan jarak 4,00 tanpa memakai low lama | 1 |
| Sentuhan tepat pada 15.05 dibedakan dari gerak melewati garis | 1 |
| Asia Low tetap bernama demikian dan jarak barunya 5,20 | 1 |
| Pada 15.10 Asia Low terambil meski close kembali di atas | 1 |
| ERL Low dipilih sebelum PDL | 1 |
| Jarak dari close 10,10 dibedakan dari sisa jarak saat low 8,40 | 1 |
| Menahan hasil M15 dan hasil perjalanan yang belum terlihat | 1 |

Target praktik delapan dari sepuluh. Untuk salah waktu, ulangi dari jeda sebelum kekeliruan dengan semua hasil berikutnya tertutup. Untuk salah sisi atau nama, kembalikan lapisan asal dan arsiran rentang. Untuk salah prioritas, jawab ulang hanya dari daftar yang masih tersedia pada saat itu.

</details>

## Uji paham Bab 23

**1.** Ketika peta menunjukkan tujuan sah lebih dekat sebelum tepi mayor, apa yang perlu dilakukan?

- **A.** Langsung pilih tepi karena perjalanan harus lengkap.
- **B.** Tunggu sampai harga selesai bergerak baru memilih.
- **C.** Catat kandidat searah terdekat lebih dahulu.

<details>
<summary>Periksa 1</summary>

**C.** Catatan harus bisa diperiksa menggunakan data pada saat keputusan dibuat.

</details>

**2.** Pada rekaman pertama, high 2.510,95 berhenti di bawah 2.511,00. Apa yang berubah pada status tujuan itu?

- **A.** Terambil karena jaraknya kecil.
- **B.** Masih tersedia.
- **C.** Berubah menjadi tepi rentang.

<details>
<summary>Periksa 2</summary>

**B.** Selisih 0,05 menunjukkan harga belum mencapainya.

</details>

**3.** Satu M5 menjangkau dua garis di atas. Apa yang bisa kamu laporkan dari high tanpa data tambahan?

- **A.** Kedua garis masuk jangkauan harga, tanpa menentukan detik sentuhan masing-masing.
- **B.** Jumlah seluruh order yang terisi.
- **C.** Harga pasti berhenti di garis kedua.

<details>
<summary>Periksa 3</summary>

**A.** OHLC membatasi apa yang bisa kita ketahui tentang perjalanan di dalam candle.

</details>

**4.** Tujuan atas belum tersentuh tetapi M15 ditutup di bawah batas bawah. Bagaimana menilai rencana yang memerlukan rentang lama tetap utuh?

- **A.** Otomatis ubah arahnya menjadi SELL.
- **B.** Pertahankan rencana selama garis atas terlihat.
- **C.** Catat tujuan belum terambil dan periksa ulang rencana karena rentang patah.

<details>
<summary>Periksa 4</summary>

**C.** Ketersediaan satu garis tidak menjamin syarat lain masih berlaku.

</details>

**5.** Dua rekaman memiliki seluruh data awal yang sama dan akhir berbeda. Bagaimana menilai pilihan awal?

- **A.** Gunakan bukti awal yang sama pada keduanya.
- **B.** Hanya beri nilai bila tujuan akhirnya tercapai.
- **C.** Ganti pilihan awal berdasarkan hasil akhir.

<details>
<summary>Periksa 5</summary>

**A.** Nilai pilihan saat dibuat, lalu nilai pembaruan ketika informasi berikutnya datang.

</details>

Empat dari lima adalah sasaran teori. Simpan nilai ujian peta secara terpisah. Coba baca seluruh jurnal tanpa melihat chart. Kalau orang lain dapat menyebut garis asal, tujuan pertama, kapan status berubah dan mengapa kamu berhenti, catatanmu sudah bisa diperiksa.

## Sekarang saya hapus dua angka

Di seluruh ujian tadi saya memberi kamu batas 2.410,00 dan 2.430,00. Saya hapus dua label itu, lalu mengembalikan seluruh swing minor M15 ke layar.

Angka mana yang perlu kita bandingkan supaya bisa menggambar dua batas itu sendiri? Dan kalau salah satunya baru terbukti belakangan, sejak jam berapa kita boleh memakai pasangan tersebut?

Di Bab 24 kita akan kembali ke cara memilih swing mayor dari Bab 08. Kali ini kamu yang memasang kedua pegangan rentangnya.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Gunakan [aturan Academy](../ACADEMY_TRADING_RULES.md), [struktur dan kandidat](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) dan [pemilihan DOL](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js). Setiap daftar merupakan input terkurasi untuk soal pemetaan, tanpa mengklaim kelengkapan semua timeframe untuk eksekusi. Jangan menambahkan kandidat dari candle masa depan.

Simpan kondisi 14.05 sebelum membuka cabang. Rekaman kedua independen. Rekaman ketiga memulihkan keadaan pertama sampai 14.05. Saat memeriksa dua garis dalam satu M5, jangan memberikan kesempatan keputusan intrabar yang tidak tersedia pada replay. Pada ujian, masukkan status Asia Low setelah bukti M5 terbaru dan jangan membaca close M15 sebelum waktunya.

Untuk mereproduksi EQL ujian, sertakan candle asal kedua low beserta penanda swing. Misalnya low 2.423,00 pada 14.35 dan 14.45 dengan low tetangga lebih tinggi, tanpa kunjungan ulang setelah titik kedua sampai M5 yang berakhir 15.05. Pertahankan riwayat saat memajukan jeda agar deteksi sentuhan acuan pertama dan penamaan EQL tetap konsisten.

Dalam Blind Mapping Challenge tampilkan satu jeda tiap layar, simpan jawaban lama, tahan seluruh pembahasan hingga ketiga jeda selesai. Pisahkan salah lokasi, salah status, salah sisi, salah waktu dan salah hitung. Ulangi selektif melalui Bab 15–18 untuk sumber dan kesetaraan, Bab 19–20 untuk letak, Bab 21–22 untuk reaksi dan prioritas. Tidak ada nilai hasil transaksi.

</details>
