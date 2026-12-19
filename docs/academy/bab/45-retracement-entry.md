# Bab 45 · Retracement Entry dan Urutan Kandidat

[Belajar](../ACADEMY_CURRICULUM.md) · Level 6 · Konfirmasi entry M5 · Retracement entry

## 1. Menentukan Harga Tunggu Tanpa Melihat Masa Depan
Pada Tiket P pukul **`15.35` WITA**, jalur *direct* ditolak pada harga `2.498,25`. Karena candle kanan pembentuk FVG M5 (`15.35–15.40`) belum selesai, harga tunggu harus dipilih **dari data yang sudah tersedia pukul `15.35`**:

| Prioritas | Kandidat *Retracement* | Harga pada `15.35` | RR Net ke TP1 (`2.504,30`) |
|---:|---|---:|---:|
| **1** | Titik tengah **FVG M5** | *Belum tersedia* (menunggu `15.40`) | — |
| **2** | **`50%` *body* dorongan** (`2.496,20–2.498,20`) | **`2.497,20`** | **`2,4368`** |
| **3** | ***Retest* garis MSS** | `2.497,80` | `1,8249` |

Pilihan pertama yang lolos pada `15.35` adalah **`50%` *body* di `2.497,20`** (`WAIT_RETRACEMENT`). Kedekatan *retest* MSS tidak memindahkannya ke depan urutan prioritas.

## 2. Pembaruan Kandidat Saat FVG M5 Lengkap (`15.40`)
Ketika M5 `15.35–15.40` selesai (*low* **`2.497,90`**, belum menyentuh `2.497,20`), terbentuk FVG M5 antara *high* `15.25` (`2.496,90`) dan *low* `15.35` (`2.497,90`):
- Titik tengah FVG M5 = **`2.497,40`** (RR net ≈ `2,2054`, lolos semua syarat).
- Di jurnal, **baris baru ditambahkan** tanpa menghapus riwayat lama: `15.35 → 2.497,20 (50% body)`, lalu `15.40 → 2.497,40 (FVG M5)`.

## 3. Konfirmasi Kontak Harga (`15.45`) dan Aturan Tidak Mengganti Retrospektif
Pada candle `15.40–15.45`, *low* tepat menyentuh **`2.497,40`** dan harga yang diperiksa adalah **`2.497,45`** (RR net ≈ `2,1523`). Kontak telah terbukti sehingga status berubah menjadi **`ENTRY_READY`** pada harga simulasi `2.497,45`.

Sebaliknya, apabila pada skenario berbeda *low* `15.35–15.40` sudah menyentuh acuan lama **`2.497,20`** (*close* `2.497,25`), kontak tersebut **wajib dinilai pada acuan lama `2.497,20`** dan tidak boleh dihitung ulang seolah kandidat FVG sudah tersedia sejak `15.35`.

## Praktik · ketika pilihan terakhir yang lolos

Tiket SELL baru pukul 21.10. Konfirmasi lengkap dengan dorongan besar, open 2.544,00 dan close 2.540,00. Garis MSS 2.543,00. SL 2.546,00, TP1 terdekat 2.536,00, biaya 0,35. Belum ada M5 kanan yang selesai.

Simulator memberi RR net 1,2989 pada 2.542,00 dan 1,9851 pada 2.543,00. Harga terkini 2.540,00. Tulis alasan melewatkan direct, ketersediaan FVG, harga tengah body beserta hasil ujinya, keputusan pada retest, dan tindakan saat ini.

<details>
<summary>Cocokkan lima langkah SELL</summary>

1. Dorongan besar membawa kita ke pemeriksaan retracement.
2. FVG untuk dorongan ini belum bisa diukur karena candle kanan belum selesai.
3. Setengah body di 2.542,00. RR net kurang dari 1,5 sehingga gugur.
4. Retest 2.543,00 berada di atas close, di bawah SL dan RR net lolos.
5. Tunggu harga kembali ke 2.543,00 selama rencana tetap berlaku. Belum ada kontak.

Sasaran empat dari lima. Jika kamu berhenti ketika body gagal, telusuri satu baris lagi. Jika kamu langsung masuk di 2.540,00, ulangi dengan menandai lokasi harga sekarang dan lokasi pilihan secara terpisah.

</details>

## Uji paham Bab 45

**1.** Data apa yang masih diperlukan ketika candle displacement baru saja selesai untuk mengukur FVG tiga candle di sekitarnya?

- **A.** Harga akhir pekan.
- **B.** Titik tengah range H4.
- **C.** Ekstrem candle kanan setelah selesai.

<details>
<summary>Periksa 1</summary>

**C.** Untuk BUY kita membandingkan low kanan dengan high kiri. Untuk SELL kita membandingkan high kanan dengan low kiri.

</details>

**2.** Di mana 50% body dari open 2.510,00 dan close 2.506,00?

- **A.** 2.508,00.
- **B.** 2.510,00.
- **C.** Perlu high dan low dahulu.

<details>
<summary>Periksa 2</summary>

**A.** Setengah perpindahan turun 4,00 adalah 2,00 dari open.

</details>

**3.** Dua kandidat layak pada saat yang sama. FVG tersedia dan body memberi RR lebih tinggi. Mana yang diuji lebih dahulu?

- **A.** Yang rasionya tertinggi.
- **B.** Tengah FVG M5.
- **C.** Retest.

<details>
<summary>Periksa 3</summary>

**B.** Gunakan urutan kandidat dan ambil yang pertama memenuhi.

</details>

**4.** Candle kanan mencapai acuan lama yang sudah aktif. Apa yang diperiksa dulu?

- **A.** Nasib acuan yang memang tersedia ketika candle dimulai.
- **B.** Pengisian FVG baru secara mundur.
- **C.** Harga penutupan sesi berikut.

<details>
<summary>Periksa 4</summary>

**A.** Simpan urutan keputusan tanpa memakai informasi masa depan.

</details>

**5.** Titik retest SELL berada di bawah close dorongan turun. Bagaimana menilainya sebagai harga kembali?

- **A.** Lolos karena lebih rendah.
- **B.** Lolos jika tepat di target.
- **C.** Gagal arah retracement SELL.

<details>
<summary>Periksa 5</summary>

**C.** Harga kembali SELL dicari lebih tinggi dari close sinyal, dengan risiko dan target yang masih layak.

</details>

Target teori empat dari lima. Catat terpisah dari tiket SELL.

## Kalau garis itu tidak pernah dijemput

Kembali ke pukul 15.40, ketika kita menunggu BUY di 2.497,40. Hapus candle sesudahnya. Seandainya harga bergerak sampai 2.504,30 lebih dulu lalu kembali ke harga yang kita tunggu, apakah tiketnya masih ada? Di Bab 46 kamu yang akan menentukan kapan harus berhenti menunggu.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Uji [retracement dan pendingStep](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js), [checkEntry](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js) serta [limitOnBar](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-audit.js). Pertahankan waktu konfirmasi dan status pemeriksaan terakhir. Untuk simulasi limit mulai dari tiket yang sudah menunggu. Hindari mengartikan hasil historis sebagai harga yang pasti tersedia saat layar dibuka. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
