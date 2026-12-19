# Bab 53 · Break-Even Setelah Biaya

[Belajar](../ACADEMY_CURRICULUM.md) · Level 7 · Risiko dan pengelolaan posisi · Break even dan biaya

## 1. Dua arti kembali ke modal
Entry BUY 2.400 dan keluar di harga yang sama menghasilkan selisih harga nol. Jika biaya yang belum tercakup sebesar 0,35 per ounce, hasil bersih masih negatif. Untuk sisa posisi setelah TP1, model memperkirakan **BE BUY** pada entry ditambah biaya dan **BE SELL** pada entry dikurangi biaya.

## 2. Periksa arah dengan menghitung hasil
BUY dari 2.400 ke 2.400,35 menghasilkan 0,35 sebelum biaya. SELL dari 2.400 ke 2.399,65 juga menghasilkan 0,35. Kurangi biaya model dan keduanya kembali ke nol.

Pisahkan hasil bagian yang sudah ditutup dari perkiraan BE sisa volume. Harga fill dapat berbeda dari harga stop sehingga hasil riil perlu dicatat tersendiri.

## 3. Kalau keluar di harga masuk, ke mana biaya pergi?

> Simulasi XAU/USD, WITA. Lanjutkan layar kanan [Bab 52](52-partial-close.md). Pada 14.30 dari BUY 0,10 lot sudah ditutup 0,05 di TP1. Hasil bagian pertama 18,25 USD. Masih ada lima troy ounce.

Kita punya dua baris di buku catatan. Baris pertama sudah selesai. Saya lingkari 18,25 USD dan menutupnya dengan secarik kertas. Hari ini kita hanya perlu menjawab satu pertanyaan tentang baris kedua.

Di harga berapa lima troy ounce yang tersisa dapat keluar dengan perkiraan hasil bersih **nol**?

Kalau kamu langsung menjawab 2.400,00, coba lakukan satu transaksi kecil di atas kertas. Masuk di 2.400,00 dan keluar di 2.400,00. Perubahan harga nol. Biaya 0,35 per troy ounce. Berapa nilai yang bisa kamu tulis di baris kedua?

## 4. Mulai dari satu troy ounce

Untuk BUY, potensi hasil per unit di model berasal dari harga keluar dikurangi harga masuk, kemudian dikurangi biaya. Di harga masuk, kita mendapat nol dikurangi 0,35. Jadi masih ada beban 0,35. Lima unit menyisakan **−1,75 USD**.

Geser garis keluar ke atas sedikit demi sedikit. Cari baris pertama yang tepat mengimbangi beban itu.

| Keluar BUY | Gerak per unit | Net 5 unit |
|---|---:|---:|
| 2.400,00 | 0,00 | −1,75 |
| 2.400,20 | +0,20 | −0,75 |
| 2.400,35 | +0,35 | 0,00 |
| 2.400,50 | +0,50 | +0,75 |

Di 2.400,35 hasil per unit 0,35 − 0,35 = 0. Sekarang kamu bisa membuka label SL yang tertutup pada akhir bab sebelumnya. Di sanalah Mapping menempatkan **break even** atau BE dengan estimasi biaya untuk sisa BUY.

Angka 1,75 tadi dalam USD untuk seluruh sisa posisi. Jangan menambahkan 1,75 ke harga 2.400,00. Garis harga di chart masih memakai USD per troy ounce. Jika perlu, bagi lagi 1,75 dengan lima sebelum memindahkan garis.

## 5. Buka kertas penutup

Kita gabungkan dua bagian. Jika sisa posisi keluar persis pada BE model, bagian pertama sudah menghasilkan 18,25 USD dan bagian kedua nol. Hasil gabungan **18,25 USD**, sekitar 0,78R dari risiko awal 23,50 USD.

Seandainya harga keluar sisa tepat 2.400,00, posisi secara keseluruhan masih menghasilkan 16,50 USD. Kalau kamu hanya melihat total positif, mudah menyebut keduanya sama-sama aman. Begitu kita memisahkan kedua baris, terlihat perbedaan 1,75 USD.

Jadi waktu kamu menulis “kena BE” di jurnal, saya ingin tahu bagian mana yang keluar, berapa volume yang tersisa sebelumnya dan berapa hasil bersihnya. Label singkat saja tidak menceritakan hasil satu transaksi penuh.

## 6. Kapan garis itu mulai berlaku?

Putar kembali M5 yang ditutup 14.30. High 2.404,20 telah mencapai TP1. Low 2.403,10 masih di atas 2.400,35. Di tiket ini TP2 ada di 2.407,50.

Dalam satu pembaruan, model mencatat penutupan setengah dan menggeser SL sisa ke **entry ditambah biaya**. Kita tidak menunggu satu pola baru untuk pemindahan pertama ini. Pola struktur akan kita perlukan ketika ingin memajukannya lagi.

Sekarang coba kembali ke layar kiri yang TP2-nya kosong. Berapa volume yang bisa kamu lindungi dengan garis BE?

<details>
<summary>Buka daftar posisi dua layar</summary>

Layar kiri sudah menyelesaikan 100% di TP1. Tidak ada sisa yang memerlukan BE. Layar kanan masih memiliki 0,05 lot. Pada transaksi nyata, perubahan yang perlu kamu pastikan ada di posisi broker. Panduan di layar Mapping belum membuktikan bahwa perubahan SL diterima broker.

</details>

## 7. Dua candle yang sama-sama mengenai garis

Buka dua kemungkinan M5 14.30–14.35 sesudah partial. Keduanya memiliki high 2.403,90, low 2.399,80 dan close 2.401,10. Yang saya bedakan hanya open.

| Jalur | Open | SL sisa |
|---|---:|---:|
| A | 2.403,80 | 2.400,35 |
| B | 2.400,00 | 2.400,35 |

Di jalur B ada lompatan antara close sebelumnya dan harga pembukaan baru. Sebelum membuka hasil, tulis harga keluar model yang kamu duga untuk keduanya.

<details>
<summary>Bandingkan harga keluar yang dipakai replay</summary>

A membuka di atas SL dan low melewatinya. Replay menghitung keluar di 2.400,35. Bagian sisa nol, total sekitar 0,7766R.

B membuka di bawah SL BUY. Untuk keadaan ini model menggunakan open yang lebih buruk, **2.400,00**. Bagian sisa −1,75 USD dan total 16,50 USD atau sekitar 0,7021R.

Keduanya bisa berakhir dengan catatan SL tersentuh. Kita harus membaca harga keluar yang dipakai. Label BE menggambarkan tujuan pemindahan SL dengan asumsi biaya tertentu. Harga pengisian dan biaya aktual bisa berbeda.

</details>

Ada juga kemungkinan dalam satu M5 tertutup harga mencapai TP1 sekaligus rentangnya melewati BE yang baru. Kalau kita hanya punya OHLC, kita mungkin tidak tahu kapan low terjadi relatif terhadap TP1. Dalam replay, saat syarat pemeriksaan BE pada candle partial terpenuhi, sisa dapat dianggap keluar pada candle itu juga. Tulis bahwa ini asumsi simulasi. Jangan mengarang rekaman detik demi detik.

## Praktik SELL · pilih tanda sebelum berhitung

Kembali ke tiket SELL 0,12 lot dari Bab 52. Entry 2.530,00, TP1 2.526,00. Sudah ditutup 0,06 lot. Masih ada enam troy ounce menuju TP2. Biaya model 0,35. Hasil bagian pertama 21,90 USD.

Tentukan ke arah mana harga harus bergerak dari entry agar SELL mendapatkan 0,35. Tulis BE, posisi garis itu terhadap harga saat TP1, hasil sisa jika keluar tepat di BE, dan total jika ternyata sisa keluar di 2.530,00.

<details>
<summary>Periksa lima jawaban SELL</summary>

1. Harga perlu lebih rendah 0,35 dari entry agar SELL memperoleh gerak positif sebesar biaya.
2. BE SELL = 2.530,00 − 0,35 = **2.529,65**.
3. Garis itu masih di atas TP1 2.526,00. Ketika harga kembali naik dari TP1, ia bisa mencapai SL sisa.
4. Pada 2.529,65, hasil enam unit adalah (0,35 − 0,35) × 6 = nol. Total tetap 21,90 USD.
5. Pada 2.530,00, sisanya −2,10 USD. Total menjadi **19,80 USD**.

Target empat dari lima. Jika kamu memilih 2.530,35, uji satu unit. Entry dikurangi harga keluar sudah negatif 0,35 sebelum biaya. Sesudah biaya hasilnya negatif 0,70 per unit. Coba ulangi memakai biaya 0,20 dan tunjukkan mengapa 2.529,80 memberi nol.

</details>

## Uji paham Bab 53

**1.** Bagian apa yang diharapkan impas pada BE sesudah partial?

- **A.** Semua transaksi hari itu.
- **B.** Seluruh saldo.
- **C.** Sisa posisi berdasarkan biaya model.

<details>
<summary>Periksa 1</summary>

**C.** Hasil bagian pertama sudah dicatat terpisah.

</details>

**2.** BUY 2.450,00, biaya 0,30. Di mana BE model?

- **A.** 2.449,70.
- **B.** 2.450,30.
- **C.** 2.450,00.

<details>
<summary>Periksa 2</summary>

**B.** BUY memerlukan kenaikan sebesar biaya per unit.

</details>

**3.** Ketika TP1 merupakan tujuan tunggal, apa yang terjadi dengan SL sisa?

- **A.** Tidak ada sisa yang perlu dilindungi.
- **B.** Dipindah dua kali.
- **C.** Dipindah ke TP2.

<details>
<summary>Periksa 3</summary>

**A.** Seluruh volume telah selesai pada model.

</details>

**4.** Mengapa hasil sisa dapat negatif walaupun garis BE sudah dipasang?

- **A.** BE selalu menjamin laba.
- **B.** Harga keluar atau biaya dapat berbeda dari asumsi.
- **C.** Volume selalu bertambah saat partial.

<details>
<summary>Periksa 4</summary>

**B.** Pada contoh lompatan, replay memakai open yang lebih buruk dari SL.

</details>

**5.** Biaya per troy ounce tetap sama. Jika volume sisa dua kali lebih besar, bagaimana jarak BE dari entry?

- **A.** Dua kali lipat.
- **B.** Setengahnya.
- **C.** Tetap sama.

<details>
<summary>Periksa 5</summary>

**C.** Jumlah uang berubah mengikuti volume. Tambahan harga per unit tetap.

</details>

Target teori empat dari lima, terpisah dari praktik SELL.

## Jangan buka kedua akhir tadi

Kembalikan posisi BUY ke 14.30 tepat setelah partial. SL sisa 2.400,35, TP2 2.407,50. Hapus dua kemungkinan keluar. Di jalur baru nanti harga membuat low lebih tinggi. Apakah kamu langsung menaikkan SL begitu melihat low itu? Di Bab 54 kita tunggu sampai ada bukti tentang puncak di antara dua low.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Periksa [advancePosition](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js) dan [panduan broker](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-screen.js). Uji gap sesudah partial dengan OHLC historis. Pada candle partial sisi BUY, jika SL lama tidak terkena, low mencapai BE baru dan open masih di bawah TP2, replay memproses SL sisa sebelum melanjutkan ke TP2. Cerminkan untuk SELL. Bedakan riwayat tertutup dari pembaruan harga berjalan. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
