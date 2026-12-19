# Bab 25 · Premium, Discount, dan Equilibrium (EQ)

[Belajar](../ACADEMY_CURRICULUM.md) · Level 4 · Dealing range dan OTE · Premium, discount dan equilibrium

## 1. Pengertian Equilibrium (EQ), Premium, dan Discount
Setelah sepasang batas *dealing range* terkonfirmasi, langkah berikutnya adalah membagi rentang tersebut menjadi dua bagian sama lebar menggunakan garis tengah **`50%`** yang disebut ***Equilibrium* (EQ)**.

Pada contoh *dealing range* M15 XAU/USD **`2.410,00–2.430,00`** (lebar **`20,00`**):
$$\text{EQ} = \frac{\text{High} + \text{Low}}{2} = \frac{2.430,00 + 2.410,00}{2} = 2.420,00$$

Garis EQ membagi bagian dalam rentang menjadi dua zona:
- **Discount (di bawah `50%`):** area bawah rentang (`2.410,00–2.419,99`). Dalam kerangka ICT, area ini diprioritaskan untuk mencari peluang **BUY** (*membeli di harga relatif murah terhadap rentang*).
- **Premium (di atas `50%`):** area atas rentang (`2.420,01–2.430,00`). Dalam kerangka ICT, area ini diprioritaskan untuk mencari peluang **SELL** (*menjual di harga relatif mahal terhadap rentang*).

Persentase posisi harga diukur dari batas bawah terhadap lebar rentang:
$$\text{Posisi (\%)} = \frac{\text{Harga} - \text{Batas Bawah}}{\text{Batas Atas} - \text{Batas Bawah}} \times 100\%$$

Pada harga `2.422,00`, selisih dari batas bawah adalah `12,00`, sehingga posisinya adalah `12,00 / 20,00 × 100% = 60%` (**Premium**, `2,00` di atas EQ). Angka ini menyatakan **kedudukan harga**, bukan jarak tempuh candle terakhir.

## 2. Presisi Klasifikasi di Sekitar Garis EQ
Pada rentang `2.410,00–2.430,00` (EQ `2.420,00`), perbedaan satu *point* (`0,01`) menentukan klasifikasi lokasi:

| Harga Uji | Jarak dari Bawah | Posisi (%) | Label Zona |
|---:|---:|---:|---|
| `2.415,00` | `5,00` | `25,00%` | **Discount** |
| `2.419,99` | `9,99` | `49,95%` | **Discount** |
| `2.420,00` | `10,00` | `50,00%` | **EQ** |
| `2.420,01` | `10,01` | `50,05%` | **Premium** |
| `2.425,00` | `15,00` | `75,00%` | **Premium** |

Status *discount* atau *premium* sepenuhnya relatif terhadap rentang acuan. Harga **`2.422,00`** yang sama bernilai:
- **Premium (60%)** pada rentang `2.410–2.430` (EQ `2.420`).
- **Discount (30%)** pada rentang `2.416–2.436` (EQ `2.426`).
- **EQ (50%)** pada rentang `2.412–2.432` (EQ `2.422`).

Selain itu, dalam pendekatan ICT tingkat lanjut (*Ep 19*), lokasi harga pada *timeframe* tinggi dan rendah dapat berbeda secara bersamaan—misalnya harga berada di *discount* pada grafik Weekly tetapi di *premium* pada grafik Daily. Posisi *premium* bukan sinyal jual otomatis, dan posisi *discount* bukan sinyal beli otomatis tanpa konfirmasi struktur dan model *entry*.

## 3. Uji Lokasi untuk Sebuah Area (*Zone*), Bukan Sekadar Satu Titik
Ketika menguji kelayakan sebuah zona (*Order Block* atau *Fair Value Gap*) di dalam rentang `2.410,00–2.430,00` (EQ `2.420,00`), **seluruh bagian zona** harus berada di sisi yang sesuai dan tidak keluar dari batas luar rentang. Tepi zona boleh menyentuh garis EQ secara tepat selama lebarnya positif:

| Arah | Area Uji | Status Lokasi | Alasan |
|---|---|---|---|
| BUY | `2.416,00–2.419,00` | **Lolos** | Seluruh zona berada di *discount* |
| BUY | `2.416,00–2.420,00` | **Lolos** | Tepi atas tepat di EQ tanpa menyeberang |
| BUY | `2.416,00–2.420,10` | Gagal | Menonjol `0,10` ke *premium* (meski titik tengah di `2.418,05`) |
| BUY | `2.409,90–2.418,00` | Gagal | Tepi bawah keluar `0,10` dari rentang besar |
| SELL | `2.420,00–2.424,00` | **Lolos** | Tepi bawah tepat di EQ tanpa menyeberang |
| SELL | `2.419,90–2.424,00` | Gagal | Menonjol `0,10` ke *discount* |
| SELL | `2.423,00–2.430,10` | Gagal | Tepi atas keluar `0,10` dari rentang besar |

## 4. Memisahkan Lokasi Harga Sekarang dari Lokasi Area
Pada satu tangkapan layar XAU/USD, **harga saat ini** (`2.422,00`, berada di *premium*) dan **area rencana BUY** (`2.416,00–2.419,00`, seluruhnya di *discount*) dapat berada di sisi EQ yang berlawanan. Keduanya tidak bertentangan: pernyataan tersebut hanya menjelaskan bahwa harga saat ini masih `3,00` di atas tepi terdekat area yang lolos uji lokasi.

## Praktik mandiri · Kotak yang lebarnya ganjil

Kembali ke latihan terakhir Bab 24. Low mayor 2.387,00, high mayor 2.406,00. Keduanya sudah tersedia pukul 13.45. Close terakhir 2.396,00.

Cari lebar dan EQ tanpa membulatkan ke dolar penuh. Tentukan sisi harga dan jaraknya dari EQ. Kalau kamu mau memeriksa persentase, gunakan dua angka desimal.

Lalu pilih semua area yang lolos uji lokasi sesuai arah yang diminta. Jangan mengubah ujung mana pun.

| Kartu | Sisi | Area |
|---|---|---|
| K | BUY | 2.391,50–2.396,50 |
| L | BUY | 2.395,00–2.397,00 |
| M | SELL | 2.396,50–2.404,00 |
| N | SELL | 2.403,00–2.406,20 |

Terakhir, geser harga ke 2.396,50 tanpa mengubah rentang. Apakah pilihan area berubah?

<details>
<summary>Periksa lima keputusan</summary>

1. Lebar 19,00, setengahnya 9,50. EQ **2.396,50**.
2. Harga 2.396,00 berada 0,50 di bawah EQ, di discount. Posisi dari bawah 9 ÷ 19 × 100 ≈ 47,37%.
3. Untuk BUY, K lolos dengan ujung atas tepat di EQ. L menyeberang 0,50 ke atas.
4. Untuk SELL, M lolos dengan ujung bawah tepat di EQ. N keluar dari batas besar 0,20.
5. Saat harga menjadi 2.396,50, label harga berubah ke EQ. K dan M tetap lolos uji lokasi. Harga kini berada tepat pada satu tepi masing-masing. Kita belum memeriksa riwayat kunjungan atau syarat lain.

Kalau kamu memperoleh 2.396 atau 2.397 sebagai garis tengah, periksa kembali setengah dari 19. Selisih 0,50 membuat jawaban kartu berubah bila dibuang terlalu awal.

</details>

## Uji paham

**1.** Rentang 2.400–2.440. Harga 2.410. Berapa posisinya dari bawah?

- **A.** 75%.
- **B.** 50%.
- **C.** 25%.

<details>
<summary>Periksa 1</summary>

**C.** Jarak 10 dari lebar 40 berarti seperempat rentang.

</details>

**2.** Harga tepat di 2.420,00 dalam rentang 2.410–2.430. Apa nama lokasinya?

- **A.** EQ.
- **B.** Premium.
- **C.** Discount.

<details>
<summary>Periksa 2</summary>

**A.** Jarak ke kedua ujung sama.

</details>

**3.** Area BUY dimulai di dalam rentang bawah dan berakhir tepat di EQ. Apakah syarat lokasi terpenuhi jika lebarnya positif?

- **A.** Tidak, harus berhenti satu point sebelumnya.
- **B.** Ya, seluruh area masih di sisi yang diizinkan.
- **C.** Hanya jika harga sekarang juga di EQ.

<details>
<summary>Periksa 3</summary>

**B.** Ujung boleh menyentuh EQ tanpa menyeberang.

</details>

**4.** Titik tengah area SELL ada di premium tetapi ujung bawahnya masuk discount. Apa hasilnya?

- **A.** Lolos karena titik tengah lebih penting.
- **B.** Lolos kalau harga sedang turun.
- **C.** Gagal uji lokasi seluruh area.

<details>
<summary>Periksa 4</summary>

**C.** Bagian yang melewati garis membuat area gagal.

</details>

**5.** Harga sekarang di premium. Apa yang bisa disimpulkan dari informasi itu saja?

- **A.** Harga berada di bagian atas rentang acuan.
- **B.** Harga pasti turun sesudahnya.
- **C.** Semua area BUY sudah gugur.

<details>
<summary>Periksa 5</summary>

**A.** Nama lokasi belum memberikan arah berikutnya atau riwayat setiap area.

</details>

Usahakan empat jawaban benar pada teori dan empat bagian tepat pada praktik. Jika keliru di angka tunggal, ulangi penggaris dari dua arah. Jika keliru pada area, periksa ujung yang paling dekat dengan EQ dan ujung yang paling dekat dengan batas luar.

## Garis 50% dari gerakan yang mana?

Lihat kembali rentang 2.410–2.430. Di dalamnya ada low minor 08.30 di **2.413** dan high minor 08.15 di **2.426**.

Andaikan dari dasar 2.413 harga naik melewati high 2.426 dan akhirnya mencapai 2.429. Kalau kita hendak mengukur seberapa jauh harga mundur dari dorongan itu, apakah titik awalnya harus selalu 2.410?

Sebelum mengambil alat ukur, kita perlu tahu apakah dorongan tadi benar-benar menghasilkan penembusan. Di Bab 26 saya akan memberikan dua kenaikan dengan ujung yang sama. Perhatikan penutupannya.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Gunakan [dealingRange dan chooseZone](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) serta [drPct dan drZone](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js). Semua contoh memakai rentang utuh dan EQ yang dapat dinyatakan tepat pada dua desimal. Nilai posisi dengan angka asli sebelum memformat tampilan. Area uji bersifat independen, tanpa pemeriksaan asal, pemeringkatan, sentuhan atau kesiapan entry.

Pada Draw the Zone, tahan pasangan acuan saat menggeser harga. Sediakan penunjuk ujung atas dan bawah serta daftar harga. Nilai pemilihan area dengan menguji setiap kandidat secara terpisah. Pertahankan pembanding inklusif untuk tepi yang tepat di EQ dan syarat lebar positif. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
