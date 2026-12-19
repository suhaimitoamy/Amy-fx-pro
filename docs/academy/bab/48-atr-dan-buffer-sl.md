# Bab 48 · ATR dan Buffer Stop Loss

[Belajar](../ACADEMY_CURRICULUM.md) · Level 7 · Risiko dan pengelolaan posisi · ATR dan buffer SL

## 1. Mengubah Volatilitas Menjadi Ruang Bernapas

**Average True Range (ATR)** mengukur rata-rata rentang pergerakan harga dalam satu candle. Pada instrumen XAU/USD, nilai ATR `2,00` berarti rata-rata rentang gerak bernilai dua dolar AS per troy ounce.

Dalam praktik eksekusi, Stop Loss yang dipasang tepat di *tick* terendah *order block* atau ujung *wick* rawan tersentuh oleh lonjakan sesaat (*wick out*), *slippage*, atau perbedaan kecil kuotasi antar penyedia likuiditas. Oleh sebab itu, batas risiko memerlukan ruang bernapas (*breathing room*) di luar ekstrem struktur. Model Amy FX Pro menetapkan buffer awal sebesar **30% dari ATR**, kemudian membatasinya di dalam rentang **`0,40` hingga `1,50`**.

## 2. Mengapa ATR Dua Kali Lipat Tidak Selalu Menggandakan Buffer

Misalkan sebuah posisi SELL memiliki *high* asal `2.430,00`. Pada ATR yang sangat kecil, hasil `30% × ATR` bisa jatuh di bawah `0,40` sehingga tetap dinaikkan ke batas minimum. Sebaliknya, pada ATR yang sangat besar, hasil `30% × ATR` bisa melampaui `1,50` sehingga tetap ditahan pada batas maksimum. Dengan demikian, hubungan antara ATR dan buffer hanya bersifat sebanding di dalam rentang aktifnya (`1,33` sampai `5,00` untuk ATR mentah).

## 3. Dari Mana Jarak `0,62` Berasal?

> Simulasi XAU/USD, WITA. Garis asal dari [Bab 47](47-structural-stop-loss.md) tetap dipakai. Semua jarak harga dinyatakan dalam USD per troy ounce.

Apabila SL diletakkan tepat di garis asal `2.495,40`, sentuhan ujung *wick* yang hanya menyamai *low* lama sudah cukup menghentikan posisi BUY di dalam simulasi sebelum harga benar-benar mencetak *low* baru. Memperluas ruang satu dolar penuh memang memperkecil risiko *wick out*, tetapi memperbesar kerugian uang ketika skenario salah. Karena itu, besarnya tambahan jarak harus ditentukan secara konsisten melalui aturan model sejak tiket dibuat.

## 4. Memilih Nilai ATR yang Tepat Sebelum *Break*

Konfirmasi BUY pada tiket P baru lengkap pukul `15.35`. Pada saat itu, dua nilai ATR terlihat di riwayat:

| Akhir data M5 | ATR14 kira-kira |
|---|---:|
| 15.30 | 2,07883 |
| 15.35 | 2,10892 |

Pengukuran *displacement* pada [Bab 42](42-displacement.md) menggunakan nilai ATR sebelum candle penembus (`15.30`). Tiket menyimpan penggaris yang sama untuk menghitung buffer awal:

- Perhitungan mentah: `2,07883 × 0,30 = 0,623649`.
- Nilai ini ditahan sebelum dibulatkan untuk diuji terhadap batas bawah dan batas atas.

## 5. Menguji Batas Rentang dan Memeriksa Arah

Batas bawah model adalah `0,40` dan batas atasnya `1,50`. Karena `0,623649` berada di dalam rentang tersebut, nilainya langsung digunakan dan dibulatkan dua desimal menjadi **`0,62`**.

Untuk posisi BUY, buffer dikurangkan dari *low* asal:

`2.495,40 − 0,62 = 2.494,78`

Pemeriksaan balik sederhana dapat dilakukan sebelum tiket disimpan: `2.494,78 + 0,62 = 2.495,40`. Langkah ini mencegah kesalahan tanda tambah dan kurang saat menentukan harga SL.

<details>
<summary>Mengapa perhitungan lain bisa menghasilkan 2.494,77?</summary>

Angka `2.494,77` muncul apabila perhitungan memakai ATR akhir `15.35` (`2,10892 × 0,30 ≈ 0,63268`, dibulatkan `0,63`). Arah pengurangannya sudah benar, tetapi riwayat ATR sudah memasukkan candle penembus yang sedang dinilai. Pengulangan dengan data sampai `15.30` mengembalikan selisih satu sen tersebut.

</details>

## 6. Menggeser ATR Tanpa Mengubah *Low* Asal

Untuk memahami perilaku batas bawah dan batas atas, *low* asal dibekukan di `2.495,40` lalu ATR diganti pada tiga skenario terpisah tanpa mengubah konfirmasi awal:

| Kartu kondisi | ATR | 30% sebelum batas |
|---|---:|---:|
| Tenang | 0,80 | 0,24 |
| Tengah | 3,26 | 0,978 |
| Lebar | 6,80 | 2,04 |

Tentukan kartu mana yang dinaikkan ke batas minimum, dibiarkan di dalam rentang, dan diturunkan ke batas maksimum, lalu hitung lokasi SL BUY tiap kartu.

<details>
<summary>Tarik garis SL untuk ketiga keadaan</summary>

| Kartu kondisi | Buffer final | SL BUY |
|---|---:|---:|
| Tenang | 0,40 | 2.495,00 |
| Tengah | 0,98 | 2.494,42 |
| Lebar | 1,50 | 2.493,90 |

Pada kartu **tenang**, batas bawah `0,40` mencegah ruang di luar ekstrem menyusut terlalu tipis. Pada kartu **lebar**, batas atas `1,50` menahan penambahan buffer meskipun volatilitas sangat tinggi. Perlu diperhatikan bahwa angka `2.495,00` pada kartu tenang hanya kebetulan sama dengan tepi jauh POI contoh lama; ketika ATR digeser ke kartu tengah, tepi POI tetap sedangkan SL berpindah.

</details>

Pada kartu **lebar**, dengan harga masuk simulasi `2.498,20` dan SL `2.493,90`, jarak risiko total mencapai **`4,30`**. Artinya, batas maksimum `1,50` hanya membatasi ruang tambahan di luar ekstrem, bukan membatasi seluruh jarak SL dari entry ataupun total kerugian akun. Nilai `0,40` dan `1,50` merupakan parameter model Amy FX Pro, bukan syarat minimum semua broker ataupun jaminan harga eksekusi.

## 7. Dua *Low* Identik dengan Harga SL Berbeda

Kembali ke dua percobaan pada [Bab 47](47-structural-stop-loss.md). Salinan pertama menempatkan *low* `2.495,19` pada candle penembus `15.30`, sedangkan salinan kedua menempatkannya lebih awal pukul `15.00`. Keduanya menghasilkan harga asal sama (`2.495,19`). Periksa apakah harga SL akhirnya juga identik.

<details>
<summary>Buka perbandingan ATR dari kedua riwayat</summary>

| Waktu *low* | ATR sebelum *break* | Buffer final |
|---|---:|---:|
| 15.30 | 2,07883 | 0,62 |
| 15.00 | 2,22726 | 0,67 |

*Low* pada candle penembus ikut menentukan ekstrem asal, tetapi tidak masuk ke perhitungan ATR sebelum *break*. Salinan pertama menghasilkan `2.495,19 − 0,62 =` **`2.494,57`**.

*Low* pukul `15.00` sudah menjadi bagian dari riwayat pembentuk ATR sebelumnya. Salinan kedua menghasilkan `2.495,19 − 0,67 =` **`2.494,52`**. Tanpa menyimpan jam kejadian ekstrem, selisih `0,05` ini mudah disalahartikan sebagai kekeliruan hitung.

</details>

Setelah tiket dibuat, nilai SL awal tidak boleh dihitung ulang setiap kali muncul ATR baru saat menunggu harga kembali ke area masuk. Perubahan SL baru dapat dilakukan sesudah posisi berjalan dan syarat strukturalnya terpenuhi.

## Praktik · Memeriksa Tiket SELL yang Terbalik

Gunakan *high* asal `2.561,00` dari ujian pukul `19.45` dengan ATR sebelum *break* sekitar `2,00`. Sebuah catatan menuliskan SL `2.560,40`. Periksa besar buffer, kesalahan arah, harga yang tepat, lalu uji kembali dengan ATR `0,80` dan `6,80` pada *high* asal yang sama.

<details>
<summary>Cocokkan lima bagian koreksi</summary>

1. Perkalian `2,00 × 0,30` menghasilkan buffer **`0,60`** yang masih berada di dalam rentang batas.
2. Harga `2.560,40` terletak `0,60` **di bawah** *high* asal; besar jarak sudah benar tetapi arahnya terbalik.
3. Posisi SELL menambahkan buffer ke atas sehingga SL yang tepat adalah **`2.561,60`**.
4. Pada ATR `0,80`, buffer dinaikkan ke batas minimum `0,40` sehingga SL menjadi **`2.561,40`**.
5. Pada ATR `6,80`, buffer ditahan pada batas maksimum `1,50` sehingga SL menjadi **`2.562,50`**.

Target latihan minimal empat dari lima poin. Jika arah masih tertukar, gambar posisi *high* terlebih dahulu sebelum menghitung. Sebagai latihan tambahan, hitung SL SELL untuk *high* baru `2.563,20` dan ATR `3,26`.

</details>

<details>
<summary>Periksa tiket pengulangan</summary>

`3,26 × 0,30 = 0,978`, dibulatkan menjadi `0,98`. Tambahkan ke *high* asal: `2.563,20 + 0,98 =` **`2.564,18`**. Selisih terhadap `2.563,20` bernilai positif `0,98`.

</details>

## Uji paham Bab 48

**1.** Nilai ATR manakah yang dipakai untuk menghitung buffer SL awal?

- **A.** ATR M5 sebelum candle konfirmasi.
- **B.** ATR terbaru kapan pun jurnal dibaca.
- **C.** ATR setelah TP1.

<details>
<summary>Periksa 1</summary>

**A.** Gunakan nilai ATR yang sama dengan saat menilai kekuatan dorongan.

</details>

**2.** Jika ATR bernilai `1,00`, berapa buffer tambahan yang diterapkan?

- **A.** `1,00`.
- **B.** `0,30`.
- **C.** `0,40`.

<details>
<summary>Periksa 2</summary>

**C.** Hasil mentah `0,30` berada di bawah batas bawah sehingga dinaikkan ke `0,40`.

</details>

**3.** Apa yang terjadi pada buffer ketika ATR bernilai `5,00` dibandingkan `7,00`?

- **A.** Selalu berbeda `0,60`.
- **B.** Keduanya bernilai `1,50`.
- **C.** Keduanya bernilai `0,40`.

<details>
<summary>Periksa 3</summary>

**B.** ATR `5,00` tepat mencapai batas atas `1,50`, sedangkan `7,00` ditahan pada batas yang sama.

</details>

**4.** *Low* asal BUY berada di `2.480,10` dengan buffer `0,90`. Di mana letak SL?

- **A.** `2.479,20`.
- **B.** `2.481,00`.
- **C.** `2.480,10`.

<details>
<summary>Periksa 4</summary>

**A.** Posisi BUY mengurangkan buffer dari *low* asal.

</details>

**5.** Komponen apa yang dibatasi oleh angka maksimum `1,50`?

- **A.** Seluruh risiko uang.
- **B.** Jarak entry ke TP1.
- **C.** Ruang tambahan (*buffer*) di luar ekstrem asal.

<details>
<summary>Periksa 5</summary>

**C.** Jarak dari entry ke ekstrem serta biaya transaksi tetap harus ditambahkan secara terpisah.

</details>

Catat nilai teori terpisah dari praktik dengan sasaran minimal empat dari lima.

## Melangkah ke Sisi Target Harga

Setelah SL posisi BUY ditetapkan di `2.494,78`, perhatian berpindah ke sisi atas grafik. Pada tiket P sebelumnya, target pertama yang dipakai adalah `2.504,30`. Namun apabila seluruh *high* M5 dibuka kembali, terdapat *high* utuh di `2.499,80`. Apakah level yang lebih dekat tersebut boleh dilewati? Pertanyaan itu dijawab secara sistematis pada [Bab 49](49-tp-berbasis-liquidity.md).

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Cocokkan [stopBuffer dan planEntry](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js) dan [money](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js). Gunakan nilai ATR penuh, batasi hasil perkalian, bulatkan buffer lalu harga SL. Sediakan pilihan angka dan penanda di atas atau di bawah ekstrem. Hindari mengubah riwayat tiket lama ketika peserta menggeser ATR pada kartu. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
