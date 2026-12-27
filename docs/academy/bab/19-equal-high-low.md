# Bab 19 · Equal Highs dan Equal Lows
<!-- equal-high-low@1 -->
> Bedakan dua swing setara yang sudah sah dari dua wick berdekatan, dan nyatakan toleransi sebelum menilai chart.

## Garis yang menarik perhatian banyak orang

Ketika dua puncak hampir sejajar, banyak orang melihat area resistance atau double top. Ada yang membuka SELL di sekitar sana, memasang stop di atasnya, dan ada yang menunggu breakout BUY. Dalam perspektif ICT, kumpulan puncak itu juga dapat menjadi kandidat buy-side liquidity.

Dua atau lebih high terkonfirmasi yang setara disebut **Equal Highs (EQH)**. Dua atau lebih low setara disebut **Equal Lows (EQL)**. Istilah itu menunjukkan bentuk price action yang teramati, bukan bukti bahwa sejumlah tertentu stop berkumpul. Double top tidak otomatis diikuti penurunan; EQH tidak otomatis diikuti penembusan naik.

Mari mulai dari low. Data ilustratif M5 berikut memperlihatkan dua lembah.

!chart 2506/2507/2505.5/2506 2506/2506.2/2503/2504 2504.6/2505/2504.5/2504.8 2505.2/2506/2505/2505.5 2505.5/2505.8/2503/2504.4 2504.4/2505/2504.2/2504.7

Pada contoh, candle kedua dan kelima memiliki low 2503. Low kedua lebih rendah daripada tetangga pertama dan ketiga. Low kelima juga lebih rendah daripada tetangga keempat dan keenam. Jika semua candle telah tertutup, keduanya merupakan swing low ketat. Garis EQL pada 2503 punya dasar yang jelas.

Bandingkan ketika dua candle yang langsung bertetangga sama-sama memiliki low 2503. Menurut definisi tiga candle ketat Bab 09, keduanya tidak mengalahkan tetangga yang sama tersebut. Kamu boleh menandai sebuah dasar mendatar secara diskresioner, tetapi jangan menghitung dua swing yang memenuhi definisi mesin padahal tidak.

## Persis sama atau hampir sama?

Dua puncak 2503,00 dan 2503,05 tidak sama secara numerik. Pada chart manual, jarak lima sen mungkin dianggap **relatively equal highs** berdasarkan toleransi yang dipilih dan ketelitian feed. Tetapkan toleransi sebelum membaca hasil, misalnya selisih maksimal $0,10 untuk contoh simulasi ini. Itu ilustrasi aturan, bukan nilai yang wajib kamu pakai untuk semua timeframe dan broker.

| Pasangan high | Selisih | Exact | Relatif, toleransi 0,10 |
|---|---:|---|---|
| 2503,00 / 2503,00 | 0 | Ya | Ya |
| 2503,00 / 2503,05 | 0,05 | Tidak | Ya |
| 2503,00 / 2503,20 | 0,20 | Tidak | Tidak |

Dalam konvensi struktur presisi, pengujian kesetaraan dapat menggunakan exact match. Pada pembacaan manual, toleransi harus tetap konsisten. Hindari memperbesar toleransi setelah melihat hasil harga untuk mendapatkan lebih banyak pola. Ketika pasangan hampir sama, tandai batas luarnya sebagai wilayah, bukan menganggap semua ekstrem tepat pada angka tengah.

## Riwayat sama, status berbeda

Misalkan puncak pertama 2503,00 dikunjungi kembali oleh puncak kedua yang sama. Sebelum candle kanan puncak kedua selesai, kita tahu level lama sudah disentuh. Kita belum tahu apakah kunjungan kedua membentuk swing baru.

Setelah puncak kedua dikonfirmasi, sejarah kini memiliki dua swing high setara. Pada model yang menghitung kunjungan sebagai touched, status fresh puncak pertama tidak kembali; yang baru ialah kelompok dua swing yang perlu diamati berdasarkan aturan peta. Jika ada candle selanjutnya mencapai 2503,30, status kelompok lama juga perlu dievaluasi sebagai dilewati. Jangan menghapus sejarah pasangan dan jangan mengklaim semua stop pasar telah habis.

EQH/EQL adalah salah satu kandidat acuan, bukan bukti harga akan sampai ke sana. Perhatikan konteks range dan struktur nanti sebelum memilih tujuan.

## Praktik · Kelompok atau bukan?

Pakai toleransi yang ditetapkan di muka sebesar 0,05 untuk contoh relatif. Semua harga hipotetis.

1. Dua high terkonfirmasi 2450,00 dan 2450,03. Apakah exact EQH? | Tidak | Ya | Ya karena kurang dari 0,05
2. Apakah pasangan itu relatif setara dengan toleransi 0,05? | Tidak | Hanya kalau harga kemudian menembus | Ya
3. Low dari tiga candle 2440, 2438, 2438. Apakah candle tengah swing low ketat? | Ya karena low pertama tinggi | Ya | Tidak karena seri
4. High kedua belum memiliki candle kanan yang tertutup. Apa yang dapat dicatat? | Dua swing sudah pasti | Calon pola, belum dua swing terkonfirmasi | Tidak ada harga yang terlihat

<details>
<summary>Periksa selisih dan bukti kanan</summary>

1. A · Selisih 0,03, bukan nol.
2. C · 0,03 tidak melebihi toleransi yang dinyatakan.
3. C · Low tengah sama dengan low kanan, tidak memenuhi aturan ketat.
4. B · Ekstrem kedua bisa tercatat sementara; status swing masih membutuhkan kanan.

</details>

## Uji paham

1. Equal lows terbentuk dari ekstrem jenis apa? | Dua atau lebih low yang sesuai | Close semua candle harus sama | High dan low
2. High 100,00 dan 100,06, toleransi 0,05. Apakah relatif setara? | Ya setelah breakout | Ya | Tidak
3. Pasangan high tepat sama dan sah. Sisi likuiditas yang biasa diasosiasikan? | Tidak ada sisi | BSL | SSL
4. Wick telah melewati high kelompok, close kembali di bawah. Riwayat EQH bagaimana? | Hapus seluruh history | Catat kelompok dan status dilewati | Selalu fresh
5. Jika ada EQH, apakah stop order yang sebenarnya terhitung dari OHLC? | Tidak | Ya dengan toleransi | Ya

<details>
<summary>Pembahasan</summary>

1. A/1 · Equal low membandingkan beberapa low pada skala sama.
2. C/2 · Selisih 0,06 melebihi ambang 0,05.
3. B/1 · Puncak setara berkaitan dengan area buy-side.
4. B/3 · Riwayat pembentukan dipertahankan, status kunjungan diperbarui.
5. A/1 · Chart menunjukkan ekstrem; tidak mengungkap jumlah order aktual.

</details>

