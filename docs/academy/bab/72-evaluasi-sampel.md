# Bab 72 · Evaluasi 100 Sampel dan Forward Test Demo
<!-- evaluasi-sampel@4 -->
<!-- evaluasi-level -->
> Menguji satu model dengan data terpisah dan menilai konsistensi proses, bukan hanya hasil.

Seratus sampel memberikan lebih banyak kesempatan melihat variasi kondisi daripada lima contoh pilihan. Namun angka seratus bukan jaminan suatu model menguntungkan. Sampel yang dipilih setelah melihat hasil dapat menimbulkan kesimpulan menyesatkan.

## 72.1 Bekukan aturan dan pisahkan periode

!illustration l9-test-periods

Tuliskan satu versi SOP: konteks HTF, dealing range dan POI, konfirmasi lokal, syarat entry/exit, asumsi biaya, risiko, dan alasan no-trade. Gunakan bagian data untuk membentuk dan melatih aturan. Setelah aturan selesai, pilih bagian data baru yang belum pernah digunakan untuk menentukan aturan sebagai evaluasi awal.

Jika aturan berubah, simpan hasil lama beserta versinya. Uji aturan baru pada data yang belum dilihat. Memilih aturan yang terlihat paling menguntungkan dari data yang sama bisa menyebabkan **overfitting**: sistem mengikuti kebetulan riwayat yang mungkin tidak berulang.

Forward test memakai market yang sedang berjalan di akun demo. Catat keputusan, kondisi spread, fill yang tersedia, kepatuhan SOP, dan perbedaan dengan asumsi replay. Demo tidak menjamin hasil di akun real; tujuan latihan adalah proses yang dapat diukur tanpa deposit.

## 72.2 Tentukan satuan sampel

!illustration l9-test-count

Pada ilustrasi terdapat 100 kesempatan observasi, bukan 100 trade. Empat puluh di antaranya menjadi trade selesai. Frekuensi terisi 40/100 = 40%. Dari empat puluh trade, 20 win, 18 loss dan 2 BE. WR adalah 20/40 = 50%. Bila total hasil bersih +8R, expectancy sampel +8R/40 = +0,2R.

Misalnya 10 dari 40 trade melanggar SOP, maka kepatuhan 30/40 = 75%. Meskipun total profit positif, pisahkan trade yang sesuai aturan dari yang melanggar. Periksa drawdown, biaya, variasi kondisi dan kecukupan sampel. Jangan menyimpulkan siap menggunakan modal real hanya dari profit atau win rate.

## 72.3 Jangan menggandakan sampel dari bukti yang berkaitan

!illustration l9-test-session

Chart M5 tanggal 31 Desember menunjukkan close 02.45 menembus high M5 3523,564. Candle M5 yang selesai 03.15 juga memberi close 3533,593, saat M15 selesai dan melewati acuan 3529,695. Kedua peristiwa berlangsung dalam perjalanan harga yang sama. Kita tidak mempunyai catatan fill dalam contoh.

Bila unit uji yang ditetapkan adalah satu sesi observasi, keduanya menjadi dua baris kronologi dalam satu sesi. Bila unit uji adalah satu trade terisi, baru ada sampel trade ketika fill dan persyaratan eksekusi dicatat. Catat juga no-setup dan missed tanpa memasukkannya dalam penyebut win rate.

Periode pelajaran yang gambarnya telah kamu lihat bukan blind test baru. Uji kembali untuk melatih kemampuan boleh, namun klaim evaluasi independen memerlukan data baru dan versi SOP yang sudah dibekukan.

## Praktik · Evaluasi Level 9

Perhatikan waktu cutoff, chart serta catatan. Kasus yang berlabel simulasi tidak menggambarkan transaksi sebenarnya. Pilih keputusan yang dapat dipertanggungjawabkan berdasarkan data tersedia.

1. High H1 A 3572,974 dan C 3558,897; low B 3521,487, close terbaru 3519,836. Apa bukti H1? | Close di atas A | High lebih rendah dan close-break bawah B | A dan C adalah equal high
2. Pada snapshot M15 01.15, low X milik candle terakhir 01.00. Bolehkah menetapkan X sebagai swing tiga candle terkonfirmasi? | Boleh karena harga di luar range | Boleh karena sudah low baru | Belum, candle kanan belum selesai
3. Area FVG bullish 3523,234–3525,279. Low candle terakhir 3525,259, close 3525,265. Apa statusnya? | Belum disentuh | Sudah tersentuh, belum close di bawah zona | Sudah close di bawah tepi bawah
4. Pending BUY 104 dan TP 109 sama-sama berada dalam candle simulasi. Tanpa urutan intrabar, apa yang boleh dikatakan? | Hasil ambigu sampai urutan dan fill dapat dibuktikan | Pasti loss | Pasti win
5. SOP mewajibkan close-break sebelum transaksi dan risiko maksimal $10. A masuk setelah close-break dengan risiko $10 dan hasil −$10. B masuk saat candle masih berjalan dengan risiko $20 dan hasil +$26. Bagaimana menilai prosesnya? | B lebih baik karena profit | A otomatis salah karena loss | A patuh, B melanggar meski profit
6. Satu ID trade berisiko awal $10; partial net +$7 dan runner net −$2. Berapa hasil gabungan? | +0,9R dalam dua trade | −0,5R dalam satu trade | +0,5R dalam satu trade
7. Dari 10 trade selesai terdapat 5 win, 3 loss, 2 BE. WR dengan BE dalam penyebut? | 30% | 50% | 62,5%
8. Saldo awal $100, naik ke $110, lalu turun ke $94. Berapa drawdown dari puncak? | 6% | Sekitar 14,55% | 16%
9. Dari 100 kesempatan, 40 trade selesai dengan hasil bersih +8R. Berapa expectancy per trade selesai? | +0,2R | +8R | +0,08R
10. Aturan diubah setelah melihat periode A; periode B belum dilihat saat aturan dibekukan. Mana periode evaluasi awal yang terpisah dari pembentukan aturan? | Periode B | Periode A | Gabungan A dan B seluruhnya independen

<details>
<summary>Pembahasan latihan</summary>

1. B · C lebih rendah daripada A dan close berada di bawah B.
2. C · Low terbaru belum terkonfirmasi oleh candle kanan sesuai model tiga candle.
3. B · Low berada dalam zona dan close masih di atas batas bawah.
4. A · OHLC tidak memberi urutan high dan low; bukti fill diperlukan.
5. C · Kualitas proses tidak identik dengan profit.
6. C · Net +$5 ÷ risiko awal $10 = +0,5R.
7. B · 5 ÷ 10 = 50%.
8. B · ($110 − $94) ÷ $110 × 100% ≈ 14,55%.
9. A · +8R ÷ 40 = +0,2R per trade.
10. A · Periode B belum digunakan untuk memilih aturan.

</details>

## Uji paham

1. Ketika chart H4 dan M5 berbeda arah, apa yang harus dicatat? | Bukti setiap timeframe terpisah | Jadikan satu label otomatis | Hapus bukti M5
2. Replay memperlihatkan candle setelah keputusan. Bagaimana jurnal sebelum keputusan? | Ubah catatan awal agar selalu benar | Hapus alasan awal | Simpan catatan awal, tambahkan bukti baru pada waktunya
3. Pending order pada rencana yang semula layak tidak terisi, tetapi harga mencapai target lebih dahulu. Bagaimana hasilnya? | Menang imajiner | Loss transaksi | Missed atau tanpa fill, bukan win/loss
4. Saldo risiko awal berbeda tiap trade. Apakah jumlah R selalu sama dengan hasil dolar? | Selalu | Tidak | Hanya kalau WR tinggi
5. Setelah SOP diubah berdasarkan hasil backtest, cara evaluasi yang lebih jujur? | Uji versi baru pada data yang belum digunakan | Pilih hanya trade profit | Gabungkan seluruh data sebagai independen

<details>
<summary>Pembahasan</summary>

1. A/1 · Tiap timeframe punya struktur dan waktu konfirmasi sendiri.
2. C/1 · Mencegah perubahan catatan berdasarkan informasi masa depan.
3. C/1 · Tanpa fill, tidak ada P/L transaksi.
4. B/1 · R memakai risiko awal masing-masing transaksi.
5. A/1 · Data evaluasi baru harus terpisah dari pembentukan aturan.

</details>
