# Bab 07 · Zona Waktu dan Sesi Pasar
<!-- sesi-waktu@3 -->
<!-- materi-saja -->
> Memahami hubungan waktu server, UTC, WITA dan sesi pasar tanpa mencampur jam analisis.

Perdagangan emas melibatkan berbagai pusat aktivitas di seluruh dunia. Satu kejadian di pasar dapat tercatat dengan jam yang berbeda apabila data ditampilkan di wilayah atau server yang berbeda.

Pemahaman zona waktu diperlukan agar trader dapat membaca candle, kalender ekonomi dan sesi pasar pada waktu yang tepat.

## 7.1 UTC, WITA dan Waktu Broker

UTC merupakan acuan waktu yang digunakan untuk menyelaraskan berbagai zona waktu. Waktu Indonesia Tengah, atau WITA, lebih cepat delapan jam daripada UTC dan dituliskan sebagai UTC+8.

Broker dapat menggunakan zona waktu server yang berbeda. Sebagian aplikasi juga memungkinkan pengaturan zona waktu chart yang tidak sama dengan zona waktu server.

Konversi waktu harus dimulai dari zona waktu yang digunakan oleh data sumber. Setelah waktunya diselaraskan dengan UTC, waktu tersebut dapat dikonversi ke WITA. Apabila waktu melewati tengah malam, tanggalnya juga harus disesuaikan.

!illustration utc-wita

## 7.2 EST, EDT dan Waktu London

Wilayah New York menggunakan waktu standar EST (*Eastern Standard Time*) dan waktu musim panas EDT (*Eastern Daylight Time*). Pergantian jam atau daylight saving time menyebabkan selisih waktu New York terhadap WITA berubah sepanjang tahun.

| Waktu setempat | Offset dari UTC | Selisih ke WITA |
|---|---|---|
| New York EST | UTC−5 | +13 jam |
| New York EDT | UTC−4 | +12 jam |
| London GMT | UTC+0 | +8 jam |
| London BST | UTC+1 | +7 jam |

EST biasanya berlaku dari awal November hingga pertengahan Maret. Di Amerika Serikat, DST dimulai pada Minggu kedua Maret dan berakhir pada Minggu pertama November. London mengikuti jadwal berbeda: pergantian ke BST pada Minggu terakhir Maret dan kembali ke GMT pada Minggu terakhir Oktober.

Periksa tanggal dan aturan zona waktu yang berlaku pada rekaman yang sedang dipelajari. WITA sendiri tidak mengalami pergantian DST.

!illustration timezone-conversion

## 7.3 Sesi Aktivitas Pasar

Sesi pasar merupakan pengelompokan periode aktivitas perdagangan berdasarkan pusat-pusat keuangan. Sesi Asia, London dan New York membantu trader memahami kapan wilayah tertentu sedang aktif.

Sesi-sesi tersebut tidak selalu terpisah secara sempurna. Periode aktivitas dapat bertumpang tindih saat dua pusat pasar beroperasi pada waktu yang bersamaan.

!illustration market-sessions

Perlu dibedakan antara waktu sesi aktivitas dan jam produk. Produk emas pada suatu broker dapat memiliki jeda harian, jadwal libur atau penutupan khusus. Oleh sebab itu, jam perdagangan aktual perlu diperiksa pada spesifikasi instrumen.

## 7.4 Batas Hari Perdagangan dan Jendela Analisis

Tidak semua chart menggunakan tengah malam WITA sebagai batas hari perdagangan. Penyedia data atau model analisis dapat menggunakan batas hari tertentu.

Dalam pembelajaran ICT, sebagian analisis menggunakan pergantian hari pada pukul 17.00 waktu New York. Dalam WITA, batas ini berada pada pukul 06.00 keesokan hari saat EST atau pukul 05.00 keesokan hari saat EDT. Batas tersebut tidak otomatis sama dengan jam operasional setiap broker atau penutupan candle D1 penyedia data.

!illustration ict-day-boundary

Killzone merupakan jendela waktu pengamatan dalam model tertentu. Killzone bukan sinonim dari sesi aktivitas atau jam pembukaan pasar. Konsep Killzone dan Silver Bullet akan dibahas lebih mendalam pada level yang sesuai.

!illustration session-vs-product-killzone

## 7.5 Menyamakan Waktu Sebelum Membaca Pasar

Pencatatan waktu yang akurat memungkinkan harga pada chart, kalender ekonomi dan riwayat transaksi dibandingkan secara benar.

Gunakan tanggal lengkap beserta zona waktunya. Perhatikan pergantian hari, perubahan DST, dan jadwal produk. Dengan cara ini, kita dapat menghindari kesalahan membaca candle yang terjadi pada waktu berbeda.

Setelah mengenal dasar instrumen, chart dan waktu, kita perlu memahami batas risiko sebelum melakukan transaksi.
