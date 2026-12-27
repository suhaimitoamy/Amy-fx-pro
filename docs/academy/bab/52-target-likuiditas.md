# Bab 52 · Take Profit berbasis liquidity
<!-- target-likuiditas@1 -->
> Tetapkan calon sasaran dari peta yang belum terambil, lalu ukur ruang harga secara jujur sebelum menentukan rasio dan risiko.

## Jangan pilih target hanya karena angkanya enak dilihat

Bayangkan kamu memiliki rencana BUY demo di 2498,20. Stop struktural dan buffer sudah membawa SL ke 2494,78. Kamu ingin mendapatkan 2R, lalu menggambar target jauh di atas harga. Tapi bagaimana bila ada high yang masih utuh lebih dekat dan modelmu meminta target pertama pada likuiditas terdekat?

Dalam pembelajaran ICT, target sering dikaitkan dengan calon lokasi likuiditas. **Take Profit (TP)** adalah instruksi untuk menutup posisi pada keuntungan sesuai syarat eksekusi. Namun tanda likuiditas di chart adalah kandidat sasaran, bukan jaminan harga akan mencapai level atau TP terisi di harga tepat.

Contoh kandidat di atas harga 2498,20:

| Harga | Asal | Status |
|---|---|---|
| 2499,10 | High lama M5 | Sudah terambil |
| 2499,80 | High minor M5 | Belum tersentuh |
| 2504,30 | High M15 | Belum tersentuh |
| 2510,00 | ERL high | Belum tersentuh |

Jika aturan model menguji TP1 pada likuiditas valid terdekat, kita memilih 2499,80, ruang harga 1,60. Jarak risiko sebelum biayanya 2498,20 −2494,78 = 3,42. Potensi kotor menuju TP1 lebih kecil dari risiko. Memilih 2504,30 supaya RR tampak bagus melewatkan kandidat antara yang mungkin memberi reaksi. Dalam model ketat, pencapaian TP1 yang tidak cukup menjadi alasan menolak tiket, bukan menghapus level dari peta.

High 2499,80 dapat saja tidak digunakan sebagai pemicu MSS karena ada LH lain yang lebih relevan. Namun untuk target, ia masih dapat berguna jika belum dikunjungi. Satu titik mempunyai fungsi berbeda sesuai pertanyaan.

## TP1, TP2 dan posisi tersisa

Dalam konvensi aplikasi tertentu, TP1 adalah level valid terdekat dan TP2 kandidat utama berikutnya yang berada lebih jauh searah jika tersedia. Tidak semua strategi wajib mengambil partial pada TP1; sebagian menutup seluruhnya atau menggunakan trailing. Aturan manajemen dipilih sebelum masuk, bukan setelah harga bergerak.

Untuk posisi SELL, cari kandidat SSL di bawah entry. Misal entry 2450,00:
- Low 2448,00 sudah dilalui: bukan sasaran fresh.
- SSL 2446,00 belum: jarak 4,00.
- PDL 2440,00 belum: jarak 10,00.

Dalam model TP1 terdekat, 2446 menjadi kandidat pertama. Jika 2446 sudah dikunjungi sebelum posisi dibuka, evaluasi ulang daftar sasaran dan alasan entry. Jangan terus memakai rencana lama bila konteks berubah.

## Apakah TP harus tepat pada garis?

Model tertentu menggunakan tepi atau ekstrem sebagai acuan target, dan dari sana trader bisa menetapkan order sesuai spread serta aturan kontrak. Penempatan TP, pemicu Bid/Ask, dan fill bisa berbeda antar broker. Bila sengaja menempatkan target sedikit sebelum ekstrem untuk alasan eksekusi, nyatakan aturan dan hitung imbal hasil dari harga TP sebenarnya. Jangan menambah keuntungan estimasi dari target yang tidak diletakkan.

Pada range yang sudah patah, tujuan sebelumnya mungkin berubah status. Evaluasi kembali syarat model untuk posisi yang belum aktif. Untuk posisi terbuka, patuhi rencana pengelolaan risiko yang dibuat sebelum entry; jangan terus memindahkan TP jauh karena profit terasa kurang.

## Praktik · Target terdekat yang utuh

Simulasi SELL 120, SL 124. Kandidat bawah: 118 spent, 116 fresh, 110 fresh. Model TP1 memilih level fresh terdekat, biaya belum dihitung.

1. TP1 kandidat? | 116 | 110 | 118
2. Jarak laba kotor ke 116? | 2 | 4 | 10
3. Jarak risiko kotor? | 2 | 6 | 4
4. RR kotor ke TP1? | 2,5 | 0,5 | 1
5. Bila ambang model harus >1R net dan biaya positif, apakah mengganti TP1 ke 110 otomatis membuat tiket sah? | Tidak, target antara perlu dihormati menurut aturan | Ya karena arah bearish | Ya

<details>
<summary>Lihat sasaran valid pertama</summary>

1. A · 118 sudah digunakan, 116 paling dekat yang belum dikunjungi.
2. B · 120−116=4.
3. C · 124−120=4.
4. C · Jarak reward dibagi risiko = 4÷4=1 sebelum biaya.
5. A · Model memilih TP1 terdekat; mengejar sasaran lebih jauh untuk memaksa RR melanggar aturan itu.

</details>

## Uji paham

1. Level sudah diambil sebelum entry. Apakah masih fresh target? | Ya jika harga kembali | Tidak | Ya
2. BUY 105 dan calon target 110, jarak harga? | −5 | 15 | 5
3. Apakah titik yang tidak dipakai sebagai MSS dapat menjadi kandidat target jika masih utuh? | Tidak jika minor | Tidak | Ya
4. TP2 lebih jauh tetapi TP1 sangat dekat dan tidak memenuhi aturan RR. Apa yang sesuai model ketat? | Catat kelayakan TP1 gagal | Paksa abaikan TP1 | Melebarkan SL
5. Apakah harga wajib mengambil semua likuiditas yang tersedia? | Tidak | Ya bila trend searah | Ya

<details>
<summary>Pembahasan</summary>

1. B/1 · Riwayat telah berubah.
2. C/1 · 110−105=5.
3. C/1 · Fungsi target dan pemicu berbeda.
4. A/1 · Kriteria diuji pada sasaran pertama yang ditetapkan sistem.
5. A/3 · Target adalah hipotesis, bukan kepastian.

</details>

