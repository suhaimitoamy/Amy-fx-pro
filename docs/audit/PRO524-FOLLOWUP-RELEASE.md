# Amy FX Pro — tindak lanjut audit 27 Desember 2026

Cakupan: poin 2–7. Poin 1 sengaja tidak diubah sesuai keputusan Amy. Jangan mendiagnosis ulang, menghapus arsip, mengubah produk, atau menaikkan versi sebelum persetujuan rilis.

## Poin 2 — Sinkronisasi backend produksi

Bukti audit: domain produksi `amy-fx.vercel.app` berstatus READY dengan Git SHA `9ce16f40cc4ab1b14fec266a67f313d119f520e0` (pro.519); Android rilis pro.524; PWA sumber `42cf98ea7467122636d996f5623acc6e7baf9a9a`. Tujuh file server berubah di antaranya, termasuk evaluator alarm dan konteks pasar. Versi evaluator produksi lama masih mengevaluasi setup otomatis. Kode main sudah menonaktifkan setup baru dan mempertahankan alarm manual/posisi yang sudah ada.

Urutan rilis yang disarankan setelah persetujuan:
1. Selesaikan dan uji perubahan lokal; pisahkan migrasi SQL, fungsi Supabase, dan kode Vercel. Jangan memindahkan alias produksi ke sumber yang belum teruji.
2. Push commit final ke main sesuai perintah Amy. Verifikasi hash sumber. Jika Git auto-deploy tidak terjadi, buat deployment dari Git commit tersebut untuk proyek Amy FX; jangan redeploy build 519 yang lama. Simpan ID deployment sebelumnya untuk rollback.
3. Validasi deployment READY, commit exact, dan alias produksi. Jangan cetak variabel rahasia. Uji kontrak market observation (tidak ada entry/setup baru), pembacaan market tutup dan open, alarm manual serta data stale menggunakan fixture, public endpoints dengan GET read-only terbatas. Tidak memicu cron POST atau push nyata sebagai tes.
4. APK hanya dibump atas instruksi Amy. PWA dan backend harus bersesuaian dengan SHA/perubahan yang relevan, tanpa menganggap versionName APK sebagai identitas PWA.

## Poin 3 — Privasi backup pribadi

Cloud Sync pribadi harus menolak repo publik atau status privasinya tidak dapat dibuktikan, termasuk ketika visibilitas berubah setelah konfigurasi tersimpan. Pemeriksaan dilakukan lagi sebelum upload. Auto-sync lama membutuhkan persetujuan ulang agar snapshot yang telah dihapus pengguna tidak otomatis dibuat kembali. Sinkronisasi video publik tetap terpisah; Android dan PWA tidak menghapus data lokal.

## Poin 7 — Navigasi PWA dan relevansi berita

Jangan tambahkan tombol Dashboard mengambang pada modul yang memiliki navigasi kembali sendiri. Tetap sediakan fallback untuk halaman yang tidak memiliki navigasi. Filter Focus Gold menggunakan batas kata dan menolak ucapan hari raya yang bukan berita market; Semua tetap menampilkan seluruh feed. Berita market yang benar-benar terkait libur tetap dipertahankan.
