# Bab 48 · Berita ekonomi dan risiko eksekusi
<!-- risiko-berita@1 -->
> Baca waktu dan status rilis, jaga risiko menjelang volatilitas, serta bedakan data kalender yang tersedia dari asumsi keamanan.

## Mengapa harga melonjak meskipun chart terlihat rapi?

Bayangkan sebelum rilis data, gold sedang bergerak dalam range kecil dengan spread tipis. Saat angka ekonomi keluar, banyak partisipan sekaligus menyesuaikan pesanan, lalu spread melebar dan harga dapat melompat. Stop yang biasa terisi dekat batasnya mungkin terisi lebih jauh. Harga dapat bergerak dua arah sebelum menemukan arah yang lebih stabil.

Beberapa peristiwa yang sering diperhatikan trader XAU/USD:
- CPI dan PCE: data perubahan harga/inflasi yang memengaruhi ekspektasi kebijakan moneter.
- NFP dan data tenaga kerja AS: informasi kondisi pasar kerja.
- FOMC, keputusan suku bunga dan konferensi pers: kebijakan dan bahasa bank sentral.
- Peristiwa geopolitik atau kejadian mendadak: tidak selalu muncul lebih dahulu di kalender.

Tidak ada aturan tetap bahwa CPI tinggi membuat emas pasti turun atau rendah pasti naik. Harga menilai ekspektasi, revisi, rincian data, tingkat suku bunga dan faktor lain. Bahkan hasil aktual yang sejalan dengan perkiraan bisa diikuti pergerakan tajam.

## Membaca tiga kolom kalender

| Kolom | Arti |
|---|---|
| Previous | Angka sebelumnya, kadang direvisi |
| Forecast/konsensus | Perkiraan sebelum rilis, bukan kepastian |
| Actual | Angka yang benar-benar dirilis, setelah tersedia |

Jika Actual kosong, bukan berarti hasil nol atau rilis telah gagal terjadi. Data dapat belum keluar atau feed belum memperbaruinya. Untuk jadwal rilis resmi, cek otoritas yang menerbitkan, seperti [BLS](https://www.bls.gov/schedule/news_release/) untuk CPI dan data tenaga kerja, [BEA](https://www.bea.gov/news/schedule) untuk PCE, atau [Federal Reserve](https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm) untuk FOMC. Konversikan jam ke zona WITA sesuai tanggal. Jangan menganggap semua agenda berulang pada jam yang sama.

## Persiapan sebelum rilis

Dalam sistem pribadi, tetapkan jendela hindari-entry untuk berita berdampak besar sebelum sesi. Misalnya model yang memilih 30–60 menit sebelum pengumuman. Itu aturan konservatif contoh, bukan jaminan pasar aman pada menit ke-61 atau setelah rilis. Hindari menguji strategi live saat tidak bisa mengelola risiko, terutama akun kecil dengan leverage.

Jika tidak memiliki posisi, pilihan paling mudah ialah tidak membuka posisi ketika kondisi eksekusi tidak terkendali. Jika sudah ada posisi, keputusan berdasarkan rencana risiko yang dibuat sebelum rilis: menutup/mengecilkan eksposur, atau mempertahankan hanya bila risiko sisa dan kemungkinan slippage dapat ditanggung. Jangan melebarkan SL demi menghindari kerugian. Stop bukan janji fill persis saat gap atau likuiditas tipis.

Setelah rilis, tunggu data/bar yang memang sudah selesai. Harga tinggi dan rendah pada satu candle berita dapat berubah sangat cepat. Satu candle panjang berwick dua sisi tidak memberi kepastian urutan mana yang terjadi dahulu. Periksa ulang range, spread, target yang sudah tersapu dan kondisi data. Jangan memakai zona/target pra-news seolah seluruhnya masih aktif.

## Jika kalender belum terverifikasi

Ketiadaan berita di layar berbeda dengan kalender yang telah diperiksa. Label UNVERIFIED, feed terlambat, atau Actual belum muncul bukan bukti aman. Pada latihan replay tanpa arsip berita lengkap, catat bahwa yang diuji bersifat teknikal saja; jangan menyatakan uji sudah mencakup kondisi berita dan fill riil.

Periksa juga status market, jam rollover, hari libur dan data yang lengkap. Walau angka tick masih bergerak, candle tertutup yang terakhir terlalu lama atau hilang dapat membuat analisis tidak andal. Tidak perlu menghafal TTL aplikasi karena kebijakan data dapat berubah; yang penting pahami mengapa bukti yang dibutuhkan harus segar dan sah.

## Praktik · Menyiapkan sesi berita

Simulasi: kalender resmi menunjukkan rilis 20.30 WITA. Sekarang 20.05, rencana latihan menghindari entry baru 30 menit sebelum rilis. Spread mulai lebih lebar; data aktual belum keluar.

1. Dalam aturan pilihan tadi, apakah waktu sekarang di jendela hindari-entry? | Tidak sampai 20.30 | Tidak | Ya, 25 menit sebelum
2. Kolom forecast 3,0%, actual kosong. Apa yang benar? | Actual nol | Forecast saja yang diketahui | Actual sudah 3,0%
3. Posisi terbuka, stop risiko telah ditetapkan. Apakah melebar SL agar tidak terpicu merupakan pengamanan risiko? | Ya jika news besar | Tidak | Ya selalu
4. Sesudah rilis candle belum close dan spread tinggi. Apa tindakan latihan? | Tunggu bukti dan kondisi eksekusi | Wajib entry | Mengejar harga
5. Replay tanpa riwayat berita, bagaimana mencatat? | Uji teknikal, riwayat berita tidak tersedia | Semua rilis berdampak sama | Aman dari seluruh berita

<details>
<summary>Pembahasan berita</summary>

1. C · 25 menit masuk dalam 30 menit yang dipilih.
2. B · Aktual belum terverifikasi.
3. B · Memperlebar SL dapat meningkatkan kerugian yang direncanakan.
4. A · Penutupan, spread, struktur dan kesiapan perlu diperiksa.
5. A · Keterbatasan data harus dicatat.

</details>

## Uji paham

1. Actual berbeda dari forecast. Apakah arah gold pasti? | Ya | Tidak | Ya jika actual lebih tinggi
2. Stop pada saat volatilitas tinggi selalu terisi tepat level? | Ya tanpa komisi | Ya | Tidak
3. Kalender kosong karena sumber belum terverifikasi berarti? | Berita tidak ada | Belum diketahui | SAFE pasti
4. Setelah berita, level target telah dilewati. Ketika memetakan ulang? | Catat target terambil | Jadikan fresh kembali | Jangan lihat riwayat
5. Jam rilis dan perkiraan dapat dicek dari sumber? | Hanya warna candle | Selalu komentar grup | Kalender resmi penerbit

<details>
<summary>Pembahasan</summary>

1. B/1 · Respons pasar dipengaruhi ekspektasi dan banyak faktor.
2. C/1 · Gap/slippage dapat mengubah fill.
3. B/4 · Ketiadaan data bukan bukti aman.
4. A/3 · Riwayat ekstrem tidak hilang.
5. C/2 · Periksa sumber dan konversi waktu.

</details>

