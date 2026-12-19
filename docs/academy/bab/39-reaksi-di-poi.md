# Bab 39 · Reaksi di POI dan Waktu Bukti Sentuhan M5

[Belajar](../ACADEMY_CURRICULUM.md) · Level 6 · Konfirmasi entry M5 · Reaksi di POI

## 1. Memisahkan Jam Buka Candle dari Jam Bukti Lengkap
Pada grafik M5 XAU/USD, label waktu di bawah sebuah candle menunjukkan **jam pembukaan**, sedangkan bukti sentuhan baru sah dicatat pada **jam penutupan** (lima menit kemudian). Contoh pada POI BUY **`2.495,00–2.496,00`**:
- **Jam buka candle sentuhan:** `15.10`.
- **Jam bukti selesai (keputusan):** **`15.15`**.

## 2. Titik Awal Pemeriksaan: Waktu Paling Akhir
Agar terhindar dari bias melihat masa depan (*lookahead*), pemeriksaan sentuhan M5 baru boleh dimulai sejak **kedua informasi tersedia bersamaan**:
1. Waktu konfirmasi pasangan *dealing range* (misalnya `14.45`).
2. Waktu terbentuknya POI lengkap (misalnya `15.00`).

Pada contoh ini, titik awal pemeriksaan adalah **`15.00`** (waktu yang lebih akhir). Candle M5 yang dibuka tepat pukul `15.00` ikut diperiksa, sedangkan sumbu sebelum `15.00` tidak dihitung.

| Jam Buka M5 | *High* | *Low* | *Close* | Status terhadap POI `2.495–2.496` |
|---|---:|---:|---:|---|
| `15.00` | `2.502,20` | `2.498,20` | `2.498,80` | Belum menyentuh |
| `15.05` | `2.499,60` | `2.498,40` | `2.499,30` | Belum menyentuh |
| **`15.10`** | `2.499,80` | **`2.496,00`** | `2.496,80` | **Sentuhan ke-1 sah** (bukti lengkap `15.15`) |
| `15.15` | `2.497,20` | `2.495,60` | `2.496,40` | Lanjutan reaksi (masuk `0,40`) |

## 3. Membedakan Penanda Pertama dan Skala Kunjungan
Sentuhan `15.10` disimpan sebagai **awal interaksi M5 pertama**, sedangkan `15.15` dicatat sebagai perkembangan reaksi (bukan mengganti penanda pertama). Dua skala waktu tetap dipisahkan:
- **Skala M15 (Level 5):** menghitung kelompok kunjungan untuk kelayakan zona.
- **Skala M5 (Level 6):** melacak reaksi awal dan pemicu struktur; dua sumbu M5 di dalam satu kunjungan M15 **tidak dihitung** sebagai dua kunjungan M15.

## 4. Uji Irisan Rentang Dua Ujung
Untuk memastikan sebuah candle M5 benar-benar bersinggungan dengan kotak POI, **kedua ujung** wajib diuji sekaligus:
$$	ext{Low}_{	ext{M5}} \le 	ext{Tepi Atas POI} \quad 	ext{dan} \quad 	ext{High}_{	ext{M5}} \ge 	ext{Tepi Bawah POI}$$

Memeriksa `Low <= 2.496,00` saja tidak cukup apabila seluruh rentang candle berada di bawah `2.495,00`. Selain itu, jika batas `dealing range` baru tersedia pukul `15.15` pada salinan peta berbeda, candle `15.10` tidak memenuhi batas waktu sehingga sentuhan pertama yang sah baru berasal dari candle `15.15` (bukti pukul `15.20`).

## Latihan rekam layar tanpa angka terakhir

Simulasi SELL terpisah. POI 2.532,40–2.533,60 tersedia 19.15. Range diketahui 19.30. Riwayat sebelum 19.30 tidak menggugurkan zona. Belum ada konfirmasi. Tutupi kolom close jika kamu terbiasa mencarinya dulu.

| Buka | Low | High | Close |
|---|---:|---:|---:|
| 19.25 | 2.531,20 | 2.532,80 | 2.531,80 |
| 19.30 | 2.531,40 | 2.532,39 | 2.532,10 |

Tulis awal pemeriksaan, alasan tiap baris belum bisa dipakai sebagai bukti sentuhan, dan keputusan pada 19.35.

<details>
<summary>Buka data sampai 19.40</summary>

M5 berikutnya dibuka pukul 19.35. Low 2.531,90. High 2.532,40. Close 2.532,00.

Tambahkan jam yang akan kamu ketuk dan jam bukti tersimpan. Tuliskan apakah respons sejauh ini cukup untuk membuka posisi.

</details>

<details>
<summary>Periksa lima bagian catatan</summary>

1. Mulai pukul 19.30 ketika range menyusul POI.
2. Wick 19.25 memang mencapai harga dalam zona, tetapi pembukaannya terlalu awal.
3. Pada 19.35 belum ada sentuhan yang dapat dipakai. High 19.30 kurang 0,01.
4. Ketuk 19.35 dan catat 19.40. High tepat 2.532,40.
5. Tunggu perubahan struktur yang memenuhi syarat. Close kembali ke bawah zona hanya memberi informasi posisi akhir candle.

Sasaran empat dari lima. Kalau kamu membuka posisi dengan satu wick, ulangi keputusan. Kalau kamu memilih candle lama yang lebih dalam, ubah hanya waktu tersedianya range menjadi 19.15, anggap tak ada kontak lain sebelumnya, lalu kerjakan ulang.

</details>

<details>
<summary>Periksa perubahan jam</summary>

Sekarang pembukaan 19.25 sudah berada setelah awal pemeriksaan. Ketuk 19.25, simpan pada 19.30. Perubahan data waktu membuat wick yang sama dapat dipakai.

</details>

## Uji paham Bab 39

**1.** Range tersedia 10.30, gabungan POI 10.45. M5 mana yang paling awal boleh diuji?

- **A.** 10.30–10.35.
- **B.** 10.40–10.45.
- **C.** 10.45–10.50.

<details>
<summary>Periksa 1</summary>

**C.** Jam buka 10.45 sudah memenuhi kedua batas waktu.

</details>

**2.** Low persis di tepi atas POI BUY yang berlaku, high di atasnya. M5 sudah selesai di luar. Apa kesimpulannya?

- **A.** Ada sentuhan.
- **B.** Wajib menunggu close di tengah.
- **C.** Sudah ada entry.

<details>
<summary>Periksa 2</summary>

**A.** Kedua rentang berbagi satu harga. Itu cukup untuk mencatat kontak.

</details>

**3.** Dua M5 berturut-turut mengenai area. Apa yang kamu simpan untuk menguji urutan sentuhan dan break?

- **A.** Hanya yang paling dalam.
- **B.** M5 pertama yang memenuhi waktu dan harga.
- **C.** M5 dengan body terkecil.

<details>
<summary>Periksa 3</summary>

**B.** Kita perlu mengetahui sejak kapan kontak sudah terbukti.

</details>

**4.** Mengapa high juga perlu dibaca ketika menguji pertemuan dua rentang?

- **A.** Agar setiap high menjadi target.
- **B.** Agar kita tahu warna candle.
- **C.** Untuk memastikan ujung atas candle mencapai setidaknya batas bawah area.

<details>
<summary>Periksa 4</summary>

**C.** Low saja tidak menempatkan bagian lain candle terhadap kotak.

</details>

**5.** Candle berlabel 08.35 baru selesai pada 08.40. Kapan bukti dari M5 lengkap boleh dipakai?

- **A.** 08.35.
- **B.** 08.40 setelah datanya tersedia.
- **C.** Selalu 08.45.

<details>
<summary>Periksa 5</summary>

**B.** Label menunjukkan awal interval. Kita menunggu interval selesai dan data diterima.

</details>

Target teori empat dari lima. Pisahkan dari nilai rekaman SELL.

## Tinggalkan satu garis lagi

Kembali ke jalur pertama yang mulai berlaku 15.00. Tandai low **2.495,60** dari candle 15.15. Belum perlu menamainya swing saat baru candle itu yang terlihat. Di Bab 40 kita buka candle di kanannya, lalu lihat apa yang terjadi ketika harga sempat turun ke 2.495,40. Apakah satu low yang lebih rendah sudah cukup untuk menyebutnya sapuan?

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Cocokkan since dan tapTime di [liquidity-map](../../../app/src/main/assets/apps/mapping/js/ict-workspace/liquidity-map.js) serta firstTap di [confirmation](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-execution.js). Uji dengan input range dan zona yang sudah disaring. Jam ketersediaan merupakan masukan simulasi. Simpan waktu buka dan waktu keputusan secara terpisah.

Kunci skala dan empat candle saat mengganti satu jam. Sediakan opsi belum ada, penanda yang berbeda bentuk dan daftar waktu. Gunakan [aturan Academy](../ACADEMY_TRADING_RULES.md) untuk memisahkan kelayakan M15 dari kontak M5.

</details>
