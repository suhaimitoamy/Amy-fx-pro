# Bab 44 · ICT Killzones, Time and Price
<!-- killzones@3 -->
<!-- materi-saja -->
> Membaca jendela observasi ICT berdasarkan waktu New York serta membedakannya dari jam buka market.

Killzone adalah jendela waktu observasi dalam kerangka ICT. Bukan waktu ketika harga pasti naik, turun, atau seluruh broker sedang membuka perdagangan. Jam membantu kita mengatur kapan mengamati harga. Struktur dan konteks tetap menentukan bagaimana harga dibaca.

## 44.1 Memahami EST dan EDT

Jadwal ICT menggunakan jam dinding New York (America/New_York). WITA tetap UTC+8. Ketika New York berada di EST (UTC−5), tambah 13 jam; ketika EDT (UTC−4), tambah 12 jam. Jangan menggunakan offset sama sepanjang tahun.

Amerika Serikat menerapkan DST dari Minggu kedua Maret hingga Minggu pertama November. Transisi pada pukul 02.00 waktu setempat: jam maju pada awal DST, mundur pada akhirnya. Pada 2027, tanggalnya 14 Maret dan 7 November. Bila hasil penambahan melewati tengah malam, gunakan tanggal WITA berikutnya.

!illustration l6-kill-schedule

| Jendela | Jam New York | WITA EST | WITA EDT |
|---|---|---|---|
| Asia Range | 20.00–00.00 | 09.00–13.00 (esok) | 08.00–12.00 (esok) |
| London Killzone | 02.00–05.00 | 15.00–18.00 | 14.00–17.00 |
| NY Killzone | 07.00–10.00 | 20.00–23.00 | 19.00–22.00 |
| London Close | 10.00–12.00 | 23.00–01.00 | 22.00–00.00 |

Ini konvensi jendela yang digunakan Academy. Variasi model lain dapat memakai batas waktu berbeda. Batas akhir jendela tidak termasuk. Contoh: M15 yang dibuka 17.45 saat EST masih berada di London Killzone, candle 18.00 sudah berada di luar.

## 44.2 Jam buka sesi bukan Killzone

!illustration l6-kill-london

Pada 30 Desember 2026, New York EST, London Killzone mulai 15.00 WITA dan berakhir 18.00. Acuan jam pembukaan London, yaitu pukul 08.00 GMT, berlangsung pukul 16.00 WITA. Jadi pada contoh ini awal Killzone satu jam lebih awal dari jam acuan pembukaan London.

Tokyo pukul 09.00 JST (UTC+9) setara 08.00 WITA sepanjang tahun. London pukul 08.00 setara 16.00 WITA pada GMT dan 15.00 pada BST. New York pukul 08.00 setara 21.00 WITA pada EST dan 20.00 pada EDT. Ini acuan pusat perdagangan, bukan jadwal pasti produk XAU/USD milik broker. Inggris dan Amerika Serikat tidak selalu beralih DST pada tanggal yang sama; untuk London gunakan zona Europe/London.

## 44.3 Time and Price

Catat jendela waktu, range yang tersedia ketika jendela dimulai, dan Liquidity Pool di luar high/low yang relevan. Setelah itu baca sweep, close-break, displacement atau reaksi POI sesuai model. Jangan menandai akhir range sesi ketika sesi itu belum selesai.

Pada hari libur, akhir pekan, atau rollover, periksa jam simbol broker. Jendela ICT yang aktif di jam tidak berarti market benar-benar buka. Pilih waktu latihan yang sesuai rutinitasmu; tidak semua Killzone harus ditransaksikan.

Rujukan konsep: The Inner Circle Trader, The ICT New York Killzone dan The ICT London Close Killzone (2017). Ketentuan DST: NIST, Daylight Saving Time Rules.
