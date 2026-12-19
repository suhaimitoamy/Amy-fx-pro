# Bab 70 · Evaluasi 100 Sampel XAU/USD

[Belajar](../ACADEMY_CURRICULUM.md) · Level 9 · Psikologi dan evaluasi · Evaluasi 100 sampel

## 1. Mendefinisikan Satu Sampel Tanpa Bias Seleksi

Evaluasi yang jujur mencatat **seluruh kesempatan berurutan**, bukan hanya menumpuk gambar transaksi yang berhasil mengenai target. Sebelum membuka satu pun hasil:

- Tetapkan **satu jendela pengamatan** sebagai satu sampel (dalam ujian ini: 100 hari sesi berurutan pukul `15.00–18.00` WITA).
- Catat sumber data, versi aturan, zona waktu, asumsi biaya, dan aturan konservatif OHLC ketika SL serta target tersentuh pada candle yang sama.
- Simpan **penyebut berbeda** sesuai pertanyaan:
  - Kelengkapan data memakai penyebut **100 jendela**.
  - *Win rate* dan *expectancy* memakai penyebut **transaksi selesai yang datanya diketahui**.

Sebagai pemanasan: dari `10` jendela lengkap, `6` berakhir tanpa transaksi dan `4` selesai (`3` menang). *Win rate* transaksi = `3 ÷ 4 = 75%`, sedangkan tingkat kepatuhan keputusan (jika `9` dari `10` patuh) = `9 ÷ 10 = 90%`.

## 2. Mengapa Rekaman Hilang Tidak Boleh Diganti Diam-Diam

Apabila jendela nomor `20` terputus datanya, menggantinya dengan hari ke-`101` akan menghapus fakta adanya sesi yang gagal dinilai. Pertahankan nomor `20` dengan tanda tidak lengkap (**`?`**).

## 3. Audit Kepatuhan Sebelum Membuka Hasil Uang

Perhatikan tujuh potongan bukti dari pemeriksa sebelum hasil uang dibuka:

| Nomor | Bukti yang disimpan |
|---|---|
| 03 | `15.35`, kontak pertama satu M5 dengan *break*. Tidak entry |
| 20 | Seri M5 hilang setelah `15.20`. Tidak ada rekaman lanjutan |
| 24 | Masuk `16.14`, candle pemicu baru selesai `16.15` |
| 37 | `17.10`, kalender belum terverifikasi. Tidak entry |
| 54 | Masuk `15.39`, candle pemicu baru selesai `15.40` |
| 69 | `16.25`, TP1 tercapai sebelum harga kembali. Tiket diakhiri |
| 76 | Masuk `17.04`, candle pemicu baru selesai `17.05` |

<details>
<summary>Bandingkan penilaian proses</summary>

- **Kekuatan (03, 37, 69):** keputusan menghentikan atau menunda transaksi dilakukan saat syarat belum lengkap atau tujuan sudah terambil.
- **Kesalahan berulang (24, 54, 76):** entry mendahului penutupan candle satu menit. Perlu latihan ulang pada [Bab 43](43-konfirmasi-close-m5.md) dan [Bab 59](59-konfirmasi-m5.md).
- **Belum dapat dinilai (20):** data terputus tidak boleh dianggap sebagai keputusan menunggu yang patuh.

</details>

## Praktik Akhir · Membuka Seluruh Seratus Jendela

Keterangan simbol (biaya sudah tercakup, tidak ada posisi terbuka di akhir kumpulan):

- **`W`** = posisi selesai **`+1,5R`**
- **`L`** = posisi selesai **`−1R`**
- **`Z`** = posisi selesai **`0R`**
- **`T`** = keputusan tanpa transaksi dengan data lengkap
- **`?`** = rekaman tidak lengkap

| Nomor | Lima pertama | Lima berikut |
|---|---|---|
| 01–10 | W L T W L | T L W ? T |
| 11–20 | L T W Z T | L W T L ? |
| 21–30 | T L L W T | W L L T ? |
| 31–40 | W W L T L | L T ? W T |
| 41–50 | Z L W T L | W L T ? T |
| 51–60 | T L L L W | W T W ? T |
| 61–70 | W L Z T L | W L T T T |
| 71–80 | W T L W L | W T L T T |
| 81–90 | L L T W Z | T W Z T T |
| 91–100 | T W L L W | T Z L T T |

Kerjakan dalam tiga putaran: (1) hitung setiap simbol dan cek jumlahnya, (2) hitung *win rate*, total R, dan *expectancy*, (3) lacak *drawdown* maksimum menurut urutan asli, lalu buka hasil nomor `24`, `54`, dan `76`.

<details>
<summary>Putaran pertama · periksa penyebut</summary>

Total: **`24 W, 30 L, 6 Z, 34 T, dan 6 ?`** = **`100` jendela**.
Nomor dengan data hilang: `09, 20, 30, 38, 49, dan 59`.
Jumlah jendela lengkap = `94` (`60` transaksi selesai + `34` tanpa transaksi).

</details>

<details>
<summary>Putaran kedua · periksa rata-rata</summary>

- *Win rate* = `24 ÷ 60 =` **`40%`**.
- Kontribusi menang = `24 × 1,5 = +36R`; rugi = `−30R`; impas = `0R`.
- Total hasil bersih = **`+6R`**.
- *Expectancy* sampel = `6 ÷ 60 =` **`+0,10R per transaksi selesai`**. (Membagi dengan `100` memberi `0,06R`, bukan rata-rata per transaksi.)

</details>

<details>
<summary>Putaran ketiga · temukan puncak sebelum penurunan</summary>

| Sampai nomor | Total R diketahui |
|---|---|
| 10 | +1,5 |
| 20 | +1,5 |
| 30 | +0,5 |
| 40 | +2 |
| 50 | +2 |
| 60 | +3,5 |
| 70 | +3,5 |
| 80 | +5 |
| 90 | +6 |
| 100 | +6 |

Melihat kelipatan sepuluh saja akan melewatkan penurunan terdalam. Pada nomor **`32`**, total mencapai puncak **`+3,5R`**. Setelah nomor `50` (`+2R`), tiga kerugian beruntun membawa total turun ke **`−1R` pada nomor `54`**.

Jarak dari puncak `+3,5R` ke lembah `−1R` adalah **`4,5R`**. Puncak `+7,5R` di nomor `92` tidak boleh dipasangkan dengan lembah nomor `54` yang terjadi lebih dahulu.

</details>

<details>
<summary>Buka hasil tiga pelanggaran</summary>

Nomor `24` dan `76` berakhir **`+1,5R`**, sedangkan nomor `54` berakhir **`−1R`**. Ketiganya tetap tercatat sebagai pelanggaran waktu entry. Menghapus nomor `54` saja merupakan manipulasi data berbasis hasil.

</details>

<details>
<summary>Nilai sepuluh bukti dan rencana latihan berikut</summary>

1. Definisi jendela dan aturan ditulis sebelum hasil dibuka.
2. Enam rekaman tidak lengkap tetap dicantumkan.
3. `34` keputusan tanpa transaksi dipisahkan dari `6` posisi impas (`Z`).
4. Penyebut `60` dan *win rate* `40%` tepat.
5. Total `+6R` dan rata-rata `+0,10R` tepat.
6. Puncak `32`, lembah `54`, dan *drawdown* `4,5R` dapat ditelusuri.
7. Terdapat satu kekuatan dengan minimal dua nomor bukti.
8. Terdapat satu kesalahan berulang dengan catatan waktu.
9. Penilaian tiga pelanggaran tidak berubah setelah hasil terbuka.
10. Terdapat rencana latihan ulang dengan kriteria terukur.

Target minimal delapan dari sepuluh bukti.

</details>

## Uji paham Bab 70

**1.** Mengapa kriteria sampel wajib ditulis sebelum hasil dibuka?

- **A.** Agar semua sesi berakhir positif.
- **B.** Agar pemilihan data tidak mengikuti hasil yang disukai.
- **C.** Agar rekaman hilang dapat dihapus.

<details>
<summary>Periksa 1</summary>

**B.** Seluruh kesempatan dinilai menggunakan aturan yang sama.

</details>

**2.** Berapa penyebut *expectancy* per transaksi pada latihan 100 jendela ini?

- **A.** `100`.
- **B.** `94`.
- **C.** `60`.

<details>
<summary>Periksa 2</summary>

**C.** Hanya 60 transaksi selesai yang datanya diketahui.

</details>

**3.** Apa risiko jika hanya memeriksa total kumulatif setiap sepuluh jendela?

- **A.** Penurunan terdalam di tengah kelompok bisa tidak terlihat.
- **B.** Semua puncak pasti ditemukan.
- **C.** Semua hasil berubah menjadi nol.

<details>
<summary>Periksa 3</summary>

**A.** Puncak `32` dan lembah `54` berada di tengah kelompok puluhan.

</details>

**4.** Bagaimana mencatat entry terlalu awal yang kebetulan berakhir untung?

- **A.** Menghapusnya karena melanggar.
- **B.** Menyimpan hasilnya sekaligus menandai pelanggaran proses.
- **C.** Menganggapnya otomatis patuh.

<details>
<summary>Periksa 4</summary>

**B.** Hasil uang dan kepatuhan proses menjawab pertanyaan yang berbeda.

</details>

**5.** Kesimpulan apa yang sah ditarik dari seratus jendela simulasi ini?

- **A.** Risiko masa depan pasti di bawah `4,5R`.
- **B.** Dana riil pasti sudah siap digunakan.
- **C.** Terdapat gambaran kinerja sampel ini beserta bagian proses yang masih perlu dilatih.

<details>
<summary>Periksa 5</summary>

**C.** Sampel pengajaran tidak menjamin keuntungan ataupun kesiapan memakai dana riil.

</details>

Catat nilai teori terpisah dari sepuluh bukti praktik dengan sasaran minimal empat dari lima.

## Penutup Kurikulum 70 Bab

Dari pengenalan dua layar harga pada [Bab 01](01-mengenal-trading-emas.md) hingga audit seratus jendela berurutan pada bab ini, setiap konsep terhubung dalam satu kerangka yang konsisten: **data yang sehat → bias HTF → *dealing range* dan likuiditas → POI prioritas → konfirmasi *close* M5 → risiko terukur → evaluasi jurnal**.

Ingat tiga fase perjalanan jangka panjang (**Fase 1 Donasi → Fase 2 Uang Kuliah → Fase 3 Bisnis**): konsistensi tumbuh dari pengulangan proses yang disiplin dan terukur dalam ratusan hingga ribuan sampel, bukan dari satu transaksi tunggal.

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Pertahankan urutan 100 simbol. T dan data hilang tidak menjadi transaksi nol. Gunakan satu hasil bersih per identitas posisi. Pisahkan nilai rubrik, hasil simulasi dan data riil sesuai [aturan Academy](../ACADEMY_TRADING_RULES.md). Saat membandingkan dengan replay, catat asumsi pengisian dari [advancePosition](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js). Jangan membuat klaim profitabilitas dari dataset pengajaran.

</details>
