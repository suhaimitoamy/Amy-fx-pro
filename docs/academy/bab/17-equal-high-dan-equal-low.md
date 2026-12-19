# Bab 17 · Equal Highs (EQH) dan Equal Lows (EQL)

[Belajar](../ACADEMY_CURRICULUM.md) · Level 3 · Liquidity · Equal High dan Equal Low

## 1. Pengertian EQH dan EQL
Dalam analisis teknikal konvensional, dua atau lebih puncak yang sejajar sering disebut *double top* atau *triple top*, sedangkan dasar yang sejajar disebut *double bottom* atau *triple bottom* dan dianggap sebagai *support/resistance* yang semakin kuat setiap kali memantulkan harga.

Dalam pendekatan likuiditas ICT pada XAU/USD, pola tersebut dipandang sebaliknya: semakin sering harga memantul di area harga yang hampir sama, semakin banyak pula *stop loss* trader ritel yang menumpuk tepat di luar level tersebut. Kumpulan dua atau lebih *swing* terkonfirmasi pada harga setara membentuk kolam likuiditas:
- **Equal Highs (EQH):** Dua atau lebih *swing high* terkonfirmasi yang sejajar, berfungsi sebagai magnet **Buy-Side Liquidity (BSL)** di sisi atas.
- **Equal Lows (EQL):** Dua atau lebih *swing low* terkonfirmasi yang sejajar, berfungsi sebagai magnet **Sell-Side Liquidity (SSL)** di sisi bawah.

Di pasar emas riil, trader diskresioner juga mengenal istilah *relatively equal highs/lows* ketika selisih kedua ekstrem sangat tipis (misalnya `2.503,00` dan `2.503,05`). Namun untuk standar pemetaan presisi dua desimal pada mesin struktur, kesetaraan harga diuji secara tepat (*exact match*) agar status kandidat tidak ambigu pada layar kecil.

## 2. Syarat Pembentukan: Dua Swing Sah yang Tidak Bertetangga
Aturan *three-candle swing* tetap berlaku sebelum dua titik dapat dibandingkan sebagai EQH atau EQL. Perhatikan data M5 XAU/USD berikut:

| Waktu Mulai | Label | Low |
|---|---|---:|
| 13.25 | A | 2.505,50 |
| 13.30 | B | 2.503,00 |
| 13.35 | — | 2.504,50 |
| 13.40 | C | 2.505,00 |
| 13.45 | D | 2.503,00 |
| 13.50 | E | 2.504,20 |
| 13.55 | — | 2.505,00 |

- Titik **B** (`2.503,00`) sah sebagai *swing low* karena lebih rendah daripada `2.505,50` (kiri) dan `2.504,50` (kanan).
- Titik **D** (`2.503,00`) juga sah karena lebih rendah daripada `2.505,00` (kiri) dan `2.504,20` (kanan).

Keduanya boleh membentuk pasangan **EQL** karena tidak bertetangga langsung. Apabila dua *low* `2.503,00` muncul pada dua candle berurutan, keduanya gagal memenuhi syarat perbandingan ketat terhadap tetangga dan bukan pasangan *swing* yang sah.

## 3. Kronologi Kemunculan dan Jeda Status Kandidat EQL
Ketika harga membentuk dasar kedua pada harga yang sama, terjadi jeda waktu sebelum label EQL aktif kembali di peta. Pemisahan antara **riwayat swing** dan **kandidat aktif yang belum tersentuh** menjelaskan proses ini:

| Waktu Pengamatan | Peristiwa | Riwayat Swing | Kandidat Aktif |
|---|---|---|---|
| **13.45** (sebelum D) | B sudah terkonfirmasi sejak `13.40`, belum tersentuh | B (`2.503,00`) | 1 garis **SSL** dari B di `2.503,00` |
| **13.50** (D baru selesai) | *Low* D tepat `2.503,00`, tetapi candle kanan E belum selesai | B (`2.503,00`) | **Kosong sementara** (B sudah disentuh D, D belum sah) |
| **13.55** (E selesai) | *Low* E `2.504,20` > D; D resmi terkonfirmasi dan cocok dengan B | B dan D | 1 garis **EQL** aktif di `2.503,00` (acuan D) |

Poin krusialnya adalah B tidak diaktifkan kembali. B berperan sebagai **bukti historis kesetaraan harga**, sedangkan D berperan sebagai **titik acuan aktif terbaru**.

## 4. Uji Presisi Selisih Satu Point (`0,01`)
Tiga skenario berikut membandingkan *low* **D** terhadap *low* **B** (`2.503,00`) pada pukul `14.00` dengan presisi dua desimal:

| Skenario | Low D | Hubungan terhadap B | Garis Aktif yang Tersimpan |
|---|---:|---|---|
| **I** | `2.503,01` | Lebih tinggi `0,01`; B belum tersentuh | **2 garis SSL terpisah** (`2.503,01` dan `2.503,00`) |
| **II** | `2.503,00` | Tepat menyamai B; B tersentuh, D baru sah | **1 garis EQL** di `2.503,00` (riwayat 2 titik) |
| **III** | `2.502,99` | Lebih rendah `0,01`; B dilewati | **1 garis SSL** di `2.502,99` (tanpa pasangan) |

Ketiga gambar tersebut mungkin tampak berhimpitan apabila grafik diperkecil di layar ponsel. Oleh sebab itu, verifikasi kesetaraan selalu mengacu pada angka harga eksak dan daftar level, bukan ketebalan garis visual.

## 5. Peran EQH/EQL dalam Konteks Pasar dan Perbedaan dengan Label Struktur
Dalam praktiknya pada XAU/USD, EQH dan EQL dapat menjalankan dua peran berbeda bergantung pada bias *timeframe* tinggi dan posisi harga di dalam *dealing range*:
1. **Sebagai *Reversal* (Titik Sapuan untuk Entry):** Pasar sengaja membentuk EQL sedikit di atas *Order Block* *bullish* untuk memancing pembeli awal (*engineered liquidity*). Setelah EQL disapu disertai *displacement* ke atas, *Order Block* di bawahnya baru terisi sebelum reli dimulai.
2. **Sebagai Target (*Draw on Liquidity*):** Dalam tren naik sehat di mana posisi beli sudah terpasang di zona *discount*, EQH di zona *premium* bertindak sebagai magnet tujuan penutupan posisi (*take profit*).

EQH dan EQL **bukan sinyal masuk instan** dan tidak selalu berakhir sebagai pembalikan arah (*sweep*); pada tren kuat, keduanya kerap langsung ditembus sebagai titik persinggahan menuju likuiditas yang lebih jauh.

Perlu diperhatikan pula bahwa label **struktur berurutan** (HH/HL/LH/LL) dan label **likuiditas** (EQH/EQL) menjawab pertanyaan yang berbeda. Jika pada satu *timeframe* yang sama terdapat puncak `F` (`2.531,40`), `G` (`2.530,90`), dan `H` (`2.531,40`):
- Dibandingkan pendahulu langsung (`G`), `H` berlabel **HH** karena lebih tinggi `0,50`.
- Dibandingkan riwayat puncak setara pada *timeframe* yang sama (`F`), `H` berlabel **EQH** di `2.531,40`.

Kedua label dapat hadir bersamaan secara konsisten. Namun dua garis yang tampak berimpit dari **dua *timeframe* berbeda** (misalnya satu *high* M15 dan satu *high* M5) tidak otomatis membentuk EQH pada daftar M5 kecuali kedua titik berasal dari *timeframe* yang sama.

## Praktik mandiri · Rekaman yang berhenti dua kali

Kita berada di 15.40. Angka di bawah adalah high M5 berurutan dari satu simulasi baru. Harga terakhir 2.540,00. Tidak ada high sebelumnya yang perlu disertakan.

| Mulai | High |
|---|---:|
| 15.00 | 2.541,20 |
| 15.05 | 2.542,60 |
| 15.10 | 2.541,80 |
| 15.15 | 2.542,30 |
| 15.20 | 2.541,60 |
| 15.25 | 2.542,60 |
| 15.30 | 2.542,10 |
| 15.35 | 2.541,90 |

Gambarkan semua puncak minor. Pilih pasangan yang sama, tentukan kapan garis pasangan itu pertama kali boleh muncul, lalu coret kandidat yang telah dicapai kembali. Simpan jawaban sebelum memajukan waktu.

<details>
<summary>Majukan lima menit setelah menyimpan peta</summary>

Candle 15.40 selesai pada 15.45 dengan high **2.542,60** dan close **2.541,00**. Belum ada candle lain yang selesai.

Tentukan apa yang terjadi pada garis tadi. Kalau kamu ingin menggambar puncak ketiga setara, tulis juga bukti yang masih harus ditunggu.

</details>

<details>
<summary>Periksa lima keputusan</summary>

1. Puncak minor pertama 15.05, kedua 15.15, ketiga 15.25. Semuanya lebih tinggi daripada tetangga langsung.
2. Puncak 15.05 dan 15.25 sama di 2.542,60. Titik 15.15 di antaranya lebih rendah.
3. Candle 15.30 harus selesai. Jadi pasangan sah pada **15.35**.
4. Pada 15.40 hanya ada satu EQH aktif dari ketiga puncak itu. Dua yang lebih dulu sudah dicapai oleh high 15.25.
5. Pada 15.45 high terbaru sudah menyentuh 2.542,60. Kandidat lama keluar. Untuk menjadikan candle 15.40 sebagai puncak terkonfirmasi, tunggu candle 15.45 selesai pada 15.50 dengan high lebih rendah.

Kalau kamu masih melihat tulisan EQH di catatan riwayat, kamu boleh menyimpannya. Yang perlu diperbarui adalah daftar garis yang belum dikunjungi kembali.

</details>

## Uji paham

**1.** Dua candle berurutan mencetak high yang persis sama. Apakah keduanya otomatis menjadi pasangan swing high minor?

- **A.** Tidak, keduanya gagal perbandingan ketat terhadap tetangga yang sama tinggi.
- **B.** Ya, asal body keduanya naik.
- **C.** Ya, jika dipandang dari timeframe yang sama.

<details>
<summary>Periksa 1</summary>

**A.** Kita memerlukan dua swing yang sah sebelum mencari pasangan.

</details>

**2.** Dua low minor berada di 2.503,00 dan 2.503,01. Presisi pembanding dua desimal. Apa hasilnya?

- **A.** EQL kalau garis tampak berhimpitan.
- **B.** Dua harga berbeda.
- **C.** EQL kalau selisihnya hanya satu point.

<details>
<summary>Periksa 2</summary>

**B.** Satu point masih membedakan kedua harga pada presisi ini.

</details>

**3.** D menyamai B dan terkonfirmasi. D belum disentuh lagi. Berapa harga kandidat yang diwakili pasangan itu?

- **A.** Dua karena ada dua waktu.
- **B.** Nol karena B sudah tersentuh.
- **C.** Satu, menggunakan D dan riwayat B.

<details>
<summary>Periksa 3</summary>

**C.** Riwayat menyimpan dua titik. Harga kandidat cukup dicatat sekali.

</details>

**4.** Puncak terakhir lebih tinggi dari pendahulu langsung dan sama dengan puncak yang lebih awal. Bisakah HH dan EQH muncul bersama?

- **A.** Bisa, karena pembandingnya berbeda.
- **B.** Tidak, harus menghapus semua riwayat sebelumnya.
- **C.** Hanya jika ada dua timeframe.

<details>
<summary>Periksa 4</summary>

**A.** Hubungan berurutan dan pencarian pasangan harga menjawab pertanyaan berbeda pada daftar yang sama.

</details>

**5.** Kandidat EQH lama disentuh lagi oleh candle yang baru selesai. Apa yang masih diperlukan untuk mengonfirmasi candle itu sebagai puncak baru bila high kirinya sudah lebih rendah?

- **A.** Close terbaru di bawah garis saja.
- **B.** Candle kanan yang selesai dengan high lebih rendah.
- **C.** Harga terakhir di bawah low sebelumnya.

<details>
<summary>Periksa 5</summary>

**B.** Sentuhan lama dan pembuktian swing baru memiliki waktu yang berbeda.

</details>

Empat dari lima untuk masing-masing bagian menjadi sasaran teori dan praktik. Bila garis hilang terlalu cepat atau muncul terlalu awal, ulangi tiga jeda 13.45, 13.50 dan 13.55 dengan dua daftar terpisah.

## Kalau garis itu berasal dari jam tertentu?

Di chart berikutnya saya tandai satu high. Saya tidak memberi kamu candle kanan. Sebagai gantinya, saya memberi tahu bahwa itu harga tertinggi sepanjang periode Asia yang sudah selesai.

Bolehkah kita menandai batas periode meskipun belum ada swing minor di titik itu? Bagaimana jika sesi masih punya lima menit tersisa? Di Bab 18 kita akan mengganti pertanyaan “apa yang ada di kiri dan kanan?” dengan “kapan hitungannya dimulai dan berakhir?”

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Gunakan [swings dan poolsFor](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) serta [aturan Academy](../ACADEMY_TRADING_RULES.md). Untuk B dan D, high M5 berurutan mulai 13.20 adalah 2.507,50 · 2.512,00 · 2.511,90 · 2.508,00 · 2.509,50 · 2.508,00 · 2.510,00 · 2.508,90. Low 13.20 adalah 2.505,00. Tampilkan sebagai rentang. Harga acuan saat jeda 13.45, 13.50, 13.55 sebesar 2.507,00 dan pada 14.00 sebesar 2.507,20.

Perbandingan harga kandidat memakai money pada masing-masing pivot. Pemeriksaan tercapainya ekstrem lama memakai harga candle terhadap ekstrem asli. Gunakan dua desimal pada seluruh kasus ini. Pisahkan daftar M15 dan M5. Matikan lapisan level sesi dan batas range saat menilai label khusus agar harga yang sama tidak tertutup label lain.

Pada Liquidity Hunt nilai waktu konfirmasi, identitas sumber dan status sesudah sentuhan secara terpisah. Tampilkan dua titik yang berpasangan tanpa menggandakan target. Tambahkan pilihan berbasis daftar agar selisih 0,01 dapat dibaca pada layar kecil.

</details>
