# Bab 64 · Direct Entry dan Retracement
<!-- direct-retest@3 -->
<!-- materi-saja -->
> Membandingkan harga tersedia, harga tunggu, dan risiko tanpa melihat masa depan.

Setelah konfirmasi, muncul pilihan yang berbeda. Pada model direct, keputusan mempertimbangkan harga yang tersedia setelah bukti terkonfirmasi. Pada model retracement, kita menunggu harga kembali ke bagian dorongan atau zona yang dipilih. Tidak semua model mengizinkan keduanya.

## 64.1 Harga konfirmasi bukan harga eksekusi

!illustration l8-direct-rr

Diagram simulasi BUY: entry referensi 100, SL 97, target 105, biaya yang belum tercermin 0,25 per unit. Risiko bersih perkiraan = 100−97+0,25 = 3,25; reward bersih = 105−100−0,25 = 4,75. RR net ≈1,46. Jika ambang contoh model 1,5R, rencana direct ini tidak lolos meskipun rasio tanpa biaya 5÷3 lebih besar daripada 1,5.

Jika model menunggu 99, risiko bersih 2,25 dan reward bersih 5,75; RR ≈2,56. Tetapi harga belum tersentuh, sehingga tidak ada transaksi. Harga tunggu lebih dekat stop memberi jarak yang berbeda, bukan janji fill. Bila harga tidak kembali, catat sebagai peluang terlewat apabila memenuhi aturan missed.

Harga direct aktual dapat bergeser dari close referensi karena Bid/Ask dan slippage. Hitung ulang dengan harga yang tersedia; lot hanya mengubah risiko uang, bukan rasio jarak harga.

## 64.2 Retracement body dan FVG berbeda

!illustration l8-entry-wait

Pada close M5 02.45, open candle penembus 3522,805 dan close 3528,537. Midpoint body adalah (3522,805+3528,537)÷2 = 3525,671. Model 50% body memakai titik ini, bukan titik tengah FVG secara otomatis.

FVG bullish 3523,234–3525,279 baru diketahui ketika candle 02.45 selesai 02.50. Midpoint FVG = 3524,2565. Harga telah melewati midpoint body pada candle yang selesai 02.50, tetapi model FVG belum dapat menggunakannya sebelum 02.50. Setelah itu, sampai close 03.05, low terendah adalah 3524,554, belum menyentuh midpoint FVG.

Misalnya gunakan SL ilustrasi Bab 50, 3520,193 (buffer 0,500 di bawah wick HL 3520,693). Target pertama 3529,695 telah diketahui saat keputusan: direct pada 3528,537 memberi reward kotor 1,158 terhadap risiko 8,344; midpoint body memberi reward kotor 4,024 terhadap risiko 5,478. Keduanya tidak memenuhi ambang contoh 1,5R bahkan sebelum biaya. Karena itu bentuk break yang kuat tetap bukan tiket yang otomatis layak.

## 64.3 Tentukan metode sebelum menguji

Model retest bisa memakai FVG, OB, Breaker atau level lain yang didefinisikan. Area harus tersedia sebelum dapat dipakai sebagai kandidat harga tunggu, dan statusnya perlu diperiksa. Jangan menempatkan order di area yang belum terbentuk lalu mengaku fill historis.

Secara umum market order tidak menjamin harga tertentu, sedangkan limit order tidak menjamin eksekusi. Untuk XAU/USD CFD, periksa kontrak, aturan fill, spread, dan biaya broker yang sebenarnya. Rujukan umum mekanisme order: Investor.gov, Understanding Order Types (investor bulletin; contoh sekuritas, tidak menggantikan spesifikasi broker CFD).
