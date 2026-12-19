# Bab 60 · Menyusun Trading Plan Lengkap

[Belajar](../ACADEMY_CURRICULUM.md) · Level 8 · Full trading model · Trading plan lengkap

## 1. Menetapkan SL dan TP yang Tetap Diam
Melanjutkan konfirmasi M5 pukul **`17.45` WITA** (*low* asal **`2.415,50`**, ATR14 sebelumnya **`1,07588`**, *close* acuan **`2.416,80`**):
- **Buffer SL:** `0,30 × 1,07588 ≈ 0,32276` → gunakan batas minimum **`0,40`**.
- **Stop Loss (SL):** `2.415,50 − 0,40 =` **`2.415,10`** (tepi jauh POI `2.415,20` berada `0,10` di atas SL).
- **TP1:** **`2.420,50`** (DOL terdekat yang masih utuh).
- **TP2:** **`2.430,00`** (ERL High utama; `2.425,00` berada di antara TP1 dan TP2).

## 2. Menguji Harga Acuan vs Harga Saat Diperiksa
Dengan biaya total **`0,35`** per troy ounce (*spread* `0,25` + *slippage* `0,10`), toleransi jarak *direct* adalah `min(1,07588; 1,70) / 2 ≈ 0,53794`:

| Harga BUY | Risiko Net | Hasil Net ke TP1 | RR Net | Evaluasi *Direct* |
|---|---:|---:|---:|---|
| **`2.416,80`** (*close* acuan) | `2,05` | `3,35` | **`1,6341`** | Lolos pada acuan |
| **`2.417,00`** (saat diperiksa) | `2,25` | `3,15` | **`1,4000`** | **Ditolak** (RR < `1,5`) |

Walaupun selisih `0,20` masih masuk toleransi jarak, kenaikan harga `0,20` memotong ruang ke target sekaligus memperbesar jarak ke SL. Menurunkan ukuran lot tidak memperbaiki rasio RR tersebut.

## 3. Memilih Harga Tunggu (*Retracement*) Tanpa Bias Masa Depan
Karena candle kanan pembentuk FVG M5 belum selesai pada pukul `17.45`, sistem menguji kandidat berikutnya yaitu **`50%` *body* dorongan** (`2.415,90–2.416,80`):
- **Harga tunggu:** **`2.416,35`** (di depan garis *retest* `2.416,40`).
- **Risiko net:** `1,25 + 0,35 = 1,60` | **Hasil net ke TP1:** `4,15 − 0,35 = 3,80`.
- **RR net:** `3,80 / 1,60 =` **`2,375`** (**lolos** → status **`WAIT_RETRACEMENT`**).

Dengan demikian, satu *trading plan* XAU/USD lengkap (selaras dengan alur kerja *Daily Bias* Ep 22 dan *Trade Review* Ep 24) selalu mencatat waktu bukti, bias HTF, rentang M15, POI prioritas, konfirmasi M5, SL/TP tetap, biaya, RR net, dan status tunggu yang dapat diaudit.

## Praktik · buat tiket yang bisa dibaca orang lain

Akun latihan USD. Anggaran 16,00 USD, kontrak 100 troy ounce per lot. Minimum dan langkah 0,01 lot. Batas maksimum, margin dan batas gabungan tidak menghalangi. Gunakan harga kembali yang baru kita pilih.

Isi catatan praktik dengan metode dan status, batas pembatalan, SL dan tujuan, biaya dan volume, serta tindakan di TP1. Sertakan satu keadaan ketika kamu berhenti menunggu meskipun harga belum sampai ke acuan.

<details>
<summary>Bandingkan tiketmu dengan lima baris saya</summary>

1. BUY, Rabu 17.45. Close 2.416,80, layar 2.417,00. Tunggu 50% body di 2.416,35. Belum ada posisi.
2. Batalkan bila bias berlawanan, range pecah atau tepi jauh 2.415,20 tercapai sebelum rencana dijalankan. Jika TP1 dicapai lebih dulu, catat MISSED.
3. SL 2.415,10, TP1 2.420,50 dan TP2 2.430,00. Biaya per unit 0,35. RR net pada acuan kembali 2,375.
4. Risiko satu lot 160 USD. Volume 0,10 lot memberi 16 USD, sementara 0,11 memberi 17,60 USD. Hitung ulang bila pengisian berbeda.
5. Jika terisi tepat sesuai acuan, tutup 0,05 di TP1 dan pindahkan SL sisa ke 2.416,70 setelah biaya. Tunggu HL baru dan close BOS sebelum trailing. Perubahan di broker perlu diperiksa terpisah.

Satu poin setiap baris. Target empat dari lima. Jika kamu menulis “sudah BUY”, lingkari ruang kosong untuk jam dan harga pengisian. Jika kamu melebihi anggaran, hitung lagi sebelum melanjutkan.

</details>

<details>
<summary>Uji ulang jika layar menunjukkan 2.416,90 saat pemeriksaan pertama</summary>

Dari tiket awal yang belum dialihkan ke retracement, risiko menjadi 2,15 dan hasil 3,25. RR sekitar 1,5116. Jarak 0,10 juga memenuhi. Tetapi volume 0,10 berarti risiko 21,50 USD, melampaui 16,00. Batas ukuran mentah 16 ÷ 215 ≈ 0,0744 lot. Volume 0,07 tidak bisa dibagi sama pada langkah 0,01. Untuk rencana dua bagian yang sama, 0,06 lot memberi 12,90 USD dan dua bagian masing-masing 0,03. Ini salinan latihan, bukan perubahan pada tiket utama.

</details>

## Uji paham Bab 60

**1.** Mengapa menyimpan close dan harga layar sekaligus?

- **A.** Agar bisa memilih harga termurah sesudah hasil diketahui.
- **B.** Agar kelayakan acuan dan harga keputusan bisa diperiksa terpisah.
- **C.** Untuk merata-ratakan keduanya.

<details>
<summary>Periksa 1</summary>

**B.** Keduanya berasal dari saat pengamatan berbeda.

</details>

**2.** Mengapa direct gagal di 2.417,00?

- **A.** RR net 1,40.
- **B.** Body tergolong besar.
- **C.** Selisih melebihi 0,53794.

<details>
<summary>Periksa 2</summary>

**A.** Toleransi jarak lolos, tetapi rasio gagal.

</details>

**3.** Apa arti angka 2.416,35 pada 17.45?

- **A.** Harga terisi pasti.
- **B.** Tengah FVG yang baru terbentuk.
- **C.** Acuan kembali dari tengah body.

<details>
<summary>Periksa 3</summary>

**C.** Kita sudah punya open dan close dorongan.

</details>

**4.** Jika harga pilihan berubah, apa yang harus dihitung ulang?

- **A.** Warna candle.
- **B.** RR, risiko uang dan volume yang memenuhi.
- **C.** Jam kontak lama.

<details>
<summary>Periksa 4</summary>

**B.** Jarak dari harga pilihan ke kedua batas ikut berubah.

</details>

**5.** TP1 dicapai sebelum harga kembali. Apa tindakanmu?

- **A.** Akhiri tiket yang terlewat.
- **B.** Ganti TP1 ke TP2.
- **C.** Catat laba.

<details>
<summary>Periksa 5</summary>

**A.** Belum ada posisi yang menghasilkan laba.

</details>

Target teori empat dari lima, terpisah dari kelengkapan tiket. Sekarang saya akan menutup semua garis dan membuka satu baris yang belum kita periksa. Kalau kalender menunjukkan UNVERIFIED, bolehkah tiket utama tetap kamu jalankan? Kita bahas di Bab 61.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Uji [planEntry dan retracement](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js) lalu [checkEntry](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js). Mulai tiap harga alternatif dari sinyal asli. Kunci tiket sebelum membuka pemeriksaan berita. Anggaran dan kontrak adalah parameter simulasi.

</details>
