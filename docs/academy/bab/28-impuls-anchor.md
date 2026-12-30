# Bab 28 · Impuls dan pemilihan anchor
<!-- impuls-anchor@2 -->
> Pilih swing asal gerakan, garis struktur yang ditembus, dan ujung impuls. Ketiganya punya fungsi berbeda.

## Jangan mulai dari garis yang dipatahkan

Bayangkan kamu sedang membaca M15. Struktur lokal sebelumnya turun. Range konteks dari riwayat sebelumnya memiliki batas 2410 dan 2430. Kita ingin mengetahui apakah dorongan naik terbaru mengubah struktur lokal.

Lihat chart ilustrasi. B adalah swing high minor, D swing low berikutnya. E sudah selesai sebelum F muncul.

!chart 2418/2422/2410/2419 2419/2426/2418/2423 2423/2424/2416/2418 2418/2419/2413/2416 2416/2423/2415/2421 2421/2427/2420/2425.8 2425.8/2429/2424/2428 | pins=B:H,D:L,F:H,G:H

F sempat melewati high B tetapi tutup kembali di bawahnya. Ini sapuan atas, belum break berdasarkan aturan penutupan yang kita gunakan. G akhirnya tutup di atas high B. Bila B benar-benar swing yang melindungi struktur lokal bearish dan G punya dorongan yang memadai, peristiwa ini menjadi kandidat MSS bullish internal. Kalau dorongannya tidak cukup menurut model kita, jangan buru-buru menyebutnya MSS berkualitas.

Ada tiga titik untuk tujuan berbeda:

- **Garis break:** high B, 2426. Ini level yang ditembus.
- **Pangkal impuls:** low D, 2413. Ini swing asal dorongan yang mematahkan B.
- **Ujung impuls:** high G, 2429. Ini ekstrem sementara yang sudah diketahui.

Tarik Fibonacci dari D menuju G untuk mengukur dorongan naik lokal. Jangan mulai dari B: B adalah level break, bukan asal gerakan. Jangan pula menarik dari 2410 semata-mata karena itu low yang lebih jauh.

## Apakah ujung impuls sudah pasti?

Ketika G tutup, high 2429 belum tentu menjadi swing high terkonfirmasi; kita belum melihat candle di sebelah kanannya. Pengukuran itu masih sementara.

Jika setelah G muncul high yang lebih tinggi, model pengukuran impuls yang aktif dapat memperpanjang ujungnya selama pangkal belum invalid. Jika strategi membutuhkan swing terkonfirmasi, tunggu konfirmasi sebelum mengunci ujung. Jangan menggunakan ekstrem yang belum muncul, dan jangan memindahkan anchor hanya supaya FVG favorit berada di OTE.

## Cermin untuk dorongan turun

Sekarang lihat ilustrasi lain. Struktur internal sebelumnya naik; B adalah swing low yang relevan. D adalah swing high asal dorongan turun. Setelah candle E mengonfirmasi D, periksa F.

!chart 2485/2487/2482/2484 2484/2485/2480/2482 2482/2487/2481/2486 2486/2489/2485/2487 2487/2488/2482/2483 2483/2484/2478.5/2479.2 | pins=B:L,D:H,F:L

F tutup di bawah low B. Untuk mengukur dorongan turun, pilih D menuju F, bukan B menuju F. Pangkal berada di atas, ujung berada di bawah. Koreksi setelahnya bergerak naik dari ujung.

Penembusan searah tren sebelumnya disebut BOS; penembusan swing relevan yang berlawanan arah menjadi kandidat perubahan struktur. Kita tetap memeriksa displacement, konteks dan swing yang relevan, bukan hanya warna candle.

Range konteks H1 dapat tetap luas walaupun impuls M15 lebih kecil. Bab 26 membahas range konteks; bab ini mengukur dorongan lokal. Keduanya tidak harus berubah bersama.

## Praktik · Pilih ujung dan pangkal

Gunakan chart ini. Anggap B adalah high yang melindungi struktur bearish minor, lalu D terkonfirmasi ketika E tutup. F adalah candle percobaan dan G candle berikutnya.

!chart 2418/2422/2410/2419 2419/2426/2418/2423 2423/2424/2416/2418 2418/2419/2413/2416 2416/2423/2415/2421 2421/2427/2420/2425.8 2425.8/2429/2424/2428

1. Apakah F sudah close-break high B? | Ya karena wick melewati | Ya | Belum
2. Ketika G selesai, candle mana yang menjadi level break? | B | G | D
3. Candle mana yang menjadi pangkal impuls? | G | D | B
4. Panjang impuls sampai high G? | 3 | 16 | 19
5. Jika high baru 2431 baru muncul kemudian, apakah boleh dipakai pada replay yang berhenti di G? | Tidak | Ya karena kita tahu akhirnya | Ya

<details>
<summary>Periksa tiga titikmu</summary>

1. C · F close 2425,80 masih di bawah high B.
2. A · G menutup melewati high B, 2426.
3. B · D membentuk low asal dorongan, 2413, terkonfirmasi oleh E.
4. B · 2429 − 2413 = 16.
5. A · Gunakan ekstrem yang tersedia pada waktu pengamatan.

</details>

## Uji paham

1. Pada impuls turun, anchor asal berada di? | High asal gerak | Harga saat ini sembarang | Low ujung gerak
2. Apakah wick yang lewat garis tanpa close di luar membuktikan close-break? | Ya | Ya pada H1 saja | Tidak
3. Dari 2489 ke 2478,50 panjang dorongan turun? | 9 | 10,50 | 11,50
4. Bila range H1 dan impuls M15 berbeda, bagaimana menuliskannya? | Ukur terpisah menurut tujuan | Paksa sama | Hapus range H1
5. Apakah ujung impuls langsung terkonfirmasi sebagai swing saat candle penembus masih menjadi candle terakhir? | Ya | Belum, perlu candle berikutnya | Ya jika candle besar

<details>
<summary>Pembahasan</summary>

1. A/3 · Dorongan turun berawal dari atas.
2. C/1 · Syarat penutupan tidak terpenuhi.
3. B/3 · 2489 − 2478,50 = 10,50.
4. A/3 · Keduanya menjawab pertanyaan berbeda.
5. B/2 · Ekstrem yang baru terbentuk belum tentu swing terkonfirmasi.

</details>
