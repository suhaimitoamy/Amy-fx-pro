# Bab 20 · External Range Liquidity (ERL)

[Belajar](../ACADEMY_CURRICULUM.md) · Level 3 · Liquidity · External Range Liquidity

## 1. Pengertian External Range Liquidity (ERL)
Dalam pemetaan *dealing range* XAU/USD, **External Range Liquidity (ERL)** merujuk pada likuiditas yang berada di batas luar rentang aktif yang sedang digunakan:
- **ERL High:** sisi *Buy-Side Liquidity* (BSL) pada *swing high* mayor yang menjadi batas atas rentang.
- **ERL Low:** sisi *Sell-Side Liquidity* (SSL) pada *swing low* mayor yang menjadi batas bawah rentang.

Pada contoh XAU/USD pukul `13.30` WITA dengan harga **`2.468,00`** dan batas mayor M15 **`2.460,00–2.480,00`** (lebar rentang **`20,00`**):

| Harga | Asal Level | Peran terhadap Rentang | Jarak dari `2.468,00` |
|---:|---|---|---:|
| **2.480,00** | High mayor M15 | **ERL High (tepi atas)** | `12,00` ke atas |
| 2.474,60 | High minor M5 | Internal (IRL · BSL) | `6,60` ke atas |
| 2.472,00 | Asia High | Internal (level waktu) | `4,00` ke atas |
| 2.468,00 | Harga sekarang | — | — |
| 2.465,20 | Low minor M5 | Internal (IRL · SSL) | `2,80` ke bawah |
| **2.460,00** | Low mayor M15 | **ERL Low (tepi bawah)** | `8,00` ke bawah |
| 2.457,00 | PDL | **Di luar rentang** (level waktu) | `11,00` ke bawah |

Walaupun **PDL** (`2.457,00`) merupakan garis paling bawah di layar, garis yang mengakhiri bagian dalam rentang tetap **`2.460,00`**. Memindahkan pegangan bawah ke PDL mengubah lebar rentang dari `20,00` menjadi `23,00` dan mencampuradukkan dua kerangka acuan yang berbeda.

## 2. Peran ERL dalam Siklus Pasar (IRL ke ERL)
Dalam kerangka *dealing range* ICT, harga cenderung bergerak dalam siklus berulang antara bagian dalam dan bagian luar rentang:
- **ERL sebagai target (*draw*):** setelah harga memantul atau mengonfirmasi reaksi di area *Internal Range Liquidity* (seperti FVG atau OB di zona *discount*/*premium*), target utama pergerakan berada di **ERL sisi berlawanan** (ERL High pada bias *bullish*, ERL Low pada bias *bearish*).
- **ERL sebagai pemicu pembalikan atau reset:** ketika harga mencapai batas ERL, hanya dua kemungkinan yang terjadi—**ekspansi dengan *displacement*** yang mereset rentang baru, atau **sapuan tanpa *displacement* (*sweep*/SFP)** yang mengarahkan harga kembali ke dalam rentang menuju IRL.

## 3. Ketergantungan Lokasi terhadap Pasangan Batas Acuan
Status sebuah harga sebagai tepi, internal, atau eksternal sepenuhnya bergantung pada riwayat mayor yang membentuk rentang aktif. Bandingkan dua peta independen pada harga terakhir **`2.468,00`**:

| Harga | Peta A (`2.460,00–2.480,00`) | Peta B (`2.454,00–2.476,00`) |
|---:|---|---|
| `2.460,00` | **Tepi bawah (ERL Low)** | **Di dalam** (`IRL · SSL M5`, `+6,00` dari tepi bawah) |
| `2.457,00` (PDL) | **Di luar bawah** | **Di dalam** (`+3,00` dari tepi bawah) |
| `2.480,00` | **Tepi atas (ERL High)** | **Di luar atas** |

Harga tidak perlu bergerak satu *point* pun agar deskripsi lokasinya berubah apabila pasangan batas mayor acuan berubah. Oleh karena itu, batas rentang tidak boleh digeser secara arbitrer hanya untuk memasukkan level waktu seperti PDL ke bagian dalam.

## 4. Memisahkan Dua Keterangan pada Garis ERL
Setiap garis batas ERL menyimpan **dua informasi independen** yang tidak selalu berubah bersamaan:
1. **Peran struktural:** "low mayor yang membatasi rentang saat ini."
2. **Status ketersediaan:** "kandidat tujuan yang belum tersentuh kembali."

Perhatikan skenario XAU/USD pukul `13.35` WITA ketika M5 bergerak dari `2.468,00` menyentuh *low* **`2.459,80`** (`0,20` di bawah ERL Low `2.460,00`) sementara candle M15 masih berjalan:
- **Status ketersediaan** langsung diperbarui menjadi **sudah terambil** (termasuk `2.465,20` yang dilewati dalam perjalanan turun).
- **Peran struktural** tetap bertahan karena *close* M15 terakhir masih di `2.468,00` dan belum terbentuk pasangan mayor M15 baru.

Ketika candle M15 tersebut selesai pada pukul `13.45` WITA dengan *low* tetap `2.459,80`, dua hasil penutupan menghasilkan interpretasi berbeda:

| Skenario Penutupan `13.45` | Close M15 | Status Sentuhan ERL Low | Status Rentang |
|---|---:|---|---|
| **Akhir I** | `2.462,30` | Terambil | **Masih utuh** (*close* kembali di dalam rentang) |
| **Akhir II** | `2.459,90` | Terambil | **Patah** (*close* `0,10` di luar batas bawah; belum ada batas baru) |

Menyimpan garis riwayat ERL dengan penanda status terambil sangat penting agar analis tetap dapat menilai apakah harga kembali ke dalam rentang atau ditutup di luarnya.

## Praktik mandiri · Periksa gambar seorang teman

Pada simulasi baru, waktu dibekukan di 14.15 WITA. Harga 2.533,00. Kedua batas mayor M15 yang sudah diberikan ada di 2.524,00 dan 2.540,00. Semua level pada tabel masih tersedia. Tidak ada harga yang berimpit.

| Harga | Keterangan temanmu |
|---:|---|
| 2.544,50 | PDH, saya jadikan ERL High karena paling tinggi |
| 2.540,00 | High mayor M15, saya pindahkan ke bagian dalam |
| 2.536,40 | High minor M5, di dalam |
| 2.529,50 | Low minor M5, di dalam |
| 2.524,00 | Low mayor M15, saya tandai ERL Low |

Perbaiki dua baris yang perlu diperbaiki. Tunjukkan dua baris internal yang benar. Hitung jarak harga terakhir ke setiap tepi. Lalu buka satu perubahan berikut.

<details>
<summary>Buka perubahan pada 14.20</summary>

M5 terbaru punya high 2.540,00 persis dan close 2.538,20. Low tetap di atas 2.529,50. Belum ada M15 tertutup tambahan.

Garis atas mana yang sudah terambil? Apakah kamu perlu memindahkan tepi atas ke PDH?

</details>

<details>
<summary>Bandingkan lima keputusan</summary>

1. PDH tetap di 2.544,50, di luar rentang. Ia berjarak 4,50 di atas tepi atas.
2. ERL High ada di 2.540,00 dan ERL Low di 2.524,00.
3. High 2.536,40 dan low 2.529,50 berada di bagian dalam. Keduanya tersedia pada 14.15.
4. Dari 2.533,00, jarak ke tepi atas 7,00 dan ke tepi bawah 9,00.
5. Pada 14.20 harga sudah melewati 2.536,40 dan menyamai 2.540,00. Kedua acuan atas itu terambil. PDH belum dicapai dan tetap di luar. Tidak ada bukti penggantian pasangan mayor.

Kalau kamu hanya mencoret 2.536,40 karena mengira 2.540,00 perlu dilewati satu point, ulangi pertanyaan “apakah harga sudah mencapai garis?”. Untuk status ERL pada latihan ini, high yang sama persis sudah cukup.

</details>

## Uji paham

**1.** Ada PDL lebih rendah dari low mayor acuan. Apa yang menentukan letak ERL Low pada peta kita?

- **A.** Harga paling bawah yang muat di layar.
- **B.** Level waktu yang paling jauh.
- **C.** Low mayor M15 yang membatasi rentang.

<details>
<summary>Periksa 1</summary>

**C.** Kita memakai pasangan batas yang sudah diketahui pada saat itu.

</details>

**2.** Harga yang sama menjadi tepi pada peta A dan berada di bagian dalam pada peta B. Apa yang perlu kamu bandingkan?

- **A.** Jumlah candle berwarna sama.
- **B.** Pasangan batas yang digunakan masing-masing peta.
- **C.** Ukuran huruf pada chart.

<details>
<summary>Periksa 2</summary>

**B.** Lokasi internal dan eksternal bergantung pada rentang acuan.

</details>

**3.** M5 menyentuh ERL High, lalu ditutup di bawahnya. M15 baru masih berjalan. Apa yang sudah bisa dicatat?

- **A.** Tujuan atas lama sudah terambil.
- **B.** Close M15 pasti berada di luar.
- **C.** High M5 otomatis menggantikan high mayor.

<details>
<summary>Periksa 3</summary>

**A.** Sentuhan sudah terlihat. Penutupan M15 baru dan pembuktian mayor baru memerlukan informasi lain.

</details>

**4.** Close M15 terakhir 2.459,90 sedangkan batas bawah yang masih dipakai 2.460,00. Bagaimana posisi close?

- **A.** Tepat di batas.
- **B.** Di dalam karena selisih kecil.
- **C.** Di luar sebesar 0,10.

<details>
<summary>Periksa 4</summary>

**C.** Close sudah lebih rendah daripada batas bawah. Kita belum memperoleh batas baru dari angka itu saja.

</details>

**5.** Setelah tepi bawah tersentuh, harga kembali ke dalam. Apa gunanya menyimpan garis batas lama bila pasangan mayor belum berubah?

- **A.** Menjamin harga menuju tepi atas.
- **B.** Membantu memeriksa posisi harga terhadap rentang yang masih dirujuk.
- **C.** Mengaktifkan lagi tujuan yang sudah tersentuh.

<details>
<summary>Periksa 5</summary>

**B.** Garis masih menjelaskan letak, sementara riwayat sentuhan tetap tersimpan.

</details>

Periksa lima keputusan praktik dan lima jawaban teori secara terpisah. Bila belum mencapai empat pada salah satunya, ulangi percobaan dua keterangan di 2.460,00. Lepaskan hanya keterangan yang tidak lagi cocok dengan bukti.

## Satu ujung sumbu, dua kemungkinan perjalanan

Kembali ke peta A. Mundurkan waktu sampai 13.30. Kali ini saya hanya beri tahu bahwa selama M5 berikutnya harga mencapai 2.459,80. Saya sembunyikan close dan semua candle setelahnya.

Kamu sudah tahu apa yang terjadi pada tujuan bawah. Apakah kamu juga sudah tahu harga akan segera kembali ke dalam atau terus berjalan di bawah? Di Bab 21 kita buka kedua rekaman dari ujung sumbu yang sama.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Sediakan pegangan batas yang bisa dipilih dengan harga atau ketukan. Peta B adalah kasus pembanding dengan riwayat mayor independen. Saat mengulang peta A, pulihkan posisi awal berikut status seluruh kandidat. Perlakukan kedua akhir 13.45 sebagai alternatif, jangan menyambungkannya menjadi satu seri.

Gunakan [dealingRange dan poolsFor](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) dengan M15 yang sudah ditutup dan M5 yang tersedia. Status terambil pada tepi, penutupan M15 di luar dan perubahan pasangan mayor merupakan pemeriksaan terpisah. Periksa [aturan Academy](../ACADEMY_TRADING_RULES.md). Tidak diperlukan penilaian pembentukan range mandiri hingga Level 4.

Saat salah, tampilkan kembali lebar rentang atau waktu penutupan sesuai jenis kesalahan. Pertahankan jejak tepi terambil sebagai garis riwayat berlabel. Jangan mengubahnya menjadi kandidat baru hanya karena harga kembali.

</details>
