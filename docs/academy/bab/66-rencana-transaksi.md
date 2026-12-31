# Bab 66 · Trading Plan Lengkap dan Keputusan Menunggu
<!-- rencana-transaksi@4 -->
<!-- evaluasi-level -->
> Menyatukan konteks, area, bukti, risiko, syarat pembatalan, dan evaluasi.

Trading plan membantu kita membuat keputusan yang bisa diperiksa kembali. Ia bukan daftar angka beli/jual tanpa alasan. Pada bab ini semua rencana adalah latihan demo, bukan rekomendasi transaksi nyata.

## 66.1 Susun bukti terlebih dahulu

!illustration l8-plan-trigger

Simulasi: H4/H1 bullish terkonfirmasi, range M15 2410–2430 (EQ 2420) dan POI BUY 2415,20–2416,00 tersedia sebelum kontak. Kandidat BSL pertama berada di atas high 2420,50 yang belum dikunjungi dalam premis simulasi; high 2430 merupakan ERL lebih jauh.

M5 candle 17.20 menyentuh POI. LH 2416,40 pada 17.30 terkonfirmasi pukul 17.40. Candle 17.35 membuat low 2415,50 melewati low sebelumnya 2415,70 dan menutup 2415,90 kembali di atas acuan itu. Candle 17.40 selesai 17.45, close 2416,80 melewati LH.

Body 0,90, rentang 1,15, sumbu atas 0,15. Dengan ATR sebelum break 1,07588 sebagai angka ilustrasi, rule Bab 62 dipenuhi dalam simulasi. Low asal sudah diketahui dan terkonfirmasi setelah candle kanan selesai. Tetap cek semua premis lain.

## 66.2 Hitung risiko, bukan keuntungan yang dijanjikan

!illustration l8-plan-price

Model contoh memakai retracement 50% body, dari open 2415,90 ke close 2416,80. Harga tunggu 2416,35. Dengan buffer contoh 0,40 di bawah origin 2415,50, stop rencana 2415,10. Target pertama memakai acuan 2420,50; chart eksekusi tidak menampilkan high konteks tersebut.

Biaya referensi 0,35 USD per oz, yang belum tercermin dalam angka harga. Risiko estimasi 2416,35−2415,10+0,35 = 1,60 USD/oz; reward ke TP1 2420,50−2416,35−0,35 = 3,80 USD/oz. RR net 2,375R.

Andaikan risiko maksimum simulasi $16 dan kontrak 100 oz/lot, maka volume mentah 16÷1,60 = 10 oz atau 0,10 lot dengan step 0,01. Ini hanya hitungan latihan. Spesifikasi akun, margin, biaya, risiko terbuka, batas harian dan kondisi pasar harus diperiksa. Stop aktual dapat terisi dengan harga berbeda.

| Catatan saat 17.45 | Nilai simulasi |
|---|---|
| Konteks | H4/H1 bullish; range M15 2410–2430 |
| POI | 2415,20–2416,00 |
| Bukti | LH 2416,40; kontak lebih dahulu; close-break |
| Entry tunggu | 2416,35 (50% body) |
| Stop / TP1 / TP2 | 2415,10 / 2420,50 / 2430 |
| Risiko | Estimasi $16; 0,10 lot bila syarat akun lulus |
| Status | Menunggu; belum fill |

Catat waktu berakhir, kondisi pembatalan, dan aturan pengelolaan sebelum melanjutkan replay. Jika volume minimum melebihi batas risiko, tidak ada transaksi. Bila rencana sebelumnya layak dan target pertama lebih dahulu dicapai tanpa entry, catat missed. Rencana kedaluwarsa dicatat batal, dan rencana yang tidak memenuhi syarat awal dicatat ditolak. Jika premis gagal tanpa posisi terisi, catat batal. Saat posisi benar-benar terisi, gunakan biaya/fill aktual dan aturan pengelolaan yang telah ditetapkan.

## 66.3 Rencana yang benar bisa hanya menunggu

!illustration l8-plan-no-trade

Pada snapshot historis 03.15, close M15 3533,593 telah melewati high acuan 3529,695 dengan dorongan kuat. Namun high terbaru 3534,032 masih calon karena candle kanan belum selesai; konteks besar bearish sebelumnya belum otomatis berubah. Untuk model ketat yang membutuhkan range lokal terkonfirmasi dan keselarasan, catatan saat itu adalah: perubahan M15 terlihat, tunggu batas baru dan penilaian konteks. Jangan mengisi entry, SL, TP atau volume dengan angka rekaan.

Level selanjutnya melatih proses mapping dan pencatatan tanpa tanda jawaban pada chart. Tujuannya bukan banyak transaksi, melainkan keputusan yang mengikuti bukti.

## Praktik · Evaluasi Level 8

Gunakan chart dan teks yang ditampilkan. Semua data historis hanya sampai snapshot yang diberikan; simulasi diberi label. Abaikan informasi setelah waktu tersebut.

1. Panel A H1 tutup 01.00, panel B M5 tutup 01.15. X level low H1 dan Y high kecil M5. Bolehkah Y digunakan untuk langsung mengganti range H1? | Ya karena lebih baru | Ya jika harga dekat | Tidak, perannya berbeda
2. Area X 100–104. Low A 105, B 104, C 104,4. Candle mana yang pertama kontak? | Candle A | Candle C | Candle B
3. Level X 3517,721. Candle terakhir high 3518,856, close 3517,516. Peristiwa? | Sweep atas, belum close-break | Close tepat pada garis | Break bullish dengan close
4. Acuan X 3517,721 dan Y 3520,027. Close terbaru 3519,869. Kesimpulan? | X sudah ditembus dengan close, Y belum | Y sudah terlampaui dengan close | X belum terlampaui
5. Pemicu BUY 110. Candle O 109, H 111,4, L 108,8, C 111, ATR sebelum candle 2, kontak terdahulu tersedia. Body/range minimal 60%, tail atas maksimal 25%, body minimal 0,7 ATR. Apakah candle memenuhi kualitas dan close-break tersebut? | Tidak karena tail >25% | Ya, untuk syarat yang disebut | Tidak karena close di bawah 110
6. Pada 02.45, M5 close 3528,537 di atas X 3523,564. M15 close sama di bawah Y 3529,695. Model meminta konfirmasi M15. Keputusan? | Belum memenuhi close-break M15 | Hapus Y karena M5 naik | Konfirmasi M15 sudah lengkap
7. Candle penembus open 3522,805 dan close 3528,537. Jika metode 50% body, harga referensi? | 3525,671 | 3524,2565 | 3528,537
8. Entry referensi 100, stop 97, target 105, biaya tambahan 0,25/unit. RR net kira-kira? | 1,67 | 1,46 | 2,56
9. Rencana BUY layak dengan harga tunggu 120, target 126. Low setiap candle sejak rencana di atas 120, high terakhir 126. Jika aturan membatalkan saat target dicapai lebih dulu, status? | Stop loss | Profit pasti | Missed tanpa fill
10. Snapshot M15 03.15: X high 3534,032 dari candle terakhir. Model butuh swing high tiga candle. Status X? | Sudah terkonfirmasi karena close tinggi | Masih calon; tunggu candle kanan selesai | Pasti menjadi protected high mayor

<details>
<summary>Pembahasan latihan</summary>

1. C · M5 dan H1 memiliki tugas serta batas berbeda.
2. C · Low B sama dengan tepi 104, termasuk sentuhan.
3. A · Wick melewati X, tetapi close kembali di bawahnya.
4. A · Close di atas X, namun masih di bawah Y.
5. B · Body 2 ≥1,4; body/range 76,92%; tail 15,38%; close di atas pemicu. Syarat lain suatu tiket masih harus diperiksa.
6. A · Close M5 tidak menggantikan konfirmasi M15.
7. A · (3522,805+3528,537)÷2=3525,671.
8. B · (5−0,25)÷(3+0,25)≈1,46.
9. C · Target tercapai tanpa harga tunggu disentuh.
10. B · Candle kanan belum tersedia pada snapshot.

</details>

## Uji paham

1. POI lengkap 10.15; candle kontak mulai 10.15 dan selesai 10.20. Kapan bukti candle-closed tersedia? | 10.15 | 10.20 | 10.10
2. Dalam model konfirmasi bullish, LH yang kemudian mendahului LL dan terkonfirmasi sebelum break berfungsi sebagai? | Target mayor H4 pasti | SL selalu tepat di LH | Calon garis pemicu naik
3. Candle penembus gagal kriteria displacement lalu candle berikutnya kuat dan sudah berada di luar. Bolehkah keduanya disebut satu candle break-displacement? | Ya bila harga akhirnya naik | Ya tanpa aturan tambahan | Tidak, catat dua peristiwa
4. Jika FVG baru lengkap pukul 12.20, bolehkah dipakai untuk mengklaim fill pukul 12.15? | Tidak, area belum tersedia | Ya jika zona tampak cocok | Ya selama target tercapai
5. Risiko dengan lot minimum sudah melebihi anggaran contoh. Keputusan yang sesuai? | Geser stop sembarangan | Tidak entry | Abaikan biaya

<details>
<summary>Pembahasan</summary>

1. B/1 · Penutupan M5 berlangsung 10.20.
2. C/1 · Pemicu struktur lokal berbeda dari origin invalidasi serta high mayor.
3. C/1 · Jangan memundurkan waktu displacement yang baru.
4. A/1 · Tidak boleh mengklaim eksekusi pada area yang belum diketahui.
5. B/2 · Pengukuran risiko tidak boleh dipaksa.

</details>
