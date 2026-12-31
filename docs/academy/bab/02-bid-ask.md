# Bab 02 · Bid, Ask, Spread dan Satuan Harga
<!-- bid-ask@3 -->
<!-- materi-saja -->
> Memahami harga dua sisi, spread dan satuan jarak harga.

Pada bab sebelumnya, kita telah memahami bahwa harga emas bergerak mengikuti perubahan permintaan dan penawaran. Namun, ketika melakukan transaksi melalui broker, terdapat dua harga yang perlu diperhatikan.

Memahami kedua harga ini penting karena pergerakan yang terlihat pada chart belum tentu menunjukkan harga yang digunakan saat membuka atau menutup transaksi.

## 2.1 Bid dan Ask

Dalam perdagangan, terdapat pihak yang bersedia membeli dan pihak yang bersedia menjual suatu aset.

**Bid** adalah harga yang tersedia bagi trader untuk menjual. Sementara itu, **Ask** adalah harga yang tersedia bagi trader untuk membeli.

Kedua harga tersebut ditampilkan pada waktu yang sama, tetapi nilainya umumnya berbeda. Harga Ask berada di atas harga Bid.

Dalam posisi BUY, transaksi dibuka dengan membeli pada harga Ask dan ditutup dengan menjual pada harga Bid.

Sebaliknya, dalam posisi SELL, transaksi dibuka dengan menjual pada harga Bid dan ditutup dengan membeli kembali pada harga Ask.

| Posisi | Harga pembukaan | Harga penutupan |
|---|---|---|
| BUY | Ask | Bid |
| SELL | Bid | Ask |

Harga pelaksanaan yang sebenarnya dapat berbeda dari harga yang terlihat sebelum transaksi dikirim, terutama ketika harga bergerak cepat.

!illustration bid-ask-flow

## 2.2 Spread

Selisih antara harga Ask dan harga Bid disebut **spread**.

**Spread = Ask − Bid**

Spread merupakan salah satu biaya yang perlu diperhatikan dalam trading. Ketika posisi baru dibuka dan harga belum bergerak, hasil sementara umumnya langsung negatif karena harga pembukaan dan harga penutupan berbeda.

Agar transaksi mencapai titik impas, perubahan harga yang menguntungkan posisi harus cukup untuk menutupi selisih tersebut serta biaya lainnya.

Lebar spread tidak selalu tetap. Spread dapat berubah mengikuti kondisi pasar, ketersediaan transaksi, dan kebijakan broker.

Semakin lebar spread, semakin besar jarak antara harga yang tersedia untuk membeli dan menjual.

## 2.3 Hubungan Bid dan Ask dengan Chart

Chart biasanya hanya menampilkan salah satu jenis harga. Pada grafik MT5 untuk banyak instrumen ritel, candle dibentuk berdasarkan harga Bid. Pada produk tertentu, grafik dapat menggunakan harga transaksi terakhir, yang disebut Last.

Karena itu, garis Ask mungkin tidak terlihat pada chart apabila pengaturannya belum diaktifkan.

Perbedaan tersebut penting saat membaca posisi BUY dan SELL. Posisi SELL ditutup menggunakan harga Ask, sehingga harga yang digunakan untuk menutupnya dapat berbeda dari harga candle Bid yang sedang terlihat.

!illustration spread-chart

## 2.4 Point, Pip dan Tick Size

Perubahan harga dapat diukur menggunakan beberapa satuan. Tiga istilah yang sering digunakan adalah point, pip dan tick size.

**Point** merupakan satuan perubahan pada digit harga terakhir yang ditampilkan oleh platform.

**Pip** adalah satuan yang digunakan untuk menyatakan jarak perubahan harga. Nilai pip bergantung pada konvensi instrumen dan broker yang digunakan. Sebagian materi Academy lama menggunakan sebutan satu pip untuk perubahan 0,10 dolar per troy ounce, tetapi itu hanya konvensi latihan. Ukuran pip pada spesifikasi broker dapat berbeda; spesifikasi XAUUSD standar Exness menyatakan 0,01 dolar per troy ounce. Untuk menjaga konsistensi, gunakan jarak harga asli dalam USD per troy ounce dan periksa ukuran pip pada spesifikasi simbol sebelum mengonversinya.

**Tick size** merupakan langkah perubahan harga minimum yang berlaku untuk suatu instrumen. Nilainya dapat berbeda dari point.

Ketiga satuan tersebut digunakan untuk mengukur jarak perubahan harga, bukan secara langsung menunjukkan jumlah keuntungan atau kerugian dalam uang.

## 2.5 Jarak Harga dan Nilai Transaksi

Jarak perubahan harga merupakan salah satu unsur yang menentukan hasil transaksi. Unsur lainnya adalah ukuran posisi yang dimiliki.

Semakin besar ukuran posisi, semakin besar pengaruh setiap perubahan harga terhadap keuntungan maupun kerugian.

Untuk mengetahui hasil transaksi secara tepat, jarak harga harus diperhitungkan bersama ukuran kontrak, jumlah posisi dan biaya yang berlaku.

Pada bab berikutnya, kita akan mempelajari ukuran transaksi melalui konsep **lot, leverage, margin, balance dan equity**.
