# Bab 44 · Direct Entry dan Toleransi Jarak

[Belajar](../ACADEMY_CURRICULUM.md) · Level 6 · Konfirmasi entry M5 · Direct entry

## 1. Dua Harga pada Satu Tiket Konfirmasi
Pada ***direct entry***, harga penutupan candle konfirmasi M5 (`15.35`, *close* **`2.498,20`**) menjadi acuan awal, tetapi kelayakan masuk wajib diuji ulang pada **harga yang benar-benar tersedia saat keputusan dibuat** (contoh: **`2.498,25`**).

Data simulasi Tiket P (BUY):
- **Close acuan:** `2.498,20` | **ATR14 sebelum *break*:** `2,07883…` | **Body searah:** `2,00` (bukan dorongan besar `< 2,49460`).
- **Stop Loss (SL):** `2.494,78` | **Target terdekat (TP1):** `2.504,30` | **Biaya per troy ounce:** `0,35`.
- **RR net pada harga acuan:** **`1,5252`** (memenuhi syarat minimum `1,5`).

Jika *body* sudah tergolong **dorongan besar (`> 1,2 × ATR14`)**, jalur *direct* langsung dilewati untuk mencari *retracement*.

## 2. Menghitung Toleransi Jarak Pergeseran
Batas pergeseran harga yang diizinkan dari *close* acuan adalah **separuh nilai terkecil** antara `ATR14` dan jarak acuan ke SL:
$$	ext{Toleransi} = \frac{\min(	ext{ATR14},\ |	ext{Close Acuan} - 	ext{SL}|)}{2}$$

Pada Tiket P:
- `ATR14` ≈ `2,07883`
- Jarak ke SL = `2.498,20 − 2.494,78 = 3,42`
- Nilai terkecil = `2,07883` → toleransi = **`1,039416`** (inklusif tepat di batas).

## 3. Uji RR Net vs Uji Jarak (Tiket P dan Tiket Q)
Pergeseran kecil sebesar `0,05` pada Tiket P langsung mengubah dua sisi perhitungan sekaligus karena SL dan TP1 diam:

| Harga BUY | Risiko Net | Hasil Net ke TP1 | RR Net | Keputusan |
|---|---:|---:|---:|---|
| **`2.498,20`** | `3,77` | `5,75` | **`1,5252`** | **`ENTRY_READY`** (jarak & RR lolos) |
| **`2.498,25`** | `3,82` | `5,70` | **`1,4921`** | **Tolak *direct*** → `WAIT_RETRACEMENT` (`2.497,20`) |

Sementara itu, pada **Tiket Q** (TP1 lebih jauh `2.508,50` sehingga RR net lolos di kedua harga), penentuan diputuskan oleh presisi jarak terhadap batas sebenarnya **`1,039416`**:
- **`2.499,23`** (selisih `1,03`, RR `1,8583`): **Lolos (*ready*).**
- **`2.499,24`** (selisih `1,04`, RR `1,8524`): **Gagal jarak** → tunggu kandidat *retracement*.

## Praktik mandiri · harga SELL bergerak turun

Tiket S terpisah. Konfirmasi SELL sah, dorongan biasa, data dan pengaman lolos. Close acuan 2.530,00, ATR 1,60, SL 2.532,00, TP1 2.524,00. Biaya 0,35. RR net awal 2,4043. Zona dan rencana tetap berlaku. Tiap baris adalah cuplikan alternatif tepat sesudah konfirmasi.

| Cuplikan | Harga | RR net |
|---|---:|---:|
| S1 | 2.529,80 | 2,1373 |
| S2 | 2.529,20 | 1,5397 |
| S3 | 2.529,19 | 1,5316 |

Tulis toleransi, keputusan jalur langsung pada ketiga cuplikan dan alasan RR berkurang saat harga turun. Kita belum diberi kandidat kembali, jadi batasi jawaban pada kelayakan langsung.

<details>
<summary>Periksa lima bukti pada tiket S</summary>

1. Jarak ke SL 2,00, ATR 1,60. Toleransi 0,80.
2. S1 berjarak 0,20, masih memenuhi.
3. S2 berjarak tepat 0,80. RR net masih lolos sehingga jalur langsung masih layak.
4. S3 berjarak 0,81. Tolak jalur langsung walaupun RR net di atas 1,5.
5. Harga SELL yang lebih rendah mendekati TP1 di bawah dan menjauh dari SL di atas. Kedua perubahan mengurangi RR.

Sasaran empat dari lima. Jika kamu mengejar S3, ulangi dari S2 dengan penggaris tetap. Jika kamu mengurangi harga terkini dari acuan lalu mendapat nilai negatif pada contoh BUY, gunakan besar selisih tanpa tanda.

</details>

## Uji paham Bab 44

**1.** Dorongan valid tetapi tergolong besar. Apa yang diperiksa dalam model ini?

- **A.** Jalur langsung dengan toleransi dua kali lipat.
- **B.** Kandidat retracement yang memenuhi syarat.
- **C.** Target terjauh agar rasio membesar.

<details>
<summary>Periksa 1</summary>

**B.** Kategori besar melewati pilihan langsung dan membawa kita ke pemeriksaan harga kembali.

</details>

**2.** ATR 1,80, jarak acuan ke SL 3,00. Berapa toleransinya?

- **A.** 0,90.
- **B.** 1,50.
- **C.** 1,80.

<details>
<summary>Periksa 2</summary>

**A.** Separuh ukuran yang lebih kecil adalah 0,90.

</details>

**3.** Harga masih dekat. RR net awal 1,56 lalu menjadi 1,48. Apa keputusan langsung?

- **A.** Tetap gunakan angka awal.
- **B.** Abaikan biaya.
- **C.** Tolak pada harga terkini.

<details>
<summary>Periksa 3</summary>

**C.** Harga yang tersedia harus memenuhi ambang juga.

</details>

**4.** Jarak tepat di batas dan RR net tepat 1,5. Syarat lain lengkap. Bagaimana hasil kedua pemeriksaan?

- **A.** Keduanya lolos.
- **B.** Jarak gagal.
- **C.** RR gagal.

<details>
<summary>Periksa 4</summary>

**A.** Batas jarak maksimum dan rasio minimum sama-sama inklusif.

</details>

**5.** Apa bukti yang masih diperlukan untuk mencatat transaksi riil meski ENTRY_READY tampil?

- **A.** Foto warna candle.
- **B.** Konfirmasi eksekusi dari broker.
- **C.** Prediksi target berikutnya.

<details>
<summary>Periksa 5</summary>

**B.** Kelayakan simulasi tidak memberi harga pengisian transaksi riil.

</details>

Sasaran teori empat dari lima. Simpan terpisah dari tiket SELL.

## Angka yang tersisa di layar

Bawa tiket P ketika harga 2.498,25. Tadi saya mengatakan kita bisa menunggu di 2.497,20. Coba ambil open dan close candle penembus, lalu cari titik di tengahnya. Di Bab 45 kita akan melihat kapan angka itu bisa berubah dan kapan sebuah FVG M5 masih terlalu dini untuk digunakan.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Periksa [planEntry dan netRR](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js) lalu [checkEntry](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js). Tiket adalah input uji terpisah dengan daftar target terkendali. Jangan menyimpulkan daftar pools dari potongan enam M5. Berikan angka presisi sebelum pembulatan untuk kasus dekat batas. Gunakan setiap cuplikan dari keadaan awal tersendiri sebelum ada M5 tambahan. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
