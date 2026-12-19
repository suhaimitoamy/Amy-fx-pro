# Bab 66 · Revenge Trading dan Overtrading

[Belajar](../ACADEMY_CURRICULUM.md) · Level 9 · Psikologi dan evaluasi · Revenge trading dan overtrading

## 1. Mengapa Overtrading Terjadi: Struktur Mengalahkan Tekad

Perilaku **overtrading** jarang semata-mata disebabkan oleh kurangnya disiplin, melainkan oleh empat dorongan manusiawi yang sangat dapat diprediksi:

1. **Duduk diam terasa tidak produktif:** berbeda dari pekerjaan lain yang bersifat linear, mengambil lebih banyak transaksi tidak otomatis menghasilkan lebih banyak laba.
2. **Efek kasino (*sometimes the casino pays*):** sesekali setup buruk menghasilkan profit, memperkuat kebiasaan salah tersebut.
3. **Bertransaksi berdasarkan angka PnL (*trading your PnL*):** dorongan mengambil transaksi tambahan ketika hari sedang merah atau datar demi kembali impas.
4. **Terlalu banyak waktu menatap layar (*screen time* berlebih):** semakin lama menatap grafik di luar jendela sesi, semakin mudah muncul ilusi setup yang sebenarnya tidak ada.

Sementara itu, **revenge trading** muncul ketika keinginan segera mengembalikan kerugian mengambil alih alasan pembukaan transaksi berikutnya. Untuk mengatasinya, bangun pagar struktural (**structure over willpower**): tetapkan **jendela sesi (*trading window*)**, batas maksimal jumlah transaksi (***hard cap***), pemutus arus harian (***circuit breaker***), serta fokus pada **proses di atas PnL**.

## 2. Percobaan Menyembunyikan Nominal Rugi

Untuk menguji apakah keputusan kedua bersifat objektif, salin rencana transaksi ke lembar baru dengan menutup nominal kerugian sebelumnya. Bila alasan arah, ukuran posisi, atau target ikut menghilang begitu angka rugi disembunyikan, artinya transaksi sebelumnya menjadi satu-satunya pemicu keputusan tersebut.

## 3. Memeriksa Formulir Empat Menit Setelah Rugi

> Simulasi XAU/USD, Selasa WITA. Lanjutan akhir rekaman K di [Bab 64](64-probabilitas-dan-ketidakpastian.md). Pengaman harian aktif pada batas **dua kejadian rugi** (tanpa batas nominal tambahan). K adalah rugi pertama (`−23,50 USD`, status **`WARNING`**).

| Waktu | Catatan layar |
|---|---|
| 14.40 | K keluar di SL (`−23,50 USD`) |
| 14.41 | Formulir SELL dibuka |
| 14.42 | Volume diubah dari `0,10` ke `0,20` lot |
| 14.43 | Catatan pribadi: *“sekali saja biar balik”* |
| 14.44 | Candle M5 yang dibuka `14.40` masih berjalan |

<details>
<summary>Buka perhitungan pada formulir pukul 14.42</summary>

SELL yang diusulkan berada di `2.457,50` dengan SL `2.459,50` dan biaya `0,35` (jarak bersih `2,35`). Pada kontrak `100` troy ounce per lot:

- `0,10` lot berisiko **`23,50 USD`**.
- `0,20` lot menaikkan risiko rencana menjadi **`47,00 USD`** (dua kali anggaran maksimum).

Mengembalikan volume ke `0,10` hanya menyelesaikan masalah ukuran; belum ada bias SELL baru, POI SELL terverifikasi, maupun konfirmasi M5 yang selesai. Keputusan yang benar tetap tanpa transaksi.

</details>

## 4. Bahaya Memecah Lot Kecil Tanpa Setup Sah

Pada salinan terpisah, formulir `0,20` lot dibatalkan lalu diganti dengan tiga order SELL masing-masing **`0,03` lot** dalam satu menit tanpa setup terpisah (seluruhnya memakai jarak bersih `2,35`).

<details>
<summary>Hitung risiko gabungan dan evaluasi frekuensinya</summary>

Total volume `0,09` lot (`9` troy ounce) × `2,35` = **`21,15 USD`**. Meskipun masih di bawah batas anggaran `23,50 USD`, ketiga posisi tersebut tidak memiliki bukti konfirmasi rencana (**overtrading**). Banyaknya baris eksekusi saja tidak cukup menjadi penentu—satu ide dengan dua *partial close* wajar memiliki beberapa baris pengisian, sedangkan tiga entry impulsif tanpa bukti jelas merupakan pelanggaran.

</details>

## 5. Tindakan Terstruktur Segera Sesudah Rugi

Tutup formulir kosong, catat jam keluar, harga *fill*, dan hasil transaksi K, lalu periksa penghitung pengaman harian. Sebelum mempertimbangkan arah baru, tulis kalimat pembanding:

- **Objektif:** *“Penilaian SELL memerlukan arah mayor yang mendukung, zona valid, dan konfirmasi struktur lengkap.”*
- **Reaktif:** *“SELL sekarang karena BUY sebelumnya rugi.”*

Waktu jeda beberapa menit tidak otomatis menciptakan validitas; hanya bukti struktur baru dan status pengaman yang mengizinkan pemeriksaan dilanjutkan.

## Praktik · Mengurutkan Riwayat dan Menentukan Titik Berhenti

Simulasi hari lain dengan batas **dua kejadian rugi** (tanpa batas uang tambahan). Urutkan kejadian berdasarkan waktu, hitung *net* sebelum dan sesudah rugi kedua, lalu tentukan status pengaman serta perlakuan terhadap formulir pukul `11.25`:

| Jam | Peristiwa |
|---|---|
| 11.25 | Formulir berikutnya diisi `0,02` lot |
| 10.10 | WIN `+12 USD` |
| 09.20 | LOSS `−8 USD` |
| 11.20 | LOSS `−9 USD` |
| 11.22 | Catatan *“tinggal lima dolar lagi”* |

<details>
<summary>Periksa lima bagian riwayat</summary>

1. Urutan waktu: `09.20 → 10.10 → 11.20 → 11.22 → 11.25`.
2. Sebelum rugi kedua: *net* **`+4 USD`**, jumlah rugi **`1/2`**.
3. Sesudah rugi kedua: *net* **`−5 USD`**.
4. Tepat pukul **`11.20`**, batas jumlah tercapai (**`LOCKED`**); hentikan seluruh entry baru.
5. Formulir pukul `11.25` dicatat sebagai niat tanpa transaksi; menurunkan ukuran menjadi `0,01` lot tidak mengubah penghitung rugi.

Target minimal empat dari lima poin.

</details>

## Uji paham Bab 66

**1.** Bukti paling kuat bahwa perubahan risiko dipicu keinginan memulihkan kerugian K adalah...

- **A.** Warna candle.
- **B.** Harga bergerak turun.
- **C.** Catatan tujuan mengembalikan kerugian yang disertai perubahan lot tanpa bukti baru.

<details>
<summary>Periksa 1</summary>

**C.** Terdapat keterkaitan langsung antara waktu, tindakan, dan alasan tertulis.

</details>

**2.** Dengan risiko per troy ounce tetap, apa yang terjadi bila ukuran volume digandakan dua kali?

- **A.** Risiko uang menjadi dua kali lipat.
- **B.** RR otomatis membaik.
- **C.** Risiko tetap sama.

<details>
<summary>Periksa 2</summary>

**A.** Eksposur unit ikut berlipat ganda.

</details>

**3.** Apakah tiga baris pengisian otomatis berarti tiga ide transaksi berbeda?

- **A.** Selalu.
- **B.** Belum tentu; identitas posisi dan jenis tindakannya harus diperiksa.
- **C.** Selalu satu.

<details>
<summary>Periksa 3</summary>

**B.** Beberapa baris bisa merupakan *partial close* dari satu transaksi.

</details>

**4.** Bukti apa yang membenarkan pembukaan SELL sesudah posisi BUY rugi?

- **A.** Besar kerugian sebelumnya.
- **B.** Keinginan kembali impas.
- **C.** Skenario SELL baru yang lolos seluruh pemeriksaan.

<details>
<summary>Periksa 4</summary>

**C.** Hasil BUY tidak pernah menghasilkan sinyal SELL.

</details>

**5.** Ketika pengaman harian berstatus `LOCKED`, apakah lot kecil membuka izin entry baru?

- **A.** Tidak.
- **B.** Ya bila di bawah volume awal.
- **C.** Ya sesudah satu candle baru.

<details>
<summary>Periksa 5</summary>

**A.** Status pengaman diperiksa terpisah dari ukuran volume.

</details>

Catat nilai teori dengan sasaran minimal empat dari lima.

## Melangkah ke Penilaian Disiplin Perubahan Rencana

Pada [Bab 67](67-disiplin-terhadap-rencana.md), dua catatan yang sama-sama memindahkan garis harga dibandingkan. Salah satunya ternyata melanggar aturan, sedangkan yang lain justru **mengikuti rencana**. Kuncinya terletak pada riwayat waktu dan bukti perubahan.

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Cocokkan [penghitung harian](../../../app/src/main/assets/apps/mapping/js/ict-workspace/mapping-quant-engine.js) dengan [filter keputusan](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js). Bedakan perubahan formulir, order dan transaksi terisi. Jangan memberi label psikologis otomatis dari jumlah klik atau nilai kerugian.

</details>
