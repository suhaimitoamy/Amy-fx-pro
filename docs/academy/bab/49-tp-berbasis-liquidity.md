# Bab 49 · Take Profit Berbasis Liquidity

[Belajar](../ACADEMY_CURRICULUM.md) · Level 7 · Risiko dan pengelolaan posisi · TP berbasis liquidity

## 1. Hubungan Likuiditas Masuk dan Likuiditas Tujuan

Dalam mekanisme **Internal Range Liquidity (IRL)** dan **External Range Liquidity (ERL)**, lokasi masuk selalu menentukan tujuan keluar yang logis:

- Masuk pada *pullback* ke dalam *dealing range* (IRL) menargetkan batas luar rentang atau level likuiditas eksternal (ERL).
- Masuk setelah sapuan likuiditas eksternal (ERL) menargetkan area keseimbangan atau kolam likuiditas internal (IRL) di sisi berlawanan.

Aturan penyusunan target pada model Amy FX Pro dimulai dengan mengurutkan seluruh level likuiditas yang searah dari harga masuk, lalu mencoret setiap level yang sudah tersapu sebelumnya. **TP1** wajib memakai likuiditas valid terdekat. Level utama (*main*) berikutnya dapat dijadikan **TP2** apabila tersedia. Target tidak pernah digeser secara paksa ke luar struktur hanya demi memperbesar rasio risiko terhadap imbal hasil.

## 2. Daftar Harga untuk Posisi SELL

Sebagai ilustrasi cepat pada XAU/USD, misalkan harga masuk simulasi SELL berada di `2.450,00`. Di bawah harga terdapat *low* `2.448,00` yang sudah tersapu, *Sell-Side Liquidity (SSL)* utuh di `2.446,00`, serta *Previous Day Low (PDL)* utuh di `2.440,00`. Level `2.448,00` dicoret karena sudah terambil. Ruang pertama yang diuji adalah jarak `4,00` menuju `2.446,00`. Apabila jarak `4,00` tersebut gagal memenuhi syarat RR net, kegagalan itu wajib dicatat; mengukur langsung ke PDL akan menyembunyikan hambatan likuiditas pertama.

## 3. Memeriksa Ulang *High* yang Berada di Depan Tujuan

> Simulasi XAU/USD, WITA. Gunakan SL BUY `2.494,78` dari [Bab 48](48-atr-dan-buffer-sl.md). Waktu pengamatan berhenti pukul `15.35` pada harga penutupan M5 `2.498,20`.

Pada [Bab 44](44-direct-entry.md), daftar target yang diberikan untuk tiket P dimulai di `2.504,30`. Namun apabila lapisan *swing* dari rekaman M5 dibuka penuh, muncul pertanyaan apakah `2.504,30` masih berhak menempati kolom TP1 ketika terdapat *high* M5 utuh di `2.499,80` (garis A yang ditolak saat memilih pemicu MSS pada [Bab 41](41-swing-minor-untuk-mss.md)).

## 4. Satu Titik Dapat Gagal untuk MSS Tetapi Sah untuk Target

Pada pukul `15.10`, terbentuk *high* `2.499,80` yang diapit oleh *high* kiri `2.499,60` dan *high* kanan `2.497,20`. Puncak ini sudah terkonfirmasi. Untuk kebutuhan pemicu MSS, garis yang dipilih adalah LH lebih baru di `2.497,80`. Namun untuk kebutuhan target, periksa apakah ada *high* setelah `15.10` yang sudah menyentuh `2.499,80`:

| M5 sesudah puncak | High |
|---|---:|
| 15.15 | 2.497,20 |
| 15.20 | 2.497,80 |
| 15.25 | 2.496,90 |
| 15.30 | 2.498,50 |

<details>
<summary>Buka daftar di atas harga</summary>

Belum ada satu pun *high* yang menyentuhnya. Puncak `2.499,80` masih berada `1,60` di atas penutupan `2.498,20`. Di dalam rentang `2.490,00–2.510,00`, lokasi tersebut merupakan *internal range liquidity* (IRL) berupa *buy-side liquidity* (BSL).

Titik yang ditolak sebagai pemicu MSS tetap sah dimasukkan ke dalam daftar tujuan likuiditas. Setiap elemen grafik dinilai sesuai fungsi yang sedang dikerjakan.

</details>

## 5. Mengurutkan Kandidat Sebelum Melihat Rasio

Tambahkan lapisan level lain yang sudah diperiksa: *swing* M15 lama di `2.501,30` pernah dilalui harga; *swing* M15 `2.503,50` masih utuh; *Previous Day High (PDH)* `2.504,30` dan *Asia High* `2.506,00` juga masih utuh. Tabel berikut disajikan secara acak:

| Sumber | Harga | Keadaan |
|---|---:|---|
| Asia High | 2.506,00 | Utuh |
| Swing M15 | 2.501,30 | Terambil |
| PDH | 2.504,30 | Utuh |
| Swing M5 | 2.499,80 | Utuh |
| Swing M15 | 2.503,50 | Utuh |
| Swing low M5 | 2.495,40 | Di bawah |

Berjalanlah dari harga penutupan `2.498,20` ke arah BUY. Coret level yang berada di sisi yang salah atau sudah terambil, lalu urutkan dari paling dekat hingga paling jauh.

<details>
<summary>Buka urutan dari dekat ke jauh</summary>

Urutan level valid searah BUY: `2.499,80 → 2.503,50 → 2.504,30 → 2.506,00`.

Oleh karena itu **TP1 berada di `2.499,80`**. Likuiditas M5 yang masih utuh tetap mendahului level utama yang lebih jauh. Memilih PDH sebagai TP1 berarti melewati dua hambatan likuiditas yang sudah nyata di depan harga.

</details>

Pemilihan **TP2** tidak otomatis mengambil urutan kedua dalam daftar. Setelah TP1, model mencari level berikutnya yang berstatus **utama**. Dalam latihan ini, *swing* M15 `2.503,50` berperan sebagai level internal biasa, sedangkan PDH dan Asia High berstatus utama. Dengan demikian kandidat TP2 pertama adalah **`2.504,30`**. Penyusunan pasangan target belum berarti tiket otomatis layak masuk.

## 6. Mengapa Level yang Lebih Jauh Tidak Boleh Dipaksakan

Periksa rasio bersih menuju `2.499,80` dengan biaya model `0,35` dan SL `2.494,78`:

| Harga masuk yang diuji | RR net ke 2.499,80 |
|---|---:|
| Close `2.498,20` | 0,33 |
| Tengah body `2.497,20` | 0,81 |
| Retest `2.497,80` | 0,49 |

Ketiga kandidat berada di bawah ambang `1,5`, sementara *candle* kanan pembentuk FVG belum tersedia.

<details>
<summary>Bandingkan dengan tiket P</summary>

Pada data lengkap pukul `15.35`, konfirmasi M5 sah tetapi belum ada rencana masuk yang memenuhi rasio. Keputusan yang benar adalah **`CONFIRMED` tanpa entry**. Pada daftar P yang disederhanakan sebelumnya, tiket dapat lolos semata-mata karena daftar dimulai di `2.504,30`.

Menghapus penghalang `2.499,80` dari catatan lama hanya karena kelak berhasil ditembus merupakan bias hasil belakang (*hindsight bias*). Jika level tersebut terambil pada waktu mendatang, pemeriksaan harus dibuat ulang sesuai data dan jam yang baru.

</details>

## 7. Penggabungan Satu Harga dengan Dua Nama dan Bukti Sapuan

Apabila *swing* M5 dan PDH sama-sama menunjuk angka `2.504,30`, keduanya berada di satu titik harga yang sama. Dalam daftar Mapping, harga yang identik setelah pembulatan digabung menjadi satu level dengan mempertahankan penanda *utama* bila tersedia. Dengan demikian, tidak boleh dibuat TP1 dan TP2 terpisah dari satu angka harga yang sama.

Untuk status pengambilan level likuiditas, sentuhan ujung *wick* sudah memadai. Apabila *high* berikutnya menyamai *high* acuan, BSL tersebut sudah terambil tanpa perlu menunggu penutupan *body*. Aturan simetris berlaku pada sisi *low* untuk SSL.

## Praktik · Menyusun Target ke Arah SELL

Simulasi terpisah pukul `20.35` pada harga `2.530,00` dengan konfirmasi SELL yang sah. Seluruh level yang diketahui tercantum di bawah:

| Level | Harga | Keterangan |
|---|---:|---|
| PDL | 2.521,00 | Utama, utuh |
| SSL M5 | 2.527,00 | Utuh |
| Asia Low | 2.529,00 | Sudah disamai *low* baru |
| SSL M15 | 2.525,50 | Internal, utuh |
| BSL M5 | 2.531,00 | Utuh |

Tuliskan dua level yang dicoret beserta alasannya, urutan yang masih berlaku, TP1, calon TP2, serta perubahan yang terjadi apabila PDL ternyata sudah terambil lebih dahulu sebelum *low* internal terbentuk.

<details>
<summary>Cocokkan lima bukti</summary>

1. BSL M5 berada di atas harga sehingga salah sisi untuk SELL; Asia Low sudah disamai sehingga berstatus terambil.
2. Urutan valid dari terdekat ke terjauh: `2.527,00 → 2.525,50 → 2.521,00`.
3. TP1 ditetapkan pada **`2.527,00`**.
4. PDL merupakan level utama berikutnya sehingga calon TP2 berada di **`2.521,00`**.
5. Apabila PDL sudah terambil sebelumnya, hanya dua level internal yang tersisa; pertahankan TP1 di `2.527,00` dan kosongkan TP2.

Sasaran latihan minimal empat dari lima bukti. Bila `2.525,50` sempat tertulis sebagai TP2, periksa kembali kolom status *utama*.

</details>

## Uji paham Bab 49

**1.** *Swing* terdekat masih valid tetapi membuat RR net kurang dari syarat. Apa langkah pertama yang tepat?

- **A.** Menghapus *swing* tersebut.
- **B.** Mengganti namanya menjadi TP2.
- **C.** Memeriksa kelayakan harga entry lain yang diizinkan dengan TP1 tetap.

<details>
<summary>Periksa 1</summary>

**C.** Bila tidak ada harga masuk yang memenuhi syarat, simpan keputusan tanpa entry.

</details>

**2.** *High* berikutnya persis menyamai *high* acuan. Bagaimana status likuiditas atas tersebut?

- **A.** Sudah terambil.
- **B.** Masih utuh sampai *body* menembus.
- **C.** Berubah menjadi SL.

<details>
<summary>Periksa 2</summary>

**A.** Sentuhan ekstrem sudah cukup untuk menandai level likuiditas sebagai terambil.

</details>

**3.** Sesudah TP1, tersisa satu level internal biasa dan satu level utama yang lebih jauh. Manakah kandidat TP2?

- **A.** Selalu level internal.
- **B.** Level utama berikutnya yang valid.
- **C.** Keduanya digabung ke titik tengah.

<details>
<summary>Periksa 3</summary>

**B.** Pemilihan TP2 mensyaratkan status level *utama*.

</details>

**4.** Dua nama sumber menunjuk satu harga identik. Berapa target berbeda yang tersedia?

- **A.** Dua.
- **B.** Nol.
- **C.** Satu.

<details>
<summary>Periksa 4</summary>

**C.** Dua label pada satu harga yang sama digabung menjadi satu titik target.

</details>

**5.** Tidak ada target utama lanjutan setelah TP1. Apa yang ditulis pada kolom TP2?

- **A.** Kosong.
- **B.** Dua kali jarak TP1.
- **C.** Harga acak setelah TP1.

<details>
<summary>Periksa 5</summary>

**A.** TP2 bersifat opsional dan hanya diisi bila ada level utama valid yang tersedia.

</details>

Catat nilai teori terpisah dari praktik penyusunan target SELL dengan sasaran minimal empat dari lima.

## Melanjutkan ke Perhitungan Rasio Bersih

Pada [Bab 50](50-rr-setelah-biaya.md), pengujian memakai tiket sederhana BUY `2.400,00`, SL `2.398,00`, likuiditas pertama `2.404,00`, dan level utama berikutnya `2.407,50`. Secara jarak kasar, potensi terlihat dua kali risiko. Setelah biaya `0,35` dimasukkan ke kedua kemungkinan akhir, apakah rasio bersihnya masih dua kali risiko?

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Periksa [poolsFor](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) dan [planEntry](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js). Gabungkan input swing M5 dari rangkaian utama dengan kartu level lain yang diberikan. Bedakan data uji P dari daftar lengkap latihan ini. Gunakan properti main dari mesin untuk TP2. Uji harga sama, level terambil dan daftar tanpa level utama tersisa. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
