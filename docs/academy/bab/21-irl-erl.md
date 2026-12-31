# Bab 21 · Internal Range Liquidity dan External Range Liquidity
<!-- irl-erl@4 -->
<!-- materi-saja -->
> Membedakan letak liquidity di dalam dan di luar range yang sama.

## 21.1 Tentukan Batas Range Terlebih Dahulu

Sebelum menyebut sebuah level internal atau eksternal, tentukan range yang sedang dipakai. Dalam bab ini kita belum memilih anchor secara mandiri; dua batas acuan sudah diberikan.

!illustration l3-range-map

Pada chart historis M15 tanggal 30 Desember 2026, low 3521,487 dan high 3558,897 menjadi dua batas range untuk latihan. Setelah candle 23.15 ditutup pukul 23.30, high acuan sudah terkonfirmasi. Pool buy-side eksternal berada di atas 3558,897 dan pool sell-side eksternal di bawah 3521,487. Low 3540,145 adalah swing interior; calon sell stop berada tepat di bawah low tersebut, masih di dalam range luas.

## 21.2 IRL dan ERL

**Internal Range Liquidity (IRL)** dalam model ICT sering mengacu pada ketidakseimbangan harga di dalam range, misalnya Fair Value Gap (FVG). Sebagian materi juga menyebut swing internal sebagai liquidity internal. Perlu membedakan lokasi sebuah swing dengan area imbalance; tidak semua garis internal adalah FVG.

**External Range Liquidity (ERL)** adalah sisi di luar batas range: pool buy stop di atas high range dan sell stop di bawah low range. Sebutkan range mana yang dimaksud. Swing interior memang dapat memiliki stop pool sendiri, tetapi dalam model IRL–ERL, FVG adalah area ketidakseimbangan yang berbeda dari kumpulan stop pada swing. Jangan menyebut garis FVG sebagai stop pool.

!illustration l3-irl-gap

Dalam data M15 yang sama, terdapat area ketidakseimbangan bullish antara high candle 21.30 sebesar 3531,172 dan low candle ketiga 22.00 sebesar 3538,166. Area ini baru diketahui saat candle 22.00 selesai pukul 22.15 WITA dan berada di dalam batas range. Pada gambar, ungu muda menandai FVG; arsiran pool eksternal terletak di luar batas atas/bawah. FVG dapat menjadi area retracement, sedangkan ERL adalah kandidat sisi luar. Definisi FVG akan dipelajari lebih dalam pada level berikutnya yang membahas area harga; di sini fokusnya adalah letak area terhadap range.

!illustration l3-nested

Satu harga dapat berada di luar range lokal namun tetap di dalam range yang lebih luas. Pada ilustrasi dua range, harga 2478 melampaui batas atas range kecil 2475, tetapi masih berada di dalam range besar 2420–2480. Selalu sebutkan range acuan sebelum menuliskan IRL dan ERL.

## 21.3 Lokasi Tidak Sama dengan Status

Swing low di bagian dalam yang telah dilewati tetap berasal dari interior, tetapi statusnya bukan lagi belum dikunjungi. Jika harga menyapu batas bawah range dan kembali ke dalam, batas itu masih dapat dipertahankan sebagai riwayat jika aturan range menggunakan close-break.

!illustration l3-internal-visited

Pada contoh nyata selanjutnya, wick M5 23.35 masuk ke calon sell stop di bawah low internal 3540,145. Candle kembali close 3543,024 di atasnya. Level internal lama sudah dikunjungi, tetapi batas bawah range luas 3521,487 pada saat itu belum dicapai. Inilah alasan status dan lokasi tidak boleh dicampur. Jangan memindahkan anchor hanya karena sudah ada swing lain atau karena sebuah level tersentuh.

