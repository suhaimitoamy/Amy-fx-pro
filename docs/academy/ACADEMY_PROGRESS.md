# Progres penulisan Amy FX Academy

**18 Desember 2026 · Bab 01 disetujui. Bab 02 dalam peninjauan.** [Baca draf Bab 02](bab/02-bid-ask-spread-pip-dan-point.md).

[Pedoman penulisan](ACADEMY_WRITING_GUIDE.md) · [Kerangka 70 bab](ACADEMY_CURRICULUM.md) · [Aturan Mapping](ACADEMY_TRADING_RULES.md)

| Tahap | Jumlah bab |
|---|---:|
| Kerangka saja | 68 |
| Draf dalam peninjauan | 1 |
| Naskah disetujui editor | 1 |
| Naskah baru diterapkan di aplikasi | 0 |
| Naskah baru terverifikasi di perangkat | 0 |

Angka ini mengukur pengerjaan kurikulum baru. Status belajar pengguna lama tidak berubah.

## Antrean editorial

| Level | Bab | Status |
|---|---|---|
| 1 · Fondasi trading | 01–06 | 01 disetujui, 02 dalam peninjauan, 03–06 berupa kerangka |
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

## Lembar peninjauan Bab 02

**Judul naskah** — [Emas sudah naik. Kenapa BUY saya masih minus?](bab/02-bid-ask-spread-pip-dan-point.md)

**Acuan** — Amy FX Pro 2.0.0-pro.499 (950499). ID materi lama `bid-ask-spread-pips-gold`. Patokan Academy untuk XAU/USD ialah 1 pip = 0,10 USD per troy ounce. Ukuran point diberikan dalam tiap spesifikasi simulasi.

**Latihan diperiksa** — BUY dari kuotasi penutup Bab 01, dua kemungkinan Ask untuk Bid yang sama, spread 25 dan 250 point, koreksi penghitungan spread ganda, tiket SELL +6 pip dan pengulangan −0,5 pip, serta lima soal teori. Pemeriksaan terbatas pada naskah dan hitungan. Belum ada implementasi atau pengujian di HP.

**Yang perlu didengar dari editor**

- Apakah perpindahan dari harga masuk ke harga keluar mudah diikuti di layar HP?
- Apakah contoh dua HP cukup jelas untuk membedakan pip dari point?
- Apakah pembaca bisa menjelaskan perubahan hasil SELL ketika hanya Ask yang berubah?

**Keputusan editor** — Menunggu tinjauan. Bab 03 belum ditulis.

## Urutan kerja

1. Tinjau Bab 02 dan catat koreksi atau persetujuan editor.
2. Setelah Bab 02 disetujui, lanjutkan hanya ke Bab 03 dari contoh BUY 2.415,20 ke 2.415,70 dengan volume 0,01 dan 0,10 lot.
3. Untuk tiap bab berikutnya, catat judul, versi acuan, keputusan editor dan latihan yang telah diperiksa. Pisahkan persetujuan tulisan dari penerapan dan pengujian aplikasi.
4. Setelah Bab 06, audit alur Level 1 sebelum masuk Level 2. Periksa istilah, pengulangan, beban baca di HP, contoh yang berlanjut, validitas penilaian dan kemampuan akhir.
5. Saat implementasi aplikasi dimulai, uji navigasi Belajar, Praktik dan Progres, pemulihan posisi baca, penyimpanan jawaban, dan keterkaitan dengan progres lama. Saat ini contoh langkah dan pembahasan lipat hanya terdapat pada dokumen.
