# Bab 68 · Candle Replay dan Blind Test
<!-- replay-buta@1 -->
> Bekukan data pada waktu keputusan, pilih tindakan sebelum membuka candle berikutnya, dan catat kasus yang tidak bisa dibuktikan dari OHLC.

## Mengapa chart masa lalu terasa lebih mudah?

Saat melihat grafik lengkap, kamu dapat melihat titik terendah sebelum kenaikan panjang. Sepertinya entry di sana sangat mudah. Tetapi trader pada saat itu belum tahu bahwa low itu menjadi dasar terakhir. Swing belum terkonfirmasi, FVG belum terbentuk, dan candle berikutnya belum terlihat.

**Candle Replay** memutar pergerakan historis secara berurutan. **Blind test** menyembunyikan masa depan, sehingga keputusan hanya diperbolehkan dari data yang tersedia pada waktu tertentu. Tujuannya bukan mencari gambar bagus. Kita ingin menguji apakah aturan benar-benar bisa dilakukan sewaktu market bergerak.

Prosedur latihan:
1. Pilih periode sebelum melihat hasil, sertakan hari baik, buruk, dan tanpa setup, bukan hanya contoh yang pernah trending.
2. Tentukan aturan dan sumber timeframe, biaya, spread, serta cara fill sebelum replay.
3. Hentikan di satu waktu, tulis bias, level, status, alasan dan tindakan.
4. Baru lanjutkan satu candle. Simpan jawaban awal, dan buat revisi dengan waktu baru.
5. Catat hasil, trade yang missed, tanpa setup dan kondisi data yang meragukan.

Jika replay memberi candle H4 yang tampak sudah lengkap padahal waktu masih di tengah H4 tersebut, gunakan hanya bar yang tersedia pada saat cutoff. Jangan memanfaatkan informasi masa depan dari panel indikator.

## Latihan bertahap: pakai kartu pertama

Simulasi M5. Bias BUY, area 100–102 sah pukul 10.00. Pemicu high 105 telah terkonfirmasi. Model perlu sentuhan terdahulu dan close penembus sah. Pada 10.05 candle mulai 10.00 memiliki low 103, close 104. Belum kontak.

Selanjutnya candle 10.05–10.10 high 104,8, low 101,6, close 102,5. Pada 10.10 kamu boleh mencatat first touch, belum close-break 105. Jangan membuka pembahasan hingga menuliskan keputusan.

Lanjutan candle 10.10–10.15: low 102,4, high 106, close 105,5. Sekarang close atas pemicu terbukti; periksa syarat struktur/displacement menurut model, lalu perhitungan risiko sebelum rencana entry. Model demonstrasi menganggap syarat tambahan sudah terpenuhi dan rencana tunggu BUY 104, stop 101, TP1 109.

Candle 10.15–10.20 high 109, low 103,8, close 108. Dalam satu bar, harga mencapai target dan harga entry. Apakah kamu pasti mendapat profit? Tidak. High mungkin terjadi sebelum harga kembali ke entry. Tanpa data yang lebih granular (misalnya urutan Bid/Ask/tick yang sah), kita tidak tahu. Sebagian sistem uji menerapkan asumsi konservatif untuk mencegah hasil optimistis; catat keputusan sesuai metode sebelumnya. Jangan menghitung menang hanya karena range candle meliputi keduanya.

Ini juga berlaku jika stop dan TP terjangkau pada candle posisi terbuka yang sama. Simpan status ambigu atau metode konservatif dengan jelas. Jika arsip spread dan berita tidak tersedia, jangan mengklaim hasil sudah menilai semua kondisi eksekusi. Warm-up indikator untuk ATR/swing pun hanya boleh menggunakan riwayat sebelum cutoff.

## Praktik · Jawab seperti melihat chart berjalan

Gunakan simulasi yang sudah ditulis, jangan membaca hasil sesudahnya untuk mengubah jawaban sebelumnya.

1. Pada 10.05, area 100–102 belum tersentuh. Tindakan? | Ubah POI | Entry karena high 104 | Tunggu
2. Pada 10.10, bukti baru? | MSS lengkap | First touch, belum close di atas pemicu | TP tercapai
3. Pada 10.15, bukti harga yang baru? | Close melampaui high 105 | Target sudah tercapai | Tidak ada perubahan
4. Pada 10.20, OHLC menjangkau entry dan TP. Apa penilaian? | Urutan intrabar tidak diketahui | Profit pasti | Stop pasti
5. Jika memulai ulang replay sesudah tahu hasil, apakah hasil kedua merupakan uji buta yang benar-benar baru? | Ya bila hapus drawing | Tidak, sudah terpengaruh pengetahuan | Ya

<details>
<summary>Pembahasan</summary>

1. C · Low 103 belum mencapai tepi atas 102.
2. B · Low 101,6 masuk area, close 102,5 masih di bawah pemicu.
3. A · Close 105,5 sudah di atas 105.
4. A · Kapan target relatif terhadap fill tidak dibuktikan.
5. B · Ulangan berguna untuk latihan, bukan sampel buta independen.

</details>

## Uji paham

1. Data di masa depan sebaiknya digunakan kapan? | Untuk membulatkan hasil sesuka hati | Sebelum memilih swing di masa lalu | Setelah keputusan pada waktu sebelumnya dikunci
2. Swing kanan belum selesai pada waktu replay. Status final? | Belum | Ya bila mayor | Sudah
3. Entry tak terisi sebelum target tercapai disebut? | Loss SL | Missed | Win
4. Biaya dan arsip berita tidak tersedia. Pelaporan yang benar? | Anggap nol semua | Sebut keterbatasan uji | Klaim setara broker nyata
5. Harga mencapai stop dan TP dalam satu candle tanpa urutan tick. Apa yang dilakukan? | Catat ambigu atau kebijakan konservatif yang ditetapkan | Hapus transaksi dari sampel tanpa alasan | Pilih TP

<details>
<summary>Pembahasan</summary>

1. C/1 · Kunci keputusan dahulu untuk menghindari lookahead.
2. A/1 · Swing memerlukan bukti kanan.
3. B/2 · Tidak ada posisi yang terisi.
4. B/2 · Uji teknikal tidak otomatis realistis pada biaya dan berita.
5. A/2 · Jangan memilih urutan berdasarkan hasil yang disukai.

</details>

