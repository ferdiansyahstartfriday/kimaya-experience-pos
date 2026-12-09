# Impor data Zenwel Biz ke POS

Perintah satu pintu: `php artisan zenwel:impor <folder> [--branch=<nama folder>] [--tahap=semua|staging|bersih] [--dry-run]`

Rancangan skema dan aturan transformasi: [erd.md](erd.md). Temuan data: [inspection_report.md](inspection_report.md).

## Cara kerja (dua lapis)

1. **Staging** (`raw_<jenis>`): isi CSV disimpan apa adanya per cabang, per file. Aman diulang (file lama dihapus lalu dimuat ulang dalam satu transaksi per file).
2. **Bersih** (tabel POS): pelanggan, faktur + item + pembayaran + tip + komisi, belum lunas, void, agenda, riwayat poin. Semua bertanda `origin = 'zenwel'` (terkunci, tidak masuk Settlement, tidak menyentuh `point_ledger` maupun `stock_movements`). Aman diulang: faktur lewat nomor `ZW-<kode cabang>-<nomor Zenwel>`, agenda lewat `ZW-<kode>-<ref>`, pelanggan lewat Client ID, poin lewat `source_key`.

Setelah tahap bersih (bukan dry-run), laporan rekonsiliasi ditulis ke `storage/app/zenwel/reconciliation_<cabang>_<waktu>.md`. Selisih hanya dilaporkan, tidak dipaksa sama. Log ada di `storage/logs/zenwel/`.

## Menjalankan untuk cabang baru / data baru

1. Taruh ekspor CSV di satu folder per cabang (nama folder = nama cabang di log), **di luar repo**. CSV tidak boleh di-commit.
2. Isi nama lokasi persis seperti kolom `Location` di CSV:
   `UPDATE branches SET zenwel_name = 'Kimaya SPA Surabaya' WHERE code = 'SBY';`
   Tanpa ini tahap bersih berhenti dengan pesan "belum dipetakan".
3. Coba dulu: `php artisan zenwel:impor "<root>" --dry-run`. Staging hanya dibaca; tahap bersih jalan penuh lalu di-rollback, jadi angkanya nyata.
4. **Backup database dulu** (sebelum impor pertama di produksi): `mysqldump --single-transaction <db> > backup.sql`.
5. Jalankan sungguhan: `php artisan zenwel:impor "<root>" --branch="<nama folder>"`.
6. Baca laporan rekonsiliasi. Kolom "Selisih" harus "sama" kecuali komisi (selisih kecil karena pembulatan). Bagian "Perlu dilihat manusia" berisi hal yang perlu keputusan.

`<root>` boleh berisi CSV langsung (satu cabang) atau subfolder per cabang.

## Akun DB khusus impor (produksi)

Jangan pakai akun aplikasi. Buat akun terbatas, dan beri password lewat variabel lingkungan, bukan di file yang di-commit:

```sql
CREATE USER 'zenwel_impor'@'localhost' IDENTIFIED BY '<dari env/secret>';
GRANT SELECT, INSERT, UPDATE, DELETE ON kimaya.* TO 'zenwel_impor'@'localhost';
```

Isi `DB_USERNAME` / `DB_PASSWORD` sementara lewat env saat menjalankan (`DB_USERNAME=zenwel_impor php artisan zenwel:impor ...`), lalu hapus akun setelah cutover selesai.

## Aturan penting (hasil keputusan)

- Sumber penjualan utama = `salesitembydate`; file lain dipakai untuk validasi. Selisih dilaporkan.
- Penjualan tanpa telepon: pelanggan kosong ("Umum"). Nomor yang sama dipakai beberapa Client ID: telepon dikosongkan di yang kedua.
- Staf yang belum ada di POS dibuat nonaktif (termasuk "Kimaya Spa" generik). Metode bayar dan layanan yang tak dikenal dibuat nonaktif (layanan di kategori "Riwayat Zenwel").
- Refund Zenwel = faktur kredit: diimpor sebagai faktur void-refund (harga 0, net = jumlah refund).
- Tidak diimpor ke tabel bersih: absensi, kas, jam kerja, pergerakan stok (hanya di staging).
- Saldo poin sudah dimigrasi 30 Nov sebagai ledger `migration`; impor ini hanya mengisi riwayat (`zenwel_points`), jangan hitung dua kali.
- **Voucher** (keputusan 9 Des): hanya voucher berstatus Valid di `voucheroutstandingbalance` yang diimpor ke `voucher_codes`, dengan kode Zenwel apa adanya (reason `Riwayat Zenwel: <cabang>`). Service Voucher = tipe free_treatment dengan `uses_left` = sisa "Nx" (kolom baru, NULL = sekali pakai seperti biasa); Gift Voucher = tipe gift dengan `balance` = sisa saldo. Nama voucher dipetakan ke satu layanan POS bila jelas (mis. "Flash Sale TM 60"" = Traditional Massage 60"); paket/campuran diimpor TANPA batas layanan dan tercantum di laporan rekonsiliasi supaya CS membatasi manual. "No Expiry" menjadi 31 Des 2030. Template penampungnya nonaktif dan berawalan "Zenwel: ". Impor ulang tidak pernah menaikkan sisa dan tidak menghidupkan kode yang sudah dipakai/dibatalkan di POS.
