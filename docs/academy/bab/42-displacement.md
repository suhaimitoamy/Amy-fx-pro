# Bab 42 · Mengukur Displacement pada M5

[Belajar](../ACADEMY_CURRICULUM.md) · Level 6 · Konfirmasi entry M5 · Displacement

## 1. Mengapa *Close* di Atas Garis Belum Cukup
Dua candle M5 XAU/USD **`15.30–15.35`** yang sama-sama dibuka di `2.496,20` dan ditutup di `2.498,20` (`+0,40` di atas garis `2.497,80`) dapat memiliki kualitas dorongan yang berbeda ketika sumbunya diperlihatkan:

| Parameter | Candle A | Candle B |
|---|---:|---:|
| *High* | `2.498,50` | `2.499,00` |
| *Close* | `2.498,20` | `2.498,20` |
| *Open* | `2.496,20` | `2.496,20` |
| *Low* | `2.496,00` | `2.496,00` |
| Rentang Total (*High − Low*) | **`2,50`** | **`3,00`** |

## 2. Tiga Syarat Kuantitatif *Displacement* di Amy FX Pro
Agar suatu candle penembus M5 lolos sebagai ***displacement***, ketiga rasio berikut wajib terpenuhi **sekaligus** (nilai satu syarat yang sangat tinggi tidak dapat menebus kegagalan syarat lain):

1. **Ukuran *body* searah ≥ `0,7 × ATR14` sebelumnya:**
   - Menggunakan **ATR14 Wilder** dari candle yang sudah selesai *sebelum* candle uji (pada contoh ini ≈ **`2,07883`**).
   - Ambang minimum: `0,7 × 2,07883 ≈ 1,45518`.
   - Baik A maupun B memiliki *body* `2,00` → **keduanya lolos**.
2. **Proporsi *body* terhadap rentang total ≥ `60%`:**
   - **A:** `2,00 / 2,50 = 80,00%` (**lolos**).
   - **B:** `2,00 / 3,00 ≈ 66,67%` (**lolos**).
3. **Sisa sumbu di ujung arah ≤ `25%` dari rentang total** (`High − Close` untuk BUY, `Close − Low` untuk SELL):
   - **A:** `0,30 / 2,50 = 12,00%` (**lolos**).
   - **B:** `0,80 / 3,00 ≈ 26,67%` (**gagal** — melewati batas `0,75` sebesar `0,05`).

Dengan demikian, hanya **Candle A** yang sah sebagai *displacement*.

## 3. Uji Sumbu Bawah Panjang dan Klasifikasi Dorongan Besar
Apabila pada Candle A *low* diturunkan menjadi `2.495,10` (rentang menjadi `3,40`), *body* `2,00` tetap lolos syarat ATR dan sisa atas tetap `8,82%`, tetapi **proporsi *body* turun menjadi `58,82%` (< `60%`)** sehingga candle tersebut **gagal**.

Selain ketiga syarat di atas, candle yang lolos dengan *body* **`> 1,2 × ATR14`** (pada contoh ini `> 2,49460`) diklasifikasikan sebagai **dorongan besar (*oversized displacement*)**. Klasifikasi ini dipakai pada Bab 44–45 untuk menentukan apakah *entry* langsung diizinkan atau harus menunggu *retracement*.

## Praktik penggaris terbalik

Simulasi SELL terpisah. ATR sebelum candle 2,00. Kedua M5 alternatif membuka di 2.531,40, high 2.531,60 dan close 2.530,00. Low pada S adalah 2.529,60 dan pada T 2.529,40.

 Tanpa melihat pembahasan, letakkan penggaris pertama pada body, kedua sepanjang rentang, ketiga pada **sisi yang dituju SELL**. Tulis ambang ATR dan body, dua proporsi body, dua persentase sisa, keputusan atas S dan T, serta kategori ukuran yang lolos.

<details>
<summary>Cocokkan lima pengukuran</summary>

1. Body turun 1,40. Batas 0,7 × 2,00 juga 1,40. Sama persis tetap lolos.
2. Rentang S 2,00 dan T 2,20. Proporsi body 70% dan sekitar 63,64%.
3. Ukur dari low ke close. S menyisakan 0,40 atau 20%. T menyisakan 0,60 atau sekitar 27,27%.
4. S lolos. T gagal pada lokasi close.
5. S belum tergolong besar karena 1,40 tidak melebihi 2,40.

Satu poin per baris, target empat dari lima. Bila kamu mengukur dari high ke close, lingkari kata SELL dan tandai dulu ujung harga yang lebih rendah. Ulangi dengan low 2.529,50.

</details>

<details>
<summary>Periksa pengulangan SELL</summary>

Rentang menjadi 2,10. Body sekitar 66,67%. Sisa bawah 0,50 dari 2,10 atau sekitar 23,81%. Ketiga ukuran lolos. Kita hanya menilai kekuatan. Garis struktur dan waktu sentuhan belum diberikan pada latihan ini.

</details>

## Uji paham Bab 42

**1.** Candle uji dibuka 09.20. ATR mana yang dipakai?

- **A.** Yang memasukkan close 09.25.
- **B.** ATR dari riwayat yang selesai sampai 09.20.
- **C.** ATR H1 pada hari berikutnya.

<details>
<summary>Periksa 1</summary>

**B.** Gunakan ukuran M5 sebelum candle uji.

</details>

**2.** Body searah memenuhi batas ATR, proporsi 60%, sisa ujung arah 25%. Apa hasilnya?

- **A.** Gagal proporsi.
- **B.** Gagal lokasi close.
- **C.** Lolos ketiga ukuran.

<details>
<summary>Periksa 2</summary>

**C.** Kedua batas persentase memasukkan nilai yang sama persis.

</details>

**3.** Pada SELL, jarak mana yang dibatasi seperempat rentang?

- **A.** Close dikurangi low.
- **B.** High dikurangi close.
- **C.** Open dikurangi low.

<details>
<summary>Periksa 3</summary>

**A.** Penutupan diharapkan dekat ujung bawah.

</details>

**4.** Body yang sudah lolos tepat 1,2 ATR. Bagaimana kategorinya?

- **A.** Gagal.
- **B.** Lolos dan belum tergolong besar.
- **C.** Sudah tergolong besar.

<details>
<summary>Periksa 4</summary>

**B.** Kategori besar menggunakan syarat lebih dari batas.

</details>

**5.** Body panjang dan close dekat high, tetapi candle turun. Apa pemeriksaan pertama untuk BUY?

- **A.** Gunakan nilai mutlak body.
- **B.** Tukar open dan close.
- **C.** Periksa arah perubahan dari open ke close.

<details>
<summary>Periksa 5</summary>

**C.** Dorongan BUY memerlukan perubahan positif. Panjang tanpa arah tidak cukup.

</details>

Target teori empat dari lima. Catat terpisah dari kemampuan memakai penggaris.

## Kapan angka ini boleh dikunci?

Pilih A dan kembalikan chart lengkapnya. Bayangkan semua angka yang membuat A lolos tadi muncul saat jam baru 15.34. Masih ada satu menit. Kalau pada menit terakhir high berubah menjadi high B, apa akibatnya? Bab 43 akan memutar menit itu dan menyatukan urutan yang sudah kita kumpulkan.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Uji [displacement dan confirmation](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js) dengan [computeAtrSeries](../../../app/src/main/assets/apps/mapping/js/ict-workspace/adaptive-playbook-engine.js). Tolak rentang nol dan ATR tidak positif. Pisahkan ATR untuk kedekatan harga dari ATR sebelum break. Sediakan angka mentah saat nilai membulat ke ambang. Bandingkan A, B dan perubahan low secara terpisah dengan skala terkunci. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
