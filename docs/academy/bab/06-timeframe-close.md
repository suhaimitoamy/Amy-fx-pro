# Bab 06 · Timeframe dan Penutupan Candle
<!-- timeframe-close@3 -->
<!-- materi-saja -->
> Memahami durasi candle, hubungan antartimeframe dan kapan informasi penutupan tersedia.

Candlestick tidak menyimpan seluruh pergerakan harga tanpa batas waktu. Setiap batang mewakili satu periode yang ditetapkan. Periode inilah yang membedakan antara chart dengan waktu yang pendek dan chart dengan waktu yang lebih panjang.

## 6.1 Pengertian Timeframe

Timeframe adalah durasi waktu yang dirangkum dalam satu candle. Huruf M digunakan untuk menit, H untuk jam, D untuk hari dan W untuk pekan.

| Timeframe | Durasi satu candle |
|---|---|
| M1 | 1 menit |
| M5 | 5 menit |
| M15 | 15 menit |
| M30 | 30 menit |
| H1 | 1 jam |
| H4 | 4 jam |
| D1 | 1 hari perdagangan |
| W1 | 1 pekan perdagangan |

Selain interval tersebut, platform tertentu menyediakan interval lain. Timeframe tidak sama dengan ukuran tampilan chart. Memperbesar chart dengan jari hanya mengubah tampilan, bukan durasi setiap candle.

!illustration timeframe-duration

## 6.2 Hubungan Candle pada Timeframe Berbeda

Candle pada timeframe yang lebih besar dapat dibentuk dari beberapa candle pada timeframe yang lebih kecil, selama waktu, sumber dan jenis harga datanya selaras.

Satu candle M15 merangkum tiga candle M5 pada interval yang sama. Open diambil dari open candle pertama, high dari high tertinggi, low dari low terendah, dan close dari close candle terakhir.

!illustration timeframe-aggregate

Candle yang lebih kecil dapat mempunyai arah berbeda dari candle besar yang merangkumnya. Perbedaan ini tidak berarti salah satu chart keliru. Harga pembukaan dan jangka waktu yang digunakan memang berbeda.

## 6.3 Kapan Candle Dinyatakan Selesai?

Candle berjalan mengalami perubahan sampai interval waktunya berakhir. Candle yang dimulai pada suatu batas waktu mencakup informasi sampai sebelum batas interval berikutnya. Data pada batas berikutnya menjadi bagian dari interval baru, sesuai aturan pencatatan penyedia data.

Penutupan menjadi penting ketika suatu aturan analisis membutuhkan bukti closing price. Harga yang sempat melewati tingkat tertentu selama candle berjalan belum tentu bertahan di luar tingkat tersebut pada saat penutupan.

!illustration close-timeline

!illustration close-vs-wick

Setiap timeframe memiliki waktu penutupan sendiri. Penutupan M5 tidak otomatis menjadi konfirmasi penutupan M15, H1 atau H4.

## 6.4 Keselarasan Data dan Waktu

Agar candle yang dibandingkan benar-benar sesuai, perlu diperhatikan sumber data, simbol, jenis harga, awal interval dan waktu penutupannya.

Pada kondisi koneksi terputus, berlalunya waktu tidak selalu berarti aplikasi telah menerima data candle yang lengkap. Periksa waktu data terakhir serta apakah terdapat celah pada periode pasar aktif. Jangan membuat candle rekaan untuk mengisi data yang hilang.

Jeda perdagangan resmi berbeda dengan kehilangan data selama pasar aktif. Selain itu, batas candle harian dan mingguan dapat mengikuti aturan penyedia data atau sesi broker.

!illustration data-gap

## 6.5 Perbedaan Analisis dan Pelaksanaan Transaksi

Menunggu candle tertutup berarti menunggu informasi yang dibutuhkan oleh suatu aturan analisis. Hal ini tidak berarti semua kegiatan trading harus menunggu penutupan candle. Peringatan harga dan instruksi pengelolaan risiko dapat terpicu ketika candle masih berjalan.

Hubungkan selalu timeframe dengan tujuan observasi dan aturan yang digunakan. Untuk membaca waktu candle dengan benar, kita juga perlu memahami zona waktu serta sesi pasar pada bab berikutnya.
