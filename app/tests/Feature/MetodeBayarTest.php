<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class MetodeBayarTest extends TestCase
{
    use RefreshDatabase;

    private int $a;
    private int $b;

    protected function setUp(): void
    {
        parent::setUp();
        $this->a = $this->cabang('AAA');
        $this->b = $this->cabang('BBB');
    }

    private function cabang(string $code): int
    {
        return DB::table('branches')->insertGetId(['code' => $code, 'name' => "Kimaya Experience $code", 'created_at' => now(), 'updated_at' => now()]);
    }

    private function admin(): static
    {
        return $this->actingAs(User::factory()->create(['role' => 'admin']));
    }

    private function id(string $name): int
    {
        return DB::table('payment_methods')->where('name', $name)->value('id');
    }

    private function cabangBerlaku(string $name): array
    {
        return DB::table('payment_method_branches')->where('payment_method_id', $this->id($name))->pluck('branch_id')->sort()->values()->all();
    }

    private function dataCabang(array $o = []): array
    {
        return array_merge(['code' => 'AAA', 'name' => 'Kimaya Experience AAA', 'price_mode' => 'exclusive', 'is_active' => true], $o);
    }

    public function test_metode_bawaan_sistem_ada_setelah_migrasi(): void
    {
        $this->assertSame(['Tunai', 'QRIS', 'Voucher', 'Poin'], DB::table('payment_methods')->orderBy('id')->pluck('name')->all());
    }

    public function test_admin_membuat_metode_semua_cabang_dan_terbatas(): void
    {
        $this->admin()->post('/pengaturan/metode', ['name' => 'Transfer BCA', 'type' => 'transfer', 'scope' => 'all', 'is_active' => true])->assertSessionHasNoErrors();
        $this->assertSame([], $this->cabangBerlaku('Transfer BCA')); // tanpa baris = semua cabang

        $this->post('/pengaturan/metode', ['name' => 'EDC BCA', 'type' => 'edc', 'scope' => 'some', 'branch_ids' => [$this->a], 'is_active' => true])->assertSessionHasNoErrors();
        $this->assertSame([$this->a], $this->cabangBerlaku('EDC BCA'));
    }

    public function test_validasi_nama_unik_cabang_wajib_dan_tipe_sistem_ditolak(): void
    {
        $this->admin()->post('/pengaturan/metode', ['name' => 'tunai', 'type' => 'cash', 'scope' => 'all'])->assertSessionHasErrors('name');
        $this->post('/pengaturan/metode', ['name' => 'EDC X', 'type' => 'edc', 'scope' => 'some', 'branch_ids' => []])->assertSessionHasErrors('branch_ids');
        $this->post('/pengaturan/metode', ['name' => 'EDC X', 'type' => 'edc', 'scope' => 'some', 'branch_ids' => [9999]])->assertSessionHasErrors('branch_ids.0');
        $this->post('/pengaturan/metode', ['name' => 'Voucher 2', 'type' => 'voucher', 'scope' => 'all'])->assertSessionHasErrors('type');
        $this->assertSame(4, DB::table('payment_methods')->count());
    }

    public function test_edit_mengganti_nama_status_cabang_tetapi_tipe_tetap(): void
    {
        $id = $this->id('QRIS');
        $this->admin()->put("/pengaturan/metode/$id", ['name' => 'QRIS Semua Bank', 'type' => 'cash', 'scope' => 'some', 'branch_ids' => [$this->b], 'is_active' => false])->assertSessionHasNoErrors();
        $m = DB::table('payment_methods')->find($id);
        $this->assertSame(['QRIS Semua Bank', 'qris', 0], [$m->name, $m->type, (int) $m->is_active]);
        $this->assertSame([$this->b], $this->cabangBerlaku('QRIS Semua Bank'));

        $this->put("/pengaturan/metode/$id", ['name' => 'QRIS Semua Bank', 'scope' => 'all', 'is_active' => true]);
        $this->assertSame([], $this->cabangBerlaku('QRIS Semua Bank'));
    }

    public function test_owner_melihat_saja_dan_cs_ditolak(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'owner']))->get('/pengaturan/metode')->assertOk();
        $this->post('/pengaturan/metode', ['name' => 'X', 'type' => 'edc', 'scope' => 'all'])->assertForbidden();
        $this->actingAs(User::factory()->create(['role' => 'cs']))->get('/pengaturan/metode')->assertForbidden();
    }

    public function test_form_cabang_mencabut_dan_memasang_metode_dengan_normalisasi(): void
    {
        $tunai = $this->id('Tunai');
        $semua = [$tunai, $this->id('QRIS'), $this->id('Voucher'), $this->id('Poin')];

        // cabut Tunai dari cabang A -> Tunai hanya berlaku di B
        $this->admin()->put("/pengaturan/cabang/{$this->a}", $this->dataCabang(['method_ids' => array_diff($semua, [$tunai])]))->assertSessionHasNoErrors();
        $this->assertSame([$this->b], $this->cabangBerlaku('Tunai'));

        // pasang lagi -> semua cabang terpilih, pembatasan dihapus
        $this->put("/pengaturan/cabang/{$this->a}", $this->dataCabang(['method_ids' => $semua]))->assertSessionHasNoErrors();
        $this->assertSame([], $this->cabangBerlaku('Tunai'));
    }

    public function test_metode_tidak_boleh_kehilangan_semua_cabang(): void
    {
        $this->admin()->put("/pengaturan/cabang/{$this->a}", $this->dataCabang(['method_ids' => [$this->id('Tunai')]]))->assertSessionHasNoErrors(); // QRIS dkk hanya di B
        $this->put("/pengaturan/cabang/{$this->b}", $this->dataCabang(['code' => 'BBB', 'method_ids' => []]))->assertSessionHasErrors('method_ids');
        $this->assertSame([$this->b], $this->cabangBerlaku('QRIS')); // gagal total: tidak ada yang berubah
        $this->assertSame([], $this->cabangBerlaku('Tunai')); // pembatasan Tunai yang sempat dihitung ikut dibatalkan
    }

    public function test_cabang_baru_mengikuti_centang_dan_daftar_cabang_membawa_metodenya(): void
    {
        $this->admin()->post('/pengaturan/cabang', $this->dataCabang(['code' => 'CCC', 'name' => 'Kimaya Experience CCC', 'method_ids' => [$this->id('Tunai')]]))->assertSessionHasNoErrors();
        $c = DB::table('branches')->where('code', 'CCC')->value('id');
        $this->assertSame([$this->a, $this->b], $this->cabangBerlaku('QRIS')); // tidak dicentang di cabang baru

        $this->get('/pengaturan/cabang')->assertInertia(fn ($p) => $p->has('methods', 4)->where('branches.rows', function ($rows) use ($c) {
            $r = collect($rows)->keyBy('id');

            return count($r[$c]['method_ids']) === 1 && count($r[$this->a]['method_ids']) === 4; // CCC hanya Tunai; AAA tetap punya semuanya
        }));
    }
}
