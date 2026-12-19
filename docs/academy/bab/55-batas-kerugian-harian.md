# Bab 55 · Batas Kerugian Harian

[Belajar](../ACADEMY_CURRICULUM.md) · Level 7 · Risiko dan pengelolaan posisi · Batas kerugian harian

## 1. Membaca status dari jurnal
Sebelum menilai peluang baru, cocokkan tanggal WITA, batas yang dipakai dalam simulasi dan transaksi yang sudah selesai. Satukan hasil partial dan sisa volume, lalu hitung hasil net setiap posisi. Label keluar seperti SL atau TP saja belum memberi nilai untung rugi.

## 2. Mengapa saldo akhir saja tidak cukup?
Dua jurnal sama-sama berakhir di −4 USD. Yang pertama hanya memuat satu rugi 4 USD. Yang kedua mencatat dua rugi masing-masing 2 USD. Dengan batas dua kejadian rugi dan batas nominal yang belum tercapai, jurnal kedua sudah terkunci. Bandingkan jumlah kejadian dengan hasil net secara terpisah.

Untuk kasus di bawah, gunakan definisi pengunci yang tertulis pada kartu. Catat transaksi yang pertama kali mengaktifkannya sebelum menilai peluang sesudahnya.

## 3. Hari ini rugi empat dolar. Mengapa terkunci?

> Simulasi jurnal XAU/USD dalam USD. Seluruh jam WITA. Kita mulai dari posisi [Bab 54](54-structural-trailing-stop.md), lalu membuka dua hari latihan terpisah. Pengaturan pada kartu adalah masukan simulasi.

Sebelum kamu menilai satu pun peluang baru, saya ingin kamu menutup pekerjaan yang masih tersisa. Pukul 15.00 ada setengah posisi BUY. SL sudah maju ke 2.402,24. Pukul 15.05 kamu melihat tulisan **SL tersentuh**.

Saya minta kamu memilih satu dari dua kolom untuk memasukkan angka transaksi ini. Kolom hasil positif atau kolom hasil negatif?

Kalau kamu langsung memilih negatif, coba berhenti sebentar. Di harga berapa kita membeli?

## 4. Selesaikan dua baris menjadi satu transaksi

M5 terakhir membuka di 2.405,60, high 2.406,10, low 2.402,10, lalu close 2.402,80. TP2 2.407,50 tidak tercapai. Dalam model, sisa lima troy ounce keluar di SL 2.402,24. Entry 2.400,00 dan biaya 0,35 per unit.

| Bagian | Hitungan bersih | Hasil USD |
|---|---|---:|
| Keluar di TP1 | 5 × 3,65 | +18,25 |
| Keluar di SL baru | 5 × (2,24 − 0,35) | +9,45 |
| Seluruh posisi | 18,25 + 9,45 | +27,70 |

Hasil keseluruhan sekitar **+1,18R** terhadap risiko awal 23,50. Kita menyimpan alasan keluar terakhir dan hasil transaksi di tempat masing-masing. Kalau kamu mencatat total 27,70 sebagai transaksi baru setelah memasukkan 18,25 dan 9,45 secara terpisah, jurnalmu akan menggandakan hasil.

Sekarang tutup chart. Ada dua pertanyaan yang harus kita bedakan saat membaca jurnal harian. Berapa hasil bersih seluruh transaksi hari ini? Berapa transaksi yang dicatat sebagai rugi menurut aturan pengaman?

## 5. Hari pertama · tiga baris yang mengecoh

Pengaman aktif. Batas jumlah rugi **dua** dan batas kerugian bersih **40 USD**. Kita memakai contoh perhitungan langsung dari jurnal tanpa ringkasan harian tersimpan. Semua catatan sudah selesai dan berasal dari hari WITA yang sama.

Buka satu baris dahulu. Pukul 09.20 tercatat LOSS sebesar −12,00. Tulis jumlah rugi, net hari ini dan berapa kali rugi lagi sampai batas tercapai.

<details>
<summary>Buka pemeriksaan 09.20 dan catatan berikutnya</summary>

Satu rugi, net −12,00. Tinggal satu kejadian rugi menuju batas. Mode **WARNING** mengingatkan kita untuk memeriksa kembali risiko. Ini belum menjadi kunci penuh. Status ini juga tidak menjamin bahwa peluang berikutnya layak.

Pukul 11.10 tercatat WIN sebesar +18,00. Berapa saldo hasil harian dan berapa rugi yang masih tercatat?

</details>

<details>
<summary>Periksa apakah kemenangan menghapus rugi pagi</summary>

Hasil bersih sekarang +6,00. Jumlah rugi tetap **satu**. Perhitungan yang sedang kita pakai menghitung kejadian rugi sepanjang hari WITA. Baris menang di tengah tidak menghapus baris sebelumnya. Status masih WARNING.

Pukul 13.40 tercatat LOSS −10,00. Sekarang tutup kolom label. Dari angka uang saja, apakah batas 40 USD sudah tercapai?

</details>

<details>
<summary>Buka kembali kedua penghitung</summary>

Net −12 + 18 − 10 = **−4 USD**. Kerugian bersih belum mencapai 40 USD. Tetapi sudah ada **dua** baris rugi. Status **LOCKED** karena batas jumlah tercapai.

Kalau kamu menunggu dua rugi beruntun, perhatikan WIN di tengah. Ia mengubah net, sementara penghitung jumlah tetap menyimpan kejadian pertama. Kita tidak perlu menunggu kedua batas terpenuhi bersamaan.

</details>

Bayangkan pukul 13.45 muncul POI yang sudah kamu ikuti sejak pagi, lengkap dengan konfirmasi M5 dan rasio yang cukup. Kita bisa menyimpan gambarnya untuk belajar. Keputusan untuk entry baru tetap **NO TRADE**. Ketika pengaman memblokir, menurunkan volume tidak membuka kembali izin entry.

## 6. Hari kedua · baru satu rugi, sudah ada peringatan

Kita pindah ke hari WITA lain dengan kartu pengaturan berbeda. Batas jumlah **tiga**, batas uang tetap **40 USD**. Pengaturan sudah ditentukan sebelum hari latihan dimulai. Catatan pertama LOSS −28,00.

Masih ada dua kejadian menuju batas jumlah. Kenapa peringatan sudah muncul?

<details>
<summary>Tampilkan garis 70% pada pengukur uang</summary>

Pada perhitungan jurnal ini, peringatan uang mulai pada 70% batas yang aktif. 0,70 × 40 = **28 USD**. Persis di garis itu kita sudah menerima WARNING.

Kalau rugi bersih baru 27,99 dan penghitung masih satu dari tiga, kedua pemicu peringatan belum terpenuhi. Selisih satu sen membantu kita mengenali letak batas.

</details>

Setelah itu terjadi rugi kedua −12,00. Hitung kedua penghitung tanpa melihat jawaban hari pertama.

<details>
<summary>Bandingkan alasan akhir kedua hari</summary>

| Catatan akhir | Hari satu | Hari dua |
|---|---:|---:|
| Jumlah rugi | 2 dari 2 | 2 dari 3 |
| Hasil USD | −4,00 | −40,00 |
| Pemicu kunci | Jumlah | Uang |

Hari kedua sudah mencapai batas uang. Hasil di Mapping sama-sama menghalangi entry baru. Kalau kamu hanya menulis “dua kali kalah”, penyebab pada hari kedua menjadi tidak jelas.

</details>

## 7. Saat angka layar tidak cocok dengan hitunganmu

Periksa dulu tanggal WITA. Transaksi yang dibuka pukul 23.55 lalu ditutup pukul 00.10 masuk hari penutupan bila waktu tutup itu tersedia. Periksa pula apakah kamu tanpa sengaja mencampur hasil latihan backtest ke jurnal transaksi.

Ada satu rincian penting pada versi ini. Mapping dapat membaca ringkasan status hari berjalan yang tersimpan. Bila ringkasan itu tersedia dan sesuai hari, ia didahulukan. Pada contoh tadi kita sengaja memakai jalur hitung ulang dari jurnal. Dalam jalur itu label **SL** atau **LOSS** dihitung sebagai kejadian rugi. Nilai uang tetap dijumlahkan dari hasil yang tercatat.

Kembali ke transaksi pembuka. Andaikan data masukan memang menyimpan label hasil SL dan nilai +27,70. Hitungan langsung dapat menambah satu kejadian rugi sambil menaikkan net 27,70. Kode kejadian SL pada pemantauan posisi belum memberi tahu kita apa isi kolom hasil yang benar-benar disimpan di jurnal. Periksa keduanya sebelum menjelaskan selisih. Jangan mengganti label agar kunci terbuka.

Kalau status yang diterima Mapping adalah LOCKED atau HARD_STOP, pemeriksaan batas harian menolak entry baru. Posisi lama yang masih berjalan tetap perlu diperiksa di broker. Pengaman entry tidak menyatakan posisi lama sudah ditutup.

## Ujian Level 7 · isi tiket sebelum membuka hasil

Kasus baru. Pukul 20.00 WITA. Awal hari latihan tanpa transaksi. Pengaman aktif dengan batas dua rugi dan 40 USD. Data, sesi, kalender dan konfirmasi SELL sudah lolos. Harga tersedia sama dengan acuan 2.530,00. Metode langsung memenuhi syarat jarak dan kategori dorongan.

| Bukti | Nilai |
|---|---:|
| High sesudah HL sebelum break | 2.531,30 |
| High tertinggi sejak kontak sampai break | 2.531,40 |
| ATR sebelum break | 2,00 |
| Spread dan slippage | 0,25 dan 0,10 |
| Komisi | 0,00 |
| Anggaran USD | 25,00 |
| Kontrak | 100 troy ounce per lot |
| Minimum dan langkah | 0,01 lot |

Liquidity di bawah harga terdiri dari Asia Low 2.528,00 yang sudah diambil, SSL M5 2.526,00 yang utuh, level internal biasa 2.524,50 yang utuh dan PDL 2.521,00 yang utuh. Tidak ada batas volume atau margin lain yang menghalangi latihan.

Tuliskan asal, buffer, SL, kedua target, RR net, volume terbesar sesuai anggaran dan risiko uang yang akan kamu catat sebagai 1R. Tentukan dahulu apa yang harus dilakukan saat TP1.

<details>
<summary>Buka rekaman sampai 20.20</summary>

Posisi simulasi terisi sesuai acuan. Tidak ada sentuhan SL. Pada 20.20 TP1 pertama kali tercapai. High candle itu 2.526,80. TP2 belum tercapai. Catat volume keluar, sisa, hasil yang direalisasikan dan SL baru.

</details>

<details>
<summary>Buka sampai 20.50</summary>

Sejak partial terbentuk dua swing high 2.528,00 lalu 2.527,20 dengan low perantara 2.524,80. LH sudah diketahui pukul 20.45. Sampai saat itu belum ada close di bawah low perantara. Pukul 20.50 M5 ditutup 2.524,40 dengan ATR sebelumnya 1,88073. SL dan TP2 belum tersentuh.

Tulis apakah kamu akan mengubah SL, jam perubahan dan alasanmu.

</details>

<details>
<summary>Buka akhir dan status jurnal</summary>

M5 berikut membuka di 2.524,40, high 2.528,00, low 2.524,10 dan close 2.527,90. Hitung hasil sisa dan hasil total dalam USD serta R. Jurnal latihan menyimpan satu transaksi lengkap dengan label WIN dan hasil bersih gabungan.

Pada sesi berikut di hari yang sama ada dua transaksi lain yang sudah selesai, masing-masing LOSS −15 dan LOSS −12. Apakah entry baru boleh diproses sekarang?

</details>

<details>
<summary>Nilai sepuluh bukti tanpa mengubah keputusan lama</summary>

1. Asal SELL memakai high tertinggi 2.531,40.
2. Buffer 0,60. SL 2.532,00.
3. TP1 2.526,00. Asia Low sudah diambil. TP2 memakai PDL 2.521,00.
4. Potensi hasil 3,65 dan risiko 2,35 per unit. RR net sekitar 1,55 memenuhi ambang.
5. Volume 0,10 lot. Risiko 23,50 USD. Langkah 0,11 melampaui anggaran.
6. Pukul 20.20 tutup 0,05 lot, realisasikan 18,25 USD. Sisa 0,05 lot.
7. SL sisa 2.529,65 setelah biaya.
8. Pukul 20.50 close BOS setelah LH diketahui. Tambahkan 0,56 ke 2.527,20. SL maju ke 2.527,76.
9. Pada 20.55 sisa keluar di SL. Lima unit × (2.530,00 − 2.527,76 − 0,35) = 9,45 USD. Total 27,70 USD atau sekitar 1,18R.
10. Net harian +0,70 USD tetapi dua LOSS sudah mencapai batas jumlah. Hentikan entry baru.

Target delapan dari sepuluh. Jika risiko melampaui anggaran, SL dilonggarkan atau kamu tetap entry setelah penguncian, ulangi bagian itu meskipun hasil akhirnya positif. Untuk salah satuan kembali ke Bab 50–51. Untuk kesalahan jumlah sisa dan urutan SL kembali ke Bab 52–54.

</details>

## Uji paham Bab 55

**1.** Ada dua rugi dengan satu kemenangan di antaranya. Batas dua kejadian rugi. Bagaimana hasil hitung langsung?

- **A.** Terkunci.
- **B.** Kembali nol setelah menang.
- **C.** Wajib menunggu rugi ketiga.

<details>
<summary>Periksa 1</summary>

**A.** Kedua kejadian masih termasuk pada hari yang sama.

</details>

**2.** Batas jumlah belum tercapai, tetapi rugi net tepat mencapai batas uang aktif. Apa tindakanmu?

- **A.** Tunggu melampaui batas.
- **B.** Kecilkan lot lalu entry.
- **C.** Hentikan entry baru.

<details>
<summary>Periksa 2</summary>

**C.** Satu batas tercapai sudah cukup.

</details>

**3.** Apa arti WARNING untuk keputusan entry?

- **A.** Entry pasti siap.
- **B.** Ada peringatan risiko dan syarat lain tetap harus diperiksa.
- **C.** Semua posisi sudah ditutup.

<details>
<summary>Periksa 3</summary>

**B.** Peringatan berbeda dari penguncian penuh.

</details>

**4.** Posisi keluar di SL sesudah trailing. Bagaimana mengetahui hasil uangnya?

- **A.** Hitung setiap bagian sesuai harga, volume dan biaya.
- **B.** Selalu negatif satu R.
- **C.** Selalu nol.

<details>
<summary>Periksa 4</summary>

**A.** Harga SL terakhir bisa sudah melampaui entry ke arah yang menguntungkan.

</details>

**5.** Status terkunci dan setup baru terlihat lengkap. Apa yang bisa disimpan?

- **A.** Profit seolah sudah entry.
- **B.** Bukti setup dan alasan tidak mengambil transaksi.
- **C.** Order baru berukuran minimum.

<details>
<summary>Periksa 5</summary>

**B.** Pisahkan pengamatan dari transaksi yang benar-benar terjadi.

</details>

Target teori empat dari lima, terpisah dari ujian sepuluh bukti.

## Matikan penanda satu demi satu

Sampai di sini saya masih menyediakan arah, area atau angka yang perlu kamu periksa. Di Level 8 kita mulai dari dua chart yang berhenti pada jam yang sama. Kalau H1 sudah menutup satu jam baru sementara H4 masih berjalan, informasi mana yang boleh kamu bawa ke peta?

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Periksa [readDailyCircuitBreaker](../../../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-quant-engine.js), [pemanggilan dashboard](../../../app/src/main/assets/apps/mapping/js/ict-workspace/dashboard-v2.js), [filter Mapping](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js) dan [pengelolaan posisi](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js). Pisahkan snapshot hari WITA, hitung langsung dan input pengunci ke Mapping. Contoh tidak menyimpulkan bahwa hasil pemantauan otomatis menjadi label jurnal. Simpan waktu tiap keputusan sebelum membuka hasil. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
