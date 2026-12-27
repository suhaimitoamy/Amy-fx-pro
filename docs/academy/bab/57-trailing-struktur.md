# Bab 57 · Structural trailing stop
<!-- trailing-struktur@1 -->
> Pindahkan batas proteksi hanya setelah struktur pengganti terbukti dan hanya ke arah yang memperketat risiko.

## Jangan memindah stop mengikuti setiap tick

Setelah TP1 tercapai dan sebagian posisi tetap terbuka, kamu mungkin ingin mengunci lebih banyak keuntungan. **Trailing stop** adalah mekanisme yang menyesuaikan stop ketika pergerakan mendukung posisi. Dalam *structural trailing*, kita memakai struktur baru sebagai acuan, bukan sembarang jarak dari harga berjalan.

Untuk BUY, contoh model menunggu:
1. Higher Low (HL) baru terkonfirmasi.
2. High di antara low lama dan low baru terkonfirmasi.
3. Close benar-benar melewati high tersebut, memberi bukti kelanjutan.
4. Stop kandidat = HL baru − buffer yang sesuai aturan.
5. Pilih hanya jika stop kandidat **lebih tinggi** dari stop aktif dan valid menurut aturan broker.

Untuk SELL, cerminnya: LH baru, low yang relevan, close ke bawah low, lalu stop kandidat = LH + buffer. Kandidat SELL hanya diterima jika lebih rendah daripada stop aktif. Arah "lebih ketat" berbeda karena stop BUY di bawah harga dan stop SELL di atas harga.

## Uji pada sebuah runner BUY

Stop aktif 2412,35. Setelah HL 2413,20 terkonfirmasi dan BOS naik terbukti, model menghitung dua alternatif buffer.

| Buffer | Kandidat stop | Keputusan |
|---|---:|---|
| 0,60 | 2412,60 | Naik 0,25, lebih ketat |
| 1,00 | 2412,20 | Turun 0,15, melebar |

Pada alternatif kedua, jangan menurunkan stop aktif. HL baru memang lebih tinggi, tetapi kandidat setelah buffer tidak memperketat proteksi. Jika broker tidak menerima posisi stop karena jarak order tidak sah, catat order belum berubah dan stop lama tetap aktif. Verifikasi hasil pemindahan setelah diajukan, bukan menebak dari garis yang digambar.

## Kapan HL sebenarnya diketahui?

Bayangkan runner BUY aktif setelah partial berhasil pada 14.30 WITA. Model trailing tertentu memulai pencarian struktur baru setelah waktu partial. M5 ilustratif:

!chart 2403.8/2404/2403/2403.2 2403.2/2403.7/2402/2403.5 2403.5/2405.2/2403.3/2404.3 2404.3/2404.5/2402.8/2403.3 2403.3/2405.4/2403.1/2404.9 2404.9/2406.2/2404.8/2405.8

Candle mulai 14.35 low 2402,00, kemudian high 14.40 sebesar 2405,20 terkonfirmasi ketika kanan 14.45 selesai. Low 14.45 = 2402,80 belum terkonfirmasi pada 14.50. Setelah candle kanan 14.50 tutup 14.55, dua low di sekitar 2402,80 adalah 2403,30 dan 2403,10. HL baru terkonfirmasi. Close 14.55 masih 2404,90, belum di atas 2405,20. Candle mulai 14.55 dan tutup 15.00 close 2405,80, baru mematahkan high 2405,20.

Jika buffer 0,60, kandidat stop 2402,20. Bila stop lama 2400,35, kandidat itu lebih protektif. Tidak boleh memberi tanggal pemindahan stop pada 14.45 hanya karena melihat seluruh rekaman sesudahnya.

Runner dapat terhenti sebelum mencapai TP2. Trailing menjaga posisi sesuai model tetapi kadang keluar lebih awal pada koreksi. Hasil akhirnya tergantung jalur harga dan biaya. Jangan menggeser stop jauh lagi ketika market mendekatinya, dan jangan menganggap trailing pasti mengunci profit jika gap/slippage terjadi.

## Praktik · Pilih hanya pergerakan searah perlindungan

Runner SELL dengan stop aktif 2502,00. LH baru 2500,40 terkonfirmasi, low di antaranya 2496,80. Harga telah close di bawah low tersebut. 

1. Buffer 0,60 memberi usulan stop SELL? | 2501,00 | 2499,80 | 2500,40
2. Dibanding stop aktif 2502,00, kandidat tersebut? | Tidak berubah | Lebih jauh | Lebih ketat
3. Kandidat lain buffer 2,00 memberi 2502,40. Keputusan? | Terima karena LH lebih rendah | Tolak karena melebar | Terima
4. LH baru diketahui tetapi belum terjadi close di bawah 2496,80. Apakah model trailing ini sudah lengkap? | Ya jika merah | Belum | Ya
5. Broker menolak perubahan. Apakah boleh menyatakan stop baru sudah aktif? | Ya jika direncanakan | Ya | Belum, stop lama masih harus diverifikasi

<details>
<summary>Pembahasan</summary>

1. A · SELL: LH+buffer =2501,00.
2. C · Stop SELL lebih rendah dari 2502,00.
3. B · Naik menjadi 2502,40 berarti memberi ruang rugi tambahan.
4. B · Model memerlukan bukti kelanjutan selain pivot.
5. C · Catatan harus membedakan usulan dan order aktif.

</details>

## Uji paham

1. Pada BUY, kandidat trailing baru diterima jika? | Lebih tinggi dari stop aktif dan syarat terpenuhi | Lebih rendah | Selalu sama
2. Pada SELL, usulan 103, stop aktif 102. Lebih ketat atau melebar? | Lebih ketat | Melebar | Sama
3. Swing kanan belum tertutup. Bolehkah mengunci HL baru? | Ya | Belum | Ya bila dekat TP
4. Sesudah HL terkonfirmasi, model ini meminta? | Close mematahkan high yang relevan | Lot tambahan | Warna hijau saja
5. Apakah trailing menghapus risiko slippage? | Ya | Ya jika sudah profit | Tidak

<details>
<summary>Pembahasan</summary>

1. A/1 · BUY memperketat proteksi ketika stop dinaikkan.
2. B/2 · SELL makin jauh jika stop dinaikkan.
3. B/3 · Bukti kanan belum lengkap.
4. A/1 · Kelanjutan harus terkonfirmasi sebelum pergeseran.
5. C/3 · Fill tetap mengikuti kondisi pasar.

</details>

