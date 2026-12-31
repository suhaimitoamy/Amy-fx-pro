# Bab 54 · Position Sizing dan Ukuran Lot
<!-- ukuran-posisi@3 -->
<!-- materi-saja -->
> Menentukan volume dari anggaran risiko uang, bukan tingkat keyakinan.

**Position sizing** menentukan berapa besar volume posisi yang akan digunakan. Urutan perencanaannya: tentukan batas uang risiko, pilih stop berdasarkan struktur, periksa jarak harga dan estimasi biaya, baru cari lot yang sesuai. Pada akun demo pun perlu disiplin agar latihan mendekati kondisi transaksi yang terukur.

## 54.1 Hitung lot dari uang

!illustration l7-lot-size

Ambil data simulasi akun USD dengan anggaran risiko $25. Untuk kontrak contoh emas 100 troy ounce per lot, perubahan harga $1 berarti perubahan P/L $1 per ounce.

Entry acuan 2400 dan stop 2398 berjarak $2 per oz. Estimasi biaya yang belum tercermin $0,35 per oz, sehingga risiko per oz $2,35. Jumlah ounce teoretis = 25 ÷ 2,35 = 10,6383 oz. Lot teoretis = 10,6383 ÷ 100 = 0,106383.

Jika minimum serta step volume 0,01 lot, bulatkan turun ke 0,10 lot, yaitu 10 oz. Estimasi rugi $23,50. Pembulatan naik ke 0,11 lot menjadi $25,85 dan melampaui anggaran.

## 54.2 Batas minimum volume

!illustration l7-lot-min

Andaikan batas rugi uang hanya $3. Jarak SL $4,20 per oz dan biaya $0,30 menghasilkan risiko $4,50 per oz. Dengan minimum 0,01 lot yang setara 1 oz pada spesifikasi simulasi, tidak ada ukuran sah yang dapat memenuhi anggaran. Catat rencana tidak layak.

Jangan menaikkan leverage atau mengubah SL agar dapat membuka volume minimum. Leverage memengaruhi margin yang ditahan, bukan jumlah rugi akibat jarak pergerakan harga pada volume tetap. Margin juga perlu diperiksa sebagai syarat terpisah.

## 54.3 Periksa spesifikasi simbol setiap broker

Spesifikasi XAU/USD dapat berbeda. Ukuran kontrak, mata uang akun, tick size, nilai tick, step/minimum volume, komisi, serta swap perlu diambil dari spesifikasi instrumen terkait. Angka 100 oz per lot dan step 0,01 di atas adalah asumsi pembelajaran, bukan semua akun.

Jika kontrak atau mata uang berbeda, hitung estimasi rugi pada mata uang akun menggunakan nilai perubahan harga sesuai spesifikasi. Harga stop bukan jaminan fill, maka risiko aktual bisa lebih besar. Rujukan pembacaan spesifikasi: Exness Help Center, Commodities dan Common Trading Terms.
