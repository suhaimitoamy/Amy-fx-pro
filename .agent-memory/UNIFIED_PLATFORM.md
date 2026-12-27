# Android dan iOS dari satu repository (2026-12-27)

## Keputusan arsitektur
- Repository utama dan sumber tunggal: suhaimitoamy/Amy-fx-pro, branch main.
- Kode inti: app/src/main/assets; naskah Academy: docs/academy/bab. Jangan membuat salinan engine kedua untuk iOS.
- Android: Kotlin/WebView, APK, signing identity dan Firebase/FCM tetap sama.
- iOS/browser: PWA yang dihasilkan tools/build-pwa.mjs dengan adapter di platforms/pwa. PWA mendukung instalasi dari Safari, bukan IPA/App Store.
- Satu workflow build-apk.yml membangun APK dan PWA dari commit yang sama; job APK dan signing lama tidak diubah. Web update dengan service worker, bukan manifest APK.
- Repo Amy-fX-pwa lama dipensiunkan atas instruksi owner 27 Desember 2026 untuk menghindari penggunaan layanan ganda. Seluruh kode Pro 520 dipertahankan pada branch archive/pro-520-2026-12-27 (7c56fde0dbdda380aac8fd1dea0c768002d048c4); main berisi halaman pengarah dan service worker pensiun saja. Jangan aktifkan kembali tanpa izin owner. Data pengguna dan backend bersama tidak diubah.

## Validasi dan rilis
- Baseline Pro 520, 3b1922c647e71006e180afd13640777642ed42a2. Sinkronisasi PWA lokal: 78 bab, 422 aset non-HTML cocok byte-for-byte, 11 fixture Pine/DST/SSE, 8 halaman dan 125 resource HTTP, 259 file regresi Pro lulus.
- Rilis berikutnya menaikkan fallback Gradle, app-version.js, update-checker.js secara bersamaan; builder PWA membaca versi, versionCode dan jumlah bab langsung dari sumber yang sama.
- Owner mengaktifkan GitHub Pages pada 27 Desember 2026. Publikasi aktif secara default setelah Pages diatur ke GitHub Actions; variabel opsional AMYFX_PWA_PAGES_ENABLED=false menghentikannya. Push berawalan [pwa-only] hanya untuk publikasi versi APK yang sudah aktif, bukan rilis Android baru. Jangan mengklaim website live hanya berdasarkan build artifact atau APK publish.
- Link resmi PWA iOS yang sudah aktif: https://suhaimitoamy.github.io/Amy-fx-pro/ — buka lewat Safari, Bagikan, Tambahkan ke Layar Utama. Terverifikasi HTTP 200 pada 27 Desember 2026 pukul 11.08 WITA; update.json PWA 2.0.0-pro.521 (950521), source commit 24085a4089e377309cb919f36bc95c712d914ea6, workflow 52048342916 sukses. Manifest instalasi, service worker dan halaman Mapping dapat diakses. APK 521 tidak dibangun ulang dan checksum tetap sama. URL lama https://suhaimitoamy.github.io/Amy-fX-pwa/ sudah dipensiunkan, terverifikasi 27 Desember 2026 pukul 11.18 WITA (workflow 52049586074, update.json retired:true dan halaman Mapping lama HTTP 404). Pengguna lama perlu membuka ulang saat online agar retirement service worker diterapkan; jangan anggap progres lokal otomatis bermigrasi.
- Uji Safari/iPhone fisik, member authentication, Web Push ketika app tertutup, dan backend live sebelum mengklaim paritas penuh. Jadwal foreground PWA bukan pengganti native Android background alarm.

Dokumentasi: docs/UNIFIED_ANDROID_IOS.md. Tidak ada token, data pribadi atau catatan eksternal dalam memori ini.

- 27 Des 2026 — PWA pro.524: atas permintaan owner, aplikasi web terbuka langsung tanpa member login; fallback config juga guest. Academy dan Jurnal tetap menyimpan data perangkat. Live SSE publik menggunakan endpoint yang sama tanpa token; pengingat foreground tersedia untuk guest. Tidak membuat token/user palsu; Web Push server tetap membutuhkan sesi member valid, tanpa login paksa untuk guest. Supabase, Vercel, Android APK, versi dan manifest Android tidak diubah; publikasikan memakai [pwa-only].

- 27 Des 2026 — PWA guest privacy: old browser storage on shared Pages origin is not a cloud account. User reported personal journal visible; separate cloud browser showed no trades and primary personal backup repo was private. On owner instruction active backup file removed. PWA now isolates journal, notes, replay and related storage keys, disables personal backup module and UI, and uses separate cloud-video config to avoid reusing legacy credentials. No deletion of local APK data, no credential exposure, no Android bump. Explicit imports remain user-controlled.

- 27 Des 2026 — PWA Journal bottom controls: the service-worker-injected floating Dashboard link obscured Trade/Performa on mobile; skip it on Journal when its header back button exists, supply exact Pages home fallback, also skip redundant button on assets/index.html. Android unchanged.

- 27 Des 2026 — PWA Journal back 404: Journal popstate guard originally assigned /index.html outside the Pages project; universal nav fallback also assumed domain root. PWA builder now redirects Journal header and popstate to the project root after handling dialogs/inner views, and resolves project-prefixed fallback for other modules. Native Android source untouched.
