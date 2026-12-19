# Bab 68 · Jurnal Trading yang Bisa Direkonstruksi

[Belajar](../ACADEMY_CURRICULUM.md) · Level 9 · Psikologi dan evaluasi · Jurnal trading

## 1. Apa yang perlu tersimpan sebelum hasil diketahui?
Bayangkan membuka kembali transaksi sebulan kemudian. Gambar akhir memperlihatkan harga sampai di target, tetapi tidak menunjukkan kapan POI dipilih. Simpan waktu WITA, versi aturan, status data, peta awal dan alasan keputusan sebelum membuka hasil. Beri identitas terpisah untuk replay dan transaksi riil.

## 2. Menautkan kejadian dengan satu identitas
Gunakan satu kode untuk satu posisi.



## 3. Tiga bukti pengisian, berapa transaksi?

> Simulasi XAU/USD, WITA. Kita melengkapi usulan B dan D dari [Bab 67](67-disiplin-terhadap-rencana.md) dengan jam dan riwayat pengisian. Ini tiket latihan baru, terpisah dari akhir L pada Bab 64.

Saya kirimkan tiga potongan riwayat tanpa catatan penjelas. Semuanya memakai identitas posisi **S-08**. Coba urutkan sebelum melihat pembahasan.

| Jam | Tindakan | Lot | Harga |
|---|---|---:|---:|
| 20.55 | BUY keluar | 0,05 | 2.527,76 |
| 20.00 | SELL masuk | 0,10 | 2.530,00 |
| 20.20 | BUY keluar | 0,05 | 2.526,00 |

Kalau kamu hanya menghitung berapa kali kata BUY muncul, kamu bisa menyimpulkan ada dua gagasan BUY sesudah satu SELL. Sekarang tambahkan kolom kecil bernama **volume tersisa**. Mulai dengan nol. Berapa volume sesudah setiap baris jika diurutkan sesuai jam?

<details>
<summary>Susun transaksi berdasarkan identitas posisi</summary>

Pukul 20.00 terbuka SELL 0,10. Pukul 20.20 sebagian ditutup sehingga tersisa SELL 0,05. Pukul 20.55 sisa ditutup dan kembali nol. Tidak ada posisi BUY baru. Dua tindakan beli itu mengurangi eksposur SELL yang sama sesuai keterangan pengisian.

Untuk evaluasi rencana ini kita memiliki satu transaksi selesai dengan dua bagian keluar. Simpan tiga bukti. Jangan menghapus rinciannya saat membuat satu baris ringkasan.

</details>

## 4. Rekonstruksi bagian yang hilang

Dari tiga bukti tadi, bisakah kamu memastikan penutupan terakhir mengikuti trailing yang sah? Harga 2.527,76 memang terlihat cocok dengan bab sebelumnya. Kita tetap perlu menemukan dasar perubahan SL.

Buka kartu rencana yang disimpan ketika keputusan dibuat. Ada catatan bertanda 20.00 dengan harga masuk 2.530,00, SL awal 2.532,00, TP1 2.526,00 dan TP2 2.521,00. Kontrak 100 troy ounce per lot. Biaya simulasi 0,35 per troy ounce. Pengaman lolos. Arah mayor SELL dan kontak POI sebelum break tercatat pada gambar awal.

Sekarang susun riwayat perubahan. Beri tempat untuk bukti pengelolaan yang **tidak mengubah volume**.

| Waktu | Bukti | SL sesudahnya |
|---|---|---:|
| 20.00 | Tiket dibuka | 2.532,00 |
| 20.20 | Partial di TP1 | 2.529,65 |
| 20.45 | LH 2.527,20 dikenal | 2.529,65 |
| 20.50 | Close BOS, buffer 0,56 | 2.527,76 |

Perhatikan 20.45. Kita menyimpan satu keputusan untuk **tidak menggeser** SL. Kalau kamu menghapus baris itu, pemeriksa masih bisa membaca harga akhir tetapi tidak bisa melihat dengan mudah bahwa kamu menunggu konfirmasi selanjutnya.

Bukti 20.50 menunjukkan low perantara 2.524,80 dan close 2.524,40. Di chart latihan tidak ada close lebih awal yang sudah mematahkan garis itu. Sekarang kita bisa mengecek mengapa 2.527,20 ditambah 0,56 dan kapan hasilnya mulai dipakai.

## 5. Pisahkan kejadian keluar dari nilai uang

Hitung dahulu satu R. Jarak awal SELL ke SL 2,00, ditambah biaya 0,35. Sepuluh troy ounce membuat risiko **23,50 USD**. Simpan nilai ini di atas riwayat, agar kamu tidak menghitung ulang dengan SL terakhir.

<details>
<summary>Hitung dua bagian tanpa menggandakan biaya</summary>

Bagian pertama menempuh 4,00 per unit. Setelah dikurangi 0,35, lima troy ounce memberi 18,25 USD.

Bagian kedua menempuh 2.530,00 − 2.527,76 = 2,24. Setelah biaya, lima unit memberi 9,45 USD. Total 27,70 USD. Bagi dengan 23,50 untuk memperoleh sekitar **+1,1787R**.

Di kolom alasan keluar terakhir tulis “SL setelah trailing”. Di kolom hasil uang tulis +27,70. Kalau kamu memakai laporan broker dengan harga aktual dan biaya yang sudah dibukukan, cocokkan komponen yang memang sudah tercakup sebelum menambahkan biaya lain.

</details>

Coba kirimkan ringkasanmu kepada seseorang yang tidak melihat replay. Bisakah dia menjawab kapan kamu masuk, kenapa SL berubah, berapa volume yang tersisa, dan apakah angka itu hasil simulasi atau hasil transaksi riil? Kalau ada yang tidak bisa dijawab, itulah bukti yang perlu ditambahkan.

## Praktik · periksa catatan kedua

Sebuah jurnal lain menyimpan empat baris untuk XAU/USD pada hari yang sama. Kontrak dan biaya sama dengan S-08.

- 09.00 · Simulasi B-12. BUY 0,08 lot di 2.400,00. SL awal 2.398,00. TP1 2.404,00 dan TP2 2.407,50.
- 09.30 · B-12 ditutup 0,04 lot di TP1. SL sisa pindah ke 2.400,35.
- 09.45 · B-12 ditutup 0,04 lot di 2.400,35.
- 10.15 · Pengamatan C-13. Kalender tidak terverifikasi, tidak ada entry.

Tuliskan jumlah transaksi selesai, risiko awal B-12, hasil kedua bagian beserta total, hasil dalam R dan tempat menyimpan C-13.

<details>
<summary>Periksa lima bagian jurnal</summary>

1. Satu transaksi selesai, B-12. Volume 0,08 menjadi 0,04 lalu nol.
2. Delapan unit × 2,35 = 18,80 USD untuk satu R.
3. Empat unit × 3,65 = 14,60 USD pada bagian pertama. Sisa empat unit keluar di BE model sehingga memberi nol. Total +14,60 USD.
4. 14,60 ÷ 18,80 ≈ +0,7766R. Keluar terakhir impas tidak membuat transaksi gabungan bernilai nol.
5. C-13 masuk daftar keputusan tanpa transaksi dengan jam dan alasan NEWS_LOCK. Jangan menambah satu hasil 0R ke deret transaksi selesai.

Target empat dari lima. Bila kamu memperoleh dua kemenangan, mulai dari identitas posisi. Bila kamu menulis hasil nol, buka kedua bukti keluar sekaligus.

</details>

<details>
<summary>Uji ulang ketika satu bukti hilang</summary>

Ambil kembali B-12, lalu tutupi baris 09.45. Yang dapat dibuktikan hanya penutupan sebagian dan perubahan SL. Kamu belum bisa memastikan hasil akhir dari tiket itu. Tandai status akhir belum terverifikasi dan cari bukti pengisian. Jangan mengisi sisa dengan nol hanya agar tabel lengkap.

</details>

## Uji paham Bab 68

**1.** Mengapa kita menyimpan identitas posisi di setiap pengisian?

- **A.** Agar semua tindakan SELL selalu dianggap rugi.
- **B.** Agar bagian masuk dan keluar dapat disatukan secara tepat.
- **C.** Untuk menghapus waktu transaksi.

<details>
<summary>Periksa 1</summary>

**B.** Satu rencana dapat mempunyai beberapa pengisian.

</details>

**2.** Apa fungsi catatan 20.45 pada S-08?

- **A.** Membuktikan HL sudah dikenal ketika SL masih dipertahankan.
- **B.** Menambah transaksi baru.
- **C.** Mengganti harga masuk.

<details>
<summary>Periksa 2</summary>

**A.** Waktu itu membantu kita memeriksa urutan tindakan.

</details>

**3.** SL terakhir menutup transaksi dengan hasil bersih positif. Apa yang dicatat?

- **A.** Selalu −1R.
- **B.** Hanya kata menang.
- **C.** Alasan keluar dan hasil bersih di kolom terpisah.

<details>
<summary>Periksa 3</summary>

**C.** Keduanya menyimpan jenis bukti yang berbeda.

</details>

**4.** Berapa kontribusi pengamatan tanpa entry ke jumlah transaksi selesai?

- **A.** Nol.
- **B.** Satu transaksi BE.
- **C.** Satu rugi.

<details>
<summary>Periksa 4</summary>

**A.** Pengamatan tetap berguna untuk audit keputusan.

</details>

**5.** Jika harga keluar sisa belum tersedia, apa yang kamu lakukan?

- **A.** Pakai harga terbaik sesudahnya.
- **B.** Tandai data belum lengkap dan cari bukti.
- **C.** Selalu isi sesuai target.

<details>
<summary>Periksa 5</summary>

**B.** Jangan membuat hasil selesai dari data sebagian.

</details>

Sasaran teori empat dari lima. Sekarang kamu bisa menyusun satu angka R dari beberapa pengisian. Di Bab 69 saya akan menyodorkan dua deret dengan jumlah menang sama. Sebelum melihat totalnya, coba pikirkan informasi apa yang hilang jika kamu hanya menyimpan kata menang atau kalah.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Cocokkan [openPosition dan advancePosition](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js). Identitas dan angka pada latihan merupakan data simulasi. Pertahankan presisi R sebelum merangkum. Pisahkan transaksi aktif, riwayat belum lengkap, keputusan tanpa entry dan transaksi selesai.

</details>
