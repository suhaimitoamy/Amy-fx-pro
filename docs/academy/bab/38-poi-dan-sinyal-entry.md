# Bab 38 · Transisi dari POI ke Sinyal Entry M5

[Belajar](../ACADEMY_CURRICULUM.md) · Level 6 · Konfirmasi entry M5 · POI dan sinyal entry

## 1. Perbedaan *POI Tersentuh* dan *Izin Entry*
Pada akhir pemetaan M15 pukul **`15.00` WITA**, label **POI BUY (`2.495,00–2.496,00`)** hanya menjawab dua hal: **di mana** reaksi harga mulai diamati, dan **ke arah mana** respons dicari. Label tersebut belum membuktikan adanya perubahan struktur di *timeframe* kecil (M5), apalagi izin membuka posisi.

Saat turun ke M5, batas kotak M15 **`2.495,00–2.496,00`** tetap dipertahankan tanpa digambar ulang agar selaras dengan konteks *timeframe* yang lebih tinggi.

## 2. Mengukur Kedatangan Harga Menggunakan ATR14 (`WATCH` → `APPROACHING`)
Dari harga awal **`2.502,00`**, jarak ke tepi terdekat kotak (`2.496,00`) adalah **`6,00`** (bukan `6,50` ke titik tengah `2.495,50`). Mapping membandingkan jarak tersebut dengan ukuran gerak rata-rata M5 (**ATR14**, contoh awal **`2,00`**):

| Waktu Cuplikan | Harga Berjalan | Jarak ke `2.496,00` | Status Kedatangan |
|---|---:|---:|---|
| `15.00` | `2.502,00` | `6,00` (`> ATR`) | **`WATCH`** (masih jauh) |
| `15.03` | `2.498,00` | **`2,00` (`= ATR`)** | **`APPROACHING`** (batas inklusif) |
| `15.04` | `2.497,99` | `1,99` (`< ATR`) | **`APPROACHING`** |

## 3. Membedakan Harga Berjalan (`IN_POI`) dari Candle Tertutup (`WAIT_MSS`)
Ketika dua M5 selesai dengan *low* `2.498,20` dan `2.498,40` (harga `2.499,30`, ATR `2,08`), lalu pada M5 ketiga harga turun ke:
- **`2.496,10`:** masih kurang **`0,10`** dari tepi atas **irisan** `2.496,00` (meskipun sudah menyentuh tepi FVG tunggal di `2.497,00`) → tetap **`APPROACHING`**.
- **`2.496,00` (M5 masih berjalan):** jarak berjalan sudah nol (**`IN_POI`**), tetapi daftar M5 tertutup belum memuat sentuhan.
- **Pukul `15.15` (M5 `15.10–15.15` selesai, *low* `2.496,00`, *close* `2.496,80`):** bukti sentuhan telah tercatat pada sumbu candle tertutup sehingga status berpindah menjadi **`WAIT_MSS`** dan **tidak kembali ke `APPROACHING`** meskipun *close* sudah keluar `0,80` di atas kotak.

Alur transisi yang disiplin mengikuti urutan Model 5 Menit (Ep 13): **Zone → Structure (MSS) → Displacement → FVG/Entry → Stop Loss → Target**.

## Uji paham Bab 38

**1.** Mengapa label BUY bisa terlihat sebelum ada satu pun M5 baru?

- **A.** Arah yang akan diperiksa sudah bisa ditentukan dari peta.
- **B.** M5 berikutnya pasti naik.
- **C.** Order otomatis sudah dikirim.

<details>
<summary>Periksa 1</summary>

**A.** Peta memilih lokasi dan sisi yang diminati. Bukti respons menyusul jika syaratnya muncul.

</details>

**2.** POI aktif belum tersentuh. Jarak positif persis satu ATR. Semua pemeriksaan lain lolos. Apa statusnya?

- **A.** WATCH.
- **B.** IN_POI.
- **C.** APPROACHING.

<details>
<summary>Periksa 2</summary>

**C.** Batas satu ATR ikut dihitung. Jarak masih positif.

</details>

**3.** Harga berjalan baru masuk kotak. Belum ada M5 selesai yang mengenainya. Apa yang bisa dicatat?

- **A.** MSS sudah sah.
- **B.** IN_POI sambil menunggu M5 selesai.
- **C.** Seluruh lebar zona sudah terisi.

<details>
<summary>Periksa 3</summary>

**B.** Kamu bisa melihat lokasi harga terkini. Daftar candle tertutup belum memuat sentuhan itu.

</details>

**4.** Harga kembali di luar kotak sesudah sentuhan M5 yang sah. POI tetap aktif dan belum ada konfirmasi. Mengapa WAIT_MSS?

- **A.** Riwayat candle tertutup menyimpan bukti kunjungan.
- **B.** Jarak selalu dihitung nol sesudah kunjungan.
- **C.** Harga wajib kembali ke titik tengah.

<details>
<summary>Periksa 4</summary>

**A.** Keluar dari kotak tidak menghapus wick yang sudah tercatat.

</details>

**5.** Harga menyentuh bagian FVG di luar irisan OB dan FVG pilihan. Apa yang perlu diperiksa?

- **A.** Apakah warna candle sudah berubah.
- **B.** Apakah kedua ujung FVG boleh diperluas.
- **C.** Apakah rentang candle juga mencapai batas irisan terpilih.

<details>
<summary>Periksa 5</summary>

**C.** Kembalikan garis ke area yang sedang diuji. Satu bagian penyusun bisa lebih lebar daripada POI.

</details>

Catat teori terpisah, sasaran empat dari lima. Di samping nilai praktik, tulis satu kalimat yang membedakan lokasi harga sekarang dan riwayat kedatangannya.

## Jam kecil di bawah wick

Kamu sudah menemukan candle 15.10–15.15. Di chart, label di bawahnya tertulis 15.10. Kamu baru menyimpan bukti pada 15.15. Kalau ternyata range baru diketahui pukul 15.15, bolehkah kita tetap memakai wick itu? Di Bab 39 kita akan menggeser waktu berlakunya peta tanpa mengubah satu pun harga.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

 Gunakan [jarak ke zona](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) dan percabangan [status Mapping](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js). Pisahkan cuplikan penggaris dari jalur utama. Pada jalur utama gunakan ATR awal 2,00 dan true range dua M5 pertama 4,00 dan 1,20. Pertahankan riwayat yang cukup, harga terkini, sesi terbuka dan pengaman lolos. Status yang dibahas bersyarat pada peta aktif tanpa rencana tertunda.

Kunci skala saat membandingkan high. Beri daftar angka untuk ketukan yang sulit dibedakan. Simpan keputusan sebelum membuka penjelasan. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
