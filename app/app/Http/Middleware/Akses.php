<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

// Pemakaian: ->middleware('akses:kasir'). Kunci menu dibaca dari config/permissions.php.
class Akses
{
    public function handle(Request $request, Closure $next, string $menu)
    {
        $user = $request->user();

        // akun dinonaktifkan saat sedang login: langsung keluar
        if ($user && ! $user->is_active) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login');
        }

        abort_unless(in_array($user?->role, config("permissions.menus.$menu.roles", []), true), 403);

        return $next($request);
    }
}
