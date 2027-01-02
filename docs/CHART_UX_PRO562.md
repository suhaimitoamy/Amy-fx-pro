# Chart Amy FX Pro 2.0.0-pro.562 · 950562

Basis rilis `d986cc3717b85feaeb526f67091d2fa8b4fe4131` mencakup manifest Pro.561 dan perbaikan berita. Branch lokal `release/chart-pro562` mengambil migrasi dari `d97bcee7`. [Catatan uji v4 dan v5](CHART_LWC54_PRO561.md) adalah arsip sebelum perubahan pengalaman pengguna. Manifest aktif tetap Pro.561 sampai APK bertanda tangan diterbitkan lewat alur resmi.

## Acuan dan cara membaca hasil

[Supercharts publik XAU/USD](https://www.tradingview.com/chart/?symbol=OANDA%3AXAUUSD) dibuka tanpa login pada browser desktop 1364 × 936. Terlihat skala kanan dan bawah, toolbar, pencarian RSI dan aksi legenda Volume. Penerapan RSI dan penyelesaian garis tren meminta akun. Sesi mobile publik gagal pada sertifikat. Pembanding HP memakai [gambar asli Android untuk legenda, Analysis Hub dan Object Tree](https://www.tradingview.com/support/solutions/43000506679-how-do-i-hide-display-an-indicator-in-the-android-app/), [crosshair tekan lama](https://www.tradingview.com/support/solutions/43000502564-i-can-t-see-ohlc-indicator-values-and-the-crosshair-cursor/), [tata letak mobile](https://www.tradingview.com/support/solutions/43000629993-i-would-like-to-resize-the-charts-of-my-layout/), [panduan Supercharts](https://www.tradingview.com/support/solutions/43000746464-getting-started-with-supercharts/) dan [Bar Replay](https://www.tradingview.com/support/solutions/43000474024-how-do-i-turn-bar-replay-on/). Tidak masuk akun atau menguji fitur berbayar.

Amy diuji dengan sentuhan di Chromium 143, 390 × 844 DPR 2, 4.320 candle M1 XAU/USD bawaan. REA 7.2.0 menganalisis struktur empat file lokal kandidat awal (indicator-studio, chart-engine, studio-tools, replay-views), 45.818 simpul AST tanpa kegagalan parse. Bukti `ev_abced17ab5e9bf270d36b4732dd81b1623df2a8b2f67dabb9c3c7177d1a011ba`. Tidak mengambil kode situs. [Pane native Lightweight Charts](https://tradingview.github.io/lightweight-charts/docs/panes) dipakai untuk RSI. Mesin indikator dan aturan waktu tetap milik Amy.

Satu baris mewakili satu tugas yang dinilai dengan bobot sama. **L** berarti tugas inti teruji, **S** berarti baru sebagian alur tersedia, **B** berarti belum ada. Perbandingan mencakup 15 tugas. Kandidat awal mendapat 6 L, 7 S, 2 B. Pro.562 mendapat 11 L, 3 S, 1 B. Angka ini mengukur cakupan tugas yang dipilih. Tidak mengukur kesamaan piksel, keseluruhan produk atau kecepatan.

| Tugas | d97bcee7 | 562 | Bukti dan batas |
|---|---|---|---|
| Plot harga dominan, sumbu kanan dan bawah | L | L | Area harga Live tanpa RSI 322 × 654, waktu WITA, kontrol bawah. |
| Membaca simbol dan mengganti instrumen serta interval | S | S | XAU/USD, M15 ke M5 berhasil. Instrumen sengaja tetap emas. |
| Menemukan toolbar favorit dan daftar objek tanpa menggulir | S | L | Keduanya sekarang di bawah pencarian, sebelum daftar alat. |
| Pilih, edit, hapus dan urungkan gambar | L | L | Garis horizontal, nama, garis putus-putus, hapus dan Undo. |
| Pinch, pan dan skala | L | L | Pinch 27 ke 13,05 bar dan pan menggeser awal 234,80 ke 232,41. Uji awal seret harga 6,38 ke 8,11 per 400 px dan jarak bar 11,5 ke 19,51 px. |
| Tekan lama untuk OHLC dan nilai RSI di candle terpilih | S | L | Contoh 02.00 WITA menunjukkan RSI 50,18, nilai terakhir 62,67. Tidak semua skrip menyediakan nilai per bar. |
| Cari dan centang indikator | L | L | Katalog tetap 66, dua contoh Amy-SMC-D dan AMY_ICT_V4.3.2_Smart_Entry_Target. |
| Dari legenda, atur, sembunyikan dan lepas satu indikator | S | L | Tombol di samping nama membuka aksi per baris. Lepas mempertahankan skrip dan parameter. |
| Baca dua tabel tanpa menumpuk di atas candle | S | L | Sebelumnya dua tabel di sudut yang sama, satu mencapai sekitar 260 × 238. Pada plot di bawah 480 px tabel di atas lima baris dibaca terpisah secara default. Bisa ditampilkan kembali. |
| Tambah RSI pada panel tersendiri dan geser batasnya | B | L | Mesin Wilder lama kini bisa dicari. Panel 132 ke 192 px. Overlay harga Live 521 ke 461 px dan Replay 511 ke 451 px. |
| Ganti gaya di Live dan Replay | S | S | Enam gaya Replay lulus. Live tetap candle. |
| Mode fokus | L | L | Plot tanpa RSI 654 ke 750 px. Dengan RSI area terbagi dari 461/192 ke 529/220 px. |
| Multi-chart dan ukuran grid | S | S | Replay mendukung empat timeframe dengan satu kursor. Batas antar-chart tetap dan Live satu chart. |
| Replay langkah, mundur dan putar | L | L | Uji Manual, 10×, rewind, Blind dan kembali ke Manual. Tidak menilai paket atau kedalaman histori TradingView. |
| Satu daftar gabungan drawing dan indikator | B | B | Daftar objek dan legenda indikator masih terpisah. |

## Verifikasi

Beranda → Chart, Beranda → Backtest dan Backtest → Lainnya → Latihan dibuka dari antarmuka. Traffic luar diblokir dan permintaan harga dijawab dari sampel. Jumlah marker Guided bergantung soal. Pada uji akhir, PWA menunjukkan 3, 0, 3, 2 dan aset Android 2, 0, 2, 2 saat mulai, sembunyikan, tampilkan dan soal berikutnya. Alarm lokal diperiksa melalui garis harga. Replay empat timeframe mencocokkan OHLC terakhir tiap panel dengan agregasi sampai kursor. Saat H4 baru enam bar, RSI 14 tidak menutupi harga. Blind menghapus semua pane RSI, nama, label waktu dan overlay. Pengembalian hasil worker lama sesudah rewind tidak menampilkan hasil masa depan.

Lulus 312 berkas regresi aktif, 33 tes PWA, validasi sinkronisasi dan paritas 851 aset sumber, pemeriksaan identitas dan JavaScript dari build-apk.yml, 11 skenario Chromium PWA dan 9 skenario Chromium dengan aset Android. Ketika bridge simulasi melaporkan sandbox tidak tersedia, Pine tidak dieksekusi. Tidak ada pengujian kecepatan.

Jalankan dengan Playwright eksternal dan CHROMIUM_PATH jika diperlukan.

```sh
npm test
npm run test:pwa
node tools/verify-indicator-mobile.cjs panel-lwc split-panel-lwc live-panel-lwc replay-lwc live-lwc guided-lwc blind race split live replay
AMY_ANDROID_ASSETS=1 node tools/verify-indicator-mobile.cjs split-panel-lwc panel-lwc live-panel-lwc guided-lwc live-lwc replay-lwc blind race split
```

Pemeriksaan Android di browser memakai aset app/src/main/assets dan bridge simulasi. Gradle 8.4 terverifikasi SHA-256 dan berhasil dimulai, lalu berhenti karena lokasi SDK Android 35 tidak tersedia. CI resmi masih harus menjalankan testReleaseUnitTest, lintRelease, assembleRelease dan memeriksa tanda tangan sebelum aktivasi. Perangkat fisik, Safari, upgrade cache PWA terpasang, tick jaringan nyata dan notifikasi perangkat belum diuji. Batas tes arsip dijelaskan di catatan migrasi.

## Tahapan lanjutan

1. Verifikasi APK pada WebView fisik dan pembaruan dari 561. Coba putar layar, geser panel, edit drawing, alarm, rewind dan Blind.
2. Gabungkan daftar objek dan indikator dengan filter per panel serta kontrol visibilitas. Pertahankan hak akses Blind dan penyimpanan lama.
3. Jika dibutuhkan, perluas gaya di Live setelah memastikan semua referensi seri, alarm dan overlay mengikuti pergantian. Uji grid resizable terpisah dari panel RSI. Pertahankan identitas Amy, cakupan XAU/USD dan mesin yang ada.
