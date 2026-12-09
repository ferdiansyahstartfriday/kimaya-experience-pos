# Laporan inspeksi data Zenwel (langkah 0)

Folder cabang: `Data Laporan Kimaya Surabaya`  |  jumlah file CSV: **58**

Semua nama, telepon, dan email pada sampel di bawah sudah disamarkan. CSV asli tidak ikut git.

## 1. Ringkasan per file

| # | File | Enc | Delim | Baris data | Kolom | Peran | Jenis laporan | md5 |
|---|---|---|---|---|---|---|---|---|
| 1 | `appointmentcancellation (2026-01-01 2026-12-31).csv` | UTF-8 | `,` | 2471 | 8 | MENTAH | Pembatalan agenda (berblok) | `8064e167` |
| 2 | `appointmentdetail (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 9056 | 15 | MENTAH | Detail Agenda | `8333bb8c` |
| 3 | `appointments_summary (2026-01-01 2026-12-31).csv` | UTF-8 | `,` | 84 | 3 | RINGKASAN (validasi saja) | appointments_summary | `fca9c46a` |
| 4 | `cashmovementregister (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 343 | 6 | MENTAH | Buka/tutup kas laci | `231ca7cb` |
| 5 | `clientlist (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 6942 | 22 | MENTAH | Daftar pelanggan | `9b0d7feb` |
| 6 | `clientretention (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 7373 | 10 | MENTAH | Retensi pelanggan | `6278887f` |
| 7 | `discountsummary (2026-01-01 2026-12-31).csv` | UTF-8 | `,` | 381 | 6 | RINGKASAN (validasi saja) | discountsummary | `05e81342` |
| 8 | `financesummary (2026-01-01 2026-12-31).csv` | UTF-8 | `,` | 28 | 5 | RINGKASAN (validasi saja) | financesummary | `95969e5a` |
| 9 | `itemsales (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 8901 | 13 | MENTAH | Penjualan item (ringkas) | `b725644f` |
| 10 | `outstandinginvoice (2026-01-01 2026-12-31).csv` | UTF-8 | `,` | 27 | 9 | MENTAH | Faktur belum lunas | `3e11572f` |
| 11 | `paymentlog (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 4834 | 16 | MENTAH | Log pembayaran | `bcde16f1` |
| 12 | `paymentsummary (2026-01-01 2026-12-31).csv` | UTF-8 | `,` | 12 | 7 | RINGKASAN (validasi saja) | paymentsummary | `a821235b` |
| 13 | `pointredemable (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 468 | 6 | MENTAH | Point yang bisa digunakan | `a5f96fd9` |
| 14 | `pointredemption (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 10 | 6 | MENTAH | Penggunaan point | `92e369b5` |
| 15 | `productconsumption (2026-01-01 2026-12-31).csv` | UTF-8 | `,` | 79 | 6 | RINGKASAN (validasi saja) | productconsumption | `83a2ff46` |
| 16 | `productsalesperformance (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 3 | 6 | RINGKASAN (validasi saja) | productsalesperformance | `144b869e` |
| 17 | `reportPromoVoucherCodes (2026-01-01 2026-12-31).csv` | UTF-8 | `,` | 5 | 8 | RINGKASAN (validasi saja) | reportPromoVoucherCodes | `6368a8a6` |
| 18 | `salesandcashinout (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 448 | 4 | RINGKASAN | Penjualan dan kas masuk/keluar | `31bc39a4` |
| 19 | `salesbychannel (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 3 | 10 | RINGKASAN (validasi saja) | salesbychannel | `a93f154c` |
| 20 | `salesbycustomer (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 3159 | 11 | RINGKASAN (validasi saja) | salesbycustomer | `40425268` |
| 21 | `salesbyday (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 366 | 10 | RINGKASAN (validasi saja) | salesbyday | `bae82cd1` |
| 22 | `salesbyhour (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 8761 | 10 | RINGKASAN (validasi saja) | salesbyhour | `c54dcee1` |
| 23 | `salesbyitem (2026-01-01 2026-12-31) (1).csv` | UTF-8 + BOM | `,` | 138 | 12 | RINGKASAN (validasi saja) | salesbyitem | `64997000` |
| 24 | `salesbyitem (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 138 | 12 | RINGKASAN (validasi saja) | salesbyitem | `f7295142` |
| 25 | `salesbylocation (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 2 | 10 | RINGKASAN (validasi saja) | salesbylocation | `00a53b72` |
| 26 | `salesbymonth (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 13 | 9 | RINGKASAN (validasi saja) | salesbymonth | `ccbb72b9` |
| 27 | `salesbypackage (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 3 | 10 | RINGKASAN (validasi saja) | salesbypackage | `6bc616d6` |
| 28 | `salesbyproduct (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 2 | 11 | RINGKASAN (validasi saja) | salesbyproduct | `19eb8ad1` |
| 29 | `salesbyproductvariant (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 3 | 12 | RINGKASAN (validasi saja) | salesbyproductvariant | `f5cbb3cd` |
| 30 | `salesbyquarter (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 5 | 9 | RINGKASAN (validasi saja) | salesbyquarter | `6d730d5c` |
| 31 | `salesbyservice (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 57 | 14 | RINGKASAN (validasi saja) | salesbyservice | `8e8387bc` |
| 32 | `salesbyservicevariant (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 114 | 12 | RINGKASAN (validasi saja) | salesbyservicevariant | `248fd954` |
| 33 | `salesbystaff (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 35 | 10 | RINGKASAN (validasi saja) | salesbystaff | `2e08634a` |
| 34 | `salesbystaffbreakdown (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 35 | 13 | RINGKASAN (validasi saja) | salesbystaffbreakdown | `1e51b83a` |
| 35 | `salesbytype (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 5 | 10 | RINGKASAN (validasi saja) | salesbytype | `6c2cd580` |
| 36 | `salesbyyear (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 2 | 8 | RINGKASAN (validasi saja) | salesbyyear | `70d8dbf0` |
| 37 | `salesbyyear (2027-01-01 2027-12-31).csv` | UTF-8 + BOM | `,` | 2 | 8 | RINGKASAN (validasi saja) | salesbyyear | `3adb4c97` |
| 38 | `salesdetailsbyitem (2025-12-10 2026-12-09).csv` | UTF-8 + BOM | `,` | 204 | 13 | RINGKASAN (validasi saja) | salesdetailsbyitem | `0b5213db` |
| 39 | `salesdetailsbyitem (2026-01-01 2026-12-31) (1).csv` | UTF-8 + BOM | `,` | 196 | 13 | RINGKASAN (validasi saja) | salesdetailsbyitem | `d8e82b88` |
| 40 | `salesdetailsbyitem (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 196 | 13 | RINGKASAN (validasi saja) | salesdetailsbyitem | `fec34a06` |
| 41 | `salesitembydate (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 8902 | 33 | MENTAH | Item penjualan per tanggal (paling lengkap: 33 kolom) | `52edb038` |
| 42 | `saleslog (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 8902 | 14 | MENTAH | Log penjualan | `bf4a32cb` |
| 43 | `salesprofitloss (2026-01-01 2026-12-31).csv` | UTF-8 | `,` | 20 | 3 | RINGKASAN (validasi saja) | salesprofitloss | `095e9594` |
| 44 | `salesrefund (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 67 | 10 | MENTAH | Penjualan refund | `cb03f759` |
| 45 | `salesvoided (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 472 | 10 | MENTAH | Penjualan di-void | `776bab70` |
| 46 | `staff attendance (2026-01-01 2026-12-31).csv` | UTF-8 | `,` | 1078 | 10 | MENTAH (berblok per staf) | Kehadiran staf | `32289f30` |
| 47 | `staffWorkingHours (2026-01-01 2026-12-31).csv` | UTF-8 | `,` | 886 | 6 | MENTAH (berblok per staf) | Jam kerja staff | `b4e41891` |
| 48 | `staffcommissidetailed (2026-01-01 2026-12-31) (1).csv` | UTF-8 | `,` | 151 | 7 | MENTAH (versi per-baris) | Komisi staff terperinci | `1784ee56` |
| 49 | `staffcommissidetailed (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 6574 | 11 | MENTAH (versi per-baris) | Komisi staff terperinci | `2fddacb2` |
| 50 | `staffcommissionsummary (2026-01-01 2026-12-31).csv` | UTF-8 | `,` | 1497 | 12 | RINGKASAN (validasi saja) | staffcommissionsummary | `05a28cc9` |
| 51 | `stockmovementlog (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 37174 | 18 | MENTAH | Log pergerakan stok | `209e1ed4` |
| 52 | `stockmovementsummary (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 80 | 14 | RINGKASAN (validasi saja) | stockmovementsummary | `2be42c8c` |
| 53 | `stockonhand (2026-12-03 2026-12-09).csv` | UTF-8 | `,` | 77 | 14 | RINGKASAN (validasi saja) | stockonhand | `14979d8d` |
| 54 | `tipscollected (2026-01-01 2026-12-31).csv` | UTF-8 | `,` | 56 | 5 | MENTAH | Tip dikumpulkan | `65783f81` |
| 55 | `tipstaff (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 10 | 5 | RINGKASAN (validasi saja) | tipstaff | `60415712` |
| 56 | `voucheroutstandingbalance (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 362 | 12 | MENTAH | Saldo voucher tersisa | `6879dd3a` |
| 57 | `voucherredemption (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 613 | 13 | MENTAH | Penukaran voucher | `37e62e30` |
| 58 | `vouchersales (2026-01-01 2026-12-31).csv` | UTF-8 + BOM | `,` | 721 | 13 | MENTAH | Penjualan voucher | `e59e2518` |

## 2. Temuan lintas file

1. **Entitas HTML di teks**: 76969 sel di 29 file (mis. `&quot;` untuk tanda kutip inci, `&ldquo;`/`&rdquo;`). Harus di-decode saat transformasi; staging menyimpan apa adanya.
2. **Baris "Total" vs jumlah baris** (cek integritas ekspor):
   - `salesitembydate (2026-01-01 2026-12-31).csv` kolom `Total Sales`: jumlah baris = 1,253,707,200; baris Total = 1,253,707,200 -> cocok
   - `saleslog (2026-01-01 2026-12-31).csv` kolom `Total Sales`: jumlah baris = 1,253,707,200; baris Total = 1,253,707,200 -> cocok
   - `paymentlog (2026-01-01 2026-12-31).csv` kolom `Net Amount`: jumlah baris = 1,256,019,700; baris Total = 1,256,019,700 -> cocok
   - `salesrefund (2026-01-01 2026-12-31).csv` kolom `amount`: jumlah baris = 21,170,600; baris Total = 21,170,600 -> cocok
   - `salesvoided (2026-01-01 2026-12-31).csv` kolom `amount`: jumlah baris = 125,924,000; baris Total = 125,924,000 -> cocok
   - `tipscollected (2026-01-01 2026-12-31).csv` kolom `Amount`: jumlah baris = 2,312,500; baris Total = 2,312,500 -> cocok
   - `outstandinginvoice (2026-01-01 2026-12-31).csv` kolom `Amount Due`: jumlah baris = 7,749,000; baris Total = 7,749,000 -> cocok
   - `pointredemable (2026-01-01 2026-12-31).csv` kolom `Point`: jumlah baris = 166,060; baris Total = 166,060 -> cocok
   - `staffcommissidetailed (2026-01-01 2026-12-31).csv` kolom `Commission Amount`: jumlah baris = 71,013,646; baris Total = (tidak ada)
3. **File tumpang tindih / versi ganda**:
   - `salesbyitem (2026-01-01 2026-12-31).csv` = 138 baris, Total [8664, 1507869000, -102614200, -21170600] vs `salesbyitem (2026-01-01 2026-12-31) (1).csv` = 138 baris, Total [8669, 1508699000, -102864200, -21170600]
   - `salesdetailsbyitem (2026-01-01 2026-12-31).csv` = 196 baris, Total [, , 8664, 1507869000] vs `salesdetailsbyitem (2026-01-01 2026-12-31) (1).csv` = 196 baris, Total [, , 8668, 1508449000] vs `salesdetailsbyitem (2025-12-10 2026-12-09).csv` = 204 baris, Total [, , 9308, 1629748750]
   - `staffcommissidetailed (2026-01-01 2026-12-31).csv` = 6574 baris vs `staffcommissidetailed (2026-01-01 2026-12-31) (1).csv` = 151 baris
   - `salesbyyear (2026-01-01 2026-12-31).csv` = 2 baris, Total [8670, 1508959000, -102864200, -21170600] vs `salesbyyear (2027-01-01 2027-12-31).csv` = 2 baris, Total [0, 0, 0, 0]
4. **Daftar pelanggan** (`clientlist`): 6942 baris; Client ID unik 6942; format telepon {'+62': 5599, 'kosong': 1075, '+(asing)': 268}; telepon kosong 1075; telepon dipakai >1 pelanggan: 214 nomor (mis. keluarga/ibu-anak, jangan di-merge otomatis); email terisi 34.
   - Hanya pelanggan aktif di rentang ekspor (sesuai catatan Anda). Client ID berlaku global lintas cabang, jadi pelanggan Surabaya yang pernah ke Banda Aceh punya ID sama.
5. **Penjualan** (`salesitembydate`): 8901 baris item, 4617 nomor faktur unik; status {'PAID': 8784, 'REFUNDED': 117}; sumber {'POINT OF SALE': 8629, 'ONLINE': 272}; tipe {'Service': 8104, 'Voucher': 734, 'Product': 55, 'Service Package': 8}.
   - Kolom `Customer ID` kosong semua; penghubung ke pelanggan hanya lewat telepon (kosong pada 315 baris) atau nama. Tidak ada kunci pelanggan yang pasti, ini temuan penting untuk pemetaan.
   - Baris identik penuh (kemungkinan item kembar dalam satu faktur, bukan duplikat): 76 baris; karena itu kunci alami butuh nomor urut baris.
   - Nomor faktur bukan angka (mis. kode online 8 huruf): 182; faktur angka 4163 dst. berurutan.
6. **Agenda** (`appointmentdetail`): 9056 baris, ref unik 9056; status {'NEW': 850, 'CONFIRMED': 11, 'COMPLETED': 8180, 'STARTED': 4, 'NO SHOW': 11}.
   - Kolom `created` berformat **YYYY-DD-MM** (hari dan bulan tertukar): 5229 baris tidak valid sebagai YYYY-MM-DD (bulan > 12). Harus dipertukarkan saat parse.
7. **Staf**: 34 nama berbeda muncul sebagai terapis/penerima tip; tidak ada ID staf. Pencocokan ke tabel `therapists` hanya lewat nama.
8. **File berblok** (header bukan di baris 1, butuh parser khusus): `appointmentcancellation (2026-01-01 2026-12-31).csv`, `appointments_summary (2026-01-01 2026-12-31).csv`, `discountsummary (2026-01-01 2026-12-31).csv`, `staff attendance (2026-01-01 2026-12-31).csv`, `staffWorkingHours (2026-01-01 2026-12-31).csv`, `staffcommissionsummary (2026-01-01 2026-12-31).csv`.

## 3. Peta laporan -> lapisan

Lapisan staging (`raw_<jenis>`): **semua** file dimuat apa adanya. Lapisan bersih hanya dari laporan MENTAH. Laporan RINGKASAN hanya dipakai rekonsiliasi.

| Jenis | Peran | Kunci alami usulan |
|---|---|---|
| appointmentcancellation | MENTAH | Ref # (+ cabang) |
| appointmentdetail | MENTAH | ref (+ cabang) |
| appointments_summary | RINGKASAN (validasi saja) | - |
| cashmovementregister | MENTAH | Opening + Staff (TIDAK diimpor: sudah di Settlement POS) |
| clientlist | MENTAH | Client ID (global lintas cabang) |
| clientretention | MENTAH | Mobile Number |
| discountsummary | RINGKASAN (validasi saja) | - |
| financesummary | RINGKASAN (validasi saja) | - |
| itemsales | MENTAH | Invoice No + Item + urutan baris |
| outstandinginvoice | MENTAH | Invoice # |
| paymentlog | MENTAH | Invoice No + Transaction + Payment Method + Amount + urutan baris |
| paymentsummary | RINGKASAN (validasi saja) | - |
| pointredemable | MENTAH | Date + Invoice No. + Customer + Status |
| pointredemption | MENTAH | Invoice No. + redeemed time |
| productconsumption | RINGKASAN (validasi saja) | - |
| productsalesperformance | RINGKASAN (validasi saja) | - |
| reportPromoVoucherCodes | RINGKASAN (validasi saja) | - |
| salesandcashinout | RINGKASAN | - |
| salesbychannel | RINGKASAN (validasi saja) | - |
| salesbycustomer | RINGKASAN (validasi saja) | - |
| salesbyday | RINGKASAN (validasi saja) | - |
| salesbyhour | RINGKASAN (validasi saja) | - |
| salesbyitem | RINGKASAN (validasi saja) | - |
| salesbylocation | RINGKASAN (validasi saja) | - |
| salesbymonth | RINGKASAN (validasi saja) | - |
| salesbypackage | RINGKASAN (validasi saja) | - |
| salesbyproduct | RINGKASAN (validasi saja) | - |
| salesbyproductvariant | RINGKASAN (validasi saja) | - |
| salesbyquarter | RINGKASAN (validasi saja) | - |
| salesbyservice | RINGKASAN (validasi saja) | - |
| salesbyservicevariant | RINGKASAN (validasi saja) | - |
| salesbystaff | RINGKASAN (validasi saja) | - |
| salesbystaffbreakdown | RINGKASAN (validasi saja) | - |
| salesbytype | RINGKASAN (validasi saja) | - |
| salesbyyear | RINGKASAN (validasi saja) | - |
| salesdetailsbyitem | RINGKASAN (validasi saja) | - |
| salesitembydate | MENTAH | Receipt No + Item + urutan baris |
| saleslog | MENTAH | tanpa nomor faktur, hanya pembanding |
| salesprofitloss | RINGKASAN (validasi saja) | - |
| salesrefund | MENTAH | invoice_number |
| salesvoided | MENTAH | invoice_number |
| staff attendance | MENTAH (berblok per staf) | Staff + Date (TIDAK diimpor: keputusan 9 Des) |
| staffWorkingHours | MENTAH (berblok per staf) | Name + Date |
| staffcommissidetailed | MENTAH (versi per-baris) | Invoice.No + Item + Staff Member + urutan baris |
| staffcommissionsummary | RINGKASAN (validasi saja) | - |
| stockmovementlog | MENTAH | Time & Date + Product + Location + Action (+ urutan) |
| stockmovementsummary | RINGKASAN (validasi saja) | - |
| stockonhand | RINGKASAN (validasi saja) | - |
| tipscollected | MENTAH | Invoice No + Staff Name |
| tipstaff | RINGKASAN (validasi saja) | - |
| voucheroutstandingbalance | MENTAH | Code |
| voucherredemption | MENTAH | Code + redeemtion time |
| vouchersales | MENTAH | Code |

## 5. Hasil cek angka acuan (tingkat file)

| Acuan layar Zenwel | Nilai di file | Status |
|---|---|---|
| Daftar pelanggan 6.942 baris | `clientlist` = 6.942 baris, Client ID unik 6.942 | cocok |
| Detail Agenda 9.056 baris | `appointmentdetail` = 9.056 baris, ref unik 9.056 | cocok |
| Total komisi 71.013.646 | jumlah `staffcommissidetailed` = 71.013.646 | cocok |
| Total Point yang bisa digunakan 166.060 | `pointredemable` = 166.060 | cocok |

Selain itu: `paymentlog` Net Amount (1.256.019.700) = total penjualan (1.253.707.200) + total tip (2.312.500), jadi tip memang ikut di log pembayaran.

## 6. Hal yang perlu keputusan Anda sebelum skema dan skrip dibuat

1. **Selisih antar versi file.** Laporan ringkasan diunduh pada waktu berbeda, jadi totalnya sedikit beda (mis. `salesbyitem` 8.664 vs 8.669 item; selisih Rp830.000). Usulan: `salesitembydate` jadi sumber utama penjualan (totalnya cocok dengan `saleslog`), file lain hanya untuk validasi, dan selisih dilaporkan, tidak dipaksa cocok. Setuju?
2. **Pelanggan di penjualan.** Kolom `Customer ID` kosong semua, penghubung hanya telepon (315 baris item tanpa telepon). Usulan: cocokkan lewat telepon ke `clientlist`; yang tanpa telepon dicatat sebagai "Umum" dan dilaporkan jumlahnya. Atau cocokkan juga lewat nama (risiko salah orang). Pilih yang mana?
3. **Staf.** 34 nama, tanpa ID, dan ada akun generik "Kimaya Spa" yang menjual 889 item. Usulan: cocokkan nama ke `therapists`; nama tak dikenal dibuat sebagai terapis nonaktif; "Kimaya Spa" dibuat sebagai staf nonaktif juga. Setuju?
4. **Log pergerakan stok (37.174 baris).** Stok sudah dimigrasi 30 Nov. Usulan: hanya disimpan di staging dan dipakai rekonsiliasi, TIDAK dimasukkan ke `stock_movements` supaya saldo stok POS tidak berubah. Setuju?
5. **Voucher.** `vouchersales`, `voucherredemption`, `voucheroutstandingbalance` memuat kode voucher. Perlu dipastikan apakah kode-kode ini sudah ada di POS dari migrasi 30 Nov. Kalau sudah, impor hanya mengisi riwayat penjualan/penukaran dan tidak membuat kode ganda. Kalau Anda tahu jawabannya, beri tahu saya; kalau tidak, saya cek di DB.
6. **Pemetaan cabang.** Zenwel menulis "Kimaya SPA Surabaya"; nama cabang di POS perlu dipetakan lewat tabel kecil (nama Zenwel -> kode cabang POS) supaya cabang baru bisa ditambah tanpa mengubah kode.
7. **Tidak diimpor** (sesuai keputusan sebelumnya): kehadiran staf, buka/tutup kas laci, kas masuk/keluar. Laporan promo voucher dan kelas kosong atau tidak dipakai.

Setelah poin 1-6 disetujui, langkah berikutnya: skema staging + tabel bersih (migrasi) dan ERD, lalu skrip impor.

## 7. Detail per file

### appointmentcancellation (2026-01-01 2026-12-31).csv

- Encoding: UTF-8; delimiter: `,`; akhir baris: LF; md5: `8064e167`
- Jenis laporan (dari header): **Pembatalan agenda (berblok)**; peran: **MENTAH**; kunci alami usulan: Ref # (+ cabang)
- Baris data: **2471** (header di baris 4, 2 baris blok sebelum header); kolom: 8
- Isi blok sebelum header (struktur berblok, perlu parser khusus): 2381/Rebooking; 90/Canceled because payment time is expired
- Header: `Ref #`, `Client`, `Service`, `Scheduled date`, `Cancelled date`, `Cancelled by`, `Reason`, `Price`
- Tipe per kolom (jumlah sel): `Ref #`: teks 2471 | `Client`: teks 2471 | `Service`: teks 2471 | `Scheduled date`: tanggal Indonesia 2421, teks 50 | `Cancelled date`: tanggal Indonesia 2421, teks 50 | `Cancelled by`: teks 2383; kosong 88 | `Reason`: teks 2471 | `Price`: desimal(format ID) 2471
- Sampel 5 baris (disamarkan):

```
QEMGA378 | J*** J*** A*** G*** | Traditional Massage 60&quot; | 01 Jan 2026 | 01 Jan 2026 | Intan | Rebooking | 180.000,00
7XG8DQUR | K*** | Face Acupressure 45&quot; | 02 Jan 2026 | 29 Des 2025 | Intan | Rebooking | 130.000,00
I1RLZMBE | R*** S*** | Signature Body Wrap 120&quot; | 01 Jan 2026 | 01 Jan 2026 | Intan | Rebooking | 350.000,00
6GZLVD7Y | R*** S*** | Signature Body Wrap 120&quot; | 01 Jan 2026 | 01 Jan 2026 | Intan | Rebooking | 350.000,00
H09NJ8RC | A*** N*** | Traditional Massage 60&quot; | 01 Jan 2026 | 01 Jan 2026 | Intan | Rebooking | 180.000,00
```

### appointmentdetail (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `8333bb8c`
- Jenis laporan (dari header): **Detail Agenda**; peran: **MENTAH**; kunci alami usulan: ref (+ cabang)
- Baris data: **9056** (header di baris 1); kolom: 15
- Header: `ref`, `client`, `staff`, `service`, `scheduled_date`, `start_time`, `end_time`, `price`, `invoice_number`, `status`, `invoice_date`, `last_payment_date`, `amount_sales`, `amount_payment`, `created`
- Tipe per kolom (jumlah sel): `ref`: teks 9056 | `client`: teks 9056 | `staff`: teks 9056 | `service`: teks 9056 | `scheduled_date`: tanggal ISO 9056 | `start_time`: jam 9056 | `end_time`: jam 9056 | `price`: desimal(titik) 9056 | `invoice_number`: int 7540, teks 306; kosong 1210 | `status`: teks 9056 | `invoice_date`: tanggal ISO 7846; kosong 1210 | `last_payment_date`: tanggal ISO 7805; kosong 1251 | `amount_sales`: desimal(titik) 7846; kosong 1210 | `amount_payment`: desimal(titik) 7846; kosong 1210 | `created`: timestamp ISO 9056
- Sampel 5 baris (disamarkan):

```
YOJPUN3T | S*** | R*** | Traditional Massage 90&quot; - Oil jasmine | 2026-12-09 | 16:00 | 18:00 | 250000.00 |  | NEW |  |  |  |  | 2026-09-12 02:52:16
2KNO6QD3 | S*** | S*** | Traditional Massage 90&quot; - Oil Relaxing | 2026-12-09 | 16:00 | 18:00 | 250000.00 |  | NEW |  |  |  |  | 2026-09-12 02:52:16
03VJWBR6 | S*** | S*** | Traditional Massage 90&quot; - Oil jasmine | 2026-12-09 | 16:00 | 18:00 | 250000.00 |  | NEW |  |  |  |  | 2026-09-12 02:52:16
NBPQASJZ | S*** | K*** | Traditional Massage 90&quot; - Oil Ylang ylang | 2026-12-09 | 16:00 | 18:00 | 250000.00 |  | NEW |  |  |  |  | 2026-09-12 02:52:16
3JAYZ1VP | W*** F*** | T*** | Signature Body Wrap 120&quot; - Jasmine | 2026-12-09 | 15:00 | 17:30 | 350000.00 |  | NEW |  |  |  |  | 2026-08-12 18:57:20
```

### appointments_summary (2026-01-01 2026-12-31).csv

- Encoding: UTF-8; delimiter: `,`; akhir baris: LF; md5: `fca9c46a`
- Jenis laporan (dari header): **appointments_summary**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **84** (header di baris 2, 1 baris blok sebelum header); kolom: 3
- Isi blok sebelum header (struktur berblok, perlu parser khusus): Appointment by staff
- Header: `Staff name`, `Appointments`, `Total value`
- Ada baris "Total" di dalam data (2), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Staff name`: teks 82 | `Appointments`: int 80, teks 1; kosong 1 | `Total value`: desimal(titik) 80, teks 1; kosong 1
- Sampel 5 baris (disamarkan):

```
T*** | 5424 | +95***000
N*** | 785 | 142446000.00
K*** S*** | 701 | 116728000.00
I*** | 688 | 131158000.00
I*** | 675 | 114221000.00
```

### cashmovementregister (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `231ca7cb`
- Jenis laporan (dari header): **Buka/tutup kas laci**; peran: **MENTAH**; kunci alami usulan: Opening + Staff (TIDAK diimpor: sudah di Settlement POS)
- Baris data: **343** (header di baris 1); kolom: 6
- Header: `Opening`, `Closing`, `Staff`, `Expected`, `Counted`, `Differences`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Opening`: timestamp ISO 342 | `Closing`: timestamp ISO 342 | `Staff`: teks 342 | `Expected`: desimal(titik) 342 | `Counted`: desimal(titik) 342 | `Differences`: desimal(titik) 341, int 1
- Sampel 5 baris (disamarkan):

```
Total |  |  | +13***700 | +12***100 | +42***600
2026-01-01 12:27:06 | 2026-01-01 21:45:27 | I*** | 5547000.00 | 4756000.00 | 791000.00
2026-01-02 09:47:45 | 2026-01-02 21:08:32 | I*** | 2980000.00 | 2800000.00 | 0.00
2026-01-03 09:55:37 | 2026-01-04 09:22:00 | I*** | 4967000.00 | 3119000.00 | 450000.00
2026-01-04 09:22:06 | 2026-01-04 21:02:39 | I*** | 4068000.00 | 3888000.00 | 0.00
```

### clientlist (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `9b0d7feb`
- Jenis laporan (dari header): **Daftar pelanggan**; peran: **MENTAH**; kunci alami usulan: Client ID (global lintas cabang)
- Baris data: **6942** (header di baris 1); kolom: 22
- Header: `Client ID`, `Name`, `Blocked`, `Block Reason`, `Appointments`, `No Shows`, `Total Sales`, `Outstanding`, `Gender`, `Mobile Number`, `Telephone`, `Email`, `Accepts Marketing`, `Address`, `Last Location`, `Date of Birth`, `Last Appointment`, `Note`, `Loyalty Point`, `Total Invoice`, `Last Bought Item`, `Last Checkout Date`
- Kolom kosong penuh: `Block Reason`, `Telephone`
- Tipe per kolom (jumlah sel): `Client ID`: int 6942 | `Name`: teks 6940, int 2 | `Blocked`: teks 6942 | `Appointments`: int 6942 | `No Shows`: int 6942 | `Total Sales`: int 6942 | `Outstanding`: int 6942 | `Gender`: teks 6942 | `Mobile Number`: telepon 5867; kosong 1075 | `Email`: teks 34; kosong 6908 | `Accepts Marketing`: teks 6942 | `Address`: teks 493; kosong 6449 | `Last Location`: teks 5862; kosong 1080 | `Date of Birth`: tanggal Indonesia 952, teks 82; kosong 5908 | `Last Appointment`: tanggal Indonesia 5691, teks 197; kosong 1054 | `Note`: teks 57, int 1; kosong 6884 | `Loyalty Point`: int 6942 | `Total Invoice`: int 6942 | `Last Bought Item`: teks 5863; kosong 1079 | `Last Checkout Date`: tanggal Indonesia 5658, teks 205; kosong 1079
- Sampel 5 baris (disamarkan):

```
+16***927 | t*** | No |  | 2 | 0 | 0 | 0 | F | +62***708 |  |  | Yes |  |  |  | 09 Des 2026 14:55 |  | 0 | 0 |  | 
+16***919 | V*** C*** | No |  | 2 | 0 | 0 | 0 | F | +62***605 |  |  | No |  |  |  | 09 Des 2026 14:40 |  | 0 | 0 |  | 
+16***911 | B*** | No |  | 2 | 0 | 290000 | 0 | F |  |  |  | No |  | Kimaya SPA Surabaya |  | 09 Des 2026 11:15 |  | 0 | 1 | SCRUB | 09 Des 2026 13:44
+16***815 | D*** R*** | No |  | 2 | 0 | 0 | 0 | F | +62***018 |  |  | No |  |  |  | 10 Des 2026 11:00 |  | 0 | 0 |  | 
+16***352 | a*** | No |  | 2 | 0 | 0 | 0 | F | +62***302 |  |  | Yes |  |  |  | 09 Des 2026 14:55 |  | 0 | 0 |  | 
```

### clientretention (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `6278887f`
- Jenis laporan (dari header): **Retensi pelanggan**; peran: **MENTAH**; kunci alami usulan: Mobile Number
- Baris data: **7373** (header di baris 1); kolom: 10
- Header: `Name`, `Mobile Number`, `Email`, `Last Appointment`, `Last Location`, `Days Absent`, `Staff`, `Last Visit Sales`, `Total Sales`, `Total Appointments`
- Tipe per kolom (jumlah sel): `Name`: teks 7373 | `Mobile Number`: telepon 6613; kosong 760 | `Email`: teks 985; kosong 6388 | `Last Appointment`: tanggal ISO 7373 | `Last Location`: teks 7373 | `Days Absent`: int 7373 | `Staff`: teks 7373 | `Last Visit Sales`: desimal(titik) 7373 | `Total Sales`: desimal(titik) 7373 | `Total Appointments`: int 7373
- Sampel 5 baris (disamarkan):

```
S*** | +62***997 | s***@*** | 2026-11-28 | Kimaya SPA Banda Aceh | 11 | J*** | 205000.00 | 3748000.00 | 6
R*** r*** m*** h*** | +62***692 | h***@*** | 2026-01-01 | Kimaya SPA Banda Aceh | 342 | N*** | 175000.00 | 1145000.00 | 2
a*** | +62***660 |  | 2026-05-17 | Kimaya SPA Banda Aceh | 206 | N*** | 218500.00 | 1865000.00 | 5
R*** N*** | +62***850 | r***@*** | 2026-01-02 | Kimaya SPA Banda Aceh | 341 | J*** | 205000.00 | 615000.00 | 2
T*** H*** | +62***730 | t***@*** | 2026-01-03 | Kimaya SPA Banda Aceh | 340 | J*** | 559000.00 | 559000.00 | 1
```

### discountsummary (2026-01-01 2026-12-31).csv

- Encoding: UTF-8; delimiter: `,`; akhir baris: LF; md5: `05e81342`
- Jenis laporan (dari header): **discountsummary**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **381** (header di baris 2, 1 baris blok sebelum header); kolom: 6
- Isi blok sebelum header (struktur berblok, perlu parser khusus): Discount
- Header: `Discount`, `Discounts Item`, `Items Value`, `Discount Amount`, `Discount Refunds`, `Discount Net`
- Ada baris "Total" di dalam data (6), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Discount`: teks 375 | `Discounts Item`: int 365, teks 5; kosong 5 | `Items Value`: desimal(titik) 365, teks 5; kosong 5 | `Discount Amount`: desimal(titik) 365, teks 5; kosong 5 | `Discount Refunds`: desimal(titik) 365, teks 5; kosong 5 | `Discount Net`: desimal(titik) 365, teks 5; kosong 5
- Sampel 5 baris (disamarkan):

```
Total | 1648 | +28***200 | +10***200 | -870400 | +10***800
Happy Hour (Surabaya) | 966 | 211371300.00 | 23763600.00 | -277900.00 | 23485700.00
Visit KOL | 349 | 0.00 | 62215000.00 | -350000.00 | 61865000.00
Member Privilege | 108 | 25080300.00 | 2786700.00 | 0.00 | 2786700.00
Member Privilege 15% | 124 | 31081100.00 | 5537400.00 | -52500.00 | 5484900.00
```

### financesummary (2026-01-01 2026-12-31).csv

- Encoding: UTF-8; delimiter: `,`; akhir baris: LF; md5: `95969e5a`
- Jenis laporan (dari header): **financesummary**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **28** (header di baris 1); kolom: 5
- Header: `Payment method`, `Amount`, ``, ``, ``
- Tipe per kolom (jumlah sel): `Payment method`: teks 28 | `Amount`: int 24, teks 4 | ``: int 12, teks 2; kosong 14 | ``: int 12, teks 2; kosong 14 | ``: int 12, teks 1; kosong 15
- Sampel 5 baris (disamarkan):

```
Gross sales | +15***000 |  |  | 
Discounts | -102614200 |  |  | 
Refunds | -21170600 |  |  | 
Net sales | +13***200 |  |  | 
Taxes | 0 |  |  | 
```

### itemsales (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `b725644f`
- Jenis laporan (dari header): **Penjualan item (ringkas)**; peran: **MENTAH**; kunci alami usulan: Invoice No + Item + urutan baris
- Baris data: **8901** (header di baris 1); kolom: 13
- Header: `No Receipt`, `Invoice No`, `Date`, `Sales by`, `Serve by`, `Source`, `Sales Type`, `Customer`, `Item`, `Location`, `Received by`, `Sales Status`, `Qty`
- Tipe per kolom (jumlah sel): `No Receipt`: teks 8901 | `Invoice No`: int 8629, teks 272 | `Date`: tanggal ISO 8901 | `Sales by`: teks 8879; kosong 22 | `Serve by`: teks 8901 | `Source`: teks 8901 | `Sales Type`: teks 8901 | `Customer`: teks 8882; kosong 19 | `Item`: teks 8901 | `Location`: teks 8901 | `Received by`: teks 8880; kosong 21 | `Sales Status`: teks 8901 | `Qty`: desimal(titik) 8901
- Sampel 5 baris (disamarkan):

```
7NAZKOFLM260 | 4163 | 2026-01-01 | I*** | N*** | POINT OF SALE | Service | C*** D*** C*** | SCRUB - Rice Milk | Kimaya SPA Surabaya | I*** | PAID | 1.00
7NAZKOFLM260 | 4163 | 2026-01-01 | I*** | N*** | POINT OF SALE | Service | C*** D*** C*** | Signature Body Scrub 100&quot; - Oil Relaxing | Kimaya SPA Surabaya | I*** | PAID | 1.00
G1KNT74X9LRE | 4164 | 2026-01-01 | I*** | L*** | POINT OF SALE | Service | M*** S*** | Mask - White Tea | Kimaya SPA Surabaya | I*** | PAID | 1.00
G1KNT74X9LRE | 4164 | 2026-01-01 | I*** | L*** | POINT OF SALE | Service | M*** S*** | SCRUB - White Tea | Kimaya SPA Surabaya | I*** | PAID | 1.00
G1KNT74X9LRE | 4164 | 2026-01-01 | I*** | L*** | POINT OF SALE | Service | M*** S*** | Signature Body Wrap 120&quot; - Jasmine | Kimaya SPA Surabaya | I*** | PAID | 1.00
```

### outstandinginvoice (2026-01-01 2026-12-31).csv

- Encoding: UTF-8; delimiter: `,`; akhir baris: LF; md5: `3e11572f`
- Jenis laporan (dari header): **Faktur belum lunas**; peran: **MENTAH**; kunci alami usulan: Invoice #
- Baris data: **27** (header di baris 1); kolom: 9
- Header: `Invoice #`, `Location`, `Status`, `Invoice Date`, `Due Date`, `Overdue`, `Customer`, `Gross Total`, `Amount Due`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Invoice #`: teks 25, int 1 | `Location`: teks 26 | `Status`: teks 26 | `Invoice Date`: tanggal ISO 26 | `Due Date`: tanggal ISO 26 | `Overdue`: teks 26 | `Customer`: teks 26 | `Gross Total`: desimal(titik) 26 | `Amount Due`: desimal(titik) 26
- Sampel 5 baris (disamarkan):

```
Total |  |  |  |  |  |  | 7749000 | 7749000
5YIJA71U | Kimaya SPA Surabaya | UNPAID | 2026-03-25 | 2026-03-26 | 8 Bulan, 11 Hari | A*** B*** | 1080000.00 | 1080000.00
89M2I1K6 | Kimaya SPA Surabaya | UNPAID | 2026-03-26 | 2026-03-29 | 8 Bulan, 10 Hari | M*** M*** | 250000.00 | 250000.00
LABGC0O5 | Kimaya SPA Surabaya | UNPAID | 2026-04-06 | 2026-04-10 | 8 Bulan | V*** D*** A*** L*** | 350000.00 | 350000.00
0WQKJ94E | Kimaya SPA Surabaya | UNPAID | 2026-04-15 | 2026-04-17 | 7 Bulan, 21 Hari | R*** V*** N*** | 559000.00 | 559000.00
```

### paymentlog (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `bcde16f1`
- Jenis laporan (dari header): **Log pembayaran**; peran: **MENTAH**; kunci alami usulan: Invoice No + Transaction + Payment Method + Amount + urutan baris
- Baris data: **4834** (header di baris 1); kolom: 16
- Header: `Invoice No.`, `Transaction`, `Amount`, `Change Amount`, `Markup Price`, `Net Amount`, `Sales Discount`, `Sales by voucher redemption`, `Tips`, `Received by staff`, `Payment Method`, `Reference Number`, `Pay Date`, `Invoice Date`, `Location`, `Customer`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Kolom kosong penuh: `Reference Number`
- Tipe per kolom (jumlah sel): `Invoice No.`: int 4647, teks 186 | `Transaction`: teks 4833 | `Amount`: desimal(titik) 4833 | `Change Amount`: desimal(titik) 4833 | `Markup Price`: desimal(titik) 20; kosong 4813 | `Net Amount`: desimal(titik) 4833 | `Sales Discount`: desimal(format ID) 4833 | `Sales by voucher redemption`: int 4220, desimal(titik) 613 | `Tips`: desimal(titik) 4833 | `Received by staff`: teks 4813; kosong 20 | `Payment Method`: teks 4833 | `Pay Date`: tanggal ISO 4833 | `Invoice Date`: tanggal ISO 4833 | `Location`: teks 4833 | `Customer`: teks 4833
- Sampel 5 baris (disamarkan):

```
Total |  | +13***700 | 97000 | 0 | +12***700 | 0 | -*** | 2312500 |  |  |  |  |  |  | 
4163 | Sales | 261000.00000000 | 0.00 |  | 261000.00 | 0,00 | 0*** | 0.00000000 | I*** | QRIS BCA |  | 2026-01-01 | 2026-01-01 | Kimaya SPA Surabaya | C*** D*** C***
4164 | Sales | 315000.00000000 | 0.00 |  | 315000.00 | 0,00 | 0*** | 0.00000000 | I*** | QRIS BCA |  | 2026-01-01 | 2026-01-01 | Kimaya SPA Surabaya | M*** S***
4165 | Sales | 414000.00000000 | 0.00 |  | 414000.00 | 0,00 | 0*** | 0.00000000 | I*** | QRIS BCA |  | 2026-01-01 | 2026-01-01 | Kimaya SPA Surabaya | E*** M*** E***
4166 | Sales | 0.00000000 | 0.00 |  | 0.00 | 0,00 | 0*** | 0.00000000 | I*** | CASH |  | 2026-01-01 | 2026-01-01 | Kimaya SPA Surabaya | E*** D*** C*** P***
```

### paymentsummary (2026-01-01 2026-12-31).csv

- Encoding: UTF-8; delimiter: `,`; akhir baris: LF; md5: `a821235b`
- Jenis laporan (dari header): **paymentsummary**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **12** (header di baris 1); kolom: 7
- Header: `Payment`, `Transactions`, `Gross Payments`, `Refunds`, `Sales by voucher redemption`, `Change Payments`, `Net Payments`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Payment`: teks 11 | `Transactions`: int 11 | `Gross Payments`: desimal(titik) 11 | `Refunds`: desimal(titik) 11 | `Sales by voucher redemption`: desimal(titik) 11 | `Change Payments`: desimal(titik) 11 | `Net Payments`: desimal(titik) 11
- Sampel 5 baris (disamarkan):

```
Total | 4772 | +14***300 | -21170600 | -*** | -97000 | +12***700
CASH | 698 | 47362100.00 | -4596500.00 | 0*** | -52000.00 | 42713600.00
VOUCHER (Redemption) | 554 | 130957000.00 | 0.00 | -*** | 0.00 | 0.00
Loyalty Point | 9 | 215000.00 | 0.00 | 0*** | 0.00 | 215000.00
QRIS BCA | 1364 | 459209400.00 | -2253000.00 | 0*** | -10000.00 | 456946400.00
```

### pointredemable (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `a5f96fd9`
- Jenis laporan (dari header): **Point yang bisa digunakan**; peran: **MENTAH**; kunci alami usulan: Date + Invoice No. + Customer + Status
- Baris data: **468** (header di baris 1); kolom: 6
- Header: `Date`, `Invoice No.`, `Customer`, `Point Expiry`, `Status`, `Point`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Date`: tanggal ISO 467 | `Invoice No.`: int 464, teks 3 | `Customer`: teks 467 | `Point Expiry`: teks 467 | `Status`: teks 467 | `Point`: desimal(titik) 467
- Sampel 5 baris (disamarkan):

```
Total |  |  |  |  | 166060
2026-01-02 | 4187 | D*** A*** D*** D*** U*** | No Expiry | Earned | 540.00
2026-01-02 | 4189 | C*** W*** | No Expiry | Earned | 180.00
2026-01-03 | 4195 | D*** F*** | No Expiry | Earned | 540.00
2026-01-03 | 4197 | L*** V*** | No Expiry | Earned | 420.00
```

### pointredemption (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `92e369b5`
- Jenis laporan (dari header): **Penggunaan point**; peran: **MENTAH**; kunci alami usulan: Invoice No. + redeemed time
- Baris data: **10** (header di baris 1); kolom: 6
- Header: `Date`, `Invoice No.`, `Customer`, `redeemed time`, `redeemed point pts`, `redeemed amount`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Date`: tanggal ISO 9 | `Invoice No.`: int 9 | `Customer`: teks 9 | `redeemed time`: timestamp ISO 9 | `redeemed point pts`: desimal(titik) 9 | `redeemed amount`: desimal(titik) 9
- Sampel 5 baris (disamarkan):

```
Total |  |  |  | -10000 | 215000
2026-02-12 | 4677 | D*** F*** N*** | 2026-02-12 19:50:43 | 0.00 | 15000.00
2026-04-01 | 5125 | A*** G*** | 2026-04-01 10:03:47 | -1000.00 | 20000.00
2026-04-15 | 5300 | A*** H*** A*** M*** | 2026-04-15 18:25:34 | -2500.00 | 50000.00
2026-08-14 | 6794 | A*** G*** | 2026-08-14 10:25:28 | -750.00 | 15000.00
```

### productconsumption (2026-01-01 2026-12-31).csv

- Encoding: UTF-8; delimiter: `,`; akhir baris: LF; md5: `83a2ff46`
- Jenis laporan (dari header): **productconsumption**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **79** (header di baris 1); kolom: 6
- Header: `New stock`, `0`, ``, ``, ``, ``
- Ada baris "Total" di dalam data (13), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `New stock`: teks 66 | `0`: teks 13, int 12; kosong 41 | ``: teks 13; kosong 53 | ``: desimal(titik) 28, teks 13; kosong 25 | ``: desimal(titik) 28, teks 13; kosong 25 | ``: int 28, teks 13; kosong 25
- Sampel 5 baris (disamarkan):

```
Adjustment | 0 |  |  |  | 
Transfer | 0 |  |  |  | 
Return | 0 |  |  |  | 
Other | 0 |  |  |  | 
Internal | 0 |  |  |  | 
```

### productsalesperformance (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `144b869e`
- Jenis laporan (dari header): **productsalesperformance**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **3** (header di baris 1); kolom: 6
- Header: `Product Name`, `Stock on Hand`, `Qty Sold`, `Cost of Goods Sold`, `Net Sales`, `Av. Net Price`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Product Name`: teks 2 | `Stock on Hand`: int 2 | `Qty Sold`: int 2 | `Cost of Goods Sold`: int 2 | `Net Sales`: int 2 | `Av. Net Price`: teks 2
- Sampel 5 baris (disamarkan):

```
T*** | 98 | 56 | 0 | 7728000 | 276000
N*** G*** (*** L*** -*** M*** B*** | 2 | 50 | 6900000 | 138000 | Nature Glow (PROMO LAUNCHING) - Magnolia Blossom
N*** G*** (*** L*** -*** A*** A*** | 96 | 6 | 828000 | 138000 | Nature Glow (PROMO LAUNCHING) - Aomori Apple
```

### reportPromoVoucherCodes (2026-01-01 2026-12-31).csv

- Encoding: UTF-8; delimiter: `,`; akhir baris: LF; md5: `6368a8a6`
- Jenis laporan (dari header): **reportPromoVoucherCodes**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **5** (header di baris 1); kolom: 8
- Header: `Name`, `Discount Value`, `Start Date`, `Expiry Date`, `Status`, `Total Voucher`, `Available`, `Redeemed`
- Kolom kosong penuh: `Expiry Date`
- Tipe per kolom (jumlah sel): `Name`: teks 5 | `Discount Value`: desimal(format ID) 4, teks 1 | `Start Date`: tanggal Indonesia 5 | `Status`: teks 5 | `Total Voucher`: teks 5 | `Available`: teks 5 | `Redeemed`: int 5
- Sampel 5 baris (disamarkan):

```
V*** T*** M*** 9*** | 30.00% | 08 Jun 2026 |  | Sedang Berlangsung | Unlimited | Unlimited | 0
N*** (*** M*** | 44.000,00 | 05 Mar 2026 |  | Sedang Berlangsung | Unlimited | Unlimited | 0
N*** (*** H*** S*** | 75.800,00 | 05 Mar 2026 |  | Sedang Berlangsung | Unlimited | Unlimited | 0
N*** (*** H*** M*** | 94.000,00 | 05 Mar 2026 |  | Sedang Berlangsung | Unlimited | Unlimited | 0
N*** (*** C*** | 113.800,00 | 05 Mar 2026 |  | Sedang Berlangsung | Unlimited | Unlimited | 0
```

### salesandcashinout (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `31bc39a4`
- Jenis laporan (dari header): **Penjualan dan kas masuk/keluar**; peran: **RINGKASAN**; kunci alami usulan: -
- Baris data: **448** (header di baris 1); kolom: 4
- Header: `title`, `type_name`, `date`, `amount`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `title`: teks 447 | `type_name`: teks 447 | `date`: tanggal ISO 447 | `amount`: desimal(titik) 447
- Sampel 5 baris (disamarkan):

```
Total |  |  | +14***700
SALES | SALES - POINT OF SALE | 2026-12-09 | 580000.00
SALES | SALES - POINT OF SALE | 2026-12-08 | 2441500.00
SALES | SALES - POINT OF SALE | 2026-12-07 | 3899000.00
SALES | SALES - ONLINE | 2026-12-07 | 380000.00
```

### salesbychannel (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `a93f154c`
- Jenis laporan (dari header): **salesbychannel**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **3** (header di baris 1); kolom: 10
- Header: `Item`, `Items Sold`, `Gross Sales`, `Discounts`, `Refunds`, `Net Sales`, `Tax`, `Sales by voucher redemption`, `Discounts In Sales`, `Total Sales`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Item`: teks 2 | `Items Sold`: desimal(titik) 2 | `Gross Sales`: desimal(titik) 2 | `Discounts`: desimal(titik) 2 | `Refunds`: desimal(titik) 2 | `Net Sales`: desimal(titik) 2 | `Tax`: desimal(titik) 2 | `Sales by voucher redemption`: desimal(titik) 2 | `Discounts In Sales`: int 2 | `Total Sales`: int 2
- Sampel 5 baris (disamarkan):

```
Total | 8669 | +15***000 | -102864200 | -21170600 | +13***200 | 0 | -*** | 0.00 | +12***200
ONLINE | 272.00 | 64133000.00 | -281500.00 | 0.00 | 63851500.00 | 0.00 | -*** | 0 | +63***500
POINT OF SALE | 8397.00 | 1444566000.00 | -102582700.00 | -21170600.00 | 1320812700.00 | 0.00 | -*** | 0 | +11***700
```

### salesbycustomer (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `40425268`
- Jenis laporan (dari header): **salesbycustomer**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **3159** (header di baris 1); kolom: 11
- Header: `Name`, `Mobile Number`, `Items Sold`, `Gross Sales`, `Discounts`, `Refunds`, `Net Sales`, `Tax`, `Sales by voucher redemption`, `Discounts In Sales`, `Total Sales`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Name`: teks 3158 | `Mobile Number`: telepon 3015; kosong 143 | `Items Sold`: desimal(titik) 3158 | `Gross Sales`: desimal(titik) 3158 | `Discounts`: desimal(titik) 3158 | `Refunds`: desimal(titik) 3158 | `Net Sales`: desimal(titik) 3158 | `Tax`: desimal(titik) 3158 | `Sales by voucher redemption`: desimal(titik) 3158 | `Discounts In Sales`: desimal(titik) 3158 | `Total Sales`: desimal(titik) 3158
- Sampel 5 baris (disamarkan):

```
T*** |  | 8669 | +15***000 | -101993800 | -21170600 | +13***200 | 0 | -*** | 0 | +12***200
C*** D*** C*** | +62***520 | 2.00 | 290000.00 | -29000.00 | 0.00 | 261000.00 | 0.00 | 0*** | 0.00 | 261000.00
M*** S*** | +62***612 | 3.00 | 350000.00 | -35000.00 | 0.00 | 315000.00 | 0.00 | 0*** | 0.00 | 315000.00
E*** M*** E*** | +62***816 | 2.00 | 460000.00 | -46000.00 | 0.00 | 414000.00 | 0.00 | 0*** | 0.00 | 414000.00
E*** D*** C*** P*** | +62***496 | 2.00 | 350000.00 | -350000.00 | 0.00 | 0.00 | 0.00 | 0*** | 0.00 | 0.00
```

### salesbyday (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `bae82cd1`
- Jenis laporan (dari header): **salesbyday**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **366** (header di baris 1); kolom: 10
- Header: `Item`, `Items Sold`, `Gross Sales`, `Discounts`, `Refunds`, `Net Sales`, `Tax`, `Sales by voucher redemption`, `Discount in Sales`, `Total Sales`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Item`: tanggal ISO 365 | `Items Sold`: int 365 | `Gross Sales`: desimal(titik) 365 | `Discounts`: desimal(titik) 309, int 56 | `Refunds`: int 294, desimal(titik) 71 | `Net Sales`: desimal(titik) 365 | `Tax`: desimal(titik) 365 | `Sales by voucher redemption`: desimal(titik) 245, int 120 | `Discount in Sales`: desimal(format ID) 365 | `Total Sales`: int 338, desimal(titik) 27
- Sampel 5 baris (disamarkan):

```
Total | 8669 | +15***000 | -102864200 | -21170600 | +12***200 | 0 | -*** | 0,00 | +12***200
2026-01-01 | 34 | 6229000.00 | -682000.00 | 0 | 5547000.00 | 0.00 | 0*** | 0,00 | 5547000
2026-01-02 | 19 | 2980000.00 | 0 | 0 | 2800000.00 | 0.00 | -*** | 0,00 | 2800000
2026-01-03 | 26 | 4967000.00 | 0 | 0 | 3569000.00 | 0.00 | -*** | 0,00 | 3569000
2026-01-04 | 28 | 4068000.00 | 0 | 0 | 3888000.00 | 0.00 | -*** | 0,00 | 3888000
```

### salesbyhour (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `c54dcee1`
- Jenis laporan (dari header): **salesbyhour**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **8761** (header di baris 1); kolom: 10
- Header: `Item`, `Items Sold`, `Gross Sales`, `Discounts`, `Refunds`, `Net Sales`, `Tax`, `Sales by voucher redemption`, `Discounts In Sales`, `Total Sales`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Kolom kosong penuh: `Total Sales`
- Tipe per kolom (jumlah sel): `Item`: timestamp ISO 8760 | `Items Sold`: int 8760 | `Gross Sales`: desimal(titik) 8757, int 3 | `Discounts`: desimal(titik) 7144, int 1616 | `Refunds`: desimal(titik) 6410, int 2350 | `Net Sales`: desimal(titik) 8753, int 7 | `Tax`: desimal(titik) 8760 | `Sales by voucher redemption`: desimal(titik) 6776, int 1984 | `Discounts In Sales`: desimal(titik) 8505, int 255
- Sampel 5 baris (disamarkan):

```
Total | 8670 | +15***000 | -102864200 | -21170600 | +13***200 | 0 | -*** | 0.00 | +12***200
2026-01-01 00:00 | 0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0*** | 0.00 | 
2026-01-01 01:00 | 0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0*** | 0.00 | 
2026-01-01 02:00 | 0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0*** | 0.00 | 
2026-01-01 03:00 | 0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0*** | 0.00 | 
```

### salesbyitem (2026-01-01 2026-12-31) (1).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `64997000`
- Jenis laporan (dari header): **salesbyitem**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **138** (header di baris 1); kolom: 12
- Header: `Item`, `Items Sold`, `Gross Sales`, `Discounts`, `Refunds`, `Net Sales`, `Tax`, `Discount in Sales`, `Sales by voucher redemption`, `Rounding Amount`, `Total Sales`, `Payment Ref`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Item`: teks 137 | `Items Sold`: desimal(titik) 137 | `Gross Sales`: desimal(titik) 137 | `Discounts`: desimal(titik) 137 | `Refunds`: desimal(titik) 137 | `Net Sales`: desimal(titik) 137 | `Tax`: desimal(titik) 137 | `Discount in Sales`: desimal(format ID) 109, int 28 | `Sales by voucher redemption`: desimal(titik) 137 | `Rounding Amount`: int 109; kosong 28 | `Total Sales`: int 109; kosong 28 | `Payment Ref`: teks 137
- Sampel 5 baris (disamarkan):

```
Total | 8669 | +15***000 | -102864200 | -21170600 | +13***200 | 0 | 0 | -*** | 0 | +12***200 | 
(Lymphatic Bundle) Lymphatic + Body Mask (Signature Body Mas | 1.00 | 238000.00 | 0.00 | 0.00 | 238000.00 | 0.00 | 0,00 | 0*** | 0 | 238000 | (Lymphatic Bundle) Lymphatic + Body Mask (Signature Body Mas
(Lymphatic Bundle) Lymphatic + Body Mask (Signature Lympathi | 1.00 | 364650.00 | 0.00 | 0.00 | 364650.00 | 0.00 | 0,00 | 0*** | 0 | 364650 | (Lymphatic Bundle) Lymphatic + Body Mask (Signature Lympathi
(Lymphatic Bundle) Lymphatic + Body Scrub (Signature Body Sc | 3.00 | 535500.00 | 0.00 | 0.00 | 535500.00 | 0.00 | 0,00 | 0*** | 0 | 535500 | (Lymphatic Bundle) Lymphatic + Body Scrub (Signature Body Sc
(Lymphatic Bundle) Lymphatic + Body Scrub (Signature Lympath | 3.00 | 1093950.00 | 0.00 | 0.00 | 1093950.00 | 0.00 | 0,00 | 0*** | 0 | 1093950 | (Lymphatic Bundle) Lymphatic + Body Scrub (Signature Lympath
```

### salesbyitem (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `f7295142`
- Jenis laporan (dari header): **salesbyitem**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **138** (header di baris 1); kolom: 12
- Header: `Item`, `Items Sold`, `Gross Sales`, `Discounts`, `Refunds`, `Net Sales`, `Tax`, `Discount in Sales`, `Sales by voucher redemption`, `Rounding Amount`, `Total Sales`, `Payment Ref`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Item`: teks 137 | `Items Sold`: desimal(titik) 137 | `Gross Sales`: desimal(titik) 137 | `Discounts`: desimal(titik) 137 | `Refunds`: desimal(titik) 137 | `Net Sales`: desimal(titik) 137 | `Tax`: desimal(titik) 137 | `Discount in Sales`: desimal(format ID) 109, int 28 | `Sales by voucher redemption`: desimal(titik) 137 | `Rounding Amount`: int 109; kosong 28 | `Total Sales`: int 109; kosong 28 | `Payment Ref`: teks 137
- Sampel 5 baris (disamarkan):

```
Total | 8664 | +15***000 | -102614200 | -21170600 | +13***200 | 0 | 0 | -*** | 0 | +12***200 | 
(Lymphatic Bundle) Lymphatic + Body Mask (Signature Body Mas | 1.00 | 238000.00 | 0.00 | 0.00 | 238000.00 | 0.00 | 0,00 | 0*** | 0 | 238000 | (Lymphatic Bundle) Lymphatic + Body Mask (Signature Body Mas
(Lymphatic Bundle) Lymphatic + Body Mask (Signature Lympathi | 1.00 | 364650.00 | 0.00 | 0.00 | 364650.00 | 0.00 | 0,00 | 0*** | 0 | 364650 | (Lymphatic Bundle) Lymphatic + Body Mask (Signature Lympathi
(Lymphatic Bundle) Lymphatic + Body Scrub (Signature Body Sc | 3.00 | 535500.00 | 0.00 | 0.00 | 535500.00 | 0.00 | 0,00 | 0*** | 0 | 535500 | (Lymphatic Bundle) Lymphatic + Body Scrub (Signature Body Sc
(Lymphatic Bundle) Lymphatic + Body Scrub (Signature Lympath | 3.00 | 1093950.00 | 0.00 | 0.00 | 1093950.00 | 0.00 | 0,00 | 0*** | 0 | 1093950 | (Lymphatic Bundle) Lymphatic + Body Scrub (Signature Lympath
```

### salesbylocation (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `00a53b72`
- Jenis laporan (dari header): **salesbylocation**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **2** (header di baris 1); kolom: 10
- Header: `Item`, `Items Sold`, `Gross Sales`, `Discounts`, `Refunds`, `Net Sales`, `Tax`, `Sales by voucher redemption`, `Discounts In Sales`, `Total Sales`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Item`: teks 1 | `Items Sold`: desimal(titik) 1 | `Gross Sales`: desimal(titik) 1 | `Discounts`: desimal(titik) 1 | `Refunds`: desimal(titik) 1 | `Net Sales`: desimal(titik) 1 | `Tax`: desimal(titik) 1 | `Sales by voucher redemption`: desimal(titik) 1 | `Discounts In Sales`: int 1 | `Total Sales`: int 1
- Sampel 5 baris (disamarkan):

```
Total | 8669 | +15***000 | -102864200 | -21170600 | +13***200 | 0 | -*** | 0.00 | +12***200
Kimaya SPA Surabaya | 8669.00 | 1508699000.00 | -102864200.00 | -21170600.00 | 1384664200.00 | 0.00 | -*** | 0 | +12***200
```

### salesbymonth (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `ccbb72b9`
- Jenis laporan (dari header): **salesbymonth**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **13** (header di baris 1); kolom: 9
- Header: `Item`, `Items Sold`, `Gross Sales`, `Discounts`, `Refunds`, `Net Sales`, `Tax`, `Sales by voucher redemption`, `Total Sales`
- Tipe per kolom (jumlah sel): `Item`: teks 13 | `Items Sold`: int 12; kosong 1 | `Gross Sales`: desimal(titik) 12; kosong 1 | `Discounts`: desimal(titik) 12; kosong 1 | `Refunds`: int 6, desimal(titik) 6; kosong 1 | `Net Sales`: desimal(titik) 12; kosong 1 | `Tax`: desimal(titik) 12; kosong 1 | `Sales by voucher redemption`: desimal(titik) 12; kosong 1 | `Total Sales`: int 13
- Sampel 5 baris (disamarkan):

```
Discount In Sales |  |  |  |  |  |  |  | -0
2026-01 | 752 | 130624800.00 | -7107100.00 | 0 | 123517700.00 | 0.00 | -*** | +10***700
2026-02 | 737 | 125014800.00 | -7436500.00 | 0 | 117578300.00 | 0.00 | -*** | +10***300
2026-03 | 505 | 84888000.00 | -5756550.00 | 0 | 79131450.00 | 0.00 | -*** | +70***450
2026-04 | 703 | 124996000.00 | -9897750.00 | 0 | 115098250.00 | 0.00 | -*** | +10***250
```

### salesbypackage (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `6bc616d6`
- Jenis laporan (dari header): **salesbypackage**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **3** (header di baris 1); kolom: 10
- Header: `Item`, `Items Sold`, `Gross Sales`, `Discounts`, `Discounts In Sales`, `Refunds`, `Net Sales`, `Tax`, `Sales by voucher redemption`, `Total Sales`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Item`: teks 2 | `Items Sold`: desimal(titik) 2 | `Gross Sales`: desimal(titik) 2 | `Discounts`: desimal(titik) 2 | `Discounts In Sales`: int 2 | `Refunds`: desimal(titik) 2 | `Net Sales`: desimal(titik) 2 | `Tax`: desimal(titik) 2 | `Sales by voucher redemption`: desimal(titik) 2 | `Total Sales`: int 2
- Sampel 5 baris (disamarkan):

```
Total | 8 | 2232100 | 0 | 0 | 0 | 2232100 | 0 | 0*** | 2232100
(Lymphatic Bundle) Lymphatic + Body Mask (Signature Body Mas | 2.00 | 602650.00 | 0.00 | 0 | 0.00 | 602650.00 | 0.00 | 0*** | 602650
(Lymphatic Bundle) Lymphatic + Body Scrub (Signature Body Sc | 6.00 | 1629450.00 | 0.00 | 0 | 0.00 | 1629450.00 | 0.00 | 0*** | 1629450
```

### salesbyproduct (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `19eb8ad1`
- Jenis laporan (dari header): **salesbyproduct**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **2** (header di baris 1); kolom: 11
- Header: `Item`, `Item Category`, `Items Sold`, `Gross Sales`, `Discounts`, `Refunds`, `Net Sales`, `Tax`, `Sales by voucher redemption`, `Discounts In Sales`, `Total Sales`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Kolom kosong penuh: `Item Category`
- Tipe per kolom (jumlah sel): `Item`: teks 1 | `Items Sold`: desimal(titik) 1 | `Gross Sales`: desimal(titik) 1 | `Discounts`: desimal(titik) 1 | `Refunds`: desimal(titik) 1 | `Net Sales`: desimal(titik) 1 | `Tax`: desimal(titik) 1 | `Sales by voucher redemption`: desimal(titik) 1 | `Discounts In Sales`: int 1 | `Total Sales`: int 1
- Sampel 5 baris (disamarkan):

```
Total |  | 56 | 7728000 | 0 | 0 | 7728000 | 0 | 0*** | 0.00 | 7728000
Nature Glow (PROMO LAUNCHING) |  | 56.00 | 7728000.00 | 0.00 | 0.00 | 7728000.00 | 0.00 | 0*** | 0 | 7728000
```

### salesbyproductvariant (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `f5cbb3cd`
- Jenis laporan (dari header): **salesbyproductvariant**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **3** (header di baris 1); kolom: 12
- Header: `Item`, `Items Sold`, `Gross Sales`, `Discounts`, `Refunds`, `Net Sales`, `Tax`, `Sales by voucher redemption`, `Discounts In Sales`, `Total Sales`, `Total Cost price`, `Total Profit`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Kolom kosong penuh: `Discounts In Sales`
- Tipe per kolom (jumlah sel): `Item`: teks 2 | `Items Sold`: desimal(titik) 2 | `Gross Sales`: desimal(titik) 2 | `Discounts`: desimal(titik) 2 | `Refunds`: desimal(titik) 2 | `Net Sales`: desimal(titik) 2 | `Tax`: desimal(titik) 2 | `Sales by voucher redemption`: desimal(titik) 2 | `Total Sales`: int 2 | `Total Cost price`: desimal(titik) 2 | `Total Profit`: int 2
- Sampel 5 baris (disamarkan):

```
Total | 56 | 7728000 | 0 | 0 | 7728000 | 0 | 0*** | 0 | 7728000 | 0 | 7728000
Nature Glow (PROMO LAUNCHING) - Aomori Apple | 6.00 | 828000.00 | 0.00 | 0.00 | 828000.00 | 0.00 | 0*** |  | 828000 | 0.00 | 828000
Nature Glow (PROMO LAUNCHING) - Magnolia Blossom | 50.00 | 6900000.00 | 0.00 | 0.00 | 6900000.00 | 0.00 | 0*** |  | 6900000 | 0.00 | 6900000
```

### salesbyquarter (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `6d730d5c`
- Jenis laporan (dari header): **salesbyquarter**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **5** (header di baris 1); kolom: 9
- Header: `Quarter`, `Items Sold`, `Gross Sales`, `Discounts`, `Refunds`, `Net Sales`, `Tax`, `Sales by voucher redemption`, `Total Sales`
- Tipe per kolom (jumlah sel): `Quarter`: teks 5 | `Items Sold`: int 4; kosong 1 | `Gross Sales`: desimal(titik) 4; kosong 1 | `Discounts`: desimal(titik) 4; kosong 1 | `Refunds`: desimal(titik) 3, int 1; kosong 1 | `Net Sales`: desimal(titik) 4; kosong 1 | `Tax`: desimal(titik) 4; kosong 1 | `Sales by voucher redemption`: desimal(titik) 4; kosong 1 | `Total Sales`: desimal(titik) 4, int 1
- Sampel 5 baris (disamarkan):

```
Discount In Sales |  |  |  |  |  |  |  | -0
1st quarter 2026 | 1994 | 340527600.00 | -20300150.00 | 0 | 320227450.00 | 0.00 | -*** | 283303450.00
2nd quarter 2026 | 2409 | 416855000.00 | -30305550.00 | -520000.00 | 386029450.00 | 0.00 | -*** | 360553450.00
3rd quarter 2026 | 2444 | 433856500.00 | -31603150.00 | -12315000.00 | 389938350.00 | 0.00 | -*** | 365500350.00
4th quarter 2026 | 1823 | 317719900.00 | -20655350.00 | -8335600.00 | 288728950.00 | 0.00 | -*** | 244609950.00
```

### salesbyservice (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `8e8387bc`
- Jenis laporan (dari header): **salesbyservice**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **57** (header di baris 1); kolom: 14
- Header: `Item`, `Item Variant`, `Item Group`, `Items Sold`, `Gross Sales`, `Discounts`, `Refunds`, `Net Sales`, `Tax`, `Sales by voucher redemption`, `Discounts In Sales`, `Total Sales`, `Total Cost price`, `Total Profit`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Item`: teks 56 | `Item Variant`: teks 25; kosong 31 | `Item Group`: teks 56 | `Items Sold`: desimal(titik) 56 | `Gross Sales`: desimal(titik) 56 | `Discounts`: desimal(titik) 56 | `Refunds`: desimal(titik) 56 | `Net Sales`: desimal(titik) 56 | `Tax`: desimal(titik) 56 | `Sales by voucher redemption`: desimal(titik) 56 | `Discounts In Sales`: int 56 | `Total Sales`: int 56 | `Total Cost price`: desimal(titik) 54, int 2 | `Total Profit`: int 56
- Sampel 5 baris (disamarkan):

```
Total |  |  | 7904 | +14***000 | -102006200 | -17846600 | +12***200 | 0 | -*** | 0 | +11***200 | 0 | +11***200
&ldquo;Divine&rdquo; Signature Massage 60&rdquo; | Relaxing | Spa | 95.00 | 18620000.00 | -864500.00 | -380000.00 | 17375500.00 | 0.00 | 0*** | 0 | +17***500 | 0.00 | +17***500
&ldquo;Divine&rdquo; Signature Massage 90&rdquo; | Oil   Ylang ylang | Spa | 85.00 | 22880000.00 | -897000.00 | -754000.00 | 21229000.00 | 0.00 | -*** | 0 | +17***000 | 0.00 | +17***000
Traditional Massage 60&quot; | Oil Jasmine | Spa | 635.00 | 115560000.00 | -2511000.00 | -1260000.00 | 111789000.00 | 0.00 | -*** | 0 | +96***000 | 0.00 | +96***000
Traditional Massage 90&quot; | Oil jasmine | Spa | 695.00 | 175250000.00 | -46995000.00 | -1212500.00 | 127042500.00 | 0.00 | -*** | 0 | +11***500 | 0.00 | +11***500
```

### salesbyservicevariant (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `248fd954`
- Jenis laporan (dari header): **salesbyservicevariant**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **114** (header di baris 1); kolom: 12
- Header: `Item`, `Items Sold`, `Gross Sales`, `Discounts`, `Refunds`, `Net Sales`, `Tax`, `Sales by voucher redemption`, `Discounts In Sales`, `Total Sales`, `Total Cost price`, `Total Profit`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Kolom kosong penuh: `Discounts In Sales`
- Tipe per kolom (jumlah sel): `Item`: teks 113 | `Items Sold`: desimal(titik) 113 | `Gross Sales`: desimal(titik) 113 | `Discounts`: desimal(titik) 113 | `Refunds`: desimal(titik) 113 | `Net Sales`: desimal(titik) 113 | `Tax`: desimal(titik) 113 | `Sales by voucher redemption`: desimal(titik) 113 | `Total Sales`: int 113 | `Total Cost price`: desimal(titik) 109, int 4 | `Total Profit`: int 113
- Sampel 5 baris (disamarkan):

```
Total | 7904 | +14***000 | -102006200 | -17846600 | +12***200 | 0 | -*** | 0 | +11***200 | 0 | +11***200
&ldquo;Divine&rdquo; Signature Massage 60&rdquo; - Ylang yla | 25.00 | 5130000.00 | -152000.00 | -380000.00 | 4598000.00 | 0.00 | 0*** |  | 4598000 | 0.00 | 4598000
&ldquo;Divine&rdquo; Signature Massage 90&rdquo; - Oil Jasmi | 31.00 | 8060000.00 | -299000.00 | 0.00 | 7761000.00 | 0.00 | -*** |  | 5941000 | 0.00 | 5941000
Traditional Massage 60&quot; - Oil Ylang ylang | 116.00 | 20880000.00 | -558000.00 | 0.00 | 20322000.00 | 0.00 | -*** |  | +18***000 | 0.00 | +18***000
Traditional Massage 90&quot; - Oil Ylang ylang | 130.00 | 32750000.00 | -6525000.00 | -250000.00 | 25975000.00 | 0.00 | -*** |  | +23***000 | 0.00 | +23***000
```

### salesbystaff (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `2e08634a`
- Jenis laporan (dari header): **salesbystaff**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **35** (header di baris 1); kolom: 10
- Header: `Staff`, `Items Sold`, `Gross Sales`, `Discounts`, `Refunds`, `Net Sales`, `Tax`, `Sales by voucher redemption`, `Discounts In Sales`, `Total Sales`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Staff`: teks 34 | `Items Sold`: desimal(titik) 34 | `Gross Sales`: desimal(titik) 34 | `Discounts`: desimal(titik) 34 | `Refunds`: desimal(titik) 34 | `Net Sales`: desimal(titik) 34 | `Tax`: desimal(titik) 34 | `Sales by voucher redemption`: desimal(titik) 34 | `Discounts In Sales`: int 34 | `Total Sales`: int 34
- Sampel 5 baris (disamarkan):

```
T*** | 8669 | +15***000 | -102864200 | -21170600 | +13***200 | 0 | -*** | 0 | +12***200
A*** | 118.00 | 20352000.00 | -808900.00 | 0.00 | 19543100.00 | 0.00 | -*** | 0 | +17***100
A*** | 497.00 | 89181150.00 | -4342050.00 | -260000.00 | 84579100.00 | 0.00 | -*** | 0 | +75***100
A*** | 110.00 | 18084000.00 | -1581400.00 | 0.00 | 16502600.00 | 0.00 | -*** | 0 | +14***600
C*** | 121.00 | 21630000.00 | -2729000.00 | -610000.00 | 18291000.00 | 0.00 | -*** | 0 | +14***000
```

### salesbystaffbreakdown (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `1e51b83a`
- Jenis laporan (dari header): **salesbystaffbreakdown**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **35** (header di baris 1); kolom: 13
- Header: `Staff`, `Services`, `Services sold`, `Products`, `Products sold`, `Discount In Sales`, `Total Sales`, `Vouchers`, `Vouchers sold`, `Total`, `% Total`, `Item sold`, `Avg. Item Price`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Staff`: teks 34 | `Services`: int 34 | `Services sold`: desimal(titik) 34 | `Products`: int 34 | `Products sold`: desimal(titik) 34 | `Discount In Sales`: int 34 | `Total Sales`: int 34 | `Vouchers`: int 34 | `Vouchers sold`: desimal(titik) 34 | `Total`: int 34 | `% Total`: teks 34 | `Item sold`: desimal(titik) 34 | `Avg. Item Price`: desimal(titik) 31, int 3
- Sampel 5 baris (disamarkan):

```
T*** | +11***300 | 7912 | 7728000 | 56 | -0 | +12***200 | +84***900 | 701 | +12***200 | 100.02% | 8669 | 4906671.37
K*** S*** | +63***500 | 650.00 | 0 | 0.00 | 0 | +63***500 | 329000 | 239.00 | +63***500 | 5.07% | 889.00 | 71437.01
I*** | 4090000 | 41.00 | 1242000 | 9.00 | 0 | +25***500 | +20***500 | 73.00 | +25***500 | 2.04% | 123.00 | 208369.92
A*** | +75***100 | 496.00 | 0 | 0.00 | 0 | +75***100 | 0 | 1.00 | +75***100 | 6.00% | 497.00 | 151420.72
C*** | +11***600 | 702.00 | 0 | 0.00 | 0 | +11***600 | 368000 | 2.00 | +11***600 | 9.27% | 704.00 | 165042.05
```

### salesbytype (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `6c2cd580`
- Jenis laporan (dari header): **salesbytype**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **5** (header di baris 1); kolom: 10
- Header: `Item`, `Items Sold`, `Gross Sales`, `Discounts`, `Refunds`, `Net Sales`, `Tax`, `Sales by voucher redemption`, `Discounts In Sales`, `Total Sales`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Item`: teks 4 | `Items Sold`: desimal(titik) 4 | `Gross Sales`: desimal(titik) 4 | `Discounts`: desimal(titik) 4 | `Refunds`: desimal(titik) 4 | `Net Sales`: desimal(titik) 4 | `Tax`: desimal(titik) 4 | `Sales by voucher redemption`: desimal(titik) 4 | `Discounts In Sales`: int 4 | `Total Sales`: int 4
- Sampel 5 baris (disamarkan):

```
Total | 8669 | +15***000 | -102864200 | -21170600 | +13***200 | 0 | -*** | 0 | +12***200
Package | 8.00 | 2232100.00 | 0.00 | 0.00 | 2232100.00 | 0.00 | 0*** | 0 | 2232100
Product | 56.00 | 7728000.00 | 0.00 | 0.00 | 7728000.00 | 0.00 | 0*** | 0 | 7728000
Service | 7904.00 | 1409909000.00 | -102006200.00 | -17846600.00 | 1290056200.00 | 0.00 | -*** | 0 | +11***200
Voucher | 701.00 | 88829900.00 | -858000.00 | -3324000.00 | 84647900.00 | 0.00 | 0*** | 0 | +84***900
```

### salesbyyear (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `70d8dbf0`
- Jenis laporan (dari header): **salesbyyear**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **2** (header di baris 1); kolom: 8
- Header: `Year`, `Items Sold`, `Gross Sales`, `Discounts`, `Refunds`, `Net Sales`, `Tax`, `Total Sales`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Year`: int 1 | `Items Sold`: int 1 | `Gross Sales`: desimal(titik) 1 | `Discounts`: desimal(titik) 1 | `Refunds`: desimal(titik) 1 | `Net Sales`: desimal(titik) 1 | `Tax`: desimal(titik) 1 | `Total Sales`: desimal(titik) 1
- Sampel 5 baris (disamarkan):

```
Total | 8670 | +15***000 | -102864200 | -21170600 | +13***200 | 0 | +12***200
2026 | 8670 | 1508959000.00 | -102864200.00 | -21170600.00 | 1384924200.00 | 0.00 | 1384924200.00
```

### salesbyyear (2027-01-01 2027-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `3adb4c97`
- Jenis laporan (dari header): **salesbyyear**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **2** (header di baris 1); kolom: 8
- Header: `Year`, `Items Sold`, `Gross Sales`, `Discounts`, `Refunds`, `Net Sales`, `Tax`, `Total Sales`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Year`: int 1 | `Items Sold`: int 1 | `Gross Sales`: desimal(titik) 1 | `Discounts`: desimal(titik) 1 | `Refunds`: desimal(titik) 1 | `Net Sales`: desimal(titik) 1 | `Tax`: desimal(titik) 1 | `Total Sales`: desimal(titik) 1
- Sampel 5 baris (disamarkan):

```
Total | 0 | 0 | 0 | 0 | 0 | 0 | 0
2027 | 0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00
```

### salesdetailsbyitem (2025-12-10 2026-12-09).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `0b5213db`
- Jenis laporan (dari header): **salesdetailsbyitem**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **204** (header di baris 1); kolom: 13
- Header: `Item`, `Item Variant/Class Session`, `staff_name`, `Items Sold`, `Gross Sales`, `Discounts`, `Refunds`, `Net Sales`, `Tax`, `Discount in Sales`, `Sales by voucher redemption`, `Rounding Amount`, `Total Sales`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Item`: teks 203 | `Item Variant/Class Session`: teks 96; kosong 107 | `staff_name`: teks 203 | `Items Sold`: desimal(titik) 203 | `Gross Sales`: desimal(titik) 203 | `Discounts`: desimal(titik) 203 | `Refunds`: desimal(titik) 203 | `Net Sales`: desimal(titik) 203 | `Tax`: desimal(titik) 203 | `Discount in Sales`: desimal(format ID) 175, int 28 | `Sales by voucher redemption`: desimal(titik) 203 | `Rounding Amount`: int 175; kosong 28 | `Total Sales`: desimal(format ID) 175, int 28
- Sampel 5 baris (disamarkan):

```
Total |  |  | 9308 | +16***750 | -109724500 | -21170600 | +14***650 | 0 | 0 | -*** | 0 | +13***650
Me-Time Package 2 (Signature Body Scrub 60&quot;) | Me-Time Package 2 (Rose) | S*** S*** | 3.00 | 535500.00 | 0.00 | 0.00 | 535500.00 | 0.00 | 0,00 | 0*** | 0 | 535.500,00
Me-Time Package 2 (Hair Creambath 75&quot;) | Me-Time Package 2 (Red pome) | S*** S*** | 3.00 | 382500.00 | 0.00 | 0.00 | 382500.00 | 0.00 | 0,00 | 0*** | 0 | 382.500,00
Me-Time Package 3 (Classic Manicure 60&quot;) | Me-Time Package 3 () | S*** S*** | 1.00 | 85000.00 | 0.00 | 0.00 | 85000.00 | 0.00 | 0,00 | 0*** | 0 | 85.000,00
Me-Time Package 3 (Classic Pedicure 60&quot;) | Me-Time Package 3 () | S*** S*** | 1.00 | 102000.00 | 0.00 | 0.00 | 102000.00 | 0.00 | 0,00 | 0*** | 0 | 102.000,00
```

### salesdetailsbyitem (2026-01-01 2026-12-31) (1).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `d8e82b88`
- Jenis laporan (dari header): **salesdetailsbyitem**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **196** (header di baris 1); kolom: 13
- Header: `Item`, `Item Variant/Class Session`, `staff_name`, `Items Sold`, `Gross Sales`, `Discounts`, `Refunds`, `Net Sales`, `Tax`, `Discount in Sales`, `Sales by voucher redemption`, `Rounding Amount`, `Total Sales`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Item`: teks 195 | `Item Variant/Class Session`: teks 88; kosong 107 | `staff_name`: teks 195 | `Items Sold`: desimal(titik) 195 | `Gross Sales`: desimal(titik) 195 | `Discounts`: desimal(titik) 195 | `Refunds`: desimal(titik) 195 | `Net Sales`: desimal(titik) 195 | `Tax`: desimal(titik) 195 | `Discount in Sales`: desimal(format ID) 167, int 28 | `Sales by voucher redemption`: desimal(titik) 195 | `Rounding Amount`: int 167; kosong 28 | `Total Sales`: desimal(format ID) 167, int 28
- Sampel 5 baris (disamarkan):

```
Total |  |  | 8668 | +15***000 | -102614200 | -21170600 | +13***200 | 0 | 0 | -*** | 0 | +12***200
(Lymphatic Bundle) Lymphatic + Body Mask (Signature Body Mas | (Lymphatic Bundle) Lymphatic + Body Mask (Rice Milk) | S*** S*** | 1.00 | 238000.00 | 0.00 | 0.00 | 238000.00 | 0.00 | 0,00 | 0*** | 0 | 238.000,00
(Lymphatic Bundle) Lymphatic + Body Mask (Signature Lympathi | (Lymphatic Bundle) Lymphatic + Body Mask (Basic) | S*** S*** | 1.00 | 364650.00 | 0.00 | 0.00 | 364650.00 | 0.00 | 0,00 | 0*** | 0 | 364.650,00
(Lymphatic Bundle) Lymphatic + Body Scrub (Signature Body Sc | (Lymphatic Bundle) Lymphatic + Body Scrub (White tea) | S*** S*** | 3.00 | 535500.00 | 0.00 | 0.00 | 535500.00 | 0.00 | 0,00 | 0*** | 0 | 535.500,00
(Lymphatic Bundle) Lymphatic + Body Scrub (Signature Lympath | (Lymphatic Bundle) Lymphatic + Body Scrub (Basic) | S*** S*** | 3.00 | 1093950.00 | 0.00 | 0.00 | 1093950.00 | 0.00 | 0,00 | 0*** | 0 | 1.093.950,00
```

### salesdetailsbyitem (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `fec34a06`
- Jenis laporan (dari header): **salesdetailsbyitem**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **196** (header di baris 1); kolom: 13
- Header: `Item`, `Item Variant/Class Session`, `staff_name`, `Items Sold`, `Gross Sales`, `Discounts`, `Refunds`, `Net Sales`, `Tax`, `Discount in Sales`, `Sales by voucher redemption`, `Rounding Amount`, `Total Sales`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Item`: teks 195 | `Item Variant/Class Session`: teks 88; kosong 107 | `staff_name`: teks 195 | `Items Sold`: desimal(titik) 195 | `Gross Sales`: desimal(titik) 195 | `Discounts`: desimal(titik) 195 | `Refunds`: desimal(titik) 195 | `Net Sales`: desimal(titik) 195 | `Tax`: desimal(titik) 195 | `Discount in Sales`: desimal(format ID) 167, int 28 | `Sales by voucher redemption`: desimal(titik) 195 | `Rounding Amount`: int 167; kosong 28 | `Total Sales`: desimal(format ID) 167, int 28
- Sampel 5 baris (disamarkan):

```
Total |  |  | 8664 | +15***000 | -102614200 | -21170600 | +13***200 | 0 | 0 | -*** | 0 | +12***200
(Lymphatic Bundle) Lymphatic + Body Mask (Signature Body Mas | (Lymphatic Bundle) Lymphatic + Body Mask (Rice Milk) | S*** S*** | 1.00 | 238000.00 | 0.00 | 0.00 | 238000.00 | 0.00 | 0,00 | 0*** | 0 | 238.000,00
(Lymphatic Bundle) Lymphatic + Body Mask (Signature Lympathi | (Lymphatic Bundle) Lymphatic + Body Mask (Basic) | S*** S*** | 1.00 | 364650.00 | 0.00 | 0.00 | 364650.00 | 0.00 | 0,00 | 0*** | 0 | 364.650,00
(Lymphatic Bundle) Lymphatic + Body Scrub (Signature Body Sc | (Lymphatic Bundle) Lymphatic + Body Scrub (White tea) | S*** S*** | 3.00 | 535500.00 | 0.00 | 0.00 | 535500.00 | 0.00 | 0,00 | 0*** | 0 | 535.500,00
(Lymphatic Bundle) Lymphatic + Body Scrub (Signature Lympath | (Lymphatic Bundle) Lymphatic + Body Scrub (Basic) | S*** S*** | 3.00 | 1093950.00 | 0.00 | 0.00 | 1093950.00 | 0.00 | 0,00 | 0*** | 0 | 1.093.950,00
```

### salesitembydate (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `52edb038`
- Jenis laporan (dari header): **Item penjualan per tanggal (paling lengkap: 33 kolom)**; peran: **MENTAH**; kunci alami usulan: Receipt No + Item + urutan baris
- Baris data: **8902** (header di baris 1); kolom: 33
- Header: `Receipt No`, `Invoice No`, `Date`, `Time`, `Location Resource`, `Sales by`, `Received by`, `Serve by`, `Location`, `Source`, `Sales Type`, `Appointment Date`, `Sales Status`, `Item`, `Invoice Notes`, `Customer ID`, `Customer`, `Customer Mobile`, `Customer notes`, `Qty`, `Gross Sales`, `Discount Name`, `Discount`, `Sales Discount Name`, `Sales Discount`, `Tax`, `Voucher Code`, `Sales by voucher redemption`, `Total Sales`, `Payment Method`, `Payment Ref No`, `Ref No`, `Referral Code`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Kolom kosong penuh: `Location Resource`, `Sales Discount Name`, `Payment Ref No`, `Ref No`, `Referral Code`
- Tipe per kolom (jumlah sel): `Receipt No`: teks 8901 | `Invoice No`: int 8629, teks 272 | `Date`: tanggal ISO 8901 | `Time`: jam 8901 | `Sales by`: teks 8879; kosong 22 | `Received by`: teks 8880; kosong 21 | `Serve by`: teks 8901 | `Location`: teks 8901 | `Source`: teks 8901 | `Sales Type`: teks 8901 | `Appointment Date`: tanggal ISO 7996; kosong 905 | `Sales Status`: teks 8901 | `Item`: teks 8901 | `Invoice Notes`: teks 366; kosong 8535 | `Customer ID`: int 1926; kosong 6975 | `Customer`: teks 8882; kosong 19 | `Customer Mobile`: telepon 8586; kosong 315 | `Customer notes`: teks 64; kosong 8837 | `Qty`: desimal(titik) 8901 | `Gross Sales`: desimal(titik) 8901 | `Discount Name`: teks 1681; kosong 7220 | `Discount`: desimal(titik) 8901 | `Sales Discount`: desimal(format ID) 8184, int 717 | `Tax`: desimal(titik) 8901 | `Voucher Code`: teks 638; kosong 8263 | `Sales by voucher redemption`: desimal(titik) 8901 | `Total Sales`: desimal(titik) 8901 | `Payment Method`: teks 8901
- Sampel 5 baris (disamarkan):

```
Total |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  | 8669.00 | 1486658000.00 |  | 101993800.00 |  | 0,00 | 0.00 |  | -*** | 1253707200.00 |  |  |  | 
7NAZKOFLM260 | 4163 | 2026-01-01 | 13:54 |  | I*** | I*** | N*** | Kimaya SPA Surabaya | POINT OF SALE | Service | 2026-01-01 | PAID | SCRUB - Rice Milk |  |  | C*** D*** C*** | +62***520 |  | 1.00 | 0.00 |  | 0.00 |  | 0,00 | 0.0
7NAZKOFLM260 | 4163 | 2026-01-01 | 13:54 |  | I*** | I*** | N*** | Kimaya SPA Surabaya | POINT OF SALE | Service | 2026-01-01 | PAID | Signature Body Scrub 100&quot; - Oil Relaxing |  |  | C*** D*** C*** | +62***520 |  | 1.00 | 29
G1KNT74X9LRE | 4164 | 2026-01-01 | 14:02 |  | I*** | I*** | L*** | Kimaya SPA Surabaya | POINT OF SALE | Service | 2026-01-01 | PAID | Mask - White Tea |  |  | M*** S*** | +62***612 |  | 1.00 | 0.00 |  | 0.00 |  | 0,00 | 0.00 |  |
G1KNT74X9LRE | 4164 | 2026-01-01 | 14:02 |  | I*** | I*** | L*** | Kimaya SPA Surabaya | POINT OF SALE | Service | 2026-01-01 | PAID | SCRUB - White Tea |  |  | M*** S*** | +62***612 |  | 1.00 | 0.00 |  | 0.00 |  | 0,00 | 0.00 |  
```

### saleslog (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `bf4a32cb`
- Jenis laporan (dari header): **Log penjualan**; peran: **MENTAH**; kunci alami usulan: tanpa nomor faktur, hanya pembanding
- Baris data: **8902** (header di baris 1); kolom: 14
- Header: `Invoice Date`, `Staff`, `Type`, `Item`, `Qty`, `Gross Sales`, `Discounts`, `Discounts In Sales`, `Refunds`, `Net Sales`, `Tax`, `Voucher Code`, `Sales by voucher redemption`, `Total Sales`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Invoice Date`: tanggal ISO 8901 | `Staff`: teks 8901 | `Type`: teks 8901 | `Item`: teks 8901 | `Qty`: int 8901 | `Gross Sales`: desimal(titik) 8901 | `Discounts`: desimal(titik) 8901 | `Discounts In Sales`: int 8901 | `Refunds`: desimal(titik) 8901 | `Net Sales`: desimal(titik) 8901 | `Tax`: desimal(titik) 8901 | `Voucher Code`: teks 638; kosong 8263 | `Sales by voucher redemption`: desimal(titik) 8901 | `Total Sales`: int 8184; kosong 717
- Sampel 5 baris (disamarkan):

```
Total |  |  |  | 8669 | +15***000 | -102864200 | 0.00 | -21170600 | +13***200 | 0 |  | -*** | +12***200
2026-01-01 | N*** | Service | SCRUB | 1 | 0.00 | 0.00 | 0 | 0.00 | 0.00 | 0.00 |  | 0*** | 0
2026-01-01 | N*** | Service | Signature Body Scrub 100&quot; | 1 | 290000.00 | -29000.00 | 0 | 0.00 | 261000.00 | 0.00 |  | 0*** | 261000
2026-01-01 | L*** | Service | Mask | 1 | 0.00 | 0.00 | 0 | 0.00 | 0.00 | 0.00 |  | 0*** | 0
2026-01-01 | L*** | Service | SCRUB | 1 | 0.00 | 0.00 | 0 | 0.00 | 0.00 | 0.00 |  | 0*** | 0
```

### salesprofitloss (2026-01-01 2026-12-31).csv

- Encoding: UTF-8; delimiter: `,`; akhir baris: LF; md5: `095e9594`
- Jenis laporan (dari header): **salesprofitloss**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **20** (header di baris 1); kolom: 3
- Header: `1. Pendapatan`, ``, `1386976700`
- Tipe per kolom (jumlah sel): `1. Pendapatan`: teks 20 | ``: int 12; kosong 8 | `1386976700`: int 8; kosong 12
- Sampel 5 baris (disamarkan):

```
    - KIOSK | 0 | 
    - MARKETPLACE | 0 | 
    - ONLINE | +63***500 | 
    - POINT OF SALE | +13***800 | 
    - Tax | 0 | 
```

### salesrefund (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `cb03f759`
- Jenis laporan (dari header): **Penjualan refund**; peran: **MENTAH**; kunci alami usulan: invoice_number
- Baris data: **67** (header di baris 1); kolom: 10
- Header: `invoice_number`, `invoice_date`, `source_by_name`, `location_name`, `customer_name`, `modified_time`, `modified_by_name`, `notes`, `amount`, `total_cost_price`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Kolom kosong penuh: `notes`
- Tipe per kolom (jumlah sel): `invoice_number`: int 66 | `invoice_date`: tanggal ISO 66 | `source_by_name`: teks 66 | `location_name`: teks 66 | `customer_name`: teks 65; kosong 1 | `modified_time`: timestamp ISO 66 | `modified_by_name`: teks 66 | `amount`: desimal(titik) 66 | `total_cost_price`: desimal(titik) 66
- Sampel 5 baris (disamarkan):

```
Total |  |  |  |  |  |  |  | +21***600 | 0
8462 | 2026-11-28 | P*** O*** S*** | Kimaya SPA Surabaya | A*** P*** K*** | 2026-11-28 19:39:56 | N*** |  | 85000.00 | 0.00
8404 | 2026-11-26 | P*** O*** S*** | Kimaya SPA Surabaya | F*** H*** | 2026-11-26 21:08:11 | N*** |  | 290000.00 | 0.00
8299 | 2026-11-20 | P*** O*** S*** | Kimaya SPA Surabaya | R*** M*** | 2026-11-20 22:01:58 | N*** |  | 310000.00 | 0.00
8243 | 2026-11-18 | P*** O*** S*** | Kimaya SPA Surabaya | A*** D*** | 2026-11-18 18:01:33 | N*** |  | 290000.00 | 0.00
```

### salesvoided (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `776bab70`
- Jenis laporan (dari header): **Penjualan di-void**; peran: **MENTAH**; kunci alami usulan: invoice_number
- Baris data: **472** (header di baris 1); kolom: 10
- Header: `invoice_number`, `invoice_date`, `source_by_name`, `location_name`, `customer_name`, `modified_time`, `modified_by_name`, `notes`, `amount`, `total_cost_price`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Kolom kosong penuh: `notes`
- Tipe per kolom (jumlah sel): `invoice_number`: teks 471 | `invoice_date`: tanggal ISO 471 | `source_by_name`: teks 471 | `location_name`: teks 471 | `customer_name`: teks 471 | `modified_time`: timestamp ISO 471 | `modified_by_name`: teks 471 | `amount`: desimal(titik) 471 | `total_cost_price`: desimal(titik) 471
- Sampel 5 baris (disamarkan):

```
Total |  |  |  |  |  |  |  | +12***000 | 0
06F1IS9W | 2026-12-08 | O*** | Kimaya SPA Surabaya | M*** | 2026-12-08 12:19:03 | N*** |  | 0.00 | 0.00
QZP0TDJO | 2026-12-08 | O*** | Kimaya SPA Surabaya | w*** c*** h*** | 2026-12-08 10:44:49 | N*** |  | 0.00 | 0.00
M8RGO67U | 2026-12-07 | O*** | Kimaya SPA Surabaya | A*** A*** | 2026-12-08 10:10:54 | N*** |  | 310000.00 | 0.00
ZOJM2RBE | 2026-12-07 | O*** | Kimaya SPA Surabaya | A*** A*** | 2026-12-08 10:11:30 | N*** |  | 350000.00 | 0.00
```

### staff attendance (2026-01-01 2026-12-31).csv

- Encoding: UTF-8; delimiter: `,`; akhir baris: LF; md5: `32289f30`
- Jenis laporan (dari header): **Kehadiran staf**; peran: **MENTAH (berblok per staf)**; kunci alami usulan: Staff + Date (TIDAK diimpor: keputusan 9 Des)
- Baris data: **1078** (header di baris 2, 1 baris blok sebelum header); kolom: 10
- Isi blok sebelum header (struktur berblok, perlu parser khusus): Intan
- Header: `Date`, `Staff`, `Shift`, `Clock in`, `Clcok out`, `Duration`, `Early Min`, `Late Min`, `Overtime Min`, `Location`
- Tipe per kolom (jumlah sel): `Date`: tanggal ISO 1044, teks 34 | `Staff`: teks 1061; kosong 17 | `Shift`: teks 1061; kosong 17 | `Clock in`: jam 1044, teks 17; kosong 17 | `Clcok out`: jam 766, teks 17; kosong 295 | `Duration`: teks 783, int 278; kosong 17 | `Early Min`: int 798, teks 263; kosong 17 | `Late Min`: teks 822, int 239; kosong 17 | `Overtime Min`: teks 793, int 268; kosong 17 | `Location`: teks 1061; kosong 17
- Sampel 5 baris (disamarkan):

```
2026-01-01 | I*** | 12:00 - 22:00 | 11:59:00 |  | 0 | 1 | - | - | Kimaya SPA Surabaya
2026-01-02 | I*** | 13:00 - 22:00 | 14:32:00 | 18:01:00 | 3j 29mnt | - | 92 | - | Kimaya SPA Surabaya
2026-01-03 | I*** | 10:00 - 22:00 | 21:15:00 |  | 0 | - | 675 | - | Kimaya SPA Surabaya
2026-01-05 | I*** | 10:00 - 19:00 | 10:50:00 | 18:01:00 | 7j 11mnt | - | 50 | - | Kimaya SPA Surabaya
2026-01-07 | I*** | 10:00 - 19:00 | 09:26:00 | 18:06:00 | 8j 40mnt | 34 | - | - | Kimaya SPA Surabaya
```

### staffWorkingHours (2026-01-01 2026-12-31).csv

- Encoding: UTF-8; delimiter: `,`; akhir baris: LF; md5: `b4e41891`
- Jenis laporan (dari header): **Jam kerja staff**; peran: **MENTAH (berblok per staf)**; kunci alami usulan: Name + Date
- Baris data: **886** (header di baris 2, 1 baris blok sebelum header); kolom: 6
- Isi blok sebelum header (struktur berblok, perlu parser khusus): Yulia
- Header: `Name`, `Location`, `Date`, `Start`, `End`, `Duration In Seconds`
- Ada baris "Total" di dalam data (18), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Name`: teks 868 | `Location`: teks 851; kosong 17 | `Date`: tanggal ISO 834, teks 17; kosong 17 | `Start`: jam 834, teks 17; kosong 17 | `End`: jam 834, teks 17; kosong 17 | `Duration In Seconds`: teks 851; kosong 17
- Sampel 5 baris (disamarkan):

```
T*** |  |  |  |  | 597 Hours
Y*** | Kimaya SPA Surabaya | 2026-01-01 | 10:00 | 22:30 | 12 Jam, 30 Menit
Y*** | Kimaya SPA Surabaya | 2026-01-02 | 10:00 | 20:30 | 10 Jam, 30 Menit
Y*** | Kimaya SPA Surabaya | 2026-01-03 | 10:00 | 20:30 | 10 Jam, 30 Menit
Y*** | Kimaya SPA Surabaya | 2026-01-04 | 10:00 | 22:30 | 12 Jam, 30 Menit
```

### staffcommissidetailed (2026-01-01 2026-12-31) (1).csv

- Encoding: UTF-8; delimiter: `,`; akhir baris: LF; md5: `1784ee56`
- Jenis laporan (dari header): **Komisi staff terperinci**; peran: **MENTAH (versi per-baris)**; kunci alami usulan: Invoice.No + Item + Staff Member + urutan baris
- Baris data: **151** (header di baris 1); kolom: 7
- Header: `Item type`, `Item`, `Variant name`, `Qty`, `Sale Value`, `Commission  Rate`, `Commission Amount`
- Tipe per kolom (jumlah sel): `Item type`: teks 151 | `Item`: teks 151 | `Variant name`: teks 83; kosong 68 | `Qty`: int 151 | `Sale Value`: int 151 | `Commission  Rate`: teks 151 | `Commission Amount`: int 151
- Sampel 5 baris (disamarkan):

```
Service | Signature Body Scrub 100&quot; | O*** R*** | 108 | +30***500 | 5% | 1604425
Service | Signature Body Wrap 120&quot; | J*** | 391 | +13***500 | 5% | 6957125
Service | Traditional Massage 90&quot; | O*** Y*** y*** | 125 | +25***000 | 5% | 1322500
Service | Foot Spa + Mask By La Palm 90&quot; |  | 14 | 2793000 | 5% | 150150
Service | Traditional Massage 90&quot; | O*** j*** | 379 | +61***500 | 5% | 3178375
```

### staffcommissidetailed (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `2fddacb2`
- Jenis laporan (dari header): **Komisi staff terperinci**; peran: **MENTAH (versi per-baris)**; kunci alami usulan: Invoice.No + Item + Staff Member + urutan baris
- Baris data: **6574** (header di baris 1); kolom: 11
- Header: `Item type`, `Invoice Date`, `Invoice.No`, `Customer`, `Staff Member`, `Item`, `Variant name`, `Qty`, `Sale Value`, `Commission  Rate`, `Commission Amount`
- Tipe per kolom (jumlah sel): `Item type`: teks 6574 | `Invoice Date`: tanggal ISO 6574 | `Invoice.No`: int 6302, teks 272 | `Customer`: teks 6559; kosong 15 | `Staff Member`: teks 6574 | `Item`: teks 6574 | `Variant name`: teks 5026; kosong 1548 | `Qty`: desimal(titik) 6574 | `Sale Value`: int 6574 | `Commission  Rate`: teks 6574 | `Commission Amount`: int 6556, desimal(titik) 18
- Sampel 5 baris (disamarkan):

```
Service | 2026-01-01 | 4163 | C*** D*** C*** | N*** | Signature Body Scrub 100&quot; | O*** R*** | 1.00 | 261000 | 5% | 13050
Service | 2026-01-01 | 4164 | M*** S*** | L*** | Signature Body Wrap 120&quot; | J*** | 1.00 | 315000 | 5% | 15750
Service | 2026-01-01 | 4165 | E*** M*** E*** | C*** | Traditional Massage 90&quot; | O*** Y*** y*** | 1.00 | 225000 | 5% | 11250
Service | 2026-01-01 | 4165 | E*** M*** E*** | A*** | Foot Spa + Mask By La Palm 90&quot; |  | 1.00 | 189000 | 5% | 9450
Service | 2026-01-01 | 4166 | E*** D*** C*** P*** | Z*** | Traditional Massage 90&quot; | O*** j*** | 1.00 | 0 | 5% | 0
```

### staffcommissionsummary (2026-01-01 2026-12-31).csv

- Encoding: UTF-8; delimiter: `,`; akhir baris: LF; md5: `05a28cc9`
- Jenis laporan (dari header): **staffcommissionsummary**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **1497** (header di baris 2, 1 baris blok sebelum header); kolom: 12
- Isi blok sebelum header (struktur berblok, perlu parser khusus): Commission by staff
- Header: `Staff Member`, `Service Sales Total`, `Service Commission`, `Class Commission`, `Class Sales Total`, `Class Plan Commission`, `Class Plan Sales Total`, `Product Sales Total`, `Product Commission`, `Voucher Sales Total`, `Voucher Commission`, `Commission Total`
- Ada baris "Total" di dalam data (6), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Staff Member`: teks 1491 | `Service Sales Total`: desimal(titik) 1448, int 33, teks 5; kosong 5 | `Service Commission`: int 1448, teks 38; kosong 5 | `Class Commission`: desimal(titik) 1448, int 33, teks 5; kosong 5 | `Class Sales Total`: int 1448, teks 38; kosong 5 | `Class Plan Commission`: int 1270, desimal(titik) 211, teks 5; kosong 5 | `Class Plan Sales Total`: int 1444, teks 38, desimal(titik) 4; kosong 5 | `Product Sales Total`: teks 1453, int 33; kosong 5 | `Product Commission`: teks 33; kosong 1458 | `Voucher Sales Total`: int 33; kosong 1458 | `Voucher Commission`: teks 33; kosong 1458 | `Commission Total`: int 31, desimal(titik) 2; kosong 1458
- Sampel 5 baris (disamarkan):

```
T*** | +12***200 | 30977% | 0 | 0% | 0 | 0% | 7728000 | 10% | +58***900 | 442% | +71***646
A*** | +16***600 | 395% | 0 | 0% | 0 | 0% | 0 | 0% | 0 | 0% | 825130
L*** | +11***600 | 2760.5% | 0 | 0% | 0 | 0% | 0 | 0% | 0 | 0% | 6141180
N*** | +11***900 | 2410% | 0 | 0% | 0 | 0% | 0 | 0% | 0 | 0% | 5916095
I*** | +94***400 | 2230% | 0 | 0% | 0 | 0% | 0 | 0% | 0 | 0% | 4748620
```

### stockmovementlog (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `209e1ed4`
- Jenis laporan (dari header): **Log pergerakan stok**; peran: **MENTAH**; kunci alami usulan: Time & Date + Product + Location + Action (+ urutan)
- Baris data: **37174** (header di baris 1); kolom: 18
- Header: `Time & Date`, `Product`, `SKU`, `Barcode`, `Brand`, `Category`, `Supplier`, `Location`, `Staff`, `Sender Location`, `Received Location`, `Received by staff`, `Action`, `Adjustment`, `Cost Price`, `Adjustment Cost`, `On Hand`, `On Hand Cost`
- Kolom kosong penuh: `SKU`, `Barcode`, `Brand`, `Sender Location`, `Received Location`
- Tipe per kolom (jumlah sel): `Time & Date`: timestamp ISO 37174 | `Product`: teks 37174 | `Category`: teks 37117; kosong 57 | `Supplier`: teks 37174 | `Location`: teks 37174 | `Staff`: teks 37174 | `Received by staff`: teks 98; kosong 37076 | `Action`: teks 37174 | `Adjustment`: desimal(titik) 37174 | `Cost Price`: desimal(titik) 37174 | `Adjustment Cost`: int 37174 | `On Hand`: desimal(titik) 37174 | `On Hand Cost`: int 37174
- Sampel 5 baris (disamarkan):

```
2026-12-09 13:55:52 | Salt -  |  |  |  | Spa | SPA | Kimaya SPA Surabaya | N*** |  |  |  | Invoice:8598 | Materials From Traditional Massage 90&quot;-O | -5.00 | 0.00 | 0 | 50700.00 | 0
2026-12-09 13:55:52 | Oil - Oil Jasmin |  |  |  | Spa | SPA | Kimaya SPA Surabaya | N*** |  |  |  | Invoice:8598 | Materials From Traditional Massage 90&quot;-O | -30.00 | 0.00 | 0 | -5560.00 | 0
2026-12-09 13:55:52 | tissue welcome - tissue welcome |  |  |  | Beverage | beverage | Kimaya SPA Surabaya | N*** |  |  |  | Invoice:8598 | Materials From Traditional Massage 90&quot;-O | -1.00 | 0.00 | 0 | -1040.00 | 0
2026-12-09 13:55:52 | Ginger Drink - Ginger |  |  |  | Beverage | beverage | Kimaya SPA Surabaya | N*** |  |  |  | Invoice:8598 | Materials From Traditional Massage 90&quot;-O | -8.00 | 0.00 | 0 | -7378.00 | 0
2026-12-09 13:55:52 | Shower Cap - Shower Cap |  |  |  | Bahan Spa | SPA | Kimaya SPA Surabaya | N*** |  |  |  | Invoice:8598 | Materials From Traditional Massage 90&quot;-O | -1.00 | 0.00 | 0 | -791.00 | 0
```

### stockmovementsummary (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `2be42c8c`
- Jenis laporan (dari header): **stockmovementsummary**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **80** (header di baris 1); kolom: 14
- Header: `Product`, `SKU`, `Barcode`, `Brand`, `Category`, `Supplier`, `Start Stock`, `Received`, `Sold`, `Refund`, `Void`, `Deducted`, `End Stock`, `End Value`
- Kolom kosong penuh: `Barcode`, `Brand`
- Tipe per kolom (jumlah sel): `Product`: teks 80 | `SKU`: int 2; kosong 78 | `Category`: teks 76; kosong 4 | `Supplier`: teks 77; kosong 3 | `Start Stock`: desimal(titik) 80 | `Received`: desimal(titik) 80 | `Sold`: desimal(titik) 80 | `Refund`: desimal(titik) 80 | `Void`: desimal(titik) 80 | `Deducted`: desimal(titik) 80 | `End Stock`: desimal(titik) 80 | `End Value`: desimal(titik) 80
- Sampel 5 baris (disamarkan):

```
Ratus-ratus (gr) |  |  |  | Spa | abe | 257.00 | 8*** | -880.00 | 2.00 | 0.00 | 0.00 | 256.00 | 0.00
Oil-Oil Relaxing |  |  |  | Spa | SPA | 5452.00 | 2*** | -13755.00 | 490.00 | 0.00 | -17100.00 | 2087.00 | 0.00
Oil-Oil Energizing |  |  |  | Spa | SPA | 6179.00 | 9*** | -7360.00 | 360.00 | 0.00 | -4000.00 | 4179.00 | 0.00
Oil-Oil Ylang Ylang |  |  |  | Spa | SPA | 4448.00 | 2*** | -16765.00 | 390.00 | 0.00 | -11918.00 | 155.00 | 0.00
Oil-Oil Jasmin |  |  |  | Spa | SPA | 5612.00 | 3*** | -42685.00 | 920.00 | 0.00 | -8243.00 | -5560.00 | 0.00
```

### stockonhand (2026-12-03 2026-12-09).csv

- Encoding: UTF-8; delimiter: `,`; akhir baris: LF; md5: `14979d8d`
- Jenis laporan (dari header): **stockonhand**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **77** (header di baris 1); kolom: 14
- Header: `Product`, `Location`, `Barcode`, `SKU`, `Supplier`, `Brand`, `Category`, `Stock on Hand`, `Total Cost`, `Average Cost`, `Total Retail Value`, `Retail Price`, `Reorder Point`, `Reorder Amount`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Kolom kosong penuh: `Barcode`, `SKU`, `Supplier`, `Brand`, `Category`
- Tipe per kolom (jumlah sel): `Product`: teks 76 | `Location`: teks 76 | `Stock on Hand`: int 76 | `Total Cost`: int 76 | `Average Cost`: int 76 | `Total Retail Value`: int 76 | `Retail Price`: int 76 | `Reorder Point`: int 76 | `Reorder Amount`: int 76
- Sampel 5 baris (disamarkan):

```
Total |  |  |  |  |  |  | 132282 | 0 | 0 | +13***000 |  |  | 
Magic Card - Magic Card | Kimaya SPA Surabaya |  |  |  |  |  | 200 | 0 | 0 | 0 | 0 | 0 | 0
Ear candle - Ear candle | Kimaya SPA Surabaya |  |  |  |  |  | 0 | 0 | 0 | 0 | 0 | 0 | 0
Bleaching Cream - Bleaching cream | Kimaya SPA Surabaya |  |  |  |  |  | 0 | 0 | 0 | 0 | 0 | 0 | 0
Essential Oil - Esential oil | Kimaya SPA Surabaya |  |  |  |  |  | 300 | 0 | 0 | 0 | 0 | 0 | 0
```

### tipscollected (2026-01-01 2026-12-31).csv

- Encoding: UTF-8; delimiter: `,`; akhir baris: LF; md5: `65783f81`
- Jenis laporan (dari header): **Tip dikumpulkan**; peran: **MENTAH**; kunci alami usulan: Invoice No + Staff Name
- Baris data: **56** (header di baris 1); kolom: 5
- Header: `Date`, `Invoice No`, `Location`, `Staff Name`, `Amount`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Date`: tanggal ISO 55 | `Invoice No`: int 55 | `Location`: teks 55 | `Staff Name`: teks 55 | `Amount`: desimal(titik) 55
- Sampel 5 baris (disamarkan):

```
Total |  |  |  | 2312500
2026-01-05 | 4218 | Kimaya SPA Surabaya | N*** | 35000.00
2026-01-05 | 4218 | Kimaya SPA Surabaya | Z*** | 15000.00
2026-01-10 | 4275 | Kimaya SPA Surabaya | I*** | 20000.00
2026-01-30 | 4513 | Kimaya SPA Surabaya | A*** | 20000.00
```

### tipstaff (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `60415712`
- Jenis laporan (dari header): **tipstaff**; peran: **RINGKASAN (validasi saja)**; kunci alami usulan: -
- Baris data: **10** (header di baris 1); kolom: 5
- Header: `Staff`, `Collected Tips`, `Refunded Tips`, `Total Tips`, `Average Tips`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Staff`: teks 9 | `Collected Tips`: int 9 | `Refunded Tips`: int 9 | `Total Tips`: int 9 | `Average Tips`: int 8, desimal(titik) 1
- Sampel 5 baris (disamarkan):

```
T*** | 1322500 | 0 | 1322500 | 366416.666667
K*** | 100000 | 0 | 100000 | 50000
R*** | 40000 | 0 | 40000 | 40000
K*** | 85000 | 0 | 85000 | 42500
T*** | 215500 | 0 | 215500 | 35916.666667
```

### voucheroutstandingbalance (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `6879dd3a`
- Jenis laporan (dari header): **Saldo voucher tersisa**; peran: **MENTAH**; kunci alami usulan: Code
- Baris data: **362** (header di baris 1); kolom: 12
- Header: `Date`, `Invoice No.`, `Customer`, `Location`, `Type`, `Code`, `Display Name`, `Expiry`, `Status`, `Total`, `Redemeed`, `Remaining`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Date`: tanggal ISO 361 | `Invoice No.`: int 361 | `Customer`: teks 361 | `Location`: teks 361 | `Type`: teks 361 | `Code`: teks 361 | `Display Name`: teks 361 | `Expiry`: timestamp ISO 359, teks 2 | `Status`: teks 361 | `Total`: teks 343, desimal(titik) 18 | `Redemeed`: teks 343, desimal(titik) 18 | `Remaining`: teks 343, desimal(titik) 18
- Sampel 5 baris (disamarkan):

```
Total Amount |  |  |  |  |  |  |  | 7600000 | 4600000 | 3000000 | Total Amount
2026-04-30 | 5474 | W*** W*** | Kimaya SPA Surabaya | Service Voucher | 61HGTPCI | S*** V*** (*** C*** H*** C*** 7*** | No Expiry | Valid | 5x | 1x | 4x
2026-05-01 | 5493 | A*** C*** A*** C*** | Kimaya SPA Surabaya | Service Voucher | 04A9EGFB | S*** V*** (*** C*** H*** C*** 7*** | No Expiry | Valid | 5x | 1x | 4x
2026-06-11 | 5954 | A*** A*** | Kimaya SPA Surabaya | Gift Voucher | EIXLT6KH | G*** V*** (*** V*** 3*** | 2026-12-11 23:59:59 | Valid | 300000.00 | 290000.00 | 10000.00
2026-06-13 | 5976 | D*** P*** | Kimaya SPA Surabaya | Service Voucher | ARCX3VI0 | S*** V*** (*** S*** B*** W*** 1*** | 2026-12-13 23:59:59 | Redeemed | 1x | 1x | 0x
```

### voucherredemption (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `37e62e30`
- Jenis laporan (dari header): **Penukaran voucher**; peran: **MENTAH**; kunci alami usulan: Code + redeemtion time
- Baris data: **613** (header di baris 1); kolom: 13
- Header: `Date`, `Invoice No.`, `Customer`, `Location`, `Type`, `Code`, `Display Name`, `Expiry`, `redeemtion time`, `Status`, `Total`, `Redemeed`, `Remaining`
- Tipe per kolom (jumlah sel): `Date`: tanggal ISO 613 | `Invoice No.`: int 612, teks 1 | `Customer`: teks 613 | `Location`: teks 613 | `Type`: teks 613 | `Code`: teks 613 | `Display Name`: teks 613 | `Expiry`: timestamp ISO 611, teks 2 | `redeemtion time`: timestamp ISO 613 | `Status`: teks 613 | `Total`: teks 578, desimal(titik) 35 | `Redemeed`: teks 578, desimal(titik) 35 | `Remaining`: teks 578, desimal(titik) 35
- Sampel 5 baris (disamarkan):

```
2026-01-02 | 4186 | A*** A*** Z*** | Kimaya SPA Surabaya | Service Voucher | 04FCMPS6 | S*** V*** (*** F*** T*** M*** 6*** | 2026-02-02 23:59:59 | 2026-01-02 15:13:10 | Expired | 1x | 1x | 0x
2026-01-03 | 4197 | L*** V*** | Kimaya SPA Surabaya | Service Voucher | 1XJ06FBU | S*** V*** (*** L*** M*** P*** U*** 3*** | 2026-06-20 23:59:59 | 2026-01-03 16:38:58 | Expired | 3x | 1x | 0x
2026-01-03 | 4198 | Z*** A*** S*** | Kimaya SPA Surabaya | Service Voucher | UCKT57PJ | S*** V*** (*** S*** T*** M*** 9*** | 2026-01-11 23:59:59 | 2026-01-03 16:40:28 | Expired | 1x | 1x | 0x
2026-01-03 | 4200 | S*** Y*** A*** | Kimaya SPA Surabaya | Service Voucher | WXPCZDAG | S*** V*** (*** S*** S*** B*** S*** 1*** | 2026-01-11 23:59:59 | 2026-01-03 16:51:32 | Expired | 1x | 1x | 0x
2026-01-03 | 4201 | N*** S*** | Kimaya SPA Surabaya | Service Voucher | 1P5XDVSL | S*** V*** (*** L*** M*** P*** U*** 3*** | 2026-01-21 23:59:59 | 2026-01-03 18:24:59 | Expired | 3x | 1x | 0x
```

### vouchersales (2026-01-01 2026-12-31).csv

- Encoding: UTF-8 + BOM; delimiter: `,`; akhir baris: LF; md5: `e59e2518`
- Jenis laporan (dari header): **Penjualan voucher**; peran: **MENTAH**; kunci alami usulan: Code
- Baris data: **721** (header di baris 1); kolom: 13
- Header: `Date`, `Invoice No.`, `Customer`, `Location`, `Type`, `Code`, `Display Name`, `Expiry`, `Status`, `Total Sales`, `Total`, `Redemeed`, `Remaining`
- Ada baris "Total" di dalam data (1), tidak boleh ikut diimpor sebagai transaksi
- Tipe per kolom (jumlah sel): `Date`: tanggal ISO 720 | `Invoice No.`: int 720 | `Customer`: teks 720 | `Location`: teks 720 | `Type`: teks 720 | `Code`: teks 720 | `Display Name`: teks 720 | `Expiry`: timestamp ISO 718, teks 2 | `Status`: teks 720 | `Total Sales`: desimal(titik) 720 | `Total`: teks 677, desimal(titik) 43 | `Redemeed`: teks 677, desimal(titik) 43 | `Remaining`: teks 677, desimal(titik) 43
- Sampel 5 baris (disamarkan):

```
Total Amount |  |  |  |  |  |  |  |  | +50***400 | 7600000 | 4600000 | 3000000
2026-01-02 | 4185 | A*** A*** Z*** | Kimaya SPA Surabaya | Service Voucher | 04FCMPS6 | S*** V*** (*** F*** T*** M*** 6*** | 2026-02-02 23:59:59 | Expired | 0.00 | 1x | 1x | 0x
2026-01-05 | 4216 | I*** A*** | Kimaya SPA Surabaya | Gift Voucher | NASG4FX2 | G*** V*** (*** E*** | 2026-07-05 23:59:59 | Expired | 300000.00 | 300000.00 | 300000.00 | 0.00
2026-01-05 | 4216 | I*** A*** | Kimaya SPA Surabaya | Service Voucher | CYUKIX7S | S*** V*** (*** S*** B*** W*** 1*** | 2026-07-05 23:59:59 | Expired | 280000.00 | 1x | 1x | 0x
2026-01-07 | 4227 | I*** A*** | Kimaya SPA Surabaya | Service Voucher | ERZOXV6T | S*** V*** (*** S*** B*** W*** 1*** | 2026-07-07 23:59:59 | Expired | 280000.00 | 1x | 1x | 0x
```

