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
            'name' => 'Free Balinese Massage', 'is_active' => true, 'branch_id' => $this->outlet(),
            'variants' => [['kind' => 'voucher', 'voucher_template_id' => $this->tpl, 'duration_min' => 60, 'price' => 200000, 'stock' => 3, 'is_active' => true]],
        ], $o));
    }

    public function test_owner_ditolak_cs_hanya_pesanan_produk_belum_selesai_admin_semuanya(): void
    {
        $cab = $this->outlet();
        $this->actingAs(User::factory()->create(['role' => 'owner']))->get('/toko/pesanan')->assertForbidden();
        $this->actingAs(User::factory()->create(['role' => 'cs', 'branch_id' => $cab]));
        foreach (['/toko/pesanan', '/toko/produk', '/toko/belum-selesai'] as $u) {
            $this->get($u)->assertOk();
        }
        foreach (['/toko/kupon', '/toko/pengaturan'] as $u) {
            $this->get($u)->assertForbidden();   // kupon dan rekening toko hanya Admin
        }
        $this->post('/toko/pengaturan', ['expire_hours' => 5, 'bank' => 'BCA', 'account_no' => '1', 'account_name' => 'X'])->assertForbidden();

        $this->actingAs($this->admin)->get('/toko/pesanan')->assertOk();
        foreach (['/toko/produk', '/toko/kupon', '/toko/belum-selesai', '/toko/pengaturan'] as $u) {
            $this->get($u)->assertOk();
        }
    }

    // CS hanya melihat dan mengelola cabangnya; cabang lain 404, produk CS selalu masuk cabangnya sendiri
    public function test_cs_hanya_menyentuh_cabangnya_sendiri(): void
    {
        $a = $this->outlet('KA');
        $b = $this->outlet('KB');
        $csA = User::factory()->create(['role' => 'cs', 'branch_id' => $a]);
        $this->actingAs($this->admin)->post('/toko/produk', ['branch_id' => $b, 'name' => 'Produk B', 'variants' => [['kind' => 'voucher', 'voucher_template_id' => $this->tpl, 'duration_min' => 60, 'price' => 100000, 'is_active' => true]]])->assertRedirect('/toko/produk');
        $pb = DB::table('shop_products')->first();
        $this->assertSame($b, (int) $pb->branch_id);
        $vb = (int) DB::table('shop_variants')->value('id');
        $o = Toko::pesan(['name' => 'Budi', 'phone' => '081234567890', 'items' => [['variant_id' => $vb, 'qty' => 1]]]);
        $this->assertSame($b, (int) $o->branch_id);

        $this->actingAs($csA);
        $this->get('/toko/pesanan')->assertInertia(fn (Assert $p) => $p->where('orders.total', 0)->where('cabang', $a)->where('branches', []));
        $this->get("/toko/pesanan/{$o->id}")->assertNotFound();
        $this->post("/toko/pesanan/{$o->id}/lunas", ['note' => 'coba'])->assertNotFound();
        $this->post("/toko/pesanan/{$o->id}/batal")->assertNotFound();
        $this->get("/toko/produk/{$pb->id}")->assertNotFound();
        $this->post("/toko/produk/{$pb->id}", ['name' => 'Dibajak', 'variants' => [['kind' => 'voucher', 'voucher_template_id' => $this->tpl, 'price' => 1]]])->assertNotFound();
        $this->get('/toko/produk')->assertInertia(fn (Assert $p) => $p->where('products.total', 0));

        // produk baru CS masuk cabangnya, walau browser mengirim cabang lain
        $this->post('/toko/produk', ['branch_id' => $b, 'name' => 'Produk A', 'variants' => [['kind' => 'voucher', 'voucher_template_id' => $this->tpl, 'duration_min' => 60, 'price' => 100000, 'is_active' => true]]])->assertRedirect('/toko/produk');
        $this->assertSame($a, (int) DB::table('shop_products')->where('name', 'Produk A')->value('branch_id'));
    }

    // CS boleh Lunas manual untuk pesanan cabangnya, dan hanya dengan mutasi bernominal sama; faktur jatuh ke cabang pesanan
    public function test_admin_pilih_cabang_sekali_berlaku_di_semua_tab_toko(): void
    {
        $a = $this->outlet('KA');
        $this->actingAs($this->admin)->get("/toko/pesanan?cabang=$a")->assertInertia(fn (Assert $p) => $p->where('cabang', $a));
        $this->get('/toko/produk')->assertInertia(fn (Assert $p) => $p->where('cabang', $a));
        $this->get('/toko/belum-selesai')->assertInertia(fn (Assert $p) => $p->where('cabang', $a));
        // 0 = kembali ke semua cabang, juga diingat
        $this->get('/toko/produk?cabang=0')->assertInertia(fn (Assert $p) => $p->where('cabang', null));
        $this->get('/toko/pesanan')->assertInertia(fn (Assert $p) => $p->where('cabang', null));
    }

    public function test_cs_lunas_manual_boleh_nominal_beda_dengan_alasan_dan_selisih_diaudit(): void
    {
        $a = $this->outlet('KA');
        $csA = User::factory()->create(['role' => 'cs', 'branch_id' => $a]);
        DB::table('shop_products')->insert(['branch_id' => $a, 'name' => 'Produk A', 'created_at' => now(), 'updated_at' => now()]);
        $v = DB::table('shop_variants')->insertGetId(['product_id' => DB::table('shop_products')->value('id'), 'kind' => 'voucher', 'voucher_template_id' => $this->tpl, 'duration_min' => 60, 'price' => 200000, 'created_at' => now(), 'updated_at' => now()]);
        $o = Toko::pesan(['name' => 'Budi', 'phone' => '081234567890', 'items' => [['variant_id' => $v, 'qty' => 1]]]);
        $mut = fn (string $id, int $jml) => DB::table('moota_mutations')->insertGetId(['bank_id' => 'B', 'moota_id' => $id, 'amount' => $jml, 'mutated_at' => now(), 'business_date' => '2026-11-27', 'raw_payload' => '{}', 'status' => 'unmatched', 'created_at' => now(), 'updated_at' => now()]);
        $salah = $mut('S', $o->payable_total + 500);
        $pas = $mut('P', (int) $o->payable_total);

        // CS melihat semua mutasi bebas, yang nominalnya pas di atas; tombol WA follow-up berisi rincian + total + rekening
        $this->actingAs($csA)->get("/toko/pesanan/{$o->id}")->assertInertia(fn (Assert $p) => $p->has('mutasiBebas', 2)->where('mutasiBebas.0.id', $pas)
            ->where('waPembeli', fn ($u) => str_contains(rawurldecode($u), '1x Produk A') && str_contains(rawurldecode($u), 'Total bayar: Rp'.number_format($o->payable_total, 0, ',', '.')) && str_contains(rawurldecode($u), 'Mohon transfer')));
        // nominal beda: alasan pendek ditolak, alasan jelas diterima dan selisihnya masuk audit
        $this->post("/toko/pesanan/{$o->id}/lunas", ['note' => 'lebih', 'mutation_id' => $salah])->assertSessionHasErrors('note');
        $this->post("/toko/pesanan/{$o->id}/lunas", ['note' => 'Pembeli konfirmasi WA, transfer dibulatkan', 'mutation_id' => $salah])->assertSessionHasNoErrors();
        $this->assertSame(500, json_decode(DB::table('audit_logs')->where('action', 'toko.lunas_manual')->value('new_values'), true)['selisih']);
        $this->assertSame('completed', DB::table('shop_orders')->where('id', $o->id)->value('status'));
        $this->assertSame($a, (int) DB::table('sales')->where('id', DB::table('shop_orders')->where('id', $o->id)->value('sale_id'))->value('branch_id'));
    }

    public function test_satu_pesanan_satu_cabang(): void
    {
        $this->simpanProduk(['branch_id' => $this->outlet('KA')]);
        $this->simpanProduk(['name' => 'Lain', 'branch_id' => $this->outlet('KB')]);
        [$x, $y] = array_map('intval', DB::table('shop_variants')->orderBy('id')->pluck('id')->all());
        $this->expectException(\Illuminate\Validation\ValidationException::class);
        Toko::pesan(['name' => 'Budi', 'phone' => '081234567890', 'items' => [['variant_id' => $x, 'qty' => 1], ['variant_id' => $y, 'qty' => 1]]]);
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

    public function test_varian_gift_voucher_harganya_harus_dalam_batas_nominal_template(): void
    {
        $gift = DB::table('voucher_templates')->insertGetId(['name' => 'Gift', 'type' => 'gift', 'min_amount' => 100000, 'max_amount' => 1000000, 'validity_mode' => 'days', 'validity_days' => 365, 'all_branches' => 1, 'is_active' => 1, 'created_at' => now(), 'updated_at' => now()]);
        $varian = fn (int $harga) => ['variants' => [['kind' => 'voucher', 'voucher_template_id' => $gift, 'price' => $harga, 'is_active' => true]]];
        $this->simpanProduk($varian(50000))->assertSessionHasErrors('variants.0.price');
        $this->simpanProduk($varian(2000000))->assertSessionHasErrors('variants.0.price');
        $this->simpanProduk($varian(500000))->assertSessionDoesntHaveErrors();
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
