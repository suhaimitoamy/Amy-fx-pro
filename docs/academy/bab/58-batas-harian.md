# Bab 58 · Batas Risiko Harian dan Circuit Breaker
<!-- batas-harian@4 -->
<!-- evaluasi-level -->
> Menghitung batas uang, eksposur yang masih aktif dan alasan menghentikan risiko baru.

Circuit breaker adalah aturan yang menghentikan pembukaan risiko baru ketika batas yang telah ditetapkan sebelumnya tercapai. Tujuannya mengurangi keputusan emosional seperti balas rugi atau memperbesar volume setelah loss, bukan menjamin batas rugi tidak akan terlampaui.

## 58.1 Batas jumlah loss berbeda dari batas uang

!illustration l7-day-count

Dalam aturan demo ini, sesi berakhir saat sudah terjadi dua transaksi rugi atau realisasi neto mencapai rugi $40, mana yang lebih dulu. Hasil tiga transaksi berurutan −$12, +$18, −$10. Akumulasi −$4 tetapi jumlah transaksi rugi dua. Model menutup kesempatan menambah risiko baru.

Aturan lain dapat menggunakan batas uang saja, atau batas R; tetapkan basis yang dipakai sebelum sesi. Pilih waktu reset secara konsisten, misalnya hari kalender WITA. Itu definisi jurnal latihan, bukan sesi perdagangan broker.

## 58.2 Eksposur terbuka belum sama dengan hasil selesai

!illustration l7-day-budget

Contoh lain memakai batas rugi realisasi neto harian $40. Hasil yang sudah ditutup −$25. Posisi terbuka memiliki estimasi kerugian total $8 dari acuan entry sampai stop, termasuk biaya belum terealisasi. Bila pending order dapat terisi bersamaan, risikonya ikut dihitung. Ruang untuk risiko baru tersisa $40 − $25 − $8 = $7.

Rencana baru berisiko $10 akan membuat estimasi rugi total $43, melampaui anggaran. Jangan mencampur metode realisasi dengan metode equity terkini; jika floating sudah termasuk equity, hitung hanya tambahan perubahan hingga stop agar tidak dihitung dua kali.

Jika batas tercapai, hentikan pembukaan risiko baru dan batalkan rencana pending yang akan menambah risiko. Posisi aktif tetap dikelola sesuai aturan yang ditetapkan. Circuit breaker tidak meniadakan gap, slippage atau kerugian yang lebih besar daripada estimasi.

## Praktik · Evaluasi Level 7

Gunakan snapshot historis dan diagram simulasi sesuai data pada setiap soal. Pilih satu jawaban.

1. B pada chart adalah HL yang mendasari model BUY, 3520,693. Buffer 0,500. Harga SL model? | 3521,193 | 3520,193 | 3523,564
2. Pada chart Bid, SL BUY di X 99,5; low 98,8, close 103,6. Aturan analisis memakai close di bawah Y 100. Apa yang mungkin terjadi? | Wick tidak pernah memicu stop | SL dapat aktif walau close kembali di atas Y | SL harus menunggu close
3. High 102, low 98 dan close sebelumnya 96. Nilai TR candle? | 4 | 2 | 6
4. Dalam snapshot SELL, model memilih calon Liquidity bawah terdekat dari harga terakhir 3546,192. Wilayah pool belum dikunjungi kembali berada di bawah acuan X 3540,145 dan Y 3521,487. Kandidat pertama? | Y selalu pasti tercapai | Pool di atas Y | Pool di bawah X
5. Rencana BUY entry 2400, stop 2398, TP 2404. Friksi skenario menang/rugi masing-masing 0,35 per oz belum masuk harga. Net reward-to-risk? | Sekitar 1,55 | 4,35 | 2,00
6. Anggaran $25, risiko jarak 2 dan biaya 0,35 per oz. Kontrak 100 oz/lot, step 0,01. Lot tertinggi yang masih memenuhi estimasi anggaran? | 0,25 | 0,11 | 0,10
7. Isian BUY A 2 oz di 2400 dan B 1 oz di 2398, stop 2394, biaya 0,30/oz. Estimasi jika seluruh isian aktif dan mengenai stop? | $12,60 | $16,90 | $4,30
8. Runner BUY masuk dari harga acuan 2400, biaya 0,35/oz belum tercermin di harga. BE estimasi pada harga? | 2400,35 | 2404 | 2399,65
9. Chart terbaru M5 close 02.45: B adalah HL 3520,693, close melewati high pemicu A. SL lama BUY 3519, buffer 0,750. Calon SL dan keputusan model? | 3518,250, perlebar | 3519,943, lebih ketat jika order valid | 3521,443, di atas HL
10. Batas rugi $40, realisasi −$25, estimasi rugi total posisi aktif $8 belum terealisasi. Rencana baru $10. Keputusan sesuai model? | Buka karena batas tersisa $25 | Buka karena baru rugi $25 | Tidak buka karena estimasi total $43

<details>
<summary>Pembahasan latihan</summary>

1. B · SL BUY berada di bawah wick acuan, 3520,693 − 0,500.
2. B · Stop dapat terpicu pada Bid yang menyentuh batas; penilaian close adalah aturan analisis berbeda.
3. C · TR = maksimum dari 4, 6, 2, yaitu 6.
4. C · X lebih dekat daripada Y pada skala yang dipilih, area potensial berada di sisi bawah wick.
5. A · (4 − 0,35) dibagi (2 + 0,35) ≈ 1,55.
6. C · 25 ÷ 2,35 ÷ 100 ≈ 0,106383; bulatkan turun.
7. B · 2 × 6,30 + 1 × 4,30 = 16,90.
8. A · BUY membutuhkan tambahan 0,35 di atas entry untuk menutup biaya estimasi per oz.
9. B · HL dikurangi buffer 0,750 menghasilkan 3519,943, lebih tinggi daripada SL lama.
10. C · 25 + 8 + 10 = 43, melewati batas.

</details>

## Uji paham

1. Apakah SL SELL struktural dalam contoh ditempatkan di atas high acuan dengan buffer? | Tidak, selalu di bawah low | Tergantung warna candle | Ya, sesuai model yang ditetapkan
2. Apakah ATR menentukan arah harga berikutnya? | Tidak, ATR mengukur volatilitas | Pasti turun saat ATR tinggi | Pasti naik saat ATR tinggi
3. Fill BUY masuk Ask dan keluar Bid sudah memuat spread. Apa yang dilakukan pada estimasi biaya? | Hitung hanya biaya yang belum tercermin | Tambah spread penuh sekali lagi | Hilangkan semua komisi
4. Jika minimum lot saja melewati anggaran risiko, keputusan latihan? | Perbesar leverage agar rugi harga hilang | Ukuran tidak memenuhi syarat, jangan buka | Pindah SL tanpa alasan struktur
5. Apakah circuit breaker menjamin kerugian aktual tidak akan melewati batas? | Ya selalu | Tidak, gap dan slippage tetap dapat memperbesar rugi | Ya jika posisi tanpa stop

<details>
<summary>Pembahasan</summary>

1. C/1 · SL SELL berada di sisi atas high acuan pada model struktural tersebut.
2. A/1 · ATR mengukur besar gerak, bukan arah.
3. A/1 · Jangan menghitung friksi yang sama dua kali.
4. B/1 · Risiko uang lebih penting daripada memaksa entry.
5. B/1 · Batas risiko mengendalikan keputusan, bukan jaminan fill.

</details>
