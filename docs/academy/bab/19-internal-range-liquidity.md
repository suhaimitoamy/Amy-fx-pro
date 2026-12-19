# Bab 19 · Internal Range Liquidity (IRL)

[Belajar](../ACADEMY_CURRICULUM.md) · Level 3 · Liquidity · Internal Range Liquidity

## 1. Perbedaan "Di Bawah Harga" dan "Di Dalam Rentang"
Dalam pemetaan likuiditas XAU/USD, posisi sebuah level harus diuji terhadap **dua patokan yang berbeda**:
1. **Patokan harga terakhir:** menentukan apakah suatu level berada di atas atau di bawah harga saat ini.
2. **Patokan batas *dealing range*:** menentukan apakah suatu level berada **di dalam** atau **di luar** rentang acuan aktif.

Pada contoh XAU/USD pukul `13.15` WITA dengan harga terakhir **`2.515,00`** dan batas mayor M15 **`2.490,00` hingga `2.518,00`**:

| Harga | Penanda | Posisi vs Harga Terakhir | Posisi vs Rentang `2.490,00–2.518,00` |
|---:|---|---|---|
| 2.520,00 | PDH | Di atas (`+5,00`) | **Di luar** (melewati batas atas `2,00`) |
| 2.518,00 | Batas atas M15 | Di atas (`+3,00`) | **Tepi atas** |
| **2.515,00** | **Harga sekarang** | — | **Di dalam** |
| 2.514,50 | Asia High (terambil) | Di bawah (`-0,50`) | **Di dalam** (status sudah terambil) |
| 2.495,60 | Asia Low | Di bawah (`-19,40`) | **Di dalam** (`5,60` di atas batas bawah) |
| 2.490,00 | Batas bawah M15 | Di bawah (`-25,00`) | **Tepi bawah** |
| 2.480,00 | PDL | Di bawah (`-35,00`) | **Di luar** (`10,00` di bawah batas bawah) |

Baik Asia Low maupun PDL berada di bawah harga terakhir, tetapi hanya **Asia Low** yang berada di dalam rentang karena masih lebih tinggi daripada `2.490,00`. Sebaliknya, PDH memang lebih tinggi daripada `2.490,00`, tetapi gagal syarat kedua karena sudah melampaui batas atas `2.518,00`.

## 2. Definisi Ketat Lokasi Internal (IRL)
Sebuah titik likuiditas diklasifikasikan berlokasi **internal** apabila memenuhi dua ketidaksamaan secara **sekaligus**:
$$\text{Batas Bawah} < \text{Harga Level} < \text{Batas Atas}$$

Uji presisi dua desimal pada kedua tepi rentang `2.490,00–2.518,00` menunjukkan:
- **Sisi bawah:** `2.489,99` berada di luar, `2.490,00` berada tepat di tepi (bukan internal), dan `2.490,01` berada di dalam.
- **Sisi atas:** `2.517,99` berada di dalam, `2.518,00` berada tepat di tepi (bukan internal), dan `2.518,01` berada di luar.

Dalam pendekatan ICT / *dealing range*, **Internal Range Liquidity (IRL)** mencakup seluruh kandidat likuiditas di dalam rentang—seperti *swing* minor yang belum tersentuh, *Fair Value Gap* (FVG), dan *Order Block* (OB)—dan pada kerangka kerja penuh sering berfungsi sebagai **area *entry*** setelah harga menarik kembali (*pullback*) ke dalam rentang.

## 3. Membedakan Lapisan Nama Asal dan Lapisan Lokasi
Pada aplikasi pemetaan Amy FX Pro, terdapat dua lapisan informasi yang saling melengkapi:
- **Lapisan asal harga:** mempertahankan identitas periode seperti `PDH`, `PDL`, `Asia High`, dan `Asia Low` agar sumber level tetap dapat ditelusuri.
- **Lapisan lokasi terhadap rentang:** memberi awalan `IRL` pada daftar *swing* M5 yang berada ketat di dalam batas rentang (misalnya `IRL · BSL M5` atau `IRL · SSL M5`).

Oleh karena itu, sebuah level **Asia Low** yang berada di dalam rentang tetap ditampilkan dengan nama `Asia Low`, bukan diubah menjadi `IRL`. Penamaan asal dan pengujian lokasi tidak saling menghapus.

## 4. Pemeriksaan Berurutan: Lokasi lalu Ketersediaan
Sebelum memilih kandidat IRL aktif dari daftar *swing* M5, lakukan pemeriksaan dalam dua tahap berurutan:
1. **Tahap Lokasi:** saring titik yang berada ketat di antara batas bawah dan batas atas rentang.
2. **Tahap Ketersediaan:** periksa apakah titik tersebut belum tersentuh kembali oleh ekstrem sejenis sesudahnya.

Pada simulasi M5 pukul `15.00` WITA (rentang M15 **`2.430,00–2.450,00`**, harga terakhir **`2.441,00`**):

| Titik | Jenis & Harga | Lokasi vs Rentang | Ekstrem Sesudahnya | Status Akhir |
|---|---|---|---|---|
| A | High `2.452,00` | Di luar (`+2,00` atas) | — | Bukan IRL |
| B | Low `2.428,00` | Di luar (`-2,00` bawah) | — | Bukan IRL |
| C | High `2.447,00` | Di dalam | High tertinggi `2.444,40` | **IRL · BSL M5 (aktif)** |
| D | Low `2.434,00` | Di dalam | Low terendah `2.437,50` | **IRL · SSL M5 (aktif)** |
| E | High `2.444,40` | Di dalam | High tertinggi `2.444,40` | Terambil (keluar daftar aktif) |
| F | Low `2.438,00` | Di dalam | Low terendah `2.437,50` | Terambil (keluar daftar aktif) |

Titik E dan F secara jarak tampak paling dekat dengan `2.441,00`, tetapi tidak lagi valid sebagai kandidat aktif karena sudah dilewati.

## 5. Pengaruh Zoom Tampilan terhadap Persepsi Lokasi
Mengubah pembesaran (*zoom*) atau menggeser layar ponsel **tidak pernah mengubah status internal atau eksternal suatu level**. Apabila layar diperbesar hingga hanya menampilkan `2.435,00–2.449,00` sehingga titik D (`2.434,00`) terpotong dari pandangan, D tetap berada `4,00` di atas batas bawah rentang `2.430,00` dan tetap berstatus IRL. Klasifikasi lokasi hanya berubah apabila pasangan batas acuan *dealing range* sendiri berubah berdasarkan bukti struktur pasar.

## Latihan mandiri · Buku catatan tanpa arsiran

Pada simulasi terpisah pukul 13.30 WITA, periode Asia sudah selesai. Harga XAU/USD simulasi 2.468,00. Rentang yang diberikan 2.460,00 sampai 2.480,00. Ada dua baris untuk batas dan lima baris lain. Status sudah disediakan. Semua kandidat swing dalam tabel memiliki harga berbeda dan tidak berimpit dengan level waktu.

| Asal | Harga | Status |
|---|---:|---|
| Batas atas | 2.480,00 | Tersedia |
| High M5 | 2.474,60 | Tersedia |
| Asia High | 2.472,00 | Tersedia |
| High M5 | 2.470,00 | Terambil |
| Low M5 | 2.465,20 | Tersedia |
| Batas bawah | 2.460,00 | Tersedia |
| PDL | 2.457,00 | Tersedia |

Buat tiga daftar yang panjangnya boleh berbeda. Daftar pertama berisi semua harga yang letaknya di bagian dalam, termasuk yang sudah terambil. Daftar kedua hanya berisi kandidat di dalam yang masih tersedia. Daftar ketiga hanya berisi swing M5 yang mendapat awalan IRL.

Sesudah itu sebutkan nama garis waktu yang tetap dipertahankan dan jelaskan kenapa PDL tersisih dari ketiga daftar.

<details>
<summary>Periksa lima bagian tugas</summary>

1. **Empat harga internal** adalah 2.474,60, 2.472,00, 2.470,00 dan 2.465,20. Kedua batas sendiri tidak ikut dihitung.
2. **Tiga yang tersedia** adalah 2.474,60, 2.472,00 dan 2.465,20. High 2.470,00 sudah terambil.
3. **Dua label swing** adalah IRL · BSL M5 di 2.474,60 dan IRL · SSL M5 di 2.465,20.
4. **Asia High** tetap memakai nama waktunya di 2.472,00, meskipun letaknya internal.
5. **PDL** masih tersedia tetapi terletak 3,00 di bawah batas bawah. Ia tidak memenuhi syarat lokasi untuk ketiga daftar.

Kalau tiga daftarmu sama panjang, lihat lagi 2.470,00 dan 2.472,00. Yang pertama menguji status. Yang kedua menguji perbedaan antara lokasi dan nama pada aplikasi.

</details>

## Uji paham

**1.** Harga 2.480,00 tepat sama dengan batas atas rentang. Di mana letaknya?

- **A.** Di bagian dalam selama harga terakhir lebih rendah.
- **B.** Di tepi atas.
- **C.** Di luar karena bukan batas bawah.

<details>
<summary>Buka 1</summary>

**B.** Batas atas itu sendiri tidak memenuhi perbandingan ketat untuk bagian dalam.

</details>

**2.** Low di 2.465,20 belum disentuh lagi. Batas bawah 2.460,00 dan atas 2.480,00. Harga sekarang 2.468,00. Apa yang bisa terjadi pada peta?

- **A.** Kandidat internal berada di bawah harga sekarang.
- **B.** Semua kandidat internal harus berada di atas harga.
- **C.** Low harus menjadi batas bawah baru.

<details>
<summary>Buka 2</summary>

**A.** Ia terletak di antara kedua batas sekaligus di bawah harga sekarang.

</details>

**3.** High lama masih di antara kedua batas tetapi sudah dilewati. Apa yang berubah?

- **A.** Harga historisnya.
- **B.** Letak kedua batas otomatis bergeser.
- **C.** Ketersediaannya sebagai kandidat yang belum terambil.

<details>
<summary>Buka 3</summary>

**C.** Kita tetap bisa menunjukkan lokasi historis high itu.

</details>

**4.** Apa yang diperlukan sebelum menggolongkan sebuah garis sebagai internal?

- **A.** Kedua batas acuan yang sudah diketahui dan harga garis tersebut.
- **B.** Warna candle terakhir.
- **C.** Jumlah transaksi di level itu.

<details>
<summary>Buka 4</summary>

**A.** Kedua perbandingan membutuhkan angka acuannya masing-masing.

</details>

**5.** Sebuah garis Asia Low berada di dalam rentang. Mengapa tulisan Asia Low masih berguna?

- **A.** Ia menjamin harga akan kembali.
- **B.** Ia menjelaskan periode asal ekstrem.
- **C.** Ia mengubah semua low menjadi mayor.

<details>
<summary>Buka 5</summary>

**B.** Asal dan lokasi bisa dicatat bersamaan.

</details>

Targetkan empat benar pada teori dan empat bagian tepat pada praktik. Jika masih tertukar, beri garis bawah pada kata “letak”, “tersedia” atau “label” di pertanyaan sebelum memilih titik.

## Sekarang saya ambil kembali arsirannya

Simpan peta praktik 2.460,00–2.480,00, harga 2.468,00. Perhatikan garis bawah 2.460,00 dan PDL 2.457,00. Keduanya tidak masuk daftar internal.

Apakah itu berarti keduanya sama-sama merupakan batas bawah rentang kita? Di Bab 20 saya akan memberikan satu pasangan batas lain untuk dibandingkan. Tugasmu menemukan garis yang benar-benar menjadi tepi pada setiap gambar.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Pada peta Desember, rentang mayor M15 disediakan sebagai input latihan. Tidak perlu merekonstruksinya dari ringkasan jam Bab 18. Pada simulasi kedua, hanya titik yang ditanyakan yang ditampilkan. Kolom ekstrem lanjutan merupakan ringkasan pengujian sentuhan per titik, bukan daftar lengkap swing. Jangan menyimpulkan peta penuh dari potongan tersebut.

Gunakan [poolsFor](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) untuk penamaan. Bedakan posisi geometris, ketersediaan dan label dari sumber. Level waktu diproses terpisah dari swing. Beri daftar alternatif untuk kartu yang berselisih satu point. Pertahankan harga, waktu, status dan batas saat memperbesar tampilan.

Nilai tiga daftar sebagai tugas berbeda. Jika peserta memasukkan batas, buka kembali kartu A–C. Jika memasukkan harga terambil, sorot kolom ekstrem sesudah titik. Jika mengganti nama Asia High, tampilkan kembali lapisan waktu. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
