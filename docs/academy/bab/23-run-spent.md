# Bab 23 · Liquidity Run dan Spent Liquidity
<!-- run-spent@4 -->
<!-- materi-saja -->
> Membaca kelanjutan setelah level dilewati dan memperbarui statusnya secara berurutan.

## 23.1 Satu Penutupan Belum Menjadi Run

**Liquidity Run** adalah pergerakan harga yang berlanjut setelah mencapai satu pool, sering menuju pool lain yang masih berada di depannya. Order stop yang terpicu dapat ikut memperkuat arus beli atau jual. Dalam riset pasar valuta asing oleh Carol L. Osler (New York Fed Staff Report 150), aktivasi stop-loss di area tempat order cenderung berkumpul ditemukan dapat memperkuat pergerakan harga. Ini bukan jaminan setiap sweep akan menjadi run. Tidak semua candle berikut harus berwarna sama. Yang dinilai adalah bukti kelanjutan, bukan janji arah.

!illustration l3-run

Setelah sweep SSL 3540,145 dan close-break pada 23.50, candle berikut menutup 3536,318 pukul 23.55. Pantulan lokal sampai close 3537,700 pukul 00.00 tetap berada di bawah batas. Pukul 00.15 harga menutup 3526,964, makin jauh dari acuan. Ini menunjukkan penurunan yang berlanjut, bukan hanya wick sesaat.

!illustration l3-run-contrast

Dua perjalanan dapat mulai dari pool yang sama. Setelah harga masuk ke sell-side, harga dapat kembali ke dalam atau melanjutkan ke pool berikutnya. Pada ilustrasi pertama harga melewati batas tetapi kembali ke dalam. Pada ilustrasi kedua harga menutup di luar dan beberapa candle berikut melanjutkan ekspansi. Hasil kelanjutan hanya dapat diketahui setelah candle-candle berikut tersedia.

## 23.2 Level Lama yang Sudah Dikunjungi

**Spent Liquidity** pada peta menandakan batas pool yang dipantau telah dicapai atau dilewati sesuai aturan yang dipilih. Arsiran abu-abu menandai pool lama yang dikunjungi, sedangkan arsiran biru/kuning menandai pool potensial yang masih belum dikunjungi. Dalam Academy, sentuhan atau lintasan ekstrem dicatat agar level lama tidak diprioritaskan lagi sebagai fresh. Istilah ini bukan klaim bahwa semua order riil telah habis.

!illustration l3-spent-levels

Dalam ilustrasi harga sudah masuk ke sisi bawah pool pada SSL 2460 dan 2458,50 dengan low 2457,40. Pool bawah SSL 2454 belum tercapai. Jika harga memantul kembali, dua level lama tetap memiliki riwayat kunjungan. Pantulan tidak menghidupkan kembali status fresh.

## 23.3 Perbarui Status Berdasarkan Waktu

!illustration l3-spent-timeline

Pada M5 historis 31 Desember 2026, sampai close 00.55 acuan SSL lokal 3522,178 dan batas bawah range 3521,487 belum disentuh kembali. Candle 00.55 kemudian menutup 3519,836 pada 01.00 setelah mencapai low 3519,783. Kedua level kini telah dilewati. Jangan memasukkan kejadian ini ke peta yang disimpan pada 00.55.

Jika kemudian muncul swing low baru yang terkonfirmasi dan belum dikunjungi, catat sebagai level baru dengan waktu pembentukan sendiri. Data putus atau tidak lengkap berarti status kunjungan tidak dapat dipastikan. Dalam semua kasus, status spent merupakan bagian dari riwayat harga, bukan prediksi.

