# Bab 17 · Dasar likuiditas
<!-- likuiditas@1 -->
> Jelaskan mengapa harga eksekusi dapat berbeda dan mengapa ekstrem chart hanya merupakan kandidat lokasi order, bukan bukti jumlah order.

## Mengapa harga berubah ketika orang membeli?

Bayangkan kamu datang ke penjual emas dengan maksud membeli empat unit. Penjual pertama memiliki empat unit di harga 100. Penjual kedua memiliki satu unit di harga 100. Unit berikutnya yang tersedia harganya 101, lalu masih ada beberapa di 102.

Jika kamu hanya membeli satu unit, harga terbaik pada kedua penjual sama. Jika ingin membeli semua empat unit sekaligus, hasilnya berbeda. Lihat tabel sederhana berikut. Angka ini simulasi buku penawaran, bukan data transaksi XAU/USD yang sebenarnya.

| Harga jual per unit | A tersedia | B tersedia |
|---|---:|---:|
| 100 | 5 | 1 |
| 101 | 5 | 1 |
| 102 | 5 | 3 |

Di A semuanya dapat dibeli di harga 100, total 400. Di B kamu mendapat satu di 100, satu di 101 dan dua di 102. Totalnya 405, rata-rata 101,25. Harga yang pertama terlihat sama, namun kemampuan memperoleh ukuran transaksi pada harga tersebut berbeda.

**Likuiditas** dalam pengertian pasar adalah kemudahan melakukan transaksi dalam ukuran tertentu tanpa terlalu menggeser harga atau mengeluarkan biaya besar. Kedalaman di tiap harga, spread, kecepatan order masuk/keluar dan kondisi sesi turut berpengaruh. Jika likuiditas tipis, ukuran transaksi yang sama bisa memerlukan beberapa harga atau mengalami slippage. Jangan tertukar antara likuiditas dan volume: volume yang sudah dicatat adalah transaksi yang terjadi, sedangkan kedalaman menunjukkan penawaran yang tersedia saat itu.

## Apa yang dimaksud ketika trader ICT berkata “likuiditas di atas high”?

Trader tidak selalu mempunyai tampilan seluruh order pasar. Di XAU/USD retail, kamu sering melihat feed harga dari penyedia tertentu, bukan buku order global yang lengkap. Dari chart, kita memperkirakan area yang berpotensi menarik transaksi berdasarkan perilaku trader yang umum.

Seorang SELL yang melindungi risiko mungkin menempatkan buy stop untuk menutup posisi ketika harga naik melewati puncak. Seorang BUY mungkin menempatkan sell stop di bawah lembah. Trader breakout juga dapat menggunakan stop order dekat batas yang sama untuk membuka posisi baru. Karena banyak orang memperhatikan puncak dan lembah, area sekitarnya masuk daftar calon likuiditas dalam pemetaan ICT.

Tidak berarti seluruh stop di pasar dipasang pada satu angka. Tidak berarti pihak besar pasti sengaja mengejar posisi kamu. Jika harga mencapai area tersebut, order yang memenuhi syarat dapat aktif; dengan transaksi lawan yang tersedia, mereka bisa terserap atau harga bisa terus bergerak jauh. Chart saja tidak menunjukkan siapa yang melakukan transaksi atau apa niatnya.

## Apa yang bisa kita buktikan dari sebuah chart?

Misalnya swing low 2478,00 sudah terkonfirmasi. Sampai saat ini candle berikutnya memiliki low terendah 2478,50. Jarak terdekat harga ke low acuan adalah 0,50. Jika close terakhir 2478,80, jarak berdasarkan penutupan adalah 0,80. Ini dua ukuran berbeda.

Jika sebuah candle berikut low tepat 2478,00 dan close 2478,60, level sudah dikunjungi menurut harga feed yang dipakai. Kita dapat mengubah status peta menjadi tersentuh. Namun belum ada close di bawah level, sehingga tidak terbukti terjadi break struktur turun. Apabila low mencapai 2477,80 dan close kembali di atas 2478,00, catat bahwa ekstrem acuan telah dilewati dan harga kembali ke dalam saat penutupan.

Perhatikan tiga lapisan:

| Yang tampak | Yang boleh diduga | Yang belum diketahui |
|---|---|---|
| Swing low 2478 | Calon area sell-side di bawah | Berapa stop yang sedang aktif |
| Low baru 2477,80 | Level lama sudah dilewati | Apakah semua order sudah terisi |
| Close 2478,60 | Penutupan kembali di atas | Apakah harga pasti berbalik naik |

Berita dapat memicu perubahan kedalaman, spread dan kecepatan transaksi. Jika harga melompat ke suatu ekstrem saat rilis, itu pengamatan yang sah. Kita tidak boleh menganggap berita selalu hanya alasan market mengejar likuiditas tertentu. Tetap bedakan konteks, fakta harga dan skenario.

## Praktik · Memisahkan klaim dari pengamatan

Pada M5 ilustratif terdapat puncak 2500 yang telah terkonfirmasi. Sesudahnya high tertinggi 2499,70; close terakhir 2499,20.

1. Selisih dari high terdekat sesudah puncak ke garis 2500? | 0,80 | 0,30 | 1,00
2. Apakah level telah dilalui kembali? | Belum | Sudah karena close mendekat | Sudah pasti tanpa data
3. Ada teman berkata “di atas garis ada tepat 500 lot order BUY.” Apakah tabel OHLC membuktikan jumlah itu? | Ya | Ya bila puncak kuat | Tidak
4. Candle berikutnya high 2500,20, close 2499,70. Catatan mana tepat? | Harga wajib jatuh | Level dilewati, close kembali di bawah | Close-break naik

<details>
<summary>Cocokkan dengan harga yang diberikan</summary>

1. B · 2500 − 2499,70 = 0,30.
2. A · Semua high setelah puncak masih di bawah 2500.
3. C · Tidak ada data kedalaman/order aktual di soal.
4. B · Sumbu melewati, penutupan di bawah; arah lanjutan belum diketahui.

</details>

## Uji paham

1. Dua penawaran memiliki harga jual terbaik sama namun kedalaman berbeda. Dampak pesanan besar dapat berbeda karena? | Warna grafik | Jumlah tersedia di tiap harga | Jam perangkat semata
2. Penyedia B pada tabel menjual empat unit dengan total 405. Harga rata-rata? | 100 | 105 | 101,25
3. Apa fungsi istilah likuiditas ICT di puncak swing? | Jaminan bahwa semua stop terlihat | Instruksi buy langsung | Menandai perkiraan area order
4. Low tepat menyentuh acuan dan close kembali di atas. Apa status yang pasti dari data? | Semua order habis | Level tersentuh | Break turun terkonfirmasi
5. Apakah pergerakan saat berita membuktikan niat institusi? | Tidak | Ya jika candle panjang | Ya

<details>
<summary>Pembahasan</summary>

1. B/1 · Kedalaman menentukan berapa banyak unit dapat diperoleh pada tiap harga.
2. C/1 · 405 dibagi empat.
3. C/2 · Label area potensial bukan bukti order aktual atau sinyal.
4. B/3 · Jangkauan candle mencapai garis; penutupan tidak di luar.
5. A/3 · OHLC menunjukkan pergerakan, bukan maksud setiap partisipan.

</details>

