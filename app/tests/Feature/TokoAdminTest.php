<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\Toko;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

// Menu Toko Online (Admin): akses, produk dengan varian, kupon, pesanan, lunas manual dan pengaturan.
class TokoAdminTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected int $tpl;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-11-27 03:00:00');
        $this->admin = User::factory()->create(['role' => 'admin']);
        $this->tpl = DB::table('voucher_templates')->insertGetId(['name' => 'Free Balinese', 'type' => 'free_treatment', 'sell_price' => 200000, 'validity_mode' => 'days', 'validity_days' => 90, 'all_branches' => 1, 'is_active' => 1, 'created_at' => now(), 'updated_at' => now()]);
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    protected function simpanProduk(array $o = [])
    {
        return $this->actingAs($this->admin)->post('/toko/produk', array_merge([
            'name' => 'Free Balinese Massage', 'is_active' => true,
            'variants' => [['kind' => 'voucher', 'voucher_template_id' => $this->tpl, 'duration_min' => 60, 'price' => 200000, 'stock' => 3, 'is_active' => true]],
        ], $o));
    }

    public function test_hanya_admin_boleh_masuk(): void
    {
        foreach (['cs', 'owner'] as $role) {
            $this->actingAs(User::factory()->create(['role' => $role, 'branch_id' => DB::table('branches')->insertGetId(['code' => strtoupper(substr($role, 0, 3)), 'name' => $role, 'created_at' => now(), 'updated_at' => now()])]))->get('/toko/pesanan')->assertForbidden();
        }
        $this->actingAs($this->admin)->get('/toko/pesanan')->assertOk();
        $this->get('/toko/produk')->assertOk();
        $this->get('/toko/kupon')->assertOk();
        $this->get('/toko/belum-selesai')->assertOk();
        $this->get('/toko/pengaturan')->assertOk();
    }

    public function test_produk_tersimpan_dengan_varian_dan_varian_terjual_hanya_dinonaktifkan(): void
    {
        $this->simpanProduk()->assertRedirect('/toko/produk');
        $p = DB::table('shop_products')->first();
        $v = DB::table('shop_variants')->where('product_id', $p->id)->first();
        $this->assertSame(60, (int) $v->duration_min);

        // varian terjual lalu dihapus dari form: nonaktif, bukan terhapus (FK RESTRICT menjaga riwayat)
        $o = Toko::pesan(['name' => 'Budi', 'phone' => '081234567890', 'items' => [['variant_id' => $v->id, 'qty' => 1]]]);
        $this->post("/toko/produk/{$p->id}", ['name' => 'Free Balinese Massage', 'variants' => [['kind' => 'voucher', 'voucher_template_id' => $this->tpl, 'duration_min' => 90, 'price' => 300000, 'is_active' => true]]])->assertSessionHasNoErrors();
        $this->assertSame(0, (int) DB::table('shop_variants')->where('id', $v->id)->value('is_active'));
        $this->assertSame(2, DB::table('shop_variants')->where('product_id', $p->id)->count());
        $this->assertNotNull($o->id);
    }

    public function test_varian_tanpa_harga_atau_tanpa_template_ditolak(): void
    {
        $this->simpanProduk(['variants' => [['kind' => 'voucher', 'voucher_template_id' => $this->tpl, 'price' => '']]])->assertSessionHasErrors('variants.0.price');
        $this->simpanProduk(['variants' => [['kind' => 'voucher', 'price' => 1000]]])->assertSessionHasErrors('variants.0.voucher_template_id');
        $this->assertSame(0, DB::table('shop_products')->count());
    }

    public function test_kupon_kode_unik_dan_persen_maksimal_100(): void
    {
        $this->actingAs($this->admin)->post('/toko/kupon', ['code' => 'hemat', 'type' => 'percent', 'value' => 10])->assertSessionHasNoErrors();
        $this->assertSame('HEMAT', DB::table('shop_coupons')->value('code'));
        $this->post('/toko/kupon', ['code' => 'HEMAT', 'type' => 'nominal', 'value' => 5000])->assertSessionHasErrors('code');
        $this->post('/toko/kupon', ['code' => 'GILA', 'type' => 'percent', 'value' => 150])->assertSessionHasErrors('value');
    }

    public function test_lunas_manual_lewat_http_dan_detail_pesanan(): void
    {
        $this->simpanProduk();
        $v = DB::table('shop_variants')->value('id');
        $o = Toko::pesan(['name' => 'Budi', 'phone' => '081234567890', 'items' => [['variant_id' => $v, 'qty' => 1]]]);
        $this->actingAs($this->admin)->post("/toko/pesanan/{$o->id}/lunas", ['note' => ''])->assertSessionHasErrors('note');
        $this->post("/toko/pesanan/{$o->id}/lunas", ['note' => 'BCA 27 Nov 10.05'])->assertSessionHasNoErrors();
        $this->get("/toko/pesanan/{$o->id}")->assertInertia(fn (Assert $p) => $p->where('o.status', 'completed')->has('kode', 1));
        $this->get('/toko/pesanan?status=completed')->assertInertia(fn (Assert $p) => $p->where('orders.total', 1));
    }

    public function test_pengaturan_tersimpan_dan_dipakai_batas_bayar(): void
    {
        $this->actingAs($this->admin)->post('/toko/pengaturan', ['expire_hours' => 5, 'bank' => 'BCA', 'account_no' => '123', 'account_name' => 'PT Kimaya'])->assertSessionHasNoErrors();
        $this->assertSame(5, Toko::atur()['expire_hours']);
    }

    // Penjaga: tiap menu utama di sidebar Admin harus membuka halaman sungguhan, bukan placeholder 'Segera'
    // (dulu /toko tertimpa rute placeholder karena lupa masuk daftar pengecualian di routes/web.php).
    public function test_menu_sidebar_admin_bukan_halaman_segera(): void
    {
        $this->actingAs($this->admin);
        foreach (config('permissions.menus') as $key => $menu) {
            if (! in_array('admin', $menu['roles'], true)) {
                continue;
            }
            $r = $this->get($menu['path']);
            if ($r->isRedirect()) {
                $r = $this->get($r->headers->get('Location'));
            }
            $r->assertOk();
            $this->assertNotSame('Segera', $r->viewData('page')['component'], "menu $key masih placeholder");
        }
    }
}
