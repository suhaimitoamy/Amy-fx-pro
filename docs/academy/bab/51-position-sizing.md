# Bab 51 · Position Sizing pada XAU/USD

[Belajar](../ACADEMY_CURRICULUM.md) · Level 7 · Risiko dan pengelolaan posisi · Position sizing

## 1. Ukuran Posisi Selalu Berasal dari Stop Loss

Rumus dasar penentuan ukuran posisi tidak memuat *leverage* maupun *margin*:

**Ukuran posisi (satuan unit) = Anggaran risiko (USD) ÷ Risiko bersih per unit (USD)**

Margin dan *leverage* hanya menentukan jumlah jaminan yang dibutuhkan agar order dapat dibuka, bukan seberapa aman suatu posisi. Pendekatan yang benar adalah **berpikir risiko lebih dahulu (*risk-first mindset*)**: tentukan skenario terburuk dalam persentase risiko tetap (1R) sebelum menekan tombol eksekusi.

Pada instrumen XAU/USD, satuan hasil pembagian awal adalah **troy ounce**, bukan lot. Nilai tersebut wajib dibagi kembali dengan ukuran kontrak per lot serta disesuaikan terhadap batas minimum dan langkah (*step*) volume simbol.

## 2. Akibat Pembulatan Satu Langkah ke Atas vs ke Bawah

Anggaran risiko `25,00 USD` dibagi risiko bersih `2,35 USD` per troy ounce menghasilkan kapasitas mentah `10,6383` troy ounce. Pada kontrak `100` troy ounce per lot dengan langkah `0,01` lot:

- **`0,10` lot** (10 troy ounce) berisiko **`23,50 USD`** (di bawah anggaran).
- **`0,11` lot** (11 troy ounce) berisiko **`25,85 USD`** (melampaui anggaran).

Karena batas risiko tidak boleh dilewati, pembulatan selalu dilakukan **ke bawah** ke langkah sah terdekat lalu dihitung ulang.

## 3. Memeriksa Selisih `0,10` Lot dan `0,11` Lot

> XAU/USD, akun latihan USD. Lanjutan tiket pertama [Bab 50](50-rr-setelah-biaya.md). Seluruh angka anggaran dan kontrak merupakan masukan simulasi, bukan anjuran risiko untuk akun pribadi.

Dua angka yang terlihat berdekatan (`0,10` dan `0,11`) mewakili perubahan satu langkah terkecil pada tiket latihan. Perbedaan risiko antara keduanya adalah `1` troy ounce × `2,35 USD` = **`2,35 USD`**.

## 4. Menelusuri Satuan dari USD ke Troy Ounce

Tiket BUY `2.400,00`, SL `2.398,00`, dan biaya `0,35` menghasilkan risiko **`2,35 USD per troy ounce`**. Dengan anggaran `25,00 USD`, pembagian `25,00 ÷ 2,35` menghasilkan **`10,6383`**.

<details>
<summary>Ikuti perubahan satuannya</summary>

Angka `10,6383` masih bersatuan **troy ounce**. Memasukkan `10,63` langsung ke kolom lot akan melipatgandakan ukuran posisi sebesar ukuran kontrak. Spesifikasi kontrak simbol wajib dibaca lebih dahulu (lihat kembali [Bab 03](03-lot-leverage-margin-balance-dan-equity.md)).

</details>

| Spesifikasi latihan | Nilai |
|---|---:|
| Ukuran kontrak satu lot | 100 troy ounce |
| Volume minimum | 0,01 lot |
| Langkah perubahan | 0,01 lot |
| Volume maksimum per transaksi | 2,00 lot |
| Mata uang akun | USD |

Spesifikasi ini berlaku khusus untuk kartu latihan ini. Pada simbol atau broker lain, ukuran kontrak dan aturan volume wajib diperiksa kembali dan tidak boleh ditebak dari nama XAU/USD saja.

## 5. Verifikasi Hitung dari Dua Arah

1. **Arah emas → lot:** `10,6383 ÷ 100 ≈ 0,106383 lot`.
2. **Arah lot → risiko:** satu lot berisiko `100 × 2,35 = 235,00 USD`, sehingga `25,00 ÷ 235,00 ≈ 0,106383 lot`.

| Volume | Troy ounce | Risiko USD | Status terhadap anggaran 25,00 |
|---|---:|---:|---|
| 0,09 | 9 | 21,15 | Memenuhi |
| **0,10** | **10** | **23,50** | **Terbesar yang memenuhi (sisa 1,50)** |
| 0,11 | 11 | 25,85 | Melampaui (+0,85) |

Tidak ada keharusan menghabiskan seluruh anggaran `25,00 USD`. Sisa `1,50 USD` menunjukkan margin keamanan hasil pembulatan ke bawah. Apabila kelak sebuah posisi dipecah menjadi beberapa entry (*scaling in*, misalnya `0,3 + 0,3 + 0,4`), total gabungan seluruh bagian tersebut tetap harus sama dengan **satu ukuran posisi 1R ini**—bukan menambah risiko baru (*averaging down*).

## 6. Jangan Memindahkan SL demi Menyelamatkan Ukuran Lot

Pada salinan terpisah dengan SL struktural lebih jauh di **`2.397,00`**, risiko per troy ounce naik menjadi `3,00 + 0,35 = 3,35`. Untuk `0,10` lot (10 troy ounce), risikonya membengkak menjadi **`33,50 USD`**.

<details>
<summary>Hitung ulang lot dan rasio secara terpisah</summary>

`25,00 ÷ 335,00 ≈ 0,07463 lot`. Volume sah terbesar menjadi **`0,07` lot** (`23,45 USD`), karena `0,08` lot mencapai `26,80 USD`.

Meskipun `0,07` lot lolos uji anggaran uang, periksa kembali **RR net** terhadap TP1 `2.404,00`: potensi bersih `3,65 ÷ 3,35 ≈` **`1,09`**. Tiket gagal pada uji rasio. Memperkecil lot hanya mengecilkan nilai uang di kedua sisi secara sebanding dan tidak mengubah rasio harga per unit.

</details>

Dua pemeriksaan harus selalu dipisahkan: (1) uji kelayakan rasio harga pada grafik, dan (2) uji batas anggaran risiko dalam uang. Lolos di salah satu sisi tidak menutupi kegagalan di sisi lain.

## 7. Ketika Langkah Minimum Sudah Melampaui Anggaran

Apabila anggaran risiko simulasi diturunkan menjadi **`2,00 USD`**, bahkan langkah terkecil `0,01` lot sudah menanggung risiko model `2,35 USD`. Keputusan yang benar adalah mencatat **tidak ada volume positif yang memenuhi** dan tidak membuka posisi. Menaikkan anggaran diam-diam atau memindahkan titik invalidasi struktur demi memaksa transaksi adalah pelanggaran aturan risiko.

Selain itu, model tetap merupakan estimasi dengan asumsi harga dan biaya tertentu. Risiko *gap*, *slippage* aktual, kecukupan margin, serta kesesuaian mata uang akun tetap harus diperiksa tersendiri.

## Praktik · Nama Simbol Mirip, Kontrak Berubah

Pada kartu latihan lain, satu lot hanya mewakili **`50` troy ounce** dengan minimum `0,02` lot, langkah `0,02` lot, dan maksimum `1,00` lot. Risiko bersih per troy ounce tetap `2,35 USD` dan anggaran tetap `25,00 USD`. Hitung risiko satu lot, volume mentah, volume sah terbesar, risiko volume pilihan, dan bukti satu langkah di atasnya.

<details>
<summary>Periksa hasil pada kontrak 50 troy ounce</summary>

1. Risiko satu lot: `50 × 2,35 =` **`117,50 USD`**.
2. Volume mentah: `25,00 ÷ 117,50 ≈` **`0,212766 lot`**.
3. Karena langkahnya `0,02`, angka `0,21` tidak tersedia; volume turun ke **`0,20 lot`**.
4. Volume `0,20` lot mewakili `10` troy ounce dengan risiko **`23,50 USD`**.
5. Langkah berikutnya `0,22` lot mewakili `11` troy ounce dengan risiko **`25,85 USD`** (melampaui anggaran).

Target minimal empat dari lima poin. Perhatikan bahwa pada kedua jenis kontrak, angka lotnya berbeda (`0,10` vs `0,20`), tetapi eksposur emas aktual dan risiko uangnya sama persis (`10` troy ounce dan `23,50 USD`).

</details>

## Uji paham Bab 51

**1.** Anggaran USD dibagi risiko USD per troy ounce menghasilkan satuan apa?

- **A.** Jumlah troy ounce.
- **B.** Lot tanpa perlu spesifikasi kontrak.
- **C.** Persentase margin.

<details>
<summary>Periksa 1</summary>

**A.** Hasil tersebut masih harus dibagi dengan ukuran kontrak per lot.

</details>

**2.** Jika volume mentah `0,10638` lot dengan langkah `0,01`, berapakah volume terbesar yang memenuhi anggaran?

- **A.** `0,11`.
- **B.** `0,10`.
- **C.** `0,10638`.

<details>
<summary>Periksa 2</summary>

**B.** Pembulatan wajib dilakukan ke bawah menuju langkah sah terdekat.

</details>

**3.** Apabila ukuran minimum lot sudah melampaui anggaran risiko, keputusan yang benar adalah...

- **A.** Tetap mengambil minimum karena hanya itu yang tersedia.
- **B.** Menghilangkan komponen biaya agar muat.
- **C.** Menyatakan tidak ada volume positif yang memenuhi.

<details>
<summary>Periksa 3</summary>

**C.** Batas anggaran risiko tetap berlaku pada langkah terkecil.

</details>

**4.** Dengan biaya per unit tetap, apakah memperkecil ukuran lot dapat memperbaiki RR net yang gagal?

- **A.** Tidak, kedua sisi berubah sebanding.
- **B.** Bisa, karena jarak TP bertambah.
- **C.** Bisa, karena SL otomatis mendekat.

<details>
<summary>Periksa 4</summary>

**A.** Perubahan volume tidak memindahkan letak garis harga pada grafik.

</details>

**5.** Mengapa spesifikasi ukuran kontrak harus selalu dibaca ulang pada simbol baru?

- **A.** Untuk menentukan arah tren pasar.
- **B.** Untuk mengetahui jumlah unit yang diwakili satu lot.
- **C.** Untuk memilih target terjauh.

<details>
<summary>Periksa 5</summary>

**B.** Nama lot saja belum menyatakan eksposur unit maupun nilai uang per pergerakan harga.

</details>

Catat nilai teori terpisah dari latihan hitung kontrak dengan sasaran minimal empat dari lima.

## Menyiapkan Pembagian Volume Sebelum Masuk

Pada kontrak `100` troy ounce per lot dengan langkah `0,01`, posisi `0,10` lot mudah dibagi dua menjadi `0,05` dan `0,05`. Namun apabila kapasitas anggaran hanya menghasilkan `0,09` lot, langkah `0,045` tidak tersedia di platform. Pemeriksaan pembagian volume untuk rencana *partial close* dibahas pada [Bab 52](52-partial-close.md).

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Gunakan risiko per satuan dari [netRR dan openPosition](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js). Lapisan latihan mengubahnya ke USD sesuai kartu kontrak. Jangan menyatakan Mapping mengetahui otomatis spesifikasi atau anggaran broker. Untuk produk dan akun lain periksa metode hitung serta mata uang hasil. Rujukan teknis [MQL5 tentang kontrak dan batas volume](https://www.mql5.com/en/book/automation/symbols/symbols_volume) dan [estimasi hasil dalam mata uang akun](https://www.mql5.com/en/book/automation/experts/experts_ordercalcprofit). Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
