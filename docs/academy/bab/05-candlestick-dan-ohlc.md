# Bab 05 · Dua perjalanan harga, satu bentuk candle

[Belajar](../ACADEMY_CURRICULUM.md) · Level 1 · Fondasi trading · Candlestick dan OHLC

> Kita memakai rekaman Bid XAU/USD rekaan dari [Bab 04](04-market-limit-dan-stop-di-mt5.md). Semua jam dalam WITA. Tujuh baris di bawah adalah seluruh pembaruan Bid yang diterima simulator selama menit itu.

## Empat angka yang boleh kamu bawa

Kalau kamu masih menyimpan jawaban dari bab sebelumnya, taruh di samping tabel ini. Kali ini saya yang akan mencoba menggambar perjalanan harga dari catatanmu.

| WITA | Bid |
|---|---:|
| 09.20.00 | 2.415,00 |
| 09.20.12 | 2.414,55 |
| 09.20.21 | 2.414,20 |
| 09.20.26 | 2.414,00 |
| 09.20.31 | 2.413,95 |
| 09.20.43 | 2.415,30 |
| 09.20.58 | 2.414,80 |

Kamu hanya boleh mengirim empat angka ke HP saya. Saya perlu tahu harga pertama, harga tertinggi, harga terendah dan harga terakhir pada menit yang sudah selesai itu.

Dari tujuh baris tadi, mana yang bisa kamu hapus tanpa membuat saya kehilangan satu pun dari empat informasi itu?

<details>
<summary>Coret tiga baris dan periksa yang tersisa</summary>

Kamu bisa menghapus pembaruan detik ke-12, ke-21 dan ke-26. Mari beri nama pada empat angka yang tersisa.

| Yang saya minta | Istilah di chart | Bid |
|---|---|---:|
| Pertama | Open (O) | 2.415,00 |
| Tertinggi | High (H) | 2.415,30 |
| Terendah | Low (L) | 2.413,95 |
| Terakhir | Close (C) | 2.414,80 |

Kamu akan sering melihat keempatnya ditulis **OHLC**. Baca huruf itu sesuai urutan kolomnya. Coba lihat lagi jam di tabel pertama. Apakah huruf H mendahului L karena harga mencapai puncak lebih dulu?

Justru low tercatat pada detik ke-31, baru kemudian high pada detik ke-43. Huruf H selalu kita tulis sebelum L dalam singkatan OHLC, terlepas dari mana yang terjadi lebih dulu.

</details>

Ada yang menarik dari tiga baris yang kita coret. Detik ke-21 adalah saat Bid menyentuh garis Buy Limit milikmu. Di Bab 04, kita sengaja berhenti di sana. Sekarang baris itu bisa hilang dan gambar yang akan saya buat tetap sama.

Jadi sebelum melihat bentuknya, kamu sudah tahu ada informasi yang akan hilang. Mari kita lihat apa saja yang masih bisa dibaca.

## Gambar satu menit dengan tanganmu

Bayangkan di sisi kanan layar ada angka harga. Makin tinggi letak sebuah angka, makin mahal harga emasnya. Di tengah layar saya sisakan ruang selebar satu jari. Kita akan menggambar satu batang di situ. Batang itu disebut *candlestick*, sering disingkat *candle*.

### Langkah pertama · Tandai awal dan akhir

Letakkan ujung jarimu di 2.415,00. Itulah harga pertama. Sekarang cari 2.414,80. Untuk sampai ke harga terakhir, jarimu bergerak sedikit ke bawah.

Bayangkan kedua harga itu menjadi tepi atas dan bawah sebuah kotak. Isi ruang di antaranya. Bagian tebal yang baru kamu gambar disebut *body* atau badan candle.

Kalau saya menyembunyikan jam dan harga yang lain, apa yang bisa kamu ceritakan dari kedua tepi tadi?

<details>
<summary>Baca arah dan tinggi badan candle</summary>

Harga ditutup 0,20 USD per troy ounce lebih rendah daripada pembukaan. Selisih bertandanya −0,20. Tinggi kotak yang kamu gambar adalah **0,20** atau **2 pip**.

Kita menyebut candle ini *bearish* karena close lebih rendah dari open. Kalau close lebih tinggi dari open, kita menyebutnya *bullish*. Warna badan membantu kita membedakan keduanya. Warna bisa diatur, jadi periksa arti warna pada chart yang sedang kamu pakai.

Kalau saya hanya memberimu kotak tanpa warna, tanpa label O dan C, kamu bisa mengukur tingginya. Kamu belum tahu tepi mana yang menjadi awal.

</details>

### Langkah kedua · Cari bagian yang belum tergambar

Sekarang lihat kotak itu. Tepi atasnya 2.415,00. Pada detik ke-43 kita sempat melihat 2.415,30. Di mana kamu akan menaruh tambahan 0,30 tadi?

Tarik garis tipis dari tengah tepi atas kotak sampai ke 2.415,30. Lalu dari tepi bawah kotak di 2.414,80, tarik garis tipis ke bawah sampai 2.413,95.

Garis tipis yang menonjol keluar dari badan candle itu disebut *wick* atau sumbu. Saat kamu mendengar orang menyebut “ujung wick bawah”, arahkan perhatianmu ke harga paling rendah yang tercatat dalam periode itu.

| Urutan dari atas ke bawah | Harga | Bagian yang kamu gambar |
|---|---:|---|
| High | 2.415,30 | Ujung sumbu atas |
| Open | 2.415,00 | Tepi atas badan |
| Close | 2.414,80 | Tepi bawah badan |
| Low | 2.413,95 | Ujung sumbu bawah |

Sebelum kita lanjut, coba ukur sumbu bawah. Seorang teman mendapat 1,05 dari 2.415,00 dikurangi 2.413,95. Dia sudah memakai low yang benar. Sampai ke bagian mana jarinya bergerak terlalu jauh?

<details>
<summary>Berhenti tepat saat jarimu menyentuh badan</summary>

Dari low 2.413,95, kamu hanya perlu naik sampai **2.414,80**. Di situ badan candle sudah dimulai. Panjang sumbu bawah 0,85 atau 8,5 pip. Temanmu tadi ikut mengukur badan setinggi 0,20.

Sekarang kita bisa memeriksa seluruh gambar dengan dua cara.

- Dari ujung ke ujung, 2.415,30 − 2.413,95 = **1,35**.
- Dari tiga bagian yang digambar, 0,30 + 0,20 + 0,85 = **1,35**.

Jarak high ke low ini disebut rentang candle. Kalau hasil penjumlahanmu lebih besar, biasanya ada bagian yang ikut terukur dua kali.

</details>

Coba ceritakan menit itu kepada saya dalam satu kalimat. “Harga turun dua pip” dan “rentang harganya tiga belas setengah pip” bisa sama-sama benar. Yang pertama membandingkan awal dengan akhir. Yang kedua mengukur jarak antara dua harga terjauh.

Kalau ada orang bilang harga menempuh tepat 13,5 pip sepanjang menit itu, coba lihat lagi lintasan dari open turun ke low, naik ke high, lalu turun ke close. Jarak high ke low saja belum memperhitungkan semua perjalanan itu.

## Saya tukar tempat open dan close

Saya pertahankan high dan low. Sekarang harga mulai di 2.414,80 dan berakhir di 2.415,00.

Sebelum menggambar ulang, pilih bagian yang perlu diubah. Apakah ujung atasnya berpindah? Apakah panjang sumbu bawah berubah? Di tepi mana kamu sekarang menulis O?

<details>
<summary>Bandingkan kedua gambar pada skala yang sama</summary>

| Bagian | Gambar pertama | Gambar kedua |
|---|---|---|
| Tepi atas 2.415,00 | Open | Close |
| Tepi bawah 2.414,80 | Close | Open |
| Sumbu atas | 0,30 | 0,30 |
| Sumbu bawah | 0,85 | 0,85 |
| Arah badan | Bearish | Bullish |

Kotak dan kedua garis tipis tetap di tempat semula. Yang berpindah adalah label awal dan akhir. Kalau warna mengikuti arah candle, warnanya ikut berganti.

Itu sebabnya saya mengajak kamu mencari **tepi badan** sebelum mengukur wick. Pada candle bullish, sumbu bawah berakhir di open. Pada candle bearish tadi, sumbu bawah berakhir di close.

</details>

Bagaimana kalau open dan close sama? Kedua tepi bertemu. Badannya bisa terlihat seperti garis mendatar meskipun selama satu menit harga sempat bergerak jauh. Sebaliknya, jika harga dibuka tepat di low dan ditutup tepat di high, seluruh rentang terisi badan. Kamu tidak perlu menggambar sumbu tambahan di kedua ujungnya.

## Hentikan rekaman sebelum menitnya selesai

Kita kembali ke rekaman asli. Saya putar mundur sampai **09.20.31**. Anggap kamu baru membuka HP saat itu. Kita sembunyikan semua harga sesudahnya.

| Yang sudah terlihat | Bid |
|---|---:|
| Harga pertama | 2.415,00 |
| Tertinggi sejauh ini | 2.415,00 |
| Terendah sejauh ini | 2.413,95 |
| Harga terbaru | 2.413,95 |

Coba gambar candle-nya sekarang. Badannya turun dari 2.415,00 sampai 2.413,95. Tidak ada sumbu bawah. Di layar temanmu yang melihat hasil akhir, bagian bawah itu justru berupa sumbu panjang.

Apakah salah satu HP menampilkan data yang keliru?

<details>
<summary>Majukan waktu dua belas detik</summary>

Pukul **09.20.43**, Bid terbaru 2.415,30. Open masih 2.415,00. High sekarang 2.415,30. Low tetap 2.413,95.

Coba pindahkan tepi badan yang mengikuti harga terbaru. Tadi tepi itu ada di bawah open. Sekarang sudah berada di atasnya. Badan yang semula turun berubah menjadi badan naik. Garis dari 2.413,95 sampai 2.415,00 sekarang menjadi sumbu bawah.

Kedua HP memperlihatkan tahap yang berbeda dari candle yang sama. Saat periode masih berjalan, kolom close mengikuti harga terbaru. Kita baru bisa menetapkan close akhir setelah periodenya selesai.

</details>

Di titik ini, saya ingin kamu memisahkan bagian yang bisa berubah dari bagian yang sudah terkunci. Jika satu pembaruan baru masuk sebelum menit berakhir, mungkinkah high turun lagi ke 2.415,10? Bisakah low naik ke 2.414,50? Bagaimana dengan close sementara?

<details>
<summary>Periksa dengan satu pembaruan terakhir</summary>

Pukul **09.20.58**, Bid turun ke 2.414,80.

| WITA | High | Low | Close sementara |
|---|---:|---:|---:|
| 09.20.31 | 2.415,00 | 2.413,95 | 2.413,95 |
| 09.20.43 | 2.415,30 | 2.413,95 | 2.415,30 |
| 09.20.58 | 2.415,30 | 2.413,95 | 2.414,80 |

High tetap menyimpan harga tertinggi yang sudah terjadi. High hanya bisa bertahan atau bertambah. Low hanya bisa bertahan atau turun. Harga terbaru bisa bergerak ke kedua arah. Open tetap selama kita mengikuti periode dan sumber data yang sama tanpa koreksi data.

Masih ada dua detik sebelum 09.21.00. Kamu yang sedang menonton pada 09.20.58 belum tahu apakah pembaruan lain akan muncul. Setelah waktu memasuki menit berikutnya, kita periksa rekamannya. Tidak ada harga lain yang masuk pada menit tadi. Karena itu **2.414,80** menjadi close akhirnya.

</details>

Ada perbedaan kecil antara mengatakan “harga sekarang di atas open” dan “candle sudah ditutup di atas open”. Pada 09.20.43, pernyataan pertama benar. Kalau kamu menuliskan pernyataan kedua di jurnal pada detik itu, kamu telah mencatat hasil sebelum waktunya.

## Bisakah kamu mengenali rekaman yang asli?

Saya menyiapkan satu rekaman pembanding. Kali ini saya hanya menunjukkan empat harga secara berurutan dari tiap rekaman. Angka di antara titik-titik ini tidak melewati kedua batasnya.

| Urutan waktu | Rekaman A | Rekaman B |
|---|---:|---:|
| Harga pertama | 2.415,00 | 2.415,00 |
| Titik berikutnya | 2.413,95 | 2.415,30 |
| Titik berikutnya lagi | 2.415,30 | 2.413,95 |
| Harga terakhir | 2.414,80 | 2.414,80 |

Gambar candle untuk A. Lalu coba ubah gambar itu supaya cocok dengan B.

Apa yang harus kamu pindahkan?

<details>
<summary>Tumpuk hasil kedua gambar</summary>

Tidak ada yang perlu kamu pindahkan. Open dan close membentuk badan yang sama. High dan low juga sama. Seluruh gambar berhimpit.

Kita tahu A cocok dengan urutan asli karena kita masih punya catatan waktu dari Bab 04. Kalau saya hapus rekaman dan hanya menyisakan candle, bukti urutannya ikut hilang.

Sekarang ingat kembali Buy Limit kita. Bahkan untuk menjawab apakah Ask sudah menyentuh 2.414,20, kamu masih perlu melihat sisi Ask. Satu candle Bid ini tidak menyimpan seluruh perubahan spread ataupun catatan transaksi broker.

</details>

Jadi saat melihat sumbu bawah panjang, kamu bisa mengatakan harga sempat berada jauh di bawah badan lalu pada akhir periode berada lebih tinggi dari low itu. Kamu belum tahu berapa kali harga kembali ke sana, siapa yang membeli, atau ke mana harga bergerak sesudahnya.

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

- [MetaTrader 5 · Pembentukan bar satu menit dari kuotasi](https://www.metatrader5.com/en/terminal/help/trading_advanced/price_data)
- [MetaTrader 5 Android · Sumber harga chart dan tampilan Ask](https://www.metatrader5.com/en/mobile-trading/android/help/chart)
- [MQL5 · Waktu awal periode dan data OHLC](https://www.mql5.com/en/docs/constants/structures/mqlrates)
- [Amy FX Academy · Batas informasi pada waktu simulasi](../ACADEMY_TRADING_RULES.md)

</details>
