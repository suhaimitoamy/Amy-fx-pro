# Bab 20 · PDH, PDL, PWH, PWL dan Asia High/Low
<!-- ekstrem-periode@4 -->
<!-- materi-saja -->
> Menetapkan ekstrem periode yang sudah selesai tanpa mencampur waktu dan riwayat.

## 20.1 High dan Low Hari Sebelumnya

**Previous Day High (PDH)** adalah high tertinggi pada hari perdagangan sebelumnya yang telah selesai. **Previous Day Low (PDL)** adalah low terendahnya. Keduanya berasal dari satu periode waktu lengkap, tidak harus merupakan swing tiga candle. Old daily high dan low mudah terlihat banyak trader. Karena itu, dalam ICT kita mencari pool BSL di atas PDH dan pool SSL di bawah PDL.

Dalam latihan ini kita memakai batas hari perdagangan pukul 17.00 New York. Saat EST (UTC−5), batas itu setara 06.00 WITA pada hari berikutnya. Saat EDT (UTC−4), batas menjadi 05.00 WITA. Hari kalender Indonesia tidak selalu sama dengan hari perdagangan.

!illustration l3-day

Ilustrasi menunjukkan hari sebelumnya yang telah selesai pada high 2520 dan low 2480. Arsiran baru memanjang dari batas periode ke hari berikutnya: buy stop potensial di atas 2520, sell stop potensial di bawah 2480. Pada hari yang sedang berjalan, garis PDH dan PDL tetap di nilai lama. Bila harga melewati PDH, status kunjungan berubah, bukan angka PDH. High baru baru menjadi PDH setelah hari perdagangan tersebut selesai dan menjadi acuan hari berikutnya.

Jika Senin baru mulai dan akhir pekan tidak memiliki sesi perdagangan sah, hari selesai terakhir umumnya Jumat. Hari libur dan jam produk tetap perlu diperiksa. Jangan mengisi data yang kosong dengan candle rekaan.

## 20.2 High dan Low Pekan Sebelumnya

**Previous Week High (PWH)** dan **Previous Week Low (PWL)** berasal dari pekan perdagangan lengkap terakhir, bukan sekadar lima candle D1 terakhir yang dihitung secara bergeser.

!illustration l3-week

Dalam ilustrasi, high tertinggi pekan lalu 2523 dan low terendah 2477. Calon buy stop berada di atas PWH; calon sell stop berada di bawah PWL. Extreme mingguan merupakan acuan yang lebih luas, bukan sinyal langsung untuk M5. Selama pekan baru berlangsung, kedua garis itu tetap berasal dari pekan lalu, meskipun harga baru membuat high atau low lainnya. PDH/PDL dapat berpindah setiap hari selesai, sedangkan PWH/PWL berpindah ketika pekan berikutnya menjadi acuan.

## 20.3 Asia High dan Asia Low

Untuk pemetaan ICT, Academy memakai jendela Asia range 20.00 hingga 00.00 New York. Saat EST jendela ini berlangsung 09.00–13.00 WITA; saat EDT menjadi 08.00–12.00 WITA. Jendela ICT bukan waktu pembukaan bursa Tokyo. Periksa kalender produk dan ketersediaan data; jam perdagangan nyata mengikuti broker.

!illustration l3-asia

Data XAU/USD M15 tanggal 30 Desember 2026 memperlihatkan 16 candle dalam jendela 09.00 sampai 12.45 WITA. Asia High final adalah 3556,587 pada 09.45 dan Asia Low 3530,562 pada 09.00. Nilai final baru diketahui pukul 13.00 setelah candle terakhir periode ditutup.

!illustration l3-asia-after

Candle mulai 13.00 berada di luar jendela. High 3565,328 masuk ke sisi buy-side di atas Asia High. Kita tetap mencatat garis Asia High 3556,587 sebagai ekstrem periode selesai. Area acuan dikunjungi, nilai high lama tidak diganti. Jangan memasukkan candle baru ke periode yang sudah ditutup.

## 20.4 Asal dan Status Level

PDH, PDL, PWH, PWL serta high/low sesi adalah nama asal Liquidity Pool. Saat membaca peta, lihat yang belum dikunjungi serta skala timeframe-nya; jangan hanya mengumpulkan garis. Sebagian dapat berada pada harga yang sama. Itu bukan bukti adanya sejumlah order terpisah pada tiap label. Jika riwayat periode belum lengkap, ekstrem final belum dapat ditentukan dengan pasti. Peta yang baik mempertahankan nilai periode selesai dan memperbarui status kunjungan secara terpisah.

