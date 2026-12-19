# Bab 57 · Dealing Range M15 dan Draw on Liquidity

[Belajar](../ACADEMY_CURRICULUM.md) · Level 8 · Full trading model · Dealing range dan DOL

## 1. Dua Panah Berbeda pada Bias BUY (`17.15` WITA)
Melanjutkan bias **BUY** dari Bab 56 (harga dan *close* M5 terakhir **`2.420,00`**), analis menggambar dua arah pemeriksaan dengan fungsi berbeda:
- **Panah tujuan (DOL):** mengarah ke **atas** menuju kolam likuiditas beli yang masih utuh.
- **Panah lokasi *entry*:** mengarah ke **bawah** menuju zona *discount* (di bawah EQ) tempat kandidat POI BUY dicari.

## 2. Mengunci Batas Mayor M15 Sebelum Menghitung EQ
| Harga | Status Pivot pada `17.15` | Dipakai untuk *Dealing Range*? |
|---:|---|---|
| **`2.430,00`** | *High* **mayor** (diketahui `16.30`) | **Ya (ERL High)** |
| `2.425,00` | *High* minor (diketahui `17.00`) | Tidak |
| `2.413,00` | *Low* minor (diketahui `16.45`) | Tidak |
| **`2.410,00`** | *Low* **mayor** (diketahui `16.00`) | **Ya (ERL Low)** |

Rentang aktif adalah **`2.410,00–2.430,00`** (lebar `20,00`, lengkap sejak `16.30`), dengan garis tengah **EQ `2.420,00`**. Harga sekarang tepat di `50%` (menurun `0,10` ke `2.419,90` akan membawanya ke `49,50%` / *discount*).

## 3. Memilih DOL Aktif dan Memperbaruinya Saat Wick Tercapai
Dari daftar likuiditas pada `17.15`:
- **2.420,50 (BSL M5):** utuh, jarak **`0,50`** di atas harga → **DOL utama saat ini.**
- **2.422,00 (Asia High):** sudah disamai `16.55` → dicoret.
- **2.425,00 (BSL M15)** dan **2.430,00 (ERL High):** tetap tersimpan sebagai target lanjutan di atas.

Pada skenario salinan pukul **`17.20`** ketika *high* M5 menyamai **`2.420,50`** (*close* `2.419,80`, `49%` *discount*), `2.420,50` langsung dicoret dan DOL berpindah ke **`2.425,00`** tanpa menghidupkan kembali Asia High `2.422,00`.

## Praktik · bacalah dari sisi atas

Sesi SELL lain, pukul 10.45 WITA. Batas mayor terbaru 2.500,00 dan 2.524,00. Keduanya diketahui paling lambat 10.30. Close M15 dan harga sekarang 2.518,00. Di bawah harga ada SSL 2.517,00 yang sudah ditembus, SSL M5 2.515,00 yang utuh dan PDL 2.508,00 yang utuh. Di atas ada BSL 2.519,00 yang utuh.

Tulis EQ, persentase posisi harga, bagian untuk mencari POI SELL, tujuan pertama dan alasan mencoret dua level yang paling dekat dengan harga.

<details>
<summary>Periksa lima tanda pada chart</summary>

1. Rentang 24,00 memberi EQ 2.512,00.
2. Harga 18,00 dari dasar. Lokasi 75%.
3. Cari zona SELL di premium, dari EQ ke 2.524,00.
4. DOL dari daftar adalah 2.515,00. PDL masih lebih jauh.
5. Level 2.517,00 sudah diambil. Level 2.519,00 utuh tetapi salah sisi untuk tujuan SELL.

Target empat dari lima. Jika kamu memilih 2.519,00, bedakan tanda pencarian lokasi dari tanda tujuan. Jika salah persentase, mulai penggaris dari low dengan angka nol dan letakkan 100 di high.

</details>

## Uji paham Bab 57

**1.** High mayor diketahui 16.30 dan low mayor 16.00. Kapan pasangan tersedia?

- **A.** 16.00.
- **B.** 16.30.
- **C.** Saat titik pertama terbentuk.

<details>
<summary>Periksa 1</summary>

**B.** Tunggu kedua batas diketahui.

</details>

**2.** Harga tepat di tengah rentang. Apa label lokasinya?

- **A.** Premium.
- **B.** Discount.
- **C.** EQ.

<details>
<summary>Periksa 2</summary>

**C.** Kedua jarak ke batas sama.

</details>

**3.** Wick sudah menyamai high tujuan. Close kembali di bawah. Bagaimana daftar berikut?

- **A.** Keluarkan level yang sudah disamai.
- **B.** Tunggu dua close tambahan.
- **C.** Pindahkan tujuan ke low terdekat tanpa memeriksa arah.

<details>
<summary>Periksa 3</summary>

**A.** Sentuhan cukup untuk pemeriksaan liquidity ini.

</details>

**4.** Mengapa DOL awal dapat berbeda dari TP1 ketika tiket dibentuk?

- **A.** TP1 selalu harus lebih jauh.
- **B.** Daftar level yang masih valid dapat berubah.
- **C.** Biaya menentukan nama swing.

<details>
<summary>Periksa 4</summary>

**B.** Periksa pembentukan dan pengambilan level sampai waktu keputusan baru.

</details>

**5.** Bias BUY dan harga sudah di discount. Apa yang belum dibuktikan oleh dua informasi ini?

- **A.** Lokasi terhadap EQ.
- **B.** Sisi pengamatan.
- **C.** Ketersediaan POI layak dan konfirmasi entry.

<details>
<summary>Periksa 5</summary>

**C.** Kita masih harus memeriksa zona dan respons harga.

</details>

Sasaran teori empat dari lima. Simpan terpisah dari latihan SELL.

## Ambil kembali gambar sebelum wick

Kembali ke **17.15**, ketika 2.420,50 belum tersentuh. Di bawah EQ ada dua kandidat yang berbagi ruang dan satu kotak yang lebih dekat. Di Bab 58 saya ingin kamu memilih satu lokasi sebelum melihat apakah harga akan sampai.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Gunakan [dealingRange dan poolsFor](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) serta [pemilihan DOL](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js). Daftar adalah input terverifikasi pada titik berhenti. Bedakan lokasi harga terkini dari uji range pecah memakai close M15. Pisahkan cabang 17.20 dari rekaman utama.

</details>
