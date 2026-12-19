# Bab 33 · Konfluensi OB dan FVG (Irisan Area)

[Belajar](../ACADEMY_CURRICULUM.md) · Level 5 · Point of Interest · Konfluensi OB dan FVG

## 1. Memahami Irisan (*Overlap*) Dua Area Searah
Ketika sebuah **Order Block (OB)** dan **Fair Value Gap (FVG)** yang searah saling bertumpuk di grafik XAU/USD, area bersama di antara keduanya disebut **konfluensi OB + FVG**. Tanda tambah (`+`) berarti **irisan (bagian yang dimiliki bersama)**, bukan penjumlahan lebar kedua kotak.

Pada contoh XAU/USD M15 pukul `15.00` WITA (rentang `2.470,00–2.490,00`, EQ `2.480,00`):
- **OB SELL:** `2.480,60–2.485,80` (lebar `5,20`).
- **FVG SELL:** `2.481,20–2.482,40` (lebar `1,20`).

Uji keanggotaan pada empat titik harga:

| Titik | Harga | Masuk OB? | Masuk FVG? | Masuk Irisan OB + FVG? |
|---|---:|---|---|---|
| P | `2.480,30` | Tidak | Tidak | Tidak |
| Q | `2.481,00` | Ya | Tidak | Tidak |
| **R** | **`2.482,00`** | **Ya** | **Ya** | **Ya** |
| S | `2.484,00` | Ya | Tidak | Tidak |

Karena seluruh FVG berada di dalam OB, irisan keduanya tepat **`2.481,20–2.482,40`** (lebar **`1,20`**).

## 2. Rumus Umum Irisan untuk Tumpang Tindih Sebagian
Pada kasus tumpang tindih sebagian, menyalin kotak yang lebih sempit akan menghasilkan jawaban keliru. Contoh dua kandidat SELL yang lolos riwayat:
- **OB SELL:** `2.481,00–2.485,00` (diketahui `09.45`, lebar `4,00`).
- **FVG SELL:** `2.484,00–2.487,00` (diketahui `10.15`, lebar `3,00`).

Harga `2.486,00` memang berada di dalam FVG, tetapi sudah keluar dari OB. Rumus matematis irisan dua interval:
- **Tepi bawah irisan** = nilai **tertinggi** dari kedua tepi bawah: `max(2.481,00; 2.484,00) = 2.484,00`.
- **Tepi atas irisan** = nilai **terendah** dari kedua tepi atas: `min(2.485,00; 2.487,00) = 2.485,00`.
- **Syarat sah:** tepi atas irisan harus **lebih besar** daripada tepi bawah irisan (`lebar > 0`).

Pada contoh di atas, kotak irisan adalah **`2.484,00–2.485,00`** (lebar `1,00`, titik tengah `2.484,50`) dan baru sah diketahui pukul **`10.15`**.

## 3. Batas Presisi Satu *Point* dan Waktu Ketersediaan
Bandingkan tiga posisi tepi bawah FVG terhadap OB `2.481,00–2.485,00`:

| Salinan | Tepi Bawah FVG | Hasil Irisan | Status Konfluensi OB + FVG |
|---|---:|---|---|
| **A** | `2.484,99` | `2.484,99–2.485,00` (lebar `0,01`) | **Sah** (lebar positif) |
| **B** | `2.485,00` | `2.485,00–2.485,00` (lebar `0,00`) | **Tidak terbentuk** (hanya bersinggungan satu titik) |
| **C** | `2.485,01` | Ada celah pemisah `0,01` | **Tidak terbentuk** |

Selain itu, waktu terbentuknya konfluensi selalu mengikuti **waktu lahir yang paling akhir** di antara kedua pembentuknya. Sentuhan pada OB pukul `14.35` (sebelum FVG selesai pukul `14.45`) tidak boleh dihitung sebagai sentuhan pada gabungan OB + FVG. Apabila salah satu pembentuk kemudian gugur (misalnya FVG terisi penuh), tanda gabungan harus dilepas dari daftar aktif meskipun garis riwayat masih tampak di grafik.

## 4. Aturan Kelayakan Lokasi dan Kesearahan
Irisan yang seluruhnya berada di zona *premium* **tidak dapat menyelamatkan** kotak penyusun yang melanggar batas EQ. Jika OB SELL terbentang `2.479,50–2.485,00` (menonjol `0,50` ke *discount* di bawah EQ `2.480,00`) sementara FVG berada di `2.481,00–2.483,00`, OB tersebut gugur lebih dulu pada tahap penyaringan lokasi sebelum tahap pencarian irisan. Analis dilarang memotong sebagian OB di garis EQ lalu memperlakukan sisanya sebagai OB baru.

Konfluensi **OB + FVG** juga mensyaratkan dua jenis berbeda yang **searah** (OB BUY + FVG BUY, atau OB SELL + FVG SELL). Dua OB yang bertumpuk, atau dua area berlawanan arah yang berhimpit secara historis, bukan konfluensi OB + FVG.

## 5. Filter Pemilihan OB vs FVG dalam Praktik (Ep 08)
Apabila OB dan FVG tidak saling bertumpuk penuh, lima filter berikut membantu menentukan prioritas pemantauan:
1. **Lokasi (*Premium/Discount*):** fokus BUY di *discount* dan SELL di *premium*.
2. **Konteks pasar:** pada tren agresif, *pullback* sering dangkal sehingga FVG lebih cepat direspons; pada pasar *ranging*, OB lebih unggul; pada pembalikan arah, OB dan *Breaker Block* mendominasi.
3. **Kualitas:** utamakan area dengan *displacement* jelas, sapuan likuiditas sebelumnya, dan patahan struktur tegas.
4. **Risk-to-Reward (R:R):** jika *entry* di FVG tidak memberi minimal `2:1 R:R`, pantau OB yang letaknya lebih dalam (lebih dekat dengan titik invalidasi).
5. **Konfirmasi *Low Timeframe* (LTF):** perlakukan keduanya sebagai zona perhatian; tunggu struktur M5 berbalik searah sebelum eksekusi.

## Praktik mandiri · Dua pasangan di sisi bawah

Gunakan simulasi baru pukul 12.00 WITA. Batas 2.430,00–2.450,00. EQ 2.440,00. Semua kartu BUY mempunyai lebar positif dan belum terisi penuh. Saya berikan status kunjungan sampai 12.00.

| Kartu | Area | Terbentuk | Kunjungan |
|---|---|---|---|
| OB J | 2.431,00–2.434,50 | 09.00 | Nol |
| FVG K | 2.433,00–2.436,00 | 09.45 | Satu |
| OB L | 2.437,00–2.439,50 | 10.15 | Nol |
| FVG M | 2.436,00–2.438,00 | 10.00 | Nol |

Kerjakan sebagai tugas mencocokkan kartu. Periksa J dengan K dan M. Ulangi untuk L dengan K dan M. Gambar semua bagian bersama yang lolos, lalu tentukan lebar dan jam pembentukan masing-masing. Kita belum memilih peringkat.

<details>
<summary>Buka satu perubahan setelah menyimpan kedua gambar</summary>

Pada salinan kedua, K sudah mengalami dua kunjungan terpisah hingga jam pengamatan. Status tiga kartu lain tetap. Arsiran mana yang harus kamu lepaskan? Apakah J harus ikut dihapus dari daftar tunggal?

</details>

<details>
<summary>Periksa lima bukti</summary>

1. J dan K berbagi **2.433,00–2.434,50**. Lebar 1,50.
2. J tersedia sejak 09.00, K baru pada 09.45. Gabungan diketahui pukul **09.45**.
3. L dan M berbagi **2.437,00–2.438,00**, lebar 1,00. Kali ini OB datang lebih akhir. Gabungan diketahui **10.15**.
4. J tidak mencapai M. K berhenti pada 2.436,00 sementara L baru mulai 2.437,00. Tidak ada dua pasangan silang tambahan.
5. Pada salinan dengan kunjungan kedua K, lepaskan gabungan J dan K. J masih bisa dinilai sebagai OB tunggal. L dan M tidak ikut berubah.

Kalau kamu memperoleh gabungan 2.431,00–2.436,00, coba ketuk 2.432,00. K tidak memiliki harga tersebut. Geser tepi bawah sampai dua arsiran benar-benar dimulai bersama.

</details>

## Uji paham

**1.** Untuk mencari tepi bawah irisan, angka mana yang dipilih?

- **A.** Tepi bawah yang lebih tinggi.
- **B.** Tepi bawah yang lebih rendah.
- **C.** Rata-rata kedua tepi bawah.

<details>
<summary>Periksa 1</summary>

**A.** Pada harga yang lebih rendah dari itu, salah satu area belum dimasuki.

</details>

**2.** OB berakhir tepat pada harga awal FVG. Keduanya hanya menyentuh satu titik. Apa hasilnya?

- **A.** Gabungan selebar satu point.
- **B.** Tidak ada kandidat gabungan berlebar positif.
- **C.** Pakai seluruh OB.

<details>
<summary>Periksa 2</summary>

**B.** Selisih kedua tepi bersama nol.

</details>

**3.** FVG sudah tersedia 08.45. OB baru tersedia 09.15. Keduanya masih berlaku dan beririsan. Sejak kapan gabungan diketahui?

- **A.** 08.45.
- **B.** 09.00.
- **C.** 09.15.

<details>
<summary>Periksa 3</summary>

**C.** Kita memerlukan kedua area.

</details>

**4.** FVG gugur karena pengisian penuh, sedangkan OB masih tersedia. Apa yang bisa tersisa dari pasangan itu?

- **A.** OB tunggal.
- **B.** Gabungan yang lama.
- **C.** Hanya FVG.

<details>
<summary>Periksa 4</summary>

**A.** Periksa setiap pembentuk dengan riwayat masing-masing.

</details>

**5.** OB SELL melintasi EQ tetapi potongan yang beririsan dengan FVG ada di premium. Apa yang dilakukan?

- **A.** Potong OB supaya pas.
- **B.** Pakai gabungannya lebih dahulu.
- **C.** Keluarkan OB dari kandidat SELL sebelum mencari irisan.

<details>
<summary>Periksa 5</summary>

**C.** Pemeriksaan lokasi seluruh area dilakukan lebih dahulu.

</details>

Nilai lima bukti praktik dan lima jawaban teori terpisah. Sasaran setiap bagian empat dari lima. Kalau pilihanmu terlalu lebar, ambil harga dekat kedua tepi hasil gambarmu dan buktikan bahwa setiap harga ada di dua kartu asal.

## Nyalakan lagi pita Fibonacci

Kembali ke kartu A pukul 15.00. Bagian OB + FVG ada di 2.481,20–2.482,40. Pita OTE pembanding dari Level 4 ada di 2.480,89–2.483,58.

Kali ini kedua ujung area berada di dalam pita. Kalau pita hanya menyentuh **satu ujung** gabungan, apakah aturan lebar positif dari latihan tadi berlaku lagi? Dan apakah kita harus memotong area mengikuti pita?

Simpan dua pertanyaan itu. Di Bab 34 kita akan menggambar zona dahulu, baru menyalakan lapisan OTE.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Gunakan [chooseZone](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) untuk memeriksa penyaringan lokasi, irisan berlebar positif dan waktu pembentukan yang lebih akhir. Tugas mencari semua irisan menilai setiap pasangan secara terpisah sebelum pemeringkatan. Jangan menyimpulkan tidak ada irisan lain dari satu hasil prioritas. Kartu mandiri merupakan input perbandingan, tanpa merekonstruksi perjalanan intrabar.

Pada Draw the Zone, beri dua pola arsiran dan daftar rentang yang dapat dipilih tanpa menyeret. Simpan umur setiap penyusun. Pita OTE pada penutup adalah pembanding ilustratif yang diberikan secara terpisah dari potongan kartu A. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
