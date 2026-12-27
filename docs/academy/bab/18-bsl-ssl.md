# Bab 18 · Buy-Side Liquidity dan Sell-Side Liquidity
<!-- bsl-ssl@1 -->
> Hubungkan arah order dengan posisi awal dan tandai kandidat likuiditas atas/bawah yang belum dikunjungi kembali.

## Kenapa justru di atas harga disebut Buy-Side?

Sekarang kamu memiliki posisi SELL. Saat harga turun, posisi cenderung untung. Saat naik, posisi cenderung rugi. Bagaimana cara menutup SELL? Kamu perlu transaksi kebalikannya, yaitu BUY. Jadi stop loss untuk posisi SELL merupakan perintah beli untuk menutup posisi tersebut bila pemicu terpenuhi.

Sebaliknya, untuk menutup posisi BUY dibutuhkan transaksi SELL. Stop loss BUY umumnya berada di bawah area invalidasi posisi, sedangkan stop loss SELL umumnya berada di atas area invalidasinya.

Dalam pemetaan ICT, nama sisi ini mengikuti **jenis order yang berpotensi aktif**, bukan jenis posisi yang harus kita buka.

| Sisi | Letak acuan | Contoh order yang mungkin aktif |
|---|---|---|
| BSL – Buy-Side Liquidity | Pada/di sekitar sisi atas swing high | BUY untuk menutup SELL, buy stop breakout |
| SSL – Sell-Side Liquidity | Pada/di sekitar sisi bawah swing low | SELL untuk menutup BUY, sell stop breakout |

Tidak semua order sama jenis atau ukuran. Dalam kondisi tertentu trader dapat menggunakan teknik keluar yang lain. Diagram harga ini menunjukkan posisi relatif acuan, bukan buku order nyata.

!chart 2480/2484/2478/2483 2483/2487/2481/2484 2484/2486/2479/2480 2480/2483/2477/2479 2479/2483/2478/2482

Pada contoh, BSL dapat dipetakan pada high 2487 dan SSL pada low 2477 yang telah terkonfirmasi. Garis acuan ditempatkan pada angka ekstrem tersebut, bukan ditambah atau dikurangi jarak sembarangan. Order potensial mungkin berada di luar garis pada harga-harga berbeda. Acuan hanyalah patokan pengamatan.

## Mengapa level dekat belum tentu level aktif?

Bayangkan harga sekarang 2479, dengan daftar puncak terkonfirmasi berikut dari simulasi M5.

| High asal | Harga | High tertinggi sesudahnya | Status |
|---|---:|---:|---|
| P1 | 2485 | 2487 | Sudah dilalui |
| P2 | 2487 | 2486,80 | Belum dikunjungi kembali |
| P3 | 2486 | 2486,80 | Sudah dilalui |
| P4 | 2486,80 | 2486,60 | Belum dikunjungi kembali |

P1 terlihat dekat, tetapi sudah dilewati. Jika model pemetaan mencari kandidat yang masih utuh, jangan menjadikannya tujuan fresh lagi. P2 dan P4 masih dapat dicatat sebagai calon BSL. Mari lakukan hal yang sama di sisi bawah, menggunakan low terendah sesudah titik, bukan close. Low 2478 yang tidak dikunjungi kembali tetap calon SSL, meskipun ada lembah sementara baru di 2478,50 yang belum terkonfirmasi.

Dalam konvensi pemetaan yang menganggap kunjungan ulang pada harga yang sama sudah menyentuh level, high sesudahnya sama dengan high asal mengubah status menjadi touched. Ada model yang menyimpan status terpisah antara tersentuh dan benar-benar dilewati; tidak masalah bila istilahnya jelas. Yang tidak boleh adalah menyebut titik yang sudah dikunjungi sebagai “fresh” sambil mengabaikan data yang membuktikan kunjungan.

## BSL bukan BUY, SSL bukan SELL

Apakah harga yang mendekati BSL harus naik terus? Tidak. Ia bisa mencapai atau menyapu puncak kemudian turun, melewatinya dan meneruskan naik, atau berbalik sebelum tiba. Begitu pula SSL. Kita mencatat calon lokasi, bukan menjanjikan harga akan bergerak ke sana.

Kadang orang berkata “harga bergerak dari BSL ke SSL”. Ini merupakan cara menyusun hipotesis lintasan, bukan pola ping-pong yang pasti. Bab berikutnya membantu kita mencari kelompok ekstrem yang mudah terlihat dan menentukan statusnya.

## Praktik · Menelusuri peta

Kamu berada pada M5, semua ekstrem dalam daftar sudah terkonfirmasi. Harga sekarang 101.

| Level | Jenis | Ekstrem sesudahnya |
|---|---|---|
| 105 | High | high tertinggi 104 |
| 103 | High | high tertinggi 104 |
| 98 | Low | low terendah 97 |
| 96 | Low | low terendah 97 |

1. Di antara high 105 dan 103, mana BSL belum dikunjungi ulang? | Keduanya | 105 | 103
2. Di antara low 98 dan 96, mana SSL belum dikunjungi ulang? | 96 | Keduanya | 98
3. Order penutupan stop loss pemegang SELL di atas harga merupakan? | Pembatalan order saja | SELL | BUY
4. Jika harga mencapai 105 lalu close di 104, apakah pencapaian BSL sama dengan MSS/BOS naik? | Ya | Ya karena order buy | Tidak

<details>
<summary>Cek sisi dan status</summary>

1. B · High 104 tidak mencapai 105, tetapi sudah melampaui 103.
2. A · Low 97 masih di atas 96 dan telah melewati 98.
3. C · Untuk menutup SELL perlu BUY.
4. C · Level dikunjungi, close tidak di atas; struktur perlu bukti tersendiri.

</details>

## Uji paham

1. BSL umumnya dipetakan di sisi mana? | Atas swing high | Bawah swing low | Selalu di tengah range
2. Stop loss pemegang BUY yang terpicu pada harga lebih rendah biasanya berupa? | Setoran margin | Order BUY | Order SELL
3. High lama 200 dilewati oleh high 201, close 199. Apakah masih fresh? | Ya karena close belum di atas | Tidak menurut aturan kunjungan ekstrem | Ya pada semua metode
4. Low calon belum memiliki candle kanan. Bolehkah disebut swing terkonfirmasi? | Ya jika rendah sekali | Ya bila di sesi London | Belum
5. Bila SSL tersedia di bawah harga, apa yang dapat dipastikan? | Sisi bawah merupakan kandidat tujuan | Harga pasti menuju SSL | Harus SELL sekarang

<details>
<summary>Pembahasan</summary>

1. A/1 · Buy-side merujuk sisi atas potensial transaksi beli.
2. C/1 · SELL menutup posisi BUY.
3. B/2 · Harga ekstrem sudah melewati garis; klasifikasi struktur berbeda.
4. C/2 · Titik harus memiliki bukti kanan yang sesuai.
5. A/3 · Kandidat bukan kepastian arah.

</details>

