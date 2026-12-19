# Bab 48 · ATR dan Buffer Stop Loss

[Belajar](../ACADEMY_CURRICULUM.md) · Level 7 · Risiko dan pengelolaan posisi · ATR dan buffer SL

## 1. Mengubah volatilitas menjadi jarak
**Average True Range (ATR)** merangkum ukuran gerakan dalam satuan harga. Pada XAU/USD, ATR 2,00 berarti jarak dua dolar per troy ounce. Mapping menggunakan 30% ATR sebagai buffer awal, kemudian membatasinya antara 0,40 dan 1,50.

## 2. Mengapa ATR dua kali lipat belum tentu menggandakan buffer?
Uji tiga keadaan pada high SELL 2.430.



## 3. Dari mana jarak 0,62 itu datang?

> Simulasi XAU/USD, WITA. Garis asal [Bab 47](47-structural-stop-loss.md) tetap di tempatnya. Semua jarak harga diukur dalam USD per troy ounce.

Gambar garis di 2.495,40. Lalu bayangkan saya meletakkan SL tepat di garis itu. Kalau harga kembali menyamai low lama dengan ujung wick, apa yang terjadi pada posisi BUY dalam simulasi?

Model sudah menghitung sentuhan SL. Bahkan sebelum harga membuat low yang lebih rendah, posisi dapat selesai. Itulah perbedaan praktis antara menandai ekstrem dan memberi ruang di luarnya.

Sekarang geser SL satu dolar ke bawah. Ruang memang bertambah. Dengan entry dan volume sama, potensi kerugian jika SL tercapai juga bertambah. Jadi pertanyaan kita hari ini cukup spesifik. **Berapa ruang yang memang diberikan oleh model pada saat tiket dibuat?**

## 4. Pakai kembali penggaris pukul 15.30

Konfirmasi BUY baru lengkap pukul 15.35. Pada saat itu ada dua angka ATR yang bisa kamu temukan jika membuka riwayat.

| Akhir data M5 | ATR14 kira-kira |
|---|---:|
| 15.30 | 2,07883 |
| 15.35 | 2,10892 |

Mana yang kamu pakai untuk menilai displacement di Bab 42? Pertahankan pilihan itu. Tiket menyimpan ukuran sebelum candle penembus. Kita akan memakai angka yang sama untuk buffer awal.

Ambil **30% dari ATR** tadi. Cara menghitungnya dengan kalkulator HP cukup mengalikan 2,07883 dengan 0,30. Hasilnya sekitar 0,623649. Tahan dulu hasil itu sebelum membulatkan.

## 5. Ada batas di kedua ujung penggaris

Mapping memberi ruang paling kecil 0,40 dan paling besar 1,50. Coba tempatkan 0,623649 di antara dua angka itu. Karena masih di dalamnya, kita bisa memakai hasil hitungan tadi. Setelah dibulatkan ke dua desimal, buffer **0,62**.

Sekarang letakkan ujung atas penggaris di 2.495,40 dan bentangkan ke bawah. Kamu mendapat **2.495,40 − 0,62 = 2.494,78**.

Tutup angka asal dan coba periksa balik. Dari 2.494,78 naik 0,62 kembali ke 2.495,40. Itulah pemeriksaan sederhana untuk menangkap kesalahan tanda sebelum mengisi tiket.

<details>
<summary>Bagaimana jika kamu mendapat 2.494,77?</summary>

Coba lihat jam di bawah angka ATR. Jika kamu menggunakan 2,10892, hasil perkaliannya sekitar 0,63268. Buffer menjadi 0,63. Arah penguranganmu sudah benar. Penggarismu sudah memasukkan candle yang tadi kita nilai.

Ulangi dengan riwayat sampai 15.30. Kita perlu bisa menjelaskan mengapa dua perhitungan berbeda satu sen walaupun memakai garis low yang sama.

</details>

## 6. Geser ATR, jangan geser low

Saya akan membekukan low 2.495,40 dan hanya mengganti ukuran gerak pada tiga kartu. Ini percobaan hitung terpisah. Tidak perlu mengarang tiga riwayat candle baru atau menilai ulang konfirmasinya.

| Kartu | ATR | 30% sebelum batas |
|---|---:|---:|
| Tenang | 0,80 | 0,24 |
| Tengah | 3,26 | 0,978 |
| Lebar | 6,80 | 2,04 |

Pilih pada kartu mana kita menaikkan hasil, membiarkannya dalam rentang atau menurunkannya. Baru setelah itu hitung lokasi SL BUY tiap kartu.

<details>
<summary>Tarik garis SL untuk ketiga keadaan</summary>

| Kartu | Buffer | SL BUY |
|---|---:|---:|
| Tenang | 0,40 | 2.495,00 |
| Tengah | 0,98 | 2.494,42 |
| Lebar | 1,50 | 2.493,90 |

Di kartu tenang, kalau kita selalu mengikuti 30% mentah, ruang di luar low menyusut menjadi 0,24. Batas bawah menjaga ruang minimum pada model ini. Di kartu lebar, batas atas menghentikan penambahan buffer pada 1,50. Yang dibatasi hanya tambahan di luar ekstrem.

Pada kartu tenang angka SL kebetulan sama dengan tepi jauh POI contoh lama. Geser ATR ke kartu tengah. Tepi POI tetap, SL berpindah. Kesamaan pada kartu pertama tidak berarti mesin menyalin harga tepi POI.

</details>

Sekarang perhatikan kartu lebar. Kalau entry simulasi di 2.498,20 dan SL 2.493,90, seberapa jauh harga bisa bergerak ke SL? Selisihnya **4,30**. Jadi 1,50 tidak membatasi seluruh jarak risiko, apalagi seluruh kerugian akun. Jarak antara entry dan ekstrem sudah ada sebelum buffer ditambahkan.

Nilai ini parameter Amy FX Pro. Jangan membacanya sebagai persyaratan minimum semua broker atau jaminan harga pengisian.

## 7. Dua low identik dengan tiket berbeda

Kembali sebentar ke percobaan Bab 47. Pada salinan pertama, low 2.495,19 terjadi di candle penembus 15.30. Pada salinan kedua, low yang sama muncul lebih awal pukul 15.00. Keduanya menghasilkan asal 2.495,19.

Apakah harga SL juga pasti sama?

<details>
<summary>Buka penggaris dari kedua riwayat</summary>

| Waktu low | ATR sebelum break | Buffer |
|---|---:|---:|
| 15.30 | 2,07883 | 0,62 |
| 15.00 | 2,22726 | 0,67 |

Low pada candle penembus ikut menentukan ekstrem, tetapi tidak masuk ke ATR sebelumnya. Hasil pertama 2.495,19 − 0,62 = **2.494,57**.

Low pukul 15.00 sudah menjadi bagian dari riwayat yang mengubah ATR. Hasil kedua 2.495,19 − 0,67 = **2.494,52**.

Kalau kamu menyimpan hanya angka low tanpa jam, selisih 0,05 ini akan terasa seperti kesalahan hitung.

</details>

Setelah tiket ada, jangan menghitung ulang SL awal setiap muncul ATR baru saat menunggu harga kembali. Kita akan belajar kapan SL boleh bergerak sesudah posisi berjalan. Aturannya memerlukan bukti tersendiri.

## Praktik · periksa tiket SELL yang tertukar

Gunakan high asal 2.561,00 dari ujian pukul 19.45. ATR sebelum break sekitar 2,00. Seseorang menulis SL 2.560,40. Periksa besar buffer, letak yang salah dan harga yang benar. Kemudian uji lagi dengan ATR 0,80 dan 6,80. Anggap semua kartu memakai high asal yang sama.

<details>
<summary>Cocokkan lima bagian koreksi</summary>

1. Sekitar 2,00 × 0,30 memberi 0,60 setelah pembulatan, masih di antara batas.
2. Harga 2.560,40 terletak 0,60 **di bawah** high. Besar selisihnya tepat, arahnya terbalik.
3. SELL menambah buffer sehingga SL **2.561,60**.
4. ATR 0,80 memakai buffer minimum 0,40. SL 2.561,40.
5. ATR 6,80 memakai maksimum 1,50. SL 2.562,50.

Target empat dari lima. Jika letak SL terbalik, gambar high sebelum memegang kalkulator. Ulangi dengan high baru 2.563,20 dan ATR 3,26. Apakah hasilmu di atas atau di bawah high?

</details>

<details>
<summary>Periksa tiket pengulangan</summary>

Buffer 0,978 menjadi 0,98. Tambahkan ke high untuk memperoleh **2.564,18**. Selisih terhadap 2.563,20 positif 0,98.

</details>

## Uji paham Bab 48

**1.** Angka ATR apa yang dipakai untuk buffer SL awal?

- **A.** ATR M5 sebelum candle konfirmasi.
- **B.** ATR terbaru kapan pun jurnal dibaca.
- **C.** ATR setelah TP1.

<details>
<summary>Periksa 1</summary>

**A.** Gunakan nilai yang menyertai pemeriksaan dorongan.

</details>

**2.** ATR 1,00. Berapa tambahan yang dipakai?

- **A.** 1,00.
- **B.** 0,30.
- **C.** 0,40.

<details>
<summary>Periksa 2</summary>

**C.** Hasil mentah 0,30 dinaikkan ke minimum.

</details>

**3.** ATR 5,00 dan 7,00. Apa yang terjadi pada buffer?

- **A.** Selalu berbeda 0,60.
- **B.** Keduanya 1,50.
- **C.** Keduanya 0,40.

<details>
<summary>Periksa 3</summary>

**B.** Yang pertama tepat di batas atas. Yang kedua melampaui batas sebelum dibatasi.

</details>

**4.** Low BUY 2.480,10 dengan buffer 0,90. Di mana SL?

- **A.** 2.479,20.
- **B.** 2.481,00.
- **C.** 2.480,10.

<details>
<summary>Periksa 4</summary>

**A.** Kurangi buffer dari low asal.

</details>

**5.** Apa yang dibatasi maksimum 1,50?

- **A.** Seluruh risiko uang.
- **B.** Jarak entry ke TP1.
- **C.** Ruang tambahan di luar ekstrem.

<details>
<summary>Periksa 5</summary>

**C.** Jarak entry ke ekstrem dan biaya masih harus diperhitungkan.

</details>

Simpan nilai teori terpisah dengan sasaran empat dari lima.

## Sekarang buka sisi atas chart

Kembalikan BUY asli dengan SL 2.494,78. Di tiket P kita memakai TP1 2.504,30 dari daftar yang saya sediakan. Kalau kamu membuka semua high pada rekaman M5, ada juga 2.499,80. Apakah kamu boleh melewatinya? Di Bab 49 kita akan memeriksa daftar target sebelum menerima angka apa pun di tiket.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Cocokkan [stopBuffer dan planEntry](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js) dan [money](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js). Gunakan nilai ATR penuh, batasi hasil perkalian, bulatkan buffer lalu harga SL. Sediakan pilihan angka dan penanda di atas atau di bawah ekstrem. Hindari mengubah riwayat tiket lama ketika peserta menggeser ATR pada kartu. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
