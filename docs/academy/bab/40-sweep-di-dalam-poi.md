# Bab 40 · Liquidity Sweep di Dalam POI

[Belajar](../ACADEMY_CURRICULUM.md) · Level 6 · Konfirmasi entry M5 · Sweep di dalam POI

## 1. Membedakan Garis *Swing* Internal dari Tepi Jauh POI
Pada jalur POI BUY **`2.495,00–2.496,00`** yang sudah tersentuh pukul `15.15`, pergerakan kecil `0,20` dari `2.495,60` ke `2.495,40` tetap berada di dalam kotak, tetapi sudah melewati *swing low* minor yang terkonfirmasi.

Tiga candle M5 berurutan membentuk acuan *swing low* minor:

| Jam Buka M5 | *Low* |
|---|---:|
| `15.10` | `2.496,00` |
| **`15.15`** | **`2.495,60`** (*swing low* minor, bukti `15.25`) |
| `15.20` | `2.496,10` |

## 2. Dua Cabang Penutupan pada Uji *Sweep* M5 (`15.30`)
Candle M5 `15.25–15.30` dibuka di `2.496,50`, *high* `2.496,90`, dan *low* **`2.495,40`** (`0,20` di bawah `2.495,60`, tetapi masih `0,40` di atas tepi jauh POI `2.495,00`). Dua skenario *close* membedakan status *sweep*:

| Versi | *Low* | *Close* `15.30` | Status terhadap `2.495,60` | Status *Sweep* BUY |
|---|---:|---:|---|---|
| **A** | `2.495,40` | **`2.496,20`** | Melewati `-0,20`, *close* kembali **`+0,60` di atas** | **Sah** (meski badan candle merah) |
| **B** | `2.495,40` | `2.495,60` | Melewati `-0,20`, *close* **tepat di garis** | **Tidak sah** |

Perhatikan perbedaan aturan batas: untuk **kontak dengan kotak POI**, sentuhan sama persis sudah dihitung; namun untuk **konfirmasi *sweep* terhadap *swing***, *close* wajib berada **ketat di sisi dalam** (`>` garis untuk BUY, `<` garis untuk SELL).

## 3. *Sweep* sebagai Konteks Tambahan, Bukan Pemicu Tunggal
Dalam sistem Amy FX Pro, *liquidity sweep* di dalam POI memberikan konteks penguat, **tetapi belum memicu *entry*** dan **tidak menggugurkan setup bila tidak terjadi**:
- Pada **Versi A** (*sweep* sah), harga masih berada `1,60` di bawah *high* pemicu `2.497,80` sehingga tetap menunggu MSS.
- Pada **Versi B** (tanpa *sweep*), apabila candle berikutnya tetap mampu menembus `2.497,80` dengan *displacement* valid, **konfirmasi M5 tetap dapat lolos**. Namun *sweep* tidak boleh disusun dengan meminjam *low* dari candle pertama dan *close* dari candle kedua.

## 4. Uji Arah SELL dan Batas Tepi Jauh POI
Pada sisi SELL (POI **`2.551,00–2.552,50`**, *swing high* `2.551,80`, *open* `2.551,50`), empat skenario *high/close* menunjukkan pemisahan dua syarat:
- **J** (`2.551,80` / `2.551,30`): hanya menyamai *high* → tidak ada *sweep*, zona aktif.
- **K** (`2.552,10` / `2.551,80`): *close* tepat di garis → tidak ada *sweep*, zona aktif.
- **L** (`2.552,10` / `2.551,70`): ***sweep* sah** dan zona masih aktif (menunggu MSS).
- **M** (`2.552,50` / `2.551,70`): *sweep* terjadi, tetapi *high* mencapai **tepi jauh POI (`2.552,50`)** sehingga zona **wajib dilepas**.

## Uji paham Bab 40

**1.** Pada BUY, low melewati swing low lalu candle yang sama menutup tepat pada garis. Apa yang terbukti?

- **A.** Sweep lengkap.
- **B.** Low lebih rendah tanpa close kembali di atas.
- **C.** Perubahan struktur naik.

<details>
<summary>Periksa 1</summary>

**B.** Tutup tepat di garis belum memenuhi pembandingan kedua.

</details>

**2.** Candle turun dari open ke close. Bisakah ia memperlihatkan sapuan BUY?

- **A.** Bisa jika low melewati swing low dan close kembali di atas swing itu.
- **B.** Hanya jika high sama dengan open.
- **C.** Tidak pernah.

<details>
<summary>Periksa 2</summary>

**A.** Arah body membandingkan close dengan open. Sapuan membandingkan ekstrem dan close dengan garis lama.

</details>

**3.** Apa yang bisa kamu simpulkan tentang jumlah order dari satu wick?

- **A.** Sama dengan panjang wick.
- **B.** Sama dengan jumlah sentuhan.
- **C.** Jumlahnya tidak tersedia dari OHLC.

<details>
<summary>Periksa 3</summary>

**C.** Empat harga itu tidak memuat daftar order.

</details>

**4.** Konfirmasi lain memenuhi syarat. Sapuan tidak ditemukan. Bagaimana memperlakukannya?

- **A.** Catat tanpa sapuan dan lanjutkan pemeriksaan kelayakan.
- **B.** Tambahkan sapuan dari gabungan dua candle.
- **C.** Hapus setiap konfirmasi semacam itu.

<details>
<summary>Periksa 4</summary>

**A.** Informasi tambahan ini dipisahkan dari syarat wajib konfirmasi.

</details>

**5.** High baru melewati swing high dan close kembali di bawah. Tepi jauh POI SELL juga tercapai. Apa yang dilakukan?

- **A.** Perlebar kotak.
- **B.** Lepaskan POI yang sudah terisi penuh.
- **C.** Buka posisi karena wick panjang.

<details>
<summary>Periksa 5</summary>

**B.** Kelayakan POI tetap perlu dijaga walaupun bentuk sapuan terlihat.

</details>

Sasaran teori empat dari lima, dicatat terpisah dari latihan kartu.

## Siapa yang menghasilkan low baru?

Kembalikan **versi A pukul 15.30**. Saya akan menghapus semua garis high. Di Bab 41 kamu yang memilih antara 2.499,80, 2.497,80 dan 2.496,90. Coba ceritakan dari titik mana harga turun sampai membuat low 2.495,40. Pertanyaan itu akan lebih membantu daripada mencari garis paling dekat dengan harga sekarang.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Bandingkan swept dan confirmed pada [confirmation](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js). Mesin menelusuri candle setelah pivot pemicu hingga candle uji, memakai low atau high pembanding yang mendahului pivot. Sapuan pada satu candle memerlukan dua pembandingan ketat. Jangan memberi label sweep pada setiap wick di dalam kotak. Penyaringan zona berlangsung di [Mapping](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js).

Cabang pembanding memakai ATR sebelum break sekitar 2,07883, body 1,70 dan 2,30, rentang 2,50. Sediakan pilihan tanpa sapuan. Pisahkan bentuk pada M dari keluaran aktual sesudah penyaringan. Kembalikan replay ke A sebelum candle pembanding. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

</details>
