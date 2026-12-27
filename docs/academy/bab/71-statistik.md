# Bab 71 · Win rate, expectancy dan drawdown
<!-- statistik@1 -->
> Hitung performa dari hasil bersih, periksa penyebut, dan pahami risiko urutan kerugian serta batas makna suatu sampel.

## Lebih sering menang, apakah pasti lebih untung?

Bayangkan trader A melakukan 10 trade. Delapan win masing-masing +0,5R, dua loss masing-masing −3R. Total 4R−6R=−2R. Win rate-nya 80%, tetapi hasil keseluruhan rugi. Trader B menang 4 dari 10, masing-masing +2R; enam loss −1R. Total 8R−6R=+2R. B punya win rate 40% dan hasil positif pada contoh itu.

Tidak cukup membandingkan win rate. Kita ingin tahu besar hasil rata-rata setelah biaya dan seberapa jauh akun turun dari puncak sebelumnya. Gunakan R berdasarkan risiko awal masing-masing transaksi, atau satuan uang bila risiko sama.

## Tiga ukuran dan penyebut

**Win rate:** jumlah transaksi dengan hasil bersih positif dibagi jumlah transaksi selesai, dikali 100%. Tetapkan bagaimana BE dihitung dan sebutkan penyebutnya. Dalam contoh Academy ini, BE tetap termasuk transaksi selesai, tetapi bukan win atau loss. Jika ada 5 win, 3 loss, 2 BE dari 10 transaksi selesai, WR 50%, loss rate 30%, BE rate 20%. Jangan mengecualikan BE diam-diam demi menaikkan angka.

**Expectancy (harapan rata-rata sampel):** jumlah hasil bersih R dibagi jumlah transaksi selesai. Untuk contoh B: 2R÷10=+0,2R per transaksi. Artinya rata-rata sampel tersebut, bukan janji setiap trade memberi +0,2R. Rumus alternatif bila kategori win/loss/BE terpisah: probabilitas win × rata-rata win − probabilitas loss × rata-rata besar loss + kontribusi hasil BE (nol jika BE tepat nol). Jangan memakai WR yang mengabaikan BE dengan rata-rata yang memasukkan semua transaksi.

**Drawdown:** penurunan dari puncak equity sebelumnya ke nilai yang lebih rendah. Bisa diukur uang, R atau persentase. Untuk saldo awal $100, naik ke $110, turun ke $94, drawdown $16 pada saat itu, atau $16÷$110≈14,55%. Persentase bukan dibagi saldo awal apabila kita menggunakan peak-to-trough dari puncak 110. Drawdown equity berjalan dapat berbeda dari drawdown berdasarkan trade yang sudah ditutup; nyatakan yang dihitung.

!sim equity

## Urutan hasil juga penting

Dua sistem dengan R total sama dapat menimbulkan drawdown berbeda. Buat ekuitas kumulatif dengan saldo awal 0R (ukuran P/L kumulatif, bukan persentase equity):

| Urutan A | Kumulatif | Urutan B | Kumulatif |
|---|---:|---|---:|
| +2 | 2 | −1 | −1 |
| −1 | 1 | −1 | −2 |
| +2 | 3 | +2 | 0 |
| −1 | 2 | +2 | 2 |

Keduanya total +2R. Drawdown maksimum A pada urutan ini = 1R (puncak 2 ke 1 atau 3 ke 2). B = 2R dari puncak awal 0R ke −2R. Ketahanan mental dan batas risiko menjadi penting. Jangan menghitung R kumulatif sebagai persen tanpa mengetahui basis equity dan cara scaling.

Jika loss lebih besar akibat slippage atau pengubahan stop, catat hasil aktualnya. Jika data biaya tidak lengkap, statistik belum mencerminkan performa net riil. Ukuran sampel juga penting; 10 transaksi positif tidak membuktikan hasil stabil. Kondisi market dan biaya berubah, dan hasil historis bukan prediksi kepastian.

## Praktik · Hitung lima hasil bersih

Data ilustratif: +2R, −1R, +1R, 0R, −1R. Puncak awal 0R.

1. Jumlah win? | 2 | 3 | 1
2. Win rate dengan semua transaksi selesai? | 50% | 40% | 60%
3. Total hasil? | 0R | −1R | +1R
4. Expectancy sampel? | +0,2R | 0,5R | +1R
5. Drawdown maksimum dari urutan kumulatif? | 0R | 2R | 1R

<details>
<summary>Hitung seluruh hasil, termasuk BE</summary>

1. A · +2 dan +1.
2. B · 2÷5=40%, BE tetap penyebut.
3. C · 2−1+1+0−1=1.
4. A · +1÷5=+0,2R.
5. C · Kumulatif 2, 1, 2, 2, 1; dari puncak 2 ke 1 turun 1R.

</details>

## Uji paham

1. Win rate 80% otomatis untung? | Ya jika gold | Ya | Tidak
2. 5 win +2R, 5 loss −1R. Expectancy? | +5R/trade | +0,5R/trade | −0,5R
3. Peak equity $200, turun $180. Drawdown persen? | 10% | 11,11% | 20%
4. Jika mengabaikan semua BE tanpa menyebut penyebut, risiko pelaporan? | Persentase sulit dibandingkan | Profit meningkat | Data lebih akurat pasti
5. Apakah sampel 10 trade memberi jaminan hasil masa depan? | Ya jika expectancy positif | Tidak | Ya

<details>
<summary>Pembahasan</summary>

1. C/1 · Ukuran win/loss menentukan jumlah hasil.
2. B/2 · (10−5)÷10=0,5R.
3. A/2 · (200−180)÷200=10%.
4. A/2 · Penyebut harus konsisten.
5. B/3 · Hasil historis tidak menjamin performa berikutnya.

</details>

