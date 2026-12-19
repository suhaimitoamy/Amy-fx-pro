# Bab 30 · Fair Value Gap (FVG)

[Belajar](../ACADEMY_CURRICULUM.md) · Level 5 · Point of Interest · Fair Value Gap

## 1. Pengertian *Fair Value Gap* (FVG) dan Logika Inefisiensi Harga
**Fair Value Gap (FVG)** adalah pola **tiga candle berurutan** yang menandai adanya ketidakseimbangan (*imbalance*) atau pergerakan satu arah yang sangat cepat pada grafik XAU/USD. Sebelum menilai sebuah *Point of Interest* (**POI**) sebagai area pantauan, batas pembentuknya harus dapat dibuktikan dari tiga candle yang sudah selesai.

FVG dibagi menjadi dua jenis:
- **FVG *Bearish* (Sisi SELL):** candle tengah (candle 2) bergerak turun tajam (*displacement*). Area celah diukur dari ***high* candle 3 hingga *low* candle 1** (`high C3 < low C1`).
- **FVG *Bullish* (Sisi BUY):** candle tengah (candle 2) bergerak naik tajam (*displacement*). Area celah diukur dari ***high* candle 1 hingga *low* candle 3** (`high C1 < low C3`).

Warna badan candle 1 dan candle 3 tidak menjadi syarat; yang wajib searah dengan jenis FVG adalah **candle 2 (candle tengah)**. Istilah *gap* di sini menunjukkan ruang harga yang tidak saling ditutupi oleh **dua candle terluar**, bukan berarti tidak terjadi transaksi di dalam badan candle tengah. Pasar cenderung bersifat efisien dan sering kembali (*retrace*) untuk menyeimbangkan inefisiensi tersebut sebelum melanjutkan arah utama.

## 2. Pembentukan Kartu A (FVG *Bearish* M15)
Perhatikan tiga candle M15 XAU/USD yang selesai pada pukul **`14.45` WITA** (rentang acuan `2.470,00–2.490,00`, pita OTE turun `2.480,89–2.483,58`):

| Candle M15 | Open | High | Low | Close |
|---|---:|---:|---:|---:|
| **1 (`14.00`)** | `2.484,00` | `2.485,00` | **`2.482,40`** | `2.483,00` |
| **2 (`14.15`)** | `2.483,00` | `2.483,50` | `2.477,50` | `2.478,00` |
| **3 (`14.30`)** | `2.478,00` | **`2.481,20`** | `2.476,00` | `2.477,00` |

Analisis pembentukannya:
- Candle tengah (`14.15`) turun sebesar **`5,00`** (`2.483,00 → 2.478,00`).
- *Low* candle 1 (`2.482,40`) berada di atas *high* candle 3 (`2.481,20`).
- Terbentuk **FVG *bearish* (SELL)** pada **`2.481,20–2.482,40`** dengan lebar **`1,20`**.
- Waktu asal pola dapat ditelusuri ke `14.00`, tetapi **waktu terbentuknya area** yang sah adalah **`14.45`** (saat candle 3 selesai ditutup).

## 3. Larangan Mengunci FVG Sebelum Candle Ketiga Ditutup
Pada pukul `14.40` WITA (masih tersisa 5 menit sebelum candle `14.30` selesai), *high* sementara candle 3 mungkin baru mencapai `2.480,80` sehingga celah tampak selebar `1,60`. Selama candle 3 belum tutup, terdapat tiga kemungkinan hasil akhir pada `14.45`:

| *High* Akhir Candle 3 | Hasil pada `14.45` |
|---:|---|
| `2.481,20` | Tersisa **FVG valid** selebar **`1,20`** |
| `2.482,40` | Ujung bertemu, **lebar nol** (tidak ada FVG) |
| `2.482,70` | Sumbu bertumpuk **`0,30`** (bukan FVG) |

Pergerakan harga menyentuh `2.481,20` saat candle 3 masih berjalan ikut menentukan batas akhir celah, sehingga **tidak boleh dicatat** sebagai kunjungan kembali (*retest*) ke FVG yang sudah selesai.

## 4. Uji Sumbu Penuh (Kartu B: Jarak Badan vs Tumpang Tindih Sumbu)
Kesalahan umum adalah menggambar FVG hanya dari jarak *open* dan *close*. Pada rekaman XAU/USD pukul `11.00–11.45`:
- Badan candle 1 berakhir di `2.486,00` dan badan candle 3 dimulai di `2.485,00` (tampak seperti ruang `1,00`).
- Namun ketika sumbu penuh dibuka: ***low* candle 1 adalah `2.485,30`** dan ***high* candle 3 adalah `2.485,60`**.

Kedua sumbu saling bertumpuk sebesar **`0,30`** (`2.485,30–2.485,60`). Karena sumbu ikut dihitung dalam definisi FVG, Kartu B **gugur sebagai FVG**—meskipun posisinya kebetulan berada tepat di dalam pita OTE.

## 5. Contoh FVG *Bullish* dan Syarat Kesinambungan Data
Pada potongan M15 naik pukul `09.00–09.45`:

| Candle M15 | Open | High | Low | Close |
|---|---:|---:|---:|---:|
| **1 (`09.00`)** | `2.411,80` | **`2.413,20`** | `2.411,00` | `2.412,60` |
| **2 (`09.15`)** | `2.412,60` | `2.417,90` | `2.412,30` | `2.417,40` |
| **3 (`09.30`)** | `2.417,40` | `2.418,10` | **`2.414,70`** | `2.415,10` |

Walaupun candle 3 berwarna merah (*close* `2.415,10` < *open* `2.417,40`), candle tengah naik kuat (`+4,80`) dan *low* candle 3 (`2.414,70`) masih di atas *high* candle 1 (`2.413,20`). Maka pada `09.45` terbentuk **FVG *bullish* (BUY)** di **`2.413,20–2.414,70`** (lebar **`1,50`**).

Selain itu, ketiga candle **wajib berurutan tanpa celah waktu hilang**. Jika data hanya menampilkan candle `10.00`, `10.15`, dan `10.45` (slot `10.30` hilang), penilaian FVG harus ditahan sampai data `10.30` tersedia lengkap.

## 6. Konteks Probabilitas Tinggi dan Opsi *Stop Loss* FVG (Ep 06)
Tidak setiap FVG akan terisi dan dihormati. Menurut kerangka kerja *smart money*, FVG berprobabilitas tinggi muncul ketika selaras dengan **konteks Fase 1**:
- **FVG *Bullish* kuat:** berada di zona *discount*, muncul setelah penyapuan *Sell-Side Liquidity* (SSL), memiliki *displacement* candle tengah yang besar, dan searah dengan bias *timeframe* tinggi (HTF).
- **FVG *Bearish* kuat:** berada di zona *premium*, muncul setelah penyapuan *Buy-Side Liquidity* (BSL), memiliki *displacement* besar, dan searah dengan bias HTF turun.

Dalam praktik eksekusi *entry* pada FVG, terdapat dua penempatan *stop loss* yang umum:
1. **Ketat:** tepat di luar tepi FVG (memberikan rasio *Risk-to-Reward* lebih tinggi, namun lebih rapat terhadap sumbu).
2. **Lebih lebar:** di luar ekstrem candle 1 (memberikan ruang napas lebih aman terhadap volatilitas XAU/USD, dengan ukuran lot disesuaikan agar risiko uang tetap sama).

## Praktik mandiri · Geser jendela tiga candle

Buka lima M15 yang sudah selesai. Harga terakhir diketahui pada 16.15. Gunakan tiga kelompok yang saling berbagi candle. Jika ada pola, catat kapan ia **terbentuk**. Kita akan memeriksa riwayat kunjungan secara mendalam di Bab 32.

| Huruf | Mulai | Open | High | Low | Close |
|---|---|---:|---:|---:|---:|
| J | 15.00 | 2.453 | 2.454 | 2.451 | 2.452 |
| K | 15.15 | 2.452 | 2.458 | 2.451 | 2.457 |
| L | 15.30 | 2.457 | 2.459 | 2.455 | 2.456 |
| M | 15.45 | 2.456 | 2.457 | 2.450 | 2.451 |
| N | 16.00 | 2.451 | 2.453 | 2.449 | 2.452 |

Tutup M dan N. Gambar kelompok J–K–L. Geser ke K–L–M, lalu L–M–N. Di kelompok mana tidak ada celah? Di kelompok mana kamu perlu menukar jenis ekstrem yang dipakai? Terakhir, coba tunjuk candle sesudah pola pertama yang sudah mencapai seluruh lebarnya.

<details>
<summary>Periksa lima bagian latihan</summary>

1. J–K–L mempunyai candle tengah naik. High J 2.454 dan low L 2.455 memberi FVG BUY selebar 1,00.
2. Bukti pertama lengkap saat L selesai **15.45**.
3. K–L–M mempunyai candle tengah turun, tetapi high M 2.457 tidak lebih rendah daripada low K 2.451. Tidak ada FVG SELL.
4. L–M–N mempunyai candle tengah turun. High N 2.453 di bawah low L 2.455. FVG SELL **2.453–2.455**, lebar 2,00, terbentuk **16.15**.
5. Low M 2.450 sudah melewati tepi bawah celah pertama. Pola pertama memang pernah terbentuk pada 15.45. Pada gambar akhir jangan memperlakukannya sebagai area yang masih menunggu kunjungan pertama.

Kalau kamu hanya menemukan satu kotak di gambar akhir, putar mundur ke 15.45. Bedakan pertanyaan “pernah terbentuk kapan?” dari “apa yang masih tersedia sekarang?”.

</details>

## Uji paham

**1.** Pada FVG BUY, ujung mana yang harus terpisah?

- **A.** Low ketiga di atas high pertama.
- **B.** Close ketiga di atas close pertama saja.
- **C.** Low pertama di atas high ketiga.

<details>
<summary>Periksa 1</summary>

**A.** Kita mencari ruang positif antara ujung atas pertama dan ujung bawah ketiga, disertai candle tengah naik.

</details>

**2.** Pada pola turun, high ketiga sama persis dengan low pertama. Apa hasilnya?

- **A.** FVG selebar satu point.
- **B.** Lebar nol, tidak ada FVG.
- **C.** FVG jika body tengah panjang.

<details>
<summary>Periksa 2</summary>

**B.** Kedua ujung bertemu tanpa ruang tersisa.

</details>

**3.** Kapan FVG dari M15 berlabel 08.00, 08.15 dan 08.30 dapat dikonfirmasi?

- **A.** 08.15.
- **B.** 08.30.
- **C.** 08.45.

<details>
<summary>Periksa 3</summary>

**C.** Candle ketiga memerlukan lima belas menit penuh.

</details>

**4.** Candle ketiga turun, tetapi low-nya tetap di atas high pertama dan candle tengah naik. Ketiganya berurutan dan tertutup. Apa yang bisa terbentuk?

- **A.** Hanya FVG SELL karena candle terakhir turun.
- **B.** FVG BUY.
- **C.** Tidak ada karena semua candle harus naik.

<details>
<summary>Periksa 4</summary>

**B.** Periksa arah candle tengah dan jarak antara dua candle luar.

</details>

**5.** Dari sebuah FVG, apa yang bisa dibuktikan?

- **A.** Bentuk hubungan tiga candle dan batas area pada waktu pembuktian.
- **B.** Sama sekali tidak ada transaksi di seluruh pita.
- **C.** Harga pasti kembali mengisi area.

<details>
<summary>Periksa 5</summary>

**A.** OHLC mendukung pengamatan bentuk, tanpa memberikan seluruh riwayat transaksi atau hasil masa depan.

</details>

Nilai teori dan lima bagian praktik terpisah. Target empat dari lima di masing-masing bagian. Untuk jawaban terbalik, sembunyikan candle tengah dan cari ujung terdekat. Lalu buka kembali candle tengah untuk memeriksa arah.

## Geser ke kiri dari kartu A

Candle 14.15 tadi bergerak turun dan ditutup di 2.478,00. Saya tambahkan satu informasi. Dalam rekaman A ada low minor aktif 2.479,00 yang sudah diketahui sebelum dorongan itu.

Kita bisa mengikuti penembusan tersebut ke kiri. Sebelum muncul deretan candle turun, di mana candle naik terakhir yang relevan? Apakah ia harus persis di sebelah kiri candle penembus?

Di Bab 31 kita buka bagian chart yang tadi berada di luar layar. Simpan batas FVG 2.481,20–2.482,40 dan waktu pembentukannya, 14.45.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Pakai [extractZones](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) dan [aturan Academy](../ACADEMY_TRADING_RULES.md). Kasus A dan B independen. Pada A gunakan low pertama, high ketiga dan close 14.15 seperti di tabel. B hanya perlu ekstrem yang saling menghadap. Untuk latihan tanpa data lengkap gunakan tampilan perbandingan, tanpa menebak OHLC lain.

Pada Draw the Zone, tahan hasil sebelum candle ketiga selesai, simpan kedua batas harga dan jam pembentukan. Nilai kelompok J–K–L pada potongan tiga candle dahulu. Jika diperiksa hanya dari lima candle sekaligus, pengisian oleh M mengeluarkan area lama. Tampilkan riwayat terpisah dari daftar yang masih tersedia.

Pada layar kecil, sediakan pembacaan satu candle sekaligus untuk tabel enam kolom dan pilihan angka ekstrem. Tunjukkan irisan rentang bila peserta menggambar celah dari body saja. Belum ada penilaian peringkat atau entry.

</details>
