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
        // [role, path, status] sesuai PRD 3.1: CS tanpa Pengaturan; Komisi boleh untuk CS (total cabangnya saja, keputusan user 2 Des, seperti Kimaya Reserve), Owner tanpa Kasir (Admin boleh Kasir, diputuskan user 26 Nov)
        foreach ([['cs', '/kasir', 200], ['cs', '/komisi', 200], ['cs', '/komisi/aturan', 403], ['cs', '/komisi/ekspor', 403], ['cs', '/pengaturan', 403], ['admin', '/komisi', 200], ['admin', '/kasir', 403], ['admin', '/agenda', 200], ['owner', '/kasir', 403], ['owner', '/pengaturan/cabang', 403], ['owner', '/pengaturan/akun', 403], ['admin', '/pengaturan/akun', 200], ['cs', '/layanan', 200], ['cs', '/terapis', 200], ['cs', '/void', 403], ['owner', '/layanan', 403], ['owner', '/terapis', 403], ['owner', '/void', 403], ['admin', '/void', 200], ['admin', '/pengaturan/layanan', 404], ['admin', '/pengaturan/void', 404]] as [$role, $path, $status]) {
            $this->actingAs($this->user($role))->get($path)->assertStatus($status);
        }
    }

    // Keputusan user 27 Nov: Owner hanya memantau, yaitu Beranda dan Analitik. Menu lain 403, struk faktur tetap bisa dibuka dari laporan.
    public function test_owner_hanya_beranda_dan_analitik(): void
    {
        $this->actingAs($this->user('owner'))->get('/')->assertInertia(
            fn ($p) => $p->where('menu', fn ($m) => collect($m)->pluck('key')->all() === ['beranda', 'analitik'])
        );
        foreach (['/analitik', '/analitik/settlement', '/analitik/harian'] as $path) {
            $this->get($path)->assertOk();
        }
        foreach (['/kasir', '/agenda', '/voucher', '/produk', '/layanan', '/terapis', '/customer', '/komisi', '/void', '/pengaturan', '/pengaturan/cabang'] as $path) {
            $this->get($path)->assertForbidden();
        }
        $this->post('/void/1/putuskan', ['keputusan' => 'setuju'])->assertForbidden();
        $this->get('/customer/faktur/999999')->assertNotFound();   // lolos izin (struk dibuka dari Analitik), faktur memang tidak ada
    }

    // Keputusan user 8 Des: Admin pusat boleh mengelola Agenda semua cabang, tapi tetap tanpa Kasir (tidak menutup transaksi)
    public function test_sidebar_admin_ada_agenda_tanpa_kasir(): void
    {
        $this->actingAs($this->user('admin'))->get('/')->assertInertia(
            fn ($p) => $p->where('menu', fn ($m) => collect($m)->pluck('key')->all() === ['beranda', 'agenda', 'voucher', 'toko', 'produk', 'layanan', 'terapis', 'customer', 'analitik', 'komisi', 'void', 'pengaturan'])
        );
    }

    public function test_sidebar_hanya_berisi_menu_milik_role(): void
    {
        $this->actingAs($this->user('cs'))->get('/')->assertInertia(
            fn ($p) => $p->where('menu', fn ($m) => collect($m)->pluck('key')->all() === ['beranda', 'kasir', 'agenda', 'voucher', 'toko', 'produk', 'layanan', 'terapis', 'customer', 'analitik', 'komisi'])
        );
    }
}
