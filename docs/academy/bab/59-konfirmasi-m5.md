# Bab 59 · Konfirmasi M5 di Dalam Alur Full Model

[Belajar](../ACADEMY_CURRICULUM.md) · Level 8 · Full trading model · Konfirmasi M5

## 1. Mengabaikan Kontak C dan Mengunci Kontak Pertama POI Utama
Pada pukul **`17.15` WITA** (bias BUY, POI utama **`2.415,20–2.416,00`**, puncak minor sebelumnya `2.420,50`), rekaman M5 bergerak berurutan:

| Jam Buka M5 | *High* | *Low* | *Close* | Kejadian Utama |
|---|---:|---:|---:|---|
| `17.15` | `2.420,10` | `2.418,50` | `2.418,80` | Baru menyentuh C (abaikan) |
| **`17.20`** | `2.419,00` | **`2.415,80`** | `2.416,15` | **Sentuhan ke-1 POI A+B** (bukti **`17.25`**) |
| `17.25` | `2.416,25` | **`2.415,70`** | `2.416,15` | *Low* minor pembanding (bukti `17.35`) |
| `17.30` | **`2.416,40`** | `2.416,00` | `2.416,20` | Calon LH (belum terkonfirmasi tetangga kanan) |
| `17.35` | `2.416,30` | **`2.415,50`** | `2.415,90` | **LH `2.416,40` sah + LL `2.415,50` + *sweep*** |

## 2. Mengunci Pemicu `2.416,40` dan Menunggu Penutupan `17.45`
Pada **`17.40`**, rangkaian LH (`2.416,40`) yang menghasilkan LL (`2.415,50`, masih `0,30` di atas tepi jauh `2.415,20`) sudah lengkap beserta *sweep* (karena *close* `2.415,90` > `2.415,70`). Namun harga masih kurang `0,50` dari garis pemicu `2.416,40`.

Pada **`17.44`**, harga berjalan mungkin sudah `2.416,80`, tetapi *close* resmi masih `2.415,90`. Konfirmasi baru sah pukul **`17.45`** saat candle **`17.40–17.45`** (*open* `2.415,90`, *high* `2.416,95`, *low* `2.415,80`, *close* **`2.416,80`**) selesai ditutup:
- **Body naik:** `0,90` ≥ `0,7 × ATR14` (`≈ 0,7531`) dan `< 1,2 × ATR14` (`≈ 1,2911`) → *displacement* biasa.
- **Proporsi *body*:** `0,90 / 1,15 = 78,26%` (≥ `60%`).
- **Sisa atas:** `0,15 / 1,15 = 13,04%` (≤ `25%`).
- **Low asal struktur:** **`2.415,50`** (dipakai untuk SL di Bab 60).

## Praktik · ubah hanya ujung atas

Pada salinan rekaman yang sama, high terakhir menjadi 2.417,20. Seluruh open, low, close dan riwayat sebelumnya tetap. Tulis lima bukti berupa penyeberangan, perbandingan body dengan ATR, proporsi body, posisi close dan keputusan. Pilih antara konfirmasi sah atau belum.

<details>
<summary>Bandingkan dengan gambar yang tadi kamu hentikan</summary>

1. Close masih melampaui 2.416,40.
2. Body 0,90 tetap melampaui sekitar 0,7531.
3. Rentang menjadi 1,40. Body sekitar 64,29%, masih cukup.
4. Sisa atas 0,40 mencapai sekitar 28,57%, melampaui 25%.
5. Konfirmasi gagal. Tidak ada entry dari break ini.

Sasaran empat dari lima. Jika kamu menerima break pada salinan ini, ulangi dengan high 2.417,10. Sisa atas 0,30 dari 1,30 sekitar 23,08% dan body sekitar 69,23%. Sekarang pemeriksaan kekuatan lolos. Perhatikan satu angka yang berubah tanpa menggeser garis struktur.

</details>

## Uji paham Bab 59

**1.** M5 pertama hanya mengenai C. Apa yang kita tunggu?

- **A.** Kontak dengan POI pilihan.
- **B.** Perubahan nama C.
- **C.** Entry pada close pertama.

<details>
<summary>Periksa 1</summary>

**A.** Peringkat lokasi sudah ditentukan sebelum replay.

</details>

**2.** Kapan sentuhan M5 berlabel 17.20 bisa dibuktikan dari candle lengkap?

- **A.** 17.15.
- **B.** 17.20.
- **C.** 17.25.

<details>
<summary>Periksa 2</summary>

**C.** Label waktu menunjuk pembukaan.

</details>

**3.** Apa peran 2.415,70 pada jalur asli?

- **A.** High pemicu.
- **B.** Swing low pembanding.
- **C.** Target utama.

<details>
<summary>Periksa 3</summary>

**B.** Low berikutnya melewati angka itu dan menutup kembali di atasnya.

</details>

**4.** Mengapa 17.44 terlalu dini?

- **A.** Candle uji masih berjalan.
- **B.** Semua keputusan harus menunggu H4 berikut.
- **C.** Wick tidak pernah boleh mengenai kotak.

<details>
<summary>Periksa 4</summary>

**A.** Ekstrem dan penutupan masih bisa berubah.

</details>

**5.** Apa yang masih kurang sesudah konfirmasi sah?

- **A.** Hasil sesi besok.
- **B.** Sweep kedua.
- **C.** Pemeriksaan kelayakan tiket dan harga aktual.

<details>
<summary>Periksa 5</summary>

**C.** Bukti perubahan struktur belum mengukur biaya dan ruang ke tujuan.

</details>

Catat teori terpisah, sasaran empat dari lima. Bawa jalur asli ke Bab 60. Saat kamu membuka tiket, harga sudah 2.417,00. Apakah kenaikan 0,20 masih bisa diterima?

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Gunakan [confirmation](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js) dan [swings](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js). ATR sebelum 17.15 adalah 1,00. True range lima candle berikut 1,60, 3,20, 0,55, 0,40 dan 0,80. Sediakan riwayat pemanasan kontinu. Kunci jawaban 17.44 sebelum membuka close.

</details>
