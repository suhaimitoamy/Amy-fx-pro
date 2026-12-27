# Bab 21 · Internal Range Liquidity dan External Range Liquidity
<!-- irl-erl@1 -->
> Bedakan lokasi di dalam, di tepi, serta di luar range acuan; hubungkan area internal dan sasaran luar tanpa mengubah batas sesuka hati.

## Di bawah harga belum tentu di luar range

Bayangkan chart XAU/USD dengan rentang M15 yang telah diberikan: batas bawah 2460, batas atas 2480. Harga sekarang 2468. Kamu menemukan low M5 2465,20, PDL 2457, dan high M5 2474,60. Low M5 dan PDL sama-sama berada di bawah harga sekarang. Apakah keduanya berada di luar range?

Tidak. Low 2465,20 masih di antara 2460 dan 2480, PDL 2457 berada di bawah batas bawah. Posisi terhadap harga terakhir berbeda dengan posisi terhadap **range**.

| Harga | Asal | Lokasi dalam range 2460–2480 |
|---|---|---|
| 2485 | High sesi lama | Di luar atas |
| 2480 | High batas M15 | Tepi atas |
| 2474,60 | Swing high M5 | Interior |
| 2468 | Harga kini | Interior |
| 2465,20 | Swing low M5 | Interior |
| 2460 | Low batas M15 | Tepi bawah |
| 2457 | PDL | Di luar bawah |

Kita belum belajar memilih dealing range secara mandiri; bab berikutnya memperdalam anchor. Untuk latihan ini cukup gunakan dua batas yang sudah diberikan. Harga di dalam memenuhi 2460 < harga < 2480. Nilai tepat 2460 atau 2480 merupakan tepi. Tidak boleh menggeser batas ke 2457 hanya karena letak PDL lebih bawah.

## Apa sebenarnya yang disebut IRL dan ERL?

Dalam model liquidity-to-liquidity ICT, **Internal Range Liquidity (IRL)** sering merujuk ke ketidakseimbangan internal (misalnya Fair Value Gap/FVG) di dalam range, yang dapat menarik retracement atau menjadi area reaksi. **External Range Liquidity (ERL)** merujuk sisi luar range: stop potensial di sekitar atau melampaui high/low yang menjadi batas. Sumber pengajaran terkadang juga menyebut swing internal sebagai likuiditas internal. Academy memisahkan dua penggunaan agar kamu tidak bingung.

- Secara lokasi, level swing di antara batas adalah internal. BSL kecil dan SSL kecil dapat dipetakan di bagian dalam. Tidak semua garis internal adalah FVG.
- Dalam model IRL→ERL, IRL dapat berupa area imbalance di dalam range, bukan selalu satu titik harga. FVG dan OB akan dipelajari pada Level 5.
- ERL high/low kerap dipetakan pada batas range sebagai garis acuan; likuiditas eksternal dapat berada di luar batas itu, seperti PDH di 2485. Jangan menyamakan setiap garis luar sebagai anchor range.

Misalnya H4 range 2420–2480, M15 range 2460–2475. Harga 2478 adalah interior H4, tetapi di luar M15. Kalau ada gap internal pada H4 di sekitar harga itu, deskripsi lokasi tidak kontradiktif. Kita sedang menjawab dua pertanyaan dengan dua rentang. Nanti kita pelajari nested dealing ranges.

## Lokasi berbeda dengan status ketersediaan

Low 2465,20 adalah interior. Jika harga telah turun menyentuhnya dan kembali naik, ia tetap secara geometris berada di dalam 2460–2480. Tetapi bukan lagi titik fresh yang belum tersentuh. Ketika harga ekstrem mencapai ERL Low 2460 dan kembali ke dalam, garis itu masih bisa dipertahankan sebagai batas historis range jika menurut aturan close range belum patah. Ia tidak otomatis menjadi target fresh untuk kedua kalinya.

Dua lapisan informasi harus tetap dipisah:
(1) asal level, misalnya Asia Low, PDH, SSL M5; (2) lokasi dan status pada range yang dipilih. Asia Low di interior tetap bernama Asia Low. Tidak perlu mengubah asal level menjadi IRL hanya karena berada di dalam.

Dengan range 2460–2480, jika candle M15 low 2459,80 dan close 2462,30, batas bawah sudah dilewati tetapi close kembali ke dalam. Jika close 2459,90, acuan range patah secara penutupan. Jangan langsung memindah anchor ke low 2459,80 tanpa menunggu pembentukan range baru sesuai definisinya. Pembesaran chart pun tidak mengubah lokasi.

## Praktik · Peta dua kerangka acuan

Range A 2460–2480. Range B 2454–2476. Semua angka simulasi.

1. Level 2460 terhadap A? | Interior | Tepi bawah | Di luar
2. Level 2457 terhadap B? | Interior | Di luar | Tepi bawah
3. PDL 2457 terhadap A? | Tepi bawah | Interior | Di luar bawah
4. Low 2465,20 di A telah tersentuh. Apakah lokasi geometrisnya tiba-tiba menjadi luar? | Tidak | Ya | Ya bila close turun
5. Jika low A tertembus oleh wick namun close kembali 2462, apakah batas otomatis reset? | Ya langsung | Selalu menjadi range baru | Tidak menurut konvensi close

<details>
<summary>Pembahasan dua rentang</summary>

1. B · Nilainya tepat pada batas bawah A.
2. A · 2454 < 2457 < 2476.
3. C · 2457 lebih rendah dari 2460.
4. A · Status kunjungan berbeda dari lokasi.
5. C · Acuan historis masih memberi konteks; status telah dikunjungi.

</details>

## Uji paham

1. Sebuah FVG di dalam range sering dibahas sebagai? | ERL high otomatis | PWH pasti | Area IRL dalam model imbalance
2. Range 100–120, level 120 berada di? | Tepi atas | Interior | Di luar atas
3. Harga kini 110, SSL 105. Apa yang diperlukan untuk menyebutnya interior? | Selalu interior karena di bawah | Harus ada candle hijau | Pasangan batas yang menjepit 105
4. High batas sudah dilampaui. Apakah boleh menyebutnya belum dikunjungi? | Tidak | Ya jika harga balik | Ya jika ganti zoom
5. PDL berada di dalam range. Nama asal yang tepat? | Harus diubah menjadi BSL | PDL, lokasi interior | Harus dipindah ke batas bawah

<details>
<summary>Rangkuman interpretasi</summary>

1. C/2 · IRL dalam model tersebut sering berkaitan dengan ketidakseimbangan internal.
2. A/1 · Tepat pada batas atas.
3. C/1 · Lokasi memerlukan dua batas, bukan hanya harga kini.
4. A/3 · Riwayat kunjungan tidak hilang saat harga kembali.
5. B/3 · Asal periode dan lokasi berbeda.

</details>

