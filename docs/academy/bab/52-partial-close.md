# Bab 52 · Partial Close di TP1

[Belajar](../ACADEMY_CURRICULUM.md) · Level 7 · Risiko dan pengelolaan posisi · Partial close

## 1. Berapa banyak yang masih terpapar risiko?
Ketika tersedia TP1 dan TP2, simulasi menutup separuh volume di TP1. Separuh sisanya mengikuti aturan pengelolaan lanjutan. Jika TP1 menjadi satu-satunya sasaran, model menutup seluruh volume di sana.

## 2. Menghitung hasil dari bobot volume
Misalkan 10 ounce terbagi rata. Lima ounce pertama menghasilkan 3 USD bersih per ounce. Lima sisanya keluar dengan hasil bersih nol. Totalnya 15 USD, setara 1,50 USD per ounce dari ukuran awal.

Di jurnal, simpan kedua harga keluar di bawah satu identitas transaksi. Menghitung masing-masing bagian sebagai transaksi penuh akan mengubah statistik kemenangan dan risiko.

## 3. Di TP1, berapa yang masih terbuka?

> Simulasi XAU/USD, WITA. Posisi BUY dari [Bab 51](51-position-sizing.md) sudah terbuka pada 14.10 di 2.400,00. Volume 0,10 lot, satu lot 100 troy ounce. Biaya 0,35 per troy ounce dan SL awal 2.398,00.

Saya letakkan dua HP berdampingan. Harga di keduanya sama. Volume sama. Pada pukul 14.30 keduanya menampilkan TP1 tersentuh. Di satu layar pemantauan selesai. Di layar sebelah masih ada setengah posisi.

Kalau kamu ingin tahu kenapa, ke bagian mana kamu akan melihat lebih dulu?

Jangan buka candle sesudah 14.30. Kita bisa menjawabnya dari tiket yang sudah dibuat dua puluh menit lalu.

## 4. Buka catatan sebelum entry

| Bagian tiket | Kiri | Kanan |
|---|---:|---:|
| Volume awal | 0,10 | 0,10 |
| TP1 | 2.404,00 | 2.404,00 |
| TP2 | Kosong | 2.407,50 |

Pada tiket kiri tidak ada level utama valid berikutnya. Pada tiket kanan ada. Kedua daftar ini berasal dari dua kasus simulasi terpisah. Sebelum melihat harga mencapai tujuan, tulis rencana untuk tiap layar. Berapa yang akan ditutup dan berapa yang akan tetap berada di pasar?

<details>
<summary>Geser penutup kolom TP2</summary>

Di kiri, tujuan tunggal berarti kita menyelesaikan **100%** volume di TP1. Tutup 0,10 dan sisa nol.

Di kanan, ada tujuan lanjutan. Model menutup **50%** di TP1. Setengah dari 0,10 adalah 0,05. Masih ada 0,05 untuk dikelola. Bagian tersisa sering disebut runner. Menutup sebagian volume ini disebut **partial close**.

Kalau kamu membagi keduanya, lihat lagi tiket kiri. Ke level utama mana sisa posisi itu seharusnya diarahkan? Kita tidak punya dasar untuk mengisi kolom tersebut.

</details>

## 5. Apa yang terjadi selama lima menit terakhir?

Kedua posisi masih utuh pada 14.25. Belum ada sentuhan SL maupun TP1. Buka satu candle.

| M5 pukul 14.25–14.30 | Harga |
|---|---:|
| Open | 2.403,40 |
| High | 2.404,20 |
| Low | 2.403,10 |
| Close | 2.403,80 |

Perhatikan close yang kembali di bawah TP1. Kalau kita memakai aturan break MSS pada kejadian ini, kita akan menunggu harga menutup di atas garis. Apakah itu yang kita perlukan untuk mengetahui target sudah tercapai dalam simulasi?

<details>
<summary>Tampilkan high dan garis target saja</summary>

High 2.404,20 sudah melewati 2.404,00. Model menghitung sentuhan di harga target. Low jauh di atas SL awal dan batas perlindungan sisa yang akan kita hitung. Tidak ada pertentangan urutan pada candle ini.

Pada replay M5 kita menyimpan kejadian ketika data lengkap tersedia pukul 14.30. Dari OHLC kita tidak mengetahui detik persis saat high terjadi. Model juga tidak memberi tambahan 0,20 kepada bagian yang ditutup hanya karena wick mencapai lebih jauh.

</details>

## 6. Berapa uang yang benar-benar sudah dicatat model?

Kamu sudah menghitung hasil bersih di TP1 sebesar 3,65 per troy ounce. Sekarang tulis **jumlah yang ditutup** di sebelah angka itu. Jangan memakai jumlah awal untuk kedua layar.

- Kiri menutup 10 troy ounce. Hasil simulasi yang sudah direalisasikan 10 × 3,65 = **36,50 USD**.
- Kanan menutup 5 troy ounce. Hasil yang sudah direalisasikan 5 × 3,65 = **18,25 USD**.

Pada layar kanan ada lima troy ounce lain yang belum selesai. Nilainya dapat berubah. Kita belum berhak memasukkan hasil di TP2 ke kolom yang sudah direalisasikan. Kita juga tidak mengulang beban untuk seluruh sepuluh troy ounce ketika nanti menghitung hasil bagian terakhir. Setiap bagian membawa biaya per unitnya sendiri.

Coba bandingkan keduanya terhadap risiko awal 23,50 USD. Kita sebut satu kali risiko awal itu **1R**. Pada layar kiri 36,50 ÷ 23,50 ≈ 1,55R. Pada layar kanan baru 18,25 ÷ 23,50 ≈ 0,78R yang direalisasikan.

Mengapa pembaginya masih 23,50 padahal tinggal setengah posisi? Kita sedang menilai kontribusi setiap bagian terhadap satu keputusan awal. Kalau setelah menutup separuh kamu juga membagi dua penyebutnya, hasil separuh itu terlihat seperti hasil satu posisi penuh.

## 7. Coba masukkan 0,045

Sekarang geser waktu kembali ke pemeriksaan **sebelum** entry. Simbol latihan menerima volume minimum 0,01 lot dengan langkah 0,01. Posisi 0,09 masih mungkin memenuhi batas risiko, tetapi coba bagi dua.

| Usulan tutup | Sisa | Apa yang perlu diperiksa? |
|---|---:|---|
| 0,045 | 0,045 | Apakah ada langkah ini? |
| 0,04 | 0,05 | Apakah keduanya sama? |
| 0,05 | 0,04 | Apakah keduanya sama? |

<details>
<summary>Coba tekan tambah dari 0,04</summary>

Setelah 0,04 langsung 0,05. Setengah persis 0,045 tidak tersedia. Dua pembagian lain memakai angka yang tersedia tetapi proporsinya berubah. Jangan mencatat salah satunya sebagai pelaksanaan 50% yang tepat.

Dalam simulasi berbasis pecahan, mesin bisa mencatat separuh tanpa mengetahui langkah lot broker. Sebelum mengandalkan pembagian itu pada tiket, periksa volume yang bisa ditutup **dan** volume yang bisa tersisa.

Bila 0,09 adalah batas atas latihan, 0,08 dapat dibagi menjadi 0,04 dan 0,04. Uji kembali seluruh syarat termasuk risiko, yang di kartu awal menjadi 8 × 2,35 = 18,80 USD. Jangan menaikkan ke 0,10 jika itu melampaui batas. Jika tidak ada pembagian yang memenuhi, tandai keterbatasannya sebelum membuka posisi.

</details>

Perhatikan contoh paling kecil. Volume 0,01 memenuhi minimum untuk satu posisi. Separuhnya 0,005 berada di bawah minimum latihan. Lolos pada saat membuka belum tentu cukup untuk menjalankan rencana pengelolaan.

## Praktik · periksa catatan temanmu

Simulasi SELL 0,12 lot dengan kontrak 100 troy ounce per lot. Minimum dan langkah 0,02 lot. TP1 2.526,00, TP2 2.521,00. Posisi sudah terbuka di 2.530,00. Biaya 0,35 per troy ounce. M5 berikut mencatat low 2.525,90 dan close 2.526,40. SL awal dan SL perlindungan sisa tidak tersentuh.

Catatan temanmu berbunyi, “Masih menunggu close di bawah TP1. Kalau sudah tutup, saya masukkan hasil 43,80 USD, lalu saya sisakan 0,06.”

Perbaiki bukti sentuhan, volume tutup, kelayakan sisa, hasil yang sudah terealisasi dan jawaban bila TP2 memang kosong sejak awal.

<details>
<summary>Tinjau lima bagian catatan</summary>

1. Low sudah mencapai TP1. Dalam model kita tidak menunggu close melewatinya.
2. Karena ada TP2, tutup 0,06 lot di TP1.
3. Sisa 0,06 memenuhi minimum dan merupakan tiga langkah 0,02. Bagian yang ditutup juga sah.
4. Enam troy ounce × 3,65 = **21,90 USD** direalisasikan. Hasil sisa belum diketahui.
5. Tanpa TP2, seluruh 0,12 selesai di TP1 dan model mencatat 43,80 USD. Tidak ada runner.

Target empat dari lima. Kalau jumlah uangmu dua kali lebih besar, tulis dulu berapa troy ounce yang benar-benar keluar. Kalau salah pada langkah, ulangi dengan posisi 0,10 dan langkah 0,02. Separuhnya 0,05 tidak tersedia.

</details>

## Uji paham Bab 52

**1.** Informasi apa yang menentukan apakah model menyisakan posisi sesudah TP1?

- **A.** Warna candle.
- **B.** Jarak wick sesudah TP1.
- **C.** Ketersediaan TP2 yang valid pada tiket.

<details>
<summary>Periksa 1</summary>

**C.** Tujuan tunggal menyelesaikan seluruh posisi.

</details>

**2.** Kontrak 100 troy ounce per lot, bagian ditutup 0,04 lot. Berapa unit yang direalisasikan?

- **A.** Empat troy ounce.
- **B.** Empat puluh troy ounce.
- **C.** Seluruh kontrak.

<details>
<summary>Periksa 2</summary>

**A.** Kalikan 0,04 dengan 100.

</details>

**3.** Mengapa 0,09 sulit dibagi rata pada langkah 0,01?

- **A.** Terlalu besar untuk semua akun.
- **B.** Setengahnya berada di antara dua langkah sah.
- **C.** Harus dipindah ke TP2.

<details>
<summary>Periksa 3</summary>

**B.** Angka 0,045 tidak tersedia.

</details>

**4.** Apa penyebut saat menghitung kontribusi partial terhadap hasil transaksi dalam R?

- **A.** Risiko awal seluruh posisi.
- **B.** Nilai target kedua.
- **C.** Saldo sesudah partial.

<details>
<summary>Periksa 4</summary>

**A.** Gunakan dasar yang sama untuk setiap bagian transaksi.

</details>

**5.** Panduan Mapping mencatat TP1. Bagaimana mengetahui berapa lot yang sungguh masih terbuka di broker?

- **A.** Anggap selalu setengah.
- **B.** Tunggu TP2.
- **C.** Periksa catatan eksekusi dan posisi broker.

<details>
<summary>Periksa 5</summary>

**C.** Panduan pengelolaan dan pengisian broker harus dibedakan.

</details>

Catat teori dan praktik terpisah dengan sasaran empat dari lima masing-masing.

## Sisakan layar kanan

Pukul 14.30 pada layar kanan, model sudah mencatat partial dan menyesuaikan SL untuk sisa 0,05 lot. Saya sembunyikan angka SL barunya. Kalau kamu menulis tepat 2.400,00 dan harga kembali ke sana, siapa yang menanggung biaya 0,35 untuk tiap troy ounce tersisa? Di Bab 53 kita hitung selisihnya.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Bandingkan dua keluaran [advancePosition](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js) untuk TP2 kosong dan 2.407,50. Saat partial, event TP1 dan BREAKEVEN terjadi pada langkah yang sama. Menutup label BE untuk latihan tidak menunda penerapan model. Gunakan [panduan posisi](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-screen.js) dan [ketentuan volume simbol MQL5](https://www.mql5.com/en/book/automation/symbols/symbols_volume). Persentase model dan lot aktual disimpan terpisah. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
