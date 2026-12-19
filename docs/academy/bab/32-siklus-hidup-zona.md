# Bab 32 · Siklus Hidup Zona: Kunjungan dan Mitigasi

[Belajar](../ACADEMY_CURRICULUM.md) · Level 5 · Point of Interest · Siklus hidup zona

## 1. Memulai Penghitung Kunjungan pada Waktu Terbentuknya Zona
Setiap area POI (OB maupun FVG) memiliki **jam lahir (*formed*)** dan **penghitung kunjungan (*touch count*)** sendiri. Sebuah candle hanya dapat dihitung sebagai kunjungan apabila area tersebut **sudah selesai terbentuk** sebelum candle dimulai.

Pada contoh XAU/USD M15 pukul `14.30–14.45` WITA:

| Area | Tepi Dekat | Tepi Jauh | Waktu Terbentuk |
|---|---:|---:|---|
| **OB SELL** | `2.480,60` | `2.485,80` | **`14.30`** |
| **FVG SELL** | `2.481,20` | `2.482,40` | **`14.45`** |

Candle `14.30–14.45` memiliki *high* **`2.481,20`** dan *close* `2.477,00`:
- Terhadap **OB SELL** (sudah lahir `14.30`): *high* `2.481,20` masuk `0,60` ke dalam kotak → **kunjungan pertama (*tested*)**.
- Terhadap **FVG SELL** (baru lahir `14.45`): *high* `2.481,20` adalah pembentuk batas bawah kotak → penghitung masih **nol (*fresh*)**.

Status *fresh* berarti belum pernah disentuh sejak selesai terbentuk, sedangkan *tested* berarti sudah mendapat kunjungan pertama namun belum tentu gugur.

## 2. Mengelompokkan Candle M15 Berurutan sebagai Satu Kunjungan
Pada tahap penyaringan zona M15, Amy FX Pro mengelompokkan candle-candle M15 yang **berturut-turut masih bersinggungan dengan zona** sebagai **satu rangkaian kunjungan**. Kunjungan baru berakhir apabila muncul minimal satu candle M15 yang **seluruh rentangnya (*high* hingga *low*) berada di luar zona**.

Perhatikan urutan empat candle M15 berikut pada OB (`2.480,60–2.485,80`) dan FVG (`2.481,20–2.482,40`):

| Jam Tutup M15 | High | Status OB (`2.480,60–2.485,80`) | Status FVG (`2.481,20–2.482,40`) |
|---|---:|---|---|
| **14.45** | `2.481,20` | Awal kunjungan **ke-1** (`+0,60`) | Baru terbentuk (**fresh**) |
| **15.00** | `2.481,60` | Lanjutan kunjungan **ke-1** (`+1,00`) | Awal kunjungan **ke-1** (`+0,40`) |
| **15.15** | `2.481,00` | Lanjutan kunjungan **ke-1** (`+0,40`) | **Di luar** (kurang `0,20` — pemisah terbentuk) |
| **15.30** | `2.480,50` | **Di luar** (kurang `0,10` — pemisah terbentuk) | **Di luar** |
| **15.45** | `2.481,80` | **Kunjungan ke-2 (gugur)** | **Kunjungan ke-2 (gugur)** |

Dua kotak yang bertumpuk pun dapat kehilangan kelayakan pada waktu yang berbeda. Seandainya pada `15.15` muncul candle lanjutan dengan *high* `2.481,30`, **FVG** akan menerima kunjungan kedua (langsung gugur), sementara **OB** masih melanjutkan rangkaian kunjungan pertamanya.

## 3. Pengisian Penuh (*Mitigated Penuh*) dalam Satu Kunjungan
Selain gugur karena kunjungan M15 kedua, sebuah zona langsung berstatus **invalidated (*mitigated penuh*)** apabila tepi jauhnya tercapai—bahkan pada kunjungan pertama sekalipun. Uji tiga skenario *high* sesudah `14.45`:

| Salinan | *High* | Status FVG (`2.481,20–2.482,40`) | Status OB (`2.480,60–2.485,80`) |
|---|---:|---|---|
| **A** | `2.482,39` | **Aktif** (kurang `0,01` dari tepi jauh) | **Aktif** |
| **B** | **`2.482,40`** | **Gugur** (tepi jauh tercapai tepat) | **Aktif** (masih sisa `3,40`) |
| **C** | **`2.485,80`** | **Gugur** (*mitigated penuh*) | **Gugur** (*mitigated penuh*) |

Penutupan candle kembali di bawah zona tidak memulihkan status area yang tepi jauhnya sudah tersentuh. Dalam pencatatan jurnal, selalu pisahkan tingkat pengisian (*"masuk 0,40 dari lebar 1,20"*) dari status akhir (*mitigated penuh* vs *invalidated karena kunjungan ke-2*).

## 4. Pemeriksaan Pengisian Penuh melalui Candle M5
Apabila pada `14.50` WITA sebuah candle M5 yang sudah tertutup mencapai *high* **`2.482,40`**, tepi jauh FVG (`2.481,20–2.482,40`) **sudah terbukti tercapai** meskipun candle M15 pembungkusnya baru selesai pukul `15.00`. Mapping langsung menyaring keluar area tersebut sejak bukti M5 tertutup tersedia, tanpa menunggu penutupan M15. Namun untuk **penghitungan kelompok kunjungan**, acuan tetap menggunakan candle M15 agar satu rangkaian kunjungan tidak terpecah menjadi tiga sentuhan M5.

## Praktik mandiri · Putar dari sisi BUY

FVG BUY 2.413,20–2.414,70 dari Bab 30 selesai pada 09.45. Harga datang dari atas. Untuk area ini, ujung mana yang akan disentuh terlebih dahulu dan ujung mana yang menandai pengisian penuh?

Gunakan data M15 berikut. Tidak ada M5 tambahan yang mengubah status lebih awal. Semua high tetap berada di atas 2.414,70.

| Jam tutup | Low |
|---|---:|
| 10.00 | 2.414,70 |
| 10.15 | 2.413,30 |
| 10.30 | 2.414,80 |
| 10.45 | 2.414,60 |

Tuliskan status setiap baris. Di jam berapa kamu pertama kali melepas area? Apa yang berubah kalau low pada 10.15 sebenarnya **2.413,20**?

<details>
<summary>Periksa lima bagian catatan</summary>

1. Tepi dekat 2.414,70 dan tepi jauh 2.413,20. Untuk BUY dari atas kita memeriksa low.
2. Pada 10.00 sentuhan tepat di 2.414,70 sudah memulai kunjungan pertama.
3. Pada 10.15 kunjungan masih sama. Tinggal 0,10 menuju pengisian penuh.
4. Pada 10.30 seluruh candle di atas zona. Pada 10.45 harga masuk lagi. Kunjungan kedua membuat kita melepas area pada **10.45**.
5. Bila low pada 10.15 tepat 2.413,20, area sudah diisi penuh pada **10.15**. Tidak perlu menunggu baris keempat.

Kalau kamu melepas area pada 10.15 di rekaman asli, bandingkan dua baris pertama. Di mana letak M15 utuh yang memisahkan keduanya? Kamu tidak akan menemukannya.

</details>

## Uji paham

**1.** Candle yang ikut menentukan ujung FVG baru saja selesai. Berapa kunjungan sesudah pembentukan yang bisa dihitung dari candle itu sendiri?

- **A.** Satu.
- **B.** Dua.
- **C.** Nol.

<details>
<summary>Periksa 1</summary>

**C.** Kita memulai pengamatan kunjungan sesudah pola terbentuk.

</details>

**2.** Tiga M15 berurutan bersinggungan dengan zona tanpa mengisi penuh. Belum ada kunjungan sebelumnya. Berapa rangkaian kunjungan menurut penyaringan M15?

- **A.** Satu.
- **B.** Tiga.
- **C.** Nol selama close di luar.

<details>
<summary>Periksa 2</summary>

**A.** Belum ada satu M15 yang seluruh rentangnya terpisah dari zona di antaranya.

</details>

**3.** Untuk SELL 2.481,20–2.482,40 yang didatangi dari bawah, high mana yang tepat mengisi penuh?

- **A.** 2.481,20.
- **B.** 2.482,40.
- **C.** 2.481,80.

<details>
<summary>Periksa 3</summary>

**B.** Tepi jauh SELL ada di ujung atas.

</details>

**4.** M5 tertutup sesudah pembentukan mencapai tepi jauh BUY sebelum M15 terbaru selesai. Apa dampaknya pada kandidat?

- **A.** Masih fresh.
- **B.** Harus menunggu dua M15 lagi.
- **C.** Dapat disisihkan pada pembaruan M5 itu.

<details>
<summary>Periksa 4</summary>

**C.** Pengisian penuh juga disaring melalui data M5 sesudah pembentukan.

</details>

**5.** Zona mendapat kunjungan M15 kedua yang terpisah, tetapi baru terisi seperempat. Apakah masih dipertahankan?

- **A.** Tidak, kunjungan kedua sudah cukup untuk menyisihkannya.
- **B.** Ya, selama belum penuh.
- **C.** Ya, kalau berada di OTE.

<details>
<summary>Periksa 5</summary>

**A.** Letak dan kedalaman tidak menghapus riwayat kunjungan kedua.

</details>

Simpan nilai teori dan praktik terpisah. Sasaran masing-masing empat dari lima. Kalau salah menghitung kunjungan, susun ulang foto menurut jam dan lingkari hanya awal setiap kelompok “kena”. Kalau salah pengisian, tunjukkan tepi yang paling jauh dari arah kedatangan.

## Kalau keduanya masih hidup, bagian mana yang sama?

Kembali ke **15.00** pada jalur utama. Keduanya masih dalam kunjungan pertama. Nyalakan arsiran OB dan FVG bersamaan.

Kalau saya meminta kamu mewarnai hanya harga yang berada di kedua area, berapa lebar yang akan kamu warnai? Dan kalau pada jalur lain FVG sudah gugur, bolehkah kamu masih memakai warna gabungan yang sama?

Di Bab 33 kita akan menggambar ulang bagian yang benar-benar dimiliki dua area.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Gunakan rekaman Bab 31 lalu empat M15 dengan open mengikuti close sebelumnya. Untuk jalur utama, [extractZones](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) menyisakan kedua kandidat sampai 15.30 dan mengeluarkan keduanya pada 15.45. Periksa pengisian M5 terpisah melalui [analyzeLiquidityMap](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js).

Istilah fresh, tested, mitigated dan invalidated adalah keterangan pembelajaran atas riwayat yang dapat ditunjukkan. Fungsi penyaring mengembalikan daftar zona yang lolos. Jangan mengklaim ada empat status literal pada objek mesin. Bedakan kehilangan kelayakan sebuah zona dari pembatalan rencana eksekusi.

Pulihkan penghitung dan data saat berpindah cabang. Tampilkan rentang utuh setiap candle, bukan close saja. Sediakan tombol untuk mengulang dari 14.45 dan 15.15. Rujuk [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
