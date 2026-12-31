# Bab 15 · Valid Break, Wick Break dan False Break
<!-- bukti-break@3 -->
<!-- materi-saja -->
> Membedakan sentuhan, sapuan wick, penembusan close dan penembusan yang gagal.

Garis swing adalah titik acuan untuk membaca pergerakan harga. Ketika harga mencapai garis, kita harus membedakan apakah ekstrem saja yang melampaui garis, atau candle benar-benar tertutup di sisi lainnya.

## 15.1 Sentuhan, Wick Break dan Close Break

Sentuhan terjadi ketika high atau low mencapai garis tanpa melewatinya. Wick break terjadi ketika ekstrem melewati garis, tetapi close berada kembali di sisi asal atau tepat pada garis. Close break terjadi ketika close candle tertutup melewati garis secara ketat.

!illustration l2-break-compare

Pada garis atas, gunakan high dan close. Pada garis bawah, gunakan low dan close. Tidak ada close-break jika close tepat pada garis. Bila candle masih berjalan, label close-break belum dapat dikunci.

## 15.2 Membaca Bukti pada Chart Historis

!illustration l2-break-historical

Perhatikan acuan low M15 di 3540,145. Candle mulai 23.30 turun sampai 3538,599, namun close 3540,747 kembali di atas garis. Wick telah melewati acuan tetapi close belum patah. Candle mulai 23.45 menutup pada 3537,700 di bawah garis; close-break M15 baru diketahui ketika candle itu selesai pukul 00.00 WITA.

Wick break pada level swing yang relevan dengan penolakan dapat menjadi tanda sweep atau SFP. Namun tidak setiap wick acak merupakan Liquidity Sweep yang penting. OHLC juga tidak membuktikan berapa banyak stop order yang telah terpicu. Level 3 membahas konteks Liquidity.

## 15.3 Penembusan yang Kemudian Gagal

False break atau failed break menggambarkan keadaan ketika harga yang sebelumnya terlihat berhasil menembus level kemudian tidak mampu mempertahankan penembusan tersebut berdasarkan aturan yang ditentukan. Salah satu kriteria sederhana adalah candle berikutnya menutup kembali di sisi asal.

!illustration l2-failed-break

Pada chart M5, swing high 3522,697 milik candle 01.05 telah terkonfirmasi pukul 01.15. Candle 02.25 close di 3523,163; candle 02.30 close kembali di bawah acuan, yakni 3521,478. Dengan kriteria satu candle berikutnya, kegagalan baru dapat dicatat pukul 02.35. Penembusan awal tetap dicatat sebagai peristiwa yang sudah terjadi, bukan dihapus setelah harga kembali.

## 15.4 Kejadian Break dan Kualitas Break

Penembusan close yang sah secara aturan harga belum tentu memiliki kualitas yang sama dengan dorongan kuat. Close tipis di luar level menunjukkan bahwa perbandingan harga telah terpenuhi; penilaian displacement merupakan pemeriksaan lain.

Setiap orang perlu menggunakan aturan yang konsisten sebelum membaca chart. Jangan mengubah definisi break dan false break setelah melihat hasil harga. Dengan demikian kita dapat membedakan apa yang diketahui sekarang dari apa yang baru diketahui kemudian.
