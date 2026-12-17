# Bab 04 · Harga sudah menyentuh garis saya. Kenapa BUY belum terbuka?

[Belajar](../ACADEMY_CURRICULUM.md) · Level 1 · Fondasi trading · Market, limit dan stop di MT5

> Semua tiket, harga dan waktu WITA di bab ini adalah simulasi XAU/USD. Setiap percobaan dimulai dari akun simulasi yang memiliki cukup dana, tanpa posisi atau pesanan aktif, kecuali saat kita melanjutkan tiket yang sama. Kamu bisa menyelesaikan seluruh latihan di sini tanpa mengirim order ke broker.

## Baca kembali permintaanmu sebelum memilih tombol

Di akhir [Bab 03](03-lot-leverage-margin-balance-dan-equity.md), kamu sudah mengisi volume 0,01 lot. Saya sengaja membiarkan layar itu terbuka.

| XAU/USD · 09.20 WITA | Harga |
|---|---:|
| Bid | 2.415,00 |
| Ask | 2.415,20 |

Ini kalimatmu waktu itu.

> “Saya mau beli kalau Ask turun ke 2.414,20. Kalau tidak sampai ke sana, saya tidak mau punya posisi.”

Sekarang bayangkan saya hanya mendengar tiga kata pertama, “Saya mau beli,” lalu saya langsung menekan tombol beli di harga pasar.

Kalau pembelian terlaksana di Ask yang terlihat sekarang, harga berapa yang masuk ke catatan transaksi kamu?

**2.415,20.** Padahal kamu baru bersedia membeli di 2.414,20. Saya sudah membeli satu dolar per troy ounce lebih mahal dari yang kamu minta.

Bagaimana kalau semenit kemudian harga langsung naik dan posisi itu untung? Apakah saya sudah menjalankan permintaanmu dengan benar?

Coba baca lagi bagian terakhir kalimatmu. Bahkan kalau harga terus naik, kamu tadi sudah bilang rela tidak punya posisi. Saya mengambil keputusan yang justru ingin kamu hindari.

Di bab ini, saya akan membacakan beberapa permintaan. Tugas kamu menerjemahkannya ke dalam instruksi yang bisa dipahami broker, lalu memeriksa apakah yang terjadi di akun sesuai dengan permintaan itu.

## Kapan kamu ingin membeli?

Di MT5 Android, kamu bisa membuka **Quotes**, memilih simbol emas pada akun demo, lalu mengetuk **New Order**. Kita akan memakai salinan formulir itu di simulator. Perhatikan kolom jenis order dan volume. Kalau kamu baru mengisi formulir, belum ada instruksi yang dikirim.

Saya buat dua salinan layar pukul 09.20. Simbol dan volumenya persis sama. Kita ganti satu bagian dari kalimatmu.

### Layar A · “Beli 0,01 lot sekarang.”

Kamu ingin broker memproses pembelian saat ini. Instruksi seperti itu disebut *market order*. Di akun contoh, mode yang muncul di formulir adalah **Market Execution**. Nama mode eksekusi yang kamu lihat bisa berbeda menurut simbol dan broker.

Di simulator, pilih beli sekarang. Kita anggap pembelian langsung terlaksana penuh pada Ask 2.415,20. Buka bagian **Trade**. Ada satu posisi BUY 0,01 lot.

Mengapa saya mengatakan “kita anggap”? Saat kamu meminta transaksi sekarang, harga yang tersedia bisa berubah selama permintaan diproses. Untuk mengetahui berapa harga yang benar-benar kamu dapat, kita perlu membaca catatan eksekusinya.

### Layar B · “Beli 0,01 lot kalau Ask turun ke 2.414,20.”

Di layar ini, kamu ingin menitipkan instruksi sekarang dan menunggu syarat harga terpenuhi. Inilah yang disebut *pending order*.

Harga beli yang tersedia sekarang 2.415,20. Kamu memberi batas harga beli tertinggi 2.414,20. Kalau bisa membeli lebih murah dari batas itu, kamu juga bersedia. Pilihan untuk permintaan ini adalah **Buy Limit**.

Coba susun tiketnya. Perhatikan tempat kita menulis angka 2.414,20.

| Kolom | Isi tiket simulasi |
|---|---|
| Symbol | XAU/USD |
| Jenis order | Buy Limit |
| Volume | 0,01 lot |
| Price | 2.414,20 |
| Expiration | Hari ini (*Today*) |

*Expiration* menentukan sampai kapan pesanan boleh menunggu. Untuk percobaan ini, pesanan berlaku sampai akhir hari perdagangan jika belum terlaksana atau dibatalkan. Pilihan masa berlaku mengikuti pengaturan broker. Jam WITA yang kita pakai di latihan tidak menentukan kapan hari perdagangan broker berakhir.

Satu pemeriksaan lagi sebelum mengirim. Lihat selisih antara Ask sekarang dan harga pesanan. Jaraknya 1,00. Apakah broker mengizinkan kita meletakkan pesanan sedekat itu?

Di **Quotes**, ketuk simbol lalu buka **Properties**. Cari *Stops level*, yaitu ketentuan jarak minimum dalam point. Misalnya pada simbol latihan ini 1 point = 0,01 dan jarak minimum 30 point. Pesanan kita berjarak 1,00 ÷ 0,01 = **100 point** dari Ask. Jaraknya memenuhi syarat.

Kalau kamu salah mengetik 2.415,10, arahnya memang masih di bawah Ask. Tetapi jaraknya tinggal 10 point. Dalam simulasi ini tiket itu ditolak. Periksa lagi angka yang kamu maksud sebelum mengubah apa pun di formulir.

Sekarang pilih **Place** di simulator dengan harga 2.414,20. Kita menerima konfirmasi bahwa pesanan berhasil dipasang. Coba bandingkan kedua layar.

| Sesaat setelah dikirim | Layar A | Layar B |
|---|---|---|
| Pesanan yang masih menunggu | Tidak ada | Buy Limit 0,01 lot |
| Posisi terbuka | BUY 0,01 lot | Belum ada |

Di kedua layar kamu sudah mengirim instruksi. Hanya di layar A kamu sudah membeli. Tombol di latihan ini hanya mengubah catatan simulator. Kita tinggalkan layar A di sini. Mulai sekarang kita ikuti pesanan di layar B.

## Ada garis di chart dan harganya sudah sampai

Garis pesanan kamu berada di **2.414,20**. Chart yang saya buka menampilkan Bid. Saya jalankan ulang pergerakan harga sejak pesanan diterima. Setiap baris berikut adalah satu pembaruan harga dalam simulasi ini. Waktu ditulis sampai detik.

| WITA | Bid yang terlihat di chart |
|---|---:|
| 09.20.00 | 2.415,00 |
| 09.20.12 | 2.414,55 |
| 09.20.21 | 2.414,20 |

Saya hentikan di sini. Angka di ujung garis harga sudah sama persis dengan angka pesanan. Kamu membuka **Trade** dan masih melihat Buy Limit menunggu.

Sebelum mengirim pesanan kedua, informasi apa yang ingin kamu lihat?

<details>
<summary>Buka sisi harga yang tadi saya sembunyikan</summary>

| WITA | Bid | Ask |
|---|---:|---:|
| 09.20.00 | 2.415,00 | 2.415,20 |
| 09.20.12 | 2.414,55 | 2.414,75 |
| 09.20.21 | 2.414,20 | 2.414,40 |

Di pukul 09.20.21 kamu bisa **menjual** di 2.414,20. Kalau ingin **membeli**, harga yang tersedia masih 2.414,40.

Batas yang kamu berikan kepada broker adalah 2.414,20. Ask masih 0,20 di atasnya. Mengikuti patokan Bab 02, kita masih kurang 2 pip.

Kalau kamu sempat ingin memasang Buy Limit sekali lagi, periksa dulu daftar pesanan yang masih aktif. Dua pesanan yang sama bisa sama-sama terlaksana. Akibatnya, total volume yang terbeli bisa menjadi 0,02 lot meskipun rencanamu hanya 0,01 lot.

</details>

Saya lanjutkan satu pembaruan lagi.

| WITA | Bid | Ask |
|---|---:|---:|
| 09.20.26 | 2.414,00 | 2.414,25 |

Bid sekarang sudah melewati garis. Kalau kamu tadi mengurangi 0,20 dari batas pesanan untuk mencari tahu kapan BUY akan terbuka, mungkin kamu sedang menunggu tepat di angka Bid ini.

Coba hitung spread sekarang. Apakah masih 0,20?

<details>
<summary>Periksa apakah syarat membeli sudah terpenuhi</summary>

Spread sekarang 2.414,25 − 2.414,00 = **0,25**. Ask masih 0,05 di atas batas kita. Buy Limit tetap menunggu.

Kamu sudah mengingat cara menghitung spread. Yang perlu kita perbaiki adalah memakai spread lama untuk menebak Ask yang baru. Kalau Ask tersedia, baca angkanya langsung.

</details>

Pembaruan berikutnya masuk.

| WITA | Bid | Ask |
|---|---:|---:|
| 09.20.31 | 2.413,95 | 2.414,20 |

Sekarang tunjuk angka yang memenuhi permintaanmu. Lalu jawab dua pertanyaan ini secara terpisah.

1. Apakah syarat harga Buy Limit sudah terpenuhi?
2. Dari tabel harga saja, bisakah kita memastikan seluruh 0,01 lot sudah terbeli?

<details>
<summary>Buka laporan dari akun simulasi</summary>

**Syarat harga sudah terpenuhi.** Ask tepat di 2.414,20. Kita tidak perlu menunggu Ask turun satu point lagi.

Untuk pertanyaan kedua, saya buka riwayat akun. Berikut tiga catatan yang saling berkaitan.

| Tempat memeriksa | Yang tercatat |
|---|---|
| History → Orders | Buy Limit 0,01 lot · Filled |
| History → Deals | Buy · masuk 0,01 lot di 2.414,20 pukul 09.20.31 |
| Trade → Positions | BUY XAU/USD 0,01 lot masih terbuka |

Sekarang kita punya bukti seluruh volume sudah terbeli. Coba bandingkan waktu pesanan dibuat dengan waktu transaksi terjadi. Pesanan sudah ada sejak pukul 09.20.00. Posisi baru terbuka 31 detik kemudian.

</details>

## Tiga hal yang sering kita sebut “order”

Kalau temanmu bilang, “Order saya sudah masuk,” coba tanyakan apa yang sedang dia lihat di HP.

- **Order** adalah instruksi yang dikirim ke broker. Buy Limit tadi sudah bisa kita lihat saat masih menunggu.
- **Deal** adalah transaksi yang benar-benar terlaksana. Di sinilah kita memeriksa harga, waktu dan volume yang berhasil dibeli atau dijual.
- **Position** adalah posisi yang masih kita pegang setelah transaksi. Di sinilah kamu melihat hasil berjalan yang kita ikuti di Bab 03.

Pada contoh tadi, satu pesanan menghasilkan satu transaksi dan membuka satu posisi. Di akun riil, satu pesanan bisa terlaksana dalam beberapa bagian. Kalau kamu menemukan beberapa baris *deal* untuk nomor order yang sama, periksa volume setiap bagian sebelum menyimpulkan berapa banyak yang sudah terbeli.

Saya ingin menunjukkan kenapa kita perlu membuka riwayat. Kita ulang sebentar dari pukul 09.20.26. Kali ini, saat pesanan masih menunggu, kamu membatalkannya dan sudah menerima konfirmasi pembatalan. Lima detik kemudian Ask tetap turun ke 2.414,20.

Sekarang di daftar pesanan aktif, garis Buy Limit tadi sudah hilang. Pada percobaan pertama garis itu juga hilang. Apa bedanya?

<details>
<summary>Bandingkan dua riwayat untuk pergerakan harga yang sama</summary>

| Catatan | Percobaan pertama | Setelah pembatalan |
|---|---|---|
| Status akhir order | Filled | Canceled |
| Transaksi beli dari order itu | 0,01 lot | Tidak ada |
| Posisi dari order itu | Terbuka | Tidak ada |

Kalau kamu hanya melihat daftar pesanan aktif, keduanya sama-sama kosong. Riwayat menunjukkan mengapa pesanan itu menghilang.

Di MT5 Android, untuk membatalkan pesanan yang masih menunggu, tekan lama pesanan tersebut di **Trade**, pilih **Delete order**, lalu konfirmasikan. Periksa hasilnya. Jika pesanan sudah terlaksana lebih dulu, kamu perlu memeriksa posisi yang terbuka. Menghapus pesanan yang tersisa tidak menutup volume yang sudah terbeli.

</details>

Ada kemungkinan lain. Pesanan bisa kedaluwarsa atau ditolak. Misalnya, ketika syarat harga terpenuhi, margin yang tersedia sudah tidak cukup untuk membuka posisi. Itulah gunanya memeriksa status akhir order dan catatan transaksi, terutama saat harga sudah melewati garis tetapi posisi yang kamu cari tidak terlihat.

## Saya pindahkan harga sekarang. Garis kamu tetap di tempatnya.

Kita mulai percobaan baru. Belum ada order yang dikirim. Saya pertahankan dua hal dari tiket kamu, yaitu arah BUY dan angka **2.414,20**.

| Layar baru | Harga |
|---|---:|
| Bid | 2.413,00 |
| Ask | 2.413,20 |

Saya ingin kamu membacakan permintaanmu lagi.

“Saya mau beli kalau Ask turun ke 2.414,20.”

Coba berhenti di kata *turun*. Dari 2.413,20, ke arah mana Ask harus bergerak untuk mencapai 2.414,20?

Sekarang Ask harus **naik** satu dolar. Kita sudah bisa membeli lebih murah dari batas lama. Sebelum memilih tombol, saya perlu tahu apakah kamu masih menginginkan pembelian itu.

Kalau syaratmu hanya “saya bersedia membayar paling mahal 2.414,20”, harga yang terlihat sekarang sudah memenuhi batas itu. Belum tentu kamu masih ingin membeli setelah harga turun sejauh ini. Kita perlu membaca ulang rencananya.

Sekarang kamu memperjelas maksudmu.

> “Saya belum mau membeli di sini. Saya baru mau membeli kalau Ask naik kembali sampai 2.414,20.”

Untuk permintaan baru ini, pilih **Buy Stop**. Kata *Stop* di sini memberi tahu kapan instruksi beli mulai dijalankan. Kita tadi belum punya posisi apa pun untuk ditutup.

Coba lihat dua tiket ini berdampingan.

| Yang kamu tentukan | Tiket pertama | Tiket baru |
|---|---:|---:|
| Ask saat menyusun tiket | 2.415,20 | 2.413,20 |
| Harga pesanan | 2.414,20 | 2.414,20 |
| Gerak yang ditunggu | Turun | Naik |
| Jenis | Buy Limit | Buy Stop |

Hanya dengan melihat tulisan “BUY 2.414,20”, kamu belum tahu jenis pesanannya. Kamu perlu tahu di mana Ask saat instruksi disusun dan apa yang ingin kamu tunggu.

### Bagaimana kalau harga melompati garis?

Kita pasang Buy Stop tadi di simulator. Ask terakhir sebelum garis adalah 2.414,15. Pembaruan berikutnya langsung menunjukkan **2.414,35**. Tidak ada angka 2.414,20 di antaranya.

Apakah pesanan harus menunggu sampai harga kembali turun persis ke 2.414,20?

<details>
<summary>Baca syarat Buy Stop, lalu buka harga eksekusi</summary>

Syaratnya Ask mencapai **atau melewati** 2.414,20 ke atas. Pada 2.414,35 syarat sudah terpenuhi. Pesanan stop yang terpicu diproses sebagai permintaan transaksi di pasar.

Dalam percobaan ini, riwayat mencatat pembelian di 2.414,35. Kita membayar 0,15 per troy ounce lebih mahal dari angka pemicu, setara 1,5 pip. Selisih antara harga yang diharapkan dan harga eksekusi ini disebut *slippage*.

Kalau 2.414,20 adalah harga maksimum yang bersedia kamu bayar, Buy Stop tadi tidak menjaga batas itu. Angka pada Buy Stop menentukan kapan permintaan beli mulai diproses. Pada Buy Limit, kamu membatasi harga beli dan bisa saja tidak mendapatkan transaksi.

</details>

## Sekarang bacakan dari sisi penjual

Kita kembali ke layar awal. Bid 2.415,00 dan Ask 2.415,20. Kali ini saya yang ingin membuka SELL. Kolom mana yang boleh kamu tutup sebentar supaya perhatianmu tertuju pada harga jual?

Kita tutup Ask dulu. Saya akan menjual, jadi acuan saya **Bid 2.415,00**.

Saya letakkan dua angka di atas dan di bawah Bid. Anggap keduanya pilihan untuk dua percobaan terpisah.

| Letak | Harga |
|---|---:|
| Garis atas | 2.416,00 |
| Bid sekarang | 2.415,00 |
| Garis bawah | 2.414,00 |

**Permintaan pertama.** “Saya mau menjual lebih mahal. Kalau Bid belum naik sampai 2.416,00, biarkan saya menunggu.”

**Permintaan kedua.** “Saya mau menjual setelah Bid turun sampai 2.414,00. Selama masih di atas sana, saya belum mau masuk.”

Coba pasangkan **Sell Limit** dan **Sell Stop** ke kedua garis itu. Kalau kamu ragu, ingat apa yang kita batasi ketika membeli. Pembeli ingin membatasi harga tertinggi yang bersedia dibayar. Penjual yang meminta harga lebih baik ingin membatasi harga terendah yang bersedia diterima.

<details>
<summary>Buka label di kedua garis</summary>

**Garis atas adalah Sell Limit.** Saya meminta harga jual minimal 2.416,00. Syarat harganya terpenuhi saat Bid mencapai 2.416,00 atau lebih tinggi.

**Garis bawah adalah Sell Stop.** Saya meminta agar penjualan mulai diproses saat Bid turun ke 2.414,00 atau lebih rendah. Seperti pada Buy Stop, harga transaksi akhirnya bisa berbeda dari pemicu.

Kalau tadi kamu menaruh Sell Limit di bawah karena ingat Buy Limit ada di bawah, coba baca lagi permintaan pertama. Menjual di 2.414,00 berarti menerima harga lebih rendah dari yang tersedia sekarang. Padahal saya meminta harga jual lebih tinggi.

</details>

Sekarang saya buka lagi Ask. Bid bergerak ke **2.415,85** dan Ask ke **2.416,05**. Sell Limit saya di 2.416,00 masih menunggu. Bisa kamu jelaskan alasannya tanpa melihat tabel tadi?

<details>
<summary>Tunjuk harga yang benar-benar bisa saya terima</summary>

Angka yang sudah melewati garis adalah Ask. Saya baru bisa menjual di Bid 2.415,85. Harga jual masih kurang 0,15 dari batas saya. Inilah kebalikan dari kejadian Buy Limit di awal bab ketika Bid sudah menyentuh garis tetapi Ask belum sampai.

</details>

### Ada dua kata “Stop” di satu formulir

Misalnya kamu memilih **Sell Stop** di kolom jenis order. Beberapa baris di bawahnya masih ada kolom **Stop Loss** atau SL. Kalau yang pertama sudah bertuliskan Stop, mengapa ada yang kedua?

Kembalikan pertanyaannya ke urutan kejadian. Saat ini kamu belum punya posisi. Sell Stop menentukan kapan kamu meminta **membuka SELL**. Kalau SELL itu sudah terbuka dan harga berbalik naik, Stop Loss yang terpasang berfungsi untuk **menutup posisi** guna membatasi kerugian. *Take Profit* atau TP adalah instruksi penutupan saat sasaran keuntungan tercapai.

Dengan begitu kamu tahu mengapa harga masuk tadi kita tulis di **Price**. Kalau kamu mengetik 2.414,00 di kolom SL, kamu belum memberi instruksi untuk membuka SELL saat Bid turun ke sana.

## Susun lima tiket dari satu layar

Sekarang giliranmu. Saya siapkan lima salinan layar yang sama. Setiap kali pindah ke tiket berikutnya, kembalikan layar ke kondisi awal. Jangan gabungkan kelima permintaan dalam satu akun.

| XAU/USD · 13.00 WITA | Nilai |
|---|---:|
| Bid | 2.438,60 |
| Ask | 2.438,90 |
| Volume setiap tiket | 0,01 lot |

Ada dua garis yang bisa kamu pilih, **2.440,00** dan **2.437,50**. Ada juga pilihan **Sekarang**. Anggap jarak kedua garis memenuhi ketentuan simbol latihan ini.

Untuk setiap permintaan, pilih sisi harga yang kamu pantau, jenis order dan letaknya. Kalau mengerjakan di kertas, tulis tiga hal itu untuk setiap huruf sebelum membuka jawaban.

| Tiket | Permintaan |
|---|---|
| A | Saya ingin menjual sekarang. |
| B | Saya bersedia membeli paling mahal 2.437,50. |
| C | Saya baru mau menjual setelah harga jual turun ke 2.437,50. |
| D | Saya baru mau membeli setelah harga beli naik ke 2.440,00. |
| E | Saya minta harga jual setidaknya 2.440,00. |

<details>
<summary>Buka kelima tiket setelah kamu selesai menempatkannya</summary>

| Tiket | Acuan | Jenis order | Letak |
|---|---|---|---:|
| A | Bid | Market Sell | Sekarang |
| B | Ask | Buy Limit | 2.437,50 |
| C | Bid | Sell Stop | 2.437,50 |
| D | Ask | Buy Stop | 2.440,00 |
| E | Bid | Sell Limit | 2.440,00 |

Untuk A, Bid yang terlihat 2.438,60. Kita tidak mengetik angka itu sebagai pemicu pending order.

Coba periksa pasangan B dan C. Keduanya menunggu harga turun ke garis bawah. Di B, penurunan itu memberi kamu kesempatan membeli lebih murah. Di C, penurunan justru menjadi syarat untuk mulai menjual.

Pasangan D dan E sama-sama menunggu harga naik. Di D kamu menunggu Ask untuk membeli. Di E kamu menunggu Bid untuk menjual. Mari kita lihat apakah keduanya akan terpicu bersamaan.

</details>

### Jalankan tiket D dan E satu pembaruan setiap kali

Kita ikuti kedua tiket di akun terpisah. Keduanya sudah diterima. Untuk bagian ini, anggap setiap order yang memenuhi syarat harga langsung terlaksana penuh. Saya hanya akan memperlihatkan satu pembaruan baru setiap kali.

**13.00.08 WITA** · Bid 2.439,70 · Ask 2.440,00

Di akun mana sudah ada posisi? Di akun mana masih ada pesanan menunggu?

<details>
<summary>Periksa kedua akun dan lihat harga berikutnya</summary>

D sudah membuka BUY. Ask tepat di garis 2.440,00. E masih menunggu karena Bid baru 2.439,70.

**13.00.14 WITA** · Bid 2.439,95 · Ask 2.440,25

Sekarang berapa jarak yang masih kurang untuk E? Apakah D akan membeli lagi karena Ask sudah lebih tinggi?

<details>
<summary>Periksa sisa pesanan sebelum maju lagi</summary>

Bid masih kurang 0,05 atau setengah pip untuk E. Di D seluruh volume sudah terbeli pada pembaruan sebelumnya. Tidak ada sisa pesanan yang bisa terpicu lagi.

**13.00.19 WITA** · Bid 2.440,00 · Ask 2.440,30

Sekarang E juga memiliki posisi, yaitu SELL. Jarak waktunya **11 detik** dari pembelian di D. Kedua pesanan dipasang pada garis yang sama, tetapi masing-masing menunggu sisi harga yang berbeda.

</details>

</details>

## Kapan sebaiknya formulir tetap kosong?

Ada satu permintaan terakhir dari saya.

> “Kalau harga sampai di area yang saya tandai, saya ingin melihat reaksinya dulu. Saya belum memutuskan akan membeli.”

Ask saat ini 2.415,20. Area yang saya maksud mulai di 2.414,20. Kamu sudah tahu cara membuat Buy Limit di sana. Apakah tiket itu sesuai dengan permintaan saya?

<details>
<summary>Periksa keputusan yang belum saya buat</summary>

Saya baru ingin **mengamati**. Kalau kamu memasang Buy Limit, kamu sudah memberi izin membeli saat syarat harga terpenuhi. Padahal saya ingin mengambil keputusan setelah melihat reaksi. Untuk permintaan ini, biarkan formulir kosong.

Di Amy FX Pro kamu akan menemukan area yang perlu dipantau di Mapping. Munculnya area itu sendiri belum memenuhi syarat entry. Dalam model utama, kita masih perlu menunggu konfirmasi M5 yang ditentukan sistem. Pesanan yang hanya memeriksa harga tidak bisa menilai konfirmasi tersebut untuk kita.

</details>

Ingat apa yang saya lakukan di awal bab? Saya hanya mendengar “saya mau beli” lalu mengabaikan syaratmu. Di sini kamu bisa membuat kesalahan yang sama walaupun kamu sudah mahir memilih keempat jenis pending order.

## Uji paham

Kerjakan setiap soal secara terpisah. Gunakan satu poin untuk setiap jawaban benar.

**1.** Bid 2.460,00 dan Ask 2.460,20. Kamu ingin membeli sekarang tanpa menunggu harga tertentu. Apa yang kamu pilih?

- **A.** Buy Limit di 2.459,20.
- **B.** Market Buy.
- **C.** Buy Stop di 2.461,20.

<details>
<summary>Periksa jawaban 1</summary>

**B.** Kamu meminta pembelian saat ini. A menunggu Ask turun dan C menunggu Ask naik. Sesudah transaksi, periksa harga beli di riwayat *Deals*.

</details>

**2.** Buy Limit di 2.430,00 masih menunggu. Pembaruan berikut menunjukkan Bid 2.429,90 dan Ask 2.430,10. Apa yang bisa kamu simpulkan dari pembaruan ini?

- **A.** Seluruh volume sudah terbeli karena Bid di bawah garis.
- **B.** Order otomatis dibatalkan ketika Bid melewati garis.
- **C.** Ask masih 0,10 di atas batas beli.

<details>
<summary>Periksa jawaban 2</summary>

**C.** Pembeli masih harus membayar 2.430,10. Bid yang turun ke bawah garis tidak memenuhi syarat Buy Limit dengan sendirinya.

</details>

**3.** Bid 2.450,00. Kamu ingin membuka SELL jika Bid turun ke 2.448,00. Kolom mana yang kamu isi?

- **A.** Pilih Sell Stop dan isi Price 2.448,00.
- **B.** Pilih Sell Limit dan isi Price 2.448,00.
- **C.** Pilih jual sekarang dan isi Stop Loss 2.448,00.

<details>
<summary>Periksa jawaban 3</summary>

**A.** Kamu menunggu harga jual yang lebih rendah sebagai pemicu. Sell Limit dipakai untuk menunggu harga jual yang lebih tinggi dalam contoh kita. Kolom Stop Loss mengatur penutupan posisi.

</details>

**4.** Buy Stop di 2.455,00 sudah tidak terlihat di daftar pesanan aktif. Di mana kamu memeriksa harga dan volume yang benar-benar terbeli, jika ada?

- **A.** Pada garis 2.455,00 yang kamu gambar di chart.
- **B.** Pada riwayat Deals yang cocok dengan nomor order itu.
- **C.** Pada Ask terbaru di Quotes.

<details>
<summary>Periksa jawaban 4</summary>

**B.** Cocokkan akun, periode waktu dan nomor order. Jika tidak ada transaksi terkait, lihat juga status order di riwayat Orders. Garis pemicu dan Ask terbaru tidak memberi bukti eksekusi.

</details>

**5.** Pada dua akun terpisah, satu Buy Stop dan satu Sell Limit sama-sama menunggu di 2.480,00. Harga datang dari bawah. Pembaruan pertama yang menyentuh garis menunjukkan Bid 2.479,80 dan Ask 2.480,00. Syarat harga mana yang sudah terpenuhi?

- **A.** Keduanya.
- **B.** Hanya Sell Limit.
- **C.** Hanya Buy Stop.

<details>
<summary>Periksa jawaban 5</summary>

**C.** Ask sudah mencapai pemicu pembelian. Harga jual yang tersedia masih 0,20 di bawah batas Sell Limit. Untuk mengetahui transaksi yang benar-benar terjadi, kita tetap perlu membuka catatan akun.

</details>

Empat jawaban benar dari lima memenuhi ambang teori. Untuk praktik, tutup tabel jawaban lima tiket. Pilih satu garis dan jelaskan bagaimana kamu bisa meletakkan dua jenis order yang berbeda di sana. Sebutkan sisi harga yang harus mencapai garis untuk masing-masing pesanan.

## Kalau saya hanya menyisakan satu menit di chart

Kita kembali ke menit ketika Buy Limit kamu terbuka. Kali ini saya ingin kamu melihat seluruh perjalanan Bid selama menit itu. Berikut semua pembaruan Bid dalam rekaman simulasi kita.

| WITA | Bid |
|---|---:|
| 09.20.00 | 2.415,00 |
| 09.20.12 | 2.414,55 |
| 09.20.21 | 2.414,20 |
| 09.20.26 | 2.414,00 |
| 09.20.31 | 2.413,95 |
| 09.20.43 | 2.415,30 |
| 09.20.58 | 2.414,80 |

Jam baru saja berpindah ke 09.21. Saya akan menutup tabel ini. Kamu hanya boleh menyimpan empat angka untuk menceritakan di mana harga memulai menit tadi, seberapa tinggi dan rendah harga sempat bergerak, serta di mana harga mengakhirinya.

**Empat angka mana yang kamu pilih? Dari empat angka itu saja, bisakah kamu tahu apakah harga menyentuh titik terendah lebih dulu atau titik tertinggi lebih dulu?**

Simpan jawabanmu. Di Bab 05 kita akan mengubah rekaman ini menjadi satu candlestick, lalu mencoba menyusun perjalanan lain yang menghasilkan bentuk candle yang sama.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

**Ruang lingkup.** Gunakan simulasi CFD XAU/USD dengan pemicu Ask untuk pembelian dan Bid untuk penjualan. Satu market order dan empat pending order dasar menjadi sasaran praktik. MT5 juga mendukung jenis lain seperti Buy Stop Limit dan Sell Stop Limit pada simbol yang mendukungnya. Jangan menerapkan aturan pemicu latihan ini pada instrumen bursa yang menggunakan Last. Nama mode eksekusi, jarak minimum (*Stops level*), volume dan masa berlaku mengikuti spesifikasi simbol. Sediakan dana simulasi yang cukup. Tidak ada instruksi yang dikirim ke broker.

**Penyajian di HP.** Pertahankan garis 2.414,20 dan skala chart ketika Ask dibuka. Beri tombol untuk menampilkan kedua kuotasi, memilih tiket, membatalkan pesanan simulasi, memeriksa status dan mengulang dari jeda sebelumnya. Sediakan daftar waktu dan angka sebagai pengganti gerakan menyeret. Pada latihan A–E, setiap tiket dimulai dari salinan keadaan awal. Kunci pilihan sebelum memperlihatkan pembaruan berikutnya. Jangan menilai laba atau rugi.

**Pemeriksaan kejadian.** Pada jalur pertama, Buy Limit diterima pukul 09.20.00 dan terisi penuh pukul 09.20.31. Jalur kedua mengonfirmasi pembatalan sesudah pembaruan 09.20.26 dan sebelum 09.20.31. Jangan membawa posisi dari jalur pertama. Catatan harga, status pesanan dan transaksi harus bisa diperiksa terpisah. Pada kasus loncatan Buy Stop, harga eksekusi 2.414,35 diberikan oleh skenario. Pada D dan E, pakai peristiwa terpisah pukul 13.00.08 dan 13.00.19 WITA.

**Keselarasan dengan aplikasi.** Saat implementasi, gunakan sumber waktu dan pemutaran ulang yang sama dengan Candle Replay serta aturan kesiapan dari Mapping untuk kasus terkait. Rekaman latihan menyediakan urutan Bid dan Ask secara eksplisit. Jangan mereka-reka urutan sentuhan atau spread historis dari satu candle. Semua keputusan di bab ini menggunakan data simulasi yang telah dibuka sampai waktu tersebut.

**Penilaian.** Nilai tiap tiket berdasarkan arah, jenis order, sisi kuotasi serta pilihan sekarang atau garis yang tepat. Periksa terpisah kemampuan membedakan pesanan menunggu, transaksi dan posisi. Bila B dan C tertukar, minta pembaca mengucapkan tindakan yang diinginkan di garis bawah. Bila D dan E dianggap terpicu serentak, ulangi pukul 13.00.08 dengan kedua sisi harga terlihat. Untuk kasus observasi, periksa apakah pembaca menahan diri dari mengirim order. Pisahkan kuis teori dari praktik.

**Sambungan ke Bab 05.** Gunakan tujuh pembaruan Bid pukul 09.20 WITA. Open 2.415,00, high 2.415,30, low 2.413,95, close 2.414,80. Dalam rekaman ini low mendahului high. Urutan tersebut diketahui dari waktu setiap pembaruan harga dan tidak bisa disimpulkan dari empat angka itu saja.

**Rujukan**

- [MetaTrader 5 Android · Jenis order dan sisi harga pemicu](https://www.metatrader5.com/en/mobile-trading/android/help/trade/general_concept/order_types)
- [MetaTrader 5 Android · Formulir order dan mode eksekusi](https://www.metatrader5.com/en/mobile-trading/android/help/trade/open_positions)
- [MetaTrader 5 Android · Memasang pending order dan memilih masa berlaku](https://www.metatrader5.com/en/mobile-trading/android/help/trade/pending_place)
- [MetaTrader 5 Android · Mengubah dan membatalkan pending order](https://www.metatrader5.com/en/mobile-trading/android/help/trade/pending_change)
- [MetaTrader 5 Android · Properti simbol](https://www.metatrader5.com/en/mobile-trading/android/help/quotes)
- [MetaTrader 5 Android · Riwayat Orders, Deals dan Positions](https://www.metatrader5.com/en/mobile-trading/android/help/history)
- [MetaTrader 5 · Eksekusi limit dan stop](https://www.metatrader5.com/en/terminal/help/trading/performing_deals)
- [Amy FX Academy · Syarat entry dan batas bukti pada replay](../ACADEMY_TRADING_RULES.md)

</details>
