# Bab 31 · Order Block (OB) dan Breaker Block

[Belajar](../ACADEMY_CURRICULUM.md) · Level 5 · Point of Interest · Order Block

## 1. Pengertian *Order Block* (OB) dan Logika Institusional
**Order Block (OB)** adalah **candle terakhir yang berlawanan arah sebelum pergerakan dorongan kuat (*displacement*) yang menembus struktur pasar (BOS/MSS)**.
- **Order Block *Bullish* (BUY):** candle turun terakhir (*close* < *open*) sebelum dorongan naik yang menutup di atas struktur atas.
- **Order Block *Bearish* (SELL):** candle naik terakhir (*close* > *open*) sebelum dorongan turun yang menutup di bawah struktur bawah.

Secara institusional, pelaku pasar besar tidak dapat mengeksekusi seluruh volume dalam satu transaksi tanpa menggeser harga secara drastis. Area candle berlawanan arah sebelum *displacement* sering menyimpan sisa pesanan (*order flow*) yang belum terisi. Ketika harga kembali ke zona tersebut, reaksi pantulan dapat diamati—sepanjang konteks struktur dan likuiditas mendukung.

## 2. Mengapa Candle Terdekat Sebelum *Displacement* Tidak Selalu OB
Pada contoh XAU/USD M15 pukul `14.00–14.30` WITA:

| Mulai | Open | High | Low | Close | Arah Body |
|---|---:|---:|---:|---:|---|
| `14.00` | `2.484,00` | `2.485,00` | `2.482,40` | `2.483,00` | **Turun (`-1,00`)** |
| `14.15` | `2.483,00` | `2.483,50` | `2.477,50` | `2.478,00` | **Turun (`-5,00`, penembus)** |

Candle `14.00` memang tepat berada di sebelah kiri candle penembus `14.15`, tetapi badan candle `14.00` sudah berwarna merah (**turun**). Oleh karena itu, `14.00` **bukan** *bearish Order Block*; pencarian harus mundur ke kiri di dalam jendela yang sah untuk menemukan **candle naik terakhir**.

## 3. Menetapkan Peristiwa Struktur dan Jendela Pencarian Mundur
Agar pencarian tidak berjalan tanpa batas ke kiri, tentukan lebih dahulu **garis struktur yang ditembus** dan ***swing* lawan asal gerakan**:
- **Riwayat `13.00–14.15`:** *low* minor aktif berada di **`2.479,00`** (`13.30`, terkonfirmasi `14.00`), sedangkan *high* minor lawan aktif berada di **`2.485,80`** (`13.45`, terkonfirmasi `14.15`).
- **Peristiwa penembusan (`14.30`):** candle `14.15` ditutup di **`2.478,00`** (`1,00` di bawah `2.479,00`), sehingga sah menjadi penembusan turun dengan asal `13.45`.

Pada aturan Mapping Amy FX Pro, **jendela pencarian mundur** dimulai dari satu candle sebelum *swing* asal (`13.30`) hingga tepat sebelum candle penembus (`14.00`). Urutan pemeriksaan dari **kanan ke kiri**:

| Urutan | Mulai | Open | Close | Evaluasi |
|---:|---|---:|---:|---|
| 1 | `14.00` | `2.484,00` | `2.483,00` | Turun — lanjut mundur |
| **2** | **`13.45`** | **`2.481,00`** | **`2.484,00`** | **Naik (`+3,00`) — berhenti di sini** |
| 3 | `13.30` | `2.482,60` | `2.481,00` | Tidak perlu diperiksa |

Jika ditemukan candle *doji* (*open* = *close*), pencarian tetap mundur di dalam jendela. Jika sampai batas kiri jendela tidak ada candle berlawanan arah, maka tidak ada kandidat OB dari peristiwa tersebut.

## 4. Rentang Penuh Sumbu dan Syarat *Close* Penembus
Pada model Mapping, batas *Order Block* menggunakan **seluruh rentang sumbu (*low* hingga *high*)** dari candle terpilih:
- Candle `13.45`: *low* **`2.480,60`**, *high* **`2.485,80`** (lebar kotak **`5,20`**).
- Uji penembusan: *close* candle penembus `14.15` (`2.478,00`) wajib ditutup melewati **tepi jauh** (bawah untuk SELL) dari OB → `2.478,00` berada **`2,60` di bawah `2.480,60`** (**lolos**).

Maka pada pukul **`14.30`** tercatat **OB *bearish* (SELL) di `2.480,60–2.485,80`**. Dalam literatur ICT (Ep 07), titik tengah `50%` dari Order Block disebut ***Mean Threshold***; pada OB yang kuat, penutupan badan candle saat *retest* idealnya tidak melewati garis `50%` tersebut.

## 5. Perbedaan Waktu Terbentuk OB vs FVG serta Peran Terpisah
Pada contoh yang sama, dua area bertumpuk memiliki **waktu ketersediaan berbeda**:

| Area | Batas Harga | Waktu Terbentuk | Status pada `14.45` |
|---|---|---|---|
| **OB SELL** | `2.480,60–2.485,80` | **`14.30`** | Sudah menerima sentuhan `0,60` dari *high* `14.30` (`2.481,20`) |
| **FVG SELL** | `2.481,20–2.482,40` | **`14.45`** | Baru selesai terbentuk (belum ada kunjungan sesudahnya) |

Peran ***swing* asal** dan peran **candle OB** juga tidak selalu dipegang oleh candle yang sama. Pada contoh simulasi BUY (menembus `2.443,20`, *low* asal `09.15` di `2.436,00`), candle turun terakhir sebelum candle penembus `10.00` justru adalah **`09.45`** (*range* `2.438,00–2.443,80`). Oleh karena itu, candle `10.00` harus ditutup di atas **dua garis sekaligus**: struktur `2.443,20` dan *high* OB `2.443,80`.
- Salinan I (*close* `2.443,60`) dan Salinan II (*close* `2.443,80`): menghasilkan *break* naik, tetapi **gagal membentuk OB BUY**.
- Salinan III (*close* `2.443,90`): **lolos keduanya** → OB BUY `2.438,00–2.443,80` sah pada `10.15`.

Apabila candle lawan terakhir gagal memenuhi syarat *close*, pencarian **tidak boleh** mundur ulang ke candle lama yang lebih mudah dilewati.

## 6. *Breaker Block* (OB yang Gagal / Pembalikan Arah)
Berdasarkan referensi ICT Ep 07, **Breaker Block** pada dasarnya adalah ***Order Block* yang gagal bertahan** akibat penembusan kuat (*S/R flip*):
- ***Bullish Breaker Block*:** *bearish OB* yang gagal menahan kenaikan harga, ditembus ke atas secara tegas, lalu berubah fungsi menjadi area *support* (BUY).
- ***Bearish Breaker Block*:** *bullish OB* yang gagal menahan penurunan harga, ditembus ke bawah secara tegas, lalu berubah fungsi menjadi area *resistance* (SELL).

Secara praktis, *Order Block* lebih sering digunakan pada **kelanjutan tren (*continuation*)**, sedangkan *Breaker Block* paling kuat muncul pada **pembalikan tren (*reversal*)** setelah terjadi sapuan likuiditas (*liquidity sweep*) di puncak atau dasar pasar. Ketika *Order Block*, *Breaker Block*, dan *Fair Value Gap* bertumpuk di area yang sama (*overlap*), kombinasi tersebut dikenal sebagai ***Unicorn Setup*** (Ep 08).

## Praktik mandiri · Cari satu kotak di antara empat candle

Di M15 lain, peristiwa turun mulai 16.00 memakai high asal 15.15. Low aktif 2.514,00. Berikut data sebelum penembusan, termasuk satu candle sebelum asal. Semua waktu WITA.

| Mulai | Open | High | Low | Close |
|---|---:|---:|---:|---:|
| 15.00 | 2.518 | 2.521 | 2.517 | 2.520 |
| 15.15 | 2.520 | 2.524 | 2.518 | 2.519 |
| 15.30 | 2.519 | 2.522 | 2.516 | 2.521 |
| 15.45 | 2.521 | 2.522 | 2.515 | 2.521 |

Candle 16.00 dibuka di 2.521,00, mencapai high 2.521,50 dan low 2.512,00 lalu ditutup di 2.513,50.

Tandai batas pencarian. Pilih candle terakhir yang memenuhi arah. Gambar kotak, ukur lebar dan tentukan waktu pertama kamu bisa menyimpannya. Terakhir, ubah close 16.00 menjadi 2.514,00 persis. Apakah kamu bisa mempertahankan kotak sebagai OB dari break yang sama?

<details>
<summary>Periksa lima keputusan</summary>

1. Jendela dimulai 15.00, satu candle sebelum 15.15, dan berakhir 15.45.
2. Open dan close 15.45 sama. Mundur ke 15.30. Ia naik 2,00 dan menjadi pilihan terakhir yang memenuhi arah.
3. Low 2.516,00 dan high 2.522,00 memberi lebar 6,00.
4. Close 2.513,50 melewati low struktur dan low kotak. Bukti tersedia **16.15**.
5. Pada salinan, close 2.514,00 memang masih di bawah low kotak. Namun ia hanya menyamai low struktur. Tidak ada break turun di garis itu, sehingga dasar pembentukan OB dari peristiwa tersebut hilang.

Jika kamu memilih 15.00, kamu mengenali arah candle dengan benar. Mulailah lagi dari sebelah kanan agar tidak melewatkan candle naik yang lebih baru.

</details>

## Uji paham

**1.** Penembusan turun sudah terbukti. Candle seperti apa yang dicari untuk calon OB SELL?

- **A.** Candle turun terbesar di seluruh layar.
- **B.** Candle naik terakhir dalam jendela pencarian.
- **C.** Candle sesudah penembusan.

<details>
<summary>Periksa 1</summary>

**B.** Cari gerak berlawanan dari kanan ke kiri sebelum candle penembus.

</details>

**2.** Batas harga mana yang digunakan untuk kotak OB di model ini?

- **A.** Open dan close.
- **B.** Titik tengah dan close.
- **C.** Low dan high lengkap.

<details>
<summary>Periksa 2</summary>

**C.** Kedua sumbu ikut menentukan lebar area.

</details>

**3.** Close break naik tepat sama dengan high calon OB. Apa hasil pemeriksaan OB?

- **A.** Belum lolos karena harus lebih tinggi.
- **B.** Lolos selama high candle penembus lebih tinggi.
- **C.** Lolos setelah warna candle berubah.

<details>
<summary>Periksa 3</summary>

**A.** Kesetaraan belum memenuhi syarat close melewati ujung calon area.

</details>

**4.** Candle acuan mulai 13.45 dan penembus M15 mulai 14.15. Kapan OB dapat dicatat?

- **A.** 13.45.
- **B.** 14.00.
- **C.** 14.30.

<details>
<summary>Periksa 4</summary>

**C.** Kita memerlukan hasil penutupan candle penembus.

</details>

**5.** Tidak ada candle berlawanan di dalam jendela pencarian. Apa yang kamu lakukan?

- **A.** Cari terus sampai awal hari.
- **B.** Catat tidak ada OB dari pemeriksaan itu.
- **C.** Pilih candle penembus sendiri.

<details>
<summary>Periksa 5</summary>

**B.** Memperpanjang jendela sesuka hati akan menghubungkan peristiwa dengan asal yang belum dibuktikan.

</details>

Pisahkan lima keputusan praktik dan lima soal teori. Jika kurang dari empat benar pada salah satunya, tunjuk dulu batas pencarian sebelum memilih candle. Kalau kamu keliru pada syarat akhir, tampilkan garis struktur dan garis tepi OB bersamaan.

## Apa arti kunjungan pertama?

Kembali ke 14.45. Ada FVG baru dan OB yang sudah dimasuki 0,60. Kalau candle berikutnya masih mencapai OB, apakah itu kunjungan kedua? Bagaimana jika harga sempat benar-benar keluar, kemudian masuk lagi?

Di Bab 32 kita akan memeriksa dua area itu dengan memajukan waktu satu M15 setiap kali.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Tambahkan empat M15 di kiri kartu A. Open 13.00 adalah 2.482,00 dan close 2.483,00. Open 13.15 sama dengan close sebelumnya, lalu ikuti tabel. Verifikasi OB pada enam candle pertama dan FVG pada candle ketujuh dengan [structure dan extractZones](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js). Untuk latihan BUY, high 2.443,20 adalah acuan dari riwayat sebelum tabel. Gunakan peristiwa yang diberikan saat menguji pemilihan candle. Jangan meminta potongan singkat menemukan sendiri high di luar layar.

Pada Draw the Zone, pisahkan pilihan swing asal, pilihan candle berlawanan, dua tepi dan waktu pembuktian. Sorot tepi yang belum dilewati jika peserta memilih salinan I atau II. Gunakan [aturan Academy](../ACADEMY_TRADING_RULES.md) dan jangan menyamakan penemuan area dengan persetujuan entry.

</details>
