# Bab 54 · Position sizing: menghitung lot dari risiko
<!-- ukuran-posisi@1 -->
> Turunkan ukuran posisi dari batas kerugian uang, jarak stop dan spesifikasi kontrak; tolak order jika ukuran minimum melebihi batas.

## Mulai dari uang yang sanggup kamu risikokan

Kalau kamu baru belajar, mungkin terbiasa membuka 0,01 lot karena itu angka terkecil. Lalu saat merasa yakin, kamu membuka 0,05 atau 0,10. Ukuran lot sebenarnya harus mempunyai alasan yang terukur, bukan sekadar keyakinan terhadap arah.

Dalam latihan demo, tentukan anggaran risiko uang sebelum memutuskan lot. Misalnya saldo/equity dasar $1.000, kamu mengetes sebuah aturan simulasi 1% dari equity saat awal sesi. Anggaran risiko $10. Angka 1% di sini hanya contoh matematika, bukan rekomendasi untuk tiap orang. Jika equity dasar berubah, anggaran mengikuti aturan yang ditetapkan sebelumnya; bukan bertambah saat ingin menebus rugi.

Sekarang contoh terpisah: akun USD, anggaran $25. Rencana BUY emas di harga referensi 2400, SL 2398. Selisih $2 per ounce. Estimasi friksi yang belum tercermin dalam harga $0,35 per ounce ketika stop terisi. Risiko per ounce = $2,35.

Berapa ounce yang dapat ditanggung oleh anggaran $25?

25 ÷ 2,35 ≈ 10,6383 ounce.

Pada kontrak hipotetis 100 ounce per lot, bagi lagi dengan 100 = 0,106383 lot. Jika broker menetapkan minimum 0,01 dan kelipatan 0,01, ambil **0,10 lot**, bukan 0,11.

!sim position-size

| Lot | Jumlah ounce | Estimasi risiko uang |
|---|---:|---:|
| 0,10 | 10 | $23,50 |
| 0,11 | 11 | $25,85 |

Pembulatan ke 0,11 meningkatkan risiko melebihi anggaran. Karena itu bulatkan ke bawah ke step volume sah, lalu cek ulang. Rumus contoh ini:

- Anggaran risiko = equity dasar × persentase yang dipilih (atau anggaran tetap menurut SOP).
- Risiko per unit = jarak stop harga × nilai perubahan per unit + biaya yang belum masuk.
- Jumlah unit = anggaran risiko ÷ risiko per unit.
- Lot = jumlah unit ÷ unit per lot, lalu pembulatan turun.

Pada contoh emas USD tadi nilai perubahan $1 per ounce per perubahan harga $1. Jika broker mendefinisikan ukuran kontrak, tick value, mata uang akun atau biaya berbeda, hitung sesuai spesifikasi kontrak. Jangan menebak pip value dari jumlah digit.

## Jika 0,01 lot pun terlalu besar

Contoh anggaran $3, jarak stop $4,20 per ounce dan tambahan biaya $0,30. Risiko per ounce $4,50. Pada kontrak 100 oz per lot, 0,01 lot setara satu ounce, sehingga risiko minimum sekitar $4,50. Anggaran $3 hanya menampung 0,6667 ounce atau 0,006667 lot. Jika minimum broker 0,01, tidak ada ukuran yang memenuhi anggaran.

Keputusan dalam sistem ini adalah tidak membuka posisi. Jangan mengganti stop struktural menjadi lebih dekat, meningkatkan risiko, atau menaikkan leverage karena merasa "sayang kesempatan." Leverage tidak menurunkan risiko dari jarak harga ketika ukuran posisinya sama.

Margin perlu diperiksa **setelah** ukuran yang berbasis risiko diperoleh. Bisa saja posisi lolos perhitungan risiko tetapi margin tidak cukup. Kalau tidak cukup, kembali pilih ukuran sah yang lebih kecil jika sesuai model, atau tolak. Ingat estimasi risiko bukan jaminan maksimum karena biaya aktual dan fill dapat menyimpang.

## Praktik · Dari uang ke volume

Kontrak ilustratif 100 oz per lot, minimum dan step 0,01, akun USD. Anggaran risiko $15, jarak stop $2,50, friksi belum masuk $0,50 per oz.

1. Risiko per ounce? | $2,50 | $15 | $3,00
2. Kapasitas unit? | 5 oz | 0,05 oz | 0,5 oz
3. Volume sesuai kontrak? | 5 lot | 0,05 lot | 0,50 lot
4. Estimasi risiko volume tersebut? | $1,50 | $15 | $150
5. Jika anggaran diturunkan menjadi $2, apakah lot minimum 0,01 layak pada risiko $3 per oz? | Tidak | Ya | Ya dengan leverage tinggi

<details>
<summary>Ikuti satuan</summary>

1. C · 2,50+0,50=3,00 USD per ounce.
2. A · $15÷$3/oz=5 oz.
3. B · 5÷100=0,05 lot.
4. B · 5 oz ×$3/oz=$15.
5. A · 0,01 lot=1 oz, estimasi risiko $3, melampaui $2.

</details>

## Uji paham

1. Jika stop diperlebar sebelum entry tetapi anggaran tetap, volume yang memungkinkan umumnya? | Selalu sama | Lebih kecil | Lebih besar
2. Kontrak 100 oz per lot. 0,03 lot setara? | 0,03 oz | 30 oz | 3 oz
3. Perhitungan mentah 0,106 lot, step 0,01, mana pembulatan sesuai batas risiko? | 0,12 | 0,10 | 0,11
4. Apakah margin cukup otomatis berarti anggaran risiko cukup? | Tidak | Ya jika cent | Ya
5. Jika tidak ada langkah volume sah yang memenuhi anggaran? | Tolak order | Buka lot minimum tanpa cek | Melebar risiko

<details>
<summary>Pembahasan</summary>

1. B/1 · Risiko per unit besar berarti jumlah unit yang mampu ditanggung lebih kecil.
2. C/1 · 0,03×100=3.
3. B/1 · Pembulatan turun ke step.
4. A/2 · Margin dan risiko berbeda.
5. A/2 · Jangan melampaui anggaran untuk memaksa posisi.

</details>

