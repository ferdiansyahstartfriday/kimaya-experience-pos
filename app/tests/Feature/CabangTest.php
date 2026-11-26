<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class CabangTest extends TestCase
{
    use RefreshDatabase;

    private function as(string $role): static
    {
        return $this->actingAs(User::factory()->create(['role' => $role]));
    }

    private function data(array $o = []): array
    {
        return array_merge([
            'code' => 'sby', 'name' => 'Kimaya Experience Surabaya', 'address' => 'Jl. Raya Darmo 88', 'phone' => '031 567 8899', 'opening_hours' => '10.00 - 21.00',
            'tax_enabled' => true, 'tax_percent' => 10, 'service_enabled' => false, 'service_percent' => null,
            'price_mode' => 'exclusive', 'is_active' => true,
        ], $o);
    }

    public function test_admin_membuat_cabang_dan_kode_jadi_huruf_besar(): void
    {
        $this->as('admin')->post('/pengaturan/cabang', $this->data())->assertSessionHasNoErrors();
        $b = DB::selectOne('SELECT * FROM branches');
        $this->assertSame('SBY', $b->code);
        $this->assertEquals(10, $b->tax_percent);
        $this->assertSame(0, (int) $b->service_enabled);
    }

    public function test_kode_harus_unik_dan_persen_wajib_bila_aktif(): void
    {
        $this->as('admin')->post('/pengaturan/cabang', $this->data());
        $this->post('/pengaturan/cabang', $this->data(['name' => 'Lain']))->assertSessionHasErrors('code');
        $this->post('/pengaturan/cabang', $this->data(['code' => 'MLG', 'tax_percent' => null]))->assertSessionHasErrors('tax_percent');
        $this->post('/pengaturan/cabang', $this->data(['code' => 'MLG', 'tax_percent' => 101]))->assertSessionHasErrors('tax_percent');
        $this->assertSame(1, DB::table('branches')->count());
    }

    public function test_admin_mengubah_cabang_tanpa_bentrok_dengan_kodenya_sendiri(): void
    {
        $this->as('admin')->post('/pengaturan/cabang', $this->data());
        $id = DB::table('branches')->value('id');
        $this->put("/pengaturan/cabang/$id", $this->data(['tax_enabled' => false, 'tax_percent' => null, 'price_mode' => 'inclusive']))->assertSessionHasNoErrors();
        $b = DB::table('branches')->find($id);
        $this->assertSame('inclusive', $b->price_mode);
        $this->assertSame(0, (int) $b->tax_enabled);
    }

    public function test_owner_hanya_melihat_dan_cs_tidak_boleh_masuk(): void
    {
        $this->as('owner')->get('/pengaturan/cabang')->assertOk()->assertInertia(fn ($p) => $p->where('can.pengaturanUbah', false));
        $this->post('/pengaturan/cabang', $this->data())->assertForbidden();
        $this->as('cs')->get('/pengaturan/cabang')->assertForbidden();
        $this->assertSame(0, DB::table('branches')->count());
    }

    public function test_cabang_yang_dipakai_akun_tidak_bisa_dihapus(): void
    {
        $this->as('admin')->post('/pengaturan/cabang', $this->data());
        $id = DB::table('branches')->value('id');
        User::factory()->create(['role' => 'cs', 'branch_id' => $id]);

        $this->delete("/pengaturan/cabang/$id")->assertSessionHasErrors('hapus');
        $this->assertSame(1, DB::table('branches')->count());

        DB::table('users')->where('branch_id', $id)->delete();
        $this->delete("/pengaturan/cabang/$id")->assertSessionHasNoErrors();
        $this->assertSame(0, DB::table('branches')->count());
    }

    public function test_daftar_cabang_dipaginasi_10_per_halaman(): void
    {
        foreach (range(1, 12) as $i) {
            DB::table('branches')->insert(['code' => "C$i", 'name' => "Cabang $i", 'created_at' => now(), 'updated_at' => now()]);
        }
        $this->as('admin')->get('/pengaturan/cabang?page=2')->assertInertia(
            fn ($p) => $p->where('branches.total', 12)->where('branches.page', 2)->has('branches.rows', 2)
        );
    }
}
