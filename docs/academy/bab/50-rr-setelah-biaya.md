# Bab 50 · Risk–Reward Setelah Biaya

[Belajar](../ACADEMY_CURRICULUM.md) · Level 7 · Risiko dan pengelolaan posisi · RR setelah biaya

## 1. Mengapa biaya muncul di kedua sisi rasio?
Bandingkan dua kemungkinan untuk transaksi yang sama. Jika TP1 tercapai, biaya mengurangi hasil. Jika SL tercapai, biaya menambah kerugian. Masing-masing jalur menanggung biaya sekali.

**RR net = (jarak TP1 − biaya) ÷ (jarak SL + biaya)**

## 2. Berapa jarak minimum ke target?
Risiko harga 2,00 dan biaya 0,35 menghasilkan risiko net 2,35. Untuk mencapai 1,5R, hasil bersih perlu 3,525. Tambahkan biaya kembali sehingga jarak kotor minimum **3,875**. Jika harga bergerak per 0,01, jarak 3,87 gagal dan 3,88 lolos.

Gunakan pengujian ini pada level likuiditas yang tersedia. Bila spread sudah tercermin dalam harga eksekusi, pisahkan komponen yang masih perlu ditambahkan.

## 3. Dua dolar ke SL, empat dolar ke target

> Tiket simulasi XAU/USD dari [Bab 49](49-tp-berbasis-liquidity.md). Semua harga dan biaya latihan dalam USD per troy ounce. Kita membandingkan hasil model pada dua kemungkinan akhir sebelum menentukan ukuran posisi.

Ambil selembar kertas. Di tengahnya tulis **BUY 2.400,00**. Dua baris di bawahnya tulis SL 2.398,00. Empat baris di atasnya tulis TP1 2.404,00. Ada juga level utama berikut di 2.407,50. Biarkan level terakhir itu di luar kertas sebentar.

Saya bertanya berapa kali jarak ke tujuan dibandingkan jarak ke batas risiko. Kamu menjawab dua kali. Sekarang saya mengganti satu kata. Berapa kali **hasil bersih** di tujuan dibandingkan kerugian bersih di batas risiko?

Kalau kamu masih menjawab dua kali, mari kita selesaikan transaksi yang sama dalam dua salinan.

## 4. Satu biaya untuk setiap kemungkinan akhir

Buka kartu biaya Mapping. Pada contoh ini kita mulai dengan estimasi bawaan.

| Komponen | USD per troy ounce |
|---|---:|
| Spread | 0,25 |
| Slippage | 0,10 |
| Komisi | 0,00 |
| Jumlah | 0,35 |

Kamu sudah mengenal spread dari [Bab 02](02-bid-ask-spread-pip-dan-point.md). Slippage di sini adalah taksiran selisih eksekusi yang merugikan dalam model. Komisi nol adalah angka latihan. Pengaturan bisa berbeda. Untuk contoh ini seluruh jarak awal diukur dari harga acuan yang belum memasukkan biaya tersebut.

Lipat kertas tepat di garis entry. Buka bagian bawah dahulu.

**Jika SL tercapai**, perubahan harga melawan BUY sebesar 2.400,00 − 2.398,00 = 2,00. Setelah beban 0,35, hasilnya negatif 2,35. Kolom risiko memakai besar kerugian itu, **2,35**.

Balik lipatan.

**Jika TP1 tercapai**, perubahan harga mendukung BUY sebesar 2.404,00 − 2.400,00 = 4,00. Setelah biaya, potensinya tinggal **3,65**.

Kenapa 0,35 muncul di kedua bagian kertas? Karena kita sedang membandingkan dua kemungkinan. Setiap salinan menyelesaikan transaksi sekali. Menambahkan biaya lagi pada hasil salah satu salinan akan menghitungnya dua kali.

## 5. Bagi dua angka yang benar

Di Mapping, RR net untuk pemeriksaan ini membagi potensi hasil bersih menuju TP1 dengan risiko bersih.

**3,65 ÷ 2,35 = 1,55319…**

Jadi potensi hasil ke TP1 sekitar 1,55 kali risiko. Tiket ini lolos ambang 1,5 untuk pemeriksaan rasio. Kita belum menyatakan seberapa sering target akan tercapai. Dua tiket dengan angka RR yang sama dapat berakhir berbeda.

Coba bandingkan dengan tiga catatan berikut. Mana yang paling mirip dengan caramu menghitung tadi?

| Catatan | Hitungan | Hasil |
|---|---|---:|
| I | 4,00 ÷ 2,00 | 2,00 |
| II | 3,65 ÷ 2,00 | 1,825 |
| III | 3,65 ÷ 2,35 | 1,553… |

<details>
<summary>Telusuri selisihnya dari sisi SL</summary>

I memakai jarak mentah di kedua sisi. II sudah benar ketika memperkecil hasil di target. Sekarang lihat apa yang terjadi jika transaksi itu rugi. Ada beban yang tetap harus masuk pada salinan rugi. Hanya III yang sudah memakai kedua akhir bersih.

Kalau hitunganmu 2,35 ÷ 3,65, kamu sudah punya kedua angka yang tepat. Tukar urutan pembagiannya. Yang ingin kita ukur adalah berapa hasil untuk setiap satu unit risiko.

</details>

## 6. Geser satu garis sejauh 0,20

Pada salinan baru, liquidity valid terdekat ternyata 2.403,80. Semua angka lain tetap. Jangan menyentuh SL. Hitung hasil bersih yang tersisa dan bandingkan dengan 1,5 kali risiko.

<details>
<summary>Periksa tanpa membulatkan rasio dulu</summary>

Hasil bersih 3,80 − 0,35 = **3,45**. Risiko tetap 2,35. Agar lolos, hasil bersih minimal 1,5 × 2,35 = 3,525. Jadi kita sudah tahu 3,45 kurang sebelum membuka kalkulator pembagian.

RR net 3,45 ÷ 2,35 ≈ **1,4681**. Tolak harga entry ini. Jika kamu tergoda memakai 2.407,50, buka kembali urutan tujuan Bab 49. Level lanjutan tidak menggantikan pemeriksaan TP1.

</details>

Sekarang kembalikan target 2.404,00 dan ganti biaya. Kerjakan sebagai dua evaluasi baru dengan harga acuan sama.

| Biaya | Hasil net | Risiko net | RR net |
|---|---:|---:|---:|
| 0,40 | 3,60 | 2,40 | 1,5000 |
| 0,41 | 3,59 | 2,41 | 1,4896… |

Satu sen di sini mengubah keputusan. Baris pertama tepat memenuhi ambang. Baris kedua gagal. Jangan memeriksa kelayakan dari tampilan yang hanya menyisakan satu angka di belakang koma. Keduanya bisa terlihat 1,5.

## 7. Sebelum memasukkan angka ke kalkulator

Coba saya berikan tiket BUY dengan SL 2.402,00 dan entry 2.400,00. Kalau kamu langsung mengambil selisih mutlak, hasilnya tetap 2,00. Apa yang salah?

SL awal pada contoh BUY berada di sisi yang salah. Periksa urutannya lebih dulu. Untuk BUY, SL awal di bawah entry dan TP1 di atas. Untuk SELL, TP1 di bawah entry dan SL awal di atas. Periksa juga biaya tidak negatif dan semua input tersedia dalam satuan yang sama. Nilai kosong tidak boleh diam-diam diubah menjadi biaya nol.

Ada satu hal lagi ketika kamu membandingkan simulasi dengan riwayat broker. Misalnya catatan BUY menggunakan harga masuk Ask dan harga keluar Bid yang benar-benar terisi. Selisih kedua harga itu sudah mencerminkan perbedaan sisi kuotasi saat transaksi. Jangan mengurangi spread model sekali lagi dari selisih aktual tersebut. Lihat biaya apa yang benar-benar belum tercakup. Simpan hasil model dan hasil riil dalam kolom berbeda.

## Praktik · dua estimasi untuk SELL

Simulasi SELL 2.530,00, SL 2.532,00, TP1 2.526,00. Pada kartu pertama, spread 0,22, slippage 0,09 dan biaya komisi yang sudah disetarakan 0,05 per troy ounce untuk transaksi ini. Di kartu kedua hanya spread berubah menjadi 0,31.

Tulis urutan harga, jumlah biaya tiap kartu, risiko net, hasil net dan dua keputusan. Lakukan sendiri sebelum membuka angka di bawah.

<details>
<summary>Bandingkan dua kolom SELL</summary>

| Pemeriksaan | Kartu pertama | Kartu kedua |
|---|---:|---:|
| Jarak ke SL dan TP1 | 2,00 dan 4,00 | 2,00 dan 4,00 |
| Biaya | 0,36 | 0,45 |
| Risiko net | 2,36 | 2,45 |
| Potensi hasil net | 3,64 | 3,55 |
| RR dan keputusan | 1,5424 lolos | 1,4490 gagal |

Satu poin per baris benar pada kedua kartu. Target empat dari lima. Bila hasilmu negatif sejak menghitung jarak, mulai dari SELL. Harga turun menuju TP1 sehingga jarak hasil adalah entry dikurangi TP1. Jarak risiko adalah SL dikurangi entry.

Kalau kamu menerima kartu kedua, hitung berapa hasil minimum untuk risiko 2,45. Kamu memerlukan 3,675 sedangkan yang tersedia 3,55. Selisih itu tidak hilang dengan menambah volume.

</details>

## Uji paham Bab 50

**1.** Dalam rumus model, apa yang dibagi dengan risiko net?

- **A.** Jarak ke TP2.
- **B.** Potensi hasil ke TP1 setelah biaya.
- **C.** Saldo akun.

<details>
<summary>Periksa 1</summary>

**B.** Kelayakan selalu diuji terhadap tujuan pertama yang valid.

</details>

**2.** Biaya bertambah, harga acuan dan batas tetap. Apa yang berubah?

- **A.** Hasil net naik.
- **B.** Risiko net turun.
- **C.** Hasil net turun dan risiko net naik.

<details>
<summary>Periksa 2</summary>

**C.** Kedua kemungkinan akhir menanggung biaya yang lebih besar.

</details>

**3.** RR net tepat 1,5. Apa kesimpulan yang didukung?

- **A.** Lolos syarat rasio.
- **B.** Pasti mencapai TP1.
- **C.** Bebas dari pemeriksaan harga.

<details>
<summary>Periksa 3</summary>

**A.** Persamaan diterima tanpa menghapus syarat lain.

</details>

**4.** Saat menghitung hasil aktual, spread sudah tercermin pada harga pengisian masuk dan keluar. Apa yang kamu lakukan?

- **A.** Kurangi spread model dua kali.
- **B.** Hindari potongan ulang untuk komponen yang sama.
- **C.** Abaikan seluruh komisi terpisah.

<details>
<summary>Periksa 4</summary>

**B.** Periksa masing-masing beban sesuai catatan pengisian.

</details>

**5.** Mengapa tidak langsung memakai nilai mutlak untuk setiap jarak?

- **A.** Agar TP2 selalu dipilih.
- **B.** Karena harga SELL selalu negatif.
- **C.** Tanda yang hilang bisa menyembunyikan SL atau target di sisi keliru.

<details>
<summary>Periksa 5</summary>

**C.** Validasi arah dilakukan sebelum menghitung rasio.

</details>

Catat teori terpisah dari dua kartu SELL. Sasaran empat dari lima.

## Dari satu troy ounce ke satu posisi

Buka lagi tiket pertama dengan biaya 0,35. Risiko 2,35 **per troy ounce**. Saya berikan anggaran risiko simulasi 25,00 USD dan sebuah spesifikasi kontrak. Kalau kamu menulis 0,10 lot, bukti apa yang menunjukkan volume itu masih muat? Di Bab 51 kita akan menguji juga satu langkah volume di atasnya.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Bandingkan [netRR](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js), [masukan biaya dan harga](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-screen.js) serta [aturan Academy](../ACADEMY_TRADING_RULES.md). Pisahkan uji tiap biaya karena pembaruan pengaturan menghapus tiket tertunda. Simpan nilai sebelum pembulatan dan satuan biaya. Gunakan angka simulasi sebagai latihan model, tanpa mengasumsikan tarif atau pengisian broker tertentu.

</details>
