# Bab 61 · Berita, Kesiapan Data dan No Trade

[Belajar](../ACADEMY_CURRICULUM.md) · Level 8 · Full trading model · Berita dan no trade

## 1. Kapan analisis lengkap harus berhenti?
Candle emas dapat memperlihatkan seluruh pola konfirmasi saat kalender belum terverifikasi. Dalam keadaan itu, pisahkan hasil pembacaan chart dari izin simulasi. Periksa sesi dan rollover, kelengkapan data, kalender beserta kunci berita, lalu batas harian.

## 2. Menguji arti status REPLAY
Bayangkan grafik historis berhenti lima menit sebelum sebuah pengumuman. Data candle tersedia, sementara riwayat kalender kosong. Label **REPLAY** menjelaskan cara grafik diputar. Kamu belum punya bukti bahwa jendela berita saat itu aman.

Catat alasan penundaan secara spesifik. Ketika data tersedia kembali, periksa ulang harga dan status peluang karena TP1 mungkin sudah tercapai selama menunggu.

## 3. Chart yang sama, keputusan yang berbeda

> Simulasi XAU/USD, Rabu 17.45 WITA. Semua label berita dan sesi dalam latihan ini rekaan. Ambil tiket [Bab 60](60-trading-plan-lengkap.md). Belum ada order atau posisi di broker.

Temanmu membuka gambar yang kamu kirim. Dia melihat BUY, garis 2.416,35 dan tujuan pertama 2.420,50. Dia bertanya, “Kalau sampai di situ tinggal masuk, kan?”

Coba buka gambar itu sekali lagi. Ada satu hal yang tidak bisa dijawab oleh wick setinggi apa pun. Apakah pada saat keputusan dibuat kita mempunyai informasi yang cukup untuk memproses entry?

## 4. Dua HP pada pukul 17.45

Kedua layar menerima harga 2.417,00 dan candle yang sama. Sesi terbuka, data lengkap, batas harian aman. Di kiri status kalender **SAFE**. Di kanan **UNVERIFIED**.

Jangan menambahkan asumsi berita apa yang akan keluar. Tulis apa yang boleh dilakukan pada setiap layar dengan informasi yang tersedia.

<details>
<summary>Buka keputusan tanpa menggeser chart</summary>

Di kiri kita boleh melanjutkan pemeriksaan. Harga langsung gagal RR, sehingga hasil pada tiket utama tetap **WAIT_RETRACEMENT**. Label SAFE tidak mengubah 1,40 menjadi 1,50.

Di kanan kalender belum terverifikasi. Mapping memberi **NEWS_LOCK**. Jangan memproses entry baru. Tidak melihat daftar berita di layar belum membuktikan bahwa periode tersebut aman.

Kalau kamu memilih BUY pada kedua layar karena analisisnya sama, perhatikan ada dua pekerjaan. Kita dapat menyimpan pengamatan teknikal yang sama, lalu mengambil keputusan berbeda sesuai keadaan data.

</details>

## 5. Bagaimana kalau saya membuka replay?

Di replay kamu mungkin melihat label **REPLAY** dan bisa menjalankan pengujian teknikal. Apa yang boleh kamu tulis pada kolom kalender historis jika rekaman berita asli tidak tersedia?

<details>
<summary>Bandingkan dua catatan jurnal</summary>

“Kalender aman karena replay berjalan” memberi kesimpulan yang tidak pernah kita ukur.

Saya akan menulis, “Uji teknikal dengan status REPLAY. Riwayat berita pada jam tersebut tidak tersedia.” Kalau kita sengaja memberi label risiko berita untuk menguji keputusan, tulis bahwa itu skenario simulasi.

Dengan cara ini kamu tetap bisa belajar membaca harga tanpa mengubah sebuah kekosongan data menjadi bukti keamanan.

</details>

## 6. Empat pemeriksaan sebelum memperbesar chart

Pada bab sebelumnya saya membiarkan kamu menyelesaikan perhitungan dahulu supaya akibat pengaman terlihat. Saat menjalankan sesi sendiri, buka bagian ini sejak awal dan periksa lagi ketika akan mengambil keputusan.

**Sesi.** Jika sesi ditutup pada akhir pekan atau sedang dalam jeda pergantian hari, hentikan rencana entry baru. Gunakan status sesi dari mesin. Jangan memaksakan jam tetap dari satu tangkapan layar sepanjang tahun.

**Data.** Periksa harga terkini, kelengkapan seri dan waktu M5 terakhir yang diterima. Jam di sudut HP bisa terus bergerak meski chart berhenti menerima data.

**Kalender.** Bedakan kalender terverifikasi aman, risiko berita yang sedang dikunci dan keadaan yang belum terverifikasi. Kita tidak perlu menebak arah emas dari judul sebuah berita untuk memutuskan menunggu.

**Batas harian.** Buka jurnal pada hari WITA yang sesuai. Jika status mengunci, kualitas setup tidak menghapus kunci tersebut. Posisi yang sudah ada tetap perlu dipantau di broker.

## 7. Lima menit sejak penutupan terakhir

Kembali ke layar kiri. Jam menunjukkan 17.49.59 dan M5 tertutup terakhir berakhir 17.45. Harga baru tersedia, seri lain valid, pengaman lolos. Satu detik kemudian jam 17.50.00, tetapi candle baru belum masuk.

Apakah angka harga berjalan yang berubah sudah cukup untuk memastikan data M5 terkini?

<details>
<summary>Hitung umur data dalam detik</summary>

Pada 17.49.59 umur M5 tertutup 299 detik. Syarat umur khusus keputusan Mapping masih terpenuhi. Pada 17.50.00 umur menjadi 300 detik. Mesin mensyaratkan umur **kurang dari 300 detik**. Tanpa M5 baru, status menjadi DATA_INVALID pada simulasi ini.

Ketika candle baru benar-benar tersedia, hitung ulang peta dan periksa apa yang sudah terjadi selama lima menit itu. Mungkin harga mengenai acuan, mungkin target tercapai, mungkin konteks berubah. Jangan mencatat pengisian dari informasi yang tidak kamu miliki.

</details>

Perhatikan mengapa kita tidak otomatis kembali ke tiket lama begitu penghalang hilang. Waktu terus berjalan selama layar terkunci. Izin untuk memeriksa lagi dan kelayakan rencana lama adalah dua jawaban yang berbeda.

## Praktik · pilih alasan berhenti yang pertama

Setiap kartu memakai peta yang sama dan dimulai dari awal. Riwayat M5 sudah ada. Semua kondisi yang tidak disebutkan dianggap lolos. Pilih status utama dan tindakanmu, lalu tulis informasi apa yang harus berubah sebelum pemeriksaan baru.

| Kartu | Kondisi |
|---|---|
| A | Rollover, kalender belum terverifikasi |
| B | Sesi terbuka, data terlambat, kalender terkunci |
| C | Data baik, risiko berita aktif, jurnal terkunci |
| D | Kalender aman, jurnal LOCKED |
| E | Semua lolos, harga 2.417,00 seperti tiket awal |

<details>
<summary>Cocokkan urutan yang ditampilkan Mapping</summary>

1. A memberi NO_SETUP karena sesi sedang jeda. Sesudah sesi terbuka periksa juga kalender.
2. B memberi DATA_INVALID. Tunggu data lengkap dan segar, lalu periksa kunci berita.
3. C memberi NEWS_LOCK. Setelah kunci berita hilang, pengaman harian masih perlu diperiksa.
4. D memberi DAILY_GUARD. Tidak ada entry baru selama penguncian.
5. E memberi WAIT_RETRACEMENT. Harga belum memenuhi metode langsung. Acuan awal kembali 2.416,35.

Satu poin untuk status dan tindakan yang sesuai pada setiap kartu. Target empat dari lima. Jika kamu membuka posisi ketika data atau pengaman memblokir, ulangi dengan menutup semua garis kecuali label status. Untuk kartu C, ubah hanya kalender ke SAFE. Perhatikan mengapa hasilnya berpindah ke D.

</details>

## Uji paham Bab 61

**1.** Apa yang diketahui dari UNVERIFIED?

- **A.** Tidak ada berita.
- **B.** Berita pasti membuat harga turun.
- **C.** Kalender belum terverifikasi.

<details>
<summary>Periksa 1</summary>

**C.** Tahan keputusan entry baru tanpa membuat dugaan arah.

</details>

**2.** Replay berjalan tanpa arsip berita. Apa catatan yang sesuai?

- **A.** Uji teknikal dengan riwayat berita tidak tersedia.
- **B.** Kalender historis pasti aman.
- **C.** Berita sudah masuk ke setiap wick.

<details>
<summary>Periksa 2</summary>

**A.** Kemampuan menjalankan simulasi tidak mengisi data yang hilang.

</details>

**3.** M5 terakhir berumur tepat 300 detik dan belum ada penutupan baru. Apa hasil syarat umur khusus?

- **A.** Lolos hingga 301 detik.
- **B.** Gagal.
- **C.** Lolos bila candle sebelumnya bullish.

<details>
<summary>Periksa 3</summary>

**B.** Batasnya kurang dari 300 detik.

</details>

**4.** Mengapa setelah satu penghalang hilang kita memeriksa ulang semuanya?

- **A.** Penghalang lain atau perubahan harga masih mungkin ada.
- **B.** Agar target bisa dipindahkan lebih jauh.
- **C.** Supaya tiket lama otomatis terisi.

<details>
<summary>Periksa 4</summary>

**A.** Status utama menunjukkan alasan pertama yang berlaku.

</details>

**5.** Apakah DAILY_GUARD membuktikan posisi di broker sudah ditutup?

- **A.** Ya, semua posisi.
- **B.** Ya, jika laba.
- **C.** Tidak, periksa status broker.

<details>
<summary>Periksa 5</summary>

**C.** Pengaman membatasi entry baru. Posisi aktif perlu diperiksa tersendiri.

</details>

Sasaran teori empat dari lima. Simpan keputusan kartu terpisah. Di Bab 62 kita akan menyembunyikan seluruh penanda analisis. Jam, harga dan status pengaman tetap terlihat. Apa yang akan kamu gambar pertama kali?

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Cocokkan urutan keputusan [analyzeLiquidityMap](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js) dengan [frameHealth](../../../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-policy.js). Kartu memiliki riwayat M5 sehingga cabang SCANNING tidak aktif. Gunakan label simulasi eksplisit. Jangan menilai arah berdasarkan dugaan reaksi berita.

</details>
