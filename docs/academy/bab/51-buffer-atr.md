# Bab 51 · ATR dan Buffer Stop Loss
<!-- buffer-atr@3 -->
<!-- materi-saja -->
> Memahami True Range, volatilitas, dan penambahan jarak dari swing acuan.

Buffer adalah jarak tambahan di luar wick acuan. Mengukur buffer dengan volatilitas dapat membantu membuat aturan yang konsisten, tetapi tidak membuat posisi kebal rugi. Semakin lebar buffer, semakin besar jarak harga menuju stop apabila ukuran lot tidak diubah.

## 51.1 True Range memasukkan lompatan harga

!illustration l7-tr-gap

Pada diagram, close candle sebelumnya adalah 96. Candle baru memiliki high 102 dan low 98. Rentang high–low hanya 4, tetapi ada jarak dari close sebelumnya ke high sebesar 6.

**True Range (TR)** adalah nilai terbesar dari tiga ukuran:

- High dikurangi Low.
- Nilai mutlak High dikurangi close sebelumnya.
- Nilai mutlak Low dikurangi close sebelumnya.

Dalam contoh, ketiganya 4, 6, dan 2. TR sebesar 6.

## 51.2 ATR merangkum beberapa TR

!illustration l7-atr-real

Gunakan tiga candle M5 yang sudah tersedia pukul 22.20 pada 30 Desember. Nilai TR dari candle 22.05, 22.10 dan 22.15 adalah 3,965; 3,849; 5,234. Rata-rata sederhana ketiganya sekitar 4,349. Ini sekadar demonstrasi menghitung rerata TR tiga candle.

Average True Range (ATR) sering memakai 14 periode dan metode halus Wilder. Setelah rata-rata 14 TR pertama tersedia, pembaruan ATR14 = (13 × ATR sebelumnya + TR baru) ÷ 14. Indikator atau platform juga dapat menawarkan metode rata-rata berbeda.

ATR M5 dan ATR H1 berbeda konteks. Jangan mencampur ukuran keduanya atau memakai candle yang belum selesai jika aturan model memakai data tertutup. ATR tidak menunjukkan arah bullish atau bearish.

## 51.3 Buffer mengikuti aturan yang ditetapkan sebelumnya

!illustration l7-buffer

Dalam satu aturan latihan, buffer adalah 0,30 × ATR, dengan minimum 0,40 dan maksimum 1,50 satuan harga. Saat ATR 2,00, buffer = 0,60. Pada low BUY 2495,40, SL ilustratifnya 2494,80. Pada high SELL 2430,00, SL 2430,60.

Nilai tersebut contoh aritmetika, bukan syarat universal. Cek langkah harga (tick size) dan jarak order minimum, lalu hitung risiko dari entry sampai SL akhir. Perbesar buffer hanya dalam perencanaan sebelum entry; perubahan setelah order aktif tidak boleh melanggar batas anggaran risiko.

Rujukan perhitungan: TradingView Help, Average True Range (ATR).
