# Bab 24 · Dealing Range: Memilih Batas Mayor M15

[Belajar](../ACADEMY_CURRICULUM.md) · Level 4 · Dealing range dan OTE · Memilih batas M15

## 1. Pengertian *Dealing Range* dan Syarat Batas Mayor
Dalam sistem ICT untuk XAU/USD, ***dealing range*** adalah rentang harga aktif yang dibatasi oleh pasangan **swing high mayor** dan **swing low mayor** yang sudah terkonfirmasi. Di Amy FX Pro, *dealing range* utama pada *timeframe* eksekusi menengah dibangun dari **high mayor M15 terakhir** dan **low mayor M15 terakhir yang sudah diketahui**.

Dua prinsip dasar menentukan validitas sebuah *dealing range*:
1. **Signifikansi:** kedua ujungnya adalah *swing mayor* yang telah melewati dua tahap konfirmasi (*minor* lalu *mayor*), bukan sembarang ekstrem visual di layar.
2. **Ketiadaan bias masa depan (*no lookahead*):** sebuah kotak *dealing range* baru boleh dipakai mulai saat **kedua batasnya selesai terkonfirmasi**, bukan sejak candle asal terbentuk.

## 2. Kronologi Konfirmasi Dua Tahap pada M15
Perhatikan enam candle M15 XAU/USD (`07.00–08.30` WITA) berikut:

| M15 Mulai | High | Low |
|---|---:|---:|
| 07.00 | `2.421` | `2.416` |
| 07.15 | `2.425` | `2.418` |
| 07.30 | `2.422` | `2.414` |
| 07.45 | **`2.430`** | `2.417` |
| 08.00 | `2.423` | **`2.410`** |
| 08.15 | `2.426` | `2.415` |

Walaupun mata langsung melihat `2.430` dan `2.410`, pada pukul **`08.30`** baru tersedia **dua high minor** (`2.425`, `2.430`) dan **dua low minor** (`2.414`, `2.410`). Syarat pembuktian mayor membutuhkan **tiga swing minor berurutan** pada masing-masing sisi:

| Waktu Bukti | Candle yang Baru Selesai | Perubahan Daftar Minor | Perubahan Daftar Mayor | Status *Dealing Range* |
|---|---|---|---|---|
| **08.30** | `08.15` | 2 *high* (`2.425`, `2.430`); 2 *low* (`2.414`, `2.410`) | Belum ada | **Belum tersedia** |
| **08.45** | `08.30` (*high* `2.422`, *low* `2.413`) | *High* `08.15` (`2.426`) jadi minor → `2.425 → 2.430 → 2.426` | **`2.430`** (`07.45`) resmi **high mayor** | Belum lengkap (menunggu *low* mayor) |
| **09.00** | `08.45` (*high* `2.424`, *low* `2.416`, *close* `2.422`) | *Low* `08.30` (`2.413`) jadi minor → `2.414 → 2.410 → 2.413` | **`2.410`** (`08.00`) resmi **low mayor** | **Sah: `2.410–2.430` (lebar `20,00`)** |

## 3. Membedakan Waktu Asal (*from*) dan Waktu Terbentuk (*formed*)
Setelah pukul `09.00`, batas kiri kotak dapat ditelusuri kembali ke candle asal yang lebih awal (`07.45`). Namun catatan pemetaan wajib memisahkan kedua waktu:

| Batas | Harga | Candle Asal (*from*) | Minor Diketahui | Mayor Diketahui (*formed*) |
|---|---:|---|---|---|
| Atas | `2.430` | `07.45` | `08.15` | `08.45` |
| Bawah | `2.410` | `08.00` | `08.30` | **`09.00`** |

Apabila replay dimundurkan ke pukul `08.15`, kotak `2.410–2.430` **wajib disembunyikan** karena bukti pembentukannya belum ada saat itu.

## 4. Pembaruan Satu Sisi dan Prinsip Keterbaruan (*Recency*)
Batas atas dan batas bawah diperbarui secara independen mengikuti **mayor terbaru** yang diketahui, meskipun lebar rentangnya menjadi lebih kecil dari rentang sebelumnya:

| Lokasi Mayor | Jenis & Harga | Diketahui |
|---|---|---|
| 06.00 | High `2.468` | 08.00 |
| 07.00 | Low `2.438` | 09.00 |
| 09.15 | High `2.461` | 11.15 |
| 10.30 | Low `2.443` | 12.30 |

- Pada pukul **`11.30`**: *high* mayor terbaru adalah `2.461` dan *low* mayor terbaru yang sudah diketahui masih `2.438` → rentang aktif **`2.438–2.461`** (lebar `23,00`).
- Pada pukul **`12.30`**: *low* mayor `2.443` selesai terkonfirmasi → pegangan bawah naik dari `2.438` ke `2.443` → rentang aktif **`2.443–2.461`** (lebar `18,00`).

Dua kondisi yang tidak boleh dipaksakan menjadi *dealing range* adalah: (1) hanya satu sisi mayor yang tersedia, atau (2) *high* mayor terakhir tidak lebih tinggi daripada *low* mayor terakhir. Dalam konteks *market structure* multi-*timeframe* (*analogi boneka Rusia* pada Ep 04 dan Ep 19), di dalam satu *dealing range* HTF (Weekly/Daily) selalu tersarang *dealing range* LTF (H4/H1/M15) yang memiliki jadwal pembaruan masing-masing.

## Praktik mandiri · Kali ini dasar lebih dulu

Ganti ke chart M15 baru. Hanya swing minor berikut yang tersedia. Saya berikan jam konfirmasi minor agar kamu bisa mengerjakan tugas tanpa menebak candle yang tidak ditampilkan. Urutkan high dan low sendiri.

| Lokasi minor | Jenis dan harga | Minor diketahui |
|---|---|---|
| 12.00 | Low 2.392 | 12.30 |
| 12.15 | High 2.401 | 12.45 |
| 12.30 | Low 2.387 | 13.00 |
| 12.45 | High 2.406 | 13.15 |
| 13.00 | Low 2.390 | 13.30 |
| 13.15 | High 2.403 | 13.45 |

Berhenti di 13.30. Tandai satu sisi yang sudah terbukti mayor. Tulis apa yang kurang untuk sisi lainnya. Lanjutkan ke 13.45 dengan close terakhir 2.396. Gambar kotak, tuliskan waktu asalnya, waktu pasangan diketahui dan lebar rentang.

Terakhir, buat salinan. Ganti high 13.15 dengan **2.406**. Anggap ia tetap lebih tinggi daripada kedua candle tetangganya. Bisakah kamu menggunakan pasangan yang sama pada salinan itu?

<details>
<summary>Periksa lima bagian peta</summary>

1. Tiga low 2.392, 2.387 dan 2.390 memberi low mayor di **12.30**, diketahui pada **13.30**.
2. Saat itu baru dua high minor terkonfirmasi. High 13.15 masih menunggu candle kanan selesai.
3. Pada 13.45 daftar high menjadi 2.401, 2.406 dan 2.403. High mayor 2.406 berada di **12.45** dan baru diketahui pukul **13.45**.
4. Kotak membentang dari 2.387 sampai 2.406, lebar 19,00. Asal paling awal 12.30. Pasangan baru diketahui 13.45. Close 2.396 berada di dalam.
5. Pada salinan, high tengah 2.406 sama dengan pembanding kanan. Ia gagal menjadi mayor. Di data yang diberikan tidak ada high mayor lain. Kita belum bisa menyusun pasangan.

Jika kamu memberi waktu 13.15 untuk penggunaan rentang, lihat judul kolom paling kanan. Itu jam ketika high 12.45 baru terbukti sebagai minor. Sekarang cari kapan high minor di sebelah kanannya menyelesaikan bukti.

</details>

## Uji paham

**1.** Dari daftar mana Mapping menyusun pasangan dealing range utama di bab ini?

- **A.** High dan low mayor M15 terakhir yang diketahui.
- **B.** High dan low semua candle M5 yang terlihat.
- **C.** Harga tertinggi dan terendah yang muat di layar.

<details>
<summary>Periksa 1</summary>

**A.** Batasnya berasal dari dua daftar mayor pada M15.

</details>

**2.** High mayor sudah diketahui pada 08.45. Low mayor pertama baru diketahui pada 09.00. Kapan pasangan tersedia?

- **A.** Ketika candle high dimulai.
- **B.** Pada 09.00.
- **C.** Pada 08.45.

<details>
<summary>Periksa 2</summary>

**B.** Kita harus menunggu bukti yang selesai belakangan.

</details>

**3.** Ada high mayor lebih baru yang lebih rendah daripada high mayor sebelumnya. Keduanya sudah diketahui. Mana yang dipakai untuk memilih batas atas?

- **A.** Yang tertinggi sepanjang layar.
- **B.** Rata-rata kedua high.
- **C.** High mayor terbaru.

<details>
<summary>Periksa 3</summary>

**C.** Pemeriksaan selanjutnya memastikan pasangan terbaru tersusun dengan benar.

</details>

**4.** Peta menunjukkan asal kotak pukul 07.45 dan waktu terbentuk 09.00. Apa yang boleh dipakai di replay 08.30?

- **A.** Hanya bukti yang sudah tersedia pada 08.30.
- **B.** Seluruh kotak karena asalnya 07.45.
- **C.** Batas yang paling menguntungkan keputusan nanti.

<details>
<summary>Periksa 4</summary>

**A.** Jam asal tidak memajukan waktu konfirmasi.

</details>

**5.** Low mayor sudah ada tetapi belum ada high mayor. Apa keputusan yang bisa dipertanggungjawabkan?

- **A.** Pinjam high M5 paling tinggi.
- **B.** Pertahankan low yang diketahui dan tunggu pasangan yang sah.
- **C.** Pakai garis atas layar.

<details>
<summary>Periksa 5</summary>

**B.** Satu ekstrem belum cukup untuk menentukan bagian dalam rentang.

</details>

Periksa teori dan praktik secara terpisah. Usahakan sedikitnya empat dari lima pada masing-masing. Jika kamu memakai pasangan sebelum waktunya, putar ulang 08.30, 08.45 dan 09.00 dengan satu daftar tertutup bergantian.

## Sekarang letakkan harga di dalam kotak

Kembali ke simulasi pertama pada 09.00. Batas 2.410 dan 2.430. Close 2.422.

Kamu sudah tahu harga ada di dalam. Kalau saya ingin membelah rentang itu menjadi dua bagian yang sama lebar, berapa harga garis pemisahnya? Apakah 2.422 lebih dekat ke ujung bawah atau ujung atas?

Di Bab 25 saya akan memindahkan harga sambil menahan kedua pegangan tetap di tempatnya. Setelah itu, kita coba meletakkan sebuah area yang sebagian melewati garis tengah.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Pada rekaman utama gunakan M15 berurutan 07.00–08.45. Open pertama 2.418, open lain mengikuti close sebelumnya. Close berturut-turut 2.419, 2.420, 2.418, 2.421, 2.419, 2.420, 2.417, 2.422. Potongan dibuat untuk menguji struktur dengan dua harga ujian Level 3. Jangan menganggap delapan M15 ini menyusun seluruh sesi atau kesiapan Mapping.

Gunakan [swings, structure dan dealingRange](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js). Sediakan daftar minor dan mayor terpisah. Bedakan from dari formed. Ketika waktu mundur, hitung ulang pada data tertutup hingga waktu tersebut. Uji pasangan kosong, kesetaraan dan pembaruan satu sisi. Untuk riwayat ringkas, tampilkan hanya data yang diberikan.

Pada Draw the Structure, nilai lokasi ekstrem, jam bukti dan penggunaan pasangan. Buka kembali [Bab 08](08-swing-minor-dan-mayor.md) bila peserta membandingkan candle langsung untuk menilai mayor. Rujuk [aturan Academy](../ACADEMY_TRADING_RULES.md). Jangan menilai entry atau meminta prediksi.

</details>
