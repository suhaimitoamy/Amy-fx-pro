# Status rilis Amy FX Pro — 28 Desember 2026 (11:39 WITA)

Dokumen ringkas ini mencatat hasil observasi dan batasnya. Bukan janji layanan, akurasi trading, atau kesiapan broker.

## Rilis dan bukti

- Versi resmi 2.0.0-pro.528 / 950528. Build APK/PWA rilis berhasil. Rilis data-only: 275 berkas regresi dan 28 pengujian PWA lulus. APK fisik/touch iOS belum diverifikasi menyeluruh.
- Biquote ScoreCM langsung: tick dan candle indikatif pada browser aktual; tidak mengandalkan Vercel/Supabase lama. Jangan otomatis mengganti atau menggabungkan sumber data.
- Kalender/berita: adapter berhasil mengembalikan data lewat CORS resmi PWA; kalender mayor dan headline tersedia. Nilai aktual, forecast, previous dan revised dibedakan. Sampel Core PCE m/m 0,2% (forecast 0,3%) cocok pada observasi sebelum dan setelah reload; NFP -6K dan pengangguran 4,0% dicocokkan dengan data rilis resmi. Satu permintaan rentang 27 hari mengalami HTTP 503; rentang lebih pendek berhasil. Berita lama tidak dijadikan spotlight terkini dan isi artikel bukan bagian pemulihan.
- Penyimpanan histori berdasarkan sumber: simulasi IndexedDB menyimpan 800 candle tertutup setelah restart; batas 2.400 per seri sesuai implementasi. Tidak mengisi gap sintetis. Penyimpanan persistensi pada perangkat nyata masih perlu bukti.
- Amy Live: broker Cloudflare terpisah merupakan arsitektur yang dipertahankan; integrasi konteks kalender/berita telah dikerjakan. Tidak ada bukti pengujian ulang percakapan audio native secara end-to-end untuk rilis ini.
- Notifikasi background kalender tidak diaktifkan dalam paket pro.528; pengiriman aktual tidak diklaim pulih.

## Mapping: pengamatan aktual, bukan audit seluruh market

- Observasi sesi Asia: beberapa klasifikasi sweep serta perpindahan zona FVG dari Fresh ke Tested konsisten dengan candle tertutup M5/M15 pada feed aplikasi. Ini sampel, bukan audit keseluruhan atau jaminan akurasi. Level harga mentah dan log pengamatan tidak disalin ke dokumentasi publik.
- **Keterbatasan H4:** candle H4 lengkap terakhir sebelum libur masih lama; partial bucket saat pembukaan tidak dianggap lengkap. Provider membawa candle lain yang fresh, namun gate menganggap H4 stale sebelum penutupan H4 penuh yang dijadwalkan. Tidak ada perbaikan H4 yang termasuk rilis ini.
- **Keterbatasan Area Potensi:** jarak relatif terhadap harga berubah pada tick, dan panel dibangun ulang jika key tampilan berubah. Ini temuan mekanisme yang masuk akal untuk flicker/scroll reset, bukan perbaikan yang sudah dirilis.
- **Keterbatasan viewport Peta Harga:** pada pengujian desktop, zoom/pan reset setelah keluar-masuk fullscreen; Mapping mempertahankan posisi. Touch/pinch perangkat fisik belum divalidasi.

## Batas privasi dan scope

Jurnal dan arsip pribadi harus tetap terpisah dari video pembelajaran publik. Jangan masukkan identitas akun, kredensial atau materi privat ke repository publik. Data market historis harus mencantumkan sumber dan cakupan; tidak boleh mengarang candle yang hilang.

Dokumentasi ini berhenti pada rilis resmi pro.528; tidak memasukkan rencana, eksperimen atau fitur yang belum dirilis.
