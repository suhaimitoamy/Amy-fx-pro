# Bab 30 · Range reset dan invalidasi
<!-- reset-range@2 -->
> Ketahui kapan range lama masih berguna, kapan impuls batal, dan kapan kita perlu menggambar ulang.

## Satu chart, dua acuan

Pada Bab 26, kita menandai range konteks. Pada Bab 28, kita mengukur impuls lokal. Kedua garis ini dapat digunakan bersamaan, tetapi tidak memiliki batas yang sama.

Lihat chart ilustrasi. A adalah high dan B low range konteks. C membentuk swing high minor; E adalah swing low berikutnya. G mematahkan high C dengan penutupan yang kuat.

!chart 2423/2430/2421/2422 2422/2424/2410/2415 2415/2426/2414/2424 2424/2425/2421/2423 2423/2424/2420/2421 2421/2425/2421/2424 2424/2429.6/2423/2429 | pins=A:H,B:L,C:H,E:L,G:H | range=2410:2430

Range konteks adalah **2410–2430**. Pengukuran dorongan naik lokal berasal dari E (2420) ke high G (2429,60). Ujung G masih sementara sampai swing berikutnya terbentuk.

Untuk latihan ini, kita memakai dua aturan yang ditentukan terlebih dahulu:

- Range konteks perlu ditinjau bila candle pada timeframe tersebut tutup di luar batas.
- Impuls naik dianggap batal jika candle tutup pada atau di bawah origin (pangkal); untuk impuls turun, jika close mencapai atau melampaui origin high.

Ini aturan contoh pengukuran kita, bukan satu-satunya cara yang dipakai semua trader. Jangan mencampurkan aturan tersebut dengan Stop Loss, yang bisa dipicu ketika harga menyentuh level order sebelum candle selesai.

## Impuls batal, range belum tentu patah

Sekarang tambahkan H dan I. Perhatikan H yang kembali ke pangkal impuls.

!chart 2423/2430/2421/2422 2422/2424/2410/2415 2415/2426/2414/2424 2424/2425/2421/2423 2423/2424/2420/2421 2421/2425/2421/2424 2424/2429.6/2423/2429 2429/2429.8/2419.7/2420 2420/2426/2419.8/2425 | pins=A:H,B:L,E:L,H:L | range=2410:2430

H tutup tepat 2420. Menurut aturan latihan, impuls lama batal. Namun H masih berada dalam range konteks 2410–2430. Jadi jangan menghapus batas konteks.

I naik kembali ke 2425. Apakah OTE dari impuls lama otomatis hidup lagi? Tidak. Kita sudah mencatat bahwa pangkal lama batal. Tunggu gerakan dan bukti struktur baru yang memenuhi aturan untuk memasang pengukuran baru. Tidak boleh menghapus kejadian pembatalan hanya karena harga kembali.

## Sweep batas atau range patah?

Lihat chart lain dengan range konteks yang sama. Di sebelah kanan ada F, G, H.

!chart 2421/2430/2418/2425 2425/2427/2410/2415 2415/2422/2414/2420 2420/2427/2418/2425 2425/2429/2423/2428 2428/2430.8/2426/2428 2428/2431.4/2427/2430 2430/2435/2429/2433 | pins=A:H,B:L,F:H,G:H,H:H | range=2410:2430

F menyentuh harga di atas high A dan tutup kembali di dalam. G juga melewati batas dengan wick, tetapi close tepat di 2430. Keduanya belum menutup di luar range. Likuiditas di high lama tidak lagi fresh karena telah dilewati.

H menutup 2433 di atas 2430. Itu bukti break menurut aturan close. Catat rentang lama telah ditembus. Untuk menentukan rentang konteks berikutnya, perhatikan swing dan pullback yang relevan setelah ekspansi, bukan menarik garis dari sembarang puncak dan lembah. Jika harga kembali ke rentang lama, peristiwa break tetap bagian dari riwayat; jangan menganggap likuiditas lama otomatis fresh.

## Praktik · Baca dua batas berbeda

Anggap range konteks 100–140 sudah terkonfirmasi, origin impuls naik adalah 115. Pada chart ilustrasi ini D adalah origin, F adalah akhir dorongan sebelum G menyusul. Terapkan aturan contoh di atas.

!chart 130/140/128/135 135/136/100/110 110/122/109/120 120/121/115/117 117/125/116/123 123/135/122/134 134/135/113/114 114/141/113/139 139/143/138/141

1. G close 114. Apakah range konteks patah? | Ya | Pasti range turun | Tidak
2. Bagaimana status impuls setelah G? | Berlaku | Hanya tergantung warna | Batal
3. H high 141, close 139. Status tepi atas? | Tersapu, belum close-break | Range baru otomatis | Patah karena wick
4. I close 141. Apa yang dibutuhkan sebelum memakai pasangan range pengganti? | Hapus semua struktur | Bukti anchor baru yang sah | Tidak perlu bukti
5. Setelah G membatalkan impuls, H kembali naik. Apakah OTE lama otomatis aktif? | Ya | Tidak | Ya bila harga premium

<details>
<summary>Periksa dua aturan</summary>

1. C · 114 masih di antara 100 dan 140.
2. C · 114 berada di bawah pangkal 115.
3. A · Wick melewati 140, tetapi close tetap di dalam.
4. B · Break tidak otomatis membuktikan dua batas baru.
5. B · Pembatalan tetap tercatat. Perlu bukti impuls baru.

</details>

## Uji paham

1. Impuls naik asal 420. Close tepat 420. Dengan aturan latihan, apakah pengukuran batal? | Ya | Tidak | Hanya kalau close 419
2. Range 400–450, close 450 persis. Apakah di luar? | Tidak | Ya | Selalu range reset
3. Batas sudah tersapu tetapi close kembali. Status fresh batas? | Tetap fresh | Sudah terambil menurut konvensi ekstrem | Fresh bila zoom
4. Impuls turun origin 500, close 500. Status ukuran lama dengan aturan latihan? | Otomatis membuat entry | Tetap karena belum lebih tinggi | Batal
5. Harga close di luar range, belum ada anchor baru. Apa yang boleh dicatat? | Semua range H4 pasti berubah | Range baru pasti | Range lama ditembus, tunggu pembentukan

<details>
<summary>Pembahasan</summary>

1. A/1 · Origin termasuk kondisi pembatalan pada aturan latihan.
2. A/3 · Batas tepat tidak berada ketat di luar.
3. B/3 · Kunjungan dan penutupan merupakan bukti yang berbeda.
4. C/1 · Impuls turun batal bila close mencapai atau melampaui origin.
5. C/3 · Perlu bukti pasangan pengganti pada skala yang relevan.

</details>
