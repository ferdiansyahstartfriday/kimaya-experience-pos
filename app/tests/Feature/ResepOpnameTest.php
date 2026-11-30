<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\Stok;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ResepOpnameTest extends TestCase
{
    use RefreshDatabase;

    private int $a;
    private int $b;
    private int $svc;
    private int $var;
    private int $minyak;
    private int $handuk;

    protected function setUp(): void
    {
        parent::setUp();
        foreach (['a' => 'AAA', 'b' => 'BBB'] as $k => $code) {
            $this->$k = DB::table('branches')->insertGetId(['code' => $code, 'name' => "Kimaya Experience $code", 'created_at' => now(), 'updated_at' => now()]);
        }
        $cat = DB::table('service_categories')->insertGetId(['name' => 'Body', 'sort_order' => 1, 'created_at' => now(), 'updated_at' => now()]);
        $this->svc = DB::table('services')->insertGetId(['category_id' => $cat, 'name' => 'Body Scrub', 'is_active' => 1, 'created_at' => now(), 'updated_at' => now()]);
        $this->var = DB::table('service_variants')->insertGetId(['service_id' => $this->svc, 'name' => 'Body Scrub 60', 'duration_min' => 60, 'base_price' => 300000, 'is_active' => 1, 'created_at' => now(), 'updated_at' => now()]);
        $this->minyak = $this->produk('MINYAK', 'Minyak Pijat', 'ml');
        $this->handuk = $this->produk('HANDUK', 'Handuk Sekali Pakai', 'pcs');
    }

    private function produk(string $sku, string $name, string $unit, int $aktif = 1): int
    {
        return DB::table('products')->insertGetId(['sku' => $sku, 'name' => $name, 'unit' => $unit, 'is_sellable' => 0, 'cost' => 100, 'is_active' => $aktif, 'created_at' => now(), 'updated_at' => now()]);
    }

    private function as(string $role, ?int $branch = null): User
    {
        $u = User::factory()->create(['role' => $role, 'branch_id' => $branch]);
        $this->actingAs($u);

        return $u;
    }

    private function bahan(int $product, int $qty = 30, ?int $branch = null)
    {
        return $this->post("/layanan/{$this->svc}/bahan", ['branch_id' => $branch ?? $this->a, 'variant_id' => $this->var, 'product_id' => $product, 'qty' => $qty]);
    }

    public function test_resep_bahan_tambah_ubah_hapus_dan_tampil_di_halaman_layanan(): void
    {
        $this->as('admin');
        $this->bahan($this->minyak)->assertSessionHasNoErrors();
        $this->bahan($this->handuk, 1)->assertSessionHasNoErrors();

        $this->get("/layanan?id={$this->svc}&cabang={$this->a}")->assertInertia(fn (Assert $p) => $p
            ->where('materials.total', 2)->where('variantList.0.name', 'Body Scrub 60'));
        // cabang lain belum punya resep
        $this->get("/layanan?id={$this->svc}&cabang={$this->b}")->assertInertia(fn (Assert $p) => $p->where('materials.total', 0));

        $id = DB::table('service_materials')->where('product_id', $this->minyak)->value('id');
        $this->put("/bahan/$id", ['variant_id' => $this->var, 'product_id' => $this->minyak, 'qty' => 45])->assertSessionHasNoErrors();
        $this->assertSame(45, (int) DB::table('service_materials')->where('id', $id)->value('qty'));

        $this->delete("/bahan/$id");
        $this->assertDatabaseMissing('service_materials', ['id' => $id]);
    }

    public function test_resep_bahan_validasi_ganda_nonaktif_dan_jumlah(): void
    {
        $this->as('admin');
        $this->bahan($this->minyak)->assertSessionHasNoErrors();
        $this->bahan($this->minyak)->assertSessionHasErrors('product_id');          // bahan sama di varian+cabang sama
        $this->bahan($this->minyak, 20, $this->b)->assertSessionHasNoErrors();      // cabang lain boleh
        $this->bahan($this->handuk, 0)->assertSessionHasErrors('qty');
        $mati = $this->produk('MATI', 'Produk Mati', 'pcs', 0);
        $this->bahan($mati)->assertSessionHasErrors('product_id');
        $this->assertSame(2, DB::table('service_materials')->count());
    }

    public function test_produk_yang_dipakai_resep_tidak_bisa_dihapus(): void
    {
        $this->as('admin');
        $this->bahan($this->minyak);
        $this->delete("/produk/{$this->minyak}")->assertSessionHasErrors('hapus');
        $this->assertDatabaseHas('products', ['id' => $this->minyak]);
    }

    public function test_salin_resep_ke_cabang_lain_mengganti_resep_lama(): void
    {
        $this->as('admin');
        $this->bahan($this->minyak, 30, $this->a);
        $this->bahan($this->handuk, 1, $this->a);
        $this->bahan($this->handuk, 9, $this->b); // akan diganti

        $this->post("/layanan/{$this->svc}/resep/salin", ['from' => $this->a, 'to' => [$this->b]])->assertSessionHasNoErrors();
        $this->assertSame(2, DB::table('service_materials')->where('branch_id', $this->b)->count());
        $this->assertSame(1, (int) DB::table('service_materials')->where(['branch_id' => $this->b, 'product_id' => $this->handuk])->value('qty'));

        // asal kosong ditolak, tujuan = asal ditolak
        $this->post("/layanan/{$this->svc}/resep/salin", ['from' => $this->a, 'to' => [$this->a]])->assertSessionHasErrors('to.0');
        DB::table('service_materials')->where('branch_id', $this->a)->delete();
        $this->post("/layanan/{$this->svc}/resep/salin", ['from' => $this->a, 'to' => [$this->b]])->assertSessionHasErrors('from');
    }

    public function test_grup_pilihan_produk_buat_ubah_hapus(): void
    {
        $this->as('admin');
        $this->post("/layanan/{$this->svc}/grup", ['name' => 'Aroma Scrub', 'items' => [['product_id' => $this->minyak, 'qty' => 50], ['product_id' => $this->handuk, 'qty' => 2]]])->assertSessionHasNoErrors();
        $gid = (int) DB::table('service_option_groups')->value('id');
        $this->assertSame(2, DB::table('service_option_products')->where('group_id', $gid)->count());

        $this->get("/layanan?id={$this->svc}")->assertInertia(fn (Assert $p) => $p->where('groups.0.name', 'Aroma Scrub')->has('groups.0.items', 2));

        $this->put("/grup/$gid", ['name' => 'Aroma', 'items' => [['product_id' => $this->minyak, 'qty' => 60]]])->assertSessionHasNoErrors();
        $this->assertSame(1, DB::table('service_option_products')->where('group_id', $gid)->count());
        $this->assertSame('Aroma', DB::table('service_option_groups')->where('id', $gid)->value('name'));

        // nama ganda dalam satu layanan, produk ganda, kosong
        $this->post("/layanan/{$this->svc}/grup", ['name' => 'Aroma', 'items' => [['product_id' => $this->minyak, 'qty' => 1]]])->assertSessionHasErrors('name');
        $this->post("/layanan/{$this->svc}/grup", ['name' => 'Lain', 'items' => [['product_id' => $this->minyak, 'qty' => 1], ['product_id' => $this->minyak, 'qty' => 2]]])->assertSessionHasErrors('items.0.product_id');
        $this->post("/layanan/{$this->svc}/grup", ['name' => 'Lain', 'items' => []])->assertSessionHasErrors('items');

        $this->delete("/grup/$gid");
        $this->assertSame(0, DB::table('service_option_products')->count());
    }

    public function test_opname_mencatat_selisih_dan_stok_mengikuti_hasil_hitung(): void
    {
        $admin = $this->as('admin');
        Stok::ubah($this->minyak, $this->a, 'restock', 1000, $admin->id, null, now());
        Stok::ubah($this->handuk, $this->a, 'restock', 50, $admin->id, null, now());

        $this->post('/produk/opname', ['branch_id' => $this->a, 'note' => 'Akhir bulan', 'items' => [
            ['product_id' => $this->minyak, 'qty' => 940],   // selisih -60
            ['product_id' => $this->handuk, 'qty' => 50],    // cocok, tidak dicatat
        ]])->assertRedirect("/produk/pergerakan?cabang={$this->a}&jenis=opname");

        $this->assertSame(940, (int) DB::table('product_stocks')->where(['product_id' => $this->minyak, 'branch_id' => $this->a])->value('qty'));
        $m = DB::table('stock_movements')->where('type', 'opname')->get();
        $this->assertCount(1, $m);
        $this->assertSame(-60, (int) $m[0]->qty);
        $this->assertSame(940, (int) $m[0]->balance);
        $this->assertSame('Akhir bulan', $m[0]->note);

        // produk yang belum punya baris stok dihitung 5: selisih +5 dari 0
        $baru = $this->produk('BARU', 'Produk Baru', 'pcs');
        $this->post('/produk/opname', ['branch_id' => $this->a, 'items' => [['product_id' => $baru, 'qty' => 5]]]);
        $this->assertSame(5, (int) DB::table('product_stocks')->where('product_id', $baru)->value('qty'));
    }

    public function test_opname_validasi_dan_owner_ditolak(): void
    {
        $this->as('admin');
        $this->post('/produk/opname', ['branch_id' => $this->a, 'items' => [['product_id' => $this->minyak, 'qty' => -1]]])->assertSessionHasErrors('items.0.qty');
        $this->post('/produk/opname', ['branch_id' => $this->a, 'items' => [['product_id' => $this->minyak, 'qty' => 1], ['product_id' => $this->minyak, 'qty' => 2]]])->assertSessionHasErrors('items.0.product_id');
        $this->post('/produk/opname', ['branch_id' => $this->a, 'items' => []])->assertSessionHasErrors('items');
        $this->post('/produk/opname', ['items' => [['product_id' => $this->minyak, 'qty' => 1]]])->assertSessionHasErrors('branch_id');   // Admin wajib memilih cabang
        $this->assertSame(0, DB::table('stock_movements')->count());

        $this->as('owner');
        $this->get('/produk/opname')->assertForbidden();
        $this->post('/produk/opname', ['branch_id' => $this->a, 'items' => [['product_id' => $this->minyak, 'qty' => 1]]])->assertForbidden();
    }

    public function test_cs_opname_hanya_di_cabangnya_sendiri(): void
    {
        $admin = $this->as('admin');
        Stok::ubah($this->minyak, $this->a, 'restock', 100, $admin->id, null, now());
        Stok::ubah($this->minyak, $this->b, 'restock', 100, $admin->id, null, now());

        $this->as('cs', $this->a);
        $this->get('/produk/opname')->assertOk();
        // CS cabang A mencoba mengirim cabang B: isian diabaikan, yang berubah tetap cabang A
        $this->post('/produk/opname', ['branch_id' => $this->b, 'items' => [['product_id' => $this->minyak, 'qty' => 70]]])->assertRedirect("/produk/pergerakan?cabang={$this->a}&jenis=opname");
        $this->assertSame(70, (int) DB::table('product_stocks')->where(['product_id' => $this->minyak, 'branch_id' => $this->a])->value('qty'));
        $this->assertSame(100, (int) DB::table('product_stocks')->where(['product_id' => $this->minyak, 'branch_id' => $this->b])->value('qty'));
        // CS tetap tidak boleh mengubah produk atau harga
        $this->put("/produk/{$this->minyak}", ['sku' => 'X', 'name' => 'X', 'unit' => 'ml', 'cost' => 1])->assertForbidden();
    }

    public function test_pergerakan_global_filter_jenis_cari_dan_batas_cabang_cs(): void
    {
        $admin = $this->as('admin');
        Stok::ubah($this->minyak, $this->a, 'restock', 100, $admin->id, null, now());
        Stok::ubah($this->minyak, $this->a, 'usage', -30, null, null, now());
        Stok::ubah($this->handuk, $this->a, 'restock', 10, $admin->id, null, now());
        Stok::ubah($this->handuk, $this->b, 'restock', 7, $admin->id, null, now());

        $this->get("/produk/pergerakan?cabang={$this->a}")->assertInertia(fn (Assert $p) => $p->where('movements.total', 3));
        $this->get("/produk/pergerakan?cabang={$this->a}&jenis=usage")->assertInertia(fn (Assert $p) => $p->where('movements.total', 1)->where('movements.rows.0.by_name', 'Sistem'));
        $this->get("/produk/pergerakan?cabang={$this->a}&q=Handuk")->assertInertia(fn (Assert $p) => $p->where('movements.total', 1));

        $this->as('cs', $this->b);
        $this->get("/produk/pergerakan?cabang={$this->a}")->assertInertia(fn (Assert $p) => $p->where('cabang', $this->b)->where('movements.total', 1));
    }
}
