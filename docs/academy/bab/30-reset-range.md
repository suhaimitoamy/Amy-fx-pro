# Bab 30 · Range reset dan invalidasi
<!-- reset-range@1 -->
> Pisahkan status range dari validitas impuls, serta tentukan kapan batas lama dijaga, kapan ditinjau, dan kapan acuan baru sudah terbentuk.

## Dua sakelar pada satu chart

Misalkan range mayor M15 2410–2430. EQ berada pada 2420. Pada saat yang sama, terdapat impuls naik lokal dari 2420 ke 2429,60 yang sudah mematahkan high minor. Angka 2420 memiliki dua fungsi sekaligus: titik tengah range yang besar dan origin impuls yang kecil.

Harga kemudian turun. Apakah saat menyentuh 2420, kita harus menghapus semua garis?

Belum tentu. Range mayor dan impuls punya syarat validitas berbeda. Dalam konvensi Amy FX Pro pro.521, range 2410–2430 dinilai patah ketika close terbaru berada ketat di luar salah satu tepi, sedangkan pengukuran OTE impuls naik batal jika sejak break ada candle yang close pada atau di bawah origin. Jadi titik yang tidak mematahkan range luas bisa membatalkan impuls.

Perhatikan tiga candle alternatif. Semuanya low 2419,70 dan high 2429,80, open 2429,20.

| Close | Range 2410–2430 | Impuls naik dari 2420 |
|---|---|---|
| 2420,10 | Masih di dalam | Masih berlaku menurut aturan close |
| 2420,00 | Masih di dalam | Batal, close sama dengan origin |
| 2419,90 | Masih di dalam | Batal, close di bawah origin |

Wick ketiganya melewati origin. Tetapi konvensi pengukuran ini menggunakan close, bukan wick. Dalam manajemen posisi, stop loss punya cara pemicu berbeda; pembatalan alat ukur tidak boleh disamakan dengan cara order SL terpicu.

Pada alternatif pertama, high perkembangan 2429,80 memperpanjang impuls. Panjang 9,80, pita OTE naik dihitung dari ujung 2429,80: 61,8% memberi 2423,7436; 78,6% memberi 2422,0972. Dibulatkan dua desimal menjadi 2422,10–2423,74. Pada alternatif kedua dan ketiga, sebaiknya jangan mempertahankan pita lama sebagai aktif jika origin sudah batal.

## Sapu tepi atau perlu membentuk range baru?

Gunakan kembali range 2410–2430. Dua alternatif high 2430,80.

| Close | Status kunjungan high 2430 | Status batas |
|---|---|---|
| 2430,00 | Sudah terambil | Close tepat di batas, belum patah |
| 2428,00 | Sudah terambil | Close kembali di dalam |
| 2430,40 | Sudah terambil | Close di luar, range patah menurut konvensi close |

Ketika wick menyapu atas dan close kembali ke dalam, batas 2430 dapat tetap berguna sebagai anchor range historis. Namun jangan menyebut ERL High itu fresh. Bila terjadi ekspansi dengan close di luar, catat break, lalu tunggu bukti pasangan anchor baru. Pada model advanced dealing ranges, pullback pertama setelah dorongan dapat membantu menetapkan range baru. Bukan sekadar ambil ujung wick terbaru dan low sembarang.

Khusus model perangkat lunak yang memilih mayor terbaru per sisi, range dapat berubah ketika mayor baru terkonfirmasi. Flag range patah yang diperiksa dari close terakhir dapat hilang bila harga kembali ke dalam sementara pasangan mayor belum berubah. Ini tidak berarti semua status lama kembali fresh. Secara manual, kamu tetap mencatat kejadian break dan re-entry dalam urutan waktunya.

Aturan pengukuran impuls berbeda: jika OTE lama batal saat close sampai origin, close berikutnya kembali di atas tidak otomatis menghidupkannya kembali. Tunggu break atau impuls baru yang memenuhi syarat. Pada impuls turun, cerminnya adalah close mencapai atau melampaui origin high.

## Praktik · Jangan matikan kedua sakelar sekaligus

Range 100–140, EQ 120, impuls naik dari 115 ke 135. Aturan contoh: range patah jika close di luar batas; impuls batal bila ada close ≤115.

1. Close 114, low 113. Apakah range patah? | Ya | Pasti range turun | Tidak
2. Bagaimana status impuls? | Berlaku | Hanya tergantung warna | Batal
3. Candle lain high 141, close 139. Status range? | Belum patah berdasarkan close, tepi atas sudah dilewati | Range baru 100–141 | Patah karena wick
4. Candle berikut close 141. Apa yang dibutuhkan sebelum memakai pasangan range pengganti? | Hapus semua struktur | Bukti anchor baru yang sah | Tidak perlu bukti
5. Setelah impuls pernah batal, close berikut 125 tanpa break baru. Apakah OTE lama otomatis aktif? | Ya | Tidak | Ya bila harga premium

<details>
<summary>Periksa dua syarat berbeda</summary>

1. C · 114 masih di antara 100 dan 140.
2. C · 114 ≤115.
3. A · Close berada di dalam; high melewati batas.
4. B · Break tidak membuktikan pasangan batas baru telah terkonfirmasi.
5. B · Impuls lama telah invalid menurut riwayat.

</details>

## Uji paham

1. Impuls naik asal 420. Close tepat 420. Dengan aturan pro.521, apakah pengukuran batal? | Ya | Tidak | Hanya kalau close 419
2. Range 400–450, close 450 persis. Apakah di luar? | Tidak | Ya | Selalu range reset
3. Batas sudah tersapu tetapi close kembali. Status fresh batas? | Tetap fresh | Sudah terambil menurut konvensi ekstrem | Fresh bila zoom
4. Impuls turun origin 500, close 500. Status ukuran lama? | Otomatis membuat entry | Tetap karena belum lebih tinggi | Batal pada konvensi inklusif
5. Harga close di luar range, belum ada mayor baru. Apa yang boleh dicatat? | Semua range H4 pasti berubah | Range baru pasti | Range lama patah, tunggu pembentukan

<details>
<summary>Pembahasan</summary>

1. A/1 · Origin sendiri termasuk kondisi pembatalan pengukuran.
2. A/2 · Batas tepat tidak berada ketat di luar.
3. B/2 · Status kunjungan dan flag penutupan berbeda.
4. C/2 · Impuls turun batal bila close mencapai atau melampaui origin.
5. C/2 · Perlu konfirmasi pasangan pengganti dan konteks skala.

</details>

