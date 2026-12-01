<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\Member;
use App\Support\Setting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class MembershipTest extends TestCase
{
    use RefreshDatabase;

    private int $svc;
    private int $v60;
    private int $v90;
    private int $svc2;
    private int $a;

    protected function setUp(): void
    {
        parent::setUp();
        $this->a = DB::table('branches')->insertGetId(['code' => 'AAA', 'name' => 'Kimaya A', 'created_at' => now(), 'updated_at' => now()]);
        $cat = DB::table('service_categories')->insertGetId(['name' => 'Massage', 'sort_order' => 1, 'created_at' => now(), 'updated_at' => now()]);
        foreach (['svc' => 'Balinese', 'svc2' => 'Scrub'] as $k => $n) {
            $this->$k = DB::table('services')->insertGetId(['branch_id' => $this->a, 'category_id' => $cat, 'name' => $n, 'is_active' => 1, 'created_at' => now(), 'updated_at' => now()]);
        }
        foreach (['v60' => 60, 'v90' => 90] as $k => $m) {
            $this->$k = DB::table('service_variants')->insertGetId(['service_id' => $this->svc, 'name' => "Balinese $m", 'duration_min' => $m, 'base_price' => 100000, 'is_active' => 1, 'created_at' => now(), 'updated_at' => now()]);
        }
        DB::table('service_variants')->insert(['service_id' => $this->svc2, 'name' => 'Scrub 60', 'duration_min' => 60, 'base_price' => 100000, 'is_active' => 1, 'created_at' => now(), 'updated_at' => now()]);
    }

    private function as(string $role): void
    {
        $this->actingAs(User::factory()->create(['role' => $role]));
    }

    private function payload(array $o = []): array
    {
        $base = [
            'branch_id' => $this->a,
            'membership' => ['price' => 120000, 'discount_percent' => 20, 'birthday_variant_id' => $this->v60, 'birthday_months' => 2],
            'services' => [['service_id' => $this->svc, 'variants' => [$this->v60, $this->v90]]],
            'poin' => ['enabled' => true, 'per_amount' => 2000, 'min_transaction' => 20000, 'redeem_step' => 100, 'redeem_value' => 3000, 'earn_on_redeem' => false],
        ];
        $services = $o['services'] ?? $base['services']; // daftar diganti utuh, bukan digabung per indeks
        unset($o['services']);

        return [...array_replace_recursive($base, $o), 'services' => $services];
    }

    public function test_default_bawaan_dipakai_sebelum_pernah_disimpan(): void
    {
        $this->as('admin');
        $this->get('/pengaturan/membership')->assertInertia(fn (Assert $p) => $p
            ->where('membership.price', 100000)->where('membership.discount_percent', 15)->where('membership.birthday_variant_id', null)
            ->where('poin.per_amount', 1000)->where('poin.redeem_step', 250)->where('poin.redeem_value', 5000)->where('poin.earn_on_redeem', true));
    }

    public function test_simpan_menyimpan_pengaturan_dan_semua_varian_jadi_satu_baris_null(): void
    {
        $this->as('admin');
        $this->put('/pengaturan/membership', $this->payload())->assertSessionHasNoErrors();

        $m = Setting::get('membership');
        $this->assertSame(120000, (int) $m['price']);
        $this->assertSame(2, (int) $m['birthday_months']);
        $this->assertSame(2000, (int) Setting::get('poin')['per_amount']);
        $this->assertFalse((bool) Setting::get('poin')['earn_on_redeem']);

        // dua varian = semua varian aktif layanan itu -> satu baris NULL
        $rows = DB::table('member_benefit_services')->get();
        $this->assertCount(1, $rows);
        $this->assertNull($rows[0]->variant_id);

        // dibaca balik: diperluas jadi dua varian
        $this->get('/pengaturan/membership')->assertInertia(fn (Assert $p) => $p->where("selected.{$this->svc}", [$this->v60, $this->v90]));
    }

    public function test_sebagian_varian_disimpan_per_varian_dan_layanan_tanpa_centang_dihapus(): void
    {
        $this->as('admin');
        $this->put('/pengaturan/membership', $this->payload(['services' => [['service_id' => $this->svc, 'variants' => [$this->v90]]]]))->assertSessionHasNoErrors();
        $this->assertSame([$this->v90], DB::table('member_benefit_services')->pluck('variant_id')->map(fn ($v) => (int) $v)->all());

        $this->put('/pengaturan/membership', $this->payload(['services' => []]))->assertSessionHasNoErrors();
        $this->assertSame(0, DB::table('member_benefit_services')->count());
    }

    public function test_validasi(): void
    {
        $this->as('admin');
        $this->put('/pengaturan/membership', $this->payload(['membership' => ['discount_percent' => 101]]))->assertSessionHasErrors('membership.discount_percent');
        $this->put('/pengaturan/membership', $this->payload(['poin' => ['redeem_step' => 0]]))->assertSessionHasErrors('poin.redeem_step');
        $this->put('/pengaturan/membership', $this->payload(['membership' => ['birthday_variant_id' => 99999]]))->assertSessionHasErrors('membership.birthday_variant_id');
        // varian milik layanan lain
        $lain = (int) DB::table('service_variants')->where('service_id', $this->svc2)->value('id');
        $this->put('/pengaturan/membership', $this->payload(['services' => [['service_id' => $this->svc, 'variants' => [$lain]]]]))->assertSessionHasErrors('services.0.variants');
        $this->assertSame(0, DB::table('settings')->count());
    }

    public function test_varian_ulang_tahun_yang_sudah_tidak_ada_dikosongkan_di_tampilan(): void
    {
        $this->as('admin');
        $this->put('/pengaturan/membership', $this->payload())->assertSessionHasNoErrors();
        DB::table('service_variants')->where('id', $this->v60)->update(['is_active' => 0]);
        $this->get('/pengaturan/membership')->assertInertia(fn (Assert $p) => $p->where('membership.birthday_variant_id', null));
    }

    public function test_treatment_member_dan_ulang_tahun_diatur_per_cabang(): void
    {
        $this->as('admin');
        $b = DB::table('branches')->insertGetId(['code' => 'BBB', 'name' => 'Kimaya B', 'created_at' => now(), 'updated_at' => now()]);
        $svcB = DB::table('services')->insertGetId(['branch_id' => $b, 'category_id' => DB::table('services')->where('id', $this->svc)->value('category_id'), 'name' => 'Balinese', 'is_active' => 1, 'created_at' => now(), 'updated_at' => now()]);
        $vB = DB::table('service_variants')->insertGetId(['service_id' => $svcB, 'name' => 'Balinese 60', 'duration_min' => 60, 'base_price' => 1, 'is_active' => 1, 'created_at' => now(), 'updated_at' => now()]);

        $this->put('/pengaturan/membership', $this->payload())->assertSessionHasNoErrors();
        $this->put('/pengaturan/membership', $this->payload(['branch_id' => $b, 'membership' => ['birthday_variant_id' => $vB], 'services' => [['service_id' => $svcB, 'variants' => [$vB]]]]))->assertSessionHasNoErrors();

        // simpan cabang B tidak menyentuh benefit cabang A
        $this->assertEqualsCanonicalizing([$this->svc, $svcB], DB::table('member_benefit_services')->pluck('service_id')->map(fn ($x) => (int) $x)->all());
        $this->assertSame($this->v60, Member::hadiahUltah($this->a));
        $this->assertSame($vB, Member::hadiahUltah($b));
        $this->get("/pengaturan/membership?cabang=$b")->assertInertia(fn (Assert $p) => $p->where('cabang', $b)->has('services', 1)->where('services.0.id', $svcB)->where('membership.birthday_variant_id', $vB));
        $this->get("/pengaturan/membership?cabang={$this->a}")->assertInertia(fn (Assert $p) => $p->has('services', 2)->where('membership.birthday_variant_id', $this->v60));

        // layanan / treatment ultah milik cabang lain ditolak
        $this->put('/pengaturan/membership', $this->payload(['services' => [['service_id' => $svcB, 'variants' => [$vB]]]]))->assertSessionHasErrors('services.0.service_id');
        $this->put('/pengaturan/membership', $this->payload(['membership' => ['birthday_variant_id' => $vB]]))->assertSessionHasErrors('membership.birthday_variant_id');

        // kosongkan treatment ultah cabang B saja
        $this->put('/pengaturan/membership', $this->payload(['branch_id' => $b, 'membership' => ['birthday_variant_id' => null], 'services' => []]))->assertSessionHasNoErrors();
        $this->assertNull(Member::hadiahUltah($b));
        $this->assertSame($this->v60, Member::hadiahUltah($this->a));
        $this->assertSame([$this->svc], DB::table('member_benefit_services')->pluck('service_id')->map(fn ($x) => (int) $x)->all());
    }

    public function test_owner_dan_cs_tidak_punya_akses(): void
    {
        $this->as('owner');
        $this->get('/pengaturan/membership')->assertForbidden();
        $this->put('/pengaturan/membership', $this->payload())->assertForbidden();
        $this->as('cs');
        $this->get('/pengaturan/membership')->assertForbidden();
    }
}
