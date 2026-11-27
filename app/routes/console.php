<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Toko Online: data dasar (cabang Online, user sistem, metode Transfer) dan pesanan belum dibayar yang lewat batas
Artisan::command('toko:siapkan', fn () => \App\Support\Toko::siapkan())->purpose('Siapkan data dasar Toko Online');
Artisan::command('toko:kedaluwarsa', fn () => $this->info(\App\Support\Toko::kedaluwarsa().' pesanan expired'))->purpose('Expirekan pesanan online yang lewat batas bayar');
Schedule::command('toko:kedaluwarsa')->everyMinute()->withoutOverlapping();
