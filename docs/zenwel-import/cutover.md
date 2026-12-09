# Cutover impor Zenwel ke produksi (per cabang)

Landasan: uji lokal dulu dengan data Zenwel nyata, pastikan rekonsiliasi cocok, baru produksi. Surabaya sudah lolos lokal (10 Des 2026): 17 dari 19 pos sama; sisanya komisi Rp9 (pembulatan) dan 54 faktur voucher multi-kode yang tidak bisa dipasangkan.

Semua perintah di VPS dijalankan oleh pemilik server (bukan Claude). Impor aman dijalankan walau POS sudah dipakai: data Zenwel bertanda `origin = 'zenwel'`, terkunci, dan tidak menyentuh transaksi, poin, maupun stok POS.

## 0. Siapkan di laptop
1. Folder ekspor final per cabang, di luar repo: `Data Laporan Kimaya <Cabang>` berisi 14 laporan wajib (lihat README) dan, untuk pelanggan/staf, `Customers.csv` + `staffs.csv`.
2. `npm run build` (frontend) dan pastikan `php artisan test` lolos.
3. `git push origin main` (banyak commit lokal belum di-push).

## 1. Cadangkan (WAJIB)
```
mysqldump --single-transaction <nama_db> > backup-sebelum-zenwel.sql
```
Cek baris terakhir `Dump completed`. Salin ke laptop.

## 2. Deploy kode
Ikuti DEPLOY.md: scp `build` ke `public/build_new`, `git pull`, `composer install --no-dev -o`, `php artisan migrate --force` (menambah tabel `raw_*`, `zenwel_points`, kolom `uses_left`, `origin`, dan lainnya), tukar build secara atomik, lalu `php artisan route:clear && php artisan route:cache && php artisan view:clear`. Jangan `npm run build` langsung di VPS.

## 3. Salin CSV ke VPS (di luar repo)
```
scp -r "Data Laporan Kimaya Surabaya" <user>@<vps>:/root/zenwel/
```
Pastikan tidak masuk ke folder repo (CSV tidak boleh di-commit).

## 4. Petakan cabang
```
UPDATE branches SET zenwel_name = 'Kimaya SPA Surabaya' WHERE code = 'SBY';
```
Nilainya harus persis seperti kolom `Location` di CSV.

## 5. Coba dulu (dry-run), lalu sungguhan
```
php artisan zenwel:impor "/root/zenwel" --dry-run
php artisan zenwel:impor "/root/zenwel"
```
Jalankan lewat `screen`/`nohup` karena VPS 1 vCPU bersama dan impor bisa memakan beberapa menit. Baca `storage/app/zenwel/reconciliation_*.md`: semua baris "sama" kecuali komisi (pembulatan) dan faktur voucher multi-kode.

## 6. Pelanggan dan staf
```
php artisan zenwel:master --pelanggan="/root/zenwel/Customers.csv" --lama="<Customers ekspor 30 Nov>" --staf="/root/zenwel/staffs.csv" --cabang=SBY --dry-run
php artisan zenwel:master --pelanggan="/root/zenwel/Customers.csv" --lama="<Customers ekspor 30 Nov>" --staf="/root/zenwel/staffs.csv" --cabang=SBY
```
`--lama` hanya dipakai bila saldo poin produksi memang berasal dari ekspor itu (selisih poin dicatat sebagai `adjust`). Tanpa `--lama`, poin pelanggan lama tidak disentuh.

Pelanggan akun Zenwel lain (mis. Kimaya Jabodetabek, 2 file `Customers Kimaya jabodetabek (1).csv` dan `(2).csv`, tanpa kolom cabang): jalankan `zenwel:master` sekali per file, tanpa `--staf` dan `--lama` (semua pelanggan baru, cabang dikosongkan = semua cabang, poin jadi saldo awal). Nomor telepon yang sudah dipakai pelanggan lain dikosongkan dan nomor aslinya ditulis di catatan pelanggan (`Telepon Zenwel ... dipakai pelanggan lain`).
```
php artisan zenwel:master --pelanggan="/root/zenwel/Customers Kimaya jabodetabek (1).csv" --dry-run
php artisan zenwel:master --pelanggan="/root/zenwel/Customers Kimaya jabodetabek (1).csv"
php artisan zenwel:master --pelanggan="/root/zenwel/Customers Kimaya jabodetabek (2).csv"
```

## 7. Cek hasil di aplikasi
- Voucher > Cek voucher: satu kode tiap jenis (service aktif, gift aktif, terpakai, refund, kedaluwarsa).
- Kasir: kode service dengan layanan yang cocok harus bisa dipakai dan tampil "sisa Nx".
- Analitik: Faktur belum lunas = jumlah di rekonsiliasi; Penjualan 4-10 Des cocok dengan dashboard Zenwel (Beranda POS menghitung faktur lunas + belum lunas seperti Zenwel; laporan Analitik hanya yang lunas).
- Jalankan perintah impor yang sama sekali lagi: jumlah pelanggan, faktur, agenda, voucher tidak boleh bertambah.

## Cabang lain
Ulangi langkah 0, 3-7 per cabang dengan folder terpisah. Nama lokasi tiap cabang di CSV harus dipetakan ke `branches.zenwel_name`.

## Pemulihan
Bila ada yang salah: pulihkan dari `backup-sebelum-zenwel.sql`. Data Zenwel terpisah (`origin = 'zenwel'`), jadi sebelum POS dipakai pemulihan tidak mengorbankan transaksi POS; sesudah POS dipakai, pulihkan hanya setelah memastikan transaksi POS baru tidak hilang.
