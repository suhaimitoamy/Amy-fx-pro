# Bab 35 · POI Sesuai Bias dan Peran Area

[Belajar](../ACADEMY_CURRICULUM.md) · Level 5 · Point of Interest · POI sesuai bias

## 1. Jarak Terdekat Tidak Menentukan Peran Area
Pada simulasi XAU/USD pukul **`15.00` WITA** (rentang mayor M15 `2.470,00–2.490,00`, EQ `2.480,00`, harga terakhir **`2.480,30`**), terdapat dua kandidat yang sama-sama lolos uji bentuk, lokasi, dan riwayat:

| Kartu | Deskripsi Area | Harga | Jarak dari `2.480,30` |
|---|---|---|---:|
| **Atas (SELL)** | OB + FVG + OTE | `2.481,20–2.482,40` | **`0,90`** |
| **Bawah (BUY)** | OB tunggal | `2.472,00–2.474,00` | `6,30` |

Apabila hanya menilai jarak dan jumlah konfluensi, kartu atas tampak lebih unggul. Namun **sebelum menetapkan peran area**, analis wajib memeriksa **bias *timeframe* utama (H4 dan H1)**.

## 2. Membedakan *POI* dan *Reaction Zone*
Pada aplikasi Mapping Amy FX Pro, setiap kandidat valid menerima peran berdasarkan keselarasan dengan bias:
- **POI (*Point of Interest*):** area utama yang searah dengan bias aktif untuk dipantau menuju peluang konfirmasi *entry*.
- **Reaction Zone (*Zona Reaksi*):** area **berlawanan arah** dengan bias utama tempat analis mengamati kemungkinan pantulan korektif, bukan sinyal otomatis untuk melawan tren.
- **WATCH (*Pengamatan*):** peran netral ketika H4 dan H1 berkonflik sehingga belum ada sisi transaksi utama yang diprioritaskan.

## 3. Matriks Peran Area pada Empat Kondisi Bias
Dengan mempertahankan harga dan geometri kedua kotak tetap identik pada **`2.480,30`**:

| Kondisi Bias (H4 & H1) | Area Bawah BUY (`2.472–2.474`) | Area Atas SELL (`2.481,20–2.482,40`) | Fokus POI Utama |
|---|---|---|---|
| **Bullish** (H4 & H1 naik) | **POI BUY** | *Reaction Zone* SELL | **Bawah** (`6,30`) |
| **Bearish** (H4 & H1 turun) | *Reaction Zone* BUY | **POI SELL** | **Atas** (`0,90`) |
| **Netral** (H4 ≠ H1) | *WATCH* | *WATCH* | **Belum ada** |
| **Range** (keduanya netral + batas mayor sah) | **POI BUY** | **POI SELL** | **Atas** (terdekat, `0,90`) |

Pada kondisi **Range**, kedua sisi sama-sama berstatus POI dan fokus utama berpindah ke sisi yang jaraknya paling dekat. Jika harga percobaan digeser ke **`2.475,00`**, maka jarak ke kotak bawah menjadi `1,00` dan ke kotak atas `6,20`, sehingga fokus Range berpindah ke **POI BUY**.

## 4. Penanganan Daftar POI Searah yang Kosong
Pada kondisi **Bullish**, apabila kandidat BUY satu-satunya gugur (baik karena **kunjungan M15 kedua** maupun karena tepi atasnya **melewati EQ**, misalnya `2.478,00–2.480,10`), maka **daftar POI utama dibiarkan kosong**. Analis dilarang mengalihkan label POI ke area SELL yang tersisa hanya karena itulah satu-satunya kotak yang tampak di layar.

## Praktik mandiri · Empat kartu dan satu area yang dekat sekali

Pada 16.00 WITA, XAU/USD simulasi berada di 2.457,60. Batas mayor M15 2.440,00–2.470,00. H4 dan H1 bearish. Berikut seluruh area yang perlu kamu nilai.

| Kartu | Bentuk dan sisi | Harga | Riwayat |
|---|---|---|---|
| J | FVG BUY | 2.452–2.454 | Fresh |
| K | OB SELL | 2.454–2.458 | Fresh |
| L | FVG SELL | 2.459–2.461 | Kunjungan kedua |
| M | OB SELL | 2.465–2.468 | Belum kembali |

Temanmu menunjuk K karena harga sekarang ada di dalamnya. Coba hitung EQ, periksa alasan mempertahankan atau melepas setiap kartu, lalu pasang label POI dan reaksi. Ukur masing-masing jarak.

<details>
<summary>Ubah satu keadaan setelah memasang kartu</summary>

Pada salinan lain, H4 tetap bearish tetapi H1 bullish. Tidak ada perubahan harga maupun riwayat zona. Pertahankan area yang masih lolos syarat bentuk dan lokasi, lalu pilih ulang perannya.

</details>

<details>
<summary>Periksa lima keputusan</summary>

1. EQ 2.455,00. K menyeberangi EQ ke bawah sehingga gagal syarat lokasi SELL. Harga yang berada di dalamnya tidak memperbaiki batas itu.
2. L sudah mendapat kunjungan kedua. Ia keluar dari daftar meskipun lokasinya di premium.
3. M menjadi POI SELL. Jarak ke 2.465,00 adalah **7,40**.
4. J menjadi area reaksi BUY. Jarak ke 2.454,00 adalah **3,60**. Ia lebih dekat daripada M.
5. Pada salinan konflik, J dan M menjadi area pengamatan. Belum ada POI aktif. K dan L tetap tersisih.

Kalau kamu sempat memilih J karena paling dekat dari dua yang lolos, coba bandingkan hasilmu dengan salinan Range, lalu kembalikan label H4 dan H1 pada soal asli.

</details>

## Uji paham

**1.** H4 dan H1 bullish. Kandidat SELL lebih dekat dan mempunyai irisan OTE. Kandidat BUY juga tersedia. Mana yang menjadi POI searah?

- **A.** SELL karena dekat.
- **B.** SELL karena irisan OTE.
- **C.** BUY.

<details>
<summary>Periksa 1</summary>

**C.** Kedua arah mayor memprioritaskan BUY. Area SELL tetap berguna untuk membaca kemungkinan reaksi.

</details>

**2.** H4 dan H1 berlawanan. Peran apa yang diberikan pada kedua kandidat yang lolos?

- **A.** Pengamatan.
- **B.** Keduanya POI aktif.
- **C.** Keduanya otomatis dihapus.

<details>
<summary>Periksa 2</summary>

**A.** Bias Netral belum memilih satu sisi.

</details>

**3.** Dalam Range terdapat satu POI tiap sisi. Mana fokus saat ini jika jarak BUY 1,00 dan jarak SELL 6,20?

- **A.** SELL karena berada di premium.
- **B.** BUY karena lebih dekat.
- **C.** Tidak ada karena ada dua sisi.

<details>
<summary>Periksa 3</summary>

**B.** Kita membandingkan jarak dua area yang sudah terpilih pada sisinya masing-masing.

</details>

**4.** Dalam bias bearish, hanya ada area BUY yang masih berlaku. Apa hasilnya?

- **A.** Otomatis menjadi POI BUY.
- **B.** Dipindahkan ke premium.
- **C.** Tersisa area reaksi dan belum ada POI SELL.

<details>
<summary>Periksa 4</summary>

**C.** Kekosongan kandidat searah tidak mengubah bias.

</details>

**5.** Area SELL sudah dipilih menjadi POI. Apa yang telah kamu buktikan sejauh ini?

- **A.** Ada lokasi pantau sesuai konteks.
- **B.** Harga pasti kembali.
- **C.** Entry sudah siap.

<details>
<summary>Periksa 5</summary>

**A.** Kesiapan eksekusi memerlukan bukti tambahan.

</details>

Targetkan empat dari lima pada teori dan praktik secara terpisah. Bila kamu salah memberi peran, biarkan posisi dua kotak tetap, lalu ganti hanya kartu bias. Bila kamu mempertahankan kandidat yang sudah gugur, kembali ke pemeriksaan tepi dan kunjungan.

## Apa yang akan kamu lakukan saat harga turun dari kotak atas?

Kembalikan salinan bullish pukul 15.00. Candle tadi mencapai 2.481,60 di area reaksi SELL lalu ditutup pada 2.480,30. Ada penurunan dari high. POI BUY masih di 2.472,00–2.474,00.

Bila beberapa candle sesudahnya terus turun, apa yang sudah berubah di peta utama? Di Bab 36 kita ikuti penurunan itu dengan dua layar terbuka. Saya ingin kamu menjaga satu mata pada asal reaksi dan satu lagi pada struktur yang menentukan bias.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Pakai [marketBias dan selectAreas](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js) sesudah [chooseZone](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) pada tiap sisi. Pisahkan peran WATCH, REACTION dan POI dari kode keputusan panel. Pada Range ambil POI terdekat di antara hasil kedua sisi. Pada Netral jangan membuka jalur konfirmasi hanya karena ada kandidat.

Masukan awal menggunakan status dua area SELL kartu A dan satu OB BUY yang diberikan. Perubahan harga percobaan tidak membentuk rangkaian candle. Pertahankan batas, waktu dan status saat menguji peran. Nilai penyebab gugur secara terpisah. Rujuk [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
