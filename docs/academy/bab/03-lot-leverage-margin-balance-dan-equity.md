# Bab 03 · Lot, Leverage, Margin, Balance, dan Equity

[Belajar](../ACADEMY_CURRICULUM.md) · Level 1 · Fondasi trading · Lot, leverage, margin, balance dan equity

## 1. Pengertian Lot dan Nilai Kontrak XAU/USD
**Lot** adalah satuan ukuran volume transaksi pada trading. Pada mayoritas broker XAU/USD, ukuran **1,00 lot standar** setara dengan **100 troy ounce emas**.

Artinya, untuk setiap perubahan harga emas sebesar **$1,00** (10 pip atau 100 point):

| Ukuran Lot | Jumlah Emas | Perubahan Nilai per $1,00 | Perubahan Nilai per 1 Pip ($0,10) |
| --- | --- | --- | --- |
| **1,00 lot** (Standar) | 100 oz | **$100,00** | $10,00 |
| **0,10 lot** (Mini) | 10 oz | **$10,00** | $1,00 |
| **0,01 lot** (Mikro) | 1 oz | **$1,00** | $0,10 |

Inilah sebabnya dua trader yang sama-sama menangkap kenaikan harga emas sebesar **0,50 (5 pip)** bisa memperoleh hasil uang yang sangat berbeda: trader dengan **0,01 lot** mendapat **$0,50**, sedangkan trader dengan **0,10 lot** mendapat **$5,00**.

## 2. Pengertian Leverage dan Margin
Harga 1 troy ounce emas berada di kisaran ribuan dolar. Tanpa fasilitas daya ungkit, membuka 1,00 lot (100 oz) pada harga **2.400,00** akan membutuhkan modal penuh sebesar **$240.000**.

- **Leverage** adalah fasilitas daya ungkit dari broker (misalnya `1:100` atau `1:500`) yang memungkinkan trader membuka posisi besar menggunakan jaminan modal yang lebih kecil.
- **Margin** adalah **uang jaminan** yang sementara dikunci oleh broker dari saldo akun selama posisi terbuka.

Rumus sederhana margin:

`Margin = (Jumlah Lot × Ukuran Kontrak × Harga) ÷ Leverage`

Contoh pada XAU/USD harga **2.400,00**, ukuran kontrak **100 oz**, volume **0,01 lot**, dan leverage **1:100**:
`Margin = (0,01 × 100 × 2.400,00) ÷ 100 = $24,00`

**Penting:** Leverage **tidak mengubah besar untung atau rugi per pip**. Nilai untung/rugi sepenuhnya ditentukan oleh **ukuran lot** dan **jarak pergerakan harga**. Leverage tinggi hanya memperkecil jumlah margin yang dikunci, namun berbahaya jika disalahgunakan untuk membuka lot terlalu besar.

## 3. Balance, Equity, Free Margin, dan Margin Level
Di jendela *Trade* MT5 terdapat empat indikator kondisi akun yang saling berkaitan:

| Istilah | Pengertian |
| --- | --- |
| **Balance** | Saldo akun dari transaksi yang **sudah ditutup** (*realized*). Tidak ikut naik-turun selama posisi masih berjalan. |
| **Equity** | Nilai akun **saat ini secara nyata**: `Balance + Profit/Loss Berjalan`. |
| **Free Margin** | Sisa dana yang masih bebas untuk menahan kerugian atau membuka posisi baru: `Equity − Margin`. |
| **Margin Level** | Rasio ketahanan akun dalam persen: `(Equity ÷ Margin) × 100%`. |

Ketika posisi sedang rugi berjalan (*floating minus*), angka **Equity** dan **Free Margin** akan terus turun meskipun **Balance** masih terlihat utuh. Jika **Margin Level** turun melewati batas *Stop Out* broker (biasanya 20%–50%), broker akan menutup posisi secara paksa untuk mencegah saldo menjadi negatif.

## 4. Contoh Hubungan Lot, Jarak Harga, dan Risiko
Misalkan sebuah akun memiliki **Balance $1.000** dengan risiko maksimal **1% per transaksi ($10,00)**:
- Jika jarak *Stop Loss* adalah **$2,00** (20 pip):
  - Memakai **0,10 lot** → kerugian = `0,10 × 100 × $2,00 = $20,00` (terlalu besar, 2% akun).
  - Memakai **0,05 lot** → kerugian = `0,05 × 100 × $2,00 = $10,00` (tepat **1%** akun).
- Jika jarak *Stop Loss* melebar menjadi **$5,00** (50 pip):
  - Untuk tetap merisikokan **$10,00**, ukuran lot harus diperkecil menjadi **0,02 lot** (`0,02 × 100 × $5,00 = $10,00`).

Jadi, **ukuran lot tidak boleh selalu tetap**, melainkan disesuaikan dengan jarak *Stop Loss* agar nilai risiko uang tetap terkendali.

## Ada yang keliru di layar ini

Kita pindah ke akun simulasi lain. Saya akan memberikan tiket transaksi dan satu tangkapan layar. Saya sengaja salah menyalin **satu angka** di bagian akun. Tugas kamu mencari angka itu dan membuktikan koreksinya.

Akun ini dimulai dengan 600,00 USD. Tidak ada transaksi lain. Ukuran kontraknya tetap 100 troy ounce per lot dan leverage 1:100.

| XAU/USD · SELL 0,04 lot | Bid | Ask |
|---|---:|---:|
| 10.05 · Buka posisi | 2.450,00 | 2.450,20 |
| 10.08 · Posisi masih terbuka | 2.450,55 | 2.450,75 |

| Salinan layar pukul 10.08 | USD |
|---|---:|
| Balance | 600,00 |
| Hasil posisi terbuka | −3,00 |
| Equity | 597,00 |
| Margin | 98,00 |
| Free Margin | 502,00 |

Sebelum membuka pembahasan, kerjakan tiga hal berikut.

1. Tulis harga jual dan harga yang diperlukan untuk membeli kembali. Hitung selisihnya dalam pip dan dalam uang.
2. Temukan satu angka yang keliru. Jelaskan bagaimana orang yang menyalinnya bisa sampai pada angka itu.
3. Kalau seluruh posisi ditutup sekarang, berapa balance, equity, margin dan free margin sesudahnya?

<details>
<summary>Ikuti pemeriksaan saya dari tiket sampai saldo akhir</summary>

**Harga transaksi.** Saya menjual di Bid 2.450,00. Agar SELL itu selesai, saya perlu membeli kembali di Ask 2.450,75. Selisihnya −0,75 USD per troy ounce atau −7,5 pip. Posisi 0,04 lot mewakili 4 troy ounce, jadi hasil berjalan **−3,00 USD**.

Kalau hasilmu −2,20 USD, coba lihat apakah kamu memilih Bid 2.450,55 sebagai harga keluar. Kamu sudah menghitung jumlah emas dengan tepat. Untuk menutup SELL, pindahkan pilihan harga kedua ke Ask.

**Pemeriksaan akun.** Balance masih 600,00. Dikurangi kerugian berjalan 3,00, equity menjadi 597,00. Nilai posisi saat dibuka 4 × 2.450,00 = 9.800,00 USD. Marginnya 9.800,00 ÷ 100 = 98,00 USD.

Saya mendapat 502,00 dengan mengurangi margin dari balance. Sekarang kamu tahu apa yang terlewat. Koreksi baris **Free Margin** menjadi **597,00 − 98,00 = 499,00 USD**.

**Saat ditutup.** Kerugian tiga dolar masuk ke balance. Margin kembali nol. Balance, equity dan free margin sekarang sama-sama **597,00 USD**.

</details>

### Uji lagi tanpa melihat jawaban tadi

Kembali ke tiket SELL yang masih terbuka. Kamu boleh memilih salah satu percobaan dulu, lalu kembalikan tiket ke kondisi awal sebelum mencoba yang lain.

- **Ubah leverage saja.** Gunakan 1:500. Harga dan volume tetap seperti pada pukul 10.08. Sebutkan dua baris di bagian akun yang berubah beserta nilai barunya.
- **Ubah harga saja.** Gunakan kembali 1:100. Kali ini Bid 2.449,05 dan Ask 2.449,25. Tentukan hasil berjalan, equity dan free margin. Berapa balance selama SELL masih terbuka?

<details>
<summary>Bandingkan kedua percobaan</summary>

| USD | Leverage berubah | Harga berubah |
|---|---:|---:|
| Balance | 600,00 | 600,00 |
| Hasil posisi terbuka | −3,00 | +3,00 |
| Equity | 597,00 | 603,00 |
| Margin | 19,60 | 98,00 |
| Free Margin | 577,40 | 505,00 |

Pada percobaan pertama, bagi 9.800,00 dengan 500. Jaminannya tinggal 19,60. Dari equity 597,00, tersisa 577,40. Hanya margin dan free margin yang berubah.

Pada percobaan kedua, kita bisa membeli kembali 0,75 lebih murah untuk setiap troy ounce. Kita masih memegang 4 troy ounce dalam kontrak, jadi hasilnya +3,00. Di simulator ini margin tetap memakai harga masuk. Free margin menjadi 603,00 − 98,00 = 505,00 USD.

Kalau balance kamu tulis 603,00, coba cari kapan kita menekan tombol tutup pada percobaan kedua. Kita baru mengubah harga. Keuntungan itu masih berjalan.

</details>

## Uji paham

Gunakan spesifikasi simulasi yang sama. Catat satu poin untuk setiap jawaban benar.

**1.** Kamu membuka posisi emas 0,03 lot. Dari harga masuk sampai harga keluar, pergerakan 4 pip menguntungkan posisimu. Berapa hasilnya dalam USD?

- **A.** +0,40
- **B.** +1,20
- **C.** +4,00

<details>
<summary>Periksa jawaban 1</summary>

**B.** Empat pip berarti 0,40 per troy ounce. Volume 0,03 lot mewakili 3 troy ounce. Jadi hasilnya 3 × 0,40 = 1,20 USD.

</details>

**2.** Dua akun memperlihatkan balance 800,00 USD. Akun A tidak punya posisi. Akun B punya satu posisi dengan rugi berjalan 12,00 USD. Berapa equity akun B?

- **A.** 788,00 USD
- **B.** 800,00 USD
- **C.** 812,00 USD

<details>
<summary>Periksa jawaban 2</summary>

**A.** Hasil berjalan akun B bertanda negatif. Nilainya sudah memengaruhi equity walaupun balance kedua akun masih sama.

</details>

**3.** Nilai posisi saat dibuka 12.000,00 USD. Dengan leverage 1:200 dalam model latihan, berapa jaminan yang digunakan?

- **A.** 120,00 USD
- **B.** 200,00 USD
- **C.** 60,00 USD

<details>
<summary>Periksa jawaban 3</summary>

**C.** Setiap 200 USD nilai posisi memerlukan 1 USD jaminan. Bagi 12.000,00 dengan 200. Angka 200 di sini adalah pembagi.

</details>

**4.** Equity 720,00 USD sudah mencakup laba berjalan 20,00 USD. Margin 90,00 USD. Berapa free margin?

- **A.** 610,00 USD
- **B.** 630,00 USD
- **C.** 650,00 USD

<details>
<summary>Periksa jawaban 4</summary>

**B.** Kurangi 720,00 dengan 90,00. Dua puluh dolar tadi sudah ikut membentuk equity.

</details>

**5.** Dua posisi BUY memakai kontrak, volume dan harga masuk yang sama. Keduanya ditutup pada Bid yang sama. Leverage akun kedua lima kali lebih tinggi. Apa yang berbeda dalam simulasi ini?

- **A.** Akun kedua memakai jaminan lebih kecil selama posisi terbuka.
- **B.** Akun kedua mendapat lima kali lebih banyak pip.
- **C.** Setiap pip di akun kedua bernilai lima kali lebih besar.

<details>
<summary>Periksa jawaban 5</summary>

**A.** Jarak harga menentukan jumlah pip. Volume dan ukuran kontrak menentukan nilai uang per pip. Dalam percobaan ini hanya pembagi untuk menghitung margin yang berubah.

</details>

Empat jawaban benar dari lima memenuhi ambang teori. Untuk praktik, coba jelaskan kesalahan angka 502,00 tanpa melihat pembahasan. Lalu tunjukkan kenapa mengubah leverage bisa membuat free margin bertambah saat posisi masih rugi tiga dolar.

## Saya sudah mengisi volume. Apakah saya sudah membeli?

Sekarang kita kembali ke HP kamu. Saya siapkan satu layar simulasi seperti ini.

| XAU/USD | Harga |
|---|---:|
| Bid | 2.415,00 |
| Ask | 2.415,20 |

Kamu sudah mengisi volume **0,01 lot**. Kamu tahu berapa nilai satu pip, dan kamu sudah memeriksa jaminan yang diperlukan. Tapi kali ini kamu punya satu permintaan.

> “Saya mau beli kalau Ask turun ke 2.414,20. Kalau tidak sampai ke sana, saya tidak mau punya posisi.”

Coba baca lagi angka di kolom volume. Di bagian mana dari tulisan **0,01 lot** itu broker bisa mengetahui bahwa kamu ingin menunggu harga turun dulu?

Di Bab 04 kita kembali ke layar yang sama. Kita akan membedakan instruksi untuk membeli sekarang dari instruksi untuk menunggu harga tertentu, lalu memeriksa apa yang benar-benar tercatat di akun.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

**Tampilan HP.** Pertahankan tiket di atas ringkasan akun. Sediakan jeda 09.10, 09.12 dan 09.14 WITA tanpa membuka harga berikutnya. Tampilkan perubahan hasil berjalan dan balance pada dua keadaan terpisah saat menutup posisi. Bila pembaca memilih tutup di 09.12, akhiri posisi itu. Untuk melihat 09.14 dengan posisi terbuka, mulai ulang dari keadaan sebelum ditutup. Jangan memberi nilai untuk keputusan menahan atau menutup pada contoh ini.

**Interaksi.** Pada dua percobaan awal, kunci harga dan ubah hanya satu pengaturan per salinan akun. Minta pembaca memilih baris yang akan berubah sebelum membuka nilainya. Pada latihan mandiri, simpan pilihan kedua harga, hasil dalam pip dan USD, baris yang dikoreksi, nilai pengganti dan keadaan setelah ditutup. Angka 502,00 sengaja salah hanya di salinan soal. Jangan mengubah perhitungan akun untuk menampilkannya.

**Umpan balik.** Jika peserta memilih sisi harga yang keliru, kembali ke penutupan SELL di Bab 02. Jika jumlah pip benar tetapi nominal salah, buka lagi ukuran kontrak. Jika hasil berjalan dihitung dua kali, cocokkan keadaan sebelum dan sesudah tutup. Jika leverage dianggap mengubah nilai pip, ulangi dua tiket dengan margin sama. Nilai praktik terpisah dari kuis teori.

**Batas model.** Ikuti mesin akun simulasi pro.499. Gunakan 100 troy ounce per lot, 10 pip per perubahan harga 1,00, margin berdasarkan harga masuk dan pembulatan uang ke sen. Untuk dua harga transaksi dari Bab 02, gunakan Ask masuk dan Bid keluar yang sudah diketahui. Jangan mengurangi spread lagi. Pada input harga tengah mesin, sesuaikan dengan setengah spread simulasi agar sisi eksekusi tepat. Akun latihan ini tidak memiliki kredit, dana diblokir, transaksi lain atau biaya tambahan. Spesifikasi, leverage yang tersedia, aturan jaminan dan perhitungan akun riil mengikuti broker. Angka latihan tidak menyatakan ukuran posisi atau leverage yang dianjurkan.

**Rujukan**

- [Amy FX Pro · Mesin simulasi akun](../../../app/src/main/assets/apps/shared/account-sim-engine.js)
- [Aturan Academy · Biaya dan pengelolaan posisi](../ACADEMY_TRADING_RULES.md)
- [MetaTrader 5 Android · Ukuran kontrak di properti simbol](https://www.metatrader5.com/en/mobile-trading/android/help/quotes)
- [MetaTrader 5 Android · Balance, equity, margin dan free margin](https://www.metatrader5.com/en/mobile-trading/android/help/trade)
- [MetaTrader 5 · Perhitungan margin kontrak dengan leverage dan pengecualiannya](https://www.metatrader5.com/en/terminal/help/trading_advanced/margin_forex)
- [MQL5 · Ketentuan margin dan penutupan otomatis](https://www.mql5.com/en/book/automation/account/account_margin)
- [ASIC Moneysmart · Risiko leverage pada CFD](https://moneysmart.gov.au/complex-investment-products/contracts-for-difference-cfds)

</details>
