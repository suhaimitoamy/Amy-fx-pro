# Bab 38 · Fresh, Tested, Mitigated dan Invalidated
<!-- status-zona@3 -->
<!-- materi-saja -->
> Memantau perubahan riwayat area sesuai waktu dan tingkat kunjungan.

## 38.1 Status menjelaskan apa yang sudah terjadi

Zona bukan hanya kotak berwarna hijau atau merah. Setelah terbentuk, ia mempunyai riwayat sendiri. FVG baru tersedia setelah candle C3 selesai; OB tersedia setelah penembusan yang memenuhi definisi. Sentuhan sebelum pembentukan tidak dihitung sebagai retest.

Istilah yang kita pakai:

- Fresh: belum ada kunjungan setelah zona tersedia.
- Tested: sudah disentuh, termasuk ketika wick tepat mencapai batas dekat.
- Partial fill: harga masuk sebagian zona, belum mencapai batas jauh.
- Full fill: harga mencapai batas jauh jika datang dari sisi reaksi yang dimaksud.
- Invalidated atau retired: area tidak lagi memenuhi aturan pemantauan yang ditetapkan.

Mitigated sering dipakai dalam komunitas ICT dengan pengertian yang berbeda. Dalam catatan ini, sebut juga partial atau full fill supaya jelas berapa jauh area telah dikunjungi. OHLC tidak membuktikan seluruh order nyata telah selesai.

## 38.2 Dari fresh sampai gagal pada chart

!illustration l5-status-real

Kita kembali ke bullish FVG M15 3531,172–3538,166 dari Bab 35. Lihat setiap panel berdasarkan candle yang telah selesai saja.

Pada 23.45, low 3538,599 masih di atas tepi dekat 3538,166. Gap masih fresh. Pada 00.00, low 3534,984 memasuki area. Kunjungan pertama mengisi sebagian celah, tetapi belum melewati CE 3534,669 atau tepi bawah 3531,172.

Pada close 00.15, low 3526,577 mencapai bahkan melewati tepi jauh 3531,172. FVG sudah full fill. Close 3526,964 juga berada di bawah seluruh zona, sehingga sisi bullish gagal jika mengikuti aturan penutupan di luar tepi jauh. Bila harga hanya menyapu tepi jauh lalu menutup kembali di dalam, full fill tetap tercatat walaupun aturan invalidasi berdasarkan close belum terpenuhi.

## 38.3 Beberapa candle bisa merupakan satu kunjungan

!illustration l5-status-visits

Pada diagram, zona SELL 100–104 telah tersedia sebelum lima candle. Candle kedua dan ketiga sama-sama masuk dari bawah. Jika satu kunjungan dihitung sebagai rangkaian candle berturut-turut yang bersinggungan, keduanya hanya satu rangkaian.

Candle keempat memiliki high 99,8, sepenuhnya di bawah zona. Candle kelima masuk lagi. Inilah kunjungan kedua. Model yang menerima maksimal satu rangkaian kunjungan dapat melepas zona dari daftar utama saat kunjungan kedua. Itu aturan penyaringan, bukan hukum bahwa zona tidak bisa bereaksi lagi.

Setiap area punya batas dan jam pembentukan berbeda. OB dan FVG yang bertumpang tindih tidak otomatis memiliki status yang sama. Catat timeframe pemantauan dan pastikan data tidak putus sebelum menilai riwayat.
