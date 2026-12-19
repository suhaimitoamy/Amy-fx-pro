# Bab 16 · Buy-Side dan Sell-Side Liquidity (BSL & SSL)

[Belajar](../ACADEMY_CURRICULUM.md) · Level 3 · Liquidity · BSL dan SSL

## 1. Mengapa stop penjual disebut buy-side?
Coba tutup posisi SELL di simulator. Untuk keluar kamu harus membeli kembali. Jika batas kerugianmu berada di atas swing high, order yang mungkin aktif di sana berarah beli. Itulah cara mengingat **Buy-Side Liquidity (BSL)**. Balik posisinya untuk memahami **Sell-Side Liquidity (SSL)** di bawah swing low.

## 2. Membaca dua sisi dari tengah rentang
XAU/USD berada di 2.410 dengan puncak 2.416 dan dasar 2.403. Tulis BSL sedikit di atas garis atas dan SSL sedikit di bawah garis bawah. Geser harga ke 2.415,90. Label tidak berpindah. Jarak ke puncak tinggal 0,10 tetapi arah perjalanan berikutnya masih terbuka.

Jika kamu membaca BSL sebagai instruksi BUY, coba sebutkan siapa yang membeli di sana. Salah satu kemungkinan justru penjual yang sedang keluar dengan rugi.

## 3. Mengapa di atas puncak tertulis “buy”?

> Buka peta asli [Bab 15](15-dasar-liquidity.md) pada 09.50 WITA. XAU/USD M5 simulasi. Harga terakhir 2.478,80 dan low candle terakhir 2.478,50. Kita hanya menampilkan lapisan swing M5.

## 4. Pindahkan perhatianmu dari garis ke orang yang memegang posisi

Kamu melihat angka 2.487,00 di puncak. Saya minta kamu menempelkan kata “beli” di sisi atas puncak itu. Kamu ragu.

“Kalau saya memasang tulisan beli di atas, nanti saya malah ingatnya harus beli waktu harga sudah naik sampai sana.”

Mari kita tinggalkan dulu tulisan itu di pinggir layar. Saya ingin kamu membuka satu tiket simulasi lama. Tertulis **SELL 0,01 lot**. Kamu mau menutup seluruh posisi. Berapa banyak posisi yang seharusnya masih terbuka setelah selesai?

Nol. Sekarang coba bayangkan kamu justru menambah transaksi jual seukuran itu ke posisi yang sama. Apakah jumlah yang kamu jual akan kembali menjadi nol?

<details>
<summary>Periksa tindakan yang diperlukan untuk keluar</summary>

Untuk menutup posisi jual, kamu perlu membeli kembali jumlah yang sesuai. Perintah menutup SELL pada tiket mengarahkan transaksi ke sisi beli.

Kita membayangkan tindakan menutup posisi yang sudah ada. Gunakan fungsi penutupan posisi saat berlatih di platform. Membuka tiket lain dengan arah berlawanan bisa menghasilkan posisi terpisah, bergantung pada pengaturan akun.

</details>

Sekarang saya berikan alasan orang tadi memperhatikan puncak. Dalam rencana simulasinya, kalau harga naik melampaui 2.487,00, alasan dia mempertahankan SELL sudah tidak berlaku. Dia mempertimbangkan perintah stop untuk keluar di sisi atas.

Posisi awalnya SELL. Kalau perintah keluar itu terpicu, **sisi transaksi apa** yang dibutuhkan?

Coba jawab dengan satu kata sebelum menempelkan label.

## 5. Balik dua kartu ini

| Kartu | Posisi semula | Letak yang diamati untuk keluar |
|---|---|---|
| Atas | SELL | Di atas high 2.487,00 |
| Bawah | BUY | Di bawah low 2.478,00 |

Tulis transaksi yang diperlukan di belakang setiap kartu. Baca mulai dari posisi, lalu tindakannya, baru lokasinya.

<details>
<summary>Balik kartu atas</summary>

Pemegang SELL perlu **membeli** untuk menutup posisi. Orang lain mungkin juga sedang mempertimbangkan pembelian baru jika harga melewati puncak.

Dalam bahasa yang digunakan Academy, sisi di atas swing high ini kita tandai sebagai **Buy-Side Liquidity (BSL)**. Kalau melihat BSL, ingat kemungkinan adanya aktivitas order beli di sisi atas.

</details>

<details>
<summary>Balik kartu bawah</summary>

Pemegang BUY perlu **menjual** untuk menutup posisi. Orang lain mungkin mempertimbangkan penjualan baru saat harga melewati dasar.

Sisi di bawah swing low kita tandai sebagai **Sell-Side Liquidity (SSL)**. Di sini kita membicarakan kemungkinan aktivitas order jual di sisi bawah.

</details>

Sekarang baca kartu dalam urutan terbalik. Saya tunjuk BSL. Dapatkah kamu memastikan semua orang yang memperhatikan sisi itu sebelumnya punya posisi SELL?

Kita baru saja menemukan dua alasan berbeda untuk melakukan pembelian. Ada orang yang menutup posisi jual. Ada yang ingin memulai pembelian. Bisa juga ada pihak yang bersedia menjual di sana. Dari garis itu kita tidak bisa memisahkan jumlah masing-masing. Label memberi kita cara menyebut sisi yang sedang dipetakan.

## 6. Tempel label di mana persisnya?

Kalau saya berkata “di atas 2.487,00”, kamu mungkin ingin menggeser garis ke 2.487,01. Temanmu menggesernya lagi ke 2.487,50.

Dari mana kedua jarak tambahan itu berasal?

Kita punya data bahwa ujung high ada di **2.487,00**. Kita belum diberi daftar harga pemicu order siapa pun. Maka garis acuan tetap di harga ekstrem. Kita letakkan tulisan BSL di sisi atasnya agar mudah dibaca. Untuk SSL, garis tetap di harga low dan tulisan di sisi bawahnya.

| Yang dilihat | Garis acuan | Posisi label |
|---|---:|---|
| High 09.15 | 2.487,00 | BSL di atas |
| Low 09.20 | 2.478,00 | SSL di bawah |

Di sinilah dua kalimat yang terdengar hampir sama perlu kamu pisahkan. “Mapping memakai 2.487,00 sebagai acuan BSL” bisa kita periksa dari peta. “Semua stop beli dipasang tepat di 2.487,00” tidak bisa kita pastikan.

Ingat latihan sentuhan di bab lalu. Ketika high berikutnya menyamai garis, kita memperbarui status acuan lama menurut aturan peta. Pertanyaan tentang order riil yang terpicu pada suatu akun memerlukan bukti lain.

## 7. Buka kembali tanda minor

Di akhir Level 2 kita sengaja menyisakan dua garis mayor. Saya hidupkan lagi semua swing minor yang sudah diketahui pada 09.50.

Jangan langsung memasang label di semua titik. Mari kita periksa apakah harga sudah kembali mencapai masing-masing ekstrem **sesudah candle asalnya**. Kita lihat puncak dahulu.

| High asal | Harga | High tertinggi sesudahnya sampai 09.50 |
|---|---:|---:|
| 09.05 | 2.485,00 | 2.487,00 |
| 09.15 | 2.487,00 | 2.486,80 |
| 09.25 | 2.486,00 | 2.486,80 |
| 09.40 | 2.486,80 | 2.486,60 |

Tutup kolom harga paling kanan. Pilih puncak yang paling dekat di atas harga sekarang, 2.478,80. Setelah itu buka lagi kolom kanan dan ulangi pilihanmu hanya dari puncak yang masih tersedia.

<details>
<summary>Periksa mengapa jawaban pertama bisa berubah</summary>

Jika hanya melihat angka, 2.485,00 paling dekat. Tetapi sesudah 09.05 harga sudah mencapai 2.487,00. Puncak 2.485,00 sudah dilewati.

Puncak 2.486,00 juga sudah dilewati. Bahkan sebelum ada close di atasnya, candle 09.35 sudah mencapai 2.486,40. Untuk status liquidity, ujung itu sudah cukup.

Dua puncak tersisa adalah **2.486,80** dan **2.487,00**. Yang pertama berjarak 8,00 dari harga sekarang, yang kedua 8,20. Tempelkan BSL pada keduanya. Puncak minor 09.40 lebih dekat walaupun puncak 09.15 punya tanda mayor.

</details>

Sekarang matikan semua label atas. Kita lakukan pemeriksaan yang sama untuk sisi bawah. Saat memeriksa dasar, kolom terakhir perlu berisi harga **terendah** sesudah titik tersebut.

| Low asal | Harga | Low terendah sesudahnya sampai 09.50 |
|---|---:|---:|
| 09.10 | 2.480,00 | 2.478,00 |
| 09.20 | 2.478,00 | 2.478,50 |
| 09.30 | 2.479,00 | 2.478,50 |

Bagaimana dengan low terakhir 2.478,50? Ia paling dekat di bawah harga sekarang. Kenapa belum masuk tabel?

<details>
<summary>Tambahkan sisi bawah</summary>

Low 09.10 dan 09.30 sudah dilewati. **2.478,00** masih berada di bawah harga dan belum tercapai kembali. Letakkan SSL di sana.

Low 2.478,50 berasal dari candle 09.45 yang baru selesai. Untuk mengonfirmasinya sebagai swing minor kita memerlukan candle di kanan. Pada 09.50 kita belum memilikinya.

Kalau kamu mengingat bahwa 2.478,50 pernah muncul di Bab 15, ingatanmu tepat. Waktu itu kita menggunakannya untuk mengukur seberapa dekat harga sempat mendekati garis lama. Untuk memasangnya sebagai garis swing baru, pekerjaannya berbeda.

</details>

Aktifkan kembali kedua lapisan. Ini peta yang seharusnya terlihat dari atas ke bawah.

| Harga | Tanda |
|---:|---|
| 2.487,00 | BSL M5 · 09.15 |
| 2.486,80 | BSL M5 · 09.40 |
| 2.478,80 | Harga saat pengamatan |
| 2.478,00 | SSL M5 · 09.20 |

Saya ingin kamu memeriksa satu kebiasaan yang sering muncul ketika melihat gambar seperti ini. Di atas ada dua garis. Di bawah ada satu dan jauh lebih dekat. Mana yang akan dicapai lebih dahulu?

Kalau kamu menjawab “bawah lebih dekat”, itu bisa dibuktikan. Kalau kamu menjawab “atas punya dua kandidat”, itu juga bisa dihitung. Kita belum mendapat urutan perjalanan harga dari kedua fakta tersebut.

## 8. Peta yang sama, tiga pemilik jurnal

Saya beri tiga orang peta tadi. Yang pertama sedang mempelajari skenario naik. Yang kedua mempelajari skenario turun. Yang ketiga hanya mengamati karena dua timeframe besarnya belum selaras.

Masing-masing diminta menulis nama sisi di atas 2.486,80. Apakah orang kedua harus mengganti tulisan itu menjadi SSL karena ia mempelajari penurunan?

<details>
<summary>Bandingkan tiga lembar jurnal</summary>

Ketiganya tetap menulis **BSL**. Titik acuannya high dan sisi yang ditandai di atasnya. Mengubah rencana pengamat tidak menggeser puncak.

Di bawah 2.478,00 ketiganya menulis SSL. Bahkan orang yang tidak sedang merencanakan transaksi bisa menyelesaikan seluruh tugas pemetaan ini.

</details>

Kalau tanganmu otomatis ingin menekan BUY saat melihat BSL, coba bacakan “saya sedang menunjuk sisi atas dari puncak ini”. Kalimat itu selesai tanpa satu pun keputusan membuka posisi.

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
