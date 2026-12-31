# Bab 78 · Membangun Sistem Trading Mandiri
<!-- sistem-mandiri@4 -->
<!-- evaluasi-level -->
> Merangkai struktur, Liquidity, range, POI, pemicu, risiko dan disiplin menjadi satu model demo yang dapat diuji.

Tujuan akhir Academy bukan agar kamu hafal seluruh label atau mengikuti rekomendasi sebuah aplikasi. Tujuannya agar kamu dapat melihat chart kosong, menjelaskan bukti yang tersedia saat itu, menentukan apa yang masih ditunggu, dan menerima bahwa hasil yang sah dapat berupa tidak entry.

## 78.1 Susun alur kerja sebelum melihat hasil

!illustration l10-sop

Sebagai salah satu model pembelajaran, gunakan H4 dan H1 untuk konteks, M15 untuk dealing range dan POI, kemudian M5 untuk konfirmasi struktur internal serta displacement. Tentukan terlebih dahulu cara mengukur impuls, aturan sweep dan close-break, pemilihan target Liquidity, stop struktural, biaya, metode entry, risiko per posisi, batas sesi, kondisi batal dan cara review.

Model itu boleh berbeda sesuai tujuan dan hasil pengujian. Jangan mengubah aturannya setelah melihat candle masa depan untuk membuat sebuah trade seolah-olah selalu benar.

## 78.2 Baca chart mayor berdasarkan waktu

!illustration l10-mayor

Snapshot ini menggunakan XAU/USD historis pada 31 Desember 2026 pukul 03.25 WITA. Semua candle yang digambar telah selesai. H4 yang mulai pukul 00.00 masih berjalan hingga 04.00, sehingga tidak dimasukkan. H1 terbaru yang tersedia telah selesai pada 03.00.

Di H4, swing high 3624,074 disusul lower high 3572,974. Pada H1, high 3558,897 belum ditembus oleh candle tertutup sesudahnya. Struktur besar pada peta itu belum menunjukkan break bullish terhadap high-high acuan tersebut. Kata “belum” penting: pembacaan ini hanya berdasarkan bukti sampai waktu snapshot, bukan ramalan harga.

## 78.3 Lokasi dan perubahan lokal dapat berbeda dari mayor

!illustration l10-lokal-m15

Candle M15 yang selesai pukul 03.15 menutup pada 3533,593 di atas high lokal 3529,695. Harga telah mengunjungi Liquidity Pool di atas high itu. Perubahan lokal ini tidak otomatis mengubah H4 menjadi bullish. High baru dari candle M15 terakhir masih perlu konteks dan konfirmasi swing sesuai aturan.

!illustration l10-lokal-m5

Pada M5, candle 03.05, 03.10, dan 03.15 membentuk FVG bullish dengan rentang 3531,686–3533,054, diketahui saat 03.20. Candle berikutnya menutup pada 3529,299 saat 03.25, di bawah batas bawah zona. Menurut konvensi invalidasi memakai close pada materi ini, FVG bullish lama tidak lagi menjadi POI BUY aktif. Tidak ada alasan langsung mengubahnya menjadi setup SELL tanpa syarat baru yang teruji.

Peta menunjukkan koreksi lokal terhadap konteks besar dan area bullish yang batal. Bukti itu sendiri belum menjadi tiket entry. Untuk model demo yang mensyaratkan arah dan lokasi, lengkapilah informasi yang masih kurang sebelum bertindak.

## 78.4 Konfirmasi harga tidak menghapus batas risiko

!illustration l10-netrr

Ilustrasi berikut terpisah dari data historis. Asumsikan rencana BUY demo: harga tunggu 2435,50, SL di bawah origin struktural 2432,06, TP1 fresh terdekat 2440, dan biaya putar balik $0,35 per ounce yang belum tercakup dalam harga.

Risiko bersih estimasi = 2435,50 − 2432,06 + 0,35 = $3,79/oz. Reward bersih estimasi = 2440 − 2435,50 − 0,35 = $4,15/oz. RR bersih = 4,15 ÷ 3,79 ≈ 1,095. Jika ambang yang diuji sejak awal adalah 1,5, rencana harga ini ditolak walaupun bentuk konfirmasi tampak baik. Jangan memindahkan SL atau melompati target yang lebih dekat hanya agar RR memenuhi target.

Pada varian latihan yang memang memiliki risiko net $2,29/oz, anggaran $10 dan asumsi kontrak 100 oz/lot dengan step 0,01, hasil 10 ÷ 2,29 ÷ 100 ≈ 0,0437 lot. Bulatkan ke bawah menjadi 0,04 lot. Estimasi risiko $9,16 belum menjamin fill aktual, karena harga eksekusi dan biaya dapat berubah.

Simpan setup ditolak, missed, no-trade, maupun posisi yang benar-benar terisi. Jika sebuah rencana sebelumnya layak, belum terisi, dan target dicapai lebih dahulu, statusnya missed, bukan profit. Jika masa berlaku habis, catat batal; jika syarat awal tidak terpenuhi, catat ditolak, bukan missed. Lakukan pengujian dengan data setelah biaya, sampel terpisah, dan akun demo. Saat hasil belum kuat, kembali ke bagian yang perlu dilatih; lulus Academy tidak mewajibkan deposit.

## Praktik · Evaluasi Level 10

Baca chart dari waktu yang ditampilkan. Grafik historis menggunakan candle tertutup; tabel dan diagram angka dinyatakan sebagai simulasi. Pilih satu jawaban yang paling sesuai dengan bukti dan aturan model pada soal.

1. Pada chart H4, A = 3624,074 dan B = 3572,974. Bagaimana hubungan kedua high? | B membentuk higher high terhadap A | B merupakan lower high terhadap A | B dan A sama tinggi
2. Pada chart M15, high lokal A = 3529,695 dan close C = 3533,593. Apa yang terbukti pada timeframe ini? | H4 pasti berbalik bullish | Sweep saja karena close di bawah | Close-break di atas acuan lokal
3. FVG bullish semula 3531,686–3533,054. Close terakhir 3529,299 berada di bawah batas bawah. Untuk aturan close-invalidasi, apa statusnya? | Pasti SELL tanpa konfirmasi | FVG bullish lama batal | Zona bullish selalu fresh
4. Harga 112, range besar 100–140 dan range kecil 104–120. Bagaimana letaknya? | Premium besar dan discount kecil | Discount besar dan EQ kecil | EQ keduanya
5. Rencana harga tunggu yang semula memenuhi semua syarat ditetapkan setelah close 02.50. Tidak ada fill, lalu target 3529,695 dilalui. Apa status pencatatan rencana itu? | Profit | Rugi uang | Missed
6. Perhatikan tiket demo: entry 2436,00, SL 2433,00, TP1 2440,00 dan biaya putar balik 0,40/oz. Ambang RR bersih 1,5. Apa keputusan model? | Tidak entry karena RR net sekitar 1,06 | Entry karena RR net 1,8 | Geser SL sesuka hati
7. Risiko net $2,60/oz, anggaran $14, kontrak 100 oz/lot dan step 0,01. Berapa volume terbesar yang tidak melewati batas estimasi? | 0,05 lot | 5,38 lot | 0,06 lot
8. Gunakan 1R sebagai satuan tetap sebesar risiko transaksi pertama. Setelah rugi 1R, seseorang ingin mengambil risiko 3R dari satuan yang sama untuk membalas loss. Jika trade berikutnya juga rugi sesuai risiko itu, berapa total loss contoh? | −2R | −1R | −4R
9. Dari pendapatan bersih Rp1.300.000, kebutuhan Rp1.200.000 dan cadangan Rp100.000 harus dipenuhi. Berapa dana berisiko yang tersisa pada contoh? | Rp1.300.000 | Rp0 | Rp100.000
10. Program fiktif memiliki equity $49.000, lantai harian $48.300, lantai total $45.000. Risiko tambahan posisi lama $400 dan rencana baru $500. Apa status terhadap ruang terketat? | Tidak lolos karena estimasi tambahan $900 > ruang $700 | Lolos karena nominal besar | Lolos karena total masih jauh

<details>
<summary>Pembahasan latihan</summary>

1. B · 3572,974 lebih rendah daripada 3624,074; hubungan ini berlaku pada high acuan H4 yang telah terkonfirmasi.
2. C · Close 3533,593 > 3529,695, jadi bukti close-break lokal. Bukan bukti H4 berbalik.
3. B · Close telah melewati tepi bawah menurut aturan yang disebutkan pada soal; tidak otomatis menghasilkan setup SELL.
4. B · EQ besar = (100 + 140) ÷ 2 = 120; EQ kecil = (104 + 120) ÷ 2 = 112.
5. C · Rencana semula layak; target telah dilalui, sedangkan syarat fill tidak terpenuhi. Tidak ada transaksi terisi.
6. A · Risiko estimasi 3,40, reward 3,60; 3,60 ÷ 3,40 ≈ 1,06, di bawah 1,5.
7. A · 14 ÷ 2,60 ÷ 100 ≈ 0,05385; bulatkan ke bawah menjadi 0,05 lot dengan estimasi risiko $13.
8. C · Dengan satuan R tetap dari risiko pertama, −1R − 3R = −4R. Ini bukan R yang dihitung ulang per transaksi seperti evaluasi Bab 71; memperbesar eksposur tidak menjamin pemulihan.
9. B · 1.300.000 − 1.200.000 − 100.000 = 0. Belajar melalui replay/demo tetap memungkinkan.
10. A · Ruang ke lantai harian adalah 700; estimasi risiko tambahan sebesar 400 + 500 = 900, sebelum cadangan biaya/slippage.

</details>

## Uji paham

1. Ukuran utama perkembangan saat fase latihan terukur adalah? | Jumlah istilah yang dihafal | Bukti kemampuan, kepatuhan, dan review | Profit tiga hari berturut-turut
2. Seseorang mengejar harga setelah rencana sudah missed. Bagaimana menilai perilakunya? | Tetap entry lama tanpa hitung ulang | Profit yang wajib direbut | FOMO/chasing, periksa syarat baru
3. Belajar terganggu pekerjaan yang memerlukan keselamatan. Keputusan disiplin? | Utamakan keselamatan, pindahkan sesi latihan | Ambil risiko lebih besar agar cepat | Lanjut melihat chart saat bekerja
4. Ukuran drawdown turun 20% dari Rp100.000 ke Rp80.000. Berapa kenaikan yang diperlukan untuk kembali ke Rp100.000? | 10% | 20% | 25%
5. Lulus Academy dan evaluasi demo berarti? | Memiliki bukti pembelajaran; belum menjamin profit atau kesiapan dana nyata | Wajib segera deposit | Jaminan payout funded

<details>
<summary>Pembahasan</summary>

1. B/1 · Catat bukti praktik dan kepatuhan, tidak hanya hafalan atau satu hasil.
2. C/1 · Tidak ada fill pada rencana yang missed; harga baru perlu dinilai dengan aturan baru yang sah.
3. A/1 · Rutinitas mengikuti kondisi yang aman dan realistis.
4. C/1 · Kenaikan Rp20.000 dari Rp80.000 adalah 25%.
5. A/1 · Keputusan dana nyata terpisah dari kelulusan pendidikan; tidak ada jaminan profit.

</details>
