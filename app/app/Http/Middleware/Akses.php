<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

// Pemakaian: ->middleware('akses:kasir') atau ->middleware('akses:pengaturan_ubah').
// Kunci dicari di menus lalu abilities pada config/permissions.php.
class Akses
{
    public function handle(Request $request, Closure $next, string $kunci)
    {
        $user = $request->user();

        // akun dinonaktifkan saat sedang login: langsung keluar
        if ($user && ! $user->is_active) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login');
        }

        // urutan cari: ability -> menu utama -> sub-menu Pengaturan ("pengaturan.akun")
        $roles = config("permissions.abilities.$kunci")
            ?? config("permissions.menus.$kunci.roles")
            ?? config('permissions.pengaturan.'.str_replace('pengaturan.', '', $kunci).'.roles', []);
        abort_unless(in_array($user?->role, $roles, true), 403);

        return $next($request);
    }
}
