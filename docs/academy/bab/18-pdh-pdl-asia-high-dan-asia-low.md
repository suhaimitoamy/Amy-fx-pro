# Bab 18 · PDH, PDL, Asia High, dan Asia Low

[Belajar](../ACADEMY_CURRICULUM.md) · Level 3 · Liquidity · PDH, PDL, Asia High dan Asia Low

## 1. Likuiditas Berbasis Periode Waktu
Berbeda dari *swing high* dan *swing low* yang memerlukan konfirmasi tiga candle (tetangga kiri dan kanan), **likuiditas berbasis waktu** ditentukan oleh rentang jam tertentu. Begitu sebuah periode selesai, harga tertinggi dan terendahnya langsung terkunci sebagai acuan pasar—bahkan apabila titik ekstrem tersebut terjadi pada candle terakhir periode tanpa memiliki tetangga kanan yang lebih rendah atau lebih tinggi.

Pada instrumen XAU/USD, empat level waktu utama yang rutin dipetakan adalah:
- **PDH (*Previous Day High*):** Harga tertinggi hari perdagangan sebelumnya yang sudah selesai.
- **PDL (*Previous Day Low*):** Harga terendah hari perdagangan sebelumnya yang sudah selesai.
- **Asia High:** Harga tertinggi selama jendela sesi Asia yang sudah selesai.
- **Asia Low:** Harga terendah selama jendela sesi Asia yang sudah selesai.

## 2. Pengukuran Jendela Sesi Asia dan Pengaruh *Daylight Saving Time* (DST)
Perhitungan batas sesi Asia pada model lokal Amy FX Pro mengikuti interval waktu **`20.00` sampai `00.00` waktu New York**. Karena Indonesia (WITA, UTC+8) tidak menerapkan perubahan jam musim panas/dingin (*Daylight Saving Time*), padanan jam Asia dalam WITA bergeser satu jam mengikuti musim di New York:

| Contoh Tanggal (WITA) | Musim New York | Jendela Perhitungan Asia (WITA) | Label Asia Killzone di Layar |
|---|---|---|---|
| **15 Juli 2026** | Musim Panas (EDT, UTC-4) | **08.00–12.00 WITA** | 09.00–12.00 WITA |
| **16 Desember 2026** | Musim Dingin (EST, UTC-5) | **09.00–13.00 WITA** | 09.00–13.00 WITA |

Pada bulan Juli, label di layar selama pukul `08.00–09.00` WITA masih menampilkan *Transisi Pra-Asia*, tetapi perhitungan ekstrem Asia **sudah dimulai sejak pukul `08.00` WITA**. Memulai penandaan pada pukul `09.00` WITA karena menunggu label layar berubah akan menghilangkan empat candle M15 pertama beserta potensi ekstrem sesi yang sebenarnya.

Sebaliknya, candle berlabel waktu mulai **`08.45`** pada contoh Desember (`08.45–09.00` WITA) sudah **selesai** tepat ketika periode Asia Desember dimulai pukul `09.00`, sehingga tidak boleh dimasukkan ke dalam perhitungan ekstrem sesi tersebut.

## 3. Membedakan Status Sementara, Penguncian, dan Status Pasca-Sesi
Kesalahan paling sering dalam pemetaan sesi Asia terjadi akibat tidak memisahkan batas periode yang masih berkembang dari garis yang sudah terkunci. Perhatikan urutan tiga waktu pada contoh M15 XAU/USD Rabu, 16 Desember 2026 (`09.00–13.00` WITA):

| Waktu Pengamatan | Kejadian Candle M15 | Status Asia High | Status Asia Low | Keterangan Peta |
|---|---|---|---|---|
| **12.45 WITA** | Data selesai s.d. `12.45`; *high* `2.512,40`, *low* `2.495,60` | `2.512,40` (**sementara**) | `2.495,60` (**sementara**) | Tersisa 1 candle M15 (`12.45–13.00`); **belum terkunci** |
| **13.00 WITA** | Candle `12.45–13.00` selesai (*high* `2.514,50`, *low* `2.501,20`) | **`2.514,50` (terkunci)** | **`2.495,60` (terkunci)** | Periode lengkap; lebar sesi akhir `18,90` (sebelumnya `16,80`) |
| **13.15 WITA** | Candle `13.00–13.15` (*high* `2.516,00`, *close* `2.515,00`) | Tetap `2.514,50` (**terambil**) | Tetap `2.495,60` (**tersedia**) | Terjadi di luar sesi; mengubah **status**, bukan nilai batas |

Perbandingan dua pergerakan harga tersebut memperjelas batas waktu:
- Pukul `12.45` hingga `13.00`: harga tertinggi baru mengubah **nilai batas periode**.
- Pukul `13.00` hingga `13.15`: harga tertinggi baru mengubah **status ketersediaan garis yang sudah selesai**. Walaupun candle `12.45` gagal menjadi *swing high* minor (karena candle `13.00` lebih tinggi), nilai `2.514,50` tetap sah sebagai Asia High.

## 4. Aturan Penentuan PDH dan PDL Berbasis Penutupan New York
**Previous Day High (PDH)** dan **Previous Day Low (PDL)** diambil dari baris candle harian (D1) **terakhir yang sudah selesai**, mengikuti pergantian hari perdagangan pukul **`17.00` waktu New York**:
- Pada contoh musim dingin (16 Desember 2026): pergantian hari terjadi pukul **`06.00` WITA**.
- Pada contoh musim panas (15 Juli 2026): pergantian hari terjadi pukul **`05.00` WITA**.

Pengambilan titik tertinggi dan terendah sejak pukul `00.00` WITA bukan PDH/PDL yang sah menurut acuan sesi global XAU/USD, melainkan interval waktu yang berbeda. Baris harian yang masih berjalan pada hari perdagangan saat ini tidak boleh digabungkan untuk mengubah nilai PDH atau PDL. Jika pada suatu tanggal tidak tersedia baris harian baru yang selesai, pemetaan menggunakan hari perdagangan selesai terakhir yang lengkap dan mencatat kekosongan data apabila ada.

## 5. Menggabungkan Keempat Garis Waktu dalam Satu Peta
Pada simulasi 16 Desember 2026 pukul `13.15` WITA (harga terakhir **`2.515,00`**), seluruh level waktu diurutkan dari harga tertinggi ke terendah beserta statusnya:

| Harga | Asal Level | Status Kandidat pada `13.15` |
|---:|---|---|
| 2.520,00 | PDH (baris D1 selesai) | **Tersedia** |
| **2.515,00** | **Harga terakhir** | — |
| 2.514,50 | Asia High (`09.00–13.00`) | **Terambil** oleh candle `13.00` (disimpan sebagai riwayat) |
| 2.495,60 | Asia Low (`09.00–13.00`) | **Tersedia** |
| 2.480,00 | PDL (baris D1 selesai) | **Tersedia** |

Angka `2.516,80` yang muncul pada pukul `08.45` (sebelum sesi Asia dimulai) tidak dihitung sebagai bukti penyapuan Asia High pasca-sesi. Meskipun posisi Asia High (`2.514,50`) saat ini berada di bawah harga terakhir, penamaannya tetap dipertahankan agar asal level tetap jelas ketika harga berpindah sisi.

Dalam siklus harian **Power of Three (AMD)** pada XAU/USD, rentang Asia (*Asian Range*) sering berperan sebagai fase konsolidasi atau akumulasi awal sebelum sesi London maupun New York menyapu Asia High atau Asia Low sebagai manipulasi dan melanjutkan distribusi menuju PDH atau PDL.

## Praktik mandiri · Rekaman Juli

Rabu, 15 Juli 2026. Kamu menghentikan simulasi pada **11.45 WITA**. Baris harian terakhir yang sudah selesai memberi high 2.462,00 dan low 2.432,00. Selama hari trading baru, keduanya belum tercapai. Data M15 lengkap, saya kelompokkan supaya mudah dibaca.

| Waktu WITA | High | Low |
|---|---:|---:|
| 07.45–08.00 | 2.461,00 | 2.435,00 |
| 08.00–09.00 | 2.458,00 | 2.441,00 |
| 09.00–10.00 | 2.455,50 | 2.439,50 |
| 10.00–11.00 | 2.456,50 | 2.440,50 |
| 11.00–11.45 | 2.455,00 | 2.440,00 |

Tarik PDH dan PDL. Beri dua garis sementara pada Asia. Catat sisa waktunya dan tunjukkan angka yang akan hilang jika kamu hanya mengandalkan label Asia Killzone.

<details>
<summary>Buka M15 terakhir sesi setelah menulis</summary>

| Mulai | High | Low | Close |
|---|---:|---:|---:|
| 11.45 | 2.452,00 | 2.438,00 | 2.442,00 |

Kunci dua batas sesi pada 12.00.

</details>

<details>
<summary>Buka M15 pertama sesudah sesi</summary>

Candle 12.00–12.15 memiliki high 2.448,00, low 2.436,50 dan close 2.437,00. Perbarui status keempat garis. Jangan memindahkan batas yang sudah dikunci.

</details>

<details>
<summary>Bandingkan lima bagian peta</summary>

1. PDH 2.462,00 dan PDL 2.432,00. Kedua harga berasal dari baris harian selesai.
2. Asia dihitung mulai 08.00 sampai 12.00. Pada 11.45 tersisa satu M15. Baris 07.45 dikeluarkan.
3. Batas sementara 2.458,00 dan 2.439,50. Kalau kamu mulai pukul 09.00, high 2.458,00 akan hilang.
4. Pada 12.00, Asia High tetap 2.458,00. Asia Low bergeser ke 2.438,00. Lebar akhirnya 20,00.
5. Pada 12.15, Asia Low telah dilewati dan harga ditutup 1,00 di bawahnya. Sisakan PDH, Asia High dan PDL sebagai kandidat dari empat garis itu. Low 2.436,50 tidak mengganti Asia Low.

Kalau kamu memilih 2.435,00 sebagai Asia Low, cek kapan harga itu muncul. Kalau kamu memilih 2.436,50, lakukan pemeriksaan yang sama dari ujung kanan jendela.

</details>

## Uji paham

**1.** Di contoh Desember, candle M15 berlabel 13.00 berada di mana terhadap periode Asia?

- **A.** Di dalam karena berakhir pada 13.00.
- **B.** Di luar karena baru dimulai pada 13.00.
- **C.** Tergantung warna body.

<details>
<summary>Periksa 1</summary>

**B.** Candle terakhir di dalam sesi mulai 12.45 dan berakhir 13.00.

</details>

**2.** Candle terakhir sesi mencetak high tertinggi sesi. Candle berikutnya lebih tinggi. Apa yang terjadi pada high sesi yang sudah selesai?

- **A.** Tetap menjadi batas sesi walaupun gagal menjadi swing high minor.
- **B.** Otomatis pindah mengikuti candle berikutnya.
- **C.** Baru sah setelah muncul tiga puncak minor.

<details>
<summary>Periksa 2</summary>

**A.** Ekstrem periode ditentukan oleh seluruh data di dalam jendelanya.

</details>

**3.** Pada contoh Juli pukul 08.30, layar masih menunjukkan Transisi Pra-Asia. Apakah M15 itu masuk perhitungan batas Asia?

- **A.** Tidak, selalu mulai 09.00 WITA.
- **B.** Hanya jika high lebih tinggi dari PDH.
- **C.** Ya, jendela perhitungan Juli sudah dimulai 08.00.

<details>
<summary>Periksa 3</summary>

**C.** Kita membedakan klasifikasi label layar dari waktu pengumpulan ekstrem.

</details>

**4.** Tersedia satu baris harian yang sudah selesai dan satu lagi masih berjalan. Mana yang dipakai untuk PDH dan PDL pada contoh ini?

- **A.** Ambil high terbesar dan low terkecil dari keduanya.
- **B.** Gunakan baris harian terakhir yang sudah selesai.
- **C.** Gunakan hanya baris yang masih bergerak.

<details>
<summary>Periksa 4</summary>

**B.** Hari yang sedang berjalan belum menyelesaikan periodenya.

</details>

**5.** Setelah sesi selesai, harga turun jauh melewati Asia Low dan ditutup di bawahnya. Apa yang diperbarui pada peta latihan?

- **A.** Status ketersediaan Asia Low.
- **B.** Waktu awal sesi.
- **C.** Nilai PDL mengikuti low terbaru.

<details>
<summary>Periksa 5</summary>

**A.** Nilai historis batas sesi tetap, status tujuan berubah.

</details>

Nilai teori dan lima bagian peta secara terpisah. Target empat benar di masing-masing bagian. Kalau kamu keliru satu jam, kembalikan tanggal dan jam lebih dahulu sebelum menghitung ulang harga.

## Bawa dua garis ke gambar berikutnya

Kembali ke peta Desember pukul 13.15. Saya berikan sepasang batas acuan M15 yang sudah diketahui, **2.490,00 dan 2.518,00**. Untuk sementara terima saja kedua batas ini.

Asia Low 2.495,60 dan PDL 2.480,00 sama-sama berada di bawah harga terakhir. Kalau saya meminta kamu menandai hanya yang berada **di dalam** dua batas tadi, mana yang kamu pertahankan?

Di Bab 19 kita akan melihat mengapa kata “di bawah harga” belum cukup untuk menjawab pertanyaan tentang letak di dalam rentang.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Gunakan [pembaca input tertutup](../../../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-inputs.js), [perhitungan periode dan keyLevels](../../../app/src/main/assets/apps/mapping/js/ict-workspace/nextgen-indicators.js), [label sesi](../../../app/src/main/assets/apps/mapping/js/ict-workspace/adaptive-playbook-engine.js) dan [poolsFor](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js). Rujuk [aturan Academy](../ACADEMY_TRADING_RULES.md).

Contoh memakai baris harian tertutup dan perhitungan lokal Asia, tanpa penggantian oleh data Asia terkunci dari server. Bila konteks harian tidak tersedia, mesin dapat memakai kelompok hari trading sebelumnya dari data lokal. Periksa cakupan sejarah sebelum menyajikan kelompok itu sebagai satu periode penuh. Jangan membaca waktu mulai M15 terakhir dalam kelompok sebagai jam tutup sesi.

Periksa status level waktu lewat flag consumed M15 dan pembaruan M5 setelah penutupan M15 terakhir. Jangan menyamakan semua aturan sentuhan swing dengan penanda sweep level waktu. Contoh di sini memakai close jelas di luar batas. Istilah sementara dan selesai pada gambar mengajarkan kelengkapan periode. Nilai sementara Asia bisa sudah tampil saat sesi masih berlangsung.

Tampilkan baris menurut waktu pengamatan. Tahan data 12.00–12.15 pada latihan Juli sampai jawaban 12.00 disimpan. Pisahkan kesalahan memilih periode, kehilangan data, memilih ekstrem dan memperbarui status. Belum ada tugas entry.

</details>
