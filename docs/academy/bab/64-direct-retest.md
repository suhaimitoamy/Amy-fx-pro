# Bab 64 · Direct entry versus retracement FVG, OB atau breaker
<!-- direct-retest@1 -->
> Bandingkan keputusan segera dan menunggu kembali ke area, termasuk risiko, biaya, waktu tersedianya kandidat dan kondisi pembatalan.

## Harga sudah bergerak; harus masuk sekarang?

Bayangkan setelah menunggu POI cukup lama, M5 menghasilkan MSS dan displacement valid. Close acuan 2498,20. Kamu tergoda mengejar harga karena khawatir tidak mendapatkan kesempatan lagi.

Ada dua pendekatan yang sering diuji. **Direct entry** menggunakan harga yang tersedia setelah trigger, selama model memang memperbolehkan dan kelayakan risiko masih sama. **Retracement entry** menunggu harga kembali ke acuan yang dipilih, misalnya bagian FVG, OB, breaker, atau retracement body. Harga yang lebih baik dapat memberi jarak stop lebih kecil dan ruang target lebih luas, tetapi harga mungkin tidak pernah kembali. Direct bisa menghindari kesempatan terlewat, tetapi jarak dan biaya dapat memburuk. Keduanya membutuhkan definisi yang dapat diuji, bukan keputusan emosional.

Simulasi BUY: close acuan 2498,20, SL 2494,78, target valid pertama 2504,30 (diasumsikan tidak ada kandidat fresh lebih dekat), biaya 0,35 per oz belum tercakup dalam harga.

| Harga entry diuji | Risiko bersih | Reward bersih | RR net |
|---|---:|---:|---:|
| 2498,20 | 3,77 | 5,75 | ≈1,53 |
| 2498,25 | 3,82 | 5,70 | ≈1,49 |

Pergeseran harga hanya 0,05 mengubah rasio karena SL dan target tetap. Jika model direct meminta minimal 1,5R net, close acuan lulus namun harga yang tersedia tidak lulus. Jangan menurunkan lot untuk membuat rasio seolah membaik; lot dapat menurunkan risiko uang, tidak mengubah rasio harga.

Contoh aturan direct dari materi lama menggunakan toleransi separuh nilai terkecil antara ATR sebelum break dan jarak close acuan ke SL. Misal ATR 2,08 dan jarak SL 3,42, toleransi 1,04. Selisih 0,05 masuk toleransi, tetapi rasio masih gagal. Jika dorongan sangat besar, model tertentu menghindari direct untuk mengurangi risiko mengejar; tidak semua strategi memiliki aturan yang sama.

## Retest membutuhkan kandidat yang telah tersedia

Pada beberapa model ICT, retest FVG/OB/Breaker dipilih ketika struktur, displacement dan lokasi mendukung. FVG dari candle break belum lengkap sampai candle kanan selesai; ketika model mengharuskan FVG itu, tunggu hingga tersedia. OB/Breaker membutuhkan bukti pembentukan dan statusnya belum gugur. Retest terhadap garis MSS adalah opsi teknis lain dalam sebagian metode, bukan hal yang sama dengan FVG.

Penting: mesin eksekusi ICT workspace Amy FX Pro pro.521 yang diperiksa menerapkan retracement **50% body** pada rencana sesudah konfirmasi, bukan otomatis memilih direct dan FVG/OB/Breaker. Modul dan model referensi dapat memiliki pendekatan berbeda; jangan mengklaim setiap alternatif sudah menjadi fitur aplikasi. Dalam latihan, kita belajar membedakan metode tanpa membuat sinyal baru.

Contoh body penembus open 2496,20 close 2498,20; tengah body 2497,20. Dengan SL dan target di atas, risiko net 2497,20−2494,78+0,35=2,77; reward net 2504,30−2497,20−0,35=6,75; RR ≈2,44. Namun itu baru rencana harga tunggu, bukan fill aktual.

Jika candle kanan sesudah break kelak menghasilkan FVG 2496,90–2497,90, titik tengahnya 2497,40. Pada model manual yang memperbolehkan memilih FVG baru, barulah kandidat tersebut dapat tersedia saat candle kanan menutup. Jangan memindahkan garis entry masa lalu ke 2497,40 dan menganggap order sudah tersedia sejak break. Riwayat keputusan wajib dipertahankan.

## Praktik · Jangan mengejar harga

BUY close acuan 100,00, SL 97, target TP1 105, biaya referensi 0,25 per unit. Anggap tidak ada target fresh lebih dekat dan model direct meminta 1,5R net.

1. Risiko net pada 100? | 2,75 | 3,25 | 5,25
2. Reward net? | 4,75 | 5,25 | 4
3. RR net kira-kira? | 1,46 | 1,70 | 2,0
4. Apakah direct pada acuan memenuhi ambang? | Ya karena RR kotor >1,5 | Ya pasti | Tidak
5. Jika FVG memerlukan candle kanan tetapi belum selesai, tindakan? | Tentukan kandidat FVG sekarang | Gunakan low dari masa depan | Tunggu konfirmasi atau hanya gunakan alternatif yang tersedia sesuai model

<details>
<summary>Pembahasan risiko dua metode</summary>

1. B · 100−97+0,25=3,25.
2. A · 105−100−0,25=4,75.
3. A · 4,75÷3,25≈1,46.
4. C · 1,46 <1,5.
5. C · Jangan menghitung kandidat sebelum data pembentuk selesai.

</details>

## Uji paham

1. Harga BUY naik setelah close acuan, SL dan TP tetap. Secara umum ruang ke target? | Membesar | Menyempit | Selalu sama
2. Retracement entry dapat memberikan? | Harga yang lebih baik jika kembali, tetapi bisa tidak terisi | Jaminan profit | Jaminan fill
3. FVG baru lengkap pukul 10.20. Bolehkah dipakai untuk fill 10.15? | Ya bila overlap | Ya | Tidak
4. Apa metode spesifik planEntry ICT workspace pro.521 yang dibahas? | Semua direct wajib | Breaker otomatis selalu | 50% body retracement
5. Model menolak entry, kamu melihat harga langsung naik ke target. Keputusan disiplin? | Catat missed sesuai aturan | Kejar harga | Ubah SL agar entry bisa

<details>
<summary>Pembahasan</summary>

1. B/1 · Harga masuk semakin dekat target yang tetap.
2. A/1 · Ada tradeoff peluang dan harga.
3. C/2 · Kandidat belum tersedia pada 10.15.
4. C/2 · Alternatif model referensi tidak otomatis fitur aplikasi.
5. A/1 · Kesempatan terlewat bukan alasan membatalkan disiplin.

</details>

