# Bab 16 · Buy-Side Liquidity (BSL) dan Sell-Side Liquidity (SSL)

[Belajar](../ACADEMY_CURRICULUM.md) · Level 3 · Liquidity · BSL dan SSL

## 1. Pengertian BSL dan SSL
Dalam pemetaan likuiditas XAU/USD, area tempat *resting orders* diperkirakan menumpuk dibagi menjadi dua sisi utama berdasarkan jenis transaksi yang berpotensi terpicu:

- **Buy-Side Liquidity (BSL):** Kandidat area order **beli** yang berada **di atas** *swing high*, puncak sesi, atau batas atas rentang harga. Istilah "buy" tidak berarti trader harus langsung membeli di harga tersebut, melainkan merujuk pada sisi transaksi yang terpicu apabila level itu ditembus ke atas.
- **Sell-Side Liquidity (SSL):** Kandidat area order **jual** yang berada **di bawah** *swing low*, dasar sesi, atau batas bawah rentang harga.

Secara keseluruhan, pergerakan harga pasar emas cenderung berpindah bolak-balik di antara dua sisi tersebut—dari BSL menuju SSL, lalu kembali menuju BSL—seperti aliran ayunan (*ping-pong*) antara dua kolam lawan transaksi.

## 2. Mekanisme Penutupan Posisi di Balik Label BSL dan SSL
Untuk memahami mengapa puncak membawa label *buy* dan dasar membawa label *sell*, perhatikan jenis transaksi yang dibutuhkan untuk menutup posisi yang sudah terbuka:

| Jenis Posisi Awal | Lokasi *Stop Loss* yang Diamati | Transaksi Penutupan yang Diperlukan | Label Likuiditas |
|---|---|---|---|
| **SELL** | Di atas *swing high* (mis. `2.487,00`) | **BUY** (membeli kembali untuk menutup posisi jual) | **BSL** (di atas harga) |
| **BUY** | Di bawah *swing low* (mis. `2.478,00`) | **SELL** (menjual untuk menutup posisi beli) | **SSL** (di bawah harga) |

Di samping penutupan posisi (*stop loss*), sisi yang sama juga dapat menampung *pending order* masuk baru:
- Di area **BSL** (di atas puncak `2.487,00`), selain pemegang SELL yang menutup posisi, dapat terdapat order *buy stop* milik trader *breakout* maupun pihak institusi yang bersedia menjual ke dalam lonjakan permintaan beli tersebut.
- Di area **SSL** (di bawah dasar `2.478,00`), selain pemegang BUY yang menutup posisi, dapat terdapat order *sell stop* milik trader *breakout* maupun pihak institusi yang bersedia membeli ke dalam tekanan jual tersebut.

Dari grafik harga saja, porsi antara order penutupan dan order pembukaan posisi baru tidak dapat dipisahkan. Label BSL dan SSL berfungsi semata-mata untuk menamai sisi transaksi yang berpotensi aktif di ekstrem struktur.

## 3. Penempatan Garis Acuan BSL dan SSL
Penandaan BSL dan SSL pada grafik XAU/USD wajib menggunakan harga ekstrem yang dapat diverifikasi secara objektif, bukan offset perkiraan yang tidak seragam:
- **BSL:** Garis diletakkan tepat pada harga ***high*** *swing* (contoh: `2.487,00`), dengan keterangan BSL di sisi **atas** garis.
- **SSL:** Garis diletakkan tepat pada harga ***low*** *swing* (contoh: `2.478,00`), dengan keterangan SSL di sisi **bawah** garis.

Menambahkan jarak acak seperti `0,01` atau `0,50` di luar ekstrem menghasilkan acuan yang berbeda-beda antar pengamat. Pemisahan pernyataan juga harus jelas: "acuan BSL diletakkan di `2.487,00`" adalah fakta pemetaan, sedangkan "seluruh *stop loss* pasar dipasang tepat di `2.487,00`" adalah klaim yang tidak dapat dibuktikan dari OHLC.

## 4. Memilah Kandidat BSL dan SSL yang Masih Aktif
Tidak semua *swing* masa lalu masih berlaku sebagai tujuan likuiditas. Setiap *swing* yang sudah terkonfirmasi harus diperiksa terhadap seluruh harga ekstrem sejenis yang terbentuk **sesudahnya** hingga waktu pengamatan.

### Pemeriksaan Sisi Atas (BSL) pada XAU/USD M5 (Pukul 09.50 WITA)
Harga terakhir berada di **`2.478,80`**.

| High Asal | Harga | High Tertinggi Sesudahnya (s.d. 09.50) | Status Kandidat |
|---|---:|---:|---|
| 09.05 | 2.485,00 | 2.487,00 | Terambil (sudah dilewati) |
| 09.15 | 2.487,00 | 2.486,80 | **Aktif (BSL)** |
| 09.25 | 2.486,00 | 2.486,80 | Terambil (sudah dilewati) |
| 09.40 | 2.486,80 | 2.486,60 | **Aktif (BSL)** |

Walaupun puncak `09.05` (`2.485,00`) paling dekat secara angka, puncak tersebut sudah dilewati oleh `09.15`. Demikian pula puncak `09.25` (`2.486,00`) sudah dilewati oleh sumbu (*wick*) candle `09.35` (`2.486,40`) meskipun belum ada *close* di atasnya. Untuk status **likuiditas**, sentuhan sumbu sudah cukup untuk mengeluarkan level lama dari daftar kandidat aktif.

### Pemeriksaan Sisi Bawah (SSL) pada XAU/USD M5 (Pukul 09.50 WITA)

| Low Asal | Harga | Low Terendah Sesudahnya (s.d. 09.50) | Status Kandidat |
|---|---:|---:|---|
| 09.10 | 2.480,00 | 2.478,00 | Terambil (sudah dilewati) |
| 09.20 | 2.478,00 | 2.478,50 | **Aktif (SSL)** |
| 09.30 | 2.479,00 | 2.478,50 | Terambil (sudah dilewati) |

Candle `09.45` memiliki *low* `2.478,50` yang lebih dekat ke harga sekarang, namun belum masuk ke daftar SSL aktif karena pada pukul `09.50` candle kanan untuk mengonfirmasi *swing low* tiga candle belum selesai terbentuk.

### Peta Gabungan Pukul 09.50 WITA

| Harga | Keterangan | Jarak dari `2.478,80` |
|---:|---|---:|
| 2.487,00 | BSL M5 · 09.15 (mayor) | `8,20` ke atas |
| 2.486,80 | BSL M5 · 09.40 (minor) | `8,00` ke atas |
| **2.478,80** | **Harga saat pengamatan** | — |
| 2.478,00 | SSL M5 · 09.20 (mayor) | `0,80` ke bawah |

## 5. Sifat Netral Pemetaan terhadap Bias Trader
Label BSL dan SSL bersifat objektif dan **tidak bergantung pada rencana transaksi pengamat**. Baik trader yang mencari skenario naik, skenario turun, maupun pengamat yang memilih menunggu karena ketidakselarasan *timeframe* tinggi tetap memberi label **BSL** pada `2.486,80` dan **SSL** pada `2.478,00`.

Jarak yang lebih dekat menuju suatu level (misalnya SSL `0,80` vs BSL `8,00`) merupakan fakta pengukuran, bukan jaminan bahwa level terdekat pasti dicapai terlebih dahulu atau memiliki jumlah order lebih besar. Penentuan arah dan urutan target memerlukan konteks *dealing range*, *market structure*, serta bias *timeframe* tinggi yang dibahas pada bab-bab selanjutnya.

## Praktik mandiri · Tiga label hilang dari chart

Pada simulasi lain, harga terakhir 2.507,20. Jam 14.00 WITA. Semua titik berikut adalah swing minor M5 yang sudah dikonfirmasi. Daftar diringkas. Kolom kanan sudah mencakup perjalanan harga setelah setiap titik hingga waktu pengamatan.

| Titik | Harga | Ekstrem sejenis sesudahnya |
|---|---:|---:|
| High A | 2.512,00 | Tertinggi 2.511,90 |
| Low B | 2.503,00 | Terendah 2.503,00 |
| High C | 2.509,50 | Tertinggi 2.510,00 |
| Low D | 2.503,00 | Terendah 2.504,20 |
| High E | 2.510,00 | Tertinggi 2.508,90 |

Sebelum melihat pembahasan, pilih tiga **titik asal** yang masih tersedia. Letakkan nama sisi atas atau bawah pada masing-masing. Urutkan yang di atas dari harga terdekat dan tulis berapa jarak ke garis bawah.

Ada dua dasar yang harganya persis sama. Untuk saat ini gunakan nama sisi yang baru kamu pelajari. Simpan pertanyaan tentang nama khususnya untuk sebentar lagi.

<details>
<summary>Cocokkan hasil dengan lima pemeriksaan</summary>

1. High A masih tersedia. Batas tertinggi berikutnya kurang 0,10. Sisinya BSL.
2. High C sudah dilewati. High E masih tersedia sebagai BSL.
3. Low B sudah disentuh lagi tepat di harganya. Low D menjadi titik asal yang masih tersedia di sisi SSL.
4. Urutan di atas dari harga sekarang adalah E di 2.510,00, jarak 2,80, lalu A di 2.512,00, jarak 4,80.
5. Garis bawah 2.503,00 berjarak 4,20. Di sana kita menggambar satu harga dengan riwayat dua dasar.

Kalau kamu menghapus seluruh garis bawah karena B pernah disentuh, coba mulai ulang pemeriksaan dari D. Saat kamu memeriksa **sesudah D**, bolehkah kejadian yang membentuk D sendiri dimasukkan lagi?

</details>

## Uji paham

**1.** Tindakan apa yang diperlukan untuk menutup posisi SELL?

- **A.** Menjual lagi sebesar posisi awal.
- **B.** Mengubah label garis menjadi SSL.
- **C.** Membeli kembali jumlah yang sesuai.

<details>
<summary>Periksa 1</summary>

**C.** Kita membicarakan sisi transaksi penutupan posisi jual.

</details>

**2.** Ada high aktif 2.506,70. Di mana garis acuan BSL diletakkan pada peta?

- **A.** Di 2.506,70 dengan label di sisi atas.
- **B.** Selalu 0,50 lebih tinggi.
- **C.** Di tengah body candle asal.

<details>
<summary>Periksa 2</summary>

**A.** Ekstrem memberi harga acuan yang bisa diperiksa. Jarak order sebenarnya tidak disediakan.

</details>

**3.** Kamu mengamati skenario naik. Apa nama sisi di bawah swing low yang masih tersedia?

- **A.** BSL karena skenario naik.
- **B.** SSL.
- **C.** Namanya baru ada setelah entry.

<details>
<summary>Periksa 3</summary>

**B.** Nama mengikuti sisi ekstrem yang ditandai.

</details>

**4.** Sebuah high sudah dilewati dengan sumbu lalu harga ditutup di bawahnya. Bagaimana status high lama dalam daftar kandidat swing yang belum tercapai?

- **A.** Dikeluarkan walaupun belum ada BOS naik di sana.
- **B.** Tetap tersedia sampai ada close di atasnya.
- **C.** Berubah menjadi low.

<details>
<summary>Periksa 4</summary>

**A.** Untuk status sentuhan kita memeriksa high berikutnya. Untuk penembusan struktur kita memeriksa close.

</details>

**5.** Satu SSL lebih dekat daripada dua BSL. Kesimpulan mana yang bisa diukur?

- **A.** Jumlah order jual lebih besar.
- **B.** Harga pasti turun dahulu.
- **C.** Jarak menuju garis bawah lebih pendek.

<details>
<summary>Periksa 5</summary>

**C.** Jarak dapat dihitung dari harga sekarang. Banyaknya order dan urutan gerak belum diberikan.

</details>

Periksa teori dan praktik secara terpisah, masing-masing dengan sasaran empat dari lima. Kalau salah label, balik lagi dua kartu posisi. Kalau salah memilih kandidat, mulai dari candle setelah titik asal dan telusuri kolom ekstrem berikutnya.

## Dua dasar, satu harga

B dan D sama-sama berada di 2.503,00. Saya ingin kamu tetap menyimpan huruf keduanya di chart. B pernah disentuh, tetapi D masih memberi kita alasan untuk memperhatikan harga yang sama.

Sekarang bayangkan low D ada di **2.503,01**. Di layar HP, kedua ujung itu hampir pasti tampak sejajar jika kamu memperkecil gambarnya. Apakah kita masih memberi keduanya nama yang sama? Di Bab 17 kita akan memperbesar angka tanpa mengubah posisi chart.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Pada Liquidity Hunt, gunakan hanya kandidat swing M5 dari ujian Bab 14. Harga acuan 2.478,80. Jangan menambahkan level sesi atau M15 ke tugas ini. Tampilkan daftar berdasarkan waktu dan harga untuk pengguna yang kesulitan mengetuk dua garis berjarak 0,20.

Pisahkan kelompok sisi dari nama spesifik mesin. Dalam latihan mandiri terima sisi jual di D termasuk jawaban EQL, yang baru dijelaskan di Bab 17. Identitas asal dan harga garis dinilai terpisah. Jangan menampilkan dua target identik di 2.503,00. Periksa dengan [poolsFor](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) dan [aturan Academy](../ACADEMY_TRADING_RULES.md).

Untuk konsep posisi lihat kembali [Bab 01](01-mengenal-trading-emas.md) dan [penutupan posisi menurut sistem akun di MetaTrader 5](https://www.metatrader5.com/en/terminal/help/trading/performing_deals). Untuk istilah stop gunakan [glosarium CME Group](https://www.cmegroup.com/education/glossary). Penamaan BSL dan SSL pada latihan mengikuti model Amy FX Pro. Tidak ada penilaian tindakan order atau klaim tentang jumlah order aktual.

</details>
