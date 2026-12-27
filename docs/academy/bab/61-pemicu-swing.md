# Bab 61 · Sweep di POI dan swing pemicu MSS
<!-- pemicu-swing@1 -->
> Bedakan ekstrem sapuan, tepi jauh POI dan swing pemicu yang diketahui sebelum candle penembus.

## Di dalam kotak masih ada struktur kecil

Lanjutkan contoh POI BUY 2495–2496. Pada M5, low 2495,60 telah menjadi swing low setelah candle kanan selesai. Harga kemudian jatuh ke 2495,40. Selisih 0,20 sudah cukup melewati low lokal secara ketat, tetapi masih 0,40 di atas tepi jauh POI 2495.

!chart 2497/2499.8/2496/2496.8 2496.8/2497.2/2495.6/2496.4 2496.4/2497.8/2496.1/2496.5 2496.5/2496.9/2495.4/2496.2

High 2499,80 adalah puncak pembanding awal (anggap bagian kiri tambahan telah menegaskannya). Low 2495,60 berada di antara dua low tetangga yang lebih tinggi. Puncak berikut 2497,80 lebih rendah dari 2499,80 dan terkonfirmasi setelah candle kanan selesai. Low 2495,40 setelah puncak baru turun melewati low pembanding. Karena close 2496,20 kembali di atas 2495,60, ini bentuk sweep bawah terhadap acuan lokal. Jika alternatif close tepat 2495,60, ekstrem tetap telah dilewati, tetapi syarat SFP kembali ketat di atas garis tidak terpenuhi.

Sweep berarti fakta tambahan yang dapat mendukung model tertentu. Dalam konvensi konfirmasi Amy FX Pro tertentu, sweep lokal tidak diwajibkan bila rangkaian MSS dan displacement yang lain sudah memenuhi syarat. Model ICT lain mungkin secara eksplisit meminta sweep. Jangan menyamakan dua model. Di sistem yang mensyaratkan sweep, tidak boleh menciptakannya dengan mengambil low dari satu candle dan close dari candle lain seolah SFP satu candle.

## Pilih garis pemicu sebelum harga mematahkannya

Kita telah memiliki lower high 2497,80 yang diikuti oleh pergerakan ke lower low 2495,40 sebelum candle penembus naik. Menurut aturan konfirmasi lokal, acuan calon perubahan naik adalah **LH 2497,80**, bukan low sapuan 2495,40. Low sapuan memberi konteks serta origin untuk batas invalidasi; tepi jauh POI 2495 memberi status area. Ketiganya memiliki fungsi masing-masing.

Jika puncak 2496,90 terbaru pada candle 15.25 belum punya bukti kanan, jangan gunakan sebagai swing pemicu hanya karena lebih dekat. Jika high 2499,80 yang lebih jauh dahulu menjadi pembanding, ia belum tentu pemicu yang sesuai dengan rangkaian lokal baru. Tetap bisa dicatat sebagai calon target bila belum pernah dikunjungi. Bedakan peran level.

Apabila low 2495,40 pada candle kanan diganti menjadi 2495,60, sama dengan low sebelumnya, belum terbukti lower low. LH 2497,80 masih dapat dikenali sebagai swing, tetapi model pemicu yang meminta LH menghasilkan LL sebelum break belum lengkap. Jangan mengambil low dari candle penembus yang baru akan muncul; dari OHLC saja kita tidak tahu urutan intrabar.

Untuk SELL, balik logika: cari higher low yang diikuti oleh higher high sebelum close menembus HL ke bawah. Tentukan juga status kotak. Jika harga full fill tepi jauh POI menurut aturan model sebelum trigger, area dapat gugur, sehingga kualitas sweep saja tidak cukup untuk meloloskan.

## Praktik · Pilih trigger dan tepi area secara terpisah

Simulasi: POI SELL 101–104, swing high sebelumnya 102, low sebelumnya 99. Higher low 100,5 telah terkonfirmasi lalu harga membuat high 103 sebelum candle uji turun. Close reaksi 102,2. Tepi jauh SELL adalah 104.

1. Apakah high 103 melampaui high sebelumnya 102? | Sama | Ya | Tidak
2. Acuan break turun yang diuji dalam model HL→HH? | 104 | 100,5 | 103
3. Apakah high 103 sudah mencapai tepi jauh 104? | Belum | Ya karena melewati 102 | Ya
4. Apabila high baru sebenarnya hanya 102 (setara sebelumnya), apakah HH sudah terbukti? | Tidak | Ya karena ada zona | Ya karena HL
5. Apakah sweep saja memberi entry? | Ya saat zona SELL | Ya | Belum

<details>
<summary>Pembahasan pemicu</summary>

1. B · 103 >102.
2. B · HL yang menghasilkan HH adalah acuan perubahan ke bawah.
3. A · High 103 <104.
4. A · Setara bukan lebih tinggi.
5. C · Perlu urutan model yang ditetapkan.

</details>

## Uji paham

1. Calon pemicu belum punya candle kanan yang tertutup. Status? | Calon, belum swing final | Sudah final jika dekat | Langsung MSS
2. Untuk calon MSS BUY pada model LH→LL, LH yang valid harus diikuti? | Low yang lebih rendah sebelum candle break | Volume dua kali lipat pasti | High yang sama
3. Low menyapu swing, close tepat pada garis. SFP ketat re-entry? | Sah | Sah kalau badan besar | Belum
4. Tepi jauh zona dan swing pemicu selalu sama? | Ya di semua TF | Tidak | Ya
5. Harga hanya sweep dalam zona. Apa langkah? | Entry wajib | Tentukan target pasti kena | Tunggu bukti berikut sesuai model

<details>
<summary>Jawaban</summary>

1. A/2 · Bukti kanan belum tersedia.
2. A/2 · Rangkaian menentukan acuan yang relevan dalam model.
3. C/1 · Re-entry ketat meminta close di sisi dalam, bukan sama.
4. B/2 · Fungsi batas area berbeda dari garis struktur.
5. C/1 · Sweep adalah bukti konteks, bukan trigger yang berdiri sendiri.

</details>

