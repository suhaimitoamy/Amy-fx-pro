# Bab 69 · Win Rate, Expectancy dan Drawdown

[Belajar](../ACADEMY_CURRICULUM.md) · Level 9 · Psikologi dan evaluasi · Win rate, expectancy dan drawdown

## 1. Tiga pertanyaan tentang hasil
**Win rate** mengukur porsi transaksi menang dari transaksi selesai menurut definisi sampel. **Expectancy** empiris adalah rata-rata hasil bersih per transaksi. **Drawdown** mengukur penurunan dari puncak kumulatif sebelumnya. Di latihan ini gunakan hasil tertutup dalam R, dengan 1R sebesar risiko awal setiap transaksi.

## 2. Urutan mana yang paling berat?
Deret A menghasilkan +2R, −1R, −1R, +2R. Deret B menghasilkan +2R, −1R, +2R, −1R. Keduanya menang 2 dari 4 kali dan berakhir di +2R, sehingga rata-ratanya +0,5R per transaksi.

Mulai dari nol. A bergerak melalui 2, 1, 0, 2 sehingga penurunan terbesarnya 2R. B melalui 2, 1, 3, 2 dengan penurunan terbesar 1R. Mengurutkan jurnal dari hasil tertinggi ke terendah akan menghilangkan informasi ini.

## 3. Sama-sama menang empat kali

> Simulasi evaluasi XAU/USD. Seperti di [Bab 68](68-jurnal-trading.md), satu baris mewakili satu posisi selesai beserta semua bagiannya. Hasil sudah bersih dari biaya dan dinyatakan dalam kelipatan risiko awal masing-masing.

Ada dua ringkasan di layar saya. Keduanya berisi delapan transaksi dan empat kemenangan. Kamu hanya boleh meminta satu kolom lagi sebelum menentukan apa yang terjadi pada hasil keseluruhan. Kolom apa yang kamu minta?

Kalau kamu meminta nilai setiap transaksi, kita bisa mengerjakan tiga hal sekaligus. Kita bisa menghitung seberapa sering hasilnya positif, berapa rata-rata yang tersisa per transaksi dan seberapa jauh hasil kumulatif pernah turun dari puncaknya.

## 4. Buka kolom hasil

Urutan dari atas ke bawah mengikuti waktu penutupan. Kita mulai masing-masing deret dari 0R.

| Urutan | A | B |
|---|---:|---:|
| 1 | +2,00 | +0,50 |
| 2 | −1,00 | +0,50 |
| 3 | +1,50 | −1,00 |
| 4 | −1,00 | −1,00 |
| 5 | +1,00 | −1,00 |
| 6 | −1,00 | +0,50 |
| 7 | +2,00 | +0,50 |
| 8 | −1,00 | −1,00 |

Ketuk semua angka positif pada A lalu B. Dalam latihan ini **win rate** adalah jumlah transaksi dengan hasil bersih positif dibagi semua transaksi selesai yang datanya lengkap. Kita menghitung hasil nol sebagai transaksi selesai, tetapi tidak memasukkannya ke jumlah kemenangan. Pengamatan tanpa entry tetap di tabel keputusan.

Keduanya memberi 4 ÷ 8 = **50%**. Sekarang tutupi baris yang negatif. Berapa jumlah R yang disumbangkan empat kemenangan tiap deret?

<details>
<summary>Tampilkan kontribusi menang dan rugi</summary>

A mendapat 2 + 1,5 + 1 + 2 = **6,5R**. B mendapat empat kali 0,5 = **2R**. Masing-masing kehilangan 4R dari empat transaksi negatif.

A berakhir **+2,5R**, B **−2R**. Persentase kemenangan menyimpan hitungan kejadian. Begitu kita menghapus ukuran hasil, selisih sebesar 4,5R antara kedua deret tidak lagi terlihat.

</details>

## 5. Berapa rata-rata untuk satu keputusan yang terisi?

Bayangkan kita membagi total setiap deret merata ke delapan transaksi. A menghasilkan 2,5 ÷ 8 = **+0,3125R** per transaksi. B menghasilkan −2 ÷ 8 = **−0,25R**.

Kita memakai rata-rata hasil bersih ini sebagai estimasi **expectancy** dari sampel. Nilai itu mendeskripsikan delapan kejadian di tabel. Kamu tidak akan menemukan satu baris A yang persis menghasilkan 0,3125R. Transaksi kesembilan juga tidak diwajibkan menghasilkan angka tersebut.

<details>
<summary>Periksa lewat rata-rata menang dan rugi</summary>

Pada A, rata-rata kemenangan 6,5 ÷ 4 = 1,625R. Rata-rata rugi sebesar 1R. Setengah transaksi memberi kontribusi positif dan setengah negatif. Hitung 0,5 × 1,625 − 0,5 × 1 = 0,3125R.

Pada B, rata-rata kemenangan 0,5R. Dengan bobot yang sama, hasilnya 0,25 − 0,5 = −0,25R.

Bila ada hasil impas, pakai proporsi menang dan rugi masing-masing terhadap seluruh transaksi selesai. Bagian impas memberi kontribusi nol. Cara paling mudah untuk memeriksa ulang tetap jumlahkan semua R lalu bagi jumlah baris yang memenuhi.

</details>

Kalau satu R bernilai 23,50 USD pada satu transaksi dan 16 USD pada transaksi lain, jangan mengalikan total R dengan salah satu angka itu untuk menebak total uang. Simpan perubahan uang masing-masing secara terpisah. Deret yang kita ukur sekarang adalah deret R.

## 6. Seberapa dalam turunnya?

Geser kertas dari atas ke bawah. Setiap selesai satu baris, catat jumlah R sejauh itu. Di kolom sebelahnya simpan nilai tertinggi yang **sudah pernah dicapai**, termasuk titik awal nol. Selisih puncak dengan nilai sekarang adalah kedalaman drawdown. Kita tulis sebagai angka positif.

Coba mulai dari deret B. Sesudah dua transaksi jumlahnya +1R. Pada transaksi kelima tinggal −2R. Berapa jarak yang harus ditempuh untuk kembali ke puncak tadi?

<details>
<summary>Buka jalur kumulatif kedua deret</summary>

| Ke | Total A | Total B | Turun B |
|---|---:|---:|---:|
| 0 | 0 | 0 | 0 |
| 1 | 2 | 0,5 | 0 |
| 2 | 1 | 1 | 0 |
| 3 | 2,5 | 0 | 1 |
| 4 | 1,5 | −1 | 2 |
| 5 | 2,5 | −2 | 3 |
| 6 | 1,5 | −1,5 | 2,5 |
| 7 | 3,5 | −1 | 2 |
| 8 | 2,5 | −2 | 3 |

Deret B perlu naik 3R dari −2 ke +1. Penurunan terdalamnya **3R**. Deret A beberapa kali turun 1R dari puncak yang berlaku. Penurunan terdalam A **1R**.

Kita mengukur hasil kumulatif saat posisi selesai. Perjalanan harga selama posisi masih terbuka dan persentase penurunan equity akun memerlukan data lain.

</details>

## 7. Saya pindahkan empat kartu

Ambil angka A yang sama dan letakkan keempat pemenangnya dahulu. Urutan baru +2, +1,5, +1, +2, −1, −1, −1, −1.

Puncak sekarang 6,5R pada baris keempat. Akhirnya tetap 2,5R. Drawdown terdalam menjadi **4R**. Win rate dan rata-rata tidak berubah. Inilah alasan kita tidak mengurutkan jurnal berdasarkan besar keuntungan untuk menghitung drawdown. Simpan urutan aslinya. Pengacakan tadi hanya percobaan untuk melihat pengaruh urutan.

## Praktik · satu impas dan satu keputusan menunggu

Pada minggu simulasi lain ada tujuh catatan berurutan.

| Catatan | Hasil |
|---|---:|
| A | −1R |
| B | +2R |
| C | 0R, posisi selesai |
| D | WAIT, tanpa entry |
| E | −1R |
| F | −1R |
| G | +1,5R |

Tulis jumlah transaksi yang masuk hitungan, win rate, hasil total, expectancy dan drawdown terdalam. Jangan menghapus posisi impas hanya karena hasilnya sama dengan nol.

<details>
<summary>Periksa lima jawaban</summary>

1. Enam transaksi selesai. D hanya pengamatan.
2. Dua menang dari enam, sekitar **33,33%**.
3. Total +0,5R.
4. Rata-rata +0,5 ÷ 6 ≈ **+0,0833R**.
5. Dari titik awal nol, deret kumulatifnya −1, +1, +1, 0, −1, +0,5. Puncak +1 turun ke −1 sehingga maksimum **2R**.

Target empat dari lima. Jika kamu mendapat 40%, kembalikan baris C. Jika kamu mendapat sekitar 28,57%, pindahkan D ke tabel keputusan. Kalau drawdown hanya 1R, periksa apakah kamu menghitung jarak dari puncak sebelumnya atau hanya dari nol.

</details>

## Uji paham Bab 69

**1.** Dua deret sama-sama menang 50%. Apa yang masih diperlukan untuk membandingkan rata-rata hasil?

- **A.** Nama sesi saja.
- **B.** Besar hasil bersih tiap transaksi.
- **C.** Warna tiap candle.

<details>
<summary>Periksa 1</summary>

**B.** Jumlah menang tidak menyatakan ukuran kemenangan dan kerugian.

</details>

**2.** Bagaimana memperlakukan posisi selesai 0R dalam definisi latihan ini?

- **A.** Masuk penyebut, tidak menambah kemenangan.
- **B.** Dihapus dari seluruh hitungan.
- **C.** Selalu dianggap menang.

<details>
<summary>Periksa 2</summary>

**A.** Ada transaksi yang benar-benar selesai.

</details>

**3.** Puncak +3R, total sekarang −1R. Berapa kedalaman saat ini?

- **A.** 1R.
- **B.** 2R.
- **C.** 4R.

<details>
<summary>Periksa 3</summary>

**C.** Jarak dari +3 ke −1 adalah empat.

</details>

**4.** Apa yang dapat berubah saat urutan hasil sama disusun ulang?

- **A.** Jumlah positif.
- **B.** Drawdown terdalam.
- **C.** Total hasil.

<details>
<summary>Periksa 4</summary>

**B.** Jalur menuju hasil akhir bergantung pada urutan.

</details>

**5.** Apakah rata-rata sampel menentukan hasil transaksi berikutnya?

- **A.** Tidak, ia merangkum hasil yang sudah diamati.
- **B.** Ya, nilainya selalu tepat.
- **C.** Ya, sesudah satu rugi.

<details>
<summary>Periksa 5</summary>

**A.** Kesimpulan juga bergantung pada cara memilih sampel.

</details>

Target teori empat dari lima. Sebelum membuka Bab 70, bayangkan kamu hanya mengirim delapan transaksi terbaik dari seratus kesempatan. Apakah hitungan yang benar masih bisa memberi gambaran yang keliru?

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Gunakan hasil bersih gabungan dari [advancePosition](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js). Konvensi khusus latihan adalah deret R tertutup, puncak awal nol, drawdown sebagai kedalaman positif, serta semua transaksi selesai termasuk BE dalam penyebut. Gunakan presisi penuh sebelum pembulatan.

</details>
