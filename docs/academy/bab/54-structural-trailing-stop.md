# Bab 54 · Structural Trailing Stop

[Belajar](../ACADEMY_CURRICULUM.md) · Level 7 · Risiko dan pengelolaan posisi · Structural trailing stop

## 1. Kapan stop boleh mengikuti struktur?
Setelah TP1 pada posisi BUY, tunggu higher low baru yang sudah terkonfirmasi. Tandai high di antara kedua low. Tunggu close BOS di atas high itu sebelum menghitung SL baru di bawah HL dengan buffer. Untuk SELL, ikuti lower high lalu BOS turun.

## 2. Uji apakah usulan memperketat proteksi
SL BUY saat ini 2.412,35. HL baru 2.413,20 dan buffer 0,60 memberi usulan 2.412,60. Sesudah BOS sah, usulan ini menaikkan stop sebesar 0,25. Dengan buffer 1,00 usulan menjadi 2.412,20, sehingga stop lama dipertahankan.

Dalam simulasi, catat kapan usulan sah. Perubahan posisi di broker tetap dilakukan oleh pengguna.

## 3. Low sudah naik. Kenapa SL masih diam?

> Simulasi XAU/USD, WITA. Kembali ke layar kanan [Bab 53](53-break-even-dan-biaya.md) tepat pukul 14.30. Kedua kemungkinan keluar di bab sebelumnya kita simpan terpisah. Sisa BUY 0,05 lot, SL 2.400,35 dan TP2 2.407,50.

Saya ingin kamu mengingat kapan terakhir kali kita menggeser SL. Saat TP1 tercapai, kita menutup separuh dan memindahkan SL sisa untuk memperhitungkan biaya. Sekarang harga mulai naik lagi. Kalau setiap kenaikan sedikit saja membuatmu ikut menaikkan SL, apa yang akan kamu gunakan untuk menentukan jaraknya?

Coba tutupi angka laba berjalan. Kita akan menguji apakah pantulan dari sebuah low sudah mampu membawa harga melampaui puncak di depannya. Dari situ kita bisa menjelaskan mengapa SL berpindah pada satu waktu tertentu.

## 4. Tarik garis tegak pukul 14.30

Ada banyak swing di sebelah kiri garis. Untuk tugas mencari struktur setelah partial, sembunyikan dulu semuanya. Mulai dengan M5 yang **dibuka** pukul 14.30. Candle sebelumnya memuat kejadian TP1. Kita belum bisa menganggap gerakan di dalamnya sebagai rangkaian baru setelah partial.

| Buka | High | Low | Close |
|---|---:|---:|---:|
| 14.30 | 2.404,00 | 2.403,00 | 2.403,20 |
| 14.35 | 2.403,70 | 2.402,00 | 2.403,50 |
| 14.40 | 2.405,20 | 2.403,30 | 2.404,30 |
| 14.45 | 2.404,50 | 2.402,80 | 2.403,30 |

Berhenti pukul 14.50. Jari saya ada di low 2.402,80. Angkanya lebih tinggi 0,80 dari low 2.402,00. Bolehkah kita langsung menyebutnya higher low terkonfirmasi?

<details>
<summary>Buka tetangga kanan setelah menjawab</summary>

Belum. Low 14.35 sudah diapit low yang lebih tinggi, tetapi low 14.45 baru memiliki tetangga kiri.

Majukan sampai 14.55. M5 berlabel 14.50 mencatat high **2.405,40**, low **2.403,10** dan close **2.404,90**. Bandingkan low yang baru dengan 2.402,80. Sekarang coba tandai dua low dan satu high yang berada di antara keduanya.

</details>

## 5. Puncaknya sudah dilewati, kok masih menunggu?

<details>
<summary>Tampilkan garis yang harus dipatahkan</summary>

Low pertama 2.402,00. Low kedua 2.402,80 sudah lebih rendah daripada kedua tetangganya, 2.403,30 dan 2.403,10. Dibanding low pertama, ia lebih tinggi. Kita punya **HL** yang sudah diketahui.

High di antara dua low itu adalah **2.405,20** pada 14.40. High terbaru memang 0,20 di atasnya. Tetapi close masih 0,30 di bawah. Pertahankan SL **2.400,35**.

</details>

Di sini kamu bisa melihat mengapa saya meminta kamu menyembunyikan angka laba. Saat melihat harga menyentuh 2.405,40, kamu mungkin ingin segera melindungi hasil tambahan. Kalau kamu menandai wick sebagai penembusan, keputusanmu akan berbeda dari keputusan yang memakai penutupan.

Di model ini kita menunggu **Break of Structure** atau BOS lewat close di atas high perantara. HL harus sudah diketahui sebelum candle pemecah. Andaikan close 14.50–14.55 tadi diubah menjadi 2.405,30, pada candle itu pula kita baru mendapatkan tetangga kanan HL. Urutannya belum lengkap. Kita juga tidak bisa memakai close yang sudah lewat itu sebagai break baru lima menit kemudian.

## 6. Buka M5 terakhir dari jalur asli

<details>
<summary>Majukan ke 15.00</summary>

Open 2.404,90, high 2.406,00, low 2.404,50 dan close 2.405,60. ATR14 M5 sebelum candle ini sekitar 1,88073. TP2 belum tercapai.

Coba sebut harga acuan BOS, waktu ketika HL sudah diketahui, waktu penembusan dan lokasi SL baru. Ingat angka ATR tetap memakai riwayat lengkap, walaupun tadi kita menyembunyikan swing sebelum partial.

</details>

<details>
<summary>Geser SL hanya setelah empat bukti lengkap</summary>

HL sudah diketahui pukul 14.55. Pukul 15.00 close 2.405,60 melampaui high perantara 2.405,20. Tidak ada close sebelumnya yang sudah mematahkannya sejak titik tersebut.

Buffer 0,30 × 1,88073 ≈ 0,56422, menjadi **0,56**. Kurangi dari HL 2.402,80. Kandidat SL baru **2.402,24** berada di atas SL lama 2.400,35 dan di bawah close 2.405,60. Model memajukan SL sebesar 1,89.

Sisa volume masih 0,05 lot. Menggeser SL tidak merealisasikan laba tambahan. Untuk transaksi riil, perubahan di broker tetap perlu dilakukan dan diperiksa oleh pengguna.

</details>

Cara mengikuti struktur ini disebut **structural trailing stop**. Kita baru memajukan batas ketika ada rangkaian yang bisa diperiksa. Candle BOS pada contoh ini hanya bergerak 0,70 dari open ke close. Kalau kamu menolaknya karena gagal ambang displacement untuk entry awal, ingat tugas kita sekarang. Kita sedang mengelola posisi yang sudah berjalan. Pemeriksaan trailing memakai pivot, urutan, close BOS, buffer dan letak SL.

## Uji larangan mundur

Saya beri dua kartu pemeriksaan angka secara terpisah. Pada keduanya struktur BUY sudah lolos, close 2.405,60 dan SL yang berlaku 2.402,24.

| Kartu | HL | Buffer |
|---|---:|---:|
| A | 2.403,10 | 1,10 |
| B | 2.403,10 | 0,60 |

Keduanya punya HL yang sama. Apakah keduanya menghasilkan kemajuan?

<details>
<summary>Bandingkan dengan SL yang sedang berlaku</summary>

A menghasilkan 2.402,00. Kalau diterima, SL justru turun 0,24. Pertahankan 2.402,24. B menghasilkan 2.402,50, lebih tinggi 0,26 dan masih di bawah close. Kandidat B memenuhi pemeriksaan angka.

Ini alasan kita membandingkan **hasil sesudah buffer** dengan SL lama. Melihat HL naik saja belum menjamin perlindungan ikut membaik.

</details>

## Praktik SELL · pilih satu waktu perubahan

Sisa SELL sesudah partial mulai dipantau pukul 14.30 pada rekaman lain. SL 2.529,65 dan TP2 2.521,00. Bacalah tabel dari atas. Berhenti setelah baris kelima sebelum membuka hasil akhir.

| Buka | High | Low | Close |
|---|---:|---:|---:|
| 14.30 | 2.527,00 | 2.526,00 | 2.526,80 |
| 14.35 | 2.528,00 | 2.526,30 | 2.526,50 |
| 14.40 | 2.526,70 | 2.524,80 | 2.525,70 |
| 14.45 | 2.527,20 | 2.525,50 | 2.526,70 |
| 14.50 | 2.526,90 | 2.524,60 | 2.525,10 |

Pilih dua high, tandai low perantara dan tulis keputusan pada 14.55.

<details>
<summary>Buka penutupan 15.00</summary>

M5 terakhir mencatat high 2.525,50, low 2.524,00 dan close 2.524,40. ATR sebelum break sekitar 1,88073. Lengkapi waktu BOS dan SL yang bisa dipakai.

</details>

<details>
<summary>Cocokkan lima bagian gambar</summary>

1. High 2.528,00 diikuti LH 2.527,20 yang sudah terkonfirmasi pada 14.55.
2. Low di antaranya 2.524,80.
3. Pada 14.55 low menyentuh 2.524,60 tetapi close 2.525,10 masih di atas garis. Pertahankan 2.529,65.
4. Pada 15.00 close 2.524,40 memberi BOS turun.
5. Tambah buffer 0,56 ke LH. SL 2.527,76 lebih rendah dari SL lama dan masih di atas close. Model memajukannya.

Target empat dari lima. Jika kamu mengubah SL pada 14.55, tutup kolom high dan low setelah menggambar struktur. Bandingkan hanya dua close terakhir dengan 2.524,80. Jika SL justru dilonggarkan, ulangi kartu A dan B dengan menuliskan arah perbaikannya dahulu.

</details>

## Uji paham Bab 54

**1.** Dari mana pencarian pivot trailing dimulai?

- **A.** Dari awal minggu.
- **B.** Dari M5 dengan waktu buka sejak partial tercatat.
- **C.** Dari satu wick sebelum entry.

<details>
<summary>Periksa 1</summary>

**B.** Struktur baru untuk sisa posisi dibentuk sejak partial.

</details>

**2.** Apa yang harus ditembus pada close untuk trailing BUY setelah HL terkonfirmasi?

- **A.** Low awal.
- **B.** Titik tengah POI.
- **C.** Swing high di antara dua low tersebut.

<details>
<summary>Periksa 2</summary>

**C.** Kita memeriksa apakah pantulan mampu melampaui puncak perantara.

</details>

**3.** HL baru diketahui pada candle yang sekaligus menutup di atas high. Apakah urutan lengkap?

- **A.** Belum, HL perlu diketahui sebelumnya.
- **B.** Ya jika wick panjang.
- **C.** Ya jika volume kecil.

<details>
<summary>Periksa 3</summary>

**A.** Waktu konfirmasi pivot harus mendahului candle BOS.

</details>

**4.** Kandidat SL SELL lebih tinggi daripada SL aktif. Apa tindakanmu?

- **A.** Naikkan SL.
- **B.** Pertahankan SL aktif.
- **C.** Hilangkan SL.

<details>
<summary>Periksa 4</summary>

**B.** Kandidat itu melonggarkan batas SELL.

</details>

**5.** SL sudah maju, tetapi sisa posisi belum keluar. Berapa tambahan hasil yang sudah direalisasikan karena pergeseran itu?

- **A.** Seluruh jarak ke TP2.
- **B.** Setengah jarak ke SL.
- **C.** Nol.

<details>
<summary>Periksa 5</summary>

**C.** Belum ada volume tambahan yang ditutup.

</details>

Sasaran teori empat dari lima, terpisah dari gambar SELL.

## Buka jurnal sebelum mencari tiket berikut

Simpan posisi BUY dengan SL terakhir 2.402,24. Kalau nanti keluar melalui SL ini, bagaimana kamu mencatat hasilnya setelah partial? Apakah tulisan SL selalu berarti jumlah uangnya negatif? Di Bab 55 kita akan membandingkan hasil uang, label jurnal dan status batas harian.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Uji [trailLevel dan advancePosition](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js) dengan data kontinu, ATR dari seluruh riwayat sebelum BOS dan [pivot](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) sejak partial. Pada simulasi BUY, ATR hingga 14.30 sekitar 1,935714. Lima true range berikutnya 1,00, 1,70, 1,90, 1,70 dan 2,30. Pertahankan close 2.404,90 untuk jalur asli. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
