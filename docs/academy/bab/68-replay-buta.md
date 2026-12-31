# Bab 68 · Candle Replay dan Blind Test
<!-- replay-buta@3 -->
<!-- materi-saja -->
> Menguji keputusan dengan informasi yang benar-benar tersedia saat itu.

Chart masa lalu terlihat mudah karena kita sudah mengetahui kejadian setelahnya. Di pasar berjalan, kita tidak mengetahui apakah candle saat ini akan menjadi swing, apakah harga akan balik dari zona, atau apakah target akan tercapai.

**Candle Replay** memperlihatkan candle historis secara berurutan. **Blind test** menyembunyikan masa depan sampai keputusan dicatat. Tujuannya melatih cara membaca market yang dapat diulang, bukan menghafal puncak dan lembah.

## 68.1 Bekukan keadaan market

Sebelum mulai, pilih periode tanpa melihat hasil terlebih dahulu. Tetapkan satu model, timeframe, batas risiko, asumsi spread, biaya, dan cara menganggap order terisi. Jangan mengambil candle H4 yang belum selesai ketika replay sedang berjalan di pertengahan H4.

!illustration l9-replay-first

Chart pertama berhenti pukul 02.55 WITA. FVG bullish 3523,234–3525,279 telah diketahui sejak close 02.50. Candle berikutnya memiliki low 3525,259 dan close 3525,265. Artinya sudah terjadi sentuhan pada bagian atas zona, tetapi belum close di bawah batas bawah. Reaksi lanjut belum diketahui.

Sebelum memunculkan candle berikutnya, tulis status area, dugaan, serta kondisi konfirmasi yang diperlukan. Pada contoh ini, jika model membutuhkan reaksi setelah sentuhan, catatan saat 02.55 masih menunggu.

## 68.2 Tambah bukti, bukan ubah masa lalu

!illustration l9-replay-next

Pada snapshot yang baru tersedia pukul 03.05, harga telah memantul, mencapai high 3530,374, kemudian close 3528,899. High 3529,483 telah dilewati wick, tetapi close tetap di bawah. Itu sweep atas menurut aturan close terhadap acuan tersebut, bukan close-break. M15 03.00–03.15 masih berjalan.

Tambahkan baris baru pada catatan. Jangan mengubah keputusan pukul 02.55 menjadi seolah-olah saat itu kamu sudah melihat kenaikan atau sweep. Bila kamu sudah membaca kedua gambar, contoh ini tidak lagi benar-benar blind; gunakan tanggal lain untuk uji buta baru.

## 68.3 OHLC tidak memberi urutan peristiwa dalam candle

!illustration l9-replay-intrabar

Pada diagram simulasi, pending BUY di 104 dan TP 109 berada di dalam rentang satu candle. High 109 dan low 103,8 tidak menjelaskan apakah harga turun ke 104 sebelum mencapai target, atau menyentuh target sebelum pending BUY terisi. Bahkan kelayakan fill harus memperhitungkan harga Bid/Ask, spread, dan aturan order.

Jika stop dan TP sama-sama terjangkau dalam satu candle saat posisi telah terbuka, urutan juga belum tentu diketahui. Gunakan data lebih rinci yang tersedia dan andal. Jika tidak ada, tandai kasus ambigu atau terapkan aturan konservatif yang telah ditetapkan sebelum uji. Jangan memilih urutan yang selalu menguntungkan.

Replay berguna ketika aturan, waktu keputusan, kriteria fill, dan seluruh hasil tercatat. Arsip yang hanya memiliki OHLC tidak otomatis cukup untuk menguji seluruh biaya eksekusi. Rujukan: dokumentasi TradingView, Strategies (broker emulator dan Bar Magnifier) serta Look-Ahead Bias.
