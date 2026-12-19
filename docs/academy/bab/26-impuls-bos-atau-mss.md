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

Simpan jawaban pada 11.15. Pilih rekaman yang menghasilkan break, beri nama, lalu tandai garis yang ditembus, asal dan ujung. Jangan gabungkan ketiga harga itu menjadi satu.

<details>
<summary>Majukan rekaman yang kamu pilih sampai 11.30</summary>

Candle berikutnya punya high 2.445,50, low 2.440,20 dan close 2.441,10. Belum ada penembusan lain yang mengubah acuan.

Perbarui ujung gerakan dan ukur panjang barunya. Tentukan apakah jam peristiwa pertama juga berubah.

</details>

<details>
<summary>Cocokkan lima bukti</summary>

1. K berhenti tepat pada 2.444,00. Hanya L ditutup di bawahnya, sejauh 0,30.
2. Arah sebelumnya turun. L menghasilkan BOS turun pada candle 11.00, diketahui 11.15.
3. Batas yang ditembus 2.444,00. Asal gerakan 2.452,00.
4. Ujung pertama 2.442,50, panjang 9,50.
5. Pada 11.30 ujung menjadi 2.440,20. Panjang baru 11,80. Waktu bukti BOS tetap 11.15.

Jika kamu mendapat 3,80, cek titik awal. Angka itu mengukur seberapa jauh low terbaru di bawah batas yang ditembus. Untuk mengukur seluruh dorongan dalam contoh ini, pindahkan titik awal ke high 2.452,00.

</details>

## Uji paham

**1.** Kedua kenaikan mencapai high yang sama. Bukti mana yang menentukan apakah high aktif sudah ditembus secara struktural?

- **A.** Jumlah candle naik.
- **B.** Perpindahan close terhadap garis yang masih aktif.
- **C.** Ketebalan garis pada layar.

<details>
<summary>Periksa 1</summary>

**B.** Kita memeriksa close sebelum dan saat pengujian, setelah memastikan acuannya sah.

</details>

**2.** Pada gambar A pukul 09.30, mana ujung yang sudah bisa dipakai?

- **A.** 2.429,00.
- **B.** 2.430,00.
- **C.** 2.427,00.

<details>
<summary>Periksa 2</summary>

**C.** High 2.429,00 baru hadir pada candle sesudahnya. Angka 2.430,00 berasal dari batas mayor lama.

</details>

**3.** Penembusan naik melawan arah turun yang sudah tercatat. Apa label riwayat struktur?

- **A.** MSS naik.
- **B.** BOS turun.
- **C.** MSS turun.

<details>
<summary>Periksa 3</summary>

**A.** Arah peristiwa baru naik dan berbeda dari arah sebelumnya.

</details>

**4.** Ujung impuls naik bertambah sesudah break tanpa ada peristiwa baru. Dari mana awal pengukuran yang sedang kita ikuti?

- **A.** Selalu dari garis EQ.
- **B.** Dari asal gerakan yang terkait dengan break tadi.
- **C.** Dari close terakhir.

<details>
<summary>Periksa 4</summary>

**B.** Ujung bisa berkembang sementara titik asal peristiwa tetap.

</details>

**5.** Apa yang bisa kita simpulkan dari MSS naik M15 pada contoh A saja?

- **A.** Harga pasti mencapai batas atas.
- **B.** Konfirmasi eksekusi M5 sudah lengkap.
- **C.** Ada peristiwa struktur M15 dengan asal dan ujung yang dapat diperiksa.

<details>
<summary>Periksa 5</summary>

**C.** Kita belum memeriksa rangkaian bukti untuk keputusan transaksi.

</details>

Pisahkan teori dan praktik. Targetkan empat benar dari lima pada setiap bagian. Kalau harga awal dan garis break masih tertukar, gambarkan dahulu tiga tanda pada A pukul 09.30 tanpa mengambil alat ukur.

## Seandainya harga kembali ke 2.421,00

Simpan gambar A pukul 09.45. Asalnya 2.413,00 dan ujungnya 2.429,00. Dari ujung itu harga kita geser mundur 8,00 sampai 2.421,00.

Berapa bagian dari impuls yang sudah dikembalikan? Kalau jawabannya separuh, mengapa garis tengah kotak besar kita masih di 2.420,00?

Di Bab 27 kita akan memegang dua penggaris dan mengukur kedalaman dari ujung gerakan dengan Fibonacci.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Gunakan delapan M15 dari Bab 24, lalu tambah tiga candle pada bab ini. Open mengikuti close sebelumnya. Pada cabang B ubah close 09.15 dan open 09.30 ke 2.425,80 serta close 09.30 ke 2.425,90. Jangan memasukkan 2.429 ke pengukuran saat 09.30.

Periksa [structure dan activeOte](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) dengan data tertutup. Tampilkan penanda harga yang ditembus, asal dan ekstrem sejak break secara terpisah. Saat pengguna memilih batas mayor, buka dua daftar minor terakhir. Saat pengguna memilih high masa depan, pulihkan jeda sebelumnya. Lihat [aturan Academy](../ACADEMY_TRADING_RULES.md).

Contoh turun memberi status awal secara eksplisit. Jangan membuat sinyal M5 atau menganggap peristiwa baru selalu memiliki asal yang cukup untuk pengukuran. Penilaian bab ini hanya mencakup kasus dengan informasi asal yang disebutkan.

</details>
