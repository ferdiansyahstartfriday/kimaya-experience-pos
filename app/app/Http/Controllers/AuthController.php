<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class AuthController extends Controller
{
    public function form()
    {
        return Inertia::render('Login');
    }

    public function login(Request $request)
    {
        $data = $request->validate(['email' => 'required|email', 'password' => 'required']);

        // is_active ikut jadi syarat: akun nonaktif tidak bisa masuk
        if (! Auth::attempt([...$data, 'is_active' => 1], $request->boolean('remember'))) {
            return back()->withErrors(['email' => 'Email atau sandi salah, atau akun dinonaktifkan.'])->onlyInput('email');
        }

        $request->session()->regenerate();
        DB::update('UPDATE users SET last_login_at = NOW() WHERE id = ?', [Auth::id()]);

        return redirect()->intended('/');
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login');
    }
}
