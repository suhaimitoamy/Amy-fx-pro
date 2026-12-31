# Bab 22 · Liquidity Sweep dan Swing Failure Pattern
<!-- sweep-sfp@4 -->
<!-- materi-saja -->
> Membedakan sentuhan, sapuan dan penembusan berdasarkan ekstrem serta penutupan.

## 22.1 Sapuan dari Sisi Atas

**Liquidity Sweep** terjadi saat harga menyapu sisi pool yang dipetakan. Dalam model SFP satu candle yang digunakan di sini, wick melewati swing acuan dan close kembali ke sisi awal. Untuk sweep BSL, harga naik melintasi high menuju area buy stop di atasnya, kemudian menutup di bawah high tersebut. Level acuan harus sudah diketahui sebelum kejadian. Selama candle masih berjalan, reaksi penutupannya belum terkonfirmasi.

!illustration l3-sweep-up-before

Puncak M5 3558,681 pada 22.55 sudah sah saat candle 23.00 selesai pukul 23.05 WITA. Calon buy stop berada di arsiran atas; pada snapshot itu harga belum melintasi garis high.

!illustration l3-sweep-up-after

Candle 23.05 membuat high 3558,897 dan ditutup pada 3553,210 pukul 23.10. Wick memasuki arsiran BSL, tetapi close kembali keluar dari area itu ke bawah garis. Order yang pemicunya tercapai dapat aktif, namun kita tidak tahu berapa jumlahnya. Ini sweep BSL dalam definisi satu candle. Belum berarti semua order habis atau harga wajib berbalik.

## 22.2 Sapuan dari Sisi Bawah

Pada sweep SSL, wick turun ke arsiran sell stop di bawah low acuan, lalu close kembali keluar dari area ke atas garis. Jika ekstrem hanya sama dengan acuan, catat sentuhan, bukan sapuan yang melewati.

!illustration l3-sweep-down

Pada M5 tanggal 30 Desember 2026, swing low acuan 3540,145 terbentuk 22.30. Candle 23.35 membuat low 3538,599 dan menutup 3543,024 pada 23.40 WITA. Wick di bawah garis, close di atas garis. Ini sweep SSL.

## 22.3 Sweep Bukan Close-Break

!illustration l3-sweep-vs-break

Candle setelahnya tidak langsung menjamin reversal. Pada 23.45, candle M5 membuat low 3538,996 dan ditutup 3539,504, di bawah 3540,145, pukul 23.50. Ini close-break. Sapuan pada candle 23.35 tetap tercatat; tidak dihapus oleh kejadian yang baru.

Sebagian model menggunakan pola dua candle: penutupan pertama di luar dan penutupan berikutnya kembali ke dalam. Catat urutan itu sebagai break lalu re-entry, bukan mengubah candle pertama secara retrospektif menjadi SFP satu candle.

## 22.4 Konfirmasi pada Timeframe Sendiri

!illustration l3-sweep-tf

Ketika M5 menutup di bawah acuan pada 23.50, candle M15 yang dibuka 23.45 masih berjalan. M15 baru dikonfirmasi pukul 00.00 dengan close 3537,700. Setiap timeframe memiliki waktu penutupannya. Reaksi M5 yang lebih cepat dapat menjadi informasi lokal, tetapi bukan bukti bahwa struktur H1 atau H4 otomatis berubah.

Sweep membantu mencatat reaksi setelah pool dilalui. Rujukan: The Inner Circle Trader, ICT Price Action Lecture — Liquidity Purge & Revert. Apakah harga berbalik, bertahan, atau melanjutkan ekspansi perlu dibaca dari bukti struktur berikutnya, bukan dari warna candle atau label sweep saja.

