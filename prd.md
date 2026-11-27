# PRD — Kimaya Experience POS

| | |
|---|---|
| Versi | 1.1 |
| Tanggal | 27 November 2026 (v1.0 dikunci 24 November) |
| Status | Disetujui; backend selesai, tinggal Migrasi Zenwel + UAT |
| Menggantikan | Zenwel (POS lama, dipakai di banyak cabang) |
| Stack | Laravel + Inertia (React) + Tailwind, MySQL, raw SQL query |

---

## 1. Latar Belakang & Tujuan

Kimaya Experience (spa & wellness, 9 cabang) memakai Zenwel sebagai POS. Masalah: biaya langganan, tidak ada API, data tidak sepenuhnya milik sendiri, fitur tidak bisa disesuaikan.

Sistem sebelumnya (Kimaya Reserve) terlalu banyak fitur dan akses terpecah (subdomain dan halaman berbeda per peran), sehingga sulit dikelola.

**Tujuan:**
1. Satu aplikasi untuk semua peran. Menu dan fitur yang tampil ditentukan oleh akun yang login.
2. Bisa dipakai di banyak cabang dengan data terpusat.
3. Hanya fitur yang benar-benar dipakai operasional harian spa.
4. Data customer dari Zenwel bisa dipindahkan.

**Indikator sukses:**
- Satu transaksi kasir selesai di bawah 1 menit (customer sudah ada).
- Laporan harian per cabang tersedia tanpa rekap manual.
- Semua cabang lepas dari Zenwel.

---

## 2. Scope

### 2.1 Masuk MVP
| No | Modul | Ringkasan |
|---|---|---|
| M1 | Autentikasi & Akses | Login email + sandi, 3 role, CS terkunci ke 1 cabang |
| M2 | Master Data | Cabang, layanan + harga per cabang, produk, terapis, metode bayar |
| M3 | Customer | Data customer, riwayat kunjungan, catatan |
| M4 | Agenda | Reservasi diinput CS (walk-in / telepon / WA), jadwal terapis |
| M5 | Kasir | Transaksi layanan + produk + voucher, bayar gabungan, struk |
| M6 | Voucher | Template voucher, jual di kasir, kode sekali pakai |
| M7 | ~~Shift Kas~~ | **Dihapus 26 Nov.** Tanpa buka/tutup shift dan kas masuk/keluar; pencocokan uang ditangani Settlement harian (M11) |
| M8 | Void & Refund | CS/Admin ajukan, Admin setujui |
| M9 | Stok Produk | Stok per cabang, restock, opname |
| M10 | Komisi Terapis | Dihitung otomatis per item, disimpan saat transaksi |
| M11 | Beranda dan Analitik | Beranda (isi Beranda Zenwel); Analitik = katalog laporan + settlement harian (skema Kimaya Reserve) |
| M12 | Migrasi | Impor customer dari Zenwel |
| M13 | Membership (Magic Card) | Jual kartu member di kasir, diskon member otomatis, free treatment ulang tahun |
| M14 | Loyalty Point | Poin dari belanja layanan member, ditukar jadi potongan di kasir |
| M15 | Toko Online | Etalase voucher dan Magic Card tanpa login, bayar transfer Moota. Poin ditanyakan ke CS. Draf 27 Nov, dikerjakan setelah pilot POS stabil |

### 2.2 Tidak masuk (sengaja dibuang)
Member app / login customer, OTP WhatsApp, stamp, tier member, booking online, paket/bundle prepaid, absensi, subdomain terpisah per peran. (Toko voucher online dan pembayaran online **masuk M15** sejak 27 Nov, tanpa login dan lewat Moota, bukan Tripay.)

---

## 3. Role & Hak Akses

| Role | Cakupan cabang | Fungsi |
|---|---|---|
| **CS** | 1 cabang (ditetapkan di akun) | Operasional depan: kasir, agenda, customer, jual voucher |
| **Admin** | Semua cabang | Operasional pusat: master data, akun staf, voucher, persetujuan. **Tidak memakai Kasir dan Agenda** (khusus CS, keputusan 27 Nov) |
| **Owner** | Semua cabang | **Hanya memantau**: Beranda dan Analitik (laporan, settlement). Tidak punya menu lain dan tidak mengubah data apa pun (keputusan 27 Nov) |

### 3.1 Matriks akses

| Fitur | CS | Admin | Owner |
|---|:-:|:-:|:-:|
| Beranda (isi Beranda Zenwel) | cabangnya | semua | semua |
| Kasir (transaksi) | ya (cabangnya) | - | - |
| Jual voucher (dapat kode) | ya | - (hanya terbit gratis di menu Voucher) | - |
| Agenda | kelola (cabangnya) | - | - |
| Customer | lihat/tambah/ubah | penuh (termasuk hapus, gabung duplikat) | - |
| Layanan & harga per cabang | lihat | penuh | - |
| Produk & stok | lihat + restock cabangnya | penuh | - |
| Terapis & jadwal | atur jadwal/libur cabangnya | penuh | - |
| Template voucher & voucher gratis | - | penuh | - |
| Cek Voucher | ya | ya + batalkan kode | - |
| Ajukan void/refund | ya | ya | - |
| Setujui void/refund | - | ya | - |
| Aturan komisi | - | penuh | - (laporan komisi lewat Analitik) |
| Analitik: Laporan | cabangnya (laporan tertentu Admin/Owner saja, lihat M11) | semua | semua |
| Analitik: Settlement | simpan (cabangnya) | pantau | pantau |
| Koreksi komisi per faktur | ya (cabangnya) | ya | - |
| Akun staf | - | penuh | **tidak ada** |
| Pengaturan (metode bayar, pajak) | - | penuh | - |
| Migrasi data | - | ya | - |
| Buka struk faktur (dari laporan Analitik) | cabangnya | ya | ya (hanya baca) |

**Owner hanya memantau (27 Nov):** menu Owner hanya Beranda dan Analitik. Menu lain dan semua aksi tulis, termasuk menyetujui void/refund, ditolak server (403). Owner tetap bisa membuka struk faktur dari laporan Analitik (hanya baca).

**Implementasi:** role disimpan di `users.role`, peta izin di satu file `config/permissions.php`. Menu sidebar dan middleware membaca peta yang sama, sehingga mengubah akses cukup di satu tempat. Tabel izin di database baru dibuat bila nanti perlu role kustom.

---

## 4. Kebutuhan Fungsional

### M1. Autentikasi & Akses
- Login email + sandi. Akun dibuat Admin (tidak ada daftar mandiri).
- Akun CS wajib punya `branch_id`. Semua data operasional CS otomatis difilter ke cabangnya di sisi server, bukan hanya disembunyikan di UI.
- Akun bisa dinonaktifkan (tidak dihapus, demi jejak transaksi).
- Reset sandi oleh Admin.
- Admin/Owner punya pemilih cabang di header ("Semua cabang" / cabang tertentu).

### M2. Master Data
- **Cabang:** kode (dipakai di nomor invoice), nama, alamat, telepon, jam buka, status aktif.
- **Kategori layanan & layanan:** nama layanan, kategori, status aktif.
- **Varian layanan** (seperti Kimaya Reserve): tiap layanan punya satu atau lebih varian berisi nama, durasi (menit), harga dasar. Contoh: Balinese Massage → 60 menit Rp250.000, 90 menit Rp350.000. Yang dijual, dijadwalkan, dan dihitung di kasir adalah **varian**.
- **Harga per cabang:** harga varian bisa berbeda per cabang. Bila tidak diisi, memakai harga dasar. Varian bisa dinonaktifkan per cabang.
- **Produk:** SKU, nama, satuan, harga jual, harga modal, status, dan penanda **bisa dijual** (`is_sellable`). Dua jenis:
  | Jenis | Contoh | Di kasir |
  |---|---|---|
  | Produk jual (retail) | body lotion, minyak aromaterapi kemasan, merchandise | tampil di tab Produk |
  | Produk bahan (include treatment) | minyak pijat, scrub, masker, handuk sekali pakai | tidak tampil, dipotong otomatis lewat treatment |
- **Satuan produk:** `pcs`, `lembar`, `pasang`, `sachet`, `botol`, `tube`, `pot`, `pack`, `box`, `ml`, `liter`, `gr`, `kg`. Stok dan resep memakai satuan yang sama per produk (bahan cair sebaiknya `ml`, bubuk/krim `gr`). Mengganti satuan tidak mengonversi stok.
- **Resep bahan per varian layanan (per cabang):** daftar bahan yang selalu terpakai tiap treatment. Contoh: Balinese Massage 60 = Minyak Pijat 30 ml + Handuk Sekali Pakai 1 pcs. Resep bisa beda per cabang.
- **Pilihan produk per layanan:** grup pilihan yang wajib dipilih CS di kasir. Contoh: Body Scrub, grup "Aroma Scrub": Avocado / Gayo Coffee / Aloe, masing-masing dengan takaran (mis. 50 gr).
- **Terapis:** nama, foto, HP, cabang, status aktif. Terapis tidak login.
- **Jadwal terapis:** jam kerja mingguan + libur/cuti per tanggal.
- **Metode bayar:** Tunai, QRIS, EDC (Debit/Kredit), Transfer, Voucher. Bisa ditambah/nonaktifkan oleh Admin, dan dibatasi ke cabang tertentu (mis. EDC BCA hanya di cabang yang punya mesinnya; tanpa batasan = semua cabang). Dicatat manual tanpa integrasi mesin EDC/QRIS; nomor referensi opsional.
- **Pajak & service charge (per cabang, diatur Admin di Pengaturan):**
  | Pengaturan | Pilihan |
  |---|---|
  | Pajak | aktif/nonaktif, persen (mis. 10%) |
  | Service charge | aktif/nonaktif, persen (mis. 5%) |
  | Mode harga | `exclusive` (ditambahkan di atas harga) atau `inclusive` (sudah termasuk di harga, struk menampilkan rinciannya) |
  
  Disimpan di tabel cabang karena tiap kota bisa berbeda. Persen yang berlaku disalin ke transaksi (snapshot), jadi perubahan setting tidak mengubah transaksi lama.

### M3. Customer
- Wajib: nama, nomor HP (unik, dinormalisasi ke format 62...). Opsional: jenis kelamin, tanggal lahir, email, catatan (alergi, preferensi tekanan, dsb).
- Customer berlaku lintas cabang (satu database customer).
- Riwayat: daftar transaksi, layanan, terapis, voucher dipakai.
- Admin bisa menggabungkan customer duplikat.

### M4. Agenda
- CS membuat reservasi: customer, tanggal-jam, satu atau lebih layanan, terapis per layanan, sumber (walk-in / telepon / WA / lainnya), catatan.
- Tampilan kalender harian per terapis di cabangnya.
- Sistem mencegah terapis dobel jadwal dan memberi peringatan bila di luar jam kerja / sedang libur.
- Status: `booked` → `arrived` → `in_progress` → `done`, atau `cancelled` / `no_show`.
- Batal / no-show wajib memilih **alasan** dari daftar Alasan Pembatalan (diatur Admin, seperti Zenwel); tercatat siapa yang membatalkan. Dipakai di laporan Pembatalan agenda.
- Dari agenda, tombol **"Bayar"** membuka kasir dengan item terisi otomatis.
- Walk-in boleh langsung ke kasir tanpa agenda.
- **Tambah treatment di tengah sesi:** selama agenda belum dibayar, CS bisa menambah layanan (beserta terapis dan jam) ke agenda yang sama. Saat checkout semua layanan tergabung dalam satu tagihan.
- **Belum dibayar:** agenda berstatus `arrived` / `in_progress` yang belum dibayar tampil di daftar "Belum dibayar". Agenda hanya bisa `done` setelah dibayar.
- Yang dijadwalkan hanya terapis. Ruangan/bed tidak dijadwalkan.
- **Kirim WA manual:** tombol "Kirim WA" di agenda membuka WhatsApp (wa.me) dengan pesan tersusun otomatis, CS tinggal tekan kirim. Jenis pesan:
  | Pesan | Kapan dipakai |
  |---|---|
  | Konfirmasi reservasi | setelah agenda disimpan |
  | Pengingat H-1 | daftar "Reservasi besok" di agenda, CS kirim satu per satu |
  | Kode voucher | dari struk penjualan voucher, ke nomor penerima |
  
  Isi pesan: nama customer, tanggal-jam, cabang, layanan, terapis (atau kode voucher + masa berlaku + cabang berlaku). Template teks diatur Admin di Pengaturan. Agenda mencatat kapan pengingat terakhir dikirim, supaya CS tahu siapa yang belum dihubungi.
  Kirim otomatis (WAHA / WA Business API) ditunda setelah MVP, bila no-show tinggi atau CS kewalahan.

### M5. Kasir
- **Alur sama dengan kasir Kimaya Reserve (`Pos/Screen.tsx`), hanya tampilannya dibuat ulang** (desain `design/02-kasir.png` s.d. `02c-kasir-bayar.png`): katalog kiri (tab Layanan/Produk/Voucher/Magic Card, kategori, cari; satu kartu per layanan) → klik kartu: pilih durasi/varian bila lebih dari satu → pilih produk pilihan (mis. aroma) bila ada → masuk keranjang dengan notifikasi. Panel kanan berisi customer, baris item (durasi, pilihan produk, jadwal: kosong = sekarang / menyambung item sebelumnya, terapis dengan jam tersedia dan tanda cuti/sibuk, jumlah, diskon), ringkasan, tombol metode bayar yang menambah baris pembayaran berisi sisa tagihan, catatan, daftar alasan tombol Bayar belum aktif, lalu **Bayar & Simpan** dan **Bayar nanti (masuk Agenda)**. Pembayaran diisi langsung di panel, tanpa modal terpisah.
- Beda dari Reserve: kode voucher dan poin masuk sebagai baris metode bayar (bukan voucher member per baris), diskon member 15% otomatis di baris, tanpa kode promo, tanpa pilih "CS bertugas" (CS = akun yang login).
- Pilih / tambah customer cepat (cari nama atau HP). Wajib ada customer untuk transaksi layanan.
- Tambah item: layanan (harga sesuai cabang), produk, voucher (untuk dijual).
- Setiap item layanan wajib pilih terapis. Produk boleh tanpa terapis.
- Layanan yang punya grup pilihan produk wajib dipilih variannya (mis. aroma scrub). Pilihan tercetak di struk.
- **Diskon, dua cara** (per item atau per transaksi):
  1. **Diskon preset:** pilih dari daftar Tipe Diskon yang dibuat Admin (nama, persen/nominal, cabang berlaku, aktif/nonaktif). Contoh: Happy Hour Surabaya 10%, Kompensasi 20%, Diskon Staf 40%.
  2. **Diskon manual:** ketik nominal/persen sendiri dengan **alasan wajib**.
  Semua diskon tercatat (siapa, berapa, alasan) di laporan diskon.
- Pembayaran gabungan: beberapa metode dalam satu transaksi, total harus pas. Tunai bisa menghitung kembalian.
- Kode voucher dimasukkan sebagai metode bayar (lihat M6).
- **Bayar nanti (seperti Kimaya Reserve):** tombol "Bayar nanti (masuk Agenda)" untuk walk-in yang ingin bayar setelah treatment. Layanan dicatat sebagai agenda berstatus `arrived` **tanpa** faktur; customer wajib; hanya layanan (produk ditambahkan saat checkout). Bayar nanti **bukan** metode bayar dan bukan piutang: tagihan tetap dilunasi hari itu lewat tombol Bayar di agenda.
- Nomor invoice: `KE-{KODECABANG}-{YYMMDD}-{urut}`.
- Struk: cetak thermal 80mm lewat browser, berisi cabang, item, terapis, diskon, pembayaran, kode voucher bila menjual voucher.

### M6. Voucher
**Template voucher (dibuat Admin):**
| Field | Keterangan |
|---|---|
| Nama | mis. "Gift Voucher 200K", "Free Balinese 60" |
| Tipe | `nominal` (potong Rp), `percent` (potong %), `free_treatment` (gratis treatment) |
| Nilai | Rp untuk nominal, % untuk percent; tidak diisi untuk free_treatment |
| Treatment & varian berlaku | centang layanan, lalu centang varian yang berlaku (seperti form voucher Kimaya Reserve). Centang layanan tanpa memilih varian = semua varian layanan itu. **Wajib** untuk free_treatment; opsional untuk nominal/percent (kosong = semua layanan) |
| Maks potongan | khusus percent (opsional) |
| Minimal transaksi | opsional |
| Harga jual | diisi = bisa dijual di kasir; kosong = hanya bisa diterbitkan gratis oleh Admin |
| Masa berlaku | jumlah hari sejak kode diterbitkan, atau tanggal akhir tetap. **Wajib diisi** (tanggal expired harus ada; keputusan PIC 27 Nov) |
| Cabang berlaku | semua cabang atau cabang tertentu |
| Status | aktif / nonaktif |

**Penerbitan kode:**
- **Jual (CS di kasir):** voucher ditambahkan sebagai item, setelah lunas sistem membuat kode unik (mis. `KEV-7H2K-9PQM`), tercetak di struk. Customer bisa memberikan kode ke orang lain.
- **Gratis (Admin):** Admin menerbitkan satu atau banyak kode sekaligus (promo, kompensasi, kolaborasi) dengan catatan alasan.

**Pemakaian:**
- Kode diketik atau **di-scan QR-nya** (scanner USB / kamera) di kasir sebagai metode bayar "Voucher". Sistem memvalidasi: ada, aktif, belum dipakai, belum kedaluwarsa, berlaku di cabang ini, memenuhi minimal transaksi, ada varian berlaku di transaksi (bila treatment dicentang). Bila ditolak, alasannya ditampilkan (mis. "Sudah dipakai 12 Nov di Cabang Kemang, INV KE-KMG-261112-0004").
- **Dasar potongan:**
  | Tipe | Potongan |
  |---|---|
  | nominal | min(nilai, sisa tagihan). Bila treatment dicentang: dibatasi total varian berlaku |
  | percent | % dari total **layanan saja** (produk tidak ikut). Bila treatment dicentang: hanya varian berlaku. Dibatasi maks potongan |
  | free_treatment | harga 1 unit varian berlaku di cabang ini. Bila ada beberapa baris berlaku, yang termahal |
- **Upgrade varian:** hanya varian yang dicentang Admin yang berlaku. Mis. voucher dicentang Balinese 60 saja, customer ambil 90 menit → voucher ditolak. Bila Admin ingin membolehkan, centang juga varian 90.
- **Pajak & service charge** tetap dihitung dari harga penuh; voucher hanya mengurangi yang harus dibayar (voucher = metode bayar).
- **Sekali pakai.** Sisa nilai nominal yang tidak terpakai hangus.
- **Satu transaksi hanya boleh memakai satu kode voucher.**

**QR voucher:** setiap kode punya QR (isi = kode). QR tercetak di struk penjualan voucher dan di cetakan voucher gratis. Pesan WA berisi kode teks.

**Menu Cek Voucher (CS, Admin):** ketik / scan kode tanpa membuka kasir. Menampilkan: nama voucher, tipe & nilai, treatment/varian berlaku, cabang berlaku, status (aktif / terpakai / kedaluwarsa / dibatalkan), tanggal terbit & kedaluwarsa, asal (dijual di invoice mana / gratis oleh siapa), dan detail pemakaian (tanggal, cabang, invoice). Admin bisa membatalkan kode dari sini dengan alasan.
- Bila transaksi di-void, kode yang dipakai kembali aktif (bila belum kedaluwarsa); kode yang dijual di transaksi tersebut ikut dibatalkan (bila belum dipakai).

### M7. Shift Kas (dihapus)
Keputusan 26 Nov: fitur shift dibuang total (tabel `shifts`, `cash_movements`, kolom `sales.shift_id`). Tidak ada buka/tutup shift, modal awal, atau kas masuk/keluar. Uang fisik dicocokkan lewat **Settlement harian per cabang** (lihat M11).

### M8. Void & Refund
- CS atau Admin mengajukan dari detail transaksi dengan alasan.
- Admin menyetujui / menolak (Owner hanya memantau).
- **Void** (setujui): transaksi berstatus void, stok produk dikembalikan, voucher dikembalikan, komisi batal, tidak dihitung di laporan penjualan.
- **Refund:** sama seperti void + status pengembalian uang (`pending` → `refunded`) dicatat manual beserta metode pengembalian.
- Semua tindakan tercatat di audit log.

### M9. Stok Produk
- Stok per produk per cabang, dalam satuan produk tersebut.
- Pergerakan stok dicatat: `restock`, `sale` (produk jual terjual), `usage` (bahan terpakai treatment), `void` (dikembalikan), `adjust` (koreksi), `opname`.
- Saat transaksi dibayar, stok dipotong otomatis:
  | Sumber | Yang dipotong |
  |---|---|
  | Produk jual di keranjang | qty produk |
  | Layanan | semua bahan di resep cabang ini x qty layanan |
  | Pilihan produk | takaran varian yang dipilih x qty layanan |
- **Stok boleh minus.** Transaksi tidak pernah diblokir karena stok habis (antisipasi lupa input restock). Stok minus ditandai merah di daftar stok dan laporan.
- **Stok minimum:** tiap produk punya `min_stock` (diatur Admin, berlaku sama di semua cabang; kosong = tidak dipantau). Status per cabang: **Menipis** (0 < stok ≤ minimum), **Habis** (stok = 0), **Minus** (stok < 0). Tampil di laporan Stok produk (filter status), urut dari yang paling kritis.
- Void mengembalikan semua potongan stok transaksi tersebut.
- Restock oleh CS (cabangnya) dan Admin, input dalam satuan produk (mis. restock 2 botol minyak 1 liter = 2000 ml). Opname oleh Admin.
- Laporan pemakaian bahan per cabang per periode (pemakaian sistem vs hasil opname).

### M10. Komisi Terapis
Mengikuti aturan yang sudah berjalan di POS Kimaya Reserve:
- **Cakupan aturan:** layanan, produk, atau membership (Magic Card).
- **Prioritas (paling spesifik menang):** terapis + item > terapis > item > aturan umum.
- **Tipe:** persen atau nominal tetap. Nominal dihitung per unit (qty 2 = 2x nominal).
- **Aturan bawaan:** semua layanan 5%.
- **Dasar hitung:** nilai baris setelah diskon. Pembayaran pakai voucher **tidak** mengurangi dasar komisi.
- **Produk berkomisi** (mis. produk dengan komisi nominal) wajib memilih terapis di baris kasir.
- **Snapshot:** komisi dihitung saat transaksi disimpan dan disimpan per baris, jadi perubahan aturan tidak mengubah transaksi lama. Void membatalkan komisi.
- **Menu Komisi (Admin; Owner melihat laporan komisi lewat Analitik):** kelola aturan, laporan per terapis per periode + rincian per transaksi + ekspor.
- **Koreksi komisi per faktur (CS cabangnya, Admin):** ganti terapis atau nilai komisi per baris faktur bila salah input; tercatat di audit log (seperti Kimaya Reserve).

### M11. Beranda dan Analitik (skema sama dengan Kimaya Reserve, tampilan dibuat ulang)
Dua menu terpisah:
- **Beranda**: menu sendiri, isinya mengikuti **Beranda Zenwel** (juga sama dengan Dashboard Kimaya Reserve). Halaman pertama setelah login.
- **Analitik**: satu halaman dengan 2 tab, **Laporan** dan **Settlement**.

Data CS selalu terkunci ke cabangnya; Admin dan Owner bisa memilih cabang atau "Semua cabang". Semua filter memakai rentang tanggal.

**Menu Beranda**
Isi = data Beranda Zenwel, ditampilkan dengan gaya desain kita. Filter cabang (Admin/Owner) + rentang tanggal (bawaan 7 hari terakhir).

| Bagian | Isi | Sumber |
|---|---|---|
| Kartu ringkasan | Total penjualan, Nilai agenda (rentang tanggal); Agenda akan datang (total + jumlah terkonfirmasi) dan Dibatalkan (7 hari ke depan) | Zenwel "Penjualan Terakhir" + "Agenda Yang Akan Datang" |
| Penjualan terakhir | grafik garis harian: Penjualan vs Nilai agenda, tooltip per hari, link Laporan harian | Zenwel "Penjualan Terakhir" |
| Agenda akan datang | batang bertumpuk per hari, 7 hari ke depan: terkonfirmasi (hijau) + dibatalkan (merah) | Zenwel "Agenda Yang Akan Datang" |
| Aktivitas agenda | 5 agenda terbaru: layanan - varian, customer, tanggal, durasi, terapis, "+N layanan" bila lebih dari 1, status, total; link ke Agenda | Zenwel "Aktifitas agenda" |
| 5 teratas | Layanan dan Produk: peringkat, nama, jumlah, panah naik/turun dibanding rentang sebelumnya yang sama panjang | Zenwel "5 Teratas" (Kelas tidak dipakai; Staf tidak ditampilkan sesuai keputusan user) |

- Nilai agenda = total harga layanan pada agenda aktif (bukan batal/no-show) di rentang tanggal, termasuk yang belum dibayar.
- Semua ikon memakai gaya **fill (solid)**, bukan garis.
- **Arah tampilan** (referensi `design/referensi/beranda-analitik.jpg`, desain `design/01-beranda.png`): sidebar ikon kiri, kartu putih sudut membulat di latar terang, warna utama biru (#2563EB). Tabel: tanpa ikon di baris, kolom No, baris selang-seling, kolom Aksi untuk data CRUD, pagination di bawah tabel. Ukuran layar desain landscape 16:9, 1440 x 810 (setara 1920 x 1080); tiap layar muat tanpa scroll halaman, tabel 6 baris per halaman. **Responsif:** 1440 x 810 adalah ukuran minimum tata letak. Layar lebih besar (mis. 1920 x 1080): sidebar tetap, area konten melebar, kolom tabel melebar rata, kartu paling bawah dan panel kanan ikut memanjang (tabel bisa menampilkan lebih banyak baris), pager dan tombol bawah tetap menempel di bawah. Layar lebih kecil (1366 x 768, 1280 x 720): seluruh tampilan diperkecil proporsional (95% / 89%), tidak ditata ulang.

**Menu Analitik, tab Laporan**
Katalog laporan per kategori. Setiap laporan berisi kartu ringkasan, grafik bila relevan, tabel, dan **ekspor CSV**. Faktur yang di-void tidak dihitung kecuali di laporan void.

| Kategori | Laporan | Isi / kolom utama | Akses |
|---|---|---|---|
| Keuangan | Laporan harian | ringkasan 1 hari: faktur, per metode bayar | CS, Admin, Owner |
| | Laporan rentang tanggal | daftar faktur + total per rentang | Admin, Owner |
| | Ringkasan keuangan | per hari: faktur, penjualan kotor, diskon, penjualan bersih, service charge, pajak, penggunaan voucher, penggunaan poin, total | CS, Admin, Owner |
| | Ringkasan pembayaran | per metode: jenis, jumlah, total + pie komposisi (voucher & poin ditandai sebagai penggunaan) | CS, Admin, Owner |
| | Ringkasan diskon | per jenis diskon (preset, manual, member, ulang tahun): baris, total diskon | CS, Admin, Owner |
| Penjualan | Performa treatment dan terapis | jumlah, omzet per treatment dan per terapis | CS, Admin, Owner |
| | Penjualan produk | produk, jumlah, faktur, omzet (terlaris dulu) | CS, Admin, Owner |
| | Penjualan per CS | akun pembuat faktur: faktur, total | CS, Admin, Owner |
| | Penjualan per jam | jam (waktu lokal): faktur, total | CS, Admin, Owner |
| | Penjualan di-void | no faktur, tanggal, customer, cabang, total, alasan, status refund, di-void oleh | CS, Admin, Owner |
| | Daftar faktur | semua faktur + buka struk | CS, Admin, Owner |
| Inventori | Stok produk | stok per cabang, minimum, status Menipis/Habis/Minus (minus merah), filter status | CS, Admin, Owner |
| | Log pergerakan stok | restock, sale, usage, void, adjust, opname | CS, Admin, Owner |
| | Konsumsi produk | bahan treatment + produk pilihan: produk, cabang, terpakai, faktur, stok sekarang | CS, Admin, Owner |
| Voucher | Penjualan voucher | no faktur, tanggal, customer, voucher, cabang, jumlah, nilai | CS, Admin, Owner |
| | Penukaran voucher | kode, voucher, tanggal pakai, cabang, invoice, nilai potongan | Admin, Owner |
| | Saldo voucher tersisa | kode aktif belum kedaluwarsa: voucher, berlaku sampai, nilai (untuk yang dijual) | Admin, Owner |
| Agenda | Pembatalan agenda | no agenda, tanggal, customer, layanan, cabang, status (batal/no-show), alasan, dibatalkan oleh + grafik alasan terbanyak | CS, Admin, Owner |
| | Detail agenda | no agenda, tanggal, jam, customer, layanan, terapis, cabang, sumber, status, nilai | CS, Admin, Owner |
| Pelanggan | Pembelanja teratas | maks 200: nama, telepon, faktur, total belanja, kunjungan terakhir | CS, Admin, Owner |
| | Retensi pelanggan | nama, telepon, belanja pertama, status baru/kembali, faktur, total | CS, Admin, Owner |
| Member & Poin (baru) | Member baru | Member ID, nama, tanggal jadi member, cabang, penjual | CS, Admin, Owner |
| | Saldo poin | member, saldo, poin didapat, poin ditukar | Admin, Owner |
| | Klaim ulang tahun | member, tanggal klaim, cabang, invoice | CS, Admin, Owner |
| Staf | Koreksi komisi per faktur | ubah terapis / komisi per baris faktur (tercatat audit) | CS, Admin |
| | Laporan komisi | per terapis per periode + rincian + ekspor | Admin, Owner |

Tidak dibawa dari Reserve: **Piutang** (Bayar Nanti tetap lunas hari itu) dan **Penjualan per channel** (tidak ada member app / booking online).

**Menu Analitik, tab Settlement (seperti Kimaya Reserve / Register Summary Zenwel)**
- Satu settlement per cabang per tanggal transaksi, mencakup semua metode bayar. Daftar menampilkan tanggal yang belum di-settle.
- Rekap per metode (jumlah transaksi + total sistem); metode uang aktif tetap muncul walau 0. CS input **total aktual** dari laporan mesin EDC, dashboard QRIS, mutasi transfer, dan uang tunai.
- Selisih per metode terlihat; selisih ≠ 0 wajib catatan.
- Voucher dan Poin hanya ditampilkan sebagai info (tidak dicocokkan), diletakkan di akhir.
- Ringkasan penjualan tanggal tersebut: jumlah faktur, subtotal, diskon, pajak, total.
- Setelah disimpan, pembayaran tanggal tersebut terkunci (`sale_payments.settlement_id`). Cetak dan ekspor hanya untuk yang sudah di-settle.
- **Cetak settlement** (tombol Cetak di rincian yang sudah disimpan): struk thermal 80mm lewat browser, sama seperti struk Kimaya Reserve (layar desain 7h). **Layar settlement (7b, 7g) memakai nama dan angka yang sama dengan struk**: Sub total, Diskon, Pajak & SC, Kode unik, Total penjualan (N trx), Total diharapkan, Total aktual, Total perbedaan, Voucher Redemption. Isi, berurutan:
  1. Kepala: **logo Kimaya Experience** (`kimaya-logo.png`), nama cabang, "Settlement", `Tanggal transaksi`, `Dicetak` (tanggal dan jam cetak).
  2. Ringkasan penjualan: Sub total, Diskon (bertanda minus), Pajak & SC (hanya bila lebih dari 0), Kode unik (hanya cabang Online), lalu **Total penjualan (N trx)** tebal.
  3. Per metode: semua metode uang yang berlaku di cabang walau Rp 0 (Tunai, QRIS, EDC, Transfer). Metode info tampil **bertanda minus**: "Voucher Redemption" (metode Voucher) dan "Poin".
  4. Pencocokan: **Total diharapkan** (jumlah sistem metode uang), **Total aktual** (yang diketik), **Total perbedaan** tebal (angka bertanda, atau tulisan "Pas" bila nol).
  5. Penyimpan: baris "CS" berisi nama penyimpan (cabang Online: baris "Admin"), lalu `Disimpan` (tanggal dan jam).
  6. Dua garis tanda tangan: penyimpan ("CS" atau "Admin") dan "Supervisor".
  Catatan selisih dan nomor batch tidak ikut tercetak (sama dengan Reserve); keduanya terlihat di rincian layar dan ekspor CSV.
- **CS** menyimpan settlement cabangnya; **Admin/Owner** memantau semua cabang tanpa tombol simpan.

### M12. Migrasi dari Zenwel
- Impor customer via file CSV/Excel hasil ekspor Zenwel.
- Proses: normalisasi HP → deteksi duplikat (HP sama) → pratinjau → impor. Customer tanpa HP tetap diimpor dengan penanda.
- Simpan `zenwel_id` untuk jejak.
- Satu file ekspor = satu cabang. Customer yang sama di beberapa cabang (HP sama) digabung jadi satu, cabang file pertama dicatat sebagai cabang asal.

**Format ekspor Zenwel (Customers.csv, 23 kolom):**
| Kolom Zenwel | Ke sistem baru |
|---|---|
| ID | `customers.zenwel_id` |
| Name | `name` |
| Mobile Number | `phone`, dinormalisasi. Nomor luar negeri (65, 61, 31, 41, ...) tetap disimpan apa adanya, jangan dipaksa 62 |
| Telephone | diabaikan (kosong semua) |
| Email | `email` |
| Gender | `F`/`M` → gender; `disable` / kosong → tidak diisi |
| Date of Birth | `birth_date` |
| Adress | `address` |
| Note | `notes` (bisa berisi baris baru) |
| Added | `created_at` (tanggal pertama terdaftar) |
| Last Visit | `zenwel_last_visit_at` |
| Appointments, No Shows, Total Sales, Total Invoice | ringkasan riwayat Zenwel (`zenwel_visits`, `zenwel_no_shows`, `zenwel_total_sales`), tampil di profil customer karena transaksi lama tidak dimigrasi |
| Membership ID, Tags, Family Card Number | menunggu keputusan (lihat Q9) |
| Loyalty Point | menunggu keputusan (Q10) |
| Outstanding | menunggu keputusan (Q11) |
| Blocked, Block Reason, Accepts Marketing | diabaikan |

Data final diekspor ulang dari Zenwel saat migrasi dijalankan (bukan file contoh ini). Pratinjau impor wajib menandai: tanpa HP, HP dipakai lebih dari satu customer, panjang HP tidak wajar.
- Layanan, produk, terapis diinput manual oleh Admin (jumlahnya kecil, sekaligus dirapikan).
- Riwayat transaksi lama tidak dimigrasi di MVP (tetap dapat dilihat di ekspor Zenwel).

### M13. Membership (Magic Card)
Menggantikan cara Zenwel (Magic Card = produk + tag manual + diskon dipilih manual) dengan status member yang dicek sistem.

- **Pembelian:** CS menjual "Magic Card" di kasir sebagai item tipe `membership`, harga **Rp100.000** (bisa diubah Admin). Customer wajib punya nomor HP dan **tanggal lahir**. Setelah lunas, customer otomatis menjadi member dan mendapat **Member ID** unik.
- **Masa berlaku:** lifetime (tidak kedaluwarsa, tidak ada perpanjangan).
- **Tidak bisa digabung:** transaksi yang memakai diskon member 15% tidak bisa memakai diskon lain (preset/manual) maupun kode voucher. Kasir menampilkan pilihan, CS memilih yang paling menguntungkan customer. Benefit ulang tahun dan penukaran poin tetap boleh bersama diskon member (sesama benefit member).
- **Berlaku di semua cabang.**
- **Benefit 1, harga khusus:** diskon **15%** otomatis untuk **treatment terpilih**. Admin mencentang layanan/varian yang mendapat harga member (pola sama dengan centang voucher). Diskon langsung terpasang di baris kasir saat customer member dipilih; CS tidak perlu memilih manual, dan customer non-member tidak bisa mendapatkannya.
- **Benefit 2, free treatment ulang tahun:** gratis **Traditional Massage 60"** sekali per tahun, berlaku dari tanggal ulang tahun sampai **+1 bulan**. Di kasir muncul tombol "Benefit Ulang Tahun" bila customer member sedang dalam jendela tersebut dan belum memakainya tahun ini. Klaim dicatat per customer per tahun, batal bila transaksi di-void.
- **Tanggal lahir member dikunci:** setelah terisi, hanya Admin yang bisa mengubah (mencegah benefit ulang tahun disalahgunakan).
- **Komisi:** penjual Magic Card dapat komisi seperti Kimaya Reserve (nominal tetap Rp20.000, terapis dipilih di baris kasir), diatur lewat aturan komisi.
- **Migrasi:** customer Zenwel bertag "member" diimpor sebagai member aktif dengan Member ID lama.
- Benefit, persen diskon, treatment terpilih, dan treatment ulang tahun bisa diubah Admin di Pengaturan Membership.

### M14. Loyalty Point (khusus member, aturan meniru Zenwel)
| Aturan | Nilai bawaan (diatur Admin) |
|---|---|
| Dapat poin | 1 poin per Rp1.000 dari nilai **layanan** setelah diskon (produk, voucher, Magic Card tidak dapat poin) |
| Minimal transaksi | Rp10.000 |
| Siapa | hanya member |
| Kedaluwarsa | tidak ada |
| Tukar | kelipatan 250 poin = Rp5.000 |
| Tukar poin tetap dapat poin | ya |

- Poin masuk otomatis saat transaksi lunas. Penukaran dilakukan di kasir sebagai metode bayar **"Poin"** (sama seperti voucher: mengurangi yang harus dibayar, omzet tetap utuh).
- Semua mutasi dicatat di ledger (`earn`, `redeem`, `void`, `adjust`, `migration`). Saldo = jumlah ledger.
- Void membatalkan poin yang didapat dan mengembalikan poin yang ditukar.
- Admin bisa menyesuaikan poin manual dengan alasan (tercatat di audit log).
- Saldo dan riwayat poin tampil di profil customer dan di struk.
- **Migrasi:** saldo Loyalty Point Zenwel diimpor sebagai mutasi `migration`.

### M15. Toko Online (draf 27 Nov; dikerjakan setelah pilot POS stabil)
Etalase publik untuk membeli voucher dan Magic Card **tanpa login**, dilebur ke aplikasi POS ini (menggantikan toko lama `KimayaVoucherShop` di `order.kimayaexperience.com`). Tujuan peleburan: satu catatan penjualan, sehingga laporan Analitik otomatis memuat penjualan online.

**Struktur:** satu aplikasi Laravel, satu database, dua alamat. `order.kimayaexperience.com` hanya melayani rute etalase, alamat POS hanya rute staf (alamat staf di domain etalase = 404). Halaman profil tetap di Squarespace dan menautkan ke etalase.

**Keputusan 27 Nov**
- **Tanpa akun customer:** tidak ada login, kata sandi, maupun OTP. Customer membeli sebagai tamu.
- **Nomor HP wajib** di checkout (dinormalkan ke format 62...), untuk dihubungi CS lewat WhatsApp bila ada masalah. Nomor ini tidak diverifikasi, jadi bukan bukti identitas.
- **Tidak ada halaman cek poin di etalase:** member yang ingin tahu saldo poin menghubungi CS (WhatsApp/telepon). CS melihat saldo dan riwayat di profil customer (M14). Dengan begitu etalase tidak menyimpan atau menampilkan data member sama sekali.
- **Magic Card online:** pesanan masuk antrean; staf mengaktifkan member dari pesanan itu (customer wajib punya HP dan tanggal lahir, lihat M13), lalu menekan "Kirim WA" berisi Member ID dan info cara menanyakan poin ke CS. Tidak ada aktivasi otomatis.
- **Pembayaran:** transfer bank manual dengan nominal unik, dicocokkan otomatis lewat mutasi bank Moota (bukan payment gateway). Pesanan lunas langsung menerbitkan kode, tanpa menunggu CS.
- **Tanpa unggah bukti transfer.** Dasar kebenaran adalah mutasi bank, bukan gambar dari customer (mudah dipalsukan dan tidak membuktikan uang masuk). Sistem tidak menyimpan gambar apa pun.
- **Konfirmasi WhatsApp = jalur pengecualian**, bukan syarat: tombol "Saya sudah transfer, hubungi CS" di layar bayar membuka `wa.me` ke CS dengan pesan terisi (nomor pesanan, nominal, nama). Customer boleh melampirkan tangkapan layar di chat itu untuk memudahkan CS; foto itu bukan dasar keputusan.

**Ketentuan produk etalase (dari PIC, 27 Nov; berlaku di dashboard Toko Online dan halaman etalase)**
| Ketentuan | Penerapan |
|---|---|
| Nama produk | dipertahankan |
| Kode produk | **tidak ada** (tidak di form, tidak di etalase) |
| Kategori | dipertahankan |
| Status | dipertahankan: Aktif (tampil di etalase) atau Nonaktif |
| Poin benefit | **tidak ada** (daftar benefit di halaman produk toko lama dihapus; isi voucher cukup di deskripsi) |
| Varian | langsung **durasi** (mis. 60 menit, 90 menit), bukan atribut bebas. Kosong untuk voucher nominal dan Magic Card |
| Pilihan tanpa harga | **dihapus** (tidak ada pilihan aroma/oil di toko; popup pilihan di etalase hilang) |
| Tanggal expired | **wajib ada**: ditampilkan di dashboard dan di etalase ("Berlaku sampai ..."). Nilainya dari **Masa berlaku template voucher** (jumlah hari sejak terbit atau tanggal tetap) dan wajib diisi di template; template tanpa masa berlaku tidak bisa dipilih untuk produk etalase |

- Magic Card tetap lifetime (M13); di kolom expired tertulis "lifetime". Ini pengecualian yang perlu dikonfirmasi ke PIC.
- Pemilihan template di form produk mengisi harga dan tanggal expired otomatis; Admin boleh mengubah harga jual online, tetapi tidak tanggal expired (ikut template).

**Pencatatan transaksi online dan settlement (27 Nov)**
Setiap pesanan online yang lunas tercatat sebagai faktur biasa di POS, sehingga ikut semua laporan Analitik:
| Hal | Aturan |
|---|---|
| Faktur | `sales` di cabang **Online**, kolom `channel = online`, nomor `KE-ONL-yymmdd-NNNN`, `sold_at` = **waktu mutasi bank** (bukan waktu webhook diproses), supaya tanggal penjualan dan tanggal uang masuk sama |
| Item | `sale_items` bertipe voucher atau membership; potongan kupon tercatat di `discount`. Kode unik tercatat di `sales.unique_code` (lihat aturan 21) |
| Pembayaran | `sale_payments` dengan metode **Transfer Moota** (tipe transfer, hanya berlaku di cabang Online); `reference` = id mutasi bank |
| Tautan | `shop_orders.sale_id` dan `moota_mutations.sale_payment_id`: dari pesanan bisa dibuka fakturnya, dari mutasi bisa dilihat pesanannya. Detail pesanan menampilkan nomor faktur |
| Customer | Pembeli online disimpan di pesanan dan kode voucher (nama, HP). `sales.customer_id` diisi hanya saat Magic Card diaktifkan (customer dipilih staf) |
| Void / refund | Lewat alur M8 dari faktur online (Admin). Refund adalah uang keluar dari rekening yang dilakukan manual, lalu "Tandai refund selesai" |

**Settlement online (proses sama persis dengan settlement kasir dan Kimaya Reserve).** Cabang Online memakai tabel `settlements` dan `settlement_lines` yang sama:
- Satu settlement per tanggal transaksi (WIB), mencakup semua metode. Cabang Online hanya punya satu metode uang, **Transfer (Moota)**; Voucher dan Poin tidak dipakai sebagai pembayaran online.
- **Total aktual diketik manual** oleh penyimpan dari mutasi rekening (acuan: total mutasi Moota hari itu ditampilkan sebagai petunjuk, tidak diisi otomatis dan tidak mengikat). Sistem membandingkan dengan total pesanan lunas hari itu.
- **Ada selisih, catatan wajib diisi.** Tanpa selisih, catatan boleh kosong.
- Simpan menolak bila jumlah pembayaran berubah sejak halaman dimuat ("Ada transaksi baru, muat ulang"); baris dikunci (`FOR UPDATE`) supaya tidak ikut dua settlement.
- Setelah disimpan, `sale_payments.settlement_id` terisi. Cetak dan ekspor hanya untuk yang sudah di-settle. **Format cetak sama dengan settlement kasir** (struk 80mm, lihat "Cetak settlement" di atas), dengan tambahan baris Kode unik dan penyimpan berlabel "Admin".
- Yang menyimpan: **Admin** (cabang Online tidak punya kasir; di cabang biasa CS yang menyimpan, Admin dan Owner memantau). Ini satu-satunya beda dari settlement kasir.
- Klik nama metode membuka **semua transaksinya** (jam, no. faktur, referensi mutasi, jumlah), seperti Reserve.
- Tampil **hanya di Analitik > Settlement** dengan memilih "Cabang: Online" (layar 7g). Menu Toko Online tidak memuat laporan atau settlement.
- Mutasi bank yang tidak ketemu pesanannya **tidak** menahan settlement; ditangani di Toko Online > Pesanan (status "Perlu dicek", Lunas manual atau Refund) seperti di bagian pengecualian pembayaran.

**Diagram:** alur beli 6.4l, jalur pengecualian pembayaran 6.4m, status pesanan 6.5d.

**Alur customer:** katalog -> pilih voucher/varian -> checkout (jumlah, kupon opsional, nama, HP) -> layar bayar (rekening, nominal persis, batas waktu, tombol salin) -> transfer -> halaman status menyegarkan diri -> setelah lunas tampil **kode voucher, QR, masa berlaku, cabang berlaku**, syarat, dan invoice. CS bisa menekan "Kirim Kode" (wa.me) sebagai salinan.

**Penerimaan dan lupa kode**
- Halaman status pesanan beralamat **token acak panjang**, bukan nomor urut. Isinya hanya data voucher dan pesanan, tanpa data pribadi lain.
- Customer yang kehilangan halaman atau lupa kode meminta ke CS lewat WhatsApp. Kode hanya dikirim ke nomor yang **tercatat di pesanan**. Tidak ada halaman Cek Pesanan mandiri (menghindari pintu yang bisa ditebak).

**Data (awalan `shop_`)**
| Tabel | Isi |
|---|---|
| `shop_products`, `shop_variants` | etalase: gambar, deskripsi, harga coret; tiap varian menunjuk satu `voucher_template_id` (atau item Magic Card). Aturan berlaku voucher tetap di template POS |
| `shop_orders`, `shop_order_items` | pesanan: token, nama, HP, status, total, kode unik, batas bayar, `sale_id` setelah lunas |
| `shop_coupons` | kupon etalase |
| `shop_carts` | checkout belum selesai (nama dan HP sudah diisi, belum jadi pesanan) |
| `moota_mutations` | log mentah webhook/mutasi Moota dan hasil pencocokan |

**Pesanan lunas menjadi penjualan:** dalam satu transaksi database sistem membuat `sales` di cabang **"Online"** (kolom `channel = online`), `sale_items`, `sale_payments` (referensi mutasi Moota), dan menerbitkan `voucher_codes` yang terhubung ke penjualan itu. Dengan begitu laporan Penjualan voucher, Penukaran voucher, dan Saldo voucher tersisa langsung memuat data online. Uang online dicocokkan lewat mutasi bank, **bukan** lewat Settlement CS.

**Status pesanan:** `unpaid` -> `paid` -> `completed`; cabang: `expired`, `cancelled`, `refunded`, `review` (nominal tidak cocok, stok habis, atau transfer terlambat; ditinjau staf).

**Pembayaran Moota (rancangan)**
- Webhook transfer masuk (kredit saja, dengan `secret_token`), diverifikasi ulang lewat `GET /api/v2/mutation` dan pencocokan terjadwal bila webhook hilang. Pencocokan memakai nominal unik dan harus idempoten.
- Payload, header tanda tangan, dan aturan pengulangan webhook **belum terdokumentasi**. Dicoba dulu dengan mutasi dummy (`POST /api/v2/mutation/store/{bank_id}`); seluruh payload mentah disimpan di `moota_mutations`.
- Konfirmasi otomatis bisa tertunda sekitar 15 menit (sinkron iBanking); layar bayar menyebutnya.
- **Mutasi tidak cocok atau terlambat:** pesanan masuk status `review`. Staf memeriksa **mutasi di Moota atau rekening**, bukan gambar bukti transfer. Transfer yang datang setelah pesanan kedaluwarsa tidak otomatis lunas.
- **Laporan dan settlement online:** ada di menu Analitik (cabang Online), bukan di Toko Online; lihat blok "Pencatatan transaksi online dan settlement" di atas.
- **Lunas manual (hanya Admin):** tombol di detail pesanan `review`/`unpaid`. Wajib mengisi referensi mutasi bank (tanggal, nominal, nama pengirim) sebagai alasan; tercatat di audit log (siapa dan kapan). CS tidak menerbitkan atau mengirim kode hanya berdasarkan gambar bukti transfer.

**Menu dan hak akses (usulan)**
- **Toko Online** (Admin): hanya untuk **kelola etalase dan melihat pesanan masuk**: Pesanan, Produk, Kupon, Belum selesai, Pengaturan toko. Laporan penjualan dan settlement online tetap di **Analitik**. Aksi "Aktifkan member" dan "Kirim WA" ada di detail pesanan.
- **Pengaturan:** Pembayaran online (rekening, token Moota), template WA memakai yang sudah ada.
- **Analitik:** laporan penjualan online dan rekonsiliasi mutasi bank. Owner hanya memantau di sini.
- Matriks akses lengkap ditambahkan saat fitur dikerjakan.

**Peralihan dari toko lama (pengaman)**
1. Toko lama tetap jalan sampai POS pilot stabil dan Toko Online di POS terbukti.
2. Ekspor data (pesanan, produk, kupon, customer) dan simpan cadangan database serta folder `KimayaVoucherShop`.
3. Pindahkan produk/varian aktif dan pesanan yang belum selesai; pesanan `completed` cukup diarsipkan.
4. Arahkan `order.*` ke aplikasi POS; toko lama masih bisa dinyalakan beberapa hari bila ada masalah.
5. Setelah stabil, toko lama dimatikan dan dihapus dari VPS.

---

## 5. Aturan Bisnis Utama

1. **Harga:** harga varian di cabang > harga dasar varian. Harga disalin ke baris transaksi saat transaksi dibuat.
2. **Urutan hitung transaksi:** subtotal item → diskon item → diskon transaksi → service charge → pajak (dari subtotal setelah diskon + service) → grand total → pembayaran (termasuk voucher). Mode `inclusive` memecah harga menjadi DPP + service + pajak tanpa mengubah total.
3. **Voucher dicatat sebagai metode bayar**, sehingga omzet kotor tetap utuh dan laporan voucher terpisah.
4. **Data CS selalu difilter cabang di server.**
5. **Transaksi tidak pernah dihapus**, hanya void.
6. **Waktu disimpan UTC**, ditampilkan Asia/Jakarta.
7. **Uang disimpan dalam rupiah bulat** (BIGINT, tanpa desimal).

---

## 6. Diagram

Daftar diagram:

| No | Diagram | Jenis |
|---|---|---|
| 6.1 | Arsitektur sistem | Flowchart |
| 6.2 | Use case CS, Admin, Owner | Use case |
| 6.3 | Peta menu per role | Flowchart |
| 6.4 | Activity (12 alur) | Activity |
| 6.5 | Status agenda, kode voucher, pengajuan void/refund | State |
| 6.6 | Simpan transaksi kasir | Sequence |
| 6.7 | Peta domain data + 5 ERD per domain | ERD |

### 6.1 Arsitektur Sistem

```mermaid
flowchart LR
    subgraph CB["Cabang (9 cabang)"]
        direction TB
        PC["Laptop / PC kasir<br/>browser"]
        PR["Printer thermal 80mm"]
        SC["Scanner QR / kamera"]
    end
    subgraph PS["Pusat"]
        direction TB
        AD["Browser Admin"]
        OW["Browser Owner"]
    end
    subgraph SV["VPS"]
        direction TB
        NG["Nginx + PHP-FPM"]
        APP["Laravel + Inertia React<br/>satu aplikasi, menu per role"]
        DB[("MySQL")]
        CR["Scheduler<br/>backup harian"]
    end
    WA["WhatsApp<br/>wa.me"]

    PC -- HTTPS --> NG
    AD -- HTTPS --> NG
    OW -- HTTPS --> NG
    NG --> APP --> DB
    CR --> DB
    PC --> PR
    SC --> PC
    PC -. "buka pesan, CS tekan kirim" .-> WA
```

### 6.2 Use Case

**6.2a CS (terkunci 1 cabang)**

```mermaid
flowchart LR
    CS(["CS"])
    subgraph S["Kimaya Experience POS"]
        direction TB
        u1(["Login"])
        u3(["Kelola agenda dan reservasi"])
        u4(["Kirim WA konfirmasi / pengingat / kode voucher"])
        u5(["Transaksi kasir"])
        u6(["Bayar nanti"])
        u7(["Jual voucher"])
        u8(["Jual Magic Card"])
        u9(["Pakai voucher / poin / benefit ulang tahun"])
        u10(["Cek voucher"])
        u11(["Kelola customer"])
        u12(["Restock produk"])
        u13(["Ajukan void / refund"])
        u14(["Settlement harian"])
        u15(["Beranda dan laporan cabang"])
        u16(["Atur jadwal dan libur terapis"])
    end
    CS --- u1 & u3 & u4 & u5 & u6 & u7 & u8
    CS --- u10 & u11 & u12 & u13 & u14 & u15 & u16
    u5 -. include .-> u9
    u6 -. extend .-> u3
```

**6.2b Admin (semua cabang)**

```mermaid
flowchart LR
    AD(["Admin"])
    subgraph S["Kimaya Experience POS"]
        direction TB
        a1(["Login"])
        a2(["Kelola cabang, pajak, service charge"])
        a3(["Kelola layanan, varian, harga per cabang"])
        a4(["Kelola produk, resep bahan, pilihan produk"])
        a5(["Kelola terapis dan jadwal"])
        a6(["Kelola akun staf"])
        a7(["Kelola template voucher, terbitkan voucher gratis"])
        a8(["Batalkan kode voucher"])
        a9(["Kelola tipe diskon"])
        a10(["Pengaturan membership, poin, metode bayar, template WA"])
        a11(["Kelola aturan komisi"])
        a12(["Setujui void / refund, tandai refund selesai"])
        a13(["Opname stok"])
        a14(["Sesuaikan poin, gabung customer duplikat"])
        a15(["Laporan semua cabang + settlement"])
        a16(["Migrasi data Zenwel"])
        a17(["Ajukan void / refund dari detail faktur"])
    end
    AD --- a1 & a2 & a3 & a4 & a5 & a6 & a7 & a8
    AD --- a9 & a10 & a11 & a12 & a13 & a14 & a15 & a16 & a17
```

**6.2c Owner (semua cabang, hanya memantau)**

```mermaid
flowchart LR
    OW(["Owner"])
    subgraph S["Kimaya Experience POS"]
        direction TB
        o1(["Login"])
        o2(["Beranda semua cabang"])
        o3(["Laporan semua cabang"])
        o5(["Pantau settlement"])
        o6(["Buka struk dari laporan (hanya baca)"])
    end
    OW --- o1 & o2 & o3 & o5 & o6
```

### 6.3 Peta Menu per Role

```mermaid
flowchart TB
    L["Login"] --> R{"Role akun"}
    R -- CS --> CSM
    R -- Admin --> ADM
    R -- Owner --> OWM

    subgraph CSM["Menu CS (7)"]
        direction TB
        c1["Beranda cabang"] ~~~ c2["Kasir: transaksi, ajukan void/refund"] ~~~ c3["Agenda: jadwal dan libur terapis"]
        c3 ~~~ c4["Voucher: cek kode"] ~~~ c5["Produk: stok cabang"] ~~~ c6["Customer"] ~~~ c7["Analitik: Laporan, Settlement"]
    end

    subgraph ADM["Menu Admin (10, tanpa Kasir dan Agenda)"]
        direction TB
        d1["Beranda semua cabang"] ~~~ d4["Voucher"] ~~~ d5["Produk dan Stok"]
        d5 ~~~ d5a["Layanan dan varian"] ~~~ d5b["Terapis dan jadwal"] ~~~ d6["Customer dan Member"] ~~~ d7["Analitik: Laporan, Settlement"]
        d7 ~~~ d8["Komisi"] ~~~ d8a["Void: persetujuan void dan refund"]
        d8a ~~~ d9["Pengaturan umum: cabang & pajak, metode bayar, akun staf, membership & poin, tipe diskon, alasan batal, template WA, migrasi Zenwel"]
    end

    subgraph OWM["Menu Owner (2, hanya memantau)"]
        direction TB
        w1["Beranda semua cabang"] ~~~ w6["Analitik: Laporan, Settlement"]
    end
```

**Urutan menu sidebar (semua role):** Beranda, Kasir, Agenda, Voucher, Produk, Layanan, Terapis, Customer, Analitik, Komisi, Void, Pengaturan (keputusan 27 Nov: Layanan, Terapis, dan Void dipisah dari Pengaturan jadi menu utama). Menu yang tidak boleh diakses role tersebut disembunyikan, urutan sisanya tetap. Pengaturan hanya berisi pengaturan umum: cabang & pajak, metode bayar, akun staf, membership & poin, tipe diskon, alasan pembatalan, template WhatsApp, migrasi. Desain per layar ada di folder `design/` (desain lama masih menampilkan Layanan, Terapis, dan Persetujuan void sebagai sub-menu Pengaturan).

### 6.4 Activity Diagram

**6.4a Reservasi sampai Bayar**

```mermaid
flowchart TD
    A(["Customer datang / telepon / WA"]) --> B{"Customer sudah ada?"}
    B -- Tidak --> C["CS tambah customer: nama + HP"]
    B -- Ya --> D["Cari customer: nama / HP / Member ID"]
    C --> E["Pilih layanan + varian, tanggal, jam"]
    D --> E
    E --> F["Pilih terapis"]
    F --> G{"Terapis bebas dan sedang kerja?"}
    G -- Tidak --> F
    G -- Ya --> H["Simpan agenda: booked"]
    H --> W["Kirim WA konfirmasi"]
    W --> I["H-1 sebelum jadwal"]
    I --> I1["Kirim WA pengingat dari daftar Reservasi besok"]
    I1 --> J{"Customer datang?"}
    J -- Tidak --> J1["Agenda: no_show / cancelled"] --> Z1(["Selesai"])
    J -- Ya --> K["Agenda: arrived, lalu in_progress"]
    K --> L["Klik Bayar di agenda"]
    L --> M[["Proses kasir 6.4c"]]
    M --> N["Agenda: done"] --> Z2(["Selesai"])
```

**6.4b Walk-in Bayar Nanti + Tambah Treatment**

```mermaid
flowchart TD
    A(["Customer walk-in"]) --> B["CS pilih customer + layanan + terapis di kasir"]
    B --> C["Klik Bayar nanti"]
    C --> D["Agenda dibuat: arrived, tanpa faktur"]
    D --> E["Treatment berjalan: in_progress"]
    E --> F{"Customer mau tambah treatment?"}
    F -- Ya --> G["CS tambah layanan + terapis ke agenda yang sama"] --> E
    F -- Tidak --> H["Treatment selesai"]
    H --> I["Klik Bayar di agenda"]
    I --> J["Kasir terisi semua layanan, bisa tambah produk"]
    J --> K[["Proses kasir 6.4c"]]
    K --> L["Agenda: done"]
```

**6.4c Transaksi Kasir**

```mermaid
flowchart TD
    A(["Buka kasir"]) --> C["Pilih / tambah customer<br/>wajib bila ada layanan"]
    C --> D["Tambah item: layanan, produk, voucher, Magic Card"]
    D --> E["Pilih terapis per layanan<br/>+ pilihan produk, mis. aroma scrub"]
    E --> M{"Customer member?"}
    M -- Ya --> M1["Diskon member 15% otomatis<br/>pada treatment terpilih"]
    M1 --> M2{"Jendela ulang tahun<br/>dan belum klaim tahun ini?"}
    M2 -- Ya --> M3["Tombol Benefit Ulang Tahun:<br/>free Traditional Massage 60 menit"] --> G
    M2 -- Tidak --> G
    M -- Tidak --> F{"Diskon?"}
    F -- Preset --> F1["Pilih tipe diskon"] --> G
    F -- Manual --> F2["Input nominal / persen + alasan"] --> G
    F -- Tidak --> G["Hitung subtotal, service charge, pajak, total"]
    G --> H{"Metode bayar"}
    H -- "Tunai / QRIS / EDC / Transfer" --> P1["Input jumlah + referensi opsional"]
    H -- "Voucher, maks 1, tidak untuk transaksi diskon member" --> V1["Ketik / scan kode"]
    V1 --> V2{"Valid?"}
    V2 -- Tidak --> V3["Tampilkan alasan ditolak"] --> H
    V2 -- Ya --> V4["Potongan sesuai tipe voucher"]
    H -- "Poin, khusus member" --> T1["Pilih kelipatan 250 poin"] --> T2["Potong Rp5.000 per 250 poin"]
    P1 --> J{"Total bayar = tagihan?"}
    V4 --> J
    T2 --> J
    J -- Kurang --> H
    J -- Pas --> K["Simpan transaksi, satu DB transaction"]
    K --> K1["Potong stok: produk + bahan resep + pilihan"]
    K --> K2["Komisi per baris, snapshot"]
    K --> K3["Kode voucher: tandai terpakai / terbitkan kode jual"]
    K --> K4["Poin: earn + redeem"]
    K --> K5["Aktifkan member bila beli Magic Card"]
    K1 --> S["Cetak struk"]
    K2 --> S
    K3 --> S
    K4 --> S
    K5 --> S
    S --> Z(["Selesai"])
```

**6.4d Jual Voucher dan Terbitkan Voucher Gratis**

```mermaid
flowchart TD
    subgraph JUAL["Jual di kasir - CS"]
        direction TB
        A1(["Customer beli voucher"]) --> A2["Tambah item voucher<br/>hanya template aktif + punya harga jual"]
        A2 --> A3["Bayar"]
        A3 --> A4["Sistem buat kode unik + QR<br/>source: sold"]
        A4 --> A5["Kedaluwarsa = hari ini + masa berlaku<br/>atau tanggal akhir tetap"]
        A5 --> A6["Cetak struk berisi kode + QR"]
        A6 --> A7{"Kirim ke penerima?"}
        A7 -- Ya --> A8["Kirim WA kode voucher"] --> A9(["Selesai"])
        A7 -- Tidak --> A9
    end
    subgraph GRATIS["Voucher gratis - Admin"]
        direction TB
        B1(["Promo / kompensasi / kolaborasi"]) --> B2["Pilih template voucher"]
        B2 --> B3["Isi jumlah kode + alasan"]
        B3 --> B4["Sistem buat kode unik + QR<br/>source: free"]
        B4 --> B5["Cetak / unduh daftar kode"] --> B6(["Selesai"])
    end
```

**6.4e Validasi dan Pakai Kode Voucher**

```mermaid
flowchart TD
    A(["CS ketik / scan kode"]) --> B{"Kode ada?"}
    B -- Tidak --> X1["Tolak: kode tidak ditemukan"]
    B -- Ya --> C{"Status aktif?"}
    C -- "Terpakai" --> X2["Tolak: sudah dipakai tanggal, cabang, invoice"]
    C -- "Dibatalkan" --> X3["Tolak: kode dibatalkan"]
    C -- Ya --> D{"Belum kedaluwarsa?"}
    D -- Tidak --> X4["Tolak: kedaluwarsa sejak tanggal"]
    D -- Ya --> E{"Berlaku di cabang ini?"}
    E -- Tidak --> X5["Tolak: tidak berlaku di cabang ini"]
    E -- Ya --> F{"Transaksi pakai diskon member<br/>atau sudah ada voucher?"}
    F -- Ya --> X6["Tolak: tidak bisa digabung"]
    F -- Tidak --> G{"Memenuhi minimal transaksi?"}
    G -- Tidak --> X7["Tolak: minimal transaksi belum terpenuhi"]
    G -- Ya --> H{"Ada varian berlaku di keranjang?<br/>bila treatment dicentang"}
    H -- Tidak --> X8["Tolak: treatment / varian tidak sesuai"]
    H -- Ya --> I{"Tipe voucher"}
    I -- nominal --> I1["min nilai, sisa tagihan"]
    I -- percent --> I2["persen dari layanan berlaku<br/>dibatasi maks potongan"]
    I -- free_treatment --> I3["harga 1 unit varian berlaku termahal"]
    I1 --> J["Masuk sebagai pembayaran Voucher"]
    I2 --> J
    I3 --> J
    J --> K["Saat transaksi disimpan: kode terpakai<br/>sisa nilai hangus"] --> Z(["Selesai"])
```

**6.4f Jual Magic Card dan Benefit Member**

```mermaid
flowchart TD
    A(["Customer ingin jadi member"]) --> B{"HP dan tanggal lahir terisi?"}
    B -- Tidak --> B1["Lengkapi data customer"] --> C
    B -- Ya --> C{"Sudah member?"}
    C -- Ya --> C1["Tolak: sudah member, lifetime"] --> Z1(["Selesai"])
    C -- Tidak --> D["Tambah item Magic Card Rp100.000"]
    D --> E["Pilih terapis / staf penjual untuk komisi Rp20.000"]
    E --> F[["Proses kasir 6.4c"]]
    F --> G["Sistem isi Member ID + member_since<br/>tanggal lahir dikunci"]
    G --> H["Struk menampilkan Member ID"]
    H --> I(["Kunjungan berikutnya, semua cabang"])
    I --> J["Diskon 15% otomatis pada treatment terpilih"]
    I --> K{"Tanggal kunjungan di antara ulang tahun<br/>dan +1 bulan, belum klaim tahun ini?"}
    K -- Ya --> K1["Free Traditional Massage 60 menit<br/>dicatat di birthday_claims"]
    K -- Tidak --> K2["Tidak ada benefit ulang tahun"]
    I --> L["Dapat poin dari belanja layanan"]
```

**6.4g Loyalty Point: Dapat dan Tukar**

```mermaid
flowchart TD
    subgraph EARN["Dapat poin"]
        direction TB
        A1(["Transaksi lunas"]) --> A2{"Customer member?"}
        A2 -- Tidak --> A9(["Tidak dapat poin"])
        A2 -- Ya --> A3["Hitung nilai layanan setelah diskon"]
        A3 --> A4{"Minimal Rp10.000?"}
        A4 -- Tidak --> A9
        A4 -- Ya --> A5["Poin = nilai dibagi 1.000, dibulatkan ke bawah"]
        A5 --> A6["Ledger: earn"]
    end
    subgraph REDEEM["Tukar poin di kasir"]
        direction TB
        B1(["CS pilih metode bayar Poin"]) --> B2{"Saldo minimal 250?"}
        B2 -- Tidak --> B9(["Tidak bisa tukar"])
        B2 -- Ya --> B3["Pilih kelipatan 250 poin"]
        B3 --> B4["Potongan Rp5.000 per 250 poin"]
        B4 --> B5["Ledger: redeem, saldo berkurang"]
        B5 --> B6["Transaksi tetap dapat poin"]
    end
    subgraph VOID["Transaksi di-void"]
        direction TB
        C1(["Void disetujui"]) --> C2["Ledger: void<br/>tarik poin earn, kembalikan poin redeem"]
    end
```

**6.4h Void / Refund**

```mermaid
flowchart TD
    A(["CS buka detail transaksi"]) --> B["Ajukan void / refund + alasan"]
    B --> C["Status pengajuan: pending"]
    C --> D{"Admin putuskan"}
    D -- Tolak --> E["Status: rejected"] --> Z(["Selesai"])
    D -- Setuju --> F["Transaksi: void"]
    F --> G["Kembalikan stok produk + bahan"]
    F --> H["Aktifkan lagi kode voucher yang dipakai<br/>bila belum kedaluwarsa"]
    F --> I["Batalkan kode voucher yang dijual<br/>bila belum dipakai"]
    F --> J["Batalkan komisi, poin, klaim ulang tahun"]
    F --> K2["Cabut status member bila transaksi beli Magic Card"]
    G --> K{"Refund?"}
    H --> K
    I --> K
    J --> K
    K2 --> K
    K -- Tidak --> Z
    K -- Ya --> L["refund_status: pending"]
    L --> M["Uang dikembalikan, catat metode"]
    M --> N["refund_status: refunded"] --> Z
```

**6.4i Settlement Harian**

```mermaid
flowchart TD
    A(["Akhir hari, CS buka Analitik, tab Settlement"]) --> B["Pilih tanggal transaksi"]
    B --> C["Sistem rekap per metode:<br/>jumlah transaksi + total sistem"]
    C --> D["Voucher dan Poin tampil sebagai info"]
    D --> E["CS input total aktual:<br/>laporan EDC, dashboard QRIS, mutasi transfer, tunai"]
    E --> F["Sistem hitung selisih per metode"]
    F --> G{"Ada selisih?"}
    G -- Ya --> H["Wajib catatan per metode"] --> I
    G -- Tidak --> I["Simpan settlement"]
    I --> J["Transaksi tanggal itu terkunci dari settlement ulang"]
    J --> K["Cetak / ekspor"]
    K --> L(["Admin / Owner pantau semua cabang"])
```

**6.4j Stok: Restock, Pemakaian, Opname**

```mermaid
flowchart TD
    subgraph RS["Restock - CS cabangnya / Admin"]
        direction TB
        R1(["Barang datang"]) --> R2["Pilih produk"]
        R2 --> R3["Input qty dalam satuan produk<br/>mis. 2 botol 1 liter = 2000 ml"]
        R3 --> R4["Stok bertambah, movement: restock"]
    end
    subgraph PK["Pemakaian otomatis"]
        direction TB
        P1(["Transaksi lunas"]) --> P2["Produk jual: movement sale"]
        P1 --> P3["Bahan resep varian x qty: movement usage"]
        P1 --> P4["Pilihan produk terpilih: movement usage"]
        P2 --> P5["Stok boleh minus, ditandai merah"]
        P3 --> P5
        P4 --> P5
    end
    subgraph OP["Opname - Admin"]
        direction TB
        O1(["Hitung stok fisik"]) --> O2["Input qty fisik per produk"]
        O2 --> O3["Sistem bandingkan dengan stok sistem"]
        O3 --> O4["Simpan selisih, movement: opname"]
        O4 --> O5["Laporan pemakaian sistem vs fisik"]
    end
```

**6.4k Migrasi Customer dari Zenwel**

```mermaid
flowchart TD
    A(["Ekspor Customers.csv dari Zenwel per cabang"]) --> B["Admin unggah file + pilih cabang"]
    B --> C["Normalisasi HP, nomor luar negeri tetap"]
    C --> D["Deteksi duplikat: dalam file + dengan database"]
    D --> E["Pratinjau: tanpa HP, HP ganda, HP tidak wajar"]
    E --> F{"Admin konfirmasi?"}
    F -- Tidak --> F1["Perbaiki file / batal"] --> B
    F -- Ya --> G["Impor customer"]
    G --> H["Tag member: jadi member aktif, Member ID lama"]
    G --> I["Loyalty Point: ledger migration"]
    G --> J["Riwayat Zenwel: kunjungan, no-show, total belanja"]
    H --> K["Laporan hasil impor"]
    I --> K
    J --> K
    K --> L(["Selesai, lanjut cabang berikutnya"])
```

**6.4l Beli Online (Voucher dan Magic Card, tanpa login)**

```mermaid
flowchart TD
    A(["Customer buka etalase dari Squarespace atau link WA"]) --> B["Pilih voucher dan varian, baca syarat"]
    B --> C["Checkout tamu: jumlah, kupon, nama, HP wajib<br/>Magic Card: tambah tanggal lahir"]
    C --> D["Layar bayar: rekening, nominal unik, batas waktu"]
    D --> E["Customer transfer sesuai nominal"]
    E --> F{"Moota cocokkan mutasi dengan pesanan?"}
    F -- Ya --> G["Pesanan lunas, penjualan tercatat di cabang Online"]
    F -- Tidak --> H[["Jalur pengecualian 6.4m"]]
    G --> I{"Jenis item?"}
    I -- Voucher --> J["Kode dan QR tampil di halaman status"]
    I -- Magic Card --> K["Status: menunggu aktivasi staf"]
    J --> L["CS boleh Kirim Kode lewat wa.me"]
    J --> N(["Voucher dipakai di kasir cabang, lihat 6.4e"])
    K --> M["Staf aktifkan member, Kirim WA berisi Member ID"]
    M --> O(["Poin ditanyakan customer ke CS"])
```

**6.4m Pembayaran Online: Jalur Pengecualian**

```mermaid
flowchart TD
    A(["Pesanan belum lunas padahal customer sudah transfer"]) --> B["Customer klik Saya sudah transfer, hubungi CS<br/>WhatsApp terbuka dengan pesan terisi"]
    B --> C["CS memeriksa mutasi di Moota atau rekening<br/>bukan gambar bukti transfer"]
    C --> D{"Mutasi ditemukan?"}
    D -- Tidak --> D1["Minta customer menunggu sinkron sekitar 15 menit atau cek ulang"] --> C
    D -- Ya --> E{"Nominal cocok dan belum kedaluwarsa?"}
    E -- Ya --> F["Admin: Lunas manual + referensi mutasi, tercatat audit log"]
    E -- Tidak --> G["Status review: Admin memutuskan"]
    G -- Lunas manual --> F
    G -- Refund atau tolak --> I["Catat alasan, hubungi customer lewat WhatsApp"]
    F --> H["Kode terbit, CS kirim lewat WhatsApp"]
```

### 6.5 State Diagram

**6.5a Status Agenda**

```mermaid
stateDiagram-v2
    [*] --> booked: reservasi dibuat CS
    [*] --> arrived: walk-in bayar nanti
    booked --> arrived: customer tiba
    booked --> cancelled: dibatalkan
    booked --> no_show: tidak datang
    arrived --> in_progress: treatment mulai
    arrived --> done: dibayar
    in_progress --> done: dibayar
    done --> [*]
    cancelled --> [*]
    no_show --> [*]
```

**6.5b Status Kode Voucher**

```mermaid
stateDiagram-v2
    [*] --> active: dijual di kasir / diterbitkan gratis
    active --> used: dipakai di transaksi
    used --> active: transaksi pemakai di-void, belum kedaluwarsa
    active --> void: dibatalkan Admin / transaksi penjual di-void
    active --> kedaluwarsa: lewat expires_at
    used --> [*]
    void --> [*]
    kedaluwarsa --> [*]
    note right of kedaluwarsa
        Tidak disimpan sebagai status,
        dihitung dari expires_at
    end note
```

**6.5c Pengajuan Void / Refund**

```mermaid
stateDiagram-v2
    [*] --> pending: CS ajukan
    pending --> rejected: Admin tolak
    pending --> approved: Admin setuju
    approved --> void_selesai: tipe void
    approved --> refund_pending: tipe refund
    refund_pending --> refunded: uang dikembalikan
    rejected --> [*]
    void_selesai --> [*]
    refunded --> [*]
```

**6.5d Status Pesanan Online**

```mermaid
stateDiagram-v2
    [*] --> unpaid: pesanan dibuat
    unpaid --> paid: mutasi Moota cocok
    unpaid --> expired: lewat batas waktu
    unpaid --> cancelled: dibatalkan
    unpaid --> review: nominal berbeda atau customer minta dicek
    expired --> review: transfer terlambat masuk
    review --> paid: Admin lunas manual
    review --> cancelled: Admin tolak
    review --> refunded: uang dikembalikan
    paid --> completed: voucher: kode terbit, Magic Card: member aktif
    paid --> refunded: refund
    completed --> [*]
    cancelled --> [*]
    refunded --> [*]
```

### 6.6 Sequence: Simpan Transaksi

```mermaid
sequenceDiagram
    actor CS
    participant UI as Kasir (React)
    participant API as Laravel
    participant DB as MySQL

    CS->>UI: Klik Bayar
    UI->>API: POST /pos/sales (items, diskon, payments, kode voucher, poin)
    API->>API: Validasi role dan cabang
    API->>DB: BEGIN
    API->>DB: SELECT voucher_codes / saldo poin ... FOR UPDATE
    API->>API: Hitung ulang harga cabang, diskon member/preset/manual, service, pajak, voucher, poin
    Note over API: Angka dari klien diabaikan
    API->>DB: INSERT sales, sale_items (komisi snapshot), sale_payments
    API->>DB: UPDATE product_stocks + INSERT stock_movements (sale, usage)
    API->>DB: UPDATE voucher_codes (used) / INSERT voucher_codes (dijual)
    API->>DB: INSERT point_ledger (earn, redeem)
    API->>DB: UPDATE customers (member) / INSERT birthday_claims
    API->>DB: INSERT audit_logs
    API->>DB: COMMIT
    API-->>UI: sale_id, invoice_no, kode voucher baru
    UI->>CS: Tampilkan dan cetak struk
```

### 6.7 ERD

**6.7a Peta Domain Data**

Tabel dikelompokkan ke 5 domain. Panah = kolom penghubung antar domain. Detail kolom tiap domain ada di 6.7b sampai 6.7g.

```mermaid
flowchart TB
    A["<b>6.7b Akses, Cabang & Pengaturan</b><br/>branches, users, payment_methods,<br/>payment_method_branches, discount_types,<br/>cancellation_reasons, settings, audit_logs"]
    L["<b>6.7c Layanan, Terapis & Produk</b><br/>service_categories, services, service_variants,<br/>variant_branch_prices, service_option_groups,<br/>service_option_products, service_materials,<br/>products, product_stocks, stock_movements,<br/>therapists, therapist_schedules, therapist_leaves"]
    C["<b>6.7d Customer, Agenda, Membership & Poin</b><br/>customers, appointments, appointment_items,<br/>member_benefit_services, point_ledger,<br/>birthday_claims"]
    P["<b>6.7e Penjualan, Settlement & Komisi</b><br/>sales, sale_items, sale_payments, sale_requests,<br/>settlements,<br/>settlement_lines, commission_rules"]
    V["<b>6.7f Voucher</b><br/>vouchers, voucher_branches,<br/>voucher_services, voucher_codes"]
    O["<b>6.7g Toko Online</b><br/>shop_products, shop_variants, shop_orders,<br/>shop_order_items, shop_coupons,<br/>moota_mutations"]

    A -- "branch_id, user_id" --> L
    A -- "branch_id, created_by, cancel_reason_id" --> C
    A -- "branch_id, payment_method_id, discount_type_id" --> P
    L -- "variant_id, therapist_id" --> C
    L -- "harga cabang, bahan, terapis per baris" --> P
    C -- "customer_id, appointment_id" --> P
    P -- "sale_id: poin, klaim ulang tahun, member" --> C
    L -- "service_id, variant_id berlaku" --> V
    V -- "voucher_code_id di pembayaran" --> P
    P -- "sold_sale_id, used_sale_id" --> V
    V -- "voucher_template_id" --> O
    O -- "sale_id, sale_payment_id, customer_id" --> P
```

**6.7b Akses, Cabang & Pengaturan**

```mermaid
erDiagram
    branches ||--o{ users : "CS bertugas di"
    payment_methods ||--o{ payment_method_branches : "dibatasi ke"
    branches ||--o{ payment_method_branches : relasi
    users ||--o{ audit_logs : melakukan

    branches {
        bigint id PK
        string code UK "dipakai di nomor invoice"
        string name
        string address
        string phone
        bool tax_enabled
        decimal tax_percent
        bool service_enabled
        decimal service_percent
        enum price_mode "exclusive|inclusive"
        bool is_active
    }
    users {
        bigint id PK
        string name
        string email UK
        string password
        enum role "cs|admin|owner"
        bigint branch_id FK "wajib untuk cs"
        bool is_active
    }
    payment_methods {
        bigint id PK
        string name
        enum type "cash|qris|edc|transfer|voucher|point"
        bool is_active
    }
    payment_method_branches {
        bigint payment_method_id PK
        bigint branch_id PK
    }
    discount_types {
        bigint id PK
        string name
        enum type "percent|nominal"
        bigint value
        bool all_branches
        bool is_active
    }
    settings {
        string key PK "struk, template WA, membership, poin"
        text value
    }
    cancellation_reasons {
        bigint id PK
        string name "mis. Customer sakit"
        bool is_active
    }
    audit_logs {
        bigint id PK
        bigint user_id FK
        string action
        string table_name
        bigint record_id
        json old_values
        json new_values
        datetime created_at
    }
```

**6.7c Layanan, Terapis & Produk**

```mermaid
erDiagram
    service_categories ||--o{ services : berisi
    services ||--o{ service_variants : "punya varian"
    service_variants ||--o{ variant_branch_prices : "harga per cabang"
    branches ||--o{ variant_branch_prices : relasi
    service_variants ||--o{ service_materials : "resep bahan"
    branches ||--o{ service_materials : "resep per cabang"
    products ||--o{ service_materials : dipakai
    services ||--o{ service_option_groups : "grup pilihan"
    service_option_groups ||--o{ service_option_products : berisi
    products ||--o{ service_option_products : opsi
    products ||--o{ product_stocks : "stok per cabang"
    branches ||--o{ product_stocks : relasi
    products ||--o{ stock_movements : bergerak
    branches ||--o{ therapists : memiliki
    therapists ||--o{ therapist_schedules : "jam kerja"
    therapists ||--o{ therapist_leaves : libur

    service_categories {
        bigint id PK
        string name
        int sort_order
    }
    services {
        bigint id PK
        bigint category_id FK
        string name
        bool is_active
    }
    service_variants {
        bigint id PK
        bigint service_id FK
        string name "mis. 60 menit"
        int duration_min
        bigint base_price
        bool is_active
    }
    variant_branch_prices {
        bigint variant_id PK
        bigint branch_id PK
        bigint price
        bool is_available
    }
    service_materials {
        bigint id PK
        bigint variant_id FK
        bigint branch_id FK
        bigint product_id FK
        int qty "per treatment"
    }
    service_option_groups {
        bigint id PK
        bigint service_id FK
        string name "mis. Aroma Scrub"
    }
    service_option_products {
        bigint group_id PK
        bigint product_id PK
        int qty "takaran per treatment"
    }
    products {
        bigint id PK
        string sku UK
        string name
        enum unit "pcs|lembar|pasang|sachet|botol|tube|pot|pack|box|ml|liter|gr|kg"
        bigint price
        bigint cost
        bool is_sellable "false = bahan treatment"
        int min_stock "null = tidak dipantau"
        bool is_active
    }
    product_stocks {
        bigint product_id PK
        bigint branch_id PK
        int qty "boleh minus"
    }
    stock_movements {
        bigint id PK
        bigint product_id FK
        bigint branch_id FK
        enum type "restock|sale|usage|void|adjust|opname"
        int qty
        bigint sale_id FK
        bigint user_id FK
        string note
    }
    therapists {
        bigint id PK
        bigint branch_id FK
        string name
        string phone
        string photo_path
        bool is_active
    }
    therapist_schedules {
        bigint id PK
        bigint therapist_id FK
        tinyint weekday
        time start_time
        time end_time
    }
    therapist_leaves {
        bigint id PK
        bigint therapist_id FK
        date date
        string reason
    }
```

**6.7d Customer, Agenda, Membership & Poin**

```mermaid
erDiagram
    customers ||--o{ appointments : membuat
    branches ||--o{ appointments : menerima
    appointments ||--o{ appointment_items : berisi
    service_variants ||--o{ appointment_items : dijadwalkan
    therapists ||--o{ appointment_items : menangani
    customers ||--o{ point_ledger : "mutasi poin"
    customers ||--o{ birthday_claims : "klaim ulang tahun"
    services ||--o{ member_benefit_services : "harga member"

    customers {
        bigint id PK
        string name
        string phone UK "dinormalisasi"
        enum gender
        date birth_date "dikunci untuk member"
        string email
        string address
        text notes
        string member_id UK "null = bukan member"
        datetime member_since
        bigint member_sale_id FK
        string zenwel_id
        int zenwel_visits
        int zenwel_no_shows
        bigint zenwel_total_sales
        datetime zenwel_last_visit_at
    }
    appointments {
        bigint id PK
        bigint branch_id FK
        bigint customer_id FK
        datetime start_at
        enum status "booked|arrived|in_progress|done|cancelled|no_show"
        enum source "walk_in|phone|wa|other"
        text notes
        bigint cancel_reason_id FK
        bigint cancelled_by FK
        datetime confirmation_sent_at
        datetime reminder_sent_at
        bigint created_by FK
    }
    appointment_items {
        bigint id PK
        bigint appointment_id FK
        bigint variant_id FK
        bigint therapist_id FK
        json options "pilihan produk"
        datetime start_at
        datetime end_at
    }
    member_benefit_services {
        bigint service_id PK
        bigint variant_id "null = semua varian"
    }
    point_ledger {
        bigint id PK
        bigint customer_id FK
        enum type "earn|redeem|void|adjust|migration"
        int points "plus / minus"
        bigint sale_id FK
        bigint user_id FK
        string note
        datetime created_at
    }
    birthday_claims {
        bigint customer_id PK
        smallint year PK
        bigint sale_id FK
    }
```

**6.7e Penjualan, Settlement & Komisi**

```mermaid
erDiagram
    branches ||--o{ sales : mencatat
    customers ||--o{ sales : melakukan
    appointments |o--o| sales : "dibayar oleh"
    sales ||--o{ sale_items : berisi
    sales ||--o{ sale_payments : dibayar
    sales ||--o{ sale_requests : diajukan
    payment_methods ||--o{ sale_payments : jenis
    discount_types |o--o{ sale_items : diskon
    branches ||--o{ settlements : punya
    settlements ||--o{ settlement_lines : berisi
    settlements ||--o{ sale_payments : mengunci
    commission_rules }o--o| therapists : untuk

    sales {
        bigint id PK
        string invoice_no UK "KE-KODE-YYMMDD-urut"
        bigint branch_id FK
        bigint customer_id FK "null = Umum"
        bigint appointment_id FK
        bigint cashier_id FK
        bigint subtotal
        bigint discount_total
        decimal service_percent "snapshot"
        bigint service_total
        decimal tax_percent "snapshot"
        bigint tax_total
        bigint grand_total
        enum status "completed|void"
        enum refund_status "none|pending|refunded"
        datetime sold_at
    }
    sale_items {
        bigint id PK
        bigint sale_id FK
        enum item_type "service|product|voucher|membership"
        bigint item_id "variant / product / voucher"
        string item_name "snapshot"
        json options "pilihan produk"
        bigint therapist_id FK
        int qty
        bigint price "snapshot harga cabang"
        bigint discount
        enum discount_kind "none|member|preset|manual|birthday"
        bigint discount_type_id FK
        string discount_reason
        bigint net_amount
        bigint commission_amount "snapshot"
    }
    sale_payments {
        bigint id PK
        bigint sale_id FK
        bigint payment_method_id FK
        bigint voucher_code_id FK
        int points_used
        bigint settlement_id FK
        bigint amount
        bigint tendered "tunai"
        string reference "opsional"
    }
    sale_requests {
        bigint id PK
        bigint sale_id FK
        enum type "void|refund"
        text reason
        bigint requested_by FK
        enum status "pending|approved|rejected"
        bigint decided_by FK
        datetime decided_at
    }
    settlements {
        bigint id PK
        bigint branch_id FK
        date business_date
        bigint settled_by FK
        datetime settled_at
        text note
    }
    settlement_lines {
        bigint id PK
        bigint settlement_id FK
        bigint payment_method_id FK
        int tx_count
        bigint system_total
        bigint actual_total
        string note
    }
    commission_rules {
        bigint id PK
        enum scope "service|product|membership"
        bigint therapist_id FK "null = semua"
        bigint item_id "null = semua item di scope"
        enum type "percent|fixed"
        bigint value
        bool is_active
    }
```

**6.7f Voucher**

```mermaid
erDiagram
    vouchers ||--o{ voucher_branches : "berlaku di"
    branches ||--o{ voucher_branches : relasi
    vouchers ||--o{ voucher_services : "treatment berlaku"
    services ||--o{ voucher_services : dicentang
    service_variants |o--o{ voucher_services : "varian dicentang"
    vouchers ||--o{ voucher_codes : menerbitkan
    voucher_codes |o--o{ sale_payments : dipakai
    sales |o--o{ voucher_codes : "menjual"

    vouchers {
        bigint id PK
        string name
        enum type "nominal|percent|free_treatment"
        bigint value
        bigint max_discount "khusus percent"
        bigint min_transaction
        bigint sale_price "null = tidak dijual"
        int validity_days
        date fixed_end_date
        bool all_branches
        bool is_active
    }
    voucher_branches {
        bigint voucher_id PK
        bigint branch_id PK
    }
    voucher_services {
        bigint id PK
        bigint voucher_id FK
        bigint service_id FK
        bigint variant_id FK "null = semua varian"
    }
    voucher_codes {
        bigint id PK
        bigint voucher_id FK
        string code UK "isi QR"
        enum source "sold|free"
        enum status "active|used|void"
        string void_reason
        bigint sold_sale_id FK
        bigint used_sale_id FK
        bigint used_branch_id FK
        bigint issued_by FK
        datetime expires_at
        datetime used_at
    }
```

---

**6.7g Toko Online**

Tabel baru berawalan `shop_` dan `moota_`; garis ke tabel POS yang sudah ada menunjukkan relasi yang dijaga oleh foreign key. Semua FK memakai RESTRICT (tanpa cascade), jadi data yang sudah punya riwayat tidak bisa terhapus.

```mermaid
erDiagram
    shop_products ||--o{ shop_variants : "punya durasi"
    voucher_templates |o--o{ shop_variants : "aturan pakai"
    shop_variants ||--o{ shop_order_items : "dibeli sebagai"
    shop_orders ||--|{ shop_order_items : berisi
    shop_coupons |o--o{ shop_orders : "dipakai di"
    shop_orders |o--o| sales : "jadi faktur"
    shop_order_items |o--o{ voucher_codes : "menerbitkan"
    sales ||--o{ sale_payments : dibayar
    moota_mutations |o--o| sale_payments : "bukti uang masuk"
    shop_orders |o--o| moota_mutations : "dicocokkan dengan"
    settlements |o--o{ sale_payments : "mengunci"
    branches ||--o{ sales : "cabang Online"
    customers |o--o{ shop_orders : "diisi saat aktivasi"

    shop_products {
        bigint id PK
        string name
        string category
        text description
        text terms
        bool is_active
        int sort_order
    }
    shop_variants {
        bigint id PK
        bigint product_id FK
        bigint voucher_template_id FK "NULL hanya untuk Magic Card"
        smallint duration_min "NULL = tanpa durasi"
        bigint price
        bigint normal_price "NULL = tanpa harga coret"
        int stock "NULL = tanpa batas, unsigned"
        bool is_active
    }
    shop_orders {
        bigint id PK
        string order_no UK "KO-yymmdd-NNNN"
        string token UK "acak 40 karakter"
        string buyer_name
        string buyer_phone "format 62..."
        bigint coupon_id FK
        bigint subtotal
        bigint discount_total
        bigint unique_code "1-999"
        bigint payable_total "grand + kode unik"
        bigint open_payable "generated: payable_total jika unpaid, UK"
        enum status "unpaid|paid|completed|expired|review|cancelled|refunded"
        datetime expires_at
        bigint sale_id FK "UK, NULL sampai lunas"
        bigint customer_id FK "NULL sampai Magic Card diaktifkan"
        enum paid_via "moota|manual"
        bigint paid_by FK "wajib bila manual"
        datetime paid_at
    }
    shop_order_items {
        bigint id PK
        bigint order_id FK
        bigint variant_id FK
        string item_name "snapshot"
        smallint duration_min "snapshot"
        bigint price "snapshot"
        int qty
        json terms "snapshot syarat voucher saat dipesan"
    }
    shop_coupons {
        bigint id PK
        string code UK
        enum type "percent|nominal"
        bigint value
        int max_uses "NULL = tanpa batas"
        int used_count "naik hanya lewat UPDATE bersyarat"
        date valid_until
        bool is_active
    }
    moota_mutations {
        bigint id PK
        string bank_id
        string moota_id "UK bersama bank_id"
        bigint amount
        datetime mutated_at
        date business_date "tanggal WIB, untuk settlement"
        string description
        json raw_payload
        enum status "unmatched|matched|ignored|review"
        bigint order_id FK "UK"
        bigint sale_payment_id FK "UK"
        bigint decided_by FK
        string decision_note
    }
```

**Aturan konsistensi data Toko Online (hasil audit skema 27 Nov)**

Konflik antara skema POS yang sudah jadi dan rancangan toko online (21 titik), beserta penyelesaiannya. Semuanya masuk migrasi toko online:

| # | Konflik yang ditemukan | Penyelesaian |
|---|---|---|
| 1 | `sales.cashier_id` dan `voucher_codes.issued_by` wajib terisi (NOT NULL), padahal pesanan online tidak punya kasir | Dibuat satu user **"Sistem Online"** (role cs, `is_active = 0`, kata sandi acak yang tidak dipakai, tidak bisa login). Kolom tetap NOT NULL sehingga semua laporan dan join lama tidak berubah |
| 2 | `sales.channel` belum ada | Tambah `channel ENUM('pos','online') DEFAULT 'pos'`; baris lama otomatis `pos` |
| 3 | Cabang "Online" akan muncul di pilihan cabang Kasir, Agenda, Terapis, Stok | Tambah `branches.kind ENUM('outlet','online') DEFAULT 'outlet'`. Daftar cabang untuk operasional memfilter `kind = outlet`; Analitik dan Settlement boleh memuat keduanya. Hanya boleh satu cabang `online` |
| 4 | Metode bayar "Transfer Moota" bisa terpilih di kasir cabang lain | Tipe `transfer`, dibatasi lewat `payment_method_branches` hanya ke cabang Online |
| 5 | `sale_items.discount_kind` tidak punya nilai untuk kupon | Tambah nilai `coupon`; kupon yang dipakai dicatat di `shop_orders.coupon_id` |
| 6 | `customers.phone` unik, tetapi layar aktivasi menawarkan "buat customer baru" dengan nomor yang sama | Pilihan kedua diubah: **"Buat customer baru dengan nomor HP lain"** (nomor wajib diganti). Aktivasi ditolak bila customer yang dipilih sudah punya `member_id` |
| 7 | Webhook Moota bisa terkirim dua kali, atau webhook dan "Lunas manual" jalan bersamaan, sehingga satu pesanan jadi dua faktur dan voucher terbit ganda | (a) `moota_mutations` unik `(bank_id, moota_id)`, mutasi yang sama tidak bisa masuk dua kali. (b) `shop_orders.sale_id` unik. (c) `moota_mutations.order_id` dan `sale_payment_id` masing-masing unik. (d) Pelunasan dimulai dengan `UPDATE shop_orders SET status='paid' WHERE id=? AND status IN ('unpaid','review')`; hanya proses yang `affected_rows = 1` yang lanjut membuat faktur, di dalam satu transaksi dengan `SELECT ... FOR UPDATE` |
| 8 | Dua pesanan terbuka bisa punya total bayar sama, mutasi bank tidak tahu milik siapa | Kolom turunan `open_payable` = `payable_total` hanya saat `unpaid` (selain itu NULL) dengan **indeks unik**. Kode unik dicari sampai tidak bentrok; kalau 999 kode habis, checkout menolak dengan "coba lagi sebentar" |
| 9 | Kode voucher bisa terbit dobel untuk item pesanan yang sama | `voucher_codes` ditambah `shop_order_item_id` dan `unit_no`, **unik berpasangan**. Penerbitan ulang akan ditolak database |
| 10 | Template diubah Admin di antara pesanan dibuat dan dibayar, sehingga voucher yang diterima beda dari yang dilihat pembeli | `shop_order_items.terms` menyimpan salinan syarat dan masa berlaku **saat dipesan**; kode diterbitkan dari salinan itu |
| 11 | Stok jual bisa minus saat dua pembeli bersamaan | `shop_variants.stock` unsigned (database menolak minus). Pengurangan: `UPDATE ... SET stock = stock - ? WHERE id = ? AND (stock IS NULL OR stock >= ?)`; gagal berarti stok habis. Stok kembali **sekali** saat pesanan expired atau batal, dijaga perpindahan status bersyarat seperti no. 7. `NULL` = tanpa batas, tiap perbandingan wajib diguard `IS NULL` |
| 12 | Kupon dipakai melebihi batas | `used_count` naik lewat `UPDATE ... WHERE max_uses IS NULL OR used_count < max_uses`; `code` unik |
| 13 | Produk, durasi, atau template yang sudah pernah terjual terhapus | FK RESTRICT dari `shop_order_items` ke varian, varian ke produk, varian ke template. Tombol Hapus diganti Nonaktifkan bila sudah ada pesanan. Template yang dipakai varian tidak bisa dihapus |
| 14 | Tanggal expired wajib, tetapi `voucher_templates` mengizinkan `validity_days` dan `valid_until` sama-sama kosong | Tambah CHECK: `validity_mode='days'` butuh `validity_days > 0`; `validity_mode='date'` butuh `valid_until`. Varian etalase dari template yang masa berlakunya sudah lewat otomatis tidak dijual |
| 15 | Tanggal faktur dan tanggal mutasi bisa beda hari sehingga settlement salah tanggal | `sales.sold_at` = waktu mutasi bank (`mutated_at`) agar tanggal penjualan sama dengan tanggal uang masuk. **Bila tanggal itu sudah di-settle** (mis. Lunas manual untuk transfer kemarin), `sold_at` memakai waktu pelunasan dan waktu mutasi asli disimpan di `moota_mutations`, jadi pembayaran tidak pernah jatuh ke tanggal yang sudah terkunci |
| 16 | Pembayaran susulan setelah settlement tanggal itu disimpan | Mengikuti no. 15, pembayaran baru selalu masuk tanggal yang belum di-settle. `settlements` tetap unik per `(branch_id, business_date)` |
| 17 | Magic Card online memicu komisi penjual Rp20.000 padahal tidak ada penjual | Pesanan online: `commission_amount = 0` dan `therapist_id` kosong di `sale_items` |
| 18 | Faktur online kena pajak/service cabang | Cabang Online: `tax_enabled = 0`, `service_enabled = 0`, `price_mode = 'inclusive'`, sehingga `grand_total = subtotal - diskon` sama dengan yang dilihat pembeli |
| 19 | Void faktur online tanpa membatalkan voucher yang sudah terbit | Void memakai alur void POS yang sudah ada (`Voucher::balikkan`), bukan alur terpisah: kode `active` dari `sale_id` itu menjadi `cancelled`, kode yang sudah `used` tidak berubah (dan tampil di daftar dampak layar persetujuan), voucher yang dipakai pada faktur itu kembali aktif, dan `shop_orders.status` menjadi `refunded` dalam transaksi yang sama. Uang dikembalikan lewat alur refund |
| 20 | Nomor pesanan dan faktur kembar saat pesanan bersamaan | Pakai `Nomor::buat()` yang sudah ada (kunci baris `sequences` di dalam transaksi): faktur `KE-ONL-yymmdd`, pesanan `KO-yymmdd` |
| 21 | **Kode unik membuat total uang masuk selalu lebih besar dari nilai faktur**, sehingga settlement tidak pernah pas (selisih permanen sebesar jumlah kode unik) | Tambah `sales.unique_code` (default 0). `grand_total = subtotal - diskon + pajak + service + unique_code`, jadi `sale_payments.amount` tetap sama dengan `grand_total` seperti semua faktur lain dan total sistem settlement sama dengan uang yang masuk. Kode unik tampil sebagai baris "Kode unik" di ringkasan penjualan; kode unik bukan pendapatan layanan dan tidak mengubah subtotal, diskon, atau komisi |

**Urutan pelunasan (satu transaksi database, semua atau tidak sama sekali):**
1. Simpan mutasi (idempoten lewat kunci unik no. 7a).
2. Kunci pesanan, pindahkan status ke `paid` dengan syarat (no. 7d).
3. Buat `sales`, `sale_items`, `sale_payments` (referensi = id mutasi).
4. Terbitkan `voucher_codes` dari salinan `terms` (no. 9, 10).
5. Isi `shop_orders.sale_id`, `moota_mutations.order_id` dan `sale_payment_id`, status mutasi `matched`.
6. Magic Card: pesanan berhenti di `paid` menunggu aktivasi staf; selain itu menjadi `completed`.

Bila langkah mana pun gagal, seluruh transaksi dibatalkan dan mutasi tetap `unmatched`, jadi tidak pernah ada uang tercatat tanpa faktur atau faktur tanpa uang. Pemeriksaan harian yang dijadwalkan membandingkan jumlah pesanan lunas dengan jumlah `sale_payments` Transfer Moota; selisih apa pun ditampilkan sebagai peringatan di Toko Online > Pesanan.

## 7. Kebutuhan Non-Fungsional

| Aspek | Kebutuhan |
|---|---|
| Multi-cabang | Satu database, semua data operasional punya `branch_id`, filter di server |
| Keamanan | Hash sandi, CSRF, middleware role di setiap route, total transaksi dihitung ulang di server |
| Integritas | Transaksi kasir dalam satu DB transaction, kunci `FOR UPDATE` pada kode voucher |
| Audit | Void, refund, diskon, ubah harga, ubah akun tercatat di `audit_logs` |
| Performa | Halaman kasir terbuka < 2 detik, raw SQL dengan index di kolom filter (branch_id, created_at, status) |
| Perangkat | Browser desktop/tablet di meja CS, printer thermal 80mm |
| Koneksi | Online only. Internet cabang diasumsikan stabil, tidak ada mode offline |
| Backup | Backup database harian otomatis |
| Zona waktu | Simpan UTC, tampil Asia/Jakarta |

---

## 8. Rencana Migrasi Zenwel

1. Ekspor customer dari Zenwel (CSV/Excel).
2. Admin unggah file ke menu Migrasi → sistem normalisasi HP, tandai duplikat.
3. Pratinjau hasil → Admin konfirmasi → impor.
4. Input manual: cabang, layanan + harga per cabang, produk + stok awal, terapis, akun staf.
5. Voucher Zenwel yang masih aktif: diterbitkan ulang sebagai voucher gratis dengan kode baru (atau kode lama bila formatnya bisa dipakai).
6. Jalankan paralel di 1 cabang pilot, lalu cabang lain bertahap.

---

## 9. Roadmap

| Fase | Isi | Hasil |
|---|---|---|
| 0 | PRD + diagram (dokumen ini) | PRD disetujui |
| 1 | UI/UX di FigCraft: design system, wireframe, prototype alur kasir/agenda/voucher | Prototype teruji |
| 2 | Fondasi: setup Laravel, auth, role, cabang, master data | Admin bisa mengisi data |
| 3 | Customer + Agenda | CS bisa membuat reservasi |
| 4 | Kasir + Voucher | Transaksi end-to-end + struk |
| 5 | Void/Refund + Stok + Komisi + Membership + Loyalty Point | Operasional lengkap |
| 6 | Beranda (isi Beranda Zenwel); Analitik: katalog laporan, Settlement | Owner bisa memantau |
| 7 | Migrasi + UAT + pilot 1 cabang | Lepas Zenwel di cabang pilot |
| 8 | Rollout semua cabang | Zenwel berhenti dipakai |
| 9 | Toko Online (M15): uji payload Moota, lebur etalase ke POS, cutover dari toko lama | Penjualan online masuk laporan POS; toko lama dipensiunkan |

---

## 9b. Temuan Zenwel: Membership & Loyalty (dicek di dashboard cabang Surabaya, 24 Nov 2026, baca saja)

**Magic Card (membership):**
- Bukan fitur membership. Magic Card dicatat sebagai **produk retail** di Inventori (stok 200 di Surabaya, harga retail Rp0 di cabang ini, tidak ada pergerakan stok 30 hari terakhir).
- Status member ditandai manual lewat **tag pelanggan "member"** + kolom Member ID yang diisi manual. Tidak ada masa berlaku di sistem.
- **Benefit member = diskon manual** yang dipilih CS di checkout dari daftar Tipe Diskon: "Member Privilege" 10%, "Member Privilege 15%", "Member (Aceh)" 5%, "Member Happy Hour (Aceh)" 10%. Sistem tidak memeriksa apakah customer benar member.

**Loyalty point:**
| Pengaturan | Nilai |
|---|---|
| Dapat poin | 10 poin per kelipatan Rp10.000 (= 1 poin per Rp1.000), minimal order Rp10.000 |
| Siapa | hanya customer bertag "member" |
| Dari apa | semua layanan; produk, paket, voucher tidak |
| Channel | online + POS |
| Kedaluwarsa | tidak pernah |
| Pakai poin tetap dapat poin | ya |
| Tukar | 250 poin = diskon Rp5.000 (1 poin = Rp20, setara cashback 2% dari layanan) |

**Tipe Diskon:** ada ±38 diskon preset (happy hour per kota, member, kompensasi, owner, staf, kolaborasi brand, gift voucher nominal). Artinya diskon di Zenwel dipilih dari daftar, bukan diketik bebas.

**Lainnya:** varian layanan Zenwel dipakai untuk pilihan aroma (mis. Divine Signature Massage 60" - Ylang Ylang / Relaxing / Jasmine, harga sama); di sistem baru ini menjadi pilihan produk, bukan varian. Total customer Surabaya di Zenwel 12.500.

---

## 10. Keputusan & Pertanyaan Terbuka

**Sudah diputuskan (24 Nov):**
- Voucher `percent` umumnya diterbitkan gratis oleh Admin (promo); tetap bisa dijual bila harga jual diisi.
- Customer wajib untuk transaksi layanan; penjualan produk saja boleh tanpa customer ("Umum").
- Voucher yang dijual tidak terikat customer tertentu (kode bisa diberikan ke siapa saja).
- Benefit ulang tahun dan penukaran poin boleh bersama diskon member 15%.
- Ruangan/bed tidak dijadwalkan, hanya terapis.
- Pajak & service charge diatur di Pengaturan, per cabang.
- 9 cabang.
- Komisi mengikuti aturan POS Kimaya Reserve (lihat M10).
- Notifikasi WA: manual via wa.me di MVP (lihat M4), otomatis ditunda.
- Satu transaksi = maksimal satu kode voucher.
- EDC/QRIS dicatat manual seperti Kimaya Reserve + settlement harian per cabang (lihat M11).
- Magic Card: Rp100.000, lifetime, diskon member tidak bisa digabung dengan diskon lain/voucher (M13). Family Card Number disimpan di catatan saja.
- Loyalty point dipertahankan dengan aturan Zenwel (M14).
- Diskon: preset dari Admin + manual dengan alasan wajib.
- Fitur shift kas DIHAPUS (26 Nov): tanpa buka/tutup shift dan kas masuk/keluar.
- Kasir dan Agenda khusus CS (keputusan 27 Nov, membalik keputusan 26 Nov yang membolehkan Admin memakai Kasir). Admin tetap boleh mengajukan void/refund dari detail faktur dan menyetujuinya.
- Online only, tanpa mode offline (internet cabang dianggap stabil).
- Layanan punya varian (durasi/harga) seperti Kimaya Reserve; harga per cabang di level varian.
- Voucher: treatment & varian berlaku dicentang saat create (seperti Reserve); percent hanya dari layanan; upgrade ke varian tak dicentang ditolak; pajak tetap dari harga penuh; ada menu Cek Voucher; QR dicetak di struk.
- Produk 2 jenis: jual (retail) dan bahan treatment (resep tetap + pilihan produk). Satuan pcs/ml/gr dll. Stok boleh minus, transaksi tidak diblokir.
- Bayar nanti ada, untuk walk-in / customer yang menambah treatment di tengah sesi (lihat M4, M5, diagram 6.2b).
- **Toko Online dilebur ke POS (27 Nov, lihat M15):** satu aplikasi dan satu database demi laporan transaksi yang menyatu; dikerjakan setelah pilot POS stabil.
- **Pembelian online tanpa login (27 Nov):** tanpa akun, kata sandi, dan OTP. Nomor HP wajib di checkout untuk kontak CS. Poin ditanyakan ke CS, tanpa halaman cek poin mandiri.
- Pembayaran online lewat mutasi bank Moota dengan nominal unik (bukan payment gateway) pada fase pertama.
- Transaksi online tercatat sebagai faktur di cabang Online (`channel = online`, `sold_at` = waktu mutasi) dan punya settlement harian sendiri di Analitik, prosesnya sama persis dengan settlement kasir: total aktual diketik, selisih wajib catatan, disimpan Admin (lihat M15).
- Magic Card online diaktifkan manual oleh staf, Member ID dikirim lewat WhatsApp.
- **Ketentuan produk etalase dari PIC (27 Nov, lihat M15):** tanpa kode produk dan poin benefit, tanpa pilihan tanpa harga, varian langsung durasi, tanggal expired wajib; nama, kategori, status dipertahankan.

**Pertanyaan terbuka (tidak menghalangi desain, dijawab saat fase migrasi):**
- Q11. **Outstanding** Zenwel: itu piutang yang masih harus ditagih?

**Pertanyaan terbuka Toko Online (M15):**
- Q12. Bank rekening penampung Moota? (biaya bulanan berbeda: BCA SNAP Rp225.000, lainnya sekitar Rp100.000-150.000) Satu rekening pusat atau per cabang?
- Q13. Pendapatan online dicatat ke cabang mana: cabang khusus "Online" (usulan), cabang tempat voucher dipakai, atau pusat?
- Q14. Kebijakan refund voucher online (boleh sebelum dipakai atau tidak); wajib ditulis di halaman produk dan checkout.
- Q15. Email di checkout: tidak dikumpulkan karena POS belum bisa mengirim email (usulan), atau opsional?
- Q16. Magic Card online: siapa yang mengaktifkan, CS atau Admin (Admin tidak memakai Kasir)? Perlu tombol "Aktifkan member" di menu Toko Online. Begitu juga "Lunas manual": usulan hanya Admin.
- Q17. Lupa kode voucher online: CS perlu akses baca khusus faktur cabang "Online" (melonggarkan aturan cabang) atau hanya Admin yang menangani?
- Q18. Produk dan pesanan toko lama yang perlu dimigrasi (ada pesanan nyata atau belum)?
- Q19. Payload webhook Moota, header tanda tangan, retry, KYC dan batas: dicoba dengan mutasi dummy dan ditanyakan ke tim Moota sebelum logika pencocokan ditulis.
