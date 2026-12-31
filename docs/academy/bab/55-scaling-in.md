# Bab 55 · Scaling In dan Averaging Down
<!-- scaling-in@3 -->
<!-- materi-saja -->
> Membedakan penambahan posisi terencana dari memperbesar kerugian.

Memiliki beberapa ticket BUY atau SELL tidak berarti risiko kecil. Semua volume dapat merugi secara bersamaan. **Averaging down** berarti menambah posisi saat harga bergerak melawan posisi awal. Rata-rata entry bisa menjadi lebih dekat kepada harga sekarang, tetapi eksposur total bertambah.

**Scaling in** dalam rencana demo berarti penambahan volume telah diatur, baik melalui beberapa harga isian yang sudah ditetapkan maupun setelah bukti struktur lanjutan. Tidak satu pun metode otomatis memperbaiki profit.

## 55.1 Hitung seluruh isian sekaligus

!illustration l7-scaling-price

Pada simulasi, rencana BUY A berisi 2 oz pada 2400; B berisi 1 oz pada 2398. SL bersama 2394. Risiko harga A = (2400 − 2394) × 2 = $12. Risiko harga B = (2398 − 2394) × 1 = $4.

!illustration l7-scaling-risk

Tambahkan biaya simulasi $0,30 per oz. Risiko A menjadi $12,60; B $4,30, sehingga total $16,90 jika semuanya terisi. Anggaran seluruh ide $20. Bila B dinaikkan menjadi 2 oz, total estimasi menjadi $21,20, melewati batas.

Rata-rata entry A+B = (2 × 2400 + 1 × 2398) ÷ 3 = 2399,33. Harga rata-rata turun dari 2400, namun risiko uang naik dari $12,60 menjadi $16,90. Jangan hanya memperhatikan rata-rata entry.

## 55.2 Kapan rencana penambahan perlu dibatalkan?

Sebelum ticket pertama, catat jumlah maksimal isian, ukuran tiap ticket, alasan penambahan, stop masing-masing, biaya dan kemungkinan semua pending order aktif bersamaan. Cancel isian yang belum terjadi jika alasan struktur sudah batal atau batas risiko berubah.

Floating profit tidak sama dengan uang yang sudah diamankan. Jika menambah saat posisi bergerak searah, tetap uji estimasi rugi seluruh posisi ke stop masing-masing. Jangan mengganti ukuran secara emosional, melakukan martingale untuk mengejar loss, atau membiarkan posisi tanpa batas risiko. Gap dan slippage dapat membuat kerugian melebihi angka simulasi.
