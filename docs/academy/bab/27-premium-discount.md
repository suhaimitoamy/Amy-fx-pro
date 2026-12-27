# Bab 27 · Premium, Discount dan Equilibrium
<!-- premium-discount@1 -->
> Ukur posisi harga relatif terhadap range, termasuk zona yang menyeberangi titik tengah, tanpa menjadikannya sinyal otomatis.

## Murah dibanding apa?

Ketika berbelanja, barang yang biasanya berharga 100 ribu lalu ditawarkan 80 ribu terasa murah. Tetapi jika barang itu biasanya 60 ribu, 80 ribu justru mahal. Kata “murah” selalu membutuhkan pembanding.

Dalam pembacaan ICT, pembandingnya ialah range yang sedang digunakan. Ketika harga berada di bagian bawah range, istilahnya **discount**, sedangkan bagian atas disebut **premium**. Titik tengahnya disebut **equilibrium (EQ)**.

Misalkan yang kita gunakan XAU/USD M15 dengan low 2410 dan high 2430. Lebarnya $20. Setengahnya $10. Jadi titik tengah berada di 2420, yaitu 2410 ditambah $10.

| Posisi harga | Nama |
|---|---|
| 2410–2419,99 (dengan resolusi 0,01) | Discount |
| 2420 tepat | Equilibrium |
| 2420,01–2430 | Premium |

Batas sendiri adalah tepi. Jika harga sudah berada di luar range, lebih berguna mencatat “di luar atas/bawah” daripada menganggapnya terus berada pada premium atau discount yang valid. Kita belum menyatakan harga emas murah/mahal secara fundamental.

!sim equilibrium

Setelah memahami gambar, hitung:

**EQ = (high + low) ÷ 2**

Posisi (%) = (harga − low) ÷ (high − low) × 100%.

Jika harga 2422, jaraknya dari low 2410 adalah 12. Bagi 20, hasil 0,60 atau 60%, yaitu premium. Ini posisi di dalam range, bukan probabilitas naik 60 persen.

## Harga tetap, label berubah

Coba bayangkan tiga range terpisah untuk harga 2422:

| Low–high | EQ | Posisi harga 2422 |
|---|---:|---|
| 2410–2430 | 2420 | Premium 60% |
| 2416–2436 | 2426 | Discount 30% |
| 2412–2432 | 2422 | EQ 50% |

Tidak ada kontradiksi. Pembandingnya berbeda. Jika H4 dan M15 memiliki range bertingkat, harga yang sama pun dapat premium di satu skala dan discount pada skala lainnya. Kita akan membahas hubungan ini pada Bab 31.

## Apa maknanya bagi sebuah zona?

Sebagian model ICT mencari area reaksi BUY di discount saat konteks bullish dan SELL di premium saat konteks bearish. Tetapi posisi harga di discount tidak membuktikan BUY valid. Struktur, lokasi area, alasan pembatalan, dan konteks masing-masing harus diperiksa.

Dalam konvensi pemilihan zona Amy FX Pro pada range 2410–2430, area BUY yang diuji harus seluruhnya berada di sisi bawah EQ dan tetap di dalam range; tepi atas tepat EQ dapat diterima. Untuk SELL lakukan cermin. Inilah filter model aplikasi, bukan hukum universal.

| Area | Jenis pengujian | Hasil lokasi |
|---|---|---|
| 2416–2419 | BUY | Seluruhnya discount |
| 2416–2420 | BUY | Sampai EQ, tidak menyeberang |
| 2416–2420,10 | BUY | Sebagian masuk premium |
| 2409–2413 | BUY | Sebagian di luar range |
| 2421–2425 | SELL | Seluruhnya premium |

Titik tengah area 2416–2420,10 berada pada discount, tetapi area itu sendiri melewati EQ. Jika model meminta seluruh zona di sisi bawah, melihat titik tengah saja tidak cukup. Bila kamu mengikuti model diskresioner yang memperbolehkan zona tumpang tindih, nyatakan aturan berbeda itu, bukan menganggap hasil filter aplikasi keliru tanpa memeriksa kriterianya.

## Praktik · Baca lokasi, bukan sinyal

Range yang sah 100–140. Harga 125. Contoh areanya 112–120, 118–123, 120–129.

1. EQ range? | 130 | 120 | 110
2. Persentase posisi 125? | 25% | 75% | 62,5%
3. Area 118–123 terhadap EQ? | Menyeberangi EQ | Seluruhnya premium | Seluruhnya discount
4. Area 112–120 memenuhi filter lokasi BUY tepi EQ inklusif? | Ya | Tidak | Hanya bila harga pasti naik
5. Harga 145 berada di? | Equilibrium | Discount | Di luar atas range

<details>
<summary>Hitung jarak dari low dan periksa kedua tepi zona</summary>

1. B · (100 + 140) ÷ 2 = 120.
2. C · (125 − 100) ÷ 40 = 62,5%.
3. A · Bawahnya 118, atasnya 123.
4. A · Seluruh area berada di dalam range dan paling atas tepat EQ.
5. C · 145 melebihi 140.

</details>

## Uji paham

1. Range 80–120, EQ? | 80 | 100 | 110
2. Harga 90 pada range tersebut? | Discount | Premium | Di luar
3. Apakah harga di discount otomatis sinyal BUY? | Tidak | Ya jika M5 | Ya
4. Satu harga dapat discount pada H4 dan premium M15 karena? | Leverage berubah | Range berbeda | Harga yang sama pasti salah
5. Zona SELL 99–108 pada range 80–120, syarat seluruh premium. Lulus? | Ya karena midpoint > EQ | Ya | Tidak, sebagian di bawah EQ

<details>
<summary>Pembahasan</summary>

1. B/1 · Titik tengah dua batas.
2. A/1 · 90 berada di bawah 100 dan di dalam range.
3. A/3 · Lokasi merupakan penyaring konteks, bukan konfirmasi entry.
4. B/2 · Lokasi relatif terhadap pasangan batas.
5. C/3 · Batas bawah 99 melintasi EQ 100.

</details>

