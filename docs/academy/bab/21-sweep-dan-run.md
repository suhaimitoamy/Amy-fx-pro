# Bab 21 · Liquidity Sweep dan Liquidity Run

[Belajar](../ACADEMY_CURRICULUM.md) · Level 3 · Liquidity · Sweep dan run

## 1. Perbedaan Pengambilan Ekstrem dan Reaksi Penutupan
Ketika harga emas (XAU/USD) melewati suatu batas likuiditas—baik *swing*, EQH/EQL, sesi, maupun tepi ERL—pengamatan harus dibagi menjadi dua tahap:
1. **Pengambilan level (*taken*):** apakah harga ekstrem (*high*/*low*) telah menyentuh atau melewati garis?
2. **Reaksi penutupan (*reaction*):** apakah *close* candle kembali masuk ke sisi asal atau justru bertahan di luar dan melanjutkan perjalanan?

Hanya menerima informasi ekstrem (misalnya "harga menyentuh `2.459,80` di bawah ERL Low `2.460,00`") sudah cukup untuk mencoret level lama dari daftar kandidat yang belum tersentuh, tetapi **belum cukup** untuk menentukan apakah peristiwa tersebut adalah ***sweep*** atau ***run***.

## 2. Dua Perilaku Pasca-Penembusan: *Sweep* vs *Run*
Bandingkan dua cabang rekaman M5 XAU/USD yang memiliki *open*, *high*, dan *low* identik terhadap ERL Low **`2.460,00`**:

| Parameter M5 `13.30` | Cabang A (*Sweep*) | Cabang B (*Run*) |
|---|---:|---:|
| Open | `2.468,00` | `2.468,00` |
| High | `2.468,40` | `2.468,40` |
| Low | `2.459,80` (`-0,20` di bawah garis) | `2.459,80` (`-0,20` di bawah garis) |
| **Close** | **`2.461,10` (`+1,10` di atas garis)** | **`2.459,90` (`-0,10` di bawah garis)** |

- **Liquidity Sweep (SFP / *Swing Failure Pattern*):** Harga menembus batas likuiditas menggunakan sumbu (*wick*), memicu *stop loss* dan menjebak trader *breakout*, lalu **ditutup kembali di sisi dalam**. Dalam pendekatan ICT, konfirmasi *sweep* yang kuat disertai dorongan berlawanan arah (*displacement*). Pada Cabang A, walaupun warna candle merah (*close* < *open*), reaksi terhadap garis tetap naik sebesar **`+1,30`** dari *low* (`2.459,80` → `2.461,10`).
- **Liquidity Run (*Continuation / Expansion*):** Harga menembus batas, ditutup di luar batas, lalu candle-candle berikutnya memperluas penutupan dan ekstrem makin jauh ke luar. Dalam literatur ICT terdapat pula variasi ***Break and Close*** (harga sempat ditutup di luar sebentar lalu segera kembali ke dalam disertai *displacement*) yang tetap dibaca sebagai sapuan likuiditas apabila penolakan ke dalam segera terjadi.

## 3. Pembuktian Kelanjutan pada Cabang B dan Cabang A
Satu penutupan di luar (`13.35` pada Cabang B) belum otomatis membuktikan *run*. Dua candle M5 lanjutan memperjelas perbedaannya:

### Cabang B (Berlanjut menjadi *Run*)
| Waktu Tutup | Low | Close | Jarak Close di Bawah `2.460,00` |
|---|---:|---:|---:|
| 13.35 | `2.459,80` | `2.459,90` | `0,10` |
| 13.40 | `2.458,70` | `2.459,10` | `0,90` |
| 13.45 | `2.457,40` | `2.457,80` | `2,20` |

Walaupun pada candle kedua terdapat sumbu naik sementara ke `2.460,30`, ketiga *close* dan *low* bergerak makin rendah hingga penutupan M15 di `2.457,80`.

### Cabang A (Bertahan sebagai *Sweep*)
| Waktu Tutup | Low | Close | Posisi terhadap `2.460,00` |
|---|---:|---:|---|
| 13.35 | `2.459,80` | `2.461,10` | `+1,10` di atas |
| 13.40 | `2.460,40` | `2.461,70` | `+1,70` di atas |
| 13.45 | `2.461,20` | `2.462,30` | `+2,30` di atas |

Reaksi ke dalam bertahan hingga penutupan M15 (`2.462,30`).

## 4. Konflik *Timeframe* saat Reaksi Awal Gagal Bertahan
Ada kalanya sebuah candle M5 membentuk *sweep* yang rapi (`13.35`, *close* `2.461,10`), tetapi dua M5 berikutnya justru ditutup di bawah `2.460,00` (`2.459,95` dan `2.459,90`) sehingga M15 berakhir di luar batas (`2.459,90`).

Pencatatan yang akurat tetap menyimpan kedua fakta tanpa menghapus salah satunya: "reaksi *sweep* M5 terjadi pada `13.35`, tetapi tidak bertahan hingga penutupan M15 pada `13.45`." Oleh sebab itu, setiap catatan *sweep* wajib menyertakan ***timeframe* dan jam konfirmasi**.

## 5. Empat Bentuk Interaksi dan Batas Label Mesin
Empat skenario *low*/*close* terhadap garis `2.460,00` seluruhnya menandai tujuan ERL sebagai **terambil**, namun berbeda makna reaksinya:

| Low | Close | Deskripsi Harga |
|---:|---:|---|
| `2.460,00` | `2.461,10` | Sentuhan tepat di garis (belum melewati) |
| `2.459,80` | `2.460,00` | Melewati garis, *close* tepat di tepi |
| `2.459,80` | `2.461,10` | **Bentuk *sweep*** (melewati dan *close* kembali di atas) |
| `2.459,80` | `2.459,90` | Melewati dan *close* di luar |

Tidak setiap bentuk *sweep* pada garis pilihan pribadi otomatis memunculkan label **Sweep M5** di panel aplikasi. Panel Mapping memeriksa ekstrem pembanding dalam rangkaian konfirmasi M5 tertentu, serta menerapkan ambang kedalaman khusus (*minKeySweepDepth*) pada level waktu seperti PDH/PDL atau sesi Asia.

## Praktik mandiri · Sekarang dari atas

Simulasi XAU/USD M5 baru. High terkonfirmasi yang belum dicapai kembali berada di **2.503,00**. Harga datang dari bawah. Dua jalur berawal dari close sebelumnya 2.501,60. Sembunyikan candle kedua dan ketiga dahulu.

| M5 mulai 14.00 | Jalur K | Jalur M |
|---|---:|---:|
| High | 2.503,60 | 2.503,60 |
| Close | 2.502,80 | 2.503,20 |

Catat status tujuan lama di kedua jalur, lalu tulis mana yang sudah menunjukkan bentuk sweep atas pada 14.05. Untuk jalur lain, sebutkan bukti yang masih kamu tunggu.

<details>
<summary>Buka dua candle berikutnya</summary>

| Jam tutup | K · High / Close | M · High / Close |
|---|---|---|
| 14.10 | 2.502,95 / 2.502,10 | 2.504,10 / 2.503,90 |
| 14.15 | 2.502,40 / 2.501,70 | 2.504,90 / 2.504,60 |

Cari jalur dengan kelanjutan di atas. Ukur jarak kedua close terakhir pada 14.15 terhadap garis awal. Tulis satu kesimpulan yang masih belum boleh kamu buat tentang posisi yang harus diambil.

</details>

<details>
<summary>Periksa lima bagian jurnal</summary>

1. High pertama kedua jalur melampaui 2.503,00 sebesar 0,60. Tujuan lama terambil di keduanya.
2. K ditutup 0,20 di bawah garis pada 14.05. Bentuk sweep atas sudah terlihat.
3. M baru ditutup 0,20 di atas. Dua high dan dua close lanjutan kemudian bergerak makin tinggi. Kita bisa menunjukkan contoh run pada potongan lengkap.
4. Pada 14.15, K ditutup 1,30 di bawah garis dan M ditutup 1,60 di atasnya.
5. Kita belum membuktikan kelayakan SELL pada K atau BUY pada M. Tidak ada data lengkap tentang bias, lokasi rencana dan syarat konfirmasi.

Kalau kamu memberi kedua jalur label sweep hanya karena sama-sama lewat 0,60, tutup kolom high. Bacakan posisi close pertama terhadap garis dengan kata “atas” atau “bawah”.

</details>

## Uji paham

**1.** Harga mencapai low swing lama persis lalu ditutup di atas. Apakah sudah ada gerakan yang melewati low tersebut?

- **A.** Sudah, karena close kembali di atas.
- **B.** Belum, harga baru menyamai low.
- **C.** Sudah, karena candle ditutup.

<details>
<summary>Periksa 1</summary>

**B.** Sentuhan sudah cukup untuk memperbarui kandidat lama, tetapi belum ada harga lebih rendah.

</details>

**2.** Dalam rekaman A, candle pertama turun dari open tetapi ditutup di atas tepi setelah sempat melewatinya. Apa yang menjelaskan reaksi itu?

- **A.** Warna candle sesudahnya.
- **B.** Besarnya jumlah order yang pasti diketahui.
- **C.** Letak low dan close terhadap tepi.

<details>
<summary>Periksa 2</summary>

**C.** Arah body terhadap open tidak menjawab sendiri di mana close berada terhadap garis.

</details>

**3.** Pada 13.35 di B baru ada satu close di luar. Apa yang masih dibutuhkan untuk menunjukkan kelanjutan seperti contoh B lengkap?

- **A.** Ekstrem dan close sesudahnya yang bergerak lebih jauh.
- **B.** Nama pemilik order.
- **C.** Satu garis baru pada harga yang sama.

<details>
<summary>Periksa 3</summary>

**A.** Kelanjutan memerlukan pergerakan setelah pengambilan pertama.

</details>

**4.** M5 kembali ke dalam, kemudian M15 yang memuatnya selesai di luar. Apa catatan paling akurat?

- **A.** Salah satu timeframe pasti rusak.
- **B.** M5 awal harus dihapus.
- **C.** Reaksi M5 terjadi, tetapi tidak bertahan sampai close M15.

<details>
<summary>Periksa 4</summary>

**C.** Kedua pengamatan mempunyai waktu akhir berbeda.

</details>

**5.** Mengapa pola sapuan pada garis pilihan sendiri belum menjamin munculnya label Sweep M5 di panel?

- **A.** Panel hanya memakai warna candle.
- **B.** Panel memeriksa ekstrem yang terkait dengan rangkaian konfirmasi tertentu.
- **C.** Semua sapuan wajib terjadi pada H4.

<details>
<summary>Periksa 5</summary>

**B.** Kita perlu memeriksa acuan yang digunakan mesin sebelum menyamakan dua gambar.

</details>

Nilai lima bagian praktik dan teori masing-masing. Kalau kurang dari empat benar, ulangi rekaman dari waktu terakhir saat kamu yakin. Kesalahan tentang kelanjutan sering terlihat ketika semua candle sesudah keputusan ditutup kembali.

## Setelah garis dicoret

Simpan rekaman A asli pada 13.45. Harga terakhir 2.462,30. Tujuan 2.465,20 dan 2.460,00 yang kita lihat pada awal latihan sudah terambil. Di atas ada Asia High 2.472,00, high M5 2.474,60 dan tepi 2.480,00. Di bawah ada PDL 2.457,00.

Kalau seseorang hanya meminta “tujuan terdekat”, kamu mungkin langsung menghitung empat jarak. Di Bab 22 saya akan memberikan dua arah skenario untuk peta yang sama. Kita periksa mengapa pertanyaan tentang arah harus dijawab sebelum mengurutkan tujuan.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Pisahkan cabang A asli, B baru, dan A dengan akhir II. Cakupan harga awal dan status level sama. Pada 13.35, 13.40 dan 13.45 kunci catatan sebelum membuka langkah berikutnya. Dua candle lanjutan merupakan bukti ilustratif, tanpa membuat syarat jumlah candle baru di model.

Gunakan [poolsFor dan dealingRange](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) untuk status ERL dan rentang. Bedakan pemeriksaan swept di [confirmation](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js), keluaran [liquidityEvent](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js) dan ambang minKeySweepDepth pada [level waktu](../../../app/src/main/assets/apps/mapping/js/ict-workspace/nextgen-indicators.js). Jangan memberikan label mesin sintetis pada potongan OHLC yang hanya menguji bentuk.

Nilai ketepatan garis, waktu dan deskripsi. Terima jawaban yang menunda kesimpulan pada potongan yang belum cukup. Jangan menganggap sweep wajib atau cukup untuk entry. Rujuk [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
