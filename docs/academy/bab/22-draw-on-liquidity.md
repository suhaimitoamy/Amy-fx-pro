# Bab 22 · Draw on Liquidity (DOL)

[Belajar](../ACADEMY_CURRICULUM.md) · Level 3 · Liquidity · Draw on Liquidity

## 1. Pengertian Draw on Liquidity (DOL)
**Draw on Liquidity (DOL)** adalah kandidat tujuan likuiditas yang paling diprioritaskan berdasarkan **arah skenario aktif** dan **status ketersediaan level**.

Sebuah pertanyaan seperti "level mana yang paling dekat?" tidak dapat dijawab dengan benar tanpa menyebutkan arah. Pada contoh XAU/USD pukul `13.45` WITA dengan harga terakhir **`2.462,30`**:

| Asal Level | Harga | Jarak dari `2.462,30` | Sisi |
|---|---:|---:|---|
| PDL | `2.457,00` | **`5,30`** | Bawah |
| Asia High | `2.472,00` | **`9,70`** | Atas |
| High M5 | `2.474,60` | `12,30` | Atas |
| ERL High | `2.480,00` | `17,70` | Atas |

Secara jarak mutlak, `2.457,00` memang paling dekat. Namun apabila skenario yang dinilai adalah **naik (BUY)**, kandidat bawah disisihkan sehingga **DOL terdekat yang tersedia di atas** adalah **Asia High (`2.472,00`)**.

Penulisan DOL yang tepat selalu berbentuk **pernyataan bersyarat**, bukan ramalan mutlak:
> "Selama bias aktif masih naik dan daftar kandidat belum berubah, tujuan terdekat yang tersedia di atas adalah Asia High `2.472,00`."

## 2. Pengaruh Bias H4 dan H1 terhadap Pemilihan Daftar DOL
Tiga kombinasi struktur menghasilkan keputusan DOL yang berbeda pada harga `2.462,30` yang sama:

| Skenario | Bias H4 | Bias H1 | Status Arah | Pilihan DOL Utama |
|---|---|---|---|---|
| **A** | Bullish | Bullish | **BUY** | Daftar atas → **Asia High `2.472,00`** |
| **B** | Bearish | Bearish | **SELL** | Daftar bawah → **PDL `2.457,00`** (ERL Low `2.460,00` sudah terambil) |
| **C** | Bullish | Bearish | **Netral** | **Kosong** (tidak ada sisi utama yang diprioritaskan) |

Pada kondisi **Bias Range**, sisi skenario dapat diturunkan dari area perhatian (*Point of Interest*) yang aktif. Apabila belum ada area terpilih, kolom DOL dibiarkan kosong. Selain itu, menetapkan DOL hanya menjawab pertanyaan **"ke mana tujuan harga yang diamati?"**—bukan izin langsung untuk membuka posisi tanpa lokasi *entry*, konfirmasi, *stop loss*, dan perhitungan *Risk-to-Reward*.

## 3. Kesalahan Seleksi Kandidat DOL
Dalam membaca peta likuiditas, tiga kekeliruan seleksi harus dihindari:
1. **Memakai ekstrem lawan yang sudah terlewati:** *Low* minor `2.465,20` yang telah ditembus ke bawah tidak otomatis berubah fungsi menjadi *high* target baru saat harga naik kembali melewatinya.
2. **Memakai level yang sudah berstatus terambil:** *High* minor `2.470,00` yang telah disentuh sebelum `13.30` tidak kembali aktif hanya karena garis riwayatnya tetap ditampilkan.
3. **Melompati kandidat terdekat demi target yang lebih jauh:** Batas mayor `2.480,00` memang lebih tegas secara visual, tetapi selama `2.472,00` masih aktif dan lebih dekat, urutan tujuan wajib dimulai dari kandidat terdekat yang sah.

## 4. Pembaruan DOL Seiring Pergerakan Harga
Status DOL bersifat dinamis dan selalu terikat pada **waktu pengamatan**. Bandingkan dua rekaman candle M5 `13.45–13.50` yang keduanya berakhir pada *close* **`2.471,60`** (skenario naik):

| Rekaman M5 `13.45` | High | Close | Status Asia High `2.472,00` | DOL Aktif pada `13.50` |
|---|---:|---:|---|---|
| **Asli** | `2.472,40` | `2.471,60` | **Terambil** (lewat `0,40`) | Bergeser ke **High M5 `2.474,60`** (jarak `3,00`) |
| **Pembanding** | `2.471,90` | `2.471,60` | **Masih tersedia** (kurang `0,10`) | Tetap **Asia High `2.472,00`** (jarak `0,40`) |

Kedua rekaman memiliki harga penutupan identik, namun menghasilkan DOL berbeda karena riwayat ekstrem di dalam candle berbeda. Keputusan lama (`2.472,00` pada `13.45`) tetap benar untuk datanya dan disimpan di jurnal sebagai riwayat.

## 5. Penanganan Daftar Kosong
Kolom DOL dapat bernilai kosong karena dua penyebab berbeda yang wajib dicatat secara eksplisit:
- **Tidak ada sisi utama** (konflik H4 dan H1 → bias Netral).
- **Sisi jelas, tetapi daftar kandidat searah sudah habis** (misalnya seluruh target bawah termasuk PDL sudah terambil dan belum terbentuk kandidat baru).

Ketiadaan kandidat bawah **bukan bukti bahwa harga akan segera naik**, dan tidak membenarkan penggunaan angka bulat acak untuk mengisi kolom target.

## Praktik mandiri · Kunci jawaban sebelum daftar berubah

Simulasi baru, 15.15 WITA. Bias H4 dan H1 sama-sama bearish. Harga 2.506,80. Berikut seluruh kandidat yang sedang diperiksa bersama dua garis riwayat.

| Nama | Harga | Status |
|---|---:|---|
| BSL M5 | 2.507,20 | Tersedia |
| Low M5 lama | 2.506,20 | Terambil |
| EQL M5 | 2.504,90 | Tersedia |
| Asia Low | 2.503,50 | Tersedia |
| Low M15 lama | 2.502,10 | Terambil |
| ERL Low | 2.500,00 | Tersedia |

Tuliskan urutan tujuan searah, DOL beserta jaraknya, dan alasan kamu tidak memilih 2.507,20. Sebutkan satu perubahan yang bisa membuat kamu meninggalkan pilihan awal.

<details>
<summary>Buka pembaruan 15.20</summary>

M5 yang baru selesai mencapai low 2.504,70 dan ditutup pada 2.505,30. Tidak ada kandidat baru. EQL di 2.504,90 sudah terambil. Arah masih sama.

Perbarui DOL. Setelah itu, pada salinan berbeda, anggap H1 berubah bullish sementara H4 tetap bearish pada pembaruan struktur berikutnya. Apa yang kamu lakukan dengan pilihan tadi?

</details>

<details>
<summary>Periksa lima bagian keputusan</summary>

1. Urutan bawah yang masih tersedia pada 15.15 adalah 2.504,90, 2.503,50, lalu 2.500,00. Kedua low lama sudah terambil.
2. DOL awal 2.504,90. Jaraknya 1,90. BSL di 2.507,20 memang hanya 0,40 dari harga, tetapi berada di sisi atas.
3. Contoh alasan meninggalkan pilihan awal adalah tujuan sudah dicapai, sisi skenario tidak lagi berlaku, atau ada kandidat searah baru yang sah dan lebih dekat.
4. Pada 15.20, low tadi sudah melewati EQL. Berikutnya Asia Low 2.503,50, jarak 1,80 dari 2.505,30.
5. Pada salinan dengan konflik H4 dan H1, kembalikan kolom DOL utama ke keadaan tanpa pilihan. Garis harga tetap bisa disimpan untuk pengamatan.

Kalau kamu menjawab 2.500,00 pada langkah keempat, periksa kembali apakah ada data yang menunjukkan Asia Low sudah dicapai. Low 2.504,70 masih 1,20 di atasnya.

</details>

## Uji paham

**1.** Tujuan bawah lebih dekat, tetapi arah skenario BUY sudah diberikan. Daftar mana yang dipakai untuk mencari DOL?

- **A.** Kandidat atas yang masih tersedia.
- **B.** Semua garis berdasarkan jarak mutlak.
- **C.** Hanya batas bawah.

<details>
<summary>Periksa 1</summary>

**A.** Urutkan jarak sesudah memastikan sisi dan status.

</details>

**2.** Ada swing atas yang masih tersedia lebih dekat dari ERL High. Mana yang didahulukan dalam skenario naik?

- **A.** Selalu tepi mayor.
- **B.** Selalu level yang terbentuk paling lama.
- **C.** Swing atas yang lebih dekat.

<details>
<summary>Periksa 2</summary>

**C.** Dalam daftar kandidat searah yang sah, urutan harga memberi prioritas tujuan.

</details>

**3.** Harga pernah melewati tujuan lalu kembali sebelum close. Daftar terbaru menandai tujuan terambil. Apa yang kamu periksa?

- **A.** Apakah warna body cocok untuk mengaktifkannya lagi.
- **B.** Kandidat berikutnya yang masih tersedia jika arah tetap.
- **C.** Cara memindahkan harga tujuan lama agar lebih jauh.

<details>
<summary>Periksa 3</summary>

**B.** Perbarui daftar tanpa mengubah keputusan yang memang benar pada waktu sebelumnya.

</details>

**4.** H4 dan H1 berlawanan arah. Bagaimana pilihan DOL utama?

- **A.** Belum ada sisi utama yang dipilih.
- **B.** Ikuti sisi dengan garis terbanyak.
- **C.** Pilih berdasarkan M5 saja.

<details>
<summary>Periksa 4</summary>

**A.** Bias Netral menyisakan pengamatan.

</details>

**5.** Daftar bawah kosong untuk skenario turun. Apa yang bisa kamu simpulkan?

- **A.** Harga akan segera naik.
- **B.** Boleh memakai sembarang harga bulat.
- **C.** Data saat ini belum memberi tujuan bawah yang layak dipilih.

<details>
<summary>Periksa 5</summary>

**C.** Ketiadaan kandidat tidak membuktikan arah sebaliknya.

</details>

Nilai teori dan praktik terpisah. Jika kurang dari empat pada salah satunya, sebutkan lebih dahulu sisi yang sedang dinilai, coret kandidat terambil, lalu ukur jarak. Jangan membuka hasil perjalanan sebelum pilihanmu terkunci.

## Bisakah kamu menceritakan seluruh perjalanannya?

Kembali ke dua baris jurnal A. Pada 13.35 tepi bawah sudah diambil. Pada 13.45 kita memilih Asia High. Pada 13.50 rekaman asli sudah melewatinya dan peta menunjuk 2.474,60.

Kalau sekarang saya menghapus nama semua garis, bisakah kamu menceritakan dari bagian rentang mana harga datang, apa yang sempat dicapai di dalam dan apa yang masih tersisa? Di Bab 23 kita akan mengulang pekerjaan itu dari chart baru, termasuk satu perjalanan yang berhenti sebelum tujuan pertama.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Urutan mengacu pada [poolsFor](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) serta pemilihan side dan dol pada [analyzeLiquidityMap](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js). Pada semua jeda latihan harga acuan disamakan dengan close M5 terbaru. Jangan memperlakukan ringkasan kandidat terpilih ini sebagai OHLC lengkap seluruh chart. Kasus 13.50 terjadi setelah M15 terakhir selesai pada 13.45. Periksa jangkauan M5 baru terhadap Asia High.

Pada Candle-by-Candle Decision pisahkan status tanpa sisi dari status tanpa kandidat, ikat pilihan ke waktu pengamatan dan simpan perubahan alasan. Jangan memindahkan DOL baru ke catatan sebelumnya. Latihan tidak mengubah target posisi yang sudah dibuka, tidak menghitung RR dan tidak memberi skor entry. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
