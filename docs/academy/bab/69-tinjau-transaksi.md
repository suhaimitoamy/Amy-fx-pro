# Bab 69 · Trade review: menilai rekaman transaksi
<!-- tinjau-transaksi@1 -->
> Bandingkan keputusan yang dicatat sebelum entry dengan bukti yang ada, pisahkan kesalahan proses dari hasil dan cari satu perbaikan yang dapat diuji.

## Mengapa kita harus melihat kembali keputusan yang merugikan?

Pernah menutup trade rugi, lalu merasa seluruh analisis yang dilakukan pasti keliru? Atau sebaliknya, mendapat profit besar sehingga segala cara entry terasa benar? Kedua kesimpulan itu tidak selalu tepat. Review yang berguna tidak dimulai dari hasil uang. Dimulai dari apakah keputusan sesuai informasi dan aturan pada saat itu.

Ambil satu transaksi milikmu di akun demo atau Replay. Jika menggunakan kasus historis nyata, simpan sumber candle, simbol dan timeframe, tanggal, quote yang dipakai, log entry/exit serta biaya. Satu tangkapan layar tanpa timestamp bukan bukti fill. Jangan mengarang angka atau menyebut ilustrasi sebagai transaksi riil. Untuk aktivitas pribadi yang sensitif seperti saldo atau bukti akun, simpan di jurnal pribadi, tidak perlu dibagikan.

## Empat tahap review

1. **Sebelum entry:** apa bias, range, target, area dan pemicu yang sudah tersedia? Apakah market dan data sehat?
2. **Saat keputusan:** apakah harga benar-benar masuk zona, trigger close sah, risiko serta RR sesuai rencana? Jika order limit, apakah ada bukti fill?
3. **Saat posisi berjalan:** apakah kamu mematuhi stop, partial, trailing dan batas risiko? Apakah menambah posisi di luar rencana?
4. **Sesudah keluar:** apa alasan exit, hasil bersih dan R? Apa satu hal yang perlu diuji berikutnya?

Jangan menggunakan high/low yang baru terlihat setelah posisi keluar untuk menilai bahwa keputusan saat entry sudah mengetahui hasilnya. Bila perlu, replay ulang dengan chart berhenti tepat sebelum keputusan.

## Dua transaksi simulasi

Aturan yang telah ditetapkan: tunggu sentuhan POI dan close MSS dengan displacement; risiko maksimum $10 per ide, no averaging reaktif. Kedua kasus berikut adalah rekonstruksi **pendidikan hipotetis**, bukan catatan profit siapa pun.

| Pemeriksaan | Transaksi A | Transaksi B |
|---|---|---|
| Bias besar | Sejalan | Sejalan |
| Kontak POI | Terbukti | Belum |
| Trigger | Close MSS + displacement lulus | Harga berjalan naik, belum close |
| Risiko | $10 | Diperbesar menjadi $20 |
| Hasil bersih | −$10 | +$26 |

A terkena stop akibat market bergerak melawan skenario. Bila semua kondisi yang telah diperiksa sesuai SOP, ia merupakan eksekusi yang patuh dengan hasil rugi. B menang kali ini tetapi mengandung dua pelanggaran yang bisa meningkatkan risiko di masa depan. Jika mencatat B sebagai bukti strategi sukses, kita mencampur hasil sistem dengan keputusan di luar sistem.

Review juga berlaku untuk transaksi **missed** yang mungkin akan profit seandainya masuk. Jika aturan meminta retracement pada harga 100 dan harga terendah hanya 100,10 sebelum mencapai target, keputusan tidak entry tetap sesuai SOP. Jangan menghitung profit imajiner atau mengejar posisi sesudah fakta.

## Dari review ke satu perbaikan

Misalkan dalam 10 trade demo, empat kali kamu salah memakai swing yang belum terkonfirmasi. Jangan sekaligus menambah lima indikator atau mengganti metode. Tulis masalah yang dapat diamati: "saya menandai LH sebelum candle kanan tutup". Buat latihan lima contoh khusus swing/pemicu sebelum kembali ke replay sistem penuh. Lalu ukur apakah kesalahan itu berkurang.

Jika justru semua transaksi patuh tetapi hasil bersih buruk dalam sampel cukup, evaluasi apakah aturan memiliki expectancy yang memadai setelah biaya, dan lakukan perubahan terpisah yang jelas untuk uji berikutnya. Jangan mengubah sistem per transaksi.

## Praktik · Nilai dua keputusan baru secara blind

Lembar berikut berbeda dari contoh A/B. Semua angka merupakan ilustrasi pendidikan. Bayangkan replay berhenti tepat ketika masing-masing keputusan dibuat. Rencana yang ditulis sebelum sesi: POI M15 harus disentuh, MSS M5 harus close disertai displacement, risiko maksimal $8 per ide, serta entry pada retracement yang ditentukan.

| Bukti saat keputusan | Transaksi C | Transaksi D |
|---|---|---|
| Bias H1 | Bearish | Bearish |
| Sentuhan POI | Terbukti | Terbukti |
| Trigger M5 | Wick menembus swing; candle close kembali ke atas | Close bearish di bawah swing; displacement jelas |
| Entry | SELL langsung ketika wick menembus | SELL pada retracement yang direncanakan |
| Risiko yang direncanakan | $8 | $8 |
| Bukti fill | Log fill tersedia | Log fill tersedia |

Hasil profit/loss disembunyikan sampai kamu mengunci pilihan. Fokus pada proses terlebih dahulu.

1. Bukti mana yang memenuhi trigger rencana? | C saja | D saja | Keduanya karena POI disentuh
2. Mana yang melanggar tipe entry yang telah ditentukan? | C karena masuk langsung pada wick | D karena menunggu harga | Keduanya karena risiko sama
3. Tanpa melihat hasil transaksi, bagaimana status D? | Kondisi entry patuh; hasil masih belum diketahui | Pasti menghasilkan profit | Belum dapat dinilai sama sekali
4. Jika C akhirnya profit dan D terkena stop, mana yang dicatat sebagai sampel patuh? | C karena profit | Keduanya karena fill tersedia | D karena memenuhi rencana
5. Bagaimana menguji apakah pelanggaran C berulang? | Ubah seluruh aturan MSS berdasarkan hasil C | Kumpulkan sampel pemicu close vs wick dan catat kepatuhan sebelum melihat hasil | Hanya review transaksi profit

<details>
<summary>Buka hasil dan pembahasan setelah menjawab</summary>

1. B · D menunjukkan close dan displacement. C menyentuh POI dan menembus dengan wick, tetapi itu belum memenuhi trigger spesifik yang direncanakan.
2. A · C masuk segera pada wick, bukan retracement yang ditentukan. Menunggu seperti D justru sesuai aturan. Besar risiko saja tidak menilai tipe entry.
3. A · D memenuhi proses yang terlihat sejauh ini; hasil dan pengelolaan posisi belum tersedia, jadi tidak boleh dinyatakan pasti profit atau dinilai sepenuhnya.
4. C · Hasil simulasi yang dibuka: C +$12, D −$8. D adalah sampel patuh pada tahap entry; C dipisahkan sebagai pelanggaran meskipun menang. Fill bukan bukti kepatuhan.
5. B · Data pemicu close vs wick memungkinkan perbandingan kesalahan sebelum outcome diketahui. Mengubah seluruh model dari satu kejadian atau memilih pemenang saja menimbulkan bias seleksi.

</details>

## Uji paham

1. Dua trade memiliki screenshot akhir. Bukti tambahan mana paling berguna? | Log fill, waktu, quote dan chart saat keputusan | Hasil bersih dan screenshot akhir saja | Rangkuman bias yang ditulis sesudah exit
2. Harga mendekati limit tapi tidak menyentuhnya menurut quote fill broker. Tidak ada fill. Bagaimana mencatatnya? | Anggap SL sebesar risiko rencana | Hitung P/L berdasarkan target kemudian | Tidak ada transaksi terisi; catat peluang terlewat
3. Dalam 10 pengulangan, empat entry terjadi sebelum swing terkonfirmasi. Tindakan awal? | Latih identifikasi swing terkonfirmasi dan ukur kesalahan lagi | Ubah timeframe dan indikator sekaligus | Longgarkan trigger untuk seluruh sesi
4. Trade patuh dengan loss. Sampel masih kecil. Bagaimana evaluasinya? | Ubah SOP sebelum transaksi berikutnya karena loss | Catat eksekusi patuh dan loss; lanjutkan pengumpulan sampel | Nilai hanya kepatuhan dan abaikan hasil bersih
5. Bolehkah melabeli contoh sintetis sebagai transaksi riil tanpa log fill? | Ya, bila harga sesuai data historis | Tidak, label sumber harus jujur | Ya, bila arah chart mirip kejadian nyata

<details>
<summary>Pembahasan</summary>

1. A/1 · Log dan chart pada waktu itu membantu memeriksa keputusan serta eksekusi; gambar akhir dan bias retrospektif tidak cukup membuktikan informasi yang tersedia di awal.
2. C/2 · Tanpa fill tidak ada P/L. Target yang dicapai kemudian dan risiko yang direncanakan adalah informasi simulasi, bukan hasil transaksi.
3. A/3 · Perbaiki satu keterampilan yang terukur. Mengganti banyak faktor bersamaan membuat sulit mengetahui apa yang benar-benar membantu.
4. B/2 · Proses dan outcome perlu dicatat terpisah. Satu loss tidak membuktikan SOP gagal, tetapi data hasil tetap penting untuk expectancy.
5. B/1 · Kemiripan chart atau harga historis tidak membuktikan kejadian fill. Ilustrasi harus disebut ilustrasi; transaksi riil memerlukan bukti.

</details>
