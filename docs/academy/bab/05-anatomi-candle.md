# Bab 05 · Empat harga di dalam satu candle
<!-- anatomi-candle@1 -->
> Baca badan dan sumbu, lalu bedakan informasi yang tersimpan dari urutan yang hilang.

## Dari catatan harga ke gambar

Kita amati harga Bid emas selama lima menit di akun latihan. Kamu mencatat setiap perubahan, sementara saya hanya mendapat satu gambar kecil di akhir. Mari kita periksa berapa banyak informasi yang masih bisa saya baca dari gambar itu.

| Urutan pengamatan | Bid simulasi |
|---|---|
| Pertama | 2.400 |
| Kedua | 2.398 |
| Ketiga | 2.403 |
| Keempat | 2.406 |
| Terakhir | 2.404 |

Harga pertama 2.400. Selama pengamatan, angka paling tinggi 2.406 dan paling rendah 2.398. Angka terakhir 2.404. Empat harga ini cukup untuk menggambar satu batang yang disebut **candlestick**, biasanya disingkat *candle*.

Urutan penyebutan bakunya adalah **O**pen (awal), **H**igh (tertinggi), **L**ow (terendah) dan **C**lose (akhir). Kita singkat **OHLC**. Huruf H disebut lebih dahulu daripada L di dalam nama tersebut. Di catatanmu justru harga terendah terjadi dahulu.

## Kalau warna layar diubah

!chart 2400/2406/2398/2404 2404/2405/2396/2399 2399/2403/2397/2399

Lihat batang A. Kotak tebal yang menghubungkan open dan close disebut **body** atau badan. Dari 2.400 ke 2.404, panjangnya 4 dolar per oz. Karena harga berakhir lebih tinggi daripada saat mulai, kita sebut candle naik atau *bullish*.

Garis tipis yang memanjang keluar dari badan disebut **wick** atau sumbu. Di A, sumbu atas dari 2.404 ke 2.406 panjangnya 2. Sumbu bawah dari 2.400 ke 2.398 juga 2. Seluruh rentang (*range*) dari low ke high adalah 8. Kamu bisa mengecek gambar dengan menjumlahkan 2 + 4 + 2.

Sekarang pindah ke B. Open 2.404 justru di atas close 2.399. Ini candle turun atau *bearish*. Sumbu atas dimulai dari **open**, karena itulah sisi badan yang lebih tinggi. Kalau kamu selalu mengukur dari close, panjang badan ikut terhitung sebagai sumbu.

Pada C, harga awal sama dengan akhir. Badannya nyaris berupa satu garis, sering disebut *doji*. Walaupun selisih awal dan akhir nol, harga sempat berpindah dari satu ujung rentang ke ujung lain. Jadi kecilnya badan tidak otomatis berarti risiko kecil.

Warna bisa diubah oleh pemakai grafik. Jika ragu, buka rincian OHLC. Pastikan high setidaknya setinggi kedua ujung badan dan low tidak lebih tinggi dari keduanya. Jika syarat itu gagal, periksa urutan data sebelum mengartikan grafik.

## Dua perjalanan yang menghasilkan gambar sama

Bandingkan dua catatan ilustratif berikut. Keduanya mulai di 100.

- Rekaman satu bergerak 100 → 97 → 106 → 104.
- Rekaman dua bergerak 100 → 106 → 97 → 104.

Kamu bisa menggambar satu candle yang sama untuk keduanya. Sekarang bayangkan ada dua tanda pada 98 dan 105. Pada cerita pertama, tanda bawah dilewati dahulu. Pada cerita kedua, tanda atas yang lebih dahulu. Jika kedua tanda itu batas keluar transaksi, hasilnya bisa berlawanan.

Saat kamu mengulang chart lama, jangan memilih hasil yang paling enak dilihat. Cari rekaman yang lebih rinci, misalnya potongan waktu lebih kecil atau urutan perubahan harga. Jika data itu juga belum memisahkan dua kejadian, catat **urutan tak diketahui**. Nanti ini penting saat menguji strategi.

Sumbu atas yang panjang memberitahumu bahwa harga pernah lebih tinggi dari kedua ujung badan. Ia belum menjelaskan siapa yang menjual, berapa banyak order yang menunggu, atau apakah batang berikutnya akan turun. Bahkan bentuk batang yang masih berjalan bisa berubah sampai interval berakhir.

## Praktik · Periksa tiga batang

Simulasi Bid. Semua batang di bawah sudah selesai. Ketuk batang pada grafik atau gunakan pilihan yang tersedia. Gunakan satuan dolar per oz untuk panjang.

!chart 100/106/98/104 104/107/99/101 101/103/96/101

1. Pilih candle dengan harga tertinggi seluruh rangkaian. | @high
2. Berapa panjang badan candle B? | #USD
3. Berapa panjang sumbu atas B? | #USD
4. Pilih candle dengan badan nol walaupun harga sempat turun. | @candle
5. Untuk candle A, apakah 98 terjadi lebih dahulu daripada 106? | Tidak, high selalu dulu | Belum dapat diketahui | Ya, karena A naik

<details>
<summary>Ukur kembali dari tepi badan</summary>

1. B · High B di 107 melampaui 106 dan 103. Tinggi badan tidak menentukan puncak.
2. 3 · B dibuka 104 dan ditutup 101. Panjang selalu positif meskipun perubahan harganya negatif.
3. 3 · Tepi badan atas di 104. Selisih 107 − 104 = 3. Jika kamu mendapat 6, badan ikut terhitung.
4. C · Open dan close sama-sama 101, sementara low 96. Hasil akhir datar tidak menghapus perjalanan di dalamnya.
5. B · Candle hanya menyimpan nilai ekstrem. Dua urutan berbeda tetap bisa memberi bentuk A.

</details>

## Uji paham

1. Sebuah catatan berisi O 41, H 46, L 38, C 39. Mana harga terakhir? | 46 | 39 | 38
2. Dengan O 41 dan C 39, tepi badan bawah berada di mana? | 38 | 41 | 39
3. Candle dengan high 108 dan low 97 memiliki rentang berapa? | 11 | 10 | 9
4. Data mana yang perlu diperiksa ulang karena tidak mungkin membentuk satu candle? | O 8, H 9, L 7, C 7 | O 8, H 9, L 7, C 8 | O 8, H 9, L 7, C 10
5. Harga menyentuh target dan stop dalam batang yang sama. Bukti mana paling membantu menentukan urutan? | Bentuk candle satu jam berikut | Riwayat perubahan harga | Warna batang sebelum transaksi

<details>
<summary>Pembahasan OHLC</summary>

1. B/1 · Close adalah harga terakhir. High dan low adalah ekstrem selama interval.
2. C/2 · Ambil yang lebih rendah di antara open dan close. Low 38 berada di ujung sumbu.
3. A/2 · Seluruh rentang mencakup kedua sumbu. Kurangi 108 dengan 97.
4. C/2 · Close 10 tidak dapat melampaui high 9 pada data dari sisi dan waktu yang sama.
5. B/3 · Catatan harga berurutan dapat menunjukkan sentuhan pertama. Periksa juga sisi harga yang dipakai untuk keluar.

</details>

<details>
<summary>Catatan untuk peninjau</summary>
Seluruh grafik ilustratif. Episode 10 ditinjau dengan batas inferensi OHLC. Harga Bid contoh berbeda dari Last pada produk lain.
</details>
