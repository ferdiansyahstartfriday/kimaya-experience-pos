<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AdminBuatTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_dibuat_dengan_sandi_ter_hash_dan_bisa_login(): void
    {
        $this->artisan('admin:buat', ['email' => 'owner.baru@kimaya.test', 'nama' => 'Admin Baru'])
            ->expectsQuestion('Sandi (minimal 8 karakter)', 'Rahasia-12345')->expectsQuestion('Ulangi sandi', 'Rahasia-12345')->assertExitCode(0);
        $u = DB::table('users')->where('email', 'owner.baru@kimaya.test')->first();
        $this->assertSame('admin', $u->role);
        $this->assertNull($u->branch_id);
        $this->assertSame(1, (int) $u->is_active);
        $this->assertNotSame('Rahasia-12345', $u->password);
        $this->assertTrue(Hash::check('Rahasia-12345', $u->password));
        $this->post('/masuk', ['email' => 'owner.baru@kimaya.test', 'password' => 'Rahasia-12345'])->assertRedirect();
        $this->assertAuthenticated();
    }

    public function test_sandi_pendek_tidak_sama_atau_email_dobel_ditolak(): void
    {
        $this->artisan('admin:buat', ['email' => 'a@kimaya.test', 'nama' => 'A'])->expectsQuestion('Sandi (minimal 8 karakter)', 'pendek')->assertExitCode(1);
        $this->artisan('admin:buat', ['email' => 'a@kimaya.test', 'nama' => 'A'])
            ->expectsQuestion('Sandi (minimal 8 karakter)', 'panjang-cukup-1')->expectsQuestion('Ulangi sandi', 'beda-sekali-2')->assertExitCode(1);
        $this->assertSame(0, DB::table('users')->where('email', 'a@kimaya.test')->count());

        User::factory()->create(['email' => 'ada@kimaya.test']);
        $this->artisan('admin:buat', ['email' => 'ada@kimaya.test', 'nama' => 'B'])->assertExitCode(1);
    }
}
