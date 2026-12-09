# Skema impor Zenwel: dua lapis + ERD ringkas

Dokumen ini menjelaskan skema yang dibuat migrasi `2026_12_09_000037_zenwel_import_staging.php` dan cara lapisan 1 (arsip mentah) mengisi lapisan 2 (tabel POS). Skrip impor belum ditulis; bagian "Aturan transformasi" adalah rancangan yang akan diikuti skrip.

## Lapisan 1: staging mentah (`raw_<jenis>`)

- **54 tabel**, satu per jenis laporan, definisi di `config/zenwel.php` (digenerate dari header CSV asli). Semua kolom `TEXT` apa adanya.
- Kolom tambahan di tiap tabel: `branch` (nama folder cabang), `source_file`, `row_no` (urutan baris data), `imported_at`.
- Unik `(branch, source_file, row_no)`: memuat ulang file yang sama menimpa barisnya, tidak menggandakan. Satu transaksi per file.
- Peran tiap tabel (kolom `peran` di katalog):
  - `mentah` (16): sumber tabel bersih.
  - `validasi` (34): hanya dipakai rekonsiliasi (ringkasan Zenwel).
  - `arsip` (4): disimpan saja, tidak masuk tabel bersih: kas laci, kehadiran staf, jam kerja staf, log stok.
- Varian: `raw_staffcommissidetailed` (per baris faktur, 11 kolom) dan `raw_staffcommissidetailed_ringkas` (7 kolom, agregat).
- File ganda (`salesbyitem`, `salesdetailsbyitem`, `salesbyyear`) masuk tabel yang sama dengan `source_file` berbeda, tidak dijumlahkan.
- Laporan bentuk bebas (`financesummary`, `productconsumption`, `salesprofitloss`): semua baris disimpan di kolom `kolom_1..N`.

## Lapisan 2: tabel POS (sudah ada) + 2 kolom baru

```mermaid
erDiagram
    branches ||--o{ sales : "branch_id"
    branches ||--o{ appointments : "branch_id"
    branches { string zenwel_name "BARU: nama lokasi Zenwel, unik" }
    customers ||--o{ sales : "customer_id"
    customers ||--o{ appointments : "customer_id"
    customers ||--o{ zenwel_points : "customer_id"
    customers { string zenwel_id "Client ID Zenwel (global)" }
    sales ||--|{ sale_items : "sale_id"
    sales ||--o{ sale_payments : "sale_id"
    sales ||--o{ sale_tips : "sale_id"
    sales ||--o{ zenwel_points : "sale_id"
    sales { string invoice_no "ZW-kodecabang-nomor, unik" }
    sales { string origin "zenwel" }
    sales { string status "completed | void | unpaid" }
    sales { date due_on "jatuh tempo faktur belum lunas" }
    sale_items { int voucher_amount "penukaran voucher per baris (Zenwel)" }
    sale_items { int package_id "paket layanan" }
    appointments ||--|{ appointment_items : "appointment_id"
    appointments { string number "ZW-kodecabang-ref, unik" }
    zenwel_points { char source_key "BARU: hash kunci sumber, unik" }
    therapists ||--o{ sale_tips : "therapist_id"
    therapists ||--o{ sale_items : "therapist_id"
    raw_salesitembydate }o..|| sales : "diisi dari"
    raw_paymentlog }o..|| sale_payments : "diisi dari"
    raw_tipscollected }o..|| sale_tips : "diisi dari"
    raw_appointmentdetail }o..|| appointments : "diisi dari"
    raw_clientlist }o..|| customers : "diisi dari"
    raw_pointredemable }o..|| zenwel_points : "diisi dari"
```

Kolom baru di migrasi ini: `branches.zenwel_name` dan `zenwel_points.source_key`. Kolom lain (`origin`, `package_id`, `voucher_amount`, status `unpaid`, `due_on`, tabel `zenwel_points`, `sale_tips`) sudah ada dari migrasi 000035 dan 000036.

## Aturan transformasi (rancangan untuk skrip)

| Tabel POS | Sumber (lapisan 1) | Kunci alami / idempotensi |
|---|---|---|
| `customers` | `raw_clientlist` | `zenwel_id`; kalau belum ada, cocokkan telepon `62xxx`. Pelanggan yang sudah ada tidak ditimpa, hanya agregat `zenwel_*` diperbarui. Tidak ada merge otomatis |
| `sales` | `raw_salesitembydate` (sumber utama), `raw_paymentlog`, `raw_salesrefund`, `raw_salesvoided`, `raw_outstandinginvoice` | `invoice_no = ZW-<kode cabang>-<Invoice No>` (unik). `status`: PAID -> completed, REFUNDED -> void + refund_status refunded, belum lunas -> unpaid + `due_on`. Void biasa (`raw_salesvoided`) hanya jika ada nilai |
| `sale_items` | `raw_salesitembydate` | dibangun ulang per faktur (hapus anak lalu isi) di transaksi yang sama, jadi urutan baris tidak perlu kunci. `voucher_amount` dari kolom `Sales by voucher redemption` |
| `sale_payments` | `raw_paymentlog` | dibangun ulang per faktur. Nama metode Zenwel dipetakan ke `payment_methods`; yang belum dikenal dibuat nonaktif dan dilaporkan |
| `sale_tips` | `raw_tipscollected` | dibangun ulang per faktur, terapis dicocokkan lewat nama |
| `appointments` + `appointment_items` | `raw_appointmentdetail`, `raw_appointmentcancellation` | `number = ZW-<kode cabang>-<ref>` (unik). Kolom `created` bertukar hari/bulan (YYYY-DD-MM) dikoreksi |
| `zenwel_points` | `raw_pointredemable`, `raw_pointredemption` | `source_key = sha1(cabang\|tanggal\|faktur\|pelanggan\|status)` (unik). Tidak menyentuh `point_ledger` (saldo sudah dimigrasi 30 Nov) |
| `therapists` | nama staf di penjualan, tip, komisi | cocok lewat nama per cabang; nama tak dikenal dibuat nonaktif (termasuk akun generik "Kimaya Spa") |
| `discount_types` | kolom `Discount Name` | nama unik; dibuat bila belum ada |
| komisi | `raw_staffcommissidetailed` | mengisi `sale_items.commission_amount` / `cs_commission_amount` pada baris yang sama; jumlahnya harus 71.013.646 |

Aturan umum:
- Waktu Zenwel (WIB) disimpan UTC. Telepon dinormalisasi `62xxxxxxxxxx`, tanpa menghilangkan angka 0 saat parse. Entitas HTML di teks (`&quot;`, `&ldquo;`) di-decode di lapisan 2, lapisan 1 tetap apa adanya.
- Penjualan memakai satu sumber (`salesitembydate`); file lain hanya untuk rekonsiliasi, selisihnya dilaporkan, tidak dipaksa cocok.
- Penjualan tanpa telepon jadi pelanggan "Umum" dan jumlahnya dilaporkan.
- Semua data bertanda `origin = 'zenwel'`: terkunci (tidak bisa void/refund), tidak ikut Settlement dan agregat pelanggan, tidak menulis `point_ledger` maupun `stock_movements`.

## Belum diputuskan: voucher

`raw_vouchersales`, `raw_voucherredemption`, `raw_voucheroutstandingbalance` memuat kode voucher Zenwel. Migrasi 30 Nov tidak memuat kode voucher, jadi kode yang masih berlaku (status Valid, sisa lebih dari 0) harus ada di `voucher_codes` saat cutover supaya bisa ditukar di POS. Tabel `voucher_codes` butuh `template_id`, dan voucher layanan Zenwel berbentuk "5x / sisa 4x", sedangkan POS menyimpan saldo rupiah atau unit. Pemetaan ini saya rancang saat menulis skrip setelah membaca `Voucher.php`, dan minta persetujuan Anda sebelum dieksekusi.

## Cabang baru

Tambah cabang = isi `branches.zenwel_name` dengan nama lokasi persis di CSV, lalu jalankan perintah impor dengan `--branch="<nama folder>"`. Tidak ada perubahan kode atau migrasi.
