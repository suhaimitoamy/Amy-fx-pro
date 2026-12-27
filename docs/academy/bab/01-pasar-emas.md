# Bab 01 · Apa yang kamu perdagangkan?
<!-- pasar-emas@1 -->
> Baca simbol, satuan harga, arah posisi dan jenis akun sebelum menyentuh tombol transaksi.

## Satu angka di dua layar

Bayangkan kamu ingin menukar rupiah untuk perjalanan. Di loket kamu bertanya, “Berapa rupiah untuk satu dolar?” Bila petugas menjawab Rp16.000, kamu sudah bisa menaksir biaya untuk dua dolar. Kamu perlu Rp32.000, dengan biaya penukaran kita abaikan dulu.

Di layar perdagangan, pertanyaan yang sama bisa ditulis ringkas. **USD/IDR 16.000** berarti satu unit mata uang di kiri dihargai 16.000 unit mata uang di kanan. USD adalah dolar Amerika Serikat, IDR adalah rupiah. Kegiatan memperdagangkan valuta asing ini disebut *foreign exchange* atau **Forex**.

Sekarang lihat layar kedua. Ada tulisan **EUR/USD 1,10**. Kali ini dolar ada di kanan. Untuk satu euro, harganya 1,10 dolar AS. Kalau kamu membaca “satu dolar mendapat 1,10 euro”, coba telusuri lagi dari kiri. Membalik pasangan mengubah arti angkanya.

Kita akan sering memakai **XAU/USD**. Letaknya di aplikasi mungkin dekat pasangan Forex. Namun XAU menunjuk emas. Dalam contoh kita, satuannya satu *troy ounce* (oz), sekitar 31,1 gram. Pada harga ilustratif 2.400, satu oz emas bernilai 2.400 dolar AS. Itu belum memberitahumu berapa dolar yang ada di akun.

## Membeli emas atau memperdagangkan selisih?

Jika kamu membeli emas batangan dan membawanya pulang, kamu memegang barangnya. Di banyak akun ritel, simbol emas membuka **kontrak**. Salah satu bentuknya disebut CFD, singkatan dari *contract for difference*. Hasil kontrak ini bergantung pada selisih harga dan ukuran posisi. Membuka kontrak tersebut tidak membuat batangan emas dikirim ke rumahmu.

Coba kenali tiga pihak atau alat yang tampak menyatu di ponsel.

- **Broker** menyediakan akses transaksi beserta syaratnya. Periksa nama badan usaha, produk yang ditawarkan, biaya, jam, dan mekanisme penyelesaian keluhan. Cocokkan izin yang berlaku untuk produk dan wilayahmu dengan daftar resmi otoritas terkait. Logo di layar belum membuktikan izin.
- **Platform**, misalnya MetaTrader 5 (MT5), adalah perangkat yang kamu gunakan untuk melihat harga dan mengirim instruksi. Dua akun di platform yang sama bisa terhubung ke broker atau server berbeda.
- **Academy** membantu kamu berlatih membaca informasi. Angka pada grafik latihan di sini merupakan simulasi. Mencoba jawaban di sini tidak mengirim pesanan ke broker.

Di MT5, buka daftar simbol, pilih emas lalu cari **Spesifikasi** atau *Specification*. Perhatikan uraian produk, ukuran kontrak, satuan minimum dan jam transaksi. Nama yang mirip, misalnya GOLD dan XAUUSD dengan akhiran tertentu, belum menjamin semua syaratnya sama.

## Harga naik, mengapa satu posisi justru rugi?

Dalam simulasi ini ada dua akun demo. Masing-masing membuka satu posisi setara satu oz pada 2.400. Kita abaikan biaya dan perbedaan harga beli-jual untuk melihat pengaruh arah.

Akun R memilih **BUY** atau *long*. Bayangkan membeli pada 2.400 lalu menjual kembali pada 2.403. Selisihnya positif 3 dolar. Akun S memilih **SELL** atau *short*. Dalam kontrak yang mengizinkan posisi jual, S membuka dengan menjual dan menutup dengan membeli kembali. Saat harga naik ke 2.403, S perlu membayar 3 dolar lebih tinggi untuk keluar.

!sim price

Geser harga akhir ke 2.398. R kehilangan 2 dolar per oz. S bisa membeli kembali 2 dolar lebih murah. Perubahan pasar yang sama mempunyai akibat berlawanan. Untuk memeriksanya, ucapkan urutannya, “Saya melakukan apa dulu, lalu melakukan apa untuk keluar?”

Di layar ada harga masuk yang sudah tercatat, harga sekarang yang masih bergerak, dan harga keluar yang baru diketahui setelah penutupan dilaksanakan. Selama posisi masih terbuka, hasil sementara dapat berubah. Gunakan fungsi **Tutup Posisi** pada tiket demo yang dipilih. Pada akun yang mengizinkan dua posisi berlawanan, menekan SELL baru ketika masih memegang BUY bisa membuka posisi kedua.

## Satu pemeriksaan sebelum mulai

Cari penanda **demo** atau **real** di informasi akun. Dana latihan bersifat virtual. Nilai yang besar di akun demo tetap tidak bisa kamu anggap tabungan. Sebaliknya, akun berlabel *cent* bisa memakai uang nyata dengan satuan sen. Jika statusnya tidak jelas, cukup amati atau gunakan simulasi Academy.

Berita suku bunga, perubahan nilai dolar dan permintaan emas dapat mengubah harga. Satu angka 2.400 belum menjelaskan penyebabnya, apalagi arah berikutnya. Tugas pertamamu terbatas dan bisa diuji. Sebutkan instrumen, satuan, arah dan apakah uang sungguhan terlibat.

## Praktik · Periksa tiket yang tertukar

Simulasi tanpa biaya. Tiket P bertuliskan EUR/USD 1,08. Tiket Q bertuliskan XAU/USD, SELL setara satu oz, masuk 2.410, sudah ditutup 2.406. Keduanya ditampilkan di platform yang sama. Identitas akun tertutup.

1. Apa arti 1,08 pada P? | Dolar per ounce | Euro per dolar | Dolar per euro
2. Bagaimana Q ditutup? | Menjual lagi | Membeli kembali | Menambah setoran
3. Berapa hasil kotor Q dalam USD, dengan tanda minus jika rugi? | #USD
4. Apakah aman mencoba pesanan baru pada akun Q? | Tahan sampai status akun jelas | Ya, karena nominalnya kecil | Ya, karena platformnya dikenal

<details>
<summary>Periksa tiket</summary>

1. C · EUR di kiri dan USD di kanan. Satu euro dinilai dalam dolar.
2. B · Posisi jual diakhiri dengan pembelian kembali pada tiket terkait.
3. 4 · Harga jual awal 2.410 dikurangi harga beli akhir 2.406 menghasilkan 4 dolar untuk satu oz.
4. A · Hasil transaksi dan nama platform tidak menunjukkan apakah dana itu virtual.

</details>

## Uji paham

1. USD/IDR naik dari 16.000 ke 16.100. Apa yang berubah untuk pembeli satu dolar? | Perlu Rp100 lebih banyak | Mendapat tambahan 100 dolar | Perlu Rp100 lebih sedikit
2. Layar menunjukkan XAU/USD 2.390. Apa yang diketahui? | Nilai seluruh posisi terbuka | Jumlah saldo dalam dolar | Harga emas per oz
3. Di mana kamu memeriksa apakah dua simbol GOLD memiliki ukuran transaksi sama? | Nama aplikasi di ponsel | Spesifikasi kontrak | Tema chart masing-masing
4. BUY satu oz pada 2.400 ditutup 2.396 tanpa biaya. Hasilnya? | Untung 4 dolar | Impas setelah ditutup | Rugi 4 dolar
5. Akun diberi satuan sen dan tidak ada penanda demo yang jelas. Apa langkah pertama? | Memeriksa jenis akun | Mencoba volume terkecil | Mengubah tampilan mata uang

<details>
<summary>Bahas pilihanmu</summary>

1. A/1 · Unit yang dibeli tetap satu USD. Selisihnya diukur dalam mata uang sisi kanan.
2. C/1 · Untuk mengetahui nilai posisi kamu masih memerlukan ukuran. Untuk saldo kamu perlu membuka informasi akun.
3. B/2 · Broker menetapkan ketentuan simbol. Platform yang sama dapat memuat kontrak berbeda.
4. C/3 · Kamu menjual kembali empat dolar di bawah harga beli. Menutup posisi hanya menetapkan hasilnya.
5. A/4 · Sen adalah satuan pencatatan. Akun uang nyata juga bisa menggunakannya.

</details>

Satu hal tadi sengaja kita sederhanakan. Di layar sesungguhnya, kamu bisa melihat dua harga sekaligus. Berikutnya kita periksa harga mana yang benar-benar dipakai saat masuk dan keluar.

<details>
<summary>Catatan untuk peninjau</summary>
Lihat AUDIT.md untuk acuan produk dan MT5. Ilustrasi kurs dan emas merupakan angka hipotetis tanpa biaya.
</details>
