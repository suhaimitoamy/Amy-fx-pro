# Bab 29 · Perubahan dan Invalidasi Range serta Impuls

[Belajar](../ACADEMY_CURRICULUM.md) · Level 4 · Dealing range dan OTE · Perubahan dan invalidasi

## 1. Memisahkan Dua Sakelar Status: Rentang vs Impuls
Pada grafik XAU/USD, satu angka harga yang sama dapat memegang dua peran berbeda sekaligus. Pada akhir Cabang II (`10.30` WITA), angka **`2.420,00`** adalah:
- **EQ (titik tengah)** dari *dealing range* mayor **`2.410,00–2.430,00`**.
- **Titik asal (*origin*)** dari impuls naik **`2.420,00–2.429,60`** (pita OTE **`2.422,05–2.423,67`**).

Oleh karena itu, status keutuhan *dealing range* dan status keberlakuan impuls OTE harus diuji dengan **dua aturan terpisah**, bukan dimatikan secara bersamaan.

## 2. Uji Penutupan di Sekitar Asal Impuls (`2.420,00`)
Candle M15 `10.30` dibuka di `2.429,20`, *high* **`2.429,80`**, dan *low* **`2.419,70`**. Tiga skenario *close* pada pukul `10.45` menghasilkan keputusan berbeda:

| Rekaman | Close `10.45` | Status Rentang `2.410–2.430` | Status Impuls Naik (Asal `2.420,00`) | Pita OTE |
|---|---:|---|---|---|
| **A** | `2.420,10` | **Utuh** | **Masih berlaku** (`+0,10` di atas asal) | Diperbarui ke `2.422,10–2.423,74` (karena *high* `2.429,80`) |
| **B** | `2.420,00` | **Utuh** | **Batal** (*close* tepat menyentuh asal) | Dihapus |
| **C** | `2.419,90` | **Utuh** | **Batal** (*close* `0,10` di bawah asal) | Dihapus |

Pada ketiga rekaman, sumbu *low* `2.419,70` berada di bawah asal, namun pengujian pembatalan impuls tetap menggunakan **penutupan (*close*) M15**. Perhatikan pula perbedaan syarat pada Rekaman B:
- Untuk **pembatalan pengukuran OTE naik**, *close* yang **sama dengan asal** (`close ≤ asal`) sudah cukup.
- Untuk **BOS/MSS turun pada struktur**, *close* harus **lebih rendah** daripada *low* aktif (`close < low`).

## 3. Uji Penutupan di Sekitar Tepi Rentang (`2.430,00`)
Pada dua skenario alternatif pukul `10.45` dengan *high* **`2.430,80`** dan *low* `2.426,00`:

| Rekaman | Close `10.45` | Status ERL High `2.430,00` | Status Rentang `2.410–2.430` | Status Impuls Naik |
|---|---:|---|---|---|
| **D** | `2.430,00` | Terambil | **Utuh** (tepat di batas, belum keluar) | Berlaku (`2.422,31–2.424,13`) |
| **E** | `2.430,40` | Terambil | **Patah** (*close* `+0,40` di luar batas) | Angka pita masih bisa dihitung, tetapi kotak sedang patah |

Prinsip ini selaras dengan konsep *Range Reset* pada *Advanced Dealing Ranges* (Ep 19):
- **Ekspansi dengan *displacement* (Rekaman E):** rentang lama berhenti menjadi acuan utama; tunggu *pullback* pertama untuk membentuk rentang baru.
- **Sapuan tanpa *displacement* / SFP:** rentang lama tetap aktif dan arah target berbalik ke likuiditas internal di dalam rentang.

## 4. Perbedaan Riwayat Penuh vs *Close* Terakhir
Perilaku pemulihan kedua sakelar berbeda apabila pada pembaruan berikutnya (`11.00`) harga kembali bergerak ke dalam rentang:

| Pengujian | Data yang Diperiksa | Akibat pada Pukul `11.00` |
|---|---|---|
| **Keutuhan *Dealing Range*** | Hanya *close* M15 **terakhir** terhadap pasangan mayor | Jika dari Rekaman E *close* kembali ke `2.428,00`, tanda patah tidak lagi aktif (tetapi ERL High tetap berstatus terambil) |
| **Validitas Impuls OTE** | **Seluruh *close*** sejak candle penembus | Jika dari Rekaman B *close* kembali ke `2.425,00` tanpa *break* baru, **pita lama tetap batal** dan tidak mundur ke asal lebih lama (`2.413,00`) |

## 5. Uji Selisih Satu *Point* pada Arah Turun
Untuk dorongan turun (asal **`2.534,50`**, ujung **`2.519,50`**), syarat mempertahankan impuls adalah seluruh *close* tetap ketat di bawah asal (`close < asal`):
- `2.534,49` → **Masih berlaku**.
- `2.534,50` → **Batal**.
- `2.534,51` → **Batal**.

## Ujian Level 4 · Dua alat pada satu gambar

Saya hapus semua garis. Kita beralih ke potongan M15 baru. Harga dalam USD per troy ounce dan semua jam adalah jam mulai dalam WITA. Data dimulai di 12.00 dengan arah netral. Kerjakan satu jeda setiap kali. Simpan ketiga jawaban sebelum membuka pembahasan.

### Jeda 1 · 14.00

| Mulai | High | Low | Close |
|---|---:|---:|---:|
| 12.00 | 2.484 | 2.479 | 2.481 |
| 12.15 | 2.482 | 2.475 | 2.480 |
| 12.30 | 2.486 | 2.478 | 2.482 |
| 12.45 | 2.483 | 2.470 | 2.479 |
| 13.00 | 2.490 | 2.477 | 2.481 |
| 13.15 | 2.485 | 2.474 | 2.480 |
| 13.30 | 2.487 | 2.478 | 2.483 |
| 13.45 | 2.484 | 2.476 | 2.478 |

Buat daftar high dan low minor. Lingkari titik mayor pada masing-masing daftar. Tulis kapan setiap batas diketahui, kapan pasangan tersedia dan berapa EQ. Beri nama lokasi close terakhir. Simpan juga arah yang sudah tercatat ketika pasangan HL dan HH pertama tersedia.

<details>
<summary>Buka jeda 2 · 14.45</summary>

| Mulai | High | Low | Close |
|---|---:|---:|---:|
| 14.00 | 2.481 | 2.475 | 2.476 |
| 14.15 | 2.479 | 2.473 | 2.473,50 |
| 14.30 | 2.477 | 2.471 | 2.472 |

Tentukan garis minor yang ditembus, candle peristiwa dan waktu konfirmasinya. Pilih peristiwa untuk pengukuran turun. Pasang Fibonacci, hitung kedua batas OTE dan sebutkan apakah pita ada di sisi premium atau discount.

Terakhir, jelaskan kepada saya kenapa kamu tidak mengukur dari 2.490 ke 2.470. Periksa juga apakah salah satu batas mayor sudah ditembus dengan close.

</details>

<details>
<summary>Buka jeda 3 · 15.00</summary>

M15 terakhir berlabel 14.45 memiliki high **2.487,40**, low **2.471,50** dan close **2.487,00**. Pasangan mayor masih sama.

Perbarui kedua alat. Sebutkan apakah rentang masih utuh, apakah pengukuran turun masih berlaku dan apakah close terbaru sudah menembus high minor 2.487,00 ke atas.

</details>

<details>
<summary>Buka pembahasan peta setelah menyimpan semua jawaban</summary>

### Periksa kotak dulu

Low minor berurutan 2.475, 2.470 dan 2.474. Low tengah 12.45 menjadi mayor saat low kanan 13.15 dikonfirmasi oleh candle 13.30 yang selesai **13.45**.

High minor berurutan 2.486, 2.490 dan 2.487. High tengah 13.00 menjadi mayor saat high kanan 13.30 dikonfirmasi pada **14.00**.

Kotak 2.470–2.490 baru lengkap 14.00. EQ **2.480**. Close 2.478 berada di discount, 40% dari bawah.

Pada 13.45, high 2.490 lebih tinggi daripada 2.486 dan low 2.474 lebih tinggi daripada 2.470. Arah awal naik. High 2.487 yang diketahui kemudian membentuk LH, tetapi belum ada penembusan turun saat jeda pertama.

### Periksa garis break dan penggaris

Low terbaru yang terkonfirmasi masih **2.474**. Low pada 13.45, 14.00 dan 14.15 terus turun sehingga tidak ada dasar minor pengganti sebelum penembusan. Close 2.476 diikuti 2.473,50. Peristiwa di candle 14.15 diketahui pada **14.30**, berupa MSS turun.

High lawan yang terkait dengan break ada di **2.487**. Ujung pertama 2.473, kemudian turun ke **2.471** pada 14.45. Panjang impuls 16,00.

Tambahkan 9,888 dan 12,576 pada 2.471. Hasil akhirnya **2.480,89–2.483,58**. Pita seluruhnya di atas EQ, di premium.

Penggaris memakai high minor lawan saat break dan low terendah sejak break. Kotak menggunakan dua mayor. Belum ada close di luar rentang. Bahkan low 2.471 masih 1,00 di atas batas bawah.

### Periksa penutupan terakhir

Pada 15.00, close 2.487,00 masih berada di dalam 2.470–2.490. Kotak tetap utuh.

Untuk impuls turun, close itu tepat mencapai high asal. Pengukuran batal. Untuk menyatakan break struktur naik terhadap 2.487,00, kita perlu close lebih tinggi. High 2.487,40 hanya menunjukkan ujungnya pernah lewat.

Tiga hasil dalam satu candle bisa kita tulis berurutan. Rentang tetap utuh, pengukuran turun batal dan belum ada close di atas garis minor tersebut.

</details>

<details>
<summary>Beri nilai pada sepuluh bukti</summary>

| Bagian yang bisa kamu tunjukkan | Poin |
|---|---:|
| Dua daftar minor yang benar | 1 |
| Kedua batas mayor dan jam konfirmasi masing-masing | 1 |
| Waktu penggunaan kotak, EQ dan lokasi close | 1 |
| Arah awal dan low aktif sebelum penembusan | 1 |
| MSS turun dan waktu buktinya | 1 |
| High asal dan perubahan ujung pertama ke ujung terbaru | 1 |
| Orientasi, panjang, dua harga pita dan sisi premium | 1 |
| Alasan kotak dan penggaris memakai dua pasangan berbeda | 1 |
| Rentang tetap utuh pada 15.00 | 1 |
| Close sama dengan asal membatalkan impuls tanpa break naik | 1 |

Target peta delapan dari sepuluh. Bila kamu sudah memakai high mayor sebelum 14.00, ulangi jeda pertama. Jika garis break menjadi asal penggaris, ulangi jeda kedua. Bila kedua alat kamu hapus bersamaan, ulangi jeda ketiga dengan dua penanda terpisah.

</details>

## Uji paham Bab 29

**1.** Sumbu M15 turun melewati low asal impuls naik tetapi semua close sejak break tetap di atas asal. Bagaimana status pengukuran dari sisi aturan asal?

- **A.** Batal sejak ujung sumbu lewat.
- **B.** Masih berlaku.
- **C.** Otomatis berubah menjadi pengukuran turun.

<details>
<summary>Periksa 1</summary>

**B.** Kita memeriksa close sepanjang impuls.

</details>

**2.** Close tepat di batas atas rentang. Apakah close itu berada di luar?

- **A.** Ya, karena menyamai high.
- **B.** Ya, kalau wick sudah lebih tinggi.
- **C.** Belum, close tepat di batas.

<details>
<summary>Periksa 2</summary>

**C.** Untuk status rentang patah, close harus melewati batas.

</details>

**3.** Close sudah mencapai asal pengukuran turun. Harga kemudian turun lagi tanpa break turun baru. Apa hasilnya untuk pengukuran lama?

- **A.** Tetap batal.
- **B.** Aktif kembali begitu ada candle turun.
- **C.** Berubah menjadi EQ.

<details>
<summary>Periksa 3</summary>

**A.** Riwayat sejak peristiwa masih memuat close yang mencapai asal.

</details>

**4.** Pita masih dapat dihitung, tetapi rentang sedang ditandai patah. Apa yang dilakukan ketika menilai area dengan rentang itu?

- **A.** Tetap pilih area karena pita ada.
- **B.** Hentikan pemilihan dengan rentang tersebut dan periksa ulang konteks.
- **C.** Ganti batas dengan harga terakhir.

<details>
<summary>Periksa 4</summary>

**B.** Pita saja tidak memenuhi syarat rentang.

</details>

**5.** Pada pembaruan berikutnya close kembali ke dalam rentang dengan pasangan mayor yang sama. Apa yang tetap perlu dipertahankan?

- **A.** Semua target lama kembali tersedia.
- **B.** Semua rencana lama otomatis aktif.
- **C.** Riwayat harga, termasuk tingkat yang sudah dicapai.

<details>
<summary>Periksa 5</summary>

**C.** Menilai ulang close terakhir tidak menghapus kejadian terdahulu.

</details>

Empat benar memenuhi sasaran teori. Nilai peta tetap terpisah. Coba jelaskan satu kesalahan yang kamu perbaiki dengan menyebut angka, jenis harga dan jam yang membuat jawabanmu berubah.

## Kita masih perlu memilih area

Kembali ke **14.45**, sebelum candle ujian terakhir. Kembalikan pula status pengukuran pada waktu itu. Kita punya pita turun 2.480,89–2.483,58 di sisi premium. Saya letakkan dua kartu area M15 di samping gambar untuk percobaan baru. Kita meminjam skala harga dan pita tadi. Riwayat pembentukan tiap kartu akan kita periksa pada rekaman terpisah.

- Area A membentang dari 2.481,20 sampai 2.482,40.
- Area B membentang dari 2.485,00 sampai 2.486,00.

Keduanya di premium. Salah satunya bertemu pita. Apakah itu sudah cukup untuk menyebutnya area yang layak diperhatikan?

Di Bab 30 saya akan membuka tiga candle di sekitar masing-masing kartu. Kita periksa apakah ada celah harga yang disebut *Fair Value Gap*. Itu salah satu bentuk yang akan kita pelajari sebelum menilai area perhatian atau *Point of Interest*.

---

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Gunakan data salinan II Bab 28. Lima percobaan 10.45 independen dengan open 2.429,20. Jangan menyambung cabang saat memulihkan kondisi. Periksa [dealingRange, activeOte dan chooseZone](../../../app/src/main/assets/apps/mapping/js/ict-workspace/map-structure.js) dan [aturan Academy](../ACADEMY_TRADING_RULES.md). Pisahkan status rentang pada close terbaru, riwayat sentuhan dan validitas pengukuran sejak break.

Pada ujian, open pertama 2.482 dan sisanya mengikuti close sebelumnya. Hitung dengan M15 tertutup, tanpa memasukkan high 14.45 ke keputusan 14.45. Ketika kembali ke 14.45 untuk pengantar Bab 30, dua area adalah kartu calon dari latihan lanjutan, tanpa klaim bahwa jenis dan riwayatnya sudah dibuktikan oleh tabel ringkas.

Pada Draw the Zone dan Fibonacci interaktif, nilai dua pasangan secara independen. Jangan memberi nilai transaksi. Buka pengulangan sesuai kesalahan di Bab 24–25 untuk kotak, Bab 26–28 untuk pengukuran dan Bab 29 untuk invalidasi.

</details>
