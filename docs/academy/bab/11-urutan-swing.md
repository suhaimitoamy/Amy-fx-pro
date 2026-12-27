# Bab 11 · Higher High, Higher Low, Lower High dan Lower Low
<!-- urutan-swing@1 -->
> Beri label pada swing yang sudah terkonfirmasi dengan membandingkan titik sejenis, lalu bedakan pola naik, turun dan campuran.

## Dua catatan, bukan satu garis

Saat melihat grafik, kamu mungkin pernah mengatakan, “Harga ini naik dari lembah ke puncak, berarti Higher High.” Tunggu sebentar. Setiap puncak memang lebih tinggi dari lembah yang ada di dekatnya; itu belum membuktikan puncak baru lebih tinggi dari puncak sebelumnya.

Ambil selembar kertas. Buat dua kolom: high terakhir dan low terakhir. Setiap kali swing terkonfirmasi, bandingkan dengan harga yang ada pada kolom jenisnya. Setelah mencatat hasil, baru ganti angka acuan di kolom tersebut.

Ada empat nama yang akan sering kamu temui.

| Label | Perbandingan |
|---|---|
| HH — Higher High | Puncak baru lebih tinggi dari puncak sebelumnya |
| LH — Lower High | Puncak baru lebih rendah dari puncak sebelumnya |
| HL — Higher Low | Lembah baru lebih tinggi dari lembah sebelumnya |
| LL — Lower Low | Lembah baru lebih rendah dari lembah sebelumnya |

Jika angkanya sama, tuliskan setara. Jangan paksa menjadi HH/LH. Kita akan membahas equal high dan low lebih dalam pada bab likuiditas. Jika titik pertama belum punya pembanding, jadikan acuan awal saja.

## Bacalah rekaman sedikit demi sedikit

Dalam simulasi M5 ini, lima swing sudah pasti terkonfirmasi pada waktu masing-masing. Kita tidak perlu menebak pola dari warna candle.

| Diketahui sejak | Jenis | Harga | Hasil |
|---|---|---:|---|
| 10.10 | Low | 2420 | Acuan low awal |
| 10.15 | High | 2435 | Acuan high awal |
| 10.25 | Low | 2426 | HL terhadap 2420 |
| 10.30 | High | 2444 | HH terhadap 2435 |
| 10.40 | Low | 2433 | HL terhadap 2426 |

Dua hal bergerak naik: puncak yang sudah tercapai dan lembah yang tidak turun sedalam sebelumnya. Ini bukti struktur naik pada skala yang dipakai. Bukan ramalan bahwa candle berikutnya pasti hijau.

Sekarang lanjutkan:

- 10.50: high baru 2441, yaitu LH karena 2441 < 2444.
- 11.00: low baru 2431, yaitu LL karena 2431 < 2433.
- 11.10: high baru 2443, yaitu HH karena 2443 > 2441.

Perhatikan baris terakhir. 2443 kurang dari puncak 2444, tetapi tetap HH relatif terhadap puncak **tepat sebelumnya** 2441. Kita tidak menyebutnya penembusan puncak utama 2444. Di sinilah label titik dan struktur mayor perlu dibedakan.

Kalau kamu membandingkan swing minor dengan swing mayor secara bergantian, hampir setiap hasil dapat terlihat seperti alasan untuk BUY atau SELL. Tetapkan satu skala saat menyusun daftar. Baca skala lain secara terpisah, baru hubungkan pada bab nested range.

## Ketika pasangan tidak sepakat

HH dan LL sama-sama muncul? Artinya jangkauan harga melebar: puncak lebih tinggi sekaligus lembah lebih rendah. LH dan HL? Dua sisi mulai mendekat. Itu penyempitan, belum tentu harga keluar ke atas atau bawah.

Kalau hanya ada satu high baru, low terbaru belum terkonfirmasi, jangan mengarang label low agar bisa menyimpulkan tren. Catat yang diketahui. Pada rekaman, jangan mengambil high atau low dari bagian yang belum terlihat. Kesabaran menghindari keputusan yang tampak hebat di chart historis tetapi tidak dapat dibuat saat itu.

## Praktik · Isi dua baris catatanmu

Semua titik berikut sudah terkonfirmasi pada waktu yang diberikan. Percobaan ini menggunakan harga ilustratif.

| Waktu | Titik | Harga |
|---|---|---:|
| 09.05 | High | 2500 |
| 09.10 | Low | 2490 |
| 09.20 | High | 2504 |
| 09.30 | Low | 2494 |
| 09.40 | High | 2504 |
| 09.50 | Low | 2492 |
| 10.00 | High | 2501 |
| 10.10 | High | 2503 |

Pada dua baris high berurutan, tetap bandingkan dengan high terdahulu yang terkonfirmasi; tak perlu mengarang low di antaranya.

1. Label high 09.20? | Setara | LH | HH
2. Label low 09.30? | Low awal | HL | LL
3. Label high 09.40? | LH | HH | Setara
4. Label low 09.50? | LL | HL | Setara
5. Pada 10.10, bagaimana label high terhadap 10.00? | HH | LH | Setara

<details>
<summary>Buka catatan pembanding</summary>

1. C · 2504 di atas 2500.
2. B · 2494 di atas 2490.
3. C · 2504 sama dengan 2504, bukan lebih tinggi.
4. A · 2492 di bawah 2494, walau masih di atas low awal 2490.
5. A · 2503 lebih tinggi dari 2501; belum melampaui batas lama 2504.

</details>

## Uji paham

1. Low baru 70, low sebelumnya 73. Label? | LL | LH | HL
2. High terbaru 94 setelah high sebelumnya 97. Labelnya? | LL | HH | LH
3. Jika high awal 100 dan high berikutnya belum terkonfirmasi, bolehkah menetapkan HH? | Boleh bila candle hijau | Belum | Boleh bila intrabar naik
4. Dua high berturut-turut 106 dan 106, dengan aturan perbandingan ketat. Apa label kedua? | LH | HH | Equal high
5. Puncak naik dari 80 menjadi 84 dan low turun dari 72 menjadi 69. Apa yang ditunjukkan langsung? | Rentang melebar | Tren bullish pasti | Range menyempit

<details>
<summary>Bandingkan titik sejenis</summary>

1. A/1 · Lembah baru lebih rendah.
2. C/1 · Perbandingan high dengan high menghasilkan LH.
3. B/2 · Label membutuhkan swing lengkap, bukan posisi intrabar.
4. C/1 · Tidak ada perbedaan harga.
5. A/3 · Ekstrem atas naik serta bawah turun, tidak membuktikan kelanjutan satu arah.

</details>

Setelah mampu memberi label, kamu akan lebih mudah menilai apakah chart menunjukkan tren yang jelas atau sekadar bergerak bolak-balik.
