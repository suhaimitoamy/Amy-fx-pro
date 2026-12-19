# Bab 28 · Anchor OTE M15 dan Aturan Pemindahan Pegangan

[Belajar](../ACADEMY_CURRICULUM.md) · Level 4 · Dealing range dan OTE · Anchor OTE M15

## 1. Memilih *Anchor* Fibonacci yang Sah
**Anchor** adalah pasangan dua titik harga (asal dan ujung) tempat alat ukur Fibonacci ditempelkan. Pemilihan *anchor* OTE pada M15 wajib menjawab tiga pertanyaan berurutan:
1. Peristiwa struktur (`BOS`/`MSS`) mana yang sedang diikuti?
2. *Swing* lawan mana yang aktif sebagai asal pada saat peristiwa tersebut terjadi?
3. Ekstrem harga mana yang telah dicapai sejak candle penembus (termasuk candle penembus itu sendiri)?

Pada simulasi M15 XAU/USD pukul **`09.45`** WITA (`09.15` mencetak MSS naik menembus `2.426,00` dengan *low* lawan `2.413,00` dan *high* tertinggi `2.429,00`):

| Pilihan *Anchor* | Pasangan Harga | Evaluasi |
|---|---|---|
| A | `2.410,00 – 2.430,00` | Keliru untuk OTE: itu batas rentang mayor (*premium/discount*) |
| **B** | **`2.413,00 – 2.429,00`** | **Benar:** asal MSS naik hingga ekstrem terbaru → OTE **`2.416,42–2.419,11`** |
| C | `2.426,00 – 2.429,00` | Keliru: hanya mengukur sisa di atas garis *break*, menghilangkan awal dorongan |

## 2. Stabilitas *Anchor* Saat Harga Terkoreksi
Koreksi harga dan terbentuknya *swing low* baru **tidak otomatis memindahkan *anchor* lama** selama belum terjadi *break* naik baru:

| Waktu Pengamatan | Kejadian Candle M15 | Perubahan Struktur | Status *Anchor* |
|---|---|---|---|
| **10.00** | *Low* `2.420,00`, *close* `2.422,00` | *High* `09.30` (`2.429,00`) terkonfirmasi *swing* | Tetap **`2.413,00–2.429,00`** (*low* masih `0,89` di atas OTE) |
| **10.15** | `10.00` selesai (*low* `2.421,00`, *close* `2.427,00`) | *Low* `09.45` (`2.420,00`) sah menjadi minor aktif | Tetap **`2.413,00–2.429,00`** (`2.420,00` belum ada saat MSS `09.15`) |

Titik `2.420,00` baru berperan sebagai **calon asal** apabila nanti terjadi *break* naik baru sesudahnya.

## 3. Membedakan Perpanjangan Ujung vs Pergantian Peristiwa (`10.30`)
Pada pukul `10.30` WITA (*high* aktif `2.429,00`, *low* aktif `2.420,00`), candle `10.15` mencetak *high* yang sama (**`2.429,60`**) pada dua cabang penutupan berbeda:

| Cabang | Close `10.30` | Status vs `2.429,00` | *Anchor* Aktif | Pita OTE |
|---|---:|---|---|---|
| **I** | `2.428,90` | Belum BOS (hanya sumbu lewat) | Asal tetap **`2.413,00`**, ujung diperpanjang ke **`2.429,60`** (`panjang 16,60`) | **`2.416,55–2.419,34`** |
| **II** | **`2.429,20`** | **BOS naik sah** (`+0,20`) | Peristiwa baru: asal **`2.420,00`**, ujung **`2.429,60`** (`panjang 9,60`) | **`2.422,05–2.423,67`** |

Selisih *close* `0,30` memisahkan antara **memperpanjang ekstrem peristiwa lama** (Cabang I) dan **memulai pengukuran dari peristiwa baru** (Cabang II).

## 4. Menjaga Kejujuran Pita OTE terhadap EQ
Pada **Cabang II**, pita OTE baru (**`2.422,05–2.423,67`**) seluruhnya berada **di atas EQ rentang mayor** (`2.420,00`). Analis **dilarang menggeser asal kembali ke `2.413,00`** hanya agar pita terlihat berada di *discount*. Fakta bahwa pita impuls terbaru berada di *premium* wajib dicatat apa adanya untuk tahap penyaringan area pada Level 5.

## 5. Aturan Pencarian pada Riwayat Majemuk
Ketika grafik memuat banyak *break* naik dan turun secara bergantian, pencarian *anchor* dilakukan dari ujung kanan ke kiri untuk menemukan **peristiwa searah terbaru yang memiliki titik asal**. Peristiwa tanpa asal tidak dapat diukur, sedangkan peristiwa yang asalnya sudah ditembus *close* tidak boleh digantikan dengan mundur ke peristiwa yang lebih lama.

## Praktik mandiri · Pilih dari riwayat turun

Simulasi baru. Kamu mendapat tiga catatan struktur M15 yang sudah diverifikasi. Jam pertama adalah **waktu buka candle penembus**.

| Mulai | Peristiwa | Asal yang tersimpan |
|---|---|---:|
| 11.00 | BOS turun | High 2.541,00 |
| 12.00 | MSS naik | Low 2.522,00 |
| 13.00 | MSS turun | High 2.534,50 |

Candle berlabel 13.00 menembus low aktif 2.525,00. Lihat waktu tutup di tabel berikut sebelum menggunakan buktinya.

| Mulai | High | Low | Close |
|---|---:|---:|---:|
| 13.00 | 2.530,00 | 2.523,00 | 2.524,50 |
| 13.15 | 2.526,00 | 2.519,50 | 2.521,00 |
| 13.30 | 2.528,00 | 2.520,50 | 2.527,00 |

Tidak ada break searah tambahan dalam potongan ini. Jam pengamatan **13.45**. Saya sengaja meninggalkan satu titik lebih rendah pada chart lama, low 2.518,00 yang terjadi **sebelum 11.00**.

Pilih peristiwa yang menjadi acuan untuk sisi turun, tentukan jam pertama kamu bisa memakainya, letakkan kedua pegangan lalu ukur pita. Jelaskan mengapa 2.518,00 dan 2.525,00 tidak terpilih sebagai ujung pengukuran.

<details>
<summary>Buka lima pemeriksaan</summary>

1. Peristiwa turun terbaru yang membawa asal adalah MSS pada candle 13.00. Bukti tersedia **13.15**.
2. Asal **2.534,50**. Semua close sejak break masih di bawahnya.
3. Low terendah sejak candle penembus adalah **2.519,50**. Ia tersedia pada 13.30. Pada 13.45 ujung itu tetap dipakai meskipun harga ditutup lebih tinggi.
4. Panjang 15,00. Dari low tambahkan 9,27 untuk 61,8% dan 11,79 untuk 78,6%. Pita turun **2.528,77–2.531,29**.
5. Low 2.518,00 terjadi sebelum bagian yang kita ukur. Harga 2.525,00 adalah garis yang ditembus. Kita mencari ujung terendah sejak candle penembus, sehingga kedua harga itu tidak menjadi ujung.

Kalau kamu mengambil 2.523,00, kamu sudah menemukan ujung awal pada 13.15. Coba buka lagi 13.30. Bila kamu memperoleh pita di bawah 2.519,50, periksa arah penggaris dari Bab 27.

</details>

## Uji paham

**1.** High baru sesudah break melampaui ujung lama dengan sumbu saja. Belum ada close yang menghasilkan peristiwa baru. Apa yang bisa berubah pada pengukuran naik yang masih berlaku?

- **A.** Asal selalu berpindah ke low terbaru.
- **B.** Semua garis harus dihapus.
- **C.** Ujung tertinggi dapat berubah sementara asal tetap.

<details>
<summary>Periksa 1</summary>

**C.** Ekstrem sejak peristiwa dan syarat peristiwa baru diperiksa terpisah.

</details>

**2.** Low minor baru terkonfirmasi setelah MSS naik. Belum ada break naik baru. Apa yang terjadi pada asal MSS lama?

- **A.** Langsung diganti low baru.
- **B.** Tetap memakai low yang terkait saat MSS terjadi.
- **C.** Diganti garis tengah rentang.

<details>
<summary>Periksa 2</summary>

**B.** Low baru tidak tersedia ketika MSS lama terjadi.

</details>

**3.** Sejak kapan kita mencari ujung terendah untuk pengukuran turun?

- **A.** Sejak candle penembus yang dipilih, termasuk candle itu.
- **B.** Selalu sejak awal hari.
- **C.** Sejak satu candle setelah penembusan.

<details>
<summary>Periksa 3</summary>

**A.** Low pada candle break sendiri dapat menjadi ujung pertama.

</details>

**4.** BOS naik terbaru menghasilkan pita di atas EQ. Apakah kita boleh menggeser asal supaya pitanya berada di discount?

- **A.** Boleh selama garis terlihat lebih rapi.
- **B.** Tidak, pertahankan asal peristiwa dan catat hasil perbandingan lokasi.
- **C.** Boleh jika harga sedang naik.

<details>
<summary>Periksa 4</summary>

**B.** Mengubah asal sembarangan akan mengukur gerakan berbeda.

</details>

**5.** Di seluruh data tidak ada peristiwa searah dengan titik asal yang diketahui. Apa hasilnya?

- **A.** Gunakan harga pembukaan hari ini.
- **B.** Pakai otomatis kedua ujung rentang mayor.
- **C.** Belum ada pengukuran OTE untuk sisi itu dari data yang tersedia.

<details>
<summary>Periksa 5</summary>

**C.** Kita membutuhkan peristiwa yang bisa dihubungkan ke asal gerakan.

</details>

Targetkan empat dari lima pada teori dan praktik secara terpisah. Jika salah memilih awal, ulangi dengan daftar peristiwa terbuka dan harga pita tertutup. Jika salah memilih akhir, tutupi semua candle sebelum candle break yang kamu pilih, lalu periksa ekstrem di sebelah kanan.

## Satu angka yang sekarang punya dua pekerjaan

Simpan salinan II pukul 10.30. Angka 2.420,00 sekarang menjadi EQ rentang yang lebih besar sekaligus low asal impuls yang lebih baru.

Kalau harga turun dan M15 ditutup tepat di 2.420,00, apa yang terjadi pada kotak 2.410–2.430? Bagaimana dengan pengukuran yang baru kita tarik dari 2.420,00 ke 2.429,60?

Di Bab 29 kamu akan punya dua sakelar. Satu untuk rentang, satu untuk impuls. Jangan mematikannya bersamaan sebelum memeriksa alasan masing-masing.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Pertahankan riwayat Bab 24 dan A pada Bab 26. Open berikut selalu mengikuti close sebelumnya. Cabang 10.15 hanya mengubah close. Saat membandingkan, sediakan jam 09.45, 10.00, 10.15 dan 10.30. Jangan tampilkan garis hasil sebelum peserta memilih peristiwa, titik asal dan ujung.

Gunakan [structure, activeOte dan chooseZone](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) serta [aturan Academy](../ACADEMY_TRADING_RULES.md). Penilaian mengikuti identitas peristiwa, asal, rentang waktu pencarian ekstrem, orientasi dan harga akhir. Beri pengulangan dengan lapisan yang sesuai. Salinan II menjadi data utama untuk Bab 29. Jangan membawa status salinan I ke dalamnya.

</details>
