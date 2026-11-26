<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\Pengaturan\AkunController;
use App\Http\Controllers\Pengaturan\AlasanController;
use App\Http\Controllers\Pengaturan\CabangController;
use App\Http\Controllers\Pengaturan\DiskonController;
use App\Http\Controllers\Pengaturan\LayananController;
use App\Http\Controllers\Pengaturan\MetodeController;
use App\Http\Controllers\Pengaturan\TerapisController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware('guest')->group(function () {
    Route::get('/masuk', [AuthController::class, 'form'])->name('login');
    Route::post('/masuk', [AuthController::class, 'login'])->middleware('throttle:10,1');
});

Route::middleware('auth')->group(function () {
    Route::post('/keluar', [AuthController::class, 'logout']);

    // ---- Pengaturan: baca = Admin + Owner (menu), ubah = Admin saja (ability pengaturan_ubah)
    Route::middleware('akses:pengaturan')->prefix('pengaturan')->group(function () {
        Route::redirect('/', '/pengaturan/cabang');
        Route::get('cabang', [CabangController::class, 'index']);
        Route::get('metode', [MetodeController::class, 'index']);
        Route::get('diskon', [DiskonController::class, 'index']);
        Route::get('alasan', [AlasanController::class, 'index']);
        Route::get('layanan', [LayananController::class, 'index']);
        Route::get('terapis', [TerapisController::class, 'index']);
        Route::middleware('akses:pengaturan_ubah')->group(function () {
            Route::post('cabang', [CabangController::class, 'store']);
            Route::put('cabang/{id}', [CabangController::class, 'update'])->whereNumber('id');
            Route::delete('cabang/{id}', [CabangController::class, 'destroy'])->whereNumber('id');
            Route::post('metode', [MetodeController::class, 'store']);
            Route::put('metode/{id}', [MetodeController::class, 'update'])->whereNumber('id');
            Route::post('diskon', [DiskonController::class, 'store']);
            Route::put('diskon/{id}', [DiskonController::class, 'update'])->whereNumber('id');
            Route::post('alasan', [AlasanController::class, 'store']);
            Route::put('alasan/{id}', [AlasanController::class, 'update'])->whereNumber('id');
            Route::post('layanan', [LayananController::class, 'store']);
            Route::put('layanan/{id}', [LayananController::class, 'update'])->whereNumber('id');
            Route::post('layanan/{id}/varian', [LayananController::class, 'storeVarian'])->whereNumber('id');
            Route::put('varian/{id}', [LayananController::class, 'updateVarian'])->whereNumber('id');
            Route::delete('varian/{id}', [LayananController::class, 'destroyVarian'])->whereNumber('id');
            Route::post('terapis', [TerapisController::class, 'store']);
            Route::put('terapis/{id}', [TerapisController::class, 'update'])->whereNumber('id');
        });

        // Akun staf: Admin saja (Owner tidak melihat sama sekali)
        Route::middleware('akses:pengaturan.akun')->prefix('akun')->group(function () {
            Route::get('/', [AkunController::class, 'index']);
            Route::post('/', [AkunController::class, 'store']);
            Route::put('{id}', [AkunController::class, 'update'])->whereNumber('id');
            Route::post('{id}/reset', [AkunController::class, 'reset'])->whereNumber('id');
        });

        // sub-menu yang belum dibangun
        foreach (config('permissions.pengaturan') as $key => $sub) {
            if (! in_array($key, ['cabang', 'akun', 'metode', 'diskon', 'alasan', 'layanan', 'terapis'], true)) {
                Route::get($key, fn () => Inertia::render('Segera', ['title' => $sub['label'], 'pengaturan' => true]))
                    ->middleware('akses:pengaturan.'.$key);
            }
        }
    });

    // ---- Menu utama yang belum dibangun: halaman 'Segera'
    foreach (config('permissions.menus') as $key => $menu) {
        if ($key !== 'pengaturan') {
            Route::get($menu['path'], fn () => Inertia::render('Segera', ['title' => $menu['label']]))
                ->middleware("akses:$key")->name($key);
        }
    }
});
