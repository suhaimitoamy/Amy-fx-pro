# Uji lokal Lightweight Charts 5.4.0 pada Pro.561

Basis `37bb924d8f514d22d5fa968b3dd67b5d78541e65`, branch `experiment/chart-lwc54-pro561`. Kandidat layak diuji di perangkat fisik. Tetap gunakan v4.2.3 di rilis resmi selama pengujian.

## Perubahan

- Empat halaman memuat bundle lokal dengan parameter versi. Chart Engine, Mapping dan Dealing Range memakai definisi seri v5. Mapping membuat satu plugin marker saat dibutuhkan. Guided Practice memperbarui plugin yang sama ketika petunjuk berubah. Keduanya melepas plugin saat chart ditutup.
- Logika indikator, sinyal, transaksi, penjagaan waktu Replay dan gambar tetap milik Amy. Setiap timeframe tetap memiliki chart sendiri. Demo pane terpisah memakai satu sumbu waktu untuk candle dan histogram rentang High − Low.
- Bundle UMD resmi dari `lightweight-charts@5.4.0/dist/lightweight-charts.standalone.production.js` disalin tanpa modifikasi. SHA-256 `c46c8cf0ece6dbb2c827220ac3c4f530b839766b3f87ec604c6e4a4587f48cbd`. Ukuran mentah bertambah dari 163.684 menjadi 199.981 byte.
- LICENSE Apache-2.0 di vendor identik dengan LICENSE paket. [NOTICE dari tag v5.4.0](https://raw.githubusercontent.com/tradingview/lightweight-charts/v5.4.0/NOTICE) memakai tahun 2025 dan tidak disertakan dalam tarball npm. Teks dan tautan dipasang di Profil. Header bundle asli bertahun 2026 dan logo bawaan tetap dipertahankan. Rujukan [panduan migrasi TradingView](https://tradingview.github.io/lightweight-charts/docs/migrations/from-v4-to-v5) dan [README resmi](https://github.com/tradingview/lightweight-charts/blob/v5.4.0/README.md#license).

## Pembandingan pada Chromium 143

Kedua build PWA memakai 390 × 844, DPR 2, sentuhan, konteks baru per kasus, 4.320 M1 XAU/USD Januari 2025 yang dibundel dan respons OHLC dari agregasi data tersebut. Permintaan lain ke luar diblokir. Chart dan Backtest dibuka lewat Beranda. Guided Practice dibuka di halaman latihannya.

| Pemeriksaan | Hasil pada kedua versi |
| --- | --- |
| Chart M15 → M5 | 168 → 252 bar pada tampilan Live. Dua label kiri atas terlihat, Amy-SMC-D dan AMY_ICT_V4.3.2_Smart_Entry_Target. Jumlah piksel overlay tidak transparan sama pada kedua build, 518.117 dan 683.158. |
| Navigasi | Pinch mengubah rentang 27 → 13,05 bar. Pan menggeser awal rentang 234,80 → 232,41 setelah panel ditutup. Konversi balik waktu dan harga tepat pada bar yang dicoba. |
| Gambar dan alarm | Buat garis horizontal lewat sentuhan, edit nama dan gaya putus-putus, simpan alarm arah naik eksplisit lokal pada 2641,20 dan periksa objek garis harga. |
| Replay Manual | Maju dan mundur satu langkah, Candle, Heikin Ashi, Hollow, Bar, Line, Area. M15 81 bar menjadi M5 243 bar. |
| Empat pane | M5/H1/M5/H4 dengan 243/21/243/6 bar. OHLC terakhir tiap pane cocok dengan agregasi M1 hingga akhir bar kursor M5, termasuk H1 dan H4 yang masih terbentuk. |
| Blind | Sumbu waktu dan label waktu crosshair mati di keempat pane. Overlay tersembunyi tanpa nama indikator. Reload Blind tidak memuat berkas Pine. Hasil worker dari ujung data yang ditahan saat rewind tidak tergambar ketika dikembalikan. Manual memulihkan indikator. |
| Guided Practice | Marker tampil, kosong saat petunjuk dimatikan, kembali saat dinyalakan dan tersedia pada soal berikutnya. |
| Regresi | Kandidat v5 lulus 312 berkas aktif dan 33 tes PWA. Chromium yang membuka aset Android dengan bridge simulasi juga lulus Chart M15 dan Blind → Manual. |

Demo v5 terpisah memuat 4.320 candle dan 4.320 nilai histogram. Tinggi pane berubah dari 450/225 menjadi 511/164 piksel. Locale demo memakai id-ID seperti Chart Amy karena locale bawaan lingkungan Chromium tidak valid. Demo tidak dimuat pengguna.

## Reproduksi

Jalankan di root checkout dengan Playwright eksternal dan `CHROMIUM_PATH` jika diperlukan. Untuk baseline, bangun PWA dari commit basis sebelum mengganti aset, misalnya `node tools/build-pwa.mjs build/lwc4`. Arahkan `AMY_PWA_ROOT` ke hasil baseline saat menjalankan skrip yang sama.

```sh
npm test
npm run test:pwa
node tools/verify-indicator-mobile.cjs replay-lwc live-lwc guided-lwc blind split race
AMY_PWA_ROOT=build/lwc4 node tools/verify-indicator-mobile.cjs replay-lwc live-lwc guided-lwc blind split race
node tools/demo-lwc-pane.cjs
```

Demo menulis `build/lwc-pane.png`. File hasil build dan log tetap lokal.

## Batas bukti

Tes arsip `tests/legacy-practice/trading-practice-chart-regression.test.mjs` di luar suite aktif mencari aset di `tests/app`. Dalam salinan sementara dengan jalur aset dan dua stub DOM diperbaiki, 6 lulus dan 9 gagal pada kedua versi. Kegagalan menyangkut asumsi DOM/SVG, viewport dan Chart Analysis yang sudah digabung ke Replay. Jangan gunakan tes arsip ini sebagai tanda lulus.

Belum menguji WebView fisik, Safari/iOS, pembaruan cache PWA yang sudah terpasang, tick provider langsung, pengiriman alarm perangkat, atau tiap indikator satu per satu. Tidak ada kesimpulan kecepatan dari pengujian ini.
