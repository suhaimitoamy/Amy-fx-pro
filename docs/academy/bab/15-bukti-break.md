# Bab 15 · Valid break, wick break dan false break
<!-- bukti-break@1 -->
> Bedakan apa yang sudah terbukti pada penutupan candle dari penolakan harga dan kegagalan break yang baru diketahui kemudian.

## Harga menyentuh garis bukan jawaban akhir

Bayangkan kamu menandai high 2470 di M15. Harga naik melewatinya ke 2472. Kamu melihat grafik di tengah candle dan langsung menyimpulkan BOS. Lalu menjelang close, harga turun menjadi 2469. Bila kita sudah mengubah label permanen pada saat high 2472 muncul, label tadi tidak merepresentasikan bukti yang tersedia setelah candle selesai.

Kita bandingkan tiga simulasi yang memiliki acuan sama. A dan B adalah candle alternatif, bukan dua candle berurutan. C adalah rekaman dua candle.

!chart 2468/2472/2467/2469 2468/2473/2467/2472 2468/2471/2467/2470.4 2470.4/2471.2/2466/2467

- A: high 2472, close 2469. Harga sempat melewati acuan tetapi kembali ke sisi dalam saat close. **Wick break** atau penembusan oleh sumbu.
- B: high 2473, close 2472. Harga ditutup di luar acuan. **Close-break** atau valid secara kriteria penutupan.
- C: close pertama 2470,40, cukup untuk melewati 2470 menurut aturan close ketat. Candle berikutnya close 2467, kembali di dalam. Kini terdapat bukti bahwa upaya mempertahankan break gagal. Kita sebut **failed/false break** pada konteks ini.

Perhatikan, saat candle pertama C selesai, kita belum mengetahui penutupan berikutnya. Jangan menilai kejadian sebagai false break sejak awal jika kriteria kegagalan baru tersedia kemudian. Dan jangan menghapus catatan close-break sebelumnya hanya karena belakangan harga berbalik. Simpan keduanya: break tercatat saat terjadi, kegagalan tercatat setelah buktinya muncul.

## Pada garis yang sama

Dalam aturan Academy sederhana:

| Keadaan di garis atas | Catatan |
|---|---|
| High tepat sama dengan garis | Sentuh, belum melewati |
| High lebih tinggi, close kembali ke bawah | Wick break, penolakan |
| High lebih tinggi, close tepat di garis | Tidak ada close-break; ekstrem melewati |
| Close lebih tinggi, close sebelumnya tidak di luar | Close-break pertama |
| Close tertutup di luar, kemudian kembali ke dalam | Break awal diikuti kegagalan menurut syarat yang dipilih |

Pada garis bawah, balik arah perbandingan dan gunakan low. Jika broker berbeda memberi harga beberapa tick berbeda, jangan berdebat tentang 0,01 tanpa memahami feed dan ketelitian harga. Tetapkan data yang dipakai dan hindari toleransi yang diubah setelah hasil terlihat.

Wick break di level swing yang relevan sering disebut sweep atau Swing Failure Pattern (SFP) ketika kondisi penolakannya terpenuhi. Namun tidak setiap wick acak adalah sweep likuiditas penting. Kita harus tahu levelnya, konteks, dan bukti re-entry. Dari OHLC, kita juga tidak bisa memastikan jumlah stop order yang terpicu atau niat pelaku pasar. Bab likuiditas akan membahas perbedaan itu.

## Penutupan sah belum tentu penembusan kuat

Misalnya garis 2470, close 2470,01. Secara perbandingan ketat sudah di atas. Tetapi apakah candle kecil dengan sumbu panjang memberikan kualitas yang sama seperti dorongan kuat yang menutup dekat high 2473? Belum tentu. Catat dua hal terpisah: peristiwa melampaui garis secara close dan kualitas dorongan. Menetapkan buffer atau syarat tambahan harus dilakukan sebelum sesi, bukan setelah mengetahui hasilnya.

Failed break pun memerlukan definisi yang disepakati. Dalam contoh latihan ini kita memakai candle berikutnya yang langsung kembali ke sisi dalam. Trader lain dapat menggunakan beberapa candle atau penutupan di balik titik invalidasi tertentu. Catat kriterianya, jangan menganggap semua pullback sebagai kegagalan.

## Praktik · Putar rekaman tanpa melihat akhir

Acuan low 2410 diketahui sebelum semua contoh. Kasus terpisah:

| Kasus | Low | Close |
|---|---:|---:|
| A | 2409 | 2411 |
| B | 2407 | 2408 |
| C | 2410 | 2412 |
| D, candle 1 | 2409 | 2409,8 |
| D, candle 2 | 2409,5 | 2412 |

Pada setiap kasus close sebelum candle pertama di atas 2410.

1. Pada kasus A, apa yang terjadi? | Wick break | Close-break turun | Tidak menyentuh
2. Pada kasus B, apakah close sudah di bawah acuan? | Ya | Belum | Tidak bisa ditentukan
3. Kasus C tepat mencapai 2410. Apa statusnya? | Wick melewati | Sentuh saja | Close-break
4. Pada D, kapan kegagalan menurut kriteria latihan dapat diketahui? | Sebelum candle 1 close | Saat low candle 1 terbentuk | Saat candle 2 close

<details>
<summary>Periksa waktu tersedianya bukti</summary>

1. A · Low melewati acuan, close kembali di atas.
2. A · 2408 lebih kecil dari 2410 setelah penutupan.
3. B · Low sama dengan garis, tidak melewatinya.
4. C · Candle pertama memberi close-break; candle kedua memberi bukti kembali ke dalam.

</details>

## Uji paham

1. Garis high 130. High 131, close 130. Status close-break naik? | Belum | Sudah | Pasti bullish
2. Harga sedang berada di atas high pada candle berjalan. Apakah label penutupan dapat dikunci? | Ya jika sumbu kecil | Belum | Ya
3. Candle menutup di atas resistance lalu candle berikutnya kembali ke bawah. Apa pencatatan yang jujur? | Close-break awal lalu failed break | Hanya sweep tanpa close-break awal | Selalu BOS baru
4. Apakah close tipis melampaui level selalu berarti displacement? | Ya pada semua M5 | Ya | Tidak
5. High menembus swing, close kembali di dalam. Dari OHLC saja apakah ukuran stop order sebenarnya dapat dipastikan? | Ya, hitung warna candle | Ya, ukur panjang wick | Tidak

<details>
<summary>Pembahasan</summary>

1. A/2 · Close sama pada garis tidak memenuhi pertidaksamaan ketat.
2. B/1 · Candle belum selesai, kondisi close masih bisa berubah.
3. A/1 · Urutan bukti dipertahankan; false break dikenal setelah kegagalan terlihat.
4. C/3 · Perlu menilai ukuran dan kualitas gerakan.
5. C/2 · OHLC menunjukkan lintasan ekstrem tetapi bukan buku order aktual.

</details>

