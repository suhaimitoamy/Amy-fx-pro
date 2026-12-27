# Bab 26 · Memilih dealing range yang signifikan
<!-- dealing-range@1 -->
> Pilih dua batas struktural yang dapat dibuktikan, catat waktu keduanya tersedia, dan jangan mengambil range dari ekstrem layar sembarangan.

## Kotak di chart bukan sekadar dua garis

Saat membuka chart, kamu melihat harga terendah dan tertinggi yang kebetulan terlihat pada layar. Kamu bisa menggambar kotak lebar di antaranya. Apakah kotak itu otomatis dealing range yang relevan?

Tidak selalu. Kotak tersebut harus menjawab pertanyaan analisis. **Dealing range** adalah rentang acuan harga yang kita gunakan untuk menilai posisi, area internal, dan batas eksternal berdasarkan struktur yang relevan. Ada beberapa cara menentukan range, bergantung pada model. Yang penting adalah dua batas memiliki alasan yang konsisten dan tidak dipilih setelah mengetahui hasil.

Pada skala M15, versi pro.521 Amy FX Pro menggunakan pasangan swing high mayor dan swing low mayor terbaru yang sudah diketahui sebagai dealing range M15. Ini bukan satu-satunya cara dalam seluruh pembelajaran ICT. Range impuls tertentu bisa mempunyai anchor berbeda. Pada skala H4 atau H1, titik mayor yang lebih besar bisa menjadi konteks induk.

Kita mulai dengan cara menemukan dua mayor dari daftar minor yang sudah terkonfirmasi, seperti Bab 10.

## Contoh: range baru tersedia pada waktu tertentu

Lihat enam candle M15 ilustratif.

| Mulai | High | Low |
|---|---:|---:|
| 07.00 | 2421 | 2416 |
| 07.15 | 2425 | 2418 |
| 07.30 | 2422 | 2414 |
| 07.45 | 2430 | 2417 |
| 08.00 | 2423 | 2410 |
| 08.15 | 2426 | 2415 |
| 08.30 | 2422 | 2413 |
| 08.45 | 2424 | 2416 |

Candle 07.45 memiliki high 2430. Ia menjadi swing high minor setelah candle kanan 08.00 ditutup pukul 08.15. Tetapi untuk mengonfirmasi mayor dengan aturan tiga swing minor, kita masih butuh puncak minor lain di kanan. Puncak 08.15 (2426) baru terkonfirmasi ketika candle 08.30 berakhir pukul 08.45. Kini daftar puncak minor 2425 → 2430 → 2426. Mayor 2430 tersedia sejak 08.45.

Lakukan hal yang sama untuk low. Low 2410 pada 08.00 dikenal sebagai minor pukul 08.30. Daftar minor 2414 → 2410 → 2413 baru lengkap saat candle 08.45 ditutup pukul 09.00. Mayor low 2410 tersedia saat itu.

| Batas | Lokasi asal | Waktu mayor diketahui |
|---|---|---|
| 2430, high | 07.45 | 08.45 |
| 2410, low | 08.00 | 09.00 |

Jadi range 2410–2430 baru lengkap pada 09.00. Pada replay 08.35, kita tidak boleh menampilkan kotak ini seolah sudah ada. Dua harga akhirnya sudah tampak di chart historis, tetapi konfirmasi mayornya belum lengkap. Waktu yang digambar pada candle asal berbeda dengan waktu ketika keputusan benar-benar bisa dibuat.

## Pilih range untuk tujuan yang tepat

Pada pukul 09.00, lebar range ini 20 dolar. Harga di dekat 2422 berada di tengah-atas. Kalau range H4 lebih lebar, misalnya 2370–2450, posisi 2422 perlu dinilai dengan batas H4 lain. Jangan memindahkan garis M15 untuk menyesuaikannya dengan H4. Gunakan dua range berlabel sesuai skalanya.

Ada pula cara memilih rentang yang bermula dari impuls besar yang menimbulkan BOS/MSS. Dalam model itu, kita mengukur gerakan dari titik asal ke ekstrem perkembangan dorongan, bukan selalu dua mayor terakhir. Kita akan mempelajari perbedaan range konteks dan pengukuran impuls pada Bab 28. Kedua model harus disebut jelas.

Jika low mayor terbaru muncul tetapi high mayor masih yang lama, periksa apakah keduanya cocok dengan aturan range yang digunakan. Pada model terbaru-per-sisi, kedua acuan memang dapat berubah independen saat bukti mayor baru tersedia. Pada model range impuls yang dipertahankan, tidak setiap swing baru mengganti anchor. Jika high <= low, atau salah satu acuan tidak terkonfirmasi, range belum sah. Jangan mengambil titik acak dari chart agar kotaknya tetap tampil.

Jika harga menutup di luar batas range menurut aturan yang dipilih, catat range lama patah atau membutuhkan peninjauan; jangan langsung mengarang range pengganti. Bab 30 akan membahas kapan batas perlu ditinjau dan kapan tetap dipertahankan.

## Praktik · Kapan range bisa terlihat?

Pada M15, high mayor 2500 terletak pada 09.15 tetapi dikenal 10.00. Low mayor 2480 terletak 09.30 dan dikenal 10.15. Harga berakhir 2490.

1. Waktu awal range dengan kedua mayor tersebut? | 09.30 | 10.15 | 10.00
2. Lebarnya? | 20 | 40 | 10
3. Pada replay 09.45, apakah boleh menampilkan range itu sebagai range yang telah diketahui? | Ya kalau chart zoom out | Ya | Belum
4. Jika harga 2490 juga berada dalam range H4 2450–2520, apakah salah satu range harus diganti? | Ya selalu pakai M15 | Ya karena ada dua | Tidak

<details>
<summary>Periksa tanggal bukti, bukan tanggal harga asal</summary>

1. B · Keduanya baru lengkap pada 10.15.
2. A · 2500 − 2480 = 20.
3. C · Mayor kedua belum diketahui; bahkan mayor pertama belum terkonfirmasi.
4. C · Dua skala dapat memiliki range masing-masing.

</details>

## Uji paham

1. Dalam model dua mayor terbaru, kapan kotak sah? | Saat candle pertama buka | Saat dua batas terkonfirmasi | Saat harga pertama menyentuh layar
2. Mayor high belum diketahui, low mayor sudah lengkap. Status? | Range pasangan belum lengkap | Range selalu bisa dipakai | Pasti bearish
3. Apakah zoom mengubah nilai border struktural? | Tidak | Ya jika geser layar | Ya
4. Range konteks dan anchor impuls selalu sama? | Ya | Ya di semua metode | Tidak
5. Harga close di luar batas range. Apakah range pengganti otomatis sudah terkonfirmasi? | Ya | Ya jika candle panjang | Belum

<details>
<summary>Pembahasan</summary>

1. B/2 · Kedua acuan perlu bukti sebelum digunakan.
2. A/2 · Satu batas tidak membentuk pasangan lengkap.
3. A/1 · Zoom hanya mengubah area tampilan.
4. C/3 · Rentang konteks dan pengukuran dorongan memiliki tujuan berbeda.
5. C/3 · Penembusan memberi bukti invalidasi; anchor baru membutuhkan pembentukan.

</details>

