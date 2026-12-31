# Bab 48 · Berita ekonomi dan risiko eksekusi
<!-- risiko-berita@3 -->
<!-- materi-saja -->
> Membaca jadwal, hasil rilis, dan batas data sebelum membuat keputusan ketika kondisi pasar berubah.

Ketika rilis ekonomi, partisipan dapat menyesuaikan order dalam waktu yang singkat. Spread bisa melebar, harga dapat melompat, SL dapat terisi di harga berbeda dari rencana, dan candle bisa memiliki wick pada kedua sisi. Struktur market sebelum berita tidak memberi jaminan kondisi sesudahnya.

## 48.1 Pahami isi kalender ekonomi

| Kolom | Makna |
|---|---|
| Previous | Angka sebelumnya, kadang direvisi |
| Forecast | Konsensus/perkiraan sebelum rilis |
| Actual | Hasil rilis resmi setelah tersedia |

CPI dan PCE berkaitan dengan inflasi; NFP dan data tenaga kerja berkaitan dengan kondisi pasar kerja; FOMC mengumumkan keputusan/kebijakan bank sentral. Angka aktual berbeda dari forecast bukan sinyal pasti emas naik atau turun. Ekspektasi, rincian data, revisi, suku bunga dan faktor lain dapat memengaruhi reaksi.

Bila Actual kosong, hasil tidak sama dengan nol. Bisa belum dirilis atau feed terlambat. Jadwal resmi dapat diperiksa melalui BLS untuk CPI dan data tenaga kerja, BEA untuk PCE, Federal Reserve untuk FOMC. Konversikan jam ke WITA berdasarkan tanggal, jangan menganggap seluruh rilis selalu pada waktu yang sama. Peristiwa mendadak mungkin tidak terdaftar.

## 48.2 Lihat urutan harga sekitar berita

!illustration l6-news-real

Dalam arsip kalender Biquote, EIA Crude Oil Stocks Change dijadwalkan 30 Desember 2026 pukul 23.30 WITA. Di chart XAU/USD M5, candle 23.30 dibuka 3546,304 dan ditutup 3542,927 pada 23.35. Berikutnya low 3538,599 dan close 3543,024. Arsiran memberi orientasi jadwal, bukan bukti bahwa berita EIA menyebabkan pergerakan tersebut. Harga memang sudah turun sebelum jadwal rilis.

OHLC tidak memperlihatkan harga fill order, spread sesungguhnya, atau urutan tick dalam candle. Karena itu jangan mengklaim hasil backtest sebagai fill riil ketika data tersebut tidak ada.

## 48.3 Stop Loss tetap penting saat volatilitas meningkat

!illustration l6-news-gap

Pada diagram, SL rencana adalah 103; harga sebelumnya 104 lalu candle berikut dibuka 101. Stop pada 103 mungkin terpicu, tetapi fill tidak selalu terjadi tepat di 103. Harga eksekusi aktual membutuhkan data order dan kondisi broker. Gap merupakan salah satu risiko; diagram tidak mengukur biaya riil.

Tentukan kebijakan no-entry sebelum menguji model, misalnya 30 menit sebelum rilis besar dan menunggu sampai kondisi kembali sesuai SOP. Itu aturan contoh, bukan jaminan aman selepas 30 menit. Jika sudah memiliki posisi, patuhi rencana risiko, jangan memperlebar SL hanya untuk menghindari loss.

Sesudah rilis, catat Liquidity Pool yang telah dikunjungi, baca ulang struktur dan spread, lalu tunggu bukti yang dibutuhkan. Kalender kosong karena sumber belum terverifikasi tidak sama dengan kalender telah diperiksa. Bila arsip berita tidak lengkap saat replay, tulis keterbatasannya; uji hanya menilai aspek teknikal yang tersedia.
