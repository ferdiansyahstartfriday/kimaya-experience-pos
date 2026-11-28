<?php

namespace App\Http\Middleware;

use App\Support\Etalase;
use Closure;
use Illuminate\Http\Request;

// Memisahkan dua alamat pada satu aplikasi bila ETALASE_HOST diisi:
//  - domain order hanya melayani rute etalase (rute staf dijawab 404);
//  - domain lain tidak melayani etalase;
//  - tautan lama /etalase/... dialihkan ke domain order yang bersih.
class EtalaseHost
{
    public function handle(Request $request, Closure $next)
    {
        $host = Etalase::host();
        $route = $request->route();
        if (! $host || ! $route) {
            return $next($request);
        }

        $uri = $route->uri();
        if ($uri === 'etalase' || str_starts_with($uri, 'etalase/')) {
            abort_unless($request->isMethod('GET'), 404);

            return redirect(Etalase::url(substr($request->getRequestUri(), strlen('/etalase')) ?: '/'), 301);
        }
        if ($uri === 'moota/webhook') {
            return $next($request);   // dipanggil server Moota, boleh lewat domain mana pun
        }
        // rute etalase terikat ke domain order; rute lain (staf) terikat ke domain selain itu
        abort_unless(($request->getHost() === $host) === ($route->getDomain() === $host), 404);

        return $next($request);
    }
}
