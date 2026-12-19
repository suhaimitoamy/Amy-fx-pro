# Bab 52 · Partial Close di TP1

[Belajar](../ACADEMY_CURRICULUM.md) · Level 7 · Risiko dan pengelolaan posisi · Partial close

## 1. Pengelolaan Bertahap dan Tujuan Tunggal

Dalam pengelolaan posisi, **partial close** adalah penutupan sebagian volume ketika harga mencapai target pertama (TP1) untuk mengunci keuntungan, menurunkan beban psikologis, dan mencegah posisi yang sudah menang berbalik menjadi rugi. Pada model Amy FX Pro:

- Apabila **TP1 dan TP2** sama-sama tersedia pada tiket, simulasi menutup **50% volume** di TP1. Separuh sisanya (*runner*) dikelola menuju TP2 dengan aturan lanjutan.
- Apabila **TP1 adalah tujuan tunggal** (kolom TP2 kosong), seluruh volume (**100%**) ditutup di TP1.

Pada pendekatan referensi *ICT Bootcamp*, variasi porsi bertahap seperti `25%` atau `33,3%` sering dipakai di area likuiditas internal sebelum menyisakan sebagian kecil *runner*. Namun untuk disiplin pemula, aturan baku yang mekanis—baik tutup penuh di target tunggal maupun pembagian `50/50` pada model—lebih mudah dievaluasi secara konsisten.

## 2. Menghitung Hasil Berdasarkan Bobot Volume

Misalkan posisi `10` troy ounce dibagi rata menjadi dua bagian. Lima troy ounce pertama keluar dengan laba bersih `3,00 USD` per troy ounce (`+15,00 USD`). Lima troy ounce sisanya keluar dengan hasil bersih `0,00 USD`. Total keuntungan gabungan adalah **`15,00 USD`**, setara **`1,50 USD`** per troy ounce dari ukuran awal.

Di dalam jurnal transaksi, kedua harga keluar wajib dicatat di bawah **satu identitas transaksi**. Mencatat masing-masing bagian sebagai transaksi terpisah akan mendistorsi statistik *win rate* dan perhitungan risiko.

## 3. Memeriksa Tiket Sebelum Harga Mencapai TP1

> Simulasi XAU/USD, WITA. Posisi BUY dari [Bab 51](51-position-sizing.md) terbuka pukul `14.10` di `2.400,00`. Volume `0,10` lot (`100` troy ounce per lot), biaya `0,35` per troy ounce, dan SL awal `2.398,00`.

Dua kasus simulasi memiliki harga dan volume awal yang sama. Pada pukul `14.30`, TP1 `2.404,00` tersentuh di kedua layar, tetapi satu layar langsung selesai sedangkan layar lainnya masih menyisakan setengah posisi. Jawabannya sudah tercatat di tiket sejak sebelum posisi dibuka:

| Bagian tiket | Layar kiri | Layar kanan |
|---|---:|---:|
| Volume awal | 0,10 | 0,10 |
| TP1 | 2.404,00 | 2.404,00 |
| TP2 | Kosong | 2.407,50 |

<details>
<summary>Buka rencana pembagian untuk kedua layar</summary>

Pada layar **kiri**, TP1 menjadi tujuan tunggal sehingga model menutup **100%** volume (`0,10` lot ditutup, sisa `0`).

Pada layar **kanan**, terdapat target utama lanjutan (TP2 `2.407,50`). Model menutup **50%** volume di TP1 (`0,05` lot ditutup) dan menyisakan **`0,05` lot** sebagai *runner*.

</details>

## 4. Memastikan Bukti Sentuhan Target pada M5

Pada pukul `14.25` kedua posisi masih utuh. Perhatikan candle M5 berikutnya:

| M5 pukul 14.25–14.30 | Harga |
|---|---:|
| Open | 2.403,40 |
| High | 2.404,20 |
| Low | 2.403,10 |
| Close | 2.403,80 |

Meskipun *close* kembali turun di bawah `2.404,00`, aturan target tidak sama dengan aturan *break* struktur MSS.

<details>
<summary>Tampilkan pemeriksaan high dan garis target</summary>

Nilai *high* `2.404,20` sudah melampaui TP1 `2.404,00`, sementara *low* masih jauh di atas SL awal dan batas perlindungan sisa. Pada *replay* M5, sentuhan target dicatat ketika candle selesai pukul `14.30`. Model tidak menambahkan kelebihan `0,20` dari panjang *wick* ke dalam harga eksekusi target.

</details>

## 5. Nilai Uang yang Sudah Terealisasi dan Perbandingan terhadap 1R

Hasil bersih di TP1 adalah `4,00 − 0,35 =` **`3,65 USD per troy ounce`**. Perhitungan uang wajib memakai **volume yang benar-benar ditutup**:

- **Layar kiri:** `10` troy ounce × `3,65` = **`36,50 USD`** (`36,50 ÷ 23,50 ≈ 1,55R`).
- **Layar kanan:** `5` troy ounce × `3,65` = **`18,25 USD`** (`18,25 ÷ 23,50 ≈ 0,78R`).

Pada layar kanan, lima troy ounce sisanya masih berjalan sehingga belum boleh digabungkan sebagai laba terealisasi. Perhatikan pula bahwa penyebut perhitungan R tetap memakai **risiko awal seluruh posisi (`23,50 USD`)**. Membagi dua penyebut setelah *partial close* akan menggelembungkan hasil setengah posisi sehingga tampak seperti hasil satu posisi penuh.

## 6. Kendala Langkah Lot pada Pembagian Volume

Kembali ke tahap pemeriksaan **sebelum entry** pada simbol dengan volume minimum `0,01` lot dan langkah `0,01`. Volume `0,09` lot memenuhi batas risiko uang, tetapi setengahnya adalah **`0,045` lot**.

| Usulan tutup | Sisa | Status langkah 0,01 |
|---|---:|---|
| 0,045 | 0,045 | Tidak tersedia di platform |
| 0,04 | 0,05 | Tersedia, tetapi proporsi bukan 50/50 |
| 0,05 | 0,04 | Tersedia, tetapi proporsi bukan 50/50 |

<details>
<summary>Solusi batas lot sebelum entry dibuka</summary>

Setelah `0,04` lot, langkah berikutnya langsung `0,05` lot. Bila `0,09` adalah batas atas risiko, menurunkan ukuran ke **`0,08` lot** memungkinkan pembagian tepat `0,04` dan `0,04` dengan risiko awal `8 × 2,35 = 18,80 USD`. Ukuran tidak boleh dinaikkan ke `0,10` apabila melampaui anggaran risiko.

Perhatikan pula kasus terkecil: volume `0,01` lot sah untuk dibuka, tetapi separuhnya (`0,005`) berada di bawah batas minimum sehingga tidak dapat dipecah di broker.

</details>

## Praktik · Mengoreksi Catatan *Partial Close* SELL

Simulasi SELL `0,12` lot (`100` troy ounce per lot), minimum dan langkah **`0,02` lot**. Harga masuk `2.530,00`, TP1 `2.526,00`, TP2 `2.521,00`, dan biaya `0,35` per troy ounce. Candle M5 mencatat *low* `2.525,90` dan *close* `2.526,40` tanpa menyentuh SL.

Sebuah catatan berbunyi: *“Masih menunggu close di bawah TP1. Kalau sudah tutup, hasil dimasukkan 43,80 USD dan sisa 0,06 lot.”* Perbaiki bukti sentuhan, volume tutup, kelayakan sisa, hasil terealisasi, serta skenario bila TP2 kosong sejak awal.

<details>
<summary>Tinjau lima bagian koreksi</summary>

1. *Low* `2.525,90` sudah mencapai TP1 `2.526,00`; simulasi tidak menunggu *close* menembus target.
2. Karena TP2 tersedia, volume yang ditutup di TP1 adalah **`0,06` lot** (50%).
3. Sisa `0,06` lot memenuhi batas minimum dan merupakan kelipatan langkah `0,02`.
4. Hasil yang baru terealisasi adalah `6` troy ounce × `3,65` = **`21,90 USD`**; hasil sisa belum diketahui.
5. Tanpa TP2, seluruh `0,12` lot selesai di TP1 dengan hasil **`43,80 USD`** dan tidak ada *runner*.

Target minimal empat dari lima poin.

</details>

## Uji paham Bab 52

**1.** Informasi apa yang menentukan apakah model menyisakan posisi sesudah TP1?

- **A.** Warna candle.
- **B.** Jarak *wick* sesudah TP1.
- **C.** Ketersediaan TP2 yang valid pada tiket.

<details>
<summary>Periksa 1</summary>

**C.** Tujuan tunggal menyelesaikan seluruh posisi pada TP1.

</details>

**2.** Kontrak `100` troy ounce per lot dengan bagian ditutup `0,04` lot mewakili berapa unit emas?

- **A.** Empat troy ounce.
- **B.** Empat puluh troy ounce.
- **C.** Seluruh kontrak.

<details>
<summary>Periksa 2</summary>

**A.** `0,04 × 100 = 4` troy ounce.

</details>

**3.** Mengapa volume `0,09` lot sulit dibagi rata pada langkah `0,01`?

- **A.** Terlalu besar untuk semua akun.
- **B.** Setengahnya (`0,045`) berada di antara dua langkah sah.
- **C.** Harus dipindahkan ke TP2.

<details>
<summary>Periksa 3</summary>

**B.** Platform hanya menerima kelipatan langkah `0,01`.

</details>

**4.** Penyebut yang benar saat menghitung kontribusi *partial close* dalam satuan R adalah...

- **A.** Risiko awal seluruh posisi.
- **B.** Nilai target kedua.
- **C.** Saldo sesudah *partial*.

<details>
<summary>Periksa 4</summary>

**A.** Seluruh bagian dari satu transaksi dinilai terhadap risiko awal keputusan yang sama.

</details>

**5.** Panduan Mapping sudah mencatat TP1 tercapai. Bagaimana memastikan sisa lot aktual di broker?

- **A.** Menganggap selalu tepat setengah.
- **B.** Menunggu TP2 tersentuh.
- **C.** Memeriksa catatan eksekusi dan posisi terbuka pada platform broker.

<details>
<summary>Periksa 5</summary>

**C.** Simulasi panduan dan eksekusi riil broker wajib dibedakan.

</details>

Catat nilai teori terpisah dari praktik dengan sasaran minimal empat dari lima masing-masing.

## Melindungi Sisa Posisi pada Layar Kanan

Pukul `14.30` pada layar kanan, model mencatat *partial close* dan memindahkan SL untuk sisa `0,05` lot. Apabila SL dipindahkan tepat ke harga masuk `2.400,00` lalu harga berbalik menyentuhnya, biaya `0,35` per troy ounce tetap harus ditanggung. Perhitungan titik impas sesudah biaya dibahas pada [Bab 53](53-break-even-dan-biaya.md).

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Bandingkan dua keluaran [advancePosition](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js) untuk TP2 kosong dan 2.407,50. Saat partial, event TP1 dan BREAKEVEN terjadi pada langkah yang sama. Menutup label BE untuk latihan tidak menunda penerapan model. Gunakan [panduan posisi](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-screen.js) dan [ketentuan volume simbol MQL5](https://www.mql5.com/en/book/automation/symbols/symbols_volume). Persentase model dan lot aktual disimpan terpisah. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
