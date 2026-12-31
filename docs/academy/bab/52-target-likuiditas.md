# Bab 52 · Take Profit berbasis Liquidity
<!-- target-likuiditas@3 -->
<!-- materi-saja -->
> Memilih calon sasaran berdasarkan swing dan ruang harga, bukan memaksa rasio tertentu.

Dalam mapping ICT, area kandidat buy stop berada di atas high yang relevan, sedangkan area kandidat sell stop berada di bawah low yang relevan. Garis wick adalah harga acuan. Kita tidak melihat buku order stop sesungguhnya dari chart OHLC, sehingga jumlah maupun jarak pool tidak diketahui.

**Take Profit (TP)** adalah instruksi penutupan posisi. Peta Liquidity membantu memilih sasaran, tetapi belum otomatis menentukan harga order TP dan tidak menjamin price delivery.

## 52.1 Kandidat bawah pada skenario SELL

!illustration l7-target-sell

Bekukan chart M15 pada close 23.30 WITA tanggal 30 Desember. Harga terakhir 3546,192; low lokal 3540,145 pada candle 22.30 sudah terkonfirmasi, demikian pula low luar 3521,487 pada candle 21.15. Kedua acuan belum dikunjungi kembali pada snapshot tersebut.

Area biru di bawah masing-masing wick mewakili potensi sell stops (SSL). Calon acuan TP pertama dalam model yang memprioritaskan pool terdekat adalah 3540,145; calon lebih luas ada pada 3521,487. Jika model menempatkan order sedikit sebelum acuan, harga TP akan sedikit lebih tinggi daripada low tersebut untuk posisi SELL. Itu aturan pengelolaan yang harus ditentukan sebelumnya.

Andaikan hanya untuk hitungan, entry referensi 3546,192; SL 3559,397; TP acuan 3540,145. Jarak reward 6,047 dan risiko 13,205. Reward kotor hanya 0,46 kali risiko. Bila strategi demo mensyaratkan rasio minimum yang lebih besar, sasaran yang dekat ini bisa membuat rencana tidak layak. Jangan meloncat ke target jauh hanya agar rasio tampak menarik.

## 52.2 Kandidat atas pada skenario BUY

!illustration l7-target-buy

Diagram konsep menunjukkan high luar 112 dan high lokal 107 yang belum dikunjungi kembali. Harga acuan sekarang 104,9. Dalam model TP pertama terdekat, ada ruang 2,1 sampai high lokal 107. Potensi BSL justru berada di atas wick tersebut, bukan hanya pada garis.

Apabila target ternyata sudah dikunjungi oleh wick setelah acuan terbentuk, catat statusnya dan evaluasi ulang. Jika harga masih berada di tengah range, calon pool bisa berada di dua arah sekaligus. Struktur, lokasi dan narasi membantu memilih konteks; tidak semua tanda Liquidity adalah sasaran yang sesuai dengan ide.

## 52.3 Pisahkan sasaran dan hasil eksekusi

Untuk menghitung target, gunakan jarak dari harga entry yang direncanakan, biaya skenario keluar, spread serta kemungkinan slippage. TP untuk BUY biasanya diperiksa memakai harga Bid pada platform OTC yang sesuai, SELL memakai Ask. Candle menyentuh suatu garis tidak selalu membuktikan order telah terisi. Jurnal berdasarkan fill sesungguhnya, bukan hanya marker chart.
