# Bab 27 · Fibonacci dan Optimal Trade Entry (OTE)

[Belajar](../ACADEMY_CURRICULUM.md) · Level 4 · Dealing range dan OTE · Fibonacci dan OTE

## 1. Membedakan Dua Penggaris 50% pada Grafik XAU/USD
Dalam pemetaan rentang dan dorongan harga, dua garis `50%` yang berbeda dapat muncul sekaligus pada layar XAU/USD apabila pasangan titik ukurnya berbeda:

| Penggaris | Ujung Bawah | Ujung Atas | Lebar | Titik 50% |
|---|---:|---:|---:|---:|
| **Rentang mayor (*dealing range*)** | `2.410,00` | `2.430,00` | `20,00` | **EQ `2.420,00`** |
| **Dorongan naik (*impuls*)** | `2.413,00` | `2.429,00` | `16,00` | **`2.421,00`** |

Pada harga uji `2.421,00`:
- Terhadap **rentang mayor**, posisinya adalah **`55%` dari bawah** (`11,00 / 20,00`).
- Terhadap **dorongan naik**, harga telah **mengembalikan `50%` dari ujung atas** (`8,00 / 16,00`).

Istilah ***dari bawah*** merujuk pada kedudukan di dalam *dealing range*, sedangkan ***mundur dari ujung*** merujuk pada kedalaman *retracement* Fibonacci dari ekstrem impuls.

## 2. Orientasi 0% dan 100% pada *Retracement*
Dalam pengukuran *retracement* ICT, titik **`0%`** selalu diletakkan pada **ujung impuls** (tempat harga belum mengembalikan pergerakan sama sekali), sedangkan titik **`100%`** diletakkan pada **asal impuls**:

| Harga Uji (Impuls Naik `2.413,00 → 2.429,00`) | Jarak Mundur dari `2.429,00` | Persentase *Retracement* |
|---:|---:|---:|
| `2.429,00` | `0,00` | **`0%`** |
| `2.425,00` | `4,00` | `25%` |
| `2.421,00` | `8,00` | `50%` |
| `2.417,00` | `12,00` | `75%` |
| `2.413,00` | `16,00` | **`100%`** |

Pada impuls naik, makin rendah harga koreksi berarti makin besar persentase *retracement*. Sebaliknya, pada impuls turun, `0%` berada di ujung bawah dan makin tinggi harga koreksi berarti makin besar persentase *retracement*.

## 3. Zona *Optimal Trade Entry* (OTE): 61,8% – 78,6%
**Optimal Trade Entry (OTE)** adalah pita koreksi dalam di antara rasio Fibonacci **`61,8%`** hingga **`78,6%`** (dalam referensi ICT Trader Mayne sering dibulatkan menjadi `62%`, titik tengah *sweet spot* **`70,5%`**, dan `79%`).

Pada impuls naik **`2.413,00 → 2.429,00`** (panjang **`16,00`**):
- **Batas `61,8%`:** `2.429,00 - (16,00 × 0,618) = 2.429,00 - 9,888 = 2.419,112` → **`2.419,11`**
- **Batas `78,6%`:** `2.429,00 - (16,00 × 0,786) = 2.429,00 - 12,576 = 2.416,424` → **`2.416,42`**

Pita OTE ditulis dari harga terendah ke tertinggi: **`2.416,42–2.419,11`**. Harga `2.417,00` (`75%`) berada tepat di dalam pita tersebut.

Dalam pendekatan *smart money* (Ep 09), zona OTE memiliki tiga fungsi utama:
1. Mengidentifikasi area *deep discount* (untuk beli) atau *deep premium* (untuk jual).
2. Menempatkan potensi *entry* lebih dekat dengan titik invalidasi sehingga rasio *Risk-to-Reward* lebih efisien.
3. Memberi peringatan potensi pembalikan tren apabila harga ditutup melewati `78,6%`.

## 4. Hubungan *Discount* dan OTE (Tidak Identik)
Pada rentang mayor `2.410,00–2.430,00` (EQ `2.420,00`) dan pita OTE `2.416,42–2.419,11`, tiga harga berikut seluruhnya berada di zona *discount*, tetapi status OTE-nya berbeda:

| Titik | Harga | Status *Discount* | Status OTE (`61,8%–78,6%`) |
|---|---:|---|---|
| A | `2.419,50` | Ya (di bawah `2.420,00`) | Belum sedalam `61,8%` |
| **B** | **`2.418,00`** | **Ya** | **Di dalam OTE (`68,75%`)** |
| C | `2.415,00` | Ya | Sudah melewati `78,6%` |

OTE semata-mata adalah alat ukur kedalaman koreksi, bukan sinyal masuk buta (*blind bid*). Konfluensi terkuat muncul ketika zona OTE bertumpuk dengan *Point of Interest* seperti *Order Block*, *Fair Value Gap*, atau *Breaker Block*.

## 5. Perhitungan OTE pada Impuls Turun
Pada dorongan turun XAU/USD dari asal **`2.452,00`** menuju *low* **`2.440,20`** (panjang **`11,80`**), titik `0%` berada di `2.440,20`, sehingga jarak koreksi **ditambahkan** ke atas:

| Rasio | Perhitungan | Harga (2 Desimal) |
|---|---|---:|
| **`50%`** | `2.440,20 + (11,80 × 0,50)` | `2.446,10` |
| **`61,8%`** | `2.440,20 + (11,80 × 0,618) = 2.440,20 + 7,2924` | **`2.447,49`** |
| **`78,6%`** | `2.440,20 + (11,80 × 0,786) = 2.440,20 + 9,2748` | **`2.449,47`** |

Pita OTE dorongan turun berada di **`2.447,49–2.449,47`**. Harga `2.448,00` (`66,10%`) berada di dalam pita tersebut.

## Praktik mandiri · Periksa alat yang terbalik

Pada simulasi M15 baru, asal kenaikan sudah diberikan di 2.471,20. Ujungnya 2.483,70. Kamu melihat seorang teman menempelkan label 0% di 2.471,20 dan menandai pita 2.478,93 sampai 2.481,03.

Sebelum menjawab, cari berapa jarak dari awal ke ujung. Lalu cari harga ketika separuh kenaikan sudah dikembalikan. Kalau kamu hanya memeriksa 50%, bisakah kamu menemukan alat yang terbalik?

Hitung kedua ujung OTE dengan mempertahankan angka penuh sampai harga akhir. Terakhir, uji satu titik di 2.474,95.

<details>
<summary>Buka lima pemeriksaan alat</summary>

1. Panjang kenaikan 2.483,70 − 2.471,20 = **12,50**. Saat harga masih di ujung 2.483,70, bagian yang dikembalikan nol.
2. Separuhnya 6,25. Harga 50% di 2.477,45. Membaca dari arah sebaliknya juga menghasilkan titik tengah yang sama. Karena itu garis 50% saja tidak mendeteksi penggaris terbalik.
3. Untuk 61,8%, kurangi 7,725 dari 2.483,70. Hasil 2.475,975 ditampilkan **2.475,98**.
4. Untuk 78,6%, kurangi 9,825 dari 2.483,70. Hasil 2.473,875 ditampilkan **2.473,88**. Pita dari harga rendah ke tinggi adalah **2.473,88–2.475,98**.
5. Di 2.474,95, jarak kembali 8,75 dari 12,50, tepat 70%. Titik itu berada di dalam pita yang baru kita hitung.

Temanmu mengukur 61,8% dan 78,6% dari bawah ke atas. Itu menjelaskan mengapa pitanya justru berada di atas garis tengah impuls. Coba minta dia mengetuk harga yang berarti “belum mengembalikan apa pun”.

</details>

## Uji paham

**1.** Pada impuls turun, di mana titik 0% untuk kedalaman gerakan kembali?

- **A.** Di tengah rentang mayor.
- **B.** Di ujung bawah impuls.
- **C.** Di high asal.

<details>
<summary>Periksa 1</summary>

**B.** Kita mulai menghitung dari ujung penurunan.

</details>

**2.** Mengapa EQ rentang bisa berbeda dari garis 50% Fibonacci impuls?

- **A.** Keduanya dapat memakai dua pasangan harga berbeda.
- **B.** EQ selalu lebih rendah.
- **C.** Garis 50% selalu sama dengan harga terakhir.

<details>
<summary>Periksa 2</summary>

**A.** Bandingkan batas mayor dengan asal dan ujung pergerakan.

</details>

**3.** Setelah kenaikan 20,00, harga turun kembali 15,00 dari ujung. Berapa kedalamannya?

- **A.** 25%.
- **B.** 50%.
- **C.** 75%.

<details>
<summary>Periksa 3</summary>

**C.** Jarak yang dikembalikan dibagi panjang kenaikan, 15 ÷ 20.

</details>

**4.** Pada dorongan naik, bagaimana posisi garis 78,6% dibandingkan 61,8% saat mengukur koreksi?

- **A.** Lebih tinggi.
- **B.** Lebih rendah.
- **C.** Sama karena keduanya dalam satu pita.

<details>
<summary>Periksa 4</summary>

**B.** Koreksi yang lebih dalam membawa harga lebih dekat ke dasar asal.

</details>

**5.** Harga berada di discount rentang mayor. Apakah sudah pasti berada di OTE?

- **A.** Belum, kita perlu memeriksa impuls dan kedua garis pitanya.
- **B.** Sudah, semua harga di bawah EQ otomatis OTE.
- **C.** Sudah, asalkan candle terakhir turun.

<details>
<summary>Periksa 5</summary>

**A.** Contoh tiga stiker memperlihatkan tiga harga discount dan hanya satu di dalam pita.

</details>

Simpan skor praktik dan teori terpisah. Target masing-masing empat dari lima. Saat hitunganmu berbeda jauh, periksa posisi nol dahulu. Bila hanya berbeda satu point, periksa apakah kamu membulatkan jarak sebelum mengubahnya menjadi harga.

## Sekarang kedua pegangan saya lepas

Tadi saya memberi kamu 2.413,00 dan 2.429,00. Di sebelah kiri chart masih ada dasar yang lebih rendah, 2.410,00, dan puncak yang lebih tinggi, 2.430,00.

Kalau kamu membuka chart tanpa garis bantu, bagaimana caramu menolak dua angka yang tampak lebih menonjol itu? Di Bab 28 saya akan menghapus kedua pegangan dan meminta kamu membuktikan sendiri harga asal, candle penembusan dan ujung yang boleh digunakan.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Pada Fibonacci interaktif, kunci pasangan harga awal setiap kasus. Izinkan peserta menentukan orientasi, membaca persentase dan menggeser titik uji. Sediakan daftar numerik sebagai alternatif seret. Tampilkan EQ rentang dan 50% impuls dengan nama dan bentuk berbeda. Jangan menambahkan titik uji sebagai candle baru ke replay.

Periksa harga dengan [activeOte dan money](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js). Hitung menggunakan selisih penuh, bulatkan harga batas akhir. Gunakan 0,618 dan 0,786, tanpa menambahkan ambang lain. Pisahkan kesalahan arah, pemilihan penggaris, pembagian dan pembulatan. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
