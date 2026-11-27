<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class DiskonAlasanTest extends TestCase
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

    private function diskon(array $o = []): array
    {
        return array_merge(['name' => 'Happy Hour', 'type' => 'percent', 'value' => 10, 'scope' => 'all', 'is_active' => true], $o);
    }

    public function test_admin_membuat_diskon_persen_semua_cabang_dan_nominal_terbatas(): void
    {
        $this->as('admin')->post('/pengaturan/diskon', $this->diskon())->assertSessionHasNoErrors();
        $d = DB::table('discount_types')->first();
        $this->assertSame([1, 'percent', 10], [(int) $d->all_branches, $d->type, (int) $d->value]);

        $this->post('/pengaturan/diskon', $this->diskon(['name' => 'Kolaborasi', 'type' => 'nominal', 'value' => 50000, 'scope' => 'some', 'branch_ids' => [$this->a]]))->assertSessionHasNoErrors();
        $id = DB::table('discount_types')->where('name', 'Kolaborasi')->value('id');
        $this->assertSame([$this->a], DB::table('discount_type_branches')->where('discount_type_id', $id)->pluck('branch_id')->all());
        $this->assertSame(0, (int) DB::table('discount_types')->where('id', $id)->value('all_branches'));
    }

    public function test_validasi_nilai_persen_maks_100_nama_unik_dan_cabang_wajib(): void
    {
        $this->as('admin')->post('/pengaturan/diskon', $this->diskon(['value' => 101]))->assertSessionHasErrors('value');
        $this->post('/pengaturan/diskon', $this->diskon(['value' => 0]))->assertSessionHasErrors('value');
        $this->post('/pengaturan/diskon', $this->diskon(['type' => 'nominal', 'value' => 150000]))->assertSessionHasNoErrors(); // nominal boleh > 100
        $this->post('/pengaturan/diskon', $this->diskon(['name' => 'happy hour']))->assertSessionHasErrors('name');
        $this->post('/pengaturan/diskon', $this->diskon(['name' => 'Lain', 'scope' => 'some', 'branch_ids' => []]))->assertSessionHasErrors('branch_ids');
        $this->assertSame(1, DB::table('discount_types')->count());
    }

    public function test_ubah_cabang_berlaku_dan_kembali_ke_semua_cabang_membersihkan_pivot(): void
    {
        $this->as('admin')->post('/pengaturan/diskon', $this->diskon(['scope' => 'some', 'branch_ids' => [$this->a, $this->b]]));
        $id = DB::table('discount_types')->value('id');
        $this->put("/pengaturan/diskon/$id", $this->diskon(['scope' => 'some', 'branch_ids' => [$this->b], 'is_active' => false]))->assertSessionHasNoErrors();
        $this->assertSame([$this->b], DB::table('discount_type_branches')->pluck('branch_id')->all());
        $this->assertSame(0, (int) DB::table('discount_types')->value('is_active'));

        $this->put("/pengaturan/diskon/$id", $this->diskon())->assertSessionHasNoErrors();
        $this->assertSame(0, DB::table('discount_type_branches')->count());
        $this->put('/pengaturan/diskon/9999', $this->diskon(['name' => 'X']))->assertNotFound();
    }

    public function test_filter_status_cari_dan_hitungan(): void
    {
        $this->as('admin');
        DB::table('discount_types')->insert([
            ['name' => 'Aktif A', 'type' => 'percent', 'value' => 5, 'is_active' => 1, 'created_at' => now(), 'updated_at' => now()],
            ['name' => 'Aktif B', 'type' => 'percent', 'value' => 5, 'is_active' => 1, 'created_at' => now(), 'updated_at' => now()],
            ['name' => 'Mati C', 'type' => 'percent', 'value' => 5, 'is_active' => 0, 'created_at' => now(), 'updated_at' => now()],
        ]);
        $this->get('/pengaturan/diskon')->assertInertia(fn ($p) => $p->where('counts', ['semua' => 3, 'aktif' => 2, 'nonaktif' => 1]));
        $this->get('/pengaturan/diskon?status=nonaktif')->assertInertia(fn ($p) => $p->where('discounts.total', 1)->where('discounts.rows.0.name', 'Mati C'));
        $this->get('/pengaturan/diskon?q=aktif')->assertInertia(fn ($p) => $p->where('discounts.total', 2));
    }

    public function test_alasan_tambah_edit_nonaktifkan_dan_nama_unik(): void
    {
        $this->as('admin')->post('/pengaturan/alasan', ['name' => '  Customer sakit '])->assertSessionHasNoErrors();
        $this->assertSame('Customer sakit', DB::table('cancellation_reasons')->value('name')); // dirapikan
        $this->assertSame(1, (int) DB::table('cancellation_reasons')->value('is_active'));
        $this->post('/pengaturan/alasan', ['name' => 'customer sakit'])->assertSessionHasErrors('name');
        $this->post('/pengaturan/alasan', ['name' => ''])->assertSessionHasErrors('name');

        $id = DB::table('cancellation_reasons')->value('id');
        $this->put("/pengaturan/alasan/$id", ['name' => 'Customer sakit', 'is_active' => false])->assertSessionHasNoErrors(); // nama sendiri tidak bentrok
        $this->assertSame(0, (int) DB::table('cancellation_reasons')->value('is_active'));
        $this->put('/pengaturan/alasan/9999', ['name' => 'X'])->assertNotFound();
    }

    public function test_owner_dan_cs_ditolak(): void
    {
        $this->as('owner')->get('/pengaturan/diskon')->assertForbidden();
        $this->get('/pengaturan/alasan')->assertForbidden();
        $this->post('/pengaturan/diskon', $this->diskon())->assertForbidden();
        $this->post('/pengaturan/alasan', ['name' => 'X'])->assertForbidden();
        $this->as('cs')->get('/pengaturan/diskon')->assertForbidden();
        $this->get('/pengaturan/alasan')->assertForbidden();
        $this->assertSame(0, DB::table('discount_types')->count() + DB::table('cancellation_reasons')->count());
    }
}
