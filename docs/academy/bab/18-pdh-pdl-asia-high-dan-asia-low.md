# Bab 18 · PDH, PDL, Asia High dan Asia Low

[Belajar](../ACADEMY_CURRICULUM.md) · Level 3 · Liquidity · PDH, PDL, Asia High dan Asia Low

## 1. Jam mana yang mengikat sebuah ekstrem?
**Previous Day High (PDH)** dan **Previous Day Low (PDL)** mengambil ekstrem hari perdagangan yang telah selesai. **Asia High** dan **Asia Low** mengikuti jendela sesi yang dipilih. Tuliskan zona waktu, awal dan akhir pengamatan sebelum membandingkan dua grafik broker.

## 2. Mengaudit catatan sesi
Misalkan latihan memakai interval 08.00 hingga sebelum 13.00 WITA. Pada M15, candle 12.45 menyumbang data ketika selesai pukul 13.00. Candle yang dibuka pukul 13.00 berada di luar sampel. Jika pukul 11.00 hilang, beri tanda data kurang lengkap.

High sesi yang sama dengan PDH cukup digambar sekali dengan dua label. Kesamaan angka memberi dua asal waktu, tanpa memberi tahu berapa banyak order yang tersedia.

## 3. Lima belas menit yang mengubah garis Asia

> Di [Bab 17](17-equal-high-dan-equal-low.md) kita menunggu candle kanan untuk mengonfirmasi swing. Sekarang siapkan jam di samping chart. Simulasi Bid XAU/USD M15, Rabu 16 Desember 2026. Semua waktu pada layar latihan dalam WITA.

## 4. Pukul 12.45 · Boleh saya menyimpan garisnya sekarang?

Seorang teman harus meninggalkan layar. Dia minta kamu menyimpan harga tertinggi dan terendah sesi Asia agar nanti dia bisa melihat apakah salah satu batasnya sudah dilewati.

Dia mengirim potongan berikut. Setiap baris merangkum candle M15 yang **sudah selesai** dalam interval tersebut. Data lengkap sampai 12.45. Harga terakhir 2.505,00.

| Periode | High | Low |
|---|---:|---:|
| 08.45–09.00 | 2.516,80 | 2.493,00 |
| 09.00–10.00 | 2.510,20 | 2.499,00 |
| 10.00–11.00 | 2.512,40 | 2.497,80 |
| 11.00–12.00 | 2.511,90 | 2.495,60 |
| 12.00–12.45 | 2.512,20 | 2.498,00 |

Sebelum mengambil angka terbesar dan terkecil, coba tanya dulu, “Mulai jam berapa saya harus menghitung? Sampai jam berapa?”

Untuk tanggal Desember ini, jendela perhitungan Asia pada model kita dimulai **09.00** dan berakhir **13.00**. Tunjuk baris pertama yang boleh kamu masukkan. Hitung batas atas dan bawah sampai sekarang. Beri keterangan yang menjelaskan apakah pekerjaanmu sudah selesai.

<details>
<summary>Lihat catatan yang bisa dikirim pada 12.45</summary>

Saya mulai dari 09.00. Angka terbesar sejak saat itu 2.512,40. Angka terkecil 2.495,60. Saya tulis “Asia sementara sampai 12.45, tersisa satu M15”.

Kalau jawabanmu 2.516,80 dan 2.493,00, kamu berhasil menemukan ekstrem seluruh tabel. Sekarang tutup baris pertama. Candle itu **selesai** pada waktu kita baru mulai menghitung. Tidak ada bagian dari candle 08.45–09.00 yang perlu kita masukkan.

</details>

Kamu boleh menyimpan catatan sementara itu. Yang penting, ketika dibuka kembali nanti, temanmu tahu masih ada lima belas menit yang belum tercakup. Mari kita lihat mengapa satu kata “sementara” tadi penting.

## 5. Pukul 13.00 · Satu ujung berpindah

Candle 12.45 baru selesai. High **2.514,50**, low **2.501,20**, close **2.505,00**.

Saya beri kamu dua pegangan pada gambar. Satu untuk garis atas dan satu untuk garis bawah. Pegangan mana yang perlu digeser? Kalau kamu memilih keduanya, periksa lagi apa yang sebenarnya berubah.

<details>
<summary>Kunci batas periode</summary>

High terbaru melampaui 2.512,40 sebesar **2,10**. Geser batas atas ke **2.514,50**. Low terbaru masih lebih tinggi dari 2.495,60. Biarkan garis bawah di **2.495,60**.

Periode kini lengkap. Kita menyebut ekstrem tertinggi selama periode itu **Asia High** dan ekstrem terendahnya **Asia Low**. Lebar akhir 18,90. Sebelumnya lebar sementara 16,80.

Harga tutup 2.505,00 sama seperti saat pengamatan 12.45. Kalau kamu hanya menyimpan harga terakhir, perubahan batas atas ini akan terlewat.

</details>

Sekarang kembali ke pertanyaan akhir Bab 17. Puncak tertinggi tadi berasal dari candle terakhir sesi. Apakah kita perlu menunggu candle 13.00 selesai untuk mencatat Asia High?

Kita sudah memegang seluruh periode 09.00 sampai 13.00. Untuk menghitung high periode itu, bukti sudah lengkap. Untuk menilai apakah candle 12.45 juga menjadi swing high minor, kita masih memerlukan tetangga kanan.

Simpan kedua pertanyaan itu. Sebentar lagi kamu akan melihat satu titik yang berhasil menjadi batas Asia walaupun gagal menjadi swing.

## 6. Pukul 13.15 · Harga membuat high lebih tinggi lagi

Candle 13.00–13.15 memiliki high **2.516,00**, low **2.502,00**, close **2.515,00**.

Sekarang kamu mendapat tiga permintaan. Perbarui high Asia, periksa apakah candle 12.45 menjadi swing high, dan periksa apakah batas atas Asia masih tersedia sebagai tujuan yang belum dicapai sesudah sesi.

Sebelum menggeser garis ke 2.516,00, lihat lagi label waktu candle itu.

<details>
<summary>Baca tiga hasil yang berbeda</summary>

**Harga batas.** Asia High tetap 2.514,50. Candle 13.00 mulai tepat ketika jendela tadi berakhir. Harga 2.516,00 datang di luar periode.

**Bentuk swing.** High 12.45 gagal menjadi puncak minor karena tetangga kanan lebih tinggi. Kita tetap punya Asia High yang sah di sana.

**Status sesudah sesi.** Harga sudah melewati batas atas 1,50 dan ditutup 0,50 di atasnya. Pada contoh ini mesin menandai Asia High sudah terambil. Asia Low tetap tersedia. Kita bisa menyimpan kedua harga di jurnal sambil mencoret satu dari daftar tujuan yang masih tersedia.

</details>

Coba bandingkan dua gerakan yang sama-sama menaikkan high. Dari 12.45 sampai 13.00, high baru mengubah **nilai periode**. Dari 13.00 sampai 13.15, high baru mengubah **status garis yang sudah selesai**. Jam yang memisahkan keduanya tepat pukul 13.00.

Kalau kamu telanjur mengunci 2.512,40 pada 12.45, perjalanan candle terakhir akan terlihat seperti pengambilan batas Asia. Padahal saat itu batasnya sendiri masih tumbuh.

## 7. Mengapa pada bulan Juli saya harus mulai lebih awal?

Di [Bab 06](06-timeframe-sesi-dan-xauusd.md) kita sempat melihat label Transisi Pra-Asia selama pukul 08.00. Kalau kamu menghafal tulisan di layar itu, ada satu jebakan saat menghitung ekstrem.

Perhitungan lokal batas Asia mengikuti interval pukul **20.00 sampai 00.00 waktu New York**. Jam di WITA yang bersesuaian bergantung pada tanggal. Perhatikan dua hari contoh yang sudah kita gunakan.

| Tanggal WITA | Hitungan Asia | Label Asia Killzone |
|---|---|---|
| 15 Juli 2026 | 08.00–12.00 | 09.00–12.00 |
| 16 Desember 2026 | 09.00–13.00 | 09.00–13.00 |

Pada Juli, saat pukul 08.00 WITA, jam di New York menunjukkan 20.00 pada hari sebelumnya. Pada Desember, pukul 20.00 New York bertepatan dengan 09.00 WITA hari berikutnya.

Label sesi di layar punya urutan pemeriksaan sendiri. Pada contoh Juli, Transisi Pra-Asia tampil terlebih dahulu selama jam 08.00. Sementara itu, perhitungan ekstrem Asia sudah memasukkan candle mulai 08.00.

Coba gunakan satu high yang sama, 2.516,80 pada candle 08.45. Di hari contoh yang mana ia ikut diperhitungkan?

<details>
<summary>Periksa berdasarkan jam mulai</summary>

Pada 15 Juli candle 08.45 masuk jendela 08.00–12.00. Pada 16 Desember candle tersebut berada sebelum 09.00. Angkanya sama, kedudukannya terhadap jendela berbeda.

Saat berpindah tanggal di replay, pastikan kamu memakai periode dari data tanggal itu. Kalau kita memulai hitungan Juli pada 09.00 hanya karena menunggu label layar berubah, kita membuang empat M15 pertama.

</details>

## 8. Dua garis lain sudah ada sebelum Asia dimulai

Kita kembali ke 16 Desember. Sebelum latihan tadi dimulai, Mapping menerima dua baris harian. Saya hilangkan tanggal kalender pada nama baris agar kamu membaca status dan jam penutupannya.

| Baris harian simulasi | High | Low |
|---|---:|---:|
| Selesai 16 Desember 06.00 WITA | 2.520,00 | 2.480,00 |
| Masih berjalan pada 13.15 WITA | 2.516,80 | 2.493,00 |

Temanmu sekarang meminta **high dan low hari trading sebelumnya**. Apakah kamu memakai baris yang selesai pagi tadi, atau mengambil high dan low sejak tengah malam WITA?

<details>
<summary>Buka dua nama yang sering muncul di Mapping</summary>

Dari baris harian terakhir yang sudah selesai, kita memperoleh **Previous Day High (PDH)** di 2.520,00 dan **Previous Day Low (PDL)** di 2.480,00.

Baris yang masih berjalan menyimpan ekstrem hari trading saat ini. Perubahannya belum mengganti PDH dan PDL. Menggambar dari 00.00 WITA akan membentuk interval lain.

</details>

Dalam contoh ini, waktu pergantian hari trading lokal model mengikuti 17.00 New York, yaitu 06.00 WITA pada tanggal Desember tadi. Pada tanggal Juli contoh kita, padanannya 05.00 WITA. Kalau data harian tertutup tersedia, gunakan waktu dan nilai dari baris yang dipakai Mapping. Hindari memaksakan jam contoh ke semua penyedia.

Lalu bagaimana jika kalender baru berganti hari tetapi tidak ada baris harian baru yang selesai? Cari hari trading selesai terakhir yang benar-benar tersedia dalam data. Periksa kelengkapannya. Kalau ada data yang seharusnya tersedia tetapi hilang, catat kekosongan itu. Kita tidak bisa mengarang high dan low untuk mengisi tanggal kosong.

## 9. Tumpuk keempat garis

Bekukan waktu pada 13.15. Seluruh data sejak hari trading baru dimulai dalam simulasi ini memiliki high tertinggi 2.516,80 dan low terendah 2.493,00. Tidak ada sentuhan terhadap dua ekstrem hari sebelumnya.

Coba letakkan empat garis dan harga terakhir 2.515,00 dalam satu urutan dari tertinggi ke terendah. Tandai garis yang boleh tinggal di gambar sebagai riwayat tetapi sudah keluar dari kandidat yang tersedia.

<details>
<summary>Tampilkan peta pukul 13.15</summary>

| Harga | Asal dan status |
|---:|---|
| 2.520,00 | PDH · tersedia |
| 2.515,00 | Harga terakhir |
| 2.514,50 | Asia High · terambil sesudah sesi |
| 2.495,60 | Asia Low · tersedia |
| 2.480,00 | PDL · tersedia |

Angka 2.516,80 berada di atas Asia High dan terjadi pada 08.45. Kita tidak menjadikannya bukti kunjungan **sesudah** sesi. Bukti itu datang dari candle 13.00.

Walaupun Asia High kini berada di bawah harga terakhir, namanya tetap mengacu pada ekstrem atas periode Asia. Simpan sumber garis agar kamu bisa menjelaskan asalnya ketika harga berpindah sisi.

</details>

## Praktik mandiri · Rekaman Juli

Rabu, 15 Juli 2026. Kamu menghentikan simulasi pada **11.45 WITA**. Baris harian terakhir yang sudah selesai memberi high 2.462,00 dan low 2.432,00. Selama hari trading baru, keduanya belum tercapai. Data M15 lengkap, saya kelompokkan supaya mudah dibaca.

| Waktu WITA | High | Low |
|---|---:|---:|
| 07.45–08.00 | 2.461,00 | 2.435,00 |
| 08.00–09.00 | 2.458,00 | 2.441,00 |
| 09.00–10.00 | 2.455,50 | 2.439,50 |
| 10.00–11.00 | 2.456,50 | 2.440,50 |
| 11.00–11.45 | 2.455,00 | 2.440,00 |

Tarik PDH dan PDL. Beri dua garis sementara pada Asia. Catat sisa waktunya dan tunjukkan angka yang akan hilang jika kamu hanya mengandalkan label Asia Killzone.

<details>
<summary>Buka M15 terakhir sesi setelah menulis</summary>

| Mulai | High | Low | Close |
|---|---:|---:|---:|
| 11.45 | 2.452,00 | 2.438,00 | 2.442,00 |

Kunci dua batas sesi pada 12.00.

</details>

<details>
<summary>Buka M15 pertama sesudah sesi</summary>

Candle 12.00–12.15 memiliki high 2.448,00, low 2.436,50 dan close 2.437,00. Perbarui status keempat garis. Jangan memindahkan batas yang sudah dikunci.

</details>

<details>
<summary>Bandingkan lima bagian peta</summary>

1. PDH 2.462,00 dan PDL 2.432,00. Kedua harga berasal dari baris harian selesai.
2. Asia dihitung mulai 08.00 sampai 12.00. Pada 11.45 tersisa satu M15. Baris 07.45 dikeluarkan.
3. Batas sementara 2.458,00 dan 2.439,50. Kalau kamu mulai pukul 09.00, high 2.458,00 akan hilang.
4. Pada 12.00, Asia High tetap 2.458,00. Asia Low bergeser ke 2.438,00. Lebar akhirnya 20,00.
5. Pada 12.15, Asia Low telah dilewati dan harga ditutup 1,00 di bawahnya. Sisakan PDH, Asia High dan PDL sebagai kandidat dari empat garis itu. Low 2.436,50 tidak mengganti Asia Low.

Kalau kamu memilih 2.435,00 sebagai Asia Low, cek kapan harga itu muncul. Kalau kamu memilih 2.436,50, lakukan pemeriksaan yang sama dari ujung kanan jendela.

</details>

## Uji paham

**1.** Di contoh Desember, candle M15 berlabel 13.00 berada di mana terhadap periode Asia?

- **A.** Di dalam karena berakhir pada 13.00.
- **B.** Di luar karena baru dimulai pada 13.00.
- **C.** Tergantung warna body.

<details>
<summary>Periksa 1</summary>

**B.** Candle terakhir di dalam sesi mulai 12.45 dan berakhir 13.00.

</details>

**2.** Candle terakhir sesi mencetak high tertinggi sesi. Candle berikutnya lebih tinggi. Apa yang terjadi pada high sesi yang sudah selesai?

- **A.** Tetap menjadi batas sesi walaupun gagal menjadi swing high minor.
- **B.** Otomatis pindah mengikuti candle berikutnya.
- **C.** Baru sah setelah muncul tiga puncak minor.

<details>
<summary>Periksa 2</summary>

**A.** Ekstrem periode ditentukan oleh seluruh data di dalam jendelanya.

</details>

**3.** Pada contoh Juli pukul 08.30, layar masih menunjukkan Transisi Pra-Asia. Apakah M15 itu masuk perhitungan batas Asia?

- **A.** Tidak, selalu mulai 09.00 WITA.
- **B.** Hanya jika high lebih tinggi dari PDH.
- **C.** Ya, jendela perhitungan Juli sudah dimulai 08.00.

<details>
<summary>Periksa 3</summary>

**C.** Kita membedakan klasifikasi label layar dari waktu pengumpulan ekstrem.

</details>

**4.** Tersedia satu baris harian yang sudah selesai dan satu lagi masih berjalan. Mana yang dipakai untuk PDH dan PDL pada contoh ini?

- **A.** Ambil high terbesar dan low terkecil dari keduanya.
- **B.** Gunakan baris harian terakhir yang sudah selesai.
- **C.** Gunakan hanya baris yang masih bergerak.

<details>
<summary>Periksa 4</summary>

**B.** Hari yang sedang berjalan belum menyelesaikan periodenya.

</details>

**5.** Setelah sesi selesai, harga turun jauh melewati Asia Low dan ditutup di bawahnya. Apa yang diperbarui pada peta latihan?

- **A.** Status ketersediaan Asia Low.
- **B.** Waktu awal sesi.
- **C.** Nilai PDL mengikuti low terbaru.

<details>
<summary>Periksa 5</summary>

**A.** Nilai historis batas sesi tetap, status tujuan berubah.

</details>

Nilai teori dan lima bagian peta secara terpisah. Target empat benar di masing-masing bagian. Kalau kamu keliru satu jam, kembalikan tanggal dan jam lebih dahulu sebelum menghitung ulang harga.

## Bawa dua garis ke gambar berikutnya

Kembali ke peta Desember pukul 13.15. Saya berikan sepasang batas acuan M15 yang sudah diketahui, **2.490,00 dan 2.518,00**. Untuk sementara terima saja kedua batas ini.

Asia Low 2.495,60 dan PDL 2.480,00 sama-sama berada di bawah harga terakhir. Kalau saya meminta kamu menandai hanya yang berada **di dalam** dua batas tadi, mana yang kamu pertahankan?

Di Bab 19 kita akan melihat mengapa kata “di bawah harga” belum cukup untuk menjawab pertanyaan tentang letak di dalam rentang.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Gunakan [pembaca input tertutup](../../../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-inputs.js), [perhitungan periode dan keyLevels](../../../app/src/main/assets/apps/mapping/js/ict-workspace/nextgen-indicators.js), [label sesi](../../../app/src/main/assets/apps/mapping/js/ict-workspace/adaptive-playbook-engine.js) dan [poolsFor](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js). Rujuk [aturan Academy](../ACADEMY_TRADING_RULES.md).

Contoh memakai baris harian tertutup dan perhitungan lokal Asia, tanpa penggantian oleh data Asia terkunci dari server. Bila konteks harian tidak tersedia, mesin dapat memakai kelompok hari trading sebelumnya dari data lokal. Periksa cakupan sejarah sebelum menyajikan kelompok itu sebagai satu periode penuh. Jangan membaca waktu mulai M15 terakhir dalam kelompok sebagai jam tutup sesi.

Periksa status level waktu lewat flag consumed M15 dan pembaruan M5 setelah penutupan M15 terakhir. Jangan menyamakan semua aturan sentuhan swing dengan penanda sweep level waktu. Contoh di sini memakai close jelas di luar batas. Istilah sementara dan selesai pada gambar mengajarkan kelengkapan periode. Nilai sementara Asia bisa sudah tampil saat sesi masih berlangsung.

Tampilkan baris menurut waktu pengamatan. Tahan data 12.00–12.15 pada latihan Juli sampai jawaban 12.00 disimpan. Pisahkan kesalahan memilih periode, kehilangan data, memilih ekstrem dan memperbarui status. Belum ada tugas entry.

</details>
