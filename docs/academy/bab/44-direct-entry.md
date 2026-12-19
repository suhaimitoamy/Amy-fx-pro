# Bab 44 · Direct Entry dan Batas Jarak

[Belajar](../ACADEMY_CURRICULUM.md) · Level 6 · Konfirmasi entry M5 · Direct entry

## 1. Seberapa jauh harga boleh bergerak?
Sesudah konfirmasi yang sah, model memeriksa apakah harga sekarang masih cukup dekat dengan acuan. Batas jarak adalah setengah dari nilai yang lebih kecil antara ATR dan jarak acuan ke SL. Body di atas 1,2 kali ATR tergolong besar dan mengarahkan pemeriksaan ke retracement.

## 2. Dua harga di sekitar ambang
Acuan BUY 2.410, SL 2.408,50 dan ATR 2,00. Jarak maksimum 0,75. Harga 2.410,70 masih lolos uji jarak. Harga 2.410,80 sudah terlalu jauh.

Pada harga pertama, hitung ulang risiko dan ruang ke TP1 dari harga yang benar-benar diuji. Direct entry tetap memerlukan RR net minimal 1,5 serta seluruh syarat kesiapan lainnya.

## 3. Lima sen sesudah konfirmasi

> Simulasi XAU/USD, WITA. Kita memakai candle akhir pertama [Bab 43](43-konfirmasi-close-m5.md) sebagai masukan uji. Daftar target setiap tiket disediakan terpisah untuk menguji keputusan entry. Semua perbandingan harga dilakukan sebelum ada M5 berikutnya yang selesai.

Pukul 15.35. Kamu sudah menunggu harga datang, menemukan garis yang tepat dan membiarkan candle selesai. Akhirnya close tercatat 2.498,20. Ketika kamu selesai membaca angkanya, harga di sebelah kanan sudah 2.498,25.

Saya mau kamu menyimpan kedua angka itu. Seandainya kita menulis 2.498,20 saja di jurnal, padahal keputusan baru dibuat saat 2.498,25 tersedia, apa yang akan hilang dari catatan kita?

## 4. Dua harga di satu tiket

Pada **direct entry**, harga penutupan candle konfirmasi menjadi acuan untuk memeriksa kemungkinan masuk langsung. Kita perlu memeriksa lagi harga yang benar-benar tersedia. Dalam simulasi ini belum ada posisi, semua pengaman lolos, bias dan zona tetap berlaku.

| Tiket P · BUY | Data simulasi |
|---|---:|
| Close acuan | 2.498,20 |
| ATR sebelum break | 2,07883… |
| Body searah | 2,00 |
| Stop Loss (SL) | 2.494,78 |
| Target terdekat (TP1) | 2.504,30 |
| Biaya per troy ounce | 0,35 |
| RR net pada acuan | 1,5252 |

SL menunjukkan batas risiko pada tiket. TP1 tujuan pertama. Kolom **RR net** membandingkan potensi hasil yang tersisa menuju TP1 dengan risiko ke SL setelah memperhitungkan biaya. Angka 1,5252 berarti potensi hasil bersih sekitar 1,53 kali risiko model. Di Level 7 kamu yang akan menghitungnya. Sekarang saya sediakan angka pada setiap harga agar perhatianmu ada pada keputusan.

Apakah kita boleh memeriksa jalur langsung di harga acuan?

<details>
<summary>Baca dua syarat pada saat close</summary>

Dorongan 2,00 memenuhi syarat dan masih di bawah batas besar sekitar 2,49460. RR net 1,5252 memenuhi minimum 1,5. Jadi metode awal pada tiket ini **DIRECT**.

Kalau body sudah tergolong besar, kita akan langsung memeriksa kemungkinan harga kembali. Candle kuat bisa membawa harga jauh dari tempat asal dorongan. Kita tidak memberi kelonggaran jarak hanya karena gambarnya tampak meyakinkan.

</details>

## 5. Berapa jauh kita boleh bergeser?

Taruh ujung penggaris di 2.498,20. Ada dua ukuran yang perlu kamu lihat di sampingnya.

1. ATR sebelum break sekitar 2,07883.
2. Jarak dari acuan ke SL adalah 2.498,20 dikurangi 2.494,78, yaitu 3,42.

Ambil yang **lebih kecil**, lalu bagi dua. Toleransinya sekitar **1,039416**. Kita membandingkan selisih mutlak antara harga terkini dan acuan dengan batas itu. Tepat pada batas masih termasuk dekat.

Kenapa ada dua ukuran? Kalau gerak lima menit sedang lebar sedangkan ruang dari acuan ke SL sempit, memakai ATR sendirian bisa mengizinkan pergeseran yang besar dibanding risiko awal. Kalau SL jauh, menggunakan jarak SL sendirian bisa mengabaikan ukuran gerak M5. Pembatas yang lebih kecil berlaku pada tiket tersebut.

Coba uji tanpa chart. Andaikan ATR 4,00 dan jarak ke SL 1,60. Berapa toleransinya?

<details>
<summary>Periksa ukuran yang membatasi</summary>

Setengah dari 1,60 adalah 0,80. Jika kamu mendapat 2,00, kamu sudah membagi dua tetapi belum memilih ukuran yang lebih kecil.

</details>

## 6. Jarak lolos. Baca baris berikutnya

Di tiket P, perubahan lima sen jelas masih dekat. Sekarang buka dua baris yang tadi belum saya tampilkan.

| Harga BUY | Risiko net | Hasil net ke TP1 | RR net |
|---|---:|---:|---:|
| 2.498,20 | 3,77 | 5,75 | 1,5252 |
| 2.498,25 | 3,82 | 5,70 | 1,4921 |

Letakkan satu jari di SL, satu lagi di TP1. Keduanya diam. Saat kamu menaikkan harga BUY, jarak ke SL bertambah dan ruang ke tujuan berkurang. Itu sebabnya satu perubahan kecil memengaruhi dua kolom sekaligus.

Pilih keputusan pada harga kedua. Langsung siap, tunggu harga kembali, atau ganti TP1 dengan target yang lebih jauh?

<details>
<summary>Buka keputusan pada 2.498,25</summary>

Jarak lolos tetapi RR net sudah kurang dari 1,5. **Tolak jalur langsung di harga ini.** Ada kandidat kembali yang masih layak di 2.497,20. Status tiket menjadi WAIT_RETRACEMENT. Kita akan memeriksa asal angka itu di Bab 45.

Jangan menggeser TP1 agar hasil pembagian terlihat bagus. Kita menilai kesempatan yang tersedia di depan target valid terdekat. Mengubah target akan menjawab pertanyaan tentang tiket lain.

</details>

Kalau harga masih 2.498,20 saat diperiksa, tiket P memenuhi kedua syarat dan hasilnya **ENTRY_READY**. Dalam latihan artinya rencana lolos pada harga itu. Mapping tidak membuktikan order telah dikirim atau terisi di broker. Catatan harga rencana dan harga eksekusi tetap dua hal terpisah.

## 7. Sekarang biarkan RR lolos

Saya beri kamu pasar simulasi lain dengan masukan konfirmasi yang sama. Pada tiket Q, daftar liquidity yang disediakan memiliki target terdekat 2.508,50. Tiket P tidak diubah. Kita ingin mengisolasi pemeriksaan jarak.

| Harga Q | Selisih | RR net |
|---|---:|---:|
| 2.499,23 | 1,03 | 1,8583 |
| 2.499,24 | 1,04 | 1,8524 |

Keduanya memenuhi 1,5. Kalau di layar batas ditulis 1,04 setelah pembulatan, mungkin kamu akan menerima keduanya. Buka angka yang dipakai dalam hitungan, 1,039416… Mana yang masih memenuhi?

<details>
<summary>Perbesar selisih satu sen</summary>

Selisih 1,03 masih dekat. Selisih 1,04 sudah melewati batas sebenarnya. Baris pertama siap, baris kedua perlu menunggu kandidat kembali yang layak.

Coba ucapkan perbedaannya dengan tiket P. Pada P yang menggagalkan jalur langsung adalah RR terkini. Pada Q baris kedua yang gagal adalah jarak. Kalau kita hanya menyimpan kata “tunggu”, besok kamu tidak tahu bagian mana yang perlu dilatih.

</details>

## Praktik mandiri · harga SELL bergerak turun

Tiket S terpisah. Konfirmasi SELL sah, dorongan biasa, data dan pengaman lolos. Close acuan 2.530,00, ATR 1,60, SL 2.532,00, TP1 2.524,00. Biaya 0,35. RR net awal 2,4043. Zona dan rencana tetap berlaku. Tiap baris adalah cuplikan alternatif tepat sesudah konfirmasi.

| Cuplikan | Harga | RR net |
|---|---:|---:|
| S1 | 2.529,80 | 2,1373 |
| S2 | 2.529,20 | 1,5397 |
| S3 | 2.529,19 | 1,5316 |

Tulis toleransi, keputusan jalur langsung pada ketiga cuplikan dan alasan RR berkurang saat harga turun. Kita belum diberi kandidat kembali, jadi batasi jawaban pada kelayakan langsung.

<details>
<summary>Periksa lima bukti pada tiket S</summary>

1. Jarak ke SL 2,00, ATR 1,60. Toleransi 0,80.
2. S1 berjarak 0,20, masih memenuhi.
3. S2 berjarak tepat 0,80. RR net masih lolos sehingga jalur langsung masih layak.
4. S3 berjarak 0,81. Tolak jalur langsung walaupun RR net di atas 1,5.
5. Harga SELL yang lebih rendah mendekati TP1 di bawah dan menjauh dari SL di atas. Kedua perubahan mengurangi RR.

Sasaran empat dari lima. Jika kamu mengejar S3, ulangi dari S2 dengan penggaris tetap. Jika kamu mengurangi harga terkini dari acuan lalu mendapat nilai negatif pada contoh BUY, gunakan besar selisih tanpa tanda.

</details>

## Uji paham Bab 44

**1.** Dorongan valid tetapi tergolong besar. Apa yang diperiksa dalam model ini?

- **A.** Jalur langsung dengan toleransi dua kali lipat.
- **B.** Kandidat retracement yang memenuhi syarat.
- **C.** Target terjauh agar rasio membesar.

<details>
<summary>Periksa 1</summary>

**B.** Kategori besar melewati pilihan langsung dan membawa kita ke pemeriksaan harga kembali.

</details>

**2.** ATR 1,80, jarak acuan ke SL 3,00. Berapa toleransinya?

- **A.** 0,90.
- **B.** 1,50.
- **C.** 1,80.

<details>
<summary>Periksa 2</summary>

**A.** Separuh ukuran yang lebih kecil adalah 0,90.

</details>

**3.** Harga masih dekat. RR net awal 1,56 lalu menjadi 1,48. Apa keputusan langsung?

- **A.** Tetap gunakan angka awal.
- **B.** Abaikan biaya.
- **C.** Tolak pada harga terkini.

<details>
<summary>Periksa 3</summary>

**C.** Harga yang tersedia harus memenuhi ambang juga.

</details>

**4.** Jarak tepat di batas dan RR net tepat 1,5. Syarat lain lengkap. Bagaimana hasil kedua pemeriksaan?

- **A.** Keduanya lolos.
- **B.** Jarak gagal.
- **C.** RR gagal.

<details>
<summary>Periksa 4</summary>

**A.** Batas jarak maksimum dan rasio minimum sama-sama inklusif.

</details>

**5.** Apa bukti yang masih diperlukan untuk mencatat transaksi riil meski ENTRY_READY tampil?

- **A.** Foto warna candle.
- **B.** Konfirmasi eksekusi dari broker.
- **C.** Prediksi target berikutnya.

<details>
<summary>Periksa 5</summary>

**B.** Kelayakan simulasi tidak memberi harga pengisian transaksi riil.

</details>

Sasaran teori empat dari lima. Simpan terpisah dari tiket SELL.

## Angka yang tersisa di layar

Bawa tiket P ketika harga 2.498,25. Tadi saya mengatakan kita bisa menunggu di 2.497,20. Coba ambil open dan close candle penembus, lalu cari titik di tengahnya. Di Bab 45 kita akan melihat kapan angka itu bisa berubah dan kapan sebuah FVG M5 masih terlalu dini untuk digunakan.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Periksa [planEntry dan netRR](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js) lalu [checkEntry](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js). Tiket adalah input uji terpisah dengan daftar target terkendali. Jangan menyimpulkan daftar pools dari potongan enam M5. Berikan angka presisi sebelum pembulatan untuk kasus dekat batas. Gunakan setiap cuplikan dari keadaan awal tersendiri sebelum ada M5 tambahan. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
