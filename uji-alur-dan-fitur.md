# Panduan Uji Mandiri: Alur dan Fitur

Pelengkap `uji-blackbox.md` (yang itu berisi skenario rinci per modul dengan ID). File ini untuk **berjalan mengikuti alur** dari awal sampai akhir, dengan data yang bersambung dari satu langkah ke langkah berikutnya.

Cara pakai: kerjakan alur A sampai J **berurutan**. Centang `[x]` kalau sesuai, kalau ada yang aneh tulis di samping langkahnya. Kode dalam kurung (mis. KSR-01) menunjuk skenario rinci di `uji-blackbox.md`.

Akun dan sandi: lihat bagian 0 `uji-blackbox.md`. Pakai browser terpisah atau jendela penyamaran untuk role kedua supaya tidak harus keluar-masuk.

---

## Bagian 1. Alur uji berurutan

### Alur A. Setup awal (Admin)
Tujuan: pastikan master data lengkap sebelum dipakai.
- [ ] 1. Login Admin. Menu terlihat 9 (ROLE-02).
- [ ] 2. Pengaturan > Cabang: cek daftar cabang seed, pajak dan service SBY (10% / 5% eksklusif) dan DPS (10% / 7% inklusif).
- [ ] 3. Pengaturan > Metode bayar: cek metode, batasi satu metode ke satu cabang (SET-11).
- [ ] 4. Menu Layanan: buka Traditional Massage, cek varian dan harga per cabang. Ubah harga di satu cabang, pastikan cabang lain tidak ikut (SET-15).
- [ ] 5. Menu Layanan > bagian Resep bahan: isi resep satu varian di SBY, salin ke MLG (SET-18).
- [ ] 6. Menu Terapis: buka jadwal minggu, set satu terapis libur besok (SET-20).
- [ ] 7. Pengaturan > Tipe diskon dan Alasan batal: tambah satu masing-masing.
- [ ] 8. Pengaturan > Membership dan poin: cek harga Magic Card 100.000, diskon 15%, tukar 250 poin = Rp5.000. Lihat kotak "Contoh".
- [ ] 9. Pengaturan > Template WA: lihat pratinjau 3 template.
- [ ] 10. Pengaturan > Akun staf: buat akun CS baru untuk SBY, catat sandi acaknya. Login dengan akun itu di browser kedua.

### Alur B. Reservasi sampai bayar (CS SBY)
Tujuan: jalur utama harian.
- [ ] 1. Customer > tambah customer baru (nama + HP `0812...`). Cek HP tersimpan format `62812...` (CUS-02).
- [ ] 2. Dari profil customer klik **Buat agenda**: pilih Traditional 60, besok, terapis, simpan (AGD-02, AGD-16).
- [ ] 3. Buat agenda kedua dengan terapis dan jam yang sama: harus **diblokir** (AGD-03).
- [ ] 4. Klik **Kirim WA** konfirmasi: tab `wa.me` terbuka dengan pesan terisi (AGD-13).
- [ ] 5. Terapis yang dijadwalkan libur (dari Alur A langkah 6): muncul peringatan tapi boleh disimpan (AGD-05).
- [ ] 6. Ubah status Booked > Hadir > Dikerjakan. Coba loncat langsung: ditolak (AGD-07, AGD-08).
- [ ] 7. Panel **Belum dibayar**: agenda tadi muncul. Klik **Bayar**: Kasir terbuka dengan layanan terisi.
- [ ] 8. Pilih diskon preset, bayar Tunai dengan uang lebih: kembalian benar (KSR-07). Simpan.
- [ ] 9. Buka faktur, cetak struk 80mm (KSR-09).
- [ ] 10. Kembali ke Agenda: status agenda jadi **Selesai** otomatis.
- [ ] 11. Profil customer: faktur ada di riwayat kunjungan.

### Alur C. Walk-in, bayar nanti, tambah treatment (CS SBY)
- [ ] 1. Kasir: pilih customer, tambah layanan + terapis, klik **Bayar nanti (masuk Agenda)** (KSR-11).
- [ ] 2. Agenda: status Hadir, tanpa faktur, ada di Belum dibayar.
- [ ] 3. Tambah satu layanan lagi ke agenda yang sama (AGD-12).
- [ ] 4. Klik Bayar: kedua layanan jadi satu tagihan, tambah satu produk, lunasi dengan Tunai + QRIS (KSR-08, KSR-12).
- [ ] 5. Agenda Selesai, faktur memuat semua item.

### Alur D. Member, Magic Card, dan poin
- [ ] 1. Kasir (customer bukan member, mis. Andre): tab Magic Card, jual. Harga 100.000, tanpa pajak (MBR-05).
- [ ] 2. Profil Andre: sekarang member, ada Member ID `MC-SBY-NNNNN`.
- [ ] 3. Transaksi baru Andre, Traditional 60: diskon 15% otomatis (MBR-01). Cek poin yang didapat di faktur (PON-01).
- [ ] 4. Transaksi dengan Hot Stone 90: tidak dapat diskon member (MBR-02).
- [ ] 5. Beri Andre poin cukup lewat Admin (poin manual, CUS-11), lalu di Kasir tukar 249, 250, 251 poin (PON-05 sampai 07).
- [ ] 6. Putri Ayu (jendela ulang tahun terbuka): pakai Benefit Ulang Tahun, lalu transaksi lagi dan pastikan tombol hilang (MBR-07, MBR-08).
- [ ] 7. Rina (lahir 2 Des, belum masuk jendela): tidak ada tombol benefit (MBR-09).

### Alur E. Voucher dari ujung ke ujung
- [ ] 1. Admin > Voucher > Template: buat nominal 50.000 (harga jual 45.000), cabang SBY saja, berlaku 30 hari.
- [ ] 2. Admin terbitkan 3 kode gratis dengan catatan (VMN-05).
- [ ] 3. CS SBY > Voucher > Cek: ketik salah satu kode, lihat detail. Ketik kode asal-asalan (VMN-02).
- [ ] 4. Kasir: pakai kode itu pada transaksi 254.100. Potongan benar, sisa dibayar metode lain (VCH-01).
- [ ] 5. Pakai kode yang sama lagi: ditolak, pesan menyebut kapan dan di faktur mana (VCH-02).
- [ ] 6. Kasir: **jual** voucher 200K. Setelah lunas, kode dan QR tampil di faktur dan struk (VCH-07).
- [ ] 7. Pakai kode yang baru dijual itu di transaksi lain.
- [ ] 8. Login CS MLG: voucher yang dibatasi SBY ditolak atau tidak tampil sesuai aturan (VCH-08).
- [ ] 9. Admin batalkan satu kode gratis (VMN-06) lalu coba dipakai di Kasir: ditolak.

### Alur F. Void dan refund
- [ ] 1. Pilih faktur yang memuat: produk, tukar poin, dan voucher. Catat dulu stok produk, saldo poin, dan status kode voucher.
- [ ] 2. CS: ajukan void dengan alasan (VOID-01). Coba ajukan tanpa alasan (VOID-02).
- [ ] 3. Login Admin: buka menu Void, lihat daftar dampak. Tolak dulu **tanpa** catatan: ditolak sistem (VOID-04).
- [ ] 4. Setujui. Periksa semuanya (VOID-05): stok kembali, poin kembali, kode voucher aktif lagi, faktur Void, tidak masuk laporan penjualan dan komisi (VOID-11).
- [ ] 5. Ajukan **refund** pada faktur lain, setujui, lalu "Tandai refund selesai" dengan metode (VOID-09).
- [ ] 6. Void faktur Magic Card Andre: status member dicabut (VOID-07).

### Alur G. Stok
- [ ] 1. Produk: cari produk yang stok SBY-nya menipis dan yang Habis (STK-01).
- [ ] 2. Restock 2 produk sekaligus sebagai CS (STK-03).
- [ ] 3. Jual produk melebihi stok: tetap jalan, stok minus merah (STK-07).
- [ ] 4. Admin Opname: ubah stok fisik, simpan, lihat di Pergerakan (STK-06).
- [ ] 5. Owner buka `/produk/opname`: 403; CS bisa membuka dan hanya cabangnya (STK-05).

### Alur H. Komisi
- [ ] 1. Admin > Komisi > Aturan: buat aturan per terapis + layanan. Buat duplikat: ditolak (KOM-04).
- [ ] 2. Lakukan transaksi dengan terapis dan layanan itu. Buka Laporan: komisi sesuai aturan (KOM-03).
- [ ] 3. Ubah persen aturan, buka lagi faktur lama: komisinya tidak berubah (KOM-06).
- [ ] 4. Koreksi komisi satu baris dengan alasan (KOM-07).
- [ ] 5. Ekspor CSV, cocokkan dengan layar (KOM-09).

### Alur I. Akhir hari dan laporan
- [ ] 1. Beranda: total penjualan naik sesuai transaksi hari ini (ANL-01).
- [ ] 2. CS > Analitik > Settlement: isi jumlah aktual tiap metode. Buat selisih, simpan tanpa catatan: ditolak (ANL-07).
- [ ] 3. Simpan dengan catatan. Coba simpan lagi tanggal yang sama: terkunci (ANL-08).
- [ ] 4. Buat satu transaksi baru, lihat ditandai susulan (ANL-09).
- [ ] 5. Buka laporan Harian, Diskon, Pembatalan agenda, Stok produk, Saldo poin, Performa treatment. Semua tampil tanpa error (ANL-04).
- [ ] 6. **Cocokkan angka**: penjualan di Beranda, laporan Harian, dan total settlement harus konsisten.

### Alur J. Multi cabang dan hak akses
- [ ] 1. Login Putu (DPS): transaksi Traditional 60. Total sama dengan harga (inklusif) (KSR-10).
- [ ] 2. Login Fajar (MLG): data SBY tidak terlihat di Agenda, Produk, Analitik (ROLE-09).
- [ ] 3. Fajar buka URL detail agenda SBY: 404 (ROLE-10).
- [ ] 4. Login Fajar (MLG), transaksi: faktur memakai kode dan pajak MLG; Admin buka `/kasir` dan `/agenda`: 403 (KSR-13, ROLE-11).
- [ ] 5. Login Owner: sidebar hanya Beranda dan Analitik; menu lain lewat URL 403; struk faktur bisa dibuka dari laporan (ROLE-03, ROLE-08, ROLE-08b).
- [ ] 6. Login `yuni@kimaya.test` (nonaktif): ditolak (AUTH-04).

---

## Bagian 2. Peta fitur per menu

Tanda di kolom role: A = Admin, O = Owner, C = CS. Owner hanya punya Beranda dan Analitik (hanya memantau).

### Beranda (A, O, C)
- [ ] Kartu: total penjualan, nilai agenda, agenda akan datang, dibatalkan
- [ ] Grafik penjualan vs nilai agenda
- [ ] Batang agenda 7 hari ke depan
- [ ] Aktivitas agenda
- [ ] Top layanan dan top produk (panah naik/turun)
- [ ] Filter rentang waktu dan cabang (A, O)

### Kasir (hanya C)
- [ ] Katalog: tab Layanan, Produk, Voucher, Magic Card, kategori, cari
- [ ] Pilih customer atau tambah cepat
- [ ] Varian dan pilihan produk (aroma)
- [ ] Jadwal dan terapis per baris
- [ ] Diskon preset dan manual (alasan wajib)
- [ ] Metode bayar gabungan, kembalian tunai
- [ ] Voucher (ketik atau scan), tukar poin
- [ ] Bayar nanti (masuk Agenda)
- [ ] Faktur, struk 80mm, ajukan void/refund

### Agenda (hanya C)
- [ ] Kalender per terapis
- [ ] Buat agenda, tambah layanan di tengah sesi
- [ ] Status maju satu langkah, batal dengan alasan, no-show
- [ ] Kirim WA konfirmasi dan pengingat H-1
- [ ] Panel Belum dibayar dan Reservasi besok
- [ ] Libur/cuti terapis dari header kolom

### Voucher (A penuh, C hanya Cek)
- [ ] Template voucher (3 tipe)
- [ ] Terbit gratis banyak kode
- [ ] Daftar kode, filter status, kirim WA kode
- [ ] Cek voucher, batalkan kode (A)

### Produk (A penuh, C restock cabangnya)
- [ ] Daftar, filter jenis/status, cari
- [ ] Detail stok per cabang
- [ ] Restock
- [ ] Pergerakan stok
- [ ] Opname (A)
- [ ] Tambah, ubah, nonaktifkan produk (A)

### Customer (C, A penuh)
- [ ] Daftar, cari, profil, riwayat faktur dan poin
- [ ] Tambah dan ubah, cek HP kembar
- [ ] Hapus, gabung duplikat, poin manual (A)

### Analitik (C cabangnya, A, O)
- [ ] 25 laporan dengan filter dan ekspor CSV
- [ ] Settlement harian (simpan oleh C)

### Komisi (A kelola; Owner lewat Analitik)
- [ ] Laporan per terapis dan rincian
- [ ] Aturan komisi
- [ ] Koreksi per faktur (C dan A, dari halaman faktur)

### Layanan (A ubah)
- [ ] Layanan dan varian, harga per cabang
- [ ] Resep bahan, salin ke cabang
- [ ] Bahan layanan (semua cabang): 1 bahan terpotong otomatis; 2+ bahan kasir wajib pilih satu, hanya itu yang terpotong

### Terapis (A ubah)
- [ ] Daftar terapis per cabang, jadwal mingguan
- [ ] Libur dan cuti per tanggal

### Void (A memutuskan)
- [ ] Antrean Menunggu, Disetujui, Ditolak
- [ ] Detail dampak, setujui, tolak (catatan wajib), tandai refund selesai

### Pengaturan umum (A ubah)
- [ ] Cabang & pajak, Metode bayar, Akun staf (A saja)
- [ ] Membership & poin, Tipe diskon, Alasan pembatalan, Template WhatsApp

### Belum ada (jangan dianggap bug)
- Migrasi Zenwel (menunggu file ekspor)
- Foto terapis (avatar inisial dulu)
- Kirim WA otomatis (hanya manual lewat `wa.me`)
- Poin kedaluwarsa (poin memang tidak hangus)
- Kolom "Dipakai 30 hari" di Tipe diskon dan Alasan batal
- Catatan "struk dicetak" di riwayat faktur
- Tampilan sebagian halaman belum dipoles persis ke desain FigCraft
