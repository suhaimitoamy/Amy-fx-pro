# Bab 60 · Sentuhan POI dan reaksi awal harga
<!-- sentuhan-poi@1 -->
> Catat kapan area benar-benar tersedia dan ketika candle eksekusi pertama bersinggungan; pisahkan harga berjalan, kontak dan trigger.

## POI di layar belum berarti waktunya entry

Setelah top-down, ada POI BUY M15 2495–2496. Harga kini 2502. Kamu tahu area yang akan diamati dan arah respons yang dicari, tetapi belum ada kedatangan harga.

Jarak ke area, bila harga berada di atas, adalah harga saat ini minus tepi atas. Pada 2502, jaraknya 6; bukan 6,50 terhadap titik tengah. Bila harga berada di dalam area, jaraknya nol. Bila harga berada di bawah, jarak dihitung sampai tepi bawah.

Beberapa tampilan Mapping membedakan status jauh, mendekat, berada di zona, dan menunggu konfirmasi. Dalam model yang membandingkan jarak dengan ATR M5, jarak 6 lebih besar dari ATR 2; jarak 2 sudah mendekati ambang. Label tampilan dapat berubah antar versi aplikasi. Pelajaran intinya adalah kedekatan harga berbeda dari bukti kontak.

## Mulai memeriksa hanya sesudah kotak tersedia

Misalkan range M15 baru diketahui 14.45 dan POI gabungan baru lengkap 15.00. Waktu paling awal pemeriksaan kontak pada M5 adalah 15.00. Candle 14.55–15.00 yang sempat masuk kotak belum boleh dipakai untuk mengesahkan reaksi pada area gabungan yang baru diketahui pukul 15.00.

Tiga candle M5 ilustratif:

| Mulai | High | Low | Close |
|---|---:|---:|---:|
| 15.00 | 2502,20 | 2498,20 | 2498,80 |
| 15.05 | 2499,60 | 2498,40 | 2499,30 |
| 15.10 | 2499,80 | 2496,00 | 2496,80 |

Harga tepat menyentuh tepi atas 2496 pada candle ketiga, lalu close kembali di atas area. Pada 15.13 ketika candle masih berjalan, informasi tick dapat menunjukkan harga berada di zona; pada 15.15 candle telah selesai dan bukti high/low bisa dicatat secara konsisten. Di sini kontak pertama adalah candle berlabel 15.10, **diketahui resmi pada 15.15** di dalam model candle-closed. Close di 2496,80 tidak menghapus bukti kontak dari low 2496.

Jika ada FVG sumber 2495–2497 tetapi irisan prioritas hanya 2495–2496, maka harga 2496,10 belum menyentuh irisan walaupun FVG sumber sudah dimasuki. Gunakan batas area yang benar.

## Uji dua syarat sekaligus

Untuk suatu area harga [bawah, atas], candle memiliki low L dan high H. Terjadi irisan termasuk sentuhan batas jika:

**L ≤ atas dan H ≥ bawah.**

| Area 100–104 | High | Low | Kontak? |
|---|---:|---:|---|
| A | 107 | 104 | Ya, sentuh tepi atas |
| B | 99 | 96 | Tidak, sepenuhnya di bawah |
| C | 108 | 105 | Tidak, sepenuhnya di atas |
| D | 103 | 98 | Ya, rentang overlap |

Banyak kesalahan terjadi ketika hanya memeriksa low ≤ atas. Candle B memenuhi itu, tetapi entire candle berada di bawah area. Untuk candle D, OHLC menunjukkan range bersinggungan; jika terjadi gap melewati area, OHLC tidak selalu menunjukkan kuotasi/fill di semua harga antara bar terpisah. Itulah sebabnya kontak chart berbeda dengan fill order.

## Dua skala, dua penghitung

Jika dua M5 bersinggungan dengan POI di dalam satu rangkaian candle M15 yang sama, keduanya adalah observasi reaksi kecil. Jangan otomatis menghitungnya sebagai dua kunjungan M15. Riwayat kelayakan zona memakai definisi kunjungan M15; penentuan pemicu dapat memakai M5. Simpan waktu kontak pertama terkonfirmasi, lalu pantau bukti struktur berikutnya.

Kontak ≠ rejection yang cukup. Rejection ≠ MSS. MSS ≠ tiket yang pasti layak, sebab setelah itu masih ada displacement, risiko, jarak, kondisi data dan syarat lain sesuai model.

## Praktik · Tandai titik awal

Range dikenal 11.00, POI BUY [200,204] dikenal 11.10. M5:
- 11.05: high 207, low 203, close 205.
- 11.10: high 208, low 204,3, close 206.
- 11.15: high 207, low 204, close 205.

1. Waktu mulai pemeriksaan yang sah? | 11.00 | 11.10 | 11.05
2. Candle 11.05 bisa disebut kontak sah setelah POI lahir? | Ya | Tidak | Ya karena low di dalam
3. Candle pertama dengan kontak sah? | 11.15 | 11.05 | 11.10
4. Kapan candle kontak pertama terkonfirmasi? | 11.15 | 11.25 | 11.20
5. Close kembali di atas area. Apakah ini menghapus kontak yang teramati? | Ya jika body naik | Ya | Tidak

<details>
<summary>Pembahasan waktu dan batas</summary>

1. B · Pilih waktu kedua informasi tersedia.
2. B · Candle dimulai sebelum area dapat diketahui.
3. A · Low 204 menyentuh tepi atas.
4. C · M5 mulai 11.15 selesai 11.20.
5. C · Low tetap menunjukkan sentuhan.

</details>

## Uji paham

1. Area 98–100, candle H=97 L=95. Apakah kontak? | Tidak | Ya | Ya karena low <100
2. Area 98–100, candle H=102 L=100. Apakah kontak? | Ya, sentuh batas | Ya dan pasti MSS | Tidak
3. POI lengkap pukul 10.15. Candle kontak mulai 10.15 akhir 10.20. Waktu bukti? | 10.10 | 10.15 | 10.20
4. Apakah dua candle M5 yang ada dalam satu rangkaian M15 otomatis dua kunjungan M15? | Ya | Tidak | Ya bila close terpisah
5. Zona baru saja tersentuh. Apakah ini otomatis entry? | Ya jika harga discount | Ya | Belum

<details>
<summary>Pembahasan</summary>

1. A/3 · High tidak mencapai batas bawah.
2. A/3 · Kedua pertidaksamaan memenuhi, termasuk kesamaan.
3. C/2 · Candle lima menit baru selesai 10.20.
4. B/4 · Pengelompokan sesuai timeframe kunjungan yang dipilih.
5. C/4 · Kontak adalah satu tahap.

</details>

