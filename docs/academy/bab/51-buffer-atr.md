# Bab 51 · ATR dan buffer stop loss
<!-- buffer-atr@1 -->
> Mengukur volatilitas menggunakan true range dan memilih bantalan struktural berdasarkan aturan yang ditetapkan sebelum transaksi.

## Apa yang sedang diukur oleh ATR?

Pada satu candle, high 102 dan low 98. Rentangnya 4. Tetapi jika close candle sebelumnya 96, harga meloncat ke area yang lebih tinggi. Rentang high−low saja tidak menyertakan jarak dari 96 ke 102.

**True Range (TR)** mengambil nilai terbesar dari tiga ukuran: high−low, |high−previous close|, |low−previous close|.

Contoh tadi: 4, 6, dan 2. TR = 6, karena jarak dari penutupan sebelumnya lebih besar. Pada tiga candle ilustratif lain:

| Candle | High | Low | Close sebelumnya | TR |
|---|---:|---:|---:|---:|
| A | 102 | 98 | 100 | 4 |
| B | 105 | 103 | 100 | 5 |
| C | 104 | 101 | 104 | 3 |

**Average True Range (ATR)** adalah ukuran rata-rata/halusan true range selama periode tertentu. Untuk ilustrasi sederhana, rata-rata tiga TR tersebut (4+5+3)÷3 = 4. Pada ATR14 Wilder, setelah inisialisasi rata-rata 14 TR, nilai berikut dihitung (ATR sebelumnya ×13 + TR baru)÷14. ATR bukan penunjuk arah; ia bisa meningkat saat harga naik maupun turun. Nilainya pada XAU/USD dinyatakan dalam satuan harga, misalnya ATR 2 berarti ukuran gerak kira-kira $2 per ounce pada timeframe dan periode yang digunakan.

## Memasang penggaris dari ekstrem, bukan dari emosi

Buffer adalah jarak tambahan dari ekstrem invalidasi yang digunakan suatu model untuk memberi ruang terhadap perbedaan kuotasi atau noise. Buffer tidak membuat posisi aman 100%, dan nilai lebih lebar meningkatkan jarak risiko. Harus dihitung sebelum entry, bukan ditambah sesudah harga mendekati SL.

!sim atr-buffer

Contoh konvensi pro.521 Amy FX Pro: buffer = 0,30 × ATR14 sebelumnya, dibatasi minimal 0,40 dan maksimal 1,50, kemudian dibulatkan sesuai harga. Bukan aturan universal dan tidak cocok otomatis untuk setiap broker atau kondisi.

| ATR | 0,30×ATR | Buffer contoh |
|---|---:|---:|
| 1,00 | 0,30 | 0,40 |
| 2,00 | 0,60 | 0,60 |
| 6,00 | 1,80 | 1,50 |

Jika keputusan mengikuti candle penembus pukul 15.30–15.35 M5 dan model menggunakan ATR sebelum candle tersebut, gunakan ATR yang sudah tersedia pada 15.30. Misal 2,07883: 0,3×2,07883=0,623649, tetap di antara batas, menjadi 0,62 setelah pembulatan contoh dua desimal. Jangan gunakan ATR yang baru tercipta setelah penembus jika definisi model memerlukan ATR sebelum penembus.

Jika BUY dengan low asal 2495,40, stop contoh = 2495,40−0,62 = 2494,78. Jika SELL dengan high asal 2430,00 dan buffer 0,62, stop = 2430,62. Periksa tick size kontrak bila harga tidak tepat dua desimal, serta apakah pembulatan bisa mengubah risiko. Lot dihitung dari jarak akhir stop dan harga eksekusi, bukan hanya buffer.

## Praktik · Ukuran dan arah

1. High 110, low 108, close sebelumnya 105. TR? | 5 | 3 | 2
2. ATR 1,0 pada aturan 30% batas 0,40–1,50. Buffer? | 1,50 | 0,40 | 0,30
3. ATR 7,0. Buffer pada aturan contoh? | 2,10 | 1,50 | 0,70
4. SELL high 2500, ATR 2,0, buffer 0,60. Stop? | 2500,60 | 2499,40 | 2502
5. BUY low 2500, entry 2504, buffer 0,60. Jarak entry-stop? | 0,60 | 4,00 | 4,60

<details>
<summary>Hitung TR dan buffer, kemudian cek arah</summary>

1. A · Max(2,5,3)=5.
2. B · 0,30 berada di bawah minimum 0,40.
3. B · 2,10 melampaui maksimum 1,50.
4. A · SELL tambah di atas high.
5. C · SL 2499,40; selisih 2504−2499,40=4,60.

</details>

## Uji paham

1. ATR menunjukkan? | Sinyal buy selalu | Ukuran volatilitas, bukan arah | Jumlah order yang menang
2. Mengapa TR memasukkan previous close? | Menentukan harga target | Menentukan lot langsung | Mendeteksi rentang termasuk loncatan harga
3. ATR sebelumnya 2, TR baru 3, Wilder 14. ATR baru? | Sekitar 2,0714 | 2 | 3
4. Buffer lebih besar pada posisi ukuran sama, stop makin jauh. Risiko harga? | Selalu sama | Pasti berkurang | Dapat meningkat
5. Boleh memakai parameter buffer pro.521 sebagai jaminan tidak akan kena SL? | Tidak | Ya bila ATR tinggi | Ya

<details>
<summary>Pembahasan</summary>

1. B/1 · Ukuran gerak, bukan arah.
2. C/1 · TR mencakup jarak dari close sebelumnya.
3. A/1 · (2×13+3)÷14 =29÷14.
4. C/2 · Jarak risiko bertambah bila lot tidak berubah.
5. A/2 · Parameter model bukan jaminan eksekusi atau hasil.

</details>

