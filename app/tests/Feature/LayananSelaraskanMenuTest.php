<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class LayananSelaraskanMenuTest extends TestCase
{
    use RefreshDatabase;

    private function siapkan(): array
    {
        $cab = fn (string $kode) => DB::table('branches')->insertGetId(['code' => $kode, 'name' => $kode, 'kind' => 'outlet', 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
        $aceh = $cab('KMYACH');
        $sby = $cab('KMYSBY');
        $kat = DB::table('service_categories')->insertGetId(['name' => 'Spa', 'sort_order' => 1, 'created_at' => now(), 'updated_at' => now()]);
        $svc = fn (int $b, string $n) => DB::table('services')->insertGetId(['branch_id' => $b, 'category_id' => $kat, 'name' => $n, 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
        $svc($aceh, 'Remove Nail Art');
        $gel = $svc($sby, 'Gel Polish + Cleaning');
        DB::table('service_variants')->insert(['service_id' => $gel, 'name' => 'Gel Polish + Cleaning 60 menit', 'duration_min' => 60, 'base_price' => 200000, 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
        $kiwi = DB::table('products')->insertGetId(['sku' => 'ZW-055', 'name' => 'Creambath Kiwi', 'unit' => 'gr', 'cost' => 0, 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
        foreach ([$aceh, $sby] as $b) {
            $cb = $svc($b, 'Hair Creambath');
            DB::table('service_materials')->insert(['service_id' => $cb, 'product_id' => $kiwi, 'qty' => 40, 'is_choice' => 1]);
        }

        return [$aceh, $sby];
    }

    public function test_selaraskan_menu_menerapkan_perubahan_dan_aman_diulang(): void
    {
        [$aceh] = $this->siapkan();

        $this->artisan('layanan:selaraskan-menu', ['--dry-run' => true])->assertSuccessful();
        $this->assertNull(DB::selectOne("SELECT 1 AS x FROM services WHERE name = 'Marble'"));   // dry-run tidak menyimpan

        $this->artisan('layanan:selaraskan-menu')->assertSuccessful();
        $this->artisan('layanan:selaraskan-menu')->assertSuccessful();   // ulang: tidak menggandakan

        $this->assertSame(1, DB::table('services')->where('branch_id', $aceh)->where('name', 'Ombre / French')->count());
        $v = DB::selectOne("SELECT v.duration_min, v.base_price, v.name FROM service_variants v JOIN services s ON s.id = v.service_id WHERE s.branch_id = ? AND s.name = 'Mask By La Palm'", [$aceh]);
        $this->assertSame([60, 130000, 'Mask By La Palm 60 menit'], [(int) $v->duration_min, (int) $v->base_price, $v->name]);
        $this->assertSame(1, DB::table('services')->where('name', 'Gel Polish + Cleansing')->count());
        $this->assertSame('Gel Polish + Cleansing 60 menit', DB::table('service_variants')->where('base_price', 200000)->value('name'));
        $this->assertSame(1, DB::table('products')->where('name', 'Creambath All Hair Type')->count());
        $this->assertSame(2, DB::table('service_materials')->join('products', 'products.id', '=', 'service_materials.product_id')->where('products.name', 'Creambath All Hair Type')->where('is_choice', 1)->where('qty', 40)->count());
    }
}
