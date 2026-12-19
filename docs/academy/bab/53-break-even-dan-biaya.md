# Bab 53 · Break-Even Setelah Biaya

[Belajar](../ACADEMY_CURRICULUM.md) · Level 7 · Risiko dan pengelolaan posisi · Break even dan biaya

## 1. Dua Arti Kembali ke Modal dan Waktu Pemindahan SL

Keluar dari posisi **BUY `2.400,00`** tepat di harga `2.400,00` menghasilkan selisih harga nol. Apabila terdapat biaya `0,35` per troy ounce yang belum tercakup, hasil bersihnya tetap negatif. Oleh sebab itu, model menghitung titik **Break-Even (BE) setelah biaya** sebagai berikut:

- **BE BUY** = harga masuk + biaya per unit.
- **BE SELL** = harga masuk − biaya per unit.

Pemindahan SL ke BE **tidak boleh dilakukan terlalu dini** saat harga baru bergerak tipis meninggalkan area masuk. Area entry yang valid masih sangat wajar disentuh ulang sebelum harga melanjutkan ekspansi. Pada model Amy FX Pro, pemindahan pertama ke BE baru dijalankan setelah posisi membuktikan pergerakan nyata dengan mencapai **TP1** dan memiliki sisa *runner* menuju TP2.

## 2. Verifikasi Arah Menggunakan Satu Unit

- **BUY `2.400,00`** keluar di `2.400,35`: gerak harga `+0,35 − biaya 0,35 =` **`0,00`**.
- **SELL `2.400,00`** keluar di `2.399,65`: gerak harga `+0,35 − biaya 0,35 =` **`0,00`**.

Hasil bagian pertama yang sudah ditutup harus selalu dipisahkan dari perkiraan BE sisa volume. Pada transaksi riil broker, harga *fill* dapat berbeda dari harga stop akibat *slippage* atau *gap*, sehingga hasil aktual tetap dicatat tersendiri.

## 3. Memisahkan Baris Selesai dari Sisa `0,05` Lot

> Simulasi XAU/USD, WITA. Lanjutan layar kanan [Bab 52](52-partial-close.md). Pukul `14.30` dari BUY `0,10` lot telah ditutup `0,05` lot di TP1 dengan hasil terealisasi **`18,25 USD`**. Sisa volume **`5` troy ounce**.

Apabila sisa `5` troy ounce keluar tepat di `2.400,00`, perubahan harga nol tetapi biaya `0,35 × 5` menyisakan **`−1,75 USD`** pada baris kedua. Agar baris kedua menghasilkan perkiraan bersih **nol**, harga keluar harus digeser ke arah menguntungkan sebesar biaya per unit.

## 4. Tabel Uji Pergeseran Harga Keluar BUY

| Keluar BUY | Gerak per unit | Hasil bersih 5 unit (USD) |
|---|---:|---:|
| 2.400,00 | 0,00 | −1,75 |
| 2.400,20 | +0,20 | −0,75 |
| **2.400,35** | **+0,35** | **0,00** |
| 2.400,50 | +0,50 | +0,75 |

Titik **`2.400,35`** merupakan lokasi BE model untuk sisa posisi BUY tersebut. Perhatikan satuan: nilai `1,75` adalah beban USD untuk **seluruh** sisa lima troy ounce, bukan angka yang ditambahkan ke harga grafik `2.400,00`.

## 5. Menggabungkan Dua Baris Menjadi Satu Hasil Transaksi

- Jika sisa keluar tepat di BE model (`2.400,35`): `18,25 + 0,00 =` **`18,25 USD`** (`≈ 0,78R` terhadap risiko awal `23,50 USD`).
- Jika sisa keluar di harga masuk (`2.400,00`): `18,25 − 1,75 =` **`16,50 USD`** (`≈ 0,70R`).

Keduanya sama-sama bernilai total positif, namun terdapat selisih `1,75 USD` yang tersembunyi jika kedua bagian tidak dipisahkan dalam jurnal. Menulis label singkat “kena BE” tanpa merinci volume sisa dan hasil bersihnya tidak menjelaskan hasil transaksi secara lengkap.

## 6. Kapan Garis BE Mulai Berlaku?

Pada candle M5 yang ditutup pukul `14.30`, *high* `2.404,20` telah mencapai TP1 dan *low* `2.403,10` masih berada di atas `2.400,35`. Karena terdapat TP2 di `2.407,50`, model mencatat penutupan setengah sekaligus memajukan SL sisa ke **`2.400,35`** dalam satu langkah. Pemindahan pertama ini tidak menunggu pola struktur baru.

<details>
<summary>Bagaimana dengan layar kiri yang tidak memiliki TP2?</summary>

Layar kiri sudah menutup **100%** posisi di TP1 sehingga tidak ada sisa volume yang memerlukan BE. Pada transaksi nyata, setiap perubahan SL pada sisa posisi wajib dipastikan sudah diterima oleh server broker.

</details>

## 7. Dua Candle yang Sama-Sama Menyentuh SL Sisa

Perhatikan dua skenario candle M5 pukul `14.30–14.35` setelah *partial close*. Keduanya memiliki *high* `2.403,90`, *low* `2.399,80`, dan *close* `2.401,10`, tetapi berbeda pada harga **`open`**:

| Jalur | Open | SL sisa |
|---|---:|---:|
| A | 2.403,80 | 2.400,35 |
| B | 2.400,00 | 2.400,35 |

<details>
<summary>Bandingkan harga keluar yang dipakai replay</summary>

- **Jalur A:** harga dibuka di atas SL lalu *low* menembusnya. *Replay* mencatat keluar di **`2.400,35`**. Sisa posisi bernilai `0,00`, total transaksi sekitar **`0,7766R`**.
- **Jalur B:** terdapat *gap* turun sehingga harga dibuka di bawah SL BUY. Model menggunakan *open* yang lebih buruk (**`2.400,00`**). Sisa posisi bernilai **`−1,75 USD`** dan total transaksi **`16,50 USD`** (`≈ 0,7021R`).

Keduanya mencatat kejadian SL sisa tersentuh, namun hasil akhirnya berbeda karena harga keluar aktual. Selain itu, bila dalam satu candle OHLC harga menyentuh TP1 sekaligus turun melewati BE baru, *replay* mengasumsikan sisa keluar pada candle tersebut sebagai konvensi simulasi.

</details>

## Praktik SELL · Menentukan Tanda Sebelum Menghitung

Lanjutkan tiket SELL `0,12` lot dari [Bab 52](52-partial-close.md): harga masuk `2.530,00`, TP1 `2.526,00`, sudah ditutup `0,06` lot dengan hasil `21,90 USD`. Sisa `6` troy ounce menuju TP2 dengan biaya model `0,35`.

Tentukan arah gerak harga agar SELL menutup biaya, hitung harga BE, posisi garis BE terhadap harga TP1, hasil sisa jika keluar tepat di BE, dan total jika sisa keluar di `2.530,00`.

<details>
<summary>Periksa lima jawaban SELL</summary>

1. Harga harus **turun `0,35`** di bawah entry agar posisi SELL memperoleh gerak positif sebesar biaya.
2. BE SELL = `2.530,00 − 0,35 =` **`2.529,65`**.
3. Garis BE masih berada di atas TP1 (`2.526,00`); pantulan naik dari TP1 dapat menyentuh SL sisa tersebut.
4. Pada `2.529,65`, hasil sisa `(0,35 − 0,35) × 6 =` **`0,00`**, sehingga total tetap **`21,90 USD`**.
5. Pada `2.530,00`, sisa merugi **`−2,10 USD`**, sehingga total turun menjadi **`19,80 USD`**.

Target minimal empat dari lima poin. Jika sebelumnya tertulis `2.530,35`, uji satu unit: selisih harga saja sudah negatif `0,35` sebelum dikurangi biaya.

</details>

## Uji paham Bab 53

**1.** Bagian manakah yang ditargetkan impas pada harga BE sesudah *partial close*?

- **A.** Seluruh transaksi hari itu.
- **B.** Seluruh saldo akun.
- **C.** Sisa posisi berdasarkan biaya model.

<details>
<summary>Periksa 1</summary>

**C.** Hasil bagian pertama yang sudah ditutup dicatat terpisah.

</details>

**2.** Untuk BUY `2.450,00` dengan biaya model `0,30`, di mana letak BE model?

- **A.** `2.449,70`.
- **B.** `2.450,30`.
- **C.** `2.450,00`.

<details>
<summary>Periksa 2</summary>

**B.** Posisi BUY memerlukan kenaikan sebesar biaya per unit.

</details>

**3.** Apabila TP1 adalah tujuan tunggal, apa yang terjadi pada SL sisa?

- **A.** Tidak ada sisa yang perlu dilindungi.
- **B.** Dipindahkan dua kali.
- **C.** Dipindahkan ke TP2.

<details>
<summary>Periksa 3</summary>

**A.** Seluruh volume sudah ditutup di TP1.

</details>

**4.** Mengapa hasil sisa dapat tetap negatif walaupun garis BE sudah dipasang?

- **A.** BE selalu menjamin laba.
- **B.** Harga keluar aktual (*gap*/*slippage*) atau biaya dapat berbeda dari asumsi.
- **C.** Volume selalu bertambah saat *partial close*.

<details>
<summary>Periksa 4</summary>

**B.** Contoh jalur B menunjukkan pengaruh pembukaan *gap* di bawah SL.

</details>

**5.** Biaya per troy ounce tetap sama, tetapi volume sisa digandakan dua kali lipat. Bagaimana jarak harga BE dari entry?

- **A.** Dua kali lipat.
- **B.** Setengahnya.
- **C.** Tetap sama.

<details>
<summary>Periksa 5</summary>

**C.** Nilai uang berubah mengikuti volume, tetapi jarak biaya per unit tetap.

</details>

Catat nilai teori terpisah dari praktik SELL dengan sasaran minimal empat dari lima.

## Melangkah ke Perlindungan Mengikuti Struktur

Setelah TP1 pukul `14.30`, sisa BUY `0,05` lot terlindungi pada BE `2.400,35` dengan target TP2 `2.407,50`. Apabila harga mulai membentuk *low* lebih tinggi, apakah SL boleh langsung dinaikkan? Aturan konfirmasi *swing* dan penutupan BOS untuk **structural trailing stop** dibahas pada [Bab 54](54-structural-trailing-stop.md).

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Periksa [advancePosition](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js) dan [panduan broker](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-screen.js). Uji gap sesudah partial dengan OHLC historis. Pada candle partial sisi BUY, jika SL lama tidak terkena, low mencapai BE baru dan open masih di bawah TP2, replay memproses SL sisa sebelum melanjutkan ke TP2. Cerminkan untuk SELL. Bedakan riwayat tertutup dari pembaruan harga berjalan. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
