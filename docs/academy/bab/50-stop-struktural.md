# Bab 50 · Structural Stop Loss
<!-- stop-struktural@3 -->
<!-- materi-saja -->
> Menentukan batas yang membatalkan ide transaksi, bukan memilih jarak stop secara sembarangan.

Sebelum membayangkan keuntungan, cari tahu bagian struktur mana yang membuat sebuah ide BUY atau SELL tidak berlaku. **Structural Stop Loss (SL)** menggunakan extreme wick dari swing yang relevan sebagai acuan risiko. Letaknya bisa ditambah buffer sesuai aturan yang diuji terlebih dahulu. SL adalah instruksi penutupan posisi, sedangkan invalidasi adalah perubahan kondisi analisis. Keduanya berbeda.

Semua contoh transaksi pada level ini hanya pembelajaran demo dan angka simulasi, bukan posisi sungguhan. Chart historis XAU/USD memakai candle Biquote yang sudah tutup; waktu pada sumbu chart menunjukkan pembukaan candle dalam WITA.

## 50.1 Stop di bawah struktur BUY

!illustration l7-sl-buy

Pada 31 Desember, candle M5 02.40 selesai pukul 02.45. Swing high 3523,564 sudah terkonfirmasi pada candle kanan sebelumnya. Low 3520,693 pada candle 02.35 juga sudah terkonfirmasi oleh candle 02.40. Close 3528,537 melewati high pemicu dengan jelas.

Untuk model contoh yang menjadikan HL terbaru 3520,693 sebagai acuan proteksi BUY, buffer 0,500 menghasilkan SL 3520,193. Garis biru menunjukkan high pemicu, sedangkan garis oranye menunjukkan low yang mendasari ide, dan garis merah menunjukkan stop. High yang ditembus bukan otomatis acuan stop.

## 50.2 Stop di atas struktur SELL

!illustration l7-sl-sell

Pada M15 yang berakhir pukul 01.00, close 3519,836 mematahkan low 3522,178. High lokal 3529,695 pada candle 00.30 menjadi acuan asal dorongan. Dalam model SELL ini, letakkan stop ilustratif di atas wick high tersebut: 3529,695 + 0,500 = 3530,195.

Jangan memakai tepi POI, swing internal atau swing mayor sembarangan hanya karena salah satu garis memberi jarak SL yang lebih pendek. Pilih skala yang sesuai alasan analisis. Jika jarak stop structural terlalu besar untuk batas risiko uang yang telah ditentukan, volume perlu dikurangi atau rencana tidak memenuhi syarat.

## 50.3 Wick menyentuh stop sebelum candle close

!illustration l7-stop-wick

Chart simulasi menggunakan harga Bid. Wick mencapai 98,8, melewati SL BUY di 99,5, kemudian close kembali di 103,6. Meskipun menurut aturan analisis close harga belum menutup di bawah batas 100, order stop sudah bisa aktif lebih dahulu.

Umumnya BUY ditutup melalui Bid dan SELL melalui Ask. Mekanisme pemicu mengikuti jenis instrumen serta ketentuan broker; chart satu sisi tidak selalu memperlihatkan harga yang memicu stop pada sisi lain. Slippage dan gap dapat menyebabkan fill lebih buruk dari angka stop. Jangan memperlebar SL di tengah kerugian hanya karena ingin menunggu candle menutup.

Rujukan mekanisme order: MetaTrader 5 Help, Trading Operations — Basic Principles.
