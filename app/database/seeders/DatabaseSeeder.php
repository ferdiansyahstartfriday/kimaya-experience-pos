<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use App\Support\Setting;
use App\Support\Voucher;
use Illuminate\Support\Facades\DB;

// Data contoh untuk pengembangan lokal saja. Data asli diisi Admin lewat aplikasi.
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        abort_if(app()->isProduction(), 500, 'Seeder contoh tidak boleh jalan di produksi.');

        // kode, nama, alamat, pajak%, service% (null = nonaktif), inclusive?, aktif?
        foreach ([
            ['SBY', 'Surabaya', 'Jl. Raya Darmo 88', 10, 5, false, true],
            ['MLG', 'Malang', 'Jl. Ijen 21', 10, 5, false, true],
            ['DPS', 'Denpasar', 'Jl. Sunset Road 45', 10, 7, true, true],
            ['JKS', 'Jakarta Selatan', 'Jl. Kemang Raya 12', 11, 5, false, true],
            ['BDG', 'Bandung', 'Jl. Riau 30', 10, null, false, true],
            ['YGY', 'Yogyakarta', 'Jl. Prawirotaman 9', 10, 5, true, true],
            ['SMG', 'Semarang', 'Jl. Pandanaran 77', 10, 5, false, true],
            ['SDA', 'Sidoarjo', 'Jl. Pahlawan 5', null, null, false, true],
            ['GSK', 'Gresik', 'Jl. Dr. Wahidin 14', 10, 5, false, false],
        ] as [$code, $city, $address, $tax, $svc, $inclusive, $active]) {
            DB::table('branches')->updateOrInsert(['code' => $code], [
                'name' => "Kimaya Experience $city", 'address' => "$address, $city", 'opening_hours' => '10.00 - 21.00',
                'tax_enabled' => $tax !== null, 'tax_percent' => $tax ?? 0,
                'service_enabled' => $svc !== null, 'service_percent' => $svc ?? 0,
                'price_mode' => $inclusive ? 'inclusive' : 'exclusive', 'is_active' => $active,
                'created_at' => now(), 'updated_at' => now(),
            ]);
        }
        // metode contoh: [nama, tipe, aktif, kode cabang pembatas (kosong = semua cabang)]
        foreach ([['EDC BCA', 'edc', true, ['SBY', 'MLG', 'DPS', 'JKS', 'BDG', 'YGY']], ['EDC Mandiri', 'edc', true, ['SBY', 'JKS']], ['EDC BRI', 'edc', false, ['DPS']], ['Transfer BCA', 'transfer', true, []]] as [$name, $type, $active, $codes]) {
            DB::table('payment_methods')->updateOrInsert(['name' => $name], ['type' => $type, 'is_active' => $active, 'created_at' => now(), 'updated_at' => now()]);
            $mid = DB::table('payment_methods')->where('name', $name)->value('id');
            DB::table('payment_method_branches')->where('payment_method_id', $mid)->delete();
            foreach ($codes as $c) {
                DB::table('payment_method_branches')->insert(['payment_method_id' => $mid, 'branch_id' => DB::table('branches')->where('code', $c)->value('id')]);
            }
        }

        // tipe diskon contoh: [nama, jenis, nilai, aktif, kode cabang (kosong = semua cabang)]
        foreach ([
            ['Happy Hour Surabaya', 'percent', 10, true, ['SBY']], ['Happy Hour Malang', 'percent', 10, true, ['MLG']], ['Kompensasi', 'percent', 20, true, []],
            ['Diskon Staf', 'percent', 40, true, []], ['Kolaborasi Brand', 'nominal', 50000, true, ['SBY', 'JKS']], ['Promo Lebaran 2026', 'percent', 15, false, []],
        ] as [$name, $type, $value, $active, $codes]) {
            DB::table('discount_types')->updateOrInsert(['name' => $name], ['type' => $type, 'value' => $value, 'all_branches' => ! $codes, 'is_active' => $active, 'created_at' => now(), 'updated_at' => now()]);
            $did = DB::table('discount_types')->where('name', $name)->value('id');
            DB::table('discount_type_branches')->where('discount_type_id', $did)->delete();
            foreach ($codes as $c) {
                DB::table('discount_type_branches')->insert(['discount_type_id' => $did, 'branch_id' => DB::table('branches')->where('code', $c)->value('id')]);
            }
        }

        foreach (['Customer sakit', 'Customer ada acara mendadak', 'Tidak datang tanpa kabar', 'Terapis berhalangan', 'Salah input agenda', 'Hujan / kendala perjalanan', 'Cabang tutup mendadak'] as $i => $name) {
            DB::table('cancellation_reasons')->updateOrInsert(['name' => $name], ['is_active' => $i < 6, 'created_at' => now(), 'updated_at' => now()]);
        }

        // layanan contoh: [nama, kategori, aktif, [[varian, menit, harga dasar, [kode cabang => harga, null = mati di cabang itu]]]]
        foreach ([
            ['Balinese Massage', 'Massage', true, [['Balinese 60', 60, 250000, []], ['Balinese 90', 90, 350000, ['SBY' => 375000]], ['Balinese 120', 120, 450000, ['SBY' => null]]]],
            ['Traditional Massage', 'Massage', true, [['Traditional 60', 60, 220000, []], ['Traditional 90', 90, 310000, []], ['Traditional 120', 120, 400000, []]]],
            ['Lymphatic Massage', 'Massage', true, [['Lymphatic 60', 60, 300000, []], ['Lymphatic 90', 90, 420000, []]]],
            ['Hot Stone Therapy', 'Massage', true, [['Hot Stone 90', 90, 400000, []]]],
            ['Body Scrub', 'Body Care', true, [['Body Scrub 60', 60, 280000, []]]],
            ['Signature Body Wrap', 'Body Care', true, [['Body Wrap 75', 75, 350000, []]]],
            ['Hair Creambath', 'Hair', true, [['Creambath 45', 45, 150000, []]]],
            ['Couple Massage', 'Massage', false, [['Couple 60', 60, 480000, []], ['Couple 90', 90, 680000, []]]],
        ] as [$name, $cat, $active, $variants]) {
            DB::table('service_categories')->insertOrIgnore(['name' => $cat, 'sort_order' => DB::table('service_categories')->count() + 1, 'created_at' => now(), 'updated_at' => now()]);
            DB::table('services')->updateOrInsert(['name' => $name], ['category_id' => DB::table('service_categories')->where('name', $cat)->value('id'), 'is_active' => $active, 'created_at' => now(), 'updated_at' => now()]);
            $sid = DB::table('services')->where('name', $name)->value('id');
            foreach ($variants as [$vname, $min, $base, $perCabang]) {
                DB::table('service_variants')->updateOrInsert(['service_id' => $sid, 'name' => $vname], ['duration_min' => $min, 'base_price' => $base, 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
                $vid = DB::table('service_variants')->where('service_id', $sid)->where('name', $vname)->value('id');
                DB::table('variant_branch_prices')->where('variant_id', $vid)->delete();
                foreach ($perCabang as $code => $price) {
                    DB::table('variant_branch_prices')->insert(['variant_id' => $vid, 'branch_id' => DB::table('branches')->where('code', $code)->value('id'), 'price' => $price, 'is_available' => $price !== null]);
                }
            }
        }

        // terapis contoh: [cabang, nama, HP, aktif, jam per hari Senin..Minggu (A = 10-18, B = 12-21, null = libur rutin)]
        $A = ['10:00', '18:00'];
        $B = ['12:00', '21:00'];
        foreach ([
            ['SBY', 'Laila', '0812 3001 1122', true, [$A, $A, $A, $A, $A, $B, null]],
            ['SBY', 'Rika', '0813 4455 2211', true, [$B, null, $B, $B, $B, $B, $A]],
            ['SBY', 'Sinta', '0857 2233 9900', true, [$A, $A, $A, $A, $A, null, $B]],
            ['SBY', 'Dewi Ayu', '0812 9988 1234', true, [null, $A, $A, $A, $A, $A, $B]],
            ['SBY', 'Wulan', '0878 6655 4433', true, [$B, $B, $B, $B, null, $B, $B]],
            ['SBY', 'Tari', '0821 3344 5566', false, [null, null, null, null, null, null, null]],
            ['SBY', 'Maya', '0812 1100 2233', true, [$A, $A, $A, $A, $A, null, null]],
            ['SBY', 'Citra', '0812 7788 9900', true, [$B, $B, $B, null, $B, $B, $B]],
            ['MLG', 'Putri', '0812 5566 7788', true, [$A, $A, $A, $A, $A, $B, null]],
        ] as [$code, $name, $phone, $active, $week]) {
            DB::table('therapists')->updateOrInsert(['name' => $name], ['branch_id' => DB::table('branches')->where('code', $code)->value('id'), 'phone' => $phone, 'is_active' => $active, 'created_at' => now(), 'updated_at' => now()]);
            $tid = DB::table('therapists')->where('name', $name)->value('id');
            DB::table('therapist_schedules')->where('therapist_id', $tid)->delete();
            foreach ($week as $i => $jam) {
                if ($jam && $active) {
                    DB::table('therapist_schedules')->insert(['therapist_id' => $tid, 'weekday' => $i + 1, 'start_time' => $jam[0], 'end_time' => $jam[1]]);
                }
            }
        }
        foreach ([['Sinta', '2026-11-26', 'cuti', 'Acara keluarga'], ['Laila', '2026-12-04', 'cuti', 'Acara keluarga'], ['Rika', '2026-12-08', 'libur', 'Tukar shift dengan Laila']] as [$name, $date, $kind, $reason]) {
            DB::table('therapist_leaves')->updateOrInsert(['therapist_id' => DB::table('therapists')->where('name', $name)->value('id'), 'date' => $date], ['kind' => $kind, 'reason' => $reason]);
        }

        $id = fn (string $code) => DB::table('branches')->where('code', $code)->value('id');

        foreach ([
            ['Admin Kimaya', 'admin@kimaya.test', 'admin', null, true],
            ['Owner Kimaya', 'owner@kimaya.test', 'owner', null, true],
            ['Nadia Putri', 'cs@kimaya.test', 'cs', $id('SBY'), true],
            ['Fajar Ramadhan', 'fajar@kimaya.test', 'cs', $id('MLG'), true],
            ['Putu Ari', 'putu@kimaya.test', 'cs', $id('DPS'), true],
            ['Yuni Kartika', 'yuni@kimaya.test', 'cs', $id('SBY'), false],
        ] as [$name, $email, $role, $branch, $active]) {
            User::updateOrCreate(['email' => $email], ['name' => $name, 'password' => 'password', 'role' => $role, 'branch_id' => $branch, 'is_active' => $active]);
        }

        // produk contoh: [sku, nama, satuan, harga jual (null = bahan), modal, minimum, stok Surabaya]
        foreach ([
            ['KE-AO-LAV30', 'Aromatherapy Oil Lavender 30 ml', 'botol', 120000, 48000, 12, 0],
            ['KE-MO-FRA1L', 'Massage Oil Frangipani 1 L', 'ml', null, 180, 2000, -200],
            ['KE-BS-COF200', 'Coffee Body Scrub 200 gr', 'pot', 95000, 38000, 10, 3],
            ['KE-EO-LEM10', 'Essential Oil Lemongrass 10 ml', 'botol', 85000, 32000, 10, 4],
            ['KE-BH-GAYO', 'Scrub Gayo Coffee', 'gr', null, 90, 1000, 4250],
            ['KE-NG-MAG', 'Nature Glow - Magnolia Blossom', 'botol', 165000, 70000, 6, 18],
            ['KE-BH-HDK', 'Handuk Sekali Pakai', 'pcs', null, 2500, 100, 140],
            ['KE-BH-AVO', 'Scrub Avocado', 'gr', null, 85, null, 3000],
        ] as [$sku, $name, $unit, $price, $cost, $min, $stokSby]) {
            DB::table('products')->updateOrInsert(['sku' => $sku], ['name' => $name, 'unit' => $unit, 'price' => $price, 'cost' => $cost, 'is_sellable' => $price !== null, 'min_stock' => $min, 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
            $pid = DB::table('products')->where('sku', $sku)->value('id');
            DB::table('product_stocks')->updateOrInsert(['product_id' => $pid, 'branch_id' => $id('SBY')], ['qty' => $stokSby]);
        }

        // Coffee Body Scrub di tiap cabang + riwayat pergerakan di Surabaya (sesuai desain 05b)
        $scrub = DB::table('products')->where('sku', 'KE-BS-COF200')->value('id');
        foreach (['MLG' => 8, 'DPS' => 12, 'JKS' => 0, 'BDG' => 6, 'YGY' => 4, 'SMG' => 0] as $code => $qty) {
            DB::table('product_stocks')->updateOrInsert(['product_id' => $scrub, 'branch_id' => $id($code)], ['qty' => $qty]);
        }
        DB::table('stock_movements')->where('product_id', $scrub)->delete();
        $by = fn (string $email) => DB::table('users')->where('email', $email)->value('id');
        foreach ([ // [waktu UTC, jenis, qty, sisa, email (null = sistem)]
            ['2026-11-18 13:00:00', 'opname', -1, 1, 'admin@kimaya.test'], ['2026-11-20 02:30:00', 'restock', 6, 7, 'admin@kimaya.test'], ['2026-11-21 08:10:00', 'sale', -1, 6, 'cs@kimaya.test'],
            ['2026-11-21 12:40:00', 'void', 1, 7, 'admin@kimaya.test'], ['2026-11-22 04:20:00', 'usage', -1, 6, null], ['2026-11-23 09:05:00', 'sale', -2, 4, 'cs@kimaya.test'], ['2026-11-24 07:32:00', 'sale', -1, 3, 'cs@kimaya.test'],
        ] as [$at, $type, $qty, $sisa, $email]) {
            DB::table('stock_movements')->insert(['product_id' => $scrub, 'branch_id' => $id('SBY'), 'type' => $type, 'qty' => $qty, 'balance' => $sisa, 'user_id' => $email ? $by($email) : null, 'created_at' => $at]);
        }

        // resep contoh: Body Scrub 60 dan Balinese 60 di Surabaya, plus pilihan aroma scrub (sesuai PRD)
        $sku = fn (string $s) => DB::table('products')->where('sku', $s)->value('id');
        $varian = fn (string $n) => DB::table('service_variants')->where('name', $n)->value('id');
        DB::table('service_materials')->delete();
        foreach ([['Balinese 60', 'KE-MO-FRA1L', 30], ['Balinese 60', 'KE-BH-HDK', 1], ['Body Scrub 60', 'KE-BH-HDK', 1], ['Body Scrub 60', 'KE-MO-FRA1L', 15]] as [$v, $p, $q]) {
            DB::table('service_materials')->insert(['variant_id' => $varian($v), 'branch_id' => $id('SBY'), 'product_id' => $sku($p), 'qty' => $q]);
        }
        DB::table('service_option_groups')->delete();
        $svc = DB::table('services')->where('name', 'Body Scrub')->value('id');
        DB::table('service_option_groups')->insert(['service_id' => $svc, 'name' => 'Aroma Scrub']);
        $gid = DB::table('service_option_groups')->where('service_id', $svc)->value('id');
        foreach (['KE-BH-AVO', 'KE-BH-GAYO'] as $p) {
            DB::table('service_option_products')->insert(['group_id' => $gid, 'product_id' => $sku($p), 'qty' => 50]);
        }

        // Magic Card: treatment harga member + benefit ulang tahun (Traditional 60), aturan poin bawaan PRD
        DB::table('member_benefit_services')->delete();
        foreach (['Traditional Massage' => null, 'Balinese Massage' => ['Balinese 60', 'Balinese 90'], 'Lymphatic Massage' => null, 'Body Scrub' => null] as $nama => $v) {
            $sid = DB::table('services')->where('name', $nama)->value('id');
            if ($v === null) {
                DB::table('member_benefit_services')->insert(['service_id' => $sid, 'variant_id' => null]);
            } else {
                foreach ($v as $vn) {
                    DB::table('member_benefit_services')->insert(['service_id' => $sid, 'variant_id' => $varian($vn)]);
                }
            }
        }
        Setting::put('membership', [...Setting::DEFAULTS['membership'], 'birthday_variant_id' => $varian('Traditional 60')]);
        Setting::put('poin', Setting::DEFAULTS['poin']);

        // customer contoh (desain 06): [nama, HP, member_id, saldo poin, kunjungan terakhir, total belanja, jumlah kunjungan, lahir]
        DB::table('point_ledger')->delete();
        DB::table('birthday_claims')->delete();
        DB::table('customers')->delete();
        $hariIni = now('Asia/Jakarta');
        foreach ([
            ['Rina Wijaya', '6281234567890', 'MC-SBY-00418', 1240, '2026-11-24', 8420000, 23, '1990-12-02', 'F', 'Alergi minyak kacang. Suka tekanan medium, ruangan tidak terlalu dingin.'],
            ['Maya Lestari', '6281322119087', 'MC-SBY-00301', 860, '2026-11-24', 5130000, 14, '1988-03-14', 'F', null],
            ['Andre Gunawan', '6285744102231', null, 0, '2026-11-24', 1260000, 4, null, 'M', null],
            ['Sari Dewi', '6281133007782', 'MC-MLG-00112', 2110, '2026-11-24', 12640000, 31, '1985-07-22', 'F', null],
            ['Clara Santoso', '6282177661203', null, 0, '2026-11-24', 700000, 2, null, 'F', null],
            ['Hendra Saputra', '6287812905531', 'MC-DPS-00077', 340, '2026-11-21', 2950000, 9, '1992-01-30', 'M', null],
            ['Wulan Sari', '6281290871122', null, 0, '2026-11-18', 495000, 2, null, 'F', null],
            // ulang tahun 10 hari lalu: jendela benefit sedang aktif
            ['Putri Ayu', '6283855210091', 'MC-SBY-00266', 1575, '2026-11-15', 7310000, 18, $hariIni->copy()->subDays(10)->setYear(1992)->toDateString(), 'F', null],
        ] as $i => [$nama, $hp, $mid, $poin, $kunj, $total, $n, $lahir, $jk, $cat]) {
            $cid = DB::table('customers')->insertGetId(['name' => $nama, 'phone' => $hp, 'gender' => $jk, 'birth_date' => $lahir, 'notes' => $cat, 'member_id' => $mid,
                'member_since' => $mid ? '2025-03-12 03:00:00' : null, 'zenwel_visits' => $n, 'zenwel_total_sales' => $total, 'zenwel_last_visit_at' => \Carbon\Carbon::parse("$kunj 07:00:00")->subMinutes($i * 5)->toDateTimeString(), 'created_at' => now(), 'updated_at' => now()]);
            if ($poin) {
                DB::table('point_ledger')->insert(['customer_id' => $cid, 'type' => 'migration', 'points' => $poin, 'note' => 'Saldo Loyalty Point Zenwel', 'created_at' => now()]);
            }
        }

        // agenda contoh Surabaya, relatif terhadap hari ini (WIB) supaya kalender selalu terisi
        $this->agendaContoh($varian);
        $this->voucherContoh();
    }

    // Template voucher contoh (sesuai desain 04) dan kode gratis untuk dicoba di Kasir dan Cek Voucher
    private function voucherContoh(): void
    {
        $sby = DB::table('branches')->where('code', 'SBY')->value('id');
        $mlg = DB::table('branches')->where('code', 'MLG')->value('id');
        $svc = fn (string $n) => DB::table('services')->where('name', $n)->value('id');
        $var = fn (string $n) => DB::table('service_variants')->where('name', $n)->value('id');
        $admin = User::where('email', 'admin@kimaya.test')->value('id');

        // nama, tipe, nilai, maks, harga jual, hari, [[layanan, varian|null]], [cabang]
        foreach ([
            ['Gift Voucher 200K', 'nominal', 200000, null, 200000, 90, [], []],
            ['Gift Voucher 500K', 'nominal', 500000, null, 475000, 180, [], []],
            ['Free Balinese 60', 'free_treatment', null, null, 225000, 60, [[$svc('Balinese Massage'), $var('Balinese 60')]], []],
            ['Disc 20% Body Care', 'percent', 20, 100000, 50000, 60, [[$svc('Body Scrub'), null], [$svc('Signature Body Wrap'), null]], [$sby, $mlg]],
            ['Kompensasi 100K', 'nominal', 100000, null, null, 30, [], []],
        ] as [$nama, $tipe, $nilai, $maks, $harga, $hari, $layanan, $cabang]) {
            $id = DB::table('voucher_templates')->insertGetId(['name' => $nama, 'type' => $tipe, 'value' => $nilai, 'max_discount' => $maks, 'sell_price' => $harga, 'validity_mode' => 'days', 'validity_days' => $hari,
                'all_branches' => ! $cabang, 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
            foreach ($layanan as [$s, $v]) {
                DB::table('voucher_template_services')->insert(['template_id' => $id, 'service_id' => $s, 'variant_id' => $v]);
            }
            foreach ($cabang as $c) {
                DB::table('voucher_template_branches')->insert(['template_id' => $id, 'branch_id' => $c]);
            }
            if ($harga === null) {
                Voucher::terbit($id, 2, ['source' => 'free', 'user_id' => $admin, 'recipient_name' => 'Hendra Saputra', 'recipient_phone' => '6285711002299', 'reason' => 'Kompensasi keterlambatan']);
            }
        }
    }

    // [hari (0 = hari ini, 1 = besok), jam, customer, status, sumber, [[varian, terapis]], pengingat terkirim (jam WIB atau null)]
    private function agendaContoh(\Closure $varian): void
    {
        DB::table('appointment_logs')->delete();
        DB::table('appointment_items')->delete();
        DB::table('appointments')->delete();
        DB::table('sequences')->delete();

        $sby = DB::table('branches')->where('code', 'SBY')->value('id');
        $cs = User::where('email', 'cs@kimaya.test')->value('id');
        $alasan = DB::table('cancellation_reasons')->where('name', 'Customer sakit')->value('id');
        $urut = ['booked' => 0, 'arrived' => 1, 'in_progress' => 2, 'done' => 3];

        foreach ([
            [0, '10:00', 'Andre Gunawan', 'done', 'walk_in', [['Traditional 90', 'Laila']], null],
            [0, '11:00', 'Maya Lestari', 'done', 'phone', [['Lymphatic 90', 'Dewi Ayu']], null],
            [0, '13:00', 'Rina Wijaya', 'arrived', 'walk_in', [['Traditional 90', 'Rika'], ['Body Scrub 60', 'Rika']], null],
            [0, '14:00', 'Hendra Saputra', 'in_progress', 'wa', [['Balinese 90', 'Laila']], null],
            [0, '15:00', 'Wulan Sari', 'booked', 'phone', [['Creambath 45', 'Wulan']], null],
            [0, '15:30', 'Clara Santoso', 'cancelled', 'wa', [['Hot Stone 90', 'Dewi Ayu']], null],
            [0, '16:30', 'Putri Ayu', 'booked', 'wa', [['Body Wrap 75', 'Maya']], null],
            [1, '10:00', 'Maya Lestari', 'booked', 'wa', [['Balinese 90', 'Laila']], '09.12'],
            [1, '11:30', 'Putri Ayu', 'booked', 'wa', [['Traditional 90', 'Dewi Ayu']], '09.15'],
            [1, '13:00', 'Clara Santoso', 'booked', 'phone', [['Creambath 45', 'Rika']], null],
            [1, '15:00', 'Hendra Saputra', 'booked', 'walk_in', [['Traditional 90', 'Sinta']], null],
        ] as [$hari, $jam, $nama, $status, $sumber, $layanan, $pengingat]) {
            $tgl = now('Asia/Jakarta')->addDays($hari)->toDateString();
            $t = \Carbon\Carbon::parse("$tgl $jam", 'Asia/Jakarta')->utc();
            $mulai = $t->toDateTimeString();

            $id = DB::table('appointments')->insertGetId([
                'number' => \App\Support\Nomor::buat('AG-SBY-'.now('Asia/Jakarta')->format('ymd')), 'branch_id' => $sby,
                'customer_id' => DB::table('customers')->where('name', $nama)->value('id'), 'start_at' => $mulai, 'status' => $status, 'source' => $sumber,
                'cancel_reason_id' => $status === 'cancelled' ? $alasan : null, 'cancelled_by' => $status === 'cancelled' ? $cs : null,
                'confirmation_sent_at' => $sumber === 'wa' ? now() : null,
                'reminder_sent_at' => $pengingat ? \Carbon\Carbon::parse("$tgl $pengingat", 'Asia/Jakarta')->subDay()->utc()->toDateTimeString() : null,
                'created_by' => $cs, 'created_at' => now(), 'updated_at' => now(),
            ]);
            foreach ($layanan as [$v, $terapis]) {
                $vid = $varian($v);
                $akhir = $t->copy()->addMinutes(DB::table('service_variants')->where('id', $vid)->value('duration_min'));
                // layanan yang punya pilihan produk: ambil pilihan pertama
                $opsi = DB::table('service_option_groups as g')->join('service_option_products as p', 'p.group_id', '=', 'g.id')->join('service_variants as sv', 'sv.service_id', '=', 'g.service_id')->where('sv.id', $vid)->orderBy('g.id')->orderBy('p.product_id')->first(['g.id as g', 'p.product_id as p']);
                DB::table('appointment_items')->insert([
                    'appointment_id' => $id, 'variant_id' => $vid, 'therapist_id' => DB::table('therapists')->where('name', $terapis)->value('id'),
                    'options' => $opsi ? json_encode([['group_id' => $opsi->g, 'product_id' => $opsi->p]]) : null, 'start_at' => $t->toDateTimeString(), 'end_at' => $akhir->toDateTimeString(),
                ]);
                $t = $akhir;
            }

            DB::table('appointment_logs')->insert(['appointment_id' => $id, 'status' => 'booked', 'user_id' => $cs, 'created_at' => \Carbon\Carbon::parse($mulai)->subHours(3)]);
            foreach (array_slice(array_keys($urut), 1, $urut[$status] ?? 0) as $k => $s) {
                DB::table('appointment_logs')->insert(['appointment_id' => $id, 'status' => $s, 'user_id' => $cs, 'created_at' => \Carbon\Carbon::parse($mulai)->subMinutes(10 - $k * 10)]);
            }
            if ($status === 'cancelled') {
                DB::table('appointment_logs')->insert(['appointment_id' => $id, 'status' => 'cancelled', 'user_id' => $cs, 'created_at' => \Carbon\Carbon::parse($mulai)->subHour()]);
            }
        }
    }
}
