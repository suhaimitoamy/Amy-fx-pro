# Bab 30 · Range Reset dan Invalidasi
<!-- reset-range@4 -->
<!-- materi-saja -->
> Membaca kapan pengukuran lokal batal dan kapan range konteks harus ditinjau.

Setelah range ditandai, harga akan terus bergerak. Tugas mapping bukan memindahkan semua garis mengikuti harga yang sedang berjalan, melainkan mencatat peristiwa yang mengubah arti garisnya.

## 30.1 Wick keluar berbeda dengan close keluar

!illustration l4-reset-origin

Pada chart M15, range konteks 3521,487–3558,897 dan origin impuls naik 3540,145 telah diketahui. Candle 23.30 mencapai low 3538,599, menyapu di bawah origin tetapi menutup 3540,747, kembali di atas origin. Wick telah mengunjungi sisi luar origin; menurut model penutupan yang dipakai, belum close-break.

Candle 23.45 kemudian menutup 3537,700 pada 00.00, melewati origin ke bawah. Pengukuran impuls naik lama dibatalkan. Harga masih berada dalam range konteks yang lebih besar. Kita tidak otomatis mengganti batas besar hanya karena range lokal patah.

Dalam latihan ini, pengukuran impuls dibatalkan bila close menyentuh atau melewati origin ke arah lawan. Range konteks ditinjau saat close ketat di luar batas. Close tepat di batas bukan penutupan di luar. Ini konvensi analisis pembelajaran, bukan aturan universal penempatan atau pemicu Stop Loss.

## 30.2 Break range luar tidak langsung membentuk range pengganti

!illustration l4-reset-range

Candle M15 00.45 menutup 3519,836 pada 01.00, di bawah low konteks 3521,487. Ini bukti batas besar telah ditembus. Saat itu high asal yang relevan dapat dicari, tetapi low terakhir belum memiliki candle kanan untuk mengonfirmasi bahwa gerak sudah berakhir. Jangan memindahkan range lama ke setiap low yang baru muncul.

Simpan dua catatan: range lama sudah ditembus, serta range baru menunggu bukti. Riwayat Liquidity Pool yang sudah dikunjungi tidak kembali fresh hanya karena harga kembali ke dalam kotak lama.

## 30.3 Menandai pengukuran baru ketika bukti tersedia

!illustration l4-reset-new

Dalam gerakan M15 yang sama, low 3522,178 dipatahkan oleh dorongan dari high 3529,695. Pada close 02.15, low 3513,574 sudah memiliki candle kanan yang lebih tinggi. Dengan demikian pasangan 3529,695–3513,574 dapat digunakan sebagai pengukuran impuls turun lokal yang baru.

Jika ingin menetapkan range konteks mayor yang baru, nilai struktur di skala itu, bukan langsung menggantinya dengan pengukuran lokal ini. Perbedaan tersebut menjaga mapping tetap stabil tanpa menutupi perubahan internal.
