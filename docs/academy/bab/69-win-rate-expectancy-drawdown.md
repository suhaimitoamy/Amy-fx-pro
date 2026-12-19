# Bab 69 · Win Rate, Expectancy dan Drawdown

[Belajar](../ACADEMY_CURRICULUM.md) · Level 9 · Psikologi dan evaluasi · Win rate, expectancy dan drawdown

## 1. Tiga Ukuran Utama Hasil Transaksi

Tiga pertanyaan dasar evaluasi statistik saling melengkapi:

- **Win rate:** porsi transaksi selesai yang menghasilkan nilai bersih positif.
- **Expectancy (nilai harapan empiris):** rata-rata hasil bersih per transaksi selesai dalam sampel.
- **Drawdown:** kedalaman penurunan kumulatif dari puncak sebelumnya (ditulis positif).

Seluruh latihan di bab ini memakai deret transaksi tertutup dalam satuan **R**, dengan `1R` sebesar risiko awal masing-masing transaksi. Sebagai pembanding nyata dari referensi *ICT Bootcamp* (sampel 63 transaksi *The Haven*): *win rate* `55%` dengan rata-rata kemenangan `2,77R` menghasilkan proyeksi per 100 transaksi `(55 × 2,77R) − (45 × 1R) = +107R` (*expectancy* `+1,07R` per transaksi). Angka tersebut menegaskan bahwa *win rate* yang berdiri sendiri tidak berarti apa-apa tanpa ukuran kemenangan dan kerugian rata-rata.

## 2. Pengaruh Urutan terhadap Drawdown

Bandingkan dua deret pendek:

- **Deret A:** `+2R, −1R, −1R, +2R` (kumulatif: `2, 1, 0, 2` → drawdown maks **`2R`**).
- **Deret B:** `+2R, −1R, +2R, −1R` (kumulatif: `2, 1, 3, 2` → drawdown maks **`1R`**).

Keduanya sama-sama menang `2/4` (`50%`) dan berakhir `+2R` (*expectancy* `+0,5R`), tetapi beban penurunan di tengah jalur berbeda. Karena itu, **urutan waktu penutupan tidak boleh diacak atau diurutkan dari profit terbesar** ketika menghitung drawdown.

## 3. Membandingkan Dua Deret dengan Jumlah Kemenangan Sama

> Simulasi evaluasi XAU/USD. Satu baris mewakili satu posisi selesai beserta seluruh bagiannya, bersih dari biaya, dalam kelipatan risiko awal (`R`).

| Urutan | Deret A | Deret B |
|---|---:|---:|
| 1 | +2,00 | +0,50 |
| 2 | −1,00 | +0,50 |
| 3 | +1,50 | −1,00 |
| 4 | −1,00 | −1,00 |
| 5 | +1,00 | −1,00 |
| 6 | −1,00 | +0,50 |
| 7 | +2,00 | +0,50 |
| 8 | −1,00 | −1,00 |

Dalam definisi latihan ini, hasil `0R` masuk ke penyebut transaksi selesai tetapi tidak menambah jumlah kemenangan. Pengamatan tanpa entry tidak dimasukkan ke deret ini.

<details>
<summary>Tampilkan kontribusi menang, rugi, dan expectancy</summary>

- **Win rate keduanya:** `4 ÷ 8 =` **`50%`**.
- **Deret A:** menang `2 + 1,5 + 1 + 2 = +6,5R`, rugi `−4R` → total **`+2,5R`**, *expectancy* `2,5 ÷ 8 =` **`+0,3125R`**.
- **Deret B:** menang `4 × 0,5 = +2,0R`, rugi `−4R` → total **`−2,0R`**, *expectancy* `−2 ÷ 8 =` **`−0,25R`**.

Verifikasi lewat rata-rata menang dan rugi:
- Deret A: `(0,5 × 1,625) − (0,5 × 1) = +0,3125R`.
- Deret B: `(0,5 × 0,5) − (0,5 × 1) = −0,25R`.

Apabila nilai `1R` dalam USD berbeda antar transaksi, total uang aktual tetap harus dicatat terpisah dan tidak boleh dikalikan secara rata dari total R.

</details>

## 4. Menghitung Jalur Kumulatif dan Drawdown Maksimum

Dimulai dari titik awal `0R`:

| Ke | Total A | Total B | Drawdown B |
|---|---:|---:|---:|
| 0 | 0 | 0 | 0 |
| 1 | 2 | 0,5 | 0 |
| 2 | 1 | 1 | 0 |
| 3 | 2,5 | 0 | 1 |
| 4 | 1,5 | −1 | 2 |
| 5 | 2,5 | −2 | **3** |
| 6 | 1,5 | −1,5 | 2,5 |
| 7 | 3,5 | −1 | 2 |
| 8 | 2,5 | −2 | 3 |

- Drawdown terdalam **Deret A** adalah **`1R`**.
- Drawdown terdalam **Deret B** adalah **`3R`** (dari puncak `+1R` turun ke lembah `−2R`).

Jika empat pemenang Deret A dipindahkan ke depan (`+2, +1,5, +1, +2, −1, −1, −1, −1`), puncak naik menjadi `+6,5R` dan drawdown terdalam melonjak menjadi **`4R`**, padahal *win rate* (`50%`) dan *expectancy* (`+0,3125R`) sama sekali tidak berubah.

## Praktik · Satu Hasil Impas (`0R`) dan Satu Keputusan Menunggu

| Catatan | Hasil |
|---|---|
| A | `−1R` |
| B | `+2R` |
| C | `0R` (posisi selesai) |
| D | `WAIT` (tanpa entry) |
| E | `−1R` |
| F | `−1R` |
| G | `+1,5R` |

Hitung jumlah transaksi selesai, *win rate*, total R, *expectancy*, dan drawdown terdalam.

<details>
<summary>Periksa lima jawaban</summary>

1. Jumlah transaksi selesai: **`6`** (D hanya pengamatan, C tetap masuk).
2. *Win rate*: `2 ÷ 6 ≈` **`33,33%`**.
3. Total bersih: **`+0,5R`**.
4. *Expectancy*: `0,5 ÷ 6 ≈` **`+0,0833R`**.
5. Jalur kumulatif: `0 → −1 → +1 → +1 → 0 → −1 → +0,5`. Dari puncak `+1` ke lembah `−1`, drawdown maksimum **`2R`**.

Target minimal empat dari lima jawaban.

</details>

## Uji paham Bab 69

**1.** Dua deret sama-sama memiliki *win rate* `50%`. Informasi apa yang masih dibutuhkan untuk membandingkan rata-rata hasilnya?

- **A.** Nama sesi saja.
- **B.** Besar hasil bersih setiap transaksi.
- **C.** Warna setiap candle.

<details>
<summary>Periksa 1</summary>

**B.** Jumlah kemenangan belum menjelaskan ukuran kemenangan maupun kerugian.

</details>

**2.** Bagaimana posisi selesai `0R` diperlakukan pada definisi latihan ini?

- **A.** Masuk ke penyebut transaksi selesai, tetapi tidak menambah jumlah kemenangan.
- **B.** Dihapus dari seluruh perhitungan.
- **C.** Selalu dianggap menang.

<details>
<summary>Periksa 2</summary>

**A.** Posisi tersebut benar-benar pernah dibuka dan diselesaikan.

</details>

**3.** Puncak kumulatif `+3R`, total sekarang `−1R`. Berapa kedalaman *drawdown* saat ini?

- **A.** `1R`.
- **B.** `2R`.
- **C.** `4R`.

<details>
<summary>Periksa 3</summary>

**C.** Jarak dari `+3R` menuju `−1R` adalah `4R`.

</details>

**4.** Besaran apa yang dapat berubah ketika urutan hasil transaksi yang sama disusun ulang?

- **A.** Jumlah hasil positif.
- **B.** *Drawdown* terdalam.
- **C.** Total hasil bersih.

<details>
<summary>Periksa 4</summary>

**B.** Jalur kumulatif dan penurunan terdalam sangat bergantung pada urutan kejadian.

</details>

**5.** Apakah *expectancy* sampel menentukan hasil transaksi berikutnya?

- **A.** Tidak; angka tersebut merangkum hasil yang sudah diamati.
- **B.** Ya, nilainya selalu tepat pada setiap transaksi.
- **C.** Ya, tepat sesudah satu kerugian.

<details>
<summary>Periksa 5</summary>

**A.** Kesimpulan umum selalu bergantung pada ukuran dan cara pemilihan sampel.

</details>

Catat nilai teori dengan sasaran minimal empat dari lima.

## Melangkah ke Evaluasi 100 Sampel Berurutan

Jika hanya delapan transaksi terbaik yang dipilih dari seratus kesempatan, angka statistik akan tampak menipu (*selection bias*). Pada [Bab 70](70-evaluasi-100-sampel.md), seratus jendela pengamatan berurutan diaudit penuh tanpa menyembunyikan sesi tanpa transaksi maupun rekaman yang terputus.

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Gunakan hasil bersih gabungan dari [advancePosition](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js). Konvensi khusus latihan adalah deret R tertutup, puncak awal nol, drawdown sebagai kedalaman positif, serta semua transaksi selesai termasuk BE dalam penyebut. Gunakan presisi penuh sebelum pembulatan.

</details>
