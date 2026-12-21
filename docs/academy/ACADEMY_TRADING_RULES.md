# Aturan rujukan untuk penulis Academy

[Kerangka](ACADEMY_CURRICULUM.md) · [Pedoman](ACADEMY_WRITING_GUIDE.md) · [Progres](ACADEMY_PROGRESS.md)

**Acuan pembanding latihan pada pro.514.** Gunakan kondisi saat cursor Replay berhenti. [Mesin eksekusi](../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js) menunggu retracement 50% body dengan batas tiga candle M5 dan syarat RR net ke TP1 minimal 1,5. Tampilkan konteks ini ketika contoh lama di Bab 44–45 membahas kandidat lain. Pembahasan kuis tetap mengikuti soal asli.

Patokan historis naskah ialah perilaku Mapping pada [pro.499](https://github.com/suhaimitoamy/Amy-fx-pro/tree/dd54ba7d56557ba837482032f0a6dc9cfca1f82e/app/src/main/assets/apps/mapping/js/ict-workspace). Angka dan ambang di sini merupakan parameter model untuk simulasi. Jangan mengajarkannya sebagai hukum pasar, jaminan hasil, atau ketentuan universal broker.

## Sebelum menilai jawaban

- Bekukan waktu simulasi dan input sebelum menilai. Pisahkan candle tertutup, harga terkini dan fakta yang baru diketahui belakangan. Tampilkan waktu dalam WITA.
- H4 disusun dari empat slot H1 yang lengkap. Dalam penilaian struktur, gunakan candle yang telah tutup. Jangan menampilkan swing terkonfirmasi sebelum bukti di sisi kanan tersedia.
- Bedakan kesiapan market dari kesiapan data. Saat sesi tutup atau rollover, data tidak lengkap, kalender belum terverifikasi, risiko berita terkunci atau batas harian melarang entry, jelaskan penyebabnya. Di replay, status REPLAY tidak membuktikan bahwa kalender historis aman.
- Pada soal mengenali bentuk, terima semua contoh yang memenuhi definisi. Pada soal memilih prioritas, gunakan aturan pemeringkatan dan waktu yang dinyatakan dalam soal.

## Bab 07–23 · Struktur dan tujuan

**Minor.** Swing High membutuhkan high tengah yang lebih tinggi secara ketat daripada dua tetangganya. Swing Low memakai perbandingan sebaliknya. Ketiga candle harus berurutan. Dua nilai yang sama tidak memenuhi syarat tersebut.

**Mayor.** Bandingkan tiga swing minor sejenis dengan aturan yang sama. Pisahkan waktu lokasi titik ekstrem dari waktu konfirmasinya. Swing minor di kanan juga harus terkonfirmasi.

**Bias.** H4 dan H1 memakai struktur mayor. Jika keduanya bullish, prioritaskan BUY. Jika keduanya bearish, prioritaskan SELL. Ketika dua arah sama-sama netral dan masing-masing memiliki pasangan batas mayor, aplikasi dapat mengenali range. Konflik atau bukti yang belum cukup berarti observasi. Pullback M15 tidak otomatis membalik bias utama.

**Liquidity.** Tunjukkan BSL di atas high, SSL di bawah low, equal highs/lows, PDH/PDL serta batas Asia sesuai data yang tersedia. Bedakan lokasi IRL di dalam range dan batas ERL. Keluarkan level terambil sebelum memilih sasaran. DOL adalah kandidat tujuan bersyarat. Hindari menyatakan jumlah order atau niat institusi dari OHLC.

## Bab 24–37 · Range dan zona

Dealing range memakai high dan low mayor terakhir M15 yang telah diketahui. EQ adalah titik tengahnya. Periksa close terakhir terhadap batas. BUY mencari zona yang seluruhnya di sisi discount, SELL di sisi premium. Zona boleh menyentuh EQ, tetapi tidak melintasinya.

OTE M15 diukur dari swing asal break searah ke ujung impuls yang sudah terlihat sejak break. Gunakan retracement 61,8–78,6%. Close yang mencapai atau melewati titik asal melawan arah impuls membatalkan pengukuran. Bedakan rentang impuls dari batas mayor.

- **FVG.** Tiga candle M15 berurutan. Untuk BUY, candle tengah naik dan low ketiga di atas high pertama. Untuk SELL, candle tengah turun dan high ketiga di bawah low pertama.
- **OB.** Cari candle berlawanan terakhir di sekitar awal impuls sebelum break. Gunakan low sampai high candle tersebut. Close break harus melewati batas OB yang searah. Wick yang hanya menyentuh batas tidak cukup.
- **Kelayakan.** Periksa waktu pembentukan, batas range dan riwayat setelah zona terbentuk. Kunjungan pertama masih dapat diperiksa. Pengisian penuh atau kunjungan M15 kedua setelah keluar menyingkirkan kandidat.
- **Urutan.** Dahulukan irisan OB dan FVG yang juga mengenai OTE, kemudian OB atau FVG yang mengenai OTE, lalu irisan OB dan FVG, terakhir zona tunggal. Untuk peringkat sama gunakan jarak terdekat, kemudian pembentukan terbaru.
- **Arah.** Dalam tren, zona lawan menjadi area reaksi. Dalam range kedua sisi dapat dipantau sesuai lokasi. Saat netral, tampilkan pengamatan tanpa instruksi entry. Breaker, iFVG dan CISD tetap di pendalaman.

## Bab 38–46 · Konfirmasi dan keputusan

1. Gunakan sentuhan yang terjadi setelah range dan POI sama-sama diketahui. Bukti sentuhan harus ada sebelum candle konfirmasi. Bila sentuhan pertama dan break hanya terlihat dalam satu candle M5, urutannya belum terbukti.
2. Untuk BUY, cari lower high minor relevan yang menghasilkan lower low. Tunggu close M5 melewati high tersebut. Untuk SELL gunakan higher low yang menghasilkan higher high lalu close di bawahnya. Sweep memberi konteks tambahan.
3. Pada candle break, periksa body searah minimal 0,7 kali ATR14 M5 sebelumnya, body minimal 60% dari rentang candle, dan sisa wick menuju ujung arah maksimal 25%. Ketiganya harus terpenuhi. Body lebih dari 1,2 kali ATR tergolong besar.
4. Untuk direct entry, pastikan dorongan tidak tergolong besar, harga masih dekat dengan acuan, serta RR net ke TP1 minimal 1,5. Mesin membatasi jarak hingga setengah dari nilai terkecil antara ATR dan jarak entry acuan ke SL.
5. Ketika perlu retracement, periksa titik tengah FVG M5 yang sudah diketahui, 50% body displacement dan retest level MSS sesuai ketersediaannya. Saring kandidat berdasarkan arah, SL dan RR net. FVG yang baru diketahui sesudah candle berikutnya tutup tidak dapat dianggap terisi pada candle yang membentuknya.
6. Bedakan MSS terkonfirmasi dari entry siap. Ketiadaan target atau harga yang layak berarti tidak ada entry. TP1 yang tercapai sebelum entry membuat peluang terlewat. Perubahan bias, batas range dan pelanggaran invalidasi dapat membatalkan rencana.

## Bab 47–55 · Risiko dan posisi

**SL.** Tempatkan di luar ekstrem asal gerakan atau sapuan yang relevan. Buffer memakai 0,3 kali ATR dengan batas 0,40–1,50 USD per troy ounce. BUY mengurangi buffer dari low. SELL menambahkannya pada high.

**Target.** Gunakan liquidity valid terdekat searah sebagai TP1. Jangan melewatinya hanya untuk memperbesar RR. TP2 bersifat opsional, berupa level utama berikutnya yang memenuhi syarat.

**Biaya.** Estimasi bawaan Mapping per troy ounce terdiri atas spread 0,25 USD, slippage 0,10 USD dan komisi nol, semuanya bisa diubah. Gunakan biaya kasus jika tersedia. Catat bila mode replay memakai pengaturan berbeda. Jangan menghitung biaya yang sudah tercakup dalam harga transaksi dua kali.

Setelah memastikan SL dan target berada pada sisi yang benar, hitung RR net dengan membagi jarak ke TP1 setelah dikurangi biaya dengan jarak ke SL setelah ditambah biaya.

| Simulasi BUY | Nilai |
|---|---:|
| Harga acuan entry | 2.400,00 |
| SL | 2.398,00 |
| TP1 | 2.404,00 |
| Biaya total | 0,35 |
| Risiko net | 2,35 |
| Potensi hasil net | 3,65 |
| RR net | 3,65 ÷ 2,35 ≈ 1,55 |

Ubah hanya TP1 menjadi 2.403,80. Hasilnya 3,45 ÷ 2,35 ≈ 1,47. Kasus kedua gagal ambang RR. Kasus pertama hanya lolos pemeriksaan RR, syarat lainnya tetap perlu diperiksa.

**Pengelolaan.** Jika TP1 satu-satunya target, tutup 100% dalam simulasi. Jika ada TP2, model menutup 50% di TP1 dan menggeser SL sisa ke entry ditambah biaya untuk BUY atau dikurangi biaya untuk SELL. BE ini perkiraan model. Pada transaksi riil, harga eksekusi dapat berbeda.

Setelah TP1, trailing BUY menunggu HL baru yang terkonfirmasi dan close BOS di atas high perantara. Letakkan SL di bawah HL dengan buffer. SELL mencerminkan urutan itu dengan LH dan BOS turun. Jangan pernah melonggarkan SL. Perubahan di broker tetap dilakukan pengguna.

## Bab 56–70 · Penilaian akhir

Pisahkan kepatuhan proses, hasil simulasi dan hasil transaksi riil. Simpan bukti saat keputusan dibuat. Jika satu candle menyentuh dua batas yang urutannya tidak diketahui, jelaskan asumsi simulasi yang mendahulukan SL. Jangan menyimpulkan urutan tick dari OHLC.

### Lokasi pemeriksaan saat versi berubah

- [Struktur, OTE, zona dan liquidity](../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js)
- [Bias, status dan kelayakan](../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js)
- [MSS, displacement, biaya dan trailing](../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js)
- [Panduan posisi dan biaya pengguna](../../app/src/main/assets/apps/mapping/js/ict-workspace/map-screen.js)
- [Simulasi historis](../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-audit.js)
- [Kasus uji Mapping](../../tests/liquidity-map.test.mjs)

Jika perilaku aplikasi berubah, catat versi dan bab yang terdampak. Ajukan koreksi pada naskah yang sudah disetujui sebelum menggantinya.
