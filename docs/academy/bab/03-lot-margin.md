# Bab 03 · Lot, leverage, margin, balance dan equity
<!-- lot-margin@1 -->
> Hitung apa yang berubah pada akun ketika ukuran transaksi, jaminan atau harga bergerak.

## Tiga ukuran untuk emas yang sama

Bayangkan kita sedang menimbang emas. Kamu menaruh satu troy ounce di timbangan. Saya menaruh sepuluh. Teman kita menaruh seratus. Kalau harga emas naik satu dolar untuk setiap ounce, angka di layar harga berubah sama bagi kita bertiga. Nilai emas yang masing-masing kita pegang berubah berapa?

Punya kamu bertambah satu dolar. Punya saya bertambah sepuluh. Punya teman kita bertambah seratus. Kalau harga turun satu dolar, urutannya sama, hanya tandanya yang berubah.

Di layar kontrak emas, kamu tidak membawa timbangan. Kamu memilih **lot**, satuan ukuran transaksi. Untuk bab ini kita memakai contoh broker yang menetapkan **1 lot XAU/USD setara 100 troy ounce**. Singkatannya oz. Artinya 0,01 lot, seperseratus dari kontrak itu, mewakili satu oz.

Misalkan harga emas $2.400 per oz. Coba baca tabel ini perlahan dari kiri ke kanan.

| Lot | Emas | Nilai transaksi | Perubahan untuk $1 |
|---|---|---|---|
| 0,01 | 1 oz | $2.400 | $1 |
| 0,10 | 10 oz | $24.000 | $10 |
| 1,00 | 100 oz | $240.000 | $100 |

Kolom terakhir adalah besar perubahan laba atau rugi, sering ditulis **P/L** dari *profit and loss*. Pada BUY, kenaikan membawa hasil positif. Pada SELL, kenaikan yang sama membawa hasil negatif. Kita mengabaikan biaya dan spread dulu. Harga masuk dan keluar pada latihan dianggap sudah bisa dipakai bertransaksi.

## Mengapa uang $100 bisa membuka kontrak senilai $2.400?

Kita pilih baris pertama. Kamu memegang kontrak senilai $2.400, tetapi broker dalam simulasi ini tidak meminta kamu menyetor seluruh nilai transaksi. Broker menahan sebagian dana akun sebagai **jaminan**, yang disebut **margin**. Bagian itu mengurangi ruang untuk membuka transaksi lain.

Pada **leverage 1:100**, setiap $1 jaminan dapat menopang $100 nilai kontrak dalam model sederhana ini. Bagi $2.400 menjadi seratus bagian. Satu bagiannya **$24**. Itulah margin yang dibutuhkan.

Geser leverage ke 1:500. Yang diminta kini seperlima ratus dari nilai yang sama, yaitu **$4,80**. Lihat kembali jumlah emasnya. Masih satu oz.

!sim leverage

Kalau harga turun $1 terhadap BUY, berapa yang hilang? Tetap $1 pada kedua pengaturan. Yang mengecil tadi adalah jaminan. Bahayanya, sisa dana yang tampak lebih besar bisa menggoda kamu memperbesar lot. Bila kamu beralih ke 0,10 lot, penurunan $1 sudah merugikan $10. Penyebabnya dapat kamu tunjuk di kolom kedua tabel.

**Margin bukan biaya transaksi.** Ketika posisi ditutup dan tak ada kewajiban margin lain, jaminan dibebaskan. Rugi yang sudah terjadi tetap ditanggung. Margin $4,80 juga tidak membatasi rugimu hanya sampai $4,80.

## Ikuti empat angka di akun

Sekarang kita pakai akun demo USD dengan setoran awal $100, tanpa kredit, komisi, swap atau posisi lain. Kita tetap di 0,01 lot dengan leverage 1:100. Untuk latihan ini margin selama posisi terbuka dianggap tetap $24.

**Balance** adalah saldo dari transaksi yang sudah dibukukan. Setoran menambahnya, penarikan menguranginya. Hasil transaksi yang sudah ditutup, biaya yang dibukukan dan penyesuaian akun juga bisa mengubah saldo. Untung atau rugi yang masih berjalan belum masuk ke saldo tersebut.

**Equity** menunjukkan nilai akun dengan hasil posisi yang masih terbuka ikut diperhitungkan. Selisih yang belum tetap itu disebut *floating P/L*. Bagian equity yang masih bebas setelah jaminan disebut **free margin**.

| Keadaan | Balance | Equity | Margin | Bebas |
|---|---|---|---|---|
| Sebelum BUY | $100 | $100 | $0 | $100 |
| Baru dibuka | $100 | $100 | $24 | $76 |
| Rugi berjalan $5 | $100 | $95 | $24 | $71 |
| Ditutup rugi $5 | $95 | $95 | $0 | $95 |

Perhatikan dua baris terakhir. Menutup transaksi membuat dana bebas naik dari $71 ke $95 karena $24 jaminan dilepas. Akun tidak mendapat laba $24. Equity tetap $95. Pada skenario tanpa mutasi lain ini, **saldo baru berubah saat transaksi ditutup**.

Seandainya kamu kemudian menarik $20, saldo turun lagi menjadi $75 walaupun tidak ada transaksi pasar baru. Itulah mengapa angka balance saja belum menjelaskan kinerja trading.

## Sekarang susun hitungannya

Gunakan rumus ini setelah kamu tahu apa yang sedang dihitung. Untuk contoh emas dengan kontrak 100 oz per lot dan akun USD tadi berlaku hubungan berikut.

- Jumlah oz = lot × ukuran kontrak.
- Nilai transaksi = jumlah oz × harga per oz.
- Margin contoh = nilai transaksi ÷ angka leverage, misalnya 100.
- P/L BUY = (harga keluar − harga masuk) × jumlah oz. Untuk SELL, balik urutan kedua harga.
- Equity sederhana = balance + P/L berjalan dengan tandanya.
- Free margin = equity − margin yang dipakai.

Ada pula **margin level**, perbandingan equity terhadap margin yang dipakai, dikali 100%. Saat equity $95 dan margin $24, nilainya sekitar 396%. Jika tidak ada margin terpakai, pembagian itu tidak berlaku. Angka ini membantu broker memantau kecukupan jaminan. Ambang peringatan (*margin call*) dan penutupan paksa (*stop out*) bergantung pada akun. Jangan menunggu peringatan sebagai cara membatasi risiko.

Sebelum memakai rumus di luar simulasi, periksa ukuran kontrak, mode kalkulasi, mata uang akun, batas leverage khusus logam, aturan bertingkat dan biaya. Ada broker yang menghitung ulang margin saat harga berubah. Karena itu kita sengaja menyatakan asumsi margin tetap di atas.

## Praktik · BUY demo turun tiga dolar

Akun USD berisi $100. Kamu BUY 0,01 lot pada $2.400. Harga untuk menutup sekarang $2.397, tetapi posisi masih terbuka. Satu lot mewakili 100 oz, leverage 1:100, margin tetap berdasarkan harga awal. Abaikan semua biaya dan transaksi lain. Masukkan besarnya kerugian sebagai angka positif.

1. Berapa besar rugi berjalan? | #USD
2. Berapa balance saat ini? | #USD
3. Berapa equity saat ini? | #USD
4. Berapa free margin yang tersisa? | #USD
5. Kalau sejak awal memakai 1:500 dengan lot tetap, bagaimana besar rugi berjalan? | Menjadi $15 | Menjadi $0,60 | Tetap $3

<details>
<summary>Bandingkan dengan catatan akun</summary>

1. 3 · 0,01 × 100 menghasilkan satu oz. Penurunan 2.400 ke 2.397 merugikan BUY sebesar $3. Jika menulis $300, kamu memakai satu lot penuh.
2. 100 · Posisi masih berjalan dan tidak ada mutasi lain. Angka $97 akan menjadi saldo bila posisi ditutup pada harga itu.
3. 97 · Kurangi $100 dengan rugi sementara $3. Jaminan masih milik akun sehingga tidak dipotong dari equity.
4. 73 · Dari equity $97, sisihkan jaminan $24. Angka $76 adalah keadaan sebelum harga turun.
5. C · Pada 1:500 jaminannya $4,80 dan dana bebas $92,20. Kontrak tetap satu oz sehingga perubahan harga tetap merugikan $3.

</details>

## Uji paham

1. Dengan 100 oz per lot, BUY 0,10 lot naik $2 per oz tanpa biaya. Berapa perubahan hasil? | +$20 | +$2 | +$200
2. Kontrak satu oz bernilai $2.400. Berapa margin pada 1:200 dengan aturan proporsional? | $24 | $48 | $12
3. Posisi terakhir ditutup impas tanpa biaya. Apa yang terjadi pada margin posisinya? | Dicatat sebagai laba | Dibebaskan | Dipotong dari saldo
4. Saldo mula-mula $90. Ada setoran $20, penarikan $10, rugi tertutup $4 dan laba berjalan $6. Berapa balance? | $96 | $100 | $102
5. Dua akun membeli satu oz pada harga sama. Satu memakai 1:100 dan satu 1:500. Keduanya masih terbuka. Apa yang berbeda dalam model ini? | Jumlah oz per posisi | Jaminan terpakai | P/L per dolar gerak

<details>
<summary>Telusuri satuan dan waktu pembukuan</summary>

1. A/1 · Sepuluh oz masing-masing mengalami kenaikan $2. Angka $200 memerlukan seratus oz.
2. C/2 · Bagilah $2.400 dengan 200. Jaminan $24 berlaku pada pembagi 100.
3. B/3 · Setelah kewajiban posisi selesai, jaminan kembali tersedia. Tidak ada perubahan saldo dari penutupan impas ini.
4. A/3 · 90 + 20 − 10 − 4 = 96. Tambahan $6 masih berada di equity, yang kini $102.
5. B/2 · Angka leverage mengubah pembagi untuk margin. Besar posisi dan pergerakan harga yang sama memberi P/L kotor yang sama.

</details>

Sekarang kamu bisa membaca ukuran dananya. Berikutnya kita periksa mengapa memilih harga yang benar pun belum cukup jika jenis pesanannya keliru.

<details>
<summary>Catatan untuk peninjau</summary>
Sesuai skenario Bab 03 yang diminta. Lihat model Contracts Leverage dan Trade Android MT5 pada AUDIT.md. Leverage ilustratif terpisah dari penyedia contoh ukuran kontrak.
</details>
