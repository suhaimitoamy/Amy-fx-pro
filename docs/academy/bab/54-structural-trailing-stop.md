# Bab 54 · Structural Trailing Stop

[Belajar](../ACADEMY_CURRICULUM.md) · Level 7 · Risiko dan pengelolaan posisi · Structural trailing stop

## 1. Kapan Stop Loss Boleh Mengikuti Struktur?

Setelah **partial close** di TP1, sisa posisi (*runner*) hanya boleh menggeser Stop Loss ke arah yang menguntungkan (**searah posisi**, tidak pernah melebar melawan posisi). Agar pergeseran bersifat objektif dan tidak reaktif terhadap setiap gejolak kecil, **structural trailing stop** mensyaratkan rangkaian bukti berikut:

- **Untuk BUY:** tunggu *Higher Low* (HL) baru yang sudah terkonfirmasi, tandai *swing high* di antara kedua *low*, lalu tunggu penutupan (*close*) **Break of Structure (BOS)** di atas *high* tersebut sebelum memindahkan SL ke `HL − buffer`.
- **Untuk SELL:** tunggu *Lower High* (LH) baru yang sudah terkonfirmasi, tandai *swing low* di antara kedua *high*, lalu tunggu *close* BOS di bawah *low* tersebut sebelum memindahkan SL ke `LH + buffer`.

## 2. Menguji Apakah Usulan Benar-Benar Memperketat Proteksi

Misalkan SL BUY aktif berada di **`2.412,35`**. Terbentuk HL baru di `2.413,20` setelah BOS sah:

- Dengan buffer `0,60`, kandidat SL menjadi `2.413,20 − 0,60 =` **`2.412,60`** (naik `0,25`, diterima).
- Dengan buffer `1,00`, kandidat SL menjadi `2.413,20 − 1,00 =` **`2.412,20`** (turun `0,15`, ditolak; SL lama dipertahankan).

Dalam simulasi, model mencatat kapan usulan sah. Pemindahan order SL pada akun riil tetap dijalankan dan diverifikasi di platform broker.

## 3. Batas Mulai Pencarian Struktur Sejak `14.30`

> Simulasi XAU/USD, WITA. Lanjutkan layar kanan [Bab 53](53-break-even-dan-biaya.md) tepat pukul `14.30`. Sisa BUY `0,05` lot, SL aktif `2.400,35`, dan TP2 `2.407,50`.

Pencarian struktur baru untuk *trailing* wajib dimulai pada candle M5 yang **dibuka pukul `14.30`** (setelah *partial close* tercatat). Gerakan sebelum pukul `14.30` tidak boleh dicampur sebagai rangkaian *trailing* baru.

| Buka | High | Low | Close |
|---|---:|---:|---:|
| 14.30 | 2.404,00 | 2.403,00 | 2.403,20 |
| 14.35 | 2.403,70 | 2.402,00 | 2.403,50 |
| 14.40 | 2.405,20 | 2.403,30 | 2.404,30 |
| 14.45 | 2.404,50 | 2.402,80 | 2.403,30 |

Pada pukul `14.50`, *low* `2.402,80` lebih tinggi `0,80` dari *low* `2.402,00`. Apakah titik tersebut sudah sah disebut HL terkonfirmasi?

<details>
<summary>Buka tetangga kanan pada 14.50–14.55</summary>

Belum. Candle `14.45` baru memiliki tetangga kiri (`14.40`), belum memiliki tetangga kanan.

Majukan ke penutupan `14.55`: candle M5 yang dibuka pukul `14.50` mencatat *high* **`2.405,40`**, *low* **`2.403,10`**, dan *close* **`2.404,90`**. Barulah sekarang *low* `2.402,80` diapit dua *low* yang lebih tinggi (`2.403,30` dan `2.403,10`).

</details>

## 4. Menunggu *Close* BOS Melewati Puncak Perantara

<details>
<summary>Tampilkan garis acuan yang harus dipatahkan</summary>

*Low* pertama berada di `2.402,00`, *low* kedua (HL) di `2.402,80` yang sudah terkonfirmasi pukul `14.55`. *High* perantara di antara keduanya adalah **`2.405,20`** (candle `14.40`).

Pada pukul `14.55`, *high* memang menyentuh `2.405,40`, tetapi ***close* `2.404,90` masih berada `0,30` di bawah `2.405,20`**. Karena syarat BOS menuntut penutupan candle, SL wajib dipertahankan di **`2.400,35`**.

</details>

Apabila *close* candle `14.50–14.55` diubah menjadi `2.405,30`, candle tersebut sekaligus menjadi konfirmasi tetangga kanan HL sehingga urutan "HL diketahui sebelum *break*" belum lengkap.

## 5. Pergeseran SL Setelah Empat Bukti Lengkap (`15.00`)

<details>
<summary>Majukan ke penutupan 15.00</summary>

Candle M5 pukul `14.55–15.00` mencatat *open* `2.404,90`, *high* `2.406,00`, *low* `2.404,50`, dan *close* **`2.405,60`**. Nilai ATR14 M5 sebelum candle ini sekitar **`1,88073`** (tetap dihitung dari riwayat lengkap).

</details>

<details>
<summary>Geser SL setelah empat bukti terpenuhi</summary>

1. HL `2.402,80` sudah diketahui pukul `14.55`.
2. Pukul `15.00`, *close* `2.405,60` menembus *high* perantara `2.405,20` untuk pertama kalinya.
3. Buffer dihitung: `0,30 × 1,88073 ≈ 0,56422`, dibulatkan menjadi **`0,56`**.
4. Kandidat SL baru: `2.402,80 − 0,56 =` **`2.402,24`** (lebih tinggi `1,89` dari SL lama `2.400,35` dan masih di bawah *close* `2.405,60`).

Perlu dicatat bahwa candle BOS pada tahap *trailing* ini hanya memiliki *body* `0,70`. Syarat ambang *displacement* untuk entry awal tidak diberlakukan di sini karena tugas yang sedang dikerjakan adalah mengelola posisi berjalan. Pergeseran SL juga belum merealisasikan tambahan uang sampai harga benar-benar menutup sisa `0,05` lot.

</details>

## 6. Uji Larangan Mundur pada Dua Kartu

Pada kedua kartu BUY berikut, struktur BOS sudah sah, *close* `2.405,60`, dan SL aktif **`2.402,24`**:

| Kartu | HL | Buffer |
|---|---:|---:|
| A | 2.403,10 | 1,10 |
| B | 2.403,10 | 0,60 |

<details>
<summary>Bandingkan dengan SL yang sedang berlaku</summary>

- **Kartu A:** `2.403,10 − 1,10 = 2.402,00` (mundur `0,24` dari SL aktif → **ditolak**, pertahankan `2.402,24`).
- **Kartu B:** `2.403,10 − 0,60 = 2.402,50` (maju `0,26` dan masih di bawah *close* → **diterima**).

Perbandingan wajib selalu memakai **hasil akhir sesudah buffer**, bukan sekadar membandingkan apakah HL baru terlihat lebih tinggi.

</details>

## Praktik SELL · Menentukan Satu Waktu Perubahan SL

Sisa SELL sesudah *partial close* mulai dipantau pukul `14.30`. SL aktif `2.529,65` dan TP2 `2.521,00`:

| Buka | High | Low | Close |
|---|---:|---:|---:|
| 14.30 | 2.527,00 | 2.526,00 | 2.526,80 |
| 14.35 | 2.528,00 | 2.526,30 | 2.526,50 |
| 14.40 | 2.526,70 | 2.524,80 | 2.525,70 |
| 14.45 | 2.527,20 | 2.525,50 | 2.526,70 |
| 14.50 | 2.526,90 | 2.524,60 | 2.525,10 |

Pilih dua *high*, *low* perantara, dan keputusan pukul `14.55`, lalu buka penutupan `15.00`.

<details>
<summary>Buka penutupan 15.00</summary>

Candle M5 terakhir mencatat *high* `2.525,50`, *low* `2.524,00`, dan *close* **`2.524,40`** dengan ATR sebelumnya sekitar `1,88073`.

</details>

<details>
<summary>Cocokkan lima bagian bukti</summary>

1. *High* `2.528,00` diikuti LH **`2.527,20`** yang terkonfirmasi pukul `14.55`.
2. *Low* perantara berada di **`2.524,80`**.
3. Pada `14.55`, *low* menyentuh `2.524,60` tetapi *close* `2.525,10` masih di atas garis; pertahankan `2.529,65`.
4. Pada `15.00`, *close* `2.524,40` mengonfirmasi BOS turun.
5. Tambahkan buffer `0,56` ke LH: `2.527,20 + 0,56 =` **`2.527,76`** (lebih rendah dari SL lama `2.529,65` dan di atas *close* sehingga sah diterapkan).

Sasaran minimal empat dari lima poin.

</details>

## Uji paham Bab 54

**1.** Dari mana pencarian pivot untuk *structural trailing stop* dimulai?

- **A.** Dari awal minggu.
- **B.** Dari candle M5 dengan waktu buka sejak *partial close* tercatat.
- **C.** Dari satu *wick* sebelum entry.

<details>
<summary>Periksa 1</summary>

**B.** Struktur baru untuk sisa posisi dihitung sejak *partial close*.

</details>

**2.** Garis apa yang harus ditembus pada *close* untuk *trailing* BUY setelah HL terkonfirmasi?

- **A.** *Low* awal.
- **B.** Titik tengah POI.
- **C.** *Swing high* di antara kedua *low* tersebut.

<details>
<summary>Periksa 2</summary>

**C.** Penembusan puncak perantara membuktikan kelanjutan dorongan naik.

</details>

**3.** HL baru diketahui tepat pada candle yang sekaligus menutup di atas *high* perantara. Apakah urutannya sah?

- **A.** Belum, HL wajib diketahui sebelum candle BOS.
- **B.** Ya apabila *wick*-nya panjang.
- **C.** Ya apabila volume kecil.

<details>
<summary>Periksa 3</summary>

**A.** Waktu konfirmasi pivot harus mendahului candle penembus.

</details>

**4.** Kandidat SL SELL baru lebih tinggi daripada SL aktif. Apa tindakan yang benar?

- **A.** Naikkan SL.
- **B.** Pertahankan SL aktif.
- **C.** Hapus SL.

<details>
<summary>Periksa 4</summary>

**B.** Menaikkan SL SELL berarti melonggarkan batas risiko.

</details>

**5.** SL sudah digeser maju tetapi sisa posisi belum keluar. Berapa tambahan laba yang sudah terealisasi?

- **A.** Seluruh jarak ke TP2.
- **B.** Setengah jarak ke SL.
- **C.** Nol.

<details>
<summary>Periksa 5</summary>

**C.** Pergeseran SL belum merealisasikan keuntungan sampai ada penutupan volume.

</details>

Catat nilai teori terpisah dari praktik SELL dengan sasaran minimal empat dari lima.

## Menghubungkan Hasil Akhir ke Pengaman Harian

Simpan posisi BUY dengan SL terakhir **`2.402,24`**. Apabila pada candle berikutnya harga keluar melalui SL tersebut, apakah tulisan "SL tersentuh" otomatis berarti hasil transaksi bernilai negatif? Pembahasan penggabungan hasil *partial*, label jurnal, dan batas kerugian harian disajikan pada [Bab 55](55-batas-kerugian-harian.md).

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Uji [trailLevel dan advancePosition](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js) dengan data kontinu, ATR dari seluruh riwayat sebelum BOS dan [pivot](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) sejak partial. Pada simulasi BUY, ATR hingga 14.30 sekitar 1,935714. Lima true range berikutnya 1,00, 1,70, 1,90, 1,70 dan 2,30. Pertahankan close 2.404,90 untuk jalur asli. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
