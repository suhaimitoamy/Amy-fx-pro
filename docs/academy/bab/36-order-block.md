# Bab 36 · Order Block dan Mean Threshold
<!-- order-block@1 -->
> Temukan candle berlawanan yang berkaitan dengan dorongan penembus struktur, tetapkan batas dan waktu ketersediaannya.

## Jangan mulai dari kotak berwarna

Saat membaca OB, kesalahan paling umum adalah menandai semua candle merah sebelum kenaikan sebagai bullish order block. Coba mulai dari pertanyaan yang berbeda: **gerakan mana yang mematahkan struktur**, dan candle berlawanan arah apa yang menjadi kandidat asal gerakan?

Dalam model Order Block (OB) yang kita pelajari, bullish OB merupakan candle turun terakhir yang relevan sebelum dorongan naik menembus struktur; bearish OB merupakan candle naik terakhir sebelum dorongan turun menembus struktur. Ada definisi referensi yang lebih rinci, seperti sweep, displacement dan posisi area. Kita perlu membedakan pemilihan diskresioner dan konvensi perangkat lunak.

Simulasi M15. Low 2479 sudah terkonfirmasi sebagai acuan; high lawan 2485,80 terkonfirmasi saat 14.15. Gunakan jendela pencarian yang sesuai model lokal (dari satu candle sebelum origin hingga sebelum candle penembus).

!chart 2482.6/2483/2480/2481 2481/2485.8/2480.6/2484 2484/2485/2482.4/2483 2483/2483.5/2477.5/2478

Candle terakhir menutup 2478 di bawah struktur 2479. Jika kita mencari bearish OB, candle pertama sebelum break dari kanan memiliki open 2484 close 2483: sudah turun. Ia bukan candle naik yang dicari. Mundur satu lagi: open 2481, close 2484 — candle naik. High 2485,80, low 2480,60. Itulah kandidat kotak bearish.

Pada konvensi Amy FX Pro yang mengambil rentang penuh sumbu, OB berada di 2480,60–2485,80, dan penutupan candle pematah harus melewati tepi bawah untuk SELL (untuk BUY melewati tepi atas). Close 2478 lebih rendah dari 2480,60; syarat tersebut terpenuhi. Waktu ketersediaan kotak ketika candle pematah selesai, bukan ketika candle kandidat itu terjadi.

Jika tidak ada candle berlawanan dalam jendela yang sah, jangan mencari tanpa batas. Jika kandidat terakhir gagal karena close penembus tidak melampaui tepi jauhnya, jangan menggantinya dengan candle lama yang lebih mudah ditembus hanya agar selalu mendapat kotak.

## Mengapa origin dan OB bisa berbeda?

Origin struktur dapat menjadi swing low/high yang memulai impuls. Candle terakhir berlawanan mungkin terjadi sesudah origin, tetapi sebelum break. Misalnya BUY origin low 2436, candle turun terakhir memiliki low 2438 dan high 2443,80, garis break high 2443,20. Jika close penembus 2443,60, ia sah melampaui 2443,20, tetapi belum melewati high kandidat OB 2443,80. Menurut konvensi ketat tadi, OB belum lulus. Jika close 2443,90, kedua syarat terpenuhi.

Ini alasan untuk mencatat garis struktur, origin, dan batas OB terpisah. Model lain mungkin memilih body, candle tertentu atau base yang berbeda. Kita tidak dapat menyimpulkan bahwa ada ukuran order institusi tertentu yang belum terisi hanya karena candle yang ditandai terbentuk. Kita menggunakan pola harga sebagai kemungkinan area reaksi.

## Mean Threshold (MT)

Titik tengah kotak 2480,60–2485,80 adalah (2480,60 + 2485,80) ÷2 = 2483,20. Dalam sebagian materi ICT, titik tengah ini disebut **Mean Threshold**. Ia membantu memantau seberapa dalam harga memasuki area OB. Sebagian model mengharapkan kualitas penolakan sebelum candle close lebih dalam dari MT; model lain memakai batas sumbu penuh. Tentukan definisi sebelum latihan dan jangan menjamin pembalikan pada 50%.

OB bisa terbentuk sebelum FVG pada gerakan yang sama. Break candle kedua selesai 14.30; jika FVG baru lengkap setelah candle ketiga pada 14.45, kedua area baru sama-sama tersedia setelah 14.45. Sentuhan di 14.30–14.45 bisa merupakan kunjungan OB, tetapi belum retest FVG yang baru terbentuk.

## Praktik · Cari satu kandidat pada dorongan BUY

Tabel ilustratif. Swing high yang akan dipatahkan 108, origin 100, semua candle sebelum penembus sudah selesai.

| Candle | Open | High | Low | Close |
|---|---:|---:|---:|---:|
| A | 102 | 103 | 100 | 101 |
| B | 103 | 105 | 102 | 104 |
| C | 106 | 109 | 104 | 105 |
| D | 105 | 111 | 104,5 | 110 |

1. Candle turun terakhir sebelum D? | B | C | A
2. Batas calon OB C (rentang penuh)? | 100–103 | 105–106 | 104–109
3. Apakah close D melewati high struktur dan batas atas OB? | Tidak keduanya | Ya | Tidak, hanya struktur
4. Mean Threshold calon C? | 106,5 | 109 | 105
5. Bila D alternatif close 108,5 (tetap <109), apakah lulus OB model tadi? | Ya jika body naik | Ya | Tidak

<details>
<summary>Periksa candle terakhir, bukan sembarang warna</summary>

1. B · C adalah candle bearish terbaru sebelum penembusan naik.
2. C · Low 104 dan high 109.
3. B · Close 110 >108 dan >109.
4. A · (104+109)÷2=106,5.
5. C · Close-break struktur ada, tetapi tepi atas OB belum dilewati.

</details>

## Uji paham

1. Untuk bearish OB pada model ini, cari candle apa? | Turun terbesar | Naik terakhir yang relevan | Selalu doji
2. Candle terpilih tersedia sebagai OB setelah? | Candle OB dibuka | Break valid yang memenuhi aturan | Wick pertama terbentuk
3. Origin gerak selalu candle OB yang sama? | Tidak | Ya | Ya jika bearish
4. Batas penuh OB 98–102, MT? | 98 | 102 | 100
5. Apakah OB membuktikan order tersembunyi institusi tertentu? | Ya jika volume tidak terlihat | Ya | Tidak

<details>
<summary>Pembahasan</summary>

1. B/1 · Candle lawan arah relevan dengan gerakan penembus.
2. B/1 · Kandidat menjadi area setelah bukti break sesuai definisi.
3. A/2 · Keduanya memiliki fungsi berbeda.
4. C/3 · Titik tengah kotak.
5. C/2 · OHLC tidak menampilkan order tersembunyi aktual.

</details>

