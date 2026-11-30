# Daftar Uji per User dan per Fitur, Kimaya Experience POS

Versi 27 Nov 2026. Diuji sendiri lewat browser di `http://127.0.0.1:8000/masuk`. Tanda `[ ]` diganti `[x]` kalau lulus. Kalau gagal, tulis di baris itu apa yang terlihat (layar, pesan, angka) lalu kirim ke saya.

Dokumen ini melengkapi dua panduan lain. Detail langkah dan ID uji (AUTH, KSR, AGD, dst.) ada di `uji-blackbox.md`; alur end-to-end ada di `uji-alur-dan-fitur.md`. Di sini fokusnya: **tiap akun boleh dan tidak boleh apa**, **tiap fitur hasilnya per role**, dan **fitur baru 27 Nov**.

---

## 0. Persiapan

Nyalakan tiga hal (terminal terpisah). MySQL lewat Laragon (**Start All**), lalu:

```
cd "C:\Users\Lenovo\Downloads\Start Friday Asia\KimayaExperiencePOS\app"
php artisan serve --port=8000
```

```
cd "C:\Users\Lenovo\Downloads\Start Friday Asia\KimayaExperiencePOS\app"
npm run dev
```

Data kacau dan mau mengulang dari awal: `php artisan migrate:fresh --seed` (menghapus semua data lokal lalu mengisi ulang seed).

| Akun | Role | Cabang | Sandi |
|---|---|---|---|
| `cs@kimaya.test` | CS (Nadia Putri) | Surabaya | di `app/database/seeders/DatabaseSeeder.php` |
| `fajar@kimaya.test` | CS | Malang | sama |
| `putu@kimaya.test` | CS | Denpasar (harga inklusif pajak) | sama |
| `yuni@kimaya.test` | CS **nonaktif** | Surabaya | sama |
| `admin@kimaya.test` | Admin | semua | sama |
| `owner@kimaya.test` | Owner | semua | sama |

Cara pindah akun: klik avatar bulat di kiri bawah (Keluar), lalu login lagi.

---

## A. Per user

### A1. CS Surabaya (`cs@kimaya.test`)

**Login dan menu**
- [ ] Login berhasil, masuk ke Beranda; kiri bawah tertulis nama dan "CS"
- [ ] Sidebar tepat 7 menu: Beranda, Kasir, Agenda, Voucher, Produk, Customer, Analitik
- [ ] Tidak ada: Layanan, Terapis, Komisi, Void, Pengaturan

**Boleh dan harus jalan**
- [ ] Beranda: kartu dan grafik hanya data Surabaya, tidak ada pilihan "Semua cabang"
- [ ] Kasir: transaksi layanan dengan customer, bayar Tunai, struk tampil
- [ ] Kasir: bayar gabungan (Tunai + QRIS), pembayaran harus pas dengan total
- [ ] Kasir: Bayar nanti, transaksi masuk Agenda
- [ ] Kasir: ajukan void dari detail faktur (muncul tombol, alasan wajib)
- [ ] Agenda: buat agenda, majukan status, batalkan dengan alasan, atur libur terapis
- [ ] Voucher: klik menu langsung ke **Cek Voucher** (tidak ada tab Template/Kode)
- [ ] Cek Voucher: kode `KEV-5YTP-7XQJ` tampil nama, nilai, status Aktif
- [ ] Produk: lihat daftar dan stok Surabaya; tombol **Restock** ada, tombol Opname dan Tambah produk tidak ada
- [ ] Restock: cabang terkunci Surabaya (dropdown tanpa panah), simpan, stok bertambah dan tercatat di Pergerakan
- [ ] Customer: tambah dan ubah customer; HP kembar ditolak
- [ ] Customer: tidak ada tombol Hapus, Gabung duplikat, Sesuaikan poin
- [ ] Analitik: laporan terbuka, hanya data Surabaya; laporan khusus Admin/Owner (mis. Saldo poin, Penukaran voucher) **tidak ada** di katalog CS; "Koreksi komisi per faktur" ada
- [ ] Settlement: tombol **Simpan** ada dan bisa dipakai (CS menyimpan settlement cabangnya)
- [ ] Faktur: koreksi komisi per baris (ganti terapis/nilai) bisa dilakukan

**Harus ditolak (403 atau 404)**
- [ ] Ketik di URL: `/komisi`, `/pengaturan`, `/layanan`, `/terapis`, `/void` semuanya 403
- [ ] `/voucher/template`, `/voucher/kode` 403 (opname boleh untuk CS di cabangnya)
- [ ] Buka faktur Malang atau Denpasar lewat URL: 404

### A2. CS Malang (`fajar@kimaya.test`)
- [ ] Sidebar sama seperti Nadia (7 menu)
- [ ] Agenda, Produk, Analitik, Customer-faktur: tidak ada data Surabaya
- [ ] Kasir: transaksi Malang, pajak 10% + service 5% ditambahkan di atas harga
- [ ] Buka URL detail agenda Surabaya: 404
- [ ] Restock hanya bisa ke Malang (cabang terkunci)

### A3. CS Denpasar (`putu@kimaya.test`)
- [ ] Kasir: harga **sudah termasuk** pajak, total sama dengan harga layanan (tidak ditambah pajak lagi)
- [ ] Service charge 7% tampil sesuai hitungan
- [ ] Hanya data Denpasar yang terlihat di semua menu

### A4. CS nonaktif (`yuni@kimaya.test`)
- [ ] Login ditolak dengan pesan di kolom email
- [ ] Kalau akun dinonaktifkan Admin saat sedang login (uji dari 2 browser): klik apa pun langsung dikeluarkan ke halaman masuk

### A5. Admin (`admin@kimaya.test`)

**Login dan menu**
- [ ] Sidebar tepat 10 menu: Beranda, Voucher, Produk, Layanan, Terapis, Customer, Analitik, Komisi, Void, Pengaturan
- [ ] **Tidak ada** Kasir dan Agenda (khusus CS)
- [ ] Ada pemilih cabang ("Semua cabang" / cabang tertentu) di Beranda, Analitik, Produk, Komisi

**Operasional**
- [ ] Customer: tambah, ubah, hapus, gabung duplikat, sesuaikan poin manual
- [ ] Voucher: tab Template (buat, ubah, hapus), Terbit gratis banyak kode, daftar Kode, batalkan kode, Cek Voucher
- [ ] Produk: tambah, ubah, nonaktifkan, Restock semua cabang, **Opname**, Pergerakan stok
- [ ] Layanan: layanan, varian, harga per cabang, durasi (menit + harga), bahan layanan (2+ bahan = pilih satu di kasir)
- [ ] Terapis: daftar, jadwal mingguan, libur/cuti
- [ ] Komisi: laporan per terapis, rincian, ekspor, aturan komisi (tambah/ubah/hapus)
- [ ] Void: antrean Menunggu; setujui dan tolak (tolak wajib catatan); tandai refund selesai
- [ ] Pengaturan: Cabang & pajak, Metode bayar, **Akun staf** (tambah, ubah, reset sandi, nonaktifkan), Membership & poin, Tipe diskon, Alasan pembatalan, Template WhatsApp
- [ ] Pengaturan > Migrasi Zenwel: halaman "Segera" (memang belum ada, bukan bug)
- [ ] Settlement: bisa melihat, **tidak ada** tombol Simpan (hanya CS)

**Batas**
- [ ] `/kasir` dan `/agenda` lewat URL: 403
- [ ] Profil customer: tombol **Buat agenda** tidak ada (hanya Edit)
- [ ] `/pengaturan/layanan` dan `/pengaturan/void` (alamat lama) menghasilkan 404

### A6. Owner (`owner@kimaya.test`)  (diubah 27 Nov: hanya memantau)
- [ ] Sidebar hanya **2 menu**: Beranda dan Analitik
- [ ] Beranda: ada pemilih cabang, data semua cabang; link "Buka agenda" **tidak** muncul
- [ ] Analitik > Laporan: semua laporan, filter cabang dan tanggal, ekspor CSV
- [ ] Analitik: laporan komisi dan laporan khusus Admin/Owner (mis. Penukaran voucher, Saldo poin) terbuka; "Koreksi komisi per faktur" **tidak ada** (hanya CS dan Admin)
- [ ] Analitik > Settlement: bisa melihat daftar dan detail, tidak ada tombol Simpan
- [ ] Dari laporan "Daftar faktur", klik nomor faktur: struk terbuka, tombol kembali bertuliskan **Analitik**, tidak ada tombol ajukan void atau koreksi
- [ ] Ketik di URL: `/kasir`, `/agenda`, `/voucher`, `/produk`, `/layanan`, `/terapis`, `/customer`, `/komisi`, `/void`, `/pengaturan`, `/pengaturan/cabang`, `/pengaturan/akun` semuanya 403

---

## B. Per fitur (matriks role)

Isi sel: **ya** = bisa penuh, **lihat** = hanya lihat, **403** = ditolak, **cabang** = hanya cabangnya. Centang kolom role kalau hasilnya sesuai.

| No | Fitur | CS | Admin | Owner | Dicek |
|---|---|---|---|---|---|
| 1 | Beranda | cabang | semua cabang | semua cabang | [ ] |
| 2 | Kasir (transaksi, bayar, struk) | ya (cabang) | 403 | 403 | [ ] |
| 3 | Agenda (buat, status, batal, libur) | ya (cabang) | 403 | 403 | [ ] |
| 4 | Cek Voucher | ya | ya + batalkan kode | 403 | [ ] |
| 5 | Voucher: Template, Kode, Terbit gratis | 403 | ya | 403 | [ ] |
| 6 | Produk: lihat daftar dan stok | cabang | semua cabang | 403 | [ ] |
| 7 | Produk: Restock | ya (cabang) | ya | 403 | [ ] |
| 8 | Produk: Opname | 403 | ya | 403 | [ ] |
| 9 | Produk: tambah, ubah, hapus | 403 | ya | 403 | [ ] |
| 10 | Layanan, varian, resep | 403 | ya | 403 | [ ] |
| 11 | Terapis dan jadwal | 403 | ya | 403 | [ ] |
| 12 | Customer: lihat, tambah, ubah | ya | ya | 403 | [ ] |
| 13 | Customer: hapus, gabung, poin manual | 403 | ya | 403 | [ ] |
| 14 | Analitik: Laporan | cabang | semua | semua | [ ] |
| 15 | Analitik: Settlement | simpan (cabang) | lihat | lihat | [ ] |
| 16 | Komisi: menu, aturan | 403 | ya | 403 (laporan lewat Analitik) | [ ] |
| 17 | Koreksi komisi per faktur | ya (cabang) | ya | 403 | [ ] |
| 18 | Ajukan void/refund | ya (cabang) | ya | 403 | [ ] |
| 19 | Setujui/tolak void dan refund | 403 | ya | 403 | [ ] |
| 20 | Buka struk faktur | cabang | ya | ya (lewat laporan, hanya baca) | [ ] |
| 21 | Pengaturan umum (cabang, metode, membership, diskon, alasan, WA) | 403 | ya | 403 | [ ] |
| 22 | Akun staf | 403 | ya | 403 | [ ] |
| 23 | Migrasi Zenwel | 403 | halaman "Segera" | 403 | [ ] |

Cara cepat memeriksa kolom 403: login sebagai role itu, tempel URL langsung di address bar (bukan klik menu). Harus muncul halaman "403 Forbidden".

---

## C. Fitur baru 27 Nov (belum ada di panduan lain)

Catatan: Kasir dan Agenda khusus CS, jadi C5, C6, dan C7 diuji dengan akun CS.

### C1. Sidebar ikon dan lebar (semua role)
- [ ] Awal pertama: sidebar sempit, hanya ikon; arahkan kursor ke ikon, nama menu muncul sebagai tooltip
- [ ] Klik tombol `>` di tepi kanan sidebar: melebar, ikon + nama menu di kanan ikon, nama user dan "Role · Keluar" tampil
- [ ] Klik lagi: menyempit; isi halaman ikut bergeser (tidak tertimpa)
- [ ] Muat ulang halaman (F5): pilihan lebar/sempit **diingat**
- [ ] Layar pendek: daftar menu bisa digulir, avatar dan Keluar tetap terlihat

### C2. Login
- [ ] Logo Kimaya Experience tampil di halaman masuk; tab browser menampilkan favicon
- [ ] Kolom sandi punya **ikon mata**; klik memperlihatkan sandi, klik lagi menyembunyikan (hanya ikon, tanpa tulisan)

### C3. Menu dipisah dari Pengaturan (Admin)
- [ ] Layanan, Terapis, Void adalah menu sendiri di sidebar (bukan di dalam Pengaturan)
- [ ] Pengaturan hanya berisi: Cabang & pajak, Metode bayar, Akun staf, Membership & poin, Tipe diskon, Alasan pembatalan, Template WhatsApp, Migrasi Zenwel
- [ ] Halaman Layanan, Terapis, Void tampil dalam kartu putih yang rapi seperti halaman lain

### C4. Panah dropdown (semua halaman)
- [ ] Dropdown yang bisa dipilih: panah kecil dekat teks, jaraknya sama di semua halaman (coba Produk, Analitik, Agenda, form Akun)
- [ ] Dropdown yang **terkunci** (mis. Cabang untuk CS, form Restock cabang): **tanpa panah**, tidak bisa diklik
- [ ] Teks panjang di dropdown tidak menimpa panah

### C5. Tambah customer langsung dari Kasir (hanya CS)
- [ ] Kasir: ada tombol **+ Baru** di samping pencarian customer
- [ ] Klik: muncul form "Customer baru" (nama, HP, jenis kelamin, tanggal lahir, email, catatan)
- [ ] Simpan dengan nama dan HP baru: form menutup, customer **langsung terpasang** di keranjang, item di keranjang **tidak hilang**
- [ ] Nama atau HP kosong: pesan merah di form, tidak tersimpan
- [ ] HP yang sudah dipakai customer lain: ditolak dengan pesan "Nomor sudah terdaftar atas nama ..."
- [ ] Customer itu muncul di menu Customer setelahnya

### C6. Tambah customer langsung dari Agenda baru (hanya CS)
- [ ] Agenda > Agenda baru: tombol **+ Baru** di samping kolom cari customer
- [ ] Simpan customer baru: form menutup, customer terpasang, **panel Agenda baru tetap terbuka**, isian lain tidak hilang
- [ ] Cari nama yang tidak ada: teks "Klik + Baru untuk menambahkan"

### C7. Pemilih layanan di Agenda baru
- [ ] Kolom layanan berupa tombol "Pilih layanan" (bukan dropdown panjang)
- [ ] Klik: popup "Pilih layanan" dengan kolom cari dan satu baris per **nama treatment** (7 treatment), tiap baris menampilkan ringkasan ("2 varian · mulai Rp ..." atau "durasi · harga")
- [ ] Ketik "bal": hanya Balinese Massage; ketik "zzz": "Tidak ada layanan yang cocok"
- [ ] Treatment dengan beberapa varian (Balinese): klik membuka popup **durasi** dengan harga per durasi dan tombol **Kembali**
- [ ] Treatment dengan satu varian (Hot Stone, Body Scrub): **langsung terpilih** tanpa popup durasi
- [ ] Setelah dipilih, tombol menampilkan "Nama · durasi · harga" dan total di bawah panel ikut berubah
- [ ] Body Scrub: kolom pilihan aroma muncul di bawah layanan
- [ ] Tambah layanan ke-2 dan ke-3: tiap baris punya pemilih sendiri; Hapus baris bekerja
- [ ] Klik di luar popup atau tombol x: popup menutup tanpa mengubah pilihan

### C8. Tambah produk di Restock dan Opname
- [ ] Restock (CS dan Admin): tombol **+ Tambah produk** di kanan atas tabel (bukan kolom ketik)
- [ ] Klik: popup "Pilih produk" dengan kolom cari (nama atau SKU) dan daftar produk beserta SKU dan stok
- [ ] Ketik "oil": daftar menyempit; klik satu: popup menutup, produk masuk tabel, kolom **Jumlah masuk** langsung terfokus
- [ ] Produk yang sudah masuk tabel **tidak muncul lagi** di popup; kalau semua sudah masuk: "Semua produk sudah ditambahkan"
- [ ] Teks tabel kosong: "Belum ada produk. Klik Tambah produk di kanan atas."
- [ ] Opname (hanya Admin): tombol sama; **Tambah semua produk** tetap ada; label di popup "sistem" (bukan "stok")
- [ ] Simpan Restock dengan jumlah terisi: stok bertambah, tercatat di Pergerakan sebagai restock

### C9. Owner hanya memantau (lihat A6)
- [ ] Setujui void oleh Owner sudah **tidak ada**: hanya Admin (cek: Owner buka `/void` = 403; Admin bisa setujui)

---

## D. Yang memang belum ada (jangan dianggap bug)
- Migrasi Zenwel (menunggu file ekspor dari Zenwel)
- Foto terapis (sementara avatar inisial)
- Kirim WA otomatis (hanya tombol buka WhatsApp manual)
- Poin kedaluwarsa (poin memang tidak hangus)
- Kolom "Dipakai 30 hari" di Tipe diskon dan Alasan pembatalan
- Tampilan sebagian halaman belum dipoles persis ke desain FigCraft

---

## E. Cara melapor temuan

Satu temuan satu baris, tulis: **ID/nomor baris**, **akun**, **langkah**, **yang terjadi**, **yang diharapkan**, dan tangkapan layar kalau bisa. Contoh:

`C7, cs@kimaya.test, Agenda baru > pilih layanan > ketik "bal" > klik Balinese, popup durasi tidak muncul, harusnya muncul. [screenshot]`
