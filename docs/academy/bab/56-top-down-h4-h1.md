# Bab 56 · Analisis Top-Down: Sinkronisasi H4 dan H1

[Belajar](../ACADEMY_CURRICULUM.md) · Level 8 · Full trading model · Top-down H4 dan H1

## 1. Satu Waktu Keputusan, Dua Waktu Penutupan *Timeframe*
Prinsip utama *top-down analysis* (Ep 12) adalah **keputusan diambil di *timeframe* tinggi (HTF), sedangkan eksekusi dicari di *timeframe* rendah (LTF)**. Pada pukul **`17.15` WITA**, candle H4 dan H1 memiliki jadwal penutupan berbeda:

| *Timeframe* | Candle Terakhir yang Selesai | Candle yang Masih Berjalan |
|---|---|---|
| **H4** | Kelompok **`12.00–16.00`** (selesai **`16.00`**) | `16.00–20.00` (baru 1 dari 4 slot selesai) |
| **H1** | Candle **`16.00–17.00`** (selesai **`17.00`**) | `17.00–18.00` (tersisa 45 menit) |

Menyusun analisis tanpa bias masa depan berarti mengunci **H4 hingga `16.00`** dan **H1 hingga `17.00`**. Apabila ada satu slot H1 yang hilang (misalnya baris `14.00`), kelompok H4 tersebut tidak lengkap dan **wajib diperiksa kesehatannya**, bukan diisi dengan menyalin harga sebelumnya.

## 2. Membaca Arah Mayor H4 dan H1 pada `17.15` WITA
Data pasangan *swing* mayor terkonfirmasi sebelum waktu potong:

| *Timeframe* | *High* Mayor (Lama → Baru) | *Low* Mayor (Lama → Baru) | Arah Mayor |
|---|---|---|---|
| **H4** (s.d. `16.00`) | `2.436,00` → **`2.448,00`** (`+12,00`) | `2.372,00` → **`2.390,00`** (`+18,00`) | ***Bullish*** |
| **H1** (s.d. `17.00`) | `2.425,00` → **`2.434,00`** (`+9,00`) | `2.398,00` → **`2.406,00`** (`+8,00`) | ***Bullish*** |

Karena kedua *timeframe* utama searah naik, **bias kerja sesi adalah BUY**. Penurunan harga terbaru dari *open* H1 `2.423,00` menuju `2.420,00` tidak membatalkan bias tersebut selama pasangan mayor belum patah.

## 3. Penanganan Konflik H4 vs H1 (*NEUTRAL* vs *RANGE*)
Apabila pada salinan terpisah struktur H1 patah menjadi ***bearish*** sementara H4 tetap *bullish*, hasilnya adalah ***NEUTRAL*** (tunda arah; kenaikan M5 tidak dapat mengalahkan konflik H4 vs H1). Status ***RANGE*** hanya diberikan apabila **keduanya netral** dan masing-masing memiliki pasangan batas mayor (*high* dan *low*) yang sah. Selain itu, konflik arah antar *timeframe* harus dibedakan secara tegas dari kegagalan kelengkapan data.

## Praktik · kunci layar pada 21.40

Sesi simulasi lain. Riwayat sebelum 20.00 lengkap. H1 berlabel 20.00 sudah selesai. H1 berlabel 21.00 sedang bergerak. H4 terakhir yang lengkap bearish. H1 terakhir yang lengkap juga bearish. Harga berjalan baru melewati sebuah high mayor H1, belum ada close di atasnya.

Tulis dua waktu akhir yang kamu gunakan, bias kerja dan apa yang kamu lakukan terhadap penembusan berjalan.

<details>
<summary>Majukan ke 22.00 setelah menyimpan empat jawaban</summary>

Data 21.00–22.00 sudah diterima lengkap. H1 sekarang terkonfirmasi bullish akibat break mayor. Belum ada H4 lengkap yang baru. Apa yang harus diubah pada catatanmu?

</details>

<details>
<summary>Periksa lima bukti</summary>

1. H4 sampai 20.00.
2. H1 sampai 21.00 pada keputusan pertama.
3. Bias awal SELL karena kedua struktur bearish.
4. Simpan pergerakan di atas high sebagai informasi berjalan. Jangan mengesahkannya sebagai close pada 21.40.
5. Pukul 22.00 H4 tetap bearish dan H1 berubah bullish. Tunda arah dengan NEUTRAL. Pertahankan catatan awal sebagai rekaman keputusan waktu itu.

Target empat dari lima. Jika kamu mengubah jawaban pertama sesudah 22.00, ulangi dengan menutup seluruh kolom hasil kedua. Untuk kesalahan waktu H4, tuliskan empat jam buka dalam kelompok 20.00–00.00.

</details>

## Uji paham Bab 56

**1.** Pukul 17.15 pada sesi utama, H1 tertutup terbaru berakhir kapan?

- **A.** 16.00.
- **B.** 17.00.
- **C.** 18.00.

<details>
<summary>Periksa 1</summary>

**B.** Interval 16.00–17.00 sudah lengkap.

</details>

**2.** Ada satu slot H1 hilang dalam kelompok H4. Apa yang kita lakukan?

- **A.** Sisihkan kelompok tidak lengkap dan periksa data.
- **B.** Gandakan slot lain.
- **C.** Isi dengan harga sekarang.

<details>
<summary>Periksa 2</summary>

**A.** Empat waktu yang benar harus tersedia.

</details>

**3.** H4 bullish, H1 bearish. Apa biasnya?

- **A.** BUY.
- **B.** RANGE otomatis.
- **C.** NEUTRAL.

<details>
<summary>Periksa 3</summary>

**C.** Ada konflik dua struktur mayor.

</details>

**4.** Keduanya tanpa arah dan masing-masing memiliki batas mayor lengkap. Apa klasifikasi model?

- **A.** RANGE.
- **B.** SELL.
- **C.** BUY.

<details>
<summary>Periksa 4</summary>

**A.** Kedua pasangan batas tersedia ketika arah sama-sama netral.

</details>

**5.** Setelah bias BUY diketahui, apa tugas berikutnya?

- **A.** Membuka posisi.
- **B.** Memeriksa range dan tujuan di M15.
- **C.** Menentukan hasil transaksi.

<details>
<summary>Periksa 5</summary>

**B.** Bias baru memberi sisi yang akan ditelusuri.

</details>

Target teori empat dari lima. Pisahkan dari catatan waktu.

## Pertahankan jam 17.15

Kembali ke sesi utama. Harga 2.420,00. High dan low mayor M15 yang tersedia adalah 2.430,00 dan 2.410,00. Kalau harga tepat di tengah, bagaimana kamu membedakan tujuan di atas dari lokasi menunggu di bawah? Kita buka lapisan itu di Bab 57.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Gunakan [completeH4 dan frameHealth](../../../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-policy.js), [struktur mayor](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) dan [marketBias](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js). Tabel pivot dan waktu merupakan cuplikan dari riwayat lengkap yang disediakan. Pertahankan peristiwa break sesudah pasangan pivot bila ada. Simpan jam keputusan dan kedua waktu akhir seri secara terpisah.

</details>
