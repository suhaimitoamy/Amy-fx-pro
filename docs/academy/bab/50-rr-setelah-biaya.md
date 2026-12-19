# Bab 50 · Risk–Reward Setelah Biaya

[Belajar](../ACADEMY_CURRICULUM.md) · Level 7 · Risiko dan pengelolaan posisi · RR setelah biaya

## 1. Matematika Asimetris dan Mengapa Biaya Muncul di Kedua Sisi

**Risk–Reward (R:R)** membandingkan potensi keuntungan terhadap risiko pada satu keputusan transaksi. Rasio yang asimetris memungkinkan sebuah sistem tetap menghasilkan nilai harapan positif meskipun lebih dari separuh transaksinya berakhir rugi. Berikut perbandingan tingkat kemenangan (*win rate*) minimal untuk sekadar mencapai titik impas (*breakeven*, sebelum biaya):

| Rasio Reward-to-Risk | Win rate titik impas | Contoh 100 transaksi (risiko 1 USD) |
|---|---:|---|
| 1:1 | 50% | 50 menang (+50), 50 kalah (−50) → impas |
| 2:1 | 33% | 33 menang (+66), 67 kalah (−67) → hampir impas |
| 3:1 | 25% | 25 menang (+75), 75 kalah (−75) → impas |
| 5:1 | 17% | 17 menang (+85), 83 kalah (−83) → sekitar impas |

Pada referensi bootcamp yang ketat, target minimal umumnya ditetapkan pada **2:1** agar penopang statistik tidak menuntut *win rate* di atas 50%. Pada mesin simulasi Amy FX Pro, penyaring awal menetapkan ambang **1,5R net** setelah biaya terhadap TP1 sebagai batas kelayakan minimum model.

Setiap transaksi menanggung biaya satu kali pada kemungkinan akhir mana pun:

- Jika **TP1 tercapai**, biaya **mengurangi** potensi keuntungan.
- Jika **SL tercapai**, biaya **menambah** besar kerugian.

**RR net = (jarak TP1 − biaya) ÷ (jarak SL + biaya)**

## 2. Menghitung Jarak Kotor Minimum ke Target

Misalkan risiko harga sebesar `2,00` dan biaya `0,35`, sehingga risiko bersih menjadi `2,35`. Untuk mencapai ambang `1,5R net`, hasil bersih minimal harus `1,5 × 2,35 = 3,525`. Setelah biaya ditambahkan kembali, jarak kotor minimum adalah **`3,875`**. Pada instrumen dengan langkah harga `0,01`, jarak `3,87` gagal memenuhi syarat, sedangkan `3,88` lolos.

## 3. Menguji Dua Kemungkinan Akhir pada Tiket `2.400,00`

> Tiket simulasi XAU/USD dari [Bab 49](49-tp-berbasis-liquidity.md). Seluruh harga dan biaya dinyatakan dalam USD per troy ounce. Perhitungan dilakukan sebelum ukuran posisi ditentukan.

Perhatikan tiket **BUY `2.400,00`**, **SL `2.398,00`**, **TP1 `2.404,00`**, serta level utama lanjutan `2.407,50` (disimpan di luar pengujian TP1). Secara jarak kotor, perbandingan harga terlihat `4,00 ÷ 2,00 = 2,00`. Namun yang menentukan kelayakan adalah **hasil bersih** dibandingkan **risiko bersih**.

## 4. Rincian Biaya Model

| Komponen | USD per troy ounce |
|---|---:|
| Spread | 0,25 |
| Slippage | 0,10 |
| Komisi | 0,00 |
| **Jumlah** | **0,35** |

*Spread* dibahas pada [Bab 02](02-bid-ask-spread-pip-dan-point.md). *Slippage* merupakan taksiran selisih eksekusi merugikan di dalam simulasi, sementara komisi nol adalah angka latihan.

- **Jalur SL tercapai:** perubahan harga melawan BUY `2.400,00 − 2.398,00 = 2,00`. Ditambah biaya `0,35`, besar risiko bersih adalah **`2,35`**.
- **Jalur TP1 tercapai:** perubahan harga mendukung BUY `2.404,00 − 2.400,00 = 4,00`. Dikurangi biaya `0,35`, potensi hasil bersih adalah **`3,65`**.

Biaya muncul di kedua jalur karena keduanya merupakan salinan alternatif dari transaksi yang sama—bukan dua kali beban pada satu transaksi.

## 5. Membagi Dua Angka Bersih

Rasio bersih menuju TP1:

**`3,65 ÷ 2,35 = 1,55319…`**

Potensi hasil bersih sekitar `1,55` kali risiko bersih, sehingga tiket lolos ambang `1,5` model. Nilai RR tinggi tidak menjamin seberapa sering target tersentuh; ia hanya menyatakan keseimbangan pembayaran ketika target versus batas risiko tercapai.

Bandingkan tiga cara hitung berikut:

| Catatan | Hitungan | Hasil | Evaluasi |
|---|---|---:|---|
| I | `4,00 ÷ 2,00` | 2,00 | Jarak mentah tanpa biaya |
| II | `3,65 ÷ 2,00` | 1,825 | Biaya belum masuk di sisi SL |
| III | `3,65 ÷ 2,35` | 1,553… | Benar pada kedua sisi bersih |

<details>
<summary>Telusuri selisihnya dari sisi SL</summary>

Hanya catatan **III** yang sudah menghitung biaya di kedua kemungkinan akhir. Jika hasil pembagian justru `2,35 ÷ 3,65`, artinya pembilang dan penyebut tertukar. Pertanyaan rasio selalu menanyakan berapa unit hasil bersih untuk setiap satu unit risiko bersih.

</details>

## 6. Pengaruh Pergeseran `0,20` dan Perubahan Satu Sen Biaya

Apabila likuiditas valid terdekat bergeser turun menjadi **`2.403,80`** sementara SL tetap `2.398,00`:

<details>
<summary>Periksa tanpa membulatkan rasio lebih awal</summary>

Hasil bersih menjadi `3,80 − 0,35 =` **`3,45`**. Untuk lolos terhadap risiko `2,35`, hasil bersih minimal harus `1,5 × 2,35 = 3,525`. Karena `3,45 < 3,525`, rasio **`1,4681`** ditolak. Level lanjutan `2.407,50` tidak boleh dipakai untuk menggantikan kegagalan pada TP1.

</details>

Kembalikan TP1 ke `2.404,00`, lalu ubah hanya total biaya:

| Biaya | Hasil net | Risiko net | RR net | Keputusan |
|---|---:|---:|---:|---|
| 0,40 | 3,60 | 2,40 | 1,5000 | Tepat lolos |
| 0,41 | 3,59 | 2,41 | 1,4896… | Gagal |

Perbedaan satu sen mengubah status kelayakan. Karena itu, pemeriksaan ambang tidak boleh mengandalkan tampilan yang dibulatkan menjadi satu angka desimal (keduanya bisa tampak tertulis `1,5`).

## 7. Validasi Arah Harga dan Penghindaran Hitung Ganda

Sebelum memasukkan angka ke kalkulator, pastikan urutan harga sesuai arah:

- **BUY:** `SL awal < entry < TP1`.
- **SELL:** `TP1 < entry < SL awal`.

Menggunakan selisih mutlak secara langsung dapat menyembunyikan SL yang terpasang di sisi keliru (misalnya BUY `2.400,00` dengan SL `2.402,00`). Pastikan pula tidak ada nilai biaya negatif atau kolom kosong yang diam-diam dianggap nol. Pada catatan riil broker, jika harga masuk BUY (*Ask*) dan harga keluar (*Bid*) sudah memuat selisih kuotasi, *spread* model tidak boleh dikurangkan lagi agar tidak terjadi potongan ganda.

## Praktik · Dua Estimasi Biaya untuk Posisi SELL

Simulasi SELL `2.530,00`, SL `2.532,00`, TP1 `2.526,00`. Kartu pertama memiliki *spread* `0,22`, *slippage* `0,09`, dan komisi setara `0,05` per troy ounce. Pada kartu kedua, hanya *spread* berubah menjadi `0,31`. Hitung jarak, total biaya, risiko net, hasil net, dan keputusan kedua kartu.

<details>
<summary>Bandingkan dua kolom SELL</summary>

| Pemeriksaan | Kartu pertama | Kartu kedua |
|---|---:|---:|
| Jarak ke SL dan TP1 | 2,00 dan 4,00 | 2,00 dan 4,00 |
| Biaya | 0,36 | 0,45 |
| Risiko net | 2,36 | 2,45 |
| Potensi hasil net | 3,64 | 3,55 |
| RR dan keputusan | `1,5424` lolos | `1,4490` gagal |

Skor satu poin per baris benar pada kedua kartu dengan sasaran minimal empat dari lima. Pada kartu kedua, risiko `2,45` membutuhkan hasil bersih minimal `3,675`, sedangkan potensi yang tersedia hanya `3,55`. Selisih ini tidak dapat dihilangkan dengan memperbesar lot.

</details>

## Uji paham Bab 50

**1.** Dalam rumus model, pembilang yang dibagi dengan risiko net adalah...

- **A.** Jarak ke TP2.
- **B.** Potensi hasil ke TP1 setelah biaya.
- **C.** Saldo akun.

<details>
<summary>Periksa 1</summary>

**B.** Kelayakan transaksi selalu diuji terhadap target valid pertama.

</details>

**2.** Jika biaya bertambah sementara harga masuk, SL, dan TP1 tetap, apa yang terjadi?

- **A.** Hasil net naik.
- **B.** Risiko net turun.
- **C.** Hasil net turun dan risiko net naik.

<details>
<summary>Periksa 2</summary>

**C.** Kedua jalur akhir menanggung tambahan biaya yang lebih besar.

</details>

**3.** Jika RR net tepat bernilai `1,5`, apa kesimpulan yang tepat?

- **A.** Lolos syarat rasio model.
- **B.** Pasti mencapai TP1.
- **C.** Bebas dari pemeriksaan harga lain.

<details>
<summary>Periksa 3</summary>

**A.** Ambang persamaan terpenuhi tanpa menggugurkan syarat validasi lainnya.

</details>

**4.** Saat *spread* sudah tercermin pada harga *fill* masuk dan keluar aktual, tindakan yang tepat adalah...

- **A.** Mengurangi *spread* model dua kali.
- **B.** Menghindari potongan ulang untuk komponen biaya yang sama.
- **C.** Mengabaikan seluruh komisi terpisah.

<details>
<summary>Periksa 4</summary>

**B.** Setiap komponen biaya hanya diperhitungkan sekali.

</details>

**5.** Mengapa nilai mutlak tidak boleh langsung dipakai untuk menghitung jarak SL dan TP?

- **A.** Agar TP2 selalu terpilih.
- **B.** Karena harga SELL selalu negatif.
- **C.** Karena tanda yang hilang dapat menyembunyikan SL atau target di sisi keliru.

<details>
<summary>Periksa 5</summary>

**C.** Validasi arah posisi wajib mendahului perhitungan rasio.

</details>

Catat nilai teori terpisah dari praktik dua kartu SELL dengan sasaran minimal empat dari lima.

## Dari Satu Troy Ounce Menuju Ukuran Posisi

Pada tiket pertama dengan biaya `0,35`, risiko bersih bernilai `2,35` **per troy ounce**. Apabila anggaran risiko simulasi ditetapkan `25,00 USD`, bagaimana menerjemahkan nilai tersebut ke satuan **lot** sesuai spesifikasi kontrak XAU/USD? Pembahasan dilanjutkan pada [Bab 51](51-position-sizing.md).

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Bandingkan [netRR](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js), [masukan biaya dan harga](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-screen.js) serta [aturan Academy](../ACADEMY_TRADING_RULES.md). Pisahkan uji tiap biaya karena pembaruan pengaturan menghapus tiket tertunda. Simpan nilai sebelum pembulatan dan satuan biaya. Gunakan angka simulasi sebagai latihan model, tanpa mengasumsikan tarif atau pengisian broker tertentu.

</details>
