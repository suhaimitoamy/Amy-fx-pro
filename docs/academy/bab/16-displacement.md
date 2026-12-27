# Bab 16 · Displacement dan kekuatan impuls
<!-- displacement@1 -->
> Nilai kekuatan dorongan secara relatif, bedakan badan, rentang, posisi close, dan konteks penembusan.

## Dua candle yang menutup pada harga yang sama

Pernah melihat harga naik cepat dengan candle berbadan panjang? Dalam banyak materi ICT, gerakan tegas seperti ini disebut **displacement**: pergerakan harga kuat yang menjauh dari area awal atau mematahkan struktur. Biasanya kita melihat ekspansi body dan close dekat ujung arah gerak. Kadang rangkaiannya juga meninggalkan FVG, yang akan kamu pelajari di bab berikutnya.

Sekarang lihat dua candle alternatif M5 dengan harga simulasi. Garis high terkonfirmasi berada pada 2497,80.

!chart 2496.2/2498.5/2496/2498.2 2496.2/2499/2496/2498.2

Keduanya dibuka 2496,20 dan ditutup 2498,20, jadi body sama-sama $2. Keduanya menutup di atas garis. Namun high dan low membuat rentang berbeda.

| Pengukuran | A | B |
|---|---:|---:|
| Body (close − open) | 2,00 | 2,00 |
| Rentang (high − low) | 2,50 | 3,00 |
| Jarak close ke high | 0,30 | 0,80 |
| Body dibanding rentang | 80% | 66,67% |
| Sisa atas dibanding rentang | 12% | 26,67% |

Mengapa ini penting? B sempat lebih jauh naik tetapi menyerahkan lebih banyak jarak sebelum close. A mempertahankan close lebih dekat ke high. Bukan berarti A pasti diteruskan; kita hanya mempunyai ukuran bukti dorongan yang berbeda.

## Besar dibanding apa?

Candle $2 bisa sangat besar saat market tenang, tetapi biasa saat volatilitas tinggi. Untuk menilai ukuran relatif terhadap kondisi sebelumnya, kita dapat memakai perbandingan body dengan ATR, ukuran rata-rata rentang gerak. ATR dihitung dari candle-candle sebelumnya, bukan dari candle yang sedang kita uji atau data masa depan. Detail true range akan dibahas lagi pada bab manajemen risiko.

Dalam model pemeriksaan khusus M5 Amy FX Pro pro.521, tiga batas kuantitatif digunakan bersamaan. Ini **konvensi aplikasi**, bukan hukum wajib seluruh metode ICT:

- Body searah minimal 0,7 × ATR14 sebelumnya.
- Body minimal 60% dari rentang candle.
- Jarak close ke ujung yang dituju maksimal 25% dari rentang.

Misalkan ATR sebelum kedua contoh adalah $2. Ambang body 0,7 × 2 = 1,40. A dan B memiliki body $2, melewati syarat pertama. A memenuhi 80% dan tail 12%. B juga memenuhi proporsi body 66,67%, tetapi tail 26,67% tidak sesuai ambang. Dalam model ini A lulus, B tidak. Jangan menebus syarat B yang gagal dengan alasan body lebih besar atau chart kelihatan bagus.

Model tersebut juga menggolongkan body yang melebihi 1,2 × ATR sebagai dorongan besar bila tiga syarat awal terpenuhi. Itu deskripsi kekuatan, bukan alasan mengejar entry. Jika dorongan terlalu jauh, jarak risiko ke invalidasi bisa melebar.

## Bagaimana mengukur sisi SELL?

Untuk dorongan turun, arah body adalah open − close. Rentang tetap high − low. Sisa pada arah tujuan sekarang dihitung dari **low ke close**, bukan high ke close.

Contoh: open 2531,40, close 2530,00, high 2531,60, low 2529,60. ATR sebelumnya $2,00.

- Body turun = 1,40.
- Rentang = 2,00.
- Proporsi body = 70%.
- Sisa bagian bawah = 0,40 / 2,00 = 20%.

Ketiga syarat model M5 terpenuhi, tepat pada ambang ATR pertama. Sekarang low diturunkan pada versi alternatif menjadi 2529,40. Body sama, rentang menjadi 2,20, sisa bawah 0,60 atau 27,27%. Kualitas lokasi close gagal meskipun high-low justru lebih panjang.

Candle besar yang tidak mematahkan struktur tetap dapat disebut dorongan kuat secara deskriptif. Namun bila model entry membutuhkan MSS yang diikuti displacement, kamu harus memeriksa struktur, urutan, lokasi dan kualitas secara terpisah. Jangan menarik kesimpulan entry hanya karena lolos pengukuran. Pada H1 atau M15, gunakan volatilitas dan candle pada timeframe yang sesuai bila menguji ukuran relatif; jangan memindahkan ATR M5 ke H1 tanpa definisi yang jelas.

## Praktik · Ukur sebelum menentukan label

Simulasi BUY, ATR sebelum candle $2,00, tanpa data masa depan. Semua harga sudah ditutup.

| Candle | Open | High | Low | Close |
|---|---:|---:|---:|---:|
| P | 2500 | 2502,5 | 2499,5 | 2502,2 |
| Q | 2500 | 2503 | 2499,5 | 2502 |
| R | 2500 | 2501,3 | 2499,9 | 2501,2 |

1. Berapa ambang body pertama? | $2,40 | $0,70 | $1,40
2. Body P sebesar? | $3 | $0,30 | $2,20
3. Proporsi body P sekitar? | 73,33% | 100% | 55%
4. Q menyisakan $1 dari high ke close, rentang $3,50. Apakah tail memenuhi batas 25%? | Ya | Tidak | Sama persis
5. R memiliki body $1,20. Apakah lulus syarat 0,7×ATR? | Tidak | Ya, karena range kecil | Ya, karena close dekat high

<details>
<summary>Periksa setiap penggaris</summary>

1. C · 0,7 × 2 = 1,40.
2. C · 2502,20 − 2500 = 2,20.
3. A · 2,20 ÷ 3,00 ≈ 73,33%; P juga menyisakan 10% di atas, sehingga lulus tiga ukuran.
4. B · 1 ÷ 3,50 ≈ 28,57%, melebihi 25%; proporsi body juga 57,14%.
5. A · 1,20 < 1,40. Kualitas lokasi close tidak menggantikan syarat body.

</details>

## Uji paham

1. ATR untuk menilai candle 10.00–10.05 dalam model ini dihitung dari? | Candle sampai 10.05 termasuk candle uji | Riwayat yang sudah selesai sebelum 10.00 | Candle berikutnya
2. Untuk candle SELL, sisa ujung arah dihitung dengan? | High − close | Close − low | Open − high
3. Body sebesar $2, rentang $4. Berapa proporsinya? | 50% | 80% | 25%
4. Ketiga batas model terpenuhi persis. Apakah ketiganya lulus? | Lulus hanya dua | Tidak karena harus lebih besar/kecil | Ya
5. Candle dinilai kuat, tetapi level swing belum terkonfirmasi. Apakah entry otomatis valid? | Ya jika ATR besar | Ya | Belum, syarat struktur terpisah

<details>
<summary>Pembahasan ukuran relatif</summary>

1. B/2 · Ukuran pembanding harus tersedia sebelum candle dinilai.
2. B/3 · SELL bergerak menuju sisi bawah.
3. A/1 · Body dibagi rentang = 2 ÷ 4.
4. C/2 · Model menggunakan minimal/maksimal inklusif.
5. C/3 · Bukti kekuatan berbeda dari bukti penembusan dan kesiapan transaksi.

</details>

Sekarang kamu sudah mempunyai kosa kata struktur dan cara menilai penembusan. Kita pindah ke pertanyaan selanjutnya: di mana kemungkinan harga mencari likuiditas, dan apa batas dari kesimpulan tersebut?
