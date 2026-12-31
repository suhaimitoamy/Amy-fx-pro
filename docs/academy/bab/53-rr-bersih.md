# Bab 53 · Risk–Reward Bersih
<!-- rr-bersih@3 -->
<!-- materi-saja -->
> Membandingkan jarak keuntungan dan risiko setelah estimasi biaya.

Risk–Reward sering ditulis 1:2, artinya peluang reward dua kali risiko awal. Dalam bab ini kita memakai istilah **reward-to-risk**, yaitu reward dibagi risiko, agar angka pembilang dan penyebut tidak tertukar.

## 53.1 Jarak kotor pada chart

!illustration l7-rr-price

Pada simulasi BUY, entry acuan 2400, SL 2398, TP 2404. Jarak risiko 2 per oz dan reward 4 per oz. Rasio kotor 4 ÷ 2 = 2,00. Warna merah dan hijau hanya menunjukkan jarak yang direncanakan, bukan hasil yang sudah diperoleh.

## 53.2 Biaya mengubah hasil

!illustration l7-rr-net

Andaikan angka acuan belum memasukkan spread, slippage dan komisi, dan jumlah estimasi friksi untuk satu putaran transaksi adalah 0,35 per oz. Biaya menang dan rugi sama hanya pada contoh ini.

Risiko bersih = 2 + 0,35 = 2,35. Reward bersih = 4 − 0,35 = 3,65. Rasio bersih 3,65 ÷ 2,35 sekitar 1,55. Angka 0,35 bukan biaya universal dan bukan batas maksimum.

Jika memakai fill Ask untuk entry BUY dan Bid untuk exit, selisihnya sudah mencerminkan spread. Jangan menambahkan spread lagi. Tambahkan hanya komisi, swap, dan biaya atau asumsi slippage yang belum tercermin. Jika rencana memakai harga referensi yang belum mewakili fill, estimasikan semua friksi sekali saja.

## 53.3 Rasio tidak menentukan keberhasilan

Bila sebuah model latihan mensyaratkan minimum reward-to-risk bersih 1,5, angka 1,55 pada simulasi tadi lolos aturan hitungan. Tetapi belum membuktikan peluang menang. Frekuensi kemenangan, perubahan harga, serta pelaksanaan nyata perlu diuji.

**Expectancy** adalah rata-rata hasil per transaksi dalam banyak sampel. Sebagai ilustrasi: win rate 40%, rata-rata menang bersih 1,55R dan rata-rata rugi 1R. Expectancy = 0,40 × 1,55 − 0,60 × 1 = +0,02R per transaksi pada data asumsi. Win rate atau rasio dari sampel terbatas tidak menjamin hasil berikutnya.

Periksa target berdasarkan peta terlebih dahulu. Bila ruang reward tidak memadai, catat tidak memenuhi aturan, jangan mempersempit SL atau mengarang target hanya demi rasio.
