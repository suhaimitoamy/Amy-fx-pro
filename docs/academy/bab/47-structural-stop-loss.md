# Bab 47 · Structural Stop Loss

[Belajar](../ACADEMY_CURRICULUM.md) · Level 7 · Risiko dan pengelolaan posisi · Structural Stop Loss

## 1. Stop Loss Sebagai Titik Invalidasi

Dalam analisis struktur pasar, **Stop Loss (SL)** bukanlah angka acak yang dipilih agar rasio imbal hasil terlihat menarik, melainkan titik harga tempat alasan awal sebuah transaksi menjadi tidak sah (**invalidasi**). Prinsip dasarnya bersifat mutlak: *letak Stop Loss selalu sama dengan letak invalidasi ide transaksi*.

Pada posisi **BUY** setelah sapuan (*sweep*) likuiditas sisi bawah, titik invalidasi berada di luar harga terendah (*low*) yang menopang pembalikan. Pada posisi **SELL** setelah sapuan sisi atas, titik invalidasi berada di luar harga tertinggi (*high*) asal penurunan. Penempatan batas risiko di dalam rentang gerak yang sama—seperti tepat di bawah angka bulat atau di dekat garis pemicu—membuat posisi mudah keluar sebelum hipotesis arah pasar benar-benar gugur.

## 2. Hard Stop, Larangan Melebarkan Risiko, dan Perbedaan Dasar Kotak

Agar kerangka risiko tetap objektif, terdapat tiga aturan pelaksanaan yang wajib dipatuhi sejak transaksi dibuka:

1. **Gunakan *hard stop*, bukan *mental stop*.** Batas kerugian harus dipasang sebagai order aktif bersamaan dengan pembukaan posisi, bukan sebagai niat menutup secara manual ketika harga sudah menyentuh level tertentu. *Mental stop* membuka ruang negosiasi emosional yang sering memperbesar kerugian jauh melampaui rencana awal.
2. **Jangan pernah melebarkan Stop Loss melawan posisi.** Menggeser SL menjauhi harga masuk demi memberi ruang tambahan merusak seluruh perhitungan ukuran posisi dan rasio risiko. Bila SL awal 1R digeser lebih jauh, kerugian aktual akan melampaui anggaran risiko yang sudah disepakati sebelum masuk.
3. **Ukuran posisi berasal dari Stop Loss.** Margin dan *leverage* tidak menentukan besar posisi yang aman. Jarak dari harga masuk ke SL struktural harus ditetapkan lebih dahulu; setelah itu barulah ukuran lot disesuaikan terhadap batas risiko yang tersedia.

Sebagai gambaran perbedaan acuan kotak dan ekstrem sapuan pada XAU/USD: misalkan POI BUY berada pada rentang `2.406,00–2.410,00`, lalu harga menyapu *low* internal hingga `2.407,20` sebelum berbalik naik. Apabila *low* sapuan tersebut menjadi dasar pembalikan dalam skenario yang diuji, ruang tambahan (*buffer*) diukur dari `2.407,20`, bukan otomatis dari batas bawah kotak `2.406,00`.

## 3. Menentukan Garis yang Dipertahankan Tanpa Melihat Hasil

> Simulasi XAU/USD, WITA. Gunakan tiket P pada waktu konfirmasi di [Bab 46](46-invalidated-missed-no-setup.md). Waktu pengamatan kembali ke pukul `15.35`, sebelum pergerakan harga berikutnya diketahui.

Apabila kolom target, ukuran posisi, dan hasil ditutup sehingga Stop Loss hanya berupa kotak kosong, penentuan harga harus kembali bertumpu pada candle yang membentuk bukti struktur. Mengingat angka `2.494,78` secara hafalan tidak membantu ketika bentuk grafik berubah; kemampuan yang dibutuhkan adalah menunjuk tepat candle asal pembentuk invalidasi.

## 4. Membedakan Tiga Harga dengan Fungsi Berbeda

| Garis pada grafik | Harga | Fungsi utama |
|---|---:|---|
| LH yang ditembus pada *close* | 2.497,80 | Garis pemicu konfirmasi struktur (MSS) |
| Tepi jauh POI BUY | 2.495,00 | Batas lokasi pembatalan tiket tertunda |
| *Low* dari M5 pukul 15.25 | 2.495,40 | Ekstrem asal pendukung pembalikan |

Apabila harga kembali menyentuh `2.497,80`, [Bab 45](45-retracement-entry.md) justru mempertimbangkan area *retest* garis tersebut sebagai peluang masuk. Menempatkan SL tepat di `2.497,80` akan menghentikan transaksi akibat gerakan yang masih diizinkan oleh rencana. Sementara itu, tepi jauh `2.495,00` berfungsi menguji apakah tiket yang **belum terbuka** masih memiliki dasar lokasi M15 yang sah. Untuk menemukan asal dorongan yang menopang konfirmasi M5, pemeriksaan harus menelusuri dua bagian perjalanan harga.

## 5. Mengukur Dua Kurung Perjalanan Harga

Pada grafik M5, tandai dua rentang waktu terpisah:

- **Kurung pendek:** mulai **sesudah LH pemicu** hingga candle M5 terakhir sebelum *break*.
- **Kurung panjang:** mulai **candle kontak pertama yang sah** hingga candle konfirmasi (termasuk candle *break*).

| Buka M5 | Low | Peristiwa |
|---|---:|---|
| 15.10 | 2.496,00 | Kontak pertama |
| 15.15 | 2.495,60 | *Low* pembanding |
| 15.20 | 2.496,10 | LH pada *high* candle ini |
| 15.25 | 2.495,40 | *Low* lebih rendah |
| 15.30 | 2.496,00 | *Break* pada *close* 15.35 |

Pada contoh ini, kurung pendek hanya memuat satu candle (`15.25`), sedangkan kurung panjang memuat seluruh rangkaian mulai `15.10` hingga `15.30`. Periksa *low* terendah dari masing-masing kurung sebelum melihat jawaban.

<details>
<summary>Buka kedua hasil di atas grafik</summary>

Sesudah LH dan sebelum *break*, nilai terendahnya adalah **`2.495,40`**. Sejak kontak pertama hingga penutupan konfirmasi, *low* terendahnya juga **`2.495,40`**. Dengan demikian cukup satu garis mendatar di bawah candle `15.25`.

Titik inilah ekstrem asal pada tiket BUY tersebut. Harga `2.495,60` tetap berperan sebagai pembanding pembuktian LL dan *sweep*, tetapi menaruh penanda asal di `2.495,60` akan memotong bagian gerak nyata yang sudah turun sampai `2.495,40`.

</details>

Dalam model ini, posisi **BUY** memilih harga terendah dari kedua pemeriksaan, sedangkan posisi **SELL** memilih harga tertinggi. Cara ini menjaga konsistensi agar ekstrem dari dorongan struktur maupun perjalanan sejak POI tersentuh sama-sama diperhitungkan. Menempatkan SL di tengah rentang dorongan akan menghentikan posisi sebelum harga benar-benar membantah dasar analisis.

## 6. Menguji Perubahan Satu *Low* pada Dua Salinan Terpisah

Lakukan putar ulang dengan perubahan hanya pada candle **`15.30`**: *open* tetap `2.496,20`, *high* `2.498,50`, *close* `2.498,20`, tetapi *low* diturunkan menjadi **`2.495,19`**. POI masih menyisakan ruang, *body* `2,00` menempati sekitar `60,42%` dari rentang `3,31`, dan sisa atas `0,30` sehingga syarat kekuatan *displacement* tetap terpenuhi.

Pada [Bab 41](41-swing-minor-untuk-mss.md), *low* dari candle *break* tidak boleh dipinjam untuk membuktikan LL sebelumnya. Apakah hal itu berarti *low* `2.495,19` juga dibuang saat menentukan asal risiko?

<details>
<summary>Geser dua kurung secara terpisah</summary>

Kurung pendek tetap berakhir sebelum *break*, sehingga penurunan ke `2.495,40` masih cukup membuktikan LL terhadap `2.495,60`. Tidak ada perubahan pada bukti struktur tersebut.

Kurung panjang mencakup candle konfirmasi yang sudah selesai. Titik terendahnya berubah menjadi **`2.495,19`**, sehingga asal perhitungan SL turun sebesar `0,21`. Pada tahap penyusunan tiket risiko, seluruh ekstrem yang sudah diketahui hingga *close* konfirmasi wajib dicatat.

</details>

Pada salinan kedua yang terpisah, kembalikan *low* candle *break* ke `2.496,00`, lalu ubah *low* candle **`15.00`** dari `2.498,20` menjadi `2.495,19` saat peta sudah aktif. Candle `15.00` berubah menjadi kontak pertama yang lebih awal, sedangkan seluruh *low* di tabel utama tetap sama. Tentukan lokasi asal risiko terbaru.

<details>
<summary>Periksa perubahan titik awal pengukuran</summary>

Kurung pendek tetap menghasilkan `2.495,40`. Namun kurung panjang kini dimulai pukul `15.00` sehingga menangkap **`2.495,19`**. Nilai harga asal sama seperti percobaan sebelumnya, tetapi waktu terjadinya berbeda. Oleh karena itu jam dan harga ekstrem wajib disimpan berpasangan.

Perubahan pada candle `15.00` juga ikut masuk ke riwayat ATR sebelum *break*. Menyalin perhitungan buffer tiket lama hanya karena garis LH tidak berubah akan menghasilkan angka yang keliru.

</details>

## 7. Memisahkan Penanda Asal dari Harga Stop Loss

Pada data asli, garis asal berada di `2.495,40`, sedangkan SL tiket P tercatat di `2.494,78` (`0,62` lebih rendah). Ruang tambahan di luar ekstrem tersebut disebut **buffer**. Pada [Bab 48](48-atr-dan-buffer-sl.md), besar buffer dihitung dari volatilitas ATR sebelum *break*.

Arah penempatan buffer harus selalu tepat: posisi BUY memberi ruang ke bawah *low* asal, sedangkan posisi SELL memberi ruang ke atas *high* asal. Risiko uang baru dapat dihitung setelah harga masuk, biaya, volume, dan spesifikasi kontrak diketahui. Menggeser garis asal demi mengejar ukuran lot tertentu akan membalik urutan kerja manajemen risiko.

## Praktik SELL · Menentukan *High* yang Masih Termasuk

Gunakan salinan ujian [Bab 46](46-invalidated-missed-no-setup.md). Pukul `19.45` konfirmasi SELL selesai. Garis HL `2.558,20` berasal dari candle `19.25` dan kontak pertama yang sah terjadi pukul `19.20`. Terdapat *high* lama `2.561,30` pada pukul `18.40` di luar kedua bagian yang diukur. Zona masih aktif sejak awal pemeriksaan.

| Buka | High |
|---|---:|
| 19.20 | 2.560,60 |
| 19.25 | 2.559,90 |
| 19.30 | 2.560,40 |
| 19.35 | 2.561,00 |
| 19.40 | 2.560,60 |

Tuliskan rentang waktu pembukaan pada kurung pendek, ekstremnya, ekstrem kurung panjang, harga asal beserta arah buffer, dan alasan *high* pukul `18.40` tidak dipakai.

<details>
<summary>Periksa lima tanda pada gambar</summary>

1. Sesudah HL (`19.25`) dan sebelum *break* (`19.40`) tersisa pembukaan `19.30` dan `19.35`.
2. *High* tertinggi pada kurung pendek adalah **`2.561,00`** pada `19.35`.
3. Dari `19.20` hingga candle `19.40`, *high* tertingginya juga **`2.561,00`**.
4. Asal SELL adalah **`2.561,00`** dengan buffer diarahkan **ke atas**.
5. *High* pukul `18.40` memang lebih tinggi, tetapi berada di luar kedua rentang yang relevan untuk setup ini.

Sasaran latihan minimal empat dari lima poin. Jika nilai `2.560,60` terpilih karena dianggap garis yang disapu, periksa kembali ujung *wick* yang menembus di atasnya. Jika `2.561,30` terpilih, tutupi bagian grafik sebelum `19.20` lalu ulangi.

</details>

## Uji paham Bab 47

**1.** Apa fungsi harga `2.497,80` pada tiket P?

- **A.** Harga SL tetap.
- **B.** Garis LH untuk menguji penembusan.
- **C.** Harga target kedua.

<details>
<summary>Periksa 1</summary>

**B.** Garis tersebut menyimpan struktur yang ditembus sebagai konfirmasi MSS.

</details>

**2.** Dua bagian pengukuran BUY memberi ekstrem `2.480,40` dan `2.480,10`. Manakah harga asalnya?

- **A.** `2.480,40`.
- **B.** Tengah keduanya.
- **C.** `2.480,10`.

<details>
<summary>Periksa 2</summary>

**C.** Pada posisi BUY, asal risiko memakai *low* terendah dari rentang yang relevan.

</details>

**3.** Apakah ekstrem candle konfirmasi yang sudah selesai ikut masuk dalam pengukuran sejak kontak pertama?

- **A.** Ya, sampai candle konfirmasi termasuk di dalamnya.
- **B.** Tidak, hanya harga *open* yang dipakai.
- **C.** Hanya untuk posisi SELL.

<details>
<summary>Periksa 3</summary>

**A.** Ini adalah pengukuran asal risiko; bukti LL atau HH sebelum *break* tetap diperiksa terpisah.

</details>

**4.** Di sisi mana buffer awal posisi SELL ditempatkan?

- **A.** Di bawah *low* terakhir.
- **B.** Di atas *high* asal.
- **C.** Selalu pada titik EQ.

<details>
<summary>Periksa 4</summary>

**B.** Ekstrem yang dilindungi pada posisi SELL adalah *high* asal.

</details>

**5.** Mengapa jam ekstrem perlu disimpan bersama angkanya?

- **A.** Untuk mengubah waktu kontak setelah melihat hasil.
- **B.** Agar dapat memilih *wick* terpanjang sepanjang hari.
- **C.** Agar pemeriksa dapat memastikan ekstrem tersebut berada di dalam bagian yang diukur.

<details>
<summary>Periksa 5</summary>

**C.** Dua jalur harga berbeda dapat menghasilkan angka ekstrem sama dari jam yang berbeda.

</details>

Catat nilai teori terpisah dari praktik gambar SELL dengan sasaran minimal empat dari lima masing-masing.

## Persiapan Pengukuran Buffer

Tinggalkan dua garis asal pada layar latihan: BUY `2.495,40` dan SELL `2.561,00`. Dengan ATR sebelum *break* sekitar `2,07883` untuk BUY dan `2,00` untuk SELL, berapa ruang tambahan yang diberikan model? Di [Bab 48](48-atr-dan-buffer-sl.md), perhitungan buffer juga diuji pada kondisi pasar yang sangat tenang dan sangat lebar untuk melihat batas bawah serta batas atasnya.

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Bandingkan leg, edge, afterTap dan origin di [confirmation](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js). Uji salinan BUY dengan perubahan low 15.30 dan 15.00 secara terpisah. Keduanya tetap memiliki pemicu 2.497,80 dengan asal baru 2.495,19. Pisahkan invalidasi tiket di [checkEntry](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js) dari pengelolaan posisi berjalan. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
