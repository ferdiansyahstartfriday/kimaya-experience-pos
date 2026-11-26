<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class LayananTest extends TestCase
{
    use RefreshDatabase;

    private int $a;
    private int $b;

    protected function setUp(): void
    {
        parent::setUp();
        foreach (['a' => 'AAA', 'b' => 'BBB'] as $k => $code) {
            $this->$k = DB::table('branches')->insertGetId(['code' => $code, 'name' => "Kimaya Experience $code", 'created_at' => now(), 'updated_at' => now()]);
        }
    }

    private function as(string $role): static
    {
        return $this->actingAs(User::factory()->create(['role' => $role]));
    }

    private function buat(string $name = 'Balinese Massage', string $cat = 'Massage'): int
    {
        $this->post('/pengaturan/layanan', ['name' => $name, 'category' => $cat, 'is_active' => true])->assertSessionHasNoErrors();

        return (int) DB::table('services')->where('name', $name)->value('id');
    }

    private function varian(array $o = []): array
    {
        return array_merge(['name' => 'Balinese 60', 'duration_min' => 60, 'base_price' => 250000, 'is_active' => true, 'prices' => []], $o);
    }

    public function test_layanan_baru_membuat_kategori_sekali_dan_memakai_ulang_yang_ada(): void
    {
        $this->as('admin');
        $id = $this->buat();
        $this->buat('Traditional Massage', 'Massage');
        $this->buat('Hair Creambath', 'Hair');
        $this->assertSame(['Massage', 'Hair'], DB::table('service_categories')->orderBy('sort_order')->pluck('name')->all());
        $this->post('/pengaturan/layanan', ['name' => 'balinese massage', 'category' => 'Massage'])->assertSessionHasErrors('name'); // nama unik
        $this->put("/pengaturan/layanan/$id", ['name' => 'Balinese Massage', 'category' => 'Hair', 'is_active' => false])->assertSessionHasNoErrors();
        $svc = DB::table('services')->find($id);
        $this->assertSame([0, 'Hair'], [(int) $svc->is_active, DB::table('service_categories')->where('id', $svc->category_id)->value('name')]);
    }

    public function test_harga_cabang_hanya_disimpan_bila_menyimpang_dan_ditampilkan_sesuai_cabang(): void
    {
        $this->as('admin');
        $sid = $this->buat();
        $this->post("/pengaturan/layanan/$sid/varian", $this->varian(['prices' => [
            ['branch_id' => $this->a, 'price' => '375000', 'is_available' => true],
            ['branch_id' => $this->b, 'price' => '', 'is_available' => true], // ikut harga dasar: tidak disimpan
        ]]))->assertSessionHasNoErrors();
        $vid = DB::table('service_variants')->value('id');
        $this->assertSame(1, DB::table('variant_branch_prices')->count());

        $this->get("/pengaturan/layanan?id=$sid&cabang={$this->a}")->assertInertia(fn ($p) => $p->where('variants.rows.0.price_here', 375000)->where('variants.rows.0.available_here', 1));
        $this->get("/pengaturan/layanan?id=$sid&cabang={$this->b}")->assertInertia(fn ($p) => $p->where('variants.rows.0.price_here', null)->where('variants.rows.0.available_here', 1));

        // matikan di cabang B, harga A dihapus (kosong)
        $this->put("/pengaturan/varian/$vid", $this->varian(['prices' => [
            ['branch_id' => $this->a, 'price' => '', 'is_available' => true],
            ['branch_id' => $this->b, 'price' => '', 'is_available' => false],
        ]]))->assertSessionHasNoErrors();
        $this->assertSame([[$this->b, null, 0]], DB::table('variant_branch_prices')->get()->map(fn ($r) => [$r->branch_id, $r->price, (int) $r->is_available])->all());
        $this->get("/pengaturan/layanan?id=$sid&cabang={$this->b}")->assertInertia(fn ($p) => $p->where('variants.rows.0.available_here', 0));
    }

    public function test_validasi_varian_nama_unik_per_layanan_durasi_harga_dan_cabang(): void
    {
        $this->as('admin');
        $s1 = $this->buat();
        $s2 = $this->buat('Traditional Massage');
        $this->post("/pengaturan/layanan/$s1/varian", $this->varian())->assertSessionHasNoErrors();
        $this->post("/pengaturan/layanan/$s1/varian", $this->varian(['name' => 'balinese 60']))->assertSessionHasErrors('name');
        $this->post("/pengaturan/layanan/$s2/varian", $this->varian())->assertSessionHasNoErrors(); // nama sama di layanan lain boleh
        $this->post("/pengaturan/layanan/$s1/varian", $this->varian(['name' => 'X', 'duration_min' => 0]))->assertSessionHasErrors('duration_min');
        $this->post("/pengaturan/layanan/$s1/varian", $this->varian(['name' => 'X', 'base_price' => -1]))->assertSessionHasErrors('base_price');
        $this->post("/pengaturan/layanan/$s1/varian", $this->varian(['name' => 'X', 'prices' => [['branch_id' => 9999, 'price' => '1']]]))->assertSessionHasErrors('prices.0.branch_id');
        $this->post("/pengaturan/layanan/$s1/varian", $this->varian(['name' => 'X', 'prices' => [['branch_id' => $this->a, 'price' => 'abc']]]))->assertSessionHasErrors('prices.0.price');
        $this->post('/pengaturan/layanan/9999/varian', $this->varian())->assertNotFound();
        $this->assertSame(2, DB::table('service_variants')->count());
    }

    public function test_hapus_varian_ikut_menghapus_harga_cabang(): void
    {
        $this->as('admin');
        $sid = $this->buat();
        $this->post("/pengaturan/layanan/$sid/varian", $this->varian(['prices' => [['branch_id' => $this->a, 'price' => '1', 'is_available' => true]]]));
        $vid = DB::table('service_variants')->value('id');
        $this->delete("/pengaturan/varian/$vid")->assertSessionHasNoErrors();
        $this->assertSame(0, DB::table('service_variants')->count() + DB::table('variant_branch_prices')->count());
    }

    public function test_daftar_cari_halaman_dan_pilihan_layanan(): void
    {
        $this->as('admin');
        foreach (range(1, 10) as $i) {
            $this->buat("Layanan $i", 'Massage');
        }
        // urut nama: "Layanan 1" lalu "Layanan 10", dst.
        $this->get('/pengaturan/layanan')->assertInertia(fn ($p) => $p->where('services.total', 10)->where('services.per', 8)->where('service.name', 'Layanan 1'));
        $this->get('/pengaturan/layanan?q=Layanan 10')->assertInertia(fn ($p) => $p->where('services.total', 1)->where('service.name', 'Layanan 10'));
        $id = DB::table('services')->where('name', 'Layanan 5')->value('id');
        $this->get("/pengaturan/layanan?id=$id")->assertInertia(fn ($p) => $p->where('service.name', 'Layanan 5'));
        $this->get('/pengaturan/layanan?id=9999')->assertInertia(fn ($p) => $p->where('service.name', 'Layanan 1')); // id tak valid: kembali ke yang pertama
    }

    public function test_tanpa_layanan_halaman_tetap_terbuka_owner_hanya_lihat_cs_ditolak(): void
    {
        $this->as('owner')->get('/pengaturan/layanan')->assertOk()->assertInertia(fn ($p) => $p->where('service', null));
        $this->post('/pengaturan/layanan', ['name' => 'X', 'category' => 'Y'])->assertForbidden();
        $this->put('/pengaturan/varian/1', $this->varian())->assertForbidden();
        $this->delete('/pengaturan/varian/1')->assertForbidden();
        $this->as('cs')->get('/pengaturan/layanan')->assertForbidden();
        $this->assertSame(0, DB::table('services')->count());
    }
}
