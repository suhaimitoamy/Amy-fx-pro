# Amy FX Pro — Eksperimen Signal BUY / SELL

Status: perencanaan dan penelitian jangka panjang. Belum merupakan fitur aplikasi resmi.
Baseline: commit `4a21dcfb6b0159eee35cfa8bd2279dc5936d40f7` (Pro.559 dengan lima perbaikan source-only).
Branch: `experiment/signal-validation`.

Tujuan: membuktikan seberapa baik model mengklasifikasikan arah XAU/USD untuk scalping pada data yang belum dilihat oleh pengembangan model. BUY/SELL adalah keluaran penelitian, bukan order; WAIT/abstain tetap sah. Akurasi arah tidak sama dengan profitabilitas atau rekomendasi entry.

Pemisahan: seluruh kode dan dokumen penelitian berada dalam direktori ini, tanpa perubahan pada Chart Mapping, UI resmi, FCM, akun broker, konfigurasi server, versi, maupun jalur build/release main. Tidak ada pengiriman order (demo atau real) atau sinyal publik. Penggabungan ke main atau rilis memerlukan keputusan terpisah.

Data historis: katalog XAU/USD Januari 2019–September 2026, 93 arsip bulanan. Arsip 2019–2025 memiliki timestamp tanpa timezone; pola mengarah ke New York, namun belum terverifikasi. Arsip 2026 menyatakan BID UTC dan mengandung filler flat volume nol yang harus dikeluarkan dari candle aktif. Celah histori harus tercatat, bukan dipalsukan. File data dan kunci akses tidak disalin ke repo.

## Rencana penelitian
1. Tetapkan protokol pengukuran dan uji label hasil secara deterministik.
2. Bangun generator peluang dan baseline dari snapshot zona sebelum sentuhan M5; periksa tidak ada kebocoran data masa depan.
3. Bandingkan baseline vs kandidat, evaluasi BUY, SELL dan WAIT secara terpisah; kunci kandidat sebelum membuka periode pengujian.
4. Uji periode luar sampel dan kemudian paper/demo shadow saat pasar berjalan. Tidak ada angka target akurasi yang dijanjikan.

Lihat [PROTOCOL.md](PROTOCOL.md) untuk protokol v1. Uji label awal: `node --test experiments/signal-validation/direction-label.test.mjs`.
