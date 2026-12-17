# Bab 06 · Sama-sama tertulis 09.20. Kenapa candle saya belum selesai?

[Belajar](../ACADEMY_CURRICULUM.md) · Level 1 · Fondasi trading · Timeframe, sesi dan XAU/USD

> Kita melanjutkan rekaman Bid XAU/USD dari [Bab 05](05-candlestick-dan-ohlc.md). Harga dan tiket adalah simulasi. Semua jam di layar latihan menggunakan WITA, kecuali jika ada label zona waktu lain. Tanggal contoh dipakai untuk memeriksa perbedaan jam, tanpa mengklaim harga historis pada tanggal itu.

## Tahan kedua HP di waktu yang sama

Jam di kedua HP menunjukkan **09.21.00**. Kamu baru selesai mencatat close 2.414,80 di candle berlabel 09.20. Di HP saya, harga masih bisa mengubah candle dengan label yang sama.

Saya ingin kamu melihat sudut chart. Di dekat nama XAU/USD pada layar kamu tertulis **M1**. Di layar saya **M5**.

Kalau kita menekan tombol putar lagi sekarang, satu pembaruan harga baru akan datang. Di HP mana pembaruan itu mulai mengisi candle berikutnya? Di HP mana pembaruan itu masih menggambar candle lama?

<details>
<summary>Letakkan pembaruan pukul 09.21.00 di kedua layar</summary>

| Layar | Candle 09.20 mencakup | Pembaruan 09.21.00 masuk ke |
|---|---|---|
| M1 | 09.20 sampai sebelum 09.21 | Candle 09.21 |
| M5 | 09.20 sampai sebelum 09.25 | Candle 09.20 |

Coba baca angka 09.20 sebagai waktu **mulai**. Untuk tahu kapan catatan kita lengkap, kita masih perlu tahu lamanya periode yang diwakili setiap candle. Itulah yang disebut *timeframe*.

Pada M1 kita mengumpulkan harga selama satu menit. Di M5 kita memberi waktu lima menit untuk mengisi satu candle. Walaupun kamu sudah menutup catatan menit pertama, saya masih perlu mengikuti empat menit sisanya.

</details>

Sekarang saya tunjuk satu pembaruan lagi, tepat pukul **09.25.00**. Kalau kamu memasukkannya sebagai close candle M5 pukul 09.20, di mana kamu akan menaruh harga pertama untuk M5 pukul 09.25?

Kita tidak perlu mencatat satu pembaruan dua kali. Harga yang masuk tepat di batas itu sudah menjadi bagian periode baru. Close periode sebelumnya memakai pembaruan terakhir **sebelum** batas. Kedua harga bisa sama secara angka, tetapi bisa juga berbeda.

## Saya pinjam empat menit yang belum kamu lihat

Kamu sudah punya OHLC untuk M1 pukul 09.20. Saya tambahkan empat candle sesudahnya. Sekarang rekaman sudah mencapai 09.25 dan kelimanya selesai.

| Mulai | Open | High | Low | Close |
|---|---:|---:|---:|---:|
| 09.20 | 2.415,00 | 2.415,30 | 2.413,95 | 2.414,80 |
| 09.21 | 2.414,80 | 2.415,20 | 2.414,50 | 2.415,10 |
| 09.22 | 2.415,10 | 2.415,80 | 2.414,90 | 2.415,55 |
| 09.23 | 2.415,55 | 2.416,10 | 2.415,35 | 2.415,90 |
| 09.24 | 2.415,90 | 2.416,00 | 2.415,25 | 2.415,60 |

Coba gambar M5 saya dari tabel kamu. Kalau layarnya sempit, baca satu kolom setiap kali. Untuk open dan close, perhatikan urutan baris. Untuk high dan low, bandingkan seluruh isi kolom.

Saya akan menyebutkan satu angka yang sering ikut terpilih, yaitu 2.414,80. Kamu ingat betapa pentingnya angka itu di akhir Bab 05. Apakah kali ini angka tersebut muncul di salah satu dari empat kolom M5?

<details>
<summary>Buka empat harga yang bertahan setelah digabung</summary>

- **Open 2.415,00.** Kita mulai dari harga pertama pukul 09.20.
- **High 2.416,10.** Puncak tertinggi ada di baris 09.23.
- **Low 2.413,95.** Harga terendah sudah tercatat pada menit pertama.
- **Close 2.415,60.** Ini harga terakhir dari baris 09.24.

Angka 2.414,80 tadi tetap sah sebagai close M1. Pada M5, angka itu berada di tengah perjalanan. Tidak ada satu pun dari empat kolom M5 yang perlu menyimpannya.

</details>

Sekarang coba cerita lagi. Di M1 tadi kita mulai di 2.415,00 dan selesai di 2.414,80. Di M5 kita mulai di tempat yang sama tetapi selesai di 2.415,60. Satu badan turun, satu badan naik. Kedua gambar benar.

Saya sering meminta pembaca menyebutkan dua hal saat mengatakan “candle tadi naik”. **Candle yang mulai jam berapa, dan di timeframe mana?** Tanpa keduanya, kita bisa berdebat sambil menunjuk dua potongan waktu yang berbeda.

## Tiga M5 yang mana?

Saya geser chart sedikit ke kiri. Kita ingin menyusun satu candle M15 berlabel **09.15**. Saya berikan empat kartu M5 yang sudah selesai pada pukul 09.30.

| Kartu | Mulai | Selesai |
|---|---|---|
| A | 09.10 | 09.15 |
| B | 09.15 | 09.20 |
| C | 09.20 | 09.25 |
| D | 09.25 | 09.30 |

Kamu bisa mengambil tiga kartu berurutan dengan dua cara. A–B–C mencakup lima belas menit. B–C–D juga lima belas menit. Kenapa saya hanya bisa menerima salah satunya untuk candle yang saya minta?

<details>
<summary>Sejajarkan tepi kiri dan kanan</summary>

Label 09.15 menetapkan tepi kiri. Lima belas menit kemudian kita tiba di 09.30. Hanya **B–C–D** yang persis mengisi periode itu.

A–B–C juga berlangsung lima belas menit, tetapi meminjam lima menit dari periode sebelumnya dan meninggalkan lima menit terakhir yang kita perlukan.

</details>

Buka ketiga kartu pilihanmu. C adalah candle yang baru saja kamu susun dari lima M1.

| M5 | Open | High | Low | Close |
|---|---:|---:|---:|---:|
| B · 09.15 | 2.414,50 | 2.415,40 | 2.414,20 | 2.415,00 |
| C · 09.20 | 2.415,00 | 2.416,10 | 2.413,95 | 2.415,60 |
| D · 09.25 | 2.415,60 | 2.415,85 | 2.414,30 | 2.414,60 |

Kali ini saya ingin kamu menulis huruf kartu asal di samping setiap angka yang kamu pilih. Bolehkah satu kartu menyumbang high sekaligus low?

<details>
<summary>Periksa M15 pukul 09.15</summary>

| Bagian | Harga | Asal |
|---|---:|---|
| Open | 2.414,50 | B |
| High | 2.416,10 | C |
| Low | 2.413,95 | C |
| Close | 2.414,60 | D |

Boleh. Kita mencari harga tertinggi dan terendah secara terpisah. Kali ini keduanya terjadi di dalam lima menit yang sama.

Rentang M15 sebesar 2,15 atau 21,5 pip. Badannya hanya naik 0,10 atau 1 pip. Kalau kamu cuma melihat dua tepi badan, banyak gerakan yang baru kita ikuti tidak terlihat.

</details>

Masih ingat pertanyaan tentang urutan high dan low di akhir Bab 05? Dari satu M15 itu saja kita belum tahu mana yang lebih dulu. Kita turun ke M5 dan ternyata kedua ekstrem masih ada di C. Kalau berhenti di situ, jawabannya juga belum tersedia.

Sekarang turun sekali lagi ke tabel M1. Low terjadi dalam menit 09.20, sedangkan high ada dalam menit 09.23. Kali ini kita punya cukup bukti bahwa low lebih dulu. Kita tahu urutannya karena kedua ekstrem sudah berada di **dua periode berbeda**.

## Coba ambil keputusan dua menit lebih awal

Saya putar mundur waktu ke **09.27.00**. Sekarang tutup seluruh baris D yang tadi kamu lihat. Angka akhirnya belum tersedia bagi orang yang sedang melihat pasar pada 09.27.

Seorang teman menulis di jurnal, “M15 pukul 09.15 sudah ditutup naik satu pip. Saya melihatnya pukul 09.27.”

Kamu tahu pada 09.30 hasilnya memang begitu. Apakah catatan itu boleh kita terima?

<details>
<summary>Periksa batas waktu tanpa memakai hasil akhirnya</summary>

Pukul 09.27, B dan C sudah selesai. D baru berjalan dua menit. M15 pukul 09.15 masih memiliki tiga menit tersisa. Kita belum berhak memakai close akhir D.

Kalau data lengkap, M5 terakhir yang sudah selesai berlabel **09.20**. M15 terakhir yang sudah selesai berlabel **09.00**. Kita tahu label waktunya, tetapi tidak bisa menghitung OHLC M15 pukul 09.00 dari kartu A saja.

Catatan yang bisa kita pertanggungjawabkan saat itu adalah “M5 pukul 09.20 sudah selesai. M15 pukul 09.15 masih berjalan.”

</details>

Sekarang saya kembalikan jam ke 09.30, tetapi saya cabut kartu C dari tabel. B dan D sudah selesai. Bisakah kita mengambil high terbesar dari dua kartu yang tersisa dan menyebutnya high M15?

Coba hitung. Kamu akan mendapat 2.415,85. Tadi saat C masih ada, kita menemukan 2.416,10. Hilangnya satu kartu sudah cukup untuk mengubah puncak dan dasar yang kamu lihat.

Di sini kamu perlu membedakan **waktu sudah lewat** dari **data sudah lengkap**. Saat latihan meminta kamu menyusun M15 sendiri, tandai data belum lengkap jika satu bagian hilang. Jangan mengganti C dengan kartu A hanya supaya jumlahnya kembali tiga.

## Dari menit ke jam

Di Mapping, kamu akan sering melihat empat pilihan ini. Saya sejajarkan semuanya dengan satu waktu pengamatan, Rabu, 16 Desember 2026 pukul **09.27 WITA**. Kita anggap data lengkap. Waktu mulai mengikuti batas candle pada simulasi Amy FX Pro.

| Timeframe | Lama satu candle | Sedang berjalan | Terakhir selesai |
|---|---|---|---|
| M5 | 5 menit | 09.25–09.30 | 09.20–09.25 |
| M15 | 15 menit | 09.15–09.30 | 09.00–09.15 |
| H1 | 1 jam | 09.00–10.00 | 08.00–09.00 |
| H4 | 4 jam | 08.00–12.00 | 04.00–08.00 |

Pilih satu baris dan baca dari kanan ke kiri. Kalau kamu memakai H4 yang sudah selesai, pembaruan 09.20 belum bisa ikut masuk ke dalamnya. Di M5, seluruh perjalanan 09.20 sampai sebelum 09.25 sudah bisa diperiksa.

Untuk H4 pada contoh ini, Mapping membutuhkan empat bagian H1 yang lengkap. Periode 08.00–12.00 memerlukan H1 berlabel 08.00, 09.00, 10.00 dan 11.00. Kalau kamu membandingkan dengan chart dari sumber lain, periksa juga batas awal periodenya. Mengubah tulisan jam ke WITA belum tentu membuat pengelompokan empat jam dari dua penyedia menjadi sama.

## Jam di layar siapa yang kita pakai?

Seorang teman mengirimkan catatan bertuliskan “emas bergerak pukul 01.20”. Kamu membuka chart pada 01.20 WITA dan tidak menemukan pergerakan yang dia maksud.

Saya minta kamu membalas pesannya dengan satu pertanyaan sebelum mengganti sumber data atau timeframe.

<details>
<summary>Lihat keterangan yang belum dia kirim</summary>

“Jam 01.20 itu tanggal berapa dan pakai zona waktu apa?”

Temanmu menjawab, “16 Desember 2026, 01.20 UTC.”

WITA berada delapan jam di depan UTC. Tambahkan delapan jam dan kamu akan tiba di **16 Desember pukul 09.20 WITA**. Sekarang kita sudah punya waktu yang bisa dicari di layar latihan.

Kalau dia mengirim 16 Desember pukul 18.20 UTC, kamu akan tiba di **17 Desember pukul 02.20 WITA**. Ingat ikut mengganti tanggal ketika melewati tengah malam.

</details>

Delapan jam tadi kita tambahkan karena sumbernya sudah menyebut UTC. Kalau kamu melihat waktu server broker, cari tahu zona waktu server untuk tanggal itu. Kalau aplikasi sudah menampilkan WITA, biarkan angkanya. Menambah delapan jam lagi justru memindahkan kamu ke peristiwa lain.

## Mengapa jam New York bergeser di HP saya?

Kita sudah menyamakan jam kedua layar. Sekarang coba buka dua rekaman pada jam yang sama, **19.30 WITA**, tetapi tanggalnya berbeda. Di satu layar Mapping tertulis NY Killzone. Di layar lain waktunya belum masuk jendela itu.

Kamu bisa memeriksa penyebabnya tanpa melihat harga sama sekali.

Di sini kita memakai istilah *sesi* untuk membicarakan waktu kegiatan pasar di suatu wilayah. Di dalam hari perdagangan, Mapping menandai beberapa rentang waktu khusus yang disebut *killzone*. Label itu membantu kita mengenali kapan sebuah peristiwa terjadi. Label tersebut tidak memberi tahu arah harga atau apakah sebuah transaksi layak dibuka.

Untuk label NY Killzone, jam yang diperiksa Mapping adalah mulai 07.00 sampai sebelum 11.00 **waktu New York**. Pada sebagian tahun, New York memajukan jamnya satu jam. Perubahan musiman itu disebut *daylight saving time* atau DST. WITA tetap UTC+8.

| Tanggal contoh | WITA | New York | Apakah sudah pukul 07.00 di sana? |
|---|---|---|---|
| 15 Juli 2026 | 19.30 | 07.30 EDT | Sudah |
| 16 Desember 2026 | 19.30 | 06.30 EST | Belum |

Saat memakai EDT, New York berada 12 jam di belakang WITA. Saat memakai EST, selisihnya 13 jam. Coba ulangi dengan jam lokal New York yang tetap, misalnya pukul 07.00. Pada bulan Juli di HP kita tertulis 19.00 WITA. Pada contoh Desember tertulis 20.00 WITA.

Saya sengaja memakai dua hari Rabu agar perbedaan akhir pekan tidak ikut masuk dalam percobaan ini.

### Baca label waktu di Mapping

Berikut hasil pembacaan jam pada dua tanggal contoh menggunakan Mapping pro.499. Waktu di tabel sudah dalam WITA. Awal rentang termasuk, ujungnya masuk ke periode berikutnya.

| Label | 15 Juli 2026 | 16 Desember 2026 |
|---|---|---|
| Rollover | 05.00–06.00 | 06.00–07.00 |
| Transisi Pra-Asia | 08.00–09.00 | 08.00–09.00 |
| Asia Killzone | 09.00–12.00 | 09.00–13.00 |
| London Killzone | 14.00–17.00 | 15.00–18.00 |
| NY Killzone | 19.00–23.00 | 20.00–00.00 hari berikutnya |

Mungkin kamu memperhatikan sesuatu. Kalau jam bergeser satu jam, kenapa awal Asia di kedua kolom sama?

Mapping memberi label khusus **Transisi Pra-Asia** sepanjang pukul 08.00 WITA. Pada contoh Juli, jam itu sudah masuk rentang Asia menurut jam New York, tetapi label transisi diperiksa lebih dulu. Akibatnya kedua contoh baru menampilkan Asia Killzone pukul 09.00 WITA. Demikian juga, label London pada versi ini dihitung dari rentang pukul 02.00 sampai sebelum 05.00 waktu New York. Gunakan tabel ini untuk membaca aplikasi pada tanggal contoh, bukan sebagai jadwal buka seluruh pasar di kota-kota tersebut.

*Rollover* menandai pergantian hari perdagangan dalam model kita. Mapping menahan peluang baru pada jeda tersebut dan saat pasar akhir pekan ditandai tutup. Jam perdagangan aktual XAU/USD di akunmu juga dipengaruhi ketentuan penyedia dan hari libur. Periksa spesifikasi simbol dan pemberitahuan broker. Jangan mengisi menit yang hilang dengan harga rekaan hanya agar chart terlihat berurutan.

## Latihan mandiri · Satu menit sebelum New York

Kita pindah ke **16 Desember 2026 pukul 19.59 WITA**. Temanmu tinggal di zona UTC. Dia ingin tahu apakah M15 yang dimulai pukul 11.45 UTC sudah selesai. Dia juga ingin tahu apakah candle itu dimulai di NY Killzone.

Saya hanya membuka dua M5 yang sudah selesai dan satu yang sedang berjalan. Kolom paling kanan berisi harga terakhir yang tersedia pada saat jeda.

| M5 WITA | Open | High | Low | Terakhir |
|---|---:|---:|---:|---:|
| 19.45 | 2.431,20 | 2.431,80 | 2.430,90 | 2.431,50 |
| 19.50 | 2.431,50 | 2.432,40 | 2.431,10 | 2.432,00 |
| 19.55 · berjalan | 2.432,00 | 2.432,20 | 2.431,40 | 2.431,70 |

Tulis balasan singkat untuk temanmu. Samakan zona waktunya dulu. Sebutkan M5 terakhir yang sudah selesai, status M15 dan kapan kamu bisa memeriksa hasil akhirnya. Tandai juga angka yang masih mungkin berubah pada baris terakhir.

<details>
<summary>Periksa balasan sebelum memajukan waktu</summary>

“11.45 UTC itu 19.45 WITA. Pada 19.59, M5 terakhir yang selesai berlabel 19.50. M15 kita masih berjalan sampai 20.00 WITA dan dimulai sebelum NY Killzone.”

Di baris terakhir, open tetap. High bisa bertambah, low bisa turun dan harga terbaru bisa bergerak ke kedua arah. Pada jeda ini kita belum boleh mengisi close akhir dengan 2.431,70.

Kalau kamu sudah menandai NY Killzone, coba periksa tanggalnya. Pada 15 Juli, pukul 19.45 WITA memang berada di dalam jendela itu. Pada 16 Desember, kita masih menunggu sampai pukul 20.00.

</details>

Sekarang waktu sudah mencapai **20.00 WITA** dan semua data periode sebelumnya telah diterima. M5 pukul 19.55 selesai dengan open 2.432,00, high 2.432,20, low 2.430,50 dan close 2.430,80. Harga pertama pada pukul 20.00 adalah 2.430,65.

Susun M15. Apa yang akan kamu lakukan dengan 2.430,65? Setelah itu tentukan apakah candle yang baru selesai dan candle yang baru dimulai mendapat label sesi yang sama jika kita menilai waktu pembukaannya.

<details>
<summary>Buka hasil M15 dan periksa kedua tanggal</summary>

M15 pukul 19.45 memiliki **O 2.431,20 · H 2.432,40 · L 2.430,50 · C 2.430,80**. High berasal dari M5 kedua dan low dari M5 ketiga. Angka 2.430,65 menjadi open periode berikutnya.

Candle 19.45 dimulai sebelum NY Killzone. Candle 20.00 dimulai tepat saat NY Killzone pada tanggal itu. Kalau kamu melihat label NY di layar sekarang, jangan memindahkannya ke semua candle yang sudah berlalu.

Seandainya kita mengulang jam yang sama pada 15 Juli, kedua waktu pembukaan itu sama-sama berada di NY Killzone. Kita hanya mengubah tanggal, tanpa mengubah satu pun angka harga.

</details>

## Uji paham

Berikan satu poin pada setiap jawaban benar.

**1.** Pukul 10.14 WITA, M5 aktif berlabel 10.10. Kapan periode itu berakhir?

- **A.** 10.14
- **B.** 10.15
- **C.** 10.20

<details>
<summary>Periksa jawaban 1</summary>

**B.** Label menunjukkan awal. Tambahkan lima menit. Pembaruan tepat 10.15 masuk ke candle baru.

</details>

**2.** Kamu menyusun M15 pukul 11.30. M5 pukul 11.30 dan 11.40 sudah ada. Pukul 11.45 sudah lewat, tetapi M5 pukul 11.35 belum diterima. Apa yang kamu catat?

- **A.** Data untuk menyusun M15 itu belum lengkap.
- **B.** Pakai M5 pukul 11.25 sebagai pengganti.
- **C.** Pakai harga tertinggi dan terendah dari dua M5 yang terlihat sebagai hasil pasti.

<details>
<summary>Periksa jawaban 2</summary>

**A.** Kita kehilangan lima menit di tengah. Periode yang hilang bisa memuat high atau low yang mengubah hasil.

</details>

**3.** Rekaman menunjukkan 16 Desember pukul 17.40 UTC. Kapan waktu yang sama dalam WITA?

- **A.** 16 Desember pukul 09.40.
- **B.** 16 Desember pukul 17.40.
- **C.** 17 Desember pukul 01.40.

<details>
<summary>Periksa jawaban 3</summary>

**C.** Tambahkan delapan jam ke UTC dan pindahkan tanggal ketika melewati tengah malam.

</details>

**4.** Pada 15 Juli 2026 pukul 14.30 WITA, label apa yang muncul menurut tabel Mapping?

- **A.** Asia Killzone.
- **B.** London Killzone.
- **C.** NY Killzone.

<details>
<summary>Periksa jawaban 4</summary>

**B.** Pada tanggal itu jendela London dimulai 14.00 WITA. Kalau kamu menunggu sampai 15.00, periksa apakah kamu memakai kolom Desember.

</details>

**5.** Satu H1 selesai. High dan low H1 itu berasal dari satu M5 yang sama. Dari OHLC M5 tersebut saja, bisakah kita memastikan ekstrem mana yang terjadi lebih dulu jika keduanya berada di luar badan?

- **A.** Belum. Kita perlu informasi urutan yang lebih rinci.
- **B.** Bisa. Warna H1 menentukan urutannya.
- **C.** Bisa. High selalu lebih dulu karena ditulis sebelum low.

<details>
<summary>Periksa jawaban 5</summary>

**A.** Berpindah timeframe baru menyelesaikan pertanyaan urutan jika bukti yang kita butuhkan benar-benar terlihat.

</details>

Empat jawaban benar memenuhi ambang teori. Untuk praktik, periksa apakah kamu bisa menyusun sendiri tiga M5 yang tepat, berhenti saat data belum cukup dan memilih kolom tanggal yang benar.

## Ujian Level 1 · Baca akun dan chart yang sama

Saya beri kamu dua layar dari satu akun. Tidak ada pertanyaan tentang ke mana emas akan bergerak. Ceritakan apa yang sudah terjadi dan apa yang masih belum diketahui pada **16 Desember 2026 pukul 15.12 WITA**.

**Layar akun demo**

| Keterangan | Catatan simulasi |
|---|---|
| Produk | CFD XAU/USD · 100 troy ounce per lot |
| Saldo sebelum transaksi | 500,00 USD |
| Riwayat order | Sell Limit 0,02 lot di 2.452,00 · Filled |
| Riwayat deal | Sell masuk 0,02 lot di 2.452,00 pukul 15.06 |
| Posisi | Masih terbuka |
| Bid / Ask terbaru | 2.451,20 / 2.451,50 |

Tidak ada posisi lain, setoran, penarikan, komisi atau biaya inap. Semua harga transaksi sudah memakai sisi Bid atau Ask yang sesuai.

**Layar chart Bid**

| M5 | Open | High | Low | Harga terakhir |
|---|---:|---:|---:|---:|
| 15.00 | 2.450,80 | 2.451,70 | 2.450,40 | 2.451,40 |
| 15.05 | 2.451,40 | 2.452,30 | 2.451,00 | 2.451,60 |
| 15.10 | 2.451,60 | 2.451,80 | 2.451,10 | 2.451,20 |

Coba jelaskan dengan bahasamu sendiri.

1. Produk dan jenis dana apa yang digunakan? Apa bukti penjualan sudah terjadi?
2. Jika posisi ditutup pada kuotasi yang terlihat, harga mana yang dipakai? Berapa spread sekarang dan berapa selisih posisi dalam pip?
3. Berapa hasil berjalan, balance dan equity saat jeda? Bisakah kamu menentukan margin dari informasi yang diberikan?
4. Tunjuk M5 terakhir yang sudah selesai dan bacakan OHLC-nya. Apakah M15 pukul 15.00 sudah punya close akhir?
5. Sebutkan label jendela Mapping saat itu. Apakah label tersebut cukup untuk membuka transaksi baru?

<details>
<summary>Buka pemeriksaan setelah kelima jawaban dicatat</summary>

**Akun dan transaksi.** Ini kontrak selisih harga atas emas dengan dana virtual. Sell Limit tercatat Filled. Deal masuk mengonfirmasi penjualan 0,02 lot pada 2.452,00. Posisi masih ada.

**Dua jenis selisih.** Menutup SELL berarti membeli kembali di Ask 2.451,50. Spread terbaru 2.451,50 − 2.451,20 = 0,30 atau 3 pip. Selisih posisi 2.452,00 − 2.451,50 = +0,50 atau **+5 pip**. Kalau kamu mendapat +8 pip, lihat apakah kamu memakai Bid untuk keluar. Kalau mendapat +2 pip, periksa apakah spread dipotong lagi.

**Nilai akun.** Posisi mewakili 2 troy ounce. Hasil berjalan +1,00 USD. Balance 500,00 USD dan equity 501,00 USD. Kita belum diberi leverage untuk perhitungan margin dalam model latihan. Mengambil leverage dari contoh Bab 03 akan memasukkan informasi yang tidak diberikan di soal ini.

**Batas candle.** M5 pukul 15.05 sudah selesai dengan O 2.451,40, H 2.452,30, L 2.451,00 dan C 2.451,60. M5 pukul 15.10 serta M15 pukul 15.00 masih berjalan sampai 15.15.

**Konteks waktu.** Pukul 15.12 pada tanggal itu berada di London Killzone. Kita baru tahu kapan peristiwa terjadi. Kita belum memeriksa syarat untuk membuka transaksi lain.

</details>

Periksa setiap kemampuan secara terpisah. Jika kamu tertukar dana demo dan uang riil, buka [Bab 01](01-mengenal-trading-emas.md). Jika keliru memilih harga keluar, kembali ke [Bab 02](02-bid-ask-spread-pip-dan-point.md). Untuk nilai uang dan saldo, gunakan [Bab 03](03-lot-leverage-margin-balance-dan-equity.md). Bila belum yakin pesanan sudah terlaksana, telusuri [Bab 04](04-market-limit-dan-stop-di-mt5.md). Bila kesulitannya ada di harga terakhir, bandingkan [Bab 05](05-candlestick-dan-ohlc.md) dengan jeda 09.27 di bab ini.

## Satu penanda yang belum boleh kita pasang

Tetap di chart ujian. Geser perhatianmu dari kolom close ke kolom **high**. High pertama 2.451,70, high kedua 2.452,30 dan high ketiga sejauh ini 2.451,80.

Puncak di tengah terlihat jelas. Kamu mungkin sudah ingin memberi tanda di sana. Saya ingin menahan jarimu sebentar.

**Kalau sebelum 15.15 harga naik sampai 2.452,40, apa yang terjadi pada puncak yang ingin kamu tandai tadi?**

Kita akan membawa tiga candle ini ke Bab 07. Di sana kita mulai belajar kapan sebuah titik balik benar-benar bisa dikonfirmasi.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

**Visual dan waktu.** Kunci semua chart pada satu jam simulasi. Pisahkan label waktu mulai, batas akhir dan waktu observasi. Saat mundur ke 09.27, sembunyikan OHLC akhir D termasuk perubahan skala yang membocorkan harga. Sediakan tiga kartu yang bisa dipilih lewat ketukan atau daftar. Saat satu bagian hilang, terima pilihan data tidak lengkap. Pertahankan logika batas periode dan penyaringan candle tertutup yang sama dengan Mapping dan Candle Replay.

**Sesi.** Gunakan Asia/Makassar untuk tampilan dan America/New_York untuk aturan waktu pada versi acuan. Label tabel menggambarkan hasil klasifikasi jam aktual pada dua tanggal contoh. Jangan memakai rentang gabungan DST dan EST sebagai durasi satu sesi. Pemeriksaan jam tidak menggantikan pemeriksaan kalender, kesehatan data atau aturan entry. Tabel menggambarkan jam model, tanpa rekomendasi waktu transaksi.

**Penilaian.** Catat pengelompokan periode, ketepatan OHLC, batas informasi, konversi tanggal dan label sesi secara terpisah. Pada ujian level, simpan bukti pilihan tiap layar dan jawaban pertama. Jika pembaca membaca candle berjalan sebagai final, ulangi pada 15.14 dan 15.15 dengan data lengkap. Jika memakai Bid untuk menutup SELL, sorot sisi kuotasi. Jangan menilai bab struktur melalui pertanyaan penutup.

**Rujukan**

- [MetaTrader 5 · Pembentukan candle dari data satu menit](https://www.metatrader5.com/en/terminal/help/trading_advanced/price_data)
- [BMKG · Tanda Waktu Nasional](https://www.bmkg.go.id/tanda-waktu)
- [NIST · Pergantian DST di Amerika Serikat](https://www.nist.gov/pml/time-and-frequency-division/popular-links/daylight-saving-time-dst)
- [Amy FX Pro · Pengelompokan periode dan klasifikasi jam](../../../app/src/main/assets/apps/mapping/js/ict-workspace/adaptive-playbook-engine.js)
- [Amy FX Pro · Kelengkapan H4 dan kesehatan data](../../../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-policy.js)
- [Amy FX Pro · Penggunaan status waktu pada Mapping](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js)

</details>
