# Bab 25 · Liquidity-to-Liquidity
<!-- lintasan-likuiditas@5 -->
<!-- evaluasi-level -->
> Menghubungkan asal pergerakan, reaksi, kandidat tujuan dan kondisi pembatalan dalam satu narasi.

## 25.1 Dari Satu Area ke Kandidat Area Lain

**Liquidity-to-Liquidity (L2L)** adalah cara membaca perjalanan harga dari satu pool yang dikunjungi menuju calon pool lain. Alih-alih menebak arah candle berikutnya, pelajari pool mana yang sudah dilalui, reaksi setelahnya, dan pool yang masih tersedia di depan harga. Model ini membantu membaca perjalanan harga, bukan menyatakan bahwa pasar wajib bergantian menuju BSL dan SSL.

!illustration l3-l2l-stage1

Pada M5 tanggal 30 Desember 2026, saat close 23.10, wick sudah masuk ke area buy stop di atas 3558,681 lalu close kembali di bawah pada 3553,210. Arsiran pool atas diberi status dikunjungi. Di bawahnya terdapat pool sell stop di bawah SSL internal 3540,145 yang saat itu belum dikunjungi kembali. Kita dapat mencatatnya sebagai kandidat untuk diamati jika penurunan berlanjut, bukan hasil yang sudah terjadi.

!illustration l3-l2l-stage2

Pukul 23.40 WITA, harga telah masuk ke pool di bawah SSL internal 3540,145, dengan low 3538,599 lalu close 3543,024 kembali di atas garis. BSL dan SSL lama telah dikunjungi. Ini adalah lintasan yang sudah dapat diamati dari atas ke bawah. ERL bawah dari range M15 3521,487 masih belum tercapai ketika chart berhenti pada waktu tersebut.

## 25.2 Tiga Cabang dari Peta yang Sama

!illustration l3-l2l-branches

Setelah reaksi di SSL, tiga skenario masih terbuka. Jika penutupan berikutnya menembus batas internal dan penurunan bertahan, kandidat ERL bawah dapat diperhatikan. Jika harga kembali menguat dan struktur lokal berubah, kandidat area di dalam range atau sisi atas yang masih utuh dapat dipertimbangkan. Jika bukti belum jelas, tidak memilih arah adalah keputusan yang sah.

Dalam model IRL menuju ERL, harga dapat bergerak dari area imbalance internal menuju ekstrem luar. Dalam model ERL menuju IRL, reaksi setelah mengambil ekstrem luar dapat kembali menuju bagian dalam. Perjalanan tersebut perlu bukti per candle, bukan sekadar panah prediksi.

## 25.3 Pembaruan Peta

!illustration l3-l2l-stage3

Kelanjutan nyata pada 23.50 menunjukkan close di bawah SSL internal. Penurunan kemudian masuk ke pool sell-side eksternal di bawah 3521,487 pada candle yang selesai 01.00. Peristiwa ini baru dapat dicatat setelah level dilewati, tidak berlaku pada snapshot 23.40. Kandidat yang telah dicapai diperbarui statusnya.

Narasi pemetaan yang baik mencantumkan timeframe, level asal, posisi harga, reaksi yang terbukti, kandidat berikutnya dan kondisi perubahan skenario. Dengan cara ini, catatan dapat diperiksa ulang tanpa harus menebak siapa pelakunya.

## Praktik · Evaluasi Level 3

Baca setiap chart berdasarkan keadaan pada waktu yang ditampilkan. Sebagian gambar adalah diagram konsep; sebagian memakai candle historis XAU/USD yang sudah tertutup. Pilih jawaban berdasarkan data pada soal.

1. Pada chart, arsiran X berada di atas swing high dan Y di bawah swing low. Di mana calon kumpulan buy stop? | X | Y | Tepat di badan candle
2. Pada chart, arsiran X berada di atas high terkonfirmasi, arsiran Y di bawah low. Order penutupan stop loss posisi SELL biasanya berkaitan dengan sisi mana? | Y | Keduanya selalu sama | X
3. Dua swing high terkonfirmasi pada 2500,00 dan 2500,08. Toleransi sudah ditetapkan 0,10. Bagaimana hubungan keduanya? | Exact EQH | Relatif setara | Tidak setara
4. Asia range selesai pukul 13.00 WITA dengan high 3556,587. Candle di luar sesi kemudian melewati nilai tersebut. Berapa Asia High periode selesai itu? | Tidak tersedia | 3556,587 | High candle baru
5. Range acuan 100–120. Level X berada pada 108 dan level Y pada 120. Bagaimana lokasi X? | Selalu ERL | Di luar range | Internal
6. Pada acuan high 3558,681, candle X mencapai high 3558,897 dan close 3553,210. Apa yang terjadi? | Close-break naik | Belum tersentuh | Sweep atas
7. Low lama 3540,145 dilewati oleh wick, close kembali di atasnya. Bila aturan kunjungan memakai ekstrem, status level lama bagaimana? | Sudah dikunjungi | Belum dikunjungi | Pasti semua order riil habis
8. Setelah penutupan di bawah acuan, tiga candle berikut masih close di bawah dan memperjauh low. Apa yang didukung bukti itu? | Ekspansi turun berlanjut | Harga pasti akan naik | Harga tidak pernah mencapai acuan
9. Struktur lokal bearish. Kandidat bawah X sudah dilewati, Y belum dicapai. Mana yang masih dapat dipertimbangkan sebagai kandidat fresh bawah? | X | X dan Y pasti fresh | Y
10. Chart berhenti pada 23.40 setelah sweep SSL, ERL bawah belum tercapai. Bolehkah menyatakan ERL pasti akan dicapai? | Tidak, tunggu bukti lanjutan | Ya bila ada wick | Ya

<details>
<summary>Pembahasan latihan</summary>

1. A · Calon buy stop berada di atas high; sell stop di bawah low.
2. C · Stop pemegang SELL biasanya berupa transaksi BUY, berkaitan dengan sisi BSL.
3. B · Selisih 0,08 lebih kecil dari toleransi, tetapi tidak nol.
4. B · Nilai ekstrem periode selesai tidak berubah karena candle di luar sesi.
5. C · 108 berada di antara kedua batas range.
6. C · High melewati acuan dan close kembali di bawahnya.
7. A · Ekstrem telah melewati level; jumlah order riil tidak diketahui.
8. A · Kelanjutan setelah penembusan mendukung pembacaan run, bukan jaminan masa depan.
9. C · X sudah dikunjungi; Y masih kandidat yang belum dicapai.
10. A · Pergerakan berikutnya belum diketahui pada waktu snapshot.

</details>

## Uji paham

1. Apakah OHLC saja membuktikan jumlah stop order di puncak? | Tidak | Ya | Ya bila M15
2. EQH yang berbeda 0,12 dengan toleransi 0,10 tergolong? | Tidak relatif setara | Selalu setara | Exact EQH
3. IRL dan ERL ditentukan terhadap apa? | Jam HP | Warna candle | Range acuan
4. Wick melewati SSL lalu close kembali di atasnya. Apa label satu candle yang sesuai? | Belum tersentuh | Sweep bawah | Close-break turun
5. DOL sudah dicapai oleh harga. Apa yang dilakukan selanjutnya? | Pasti ambil posisi lawan | Catat status dan nilai reaksi | Jadikan tujuan fresh lagi

<details>
<summary>Jawaban</summary>

1. A/1 · Chart harga bukan buku order lengkap.
2. A/3 · Selisih melebihi toleransi yang sudah ditetapkan.
3. C/1 · Lokasi internal atau eksternal bergantung pada range.
4. B/2 · Low melewati batas tetapi close kembali di atas.
5. B/3 · Kandidat sudah dikunjungi, reaksi berikutnya perlu evaluasi.

</details>

