<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class LayananBandingTest extends TestCase
{
    use RefreshDatabase;

    // menu "standar" (Surabaya): Traditional Massage 60 = 180.000, 90 = 250.000, 120 = 310.000
    public function test_banding_melaporkan_selisih_tanpa_mengubah_data(): void
    {
        $cab = DB::table('branches')->insertGetId(['code' => 'KMYSBY', 'name' => 'Kimaya Surabaya', 'kind' => 'outlet', 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
        $kat = DB::table('service_categories')->insertGetId(['name' => 'Spa', 'sort_order' => 1, 'created_at' => now(), 'updated_at' => now()]);
        $svc = fn (string $n, bool $on = true) => DB::table('services')->insertGetId(['branch_id' => $cab, 'category_id' => $kat, 'name' => $n, 'is_active' => $on, 'created_at' => now(), 'updated_at' => now()]);
        $var = fn (int $s, int $m, int $h, bool $on = true) => DB::table('service_variants')->insert(['service_id' => $s, 'name' => "$m menit", 'duration_min' => $m, 'base_price' => $h, 'is_active' => $on, 'created_at' => now(), 'updated_at' => now()]);

        $t = $svc('Traditional Massage');
        $var($t, 60, 180000);   // cocok
        $var($t, 90, 240000);   // harga beda
        $var($t, 45, 100000);   // tidak ada di menu
        $s = $svc('Signature Body Mask', false);   // ada tapi nonaktif
        $var($s, 60, 280000);
        $svc('Layanan Khusus Sendiri');            // tidak ada di menu
        $var($svc('Hair Removal Treatment Legs'), 30, 310000);   // menu "Full Legs" 30 mnt 310.000: nama beda, harga cocok
        $sebelum = DB::table('service_variants')->count();

        $this->artisan('layanan:banding', ['--cabang' => ['KMYSBY']])
            ->expectsOutputToContain('Traditional Massage 90 mnt | menu 250.000 | POS 240.000')
            ->expectsOutputToContain('Traditional Massage 120 mnt')
            ->expectsOutputToContain('Traditional Massage 45 mnt')
            ->expectsOutputToContain('Signature Body Mask | menu - | POS - | ada di POS tapi NONAKTIF')
            ->expectsOutputToContain('Layanan Khusus Sendiri')
            ->expectsOutputToContain('Full Legs 30 mnt | menu 310.000 | POS 310.000 | di POS bernama: Hair Removal Treatment Legs')
            ->doesntExpectOutputToContain('Traditional Massage 60 mnt | menu 180.000')
            ->assertSuccessful();

        $this->assertSame($sebelum, DB::table('service_variants')->count());   // hanya baca
    }
}
