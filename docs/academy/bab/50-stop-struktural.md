# Bab 50 · Structural Stop Loss: tentukan titik salah
<!-- stop-struktural@1 -->
> Pilih batas invalidasi ide dari struktur, tentukan stop yang sesuai, dan bedakan pemicu order dengan penilaian close.

## Apa yang harus terjadi agar alasanmu tidak berlaku lagi?

Bayangkan kamu mempelajari posisi demo BUY. Ada zona 2406–2410. Harga bergerak turun menyapu low lokal sampai 2407,20, lalu re-entry, displacement dan close mematahkan swing high pemicu 2412 (sesuai contoh model). Harga entry direncanakan 2413. Kamu perlu tahu letak kondisi yang membuat alasan pembalikan lokal tidak utuh.

Jika ide transaksi didukung oleh low sapuan tersebut, harga di bawahnya dapat menjadi batas invalidasi menurut model. **Structural Stop Loss** adalah stop yang dihubungkan dengan titik salah yang relevan dalam struktur, bukan sekadar angka pips yang terasa nyaman.

Tiga garis punya pekerjaan yang berbeda:

| Garis | Harga simulasi | Peran |
|---|---:|---|
| LH yang ditembus | 2412 | Pemicu konfirmasi naik |
| Low asal dorongan | 2407,20 | Kandidat invalidasi struktur lokal |
| Tepi jauh POI M15 | 2406 | Batas area yang mungkin membatalkan tiket tertunda sesuai model |

Jika kamu menempatkan stop persis di level pemicu 2412, retracement yang justru diperbolehkan model dapat menyentuhnya. Sebaliknya menaruh stop jauh di bawah semua range HTF bisa membuat risiko besar tanpa sesuai skala eksekusi. Pilih acuan yang benar-benar mendasari ide. Dalam contoh BUY dari sapuan, low 2407,20 bisa menjadi acuan stop. Model penambahan buffer tertentu mungkin meletakkan order sedikit di bawahnya, misalnya 2406,70 (jarak buffer 0,50). Stop bukan persis harga alasan salah jika ada buffer; sebutkan keduanya.

!chart 2409/2410/2407.2/2408 2408/2411/2407.8/2410.8 2410.8/2413.5/2410.2/2413

## Kenapa SL tidak selalu 50 pips?

Posisi dengan entry 2413 dan stop 2406,70 punya jarak $6,30 per ounce. Jika pada broker tertentu satu pip emas didefinisikan $0,10, jaraknya 63 pip. Tetapi definisi pip/point berbeda antar simbol/platform; gunakan selisih harga asli dan spesifikasi kontrak agar tidak salah ukuran.

Pada setup lain entry 2413 dan low asal 2410, buffer sama 0,50, stop 2409,50. Jaraknya $3,50. Memaksakan SL 50 pips pada semua transaksi tidak menjaga risiko uang tetap, dan dapat menempatkan order di tempat yang tidak sesuai alasan transaksi.

Pertama tetapkan invalidasi sesuai struktur dan aturan yang dipakai. Kemudian perhitungkan buffer dan kondisi eksekusi. Terakhir hitung lot dari anggaran risiko. Bila jarak tersebut terlalu besar bagi lot minimum yang tersedia, keputusan yang sesuai ialah tidak membuka posisi, bukan menarik SL mendekati harga agar tiket bisa lolos.

## Hard stop, harga Bid/Ask dan slippage

Stop loss aktif membantu membatasi risiko ketika kamu tidak melihat chart, tetapi tidak menjamin harga fill persis. Pada banyak broker, BUY ditutup berdasarkan Bid dan SELL berdasarkan Ask. Spread melebar, gap, atau slippage dapat memicu order/menyebabkan hasil berbeda dari perhitungan. Verifikasi mekanisme simbol dan order yang dipakai.

Ada model struktur yang menunggu close untuk mengatakan ide analisis berubah. Tetapi stop loss order dapat terpicu intrabar. Itu dua proses berbeda; jangan berharap order aktif menunggu close candle jika aturan broker tidak demikian. Hindari “mental stop” tanpa rencana eksekusi; ia mudah berubah ketika kamu merasa market akan berbalik.

Begitu posisi dibuka, jangan melebarkan SL melawan arah untuk menghindari kerugian. Anggaran awal telah dihitung dari stop awal; menggeser lebih jauh meningkatkan potensi kerugian. Jika ada aturan pengelolaan yang menggeser stop ke arah perlindungan setelah bukti baru, itu dibahas tersendiri.

## Praktik · Cermin posisi SELL

Contoh SELL demo, entry 2500, swing high yang menopang perubahan 2504,20, zona SELL 2502–2505, pemicu break low 2501. Buffer simulasi 0,50.

1. Acuan struktur untuk SL menurut ide ini? | 2504,20 | 2500 | 2501
2. Dengan buffer simulasi, stop SELL berapa? | 2503,70 | 2505 | 2504,70
3. Jarak harga entry-stop? | 3,70 | 4,70 | 0,50
4. Harga menyentuh Ask stop intrabar. Apakah stop order pasti menunggu close H1? | Tidak | Ya | Ya jika candle merah
5. Jika lot minimum melebihi anggaran risiko dengan stop yang sah? | Abaikan SL | Tolak tiket | Geser SL sembarang

<details>
<summary>Pembahasan batas ide dan order</summary>

1. A · High yang menopang penurunan merupakan acuan lokal.
2. C · SELL menempatkan buffer di atas high: 2504,20+0,50.
3. B · 2504,70−2500=4,70.
4. A · Pemicu order mengikuti syarat harga broker, bukan analisis close.
5. B · Jaga risiko, jangan memaksa ukuran.

</details>

## Uji paham

1. Pada BUY, invalidasi yang terkait low asal biasanya mengarah ke stop di? | Bawah low sesuai model dan buffer | High target | Di atas entry
2. Harga masuk 100, stop BUY 97, jarak? | 97 | 3 | 100
3. Apakah stop aktif menjamin fill tepat? | Ya | Tidak | Ya tanpa spread
4. Saat rugi, SL digeser lebih jauh. Akibat? | Risiko berkurang pasti | Tidak ada perubahan | Risiko awal dapat meningkat
5. Ukuran posisi ditentukan setelah? | Menetapkan stop dan anggaran risiko | Memilih leverage tertinggi | Mengira target profit harian

<details>
<summary>Pembahasan</summary>

1. A/1 · Low asal merupakan batas skenario pada contoh bullish.
2. B/2 · 100−97=3.
3. B/3 · Gap dan slippage dapat mengubah fill.
4. C/3 · Jarak dari entry bertambah jika stop melebar.
5. A/2 · Risiko per unit berasal dari stop yang telah dipilih.

</details>

