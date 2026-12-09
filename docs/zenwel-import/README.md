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
- **Voucher** (keputusan 9 Des, diperluas): SEMUA voucher dari `vouchersales` diimpor ke `voucher_codes` dengan kode Zenwel apa adanya (reason `Riwayat Zenwel: <cabang>`), ditambah kode yang hanya muncul di `voucherredemption` (dibeli sebelum rentang ekspor penjualan).
  - Status: Refunded = `cancelled`; sisa 0 = `used` (`used_sale_id`/`used_at` dari penukaran terakhir); sisanya `active` (Valid maupun Expired yang masih bersisa; kedaluwarsa dibaca dari tanggal).
  - Service Voucher = tipe free_treatment, `uses_left` = sisa "Nx" (NULL = sekali pakai); Gift Voucher = tipe gift, `balance` = sisa saldo. "No Expiry" menjadi 31 Des 2030.
  - Nama voucher dipetakan ke satu layanan POS bila jelas ("Flash Sale TM 60"" = Traditional Massage 60"); paket/campuran diimpor TANPA batas layanan dan tercantum di laporan supaya CS membatasi manual.
  - Pembayaran voucher di faktur Zenwel ditautkan ke kodenya (`sale_payments.voucher_code_id`) agar riwayat muncul di Cek voucher. Faktur yang memakai beberapa kode sekaligus tidak ditautkan (dilaporkan).
  - Pemilik: lewat pelanggan di faktur penjualannya; bila faktur tanpa telepon, dicocokkan lewat nama persis (satu pelanggan saja), atau dibuat pelanggan tanpa telepon bila nama tidak ada di mana pun. Nama yang cocok ke beberapa pelanggan berbeda tidak ditebak (dilaporkan).
  - Template penampungnya nonaktif dan berawalan "Zenwel: ". Impor ulang tidak pernah menaikkan sisa dan tidak menghidupkan kode yang sudah dipakai/dibatalkan di POS.
  - Kode voucher BARU yang dibuat POS memakai format Zenwel (8 karakter A-Z0-9). Kode lama `KEV-XXXX-XXXX` tetap valid.

## Ekspor final: rentang tanggal

Untuk `vouchersales`, `voucherredemption`, dan `voucheroutstandingbalance` pakai rentang tanggal LEBAR (mulai sebelum 2026, mis. 2024-01-01 s.d. hari cutover). Voucher yang dibeli sebelum rentang ekspor dan belum ditukar tidak akan terimpor. Laporan lain cukup rentang yang dibutuhkan.

## Uji lokal sebelum produksi

1. Taruh CSV baru di folder per cabang (di luar repo). Pastikan `branches.zenwel_name` terisi per cabang.
2. `php artisan zenwel:impor "<root>" --dry-run`, lalu jalankan sungguhan di DB lokal, dan buka `storage/app/zenwel/reconciliation_*.md`.
3. Cek: semua baris voucher "sama"; satu-satunya selisih wajar adalah komisi (pembulatan) dan faktur voucher multi-kode yang tidak tertaut.
4. Cek di aplikasi (login admin): Voucher > Cek voucher dengan satu kode tiap jenis (Service aktif, Gift aktif, terpakai, refund, kedaluwarsa); Kasir > masukkan kode Service dengan layanan yang cocok (harus bisa dipakai, tampil "sisa Nx"); profil pelanggan > daftar voucher.
5. Jalankan ulang impor yang sama sekali lagi: tidak boleh ada pelanggan/voucher bertambah dan sisa voucher tidak naik.
6. Baru di VPS: backup DB, impor dengan akun terbatas (lihat atas), baca rekonsiliasi.

## Pelanggan dan staf (`zenwel:master`)

Untuk ekspor halaman **Customers** dan **Staffs** Zenwel (bukan laporan): `php artisan zenwel:master --pelanggan="<Customers.csv>" --lama="<Customers ekspor sebelumnya>" --staf="<staffs.csv>" --cabang=SBY [--dry-run]`.

- Pelanggan dicocokkan lewat ID Zenwel, lalu HP. Berlaku untuk semua cabang (`branch_id` kosong) dan bukan member Kimaya Reserve (`member_id` tidak diisi); Membership ID Zenwel dan Note masuk ke catatan pelanggan.
- Pelanggan baru dapat saldo poin awal (`migration`). Pelanggan lama: dengan `--lama`, selisih poin (baru dikurangi lama) dicatat sebagai `adjust` satu kali per perubahan; tanpa `--lama` poin tidak disentuh. HP yang bentrok dengan pelanggan lain dikosongkan.
- Staf dicocokkan lewat nama di cabang `--cabang`: yang sudah ada hanya dilengkapi HP-nya (status TIDAK diubah, selisih status dengan Zenwel dilaporkan), yang belum ada dibuat sebagai terapis (aktif bila Appointments = enabled dan belum ada tanggal akhir kerja). "Kimaya Spa" (akun generik) dilewati.
- Aman diulang. `--dry-run` membatalkan semua perubahan.
