# Bab 65 · Continuation, reversal, invalidated dan missed
<!-- kelanjutan-pembalikan@1 -->
> Bedakan skenario kelanjutan dari pembalikan pada skala yang tepat, lalu akhiri tiket dengan alasan yang benar ketika syaratnya tidak lagi berlaku.

## Dua cerita yang tampak sama di M5

Pada suatu contoh, harga menyapu low kecil di POI BUY, menutup kembali di atas pemicu dan membentuk displacement naik. H4 dan H1 bullish. Konfirmasi lokal mendukung kelanjutan arah besar: *continuation* setelah pullback. Pada contoh lain, bentuk M5 hampir sama, tetapi H4 dan H1 bearish. Konfirmasi M5 naik adalah perubahan lokal; bisa berupa koreksi, atau tahap awal pembalikan yang belum dibuktikan pada HTF.

Dengan demikian **reversal** bukan sekadar satu candle yang berlawanan arah. Tentukan struktur yang benar-benar berubah, level yang dipatahkan, dan waktu bukti. Sebuah model reversal lengkap dapat memerlukan konteks HTF, sapuan ekstrem penting, perubahan struktur dan dorongan, lalu peluang retest. Tidak ada kewajiban memasukkan semua variasi model ke strategi yang sama. Jika modelmu hanya continuation searah HTF, kesempatan reversal yang terlihat bagus tetap di luar SOP.

## Tiket tunggu memiliki tiga kemungkinan

Simulasi setelah konfirmasi BUY: harga tunggu 2497,40, batas jauh POI 2495, stop rencana 2494,78, TP1 2504,30 yang masih utuh. Tiket belum terisi.

| Cabang terpisah | Bukti baru | Status rencana |
|---|---|---|
| A | low 2497,50, high 2501 | Menunggu; tidak menyentuh harga |
| B | high 2504,30, low 2498 | Missed, target dicapai lebih dahulu |
| C | low 2495,00, tepi jauh POI tersentuh | Invalidated menurut aturan zone yang melepas saat full fill |

Pada A, jangan menandai fill bila harga hanya dekat. Pada B, harga mencapai tujuan tanpa menyentuh entry. Skenario yang kita rencanakan berlangsung tanpa partisipasi kita. Catat **missed**, bukan loss dan bukan trade profit imajiner. Jika beberapa menit kemudian harga turun ke 2497,40, jangan menghidupkan tiket lama: target awal sudah dikunjungi. Evaluasi rencana baru bila syaratnya tersedia.

Pada C, zone tidak lagi layak menurut aturan tiket (jangan samakan invalidasi area dengan stop order yang sudah aktif). Jika konfirmasi HTF berubah, range patah, data rusak atau waktu tunggu yang disepakati habis, rencana juga dapat berakhir sesuai definisinya. Posisi yang belum pernah terisi tidak mengalami P/L perdagangan; biaya atau ketentuan order tersendiri harus dilacak jika memang berlaku.

Ketika satu candle menyentuh kedua entry dan target/stop sementara tiket belum terisi, OHLC saja sering tidak membuktikan urutan intrabar. Catat ambigu atau pakai aturan konservatif yang telah ditetapkan sebelum uji. Jangan memilih urutan yang memberi hasil terbaik setelah melihat candle.

## Tidak ada setup atau setup terhalang?

Saat tidak ada POI valid dan data lengkap, keadaan bisa disebut *no setup*. Pada skenario lain, struktur sudah terkonfirmasi tetapi risiko atau tujuan tidak lolos, sehingga belum ada rencana yang layak. Pada skenario lain lagi, berita/data/limit harian menjadi penghalang. Ketiganya berbeda.

Nama status aplikasi bisa berubah antarrilis; jelaskan bukti. Market tutup bukan berarti pola teknikal gagal. Tidak perlu menghasilkan sinyal untuk setiap jam; abstain yang benar juga keputusan valid.

## Praktik · Putuskan tanpa memaksa

Rencana SELL tunggu 120, TP1 112, batas jauh POI 124, SL 125. Aturan latihan batal bila tepi jauh terkena sebelum fill; semua cabang terpisah.

1. High 119,8 low 115. Status? | Sudah terisi | Missed | Menunggu
2. High 119 low 112. Status? | Terisi | Invalidated karena stop | Missed
3. Harga kemudian ke 120 setelah TP1 tercapai tanpa fill. Tindakan? | Hidupkan tiket lama | Nilai ulang, tiket sebelumnya sudah berakhir | Pasti menang
4. Zona telah dinyatakan invalid sebelum entry. Apakah ada SL tercatat untuk posisi ini? | Tidak | Ya selalu | Ya jika wick tinggi
5. M5 bullish di dalam H4/H1 bearish. Apakah membuktikan reversal HTF? | Belum | Ya karena arah kecil naik | Ya

<details>
<summary>Pembahasan</summary>

1. C · High belum mencapai 120, target juga belum.
2. C · Target 112 tercapai sebelum entry; rencana lama missed.
3. B · Target awal telah digunakan sebagai tujuan, perlu penilaian baru.
4. A · Posisi belum terbuka.
5. A · Kejadian lokal belum mematahkan acuan H4/H1.

</details>

## Uji paham

1. Continuation setelah pullback M5 berarti? | Target pasti | Skenario gerakan searah konteks yang relevan | Semua reversal kecil
2. Harga mendekati entry namun tidak menyentuh. Status? | Trade loss | Menunggu atau terlewat sesuai bukti berikutnya | Profit
3. Entry dan TP disentuh dalam satu OHLC, urutan tidak diketahui. Apa pencatatan jujur? | Ambigu atau aturan konservatif yang ditetapkan | Selalu TP | Selalu entry dulu
4. Data tidak valid dan order belum masuk. Apakah sama dengan perdagangan yang sudah rugi? | Ya | Ya jika harga turun | Tidak
5. Model continuation tetapi muncul reversal di luar kriteria. Tindakan? | Tidak memaksakan entry di luar SOP | Ganti strategi seketika | Gandakan lot

<details>
<summary>Pembahasan</summary>

1. B/1 · Sebut skala struktur yang menjadi acuan.
2. B/2 · Kontak belum terjadi.
3. A/2 · OHLC tidak menunjukkan urutan pasti; jangan optimistis sesudah melihat hasil.
4. C/3 · Data terhalang bukan loss transaksi.
5. A/1 · Uji satu sistem secara konsisten.

</details>

