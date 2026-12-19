# Bab 63 · Ujian Praktik Mandiri Model XAU/USD

[Belajar](../ACADEMY_CURRICULUM.md) · Level 8 · Full trading model · Ujian praktik mandiri

## 1. Prosedur Ujian Tanpa Petunjuk Hasil

Siapkan tiga lembar kerja terpisah berlabel **K**, **L**, dan **M**. Seluruh pembahasan dan hasil lanjutan sengaja disimpan untuk Level 9 agar keputusan dibuat murni berdasarkan informasi yang tersedia pada jam kejadian.

Setiap rekaman dinilai melalui dua putaran:

1. **Putaran waktu dan angka:** cocokkan seluruh data yang tersedia pada saat keputusan.
2. **Putaran konsekuensi logis:** telusuri dampak tiap temuan hingga keputusan akhir (`ENTRY`, `WAIT`, atau `NO TRADE`).

Bila keputusan adalah menunggu, tuliskan bukti berikutnya yang diperlukan. Bila keputusan adalah menolak, tuliskan syarat pertama yang gagal beserta datanya.

## 2. Format Lima Bagian Lembar Keputusan

Bagi setiap baris (**K**, **L**, dan **M**) menjadi lima bagian berikut:

1. Waktu, kondisi data, dan arah mayor.
2. *Dealing range*, lokasi harga, POI, dan target yang masih utuh.
3. Urutan kontak, struktur, dan kekuatan dorongan pada penutupan.
4. Keputusan pada harga tersedia beserta risiko uang bila ada.
5. Alasan berhenti atau rencana pengelolaan posisi.

## 3. Ketentuan Simulasi Bersama

- Akun USD, kontrak **`100` troy ounce per lot**, minimum dan langkah **`0,01` lot**.
- Anggaran risiko per kasus **`23,50 USD`**.
- *Spread* **`0,25`**, *slippage* **`0,10`**, komisi **`0,00`** (total biaya **`0,35`** per troy ounce).
- Margin dan batas volume lain mencukupi; tidak ada posisi atau tiket lama.
- Sesi terbuka, data segar, pengaman harian aman, dan kalender simulasi **`SAFE`** kecuali tertulis berbeda.
- ATR sebelum setiap candle uji bernilai **`2,00`**.

## Praktik Mandiri · Kunci K, L, dan M Sebelum Membuka Pembahasan

**Rekaman K · Selasa `14.35` WITA.** H4 dan H1 *bullish*. *Range* `2.450,00–2.470,00` diketahui `13.30`. POI gabungan BUY `2.458,20–2.459,00` diketahui `14.00`, dan OB SELL lawan `2.465,00–2.466,00` masih layak. Kontak tercatat pada M5 `14.05–14.10`.

Dua *high* minor terakhir adalah `2.464,50` dan `2.459,70`. Sebelum *high* kedua terdapat *swing low* `2.458,90`. Sesudah *high* kedua, harga turun ke `2.458,60` dan M5 sebelum uji ditutup di *low* tersebut tanpa *close* menembus pemicu. *Low* sejak kontak tidak lebih rendah. Target utuh di atas hanya `2.464,50` tanpa level utama lanjutan.

<details>
<summary>Buka candle uji K setelah menggambar garis</summary>

| M5 berakhir 14.35 | Harga |
|---|---:|
| Open | 2.458,60 |
| High | 2.460,20 |
| Low | 2.458,60 |
| Close dan harga tersedia | 2.460,00 |

Tuliskan keputusan K beserta tiga pengukuran kekuatan dorongan.

</details>

**Rekaman L · Rabu `20.25` WITA.** H4 dan H1 *bearish*. *Range* `2.520,00–2.538,00`. POI SELL `2.531,00–2.531,70` aktif sejak `19.45` dan tersentuh pada `19.55–20.00`. Zona BUY lawan berada di `2.522,00–2.523,00`.

Dua *low* minor terakhir adalah `2.526,00` dan `2.530,40`. *Swing high* sebelum *low* kedua adalah `2.531,10`. Sesudah *low* kedua, harga mencapai `2.531,40` (sekaligus *high* tertinggi sejak kontak). *Close* sebelumnya `2.531,40`. Level utuh di bawah harga: SSL M5 `2.526,00`, level internal `2.524,00`, dan PDL utama `2.521,00`.

<details>
<summary>Buka candle uji L setelah mengurutkan tujuan</summary>

*Open* `2.531,40`, *high* `2.531,40`, *low* `2.529,80`, *close* dan harga tersedia **`2.530,00`**.

Tuliskan keputusan L. Apabila memilih entry, cantumkan juga volume tutup di TP1, sisa volume, perkiraan BE, dan syarat *trailing*.

</details>

**Rekaman M · Kamis `16.50` WITA.** H4 dan H1 *bullish*. *Range* `2.380,00–2.400,00` tersedia `16.30`. POI BUY `2.387,00–2.388,00` baru tersedia **`16.45`**. M5 `16.40–16.45` pernah mencapai `2.387,90` tanpa kontak lain hingga `16.45`. Target terdekat utuh `2.395,00`. LH `2.389,00` sudah dikenal dan menghasilkan LL sebelum uji. *Close* sebelumnya `2.388,10`. Kalender saat ini berstatus **`UNVERIFIED`**.

<details>
<summary>Buka candle uji M</summary>

M5 `16.45–16.50` membuka `2.388,10`, *high* `2.389,90`, *low* `2.387,80`, *close* dan harga tersedia **`2.389,70`**.

Tuliskan keputusan pada kondisi kalender sekarang dan pada skenario andaikan hanya kalender berubah menjadi `SAFE`.

</details>

<details>
<summary>Buka kunci K setelah tiga baris selesai</summary>

1. Pukul `14.35`, pemeriksaan umum lolos; arah **`BUY`**.
2. EQ `2.460,00` (harga tepat di tengah). POI BUY di *discount*, OB SELL sebagai reaksi. TP1 **`2.464,50`**, TP2 kosong.
3. Kontak mendahului *break*. LH `2.459,70` menghasilkan LL `2.458,60` (di bawah `2.458,90`). *Close* `2.460,00` menembus ke atas. *Body* `1,40` tepat `0,7 × ATR`, proporsi `87,5%`, sisa atas `12,5%`.
4. Buffer `0,60`, SL **`2.458,00`**. Risiko bersih `2,35`, hasil bersih `4,15` (`≈ 1,766R`). *Direct entry* `2.460,00` layak dengan volume **`0,10` lot** (risiko `23,50 USD`).
5. Tujuan tunggal menutup **100%** posisi di TP1 tanpa *runner*.

</details>

<details>
<summary>Buka kunci L</summary>

1. Pukul `20.25`, pemeriksaan umum lolos; arah **`SELL`**.
2. EQ `2.529,00` (harga di *premium*). POI SELL sesuai. TP1 **`2.526,00`**, TP2 utama **`2.521,00`** (level internal `2.524,00` bukan level utama).
3. Kontak sudah ada. HL `2.530,40` menghasilkan HH `2.531,40`. *Close* `2.530,00` menembus ke bawah. *Body* `1,40` dari rentang `1,60`, sisa bawah `0,20`. Ketiga ukuran lolos.
4. Buffer `0,60`, SL **`2.532,00`**. Hasil bersih `3,65 ÷ 2,35 ≈ 1,553R`. *Direct entry* `2.530,00` dengan **`0,10` lot** memenuhi syarat.
5. Di TP1 tutup **`0,05` lot**, sisakan **`0,05` lot**, geser SL ke BE **`2.529,65`**. Untuk *trailing*, tunggu LH baru terkonfirmasi sesudah *partial* dan *close* BOS di bawah *low* perantara.

</details>

<details>
<summary>Buka kunci M</summary>

1. Bias `BUY`, tetapi kalender `UNVERIFIED` memicu status utama **`NEWS_LOCK`**. Tidak ada entry.
2. EQ `2.390,00` (harga di *discount*). POI sesuai dan `2.395,00` menjadi kandidat tujuan.
3. *Wick* `16.40` mendahului pembentukan zona `16.45`, sehingga kontak pertama yang sah baru terjadi di dalam candle *break* itu sendiri.
4. Jika hanya kalender diubah menjadi `SAFE`, status tetap **`WAIT_MSS`** tanpa tiket terisi.
5. Alasan waktu dan alasan kalender wajib dicatat terpisah.

</details>

<details>
<summary>Nilai proses sebelum menilai hasil</summary>

Satu poin untuk setiap bagian yang dibuktikan (maksimum `5` per rekaman, sasaran minimal `4/5` **pada tiap rekaman** secara terpisah). Dua tiket valid tidak menutupi pelanggaran pengaman pada rekaman ketiga.

- Kesalahan *wick* mendahului pembentukan zona → tinjau [Bab 39](39-reaksi-di-poi.md) dan [Bab 43](43-konfirmasi-close-m5.md).
- Kesalahan lot atau melonggarkan SL → tinjau [Bab 51](51-position-sizing.md) dan [Bab 54](54-structural-trailing-stop.md).
- Pelanggaran pengaman kalender → tinjau [Bab 61](61-berita-dan-no-trade.md).

</details>

## Uji paham Bab 63

**1.** Informasi paling tepat yang wajib disimpan sebelum membuka akhir *replay* adalah...

- **A.** Hanya harga tertinggi.
- **B.** Keputusan, waktu, dan alasan berdasarkan data yang tersedia.
- **C.** Perkiraan laba yang diinginkan.

<details>
<summary>Periksa 1</summary>

**B.** Catatan terkunci memungkinkan audit tanpa bias masa depan.

</details>

**2.** Mengapa rekaman K tetap lolos tanpa syarat *sweep* tambahan?

- **A.** Setiap posisi BUY bebas syarat.
- **B.** Harga berada tepat di EQ.
- **C.** Syarat struktur, waktu, dan kekuatan dorongan sudah terpenuhi seluruhnya.

<details>
<summary>Periksa 2</summary>

**C.** *Sweep* memberikan informasi tambahan, bukan pengganti syarat utama.

</details>

**3.** Mengapa rekaman L menyisakan setengah posisi sesudah TP1?

- **A.** Karena tersedia tujuan utama lanjutan (TP2) yang valid.
- **B.** Karena semua SELL wajib dibagi.
- **C.** Karena *body* tepat di ambang batas.

<details>
<summary>Periksa 3</summary>

**A.** Rencana dua target sudah ditetapkan sebelum hasil diketahui.

</details>

**4.** Apa pengaruh mengubah label kalender rekaman M menjadi `SAFE`?

- **A.** Membuat *wick* lama menjadi lebih baru.
- **B.** Menghilangkan satu penghalang tanpa mengubah urutan waktu M5.
- **C.** Mengisi tiket secara otomatis.

<details>
<summary>Periksa 4</summary>

**B.** Bukti kontak sebelum candle *break* tetap belum tersedia.

</details>

**5.** Apabila suatu transaksi yang sudah sah kemudian berakhir rugi, perubahan apa yang dilakukan pada lembar ujian?

- **A.** Hasil simulasi ditambahkan pada kolom terpisah.
- **B.** Jam konfirmasi digeser.
- **C.** Seluruh poin kepatuhan proses dihapus.

<details>
<summary>Periksa 5</summary>

**A.** Hasil masa depan tidak pernah mengubah keabsahan data saat keputusan diambil.

</details>

Catat nilai teori terpisah dengan sasaran minimal empat dari lima.

## Membuka Hasil Rekaman di Level 9

Seluruh lembar K, L, dan M telah terkunci. Pada [Bab 64](64-probabilitas-dan-ketidakpastian.md), hasil akhir ketiga rekaman dibuka untuk melatih pemisahan antara **kualitas proses** dan **ketidakpastian hasil**.

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Rekaman adalah kartu input parsial dengan pivot mayor, pemicu dan daftar target terverifikasi. Gunakan [fungsi eksekusi](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js) dan [urutan pengaman](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js). Pertahankan satuan USD, batas 23,50 dan biaya per unit. Kunci semua jawaban sebelum membandingkan. Jangan membuka akhir Bab 64 dalam penilaian Level 8.

</details>
