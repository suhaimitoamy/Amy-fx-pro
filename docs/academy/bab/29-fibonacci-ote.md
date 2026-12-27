# Bab 29 · Fibonacci dan Optimal Trade Entry (OTE)
<!-- fibonacci-ote@1 -->
> Hitung kedalaman retracement dengan anchor yang benar pada kedua arah, serta pahami pita OTE sebagai lokasi pengamatan, bukan kepastian entry.

## Penggaris yang mengukur seberapa jauh harga memantul balik

Bayangkan emas naik dari 2410 ke 2430. Kenaikan $20. Ketika harga turun ke 2420, ia sudah mengembalikan $10 dari gerakan awal, berarti koreksi 50%. Jika turun sampai 2417,64, koreksinya $12,36 atau 61,8%.

Fibonacci retracement memberi beberapa garis rasio pengukuran. Dalam praktik model ICT, area **Optimal Trade Entry (OTE)** sering dipakai sebagai pita retracement 61,8%–78,6%, dengan garis 70,5% yang sering disebut sweet spot. Namanya bukan jaminan bahwa entry pada area itu optimal untuk setiap kondisi. Angka persentase bukan probabilitas market berbalik.

!sim ote

Pada dorongan naik, hitung seberapa jauh harga kembali **turun dari ujung atas**. Dengan origin 2410 dan high 2430, panjang 20:

| Retracement | Hitungan | Harga |
|---|---|---:|
| 50% | 2430 − 10 | 2420 |
| 61,8% | 2430 − 12,36 | 2417,64 |
| 70,5% | 2430 − 14,10 | 2415,90 |
| 78,6% | 2430 − 15,72 | 2414,28 |

Pita OTE bullish adalah **2414,28 sampai 2417,64**. Perhatikan angka batas terendah berasal dari retracement yang lebih besar. Persentase 70,5% merupakan garis konvensional; jangan mengira ia tepat tengah matematis pita. Titik tengah dari 61,8 dan 78,6 adalah 70,2%; 70,5% adalah rasio yang lazim dipilih dalam model tertentu. Tidak perlu mengubah angka agar cocok dengan gambar.

## Mengukur arah turun

Jika gerakan turun dari 2430 ke 2410, koreksinya naik dari 2410. Panjang tetap 20.

| Retracement | Rumus naik dari ujung bawah | Harga |
|---|---|---:|
| 61,8% | 2410 + 12,36 | 2422,36 |
| 70,5% | 2410 + 14,10 | 2424,10 |
| 78,6% | 2410 + 15,72 | 2425,72 |

Pita OTE bearish adalah 2422,36–2425,72. Kalau hasil alat Fibonacci di chart berbeda, periksa arah anchor dan pengaturan yang membalik label. Beberapa alat menggambar dari titik awal ke akhir dengan angka 0 dan 1 berlawanan. Yang harus konsisten adalah hitungan kedalaman koreksi terhadap gerakan sebenarnya.

Secara umum bila impuls dari A (origin) ke B (ujung), harga retracement r = B − (B − A) × r. Rumus yang sama bekerja pada gerakan turun karena (B − A) negatif. Ambil nilai minimum dan maksimum dua hasil sebagai pita harga.

## Apa yang boleh berubah saat ujung bergerak?

Misalnya impuls naik tadi belum mengakhiri ekspansi dan high berikutnya menjadi 2435. Pangkal masih 2410 menurut model yang kamu gunakan. Panjang 25. Batas koreksi 61,8% = 2435 − 15,45 = 2419,55 dan 78,6% = 2435 − 19,65 = 2415,35. Pita bergeser karena bukti high baru, bukan karena kita memindah penggaris agar cocok dengan area yang diinginkan.

Pada Amy FX Pro, pengukuran aktif memakai asal peristiwa struktur dan ujung perkembangan gerakan sesuai konvensi model yang sedang dijalankan. Jangan menganggap semua timeframe memakai anchor yang sama. OTE lokal dari gerakan M15 berbeda dari discount berdasarkan range mayor lain. Jika origin invalid menurut aturan, penggaris lama tidak wajib dipakai.

## Memeriksa hubungan dengan area

Jika area OB hipotetis 2414–2416 dan pita OTE bullish 2414,28–2417,64, irisannya 2414,28–2416. Bagian 2414–2414,28 berada di luar OTE. Kamu boleh mencatat area tumpang tindih, tetapi jangan mengatakan seluruh OB berada dalam OTE.

Pita OTE membantu menilai lokasi kemungkinan reaksi setelah retracement. Belum ada syarat trigger atau manajemen risiko. Harga dapat tidak pernah kembali ke pita, melewatinya, atau kembali lalu gagal bereaksi. Kita memeriksa informasi ini bersama struktur, DOL, POI dan risiko nanti.

## Praktik · Coba penggaris sendiri

Impuls bullish dari 100 ke 120. Gunakan rasio 61,8%, 70,5%, 78,6%.

1. Panjang impuls berapa? | 20 | 10 | 120
2. Harga retracement 61,8%? | 112,36 | 101 | 107,64
3. Harga garis 70,5%? | 109,90 | 114,10 | 105,90
4. Harga retracement 78,6%? | 104,28 | 107,64 | 115,72
5. Jika zona 103–106, bagian yang beririsan dengan pita OTE? | Tidak ada | 104,28–106 | 103–106

<details>
<summary>Hitung dari ujung gerakan</summary>

1. A · 120 − 100 = 20.
2. C · 120 − 12,36 = 107,64.
3. C · 120 − 14,10 = 105,90.
4. A · 120 − 15,72 = 104,28.
5. B · Pita 104,28–107,64 dan zona 103–106 beririsan pada 104,28–106.

</details>

## Uji paham

1. Impuls turun 120→100. Pada retracement 61,8%, harga? | 112,36 | 107,64 | 104,28
2. Angka 61,8% menyatakan? | Kedalaman retracement dari ujung impuls | Banyaknya order | Probabilitas profit
3. Titik tengah matematis pita 61,8–78,6 persen? | 70,5 | 70,2 | 70,0
4. Ujung impuls naik berkembang baru ketika chart berjalan. Apakah boleh menggunakan ekstrem baru untuk analisis di waktu yang lebih awal? | Ya | Tidak | Ya jika anchor benar
5. OTE bersinggungan dengan OB. Apakah otomatis memberi izin entry? | Ya bila harga discount | Ya | Belum, bukti lain dan risiko diperlukan

<details>
<summary>Pembahasan</summary>

1. A/2 · Hitung dari ujung bawah 100 + 12,36.
2. A/1 · Rasio gerak yang dikembalikan.
3. B/1 · (61,8 + 78,6) ÷ 2 = 70,2.
4. B/3 · Tidak boleh mengambil bukti dari masa depan.
5. C/4 · Irisan adalah informasi lokasi, bukan trigger atau jaminan.

</details>

