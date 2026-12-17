# Progres penulisan Amy FX Academy

**18 Desember 2026 · Bab 01 dan 02 disetujui editor. Bab 03–05 selesai diperiksa.** Mulai Bab 03, penulisan berlanjut satu bab setiap kali tanpa menunggu tinjauan editor.

[Pedoman penulisan](ACADEMY_WRITING_GUIDE.md) · [Kerangka 70 bab](ACADEMY_CURRICULUM.md) · [Aturan Mapping](ACADEMY_TRADING_RULES.md)

| Tahap | Jumlah bab |
|---|---:|
| Kerangka saja | 65 |
| Draf dalam peninjauan | 0 |
| Naskah disetujui editor | 2 |
| Naskah selesai diperiksa tanpa tinjauan editor | 3 |
| Naskah baru diterapkan di aplikasi | 0 |
| Naskah baru terverifikasi di perangkat | 0 |

Angka ini mengukur pengerjaan kurikulum baru. Status belajar pengguna lama tidak berubah.

## Antrean editorial

| Level | Bab | Status |
|---|---|---|
| 1 · Fondasi trading | 01–06 | 01–02 disetujui, 03–05 selesai diperiksa, 06 berupa kerangka |
| 2 · Market structure | 07–14 | Kerangka |
| 3 · Liquidity | 15–23 | Kerangka |
| 4 · Dealing range dan OTE | 24–29 | Kerangka |
| 5 · Point of Interest | 30–37 | Kerangka |
| 6 · Konfirmasi M5 | 38–46 | Kerangka |
| 7 · Risiko dan posisi | 47–55 | Kerangka |
| 8 · Full trading model | 56–63 | Kerangka |
| 9 · Psikologi dan evaluasi | 64–70 | Kerangka |

## Bab 01 · Disetujui

**Judul naskah** — [Angka emas naik. Siapa yang untung?](bab/01-mengenal-trading-emas.md)

**ID materi lama** — `kenal-trading-broker-akun`. Simpan hubungan ini ketika memetakan bookmark dan riwayat. Isi lama masih digunakan aplikasi pro.499.

**Percobaan editorial** — Dua posisi berlawanan pada harga yang sama, diikuti dua saldo yang dibuka informasinya bertahap. Pertanyaan akhir membawa selisih 0,25 ke Bab 02.

**Keputusan editor · 18 Desember 2026** — Disetujui tanpa revisi. Naskah pada commit `c40792c` dipertahankan. Perubahan berikutnya memerlukan izin editor.

## Bab 02 · Disetujui

**Judul naskah** — [Emas sudah naik. Kenapa BUY saya masih minus?](bab/02-bid-ask-spread-pip-dan-point.md)

**Acuan** — Amy FX Pro 2.0.0-pro.499 (950499). ID materi lama `bid-ask-spread-pips-gold`. Patokan Academy untuk XAU/USD ialah 1 pip = 0,10 USD per troy ounce. Ukuran point diberikan dalam tiap spesifikasi simulasi.

**Latihan diperiksa** — BUY dari kuotasi penutup Bab 01, dua kemungkinan Ask untuk Bid yang sama, spread 25 dan 250 point, koreksi penghitungan spread ganda, tiket SELL +6 pip dan pengulangan −0,5 pip, serta lima soal teori. Pemeriksaan terbatas pada naskah dan hitungan. Belum ada implementasi atau pengujian di HP.

**Keputusan editor · 18 Desember 2026** — Disetujui tanpa revisi. Pertahankan naskah pada commit `c7a33b9` kecuali editor mengizinkan perubahan.

## Bab 03 · Selesai diperiksa

**Judul naskah** — [Sama-sama dapat 5 pip. Kenapa hasilnya beda?](bab/03-lot-leverage-margin-balance-dan-equity.md)

**Acuan** — Amy FX Pro 2.0.0-pro.499 (950499). ID materi lama `lot-leverage-margin-equity`. Mesin [simulasi akun](../../app/src/main/assets/apps/shared/account-sim-engine.js) memakai 100 troy ounce per lot dan 10 pip per perubahan harga 1,00.

**Pemeriksaan** — Sepuluh skenario BUY dan SELL dicocokkan dengan mesin akun. Pemeriksaan mencakup dua volume dari Bab 02, keadaan akun sebelum dan sesudah penutupan, perubahan leverage, dua tiket dengan margin sama serta latihan menemukan kesalahan free margin. Lima soal teori dan pembahasan diperiksa terpisah. Belum ada perubahan aplikasi atau pengujian di HP.

**Alur editorial · 18 Desember 2026** — Atas arahan editor, mulai Bab 03 tidak perlu mengirim naskah untuk ditinjau atau menunggu persetujuan tiap bab. Pemeriksaan mandiri dan audit tiap level tetap dilakukan.

## Bab 04 · Selesai diperiksa

**Judul naskah** — [Harga sudah menyentuh garis saya. Kenapa BUY belum terbuka?](bab/04-market-limit-dan-stop-di-mt5.md)

**Acuan** — Amy FX Pro 2.0.0-pro.499 (950499). ID materi lama `panduan-mt5-lima-jenis-order`. Jenis instruksi, pemicu serta catatan eksekusi mengacu pada dokumentasi MetaTrader 5 untuk Android. Latihan memakai CFD XAU/USD simulasi.

**Pemeriksaan** — Tiket lanjutan dari Bab 03, jarak minimum dalam point, pemicu Bid dan Ask, perubahan spread, pembatalan, loncatan harga, penempatan lima tiket, perbedaan waktu pemicu, kasus observasi tanpa order dan lima soal teori. Tujuh pembaruan Bid disiapkan untuk Bab 05. Pemeriksaan mencakup naskah dan skenario simulasi. Tidak ada transaksi broker atau perubahan kode aplikasi.

## Bab 05 · Selesai diperiksa

**Judul naskah** — [Dua perjalanan harga, satu bentuk candle](bab/05-candlestick-dan-ohlc.md)

**Acuan** — Amy FX Pro pro.499. ID materi lama `membaca-chart-candlestick-nol`. Chart Bid XAU/USD, waktu WITA.

**Pemeriksaan** — Tujuh pembaruan persis dari Bab 04. Periksa badan 0,20, sumbu 0,30 dan 0,85 serta rentang 1,35. Dua jalur dengan OHLC identik, jeda candle berjalan, latihan 10.07 dengan badan akhir nol, deteksi OHLC mustahil dan lima soal teori. Naskah dan hitungan diperiksa tanpa perubahan aplikasi.

## Urutan kerja

1. Bab 06 dimulai pada 09.21 WITA dengan candle berlabel 09.20 di M1 dan M5. Sambungkan ke tiga M5 untuk membangun M15, sesi berdasarkan tanggal, uji Level 1 dan audit sebelum Bab 07.
2. Tulis satu bab secara individual, periksa narasi, hitungan, latihan dan kesinambungan, lalu perbarui progres. Lanjutkan langsung ke bab berikutnya tanpa laporan per bab atau menunggu arahan baru. Pisahkan penyelesaian naskah dari penerapan dan pengujian aplikasi.
3. Setelah Bab 06, audit alur Level 1 sebelum masuk Level 2. Periksa istilah, pengulangan, beban baca di HP, contoh yang berlanjut, validitas penilaian dan kemampuan akhir.
4. Saat implementasi aplikasi dimulai, uji navigasi Belajar, Praktik dan Progres, pemulihan posisi baca, penyimpanan jawaban, dan keterkaitan dengan progres lama. Saat ini contoh langkah dan pembahasan lipat hanya terdapat pada dokumen.
