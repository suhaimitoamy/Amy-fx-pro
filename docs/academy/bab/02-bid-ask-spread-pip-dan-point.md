# Bab 02 · Bid, Ask, Spread, Pip, dan Point

[Belajar](../ACADEMY_CURRICULUM.md) · Level 1 · Fondasi trading

## 1. Dua Harga pada Pasar: Bid dan Ask
Pada platform MetaTrader 5 (MT5), XAU/USD tidak pernah hanya memiliki satu harga, melainkan selalu menampilkan **dua harga sekaligus**:
- **Bid (Harga Jual):** Harga yang dipakai ketika trader **membuka posisi SELL** atau **menutup posisi BUY**. Secara default, garis grafik candlestick pada MT5 menggambar pergerakan harga **Bid**.
- **Ask (Harga Beli):** Harga yang dipakai ketika trader **membuka posisi BUY** atau **menutup posisi SELL**. Harga Ask selalu berada sedikit di atas harga Bid.

Analogi sederhananya seperti loket penukaran uang: loket selalu memasang harga beli yang lebih rendah (Bid) dan harga jual yang lebih tinggi (Ask).

## 2. Pengertian dan Cara Kerja Spread
**Spread** adalah selisih antara harga Ask dan harga Bid:

`Spread = Ask − Bid`

Spread merupakan **biaya transaksi awal** yang langsung dikenakan broker saat posisi dibuka. Inilah alasan mengapa sebuah posisi **BUY** maupun **SELL** hampir selalu langsung terlihat **minus** beberapa detik pertama setelah dibuka:
- Saat membuka **BUY di harga Ask 2.400,25** (sementara Bid 2.400,00), posisi langsung dinilai menggunakan harga Bid **2.400,00**. Jadi posisi langsung mulai di angka **−0,25**.
- Harga harus naik minimal melewati selisih spread (**0,25**) hanya untuk kembali ke titik impas (*breakeven*).

| Kondisi Pasar | Ukuran Spread XAU/USD | Penyebab |
| --- | --- | --- |
| Sesi London / New York normal | Relatif **sempit** | Volume transaksi dan likuiditas tinggi |
| Sesi Asia sepi / pergantian hari | Lebih **lebar** | Jumlah pembeli dan penjual lebih sedikit |
| Saat rilis berita besar (CPI, NFP, FOMC) | Bisa **melebar tajam** | Volatilitas tinggi membuat likuiditas menipis sesaat |

## 3. Membedakan Pip, Point, dan Desimal Harga
Pada kuotasi 2 digit desimal XAU/USD (contoh: **2.400,00**), satuan pergerakan harga dibaca sebagai berikut:

| Satuan | Besaran Perubahan Harga | Contoh Perubahan |
| --- | --- | --- |
| **1 Point** (0,01) | Digit desimal paling belakang | `2.400,00 → 2.400,01` |
| **1 Pip** (0,10) | 10 *point* | `2.400,00 → 2.400,10` |
| **1 Dolar ($1,00)** | 10 *pip* atau 100 *point* | `2.400,00 → 2.401,00` |

*Catatan:* Sebagian broker menampilkan 3 digit desimal (contoh: `2.400,005`). Di platform seperti itu, pastikan selalu memeriksa **selisih angka dolar sebenarnya** agar tidak salah menghitung jarak *Stop Loss*, *Take Profit*, dan *spread*.

## 4. Hubungan Spread dengan Target dan Stop Loss
Spread memengaruhi **kapan** order tersentuh pada grafik MT5 karena grafik hanya menampilkan garis **Bid**:
- **BUY** dibuka di **Ask** → pemicu BUY bisa tersentuh lebih awal walaupun garis candlestick (Bid) belum menyentuh garis harga.
- **Stop Loss / Take Profit posisi SELL** ditutup di **Ask** → SL SELL bisa terkena lebih cepat saat spread melebar, dan TP SELL membutuhkan harga turun sedikit lebih dalam sebesar ukuran spread.
- **Stop Loss / Take Profit posisi BUY** ditutup di **Bid** → mengikuti tepat garis candlestick Bid.

Semakin kecil target keuntungan (*scalping* jarak pendek), semakin besar porsi keuntungan yang termakan oleh spread. Contohnya, jika spread adalah **0,30** ($0,30) dan target hanya **1,00**, maka spread sudah mengambil **30%** dari jarak target tersebut.

## 5. Contoh Perhitungan XAU/USD
Misalkan kuotasi XAU/USD saat ini adalah:
- **Bid:** `2.410,00`
- **Ask:** `2.410,20`

Maka:
1. **Spread** = `2.410,20 − 2.410,00` = **0,20** (2 pip atau 20 point).
2. Jika membuka **BUY**, harga masuk adalah **2.410,20**. Jika harga Bid naik ke **2.411,20**, maka selisih keuntungan bersih = `2.411,20 − 2.410,20` = **+1,00** (10 pip / 100 point).
3. Jika membuka **SELL**, harga masuk adalah **2.410,00**. Untuk menutup posisi tersebut dengan untung **+1,00**, harga Ask harus turun ke **2.409,00**—yang berarti harga Bid di grafik harus turun sampai **2.408,80** (jika spread tetap 0,20).

## Sekarang kamu yang memegang simulator

Kali ini saya serahkan satu tiket SELL. Satu point pada simbol ini bernilai **0,001**. Kita tetap memakai 1 pip = 0,10.

| Waktu simulasi · WITA | Bid | Ask |
|---|---:|---:|
| 10.05 · Buka SELL | 2.432,600 | 2.432,850 |
| 10.09 · Tutup SELL | 2.431,700 | 2.432,000 |

Kerjakan dengan urutan ini. Tahan dulu keinginan untuk mengurangi dua angka yang terlihat paling jauh.

1. Ketuk harga saat kamu menjual, lalu harga saat kamu membeli kembali. Kalau sedang membaca di sini, tulis kedua angka itu.
2. Berapa spread pada pukul 10.09 dalam satuan harga, point dan pip?
3. Berapa selisih harga yang kamu dapat dari SELL ini? Sertakan tanda positif atau negatif, lalu nyatakan dalam pip.
4. Seorang teman melihat Bid turun 9 pip. Dia bilang posisi kamu juga mendapat 9 pip. Bagaimana kamu menjelaskan selisihnya?

<details>
<summary>Cocokkan tiketmu dengan tiket saya</summary>

**Dua harga transaksi.** Saya tandai Bid 2.432,600 saat membuka SELL, lalu Ask 2.432,000 saat menutupnya. Saya menerima harga yang lebih tinggi saat menjual daripada saat membeli kembali.

**Spread saat keluar.** Saya tetap di baris 10.09. Selisih 2.432,000 − 2.431,700 = 0,300. Dibagi 0,001 hasilnya **300 point**. Dibagi 0,10 hasilnya **3 pip**.

**Selisih SELL.** Sekarang saya memakai dua angka yang tadi saya tandai. Harga jual dikurangi harga beli kembali menghasilkan 2.432,600 − 2.432,000 = **+0,600 USD per troy ounce**, atau **+6 pip**.

**Jawaban untuk temanmu.** “Kamu benar, Bid turun 9 pip. Tapi untuk menutup SELL, saya harus membeli kembali di Ask. Saat saya keluar, Ask ada 3 pip di atas Bid. Jadi yang saya dapat 6 pip.”

Kalau kamu mendapat 6,5 pip, periksa spread yang kamu pakai. Saat masuk, spread memang 2,5 pip. Saat membeli kembali, saya harus memakai harga yang tersedia pukul 10.09.

</details>

### Ulangi dengan satu perubahan

Pertahankan harga masuk dan kedua angka Bid. Kali ini, pukul 10.09 Ask berada di **2.432,650**.

Tanpa mengulang seluruh hitungan, apakah SELL kamu masih mendapat selisih positif? Tunjuk satu angka lama yang perlu kamu bandingkan dengan Ask baru ini.

<details>
<summary>Buka hasil pengulangan</summary>

Bandingkan dengan harga jual awal **2.432,600**. Sekarang kamu harus membayar 2.432,650 untuk membeli kembali. Selisihnya **−0,050 USD per troy ounce**, atau **−0,5 pip**.

Bid masih turun 9 pip. Yang berubah hanya harga yang tersedia untuk menutup SELL. Kalau hasilmu masih +6 pip, coba lihat apakah kamu ikut mengganti angka di catatan pembelian kembali.

</details>

## Uji paham

Catat satu poin untuk setiap jawaban benar. Buka pembahasan setelah kamu memilih.

**1.** Bid 2.408,30 dan Ask 2.408,55. Kamu sudah punya posisi BUY. Harga mana yang tersedia untuk menutupnya sekarang di simulator?

- **A.** 2.408,55
- **B.** 2.408,30
- **C.** 2.408,05

<details>
<summary>Periksa jawaban 1</summary>

**B.** Untuk keluar dari BUY kamu menjual di Bid. Angka 2.408,05 muncul kalau kamu mengurangi spread sekali lagi dari harga jual yang sudah tersedia.

</details>

**2.** Kamu membuka SELL di 2.420,00. Sekarang Bid 2.419,85. Spread bisa berubah dan Ask belum terlihat. Apa yang bisa kamu pastikan?

- **A.** Posisi sudah mendapat 1,5 pip.
- **B.** Posisi tepat kembali ke harga masuk.
- **C.** Bid turun 1,5 pip. Selisih posisi belum bisa dipastikan.

<details>
<summary>Periksa jawaban 2</summary>

**C.** Kita tahu perubahan Bid. Untuk mengetahui selisih SELL, kita masih perlu membandingkan harga jual awal dengan Ask sekarang.

</details>

**3.** Pada simbol dengan 1 point = 0,001, layar menunjukkan spread 180 point. Berapa pip menurut patokan Academy?

- **A.** 1,8 pip
- **B.** 18 pip
- **C.** 0,18 pip

<details>
<summary>Periksa jawaban 3</summary>

**A.** Jarak harganya 180 × 0,001 = 0,180. Dalam pip, 0,180 ÷ 0,10 = 1,8.

</details>

**4.** Riwayat menunjukkan BUY terlaksana di 2.430,20 dan ditutup di 2.430,80. Spread saat masuk 0,20. Berapa selisih dari dua harga transaksi itu?

- **A.** +0,40
- **B.** +0,60
- **C.** +0,80

<details>
<summary>Periksa jawaban 4</summary>

**B.** Kurangi harga jual dengan harga beli. Selisih +0,60 sudah memperhitungkan sisi harga yang digunakan saat masuk dan keluar.

</details>

**5.** Kamu membuka SELL di 2.450,00. Sekarang Bid 2.449,90 dan Ask 2.450,05. Jika ditutup sekarang, berapa selisihnya?

- **A.** +1 pip
- **B.** −1,5 pip
- **C.** −0,5 pip

<details>
<summary>Periksa jawaban 5</summary>

**C.** Kamu menjual di 2.450,00 dan membeli kembali di 2.450,05. Selisihnya −0,05 atau −0,5 pip. Angka 1,5 pip adalah lebar spread sekarang.

</details>

Empat jawaban benar dari lima memenuhi ambang teori. Untuk memeriksa praktikmu, tutup pembahasan tiket SELL tadi. Coba tunjukkan bagaimana Bid bisa turun 9 pip dalam dua percobaan, sementara posisi yang sama bisa mendapat +6 pip pada percobaan pertama dan −0,5 pip pada percobaan kedua.

## Sebelum kita lanjut

Saya ambil kembali catatan BUY yang tadi kamu koreksi. Kita sudah sepakat jaraknya +5 pip. Sekarang saya buka satu kolom yang selama ini saya sembunyikan.

| Catatan simulator | HP kamu | HP saya |
|---|---:|---:|
| Buka BUY | 2.415,20 | 2.415,20 |
| Tutup BUY | 2.415,70 | 2.415,70 |
| Selisih | +5 pip | +5 pip |
| Volume | 0,01 lot | 0,10 lot |

Kedua akun menggunakan spesifikasi kontrak emas yang sama dan saldonya sama-sama dalam USD. Saya masih menutupi kolom hasil dalam uang.

**Kalau kita sama-sama mendapat 5 pip, apakah jumlah dolar yang masuk ke kedua akun juga sama?**

Di Bab 03 kita akan membuka kolom itu. Kita mulai dari arti angka 0,01 dan 0,10 di sebelah kata *lot*.

---

<details>
<summary>Catatan untuk peninjau dan perancang latihan</summary>

**Rancangan tampilan HP.** Pertahankan posisi kolom Bid dan Ask. Saat pembaca memilih harga masuk, simpan satu penanda pada baris itu. Pada langkah berikutnya, pindahkan hanya penanda harga keluar. Sediakan pilihan angka dalam daftar beserta waktu dan sisi harga. Untuk percobaan SELL, tampilkan Bid terlebih dahulu dan izinkan pembaca meminta Ask sebelum menjawab. Saat mengulang tiket 10.09, ubah hanya Ask penutupan dari 2.432,000 ke 2.432,650.

**Penilaian praktik.** Catat secara terpisah pemilihan harga masuk dan keluar, pengukuran spread pada satu waktu, konversi satuan, serta tanda dan besar selisih posisi. Minta pembaca menunjukkan dua harga yang dipakai saat mengulang. Jika jawaban 9 pip, sorot kedua Bid. Jika 6,5 pip, buka kembali spread pada kedua waktu. Jika arah sudah benar tetapi satuan keliru, ulangi perbandingan dua HP. Pisahkan hasil praktik dari lima soal teori.

**Batas simulasi.** Harga dalam USD per troy ounce. Kedua contoh spesifikasi point disediakan di soal. Gunakan harga transaksi yang sudah memuat sisi Bid dan Ask tanpa pengurangan spread kedua. Harga eksekusi riil bisa berbeda dari kuotasi yang terlihat. Latihan ini belum menghitung hasil dalam mata uang akun.

**Rujukan**

- [MetaTrader 5 Android · Membuka dan menutup posisi](https://www.metatrader5.com/en/mobile-trading/android/help/trade/open_positions)
- [MetaTrader 5 Android · Quotes dan properti simbol](https://www.metatrader5.com/en/mobile-trading/android/help/quotes)
- [MetaTrader 5 Android · Chart dan garis Ask](https://www.metatrader5.com/en/mobile-trading/android/help/chart)
- [MQL5 · Digits, point dan tick size](https://www.mql5.com/en/book/automation/symbols/symbols_point_tick)
- [Kamus Amy FX Pro · Patokan pip XAU/USD](../../../app/src/main/assets/apps/academy/data/ict-glossary.js)
- [Aturan Academy · Biaya transaksi](../ACADEMY_TRADING_RULES.md)

</details>
