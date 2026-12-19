# Bab 61 · Berita, Kesiapan Data dan No Trade

[Belajar](../ACADEMY_CURRICULUM.md) · Level 8 · Full trading model · Berita dan no trade

## 1. Tujuh Kondisi Diskualifikasi dan Empat Aturan Berita

Pada analisis pasar, keunggulan sistem (*edge*) berfungsi sebagai **penyaring transaksi buruk**, bukan sekadar pemberi sinyal masuk. Berdasarkan kerangka *Seven Disqualifiers*, transaksi wajib ditolak (**NO TRADE**) apabila **salah satu** dari tujuh kondisi berikut aktif:

1. Tidak ada bias *high time frame* (HTF) yang jelas.
2. Harga berada pada zona yang keliru (membeli di *premium* atau menjual di *discount*).
3. Tidak ada target likuiditas bersih atau rasio imbal hasil terhadap risiko buruk.
4. Model konfirmasi *entry* belum terpicu lengkap.
5. Mengejar harga (*chasing*) yang sudah meninggalkan area rencana.
6. Terdapat rilis berita berdampak tinggi (*high-impact news*) yang sedang berlangsung atau segera rilis.
7. Kondisi pengambilan keputusan dipengaruhi emosi (*revenge trading*, FOMO, kelelahan).

Prinsip dasarnya tegas: ***when in doubt, don't***. Apabila analisis mulai mencari pembenaran untuk meloloskan syarat yang meragukan, keputusan terbaik adalah mundur dari pasar.

Untuk menghadapi rilis berita besar (seperti CPI, FOMC, atau NFP pada XAU/USD), pahami bahwa **berita bukanlah tujuan akhir, melainkan kendaraan** yang menggerakkan harga menuju kolam likuiditas (*whipsaw* / *Darth Maul candle*). Terapkan empat aturan pengamanan berikut:

1. **Kenali kalender makroekonomi** dan ekspektasi pasar sebelum sesi dimulai.
2. **Dilarang membuka entry baru 30–60 menit sebelum rilis berita berdampak tinggi** karena likuiditas menipis dan *spread* melebar.
3. **Kelola posisi yang sudah terbuka** dengan salah satu dari tiga opsi: menahan (*ride it out* bila horizon HTF jauh), menutup lebih dulu (*flatten*), atau mengamankan sebagian (*partial close*).
4. **Biarkan candle berita menutup** sebelum membaca ulang struktur dan memperdagangkan fase setelahnya (*trading the aftermath*).

## 2. Menguji Status `REPLAY` dan `UNVERIFIED`

> Simulasi XAU/USD, Rabu `17.45` WITA. Seluruh label berita dan sesi bersifat simulasi. Lanjutan tiket [Bab 60](60-trading-plan-lengkap.md).

Dua layar menerima harga `2.417,00` dan candle identik. Sesi terbuka, data lengkap, batas harian aman. Pada layar kiri status kalender **`SAFE`**, sedangkan layar kanan berstatus **`UNVERIFIED`**.

<details>
<summary>Buka keputusan tanpa menggeser grafik</summary>

- **Layar kiri (`SAFE`):** pemeriksaan berlanjut. Harga langsung `2.417,00` masih gagal RR, sehingga status tiket tetap **`WAIT_RETRACEMENT`**. Label `SAFE` tidak mengubah `1,40` menjadi `1,50`.
- **Layar kanan (`UNVERIFIED`):** ketiadaan daftar berita di layar tidak membuktikan kondisi aman. Mapping menampilkan **`NEWS_LOCK`** dan melarang entry baru.

</details>

Pada mode **REPLAY**, grafik historis dapat dijalankan untuk latihan teknikal meski arsip berita tidak tersedia. Catatan jurnal yang jujur harus berbunyi: *“Uji teknikal dengan status REPLAY; riwayat berita pada jam tersebut tidak tersedia.”* Kekosongan data tidak boleh disamakan dengan bukti keamanan.

## 3. Empat Pemeriksaan Sebelum Memperbesar Grafik

Saat menjalankan sesi sendiri, empat gerbang pemeriksaan ini dijalankan sejak awal dan diperiksa ulang sebelum keputusan:

1. **Sesi:** hentikan rencana entry baru pada akhir pekan atau jeda *rollover* pergantian hari.
2. **Data:** periksa harga terkini, kelengkapan seri, dan umur candle M5 tertutup terakhir.
3. **Kalender:** bedakan status `SAFE` (terverifikasi aman), kunci berita aktif, dan `UNVERIFIED`.
4. **Batas harian:** periksa jurnal hari WITA aktif; penguncian tidak dihapus oleh kualitas setup.

## 4. Batas Umur Data 300 Detik pada M5

Misalkan M5 tertutup terakhir berakhir pukul `17.45`. Pada `17.49.59`, umur data adalah `299` detik (masih memenuhi syarat). Satu detik kemudian pada `17.50.00`, apabila candle M5 baru belum masuk, umur data menjadi tepat **`300` detik**. Mesin Mapping mensyaratkan umur **kurang dari `300` detik**, sehingga status berubah menjadi **`DATA_INVALID`** walaupun harga *tick* berjalan masih bergerak.

Setelah data baru masuk, peta wajib dihitung ulang karena harga atau status target bisa saja berubah selama masa tunggu.

## Praktik · Memilih Alasan Berhenti Pertama

Seluruh kartu memakai peta yang sama dengan riwayat M5 tersedia. Kondisi yang tidak disebutkan dianggap lolos. Tentukan status utama dan tindakan pada setiap kartu:

| Kartu | Kondisi |
|---|---|
| A | *Rollover*, kalender `UNVERIFIED` |
| B | Sesi terbuka, data terlambat, kalender terkunci |
| C | Data baik, risiko berita aktif, jurnal terkunci |
| D | Kalender aman, jurnal `LOCKED` |
| E | Semua lolos, harga `2.417,00` seperti tiket awal |

<details>
<summary>Cocokkan urutan yang ditampilkan Mapping</summary>

1. **A → `NO_SETUP`** karena sesi sedang jeda. Sesudah sesi dibuka kembali, kalender tetap harus diperiksa.
2. **B → `DATA_INVALID`**. Tunggu data lengkap dan segar, lalu periksa kembali kunci berita.
3. **C → `NEWS_LOCK`**. Setelah kunci berita selesai, pengaman harian tetap harus diperiksa.
4. **D → `DAILY_GUARD`**. Tidak ada entry baru selama penguncian harian aktif.
5. **E → `WAIT_RETRACEMENT`**. Harga langsung belum memenuhi syarat; acuan kembali tetap `2.416,35`.

Sasaran minimal empat dari lima kartu. Bila pada kartu C label kalender diubah menjadi `SAFE`, status utama otomatis bergeser ke `DAILY_GUARD` (kartu D).

</details>

## Uji paham Bab 61

**1.** Apa arti status kalender `UNVERIFIED`?

- **A.** Tidak ada berita.
- **B.** Berita pasti membuat harga turun.
- **C.** Kalender belum terverifikasi sehingga entry baru ditahan.

<details>
<summary>Periksa 1</summary>

**C.** Tahan keputusan entry baru tanpa menebak arah rilis berita.

</details>

**2.** Mode *replay* berjalan lancar tanpa arsip berita historis. Catatan yang tepat adalah...

- **A.** Uji teknikal dengan riwayat berita tidak tersedia.
- **B.** Kalender historis pasti aman.
- **C.** Berita sudah tercermin pada setiap *wick*.

<details>
<summary>Periksa 2</summary>

**A.** Kemampuan memutar grafik historis tidak menggantikan data kalender yang hilang.

</details>

**3.** Candle M5 tertutup terakhir berumur tepat `300` detik tanpa candle baru. Apa hasil uji umur data?

- **A.** Lolos hingga `301` detik.
- **B.** Gagal (`DATA_INVALID`).
- **C.** Lolos bila candle sebelumnya *bullish*.

<details>
<summary>Periksa 3</summary>

**B.** Batas segar model adalah kurang dari `300` detik.

</details>

**4.** Mengapa seluruh gerbang harus diperiksa ulang setelah satu penghalang hilang?

- **A.** Penghalang lain atau perubahan harga masih mungkin terjadi selama menunggu.
- **B.** Agar target dapat dipindahkan lebih jauh.
- **C.** Supaya tiket lama otomatis terisi.

<details>
<summary>Periksa 4</summary>

**A.** Status utama hanya menampilkan penghalang pertama yang sedang aktif.

</details>

**5.** Apakah status `DAILY_GUARD` membuktikan posisi terbuka di broker sudah tertutup?

- **A.** Ya, seluruh posisi.
- **B.** Ya, jika sedang laba.
- **C.** Tidak; posisi aktif tetap harus diperiksa pada platform broker.

<details>
<summary>Periksa 5</summary>

**C.** Pengaman harian hanya memblokir entry baru pada alur keputusan.

</details>

Catat nilai teori terpisah dari praktik kartu dengan sasaran minimal empat dari lima.

## Menyiapkan Peta Tanpa Bantuan Warna

Pada [Bab 62](62-mapping-chart-kosong.md), seluruh penanda otomatis pada grafik disembunyikan sementara jam, harga, dan status pengaman tetap tampil. Tujuannya adalah membangun peta lengkap secara mandiri langsung dari data harga mentah.

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Cocokkan urutan keputusan [analyzeLiquidityMap](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js) dengan [frameHealth](../../../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-policy.js). Kartu memiliki riwayat M5 sehingga cabang SCANNING tidak aktif. Gunakan label simulasi eksplisit. Jangan menilai arah berdasarkan dugaan reaksi berita.

</details>
