# Bab 68 · Jurnal Trading yang Bisa Direkonstruksi

[Belajar](../ACADEMY_CURRICULUM.md) · Level 9 · Psikologi dan evaluasi · Jurnal trading

## 1. Mengapa Pengukuran Wajib Dimulai Sebelum Hasil Diketahui

Pada perjalanan perkembangan *trader* (*Fase 1 Donasi* ke *Fase 2 Uang Kuliah*), salah satu pembeda terbesar adalah keberadaan **pengukuran yang rapi**. Tanpa jurnal, mustahil mengetahui kebiasaan mana yang menghasilkan keunggulan dan bagian mana yang menyebabkan kebocoran modal. Bahkan ketika sudah konsisten (*Fase 3 Bisnis*), berhenti mengisi jurnal memicu rasa puas diri (*complacency*) sehingga celah kecil perlahan menggerogoti kinerja.

Jurnal yang dapat direkonstruksi wajib menyimpan **waktu WITA, versi aturan, status data, peta awal, dan alasan keputusan** sebelum hasil akhir terbuka, serta memisahkan secara tegas catatan *replay* simulasi dari transaksi riil.

## 2. Menyatukan Pengisian dengan Satu Identitas Posisi (`S-08`)

> Simulasi XAU/USD, WITA. Melengkapi usulan B dan D dari [Bab 67](67-disiplin-terhadap-rencana.md) dengan jam dan riwayat pengisian baru (terpisah dari akhir L pada Bab 64).

Perhatikan tiga baris pengisian tanpa penjelasan yang sama-sama memakai identitas posisi **`S-08`**:

| Jam | Tindakan | Lot | Harga |
|---|---|---:|---:|
| 20.55 | BUY keluar | 0,05 | 2.527,76 |
| 20.00 | SELL masuk | 0,10 | 2.530,00 |
| 20.20 | BUY keluar | 0,05 | 2.526,00 |

<details>
<summary>Urutkan berdasarkan waktu dan lacak volume tersisa</summary>

1. Pukul `20.00`: terbuka **SELL `0,10`** (volume tersisa `0,10`).
2. Pukul `20.20`: ditutup **`0,05`** (volume tersisa `0,05`).
3. Pukul `20.55`: sisa **`0,05`** ditutup (volume tersisa **`0,00`**).

Tidak ada posisi BUY baru; dua baris *BUY keluar* hanya mengurangi eksposur SELL yang sama. Seluruh rangkaian ini adalah **satu transaksi selesai** dengan dua bagian penutupan.

</details>

## 3. Mencatat Keputusan yang Tidak Mengubah Volume

Riwayat rencana pukul `20.00`: SELL `2.530,00`, SL awal `2.532,00`, TP1 `2.526,00`, TP2 `2.521,00`, kontrak `100` troy ounce per lot, biaya `0,35` per troy ounce. Baris pengelolaan lengkap:

| Waktu | Bukti | SL sesudahnya |
|---|---|---:|
| 20.00 | Tiket dibuka | 2.532,00 |
| 20.20 | *Partial* di TP1 | 2.529,65 |
| 20.45 | LH `2.527,20` dikenal (belum BOS) | 2.529,65 |
| 20.50 | *Close* BOS `2.524,40` melewati `2.524,80`, buffer `0,56` | 2.527,76 |

Baris **`20.45`** tetap wajib disimpan meskipun tidak menggeser SL maupun volume; baris tersebut membuktikan disiplin menunggu konfirmasi sebelum bertindak.

## 4. Memisahkan Alasan Keluar dari Nilai Uang Bersih

Risiko awal (**1R**) = `10 × (2,00 + 0,35) =` **`23,50 USD`**.

<details>
<summary>Hitung dua bagian tanpa menggandakan biaya</summary>

- Bagian 1 (TP1): `5 × (4,00 − 0,35) =` **`18,25 USD`**.
- Bagian 2 (SL *trailing*): `5 × (2.530,00 − 2.527,76 − 0,35) =` **`9,45 USD`**.
- Total gabungan: **`+27,70 USD`** (`27,70 ÷ 23,50 ≈` **`+1,1787R`**).

Di kolom alasan keluar terakhir tertulis *“SL setelah trailing”*, sedangkan hasil uang tetap **`+27,70 USD`**. Keduanya menjawab pertanyaan berbeda.

</details>

## Praktik · Mengaudit Catatan Kedua (`B-12` dan `C-13`)

Kontrak dan biaya sama dengan `S-08`:

- `09.00` · Simulasi `B-12`: BUY `0,08` lot di `2.400,00`, SL awal `2.398,00`, TP1 `2.404,00`, TP2 `2.407,50`.
- `09.30` · `B-12` ditutup `0,04` lot di TP1; SL sisa pindah ke `2.400,35`.
- `09.45` · `B-12` ditutup `0,04` lot di `2.400,35`.
- `10.15` · Pengamatan `C-13`: kalender `UNVERIFIED`, tidak ada entry.

Tentukan jumlah transaksi selesai, 1R `B-12`, hasil kedua bagian beserta total, hasil dalam R, serta tempat penyimpanan `C-13`.

<details>
<summary>Periksa lima bagian jurnal</summary>

1. **Satu** transaksi selesai (`B-12`); volume `0,08 → 0,04 → 0,00`.
2. **1R** `B-12` = `8 × 2,35 =` **`18,80 USD`**.
3. Bagian 1: `4 × 3,65 =` **`14,60 USD`**. Sisa keluar di BE model = `0,00`. Total **`+14,60 USD`**.
4. Hasil dalam R: `14,60 ÷ 18,80 ≈` **`+0,7766R`**.
5. **`C-13`** dicatat di daftar keputusan tanpa transaksi dengan alasan `NEWS_LOCK`, bukan ditambahkan sebagai `0R` ke deret transaksi selesai.

Target minimal empat dari lima poin. Apabila baris `09.45` ditutup, status akhir `B-12` menjadi *belum terverifikasi* dan tidak boleh diisi angka nol secara asumsi.

</details>

## Uji paham Bab 68

**1.** Mengapa identitas posisi wajib dicantumkan pada setiap baris pengisian?

- **A.** Agar seluruh tindakan SELL otomatis dianggap rugi.
- **B.** Agar baris masuk dan beberapa baris keluar dapat disatukan ke satu transaksi.
- **C.** Untuk menghapus waktu transaksi.

<details>
<summary>Periksa 1</summary>

**B.** Satu rencana dapat menghasilkan beberapa kali penutupan sebagian.

</details>

**2.** Apa fungsi baris pukul `20.45` pada jurnal `S-08`?

- **A.** Membuktikan LH sudah dikenal saat SL masih dipertahankan.
- **B.** Menambah transaksi baru.
- **C.** Mengganti harga masuk.

<details>
<summary>Periksa 2</summary>

**A.** Catatan tersebut membuktikan ketepatan urutan sebelum BOS terjadi.

</details>

**3.** SL terakhir menutup posisi dengan hasil bersih positif. Bagaimana pencatatannya?

- **A.** Selalu ditulis `−1R`.
- **B.** Hanya menulis kata menang.
- **C.** Menyimpan alasan keluar dan hasil bersih di kolom terpisah.

<details>
<summary>Periksa 3</summary>

**C.** Alasan keluar dan nilai hasil adalah dua bukti berbeda.

</details>

**4.** Berapa kontribusi pengamatan tanpa entry terhadap jumlah transaksi selesai?

- **A.** Nol.
- **B.** Satu transaksi BE.
- **C.** Satu rugi.

<details>
<summary>Periksa 4</summary>

**A.** Pengamatan tetap berguna untuk audit keputusan, tetapi tidak masuk penyebut transaksi selesai.

</details>

**5.** Bila bukti harga keluar sisa belum tersedia, tindakan yang tepat adalah...

- **A.** Menggunakan harga terbaik berikutnya.
- **B.** Menandai data belum lengkap dan mencari bukti pengisian.
- **C.** Mengisi otomatis sesuai TP2.

<details>
<summary>Periksa 5</summary>

**B.** Data sebagian tidak boleh diubah menjadi hasil selesai rekaan.

</details>

Catat nilai teori dengan sasaran minimal empat dari lima.

## Melangkah ke Tiga Angka Statistik Utama

Setelah tiap posisi memiliki satu nilai R bersih yang utuh, [Bab 69](69-win-rate-expectancy-drawdown.md) membedah **win rate**, **expectancy**, dan **drawdown**—termasuk mengapa dua deret dengan jumlah kemenangan identik dapat menghasilkan keuntungan dan kerugian yang bertolak belakang.

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Cocokkan [openPosition dan advancePosition](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js). Identitas dan angka pada latihan merupakan data simulasi. Pertahankan presisi R sebelum merangkum. Pisahkan transaksi aktif, riwayat belum lengkap, keputusan tanpa entry dan transaksi selesai.

</details>
