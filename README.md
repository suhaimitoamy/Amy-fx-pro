# Amy FX Pro

Amy FX Pro adalah **hybrid trading workspace untuk XAU/USD (Gold)** yang menggabungkan Android WebView (Kotlin runtime), modul web lokal glassmorphism, market analysis berbasis *closed-candle evidence*, scanner, Market Intel, Central Pro Journal Analytics, Trading Academy, dan Candle Replay.

> **Prinsip Utama:** Amy FX Pro adalah market-analysis workspace dan decision-support tool. Mapping dibangun dari bukti candle tertutup (*closed-candle evidence*); live price tidak boleh menulis ulang historical Mapping secara sepihak.

---

## 📌 Current Status

| Properti | Nilai |
|---|---|
| **Source Branch** | `main` |
| **Source Version** | [app-version.js](app/src/main/assets/app-version.js) |
| **Published Version** | 2.0.0-pro.528 (950528), per 28 Desember 2026; [kanal update](https://github.com/suhaimitoamy/Amy-fx-pro/blob/main/update.json) |
| **Update Channel** | `main/update.json` |
| **Android Package** | `com.amyelitesuite.learningpreview` |
| **Published APK** | [GitHub Releases](https://github.com/suhaimitoamy/Amy-fx-pro/releases/latest) |
| **Runtime** | Android WebView + HTML/CSS/JS; PWA GitHub Pages; integrasi backend terpisah |

> Paket Android `com.amyelitesuite.learningpreview` dipertahankan dari baseline Amy FX Preview agar pembaruan tetap kompatibel. Kanal pembaruan sumber: `Amy-fx-pro/main/update.json`.

---

## Android dan iOS

Satu kode inti di `app/src/main/assets`, dua platform: APK Android dan PWA iOS/Safari. Jalankan `npm run build:pwa` untuk menghasilkan aplikasi web; workflow **Amy FX Pro Build and Release** menyiapkan kedua platform dari commit yang sama. PWA resmi tersedia di [GitHub Pages](https://suhaimitoamy.github.io/Amy-fx-pro/). Di iOS, buka melalui Safari dan pilih Add to Home Screen; bukan APK atau aplikasi App Store. Lihat [panduan build dan migrasi](docs/UNIFIED_ANDROID_IOS.md) dan [catatan arsitektur repo](.agent-memory/UNIFIED_PLATFORM.md).

---

### Status aktual pro.528 — 28 Desember 2026

- **Rilis resmi:** APK Android dan PWA diterbitkan dari satu repo, versi 2.0.0-pro.528 (950528). Build rilis berhasil; 275 berkas pengujian regresi dan 28 tes PWA lulus untuk kandidat data-only. Observasi browser aktual lulus pada alur yang diperiksa, bukan jaminan seluruh perangkat fisik.
- **Market live:** Beranda dan Mapping memakai Biquote langsung untuk tick dan candle indikatif (metadata sumber mencatat broker tick aktual). Feed terkini bukan jaminan harga eksekusi broker. Vercel dan Supabase lama masih tidak diandalkan untuk pemulihan inti.
- **Berita dan kalender:** Biquote langsung; hasil aktual, forecast, previous, revisi dan waktu rilis dibedakan. Cache mempertahankan data yang terverifikasi tanpa menyebut data usang sebagai terkini. Cakupan berita/kalender mayor bersifat terbatas.
- **Histori:** Candle tertutup terverifikasi disimpan persisten per sumber. Cold start dapat memiliki histori terbatas; gap tidak diisi secara sintetis.
- **Mapping:** Sweep dan sejumlah perubahan status Fresh → Tested telah cocok dengan candle tertutup pada observasi aktual. Dua keterbatasan yang teramati: H4 salah dianggap stale sebelum jadwal penutupan H4 penuh setelah libur, dan pembaruan Area Potensi masih dapat membangun ulang panel saat tick berubah. Mapping berfokus pada konteks market; Area Potensi adalah area observasi, bukan ajakan entry.
- **Amy Live:** Arsitektur broker Worker terpisah tetap tersedia. Pemulihan pro.528 menghubungkan data konteks baru; percakapan suara menyeluruh pada perangkat fisik belum divalidasi kembali.
- **Notifikasi background:** Tidak diaktifkan dalam rilis pro.528; notifikasi lama tidak diklaim pulih.

Lihat [status verifikasi rilis](docs/STATUS_PRO_528.md) untuk batas bukti dan keterbatasan yang teramati.

---

## 🏛️ Arsitektur Sistem

```text
Android Native (Kotlin)
  └─ WebView Runtime
      ├─ Local UI Modules (HTML/CSS/JS Glassmorphism)
      │   ├─ Beranda (Ringkasan Peta Harga 340px, 4 KPI Jurnal, Amy Live)
      │   ├─ Mapping Gold (Cockpit H1/M15/M5/M1, ICT NextGen Indicators)
      │   ├─ Central Pro Journal Analytics (Interactive SVG Equity Curve)
      │   ├─ Market Intel (News Sanitization, Liquidity Heatmap, BSL/SSL)
      │   ├─ Amy Trading Academy (78 Bab Terstruktur) & Trading Practice
      │   └─ Candle Replay Engine (Multi-TF, Time+Price Drawing, Replay Cursor)
      ├─ Backend Bridges & Engines
      │   ├─ Biquote (market live, news dan kalender)
      │   ├─ Histori candle tertutup per sumber (IndexedDB)
      │   ├─ Amy Gemini Live Voice Bridge (Multimodal Numeric Strict Audio)
      │   └─ Local Preview Server (tools/serve-local.mjs :8080)
      └─ Backend Vercel lama (tidak diandalkan untuk pemulihan pro.528)
```

---

## 🔒 Invariant Inti Amy FX Pro

1. **Paritas Chart Gold & Peta Harga:** tampilan chart bersama, dengan layer Mapping tersendiri. Perbedaan perilaku viewport fullscreen pernah ditemukan; jangan mengklaim paritas 100%.
2. **Filter Pasar Libur:** jangan membuat candle sintetis untuk mengisi penutupan weekend/libur; candle yang belum lengkap tidak digunakan sebagai candle lengkap.
3. **Batas Sumber:** histori dipisah menurut sumber. Jangan mengaktifkan kembali layanan lama atau menambah pengeluaran tanpa persetujuan.
4. **Amy Live Voice:** angka, level dan konteks market harus mengikuti bukti yang tersedia; tidak mengarang nilai atau menjamin arah market.
5. **Privasi:** jurnal, data akun, kredensial dan arsip privat tidak boleh masuk repo atau Cloud publik. Video pembelajaran publik tetap memakai jalur terpisah.

---

## 🚀 Fitur & Modul Utama

### 1. Central Pro Journal Analytics
* **Single-Source Engine:** [`app/src/main/assets/apps/shared/journal-analytics-pro.js`](app/src/main/assets/apps/shared/journal-analytics-pro.js).
* **Interaktif SVG Charts:** Equity Curve mulus dengan gradient glow, underwater drawdown, winrate, profit factor, streak, dan metrik R-Multiple.
* **Filter Waktu & Breakdown:** Filter 7 Hari, 30 Hari, 90 Hari, atau Semua Waktu; klasifikasi sesi trading WITA (Asia, London, New York), serta analisis kebocoran modal (*mistake leak costs*).
* **Integrasi Ganda:** Terpasang aktif di slot Beranda (`#home-journal-analytics-slot`) dan Modul Jurnal.

### 2. Market Data & Histori
* Biquote langsung untuk pemulihan market live, berita dan kalender. Histori candle tertutup persisten per sumber. Jalur TwelveData/Vercel lama bukan jalur utama pro.528.

### 3. Mapping Gold ICT Engine
* Membaca konteks H4/H1, M15 sebagai area, serta M5 sebagai observasi struktur dan reaksi; tidak memproduksi ajakan entry atau target profit.
* Dilengkapi visualisasi Dealing Range (Premium vs Discount), FVG + 50% CE, Order Block, Breaker Block, BSL/SSL Sweep, dan Invalidasi Tren.

### 4. Amy Trading Academy & Modul Tematik
* 78 bab pelajaran trading ICT terstruktur.
* Materi dibundel dari satu sumber untuk Android dan PWA.

### 5. Candle Replay & Trading Practice
* Historical candle replay dengan kursor waktu independen, chart multi-timeframe, drawing berbasis waktu + harga, simulasi eksekusi BUY/SELL/WAIT, dan pencatatan riwayat latihan tanpa *future-candle leakage*.

---

## ⚡ Fast Dev Mode & Harness Engineering

Sistem mengadopsi kurikulum **Harness Engineering** untuk mencegah amnesia antar-sesi dan mempercepat verifikasi:

* **Inisialisasi & Verifikasi Kilat (0.4 Detik):**
  ```bash
  ./init.sh
  ```
  Menjalankan pemeriksaan sintaks cepat dan tes terarah. Gunakan regresi penuh sebelum rilis bila diperlukan.
* **Server Preview Lokal:**
  ```bash
  node tools/serve-local.mjs
  # Akses web: http://localhost:8080/
  ```
* **Berkas Primitif Harness:**
  * [`feature_list.json`](feature_list.json) — Inventaris fitur aktif & status bukti verifikasi.
  * [`session-handoff.md`](session-handoff.md) — Estafet status antar-sesi developer/AI.
  * [`clean-state-checklist.md`](clean-state-checklist.md) — Checklist kebersihan kode sebelum commit.
  * [`BLUEPRINT_PAGI.md`](BLUEPRINT_PAGI.md) — Blueprint arsitektur master sistem.

---

## 📦 Rilis & Pembaruan

Pembaruan didistribusikan melalui kanal `update.json` dan otomatis terdeteksi oleh modul pembaruan in-app di Android.
1. Commit kode di cabang `main`.
2. Pipeline GitHub Actions menjalankan `Lint / Static Check` dan build signed APK `Amy FX Pro Build and Release`.
3. Metadata versi diperbarui di `update.json` dan APK dipublikasikan ke GitHub Releases.

---

**Amy FX Pro** — *Deterministic Gold market context, closed-candle evidence, interactive replay, institutional ICT engine, and advanced journal analytics.*


### Amy Live (pro.526)
Amy Live menggunakan broker Cloudflare Worker dan layanan kuota terpisah dengan desain guest proof serta click-to-talk. Kredensial Gemini berada di sisi server, tidak di APK/PWA. Desain ini tidak berarti sesi suara end-to-end sudah diverifikasi pada pro.528. Deploy Vercel otomatis tetap dipisahkan dari pemulihan platform.
