<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

// Saklar Toko Online (env TOKO_AKTIF): bila false, etalase, webhook Moota, dan menu /toko dijawab 404.
class TokoAktif
{
    public function handle(Request $request, Closure $next)
    {
        abort_unless(config('app.toko_aktif'), 404);

        return $next($request);
    }
}
