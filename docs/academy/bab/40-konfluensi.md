# Bab 40 · Konfluensi OB, FVG, OTE dan Unicorn
<!-- konfluensi@1 -->
> Hitung irisan area secara benar, bedakan keberadaan irisan dari syarat pembentukan suatu pola, dan pertahankan riwayat setiap pembentuk.

## Dua kotak berimpit bukan berarti seluruh kotak sama

Misalkan kamu memiliki OB BUY 2471–2474 dan FVG BUY 2473–2476. Gambarkan keduanya pada penggaris harga. Bagian mana yang sama-sama dimiliki oleh dua kotak?

Tepi bawah irisan adalah angka bawah tertinggi, max(2471,2473) = 2473. Tepi atas irisan adalah angka atas terendah, min(2474,2476) = 2474. Maka area gabungan 2473–2474, bukan 2471–2476 (itu gabungan seluruh area), dan bukan 2472–2475.

!sim overlap

Luas irisan dalam satu dimensi harga adalah $1. Kalau kedua kotak hanya bertemu pada garis 2474, lebarnya nol. Menurut filter yang membutuhkan area positif, belum ada zona gabungan. Ketika harga ada di bagian OB yang tidak termasuk FVG, ia hanya berada dalam OB.

Sekarang ada pita OTE 2473,50–2475,50. Irisan OB/FVG 2473–2474 menyentuh OTE pada 2473,50–2474, selebar 0,50. Confluence di sini artinya dua/tiga alasan lokasi bertemu. Sebagian model memprioritaskan kandidat yang **bersinggungan** dengan pita OTE, tetapi mempertahankan batas penuh kandidat gabungan. Model lain menandai hanya bagian tiga irisan. Jangan menyatakan seluruh 2473–2474 berada di OTE jika hanya 0,50 dari kotak.

## Waktu dan status lebih dulu daripada irisan

Misalnya OB terbentuk 10.00, FVG terbentuk 10.15. Gabungan baru dapat diketahui pada 10.15. Apabila OB sudah terisi penuh dan dinyatakan invalid pukul 10.12, bentuk geometris di chart historis tidak memperbolehkan gabungan aktif. Apabila salah satu pembentuk gugur setelah gabungan aktif, gabungan tidak lagi tersedia sebagai OB+FVG. Pembentuk lain dapat tetap digunakan sebagai area tunggal bila statusnya masih sah.

Kualitas zona juga bukan hasil penjumlahan probabilitas. OB dan FVG bisa berasal dari dorongan harga yang sama sehingga merupakan bukti yang saling berhubungan. Tiga alasan yang tumpang tindih bukan tiga percobaan independen. Jangan menulis "OB 70%, FVG 60%, gabungan hampir pasti" tanpa data uji yang sah.

## Unicorn: pola khusus, bukan nama baru untuk semua overlap

Dalam model ICT yang mengenal **Unicorn**, ide dasarnya adalah konfluensi sebuah breaker block dengan FVG yang tumpang tindih dalam konteks perubahan struktur. Breaker sendiri memerlukan kronologi zona lama yang gagal dan perubahan fungsi; FVG memerlukan tiga candle lengkap. Dalam praktik referensi tertentu, sapuan likuiditas dan konfirmasi struktur turut diperlukan. Pastikan definisi model disepakati sebelum diuji.

Jika kamu hanya menemukan OB asli yang belum pernah gagal, lalu sebuah FVG berimpit dengannya, itu **OB+FVG biasa**, bukan bukti Unicorn. Jangan menyebutnya breaker hanya karena posisinya bagus. Jika ada breaker 103–106 dan FVG 104–108, bagian 104–106 merupakan kandidat irisan, namun masih perlu konteks, status dan pembuktian model. Nama pola tidak membuat entry otomatis valid.

## Praktik · Hitung irisan dan cek status

A = OB BUY 100–104; B = FVG BUY 103–107; C = OTE 102–105. Anggap keduanya tersedia pada saat pengamatan.

1. Irisan A+B? | 100–107 | 102–105 | 103–104
2. Apakah seluruh A+B berada dalam C? | Tidak | Ya | Tidak diketahui
3. Jika B batal terisi penuh, status gabungan? | Tetap aktif | Tidak lulus, nilai A terpisah | Fresh lagi
4. OB A merupakan OB asli, belum gagal. Apakah gabungan ini terbukti Unicorn? | Tidak | Ya karena ada OTE | Ya otomatis
5. OB 100–102 dan FVG 102–104 hanya bertemu di 102. Apakah irisan berlebar positif? | Tidak | Ya, 2 | Ya, 4

<details>
<summary>Pembahasan dua kotak</summary>

1. C · max(100,103)=103 dan min(104,107)=104.
2. B · A+B berada di 103–104, di dalam 102–105.
3. B · Keduanya perlu sah untuk gabungan.
4. A · Unicorn menuntut pembuktian breaker, bukan OB asli saja.
5. A · Lebar 102−102=0.

</details>

## Uji paham

1. Irisan 98–102 dan 101–105? | 100–103 | 98–105 | 101–102
2. OB lahir 10.05, FVG lahir 10.20. Gabungan paling awal bisa dikenal kapan? | 10.05 | 10.20 | 10.00
3. Pita OTE hanya mengenai sebagian irisan. Apa yang akurat? | Catat bagian yang bersinggungan | FVG otomatis invalid | Semua kotak di OTE
4. Apakah konfluensi dari bukti saling terkait dapat dianggap probabilitas independen? | Ya jika tiga label | Ya | Tidak
5. Unicorn umum dikaitkan dengan? | Breaker dan FVG yang overlap sesuai konteks | Hanya high sesi | Dua candle hijau

<details>
<summary>Pembahasan</summary>

1. C/1 · Ambil batas paling dalam di kedua sisi.
2. B/2 · Tunggu pembentuk terakhir tersedia.
3. A/1 · Jangan menyamakan sentuhan dengan seluruh area.
4. C/2 · Keduanya mungkin bersumber dari gerak yang sama.
5. A/3 · Peran breaker wajib dibuktikan, bukan asal beri nama.

</details>

