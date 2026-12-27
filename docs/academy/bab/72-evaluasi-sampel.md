# Bab 72 · Evaluasi 100 sampel dan forward test demo
<!-- evaluasi-sampel@1 -->
> Rancang pengujian yang bisa diaudit, bedakan latihan ulang dari sampel baru, dan ukur kepatuhan sebelum menyimpulkan kesiapan.

## Seratus sampel bukan angka ajaib

Ketika sebuah strategi menghasilkan 5 transaksi profit, mudah sekali merasa sudah menemukan sistem terbaik. Tapi mungkin hari itu kebetulan searah tren. Seratus contoh memberi lebih banyak informasi daripada lima, namun tidak otomatis membuktikan keunggulan yang bertahan. Sampel perlu cukup bervariasi, terpisah dan didefinisikan sebelum pengujian.

Ada dua cara memakai kata sampel:
- **100 transaksi terisi:** statistik WR, expectancy dan drawdown dihitung dari transaksi selesai sesuai definisi.
- **100 kesempatan observasi/sesi:** mencakup no-setup, missed, rencana invalid dan trade terisi. Ini membantu melihat seberapa sering model memberikan peluang dan seberapa disiplin kita menunggu.

Kalau menyatakan "100 sampel", tulis jenis penyebutnya. Jangan menghitung 100 kesempatan sebagai 100 trade menang/kalah. Jangan memilih hanya yang terbaik dari riwayat; catat periode, sesi, kondisi ranging/trending, volatilitas dan data yang hilang.

## Uji satu sistem, bukan 100 aturan

Pertama tulis kriteria HTF, range, POI, trigger, stop, target, biaya, risiko, validitas waktu dan keputusan tidak entry. Kemudian gunakan periode historis yang dipilih tanpa melihat hasil. Pada Candle Replay, catat keputusan sebagaimana Bab 68. 

Jika menemukan masalah, misalnya kesalahan menentukan swing, latih kemampuan itu terlebih dahulu atau catat sebagai pelanggaran. Jika ingin mengubah sistem, bekukan hasil pengujian versi lama, buat perubahan versi baru dan uji pada data lain yang belum digunakan untuk memilih aturan. Pengujian ulang pada periode yang sudah kamu lihat bisa berguna melatih cara baca, tetapi tidak setara bukti independen. Memilih aturan yang paling bagus dari data yang sama lalu mengklaim performa pasti sering menimbulkan overfitting.

Contoh jadwal pendidikan: 50 kesempatan observasi sebagai latihan pembentukan SOP, 50 kesempatan yang belum terlihat sebagai evaluasi awal. Bila semua aturan diputuskan dari 50 pertama, jangan gabungkan keduanya seolah seluruhnya out-of-sample. Kamu bisa menambah periode berbeda dan melakukan uji sensitivitas spread/slippage dengan asumsi terlabel.

## Forward test demo

Setelah model tertulis dan latihan replay memadai, forward test dilakukan pada kondisi data market berjalan di akun demo. Tidak ada candle masa depan untuk ditonton. Catat:
- harga/quote yang tersedia saat keputusan, spread, waktu dan data;
- seluruh trade sesuai aturan, missed dan no-trade;
- perubahan emosi ketika menunggu, menang dan kalah;
- perbedaan fill demo dengan asumsi replay.

Demo tidak menjamin pengalaman live, tetapi memungkinkan menguji proses tanpa perlu deposit. Target utamanya adalah mematuhi aturan dan membangun sampel, bukan mengejar profit harian. Tetap berhenti bila batas risiko demo tercapai; praktek ini harus realistis, bukan memasukkan posisi sesuka hati karena uangnya simulasi.

## Contoh rekap tanpa mengaburkan penyebut

100 kesempatan observasi hipotetis: 45 tidak ada setup, 15 missed/invalidated, 40 trade selesai. Dari 40 trade: 20 win, 18 loss, 2 BE. Win rate dengan BE dalam penyebut adalah 20/40=50%. Occupancy trade 40/100=40%. Jika hasil bersih total 8R, expectancy sampel 8/40=0,2R per trade. Ini tidak membuktikan diuji pada data independen atau siap modal nyata. Periksa drawdown, distribusi hasil, biaya dan kepatuhan.

Jika 10 dari 40 trade melanggar SOP, kepatuhan trade adalah 30/40=75%, meski profit bersih positif. Kriteria siap tidak dapat diturunkan hanya dari win rate. Kelompok trade patuh dan tidak patuh harus dilihat terpisah tanpa cherry-picking.

## Praktik · Periksa sampel yang dilaporkan

120 kesempatan, 60 trade selesai dengan 27 win, 28 loss, 5 BE. Total hasil net 6R. 48 trade mematuhi aturan. Asumsikan semua kesempatan tercatat.

1. WR dengan penyebut trade selesai? | 50% | 45% | 22,5%
2. Frekuensi trade dari kesempatan? | 50% | 60% | 45%
3. Expectancy bersih per trade? | +0,05R | +0,1R | +6R
4. Persentase trade patuh? | 48% | 40% | 80%
5. Jika mengubah aturan setelah melihat 120 kesempatan, apakah hasil periode sama tetap independen untuk aturan baru? | Ya | Ya jika menambah indikator | Tidak

<details>
<summary>Pembahasan penyebut dan pembelajaran</summary>

1. B · 27÷60=45%.
2. A · 60÷120=50%.
3. B · 6÷60=0,1R.
4. C · 48÷60=80%.
5. C · Data telah memengaruhi pilihan aturan; perlu sampel baru.

</details>

## Uji paham

1. No-setup dalam 100 kesempatan masuk penyebut win rate trade? | Ya selalu | Masuk sebagai win | Tidak, gunakan trade selesai
2. Keuntungan besar dari lima trade menjamin sistem akan berhasil? | Tidak | Ya jika RR tinggi | Ya
3. Menguji aturan baru pada periode yang dipakai memilih parameter adalah? | Forward test market nyata | Uji yang telah terpengaruh pemilihan | Selalu out-of-sample
4. Forward test demo mengamati? | Market berjalan tanpa informasi masa depan | Profit pasti | Hanya chart historis yang sudah diketahui
5. Jika hasil bagus tetapi pelanggaran sering, siap mendepositkan uang? | Wajib | Ya karena win rate | Belum, evaluasi proses dan risiko

<details>
<summary>Pembahasan</summary>

1. C/1 · Penyebut statistik harus sesuai definisi.
2. A/1 · Sampel kecil tidak menjamin keunggulan.
3. B/2 · Pisahkan pengembangan dan evaluasi independen.
4. A/3 · Latihan mengambil keputusan dalam kondisi berjalan.
5. C/4 · Hasil dan kepatuhan harus dinilai terpisah.

</details>

