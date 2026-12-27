# Bab 20 · PDH, PDL, PWH, PWL dan Asia High/Low
<!-- ekstrem-periode@1 -->
> Tentukan high/low periode selesai dengan batas waktu yang tepat, kemudian pisahkan perubahan nilai saat periode berjalan dari status setelahnya.

## High kemarin itu kemarin menurut jam siapa?

Pernah melihat dua platform menunjukkan high harian yang berbeda? Selain sumber harga, salah satu penyebabnya adalah pemotongan waktu harian. Candle kalender WITA dari 00.00 sampai 00.00 bukan selalu candle trading harian yang berakhir pada New York close.

Kita memakai konvensi New York 17.00 sebagai batas trading day untuk latihan Amy FX Pro. Saat New York menggunakan EST (UTC−5), batas itu setara 06.00 WITA hari berikutnya. Saat EDT (UTC−4), setara 05.00 WITA hari berikutnya. Perubahan DST mengikuti tanggal New York, bukan perubahan jam di Indonesia. Jam buka/tutup dan jeda sebenarnya tetap mengikuti produk atau broker.

**PDH (Previous Day High)** dan **PDL (Previous Day Low)** adalah ekstrem hari perdagangan sebelumnya yang sudah selesai. Jika kita membuat peta pada Senin pagi dan tidak ada sesi Sabtu/Minggu yang sah, kita menggunakan hari perdagangan selesai terakhir, umumnya Jumat; hari libur dapat membuatnya hari sebelumnya. Jangan mengganti PDH/PDL dengan high/low hari yang masih berjalan. Jangan menggabungkan data yang hilang atau bar sintetis sebagai hari nyata.

Misalnya sesi harian terakhir selesai dengan high 2520, low 2480. Hari berikutnya baru mencapai 2515. PDH tetap 2520, PDL tetap 2480. Apabila nanti harga mencapai 2522, PDH tidak berpindah ke 2522 selama sesi berjalan. Harga baru itu mengubah status kunjungan PDH dan berpotensi menjadi high hari yang sedang berlangsung.

## Pekan sebelumnya

**PWH (Previous Week High)** dan **PWL (Previous Week Low)** adalah ekstrem dari satu pekan perdagangan lengkap sebelumnya, bukan high dan low dari lima candle D1 terakhir secara sembarangan. Jika Senin baru buka, minggu sebelumnya tetap minggu Senin–Jumat yang telah selesai menurut batas trading day. Di kalender dengan hari libur, pakai hari perdagangan sah yang tersedia dan periksa kelengkapannya.

Contoh simulasi minggu yang sudah selesai:

| Hari perdagangan | High | Low |
|---|---:|---:|
| Senin | 2510 | 2485 |
| Selasa | 2523 | 2490 |
| Rabu | 2520 | 2480 |
| Kamis | 2518 | 2477 |
| Jumat | 2521 | 2492 |

PWH 2523, PWL 2477. Kalau minggu baru berjalan dan high Senin baru 2530, PWH masih 2523; hanya statusnya berubah jika ditembus. Pada saat hari baru selesai, PDH/PDL dapat berubah. PWH/PWL baru berpindah ketika pekan yang relevan selesai dan pekan berikutnya menjadi acuan. Bila data salah satu sesi aktif belum lengkap, jangan menganggap rentang parsial sudah pasti lengkap. Pada Amy FX Pro, pasangan periode membutuhkan data yang valid; data belum cukup dapat membuat level tidak tersedia.

## Asia High/Low: rentang waktu, bukan swing wajib

Di Academy, kita akan memakai jendela ICT Asia range pukul 20.00–00.00 New York untuk membaca high dan low periode, bukan waktu buka bursa Tokyo. Saat EST setara 09.00–13.00 WITA; saat EDT setara 08.00–12.00 WITA. Jendela ICT dan jam produk adalah dua hal berbeda. Konfirmasi broker buka dan data lengkap pada hari tersebut.

Selama jendela berjalan, trader dapat mencatat ekstrem **sementara** di catatan manual. Pada pembacaan pasangan sesi Amy FX Pro, rentang final diberikan setelah periode lengkap dan datanya valid. High tertinggi atau low terendah periode bisa terjadi pada candle terakhir tanpa harus menjadi swing tiga candle.

Simulasi EST dengan jendela 09.00–13.00 WITA:

| Waktu pengamatan | Data yang sudah selesai | Status |
|---|---|---|
| 12.45 | high 2512,40; low 2495,60 | Sementara, masih satu M15 |
| 13.00 | candle 12.45–13.00 high 2514,50; low 2501,20 | Asia High final 2514,50, Asia Low 2495,60 |
| 13.15 | candle 13.00–13.15 high 2516,00; close 2515,00 | Asia High tetap 2514,50, kini dilewati |

Candle berlabel 08.45–09.00 tidak termasuk jendela EST karena dimulai sebelum 09.00. Candle pertama setelah 13.00 bukan bagian Asia range. Bila candle itu memiliki high 2516, jangan memperbarui Asia High menjadi 2516. Catat status dilewati pada nilai final 2514,50.

Tanda PDH, PDL, PWH, PWL dan sesi menunjukkan asal level yang berbeda. Mereka dapat bertepatan pada harga sama; itu tidak berarti ada lima jumlah order yang pasti terpisah. Para trader dapat menggunakan level waktu sebagai kandidat tujuan, namun arah skenario perlu dibaca dari struktur dan konteks.

## Praktik · Periksa batas waktu dan status

Gunakan simulasi di atas; seluruh sesi yang ditanyakan dianggap lengkap.

1. PWH dari tabel minggu lalu? | 2523 | 2521 | 2530
2. PWL? | 2485 | 2477 | 2480
3. Pada EST, apakah candle M15 berlabel 08.45 masuk Asia range 09.00–13.00? | Tidak | Ya karena close 09.00 | Ya karena hari sama
4. High 2516 terjadi pada candle mulai 13.00 setelah Asia selesai. Nilai Asia High yang dicatat? | 2516 | 2512,40 | 2514,50
5. Jika hari terakhir yang valid sebelum Senin adalah Kamis karena Jumat libur, acuan PDH/PDL dari? | Jumat sintetis | Kamis selesai | Senin yang berjalan

<details>
<summary>Pembahasan periode</summary>

1. A · 2523 paling tinggi dari semua hari yang termasuk pekan sebelumnya.
2. B · 2477 paling rendah.
3. A · Candle itu seluruhnya sebelum jendela yang dihitung.
4. C · Nilai batas final tetap; high 2516 hanya membuktikan kunjungan pasca-sesi.
5. B · Gunakan sesi perdagangan terakhir yang lengkap, bukan bar buatan.

</details>

## Uji paham

1. Batas 17.00 NY pada EST setara jam berapa WITA keesokan harinya? | 05.00 | 17.00 | 06.00
2. Pada EDT, jendela ICT Asia 20.00–00.00 NY setara? | 08.00–12.00 | 09.00–13.00 | 20.00–00.00
3. Hari baru membentuk high lebih tinggi dari PDH, tetapi belum selesai. PDH berubah? | Tidak, hanya status kunjungannya | Ya menjadi close sekarang | Ya menjadi high sekarang
4. Salah satu candle aktif untuk periode sebelumnya hilang dan tidak ada sumber lengkap. Apa tindakan tepat? | Isi dengan harga tebakan | Tandai data belum lengkap | Gunakan high saat ini
5. Asia High akhir terjadi pada candle terakhir yang belum memiliki side kanan. Apakah ekstrem periode tetap sah setelah data periode lengkap? | Tidak karena bukan swing | Ya, ini ekstrem waktu, bukan syarat swing | Tidak karena close terakhir

<details>
<summary>Pembahasan</summary>

1. C/1 · WITA 13 jam di depan EST; 17 + 13 = 30, yaitu 06.00 esok.
2. A/3 · EDT berbeda 12 jam dari WITA.
3. A/1 · PDH adalah ekstrem hari sebelumnya yang sudah selesai.
4. B/2 · Data parsial tidak boleh diperlakukan sebagai ekstrem lengkap.
5. B/3 · Nilai maksimum interval lengkap tidak memerlukan konfirmasi swing tiga candle.

</details>

