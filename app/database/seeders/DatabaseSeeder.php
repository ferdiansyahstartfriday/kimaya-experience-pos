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
        abort_if(app()->isProduction(), 1, 'Seeder contoh tidak boleh jalan di produksi.');

        foreach ([['SBY', 'Kimaya Experience Surabaya'], ['MLG', 'Kimaya Experience Malang'], ['DPS', 'Kimaya Experience Denpasar']] as [$code, $name]) {
            DB::table('branches')->updateOrInsert(['code' => $code], ['name' => $name, 'created_at' => now(), 'updated_at' => now()]);
        }
        $sby = DB::table('branches')->where('code', 'SBY')->value('id');

        foreach ([['Admin Kimaya', 'admin@kimaya.test', 'admin', null], ['Owner Kimaya', 'owner@kimaya.test', 'owner', null], ['Nadia Putri', 'cs@kimaya.test', 'cs', $sby]] as [$name, $email, $role, $branch]) {
            User::updateOrCreate(['email' => $email], ['name' => $name, 'password' => 'password', 'role' => $role, 'branch_id' => $branch, 'is_active' => true]);
        }
    }
}
