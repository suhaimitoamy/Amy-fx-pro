# Bab 47 · Structural Stop Loss

[Belajar](../ACADEMY_CURRICULUM.md) · Level 7 · Risiko dan pengelolaan posisi · Structural Stop Loss

## 1. Di harga berapa alasan awal gugur?
Tutup kolom profit pada simulator. Untuk BUY setelah sapuan low, cari titik terendah yang menopang pembalikan. Untuk SELL, cari high asal penurunan atau ekstrem sapuan yang relevan. **Structural Stop Loss** diletakkan di luar ekstrem tersebut dengan tambahan ruang sesuai model.

## 2. Ketika dasar kotak berbeda dari low sapuan
POI BUY dimulai di 2.406 dan berakhir di 2.410. Harga menyapu low internal hingga 2.407,20 lalu berbalik. Jika low sapuan itulah acuan invalidasi dalam kasus ini, ukur buffer dari 2.407,20. Jangan otomatis memakai garis bawah kotak.

Setelah letak SL diketahui, baru periksa apakah risiko dan target masih cocok. Menggeser SL mendekati entry demi memperindah rasio mengubah alasan keluar.

## 3. Kalau saya hapus angka SL, garis mana yang kamu pertahankan?

> Simulasi XAU/USD, WITA. Ambil tiket P pada waktu konfirmasi di [Bab 46](46-invalidated-missed-no-setup.md). Kembali ke 15.35, sebelum kita mengetahui bagaimana harga akan bergerak sesudahnya.

Saya tutup kolom target, ukuran posisi dan hasil. Angka Stop Loss (SL) yang selama ini tersedia tinggal sebuah kotak kosong. Yang saya sisakan hanya harga dan garis yang sudah kamu buktikan sendiri.

Ada murid yang mungkin langsung menulis 2.494,78 karena masih ingat tiketnya. Saya ingin kamu mengerjakan sesuatu yang sedikit berbeda. Coba tunjuk **candle yang membuat angka itu masuk akal**. Kalau bentuk chart berubah, ingatan tentang tiket lama tidak akan banyak membantu.

## 4. Tiga angka yang selama ini punya tugas berbeda

| Garis pada chart | Harga |
|---|---:|
| LH yang ditembus pada close | 2.497,80 |
| Tepi jauh POI BUY | 2.495,00 |
| Low dari M5 pukul 15.25 | 2.495,40 |

Bayangkan harga kembali ke 2.497,80. Di Bab 45 kita malah mempertimbangkan retest garis ini sebagai salah satu kemungkinan entry. Jadi kalau kamu menaruh batas risiko tepat di sana, apa yang akan terjadi ketika harga melakukan gerakan yang tadinya masih kamu izinkan?

Sekarang ingat 2.495,00. Kita menggunakannya untuk mengecek apakah tiket yang **belum dibuka** masih punya dasar lokasi. Hari ini tugas kita mencari asal gerakan yang mendukung konfirmasi M5. Lokasi M15 tetap penting, tetapi untuk menemukan asalnya kita perlu membuka perjalanan yang lebih rinci.

## 5. Warnai dua bagian perjalanan

Saya ingin kamu menggunakan dua tanda yang berbeda. Buat kurung pendek mulai **sesudah LH pemicu** sampai M5 terakhir sebelum break. Lalu buat kurung panjang mulai **candle kontak pertama yang sah** sampai dengan candle konfirmasi.

| Buka M5 | Low | Peristiwa |
|---|---:|---|
| 15.10 | 2.496,00 | Kontak pertama |
| 15.15 | 2.495,60 | Low pembanding |
| 15.20 | 2.496,10 | LH pada high candle ini |
| 15.25 | 2.495,40 | Low lebih rendah |
| 15.30 | 2.496,00 | Break pada close 15.35 |

Pada contoh ini kurung pertama hanya memuat satu M5. Kurung kedua jauh lebih panjang. Cari low terendah masing-masing. Berapa garis mendatar yang perlu kamu gambar jika keduanya menghasilkan harga yang sama?

<details>
<summary>Buka kedua hasil di atas chart</summary>

Sesudah LH dan sebelum break kita menemukan **2.495,40**. Sejak kontak sampai penutupan konfirmasi, low terendah juga **2.495,40**. Cukup satu garis di bawah candle 15.25.

Inilah ekstrem asal pada tiket BUY tersebut. Harga 2.495,60 memberi kita pembanding untuk membuktikan LL dan sweep. Menaruh penanda asal di 2.495,60 justru meninggalkan bagian gerak yang sudah terbukti mencapai 2.495,40.

</details>

Dalam model ini, untuk BUY kita ambil harga terendah dari kedua pemeriksaan. Untuk SELL kita ambil harga tertinggi. Dengan demikian kita tetap memperhitungkan ekstrem yang dihasilkan dorongan struktur serta perjalanan sejak POI disentuh. Kadang kedua bagian bertumpuk, kadang salah satunya menjangkau lebih jauh ke kiri.

Mengapa menempatkan SL struktural di luar ekstrem itu? Kalau kamu ingin memberi ruang untuk menguji kembali asal dorongan, menempatkan batas di tengah gerak yang sama akan menghentikan simulasi sebelum harga mencapai titik yang kamu pakai sebagai dasar analisis. Di sisi lain, menambah jarak sesuka hati ketika harga mendekat juga mengubah risiko yang sudah kamu setujui saat membuat rencana.

## 6. Saya ubah satu low yang mungkin tidak kamu perhatikan

Putar ulang dengan perubahan hanya pada candle **15.30**. Open tetap 2.496,20, high 2.498,50 dan close 2.498,20. Sekarang low 2.495,19. POI masih tersisa. Body 2,00 menempati sekitar 60,42% dari rentang 3,31 dan sisa atas 0,30. Syarat kekuatan masih lolos.

Kamu ingat di Bab 41 saya melarang meminjam low dari candle break untuk membuktikan LL sebelumnya. Apakah itu berarti low 2.495,19 juga harus dibuang ketika menentukan risiko?

<details>
<summary>Geser dua kurung secara terpisah</summary>

Kurung pertama tetap berakhir sebelum break. Penurunan ke 2.495,40 sudah cukup untuk membuktikan LL terhadap 2.495,60. Tidak ada alasan mengubah bukti tersebut.

Kurung kedua mencakup candle konfirmasi yang sekarang sudah selesai. Titik terendahnya **2.495,19**. Asal untuk perhitungan SL ikut turun 0,21. Kita sedang mengukur seluruh ekstrem yang sudah diketahui saat menyusun tiket.

</details>

Sekarang kembalikan low candle break ke 2.496,00. Pada salinan lain, ubah low **15.00** dari 2.498,20 ke 2.495,19. Peta sudah aktif. Candle itu menjadi kontak pertama lebih awal. Semua low dalam tabel utama tetap. Di mana asalnya sekarang?

<details>
<summary>Periksa kesalahan jika hanya memperbesar tiga candle terakhir</summary>

Kurung pertama masih memberi 2.495,40. Kurung kedua kini dimulai 15.00 sehingga menemukan 2.495,19. Hasil asal sama seperti percobaan sebelumnya, tetapi lokasinya berbeda. Kita perlu menyimpan jam dan harga.

Perubahan pada 15.00 juga masuk ke riwayat ATR sebelum break. Jangan menyalin seluruh perhitungan tiket awal hanya karena garis LH tetap sama.

</details>

## 7. Bedakan penanda asal dengan harga SL

Kembali ke data asli. Kita sudah bisa menggambar garis asal di 2.495,40. Pada tiket yang kamu kenal, SL 2.494,78 berada 0,62 lebih rendah. Ruang tambahan itu disebut **buffer**. Di Bab 48 kita akan menghitungnya dari ukuran gerak sebelumnya.

Untuk saat ini saya hanya minta kamu menunjukkan sisi garisnya. BUY memberi ruang ke bawah low. SELL memberi ruang ke atas high. Besarnya risiko uang baru bisa dihitung setelah kita mengetahui harga masuk, biaya, volume dan spesifikasi kontrak. Menggeser garis agar sesuai dengan ukuran posisi yang terlanjur kamu inginkan akan membalik urutan pekerjaan ini.

## Praktik SELL · cari high yang masih termasuk

Gunakan salinan ujian Bab 46. Pukul 19.45 konfirmasi SELL lengkap. Garis HL 2.558,20 berasal dari candle 19.25. Kontak pertama sah 19.20. Ada high 2.561,30 pada 18.40 sebelum kedua bagian yang kita ukur. Zona masih berlaku sejak awal pemeriksaan.

| Buka | High |
|---|---:|
| 19.20 | 2.560,60 |
| 19.25 | 2.559,90 |
| 19.30 | 2.560,40 |
| 19.35 | 2.561,00 |
| 19.40 | 2.560,60 |

Tulis rentang waktu pembukaan yang masuk kurung pertama, ekstremnya, ekstrem kurung kedua, harga asal berikut arah buffer, dan alasan tidak menggunakan high 18.40.

<details>
<summary>Periksa lima tanda pada gambar</summary>

1. Setelah HL dan sebelum break tersisa pembukaan 19.30 dan 19.35.
2. High tertinggi bagian itu 2.561,00 pada 19.35.
3. Dari 19.20 sampai candle 19.40, high tertinggi juga 2.561,00.
4. Asal SELL 2.561,00. Letakkan buffer ke atas.
5. High 18.40 lebih tinggi, tetapi berada di luar kedua bagian yang relevan.

Sasaran empat dari lima. Bila kamu memilih 2.560,60 karena itu garis yang disapu, tunjukkan ujung wick yang melampauinya. Kalau kamu memilih 2.561,30, sembunyikan bagian chart sebelum kedua kurung dan ulangi.

</details>

## Uji paham Bab 47

**1.** Apa fungsi harga 2.497,80 pada tiket P?

- **A.** Harga SL tetap.
- **B.** Garis LH untuk menguji penembusan.
- **C.** Harga target kedua.

<details>
<summary>Periksa 1</summary>

**B.** Garis itu menyimpan informasi struktur yang ditembus.

</details>

**2.** Dua bagian BUY memberi ekstrem 2.480,40 dan 2.480,10. Mana asalnya?

- **A.** 2.480,40.
- **B.** Tengah keduanya.
- **C.** 2.480,10.

<details>
<summary>Periksa 2</summary>

**C.** Pilih low terendah dari bagian yang relevan.

</details>

**3.** Apakah ekstrem candle konfirmasi yang selesai masuk pengukuran sejak kontak?

- **A.** Ya, sampai candle konfirmasi termasuk di dalamnya.
- **B.** Tidak, hanya open yang dipakai.
- **C.** Hanya untuk SELL.

<details>
<summary>Periksa 3</summary>

**A.** Ini pengukuran asal risiko. Bukti LL atau HH sebelum break tetap diuji terpisah.

</details>

**4.** Di sisi mana buffer awal SELL ditempatkan?

- **A.** Di bawah low terakhir.
- **B.** Di atas high asal.
- **C.** Selalu pada EQ.

<details>
<summary>Periksa 4</summary>

**B.** Ekstrem yang dilindungi pada SELL adalah high.

</details>

**5.** Mengapa menyimpan jam ekstrem bersama harganya?

- **A.** Untuk mengubah waktu kontak setelah melihat hasil.
- **B.** Agar bisa memilih wick terpanjang sepanjang hari.
- **C.** Agar orang lain bisa memeriksa apakah ekstrem termasuk dalam bagian yang diukur.

<details>
<summary>Periksa 5</summary>

**C.** Dua jalur bisa memberi harga sama dari waktu berbeda.

</details>

Target teori empat dari lima, dicatat terpisah dari gambar SELL.

## Hapus angka 0,62

Tinggalkan dua garis asal di layar, BUY 2.495,40 dan SELL 2.561,00. Dengan ATR sebelumnya sekitar 2,07883 dan 2,00, berapa ruang tambahan masing-masing? Di Bab 48 saya juga akan memberimu satu pasar yang sangat tenang dan satu yang bergerak lebar untuk menguji batas hitungan itu.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Bandingkan leg, edge, afterTap dan origin di [confirmation](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js). Uji salinan BUY dengan perubahan low 15.30 dan 15.00 secara terpisah. Keduanya tetap memiliki pemicu 2.497,80 dengan asal baru 2.495,19. Pisahkan invalidasi tiket di [checkEntry](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js) dari pengelolaan posisi berjalan. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
