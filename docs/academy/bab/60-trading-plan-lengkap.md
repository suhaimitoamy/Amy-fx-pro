# Bab 60 · Trading Plan Lengkap

[Belajar](../ACADEMY_CURRICULUM.md) · Level 8 · Full trading model · Trading plan lengkap

## 1. Apa yang harus bisa dijawab dari satu tiket?
Bayangkan grafik ditutup sesudah konfirmasi. Dari catatan saja, pembaca perlu mengetahui alasan arah, lokasi kontak, waktu bukti, jalur entry, batas invalidasi dan likuiditas pertama. Tambahkan biaya, RR net, ukuran posisi dan tindakan di TP1 sesuai ketersediaan TP2.

## 2. Menguji tiket saat harga bergerak
Geser harga BUY sebesar 0,30 lebih tinggi dengan SL dan TP1 tetap. Risiko bertambah 0,30 per ounce, sedangkan ruang hasil berkurang 0,30. Ukuran posisi dan RR yang dihitung pada harga awal perlu diperiksa kembali.

Tentukan kapan menunggu retracement, kapan membatalkan rencana dan kapan mencatat peluang terlewat. Simpan tiket sebagai rencana bersyarat sampai pemeriksaan sesi selesai.

## 3. Berapa lama harga di tiketmu masih berlaku?

> Simulasi XAU/USD, Rabu 17.45 WITA. Ambil hasil asli [Bab 59](59-konfirmasi-m5.md). Sejak konfirmasi belum ada M5 baru yang selesai. Kita menyusun rencana bersyarat sebelum memeriksa pengaman sesi.

Kamu mengirimkan catatan singkat kepada saya. “BUY, konfirmasi 17.45, harga 2.416,80.”

Saya percaya kamu membaca close dengan benar. Tetapi ketika kita sama-sama membuka layar, harga yang tersedia 2.417,00. Coba tambahkan satu kolom di samping harga tadi. Beri nama **harga saat diperiksa**. Jangan hapus kolom pertama.

## 4. Bagian yang tidak ikut bergerak

Sebelum menyentuh kalkulator, periksa sisi bawah chart. Low asal 2.415,50. ATR sebelum break 1,07588. Kalikan dengan 0,30 dan periksa batas minimum. Di atas harga, 2.420,50 masih utuh dan belum ada swing baru yang memenuhi syarat lebih dekat. Setelah itu ada 2.425,00 internal dan 2.430,00 utama.

<details>
<summary>Buka tiga garis pada tiket</summary>

Hasil perkalian sekitar 0,32276. Gunakan minimum 0,40. SL di **2.415,10**. TP1 **2.420,50**, TP2 **2.430,00**.

Tepi jauh POI di 2.415,20 terletak 0,10 di atas SL. Ketika menunggu, kita perlu memeriksa apakah POI masih berlaku. Sesudah posisi terisi, kita mengelola tiket yang benar-benar terbuka. Jangan menukar dua tugas itu.

</details>

## 5. Bandingkan harga tanpa memindahkan target

Biaya latihan terdiri dari spread 0,25, slippage 0,10 dan komisi nol per troy ounce. Dorongan tadi sah dan tidak tergolong besar. Toleransi jarak langsung adalah separuh nilai terkecil dari ATR 1,07588 dan jarak acuan ke SL 1,70, sekitar 0,53794.

Selisih 0,20 masih masuk. Kalau pemeriksaanmu berhenti di sini, kamu akan mengizinkan kedua harga. Coba isi kolom terakhir sendiri.

| Harga | Risiko net | Hasil net ke TP1 |
|---|---:|---:|
| 2.416,80 | 2,05 | 3,35 |
| 2.417,00 | 2,25 | 3,15 |

<details>
<summary>Bagikan hasil dengan risiko</summary>

Pada close, 3,35 ÷ 2,05 ≈ **1,6341**. Acuan memenuhi syarat langsung. Pada harga baru, 3,15 ÷ 2,25 = **1,40**. Tolak direct di 2.417,00.

Harga hanya bergeser 0,20, tetapi ruang ke target menyusut sekaligus jarak ke SL bertambah. Menurunkan lot tidak memperbaiki pembagian ini.

</details>

## 6. Apakah ada harga yang bisa ditunggu?

Letakkan penggaris di open 2.415,90 dan close 2.416,80. Di tengahnya ada 2.416,35. Garis retest 2.416,40. Sebelum memilih salah satu, coba tunjukkan candle kanan yang diperlukan untuk mengukur FVG pada dorongan ini.

<details>
<summary>Isi baris metode dan waktu</summary>

Candle kanan belum selesai. Pilihan berikutnya 50% body **2.416,35**. Risiko per unit menjadi 1,25 + 0,35 = 1,60. Potensi hasil 4,15 − 0,35 = 3,80. RR net **2,375**. Kandidat ini lolos sebelum retest perlu dipakai.

Status **WAIT_RETRACEMENT**. Kita belum memiliki harga pengisian. Bila candle kanan nanti membentuk FVG ketika tiket masih menunggu, periksa dulu nasib acuan lama lalu hitung ulang kandidat dan volume bila berubah.

</details>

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
