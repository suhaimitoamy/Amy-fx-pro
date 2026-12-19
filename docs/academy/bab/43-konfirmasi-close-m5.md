# Bab 43 · Konfirmasi Close M5 dan Urutan Bukti

[Belajar](../ACADEMY_CURRICULUM.md) · Level 6 · Konfirmasi entry M5 · Konfirmasi close M5

## 1. Larangan Mengunci Konfirmasi Sebelum Candle Ditutup
Pada pukul **`15.34` WITA**, harga berjalan M5 `15.30–15.35` mungkin sudah berada di `2.498,20` (di atas garis `2.497,80`). Namun selama menit terakhir belum selesai, status **resmi** masih mengacu pada candle M5 terakhir yang sudah ditutup (`15.25–15.30`, *close* **`2.496,20`**).

## 2. Tiga Kemungkinan Hasil Penutupan Pukul `15.35`
Dengan riwayat kontak sah `15.10`, LH `2.497,80`, dan *close* sebelumnya `2.496,20`:

| Skenario `15.35` | *High* / *Low* / *Close* | Status Penembusan | Status *Displacement* | Keputusan |
|---|---|---|---|---|
| **Pertama** | `2.498,50` / `2.496,00` / **`2.498,20`** | Sah (`+0,40`) | **Lolos** (80% body, 12% atas) | **Konfirmasi M5 sah (`15.35`)** |
| **Kedua** | **`2.499,00`** / `2.496,00` / `2.498,20` | Sah (`+0,40`) | **Gagal** (sisa atas 26,67%) | **Tidak sah** |
| **Ketiga** | `2.498,50` / `2.496,00` / **`2.497,80`** | **Gagal** (tepat di garis) | — | **Tidak sah** |

Apabila pada Skenario Kedua muncul candle kuat di `15.40`, candle tersebut tidak dapat digabungkan dengan *break* `15.35` karena *close* sebelumnya sudah berada di atas garis pemicu (tidak lagi menyeberang dari sisi asal).

## 3. Aturan Urutan: Kontak Pertama Tidak Boleh di Candle Penembus
Apabila pada sebuah salinan peta, *dealing range* baru tersedia pukul `15.30`, maka candle `15.30–15.35` (*low* `2.496,00`, *close* `2.498,20`) menjadi candle pertama yang menyentuh POI **sekaligus** candle penembus MSS.

Karena data OHLC tidak merekam urutan detik di dalam satu candle, satu M5 **tidak boleh** dipakai sebagai bukti kontak pertama dan bukti *break* sekaligus. Kontak pertama tetap disimpan, namun konfirmasi MSS wajib ditahan. Sebaliknya, pada jalur utama, candle penembus `15.30` boleh ikut menyentuh POI karena **sudah ada candle kontak lebih awal yang sah** (`15.10`, `15.15`, dan `15.25`).

## Uji paham Bab 43

**1.** M5 pukul 10.00–10.05 berada di atas pemicu BUY saat 10.04. Apa yang sudah diketahui?

- **A.** Harga berjalan sudah di atas garis.
- **B.** Close 10.05 sudah sah.
- **C.** High pasti tidak akan berubah.

<details>
<summary>Periksa 1</summary>

**A.** Satu menit tersisa masih dapat mengubah hasil.

</details>

**2.** Close sebelumnya sama dengan pemicu BUY dan close baru lebih tinggi. Apa hasil uji penyeberangan saja?

- **A.** Gagal karena sebelumnya harus lebih rendah.
- **B.** Otomatis entry.
- **C.** Lolos bagian penyeberangan.

<details>
<summary>Periksa 2</summary>

**C.** Persamaan di sisi sebelumnya diizinkan. Sisi terbaru harus benar-benar lewat.

</details>

**3.** Candle break kembali mengenai POI dan sudah ada sentuhan sah lebih awal. Bagaimana dengan urutannya?

- **A.** Semua kontak terhapus.
- **B.** Syarat sentuhan lebih awal terpenuhi.
- **C.** Otomatis gagal karena kontak berulang.

<details>
<summary>Periksa 3</summary>

**B.** Kita masih punya bukti pada candle terdahulu selama peta berlaku.

</details>

**4.** Break lemah diikuti candle kuat yang tetap di sisi baru. Bisakah dua candle digabung?

- **A.** Tidak, uji kekuatan pada candle yang menyeberang.
- **B.** Bisa jika warnanya sama.
- **C.** Bisa selama berlangsung dalam satu M15.

<details>
<summary>Periksa 4</summary>

**A.** Close sebelumnya sudah berada di sisi baru saat candle kedua diuji.

</details>

**5.** Apa yang perlu diperiksa setelah urutan dan konfirmasi lengkap?

- **A.** Hasil candle besok.
- **B.** Warna kotak.
- **C.** Kelayakan rencana dan harga yang tersedia.

<details>
<summary>Periksa 5</summary>

**C.** Kita baru membuktikan respons M5. Ruang ke target dan harga saat mengambil keputusan masih bisa menggagalkan entry.

</details>

Sasaran teori empat dari lima, terpisah dari keputusan SELL.

## Selisih waktu membaca layar

Pertahankan akhir pertama pukul 15.35. Close 2.498,20 tercatat permanen pada replay. Angka yang bisa kamu lihat beberapa saat kemudian mungkin 2.498,25. Di Bab 44 kita akan menambahkan tiket simulasi dan melihat mengapa jarak yang hanya lima sen pun perlu diperiksa lagi.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Gunakan [confirmation](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js) dengan data M5 kontinu, minimal 16 baris termasuk candle uji dan riwayat yang memadai untuk struktur. Periksa after, crossed, impulse.valid dan confirmed pada waktu yang sama. Gunakan [Mapping](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js) untuk filter data tertutup dan pemisahan status keputusan. Cuplikan 15.34 adalah simulasi tersendiri, jangan membangunnya dari OHLC final sebagai riwayat tick. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
