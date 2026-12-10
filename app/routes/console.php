<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schedule;
use Illuminate\Support\Facades\Validator;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Toko Online: data dasar (cabang Online, user sistem, metode Transfer) dan pesanan belum dibayar yang lewat batas
Artisan::command('toko:siapkan', fn () => \App\Support\Toko::siapkan())->purpose('Siapkan data dasar Toko Online');
Artisan::command('toko:kedaluwarsa', fn () => $this->info(\App\Support\Toko::kedaluwarsa().' pesanan expired'))->purpose('Expirekan pesanan online yang lewat batas bayar');
Schedule::command('toko:kedaluwarsa')->everyMinute()->withoutOverlapping()->when(fn () => config('app.toko_aktif'));

// Akun Admin pertama di produksi (seeder dev tidak dipakai di sana). Sandi ditanya lewat prompt supaya tidak tersimpan di riwayat shell.
Artisan::command('admin:buat {email} {nama}', function (string $email, string $nama) {
    $v = Validator::make(['email' => $email, 'nama' => $nama], ['email' => 'required|email|max:255|unique:users,email', 'nama' => 'required|string|max:100']);
    if ($v->fails()) {
        foreach ($v->errors()->all() as $e) {
            $this->error($e);
        }

        return 1;
    }
    $sandi = (string) $this->secret('Sandi (minimal 8 karakter)');
    if (mb_strlen($sandi) < 8 || mb_strlen($sandi) > 72) {
        $this->error('Sandi harus 8 sampai 72 karakter.');

        return 1;
    }
    if ($sandi !== (string) $this->secret('Ulangi sandi')) {
        $this->error('Kedua sandi tidak sama.');

        return 1;
    }
    DB::insert("INSERT INTO users (name, email, password, role, branch_id, is_active, created_at, updated_at) VALUES (?, ?, ?, 'admin', NULL, 1, NOW(), NOW())", [$nama, $email, Hash::make($sandi)]);
    $this->info("Akun Admin $email dibuat.");
})->purpose('Buat akun Admin (sandi lewat prompt)');
