# Bab 55 · Scaling in dan averaging down
<!-- scaling-in@1 -->
> Bedakan penambahan yang sudah direncanakan dari mengejar kerugian, dan hitung risiko terburuk seluruh tiket sebelum order pertama.

## Mengapa menambah posisi membuat hasil terasa begitu besar?

Bayangkan kamu BUY pada 100, harga turun ke 98. Kamu membuka BUY lagi. Harga turun 96, kamu menambah lebih banyak. Saat harga sedikit pulih, total P/L dapat berubah cepat karena volume gabungan lebih besar. Ketika pulih, kamu mungkin merasa strategi ini mudah. Namun kalau harga terus turun, semua posisi menumpuk kerugian dan equity bisa menyusut tajam.

**Averaging down** adalah menambah posisi ketika harga bergerak melawan posisi awal sehingga rata-rata harga masuk berubah. Beberapa strategi teruji mendefinisikan penempatan beberapa isian dan risiko total di muka; masalahnya bukan sekadar jumlah posisi, melainkan penambahan reaktif, ukuran yang terus diperbesar, dan tidak adanya batas risiko. Martingale atau menggandakan ukuran karena rugi sangat berisiko dan dapat menghabiskan akun. Dalam mentoring demo ini jangan melakukan averaging tanpa stop atau menambah risiko untuk balas rugi.

**Scaling in** yang terencana mempunyai alasan, jumlah maksimum isian, stop, batas risiko total dan syarat batal sebelum posisi pertama. Ada dua bentuk latihan:
- Membagi ukuran ke beberapa lokasi di zona dengan stop terdefinisi, menghitung kemungkinan seluruh order terisi.
- Menambah hanya sesudah ada konfirmasi arah/struktur baru, tetapi tetap memeriksa total risiko posisi terbuka dan jangan menganggap floating profit sebagai dana bebas risiko.

Tidak satu pun bentuk itu otomatis membuat profit lebih konsisten. Uji rencana terlebih dahulu, dan jangan melakukan penambahan apabila harga atau emosi membuat aturan berubah.

## Hitung semua isian, bukan hanya tiket pertama

Anggaran demo $20 untuk **seluruh ide**. Kontrak ilustratif 100 oz/lot, akun USD, volume step 0,01. Rencana dua BUY dengan stop sama di 2394. Biaya paket putaran transaksi diasumsikan $0,30 per ounce, belum masuk harga.

| Tiket | Entry | Stop | Lot | Risiko harga+biaya per oz | Risiko uang |
|---|---:|---:|---:|---:|---:|
| A | 2400 | 2394 | 0,02 | 6,30 | $12,60 |
| B | 2398 | 2394 | 0,01 | 4,30 | $4,30 |

Jika A saja terisi, risiko sekitar $12,60. Jika keduanya terisi, risiko estimasi total $16,90. Anggaran tersisa $3,10. Jangan menyimpulkan B boleh ditambah dua kali lipat: 0,02 lot pada B berisiko $8,60, total bersama A $21,20, jadi melebihi anggaran.

!sim scaling

Rata-rata harga masuk jika 2 oz di 2400 dan 1 oz di 2398 terisi adalah (2×2400+1×2398)÷3≈2399,33. Harga rata-rata ini lebih rendah dari entry A, tetapi jumlah risiko tetap meningkat dari $12,60 menjadi $16,90. Rata-rata yang lebih murah bukan alasan untuk mengabaikan risiko total.

Stop berbeda untuk tiap tiket? Hitung masing-masing risiko dari entry ke stop masing-masing dan biaya, lalu jumlahkan. Pending orders juga dihitung bila dapat terpicu bersama. Jika broker memakai netting, posisi dan stop gabungan mungkin berbeda; uji kalkulasi sesuai mekanisme akun. Gap/slippage bisa melampaui estimasi.

## Menambah ketika sudah untung

Misalkan posisi A sedang floating profit. Kamu ingin menambah BUY baru karena harga mematahkan struktur. Periksa stop A yang benar-benar sudah aktif. Jangan menganggap kerugian A sudah nol hanya karena sekarang floating profit. Jika stop lama tetap berada di bawah entry, posisi lama masih berisiko. Bila stop digeser ke arah perlindungan sesuai SOP, hitung ulang kerugian skenario stop untuk semua posisi, termasuk biaya dan kemungkinan slippage. Simpan batas risiko gabungan yang sama. Jangan melebarkan stop lama untuk memberi kesempatan posisi tambahan.

Pada latihan awal, kamu boleh memilih tidak scaling sama sekali agar evaluasi perilaku lebih sederhana. Gunakan demo, satu model yang disepakati, dan catatan keputusan.

## Praktik · Apakah isian tambahan masih dalam anggaran?

Akun USD, anggaran $18. Kontrak 100 oz/lot. Rencana SELL A entry 2500 stop 2504, 0,02 lot; rencana tambahan B entry 2502 stop 2504, 0,02 lot. Friksi $0,50/oz untuk setiap tiket.

1. Risiko A? | $9 | $4,50 | $8
2. Risiko B? | $5 | $10 | $2,50
3. Jika semua terisi total risiko? | $9 | $18 | $14
4. Sisa anggaran estimasi? | $3 | $4 | $0
5. Tambahan baru 0,01 lot berisiko $5. Boleh menurut anggaran? | Ya bila floating profit | Tidak | Ya karena kecil

<details>
<summary>Jumlahkan risiko semua tiket</summary>

1. A · 2 oz×(4+0,50)=$9.
2. A · 2 oz×(2+0,50)=$5.
3. C · $9+$5=$14.
4. B · $18−$14=$4.
5. B · $14+$5=$19, melebihi $18.

</details>

## Uji paham

1. Scaling terencana berarti? | Lot dilipat saat salah | Menambah setiap loss tanpa stop | Persyaratan dan batas total ditetapkan sebelum keputusan
2. Jika beberapa pending order mungkin terisi bersamaan, dihitung risiko? | Hanya pertama | Semua kemungkinan isian yang relevan | Tidak ada sampai terisi
3. Rata-rata entry membaik setelah penambahan. Apakah risiko total pasti turun? | Tidak | Ya jika averaging | Ya
4. Floating profit posisi A namun stop masih di sisi rugi. Apakah risiko A hilang? | Ya jika untung besar | Tidak | Ya
5. Penambahan mengakibatkan risiko melebihi anggaran. Tindakan konsisten? | Tambah lot agar cepat balik | Melebar stop | Batalkan tambahan

<details>
<summary>Pembahasan</summary>

1. C/1 · Rencana dan pembatasan membedakan dari chasing.
2. B/2 · Uji skenario seluruh isian dapat terjadi.
3. A/2 · Volume lebih besar dapat menaikkan kerugian total.
4. B/3 · Harga dapat kembali ke SL.
5. C/3 · Jangan menambah risiko di luar anggaran.

</details>

