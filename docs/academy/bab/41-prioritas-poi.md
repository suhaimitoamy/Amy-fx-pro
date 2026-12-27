# Bab 41 · Prioritas POI berdasarkan bias
<!-- prioritas-poi@1 -->
> Urutkan zona yang sudah lulus filter, dengan jelas membedakan prioritas model aplikasi dari keputusan entry.

## Jika ada lima kotak yang sama-sama sah

Kamu mempunyai konteks H4 dan H1 bullish, M15 range 2470–2490, EQ 2480, harga saat ini 2480,30. Semua zona berikut BUY, fresh, di discount, bentuk sudah diperiksa.

| Kartu | Jenis | Batas | Terbentuk |
|---|---|---|---|
| A | OB | 2471–2473 | 10.00 |
| B | FVG | 2472–2474 | 10.15 |
| C | FVG | 2478–2479 | 11.00 |
| D | OB | 2475–2476,50 | 10.30 |
| E | FVG | 2476–2477,50 | 10.45 |

C paling dekat, berjarak 1,30 dari tepi atas. Tetapi kita hendak menerapkan filter prioritas model Amy FX Pro tertentu, bukan memilih berdasarkan dekat saja. Pasangan overlap A+B 2472–2473 dan D+E 2476–2476,50. Asumsikan pita OTE yang aktif 2472,80–2474,60. A+B bersinggungan dengan pita, D+E tidak.

Model pro.521 menyusun kelompok sebelum membandingkan jarak:

| Urutan | Kelompok | Contoh |
|---|---|---|
| 1 | OB + FVG yang bersinggungan OTE | A+B |
| 2 | OB atau FVG tunggal yang bersinggungan OTE | A dan B |
| 3 | OB + FVG tanpa OTE | D+E |
| 4 | Zona tunggal tanpa OTE | C, D, E |

A+B berjarak 7,30, jauh dibanding C. Meski begitu, A+B menjadi POI prioritas dalam aturan tersebut. Ini keputusan pengurutan lokasi yang pantas dipantau. Jika pengguna tidak sanggup menunggu harga menuju area itu dan ingin model lain, keputusan harus dibuat dalam evaluasi sistem, bukan mengubah filter sewaktu harga berjalan.

Di dalam kelompok yang sama, model membandingkan jarak ke zone (0 jika harga sudah berada di dalam) dan waktu pembentukan yang lebih baru bila jarak sama. Jarak bukan dari titik tengah jika definisi yang dipakai adalah jarak terdekat ke tepi. Untuk BUY dari atas, harga 2480,30 terhadap tepi atas 2473 berjarak 7,30.

## Perubahan urutan bukan berarti peta salah

Jika OB A gugur karena full fill atau aturan kunjungan kedua, A+B tidak lagi tersedia, tetapi B mungkin masih valid. B dapat naik menjadi prioritas. Jika A dan B sama-sama gugur, lihat D+E dan zona lain. Jika OTE lama batal, kedua gabungan kini tidak mendapat prioritas karena OTE; D+E yang lebih dekat dapat mendahului A+B pada kelompok gabungan yang sama.

Tetapkan kapan data dinilai. Pada 10.10, B belum terbentuk; pada 10.15 baru bisa membandingkan A+B. Jangan menampilkan seolah fitur mengetahui irisan di masa sebelum kedua pembentuk lengkap.

## Kapan berhenti menentukan prioritas?

Jika bias tidak selaras pada model yang membutuhkan H4 dan H1 searah, kedua sisi menjadi area pantauan, bukan memilih POI BUY/SELL semata-mata dari ranking. Data rusak juga berarti status tidak dapat dipercaya. Jika tidak ada zona searah yang lolos, jawab “belum ada kandidat”. Jangan mengendurkan definisi hanya karena semua area gugur.

Dalam model diskresioner, trader bisa memberi bobot berbeda pada kualitas displacement, lokasi relatif, untuhnya target, atau metode tanpa OTE. Tidak ada bukti di sini bahwa urutan aplikasi selalu memberi performa terbaik. Tujuan latihan ini adalah memahami cara sebuah model diterapkan secara konsisten, sehingga nanti dapat dievaluasi dengan replay dan jurnal.

## Praktik · Baca prioritas dari sisi SELL

Konteks bearish, semua zona lulus filter awal. Range 100–140; harga 118. Pita OTE SELL 131–133.

| Kartu | Jenis | Batas |
|---|---|---|
| P | OB SELL | 129–132 |
| Q | FVG SELL | 131–134 |
| R | FVG SELL | 121–123 |
| S | OB SELL | 124–126 |
| T | FVG SELL | 125–127 |

1. Irisan P+Q berapa? | 125–126 | 131–132 | 129–134
2. Prioritas model awal? | T | R karena dekat | P+Q karena gabungan mengenai OTE
3. Jika P invalid tetapi Q masih valid, pilih? | R | S+T | Q
4. Jika P dan Q invalid, gabungan tersisa yang lulus? | S+T | Tidak ada | P+Q
5. Bila tidak ada kandidat sesuai bias dan status, tindakan? | Catat belum ada POI valid | Beri sinyal langsung | Selalu pilih zona berlawanan

<details>
<summary>Urutkan kelompok sebelum jarak</summary>

1. B · max(129,131)=131; min(132,134)=132.
2. C · Gabungan P+Q mengenai OTE.
3. C · Q zona tunggal dengan OTE, gabungan hilang.
4. A · S+T beririsan 125–126, tanpa OTE.
5. A · Kriteria tidak terpenuhi, menunggu adalah keputusan sah.

</details>

## Uji paham

1. Pada model pro.521, OB+FVG mengenai OTE dibanding zona tunggal non-OTE? | Prioritas lebih dahulu | Pilih yang dekat tanpa lihat kelompok | Selalu diabaikan
2. Dalam kelompok sama, jika jarak sama, model melihat? | Warna chart | Balance akun | Waktu pembentukan lebih baru
3. Pembentuk gabungan hilang karena invalid. Apa akibat? | Gabungan tetap aktif | Gabungan jadi fresh | Cabut kandidat gabungan
4. Bias ketat menjadi netral karena konflik, ini berarti? | Paksa BUY | Zona hanya kandidat pantauan sesuai konteks | Langsung pindah SELL
5. Ranking zona tinggi apakah membuktikan entry sudah valid? | Tidak | Ya | Ya jika OTE

<details>
<summary>Pembahasan</summary>

1. A/1 · Kelompoknya diprioritaskan dulu.
2. C/2 · Model memakai urutan jarak, lalu waktu.
3. C/2 · Gabungan tidak dapat dipertahankan tanpa semua pembentuk.
4. B/3 · Arah kerja belum selaras.
5. A/3 · Ranking area berbeda dari model eksekusi lengkap.

</details>

