# Daftar Uji Blackbox, Kimaya Experience POS

Versi 27 Nov 2026. Diuji lewat browser di `http://127.0.0.1:8000/masuk`, tanpa melihat kode. Yang dinilai hanya: apa yang dilakukan, apa yang tampil.

Cara isi: kolom **Hasil** tulis `L` (lulus) atau `G` (gagal), kolom **Catatan** tulis apa yang terlihat kalau gagal (layar, pesan, angka).

---

## 0. Persiapan

**Akun uji** (sandi sama untuk semua, ada di `app/database/seeders/DatabaseSeeder.php`):

| Email | Role | Cabang |
|---|---|---|
| `admin@kimaya.test` | Admin | semua |
| `owner@kimaya.test` | Owner | semua |
| `cs@kimaya.test` | CS (Nadia Putri) | Surabaya (SBY) |
| `fajar@kimaya.test` | CS | Malang (MLG) |
| `putu@kimaya.test` | CS | Denpasar (DPS) |
| `yuni@kimaya.test` | CS, **nonaktif** | Surabaya |

**Data seed yang dipakai di skenario:**

| Data | Isi |
|---|---|
| Pajak / service | SBY dan MLG: pajak 10% + service 5%, harga **belum** termasuk pajak. DPS: pajak 10% + service 7%, harga **sudah** termasuk (inklusif) |
| Customer member | Rina Wijaya (lahir 2 Des), Maya Lestari, Sari Dewi (MLG), Hendra Saputra (DPS), Putri Ayu (lahir 16 Nov, jendela ulang tahun **sedang terbuka**) |
| Customer bukan member | Andre Gunawan, Clara Santoso, Wulan Sari |
| Harga dasar | Traditional 60 = 220.000, Balinese 60 = 250.000, Balinese 90 = 350.000, Body Scrub 60 = 280.000, Hot Stone 90 = 400.000 (harga per cabang bisa beda, cek di menu Layanan) |
| Member benefit (diskon 15%) | Balinese 60 dan 90, semua varian Traditional, Lymphatic, Body Scrub. Hot Stone **tidak** termasuk |
| Voucher | Template: Gift Voucher 200K (jual 200rb), Gift Voucher 500K (jual 475rb), Free Balinese 60, Disc 20% Body Care, Kompensasi 100K. Kode aktif siap pakai: `KEV-5YTP-7XQJ` dan `KEV-49RN-VU43` (keduanya Kompensasi 100K) |
| Produk | Lavender 30 ml (stok SBY **0**), Coffee Body Scrub (SBY 3), Nature Glow Magnolia (SBY 18) |
| Resep 2+ bahan | Body Scrub 60: Scrub Avocado / Scrub Gayo Coffee (kasir wajib memilih satu) |
| Metode bayar | Tunai, QRIS, Voucher, Poin, EDC BCA/Mandiri/BRI, Transfer BCA |
| Agenda seed | 11 agenda SBY (booked, arrived, in_progress, done, cancelled) |

**Reset data** kalau data uji sudah kacau (menghapus semua data lokal lalu mengisi ulang seed):
`cd app` lalu `php artisan migrate:fresh --seed`

**Aturan hitung untuk membandingkan angka:**
- Pajak dihitung dari (dasar + service). Contoh SBY, Traditional 60 tanpa diskon: 220.000 + service 11.000 = 231.000, pajak 23.100, **total 254.100**.
- DPS (inklusif): total tetap sama dengan harga, pajak dan service hanya dipecah di rincian.
- Poin = lantai dari (nilai **layanan** setelah diskon / 1.000), hanya member. Produk, voucher, Magic Card tidak dapat poin.
- Tukar poin: kelipatan 250 poin = Rp5.000.

---

## 1. Metode uji yang dipakai

| Metode | Dipakai untuk | Contoh di daftar ini |
|---|---|---|
| **Berbasis skenario** (use case per role) | Alur utuh dari awal sampai akhir | Reservasi sampai bayar (bagian 6, 7) |
| **Matriks akses per role** (uji negatif) | Siapa boleh, siapa tidak | Bagian 2: buka URL langsung, harus 403/404 |
| **Partisi kelas ekivalen** | Satu contoh mewakili satu golongan data | Member / bukan member / member baru |
| **Nilai batas** | Angka di tepi aturan | Poin 249/250/251, sandi 7/8 karakter, bayar kurang/lebih Rp1 |
| **Tabel keputusan** | Kombinasi aturan yang saling mengunci | Diskon: member vs preset vs manual vs voucher (7.10) |
| **Transisi status** | Alur status yang hanya boleh satu arah | Agenda, voucher, void/refund |
| **Eksploratori** | Mencari yang tidak terpikir | Bagian 12, tiap sesi 20 menit |

Catatan: aturan bisnis inti (harga, diskon, pajak, poin, stok, komisi, void) sudah dicek 216 tes otomatis. Yang paling berguna dari uji manual adalah **tampilan, alur klik, pesan error, dan hal yang lolos dari tes otomatis**. Jadi jangan menghitung ulang semua rumus, cukup beberapa angka acuan di atas.

---

## 2. Login dan hak akses

| No | Skenario | Langkah | Hasil yang diharapkan | Hasil | Catatan |
|---|---|---|---|---|---|
| AUTH-01 | Login benar | Login sebagai CS | Masuk ke Beranda, nama cabang tampil | | |
| AUTH-02 | Sandi salah | Email benar, sandi salah | Ditolak dengan pesan, tidak masuk | | |
| AUTH-03 | Email tidak terdaftar | Email acak | Ditolak, pesan tidak membocorkan "email tidak ada" vs "sandi salah" | | |
| AUTH-04 | Akun nonaktif | Login `yuni@kimaya.test` | Ditolak | | |
| AUTH-05 | Field kosong | Kirim form kosong | Pesan validasi, tidak error halaman | | |
| AUTH-06 | Lihat sandi | Klik ikon mata di field sandi | Sandi terlihat, ikon berganti, klik lagi tersembunyi | | |
| AUTH-07 | Keluar | Klik avatar di sidebar | Kembali ke halaman login, tombol Back tidak membuka halaman terproteksi | | |
| AUTH-08 | Nonaktifkan saat login | Login CS di tab A. Di tab B (Admin) nonaktifkan akun itu. Klik menu apa pun di tab A | Tab A keluar otomatis ke halaman login | | |
| AUTH-09 | Belum login | Buka `/kasir` tanpa login | Diarahkan ke login | | |
| ROLE-01 | Sidebar CS | Login CS | Menu: Beranda, Kasir, Agenda, Voucher, Produk, Customer, Analitik. **Tanpa** Layanan, Terapis, Komisi, Void, Pengaturan | | |
| ROLE-02 | Sidebar Admin | Login Admin | 10 menu: Beranda, Voucher, Produk, Layanan, Terapis, Customer, Analitik, Komisi, Void, Pengaturan. **Tanpa** Kasir dan Agenda (khusus CS) | | |
| ROLE-03 | Sidebar Owner | Login Owner | Hanya 2 menu: Beranda dan Analitik (Owner hanya memantau) | | |
| ROLE-04 | CS buka Pengaturan lewat URL | Login CS, buka `/pengaturan/akun` | 403 | | |
| ROLE-04b | CS buka menu yang dipindah lewat URL | Login CS, buka `/layanan`, `/terapis`, `/void` | Semuanya 403 | | |
| ROLE-04c | Alamat lama | Login Admin, buka `/pengaturan/layanan` dan `/pengaturan/void` | 404 (halaman sudah pindah) | | |
| ROLE-05 | CS buka Komisi lewat URL | Login CS, buka `/komisi` | 403 | | |
| ROLE-06 | Owner buka Kasir lewat URL | Login Owner, buka `/kasir` | 403 | | |
| ROLE-07 | Owner buka Akun staf | Login Owner, buka `/pengaturan/akun` | 403 (Owner tidak boleh kelola akun) | | |
| ROLE-08 | Owner buka menu lain lewat URL | Login Owner, buka `/agenda`, `/voucher`, `/produk`, `/layanan`, `/terapis`, `/customer`, `/komisi`, `/void`, `/pengaturan/cabang` | Semuanya 403 | | |
| ROLE-08b | Owner buka struk dari laporan | Login Owner, Analitik > Daftar faktur, klik nomor faktur | Struk terbuka, hanya baca; tombol Kembali ke Analitik; tidak ada tombol ajukan void | | |
| ROLE-09 | CS kunci cabang | Login CS SBY, cek filter cabang di Agenda, Produk, Analitik | Hanya SBY, tidak ada pilihan cabang lain | | |
| ROLE-10 | CS agenda cabang lain | CS SBY buka URL detail agenda milik cabang MLG | 404 | | |
| ROLE-11 | Admin buka Kasir dan Agenda lewat URL | Login Admin, buka `/kasir` dan `/agenda` | Keduanya 403 | | |

---

## 3. Pengaturan (hanya Admin)

| No | Skenario | Langkah | Hasil yang diharapkan | Hasil | Catatan |
|---|---|---|---|---|---|
| SET-01 | Tambah cabang | Pengaturan > Cabang > tambah, isi lengkap | Muncul di tabel, bisa dipilih di Akun dan Metode bayar | | |
| SET-02 | Kode cabang kembar | Tambah cabang dengan kode `SBY` | Ditolak, pesan jelas | | |
| SET-03 | Hapus cabang terpakai | Hapus SBY | Ditolak, saran nonaktifkan | | |
| SET-04 | Akun: CS wajib cabang | Buat akun role CS tanpa cabang | Ditolak | | |
| SET-05 | Akun: sandi minimal | Buat akun dengan sandi 7 karakter, lalu 8 karakter | 7 ditolak, 8 diterima (nilai batas) | | |
| SET-06 | Akun: generator sandi | Klik "Acak" | Terisi format `Kimaya-XXXXXX` | | |
| SET-07 | Akun: nonaktifkan diri sendiri | Admin nonaktifkan akun Admin yang sedang dipakai, lalu turunkan role-nya | Keduanya ditolak | | |
| SET-08 | Akun: reset sandi | Reset sandi `fajar@`. Fajar sedang login di browser lain | Fajar keluar otomatis, sandi baru bisa dipakai | | |
| SET-09 | Akun: cari dan filter | Filter tab role, cari nama/email | Hasil sesuai, hitungan tab benar | | |
| SET-10 | Metode bayar: tanpa hapus | Buka metode bawaan (Tunai/QRIS/Voucher/Poin) | Tidak ada tombol hapus, hanya nonaktif. Tipe tidak bisa diubah | | |
| SET-11 | Metode bayar: batas cabang | Buat "EDC BCA" hanya untuk SBY. Login CS MLG, buka pembayaran Kasir | Metode itu tidak muncul di MLG | | |
| SET-12 | Metode bayar: cabang kosong | Coba cabutkan metode dari semua cabang | Ditolak | | |
| SET-13 | Tipe diskon | Tambah diskon persen 10 dan nominal 50.000 dengan cabang tertentu | Muncul di Kasir hanya di cabang berlaku | | |
| SET-14 | Alasan batal | Tambah alasan, nonaktifkan alasan | Alasan nonaktif tidak muncul di pilihan batal agenda | | |
| SET-15 | Layanan: harga per cabang | Ubah harga varian di SBY saja | SBY berubah, MLG tetap harga dasar | | |
| SET-16 | Layanan: matikan varian di cabang | Matikan satu varian di MLG | Varian tidak muncul di Kasir dan Agenda MLG | | |
| SET-17 | Layanan: hapus varian terpakai | Hapus varian yang sudah dipakai agenda | Ditolak, saran nonaktifkan | | |
| SET-18 | Resep bahan | Tambah resep per varian per cabang, lalu "Salin ke cabang" | Resep tersalin dan menimpa resep lama di cabang tujuan | | |
| SET-19 | Resep: produk nonaktif | Pilih produk nonaktif di resep | Ditolak | | |
| SET-20 | Terapis: jadwal | Atur jam kerja mingguan, libur, cuti | Tampil di grid, terapis libur/cuti jadi peringatan di Agenda | | |
| SET-21 | Terapis: tanggal lampau | Coba isi libur/cuti tanggal kemarin | Ditolak (hanya hari ini ke depan) | | |
| SET-22 | Membership dan poin | Ubah harga Magic Card, diskon, per_amount, tukar poin. Simpan | Tersimpan, kotak "Contoh" menghitung langsung | | |
| SET-23 | Template WA | Isi template dengan `{nama}` benar, lalu `{namaa}` salah ketik | Benar tersimpan, placeholder salah ditolak | | |

---

## 4. Produk dan stok

| No | Skenario | Langkah | Hasil yang diharapkan | Hasil | Catatan |
|---|---|---|---|---|---|
| STK-01 | Daftar dan status | Buka Produk di SBY | Lavender stok 0 berstatus Habis, ada yang Menipis, urut paling kritis di atas | | |
| STK-02 | Cari dan filter | Cari "scrub", filter jenis dan status | Hasil sesuai | | |
| STK-03 | Restock | CS buka Restock, tambah 2 produk sekaligus, simpan | Stok bertambah, tercatat di Pergerakan stok (jenis restock) | | |
| STK-04 | Restock cabang lain | CS SBY coba restock ke cabang lain (ubah isian cabang di URL/form) | Tetap masuk SBY atau ditolak, tidak boleh ke cabang lain | | |
| STK-05 | Opname: Admin semua cabang, CS cabangnya saja, Owner ditolak | Login Owner, buka `/produk/opname` | 403, tab Opname tersembunyi | | |
| STK-06 | Opname | Admin isi stok fisik beda dari sistem | Stok jadi sama dengan isian, selisih tercatat jenis opname. Selisih 0 tidak dicatat | | |
| STK-07 | Stok minus | Jual produk melebihi stok (kasir) | Transaksi tetap jalan, stok jadi minus, ditandai merah | | |
| STK-08 | Hapus produk berriwayat | Hapus produk yang punya riwayat stok | Ditolak, saran nonaktifkan | | |
| STK-09 | Ubah satuan | Ganti satuan produk | Stok tidak ikut terkonversi | | |
| STK-10 | Pergerakan stok | Buka tab Pergerakan | Log per cabang, filter jenis, 10 per halaman | | |

---

## 5. Customer

| No | Skenario | Langkah | Hasil yang diharapkan | Hasil | Catatan |
|---|---|---|---|---|---|
| CUS-01 | Tambah customer | Isi nama + HP baru | Tersimpan, muncul di daftar | | |
| CUS-02 | Normalisasi HP | Isi `0812...`, lalu `812...`, lalu `+62812...` dengan nomor sama | Semua dikenali sebagai nomor yang sama (format 62...) | | |
| CUS-03 | HP kembar | Isi nomor milik Rina | Peringatan nomor sudah dipakai, tidak membuat duplikat diam-diam | | |
| CUS-04 | HP tidak valid | Isi 5 digit, lalu 16 digit, lalu huruf | Ditolak (batas 9 sampai 15 digit) | | |
| CUS-05 | Cari | Cari lewat nama, HP, Member ID | Ketemu | | |
| CUS-06 | Tanggal lahir member dikunci | CS buka profil member, coba ubah tanggal lahir | Tidak bisa (hanya Admin) | | |
| CUS-07 | Hapus hanya Admin | CS buka profil, cek tombol hapus | Tidak ada. Admin bisa hapus customer tanpa riwayat | | |
| CUS-08 | Hapus berriwayat | Admin hapus customer yang punya agenda/faktur | Ditolak | | |
| CUS-09 | Gabung duplikat | Admin buat 2 customer, gabungkan | Satu hilang, riwayat (agenda, faktur, poin, voucher) pindah ke yang tersisa | | |
| CUS-10 | Gabung 2 member | Admin gabungkan 2 customer yang sama-sama member | Ditolak | | |
| CUS-11 | Poin manual | Admin tambah poin manual, lalu kurangi melebihi saldo | Tambah berhasil, kurang melebihi saldo ditolak | | |
| CUS-12 | Riwayat faktur | Buka profil customer yang punya faktur | Daftar kunjungan, klik membuka detail faktur | | |

---

## 6. Agenda

| No | Skenario | Langkah | Hasil yang diharapkan | Hasil | Catatan |
|---|---|---|---|---|---|
| AGD-01 | Tampilan | Buka Agenda SBY | Kalender per terapis, panel Belum dibayar dan Reservasi besok | | |
| AGD-02 | Buat agenda | Agenda baru: customer, layanan, tanggal, jam, terapis | Tersimpan status Booked, nomor `AG-SBY-yymmdd-NNNN`, form tertutup | | |
| AGD-03 | Bentrok terapis | Buat agenda di jam yang sama dengan agenda lain terapis itu | **Diblokir** | | |
| AGD-04 | Sambung berurutan | Tambah 2 layanan dalam satu agenda | Layanan ke-2 mulai tepat saat layanan ke-1 selesai | | |
| AGD-05 | Terapis libur/cuti | Pilih terapis yang libur/cuti | Peringatan, tetap bisa disimpan | | |
| AGD-06 | Di luar jam kerja | Pilih jam di luar jadwal terapis | Peringatan, tetap bisa disimpan | | |
| AGD-07 | Alur status | Booked > Hadir > Dikerjakan | Maju satu langkah, tiap langkah tercatat di riwayat | | |
| AGD-08 | Loncat status | Coba langsung dari Booked ke Dikerjakan (lewat tombol / URL) | Ditolak | | |
| AGD-09 | Batal wajib alasan | Batalkan agenda tanpa pilih alasan | Ditolak. Dengan alasan: Dibatalkan + tercatat siapa | | |
| AGD-10 | No-show | No-show dari Booked, lalu coba dari Hadir | Dari Booked boleh, dari Hadir tidak | | |
| AGD-11 | Batal dari Dikerjakan | Coba batalkan agenda berstatus Dikerjakan | Tidak boleh (batal hanya dari Booked/Hadir) | | |
| AGD-12 | Tambah layanan saat sesi | Agenda Hadir/Dikerjakan belum dibayar, tambah layanan | Masuk agenda yang sama | | |
| AGD-13 | Kirim WA | Klik Kirim WA konfirmasi | Terbuka `wa.me` dengan pesan dari template, tercatat waktu kirim | | |
| AGD-14 | Pengingat H-1 | Panel "Reservasi besok", kirim pengingat | Pesan berisi data agenda, tercatat | | |
| AGD-15 | Libur terapis dari agenda | Klik header kolom terapis, set libur tanggal tertentu | Tersimpan, bisa dihapus | | |
| AGD-16 | Customer > Buat agenda | Dari profil customer klik Buat agenda | Form agenda terisi customer itu | | |
| AGD-17 | Owner | Login Owner, buka `/agenda` | 403, menu Agenda tidak ada di sidebar | | |
| AGD-18 | Belum dibayar | Agenda Hadir/Dikerjakan | Muncul di panel Belum dibayar, tombol Bayar (hanya CS) membuka Kasir terisi | | |

---

## 7. Kasir

Login CS SBY kecuali disebut lain. Untuk tiap transaksi cek: total, rincian pajak/service, struk, dan efek di stok/poin.

| No | Skenario | Langkah | Hasil yang diharapkan | Hasil | Catatan |
|---|---|---|---|---|---|
| KSR-01 | Transaksi dasar | Customer Andre (bukan member), Traditional 60, pilih terapis, bayar Tunai | Total **254.100** (lihat rumus di bagian 0), faktur `KE-SBY-yymmdd-NNNN` tercipta, tampil di riwayat customer | | |
| KSR-02 | Terapis wajib | Tambah layanan tanpa pilih terapis, klik Bayar | Bayar tidak aktif, alasan tampil di daftar alasan tombol | | |
| KSR-03 | Customer wajib untuk layanan | Layanan tanpa customer | Tidak bisa bayar. Produk saja tanpa customer boleh ("Umum") | | |
| KSR-04 | Pilih varian | Klik layanan yang punya beberapa durasi | Muncul pilihan durasi sebelum masuk keranjang | | |
| KSR-05 | Pilihan bahan wajib | Tambah Body Scrub 60 | Wajib pilih satu bahan, tidak bisa bayar sebelum dipilih. Pilihan tercetak di struk | | |
| KSR-06 | Pembayaran pas | Bayar Tunai kurang Rp1 dari total, lalu lebih (non-tunai) | Kurang ditolak. Lebih di metode non-tunai ditolak | | |
| KSR-07 | Kembalian tunai | Bayar Tunai lebih besar dari total | Kembalian dihitung benar | | |
| KSR-08 | Bayar gabungan | Tunai sebagian + QRIS sisanya | Total pas, faktur mencatat 2 baris pembayaran | | |
| KSR-09 | Struk | Buka struk dari faktur, cetak | Lebar 80mm, berisi cabang, item, terapis, diskon, pembayaran | | |
| KSR-10 | Pajak inklusif | Login Putu (DPS), transaksi Traditional 60 | Total = harga (tidak ditambah pajak), pajak dan service hanya rincian | | |
| KSR-11 | Bayar nanti | Walk-in, layanan + terapis, "Bayar nanti (masuk Agenda)" | Agenda status Hadir **tanpa** faktur, muncul di Belum dibayar. Tidak bisa tanpa customer | | |
| KSR-12 | Bayar dari agenda | Dari agenda Bayar nanti tadi, klik Bayar, tambah 1 produk, lunasi | Faktur terbuat, agenda otomatis Selesai | | |
| KSR-13 | Cabang lain | Login `fajar@kimaya.test` (MLG), transaksi | Faktur memakai kode dan pajak MLG | | |
| KSR-14 | Stok terpotong | Jual 1 Nature Glow (stok SBY 18) | Stok jadi 17, pergerakan jenis sale. Layanan beresep: bahan terpotong jenis usage | | |
| KSR-15 | Double klik | Klik Bayar dua kali cepat | Hanya satu faktur | | |
| KSR-16 | Hasil di luar jaringan | Matikan server saat klik Bayar (opsional) | Pesan gagal jelas, tidak ada faktur setengah jadi | | |

### 7.1 Diskon (tabel keputusan)

| No | Kondisi | Hasil yang diharapkan | Hasil | Catatan |
|---|---|---|---|---|
| DSK-01 | Preset "Happy Hour Surabaya 10%" pada satu baris | Potongan 10% di baris itu, tercatat di laporan diskon | | |
| DSK-02 | Diskon manual tanpa alasan | Ditolak, alasan wajib | | |
| DSK-03 | Diskon manual persen > 100 atau nominal > harga | Ditolak atau dibatasi | | |
| DSK-04 | Diskon tingkat transaksi | Berlaku ke total, rincian benar | | |
| DSK-05 | Preset tidak berlaku di cabang itu (Happy Hour Malang di SBY) | Tidak tampil di pilihan | | |

### 7.2 Member dan Magic Card

| No | Skenario | Langkah | Hasil yang diharapkan | Hasil | Catatan |
|---|---|---|---|---|---|
| MBR-01 | Diskon member otomatis | Customer Maya (member), Traditional 60 | Diskon 15% otomatis di baris (33.000) | | |
| MBR-02 | Layanan tidak dicentang | Maya, Hot Stone 90 | **Tidak** dapat diskon member | | |
| MBR-03 | Varian tidak dicentang | Maya, Balinese 120 | Tidak dapat diskon (hanya Balinese 60 dan 90 yang dicentang) | | |
| MBR-04 | Tidak digabung | Maya + diskon preset di baris yang sama | Diskon member lepas, atau preset ditolak (tidak boleh dua-duanya) | | |
| MBR-05 | Jual Magic Card | Andre (bukan member), tab Magic Card, jual | Harga 100.000, tanpa pajak/service/poin. Setelah lunas Andre jadi member, ID `MC-SBY-NNNNN` | | |
| MBR-06 | Jual Magic Card ke member | Maya (sudah member) | Ditolak | | |
| MBR-07 | Benefit ulang tahun | Putri Ayu, jendela terbuka | Tombol Benefit Ulang Tahun muncul, free Traditional Massage 60 | | |
| MBR-08 | Klaim sekali setahun | Pakai benefit Putri Ayu, transaksi lagi | Tombol sudah tidak muncul | | |
| MBR-09 | Di luar jendela | Rina (lahir 2 Des, jendela belum mulai) | Tidak ada tombol benefit | | |
| MBR-10 | Void faktur benefit | Void faktur klaim Putri Ayu (lihat bagian 9) | Klaim terbuka lagi | | |

### 7.3 Poin (nilai batas)

| No | Skenario | Langkah | Hasil yang diharapkan | Hasil | Catatan |
|---|---|---|---|---|---|
| PON-01 | Dapat poin | Member, layanan setelah diskon Rp220.000 - 33.000 = 187.000 | Poin yang didapat 187 | | |
| PON-02 | Bukan member | Andre transaksi layanan | Tidak dapat poin | | |
| PON-03 | Produk tidak dapat poin | Member beli produk saja | Poin 0 | | |
| PON-04 | Di bawah minimal | Transaksi layanan di bawah Rp10.000 (jika bisa) | Tidak dapat poin | | |
| PON-05 | Tukar 249 poin | Member bersaldo cukup, isi tukar 249 | Ditolak (harus kelipatan 250) | | |
| PON-06 | Tukar 250 poin | Isi 250 | Menjadi potongan Rp5.000 | | |
| PON-07 | Tukar 251 poin | Isi 251 | Ditolak | | |
| PON-08 | Tukar melebihi saldo | Isi lebih dari saldo | Ditolak | | |
| PON-09 | Bukan member tukar | Andre | Metode Poin abu-abu / tidak bisa | | |
| PON-10 | Dapat poin saat bayar pakai poin | Member bayar sebagian pakai poin | Tetap dapat poin (aturan "pakai poin tetap dapat") | | |

### 7.4 Voucher di Kasir

| No | Skenario | Langkah | Hasil yang diharapkan | Hasil | Catatan |
|---|---|---|---|---|---|
| VCH-01 | Pakai kode benar | Total 254.100, metode Voucher, kode `KEV-5YTP-7XQJ` | Potong 100.000 (nominal), sisa 154.100 dibayar metode lain | | |
| VCH-02 | Sekali pakai | Setelah VCH-01 lunas, pakai kode yang sama lagi | Ditolak, alasan menyebut sudah dipakai kapan, di mana, faktur apa | | |
| VCH-03 | Kode salah | Ketik `KEV-XXXX-XXXX` | Ditolak, pesan tidak ditemukan | | |
| VCH-04 | Sisa hangus | Voucher 100K untuk transaksi di bawah 100K (mis. produk 85rb) | Peringatan sisa hangus, tetap bisa lanjut | | |
| VCH-05 | Satu kode per transaksi | Coba isi 2 kode | Ditolak, hanya 1 | | |
| VCH-06 | Tidak digabung diskon member | Member + voucher | Sesuai aturan (diskon member tidak digabung voucher) | | |
| VCH-07 | Jual voucher | Tab Voucher, jual Gift Voucher 200K | Harga 200.000, tanpa pajak/service/poin. Setelah lunas: kode `KEV-...` + QR di faktur dan struk | | |
| VCH-08 | Voucher dijual hanya di cabang berlaku | Template dibatasi cabang tertentu, cek di cabang lain | Tidak tampil di cabang lain | | |
| VCH-09 | Voucher gratis treatment | Pakai kode Free Balinese 60 pada transaksi Balinese 60 | Potong harga 1 unit | | |
| VCH-10 | Varian tak berlaku | Kode Free Balinese 60 dipakai di transaksi Balinese 90 | Ditolak (upgrade varian tak boleh) | | |
| VCH-11 | Voucher percent | Disc 20% Body Care pada layanan + produk | Potong 20% dari **layanan saja**, bukan produk, dibatasi maks bila ada | | |
| VCH-12 | Scan QR kamera | Tombol Scan, arahkan ke QR kode | Kode terisi (jika kamera/perangkat ada) | | |

---

## 8. Voucher (menu)

| No | Skenario | Langkah | Hasil yang diharapkan | Hasil | Catatan |
|---|---|---|---|---|---|
| VMN-01 | CS hanya Cek | Login CS, buka Voucher | Hanya tab Cek voucher | | |
| VMN-02 | Cek kode | Masukkan kode aktif, terpakai, dan salah | Detail lengkap (tipe, nilai, berlaku, status, asal, pemakaian) / pesan tidak ditemukan | | |
| VMN-03 | Buat template | Admin buat template tiap tipe (nominal, percent, free) | Tersimpan, tipe free wajib pilih treatment | | |
| VMN-04 | Syarat tidak berlaku mundur | Ubah nilai template yang sudah punya kode | Kode lama tetap memakai syarat lama | | |
| VMN-05 | Terbit gratis banyak | Admin terbitkan 5 kode gratis + catatan alasan | 5 kode unik, asal tercatat "Gratis" | | |
| VMN-06 | Batalkan kode | Admin batalkan kode aktif dengan alasan | Status Dibatalkan, tidak bisa dipakai di kasir | | |
| VMN-07 | Hapus template berkode | Hapus template yang punya kode | Ditolak | | |
| VMN-08 | Kirim WA kode | Dari tab Kode, "Kirim WA" pada kode aktif | Terbuka wa.me berisi kode, masa berlaku, cabang. Tombol tidak ada di kode non-aktif | | |
| VMN-09 | Kedaluwarsa | Buat template berlaku 1 hari / tanggal lewat, coba pakai | Ditolak kedaluwarsa | | |

---

## 9. Void dan refund

| No | Skenario | Langkah | Hasil yang diharapkan | Hasil | Catatan |
|---|---|---|---|---|---|
| VOID-01 | Ajukan void | CS buka faktur, ajukan dengan alasan | Status faktur tetap Selesai sampai disetujui, permintaan masuk antrean Menunggu | | |
| VOID-02 | Alasan wajib | Ajukan tanpa alasan | Ditolak | | |
| VOID-03 | CS tidak bisa memutuskan | Login CS, buka `/void` | 403 | | |
| VOID-04 | Tolak wajib catatan | Admin tolak tanpa catatan | Ditolak. Dengan catatan: status Ditolak | | |
| VOID-05 | Setujui void | Setujui void faktur dengan produk + poin + voucher | Faktur Void, stok kembali, poin earn ditarik, poin yang dipakai kembali, kode voucher yang dipakai aktif lagi, komisi tidak dihitung | | |
| VOID-06 | Void faktur jual voucher | Void faktur yang menjual voucher (belum dipakai) | Kode yang dijual dibatalkan. Jika sudah dipakai, kode tetap | | |
| VOID-07 | Void faktur Magic Card | Void faktur penjualan Magic Card | Status member dicabut | | |
| VOID-08 | Void faktur dari agenda | Void faktur yang berasal dari agenda | Agenda kembali Hadir | | |
| VOID-09 | Refund | Ajukan refund, setujui | refund_status Pending, lalu "Tandai refund selesai" + pilih metode | | |
| VOID-10 | Dua kali | Ajukan void faktur yang sudah void / sudah ada permintaan menunggu | Ditolak | | |
| VOID-11 | Void hilang dari laporan | Setelah void, buka laporan penjualan | Faktur void tidak dihitung | | |

---

## 10. Komisi

| No | Skenario | Langkah | Hasil yang diharapkan | Hasil | Catatan |
|---|---|---|---|---|---|
| KOM-01 | Laporan per terapis | Admin buka Komisi, pilih periode | Total per terapis, klik membuka rincian | | |
| KOM-02 | Default | Transaksi layanan tanpa aturan khusus | Komisi default 5% dari dasar setelah diskon | | |
| KOM-03 | Prioritas aturan | Buat aturan terapis+layanan, terapis saja, layanan saja, umum | Yang dipakai urut: terapis+layanan, terapis, layanan, umum | | |
| KOM-04 | Duplikat | Buat aturan yang sama persis dua kali | Ditolak | | |
| KOM-05 | Voucher tidak mengurangi dasar | Transaksi dibayar pakai voucher | Dasar komisi tetap harga setelah diskon, bukan setelah voucher | | |
| KOM-06 | Snapshot | Ubah aturan sesudah transaksi | Faktur lama tetap komisi lama | | |
| KOM-07 | Koreksi | CS/Admin koreksi komisi satu baris faktur | Alasan wajib, badge Dikoreksi, tercatat audit | | |
| KOM-08 | Void | Void faktur | Komisinya tidak masuk laporan | | |
| KOM-09 | Ekspor CSV | Klik Ekspor | File terunduh, angka sama dengan layar | | |
| KOM-10 | Hak | Owner dan CS | Owner dan CS tidak punya menu Komisi (403). Owner melihat laporan komisi lewat Analitik | | |

---

## 11. Beranda, Analitik, Settlement

| No | Skenario | Langkah | Hasil yang diharapkan | Hasil | Catatan |
|---|---|---|---|---|---|
| ANL-01 | Beranda | Buat 2 transaksi, buka Beranda | Total penjualan naik sesuai (penjualan = subtotal - diskon, sebelum pajak) | | |
| ANL-02 | Filter rentang | Ganti 7 hari / bulan ini | Kartu dan grafik berubah | | |
| ANL-03 | Filter cabang | Admin pilih cabang, lalu semua | Angka berubah. CS tidak punya pilihan cabang | | |
| ANL-04 | Katalog laporan | Buka 5 laporan acak | Tampil tanpa error, ada baris Total | | |
| ANL-05 | Ekspor CSV | Ekspor satu laporan | File sesuai tampilan | | |
| ANL-06 | Settlement: hanya CS simpan | Login CS buka Settlement, isi uang aktual per metode, simpan | Tersimpan per cabang per tanggal | | |
| ANL-07 | Selisih wajib catatan | Isi aktual beda dari sistem tanpa catatan | Ditolak. Dengan catatan: tersimpan | | |
| ANL-08 | Terkunci | Setelah simpan, edit lagi atau simpan ulang tanggal yang sama | Tidak bisa (satu per cabang per tanggal) | | |
| ANL-09 | Pembayaran susulan | Setelah settlement tutup, buat transaksi baru di tanggal itu | Tidak diblokir, tapi ditandai susulan di detail | | |
| ANL-10 | Admin dan Owner | Buka Settlement | Bisa lihat, tidak bisa simpan | | |
| ANL-11 | Cetak | Klik cetak settlement | Tampilan cetak rapi | | |

---

## 12. Tampilan dan uji eksploratori

**Tampilan** (tiap halaman utama):

| No | Cek | Hasil | Catatan |
|---|---|---|---|
| UI-01 | Layar 1440 x 810: tidak ada yang terpotong atau tertimpa | | |
| UI-02 | Layar 1920 x 1080: melebar rapi | | |
| UI-03 | Tabel: kolom No, baris zebra, pager angka, header biru | | |
| UI-04 | Semua pesan error berbahasa Indonesia dan jelas | | |
| UI-05 | Tombol Simpan menonaktifkan diri saat proses (tidak bisa klik ganda) | | |
| UI-06 | Logo di login dan sidebar tampil tajam, favicon tampil di tab (tekan Ctrl+F5 bila masih lama) | | |
| UI-07 | Tombol Back dan Refresh di tengah form tidak merusak data | | |

**Sesi eksploratori** (20 menit tiap sesi, catat temuan apa pun):

| No | Piagam sesi |
|---|---|
| EXP-01 | "Sebagai CS yang sibuk": cepat-cepat buat 10 transaksi acak, ganti-ganti customer, hapus item, ganti metode bayar. Cari yang aneh |
| EXP-02 | "Sebagai staf iseng": isi semua field dengan spasi, huruf aneh, angka negatif, teks sangat panjang, tanda kutip dan `<script>` |
| EXP-03 | "Dua kasir sekaligus": 2 browser, 2 browser dengan akun CS SBY yang sama, memakai kode voucher yang sama atau terapis yang sama di waktu yang sama |
| EXP-04 | "Akhir hari": settlement, void, koreksi komisi, lihat laporan. Apakah semua angka saling cocok (penjualan di Beranda, laporan harian, settlement, komisi)? |

---

## 13. Format pelaporan temuan

Tiap `G`, tulis: **ID**, akun yang dipakai, langkah persis, hasil yang terlihat, hasil yang diharapkan, dan screenshot. Bagikan ke saya dan saya perbaiki per kelompok.
