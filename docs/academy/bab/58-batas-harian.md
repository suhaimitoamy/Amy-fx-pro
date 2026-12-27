# Bab 58 · Batas risiko harian dan circuit breaker
<!-- batas-harian@1 -->
> Hitung kerugian harian, transaksi aktif dan sisa anggaran; hentikan keputusan baru ketika batas yang disepakati tercapai.

## Mengapa setelah dua loss kamu ingin entry lebih besar?

Satu loss tidak berarti metode pasti buruk. Namun trader yang ingin segera mengembalikan kerugian hari itu dapat membuka terlalu banyak posisi, memperbesar lot, dan mengabaikan stop. Kerugian berikutnya membuatnya ingin mengejar lebih keras.

**Circuit breaker** adalah batas yang ditetapkan sebelum sesi untuk menghentikan pengambilan risiko baru. Kita bisa memilih batas uang/R harian, jumlah transaksi rugi, atau jeda setelah beberapa kerugian sesuai model yang diuji. Jumlah transaksi bukan jaminan disiplin; fungsinya menghindari eskalasi keputusan dalam satu hari.

Contoh aturan demo yang secara eksplisit ditetapkan: maksimal dua transaksi rugi yang telah selesai, atau kerugian bersih harian mencapai $40, mana yang lebih dahulu terjadi. Hari dicatat berdasarkan zona WITA; jika mengikuti kalender broker atau kontrak tertentu gunakan batas waktunya sesuai definisi. Angka contoh bukan saran untuk setiap akun.

| Posisi selesai | Hasil bersih | Akumulasi | Jumlah loss |
|---|---:|---:|---:|
| 09.20 | −$12 | −$12 | 1 |
| 11.10 | +$18 | +$6 | 1 |
| 13.40 | −$10 | −$4 | 2 |

Meskipun hari itu baru rugi $4 bersih, jumlah loss mencapai batas dua. Model terkunci. Satu kemenangan di tengah hari tidak menghapus riwayat loss. Jika model menggunakan batas uang saja, tidak harus terkunci pada jumlah yang sama; sebutkan aturan harian yang diuji.

## Posisi terbuka juga membawa risiko

Misalnya batas uang rugi bersih $40, akumulasi saat ini −$25. Sisa ruang terhadap batas = $15. Ada posisi yang masih terbuka dan dapat mengalami kerugian tambahan sekitar $8 bila stop terisi. Ruang untuk rencana baru menurut pendekatan konservatif tinggal sekitar $7. Jika tiket berikut membutuhkan risiko $10, tidak sesuai anggaran gabungan.

Perhitungan dapat dibedakan sebagai berikut:
- Hasil harian transaksi yang sudah ditutup, termasuk partial/runner yang digabung sesuai identitas dan perlakuan tanggalnya.
- Risiko posisi terbuka sampai stop dari acuan yang konsisten, dengan biaya yang belum tercermin.
- Risiko pending order yang dapat terisi bersamaan.
- Sisa batas yang tersedia untuk risiko berikutnya.

Jangan menghitung floating loss dua kali apabila batas dihitung dari equity berjalan. Bila menggunakan hasil realisasi sebagai dasar, tambahkan eksposur terbuka yang belum terealisasi sesuai definisi. Ingat slippage dan gap dapat melampaui estimasi; circuit breaker membatasi keputusan baru, bukan menjanjikan kerugian tidak pernah lebih besar.

## Jurnal satu posisi, bukan dua kemenangan

Satu BUY ditutup sebagian +$18,25; runner ditutup oleh stop baru dengan laba bersih +$9,45. Seluruh transaksi menghasilkan +$27,70. Meskipun alasan keluar runner tercatat "SL", hasil posisi gabungan positif. Jangan otomatis menghitung semua baris berlabel SL sebagai loss. Gabungkan fill parsial untuk statistik per transaksi. Jika fill melewati tanggal, tentukan pembukuan hasil harian dan identitas transaksi secara konsisten agar tidak menggandakan hasil.

Ambang peringatan dapat digunakan sebelum batas penuh. Pada contoh model yang memperingatkan ketika rugi bersih mencapai 70% dari $40, −$28 memicu peringatan. −$40 menutup izin risiko baru. Peringatan bukan kesempatan bernegosiasi menaikkan batas.

Bila batas tercapai, hentikan entry baru, pertahankan pengelolaan posisi sesuai rencana risiko sebelumnya, dan lakukan review saat emosi reda. Tidak perlu menyetor dana untuk memperbaiki hasil hari itu. Evaluasi catatan demo: aturan apa yang dipenuhi, apa yang dilanggar, dan apa yang akan diuji besok.

## Praktik · Catatan hari ini

Aturan demo: maksimum 3 loss atau kerugian bersih $30. Penutupan posisi berturut-turut: −$8, +$10, −$12, −$5. Tidak ada biaya tambahan di luar hasil yang sudah bersih.

1. Hasil bersih setelah empat transaksi? | −$25 | −$15 | +$15
2. Jumlah loss? | 2 | 4 | 3
3. Bolehkah membuka posisi baru menurut kedua batas? | Ya karena rugi <30 | Tidak, batas jumlah sudah dicapai | Ya bila lot kecil
4. Pada hari lain, realisasi −$20, batas $30, risiko posisi terbuka $6. Sisa konservatif untuk risiko baru? | $10 | $16 | $4
5. Posisi selesai partial +$6, runner −$8. Hasil gabungan? | −$2 | +$6 | +$14

<details>
<summary>Pembahasan dua penghitung</summary>

1. B · −8+10−12−5=−15.
2. C · Terdapat tiga posisi bersih negatif.
3. B · Salah satu batas tercapai, model berhenti.
4. C · 30−20−6=4.
5. A · 6−8=−2, satu posisi secara keseluruhan rugi.

</details>

## Uji paham

1. Kemenangan di tengah sesi menghapus jumlah loss sebelumnya pada model contoh? | Ya jika profit menutup semua | Tidak | Ya
2. Batas $40, peringatan 70% = rugi bersih berapa? | $28 | $40 | $14
3. Posisi belum ditutup semuanya. Apakah risiko tersisa perlu dipertimbangkan? | Ya | Hanya jika profit | Tidak
4. Circuit breaker terkunci. Keputusan ketika setup terlihat bagus? | Naikkan lot | Jangan membuka risiko baru | Abaikan aturan
5. Satu posisi partial +$12, runner +$3 lewat SL yang telah maju. Hasil posisi? | Loss karena label SL | Dua loss | Win bersih +$15

<details>
<summary>Pembahasan</summary>

1. B/1 · Hitungan posisi rugi tetap tersimpan.
2. A/3 · 0,70×40=28.
3. A/2 · Posisi dapat terhenti sebelum target, dan stop bisa slippage.
4. B/3 · Batas dibuat agar keputusan tidak dilonggarkan saat tergoda.
5. C/3 · Tanda exit tidak menggantikan hitungan hasil keseluruhan.

</details>

