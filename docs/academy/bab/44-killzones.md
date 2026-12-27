# Bab 44 · ICT Killzones, Time and Price
<!-- killzones@1 -->
> Konversi jadwal ICT mengikuti jam New York yang berlaku pada tanggal itu, dan pisahkan jendela observasi dari jam buka broker.

## Jam sekolah berbeda dengan jam latihan

Bayangkan tempat olahraga buka sepanjang hari, tetapi kamu memilih waktu latihan dari pukul 16.00 hingga 17.00. Jam buka tempat itu bukan jam latihanmu. Begitu pula market: jam perdagangan suatu produk dan **Killzone**, jendela observasi yang didefinisikan dalam model ICT, berbeda.

Dalam konvensi waktu Academy, Killzone menggunakan waktu dinding New York (America/New_York). Waktu di Indonesia WITA tetap UTC+8. New York:

- **EST = UTC−5**, sehingga WITA di depan 13 jam.
- **EDT = UTC−4**, sehingga WITA di depan 12 jam.

Perubahan DST Amerika mengikuti hari Minggu kedua Maret (mulai DST) dan Minggu pertama November (kembali standard time), bukan tanggal yang selalu sama setiap tahun. Jika kamu mengatur alarm, gunakan zona waktu New York dengan konversi otomatis agar tidak perlu mengubah jam manual ketika musim berganti.

!sim timezone

## Jendela observasi ICT

Berikut konvensi Killzones yang digunakan di Amy FX Pro pro.521. Batas akhir dikeluarkan (02.00 sampai sebelum 05.00, misalnya).

| Jendela | Jam New York | Saat EST, WITA | Saat EDT, WITA |
|---|---|---|---|
| Asia Killzone/range | 20.00–00.00 | 09.00–13.00 esok hari | 08.00–12.00 esok hari |
| London Killzone | 02.00–05.00 | 15.00–18.00 | 14.00–17.00 |
| New York Killzone | 07.00–10.00 | 20.00–23.00 | 19.00–22.00 |
| London Close | 10.00–12.00 | 23.00–01.00 esok hari | 22.00–00.00 esok hari |

Asia Killzone pada 20.00 New York hari Senin berarti Selasa pagi WITA. Perhatikan pergantian tanggal. Jika hari perdagangan produk tutup atau ada jeda, jangan menyamakan jam Killzone dengan produk benar-benar bisa ditransaksikan.

Misalnya tanggal 15 Januari, EST, 03.00 New York = 16.00 WITA hari sama. Tanggal 15 Juli ketika EDT: 03.00 = 15.00 WITA. Jam referensi NY tetap 03.00. Jam WITA yang berbeda.

## Sesungguhnya kapan sesi pasar buka?

Tokyo, London dan New York memiliki jam lokalnya masing-masing. Sebagai referensi umum, pukul 09.00 JST Tokyo adalah 08.00 WITA sepanjang tahun. Pukul 08.00 London: 16.00 ketika GMT (UTC+0) atau 15.00 ketika BST (UTC+1). New York pukul 08.00: 21.00 pada EST atau 20.00 pada EDT. Ini contoh referensi pusat perdagangan, bukan jaminan jam buka XAU/USD suatu broker.

Inggris dan AS tidak selalu mengubah DST pada hari yang sama. Pada minggu transisi, selisih waktu antara London dan New York dapat berubah sementara. Killzone London dalam model ini tetap 02.00–05.00 waktu New York. Untuk membedakan jam pembukaan London yang sebenarnya, konversikan zona London pada tanggal itu. Untuk jam broker, baca spesifikasi simbol dan kalender hari libur. Pada akhir pekan, hari libur atau rollover, data bisa berhenti atau kondisi eksekusi berbeda.

## Waktu membantu mengelola perhatian

Pola harga yang sama dapat berkembang berbeda pada kondisi volatilitas yang berbeda. Jendela tertentu memberi jadwal untuk observasi dan evaluasi, bukan alasan menyimpulkan hasil. Gunakan replay dan jurnal untuk membandingkan kualitas pada jam-jam tersebut tanpa mengambil kesimpulan universal dari satu contoh.

Jika kamu hanya punya 15 menit senggang, tidak perlu membuka semua jendela. Pilih waktu yang cocok dengan pekerjaanmu dan catat kriteria model yang diuji. Killzone tidak membuat risiko hilang. Kamu boleh tidak trading, bahkan ketika jam sedang berada dalam jendela.

## Praktik · Konversikan tanggal

1. London Killzone 02.00–05.00 NY saat EST menjadi? | 15.00–18.00 WITA | 14.00–17.00 | 16.00–19.00
2. Sama saat EDT? | 02.00–05.00 | 15.00–18.00 | 14.00–17.00
3. NY Killzone mulai 07.00 NY saat EST, mulai jam? | 19.00 WITA | 20.00 WITA | 21.00 WITA
4. Asia mulai Senin 20.00 NY saat EST, waktunya? | Selasa 09.00 WITA | Senin 09.00 | Selasa 08.00
5. Killzone sedang aktif pada hari libur produk yang terverifikasi tutup. Apakah berarti broker buka? | Ya | Tidak | Ya jika jam London

<details>
<summary>Hitung dengan offset yang benar</summary>

1. A · Tambah 13 jam.
2. C · Tambah 12 jam.
3. B · 07 +13 =20.
4. A · 20 +13 =33, berarti esok 09.
5. B · Jendela model bukan jadwal produk.

</details>

## Uji paham

1. EDT adalah? | UTC−4 | UTC−5 | UTC+8
2. WITA saat New York EST lebih cepat? | 12 jam | 8 jam | 13 jam
3. London mengubah DST selalu pada tanggal sama dengan AS? | Ya pada semua tahun | Tidak | Ya
4. Tokyo 09.00 JST setara? | WITA 09.00 hanya EST | WITA 08.00 | WITA 10.00
5. Jam sudah memasuki Killzone, model harga belum terbentuk. Apa keputusan yang sah? | Langsung pakai lot besar | Wajib entry | Menunggu

<details>
<summary>Pembahasan</summary>

1. A/1 · Eastern Daylight Time UTC minus empat.
2. C/1 · WITA UTC+8 dikurangi UTC−5 = 13.
3. B/3 · Aturan transisi waktunya berbeda.
4. B/3 · JST UTC+9, WITA UTC+8.
5. C/4 · Waktu hanyalah informasi/filter, bukan trigger mandiri.

</details>

