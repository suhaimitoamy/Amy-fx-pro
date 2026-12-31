# Bab 57 · Structural Trailing Stop
<!-- trailing-struktur@3 -->
<!-- materi-saja -->
> Memperketat stop setelah bukti struktur baru tersedia.

Trailing stop mengikuti pergerakan yang mendukung posisi. Dalam **structural trailing**, stop diperbarui menggunakan swing yang relevan dan bukti kelanjutan, bukan setiap pergerakan tick. Kita belajar menggunakan model demo yang menunggu swing kanan tertutup dan close menembus level antara.

## 57.1 Jangan mengklaim HL terlalu cepat

!illustration l7-trail-before

Pada M5 31 Desember pukul 02.40, candle 02.35 sudah selesai, tetapi candle kanan belum selesai. High 3523,564 pada candle 02.30 telah terkonfirmasi. Low calon 3520,693 belum terkonfirmasi sebagai HL karena candle kanan belum selesai. Andaikan runner simulasi sudah aktif dan memiliki SL 3519,0 sejak pukul 02.30. Model tetap menggunakan SL lama tersebut. Garisnya tidak dimaksudkan sebagai order yang sudah aktif sebelum 02.30.

!illustration l7-trail-after

Saat candle 02.40 selesai pukul 02.45, low 3520,693 terkonfirmasi dan close 3528,537 melewati high 3523,564. Untuk model BUY yang mengizinkan pembaruan saat bukti tersebut tersedia, SL calon = 3520,693 − buffer 0,500 = 3520,193.

SL calon lebih tinggi daripada SL lama 3519,0 sehingga memperketat jarak harga risiko. Jika buffer yang dihitung menghasilkan stop lebih rendah daripada SL lama, jangan memperlebar stop.

## 57.2 Cermin aturan untuk SELL

!illustration l7-trail-sell

Pada M15 close 01.00, LH 3529,695 terkonfirmasi dan low 3522,178 dipatahkan dengan close 3519,836. Andaikan runner simulasi sudah dikelola dengan SL 3533,0 sejak pukul 00.30, bukan pada candle yang lebih awal. Dengan buffer 0,500, calon stop 3530,195 sedikit di atas wick LH itu dan lebih rendah dari stop lama. Pada posisi SELL, stop yang lebih rendah memperketat risiko.

## 57.3 Verifikasi perubahan order

Swing baru saja tidak cukup; tunggu close-break jika itulah ketentuan model. Jangan memindahkan garis historis seolah sudah diketahui sebelum candle selesai. Cek juga jarak stop minimum, harga Bid/Ask, dan penerimaan broker sebelum mencatat perpindahan sebagai berhasil. Bila perubahan ditolak, order lama bukan otomatis pindah. Trailing stop tidak menjamin fill terbaik atau keuntungan.
