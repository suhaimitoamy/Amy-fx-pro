# Bab 03 · Sama-sama dapat 5 pip. Kenapa hasilnya beda?

[Belajar](../ACADEMY_CURRICULUM.md) · Level 1 · Fondasi trading · Lot, leverage, margin, balance dan equity

> Kita memakai dua akun simulasi XAU/USD dalam USD. Semua harga rekaan dan waktu dalam WITA. Harga beli dan jual sudah memperhitungkan spread. Kita kesampingkan komisi, biaya inap dan selisih eksekusi agar bisa mengikuti perubahan akun satu per satu.

## Kita buka hasil transaksi

Ini dua transaksi yang kita tinggalkan di akhir [Bab 02](02-bid-ask-spread-pip-dan-point.md). Saya sudah membuka hasilnya di baris terakhir. Coba perhatikan baris mana yang pertama kali membuat catatan kita berbeda.

| Catatan BUY | HP kamu | HP saya |
|---|---:|---:|
| Beli pukul 09.10 | 2.415,20 | 2.415,20 |
| Jual kembali pukul 09.14 | 2.415,70 | 2.415,70 |
| Selisih | +5 pip | +5 pip |
| Volume | 0,01 lot | 0,10 lot |
| Hasil | **+0,50 USD** | **+5,00 USD** |

Kalau saya menutupi dua baris terakhir dan hanya memperlihatkan chart, bisakah kamu membedakan transaksi kita?

Bahkan kalau kamu tahu persis kapan kita masuk dan keluar, kamu masih akan melihat perjalanan harga yang sama. Di Bab 01, temanmu mengira kalau emas turun dua dolar, posisi SELL miliknya pasti menghasilkan dua dolar. Sekarang kita punya informasi yang waktu itu belum dia berikan. Kita tahu ukuran posisinya.

Mari kita cari tahu bagaimana angka **0,01** di HP kamu akhirnya menjadi **0,50 dolar**.

## Satu lot mewakili berapa banyak emas?

Di Bab 02 kita membuka *Properties* untuk memeriksa jumlah angka di belakang koma. Sekarang buka lagi rincian simbol yang sama. Kali ini cari tulisan **Contract size** atau ukuran kontrak.

Di simulator Amy FX Pro, kita memakai ukuran kontrak berikut.

> XAU/USD · 1,00 lot mewakili 100 troy ounce emas.

*Lot* adalah satuan untuk menyatakan ukuran posisi. Ukuran kontrak memberi tahu kita berapa banyak unit yang diwakili satu lot. Ingat kontrak selisih harga dari Bab 01? Kita memakai jumlah emas itu untuk menghitung pengaruh perubahan harga pada akun. Kita tidak menerima emas batangan.

Coba baca 0,01 lot sebagai seperseratus lot. Kalau satu lot penuh mewakili 100 troy ounce, berapa banyak yang diwakili seperseratusnya?

**0,01 × 100 = 1 troy ounce.**

Sekarang giliran HP saya. 0,10 lot itu sepersepuluh lot. Sepersepuluh dari 100 berarti **10 troy ounce**.

Kita sudah tahu harga naik dari 2.415,20 ke 2.415,70. Selisihnya 0,50 USD untuk **setiap** troy ounce. Kata “setiap” itu yang tadi belum kita pakai.

- Posisi kamu mewakili 1 troy ounce. Kamu mendapat 1 × 0,50 = **0,50 USD**.
- Posisi saya mewakili 10 troy ounce. Saya mendapat 10 × 0,50 = **5,00 USD**.

Kamu bisa mulai dari pip juga. Dalam pelajaran kita, 1 pip emas berarti perubahan harga 0,10 USD per troy ounce. Pada volume kamu, setiap pip mengubah hasil sebesar 0,10 USD. Pada volume saya, setiap pip mengubah hasil sebesar 1,00 USD.

Sekarang coba jawab tanpa melihat kolom hasil. Kalau saya mengecilkan volume saya menjadi **0,02 lot**, lalu mengulang transaksi yang sama, berapa hasil saya untuk 5 pip tadi?

<details>
<summary>Periksa dari jumlah emas yang diwakili</summary>

0,02 lot mewakili 2 troy ounce. Setiap pip mengubah hasil sebesar 2 × 0,10 = 0,20 USD. Lima pip menghasilkan **1,00 USD**.

Kalau jawabanmu 0,20 USD, kamu sudah menemukan nilai satu pip untuk posisi itu. Masih ada empat pip lagi yang belum ikut kamu hitung.

</details>

Saya ingin kamu menyimpan satu kebiasaan dari sini. Saat melihat angka lot di tangkapan layar orang lain, cari juga ukuran kontraknya. Kita bisa menghitung cepat tadi karena kedua akun memakai spesifikasi yang sama. Kalau spesifikasinya belum diketahui, angka lot saja belum cukup.

## Kita putar ulang empat menit itu

Tadi kita langsung membuka hasil akhirnya. Sekarang saya ingin memperlihatkan apa yang terjadi pada uang di akun saya **sebelum** transaksi selesai.

Kita pakai HP saya saja. Volume tetap 0,10 lot. Saldo awal 1.000,00 USD. Hanya ada satu posisi dan tidak ada setoran atau penarikan selama latihan. Saya tambahkan satu titik pengamatan di tengah perjalanan tadi.

Pukul 09.10 saya membeli di Ask 2.415,20. Saat itu Bid masih 2.415,00. Coba ingat lagi, kalau langsung saya tutup, angka mana yang saya dapat?

Saya akan menjual kembali di 2.415,00. Selisihnya −0,20 per troy ounce. Karena posisi saya mewakili 10 troy ounce, layar langsung menunjukkan **−2,00 USD**.

Sekarang lihat bagian akun di bawah posisi itu.

| Pukul 09.10 · Sesaat setelah BUY | USD |
|---|---:|
| Balance | 1.000,00 |
| Hasil posisi terbuka | −2,00 |
| Equity | 998,00 |

“Kalau tadi sudah minus dua dolar, kenapa saldo saya masih seribu?”

Coba bayangkan kamu menekan tombol tutup tepat saat itu. Dengan asumsi harga tidak berubah, berapa yang akan tersisa di akun?

998,00 USD. Kamu baru saja membaca arti *equity* dari layar itu.

**Balance** menunjukkan saldo yang sudah dibukukan. Selama BUY kita masih terbuka, hasilnya masih bisa berubah. Angka yang bergerak itu disebut *floating profit/loss*, yaitu laba atau rugi berjalan.

**Equity** menunjukkan nilai akun saat ini setelah memperhitungkan hasil yang masih berjalan. Dalam simulasi kita, cukup tambahkan hasil berjalan beserta tandanya ke balance.

Saya majukan waktunya dua menit. Bid sekarang **2.414,70**. Jangan tutup posisinya dulu.

Coba isi sendiri tiga baris tadi. Mulailah dari harga yang saya bayar saat membeli. Kalau kamu memilih 2.415,00 sebagai titik awal, lihat lagi sisi harga yang kita pakai untuk membuka BUY.

<details>
<summary>Lihat akun pukul 09.12</summary>

Harga jual sekarang 2.414,70. Harga beli tadi 2.415,20. Selisihnya −0,50 per troy ounce, sehingga hasil berjalan saya −0,50 × 10 = **−5,00 USD**.

| Pukul 09.12 · BUY masih terbuka | USD |
|---|---:|
| Balance | 1.000,00 |
| Hasil posisi terbuka | −5,00 |
| Equity | 995,00 |

Kalau kamu mendapat 993,00, coba ceritakan dari mana angka itu datang. Mungkin kamu mulai dari 998,00 lalu mengurangi 5,00 lagi.

Perhatikan bahwa −5,00 adalah seluruh selisih sejak saya membeli. Dua dolar yang terlihat pukul 09.10 sudah termasuk di dalamnya. Dari 09.10 ke 09.12, nilai akun saya berkurang lagi sebesar tiga dolar.

</details>

## Tepat sebelum dan sesudah saya menutup posisi

Pukul 09.14 Bid mencapai 2.415,70. Kita sudah tahu hasilnya dari tabel pertama. Sekarang saya ingin kamu memperhatikan sesuatu yang lebih kecil. Saya akan menghentikan layar tepat sebelum saya menutup BUY, lalu sekali lagi sesudahnya. Harga tetap sama.

| Tepat sebelum ditutup | USD |
|---|---:|
| Balance | 1.000,00 |
| Hasil posisi terbuka | +5,00 |
| Equity | 1.005,00 |

Kalau keuntungan lima dolar itu sekarang masuk ke balance, apakah equity ikut naik lagi menjadi 1.010,00?

<details>
<summary>Tutup BUY dan bandingkan kedua layar</summary>

| USD | Sebelum | Sesudah |
|---|---:|---:|
| Balance | 1.000,00 | 1.005,00 |
| Hasil posisi terbuka | +5,00 | 0,00 |
| Equity | 1.005,00 | 1.005,00 |

Ikuti lima dolarnya. Sebelum ditutup, kamu menemukannya di hasil berjalan. Sesudah ditutup, kamu menemukannya di balance. Kalau kamu menambahkannya lagi ke equity, keuntungan yang sama akan tercatat dua kali.

Sekarang mundur ke pukul 09.12. Kalau saya menutup posisi saat rugi lima dolar, balance saya menjadi **995,00 USD**. Hasil berjalan kembali nol dan equity tetap 995,00 USD. Pada jalur itu posisi saya sudah selesai. Kenaikan pukul 09.14 tidak lagi mengubah akun saya.

</details>

Kita bisa melihat harga pukul 09.14 karena ini pemutaran ulang. Saat berada di pukul 09.12, kamu belum tahu apa yang akan terjadi dua menit kemudian. Dari angka 995,00 kita bisa menjelaskan kondisi akun saat itu. Angka tersebut tidak memberi tahu kita apakah harga akan kembali naik.

## Bagaimana saldo seribu dolar bisa membuka posisi sebesar itu?

Sekarang coba periksa lagi ukuran posisi saya. Tadi saya membeli di 2.415,20 dan posisi saya mewakili 10 troy ounce. Kalau saya kalikan keduanya, hasilnya **24.152,00 USD**. Coba bandingkan dengan saldo awal saya.

Dari mana datangnya dua puluh empat ribu dolar itu?

Kamu tidak akan menemukannya di riwayat setoran. Angka itu adalah nilai emas yang menjadi dasar perhitungan kontrak saya saat masuk. Untuk membuka posisi dalam model ini, sebagian dana akun dipakai sebagai jaminan. Di layar akun, jaminan yang sedang digunakan itu disebut **margin**.

Sekarang saya buka satu pengaturan yang tadi belum kita perlukan. *Leverage* akun simulasi saya **1:100**. Untuk kontrak latihan ini, setiap 100 USD nilai posisi membutuhkan 1 USD jaminan. Jadi berapa bagian dari dana akun yang digunakan?

24.152,00 ÷ 100 = **241,52 USD**.

Mari kembali ke layar pukul 09.12, saat BUY saya masih rugi lima dolar. Saya buka dua baris lagi.

| Pukul 09.12 · BUY 0,10 lot | USD |
|---|---:|
| Balance | 1.000,00 |
| Hasil posisi terbuka | −5,00 |
| Equity | 995,00 |
| Margin | 241,52 |
| Free Margin | 753,48 |

Coba tunjuk angka yang menunjukkan berapa kerugian saya saat itu. Kalau kamu menunjuk 241,52, lihat apa yang terjadi ketika saya menutup posisi di Bid 2.414,70.

<details>
<summary>Tutup posisi di 2.414,70 dan perhatikan jaminannya</summary>

| USD | Sebelum | Sesudah |
|---|---:|---:|
| Balance | 1.000,00 | 995,00 |
| Equity | 995,00 | 995,00 |
| Margin | 241,52 | 0,00 |
| Free Margin | 753,48 | 995,00 |

Posisi sudah ditutup. Jaminan untuk posisi itu tidak diperlukan lagi. Yang mengurangi saldo saya hanya kerugian 5,00 USD.

*Free margin* adalah bagian equity yang masih tersedia setelah memperhitungkan margin yang digunakan. Saat posisi terbuka tadi, 995,00 − 241,52 = **753,48 USD**. Ketika seluruh jaminan dilepas, free margin kembali sama dengan equity karena tidak ada posisi atau pesanan lain.

Kalau kamu mengurangi margin langsung dari balance dan mendapat 758,48, lihat lagi lima dolar yang masih mengambang sebelum posisi ditutup. Itu sebabnya kita mulai dari equity.

</details>

Margin juga tidak menetapkan batas kerugian posisi. Kalau harga terus bergerak melawan BUY, kerugian bisa melebihi jaminan posisi tersebut. Pada akun riil, broker bisa menutup posisi secara otomatis ketika kondisi margin akun mencapai batas yang ditetapkan. Kita tidak menggunakan satu angka batas untuk semua broker.

## Kita ubah satu angka setiap kali

Saya kembalikan simulator ke pukul 09.12, sebelum posisi ditutup. Kita buat beberapa salinan transaksi dari awal. Di semua salinan, harga beli 2.415,20 dan Bid sekarang 2.414,70. Saldo awal tetap 1.000,00 USD.

### Percobaan pertama · Ubah volume

Biarkan leverage di 1:100. Geser volume dari 0,01 ke 0,10 lot. Menurut kamu, baris mana yang ikut membesar sepuluh kali lipat? Apakah balance ikut berubah?

<details>
<summary>Bandingkan ukuran posisi pada harga yang sama</summary>

| Akun simulasi | 0,01 lot | 0,10 lot |
|---|---:|---:|
| Jumlah troy ounce | 1 | 10 |
| Selisih harga | −5 pip | −5 pip |
| Hasil berjalan (USD) | −0,50 | −5,00 |
| Balance (USD) | 1.000,00 | 1.000,00 |
| Equity (USD) | 999,50 | 995,00 |
| Margin (USD) | 24,15 | 241,52 |
| Free Margin (USD) | 975,35 | 753,48 |

Posisi kedua mewakili sepuluh kali lebih banyak emas. Nilai uang per pip dan besarnya kerugian ikut menjadi sepuluh kali lipat. Jaminan juga mengikuti ukuran posisi. Di layar, nilai uang dibulatkan sampai dua angka di belakang koma.

Di awal bab kita melihat volume besar memperbesar keuntungan. Di sini volume yang sama memperbesar kerugian, padahal jaraknya tetap lima pip.

</details>

### Percobaan kedua · Kunci volume, ubah leverage

Pertahankan 0,10 lot. Kita bandingkan dua akun simulasi dengan leverage 1:100 dan 1:500. Sebelum membuka tabel, coba pilih apa yang menurutmu terjadi pada kerugian lima dolar tadi.

- Kerugian menjadi 25 dolar.
- Kerugian tetap 5 dolar.
- Kerugian mengecil menjadi 1 dolar.

<details>
<summary>Periksa jumlah emas yang masih diwakili posisi kita</summary>

| Akun simulasi | 1:100 | 1:500 |
|---|---:|---:|
| Volume | 0,10 lot | 0,10 lot |
| Jumlah troy ounce | 10 | 10 |
| Hasil berjalan (USD) | −5,00 | −5,00 |
| Equity (USD) | 995,00 | 995,00 |
| Margin (USD) | 241,52 | 48,30 |
| Free Margin (USD) | 753,48 | 946,70 |

Saat menghitung kerugian tadi, kita mengalikan 0,50 dengan 10 troy ounce. Coba tunjuk bagian mana dari perkalian itu yang berubah ketika kita mengganti leverage.

Tidak ada. Kita masih memegang posisi dengan ukuran yang sama. Kerugian tetap **5,00 USD**.

Angka 500 baru kita pakai ketika menghitung jaminan. Nilai posisi saat masuk 24.152,00 USD. Dibagi 500, hasilnya 48,304 USD, ditampilkan sebagai **48,30 USD**. Karena lebih sedikit dana yang digunakan sebagai jaminan, free margin bertambah. Equity kedua akun tetap sama.

</details>

“Kalau begitu, kenapa orang bilang leverage tinggi bisa berbahaya?”

Saya ingin kamu melihat dua tiket berikut. Perhatikan apa yang bisa dilakukan seseorang ketika kebutuhan jaminannya mengecil.

| Tiket | A | B |
|---|---:|---:|
| Leverage | 1:100 | 1:500 |
| Volume | 0,02 lot | 0,10 lot |
| Margin | 48,30 USD | 48,30 USD |

Kedua tiket memakai harga yang sama seperti tadi. Kalau kamu hanya melihat jaminannya, kedua posisi tampak sama besar. Sekarang tutup baris margin dengan jari. Dari dua baris yang tersisa, mana yang kamu perlukan untuk menghitung dampak penurunan lima pip?

<details>
<summary>Buka hasil tiket A dan B</summary>

Tiket A mewakili 2 troy ounce. Turun 0,50 per troy ounce berarti **rugi 1,00 USD**.

Tiket B mewakili 10 troy ounce. Turun 0,50 per troy ounce berarti **rugi 5,00 USD**.

Dengan jaminan yang sama, akun B bisa membuka posisi lima kali lebih besar dalam simulasi ini. Begitu kita menggunakan kelonggaran itu untuk memperbesar volume, setiap pip ikut membawa dampak yang lebih besar ke akun.

</details>

Sekarang kamu tahu kenapa saya tidak memakai angka free margin untuk memutuskan berapa lot yang layak dibuka. Angka itu menjelaskan dana yang masih tersedia untuk jaminan. Berapa kerugian yang sanggup kita tanggung adalah pertanyaan tersendiri. Kita akan menghitung ukuran posisi berdasarkan batas risiko ketika sudah belajar menentukan di mana sebuah rencana harus dibatalkan.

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
