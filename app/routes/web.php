<?php

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware('guest')->group(function () {
    Route::get('/masuk', [AuthController::class, 'form'])->name('login');
    Route::post('/masuk', [AuthController::class, 'login'])->middleware('throttle:10,1');
});

Route::middleware('auth')->group(function () {
    Route::post('/keluar', [AuthController::class, 'logout']);

    // Satu rute per menu sidebar; halaman aslinya menggantikan 'Segera' satu per satu.
    foreach (config('permissions.menus') as $key => $menu) {
        Route::get($menu['path'], fn () => Inertia::render('Segera', ['title' => $menu['label']]))
            ->middleware("akses:$key")->name($key);
    }
});
