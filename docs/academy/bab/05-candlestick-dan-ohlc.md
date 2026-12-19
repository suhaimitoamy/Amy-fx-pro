# Bab 05 · Anatomi Candlestick dan OHLC

[Belajar](../ACADEMY_CURRICULUM.md) · Level 1 · Fondasi trading · Candlestick dan OHLC

## 1. Pengertian Candlestick dan OHLC
**Candlestick** adalah bentuk grafik harga yang merangkum pergerakan pasar selama satu periode waktu tertentu (misalnya 5 menit pada M5, 15 menit pada M15, atau 1 hari pada D1) ke dalam empat angka harga bernama **OHLC**:
- **O (*Open*):** Harga pertama saat periode candle dimulai.
- **H (*High*):** Harga tertinggi yang sempat dicapai selama periode berjalan.
- **L (*Low*):** Harga terendah yang sempat dicapai selama periode berjalan.
- **C (*Close*):** Harga terakhir saat periode candle selesai dan ditutup.

## 2. Bagian Utama Candlestick
Setiap candlestick terdiri dari dua bagian visual utama:
- **Body (Badan):** Jarak antara harga **Open** dan **Close**.
  - **Candle Bullish (Naik):** Harga `Close > Open` (ditutup lebih tinggi dari pembukaan).
  - **Candle Bearish (Turun):** Harga `Close < Open` (ditutup lebih rendah dari pembukaan).
- **Wick / Shadow (Sumbu):** Garis tipis yang menghubungkan **body** ke titik **High** (sumbu atas) dan ke titik **Low** (sumbu bawah). Sumbu menunjukkan area harga yang **sempat dikunjungi, tetapi gagal dipertahankan** hingga waktu penutupan.

## 3. Mengapa Satu Bentuk Candle Bisa Punya Dua Cerita Berbeda
OHLC **tidak mencatat urutan waktu** mana yang terjadi lebih dulu di dalam satu candle—apakah *High* dibentuk lebih dulu lalu *Low*, atau *Low* lebih dulu lalu *High*.

Perhatikan dua skenario pada candle M15 dengan OHLC yang persis sama: `O 2.450,00 · H 2.454,00 · L 2.449,00 · C 2.453,00`:
- **Skenario A:** Harga turun dulu ke **2.449,00** (mengambil pembeli/likuiditas bawah), lalu naik kuat ke **2.454,00** dan ditutup di **2.453,00**.
- **Skenario B:** Harga naik dulu ke **2.454,00**, terbanting turun ke **2.449,00**, lalu kembali naik dan ditutup di **2.453,00**.

Untuk mengetahui urutan perjalanan sebenarnya, trader cukup **turun ke *timeframe* lebih kecil** (misalnya membuka tiga candle M5 di dalam satu candle M15 tersebut).

## 4. Perbedaan Candle Berjalan dan Candle Selesai (Close)
Selama sebuah periode waktu belum berakhir:
- Nilai **Open** sudah terkunci dan tidak akan berubah.
- Nilai **High**, **Low**, dan **Close** masih **terus berubah** setiap detik.
- Sebuah candle yang sedang terlihat penuh sebagai *body* besar naik pada menit ke-3 bisa saja berbalik menjadi sumbu atas panjang (*rejection*) pada menit ke-5 saat ditutup.

Oleh karena itu, dalam analisis struktur pasar dan validasi ICT/SMC, **keputusan penting selalu menunggu candle benar-benar selesai (*close*)** agar tidak terjebak sinyal sementara.

## 5. Makna Panjang Body dan Sumbu
| Bentuk Visual | Makna Umum |
| --- | --- |
| **Body besar, sumbu pendek** | Dominasi satu pihak yang kuat (dorongan impulsif / *displacement*) |
| **Sumbu atas panjang** | Upaya naik ditolak kuat oleh penjual sebelum penutupan |
| **Sumbu bawah panjang** | Upaya turun ditolak kuat oleh pembeli sebelum penutupan |
| **Body sangat kecil (Doji)** | Keseimbangan sementara antara pembeli dan penjual |

Satu candle selalu harus dibaca bersama **konteks lokasi dan candle di sekitarnya**, bukan dijadikan sinyal masuk secara terpisah.

## Giliran kamu memperbaiki satu gambar

Kita pindah ke menit lain. Semua angka masih Bid XAU/USD. Saya berikan empat pembaruan pertama, lalu kita berhenti.

| WITA | Bid |
|---|---:|
| 10.07.02 | 2.428,40 |
| 10.07.09 | 2.428,10 |
| 10.07.24 | 2.429,00 |
| 10.07.38 | 2.428,70 |

Tidak ada pembaruan pada dua detik awal. Seorang teman menggambar badan dari 2.428,10 ke 2.429,00 tanpa sumbu. Dia juga menulis “candle selesai naik sembilan pip”.

Perbaiki gambarnya sebelum melihat sisa menit itu. Tandai O, H, L dan harga terbaru. Ukur badan serta kedua wick. Bagian mana dari kalimat temanmu yang terlalu cepat dia simpulkan?

<details>
<summary>Bandingkan gambar saat jeda 10.07.38</summary>

Harga pertama yang tersedia dalam menit ini adalah 2.428,40 pada detik ke-02. Itulah open. High 2.429,00 dan low 2.428,10. Harga terbaru 2.428,70.

Tepi badan ada di 2.428,40 dan 2.428,70. Badannya naik 0,30. Sumbu atas 0,30 dan sumbu bawah 0,30. Tiga bagian sama panjang.

Temanmu benar mengukur rentang 0,90 atau 9 pip. Tetapi badan sementara baru naik **3 pip**, dan menit ini belum selesai.

</details>

Sekarang buka dua pembaruan terakhir.

| WITA | Bid |
|---|---:|
| 10.07.51 | 2.427,90 |
| 10.07.59 | 2.428,40 |

Jam sudah masuk 10.08. Tuliskan empat angka akhir. Letakkan kembali kedua tepi badan. Apakah candle ini masih punya sumbu? Kalau seseorang hanya melihat harga awal dan akhir, bagian apa yang akan dia lewatkan?

<details>
<summary>Periksa hasil akhir dan satu kemungkinan kesalahan</summary>

Open **2.428,40**, high **2.429,00**, low **2.427,90**, close **2.428,40**. Kedua tepi badan bertemu. Sumbu atas 0,60 dan sumbu bawah 0,50. Rentang akhirnya 1,10 atau **11 pip** meskipun selisih open ke close nol.

Kalau kamu masih mendapatkan rentang 9 pip, lihat detik ke-51. Harga terbaru saat itu menjadi low baru. Ketika harga kembali naik, low baru itu tetap tersimpan.

</details>

### Sekarang tutup kolom waktunya

Saya salin hasil akhirnya, tetapi satu angka salah ketik.

| O | H | L | C |
|---:|---:|---:|---:|
| 2.428,40 | 2.428,30 | 2.427,90 | 2.428,40 |

Bisakah kamu membuktikan ada kesalahan tanpa membuka rekaman? Bisakah kamu sekaligus memastikan berapa high yang benar hanya dari tabel ini?

<details>
<summary>Bedakan menemukan kesalahan dari mengetahui koreksinya</summary>

High yang tercatat lebih rendah daripada open dan close. Padahal keduanya juga merupakan harga yang terjadi di dalam periode itu. Jadi susunan ini mustahil.

Kita tahu high setidaknya harus 2.428,40. Untuk menetapkan angka persisnya, kita perlu membuka kembali catatan sumber. Di sana kita menemukan 2.429,00 pada detik ke-24.

</details>

## Uji paham

Untuk setiap soal, pilih satu jawaban dan beri satu poin jika benar.

**1.** Sebuah candle dibuka di 2.430,60 dan ditutup di 2.430,20. Di mana tepi bawah badannya?

- **A.** 2.430,60
- **B.** Selalu tepat di low.
- **C.** 2.430,20

<details>
<summary>Periksa jawaban 1</summary>

**C.** Close lebih rendah daripada open. Ujung sumbu bawah bisa berada lebih rendah lagi.

</details>

**2.** Satu candle masih berjalan. High sejauh ini 2.433,00. Harga terbaru turun ke 2.432,40. Apa yang terjadi pada high jika tidak ada koreksi data?

- **A.** Tetap 2.433,00.
- **B.** Turun menjadi 2.432,40.
- **C.** Kembali ke harga open.

<details>
<summary>Periksa jawaban 2</summary>

**A.** Harga yang lebih rendah mengubah close sementara. Ia tidak menghapus harga tertinggi yang pernah tercatat.

</details>

**3.** O 2.440,10, H 2.441,00, L 2.439,90 dan C 2.440,70. Berapa panjang sumbu atas?

- **A.** 0,90
- **B.** 0,30
- **C.** 1,10

<details>
<summary>Periksa jawaban 3</summary>

**B.** Tepi badan yang lebih tinggi adalah close. Dari 2.440,70 ke 2.441,00 jaraknya 0,30.

</details>

**4.** Candle memiliki open dan close yang sama. Informasi apa yang masih diperlukan untuk menghitung seluruh rentangnya?

- **A.** Warna candle sebelumnya.
- **B.** High dan low candle tersebut.
- **C.** Ukuran lot posisi yang terbuka.

<details>
<summary>Periksa jawaban 4</summary>

**B.** Tinggi badan sudah diketahui nol. Jarak kedua ujung tetap perlu diukur dari high sampai low.

</details>

**5.** Kamu hanya punya empat angka OHLC dari candle Bid yang selesai. High dan low berbeda, keduanya berada di luar badan. Apa yang bisa dipastikan?

- **A.** Berapa kali harga menyentuh low.
- **B.** Apakah high tercapai sebelum low.
- **C.** Berapa jarak high ke low.

<details>
<summary>Periksa jawaban 5</summary>

**C.** Kita bisa mengurangi high dengan low. Untuk dua pertanyaan lainnya kita perlu rekaman yang memperlihatkan urutan pembaruan.

</details>

Empat jawaban benar memenuhi ambang teori. Untuk praktik, ulangi menit 10.07 dan berhenti di detik ke-38. Tunjukkan bagian mana yang berubah setelah detik ke-51, lalu jelaskan kenapa angka pertama dan terakhir yang sama belum cukup untuk menyebut harga diam.

## Di HP saya candle-nya masih berjalan

Kita kembali ke 09.20. Jam sekarang **09.21.00 WITA**. Di HP kamu saya pilih M1, satu candle untuk satu menit. Di HP saya tertulis M5, satu candle untuk lima menit. Keduanya menampilkan Bid dari sumber yang sama. Keduanya punya satu candle berlabel **09.20**.

Kamu sudah bisa menuliskan close akhir 2.414,80 untuk candle M1 tadi. Saya masih menunggu sebelum mencatat close candle M5 saya.

**Kalau angka jam di bawah kedua candle sama, mengapa kita tidak bisa menutup catatan pada waktu yang sama?**

Di Bab 06 kita akan menyatukan beberapa potongan waktu. Kita juga akan memeriksa kenapa dua orang yang melihat pergerakan emas yang sama kadang menyebut jam yang berbeda.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

**Tampilan HP.** Gunakan skala harga tetap dalam setiap contoh. Mulai dari label O dan C yang bisa dipindahkan, buka badan, lalu tambahkan H dan L. Sediakan pilihan daftar harga. Jangan mengandalkan warna. Bila O = C, tampilkan garis badan yang tetap bisa dipilih. Saat membalik O dan C, pertahankan kedua ekstrem serta skala.

**Waktu dan bukti.** Gunakan urutan Bid eksplisit di naskah. Sembunyikan data di kanan waktu jeda termasuk petunjuk dari tinggi gambar akhir. Tampilkan status berjalan atau selesai dengan teks. Pisahkan harga pertama yang diterima dari label awal menit. Pada latihan mandiri, kunci jawaban awal sebelum membuka dua pembaruan berikut. Jangan membuat urutan tick dari data OHLC. Gunakan waktu dan batas data yang sama dengan Candle Replay saat implementasi.

**Pemeriksaan praktik.** Nilai penempatan keempat harga, ukuran badan dan sumbu, perubahan status serta pengenalan batas informasi secara terpisah. Jika peserta memakai low sebagai tepi badan, minta ia menandai harga pertama dan terakhir. Jika high dianggap turun, putar ulang satu pembaruan sambil mempertahankan penanda ekstrem. Jika peserta menebak urutan dari warna, tumpuk dua rekaman A dan B. Jangan menilai pilihan BUY atau SELL di bab ini.

**Rujukan**

- [MetaTrader 5 · Pembentukan candle dari data satu menit](https://www.metatrader5.com/en/terminal/help/trading_advanced/price_data)
- [MetaTrader 5 Android · Sumber harga chart dan tampilan Ask](https://www.metatrader5.com/en/mobile-trading/android/help/chart)
- [MQL5 · Waktu awal periode dan data OHLC](https://www.mql5.com/en/docs/constants/structures/mqlrates)
- [Amy FX Academy · Batas informasi pada waktu simulasi](../ACADEMY_TRADING_RULES.md)

</details>
