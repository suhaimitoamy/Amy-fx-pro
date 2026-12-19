# Bab 06 · Timeframe, Sesi Trading, dan Karakter XAU/USD

[Belajar](../ACADEMY_CURRICULUM.md) · Level 1 · Fondasi trading · Timeframe, sesi dan XAU/USD

## 1. Pengertian Timeframe dan Hubungannya
**Timeframe** adalah durasi waktu yang diwakili oleh **satu batang candlestick** di grafik:

| Timeframe | Durasi 1 Candle | Isi di Dalamnya | Peran Utama |
| --- | --- | --- | --- |
| **D1** (*Daily*) | 1 hari | 6 candle H4 | Melihat tren besar & likuiditas harian |
| **H4** | 4 jam | 4 candle H1 | Menentukan arah utama (*HTF Bias*) |
| **H1** | 1 jam | 4 candle M15 | Memetakan konteks & *dealing range* |
| **M15** | 15 menit | 3 candle M5 | Menandai area pantau (*POI*) |
| **M5** | 5 menit | 5 candle M1 | Konfirmasi & pemicu eksekusi |

Semua *timeframe* menampilkan **harga pasar yang sama**, hanya berbeda tingkat ketelitiannya. Semakin besar *timeframe*, semakin bersih arah utamanya dan semakin sedikit gangguan pergerakan kecil (*noise*).

## 2. Mengapa Waktu Penutupan Candle Sangat Penting
Pada jam **09.20**, seorang trader yang membuka **M5** melihat candle `09.15–09.20` sudah **selesai**, sedangkan trader yang membuka **M15** melihat candle `09.15–09.30` **baru berjalan 5 menit** dan belum selesai.

Perbedaan ini menjelaskan mengapa konfirmasi **wajib** menyebutkan *timeframe*-nya secara jelas: pernyataan "candle sudah *close* menembus *high*" di M5 **belum tentu** sudah *close* di M15 atau H1.

## 3. Tiga Sesi Utama Pasar Emas (XAU/USD)
Pasar emas bergerak hampir 24 jam selama hari kerja (Senin–Jumat), tetapi tingkat volume dan kecepatannya terbagi ke dalam tiga sesi besar. Perkiraan berikut menggunakan zona waktu **WITA (UTC+8)** *(dapat bergeser 1 jam saat pergantian musim / Daylight Saving Time di Eropa dan AS)*:

| Sesi | Perkiraan Jam (WITA) | Karakter Umum XAU/USD |
| --- | --- | --- |
| **Asia** (Tokyo / Sydney) | ± 06.00 – 14.00 | Cenderung lebih tenang, sering membentuk rentang *sideways* (*Asia High & Asia Low*) |
| **London** | ± 15.00 – 23.00 | Likuiditas mulai meningkat; sering menyapu *high/low* Asia sebagai gerakan awal |
| **New York** | ± 20.00 – 04.00 | Volatilitas tertinggi, terutama saat **overlap London–New York (± 20.00 – 23.00)** dan rilis data AS |

## 4. Karakter Khusus XAU/USD
Dibandingkan pasangan mata uang utama seperti EUR/USD, emas (XAU/USD) memiliki beberapa sifat khas yang perlu dipahami sejak awal:
- **Rentang gerak harian lebih lebar:** Pergerakan $15–$40 dalam satu hari perdagangan adalah hal yang wajar.
- **Peka terhadap jam rilis berita AS:** Pada pukul **20.30 / 21.30 WITA** (tergantung DST), data ekonomi AS sering memicu lonjakan cepat dua arah sebelum membentuk arah sebenarnya.
- **Sumbu (*wick*) lebih panjang:** Sapuan *high* atau *low* sebelumnya (*liquidity sweep*) sangat sering terjadi pada jam pembukaan sesi London dan New York.

## 5. Cara Menggabungkan Timeframe dan Sesi
Pendekatan kerja yang rapi pada XAU/USD selalu menggabungkan **peta besar** dan **waktu aktif**:
1. Tandai batas sesi sebelumnya (*Previous Day High/Low* dan *Asia High/Low*).
2. Gunakan **H4/H1** untuk memahami arah besar, lalu tunggu harga memasuki area penting pada jam aktif **London** atau **New York**.
3. Hindari memaksakan eksekusi pada jam sepi atau beberapa menit sebelum rilis berita berdampak tinggi ketika *spread* dan volatilitas tidak terkendali.

## Latihan mandiri · Satu menit sebelum New York

Kita pindah ke **16 Desember 2026 pukul 19.59 WITA**. Temanmu tinggal di zona UTC. Dia ingin tahu apakah M15 yang dimulai pukul 11.45 UTC sudah selesai. Dia juga ingin tahu apakah candle itu dimulai di NY Killzone.

Saya hanya membuka dua M5 yang sudah selesai dan satu yang sedang berjalan. Kolom paling kanan berisi harga terakhir yang tersedia pada saat jeda.

| M5 WITA | Open | High | Low | Terakhir |
|---|---:|---:|---:|---:|
| 19.45 | 2.431,20 | 2.431,80 | 2.430,90 | 2.431,50 |
| 19.50 | 2.431,50 | 2.432,40 | 2.431,10 | 2.432,00 |
| 19.55 · berjalan | 2.432,00 | 2.432,20 | 2.431,40 | 2.431,70 |

Tulis balasan singkat untuk temanmu. Samakan zona waktunya dulu. Sebutkan M5 terakhir yang sudah selesai, status M15 dan kapan kamu bisa memeriksa hasil akhirnya. Tandai juga angka yang masih mungkin berubah pada baris terakhir.

<details>
<summary>Periksa balasan sebelum memajukan waktu</summary>

“11.45 UTC itu 19.45 WITA. Pada 19.59, M5 terakhir yang selesai berlabel 19.50. M15 kita masih berjalan sampai 20.00 WITA dan dimulai sebelum NY Killzone.”

Di baris terakhir, open tetap. High bisa bertambah, low bisa turun dan harga terbaru bisa bergerak ke kedua arah. Pada jeda ini kita belum boleh mengisi close akhir dengan 2.431,70.

Kalau kamu sudah menandai NY Killzone, coba periksa tanggalnya. Pada 15 Juli, pukul 19.45 WITA memang berada di dalam jendela itu. Pada 16 Desember, kita masih menunggu sampai pukul 20.00.

</details>

Sekarang waktu sudah mencapai **20.00 WITA** dan semua data periode sebelumnya telah diterima. M5 pukul 19.55 selesai dengan open 2.432,00, high 2.432,20, low 2.430,50 dan close 2.430,80. Harga pertama pada pukul 20.00 adalah 2.430,65.

Susun M15. Apa yang akan kamu lakukan dengan 2.430,65? Setelah itu tentukan apakah candle yang baru selesai dan candle yang baru dimulai mendapat label sesi yang sama jika kita menilai waktu pembukaannya.

<details>
<summary>Buka hasil M15 dan periksa kedua tanggal</summary>

M15 pukul 19.45 memiliki **O 2.431,20 · H 2.432,40 · L 2.430,50 · C 2.430,80**. High berasal dari M5 kedua dan low dari M5 ketiga. Angka 2.430,65 menjadi open periode berikutnya.

Candle 19.45 dimulai sebelum NY Killzone. Candle 20.00 dimulai tepat saat NY Killzone pada tanggal itu. Kalau kamu melihat label NY di layar sekarang, jangan memindahkannya ke semua candle yang sudah berlalu.

Seandainya kita mengulang jam yang sama pada 15 Juli, kedua waktu pembukaan itu sama-sama berada di NY Killzone. Kita hanya mengubah tanggal, tanpa mengubah satu pun angka harga.

</details>

## Uji paham

Berikan satu poin pada setiap jawaban benar.

**1.** Pukul 10.14 WITA, M5 aktif berlabel 10.10. Kapan periode itu berakhir?

- **A.** 10.15
- **B.** 10.14
- **C.** 10.20

<details>
<summary>Periksa jawaban 1</summary>

**A.** Label menunjukkan awal. Tambahkan lima menit. Pembaruan tepat 10.15 masuk ke candle baru.

</details>

**2.** Kamu menyusun M15 pukul 11.30. M5 pukul 11.30 dan 11.40 sudah ada. Pukul 11.45 sudah lewat, tetapi M5 pukul 11.35 belum diterima. Apa yang kamu catat?

- **A.** Pakai M5 pukul 11.25 sebagai pengganti.
- **B.** Data untuk menyusun M15 itu belum lengkap.
- **C.** Pakai harga tertinggi dan terendah dari dua M5 yang terlihat sebagai hasil pasti.

<details>
<summary>Periksa jawaban 2</summary>

**B.** Kita kehilangan lima menit di tengah. Periode yang hilang bisa memuat high atau low yang mengubah hasil.

</details>

**3.** Rekaman menunjukkan 16 Desember pukul 17.40 UTC. Kapan waktu yang sama dalam WITA?

- **A.** 16 Desember pukul 09.40.
- **B.** 16 Desember pukul 17.40.
- **C.** 17 Desember pukul 01.40.

<details>
<summary>Periksa jawaban 3</summary>

**C.** Tambahkan delapan jam ke UTC dan pindahkan tanggal ketika melewati tengah malam.

</details>

**4.** Pada 15 Juli 2026 pukul 14.30 WITA, label apa yang muncul menurut tabel Mapping?

- **A.** Asia Killzone.
- **B.** London Killzone.
- **C.** NY Killzone.

<details>
<summary>Periksa jawaban 4</summary>

**B.** Pada tanggal itu jendela London dimulai 14.00 WITA. Kalau kamu menunggu sampai 15.00, periksa apakah kamu memakai kolom Desember.

</details>

**5.** Satu H1 selesai. High dan low H1 itu berasal dari satu M5 yang sama. Dari OHLC M5 tersebut saja, bisakah kita memastikan ekstrem mana yang terjadi lebih dulu jika keduanya berada di luar badan?

- **A.** Belum. Kita perlu informasi urutan yang lebih rinci.
- **B.** Bisa. Warna H1 menentukan urutannya.
- **C.** Bisa. High selalu lebih dulu karena ditulis sebelum low.

<details>
<summary>Periksa jawaban 5</summary>

**A.** Berpindah timeframe baru menyelesaikan pertanyaan urutan jika bukti yang kita butuhkan benar-benar terlihat.

</details>

Empat jawaban benar memenuhi ambang teori. Untuk praktik, periksa apakah kamu bisa menyusun sendiri tiga M5 yang tepat, berhenti saat data belum cukup dan memilih kolom tanggal yang benar.

## Ujian Level 1 · Baca akun dan chart yang sama

Saya beri kamu dua layar dari satu akun. Tidak ada pertanyaan tentang ke mana emas akan bergerak. Ceritakan apa yang sudah terjadi dan apa yang masih belum diketahui pada **16 Desember 2026 pukul 15.12 WITA**.

**Layar akun demo**

| Keterangan | Catatan simulasi |
|---|---|
| Produk | CFD XAU/USD · 100 troy ounce per lot |
| Saldo sebelum transaksi | 500,00 USD |
| Riwayat order | Sell Limit 0,02 lot di 2.452,00 · Filled |
| Riwayat deal | Sell masuk 0,02 lot di 2.452,00 pukul 15.06 |
| Posisi | Masih terbuka |
| Bid / Ask terbaru | 2.451,20 / 2.451,50 |

Tidak ada posisi lain, setoran, penarikan, komisi atau biaya inap. Semua harga transaksi sudah memakai sisi Bid atau Ask yang sesuai.

**Layar chart Bid**

| M5 | Open | High | Low | Harga terakhir |
|---|---:|---:|---:|---:|
| 15.00 | 2.450,80 | 2.451,70 | 2.450,40 | 2.451,40 |
| 15.05 | 2.451,40 | 2.452,30 | 2.451,00 | 2.451,60 |
| 15.10 | 2.451,60 | 2.451,80 | 2.451,10 | 2.451,20 |

Coba jelaskan dengan bahasamu sendiri.

1. Produk dan jenis dana apa yang digunakan? Apa bukti penjualan sudah terjadi?
2. Jika posisi ditutup pada kuotasi yang terlihat, harga mana yang dipakai? Berapa spread sekarang dan berapa selisih posisi dalam pip?
3. Berapa hasil berjalan, balance dan equity saat jeda? Bisakah kamu menentukan margin dari informasi yang diberikan?
4. Tunjuk M5 terakhir yang sudah selesai dan bacakan OHLC-nya. Apakah M15 pukul 15.00 sudah punya close akhir?
5. Sebutkan label jendela Mapping saat itu. Apakah label tersebut cukup untuk membuka transaksi baru?

<details>
<summary>Buka pemeriksaan setelah kelima jawaban dicatat</summary>

**Akun dan transaksi.** Ini kontrak selisih harga atas emas dengan dana virtual. Sell Limit tercatat Filled. Deal masuk mengonfirmasi penjualan 0,02 lot pada 2.452,00. Posisi masih ada.

**Dua jenis selisih.** Menutup SELL berarti membeli kembali di Ask 2.451,50. Spread terbaru 2.451,50 − 2.451,20 = 0,30 atau 3 pip. Selisih posisi 2.452,00 − 2.451,50 = +0,50 atau **+5 pip**. Kalau kamu mendapat +8 pip, lihat apakah kamu memakai Bid untuk keluar. Kalau mendapat +2 pip, periksa apakah spread dipotong lagi.

**Nilai akun.** Posisi mewakili 2 troy ounce. Hasil berjalan +1,00 USD. Balance 500,00 USD dan equity 501,00 USD. Kita belum diberi leverage untuk perhitungan margin dalam model latihan. Mengambil leverage dari contoh Bab 03 akan memasukkan informasi yang tidak diberikan di soal ini.

**Batas candle.** M5 pukul 15.05 sudah selesai dengan O 2.451,40, H 2.452,30, L 2.451,00 dan C 2.451,60. M5 pukul 15.10 serta M15 pukul 15.00 masih berjalan sampai 15.15.

**Konteks waktu.** Pukul 15.12 pada tanggal itu berada di London Killzone. Kita baru tahu kapan peristiwa terjadi. Kita belum memeriksa syarat untuk membuka transaksi lain.

</details>

Periksa setiap kemampuan secara terpisah. Jika kamu tertukar dana demo dan uang riil, buka [Bab 01](01-mengenal-trading-emas.md). Jika keliru memilih harga keluar, kembali ke [Bab 02](02-bid-ask-spread-pip-dan-point.md). Untuk nilai uang dan saldo, gunakan [Bab 03](03-lot-leverage-margin-balance-dan-equity.md). Bila belum yakin pesanan sudah terlaksana, telusuri [Bab 04](04-market-limit-dan-stop-di-mt5.md). Bila kesulitannya ada di harga terakhir, bandingkan [Bab 05](05-candlestick-dan-ohlc.md) dengan jeda 09.27 di bab ini.

## Satu penanda yang belum boleh kita pasang

Tetap di chart ujian. Geser perhatianmu dari kolom close ke kolom **high**. High pertama 2.451,70, high kedua 2.452,30 dan high ketiga sejauh ini 2.451,80.

Puncak di tengah terlihat jelas. Kamu mungkin sudah ingin memberi tanda di sana. Saya ingin menahan jarimu sebentar.

**Kalau sebelum 15.15 harga naik sampai 2.452,40, apa yang terjadi pada puncak yang ingin kamu tandai tadi?**

Kita akan membawa tiga candle ini ke Bab 07. Di sana kita mulai belajar kapan sebuah titik balik benar-benar bisa dikonfirmasi.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

**Visual dan waktu.** Kunci semua chart pada satu jam simulasi. Pisahkan label waktu mulai, batas akhir dan waktu observasi. Saat mundur ke 09.27, sembunyikan OHLC akhir D termasuk perubahan skala yang membocorkan harga. Sediakan tiga kartu yang bisa dipilih lewat ketukan atau daftar. Saat satu bagian hilang, terima pilihan data tidak lengkap. Pertahankan logika batas periode dan penyaringan candle tertutup yang sama dengan Mapping dan Candle Replay.

**Sesi.** Gunakan Asia/Makassar untuk tampilan dan America/New_York untuk aturan waktu pada versi acuan. Label tabel menggambarkan hasil klasifikasi jam aktual pada dua tanggal contoh. Jangan memakai rentang gabungan DST dan EST sebagai durasi satu sesi. Pemeriksaan jam tidak menggantikan pemeriksaan kalender, kesehatan data atau aturan entry. Tabel menggambarkan jam model, tanpa rekomendasi waktu transaksi.

**Penilaian.** Catat pengelompokan periode, ketepatan OHLC, batas informasi, konversi tanggal dan label sesi secara terpisah. Pada ujian level, simpan bukti pilihan tiap layar dan jawaban pertama. Jika pembaca membaca candle berjalan sebagai final, ulangi pada 15.14 dan 15.15 dengan data lengkap. Jika memakai Bid untuk menutup SELL, sorot sisi kuotasi. Jangan menilai bab struktur melalui pertanyaan penutup.

**Rujukan**

- [MetaTrader 5 · Pembentukan candle dari data satu menit](https://www.metatrader5.com/en/terminal/help/trading_advanced/price_data)
- [BMKG · Tanda Waktu Nasional](https://www.bmkg.go.id/tanda-waktu)
- [NIST · Pergantian DST di Amerika Serikat](https://www.nist.gov/pml/time-and-frequency-division/popular-links/daylight-saving-time-dst)
- [Amy FX Pro · Pengelompokan periode dan klasifikasi jam](../../../app/src/main/assets/apps/mapping/js/ict-workspace/adaptive-playbook-engine.js)
- [Amy FX Pro · Kelengkapan H4 dan kesehatan data](../../../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-policy.js)
- [Amy FX Pro · Penggunaan status waktu pada Mapping](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js)

</details>
