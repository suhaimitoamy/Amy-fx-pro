# Bab 76 · Funded Account dan Aturan Prop Firm

[Belajar](../ACADEMY_CURRICULUM.md) · Level 10 · Pendalaman dan sistem profesional · Funded account dan prop firm

## 1. Cara Kerja dan Model Bisnis Prop Firm

**Funded account** (akun *prop firm* berbasis evaluasi) memungkinkan seorang trader membayar biaya evaluasi untuk memperdagangkan modal simulasi perusahaan dengan pembagian profit (*profit split*) ketika lulus. Alur dasarnya terdiri dari tiga tahap:

1. **Membeli evaluasi (*eval phase*):** memilih ukuran akun (misalnya `100.000 USD`) dan jenis evaluasi (satu tahap atau dua tahap).
2. **Menyelesaikan target evaluasi:** mencetak target profit tertentu tanpa melanggar batas *daily drawdown* dan *max drawdown*.
3. **Tahap *funded*:** memperoleh akun baru dengan aturan risiko identik, tetapi profit yang dihasilkan dapat ditarik sesuai *profit split* perusahaan.

Dari sisi bisnis, pendapatan utama mayoritas *prop firm* berasal dari penjualan biaya evaluasi, sedangkan *payout* merupakan beban pengeluaran. Nilai utama bagi trader kompeten adalah **akses daya ungkit modal besar dengan risiko kerugian maksimal terkunci hanya sebesar biaya evaluasi**. Namun, *funded account* **tidak menciptakan *edge***; akun tersebut hanya memperbesar hasil dari sistem yang sudah terbukti bekerja. Karena itu, akun *prop firm* lebih cocok untuk trader di **Fase 2 menuju Fase 3**, bukan pemula Fase 1 yang belum memiliki sistem teruji.

## 2. Tiga Penyebab Utama Kegagalan Akun Funded

1. **Memperlakukan tahap *eval* dan *funded* secara berbeda:** bersikap disiplin saat evaluasi lalu tiba-tiba agresif ketika masuk *funded*, atau memaksakan entry saat evaluasi agar cepat lulus sehingga kebiasaan buruk terbawa ke tahap *funded*.
2. **Tidak memahami aturan *drawdown*:** banyak trader melanggar akun karena tidak membedakan *daily drawdown* (reset setiap hari berbasis saldo/ekuitas) dan *max drawdown* (statis vs *trailing*).
3. **Mentalitas lotre (*full port*):** menggunakan ukuran posisi ekstrem agar cepat lulus evaluasi. Walaupun sesekali kebetulan lolos, tanpa manajemen risiko akun *funded* tetap akan hancur.

## 3. Penyesuaian Risiko Sistem pada Akun Funded

Seluruh kerangka analisis XAU/USD (bias HTF, POI, konfirmasi M5, *circuit breaker* harian) sangat sesuai untuk lingkungan *funded account*. **Satu-satunya penyesuaian wajib adalah ukuran risiko per transaksi:**

- Jika pada akun pribadi risiko berada di `1%–2%`, turunkan pada akun *prop firm* menjadi **`0,25%–0,5%` per transaksi**.

Simulasi pengamanan pada akun `100.000 USD` dengan batas *daily drawdown* `3%` (`3.000 USD`) dan *max drawdown* statis `6%` (`6.000 USD`):

| Risiko per Transaksi | Nominal `1R` | Batas 2 Rugi Beruntun (*Circuit Breaker*) | Ketahanan ke *Max Drawdown* `6%` |
|---|---|---|---|
| **`0,25%`** | `250 USD` | `-500 USD` (`-0,5%`) | `24` kerugian beruntun |
| **`0,50%`** | `500 USD` | `-1.000 USD` (`-1,0%`) | `12` kerugian beruntun |
| **`2,00%`** (terlalu besar) | `2.000 USD` | **`-4.000 USD` (`-4,0%`, *breach* harian!)** | `3` kerugian beruntun |

## 4. Merealisasikan Profit dan Daftar Tanda Bahaya (*Red Flags*)

Apabila sudah mencetak keuntungan di tahap *funded*, biasakan **menarik profit secara berkala** untuk membangun *financial runway* dan modal pribadi. Membiarkan saldo menumpuk terlalu lama tanpa penarikan meningkatkan risiko penguapan keuntungan saat terjadi fase *drawdown*.

Sebelum memilih penyedia *prop firm*, periksa tanda bahaya berikut:

| Tanda Bahaya (*Red Flag*) | Risiko yang Harus Diwaspadai |
|---|---|
| **Diskon ekstrem tiada henti (`30%–40%`)** | Indikasi ketergantungan tinggi pada penjualan evaluasi baru untuk menutup biaya operasional |
| **Aturan tersembunyi atau berubah mendadak** | Larangan *news trading* mendadak, *profit cap*, atau syarat konsistensi yang menghambat penarikan |
| **Keluhan *payout* ditunda/ditolak** | Wajib dicek melalui ulasan independen komunitas (Discord, X, Trustpilot) sebelum membayar biaya |

## Praktik Mandiri · Audit Risiko dan Aturan Akun Prop Firm

Simulasi akun `50.000 USD` dengan *daily drawdown* `3%` (`1.500 USD`) dan *max drawdown* statis `6%` (`3.000 USD`). Nilai empat rencana berikut:

| Rencana | Tindakan |
|---|---|
| A | Merisikokan `0,5%` (`250 USD`) per transaksi dengan batas berhenti harian `2` rugi (`-1%`) |
| B | Merisikokan `1,5%` (`750 USD`) per transaksi pada evaluasi agar selesai dalam dua hari |
| C | Sudah profit `4.000 USD` di tahap *funded* dan langsung menarik bagian profit untuk dialihkan ke *runway* pribadi |
| D | Membeli akun dari penyedia dengan promo diskon `45%` terus-menerus tanpa membaca FAQ *drawdown* |

<details>
<summary>Periksa empat jawaban</summary>

1. **A → Aman dan disiplin:** batas 2 rugi beruntun hanya `-1%`, masih menyisakan ruang aman terhadap *daily drawdown* `3%` dan mampu menahan `12` rugi beruntun ke *max drawdown*.
2. **B → Terlalu agresif:** dua kerugian saja langsung menyentuh `-1.500 USD` (`3%`) dan melanggar *daily drawdown*.
3. **C → Tindakan sehat:** merealisasikan profit memperkuat *financial runway* dan menjaga tujuan jangka panjang menuju modal pribadi.
4. **D → Berisiko tinggi:** menggabungkan tanda bahaya diskon ekstrem dengan ketidaktahuan terhadap aturan *drawdown*.

Sasaran minimal tiga dari empat rencana.

</details>

## Uji paham Bab 76

**1.** Berapa batas risiko kerugian uang pribadi maksimal pada model evaluasi *prop firm*?

- **A.** Sebesar seluruh saldo nominal akun evaluasi.
- **B.** Terbatas pada biaya evaluasi yang dibayarkan.
- **C.** Dua kali lipat *max drawdown*.

<details>
<summary>Periksa 1</summary>

**B.** Trader tidak menanggung utang kerugian di luar biaya pembelian evaluasi.

</details>

**2.** Penyesuaian utama saat menjalankan sistem XAU/USD pada akun *funded* adalah...

- **A.** Menghapus penggunaan *stop loss*.
- **B.** Menurunkan risiko per transaksi menjadi sekitar `0,25%–0,5%` agar selaras dengan batas *drawdown*.
- **C.** Memaksa entry setiap jam agar terlihat aktif.

<details>
<summary>Periksa 2</summary>

**B.** Ukuran risiko yang konservatif melindungi akun dari pelanggaran batas harian selama fase kerugian wajar.

</details>

**3.** Mengapa tahap evaluasi dan tahap *funded* wajib diperlakukan sama persis?

- **A.** Karena kebiasaan yang dibangun saat evaluasi akan terbawa langsung ke tahap *funded* dengan aturan risiko yang sama.
- **B.** Karena tidak ada target pada kedua tahap.
- **C.** Karena ukuran akun selalu berkurang setengah di tahap *funded*.

<details>
<summary>Periksa 3</summary>

**A.** Disiplin konsisten di tahap evaluasi memastikan transisi yang stabil ketika profit mulai dapat ditarik.

</details>

**4.** Untuk siapa akun *funded* paling tepat digunakan?

- **A.** Pemula Fase 1 yang belum memiliki strategi dan jurnal.
- **B.** Trader Fase 2–3 yang sudah memiliki sistem dan *edge* teruji namun ingin memperbesar basis modal.
- **C.** Siapa pun yang ingin menguji keberuntungan tanpa analisis.

<details>
<summary>Periksa 4</summary>

**B.** Akun *funded* memperbesar skala *edge* yang sudah ada, bukan menciptakan keunggulan dari nol.

</details>

**5.** Salah satu tanda bahaya (*red flag*) utama dalam memilih *prop firm* adalah...

- **A.** Menyediakan penjelasan aturan *drawdown* yang jelas dan transparan.
- **B.** Diskon besar terus-menerus disertai keluhan penundaan atau penolakan *payout* di komunitas.
- **C.** Tidak menerapkan batas waktu evaluasi.

<details>
<summary>Periksa 5</summary>

**B.** Promo agresif berulang dan keluhan *payout* mengindikasikan risiko keberlanjutan operasional penyedia.

</details>

<details>
<summary>Catatan untuk perancang latihan dan pemeriksa materi</summary>

Adaptasi netral dan edukatif dari materi ICT Bootcamp Ep 28 (Funded Accounts & Prop Firms). Tidak memuat promosi merek tertentu; fokus pada manajemen risiko *drawdown* dan uji kelayakan aturan penyedia.

</details>
