# Bab 22 · Liquidity Sweep dan Swing Failure Pattern
<!-- sweep-sfp@1 -->
> Kenali sapuan ekstrem dengan penutupan kembali, dan tunggu bukti tambahan bila ingin menilai reaksi harga pada skala lebih besar.

## Benarkah harga jatuh, atau hanya menyapu low?

Kamu menandai SSL pada swing low terkonfirmasi 2460. Harga sebelumnya 2468. Pada M5 berikutnya, harga jatuh sampai 2459,80. Dua orang melihat data yang sama. Yang satu langsung berkata “break bearish”, yang lain berkata “ini sweep”. Keduanya belum memiliki close.

Bandingkan dua candle alternatif M5. Open 2468, high 2468,40, low 2459,80.

!chart 2468/2468.4/2459.8/2461.1 2468/2468.4/2459.8/2459.9

A menutup 2461,10, sementara B menutup 2459,90. Pada A, low melewati SSL 0,20 lalu close kembali di atasnya. Bentuk ini disebut **Liquidity Sweep** atau **Swing Failure Pattern (SFP)** ketika ekstrem terambil dan penolakan kembali ke sisi asal terbukti. Pada B, candle justru close di bawah garis. Itu close-break, belum bentuk SFP satu candle menurut definisi ini.

A tetap candle bearish (close < open). Namun reaksi dari low yang menyapu ke close kembali ke atas garis adalah penolakan terhadap level. Jangan mengandalkan warna candle untuk menentukan sweep.

## Dari sisi atas dan sisi bawah

Pada sweep dari bawah, low menembus swing low (SSL), lalu close kembali di atasnya. Pada sweep dari atas, high melampaui swing high (BSL), kemudian close di bawahnya. Sentuhan tepat sama bukan tusukan yang melewati. Kalau high 2500,00 tepat sama dengan garis 2500,00, catat tersentuh. Bila high 2500,20 dan close 2499,80, ada pola menembus dan kembali.

Trader ICT terkadang menyebut bentuk yang membutuhkan dua candle: candle pertama menutup di luar, candle berikutnya menarik kembali secara tegas. Ini berbeda dari SFP satu candle. Tuliskan model yang kamu pakai; jangan mengubah label candle pertama sesudah mengetahui candle kedua.

Sapuan sering dijelaskan sebagai aktivasi stop atau order breakout. Hal itu kemungkinan mekanismenya, bukan bukti siapa yang memiliki order atau berapa ukuran yang terpicu. Kita hanya mengamati ekstrem, penutupan dan lokasi yang secara struktural relevan.

## Reaksi M5 bisa berbeda dengan hasil M15

Misalkan pada pukul 13.35 M5 menutup 2461,10 setelah low 2459,80. Dua candle berikutnya justru close 2459,95 dan 2459,90. M15 yang berakhir 13.45 menutup di luar 2460. Kita perlu mencatat keduanya: M5 menunjukkan sapuan kembali di 13.35, tetapi reaksi tidak bertahan sampai penutupan M15. Arah besar belum otomatis berubah.

Jika dua M5 berikutnya menutup 2461,70 dan 2462,30, reaksi kembali ke dalam bertahan sampai M15 selesai. Keduanya baru contoh bukti, bukan garansi harga terus naik.

SFP adalah satu komponen pembacaan, bukan perintah entry. Dalam model tertentu, kita memerlukan displacement lawan arah, MSS, konteks zona penting, atau bukti kelanjutan. Definisi label pada aplikasi mungkin menggunakan model konfirmasi dan batas kedalaman tertentu; label chart yang dipilih sendiri tidak otomatis sama dengan hasil panel.

## Praktik · Pilih deskripsi yang sesuai

High 2503 sudah terkonfirmasi. Semua skenario hipotetis dan terpisah.

| Kasus | High | Close |
|---|---:|---:|
| A | 2503,60 | 2502,80 |
| B | 2503,60 | 2503,20 |
| C | 2503,00 | 2502,80 |
| D | 2503,60 | 2503,00 |

1. Yang jelas memenuhi sweep atas satu-candle dengan re-entry ketat? | B | C | A
2. B dapat disebut? | Tidak mencapai level | Close-break di atas high | Sweep pasti
3. C memenuhi syarat melewati garis? | Ya | Ya karena di sisi atas | Tidak, hanya sentuhan
4. D menutup tepat pada high. Status yang akurat? | Close di tepi, belum bukti re-entry ketat | Close-break naik | Sweep kembali ketat
5. Apabila setelah A M15 berakhir di atas 2503, apakah M5 awal harus dihapus? | Tidak, catat reaksi awal dan hasil akhir berbeda | Ya agar label selalu sama | Ya

<details>
<summary>Bandingkan ekstrem dan close</summary>

1. C · High 2503,60 di atas, close 2502,80 di bawah.
2. B · Penutupan di luar; kelanjutannya masih perlu dilihat.
3. C · High tepat sama, bukan lebih tinggi.
4. A · Close sama dengan garis, tidak memenuhi kondisi kembali di bawah.
5. A · Dua timeframe mengandung bukti pada waktu yang berbeda.

</details>

## Uji paham

1. SSL 98, low 97,8, close 98,3. Label reaksi? | Sweep bawah | Tidak tersentuh | BOS turun
2. BSL 110, high 110,4, close 110,5. Apa masalah dengan data? | Valid | Close lebih tinggi dari high, data tidak valid | Sweep bullish
3. Sebelum candle selesai, apa yang sudah diketahui? | Close pasti | Arah pasti | Ekstrem yang tercatat sementara
4. SFP timbul saat menyapu low di M5. Apakah H4 pasti bullish? | Ya bila warna hijau | Ya | Tidak
5. Close sempat di luar lalu candle berikutnya kembali. Pencatatan yang tepat? | Hapus close yang pertama | Sebut urutan break lalu re-entry | Selalu run

<details>
<summary>Pembahasan</summary>

1. A/1 · Low melewati acuan dan close kembali di atas.
2. B/2 · Close harus berada di antara low dan high.
3. C/1 · Ekstrem dapat berubah; penutupan masih belum terbukti.
4. C/3 · Reaksi lokal tidak mengubah semua timeframe.
5. B/2 · Simpan kronologi dan definisi model yang dipakai.

</details>

