# Bab 09 · Menemukan swing high dan swing low
<!-- swing@1 -->
> Tandai titik belok dari tiga candle tertutup dan bedakan waktu titik muncul dari waktu kamu bisa memastikannya.

## Berhenti satu batang lebih awal

Bayangkan kita memutar grafik M5 sedikit demi sedikit. Batang A dibuka pukul 09.00. Harga tertingginya 102. Pada batang B pukul 09.05, harga naik lebih jauh sampai 106 lalu berakhir di 103.

Kalau rekaman berhenti di sini, kamu tahu B lebih tinggi dari A. Apakah kamu sudah melihat puncak yang diapit dua sisi lebih rendah? Kita masih kekurangan satu sisi. Batang berikutnya bisa saja langsung mencapai 108.

Sekarang kita lanjutkan rekaman simulasi. Baca tiga batang pertama saja.

!chart 100/102/98/101 101/106/100/103 103/104/99/100 100/103/96/101 101/105/98/104

Setelah C selesai, high-nya 104. Bandingkan **ujung sumbu** A, B dan C. Dari kiri ke kanan angkanya 102, 106, 104. Batang B memiliki high yang lebih tinggi dari kedua tetangganya. Dalam aturan tiga candle, puncak lokal ini disebut **swing high**.

Kamu menaruh tanda pada 106 di B, bukan di close 103 dan bukan di C. C hanya melengkapi bukti. Warna B tidak masuk perbandingan. Kalau B ditutup turun tetapi high tetap 106, letak tanda tidak bergeser.

## Sekarang ikuti sisi bawah

Pada grafik yang sama, geser perhatian ke C, D dan E. Low-nya berurutan 99, 96, 98. Harga terendah D lebih rendah dari low di kiri dan di kanan. Inilah **swing low**, lembah lokal pada 96.

Kalau matamu sulit mengikuti dua sisi sekaligus, salin satu baris angka dahulu. Cari high hanya dengan membandingkan high. Setelah selesai, tutup baris itu dan kerjakan low. Mencampur high tengah dengan close tetangga bisa menghasilkan puncak palsu.

| Batang tengah | Bandingkan | Syarat |
|---|---|---|
| Calon puncak | Tiga high | Tengah lebih tinggi dari keduanya |
| Calon lembah | Tiga low | Tengah lebih rendah dari keduanya |

Ada satu keadaan yang menarik. Batang tengah bisa memiliki high paling tinggi **dan** low paling rendah sekaligus. Bila kedua syarat terpenuhi, catat keduanya. OHLC tiga batang saja tidak menunjukkan urutan puncak dan lembah di dalam batang tengah. Hindari menggambar jalur harga seakan urutannya pasti.

## Dua waktu untuk satu titik

Kembali ke B. Waktu 09.05 adalah label awal batang yang memuat puncak. C berjalan dari 09.10 sampai 09.15. Pada 09.12 high C mungkin baru 104, tetapi pada 09.14 bisa naik ke 107. Karena itu, dalam model ini kita baru memakai puncak B setelah close C tersedia pukul **09.15**.

Perbedaan ini mudah luput saat menggulir grafik lama. Semua batang di kanan sudah tampak. Jika kamu menulis keputusan pukul 09.08 dengan alasan “ada swing high B”, kamu menggunakan bukti dari masa depan. Tuliskan dua kolom kecil, *letak* dan *diketahui sejak*.

Bagaimana jika ketiga high adalah 102, 106 dan 106? Dalam aturan ketat yang dipakai latihan ini, B gagal karena seri di kanan. Dua harga sama tetap menarik untuk dipelajari nanti, tetapi tidak boleh dipaksa memenuhi syarat lebih tinggi. Jika salah satu batang hilang saat pasar aktif, cari data lengkap dahulu.

## Praktik · Ketuk puncak dan lembah

Simulasi M5 WITA. A mulai 13.00, disusul B 13.05, C 13.10, D 13.15 dan E 13.20. Kelimanya telah tutup. Pakai perbandingan ketat. Buka rincian harga bila sumbu tampak berdekatan.

!chart 71/74/69/72 72/73/65/70 70/76/68/75 75/80/72/74 74/78/71/76

1. Di batang mana ada swing low yang sudah lengkap? | @low
2. Di batang mana ada swing high yang sudah lengkap? | @high
3. Pukul berapa puncak itu pertama bisa dipakai? | 13.20 | 13.25 | 13.15
4. Pada salinan lain, high E menjadi 80. Bagaimana status D sebagai swing high? | Gagal karena seri | Tetap karena close turun | Terkonfirmasi lebih awal

<details>
<summary>Buka bukti di kiri dan kanan</summary>

1. B · Low 65 diapit 69 dan 68. Low E belum memiliki tetangga kanan.
2. D · High 80 melampaui 76 dan 78. High C baru melampaui tetangga kirinya.
3. B · D dimulai pukul 13.15. Batang kanan E baru lengkap pada 13.25.
4. A · Dua high 80 sama tinggi. Aturan ini tidak mengizinkan seri, sekalipun body D turun.

</details>

## Uji paham

1. Mana urutan high yang membentuk swing high di tengah? | 47, 46, 44 | 44, 47, 46 | 44, 47, 47
2. Tiga low sebesar 15, 11, 13. Harga berapa yang ditandai? | 11 | 15 | 13
3. Calon puncak lebih tinggi dari kiri. Batang kanan baru berjalan separuh. Apa statusnya? | Sudah dikunci | Sudah gugur | Masih calon
4. High tengah 20, diapit 18 dan 19. Low tengah 8, diapit 10 dan 11. Syarat apa yang terpenuhi? | Keduanya | Lembah saja | Puncak saja
5. Swing high H1 terletak pada candle mulai 08.00. Semua jam berurutan. Kapan bukti lengkap paling awal? | 09.00 | 08.00 | 10.00

<details>
<summary>Pembahasan tiga candle</summary>

1. B/1 · Angka 47 harus mengalahkan kedua tetangga. Pada urutan pertama terjadi seri di kanan.
2. A/2 · Lembah ditandai di ekstrem tengah. Angka 13 memberi konfirmasi dari kanan.
3. C/3 · High kanan masih dapat bertambah. Menunggu penutupannya mencegah penggunaan tanda yang bisa hilang.
4. A/2 · Dua perbandingan berdiri sendiri. Urutan ekstrem dalam candle itu tetap belum diketahui.
5. C/3 · Candle kanan mulai 09.00 dan baru selesai pukul 10.00. Jam asal tetap 08.00.

</details>

Kalau kamu menjalankan aturan ini di seluruh grafik, tandanya akan banyak. Berikutnya kita pilih titik mana yang pantas mendapat perhatian lebih.

<details>
<summary>Catatan untuk peninjau</summary>
Episode 01 dan 02. Definisi tiga candle ketat, tanpa seri. Padanan topik pro.521 Bab 07, bukti latihan direvisi.
</details>
