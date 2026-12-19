# Bab 04 · Market Order, Limit Order, dan Stop Order di MT5

[Belajar](../ACADEMY_CURRICULUM.md) · Level 1 · Fondasi trading · Market, limit dan stop di MT5

## 1. Pengelompokan Jenis Order di MT5
Pada MetaTrader 5 (MT5), perintah masuk posisi terbagi menjadi dua kelompok besar:
1. **Market Execution (Eksekusi Langsung):** Posisi langsung terbuka pada harga pasar terbaik saat tombol ditekan (BUY di **Ask**, SELL di **Bid**).
2. **Pending Order (Order Tunda):** Perintah menunggu yang baru akan berubah menjadi posisi terbuka apabila harga menyentuh level tertentu yang sudah ditetapkan sebelumnya.

## 2. Empat Jenis Pending Order Utama
Pending order digunakan agar trader tidak perlu terus menatap layar menunggu harga datang ke area rencana:

| Jenis Order | Arah | Posisi Harga Order vs Harga Saat Ini | Tujuan Penggunaan |
| --- | --- | --- | --- |
| **BUY LIMIT** | BUY | **Di bawah** harga Ask saat ini | Membeli saat harga turun menjemput area murah (*pullback* / FVG / OB) |
| **SELL LIMIT** | SELL | **Di atas** harga Bid saat ini | Menjual saat harga naik menjemput area mahal (*pullback* / FVG / OB) |
| **BUY STOP** | BUY | **Di atas** harga Ask saat ini | Membeli saat harga menembus ke atas (*breakout*) |
| **SELL STOP** | SELL | **Di bawah** harga Bid saat ini | Menjual saat harga menembus ke bawah (*breakout*) |

Perbedaan mudah diingat:
- **Limit** = menunggu harga **berbalik arah** setelah menyentuh area (beli lebih murah, jual lebih mahal).
- **Stop** = menunggu harga **melanjutkan tembusan** ke arah yang sama.

## 3. Memahami Aturan Pemicu (Bid vs Ask)
Alasan paling sering sebuah *pending order* terlihat "sudah tersentuh garisnya tapi belum terbuka" adalah perbedaan antara **harga Bid (garis grafik)** dan **harga Ask**:
- **BUY LIMIT** dan **BUY STOP** dipicu oleh **harga Ask**. Karena Ask selalu di atas Bid, **BUY LIMIT** baru aktif ketika harga Ask turun menyentuh garis—artinya garis candle (Bid) di grafik harus turun sedikit **di bawah** garis order sebesar ukuran spread.
- **SELL LIMIT** dan **SELL STOP** dipicu oleh **harga Bid**. Order akan langsung aktif saat garis grafik (Bid) menyentuh garis order.

## 4. Parameter Wajib pada Formulir Order MT5
Setiap kali mengisi formulir *New Order* di MT5, ada lima komponen inti yang perlu diperiksa:
1. **Symbol:** Pastikan aset sudah benar (**XAUUSD**).
2. **Volume (Lot):** Disesuaikan dengan batas risiko uang dan jarak *Stop Loss*.
3. **Price:** Level harga masuk (khusus *pending order*).
4. **Stop Loss (SL):** Batas keluar rugi otomatis apabila skenario gagal.
5. **Take Profit (TP):** Target keluar untung otomatis.

Pengaturan tambahan seperti **Expiration** (masa berlaku) pada *pending order* juga berguna agar order otomatis terhapus apabila setup sudah melewati batas waktu sesi yang direncanakan.

## 5. Kapan Menggunakan Market vs Pending Order?
- **Gunakan Market Order** ketika harga sudah berada di dalam area konfirmasi dan sinyal eksekusi baru saja selesai (misalnya setelah *close* candle konfirmasi M5).
- **Gunakan Limit Order** ketika area masuk sudah sangat jelas dan terencana (misalnya *retracement* ke area FVG atau Order Block), serta trader siap menerima risiko harga langsung menembus jika tidak ada reaksi.
- **Gunakan Stop Order** ketika strategi membutuhkan harga benar-benar menembus level struktur tertentu sebelum ikut masuk posisi.

Jika arah belum jelas, jarak *Stop Loss* terlalu lebar, atau *spread* sedang melebar tajam menjelang berita penting, **formulir order sebaiknya dibiarkan kosong**.

## Kapan sebaiknya formulir tetap kosong?

Ada satu permintaan terakhir dari saya.

> “Kalau harga sampai di area yang saya tandai, saya ingin melihat reaksinya dulu. Saya belum memutuskan akan membeli.”

Ask saat ini 2.415,20. Area yang saya maksud mulai di 2.414,20. Kamu sudah tahu cara membuat Buy Limit di sana. Apakah tiket itu sesuai dengan permintaan saya?

<details>
<summary>Periksa keputusan yang belum saya buat</summary>

Saya baru ingin **mengamati**. Kalau kamu memasang Buy Limit, kamu sudah memberi izin membeli saat syarat harga terpenuhi. Padahal saya ingin mengambil keputusan setelah melihat reaksi. Untuk permintaan ini, biarkan formulir kosong.

Di Amy FX Pro kamu akan menemukan area yang perlu dipantau di Mapping. Munculnya area itu sendiri belum memenuhi syarat entry. Dalam model utama, kita masih perlu menunggu konfirmasi M5 yang ditentukan sistem. Pesanan yang hanya memeriksa harga tidak bisa menilai konfirmasi tersebut untuk kita.

</details>

Ingat apa yang saya lakukan di awal bab? Saya hanya mendengar “saya mau beli” lalu mengabaikan syaratmu. Di sini kamu bisa membuat kesalahan yang sama walaupun kamu sudah mahir memilih keempat jenis pending order.

## Uji paham

Kerjakan setiap soal secara terpisah. Gunakan satu poin untuk setiap jawaban benar.

**1.** Bid 2.460,00 dan Ask 2.460,20. Kamu ingin membeli sekarang tanpa menunggu harga tertentu. Apa yang kamu pilih?

- **A.** Buy Limit di 2.459,20.
- **B.** Market Buy.
- **C.** Buy Stop di 2.461,20.

<details>
<summary>Periksa jawaban 1</summary>

**B.** Kamu meminta pembelian saat ini. A menunggu Ask turun dan C menunggu Ask naik. Sesudah transaksi, periksa harga beli di riwayat *Deals*.

</details>

**2.** Buy Limit di 2.430,00 masih menunggu. Pembaruan berikut menunjukkan Bid 2.429,90 dan Ask 2.430,10. Apa yang bisa kamu simpulkan dari pembaruan ini?

- **A.** Seluruh volume sudah terbeli karena Bid di bawah garis.
- **B.** Order otomatis dibatalkan ketika Bid melewati garis.
- **C.** Ask masih 0,10 di atas batas beli.

<details>
<summary>Periksa jawaban 2</summary>

**C.** Pembeli masih harus membayar 2.430,10. Bid yang turun ke bawah garis tidak memenuhi syarat Buy Limit dengan sendirinya.

</details>

**3.** Bid 2.450,00. Kamu ingin membuka SELL jika Bid turun ke 2.448,00. Kolom mana yang kamu isi?

- **A.** Pilih Sell Stop dan isi Price 2.448,00.
- **B.** Pilih Sell Limit dan isi Price 2.448,00.
- **C.** Pilih jual sekarang dan isi Stop Loss 2.448,00.

<details>
<summary>Periksa jawaban 3</summary>

**A.** Kamu menunggu harga jual yang lebih rendah sebagai pemicu. Sell Limit dipakai untuk menunggu harga jual yang lebih tinggi dalam contoh kita. Kolom Stop Loss mengatur penutupan posisi.

</details>

**4.** Buy Stop di 2.455,00 sudah tidak terlihat di daftar pesanan aktif. Di mana kamu memeriksa harga dan volume yang benar-benar terbeli, jika ada?

- **A.** Pada garis 2.455,00 yang kamu gambar di chart.
- **B.** Pada riwayat Deals yang cocok dengan nomor order itu.
- **C.** Pada Ask terbaru di Quotes.

<details>
<summary>Periksa jawaban 4</summary>

**B.** Cocokkan akun, periode waktu dan nomor order. Jika tidak ada transaksi terkait, lihat juga status order di riwayat Orders. Garis pemicu dan Ask terbaru tidak memberi bukti eksekusi.

</details>

**5.** Pada dua akun terpisah, satu Buy Stop dan satu Sell Limit sama-sama menunggu di 2.480,00. Harga datang dari bawah. Pembaruan pertama yang menyentuh garis menunjukkan Bid 2.479,80 dan Ask 2.480,00. Syarat harga mana yang sudah terpenuhi?

- **A.** Keduanya.
- **B.** Hanya Sell Limit.
- **C.** Hanya Buy Stop.

<details>
<summary>Periksa jawaban 5</summary>

**C.** Ask sudah mencapai pemicu pembelian. Harga jual yang tersedia masih 0,20 di bawah batas Sell Limit. Untuk mengetahui transaksi yang benar-benar terjadi, kita tetap perlu membuka catatan akun.

</details>

Empat jawaban benar dari lima memenuhi ambang teori. Untuk praktik, tutup tabel jawaban lima tiket. Pilih satu garis dan jelaskan bagaimana kamu bisa meletakkan dua jenis order yang berbeda di sana. Sebutkan sisi harga yang harus mencapai garis untuk masing-masing pesanan.

## Kalau saya hanya menyisakan satu menit di chart

Kita kembali ke menit ketika Buy Limit kamu terbuka. Kali ini saya ingin kamu melihat seluruh perjalanan Bid selama menit itu. Berikut semua pembaruan Bid dalam rekaman simulasi kita.

| WITA | Bid |
|---|---:|
| 09.20.00 | 2.415,00 |
| 09.20.12 | 2.414,55 |
| 09.20.21 | 2.414,20 |
| 09.20.26 | 2.414,00 |
| 09.20.31 | 2.413,95 |
| 09.20.43 | 2.415,30 |
| 09.20.58 | 2.414,80 |

Jam baru saja berpindah ke 09.21. Saya akan menutup tabel ini. Kamu hanya boleh menyimpan empat angka untuk menceritakan di mana harga memulai menit tadi, seberapa tinggi dan rendah harga sempat bergerak, serta di mana harga mengakhirinya.

**Empat angka mana yang kamu pilih? Dari empat angka itu saja, bisakah kamu tahu apakah harga menyentuh titik terendah lebih dulu atau titik tertinggi lebih dulu?**

Simpan jawabanmu. Di Bab 05 kita akan mengubah rekaman ini menjadi satu candlestick, lalu mencoba menyusun perjalanan lain yang menghasilkan bentuk candle yang sama.

---

<details>
<summary>Catatan untuk peninjau dan perancang latihan</summary>

**Ruang lingkup.** Gunakan simulasi CFD XAU/USD dengan pemicu Ask untuk pembelian dan Bid untuk penjualan. Satu market order dan empat pending order dasar menjadi sasaran praktik. MT5 juga mendukung jenis lain seperti Buy Stop Limit dan Sell Stop Limit pada simbol yang mendukungnya. Jangan menerapkan aturan pemicu latihan ini pada instrumen bursa yang menggunakan Last. Nama mode eksekusi, jarak minimum (*Stops level*), volume dan masa berlaku mengikuti spesifikasi simbol. Sediakan dana simulasi yang cukup. Tidak ada instruksi yang dikirim ke broker.

**Penyajian di HP.** Pertahankan garis 2.414,20 dan skala chart ketika Ask dibuka. Beri tombol untuk menampilkan kedua kuotasi, memilih tiket, membatalkan pesanan simulasi, memeriksa status dan mengulang dari jeda sebelumnya. Sediakan daftar waktu dan angka sebagai pengganti gerakan menyeret. Pada latihan A–E, setiap tiket dimulai dari salinan keadaan awal. Kunci pilihan sebelum memperlihatkan pembaruan berikutnya. Jangan menilai laba atau rugi.

**Pemeriksaan kejadian.** Pada jalur pertama, Buy Limit diterima pukul 09.20.00 dan terisi penuh pukul 09.20.31. Jalur kedua mengonfirmasi pembatalan sesudah pembaruan 09.20.26 dan sebelum 09.20.31. Jangan membawa posisi dari jalur pertama. Catatan harga, status pesanan dan transaksi harus bisa diperiksa terpisah. Pada kasus loncatan Buy Stop, harga eksekusi 2.414,35 diberikan oleh skenario. Pada D dan E, pakai peristiwa terpisah pukul 13.00.08 dan 13.00.19 WITA.

**Keselarasan dengan aplikasi.** Saat implementasi, gunakan sumber waktu dan pemutaran ulang yang sama dengan Candle Replay serta aturan kesiapan dari Mapping untuk kasus terkait. Rekaman latihan menyediakan urutan Bid dan Ask secara eksplisit. Jangan mereka-reka urutan sentuhan atau spread historis dari satu candle. Semua keputusan di bab ini menggunakan data simulasi yang telah dibuka sampai waktu tersebut.

**Penilaian.** Nilai tiap tiket berdasarkan arah, jenis order, sisi kuotasi serta pilihan sekarang atau garis yang tepat. Periksa terpisah kemampuan membedakan pesanan menunggu, transaksi dan posisi. Bila B dan C tertukar, minta pembaca mengucapkan tindakan yang diinginkan di garis bawah. Bila D dan E dianggap terpicu serentak, ulangi pukul 13.00.08 dengan kedua sisi harga terlihat. Untuk kasus observasi, periksa apakah pembaca menahan diri dari mengirim order. Pisahkan kuis teori dari praktik.

**Sambungan ke Bab 05.** Gunakan tujuh pembaruan Bid pukul 09.20 WITA. Open 2.415,00, high 2.415,30, low 2.413,95, close 2.414,80. Dalam rekaman ini low mendahului high. Urutan tersebut diketahui dari waktu setiap pembaruan harga dan tidak bisa disimpulkan dari empat angka itu saja.

**Rujukan**

- [MetaTrader 5 Android · Jenis order dan sisi harga pemicu](https://www.metatrader5.com/en/mobile-trading/android/help/trade/general_concept/order_types)
- [MetaTrader 5 Android · Formulir order dan mode eksekusi](https://www.metatrader5.com/en/mobile-trading/android/help/trade/open_positions)
- [MetaTrader 5 Android · Memasang pending order dan memilih masa berlaku](https://www.metatrader5.com/en/mobile-trading/android/help/trade/pending_place)
- [MetaTrader 5 Android · Mengubah dan membatalkan pending order](https://www.metatrader5.com/en/mobile-trading/android/help/trade/pending_change)
- [MetaTrader 5 Android · Properti simbol](https://www.metatrader5.com/en/mobile-trading/android/help/quotes)
- [MetaTrader 5 Android · Riwayat Orders, Deals dan Positions](https://www.metatrader5.com/en/mobile-trading/android/help/history)
- [MetaTrader 5 · Eksekusi limit dan stop](https://www.metatrader5.com/en/terminal/help/trading/performing_deals)
- [Amy FX Academy · Syarat entry dan batas bukti pada replay](../ACADEMY_TRADING_RULES.md)

</details>
