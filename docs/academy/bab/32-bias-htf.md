# Bab 32 · HTF bias dan konflik timeframe
<!-- bias-htf@1 -->
> Bentuk bias kerja berdasarkan struktur yang telah terkonfirmasi, lokasi dan sasaran, serta nyatakan kapan memilih netral.

## Bias bukan tebakan arah candle berikutnya

Saat melihat candle D1 hijau, mungkin kamu langsung berkata "hari ini buy." Padahal candle hijau hanya menceritakan close di atas open pada periode tertentu. Bias membutuhkan kerangka yang lebih besar: bagaimana susunan swing, batas yang menopang arah, lokasi harga, dan tujuan likuiditas yang masih tersedia.

**Higher Timeframe (HTF)** adalah timeframe yang lebih tinggi dari skala eksekusi. Jika kamu eksekusi M5, H4 dan H1 dapat menjadi konteks besar; jika kamu memakai M15, mungkin H1/D1 menjadi prioritas. Kita pelajari salah satu kerangka Amy FX Pro tanpa menjadikannya satu-satunya pilihan.

Sebelum melihat M5, buka H4 dan H1. Pastikan kamu menggunakan candle yang selesai. Contoh jadwal hipotetis pada pukul 17.15 WITA, dengan batas candle H4 12.00, 16.00, 20.00 dan H1 per jam:

| Timeframe | Terakhir selesai | Masih berjalan |
|---|---|---|
| H4 | 12.00–16.00 | 16.00–20.00 |
| H1 | 16.00–17.00 | 17.00–18.00 |

Jika H1 berjalan baru menusuk high tetapi belum menutup di atasnya, jangan menyebut close-break H1. Jika data H4 dibentuk dari empat H1 dan salah satunya hilang pada jam pasar yang aktif, cek kelengkapan. Tidak boleh menyusun H4 palsu dari harga sekarang.

## Dari dua pasang swing ke skenario

Misalkan semua pivot berikut terkonfirmasi: H4 high 2436→2448 dan low 2372→2390; H1 high 2425→2434 dan low 2398→2406. Belum ada close-break lawan arah pada skala keduanya. Kedua struktur menunjukkan kenaikan. Pada aturan bias kerja Amy, konteks ditandai bullish, lalu dicari area lokasi dan DOL di atas yang masih tertata.

Harga kini sedang turun dari 2423 menuju 2420. Penurunan lokal tidak otomatis mematahkan struktur besar. Jika harga berada pada range yang salah sisi untuk mempertimbangkan entry dalam modelmu, bias bisa tetap bullish, tetapi keputusan eksekusi adalah menunggu. Bias, target, zona, trigger dan eksekusi adalah keputusan berbeda.

Sekarang ubah hanya H1: penutupan menembus protected low H1 sehingga arahnya bearish. H4 belum mengalami break lawan arah. Ada dua kemungkinan interpretasi besar: H1 sedang mengoreksi tren H4, atau pergeseran H1 kelak berkembang ke H4. Saat ini buktinya belum cukup untuk memutuskan hasil akhir. Pada konvensi bias kerja yang mensyaratkan kedua TF sejalan, konflik menghasilkan **netral**, bukan sinyal otomatis SELL dan bukan asumsi H4 telah berubah. Netral berarti belum memilih arah. **Range** memerlukan batas yang dapat ditunjukkan; konflik saja bukan bukti bahwa market ranging.

## Satu cara menyusun catatan bias

Tuliskan: (1) waktu dan skala yang sudah selesai, (2) arah struktur dan acuan yang menopangnya, (3) lokasi harga dalam range besar, (4) kandidat DOL fresh dan jarak, (5) syarat yang mengubah bias. Contoh: “H4 naik, H1 naik, harga 2420 di dalam range H1. High utama belum dikunjungi; skenario naik dievaluasi jika H1 mematahkan protected low.”

Jika data tidak lengkap, bedakan dari konflik. Data hilang berarti kesimpulan tidak bisa dipastikan. Jangan melabel netral sebagai hasil struktur yang valid bila sebenarnya feed tidak sehat. Kalau dua timeframe menunjukkan arah yang tidak konsisten dengan model yang dipakai, sah untuk tidak memilih. Jangan menurunkan TF hingga menemukan arah yang kamu inginkan.

## Praktik · Bekukan waktu 21.40 WITA

Riwayat sebelum 20.00 lengkap. H4 16.00–20.00 bearish. H1 20.00–21.00 bearish. H1 21.00–22.00 baru berjalan melewati high, belum close. Pada 22.00 candle H1 itu ternyata ditutup di atas acuan dan struktur menjadi bullish; H4 terbaru belum selesai.

1. Saat 21.40, H4 yang boleh dipakai terakhir berakhir? | 22.00 | 20.00 | 24.00
2. Saat yang sama H1 selesai terakhir? | 22.00 | 21.40 | 21.00
3. Bias kerja berdasarkan kedua struktur tertutup awal? | Bearish | Bullish karena intrabar naik | Netral pasti
4. Pada 22.00, bias menurut model yang perlu keselarasan? | Pasti bullish | Tetap bearish tanpa evaluasi | Netral karena konflik
5. Haruskah catatan 21.40 diubah menjadi bullish berdasarkan hasil 22.00? | Tidak | Ya | Ya supaya benar di chart historis

<details>
<summary>Lihat bukti yang tersedia pada waktu keputusan</summary>

1. B · H4 berikutnya berakhir 24.00.
2. C · H1 berjalan belum memiliki close 22.00.
3. A · Dua struktur tertutup terakhir masih bearish.
4. C · H1 berubah, H4 belum; arah kerja belum selaras.
5. A · Simpan rekaman awal dan perubahan setelah bukti baru.

</details>

## Uji paham

1. Warna satu candle D1 cukup menentukan daily bias pasti? | Ya | Tidak | Ya bila hijau besar
2. H4 bullish dan H1 bearish pada model yang perlu selaras. Kesimpulan kerja? | Bearish otomatis | Netral | Bullish otomatis
3. Apakah konflik H4/H1 sama dengan range H1? | Tidak | Ya | Ya jika M5 naik
4. Slot H1 hilang pada sesi aktif saat membentuk H4. Tindakan? | Gandakan bar terakhir | Isi harga saat ini | Periksa data, jangan klaim lengkap
5. Bias bullish tetapi belum ada lokasi/trigger yang sesuai. Apa pilihan yang konsisten? | Menunggu | Mengubah bias jadi bearish | Langsung BUY

<details>
<summary>Pembahasan</summary>

1. B/1 · Struktur, lokasi, sasaran dan data juga perlu diperiksa.
2. B/2 · Konvensi model menunda arah yang belum selaras.
3. A/2 · Range membutuhkan pembuktian batas pada skala tersebut.
4. C/1 · Jangan menggunakan data sintetis sebagai bukti struktur nyata.
5. A/2 · Bias memberi konteks, bukan perintah membuka transaksi.

</details>

