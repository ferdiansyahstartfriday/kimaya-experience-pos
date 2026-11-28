# Rencana deploy Kimaya Experience POS

Status: RENCANA, belum ada yang dijalankan di server. Ditulis 28 Nov 2026. Tiap langkah di server dijalankan satu per satu setelah disetujui.

## 1. Gambaran

- Satu aplikasi Laravel, satu database, dua alamat:
  - `order.kimayaexperience.com` = etalase pembeli (menggantikan web lama KimayaVoucherShop).
  - `pos.kimayaexperience.com` = dashboard staf (CS, Admin, Owner).
- Server: VPS bersama `72.62.122.234` (1 vCPU, sudah memuat Mayang, Kimaya Reserve, Startwork Sales, dan stack Docker tim lain). Repo di `/var/www/kimaya-experience-pos`, aplikasi Laravel-nya di subfolder `app/` (akar Laravel = `/var/www/kimaya-experience-pos/app`), database baru `kimaya_experience_pos` dengan user sendiri.
- Web lama `/var/www/kimaya-voucher-shop` TIDAK disentuh sampai cutover.

## 2. Yang harus ada sebelum mulai

1. Repo GitHub privat untuk POS ini (SUDAH ada dan sudah di-push, branch `main`). Saran nama: `ferdiansyahstartfriday/kimaya-experience-pos`, akun yang sama dengan proyek lain (email commit `ferdiansyah.startfriday@gmail.com`).
2. Deploy key khusus di VPS (alias seperti proyek lain), supaya `git pull` jalan di server.
3. Akses: SSH ke VPS, login Jagoan Hosting (DNS), login Moota.
4. Keputusan yang masih terbuka (bagian 9).

## 3. Persiapan server (sekali)

1. DNS (Jagoan Hosting): tambah A record `pos` ke `72.62.122.234`. Record `order` sudah ke IP yang sama, jadi TIDAK diubah.
2. Database: buat `kimaya_experience_pos` + user `kimaya_pos_app` (hak hanya di database itu), password acak.
3. Folder: `git clone` ke `/var/www/kimaya-experience-pos`, lalu di subfolder `app` jalankan `composer install --no-dev --optimize-autoloader` (pakai PHP 8.5-FPM yang sudah ada; butuh ekstensi gd, mbstring, dom untuk PDF).
4. `.env` produksi (dibuat di server, tidak masuk git):
   - `APP_ENV=production`, `APP_DEBUG=false`, `APP_KEY` dibuat `php artisan key:generate`
   - `APP_URL=https://pos.kimayaexperience.com`
   - `ETALASE_HOST=order.kimayaexperience.com`
   - `DB_*` sesuai langkah 2, `SESSION_SECURE_COOKIE=true`
   - `MOOTA_SECRET` = secret BARU untuk produksi (bukan yang dipakai uji lokal)
   - `APP_TIMEZONE`/timezone database tetap UTC seperti lokal (tampilan WIB diatur aplikasi)
5. Nginx: vhost baru untuk `pos.*` dan `order.*`, keduanya `root /var/www/kimaya-experience-pos/app/public` dan PHP-FPM yang sama. Awalnya HANYA `pos.*` (order.* masih ke web lama). Sertifikat dengan certbot.
6. Izin: `storage`, `bootstrap/cache`, dan `public/uploads` (gambar produk) bisa ditulis `www-data`. `public/uploads` sengaja tidak masuk git.
7. Cron `/etc/cron.d/kimaya-experience-pos`: `* * * * * www-data cd /var/www/kimaya-experience-pos/app && php artisan schedule:run` (menjalankan `toko:kedaluwarsa` tiap menit).

## 4. Build dan rilis (urutan yang sudah terbukti aman di proyek lain)

1. Di laptop: `npm run build`, lalu `scp` hasilnya ke `public/build_new` di server.
2. Di server: `chmod -R a+rX public/build_new` (scp dari Windows membuat folder izin 700, semua halaman jadi 500 kalau lupa).
3. `git pull`, `composer install --no-dev -o`, `php artisan migrate --force`.
4. Swap: `[ -d public/build_new ] && mv public/build public/build_old; mv public/build_new public/build`. `build_old` dihapus di langkah terpisah.
5. `php artisan optimize:clear`, lalu `config:cache`, `route:cache`, `view:cache` (route:cache wajib SETELAH `ETALASE_HOST` terisi, kalau tidak pemisahan domain tidak aktif).
6. Cek: `sudo -u www-data test -r public/build/manifest.json`, dan `curl -s -o /dev/null -w "%{http_code}"` ke `https://pos.kimayaexperience.com/masuk` harus 200.

## 5. Data awal di produksi (database kosong)

Seeder dev TIDAK dijalankan di produksi (isinya akun `password` dan data contoh).

1. Akun Admin pertama: `php artisan admin:buat email@domain "Nama Admin"` (sandi ditanya lewat prompt dua kali, minimal 8 karakter, tidak tersimpan di riwayat shell).
2. Cabang: isi 9 cabang lengkap dengan KODE (dipakai nomor faktur), alamat, telepon, jam buka, dan metode bayar. Alamat dan telepon tampil di halaman Kontak etalase.
3. Master yang dibutuhkan Toko Online: template voucher (per cabang berlaku), lalu produk toko + varian per cabang.
4. Pengaturan Toko: bank, nomor rekening, nama pemilik, nomor WA CS, batas bayar.
5. Akun CS tiap cabang (role CS wajib punya cabang), akun Owner.
6. `php artisan toko:siapkan` (juga otomatis): membuat cabang Online tersembunyi, user "Sistem Online", metode "Transfer (Moota)".
7. Migrasi customer Zenwel TIDAK termasuk, menunggu file ekspor.

## 6. Moota (produksi)

1. Buat webhook baru di dashboard Moota: URL `https://order.kimayaexperience.com/moota/webhook`, rekening BCA yang dipakai toko, hanya Uang Masuk, kode unik 0 sampai 999, Secret Token = `MOOTA_SECRET` produksi.
2. Hapus webhook uji (URL tunnel trycloudflare) dan cabut token API uji.
3. Pastikan saldo poin Moota cukup (1 poin = Rp1) dan paket menjalankan webhook.
4. Mutasi dummy Rp10.000 dari uji "Check URL" di database lokal tidak ikut ke produksi.

## 7. Cutover `order.kimayaexperience.com`

1. Cadangkan web lama: `tar` folder `/var/www/kimaya-voucher-shop` + `mysqldump` database `kimaya_voucher_shop` (cek baris terakhir "Dump completed"), salin ke laptop.
2. Uji penuh di `pos.*` DULU: transaksi kecil dengan transfer sungguhan, webhook Moota masuk, kode voucher terbit, PDF terunduh, WA follow-up berisi rincian.
3. Aktifkan `order.*` di vhost baru dan nonaktifkan vhost web lama (`sites-enabled`, bukan hapus file). Reload nginx.
4. Cek: `order.*` menampilkan katalog, `order.*/masuk` 404, tautan lama `order.*/etalase/...` dialihkan, footer dan halaman statis jalan.
5. Pengalihan alamat lama web lama (mis. `/voucher/{slug}`) ke katalog baru bila ada tautan dari Squarespace.
6. Rollback: aktifkan lagi vhost lama, reload nginx (detik). Folder dan database web lama dibiarkan beberapa minggu, dihapus hanya setelah Anda bilang boleh.

## 8. Risiko dan catatan

- `trustProxies` saat ini `127.0.0.1`. Dengan nginx langsung di VPS (tanpa Cloudflare) itu sudah benar dan tidak perlu diubah. Kalau nanti domain dipindah ke Cloudflare, tambahkan daftar IP Cloudflare.
- Jaringan Telkom/Indihome pernah tidak bisa menjangkau IP `72.62.122.234` (9 Agu 2026, pulih sendiri). `order.*` DNS-only ke IP itu, jadi pembeli Indihome bisa terdampak saat gangguan kambuh. Web lama punya risiko yang sama. Pilihan lanjutan: pindahkan DNS ke Cloudflare (orange cloud) dengan SSL Full (strict) dan trustProxies disesuaikan.
- VPS 1 vCPU bersama dan MySQL pernah memakai swap. Pantau `free -m` dan beban setelah rilis. Hindari rilis saat proyek lain ramai.
- Build di server (`npm run build`) dihindari: vite menghapus manifest sesaat dan semua halaman 500.
- Pengaturan Toko dan data master adalah kerja admin di produksi; satu kesalahan harga langsung terlihat pembeli.

## 9. Keputusan yang belum final

1. ~~Perintah `admin:buat`~~ SUDAH dibuat dan diuji.
2. Selisih nominal transfer: sudah diputuskan opsi B (CS boleh, catatan wajib). Kurang bayar tidak ditolak.
3. Kupon per cabang atau tetap semua cabang.
4. Teks kebijakan refund (14 hari kerja) sudah ditulis, menunggu konfirmasi Anda.
5. Repo GitHub baru, nama dan akun.
6. Auto-deploy lewat GitHub Actions (runner di luar jaringan Telkom) atau tetap manual lewat SSH.
