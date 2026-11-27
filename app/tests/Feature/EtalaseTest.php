<?php

namespace Tests\Feature;

use App\Support\Toko;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

// Etalase publik: pembeli tanpa login. Harga dari server, token menjaga halaman pesanan, kode voucher hanya tampil setelah lunas.
class EtalaseTest extends TestCase
{
    use RefreshDatabase;

    protected int $v;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-11-27 03:00:00');
        $tpl = DB::table('voucher_templates')->insertGetId(['name' => 'Free Balinese', 'type' => 'free_treatment', 'sell_price' => 200000, 'validity_mode' => 'days', 'validity_days' => 90, 'all_branches' => 1, 'is_active' => 1, 'created_at' => now(), 'updated_at' => now()]);
        $p = DB::table('shop_products')->insertGetId(['name' => 'Free Balinese Massage', 'created_at' => now(), 'updated_at' => now()]);
        $this->v = DB::table('shop_variants')->insertGetId(['product_id' => $p, 'kind' => 'voucher', 'voucher_template_id' => $tpl, 'duration_min' => 60, 'price' => 200000, 'stock' => 2, 'created_at' => now(), 'updated_at' => now()]);
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    public function test_katalog_produk_dan_checkout_memakai_harga_server(): void
    {
        $this->get('/etalase')->assertOk()->assertInertia(fn (Assert $p) => $p->has('products', 1)->where('products.0.dari', 200000));
        $this->get('/etalase/produk/'.DB::table('shop_products')->value('id'))->assertInertia(fn (Assert $p) => $p->where('variants.0.masa', 'Berlaku 90 hari sejak dibayar'));
        $this->get("/etalase/checkout?i={$this->v}:2,9999:1")->assertInertia(fn (Assert $p) => $p->has('items', 1)->where('items.0.price', 200000)->where('items.0.qty', 2));
    }

    public function test_pesan_lalu_halaman_status_hanya_lewat_token_dan_kode_baru_tampil_setelah_lunas(): void
    {
        $r = $this->post('/etalase/pesan', ['name' => 'Budi', 'phone' => '081234567890', 'items' => [['variant_id' => $this->v, 'qty' => 1]]]);
        $o = DB::table('shop_orders')->first();
        $r->assertRedirect("/etalase/pesanan/{$o->token}");

        $this->get("/etalase/pesanan/{$o->token}")->assertInertia(fn (Assert $p) => $p->where('o.status', 'unpaid')->where('o.payable_total', (int) $o->payable_total)->has('kode', 0)->missing('o.id'));
        $this->get('/etalase/pesanan/'.str_repeat('a', 40))->assertNotFound();

        Toko::lunas($o->id, ['via' => 'moota']);
        $this->get("/etalase/pesanan/{$o->token}")->assertInertia(fn (Assert $p) => $p->where('o.status', 'completed')->has('kode', 1));
    }

    public function test_stok_habis_ditolak_dan_keranjang_tertinggal_tersimpan_sekali_per_nomor(): void
    {
        $this->post('/etalase/pesan', ['name' => 'Budi', 'phone' => '081234567890', 'items' => [['variant_id' => $this->v, 'qty' => 3]]])->assertSessionHasErrors('items');
        $this->assertSame(0, DB::table('shop_orders')->count());

        $item = ['name' => 'Free Balinese Massage 60 menit', 'qty' => 1, 'price' => 200000];
        $this->postJson('/etalase/keranjang', ['name' => 'Budi', 'phone' => '081234567890', 'items' => [$item]])->assertNoContent();
        $this->postJson('/etalase/keranjang', ['name' => 'Budi', 'phone' => '0812-3456-7890', 'items' => [[...$item, 'qty' => 2]]])->assertNoContent();
        $this->assertSame(1, DB::table('shop_carts')->count());
        $this->assertSame(400000, (int) DB::table('shop_carts')->value('total'));

        // checkout berhasil menghapus keranjang tertinggal nomor itu
        $this->post('/etalase/pesan', ['name' => 'Budi', 'phone' => '081234567890', 'items' => [['variant_id' => $this->v, 'qty' => 1]]]);
        $this->assertSame(0, DB::table('shop_carts')->count());
    }
}
