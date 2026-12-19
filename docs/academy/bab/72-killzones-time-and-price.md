# Bab 72 · Killzones serta Time and Price

[Belajar](../ACADEMY_CURRICULUM.md) · Level 10 · Pendalaman dan sistem profesional · Killzones dan Time and Price

## 1. Mengapa Dua Setup Identik Berbeda Hasil?

Dua formasi *sweep → MSB → FVG* pada grafik M5 dapat tampak identik secara visual, tetapi satu berjalan mulus mencapai target sementara yang lain gagal mengenai *stop loss*. Perbedaan utamanya sering kali bukan terletak pada bentuk pola, melainkan pada **waktu kejadian**.

Arus order institusional (*institutional order flow*) mencapai puncak aktivitas ketika meja transaksi besar di London dan New York beroperasi. Di luar jam aktif tersebut, likuiditas menipis sehingga patahan struktur dan sapuan harga lebih rentan menjadi gerak acak tanpa kelanjutan. Prinsip **Time and Price** menyatakan bahwa harga terbaik harus selaras dengan jendela waktu yang aktif.

## 2. Jendela Waktu Killzones dan Konversi WITA

Tabel berikut menyajikan jendela waktu klasik **Killzones** dan sub-jendela satu jam **Silver Bullet** dalam waktu EST beserta perkiraan konversi **WITA (UTC+8)** pada kondisi *standard time* (musim dingin Amerika Utara; saat *Daylight Saving Time* / musim panas EST bergeser lebih awal satu jam):

| Jendela Waktu | Waktu EST | Perkiraan WITA (Standard) | Silver Bullet (1 Jam EST) | Peran Umum pada Pola Harian |
|---|---|---|---|---|
| **London Open Killzone** | `02.00–05.00` | `15.00–18.00` | `03.00–04.00` EST | Sering membentuk *Judas Swing* / manipulasi (*high* atau *low* harian) |
| **New York Open Killzone** | `07.00–10.00` | `20.00–23.00` | `10.00–11.00` EST | Rilis data ekonomi AS, tumpang tindih dengan London; sering menjadi distribusi utama |
| **NY Afternoon / Power Hour** | `13.30–16.30` | `02.30–05.30` | `14.00–15.00` EST | Volume lebih rendah setelah London tutup; kelanjutan atau koreksi akhir sesi |

Tidak ada aturan mutlak di pasar: adakalanya manipulasi terjadi pada sesi New York dan distribusi selesai lebih awal pada sesi London. Gunakan tabel ini sebagai panduan probabilitas dan verifikasi dengan data jurnal pribadi pada instrumen XAU/USD.

## 3. Tiga Manfaat Praktis dan Satu Larangan Mutlak

Penerapan *Time and Price* memberikan tiga keuntungan operasional sekaligus satu batas yang tidak boleh dilanggar:

1. **Penyaring (*filter*) tambahan pada daftar periksa:** sebuah sapuan likuiditas atau *displacement* pada pembukaan sesi London memiliki bobot kualitas jauh lebih tinggi dibandingkan pola serupa pada jam sepi pergantian hari.
2. **Penilaian kualitas (*grading*) setup:** ketika dua zona sama-sama sah (misalnya FVG di jam sepi dan OB di dalam *killzone*), sistem *grading* membantu membedakan setup kualitas A+ dari setup kualitas B.
3. **Jadwal kerja terstruktur untuk menjaga energi:** tidak semua jam memiliki peluang yang sama. Menyiapkan peta sebelum jendela aktif, fokus penuh selama 2–3 jam di dalam *killzone*, lalu menutup grafik setelah jendela berakhir mencegah kelelahan mental (*burnout*) dan *overtrading*.

**Larangan mutlak:** **waktu hanya memvalidasi, tidak pernah memberi sinyal entry mandiri.** Menunjukkan jam `21.00` WITA di dalam *New York Killzone* tidak mewajibkan pembukaan transaksi apabila model harga (bias, zona, sapuan, dan konfirmasi M5) belum terbentuk lengkap.

## 4. Hubungan Killzones dengan Siklus AMD

Apabila digabungkan dengan materi [Bab 71](71-power-of-three-amd.md), jadwal *killzones* membentuk peta waktu harian yang jelas pada XAU/USD:

- **Sesi Asia (`06.00–14.00` WITA):** likuiditas cenderung lebih tenang (*Accumulation*).
- **London Killzone (`15.00–18.00` WITA):** rawan manipulasi atau sapuan rentang Asia (*Manipulation*).
- **New York Killzone (`20.00–23.00` WITA):** volatilitas puncak akibat rilis makro AS dan tumpang tindih likuiditas Eropa–Amerika (*Distribution* atau pembalikan arah).

## Praktik Mandiri · Menilai Empat Kasus Waktu dan Harga

Tentukan apakah masing-masing kasus berikut layak dinaikkan kualitasnya, dipertahankan hati-hati, atau ditolak:

| Kartu | Jam (WITA) | Kondisi Model Harga |
|---|---|---|
| A | `21.15` (NY Killzone) | Bias *bullish*, belum ada kontak POI maupun MSS M5 |
| B | `16.20` (London Killzone) | Bias *bearish*, sapuan BSL Asia, *reclaim* + FVG M5 lengkap |
| C | `05.50` (*Rollover* tipis) | Ada pola FVG M5 kecil di tengah *range* tanpa dukungan HTF |
| D | `20.45` (NY Killzone) | Bias *bullish*, kontak OB M15 di *discount*, MSS M5 *close* kuat |

<details>
<summary>Periksa empat jawaban</summary>

1. **A → Tunggu / Ditolak sementara:** berada di dalam *killzone* tidak menggantikan syarat model harga.
2. **B → Setup kualitas tinggi (valid):** harga dan waktu selaras pada manipulasi sesi London.
3. **C → Ditolak:** jam sepi/*rollover* berisiko *spread* lebar dan gerak palsu tanpa dukungan HTF.
4. **D → Setup kualitas tinggi (valid):** seluruh syarat struktur, lokasi, konfirmasi M5, dan jendela waktu aktif terpenuhi bersamaan.

Sasaran minimal tiga dari empat kartu.

</details>

## Uji paham Bab 72

**1.** Apa fungsi utama *killzones* di dalam daftar periksa analisis?

- **A.** Sebagai sinyal entry otomatis begitu jam dimulai.
- **B.** Sebagai penyaring waktu untuk menilai bobot kualitas setup yang sudah memenuhi syarat harga.
- **C.** Sebagai pengganti *stop loss* pada transaksi aktif.

<details>
<summary>Periksa 1</summary>

**B.** Waktu memvalidasi kualitas likuiditas tanpa menggantikan syarat struktur maupun risiko.

</details>

**2.** Mengapa *backtesting* pola M5 tanpa filter waktu dapat menyesatkan?

- **A.** Karena setup di jam likuiditas tipis dan di jam institusi aktif tercampur seolah memiliki bobot sama.
- **B.** Karena grafik M5 tidak memiliki jam penutupan.
- **C.** Karena harga tidak pernah bergerak di luar sesi New York.

<details>
<summary>Periksa 2</summary>

**A.** Memisahkan data berdasarkan jendela waktu menunjukkan setup mana yang benar-benar didukung likuiditas besar.

</details>

**3.** Mengapa tumpang tindih (*overlap*) London dan New York sering menghasilkan volatilitas tinggi pada XAU/USD?

- **A.** Karena bursa tutup serentak pada jam tersebut.
- **B.** Karena dua pusat likuiditas besar beroperasi bersamaan sehingga arus order dan rilis ekonomi bertemu.
- **C.** Karena *spread* wajib melebar sepanjang hari.

<details>
<summary>Periksa 3</summary>

**B.** Partisipasi institusional memuncak saat sesi Eropa dan Amerika aktif bersama.

</details>

**4.** Apa yang harus dilakukan ketika jendela *killzone* selesai sementara tidak ada satu pun setup valid yang muncul?

- **A.** Tetap memaksa entry di luar jam aktif agar hari tidak terasa kosong.
- **B.** Menutup layar dan mengakhiri sesi hari tersebut (*forced clock-out*).
- **C.** Menggandakan ukuran lot untuk mengejar peluang berikutnya.

<details>
<summary>Periksa 4</summary>

**B.** Disiplin menutup layar melindungi kualitas fokus dan mencegah *overtrading*.

</details>

**5.** Sub-jendela satu jam di dalam setiap *killzone* utama yang dikenal dalam kerangka ICT disebut...

- **A.** *Equilibrium*.
- **B.** *Silver Bullet*.
- **C.** *Order Block*.

<details>
<summary>Periksa 5</summary>

**B.** *Silver Bullet* menyaring satu jam teraktif di dalam jendela London, New York pagi, dan New York sore.

</details>

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Adaptasi XAU/USD (WITA) dari materi ICT Bootcamp Ep 20 (Killzones & Time and Price). Saat menguji data historis di luar *standard time* AS, sesuaikan pergeseran *Daylight Saving Time* (EDT maju satu jam terhadap WITA).

</details>
