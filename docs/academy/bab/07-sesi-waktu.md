# Bab 07 · Jam broker, sesi pasar dan waktu WITA
<!-- sesi-waktu@1 -->
> Samakan satu kejadian di tiga jam berbeda tanpa kehilangan tanggal atau tertukar saat pergantian musim.

## Harga sama, jam berbeda

Misalkan kamu di Makassar. Ponsel menunjukkan 20.30 dan temanmu di New York mengirim pesan, “Sekarang 08.30.” Pada bulan Juli, keduanya dapat menunjukkan saat yang persis sama. Saat mengulang latihan pada Januari, kamu mungkin perlu menunggu sampai 21.30 WITA untuk menemukan 08.30 New York.

Kita perlu sebuah jam pembanding. **UTC** adalah patokan waktu dunia. Waktu Indonesia Tengah atau **WITA** berada delapan jam di depannya sepanjang tahun, ditulis UTC+8. Jika catatan data menunjukkan 13.30 UTC, tambahkan delapan jam. Hasilnya 21.30 WITA.

Jam server broker bisa memakai patokan lain. Misalnya data tertulis 15.30 dengan penjelasan server UTC+2. Mundur dua jam dahulu sehingga menjadi 13.30 UTC, lalu maju delapan jam ke WITA. Jika kamu langsung menambah delapan pada 15.30, hasilnya terlambat dua jam. Jika layar sudah diatur ke WITA, konversi ulang juga keliru.

## Mengapa jarak ke New York berubah?

Di New York ada periode ketika jam lokal dimajukan satu jam, disebut *daylight saving time* atau **DST**. WITA tidak ikut bergeser.

| Jam di New York | Acuan | Tambah ke WITA |
|---|---|---|
| EST, waktu standar | UTC−5 | 13 jam |
| EDT, waktu musim panas | UTC−4 | 12 jam |

Periksa tanggalnya sebelum memakai tabel. Dalam aturan AS saat ini, perubahan ke EDT terjadi pada Minggu kedua Maret dan kembali ke EST pada Minggu pertama November. Saat pergantian, ada jam lokal yang terlewat atau berulang. Gunakan zona **America/New_York** dan **Asia/Makassar** bersama tanggal, terutama untuk data historis. Singkatan ET biasanya berarti waktu setempat New York mengikuti musim. Jika sumber benar-benar menetapkan offset tetap UTC−5, gunakan angka tetap itu.

Bandingkan dua contoh dari kalender 2026.

- 15 Januari pukul 08.30 New York adalah 13.30 UTC dan 21.30 WITA pada tanggal yang sama.
- 15 Juli pukul 08.30 New York adalah 12.30 UTC dan 20.30 WITA pada tanggal yang sama.

Sekarang coba pukul 14.00 New York pada 15 Juli. Tambah 12 jam menjadi 26.00. Kurangi 24 dan **majukan tanggal**. Hasilnya 02.00 WITA tanggal 16 Juli. Jam yang benar dengan tanggal salah tetap bisa membuatmu membaca candle yang salah.

## Apa sebenarnya yang disebut sesi?

Bayangkan hari kerja berpindah dari pusat kegiatan Asia ke London lalu New York. Saat dua wilayah sama-sama aktif, jamnya bertumpang tindih. Kita menyebut periode aktivitas itu **sesi**. Ini membantu mengelompokkan kapan harga bergerak. Hari libur atau rilis berita bisa membuat perilaku hari tertentu berbeda dari kebiasaannya.

Sebagai latihan, gunakan pukul 08.00 di setiap kota sebagai tanda pada garis waktu. Tokyo berada satu jam di depan WITA, jadi 08.00 Tokyo dibaca 07.00 WITA. Pukul 08.00 London menjadi 16.00 WITA ketika GMT atau 15.00 WITA ketika BST. Untuk New York, 08.00 menjadi 21.00 saat EST atau 20.00 saat EDT. Angka 08.00 di sini titik pembanding, bukan ketentuan setiap instrumen mulai diperdagangkan.

Inggris dan Amerika tidak selalu mengubah jam pada minggu yang sama. Saat London masih menggunakan GMT, New York bisa sudah menggunakan EDT. Konversikan setiap kota sendiri.

## Empat hal yang perlu ditulis terpisah

Pertama, **jam produk**. XAU/USD di broker bisa memiliki jeda harian, jadwal hari libur atau penutupan lebih dini. Cek jam simbol di server akun yang kamu pakai. Jadwal pasangan mata uang belum tentu berlaku untuk emas.

Kedua, **batas candle harian**. Sebuah model bisa mengakhiri hari analisis pada 17.00 New York. Itu setara 05.00 WITA esok saat EDT atau 06.00 esok saat EST. Batas analisis tersebut tidak berarti kamu bisa bertransaksi tepat pada menit itu. Cocokkan juga dengan pembentukan D1 di penyedia data.

Ketiga, **sesi aktivitas**. Kalau kamu menandai harga tertinggi sesi Asia, catat jam awal dan akhir yang dipilih. Ada beberapa definisi yang digunakan orang.

Keempat, **jendela strategi**. Kelak kamu akan bertemu istilah Killzone dan Silver Bullet. Keduanya mengatur kapan seorang pengamat memeriksa syarat tertentu. Saat jendelanya selesai, pasar bisa saja masih buka. Tidak ada keharusan membuat transaksi karena jam tertentu tiba.

## Praktik · Susun ulang catatan perjalanan

Semua waktu berikut simulasi dengan aturan zona tahun 2026. Catatan A menunjukkan 15 Januari, pukul 10.00 New York. Catatan B menunjukkan 15 Juli, pukul 14.00 New York. Catatan C dari server UTC+3 memperlihatkan 15 Juli pukul 22.15.

1. WITA untuk A? | 15 Januari 23.00 | 15 Januari 22.00 | 16 Januari 00.00
2. WITA untuk B? | 16 Juli 03.00 | 15 Juli 02.00 | 16 Juli 02.00
3. WITA untuk C? | 16 Juli 06.15 | 16 Juli 03.15 | 15 Juli 19.15
4. Satu grafik lain hanya bertuliskan 09.00. Informasi tambahan apa yang pertama diperlukan? | Tanggal dan zona sumber | Penutupan D1 terakhir | Besar spread pagi

<details>
<summary>Jalankan kembali melalui UTC</summary>

1. A · Pada Januari berlaku EST. 10.00 + 5 = 15.00 UTC, lalu +8 menjadi 23.00 WITA.
2. C · Juli memakai EDT. Tambahkan 12 jam dan majukan tanggal. Tambahan 13 jam adalah konversi musim lain.
3. B · 22.15 − 3 = 19.15 UTC. Delapan jam kemudian pukul 03.15 hari berikutnya.
4. A · Jam tanpa zona dan tanggal tidak cukup untuk menetapkan momen yang tepat. Cap awal atau akhir candle juga perlu diketahui saat mencocokkan grafik.

</details>

## Uji paham

1. Pukul 18.20 UTC hari Selasa setara dengan kapan di WITA? | Selasa 02.20 | Selasa 10.20 | Rabu 02.20
2. Pukul 07.00 New York saat EDT bertepatan dengan jam berapa di WITA? | 20.00 | 19.00 | 15.00
3. Mengapa jarak London dan New York bisa berubah untuk beberapa minggu? | Kalender DST berbeda | WITA ikut bergeser | Server emas sedang tutup
4. Jendela pengamatan berakhir pukul 10.00 New York. Apa yang menentukan apakah order masih bisa dikirim dan diproses? | Akhir sesi London | Batas hari analisis | Jadwal dan status produk
5. Jam data sudah dikonversi ke Asia/Makassar. Apa penyesuaian untuk membacanya di Bali? | Gunakan jam itu | Kurangi satu jam | Tambahkan delapan jam

<details>
<summary>Periksa selisih dan tanggal</summary>

1. C/1 · Tambahkan delapan jam ke UTC. Setelah 24.00 kamu sudah masuk hari Rabu.
2. B/2 · EDT empat jam di belakang UTC. Selisih ke UTC+8 menjadi dua belas jam.
3. A/3 · Masing-masing wilayah memiliki aturan peralihan sendiri. Jangan menyalin offset kota lain.
4. C/4 · Jendela hanya membatasi observasi model. Periksa ketentuan broker dan kesiapan koneksi.
5. A/1 · Bali dan Makassar sama-sama WITA. Menambah delapan jam lagi menggandakan penyesuaian.

</details>

<details>
<summary>Catatan untuk peninjau</summary>
Rujukan BMKG, NIST, GOV.UK dan jam produk pada AUDIT.md. Tanggal Januari dan Juli dipilih jauh dari pergantian. Episode 20 diperlakukan sebagai model.
</details>
