# Bab 77 · Funded account dan prop firm
<!-- akun-funded@1 -->
> Pahami evaluasi, biaya dan batas rugi menurut kontrak; bedakan nominal akun dari dana pribadi atau jaminan keuntungan.

## Kenapa akun terlihat besar tetapi ruang risiko kecil?

Kamu mungkin melihat tawaran akun nominal $50.000. Jangan langsung berpikir bahwa $50.000 sudah menjadi milikmu, atau bahwa kamu bisa membuka risiko sesuai nominal itu tanpa batasan. Dalam banyak program retail **prop firm** atau evaluasi, trader membayar biaya untuk mengikuti aturan simulasi/evaluasi dan mungkin memperoleh akses akun sesuai syarat setelahnya. Struktur akun (simulasi, real, pembayaran berbasis hasil) bergantung pada penyedia dan kontrak. Jangan menganggap semua perusahaan memberi akses uang riil atau semua pihak diatur dengan cara yang sama.

Sebelum mempertimbangkan program seperti itu, periksa dokumen resmi yang berlaku saat itu. Program dapat mengubah aturan biaya, target, batas loss, jenis akun, instrumen yang diizinkan, aturan berita/overnight, syarat konsistensi, dan pencairan. Contoh dokumen aturan publik: [FTMO Trading Objectives](https://ftmo.com/en/trading-objectives/). Baca dari penyedia yang bersangkutan, bukan ringkasan video lama. Jika menyangkut legalitas di yurisdiksimu, periksa otoritas yang relevan dan syarat sebenarnya. Tidak ada jaminan program menyetujui payout, bertahan, atau cocok dengan tradingmu.

## Batas harian dan batas keseluruhan

Misalkan program **fiktif** menawarkan akun nominal $50.000, batas total loss statis $5.000 dan batas harian $2.500. Ini bukan syarat perusahaan tertentu. Dengan asumsi batas statis dihitung dari nominal awal, lantai equity total adalah $45.000.

Jika pada suatu hari equity referensi awal $50.800 dan batas harian dihitung sebagai selisih $2.500 dari referensi hari itu, lantai harian contoh menjadi $48.300. Namun kontrak nyata dapat menghitung dari balance atau equity, memasukkan posisi terbuka, biaya dan profit hari itu, serta reset waktu tertentu. Jangan hanya memakai angka persentase tanpa mengerti acuannya.

Ada pula batas **trailing drawdown**: lantai bisa ikut naik menurut puncak balance/equity tertentu. Contoh fiktif trailing $3.000 terhadap peak equity. Peak $53.000 membuat lantai $50.000. Jika market berbalik ke $49.900, batas sudah dilampaui, meski nominal awal $50.000. Bentuk trailing lain dapat ditahan pada batas tertentu, atau memakai waktu perhitungan khusus. Selalu baca definisi program.

## Hitung risiko dari ruang yang benar-benar tersisa

Jika batas harian masih menyediakan $500, batas total yang tersisa $1.200, dan sudah ada posisi terbuka dengan tambahan risiko estimasi $300, ruang konservatif untuk risiko baru terhadap batas terketat sekitar $200 (asumsi basis kalkulasi tidak menghitung risiko itu dua kali). Order dengan risiko $250 tidak cocok meskipun nominal akun $50.000. Stop order dapat mengalami slippage, jadi jangan menghabiskan ruang hingga persis batas kontrak.

Periksa juga: biaya evaluasi, aturan pengembalian/refund, syarat payout dan pembagian hasil, aktivitas yang dilarang, waktu rollover/reset, dan apakah strategi scalping XAU/USD yang diuji cocok dengan eksekusi serta batas news. Target profit bukan kewajiban memaksa transaksi harian. Jangan memakai kebutuhan penting atau modal warung untuk biaya evaluasi; buktikan proses pada demo terlebih dahulu.

## Praktik · Baca program hipotetis

Program fiktif nominal $20.000, total loss statis $2.000, batas harian contoh $1.000 dari referensi awal hari equity $20.500. Saat ini equity $20.000.

1. Lantai total statis? | $20.000 | $18.000 | $19.000
2. Lantai harian menurut definisi soal? | $20.500 | $19.500 | $19.000
3. Jarak equity $20.000 terhadap lantai harian? | $500 | $1.000 | $2.000
4. Posisi terbuka punya risiko tambahan $350 (belum tercermin), rencana baru risiko $200. Layak terhadap ruang $500? | Tidak, total $550 | Ya | Ya karena nominal $20.000
5. Apakah angka soal ini merupakan aturan resmi semua prop firm? | Ya | Ya untuk akun USD | Tidak

<details>
<summary>Pembahasan kontrak fiktif</summary>

1. B · 20.000−2.000=18.000.
2. B · 20.500−1.000=19.500.
3. A · 20.000−19.500=500.
4. A · 350+200=550 melebihi ruang contoh, belum termasuk slippage tambahan.
5. C · Setiap program punya ketentuan masing-masing.

</details>

## Uji paham

1. Akun nominal funded berarti modal nominal pasti dimiliki trader? | Tidak | Ya | Ya jika lulus tahap awal
2. Aturan kerugian dengan trailing floor bergantung pada? | Nama indikator | Definisi puncak dan perubahannya dalam kontrak | Warna candle
3. Dokumen prop firm berubah, sumber yang paling tepat? | Screenshot lama | Syarat resmi program terbaru | Rumus dari forum
4. Ruang harian lebih kecil dari ruang total. Perencanaan risiko sebaiknya? | Abaikan batas harian | Pakai seluruh nominal akun | Periksa batas paling ketat dan eksposur
5. Payout atau kelulusan dijamin jika mengikuti SOP? | Tidak | Ya | Ya bila WR 80%

<details>
<summary>Pembahasan</summary>

1. A/1 · Nominal akses berbeda dengan kepemilikan dana.
2. B/2 · Selalu pahami formula acuan spesifik.
3. B/1 · Program dapat mengubah ketentuan.
4. C/3 · Batas total dan harian harus dipenuhi bersamaan.
5. A/1 · Hasil dan pemenuhan kontrak tetap tidak pasti.

</details>

