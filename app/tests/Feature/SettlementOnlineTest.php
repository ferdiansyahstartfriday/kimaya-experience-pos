<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\Moota;
use App\Support\Settlement;
use App\Support\Toko;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

// Settlement cabang Online: disimpan Admin (bukan CS), kode unik ikut total, rincian transaksi per metode, dan pembayaran terlambat tidak mengisi tanggal yang sudah terkunci.
class SettlementOnlineTest extends TestCase
{
    use RefreshDatabase;

    protected int $v;
    protected int $online;
    protected User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-11-27 03:00:00');   // 10.00 WIB
        $this->admin = User::factory()->create(['role' => 'admin']);
        $tpl = DB::table('voucher_templates')->insertGetId(['name' => 'Free Balinese', 'type' => 'free_treatment', 'sell_price' => 200000, 'validity_mode' => 'days', 'validity_days' => 90, 'all_branches' => 1, 'is_active' => 1, 'created_at' => now(), 'updated_at' => now()]);
        $p = DB::table('shop_products')->insertGetId(['name' => 'Free Balinese Massage', 'created_at' => now(), 'updated_at' => now()]);
        $this->v = DB::table('shop_variants')->insertGetId(['product_id' => $p, 'kind' => 'voucher', 'voucher_template_id' => $tpl, 'duration_min' => 60, 'price' => 200000, 'created_at' => now(), 'updated_at' => now()]);
        $this->online = (int) Toko::cabang()->id;
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    protected function bayar(string $hp, int $qty = 1): int
    {
        $o = Toko::pesan(['name' => 'Budi', 'phone' => $hp, 'items' => [['variant_id' => $this->v, 'qty' => $qty]]]);
        Toko::lunas($o->id, ['via' => 'moota', 'reference' => 'MT-'.$o->id]);

        return (int) $o->payable_total;
    }

    public function test_rekap_online_memuat_kode_unik_dan_rincian_transaksi(): void
    {
        $a = $this->bayar('081200000001');
        $b = $this->bayar('081200000002', 2);
        $r = Settlement::rekap($this->online, '2026-11-27');

        $this->assertSame(2, $r['ringkasan']['faktur']);
        $this->assertSame($a + $b, $r['ringkasan']['total']);
        $this->assertSame($a + $b - 600000, $r['ringkasan']['kode_unik']);
        $transfer = collect($r['uang'])->firstWhere('name', 'Transfer (Moota)');
        $this->assertSame($a + $b, $transfer['total']);
        $this->assertCount(2, $r['rincian']->{$transfer['id']});
        $this->assertSame('MT-'.DB::table('shop_orders')->min('id'), $r['rincian']->{$transfer['id']}[0]['ref']);
        $this->assertSame('10.00', $r['rincian']->{$transfer['id']}[0]['jam']);
    }

    public function test_admin_menyimpan_settlement_online_lalu_pembayaran_terlambat_tidak_masuk_tanggal_terkunci(): void
    {
        $total = $this->bayar('081200000001');
        $m = (int) DB::table('payment_methods')->where('name', 'Transfer (Moota)')->value('id');
        $this->actingAs($this->admin)->post('/analitik/settlement', ['tgl' => '2026-11-27', 'lines' => [$m => ['actual' => $total - 1000, 'note' => 'ada biaya admin bank']]])->assertSessionHasNoErrors();
        $this->assertSame(1, DB::table('settlements')->where('branch_id', $this->online)->count());
        $this->assertSame(0, DB::table('sale_payments')->whereNull('settlement_id')->count());

        // pesanan dibuat sebelum settlement (WIB 27 Nov), tapi lunas sesudahnya: faktur dicatat pada waktu pelunasan, bukan tanggal terkunci
        $o = Toko::pesan(['name' => 'Ani', 'phone' => '081200000009', 'items' => [['variant_id' => $this->v, 'qty' => 1]]]);
        Carbon::setTestNow('2026-11-28 02:00:00');   // 09.00 WIB esok harinya
        Moota::terima(['mutation_id' => 'LATE', 'bank_id' => 'BCA1', 'amount' => $o->payable_total, 'type' => 'CR', 'date' => '2026-11-27 23:30:00']);
        $this->assertSame('2026-11-28', Carbon::parse(DB::table('sales')->orderByDesc('id')->value('sold_at'), 'UTC')->setTimezone('Asia/Jakarta')->toDateString());
        $belum = Settlement::belum($this->online);
        $this->assertSame(['2026-11-28'], array_column($belum, 'tgl'));
    }

    public function test_admin_tidak_menyimpan_untuk_cabang_biasa_dan_cs_tidak_menyentuh_online(): void
    {
        $this->bayar('081200000001');
        $outlet = DB::table('branches')->insertGetId(['code' => 'SBY', 'name' => 'Kimaya SBY', 'created_at' => now(), 'updated_at' => now()]);
        $this->actingAs($this->admin)->get("/analitik/settlement?cabang={$outlet}")->assertInertia(fn (Assert $p) => $p->where('bisaSimpan', false)->where('online', false));
        $this->get("/analitik/settlement?cabang={$this->online}")->assertInertia(fn (Assert $p) => $p->where('bisaSimpan', true)->where('online', true));

        $cs = User::factory()->create(['role' => 'cs', 'branch_id' => $outlet]);
        $this->actingAs($cs)->get("/analitik/settlement?cabang={$this->online}")->assertInertia(fn (Assert $p) => $p->where('cabang', $outlet));   // CS terkunci ke cabangnya
    }
}
