# Bab 78 · Ujian akhir: membangun sistem trading mandiri
<!-- sistem-mandiri@1 -->
> Menggabungkan struktur, likuiditas, range, POI, konfirmasi, stop/target, risiko dan disiplin dalam satu keputusan demo yang bisa diaudit.

## Ujian yang sebenarnya bukan hafalan seluruh bab

Jika kamu dapat membuka chart kosong dan menjelaskan apa yang sedang terjadi dari bukti, mengapa level tertentu dipilih, serta kapan tidak perlu entry, tujuan kursus mulai tercapai. Kamu tidak harus meniru fitur Mapping secara persis. Bahkan jika kamu mampu memilih model alternatif yang jelas dan mengujinya secara konsisten, itu bagian dari kemandirian.

Capstone berikut merupakan simulasi pendidikan XAU/USD, bukan harga pasar terkini atau contoh transaksi riil. Semua bar yang disebut sudah selesai kecuali diberi keterangan lain. Model latihan dipilih sebelum melihat hasil: H4/H1 searah, range M15, POI sesuai bias, sentuhan M5 sebelum trigger, MSS+displacement, entry tunggu 50% body, target fresh terdekat, RR net minimal 1,5, risiko uang tetap, no chasing.

## Bagian A — Bangun peta pada waktu 13.30

H4 range mayor 2420–2480, high dan low H4 serta H1 berkembang naik, tidak ada close-break lawan arah sesudahnya. High H4 2480 **sudah dikunjungi** pagi sebelumnya. PWH 2490 dan high minor 2460 belum dikunjungi; PDL 2415 juga masih utuh. Harga sekarang 2437. Pada M15, range 2430–2440 sudah terkonfirmasi pada 13.00.

Pita OTE BUY dari **impuls H4 2420→2480** adalah:
- 61,8%: 2480−60×0,618 = 2442,92.
- 78,6%: 2480−60×0,786 = 2432,84.
- Pita: 2432,84–2442,92.

Area H4 OB BUY 2432–2438 hanya sebagian overlap OTE, yaitu 2432,84–2438. Harga 2437 ada di kedua area. Namun pada range M15 lokal 2430–2440, EQ 2435, harga 2437 berada di premium. Bila model untuk POI lokal meminta discount M15, jangan memakai seluruh OB H4 sebagai kotak M15. Pada contoh ini muncul FVG BUY M15 2432–2434 yang fresh, terbentuk sah dan berada di discount. BSL lokal 2440 utuh; high 2436 sudah dikunjungi sebelum waktu pengamatan.

!sim capstone-range

Tuliskan sendiri: bias menurut model, posisi H4/M15, kandidat DOL luas dan lokal, serta kandidat lokasi reaksi. Catat high 2480 sebagai riwayat, bukan fresh DOL. Jika H1 berubah bearish pada close berikutnya sementara H4 bullish, rencana arah kerja yang mensyaratkan selaras menjadi netral.

## Bagian B — Bukti M5 dan rencana harga

Simulasi diteruskan. POI M15 2432–2434 tersedia sebelum kontak pertama. M5 dari atas menyentuh low 2433, close kembali di atas. Lower high pemicu 2435,20 sudah terkonfirmasi dan diikuti lower low 2432,60 (lebih rendah dari pembanding), tetap di atas tepi jauh 2432. Close berikut dari 2434,60 menjadi 2436,40, high 2436,60, low 2434,50. ATR sebelum penembus 1,80. Range candle 2,10; body naik 1,80; proporsi sekitar 85,71%; sisa atas 0,20/2,10≈9,52%. Ketiga ukuran displacement M5 model memenuhi syarat.

!chart 2437/2437.5/2433/2434.7 2434.7/2435.2/2433.4/2434.9 2434.9/2435/2432.6/2434.6 2434.6/2436.6/2434.5/2436.4

Model retracement 50% body memberi entry tunggu (2434,60+2436,40)÷2=2435,50. Untuk ilustrasi buffer 0,30×ATR 1,80 = 0,54, berada di dalam batas contoh 0,40–1,50. Stop BUY pada origin 2432,60−0,54=2432,06. Target pertama fresh 2440, lewati 2436 yang sudah dikunjungi; anggap tidak ada calon lebih dekat yang relevan dalam daftar yang disediakan. Biaya referensi $0,35 per ounce belum tercakup dalam harga.

Risiko net = 2435,50−2432,06+0,35 = 3,79/oz. Reward net ke TP1 = 2440−2435,50−0,35 = 4,15/oz. RR net ≈ 1,095, **gagal ambang 1,5**. Meskipun konfirmasi harga lengkap, keputusan model pada harga tersebut adalah tidak entry. Jangan sembunyikan TP1 2440 untuk memilih target 2460 atau 2490 hanya demi RR. Jangan menarik stop sembarang supaya hasil rasio naik.

Anggap ada varian harga tunggu lain ditentukan sebelumnya dalam model yang benar-benar diuji, misal 2434,00, SL tetap 2432,06 dan target 2440. Risiko net 2,29 dan reward net 5,65, RR ≈2,47. Anggaran demo $10 dengan kontrak hipotetis 100 oz/lot dan kelipatan 0,01 lot: $10÷2,29≈4,36 oz, volume dibulatkan ke 0,04 lot. Estimasi risiko 4×2,29=$9,16. Varian ini adalah ilustrasi perbandingan matematis, **bukan otomatis kandidat rencana yang dibuat oleh engine pro.521**; gunakan hanya jika model yang diuji sejak awal memang mengizinkan alternatif itu. Jika ongkos berubah, hitung ulang. Jika data belum lengkap, jangan memaksakan.

## Bagian C — Pilihan pembatalan

Dalam simulasi lanjutan untuk varian rencana 2434,00 yang diizinkan: (i) harga langsung naik menyentuh 2440 tanpa retest, rencana missed; (ii) area penuh terisi dan invalid sebelum ada bukti fill yang sah, rencana batal; (iii) kalender berita tidak terverifikasi menurut model yang mensyaratkan keamanan, tunda risiko baru. Jika ada fill nyata pada demo/replay, nilai order berdasarkan pemicu dan data yang tersedia, lalu lakukan pengelolaan sesuai SOP. Jangan menyebut tiket belum terisi sebagai rugi atau profit.

## Ujian praktik · Kunci keputusan

1. Harga 2437 pada range induk H4 2420–2480 dan anak M15 2430–2440? | Discount keduanya | Premium keduanya | Discount H4 dan premium M15
2. High 2480 telah dikunjungi. Kandidat DOL luas yang masih utuh sesuai narasi naik pada daftar? | 2480 fresh | 2490 | 2415 karena jauh
3. Kandidat POI BUY yang seluruhnya discount M15? | FVG M15 2432–2434 | OB H4 seluruh 2432–2438 | High 2440
4. Entry 50% body model dari open 2434,60 close 2436,40? | 2432,60 | 2435,50 | 2436,40
5. Risiko net di 2435,50 dengan stop 2432,06 dan biaya 0,35? | 3,44 | 4,15 | 3,79
6. RR net ≈1,095, ambang 1,5. Keputusan model? | Tidak entry pada rencana tersebut | Entry karena bias naik | Pilih target yang sudah terambil
7. Varian yang diizinkan memiliki risiko 2,29 per oz, anggaran 10, kontrak 100 oz/lot, step 0,01. Volume sah? | 0,04 lot | 0,05 lot | 4,36 lot
8. Harga target pertama tercapai tanpa fill. Status? | Profit | Missed | SL

<details>
<summary>Periksa seluruh proses, bukan hanya satu arah</summary>

1. C · EQ H4 2450 dan M15 2435. Harga sama memiliki lokasi berbeda.
2. B · 2480 bukan fresh, PWH 2490 tetap kandidat luas jika konteks mendukung; level lokal harus tetap dipertimbangkan.
3. A · FVG 2432–2434 seluruhnya di bawah EQ 2435 dalam range.
4. B · Titik tengah dua harga 2435,50.
5. C · Selisih 3,44 ditambah 0,35 = 3,79.
6. A · Penolakan risiko/imbalan berbeda dari kualitas konfirmasi harga.
7. A · 10÷2,29÷100≈0,0437 lot, bulatkan ke bawah 0,04.
8. B · Tujuan telah tercapai tanpa membuka posisi.

</details>

## Uji paham

1. Apakah arah H4 naik menjadikan semua M5 BUY layak? | Tidak | Ya | Ya jika premium
2. Target dahulu telah terambil, tetapi muncul di chart lagi. Tindakan? | Hapus semua range | Gunakan fresh terus | Catat riwayat, cari kandidat utuh
3. Struktur M5 berubah tetapi H4 belum berubah. Kesimpulan? | H4 pasti reversal | Perubahan lokal saja sesuai bukti | Pasti entry
4. Setelah evaluasi 100 trade demo, indikator kesiapan yang perlu dinilai? | Hanya profit | Kepatuhan, biaya, hasil, DD dan risiko | Jumlah indikator
5. Apakah lulus Academy merupakan jaminan profitable atau instruksi deposit? | Ya | Ya jika semua kuis benar | Tidak

<details>
<summary>Pembahasan</summary>

1. A/1 · Konteks besar belum memenuhi syarat lokasi dan trigger.
2. C/1 · Status fresh tidak pulih karena harga berbalik.
3. B/2 · Gunakan bukti pada skala masing-masing.
4. B/3 · Nilai prosedur dan performa sampel secara lengkap.
5. C/3 · Kursus membantu belajar, tidak menjamin hasil atau menentukan kesiapan modal nyata.

</details>

## Mulai sistemmu sendiri

Ambil satu halaman jurnal kosong. Tulis alasan mempelajari trading, timeframe yang dipakai dan fungsi masing-masing, kondisi bias/netral, metode range, POI, trigger, metode entry, invalidasi, target, biaya, volume, batas risiko dan jam berhenti. Tentukan perlakuan no-setup, missed, ambigu dan pending batal. Pilih satu metode terlebih dahulu, terus uji di Candle Replay/Blind Test dan demo dengan catatan yang bisa dievaluasi.

Kamu boleh menggunakan Academy untuk mengulang bagian yang belum kuat, bukan memaksa melompat ke risiko nyata. Setelah lulus bab ini, tujuan pembelajaran tetap sama: mampu membaca chart tanpa mengandalkan label orang lain, mengambil keputusan berdasarkan bukti yang ada, dan berani tidak melakukan transaksi ketika syaratmu belum terpenuhi.
