# Bab 77 · Funded Account dan Prop Firm
<!-- akun-funded@3 -->
<!-- materi-saja -->
> Memahami perbedaan nominal akun, biaya, aturan evaluasi, dan ruang risiko yang sebenarnya.

Sebagian program proprietary trading (*prop firm*) menawarkan evaluasi dengan akun simulasi dan aturan tertentu. Setelah syarat terpenuhi, peserta mungkin mendapatkan akses program berikutnya atau pembayaran sesuai kontrak. Jenis akun dan ketentuan berbeda-beda; nominal di layar tidak otomatis menjadi uang milik peserta.

Periksa dokumen resmi penyedia yang berlaku saat keputusan dibuat. Pastikan jenis akun, biaya awal, syarat refund, batas rugi, aturan berita/overnight, ketentuan strategi, dan pembayaran dapat dipahami. Regulator Belgia FSMA mengingatkan bahwa sejumlah program prop trading ritel dapat mengenakan biaya evaluasi dan melibatkan transaksi simulasi. Peringatan itu bukan kesimpulan legalitas semua program di Indonesia.

## 77.1 Lantai kerugian statis

!illustration l10-funded

Gunakan contoh program fiktif. Nominal akun simulasi $50.000 dan batas total loss $5.000 dari nominal awal memberi lantai statis $45.000. Peserta tidak bebas kehilangan seluruh nominal akun. Persyaratan program nyata mungkin memiliki definisi batas berbeda dan dapat memasukkan kerugian mengambang serta biaya.

Selain batas total, program dapat menggunakan batas harian yang dihitung dari acuan tertentu dan diperbarui pada waktu menurut kontrak. Pahami apakah acuannya balance, equity, waktu reset, dan rumus untuk posisi terbuka. Jangan menganggap sebuah persentase berlaku pada semua penyedia.

## 77.2 Batas harian dan posisi yang masih terbuka

!illustration l10-floor

Dalam simulasi, lantai harian $48.300 lebih tinggi daripada lantai total $45.000. Equity kini $49.000, sehingga ruang ke batas terketat adalah $700. Jika posisi yang masih terbuka memiliki estimasi risiko tambahan $400 dari harga kini, ruang estimasi untuk risiko baru tinggal $300 sebelum cadangan biaya dan slippage. Risiko baru $500 tidak cocok.

Floating loss yang telah masuk ke equity jangan dikurangkan dua kali. Yang harus ditambahkan dalam perencanaan adalah risiko lanjutan posisi dari kondisi sekarang menuju batas atau stop yang direncanakan.

## 77.3 Trailing drawdown

!illustration l10-trailing

Pada contoh fiktif, lantai total mengikuti peak equity dikurangi $3.000. Ketika peak mencapai $53.000, lantai menjadi $50.000. Equity $49.900 berarti sudah melampaui batas menurut definisi ilustrasi. Nominal akun awal tidak berubah, tetapi lantai berubah.

Ada model trailing berbasis balance, equity, acuan akhir hari, atau pembatas kenaikan lantai tertentu. Jangan menyalin rumus ilustrasi ke akun berbayar tanpa memastikan kontraknya.

## 77.4 Baca kontrak sebelum mengeluarkan uang

Biaya evaluasi mungkin hilang apabila peserta gagal atau keluar sesuai ketentuan. Pembayaran profit dan keberhasilan evaluasi tidak dijamin. Tidak perlu mengambil evaluasi berbayar hanya karena modal pribadi terbatas; replay dan demo tetap dapat digunakan untuk menguji keterampilan. Biaya kebutuhan penting tidak boleh dipertaruhkan demi mengejar akses funded.

Rujukan edukasi: [FSMA — peringatan program prop trading ritel](https://www.fsma.be/en/warnings/fsma-warns-consumers-against-shadow-investment-game). Sebagai contoh bahwa aturan dapat berbeda antarprogram, lihat dokumen resmi [Trading Objectives](https://ftmo.com/en/trading-objectives/). Ini rujukan untuk belajar membaca definisi kontrak, bukan rekomendasi penyedia atau pembelian.
