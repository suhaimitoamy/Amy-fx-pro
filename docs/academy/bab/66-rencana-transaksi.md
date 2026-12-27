# Bab 66 · Trading plan lengkap, termasuk keputusan menunggu
<!-- rencana-transaksi@1 -->
> Susun satu tiket demo yang memuat bukti, entry, invalidasi, target, biaya, volume, kondisi pembatalan dan aturan pengelolaan.

## Bukan sekadar angka BUY atau SELL

Sebuah rencana yang dapat diuji oleh orang lain harus menjelaskan mengapa suatu area muncul, kapan bukti tersedia dan apa yang dilakukan bila harga tidak mengikuti skenario. Kita akan merakit keterampilan sebelumnya menjadi satu tiket contoh. Seluruh harga, waktu, spesifikasi dan jumlah risiko berikut simulasi latihan, bukan rekomendasi transaksi langsung.

Pada pukul 17.15 WITA, H4 dan H1 bullish terkonfirmasi. Range M15 2410–2430, EQ 2420. Harga sedang turun dari 2420 ke area calon POI BUY 2415,20–2416,00. BSL 2420,50 dan ERL high 2430 masih fresh; abaikan level yang sudah dilewati. POI telah diverifikasi sebagai kotak searah dan tersedia.

Pada M5, sentuhan pertama mulai 17.20 selesai 17.25 dengan low 2415,80. Lower high 2416,40 terkonfirmasi pada 17.40 dan lower low 2415,50 terbentuk sebelum candle penembus; terdapat sweep lokal. Candle 17.40–17.45 open 2415,90, high 2416,95, low 2415,80, close 2416,80. ATR sebelum penembus 1,07588. Body 0,90; rentang 1,15; tail atas 0,15. Konvensi M5 pro.521 memenuhi ambang body, proporsi dan tail serta close melewati LH. Status zona belum gugur dan kontak lebih awal.

!chart 2418.8/2419/2415.8/2416.15 2416.15/2416.25/2415.7/2416.15 2416.15/2416.4/2416/2416.2 2416.2/2416.3/2415.5/2415.9 2415.9/2416.95/2415.8/2416.8

Buffer simulasi mengikuti 30% ATR dengan minimum 0,40, jadi SL = 2415,50 − 0,40 = 2415,10. TP1 pertama 2420,50, TP2 kandidat utama 2430. Gunakan biaya 0,35 per oz yang belum tercermin harga referensi, akun USD, kontrak 100 oz/lot, minimum/step 0,01. Model yang sedang diuji memakai retracement 50% body (yang digunakan planEntry ICT pro.521), bukan mengejar close.

Mid body = (2415,90 + 2416,80) ÷2 = 2416,35. Pada harga tunggu:
- Risiko bersih = 2416,35−2415,10+0,35=1,60 USD/oz.
- Reward net ke TP1 = 2420,50−2416,35−0,35=3,80 USD/oz.
- RR bersih = 3,80÷1,60=2,375R.

Anggaran risiko contoh $16 memberi kapasitas 10 oz = 0,10 lot, estimasi risiko $16. Ini sesuai angka latihan saja; margin harus diperiksa terpisah, demikian juga risiko terbuka dan batas harian. Karena ada dua target, model pengelolaan contoh membagi 50/50 jika step sah, menghitung BE net sisa, dan trailing berdasarkan bukti baru.

## Tiket yang mesti disimpan sebelum lanjut replay

| Kolom | Nilai / catatan |
|---|---|
| Waktu bukti | 17.45; semua sumber candle sudah tertutup |
| Konteks | H4/H1 bullish, M15 range 2410–2430 |
| POI | 2415,20–2416,00 BUY, tersedia sebelum kontak |
| Pemicu | LH 2416,40, close-break & displacement setelah touch |
| Entry tunggu | 2416,35, metode 50% body |
| Stop/TP | 2415,10; TP1 2420,50; TP2 2430 |
| Estimasi RR/volume | 2,375 net, 0,10 lot jika memenuhi batas |
| Kondisi lain | Data, market, kalender, spread, risiko harian harus lulus |
| Status | Menunggu, belum fill |

Periksa kembali harga bila benar-benar terisi, biaya/pemicu order menurut broker, dan posisi eksekusi. Jika TP1 lebih dahulu tercapai tanpa harga entry dikunjungi, tiket missed. Jika POI atau struktur yang menopang rencana batal, status invalidated. Simulasi perangkat lunak mempunyai aturan kadaluarsa/pending yang dapat diperiksa sebelum uji. Jangan menghidupkan ulang tiket tanpa penilaian baru. Jika entry dan stop/target tercapai dalam satu candle tanpa urutan, catat ambigu dan gunakan aturan konservatif yang ditetapkan di muka.

## Praktik · Uji tiket sebelum harga bergerak lagi

Gunakan angka simulasi di atas.

1. Volume mentah dari anggaran 16 dan risiko net 1,60/oz? | 1 oz | 10 oz | 16 oz
2. Volume dalam lot? | 0,10 lot | 0,01 lot | 1 lot
3. Jika harga 2420,50 tercapai saat low masih 2416,50, apakah entry 2416,35 tersentuh? | Ya | Tidak bisa karena harga tinggi | Tidak
4. Dengan target tercapai lebih dulu, status menurut model? | Win | Missed | Stop out
5. Jika kalender belum terverifikasi pada waktu keputusan, apa yang dilakukan? | Gunakan lot lebih besar | Abaikan | Tunda risiko baru sesuai aturan

<details>
<summary>Pembahasan tiket</summary>

1. B · 16÷1,60=10 oz.
2. A · 10÷100=0,10 lot.
3. C · Low 2416,50 masih di atas harga entry.
4. B · Target sudah tercapai tanpa fill.
5. C · Kelayakan harga tidak menggantikan kesiapan data/kalender.

</details>

## Uji paham

1. Apakah close konfirmasi berarti order sudah terisi saat menggunakan retracement? | Ya | Ya bila area fresh | Tidak
2. Apa yang harus disimpan sebelum melihat hasil? | Bukti, harga dan syarat keputusan | Hanya foto hasil akhir | Hanya TP
3. Jika biaya sudah tercakup dalam fill aktual, formula biaya tambahan harus? | Masukkan hanya biaya yang belum tercermin | Tambahkan spread lagi | Selalu nol
4. Saat risiko dengan lot minimum melebihi anggaran, status? | Geser stop secara acak | No trade | Pasti entry
5. Jika rencana belum terisi tetapi invalidated, apakah mencatat loss stop pada statistik boleh? | Ya untuk memperbesar sampel | Tidak, bukan posisi terbuka | Ya

<details>
<summary>Pembahasan</summary>

1. C/1 · Entry tunggu butuh bukti kontak/fill.
2. A/2 · Catatan awal penting supaya uji tidak melihat masa depan.
3. A/2 · Jangan menghitung friksi dua kali.
4. B/2 · Jaga batas risiko.
5. B/2 · Pisahkan peluang yang batal dari transaksi benar-benar terisi.

</details>

Kamu sekarang tahu bagaimana membuat rencana demo lengkap, termasuk alasan tidak melakukan transaksi. Level berikutnya menguji apakah kamu dapat membuatnya pada chart yang belum diberi tanda.
