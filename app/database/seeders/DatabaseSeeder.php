<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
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
    }
}
