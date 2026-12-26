# Konteks market dan indikator Pine

## Mapping Live dan Candle Replay

`market-context.js` membaca candle closed dari `ReplayFrame`. H4 dan H1 memakai swing major, M15 dan M5 memakai swing minor. Panel tetap membedakan kedua struktur. Arah berlawanan pada timeframe lebih kecil dapat menjadi koreksi selama protected swing timeframe induk bertahan. Kandidat belum mengubah struktur. Close melewati level lanjutan memberi BOS, sedangkan close melawan arah melalui protected swing memberi MSS. Break tanpa arah yang cukup diberi label Break. Wick yang kembali ke dalam level dicatat sebagai sweep.

Kualitas displacement dinilai terpisah. Body searah harus lebih besar daripada rata-rata rentang 14 candle sebelumnya, minimal 65% rentang candle, dengan close di 20% ujung impuls. Tanpa 14 candle, kualitas impuls belum terukur. Range memerlukan rotasi dua arah, 12 close di dalam batas, perpindahan bersih kecil dan tidak ada dorongan searah yang kuat di empat close terakhir. Ini aturan deskriptif yang dapat diuji. Tidak ada model AI atau penyesuaian entry, TP, SL maupun optimasi hasil trading.

`replay-structure.js` mengunci dealing range sampai close menembus batas dan swing major baru tersedia untuk membentuk range berikutnya. Panel menampilkan alasan fase, EQ, OTE, liquidity dan status POI. Draw on Liquidity merupakan kemungkinan. `shared/market-time.js` menghitung pasangan high/low sesi dan minggu berdasarkan waktu New York. PWH/PWL hanya tersedia jika semua sesi sebelumnya lengkap pada satu sumber dan satu resolusi. D1 harus terkonfirmasi dengan batas sesi yang cocok. Ketika syarat gagal, fallback memeriksa seluruh slot intraday. Pengecualian libur bergantung pada kalender lokal dan interval penutupan eksplisit.

`api/scalper-setups.js` memperluas histori permintaan yang sudah ada hingga 720 H1, 600 M15 dan 800 M5 untuk konteks. Jendela awal jalur eksekusi dipertahankan. `live-structure.js` menyimpan checkpoint dan 2.400 candle per timeframe untuk membangun ulang bagian yang dikoreksi. Koreksi yang lebih lama dari checkpoint memerlukan histori sumber yang cukup. H4 agregat harus punya empat H1 lengkap. Harga berjalan hanya dipakai untuk posisi harga terhadap struktur.

## Pengukuran XAU/USD

Baseline `99b7f7a`. CSV M5 Dukascopy BID UTC dari rilis proyek `amyfx-market-dataset-8years`, Maret 2026 dan Agustus–September 2026. Dua rangkaian diuji terpisah. Hanya volume positif di jam buka, dengan pembukaan Minggu pukul 18 New York pada data uji. Snapshot diambil setiap empat H1 setelah 200 H1. Sampel ini berbeda dari audit manual awal.

| Pemeriksaan | Sebelum | Sesudah |
| --- | ---: | ---: |
| Live dan Replay cocok, input dan histori identik | 274/274 | 274/274 |
| Hasil berbeda setelah memuat ulang cache | 78 | 0 |
| PWH/PWL muncul dari hanya 160 M15 | 97 | 0 |
| Bias eksekusi berbeda antara cold start pendek dan kontinu | 46 | 46 |

Baseline membandingkan struktur, range dan fase tunggal. Sesudah perubahan, perbandingan menyertakan struktur, range, fase per timeframe dan level. Untuk konteks dengan histori lengkap, 245 pasangan mingguan cocok dengan maksimum dan minimum M5 minggu sebelumnya yang dihitung terpisah. Pada 29 snapshot, pasangan tidak tersedia. Ada 14 snapshot yang tidak memenuhi syarat kesegaran keputusan. Kecocokan jalur tidak mengukur akurasi arah harga.

Dalam mesin konteks baru, 200 H1 menghasilkan 103 perbedaan arah H4 dan 97 perbedaan fase H4 terhadap histori lengkap. Dengan hingga 720 H1 keduanya menjadi 0 pada sampel ini. Bias jalur eksekusi lama tetap memiliki perbedaan tersendiri.

Frekuensi fase di 274 snapshot per timeframe dihitung terpisah. Pengujian unit juga memeriksa masing-masing timeframe dengan urutan OHLC serta hasil yang ditentukan sebelumnya.

| TF | Tren naik | Tren turun | Koreksi dan pullback | Range | Expansion dan breakout | Transisi | Belum pasti |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| H4 | 49 | 156 | 16 | 19 | 5 | 1 | 28 |
| H1 | 21 | 109 | 73 | 60 | 2 | 1 | 8 |
| M15 | 22 | 80 | 79 | 61 | 14 | 17 | 1 |
| M5 | 65 | 68 | 58 | 62 | 12 | 9 | 0 |

Tinjauan kasus ambigu pada candle historis, waktu UTC

- 12 Maret 15.00. H4 minor HH/HL tanpa urutan major yang cukup. Arah eksternal tetap belum pasti.
- 28 Agustus 02.00. Empat close H1 turun dari sekitar 4609,1 ke 4575,6. Pemeriksaan momentum empat close mencegah label range bertahan hanya karena rotasi lama.
- 4 September 07.00. Rebound H1 menuju 4510,6 masih di bawah protected high H4 4680,655. Bukti tersebut mendukung koreksi sementara H4 bearish.

## Custom Indicator

Buka Indikator, pilih Tulis script, tempel source dengan `//@version=5` atau `//@version=6` dan `indicator()`, lalu pilih Pratinjau atau Simpan & pakai. Pengaturan input, warna, tampilan dan panel disimpan di IndexedDB. Format Amy lama tetap memakai jalur semula. Wave dan pola adalah kandidat. Volume Profile dan Order Flow menggunakan estimasi dari data chart.

Lexer dan parser berasal dari [AlphaResin](https://github.com/fadhilmhd/alpharesin/tree/22b89e48e562e75e8b9e61cdbf1101567d443cf4), Apache-2.0. TypeScript dihapus dan kode dibungkus untuk Worker. LICENSE, NOTICE dan CONTRIBUTORS.md ada di direktori alpharesin. PineTS tidak disertakan karena persyaratan AGPL atau lisensi komersial. Lisensi proyek tetap.

`pine-runtime.js` menginterpretasikan AST dengan daftar operasi yang tersedia. Tidak ada evaluasi JavaScript pengguna. Worker berada di iframe sandbox berorigin terisolasi dengan network diblokir. Custom memerlukan sandbox multiproses Android. Cache program berdasarkan source. Maksimum dua pekerjaan berjalan bersamaan. Batas per pekerjaan mencakup teks 1 MiB, estimasi alokasi 32 MiB, 16 juta unit operasi dan timeout Worker 5,5 detik. Penghitungan berjalan ulang atas histori yang tersedia. Tick Live digabung dengan jeda 350 ms. Dukungan intrabar varip terbatas pada variabel primitif global di tick yang diproses.

MTF menggunakan XAUUSD lokal. Bucket UTC yang tidak lengkap dapat menghasilkan nilai kosong dan peringatan, terutama D/W saat ada jeda perdagangan. lookahead_on memerlukan ekspresi yang terbukti aman. Data intrabar M1 hanya tersedia pada Replay dengan pack M1. request.security_lower_tf mendukung subset M1 termasuk tuple. Request bertingkat, simbol eksternal, strategi, order, import dan alert Pine tidak dijalankan. Dukungan API, style, tipe, sesi dan eksekusi intrabar belum setara penuh dengan TradingView.

## Verifikasi

Node 24. Sebanyak 1.528 tes baseline dan 1.550 tes sesudah perubahan lulus. Dalam Chromium 393 × 790 dengan adapter chart uji, studio asli, IndexedDB, iframe dan Worker, delapan source prioritas menghasilkan output pratinjau. EMA tampil di kedua mode. Input 9 tetap tersimpan setelah reload dan rename. Replay berhenti di close 4052,095 saat candle berikutnya 4053,785. API ta.notHere menunjuk baris 3 kolom 6. Perangkat fisik Android dan kesamaan numerik terhadap hasil TradingView belum diuji.

Contoh perintah dari root repo. Berikan path absolut checkout baseline lewat CONTEXT_BASELINE untuk membandingkan versi lama. Ulangi pengujian Maret secara terpisah dari Agustus dan September. JSON berisi array OHLCV berurutan dengan time epoch detik.

```sh
node --test --test-concurrency=4 tests/*.test.mjs
node tools/verify-market-context.mjs 03.csv
node tools/verify-market-context.mjs 08.csv 09.csv
node tools/pine-compatibility.mjs ../Indikator-trading-view bars.json
node tools/pine-compatibility.mjs ../Indikator-trading-view bars.json minutes.json
```

## Hasil script referensi

Revisi referensi `5dceb3f`. Scanner membaca source asli termasuk file tanpa ekstensi, lalu melaporkan versi, pemanggilan fungsi, namespace atau penerima metode, import, hasil parsing, peringatan dan error. Inventaris memakai AST jika berhasil dan pencocokan teks jika parsing gagal.

Dari 90 berkas dengan deklarasi, 59 memakai v5 dan 31 memakai v6. Parser menerima 88 berkas. Tujuh strategi tidak dieksekusi. Uji default memakai 300 candle M5 pertama bervolume positif pada Agustus 2026, lalu ditambah 1.500 M1 pada periode sama. Dari 83 indikator, 68 berjalan dengan M5 saja dan 73 dengan M1 tersedia. Pada uji kedua 63 menghasilkan peringatan, termasuk alert nonaktif dan bucket tidak lengkap. Empat selesai tanpa output grafis. Angka dalam tabel menghitung seri dan objek yang dikembalikan, termasuk seri yang bisa kosong. Tanda * menunjukkan peringatan. Hasil ini tidak menjamin seluruh cabang, angka dan visual identik.

| Berkas | Versi | M5 | M5 + M1 atau diagnostik |
| --- | --- | ---: | --- |
| `AMY-Simple-ATR-Bot-Strategy.pine` | v6 | Strategy | Strategy |
| `AMY-Simple-ATR-Bot.pine` | v6 | 6 \* | 6 \* |
| `AMY_100_Pips_Floor_Ceiling_Scalper_v6.pine` | v6 | 52 \* | 52 \* |
| `AMY_Adaptive_Regime_Compass_2019_2026.pine` | v5 | 7 \* | 7 \* |
| `AMY_BIAS_DASHBOARD_V3_Ultimate_PineScript.pine` | v5 | 31 | 31 |
| `AMY_Breakout_Retest_Rejection_Assistant.pine.txt` | v5 | 43 \* | 43 \* |
| `AMY_ICT_NextGen.pine` | v5 | 35 \* | 35 \* |
| `AMY_ICT_NextGen_Strategy_Research.pine` | v5 | Strategy | Strategy |
| `AMY_ICT_V4.2.2_Pure_Context_Anti_Overlap.pine` | v5 | 38 \* | 38 \* |
| `AMY_ICT_V4.3.2_Smart_Entry_Target.pine` | v5 | 38 \* | 38 \* |
| `AMY_Kronos_Filter_Bot_Signal.pine.txt` | v5 | 16 \* | 16 \* |
| `AMY_Market_Context_Final.pine` | v5 | Gagal | 4 \* |
| `AMY_Market_Context_V4.pine` | v5 | Gagal | 64 \* |
| `AMY_Market_Context_V6_Experiment.pine` | v5 | Gagal | 8 |
| `AMY_Master_ICT_CoPilot.pine` | v5 | Gagal | Expected a value, found a change of indentation (line 487, column 1) |
| `AMY_Neo_Wave_Structure_Entry_Map.pine.txt` | v5 | 24 \* | 24 \* |
| `AMY_PRO_Clean_SD_SNR_Fibo_Scalping_Engine_NoWarning.pine.txt` | v5 | 59 \* | 59 \* |
| `AMY_PRO_SD_SNR_Fibo_Scalping_Engine.pine.txt` | v5 | 53 \* | 53 \* |
| `AMY_Supply_Demand_SNR_Fibo_Entry_Calculator.pine.txt` | v5 | 57 \* | 57 \* |
| `AMY_Ultimate_Professional_Suite.pine` | v5 | Gagal | Baris 1182, kolom 786 · request.security lookahead_on memerlukan offset historis |
| `Amy-FX-Scalper-Engine.pine` | v6 | 3 \* | 3 \* |
| `Amy-ICT-Evidence-V2.pine` | v6 | Gagal | Baris 15, kolom 20 · API belum tersedia · input.symbol |
| `Amy-ICT-Evidence.pine` | v6 | Gagal | Baris 32, kolom 20 · API belum tersedia · input.symbol |
| `Amy-SMC-A-LAB.pine` | v5 | 41 \* | 41 \* |
| `Amy-SMC-A.pine` | v5 | 41 \* | 41 \* |
| `Amy-SMC-B-LAB.pine` | v5 | 41 \* | 41 \* |
| `Amy-SMC-B.pine` | v5 | 41 \* | 41 \* |
| `Amy-SMC-C-LAB.pine` | v5 | 41 \* | 41 \* |
| `Amy-SMC-C.pine` | v5 | 41 \* | 41 \* |
| `Amy-SMC-D-LAB.pine` | v5 | 47 \* | 47 \* |
| `Amy-SMC-D.pine` | v5 | 41 \* | 41 \* |
| `Amy-SMC-X.pine` | v5 | 41 \* | 41 \* |
| `Amy-SMC-Y.pine` | v5 | 41 \* | 41 \* |
| `Amy-SMC-Z.pine` | v5 | 41 \* | 41 \* |
| `Amy-SMC.pine` | v5 | 121 \* | 121 \* |
| `Amy-Selective-Swing-Signals-V2.pine` | v6 | 23 \* | 23 \* |
| `Amy-Selective-Swing-Signals-V3.pine` | v6 | 16 \* | 16 \* |
| `Amy-Selective-Swing-Signals-V4.pine` | v6 | 0 \* | 0 \* |
| `Amy-Selective-Swing-Signals-V5.pine` | v6 | 0 \* | 0 \* |
| `Amy-Selective-Swing-Signals-V6-LOCK.pine` | v6 | 0 \* | 0 \* |
| `Amy-Selective-Swing-Signals-V6.pine` | v6 | 0 \* | 0 \* |
| `Amy-Selective-Swing-Signals-V7.pine` | v6 | 47 \* | 47 \* |
| `Amy-Selective-Swing-Signals.pine` | v6 | 21 \* | 21 \* |
| `Amy-Swing-Flow.pine` | v6 | 33 \* | 33 \* |
| `Amy-Swing-ZigZag-Baseline.pine` | v5 | 90 \* | 90 \* |
| `Amy-Turning-Point-Research-V1.pine` | v6 | 97 \* | 97 \* |
| `Buy sell original` | v6 | 26 \* | 26 \* |
| `GCX-Entry-Only-V1.pine` | v5 | 28 \* | 28 \* |
| `GCX-Matrix-V12.pine` | v5 | 20 \* | 20 \* |
| `Gemini` | v5 | 62 \* | 62 \* |
| `ICT` | v5 | 37 \* | 37 \* |
| `ICT 11` | v5 | 50 \* | 50 \* |
| `ICT 2` | v5 | 50 \* | 50 \* |
| `ICT 3` | v5 | 54 \* | 54 \* |
| `ICT 4` | v5 | 54 \* | 54 \* |
| `ICT 5` | v5 | 56 \* | 56 \* |
| `ICT 7` | v5 | Gagal | Baris 1237, kolom 80 · Nama tidak dikenal · last_htf_ph |
| `ICT 8` | v5 | 56 \* | 56 \* |
| `ICT 9` | v5 | 57 \* | 57 \* |
| `ICT full` | v5 | Gagal | Baris 1420, kolom 323 · request.security · TF 180 detik tidak tersedia |
| `ICT yang di sempurnakan` | v5 | Gagal | 50 \* |
| `ICT yang di sempurnakan edited.pine` | v5 | Gagal | 29 \* |
| `ICT-Market-Context-Engine-Professional-v1.0.pine` | v5 | Gagal | Baris 491, kolom 38 · API belum tersedia · str.split |
| `ICT_AMY_Entry_Assistant_V3_Break_Retest_Rejection.pine.txt` | v5 | Gagal | Baris 1730, kolom 786 · request.security lookahead_on memerlukan offset historis |
| `ICT_AMY_Entry_Assistant_V3_MathZone_Stable_NoWarning.pine.txt` | v5 | Gagal | Baris 1730, kolom 786 · request.security lookahead_on memerlukan offset historis |
| `ICT_Concepts_amygmgo_FIXED_READY.pine` | v5 | Gagal | Baris 782, kolom 786 · request.security lookahead_on memerlukan offset historis |
| `ICT_Validated_SMC_v1_clean.pine` | v5 | 104 \* | 104 \* |
| `Liquidity sweep.pine` | v5 | 14 \* | 14 \* |
| `Scm` | v5 | 40 \* | 40 \* |
| `Sell buy 1` | v6 | 85 \* | 85 \* |
| `Sell buy sempurna` | v6 | 43 \* | 43 \* |
| `Smc.pine` | v5 | 40 \* | 40 \* |
| `Swing high & low` | v5 | 47 \* | 47 \* |
| `V10` | v6 | 70 | 70 |
| `V11` | v6 | 64 | 64 |
| `V4` | v6 | 6 | 6 |
| `V5` | v6 | 6 | 6 |
| `V6` | v6 | 8 | 8 |
| `V7` | v6 | 24 | 24 |
| `V8` | v6 | 32 | 32 |
| `V9` | v6 | 64 | 64 |
| `archive/amy-smc-a-experiments/Amy-SMC-A-Liquidity-Fixed-FinalBias-SignedGrid.pine` | v5 | 41 \* | 41 \* |
| `archive/amy-smc-a-experiments/Amy-SMC-A-Liquidity-Fixed-M5-Regime-Redesign.pine` | v5 | 41 \* | 41 \* |
| `archive/amy-smc-a-experiments/Amy-SMC-A-Liquidity-Fixed.pine` | v5 | 41 \* | 41 \* |
| `indikator-baru.pine` | v5 | 26 \* | 26 \* |
| `indikator-v1.pine` | v6 | Strategy | Strategy |
| `indikator-v10.pine` | v6 | Strategy | Strategy |
| `indikator-v2.pine` | v6 | Strategy | Strategy |
| `indikator-v3.pine` | v6 | Strategy | Strategy |
| `indikator-v3_v4.pine` | v5 | Strategy | Expected the end of the line, found "=" (line 278, column 11) |
