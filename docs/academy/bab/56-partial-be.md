# Bab 56 · Partial close dan break-even setelah biaya
<!-- partial-be@1 -->
> Hitung hasil dari beberapa bagian posisi, perbedaan harga entry dan titik impas bersih, serta perlakukan semuanya sebagai satu transaksi.

## Mengapa menutup separuh mengubah hasil akhir?

Bayangkan posisi demo BUY 0,10 lot emas. Dengan kontrak ilustratif 100 oz per lot, volume itu 10 ounce. Kamu telah merencanakan TP1 dan TP2. Ketika TP1 tercapai, kamu menutup lima ounce, yang biasa disebut **partial close**, dan menyisakan lima ounce sebagai *runner*.

Model pengelolaan harus ditetapkan sebelum membuka posisi. Sebagian trader menutup seluruhnya di target tunggal; yang lain membagi 25%, 50%, atau sesuai aturan yang diuji. Dalam konvensi model Amy FX Pro tertentu, jika TP1 dan TP2 tersedia, posisi simulasi ditutup 50% pada TP1 dan sisanya dikelola menuju target berikutnya. Jika hanya TP1, tutup seluruh volume. Ini aturan model, bukan kewajiban semua trader.

Gunakan broker yang mendukung partial close sesuai minimum dan step volume. Bila volume awal 0,01 lot dan step 0,01, membaginya menjadi dua bagian 0,005 mungkin tidak diizinkan. Sepakati cara membulatkan atau menolak partial seperti itu sebelumnya.

Mari hitung contoh. BUY di 2400, TP1 2404, 10 oz, estimasi friksi putaran transaksi 0,35 per oz belum tercermin di harga.

| Bagian | Volume | Harga keluar | Hasil bersih |
|---|---:|---:|---:|
| Partial pertama | 5 oz | 2404 | 5×(4−0,35) = +18,25 |
| Runner | 5 oz | Belum ditutup | Floating, belum direalisasi |

Jika harga mengarah balik, hasil bagian pertama sudah dicatat. Tetapi runner masih dapat merugi jika stop dan kondisi eksekusi mengizinkannya. Partial close tidak selalu menjamin posisi gabungan profit: hitung risiko sisa dan seluruh biaya.

## Break-even bukan selalu sama dengan harga entry

**Break-even (BE)** ialah kondisi hasil bersih yang diperkirakan impas. Jika sisa BUY keluar di harga 2400 dan biaya 0,35 per ounce belum tercermin pada harga referensi, hasil kotor nol tetapi hasil bersih 5×(0−0,35) = −1,75. Untuk SELL, logikanya sama.

!sim breakeven

Dalam model harga yang belum memasukkan biaya:

- BE BUY = entry + biaya per unit, yaitu 2400,35.
- BE SELL = entry − biaya per unit, yaitu 2399,65.

Jika kutipan masuk/keluar sudah mencakup spread, perhitungkan hanya friksi yang belum tercakup; jangan menghitung ganda. Estimasikan biaya per unit yang tepat dan periksa aturan pemicu stop Bid/Ask. Apabila slippage/gap terjadi, hasil aktual dapat berbeda; order di BE yang diperkirakan tidak menjamin sisa posisi keluar tepat impas.

Untuk BUY dengan 5 oz sisa, jika keluar di 2400,35, hasil bersih runner estimasi nol. Hasil seluruh transaksi +18,25. Jika runner keluar di 2400, hasil total +16,50. Risiko awal misalnya $23,50: hasil pertama sekitar 0,78R; hasil kedua sekitar 0,70R. Jurnal harus menggunakan risiko awal, bukan risiko yang masih tersisa setelah partial.

Pemindahan BE dilakukan sesuai bukti dan aturan yang disepakati. Model pro.521 yang dibahas baru mempertimbangkannya setelah TP1 tercapai dan runner tersedia. Jangan setiap kali harga naik satu tick langsung geser ke BE hanya karena takut rugi. Itu mengubah pola manajemen yang diuji.

## Praktik · Satu transaksi, dua baris keluar

BUY 10 oz, entry 100, TP1 104, friksi contoh 0,40 per oz. Lima oz ditutup pada TP1; lima oz tersisa ditutup di BE bersih estimasi.

1. P/L bersih partial pertama? | $20 | $18 | $22
2. BE sisa BUY? | 100,40 | 100,00 | 99,60
3. Jika keluar tepat 100, sisa runner hasil berapa? | +$2 | $0 | −$2
4. Jika runner keluar tepat BE estimasi, total transaksi? | $18 | $0 | $16
5. Apakah jurnal menganggap kedua baris keluar sebagai dua transaksi menang terpisah? | Ya | Tidak, satu identitas posisi | Ya bila berbeda menit

<details>
<summary>Hitung berdasarkan volume setiap bagian</summary>

1. B · 5×(4−0,40)=18.
2. A · 100+0,40=100,40.
3. C · 5×(0−0,40)=−2.
4. A · 18+0=18.
5. B · Partial dan runner adalah dua fill dari satu ide/transaksi yang sama.

</details>

## Uji paham

1. Partial close berarti? | Membuka posisi baru | Memindah semua stop | Menutup sebagian volume
2. SELL 100, biaya belum tercakup 0,30 per unit. BE estimasi? | 99,70 | 100 | 100,30
3. Apakah BE order menjamin fill persis? | Ya jika profit | Tidak | Ya
4. Total transaksi dicatat sebagai? | Hanya runner saja | Dua kemenangan otomatis | Gabungan hasil seluruh bagian setelah biaya
5. Model hanya punya TP1, aturan tutup penuh. Apa hasilnya saat target berhasil terisi? | Wajib buka order baru | Posisi ditutup sesuai seluruh volume | Sisakan otomatis setengah

<details>
<summary>Pembahasan</summary>

1. C/1 · Sebagian posisi direalisasikan.
2. A/2 · SELL butuh pergerakan menguntungkan ke bawah sebesar biaya.
3. B/2 · Kondisi eksekusi dapat mengubah hasil.
4. C/2 · Statistik tidak boleh menggandakan trade.
5. B/1 · Rencana dibuat sebelum transaksi.

</details>

