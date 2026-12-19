# Bab 46 · Status Invalidated, Missed, dan No Setup

[Belajar](../ACADEMY_CURRICULUM.md) · Level 6 · Konfirmasi entry M5 · Invalidated, missed dan no setup

## 1. Dua Pilihan Disiplin Saat Tiket Masih Menunggu
Pada Tiket P pukul **`15.40` WITA** (harga `2.498,30`, acuan tunggu BUY **`2.497,40`**, tepi jauh POI **`2.495,00`**, SL rencana `2.494,78`, TP1 **`2.504,30`**), pengelolaan tiket yang belum terisi hanya memiliki dua opsi: **pertahankan tiket** atau **akhiri tiket**.

## 2. Tiga Akhir Berbeda dari Salinan Data yang Sama

| Jalur | Peristiwa M5 (`15.40–15.45`) | Status Akhir | Alasan Teknis |
|---|---|---|---|
| **Akhir 1** | *High* `2.501,00`, *low* `2.497,50` (kurang `0,10`), *close* `2.498,00` | **`WAIT_RETRACEMENT`** | Belum tersentuh, belum batal, target belum tercapai |
| **Akhir 2** | *High* **`2.504,30`** (TP1), *low* `2.498,00` | **`MISSED`** | Tujuan pertama tercapai tanpa menyentuh `2.497,40`; tiket diakhiri |
| **Akhir 3** | H4 & H1 berbalik menjadi **SELL** (atau *range* pecah) | **`INVALIDATED`** | Dasar struktur/lokasi gugur meski harga belum menyentuh SL |

Pada Akhir 2 (`MISSED`), apabila pukul `15.50` harga turun kembali ke `2.497,40`, acuan lama **tidak boleh dihidupkan kembali** karena likuiditas tujuannya sudah terambil. Pada Akhir 3 (`INVALIDATED`), status tersebut berlaku untuk rencana yang belum terisi; tidak ada kerugian SL yang dicatat dan tidak berarti izin otomatis membuka posisi SELL.

Selain itu, jika harga menyentuh tepi jauh POI (**`2.495,00`**), tiket yang bergantung pada zona tersebut gugur meskipun masih tersisa `0,22` menuju SL `2.494,78`.

## 3. Membedakan `NO_SETUP`, `CONFIRMED` Tanpa Tiket, dan Penghalang Sistem
- **`NO_SETUP`:** seluruh pengaman lolos, tetapi memang tidak ada susunan POI searah yang valid sejak awal (misalnya semua kandidat BUY sudah terisi penuh).
- **`CONFIRMED` tanpa rencana siap:** konfirmasi M5 sah, tetapi tidak ada target valid atau tidak ada harga kandidat yang lolos RR minimum.
- **Penghalang sistem/risiko:** apabila data terputus, berita berdampak tinggi belum diverifikasi, atau batas rugi harian aktif, catat **nama penghalang spesifiknya**—bukan `NO_SETUP`.

## Ujian Level 6 · jalankan satu rekaman SELL

Siapkan catatan dengan empat kolom kecil untuk waktu, bukti baru, keputusan dan alasan. Jangan mengubah jawaban sebelumnya ketika membuka langkah berikutnya. Rekaman ini terpisah dari tiket P.

**Awal pukul 19.15.** Bias SELL. Range diketahui 19.00. POI SELL 2.560,00–2.561,50 tersedia mulai 19.15. M5 pukul 19.10–19.15 memiliki high 2.560,10 dan low 2.557,80. Area tetap layak. Semua pengaman lolos, data lengkap dan tidak ada rencana terdahulu. Bolehkah wick ini menjadi sentuhan pertama untuk peta tersebut?

<details>
<summary>Jeda pukul 19.30</summary>

| Buka | High | Low | Close |
|---|---:|---:|---:|
| 19.15 | 2.559,10 | 2.557,80 | 2.558,80 |
| 19.20 | 2.560,60 | 2.558,60 | 2.559,70 |
| 19.25 | 2.559,90 | 2.558,20 | 2.559,10 |

Tentukan jam buka M5 pertama yang bisa dipakai sebagai kontak dan jam buktinya tersedia. Beri tanda pada high yang sudah diapit dua tetangga.

</details>
<details>
<summary>Jeda pukul 19.40</summary>

Low minor terkonfirmasi sebelum rangkaian kenaikan ini 2.557,40. Tidak ada low minor lain di antara pembanding itu dan low berlabel 19.25. Gunakan informasi tersebut bersama dua M5 berikut.

| Buka | High | Low | Close |
|---|---:|---:|---:|
| 19.30 | 2.560,40 | 2.558,80 | 2.560,10 |
| 19.35 | 2.561,00 | 2.559,50 | 2.560,40 |

Pilih garis antara 2.557,40, 2.558,20 dan 2.559,50. Tunjukkan HH dan putuskan apakah ada sapuan terhadap high 19.20. Apakah sekarang sudah terjadi break SELL?

</details>

<details>
<summary>Jeda pukul 19.44 dan 19.45</summary>

ATR sebelum candle uji 2,00 setelah pembulatan. Pukul 19.44 harga 2.557,80. Tulis keputusan sebelum membaca kalimat berikutnya.

Pada 19.45 M5 selesai. Open 2.560,40, high 2.560,60, low 2.557,60, close 2.557,80. Uji penyeberangan, tiga syarat displacement dan kategori besarnya. Pilih metode yang harus diperiksa.

</details>

<details>
<summary>Buka tiket yang tersedia pada 19.45</summary>

Harga sekarang 2.557,80, SL 2.561,60, biaya 0,35, TP1 2.554,00. Belum ada M5 kanan yang selesai. Simulator menunjukkan RR net 1,6667 pada tengah body dan 1,0267 pada retest. Tulis harga yang dipilih serta keputusan.

</details>

<details>
<summary>Jeda pukul 19.50</summary>

M5 membuka di 2.557,80, high 2.558,10, low 2.553,90, close 2.554,30. Bias dan zona tetap berlaku. Putuskan nasib tiket sebelum mencari celah baru. Apa yang masuk ke daftar transaksi?

</details>

<details>
<summary>Buka pemeriksaan sepuluh bukti setelah semua keputusan tersimpan</summary>

1. Mulai 19.15. Candle 19.10 dibuka terlalu awal.
2. Candle 19.20 mengenai POI, bukti tersedia 19.25.
3. High 2.560,60 menjadi swing setelah 19.25–19.30 selesai.
4. Tarik HL 2.558,20, lebih tinggi dari 2.557,40 dan diapit low yang lebih tinggi. Low terakhir belum punya tetangga kanan.
5. High 2.561,00 melampaui 2.560,60. Close 2.560,40 kembali di bawahnya sehingga ada sapuan. Belum ada close di bawah HL pada 19.40.
6. Tunggu pada 19.44. Pada 19.45 close berpindah dari 2.560,40 ke 2.557,80, di bawah HL. Kontak lebih awal sudah ada.
7. Body turun 2,60 melampaui 1,40. Rentang 3,00. Proporsi sekitar 86,67%, sisa bawah sekitar 6,67%. Konfirmasi sah.
8. Body melebihi 2,40. Uji retracement, lewati direct. FVG kanan belum tersedia.
9. Tengah body 2.559,10 memberi RR net yang cukup. Tunggu di situ.
10. High 2.558,10 belum mencapai acuan SELL. Low 2.553,90 sudah melewati TP1. MISSED. Akhiri tiket dan catat **nol transaksi**.

Sasaran delapan dari sepuluh. Konfirmasi sebelum tutup, entry sebelum kontak yang diwajibkan atau mengejar tiket sesudah TP1 perlu dikoreksi walaupun skor cukup. Untuk kesalahan waktu ulangi Bab 39 dan 43, untuk garis dan kekuatan kembali ke Bab 40–42. Untuk harga yang dipilih ulangi Bab 44–45.

</details>

## Uji paham Bab 46

**1.** Tiket masih layak, harga belum kembali, TP1 belum tersentuh. Apa status jalur kembali?

- **A.** WAIT_RETRACEMENT.
- **B.** MISSED.
- **C.** INVALIDATED.

<details>
<summary>Periksa 1</summary>

**A.** Belum ada bukti yang mengakhiri tiket.

</details>

**2.** Range pecah saat rencana masih menunggu. Apa nasib rencana lama?

- **A.** Ganti target.
- **B.** INVALIDATED.
- **C.** Buka posisi lawan.

<details>
<summary>Periksa 2</summary>

**B.** Lokasi harus dinilai ulang dengan dasar yang masih berlaku.

</details>

**3.** Tidak ada POI sesuai atau tiket lama. Pemeriksaan umum lolos dan tren jelas. Apa status yang sesuai?

- **A.** MISSED.
- **B.** ENTRY_READY.
- **C.** NO_SETUP.

<details>
<summary>Periksa 3</summary>

**C.** Belum ada susunan yang bisa digunakan pada sisi tersebut.

</details>

**4.** TP1 tercapai sebelum entry. Harga kembali lima menit kemudian. Apa keputusan untuk tiket lama?

- **A.** Tetap akhiri tiket yang terlewat.
- **B.** Aktifkan kembali secara otomatis.
- **C.** Catat profit TP1.

<details>
<summary>Periksa 4</summary>

**A.** Tujuan pertamanya telah dicapai tanpa posisi.

</details>

**5.** Konfirmasi sah tetapi tidak ada target yang bisa dipakai. Apa yang dapat muncul?

- **A.** Entry tanpa target.
- **B.** CONFIRMED tanpa entry siap.
- **C.** Posisi sudah berjalan.

<details>
<summary>Periksa 5</summary>

**B.** Mesin memisahkan hasil konfirmasi dan ketersediaan rencana.

</details>

Catat sasaran teori empat dari lima terpisah dari sepuluh bukti ujian. Pada catatan terakhir, coba jelaskan kepada saya bagaimana kamu bisa menyelesaikan seluruh proses dengan benar dan tidak punya satu transaksi pun untuk dinilai hasilnya.

## Bawa dua angka ke Level 7

Ambil lagi salinan tiket P pada waktu konfirmasi. Low asalnya 2.495,40 dan SL yang selama ini saya berikan 2.494,78. Saya akan menghapus angka SL itu di Bab 47. Sebelum menghitung selisihnya, tunjukkan dulu mengapa kita memakai low tersebut dan apa yang terjadi kalau ada low lain yang lebih rendah sejak kontak pertama.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Periksa [checkEntry dan prioritas status](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js), [pendingStep](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js) dan [simulasi limit](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-audit.js). Ujian memakai pivot pembanding yang disediakan di luar jendela. Pertahankan kontinuitas M5 dan kunci hasil per jeda. Jangan mengasumsikan urutan tick saat dua batas tersentuh. Cabang penilaian TP1 sengaja tidak menyentuh acuan. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
