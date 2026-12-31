# Bab 62 · Model M5: MSS, Displacement dan Close
<!-- model-m5@3 -->
<!-- materi-saja -->
> Membedakan penembusan struktur, kualitas dorongan, dan kelayakan eksekusi.

Model M5 memberi respons lokal ketika harga telah mencapai area pada M15. Agar keputusan dapat diuji, kita mendefinisikan apa yang dimaksud konfirmasi, kapan ia diketahui, dan apakah risiko setelah itu masih masuk akal.

## 62.1 Bukti yang diperlukan

Pertama, konteks dan POI telah tersedia sebelum kontak. Kedua, swing pemicu terkonfirmasi dan sesuai rangkaian lokal. Ketiga, candle M5 menutup di luar pemicu dari sisi asal. Keempat, ada displacement sesuai kriteria model yang ditetapkan.

Close tepat pada pemicu belum melewatinya secara ketat. Wick yang sudah melewati pemicu ketika candle masih berjalan juga belum membuktikan close-break.

Dalam satu konvensi latihan terukur, displacement harus searah penembusan, dengan body minimal 0,7×ATR14 sebelum candle, body minimal 60% dari high–low, dan sumbu sisi tujuan maksimal 25% dari rentang. Ini parameter contoh untuk uji konsisten, bukan hukum universal ICT. ATR dihitung dari timeframe yang sama dan tanpa memasukkan candle penembus yang sedang diuji.

!illustration l8-m5-quality

Pada close 02.20, harga 3520,358 menembus high 3520,027. Body 1,117; rentang 2,153, proporsi body 51,88%; sumbu atas 29,82%. Dalam contoh aturan tadi, candle gagal proporsi dan tail.

Pada close 02.45, harga 3528,537 menembus high 3523,564 yang sudah terkonfirmasi pada 02.40. Body 5,732 dari rentang 6,678 (85,83%), sumbu atas 14,17%. Dengan contoh ATR14 sebelum candle sekitar 2,943 (seed historis terbatas mulai 30 Desember 23.00, lalu pemulusan Wilder), body lebih besar dari 0,7×ATR. Ini break lanjutan M5 (BOS jika struktur lokal sudah bullish) dengan dorongan yang memenuhi contoh kriteria; bukan displacement yang dapat ditambahkan ke peristiwa 02.20.

## 62.2 Kontak dan break mempunyai urutan

!illustration l8-m5-chronology

Pada diagram pertama, zona telah tersentuh sebelum candle penembus. Pada diagram kedua, satu candle memiliki low yang mencapai POI serta close di atas garis. Low 103,5 pasti sudah terjadi ketika candle akhirnya close 108,2. Jadi kontak mendahului close, tetapi OHLC saja tidak menunjukkan apakah kontak mendahului lintasan intrabar pertama di atas pemicu.

Model ketat di bab ini mensyaratkan kontak pada candle sebelumnya yang sudah selesai. Diagram kedua tidak memenuhi syarat tersebut. Jika model mengizinkan kontak dan break pada candle sama, harus punya definisi pengujian yang sesuai dengan data. Tidak boleh mengarang urutan atau menggabungkan dua candle sebagai displacement yang sama.

## 62.3 Konfirmasi adalah bagian bukti, bukan izin entry

Setelah close-break dan displacement, nilai tujuan Liquidity yang belum dikunjungi, risiko struktural, biaya dan ruang untuk TP. Model mungkin memilih menunggu retracement atau menolak rencana walaupun bentuk candle menarik. Tidak ada kewajiban mengejar candle terakhir.

Rujukan konsep struktur dan FVG: The Inner Circle Trader, 2022 ICT Mentorship Episode 3 dan Episode 6. Parameter kuantitatif di atas adalah aturan latihan Academy, bukan kutipan aturan penggunaannya secara universal.
