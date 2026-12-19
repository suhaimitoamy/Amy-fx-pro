# Bab 55 · Batas Kerugian Harian

[Belajar](../ACADEMY_CURRICULUM.md) · Level 7 · Risiko dan pengelolaan posisi · Batas kerugian harian

## 1. Memutus Arus Sebelum Emosi Mengambil Alih (*Circuit Breaker*)

Aturan mental yang hanya disimpan di kepala sangat mudah dilanggar ketika muncul kekecewaan setelah beberapa kekalahan. Oleh sebab itu, manajemen risiko profesional membutuhkan pagar struktural bernama **batas kerugian harian (*circuit breaker*)** dengan dua penghitung terpisah yang bekerja bersamaan:

1. **Batas jumlah kejadian rugi** dalam satu hari WITA.
2. **Batas nominal kerugian bersih (USD)** dalam satu hari WITA.

Sebelum menilai peluang baru, cocokkan tanggal WITA, satukan hasil *partial close* dan sisa volume menjadi satu hasil bersih per posisi, lalu periksa apakah salah satu batas pengaman telah tercapai. Dua jurnal dapat sama-sama berakhir di `−4 USD`; apabila satu jurnal berasal dari satu rugi `4 USD` dan jurnal lain berasal dari dua rugi masing-masing `2 USD`, pada batas dua kejadian rugi jurnal kedua sudah terkunci (**`LOCKED`**).

## 2. Menggabungkan Dua Baris Keluar Menjadi Satu Transaksi

> Simulasi jurnal XAU/USD dalam USD (WITA). Melanjutkan posisi BUY [Bab 54](54-structural-trailing-stop.md) dengan sisa `0,05` lot dan SL maju di `2.402,24`.

Pada pukul `15.05`, candle M5 membuka `2.405,60`, *high* `2.406,10`, *low* `2.402,10`, dan *close* `2.402,80`. TP2 `2.407,50` belum tersentuh, sehingga sisa `5` troy ounce keluar di SL `2.402,24`.

| Bagian | Hitungan bersih | Hasil USD |
|---|---|---:|
| Keluar di TP1 | `5 × 3,65` | +18,25 |
| Keluar di SL baru | `5 × (2,24 − 0,35)` | +9,45 |
| **Seluruh posisi** | **`18,25 + 9,45`** | **+27,70** |

Meskipun alasan keluar terakhir tertulis "SL", hasil total transaksi bernilai **`+27,70 USD`** (`≈ +1,18R` terhadap risiko awal `23,50`). Penggabungan wajib disimpan sebagai satu baris transaksi utuh agar jurnal tidak menggandakan perhitungan hasil.

## 3. Hari Pertama · Menang di Tengah Tidak Menghapus Penghitung Rugi

Pengaturan simulasi: batas jumlah rugi **`2`** kejadian dan batas kerugian bersih **`40 USD`**. Semua catatan selesai pada tanggal WITA yang sama:

1. **Pukul `09.20` — LOSS `−12,00 USD`:** jumlah rugi `1/2`, hasil bersih `−12,00`. Status masuk **`WARNING`** karena tersisa satu kejadian menuju batas.
2. **Pukul `11.10` — WIN `+18,00 USD`:** hasil bersih membaik menjadi `+6,00`, tetapi jumlah kejadian rugi tetap **`1/2`**. Kemenangan di tengah sesi tidak menghapus riwayat rugi sebelumnya.
3. **Pukul `13.40` — LOSS `−10,00 USD`:** hasil bersih harian menjadi **`−4,00 USD`**. Walau masih jauh dari batas uang `40 USD`, jumlah kejadian sudah mencapai **`2/2`**. Status berubah menjadi **`LOCKED`**.

Apabila pukul `13.45` muncul POI baru dengan konfirmasi lengkap, pengamatan boleh disimpan sebagai bahan belajar, tetapi keputusan entry baru wajib **`NO TRADE`**. Menurunkan ukuran lot tidak membuka kembali izin entry ketika pengaman sudah terkunci.

## 4. Hari Kedua · Ambang Peringatan 70% dan Kunci Nominal

Pengaturan hari berbeda: batas jumlah rugi **`3`** kejadian dan batas kerugian bersih **`40 USD`**.

- Transaksi pertama **LOSS `−28,00 USD`**: baru `1/3` kejadian, tetapi peringatan uang sudah aktif pada **70% dari batas** (`0,70 × 40 = 28,00 USD`). Selisih satu sen (`−27,99`) belum memicu peringatan uang.
- Transaksi kedua **LOSS `−12,00 USD`**: total mencapai `−40,00 USD` dengan `2/3` kejadian. Status berubah menjadi **`LOCKED`**.

| Catatan akhir | Hari pertama | Hari kedua |
|---|---:|---:|
| Jumlah rugi | 2 dari 2 | 2 dari 3 |
| Hasil USD | −4,00 | −40,00 |
| Pemicu kunci | Jumlah | Uang |

## 5. Audit Selisih Angka antara Layar dan Catatan Manual

Apabila status layar tidak cocok dengan hitungan manual, periksa tiga sumber selisih:

1. **Batas tanggal WITA:** transaksi yang dibuka `23.55` lalu ditutup `00.10` masuk ke hari penutupan bila waktu tutup tersedia.
2. **Pemisahan data latihan:** hasil *backtest* tidak boleh bercampur dengan jurnal transaksi harian.
3. **Ringkasan tersimpan vs hitung ulang label:** pada jalur hitung ulang langsung dari jurnal, label **`SL`** atau **`LOSS`** dihitung sebagai kejadian rugi meskipun kolom hasil uang dijumlahkan apa adanya. Label kode keluar tidak boleh diubah manual hanya demi membuka kembali kunci pengaman.

Status `LOCKED` atau `HARD_STOP` memblokir entry baru, tetapi tidak menyatakan posisi lama sudah tertutup otomatis di broker.

## Ujian Level 7 · Isi Tiket Sebelum Membuka Hasil

Kasus baru pukul `20.00` WITA pada awal hari latihan tanpa transaksi. Batas pengaman: **2 kejadian rugi** dan **40 USD**. Data, sesi, kalender, dan konfirmasi SELL sudah lolos. Harga masuk tersedia sama dengan acuan **`2.530,00`**.

| Bukti | Nilai |
|---|---:|
| *High* sesudah HL sebelum *break* | 2.531,30 |
| *High* tertinggi sejak kontak sampai *break* | 2.531,40 |
| ATR sebelum *break* | 2,00 |
| *Spread* dan *slippage* | 0,25 dan 0,10 |
| Komisi | 0,00 |
| Anggaran USD | 25,00 |
| Kontrak | 100 troy ounce per lot |
| Minimum dan langkah | 0,01 lot |

Level likuiditas di bawah harga: Asia Low `2.528,00` (terambil), SSL M5 `2.526,00` (utuh), level internal biasa `2.524,50` (utuh), dan PDL `2.521,00` (utuh).

Tentukan asal, buffer, SL, TP1, TP2, RR net, volume terbesar yang memenuhi anggaran, risiko uang (1R), serta rencana *partial close*.

<details>
<summary>Buka rekaman sampai 20.20</summary>

Posisi terisi sesuai acuan tanpa menyentuh SL. Pukul `20.20`, TP1 tercapai (*high* `2.526,80`), sedangkan TP2 belum tersentuh. Catat volume keluar, sisa, hasil terealisasi, dan SL baru.

</details>

<details>
<summary>Buka sampai 20.50</summary>

Sejak *partial*, terbentuk dua *swing high* `2.528,00` lalu `2.527,20` dengan *low* perantara `2.524,80`. LH diketahui pukul `20.45`. Pukul `20.50`, M5 ditutup `2.524,40` dengan ATR sebelumnya `1,88073`. Tentukan apakah SL digeser, jam perubahan, dan alasannya.

</details>

<details>
<summary>Buka akhir dan status jurnal</summary>

Candle M5 berikutnya membuka `2.524,40`, *high* `2.528,00`, *low* `2.524,10`, dan *close* `2.527,90`. Hitung hasil sisa dan hasil total (USD serta R). Selanjutnya pada hari yang sama muncul dua transaksi lain: **LOSS `−15,00`** dan **LOSS `−12,00`**. Apakah entry baru masih diizinkan?

</details>

<details>
<summary>Nilai sepuluh bukti tanpa mengubah keputusan lama</summary>

1. Asal SELL memakai *high* tertinggi **`2.531,40`**.
2. Buffer `0,60` menghasilkan SL **`2.532,00`**.
3. TP1 **`2.526,00`** (Asia Low sudah terambil); TP2 memakai PDL utama **`2.521,00`**.
4. Potensi hasil bersih `3,65` dan risiko bersih `2,35` per unit (`RR net ≈ 1,55`, lolos).
5. Volume **`0,10` lot** dengan risiko **`23,50 USD`** (`0,11` melampaui anggaran).
6. Pukul `20.20`, tutup `0,05` lot dengan hasil **`18,25 USD`**; sisa `0,05` lot.
7. SL sisa bergeser ke BE setelah biaya: **`2.529,65`**.
8. Pukul `20.50`, *close* BOS setelah LH diketahui: `2.527,20 + 0,56 =` **`2.527,76`**.
9. Pada `20.55`, sisa keluar di SL: `5 × (2.530,00 − 2.527,76 − 0,35) =` **`9,45 USD`**. Total **`27,70 USD`** (`≈ 1,18R`).
10. Hasil bersih harian `+0,70 USD`, tetapi **2 LOSS sudah mencapai batas jumlah** → hentikan entry baru (**`NO TRADE`**).

Target minimal delapan dari sepuluh bukti. Jika risiko melampaui anggaran, SL dilonggarkan, atau entry tetap dibuka saat terkunci, ulangi bagian terkait di Bab 50–54.

</details>

## Uji paham Bab 55

**1.** Terdapat dua rugi dengan satu kemenangan di antaranya pada batas dua kejadian rugi. Bagaimana status hitung langsung?

- **A.** Terkunci (`LOCKED`).
- **B.** Kembali ke nol setelah menang.
- **C.** Wajib menunggu rugi ketiga.

<details>
<summary>Periksa 1</summary>

**A.** Kedua kejadian rugi tetap tercatat pada hari WITA yang sama.

</details>

**2.** Batas jumlah belum tercapai, tetapi kerugian bersih tepat menyentuh batas uang aktif. Apa tindakan yang tepat?

- **A.** Menunggu melewati batas dahulu.
- **B.** Mengecilkan lot lalu tetap entry.
- **C.** Menghentikan entry baru.

<details>
<summary>Periksa 2</summary>

**C.** Tercapainya salah satu batas sudah cukup mengunci entry baru.

</details>

**3.** Apa arti status `WARNING` bagi keputusan entry?

- **A.** Entry pasti siap diambil.
- **B.** Terdapat peringatan risiko dan seluruh syarat lain tetap wajib diperiksa.
- **C.** Seluruh posisi terbuka otomatis ditutup.

<details>
<summary>Periksa 3</summary>

**B.** `WARNING` merupakan pengingat dini, berbeda dari penguncian penuh.

</details>

**4.** Posisi keluar di SL setelah *trailing stop* maju. Bagaimana mengetahui hasil uangnya?

- **A.** Menghitung setiap bagian sesuai harga keluar, volume, dan biaya.
- **B.** Menganggap selalu negatif 1R.
- **C.** Menganggap selalu nol.

<details>
<summary>Periksa 4</summary>

**A.** Letak SL terakhir bisa sudah berada pada sisi menguntungkan dari harga masuk.

</details>

**5.** Status sudah terkunci sementara muncul setup baru yang tampak lengkap. Apa yang boleh disimpan di jurnal?

- **A.** Laba seolah sudah masuk posisi.
- **B.** Bukti pengamatan setup beserta alasan tidak mengambil transaksi.
- **C.** Order baru berukuran minimum.

<details>
<summary>Periksa 5</summary>

**B.** Pisahkan pengamatan belajar dari transaksi yang benar-benar dieksekusi.

</details>

Catat nilai teori terpisah dari ujian sepuluh bukti dengan sasaran minimal empat dari lima.

## Melangkah ke Level 8

Level 7 telah menyelesaikan seluruh siklus pengelolaan posisi dan batas pengaman harian. Pada Level 8 ([Bab 56](56-top-down-h4-h1.md) dan seterusnya), seluruh komponen analisis disatukan secara utuh mulai dari *top-down* H4–H1 hingga daftar berita dan kondisi **No-Trade** pada [Bab 61](61-berita-dan-no-trade.md).

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Periksa [readDailyCircuitBreaker](../../../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-quant-engine.js), [pemanggilan dashboard](../../../app/src/main/assets/apps/mapping/js/ict-workspace/dashboard-v2.js), [filter Mapping](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js) dan [pengelolaan posisi](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js). Pisahkan snapshot hari WITA, hitung langsung dan input pengunci ke Mapping. Contoh tidak menyimpulkan bahwa hasil pemantauan otomatis menjadi label jurnal. Simpan waktu tiap keputusan sebelum membuka hasil. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
