# Bab 53 · Risk–Reward setelah biaya
<!-- rr-bersih@1 -->
> Hitung imbalan bersih dibanding kerugian bersih, pahami hubungan win rate dan expectancy, serta hindari menghitung spread dua kali.

## Angka 1:2 pada chart belum tentu hasil bersih

Bayangkan rencana BUY ilustratif pada harga referensi 2400, stop 2398 dan target 2404. Jarak risiko $2 per ounce, potensi reward $4. Rasio **reward-to-risk** kotor = 4÷2 = 2. Trader sering menulis risk:reward 1:2 atau 2R. Agar tidak rancu, kita akan menyebut “reward 2 kali risiko”.

Namun hasil transaksi nyata atau simulasi realistis memiliki biaya: spread, komisi, slippage, swap jika posisi melewati periode pembebanan. Biaya mengurangi keuntungan kalau target tercapai dan menambah kerugian kalau stop tercapai.

Dalam contoh hipotetis sederhana, gunakan harga referensi yang belum memasukkan biaya eksekusi. Perkirakan total friksi per ounce untuk satu putaran transaksi sebesar 0,35 (misalnya spread 0,25 dan slippage 0,10). Abaikan komisi/swap dalam contoh ini.

- Risiko bersih = 2 + 0,35 = 2,35.
- Reward bersih = 4 − 0,35 = 3,65.
- Reward-to-risk bersih = 3,65 ÷ 2,35 ≈ 1,55R.

!sim rr

Jika rencana berbasis quote eksekusi aktual, BUY dibeli di Ask dan ditutup di Bid; SELL sebaliknya. Selisih harga tersebut sudah mengandung spread. Jangan menambahkan spread penuh sekali lagi jika sudah masuk ke harga masuk dan keluar. Tetap perhitungkan komisi yang belum termasuk, kemungkinan slippage dan biaya lain. Untuk hasil backtest, jelaskan apakah data mid, bid/ask, atau fill aktual.

Secara umum, gunakan biaya skenario rugi dan menang masing-masing:

RR bersih = (reward kotor − estimasi biaya menang) ÷ (risiko kotor + estimasi biaya rugi).

Tidak semua situasi biaya menang dan rugi sama. Pada saat stop/gap, slippage dapat lebih besar daripada saat target normal. Estimasi bukan batas maksimum.

## Hitung sebelum memilih ukuran posisi

Pada model pro.521 tertentu, filter awal meminta net reward-to-risk setidaknya 1,5 pada TP1. Rujukan lain memakai ambang yang berbeda, misalnya 2:1. Ini pilihan strategi yang perlu diuji, bukan ukuran universal.

Jika jarak stop $2 dan biaya $0,35 untuk masing-masing alternatif, risiko bersih $2,35. Agar reward bersih mencapai 1,5R, diperlukan 1,5×2,35 = 3,525. Tambahkan biaya 0,35 untuk menemukan jarak target kotor minimal 3,875. Jika langkah harga 0,01, jarak 3,87 belum lolos; 3,88 mencapai ambang. Jangan memindah TP ke level yang tidak punya dasar demi lolos hitungan; jika ruang target tidak cukup, catat no-trade sesuai aturan.

## Hubungan dengan win rate

Misal 100 transaksi, risiko bersih setiap loss 1R, reward bersih setiap win 2R, tanpa transaksi break-even. Jika 33 menang, 67 rugi: 33×2 −67 = −1R. Bila 34 menang, 66 rugi: 68 −66 = +2R.

Secara ideal win rate titik impas = 1/(1+k), dengan k = reward bersih rata-rata dibagi risiko bersih rata-rata, dengan asumsi semua hasil kalah/menang memiliki nilai tetap dan tidak ada outcome lain. Untuk 2R, sekitar 33,33%. Untuk 1,5R, 40%. Tetapi win rate dan reward nyata bervariasi. Partial close, BE, gap, biaya dan aturan berbeda membuat distribusi hasil berubah. Kita perlu menilai expectancy dari hasil aktual, bukan menduga profit karena RR bagus.

## Praktik · Perhitungkan biaya

Contoh SELL dengan harga referensi 2450, stop 2453, target 2445. Friksi belum tercermin dalam harga, perkiraan 0,40 per ounce baik pada win maupun loss.

1. Risiko kotor? | 5 | 8 | 3
2. Risiko bersih? | 3,40 | 3,00 | 2,60
3. Reward bersih? | 4,60 | 5,40 | 5,00
4. RR bersih sekitar? | 2,00 | 1,35 | 1,67
5. Jika model mensyaratkan 1,5 R net, apakah tiket ini memenuhi? | Ya bila RR kotor menarik | Tidak | Ya

<details>
<summary>Hitungan bersih</summary>

1. C · 2453−2450=3.
2. A · 3+0,40=3,40.
3. A · 2450−2445−0,40=4,60.
4. B · 4,60÷3,40≈1,35.
5. B · 1,35 < 1,5 menurut model tersebut.

</details>

## Uji paham

1. Jika reward kotor 4, biaya skenario menang 0,40, reward bersih? | 3,60 | 4,40 | 4
2. Risiko kotor 2 dan friksi rugi 0,40. Risiko bersih? | 2 | 1,60 | 2,40
3. Harga masuk dan keluar sudah mencakup spread aktual. Perlukah menambahkan spread yang sama lagi? | Ya pada semua akun | Tidak | Ya
4. Dengan win +2R, loss −1R, tanpa BE, win rate impas ideal? | 66% | Sekitar 33,33% | 50%
5. Apakah RR 2:1 menjamin strategi untung? | Tidak | Ya | Ya jika transaksi banyak

<details>
<summary>Pembahasan</summary>

1. A/1 · Biaya mengurangi keuntungan.
2. C/1 · Biaya meningkatkan besar rugi.
3. B/1 · Hindari duplikasi komponen yang sudah tercermin.
4. B/3 · 1÷(1+2)=1/3.
5. A/3 · Perlu win rate, hasil aktual, biaya dan risiko.

</details>

