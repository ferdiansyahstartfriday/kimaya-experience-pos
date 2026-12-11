<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class LayananLengkapiTest extends TestCase
{
    use RefreshDatabase;

    private array $cab = [];
    private int $cat;

    private function layanan(string $cabang, string $nama, array $varian, bool $aktif = true): int
    {
        $s = DB::table('services')->insertGetId(['branch_id' => $this->cab[$cabang], 'category_id' => $this->cat, 'name' => $nama, 'is_active' => $aktif, 'created_at' => now(), 'updated_at' => now()]);
        foreach ($varian as $menit => [$harga, $on]) {
            DB::table('service_variants')->insert(['service_id' => $s, 'name' => "$nama $menit", 'duration_min' => $menit, 'base_price' => $harga, 'is_active' => $on, 'created_at' => now(), 'updated_at' => now()]);
        }

        return $s;
    }

    // harga varian aktif (layanan aktif juga) atau null
    private function harga(string $cabang, string $nama, int $menit): ?int
    {
        $v = DB::selectOne('SELECT v.base_price FROM service_variants v JOIN services s ON s.id = v.service_id WHERE s.branch_id = ? AND s.name = ? AND s.is_active = 1 AND v.duration_min = ? AND v.is_active = 1', [$this->cab[$cabang], $nama, $menit]);

        return $v ? (int) $v->base_price : null;
    }

    private function snapshot(): string
    {
        return md5(json_encode([DB::table('services')->orderBy('id')->get(), DB::table('service_variants')->orderBy('id')->get(), DB::table('service_materials')->orderBy('service_id')->orderBy('product_id')->get()]));
    }

    protected function setUp(): void
    {
        parent::setUp();
        foreach (['A', 'B', 'C', 'TEST'] as $k) {
            $this->cab[$k] = DB::table('branches')->insertGetId(['code' => $k, 'name' => "Kimaya $k", 'created_at' => now(), 'updated_at' => now()]);
        }
        $this->cat = DB::table('service_categories')->insertGetId(['name' => 'Massage', 'created_at' => now(), 'updated_at' => now()]);

        // X: 60 menit ada di A (tarif 100) dan B, C (tarif 200); 90 menit hanya di A
        $this->layanan('A', 'X', [60 => [100, 1], 90 => [150, 1]]);
        $this->layanan('B', 'X', [60 => [200, 1]]);
        $this->layanan('C', 'X', [60 => [200, 1]]);
        // W: di A (100) dan B (200); C belum punya
        $this->layanan('A', 'W', [60 => [100, 1]]);
        $this->layanan('B', 'W', [60 => [200, 1]]);
        // Y: hanya di A, punya bahan
        $y = $this->layanan('A', 'Y', [30 => [50, 1]]);
        $produk = DB::table('products')->insertGetId(['sku' => 'P1', 'name' => 'Minyak', 'unit' => 'ml', 'created_at' => now(), 'updated_at' => now()]);
        DB::table('service_materials')->insert(['service_id' => $y, 'product_id' => $produk, 'qty' => 5, 'is_choice' => 0]);
        // Z: aktif di A (70); di B nonaktif (riwayat) dengan varian nonaktif
        $this->layanan('A', 'Z', [45 => [70, 1]]);
        $this->layanan('B', 'Z', [45 => [0, 0]], false);
    }

    public function test_melengkapi_semua_cabang_dengan_tarif_cabang_yang_paling_mirip_dan_tanpa_menimpa(): void
    {
        $this->artisan('layanan:lengkapi')->assertSuccessful();

        // 90 menit hanya ada di A: B dan C menerima tarif A
        $this->assertSame([150, 150], [$this->harga('B', 'X', 90), $this->harga('C', 'X', 90)]);
        // W di C mengikuti B (tarif 200, mirip dari X 60), bukan A (100)
        $this->assertSame(200, $this->harga('C', 'W', 60));
        // layanan baru + bahannya ikut tersalin
        $this->assertSame([50, 50], [$this->harga('B', 'Y', 30), $this->harga('C', 'Y', 30)]);
        $this->assertSame(1, DB::table('service_materials')->where('service_id', DB::table('services')->where('branch_id', $this->cab['B'])->where('name', 'Y')->value('id'))->count());
        // riwayat nonaktif di B diaktifkan ulang dan harganya mengikuti sumber; C membuat baru
        $this->assertSame([70, 70], [$this->harga('B', 'Z', 45), $this->harga('C', 'Z', 45)]);
        // harga yang sudah ada tidak berubah
        $this->assertSame([100, 200, 200], [$this->harga('A', 'X', 60), $this->harga('B', 'X', 60), $this->harga('C', 'X', 60)]);
        // cabang TEST dilewati
        $this->assertSame(0, DB::table('services')->where('branch_id', $this->cab['TEST'])->count());
    }

    public function test_lewati_tidak_menyebar_layanan_yang_namanya_cocok(): void
    {
        $this->layanan('A', '(New Customer) Pijat', [60 => [99, 1]]);
        $this->artisan('layanan:lengkapi', ['--lewati' => '(New Customer)'])->assertSuccessful();
        $this->assertNull($this->harga('B', '(New Customer) Pijat', 60));
        $this->assertSame(150, $this->harga('B', 'X', 90));   // yang lain tetap disebar
    }

    public function test_dry_run_tidak_menyimpan_dan_perintah_aman_diulang(): void
    {
        $awal = $this->snapshot();
        $this->artisan('layanan:lengkapi --dry-run')->assertSuccessful();
        $this->assertSame($awal, $this->snapshot());

        $this->artisan('layanan:lengkapi')->assertSuccessful();
        $sesudah = $this->snapshot();
        $this->assertNotSame($awal, $sesudah);
        $this->artisan('layanan:lengkapi')->assertSuccessful();
        $this->assertSame($sesudah, $this->snapshot());
    }
}
