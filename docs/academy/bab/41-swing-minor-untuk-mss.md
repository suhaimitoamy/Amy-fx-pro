# Bab 41 · Memilih Swing Minor untuk MSS M5

[Belajar](../ACADEMY_CURRICULUM.md) · Level 6 · Konfirmasi entry M5 · Swing minor untuk MSS

## 1. Memilih Garis Pemicu Sebelum Candle Penembus Muncul
Untuk mencegah bias memilih garis secara mundur (*hindsight*), garis *swing minor* yang akan diuji untuk **Market Structure Shift (MSS)** pada M5 wajib ditetapkan **sebelum candle penembus dibuka**. Pada Versi A pukul **`15.30` WITA** (harga `2.496,20`, POI BUY `2.495,00–2.496,00`):

| Jam Buka | *High* | *Low* | *Close* |
|---|---:|---:|---:|
| `15.00` | `2.502,20` | `2.498,20` | `2.498,80` |
| `15.05` | `2.499,60` | `2.498,40` | `2.499,30` |
| `15.10` | **`2.499,80`** (*high* minor) | `2.496,00` | `2.496,80` |
| `15.15` | `2.497,20` | **`2.495,60`** (*low* minor) | `2.496,40` |
| `15.20` | **`2.497,80`** (LH) | `2.496,10` | `2.496,50` |
| `15.25` | `2.496,90` | **`2.495,40`** (LL) | `2.496,20` |

## 2. Membuktikan Rangkaian LH yang Menghasilkan LL (Sisi BUY)
Urutan struktur minor yang terbentuk:
1. *High* `2.499,80` (`15.10`) menjadi pembanding atas.
2. *Low* `2.495,60` (`15.15`, diapit `2.496,00` dan `2.496,10`) menjadi pembanding bawah.
3. *High* **`2.497,80`** (`15.20`, diapit `2.497,20` dan `2.496,90`) terkonfirmasi sebagai ***Lower High* (LH)** pada `15.30`.
4. *Low* **`2.495,40`** (`15.25`) jatuh di bawah `2.495,60` → membuktikan LH `2.497,80` menghasilkan ***Lower Low* (LL)**.

Evaluasi tiga kandidat garis pada `15.30`:
- **C (`2.496,90`):** bukan *swing* (belum memiliki tetangga kanan).
- **A (`2.499,80`):** sudah digantikan puncak lebih baru yang memenuhi rangkaian.
- **B (`2.497,80`):** **garis pemicu MSS BUY yang sah.**

## 3. Uji Sensitivitas: Mengapa LL Wajib Sudah Terbukti
Apabila *low* candle `15.25` dinaikkan `0,20` menjadi tepat **`2.495,60`**, titik `2.497,80` tetap berbentuk LH, tetapi **bukti LL hilang**. Akibatnya, rangkaian syarat pemicu MSS belum lengkap dan analis tidak boleh mundur ke `2.499,80` maupun meminjam ekstrem candle uji untuk melengkapi rangkaian.

Aturan kebalikannya berlaku pada sisi **SELL**: cari ***Higher Low* (HL)** terakhir yang diapit dua tetangga lebih tinggi dan telah diikuti dorongan ***Higher High* (HH)** di atas puncak minor sebelumnya (contoh pada soal praktik: HL `2.538,20` menghasilkan HH `2.541,10` di atas `2.540,80`).

## Uji paham Bab 41

**1.** Mengapa high dari candle terakhir belum langsung diberi tanda pivot minor?

- **A.** Harganya harus bulat.
- **B.** Ia harus muncul di H1.
- **C.** Tetangga kanan yang selesai belum tersedia.

<details>
<summary>Periksa 1</summary>

**C.** Kita perlu pembanding di kedua sisi.

</details>

**2.** LH sudah jelas. Low sesudahnya persis sama dengan swing low sebelumnya. Apa yang kurang?

- **A.** LL yang benar-benar melewati low lama.
- **B.** Kesamaan warna kedua candle.
- **C.** Garis tengah zona.

<details>
<summary>Periksa 2</summary>

**A.** Puncaknya tetap lebih rendah, tetapi hasil dorongannya belum memenuhi syarat.

</details>

**3.** Low lebih rendah tercapai sebelum candle uji tanpa sweep. Bagaimana menilai syarat LL?

- **A.** Selalu gagal jika tanpa sweep.
- **B.** Bisa terpenuhi karena perbandingan ekstrem sudah lolos.
- **C.** Harus menunggu H4 tutup.

<details>
<summary>Periksa 3</summary>

**B.** Posisi close kembali terhadap low lama diperlukan untuk sapuan. Ekstrem yang lebih rendah dapat terjadi tanpanya.

</details>

**4.** Pada SELL kita memeriksa penutupan di bawah garis mana?

- **A.** HL relevan yang menghasilkan HH.
- **B.** High tertinggi saat ini.
- **C.** Low paling dekat tanpa melihat riwayat.

<details>
<summary>Periksa 4</summary>

**A.** Kita menguji dasar pantulan yang masih diikuti high lebih tinggi.

</details>

**5.** Baru pada candle uji terbentuk low yang melewati low pembanding. Bolehkah low itu dipakai untuk melengkapi dorongan sebelum break BUY?

- **A.** Boleh jika candle besar.
- **B.** Boleh jika POI beririsan OTE.
- **C.** Belum ada bukti LL pada rangkaian sebelumnya.

<details>
<summary>Periksa 5</summary>

**C.** Pisahkan candle yang diuji dari rangkaian yang membentuk garis pemicunya.

</details>

Catat teori dengan sasaran empat dari lima, terpisah dari gambar SELL.

## Tinggal satu garis

Kembali ke versi asli, low 2.495,40. Pertahankan garis B di 2.497,80. Andai dua candle berbeda sama-sama berakhir di 2.498,20, apa yang bisa membuat kita menerima kekuatan yang satu dan menolak yang lain? Di Bab 42 saya akan menutupi seluruh chart kecuali satu candle dan ukuran gerak sebelumnya.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Periksa known pada [swings](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) dan urutan pencarian pada [confirmation](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js). Gunakan riwayat pemanasan M5 kontinu. Enam baris adalah jendela visual. Pada 15.30 peserta memilih garis untuk candle berikutnya. Jangan memunculkan hasil konfirmasi candle mendatang. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
