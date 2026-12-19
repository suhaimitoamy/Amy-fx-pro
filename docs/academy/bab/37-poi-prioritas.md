# Bab 37 · Prioritas Pemilihan POI

[Belajar](../ACADEMY_CURRICULUM.md) · Level 5 · Point of Interest · POI prioritas

## 1. Memisahkan Jarak Terdekat dari Urutan Prioritas Model
Pada simulasi XAU/USD pukul **`11.15` WITA** (H4 dan H1 *bullish*, rentang M15 `2.470,00–2.490,00`, EQ `2.480,00`, harga terakhir **`2.480,30`**), terdapat lima area BUY yang lolos uji bentuk, lokasi *discount*, dan riwayat:

| Kartu | Bentuk | Batas Harga | Terbentuk | Jarak dari `2.480,30` |
|---|---|---|---|---:|
| C | FVG | `2.478,00–2.479,00` | `11.00` | **`1,30`** (terdekat & terbaru) |
| E | FVG | `2.476,00–2.477,50` | `10.45` | `2,80` |
| D | OB | `2.475,00–2.476,50` | `10.30` | `3,80` |
| B | FVG | `2.472,00–2.474,00` | `10.15` | `6,30` |
| A | OB | `2.471,00–2.473,00` | `10.00` | `7,30` |

## 2. Membentuk Pasangan Irisan dan Menguji Pita OTE
Sebelum mengurutkan jarak, bentuk seluruh irisan OB + FVG searah yang berlebar positif, lalu pertahankan kartu asal di daftar:
- **A + B:** `2.472,00–2.473,00` (terbentuk `10.15`).
- **D + E:** `2.476,00–2.476,50` (terbentuk `10.45`).

Ketika pita OTE BUY **`2.472,80–2.474,60`** diaktifkan, harga bukti **`2.472,90`** berada di dalam **A**, **B**, dan **A + B** sekaligus. Kandidat D, E, D + E, dan C berada di atas `2.474,60` sehingga tidak mengenai pita OTE.

## 3. Empat Kelompok Prioritas Mapping Amy FX Pro
Model menyusun tujuh kandidat ke dalam empat tingkat prioritas (di dalam kelompok yang sama, pemenang ditentukan oleh **jarak terdekat ke harga saat ini**, lalu **waktu terbentuk paling baru**):

| Prioritas | Kriteria Kelompok | Kartu dalam Contoh |
|---:|---|---|
| **1** | **OB + FVG** yang mengenai **OTE** | **A + B** (`2.472,00–2.473,00`, jarak `7,30`) |
| **2** | **OB atau FVG tunggal** yang mengenai **OTE** | B (`6,30`), A (`7,30`) |
| **3** | **OB + FVG** tanpa OTE | D + E (`3,80`) |
| **4** | **Area tunggal** tanpa OTE | C (`1,30`), E (`2,80`), D (`3,80`) |

Hasil akhirnya menempatkan **A + B (`2.472,00–2.473,00`)** sebagai POI utama meskipun jaraknya paling jauh. Jarak hanya menjadi penentu **di dalam kelompok prioritas yang sama** (contoh: bila dua FVG sama-sama berada di Kelompok 4 dengan tepi atas identik `2.477,00` dan jarak `3,30`, pemenangnya adalah yang paling baru terbentuk).

## 4. Pembaruan Berantai Saat Pembentuk atau Pita OTE Gugur
Perubahan status pada satu pembentuk langsung mencabut seluruh kandidat turunannya:
- **Jika A gugur** (kunjungan ke-2): A dan **A + B** sama-sama keluar; **B** (Kelompok 2) naik menjadi POI utama.
- **Jika A dan B gugur:** Kelompok 1 dan 2 habis; **D + E** (Kelompok 3) naik menjadi POI utama.
- **Jika pita OTE hilang** sementara A dan B masih aktif: A + B dan D + E sama-sama turun ke Kelompok 3; **D + E** unggul karena jaraknya lebih pendek (`3,80` vs `7,30`).

## Ujian Level 5 · Apa yang masih pantas dipantau?

Kita mulai rekaman terpisah pada 15.00 WITA. H4 dan H1 bullish. Batas mayor M15 2.490,00 dan 2.510,00. Harga terakhir **2.502,00**. Pita BUY aktif 2.494,80–2.495,60. Tidak ada pita SELL aktif. Semua bentuk sudah diperiksa dan riwayatnya tersedia sampai waktu itu.

| Kartu | Sisi dan bentuk | Harga | Riwayat |
|---|---|---|---|
| J | BUY OB | 2.493–2.496 | Fresh |
| K | BUY FVG | 2.495–2.497 | Fresh |
| L | BUY FVG | 2.499–2.501 | Fresh |
| M | SELL OB | 2.506–2.508 | Fresh |
| N | SELL FVG | 2.504–2.505 | Kunjungan kedua |

Gunakan daftar ini sebagai seluruh kandidat ujian. Tidak ada kandidat baru, perubahan arah, pita atau pasangan mayor selama tiga pembaruan berikut. Setiap pembaruan berisi satu M5 yang sudah selesai. Tulis keputusan saat itu sebelum membuka M5 berikutnya.

**Peta awal.** Tentukan EQ. Coret dua kartu yang tidak memenuhi syarat dengan alasan masing-masing. Gambar pasangan yang tersisa, pilih POI dan zona reaksi, lalu bandingkan jaraknya. Apakah kamu sudah punya bukti sentuhan sesudah waktu awal ujian?

<details>
<summary>Pembaruan pertama · 15.05</summary>

M5 dibuka di 2.502,00, mencapai high 2.508,00 dan low 2.501,50 lalu ditutup di 2.505,00.

Area mana yang harus dilepas? Apakah hilangnya area itu mengubah sisi yang sedang dipantau?

</details>

<details>
<summary>Pembaruan kedua · 15.10</summary>

M5 berikut dibuka di 2.505,00, high 2.505,40, low **2.495,00**, close 2.497,50.

Periksa tepi jauh masing-masing area BUY pada peta awal. Apa yang terjadi pada gabungan? Jika ada kandidat tunggal yang tersisa, tulis kedua ujungnya.

</details>

<details>
<summary>Pembaruan ketiga · 15.15</summary>

M5 terakhir dibuka di 2.497,50, high 2.498,00, low **2.493,00** dan close 2.495,50. M15 juga baru selesai. Batas mayor tidak berubah.

Pilih antara mempertahankan POI lama, memindahkan fokus ke kotak lain atau menyatakan tidak ada POI yang tersisa dari daftar ujian. Tulis satu alasan kenapa close terakhir saja bisa menyesatkan.

</details>

<details>
<summary>Buka peta pemeriksa setelah empat catatan tersimpan</summary>

**15.00.** EQ 2.500,00. L melintasi EQ sehingga gugur untuk BUY. N sudah mendapat kunjungan kedua. J dan K berbagi **2.495,00–2.496,00**. Bagian itu bertemu OTE dari 2.495,00 sampai 2.495,60. Pertahankan seluruh gabungan sebagai POI BUY.

M adalah area reaksi SELL 2.506,00–2.508,00. Jaraknya 4,00. Jarak ke POI BUY 6,00. Area reaksi lebih dekat. Saat peta baru dibuka belum ada data sesudahnya yang bisa kita gunakan untuk menyatakan kunjungan baru.

**15.05.** High tepat mencapai 2.508,00, tepi jauh SELL. M gugur. Area BUY belum dicapai oleh M5 tersebut. Bias tidak berubah.

**15.10.** Low 2.495,00 telah mencapai seluruh lebar K. K dan J + K keluar. J ditembus sebagian dari 2.496,00 sampai 2.495,00. Tepi jauhnya 2.493,00 belum tercapai. POI tersisa **OB BUY J di 2.493,00–2.496,00** yang masih bertemu pita.

Kita tidak perlu menunggu M15 selesai untuk menyisihkan K karena pengisian penuhnya sudah terbukti dari M5. Perubahan pilihan tidak memberi bukti otomatis bahwa rangkaian entry sudah siap.

**15.15.** Low tepat menyamai tepi jauh J. Dari daftar ujian tidak ada lagi POI BUY atau area reaksi SELL yang masih berlaku. Harga terakhir 2.495,50 terlihat ada di dalam gambar lama. Kalau hanya melihat close, kamu kehilangan perjalanan ke 2.493,00 yang membuat J harus dilepas.

</details>

<details>
<summary>Nilai sepuluh bukti pada peta</summary>

| Bukti saat keputusan dibuat | Poin |
|---|---:|
| EQ dan alasan lokasi L gagal | 1 |
| Riwayat N menggugurkan kandidat | 1 |
| Dua batas J + K | 1 |
| Pertemuan OTE dan prioritas gabungan | 1 |
| POI BUY dan peran reaksi M | 1 |
| Jarak 6,00 dan 4,00 tanpa menukar peran | 1 |
| Pelepasan M pada 15.05 | 1 |
| Pelepasan K dan gabungan pada 15.10 | 1 |
| Kedua batas J yang masih berlaku pada 15.10 | 1 |
| Pelepasan J dan daftar kosong pada 15.15 | 1 |

Target praktik delapan dari sepuluh. Jika kamu memilih K setelah 15.10, buka lagi Bab 32. Kalau kamu memotong gabungan mengikuti pita, ulangi Bab 34. Bila M menjadi POI karena lebih dekat, kembalikan latihan empat bias di Bab 35. Untuk kesalahan prioritas, susun ulang lima kartu pertama tanpa melihat angka jarak sampai pengelompokan selesai.

</details>

## Uji paham Bab 37

**1.** Ada OB tunggal mengenai OTE dan pasangan OB + FVG tanpa OTE pada sisi yang sama. Keduanya layak. Mana yang didahulukan?

- **A.** Selalu pasangan.
- **B.** OB tunggal yang mengenai OTE.
- **C.** Yang paling lebar.

<details>
<summary>Periksa 1</summary>

**B.** Kandidat tunggal dengan OTE ada di kelompok kedua, pasangan tanpa OTE di kelompok ketiga.

</details>

**2.** Peringkat sama. Kandidat lama berjarak 0,80 dan kandidat lebih baru berjarak 1,10. Mana yang dipilih?

- **A.** Yang lama karena lebih dekat.
- **B.** Yang baru karena waktunya lebih akhir.
- **C.** Keduanya dilepas.

<details>
<summary>Periksa 2</summary>

**A.** Jarak diperiksa sebelum waktu.

</details>

**3.** Dua kandidat memiliki peringkat dan jarak sama. Bukti mana yang dibandingkan berikutnya?

- **A.** Besar body terakhir.
- **B.** Warna zona.
- **C.** Waktu pembentukan kandidat.

<details>
<summary>Periksa 3</summary>

**C.** Pembentukan lebih baru didahulukan. Untuk pasangan gunakan waktu ketika keduanya sudah terbentuk.

</details>

**4.** Salah satu pembentuk gabungan diisi penuh. Apa yang harus dilakukan?

- **A.** Pertahankan gabungan selama close kembali.
- **B.** Lepaskan gabungan dan periksa ulang kandidat yang tersisa.
- **C.** Tukar nama BUY dan SELL.

<details>
<summary>Periksa 4</summary>

**B.** Gabungan memerlukan kedua pembentuk yang masih layak.

</details>

**5.** Sudah ada POI pilihan di sisi yang tepat. Apa yang bisa kamu lakukan dari bukti itu saja?

- **A.** Menandai lokasi yang perlu diperiksa saat harga berinteraksi.
- **B.** Memastikan entry langsung.
- **C.** Memastikan harga akan mencapai tujuan.

<details>
<summary>Periksa 5</summary>

**A.** Kita baru menyelesaikan pemilihan lokasi.

</details>

Empat jawaban benar memenuhi sasaran teori. Simpan nilai itu terpisah dari peta sepuluh bukti. Coba ceritakan kembali mengapa pada akhir ujian kotaknya sudah tidak bisa dipakai walaupun harga berada di dalam gambar lama.

## Satu langkah sebelum harga datang

Ambil salinan peta awal pukul 15.00, **sebelum** tiga pembaruan ujian. Kita punya POI BUY 2.495,00–2.496,00. Harga 2.502,00. Saya tutup semua candle sesudahnya dan menyimpan gambar ini untuk jalur baru.

Di Bab 38 saya akan bertanya apa yang boleh kamu lakukan kalau harga turun sampai 2.496,10. Kalau kemudian harga menyentuh 2.496,00 persis, bukti apa yang sudah bertambah dan apa yang masih harus ditunggu?

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Periksa kartu per sisi dengan [chooseZone](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js), lalu [selectAreas dan penyaring M5](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js). Tabel seluruh urutan membedah pembanding yang dipakai fungsi. Keluaran fungsi adalah kandidat terpilih per sisi. Jangan meminta peserta memilih pemenang tunggal dari ikatan sempurna yang tidak diberi pembeda.

Pada ujian gunakan zona terverifikasi hingga 15.00 sebagai input dan batasi penilaian pada daftar tersebut. Simpan setiap keadaan sebelum mengungkap high dan low selanjutnya. Pulihkan keadaan sebelum kunjungan untuk jalur baru Level 6. Label harga, daftar alternatif dan penanda waktu tetap tersedia. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
