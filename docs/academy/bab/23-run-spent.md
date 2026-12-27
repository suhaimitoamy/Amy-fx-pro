# Bab 23 · Liquidity run dan spent liquidity
<!-- run-spent@1 -->
> Bedakan kelanjutan di luar ekstrem dari penembusan awal, lalu perbarui daftar kandidat yang masih tersedia tanpa mendaur ulang level terambil.

## Satu candle di luar belum berarti run

Kita lanjutkan cabang B dari Bab 22. Low acuan 2460 sudah ditandai sebelum pergerakan. M5 pertama low 2459,80 dan close 2459,90, 0,10 di bawah garis. Itu close-break. Kita baru dapat menyebut ekspansi yang mulai berjalan bila bukti setelahnya mendukung hipotesis.

| Waktu close | Low | Close | Posisi close di bawah 2460 |
|---|---:|---:|---:|
| 13.35 | 2459,80 | 2459,90 | 0,10 |
| 13.40 | 2458,70 | 2459,10 | 0,90 |
| 13.45 | 2457,40 | 2457,80 | 2,20 |

Low semakin rendah, close juga bergerak lebih jauh ke luar. Dalam pemetaan ICT, pengambilan likuiditas yang disertai ekspansi lanjutan seperti ini dapat dibaca sebagai **liquidity run**. Bandingkan jika candle 13.40 justru close 2462. Break awal gagal bertahan dan harga kembali ke dalam. Kita tidak boleh menyebut kedua jalan sebagai run sejak candle pertama.

Harga dapat berhenti sesaat di luar tanpa segera menunjukkan run atau sweep. Contohnya close berturut-turut 2459,90, 2459,95 dan 2459,92. Harga masih berada di bawah 2460, namun tidak memperlebar jarak bersih. Catatan yang lebih tepat ialah “close di luar, kelanjutan belum jelas.” Tidak perlu memaksakan klasifikasi dua kemungkinan.

## Mengapa ada label spent?

Bayangkan setelah penurunan itu harga memantul ke 2463. Kamu melihat garis SSL lama 2460 dan 2458,50. Keduanya sudah dilalui oleh low 2457,40. Meskipun sekarang harga berada di atas garis, kedua level lama tidak lagi memenuhi definisi fresh atau unvisited.

**Spent liquidity** dalam peta berarti ekstrem acuan telah dicapai kembali atau dilewati sesuai konvensi yang digunakan. Itu tidak menyatakan seluruh order riil telah habis. Order baru dapat ditempatkan setelahnya; kita tidak bisa mengetahui dari OHLC. Namun status kandidat lama harus tetap menyimpan riwayat yang sudah terjadi agar peta tidak terus memilih tujuan sama tanpa bukti baru.

| Level asal | Low terendah setelah terbentuk | Status menurut aturan kunjungan |
|---|---:|---|
| SSL 2460 | 2457,40 | Sudah dilalui |
| SSL 2458,50 | 2457,40 | Sudah dilalui |
| SSL 2454 | 2457,40 | Belum dikunjungi |

Jika harga kemudian membuat swing low baru 2457,40 yang sudah terkonfirmasi dan belum dikunjungi kembali, kita dapat menyimpannya sebagai **level baru**, lengkap dengan waktu pembentukan dan konfirmasi. Jangan menghidupkan lagi 2458,50 dengan mengganti status lama hanya karena harga memantul.

Pada model aplikasi yang membedakan riwayat, garis spent dapat tetap ditampilkan agar kamu bisa memahami darimana market bereaksi. Dalam daftar tujuan fresh ia tidak dipilih. Peran garis sebagai batas range historis juga bisa tetap terlihat meski status kunjungannya sudah berubah.

## Cek snapshot secara kausal

Saat rekaman berhenti 13.40, low terendah baru 2458,70. Pada saat itu SSL 2458,50 masih belum dicapai. Pukul 13.45, low 2457,40 baru menembusnya. Kalau kamu membuka kembali peta pada 13.40 dan menandai SSL 2458,50 sebagai spent, kamu mengambil informasi masa depan. Simpan waktu status berubah, bukan sekadar status akhir.

Sumber chart yang berbeda dapat menunjukkan touch sedikit berbeda karena data dan Bid/Ask. Catat feed dan timeframe yang dipakai. Bila data kosong di antara titik dan waktu sekarang, status yang pasti belum dapat dibuktikan.

## Praktik · Perbarui daftar setelah setiap candle

Harga mula-mula di 120. SSL A = 118, B = 115, C = 110; semua level sudah terkonfirmasi dan belum dikunjungi. M5 menutup pada 10.05 dengan low 117,8, close 118,5; 10.10 low 116,8 close 117,0; 10.15 low 114,8 close 115,1. Asumsi peta menandai touched ketika ekstrem mencapai garis.

1. Setelah 10.05, level mana spent? | Tidak ada karena close di atas | A saja | A dan B
2. Pada 10.10, apakah B sudah dilalui? | Sudah karena close di bawah 118 | Sudah karena A dilalui | Belum
3. Setelah 10.15, mana kandidat SSL yang masih belum dicapai? | C | B | A
4. Apakah reaksi 10.05 sendiri memastikan run turun? | Ya | Ya karena low turun | Tidak
5. Bila harga kembali ke 120 sesudahnya, apakah A dan B otomatis fresh lagi? | Tidak | Ya jika candle hijau | Ya

<details>
<summary>Periksa riwayat sampai waktu yang diminta</summary>

1. B · Low 117,8 melewati A; belum mencapai B.
2. C · Low 116,8 masih di atas 115.
3. A · Low 114,8 melewati B, belum mencapai 110.
4. C · Candle menutup kembali di atas A; perlu kelanjutan untuk menilai run.
5. A · Level lama sudah dikunjungi, meski harga berpindah sisi.

</details>

## Uji paham

1. Close pertama sedikit di bawah low, candle selanjutnya close makin jauh dan low makin rendah. Ini mendukung? | Harga belum mencapai acuan | Liquidity run turun | Sweep pasti
2. Level dipotong wick tetapi close kembali. Dalam peta yang menggunakan ekstrem untuk status, apakah level spent? | Sudah | Belum | Selalu fresh
3. Apakah spent berarti kita mengetahui semua stop dunia telah habis? | Ya pada TF H4 | Ya | Tidak
4. Data sesudah titik hilang selama sesi aktif. Kesimpulan status? | Pasti spent | Pasti fresh | Tidak dapat dipastikan lengkap
5. Apa yang membedakan swing baru dari level lama yang sudah dilalui? | Zoom chart | Ekstrem, waktu pembentukan, konfirmasi dan riwayat baru | Warna candle saja

<details>
<summary>Pembahasan</summary>

1. B/1 · Kelanjutan di luar batas memberi dukungan tambahan untuk ekspansi.
2. A/2 · Status perjalanan harga berbeda dari close-break.
3. C/2 · Tidak ada ukuran order aktual yang dapat disimpulkan.
4. C/3 · Kekosongan data membuat riwayat kunjungan tidak dapat diverifikasi.
5. B/2 · Titik baru membawa bukti pembentukan tersendiri, bukan sekadar menghidupkan level lama.

</details>

