<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AksesTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $role, bool $active = true): User
    {
        return User::factory()->create(['role' => $role, 'is_active' => $active]);
    }

    public function test_tamu_diarahkan_ke_halaman_masuk(): void
    {
        $this->get('/')->assertRedirect('/masuk');
    }

    public function test_login_berhasil_dan_salah_sandi_ditolak(): void
    {
        $u = $this->user('cs');
        $this->post('/masuk', ['email' => $u->email, 'password' => 'salah'])->assertSessionHasErrors('email');
        $this->post('/masuk', ['email' => $u->email, 'password' => 'password'])->assertRedirect('/');
        $this->assertAuthenticatedAs($u);
    }

    public function test_akun_nonaktif_tidak_bisa_masuk(): void
    {
        $u = $this->user('cs', false);
        $this->post('/masuk', ['email' => $u->email, 'password' => 'password'])->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_akun_dinonaktifkan_saat_login_langsung_keluar(): void
    {
        $u = $this->user('admin');
        $this->actingAs($u)->get('/')->assertOk();
        $u->update(['is_active' => false]);
        $this->get('/')->assertRedirect('/masuk');
        $this->assertGuest();
    }

    public function test_matriks_menu_per_role(): void
    {
        // [role, path, status] sesuai PRD 3.1: CS tanpa Komisi/Pengaturan, Owner tanpa Kasir (Admin boleh Kasir, diputuskan user 26 Nov)
        foreach ([['cs', '/kasir', 200], ['cs', '/komisi', 403], ['cs', '/pengaturan', 403], ['admin', '/komisi', 200], ['admin', '/kasir', 200], ['owner', '/kasir', 403], ['owner', '/pengaturan/cabang', 200], ['owner', '/pengaturan/akun', 403], ['admin', '/pengaturan/akun', 200], ['cs', '/layanan', 403], ['cs', '/terapis', 403], ['cs', '/void', 403], ['owner', '/layanan', 200], ['owner', '/terapis', 200], ['owner', '/void', 200], ['admin', '/void', 200], ['admin', '/pengaturan/layanan', 404], ['admin', '/pengaturan/void', 404]] as [$role, $path, $status]) {
            $this->actingAs($this->user($role))->get($path)->assertStatus($status);
        }
    }

    public function test_sidebar_hanya_berisi_menu_milik_role(): void
    {
        $this->actingAs($this->user('cs'))->get('/')->assertInertia(
            fn ($p) => $p->where('menu', fn ($m) => collect($m)->pluck('key')->all() === ['beranda', 'kasir', 'agenda', 'voucher', 'produk', 'customer', 'analitik'])
        );
    }
}
