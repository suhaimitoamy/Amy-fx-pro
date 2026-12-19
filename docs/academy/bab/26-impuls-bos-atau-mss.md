# Bab 26 · Impuls BOS atau MSS sebagai Dasar Pengukuran

[Belajar](../ACADEMY_CURRICULUM.md) · Level 4 · Dealing range dan OTE · Impuls BOS atau MSS

## 1. Memilih Gerakan (*Impuls*) yang Valid untuk Diukur
Sebelum memasang alat ukur *Fibonacci* atau menentukan kedalaman *pullback*, analis harus memastikan bahwa dorongan harga (**impuls**) yang diukur telah menghasilkan **peristiwa penembusan struktur yang sah (BOS atau MSS)** berbasis penutupan badan candle (*body close*).

Pada simulasi M15 XAU/USD pukul `09.00` WITA (batas mayor `2.410,00–2.430,00`, EQ `2.420,00`):
- **High minor terbaru:** `2.426,00` (candle `08.15`, diketahui sejak `08.45`).
- **Low minor lawan terbaru:** `2.413,00` (candle `08.30`, diketahui sejak `09.00`).
- **High mayor tepi rentang:** `2.430,00` (candle `07.45`).

Apabila harga naik dari `2.413,00` menuju `2.429,00`, kenaikan sebesar `16,00` tersebut dapat menembus *high minor* (`2.426,00`) tanpa menyentuh *high mayor* (`2.430,00`). Oleh sebab itu, level struktur yang diuji harus ditetapkan terlebih dahulu sebelum menarik pengukuran.

## 2. Perbandingan *Close Break* vs *Wick Break* pada M15
Perhatikan dua cabang candle M15 **`09.15`** (dibuka di `2.424,00`, *low* `2.421,00`, *high* **`2.427,00`**) terhadap puncak minor **`2.426,00`**:

| Parameter | Gambar A (*Break* Sah) | Gambar B (*Wick Break*) |
|---|---:|---:|
| Close sebelumnya | `2.424,00` | `2.424,00` |
| High terbaru | `2.427,00` (`+1,00`) | `2.427,00` (`+1,00`) |
| **Close terbaru** | **`2.426,50` (`+0,50` di atas)** | **`2.425,80` (`-0,20` di bawah)** |
| Status struktur (`09.30`) | **MSS Naik sah** | **Belum ada *break*** |

Alasan peristiwa pada Gambar A berlabel **MSS naik** (bukan BOS naik) adalah karena riwayat minor sebelumnya hingga `08.45` mencatat struktur **turun** (`2.430 → 2.426` LH, `2.414 → 2.410` LL). Meskipun pada `09.00` sudah terbentuk *HL* (`2.413,00`), arah struktur belum berubah sampai *close* `09.15` menembus `2.426,00` ke atas pada `09.30`.

## 3. Memisahkan Tiga Harga Penting pada Peristiwa *Break*
Setiap impuls *break* yang valid mencatat tiga harga berbeda dengan fungsi masing-masing:

| Elemen | Harga pada Gambar A (`09.30`) | Fungsi |
|---|---:|---|
| **Garis *break*** | `2.426,00` | Puncak yang dilampaui *close* (menjawab *level mana yang ditembus*) |
| **Asal gerakan (*origin*)** | **`2.413,00`** | *Low* minor lawan yang aktif saat *break* terjadi (bukan *low* mayor lama `2.410,00`) |
| **Ujung impuls sementara** | `2.427,00` | *High* tertinggi yang sudah diketahui sejak candle penembus (`panjang 14,00`) |

Pada candle berikutnya (`09.30–09.45`), apabila *high* mencapai **`2.429,00`** dan *close* `2.428,00`:
- Tidak terjadi *break* baru (peristiwa `2.426,00` tetap satu).
- **Ujung impuls diperpanjang** dari `2.427,00` menjadi **`2.429,00`**, sehingga panjang dorongan menjadi **`16,00`** (`2.413,00 → 2.429,00`).
- Pada Gambar B, walaupun *high* juga mencapai `2.429,00`, *close* `2.425,90` masih `0,10` di bawah `2.426,00`, sehingga tetap **belum menghasilkan *break* naik**.

## 4. Pengukuran Impuls pada Arah Turun (BOS vs MSS)
Prinsip yang sama berlaku pada dorongan turun. Pada struktur dengan *low* aktif `2.480,00`, *high* minor lawan `2.489,00`, *close* sebelumnya `2.481,40`, dan candle penembus mencapai *low* `2.478,50` (*close* `2.479,20`):
- Jika arah sebelumnya **turun** → peristiwa adalah **BOS turun**.
- Jika arah sebelumnya **naik** → peristiwa adalah **MSS turun**.
- Pada kedua kasus, pengukuran awal impuls membentang dari asal `2.489,00` menuju ujung `2.478,50` (panjang `10,50`).

## Praktik mandiri · Mana rekaman yang bisa diteruskan?

Arah M15 turun. High minor lawan terakhir 2.452,00. Low aktif 2.444,00. Close sebelumnya 2.445,00. Tidak ada peristiwa turun terdahulu yang akan dipakai dan tidak ada pivot pengganti. Berikut dua candle penguji pada salinan terpisah.

| M15 mulai 11.00 | K | L |
|---|---:|---:|
| Open | 2.445,00 | 2.445,00 |
| High | 2.446,00 | 2.446,00 |
| Low | 2.442,50 | 2.442,50 |
| Close | 2.444,00 | 2.443,70 |

Save? (WAIT - let me make sure to copy the exact original line without typos!)
