# Bab 35 · Fair Value Gap (FVG)
<!-- fair-value-gap@1 -->
> Temukan celah tiga candle secara objektif dan bedakan pembentukannya, kunjungan, serta penggunaannya sebagai area pengamatan.

## Bukan setiap candle panjang otomatis FVG

Bayangkan harga naik cepat dari 2412 menuju 2417. Kamu melihat candle besar dan ingin menggambar sebuah kotak di sekitar candle itu. Sebelum memilih kotak, kita harus tahu bagian harga mana yang sebenarnya tidak tumpang tindih antara dua candle terluar.

**Fair Value Gap (FVG)** adalah pola tiga candle berurutan. Dalam pola bullish, high candle pertama lebih rendah daripada low candle ketiga. Daerah yang berada di antaranya disebut celah bullish. Untuk bearish, low candle pertama lebih tinggi daripada high candle ketiga.

!chart 2411.8/2413.2/2411/2412.6 2412.6/2417.9/2412.3/2417.4 2417.4/2418.1/2414.7/2415.1

Pada contoh M15 ilustratif, candle 1 memiliki high 2413,20. Candle 2 naik kuat. Candle 3 memiliki low 2414,70; meskipun body candle 3 turun, low-nya masih di atas high pertama. FVG bullish membentang dari 2413,20 sampai 2414,70, selebar 1,50. Ketiga candle harus sudah selesai, data harus berurutan. Dalam konvensi ini body candle tengah naik untuk bullish atau turun untuk bearish; kualitas displacement dipertimbangkan terpisah.

Disebut imbalance bukan berarti benar-benar tidak ada transaksi pada level di dalamnya. Candle tengah justru dapat melewati harga-harga itu. Kita hanya menandai tidak adanya overlap antara rentang sumbu dua candle terluar. Harga kadang kembali memeriksa area ini, kadang tidak pernah kembali, dan kadang melewati seluruh celah.

## Cermin untuk FVG bearish

!chart 2484/2485/2482.4/2483 2483/2483.5/2477.5/2478 2478/2481.2/2476/2477

Candle 1 low 2482,40. Candle 2 turun. Candle 3 high 2481,20. Karena 2481,20 < 2482,40, celah bearish adalah 2481,20–2482,40. Ukurnya dari sumbu, bukan hanya batas body.

Seandainya high candle ketiga menjadi 2482,40, celah tidak punya lebar; jika high menjadi 2482,70, sumbu tumpang tindih 0,30. Tidak ada FVG dengan definisi ketat ini, meskipun body tampak terpisah atau area kebetulan berimpit dengan OTE.

## Kapan kotak itu boleh dipakai?

Candle M15 pertama mulai 14.00, kedua 14.15, ketiga 14.30. Pola lengkap pada 14.45, bukan saat candle tengah selesai. Pada 14.40, high/low candle ketiga masih dapat berubah. Setiap sentuhan yang terjadi pada candle pembentuk ketiga juga bukan retest setelah pembentukan.

Jika slot M15 14.30 hilang dan catatan berikutnya 14.45, jangan menghubungkan tiga candle yang tidak berurutan seolah ketiganya membentuk celah sah. Periksa data dan kelengkapan.

Setelah terbentuk, area dapat belum dikunjungi, disentuh sebagian, terisi hingga tepinya, atau ditembus. Tengah area disebut consequent encroachment (CE) dalam banyak model; pada FVG 2413,20–2414,70, CE = 2413,95. Tidak semua model menggunakan titik tengah sebagai entry, stop, atau batas invalidasi. Tetapkan aturan masing-masing sebelum diuji.

## Dari celah menjadi POI

FVG yang sah secara bentuk belum tentu POI yang layak. POI (*Point of Interest*) adalah area yang kita amati untuk reaksi berdasarkan konteks. Coba tanyakan apakah arah, lokasi dalam range, kualitas dorongan, status kunjungan, dan ruang tujuan mendukung. Jika FVG bullish terletak pada premium yang tidak sesuai dengan model pencarian BUY, bentuk celah tetap sah tetapi tidak lolos filter lokasi model itu. Jangan mengubah bentuk kotaknya agar lulus.

## Praktik · Cari dua tepi sumbu

Semua skenario M15 terpisah, middle candle mengarah sesuai contoh. Angka ilustratif. Periksa tiga candle yang selesai, bukan gambar kotak yang sudah dibuat orang lain.

1. Bullish: high C1 102, low C3 104. Body C1 ditutup 101 dan C3 dibuka 105. Batas FVG? | 102–104 | 104–105 | 101–105
2. Bearish: low C1 110, high C3 108; candle tengah bergerak 111–105. Lebar FVG? | 3 | 2 | 6
3. Bullish: high C1 104 dan low C3 104. Body C1 dan C3 tidak overlap. Hasil? | FVG berdasarkan body | Celah dapat dipakai bila displacement besar | Tidak ada lebar positif berdasarkan sumbu
4. C1 mulai 09.00, C2 09.15, C3 09.30. Kapan pola tersedia? | 09.15 | 09.45 | 09.30
5. C3 masih berjalan, sementara low-nya 104 dan high C1 102. Apa langkah yang konsisten? | Tandai celah sementara sebagai retest aktif | Kunci gap sesuai low sementara | Tunggu close pembentuk

<details>
<summary>Periksa definisi tiga candle</summary>

1. A · Celah dihitung dari high pertama dan low ketiga (102–104). 101–105 memakai body, sedangkan 104–105 hanya sebagian dari candle ketiga.
2. B · 110 − 108 = 2. Angka 6 adalah rentang candle tengah, dan 3 adalah jarak high C3 ke awal dorongan; keduanya bukan lebar celah.
3. C · Kedua sumbu bertemu. Gap body terlihat meyakinkan dan displacement bisa kuat, tetapi keduanya tidak menggantikan syarat non-overlap sumbu.
4. B · 09.15 baru mulai C2; 09.30 baru mulai C3. Candle ketiga baru lengkap 09.45.
5. C · Low 104 masih sementara. Menandai calon gap boleh sebagai observasi, tetapi mengaktifkannya atau menyebut sentuhan selama pembentukan sebagai retest memakai informasi yang belum final.

</details>

## Uji paham

1. Syarat FVG bullish ketat? | High C1 < low C3 | Close C1 < open C3 | High C1 < close C3
2. Sumbu C1 dan C3 overlap, body tampak berjarak. Bagaimana status menurut model sumbu? | Sah bila posisi OTE mendukung | Sah karena body tidak overlap | Belum ada FVG sah
3. FVG bearish 108–112. CE berapa? | 108 | 110 | 112
4. Candle pola terputus slot saat sesi aktif. Apa yang dilakukan? | Tahan penilaian dan periksa data | Gunakan tiga candle yang tersedia tanpa memeriksa gap waktu | Agregasi dua candle terdekat agar urutan lengkap
5. FVG bullish telah terbentuk lalu harga mencapai target tanpa kembali. Apa kesimpulan? | Batalkan bentuk FVG karena target tercapai | FVG sah, tetapi tidak memberikan retest pada pergerakan ini | Tetap anggap FVG wajib terisi sebelum tren berakhir

<details>
<summary>Pembahasan</summary>

1. A/1 · High C1 < low C3 menentukan celah. Close–open menguji body, dan close C3 tidak membuktikan sumbu bawahnya berada di atas high C1.
2. C/2 · Definisi memakai high dan low penuh. Gap body dan OTE dapat memengaruhi pembacaan konteks tetapi tidak membuat FVG sumbu yang tidak ada.
3. B/3 · (108+112)÷2=110. Angka 108 dan 112 merupakan batas luar, bukan titik tengah.
4. A/3 · Pola membutuhkan candle berurutan yang valid. Agregasi atau memakai candle terdekat dapat mengubah batas dan menyembunyikan slot yang hilang.
5. B/1 · Harga tidak wajib mengisi area. Target tercapai tanpa retest tidak membatalkan fakta terbentuknya pola; hal itu hanya berarti kesempatan retest tidak muncul.

</details>
