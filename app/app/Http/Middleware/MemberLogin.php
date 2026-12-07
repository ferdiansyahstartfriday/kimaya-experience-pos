<?php

namespace App\Http\Middleware;

use App\Support\Etalase;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

// Penjaga halaman member di etalase. Sesi member (member_customer_id) terpisah dari login staf (guard web),
// jadi member tidak pernah punya akses ke menu staf dan sebaliknya. Customer yang sudah dihapus/digabung otomatis keluar.
class MemberLogin
{
    public function handle(Request $request, Closure $next)
    {
        $id = $request->session()->get('member_customer_id');
        $c = $id ? DB::selectOne('SELECT c.* FROM customers c JOIN member_accounts a ON a.customer_id = c.id WHERE c.id = ?', [$id]) : null;
        if (! $c) {
            $request->session()->forget(['member_customer_id', 'member_nama']);

            return redirect(Etalase::base().'/member/masuk');
        }
        $request->attributes->set('customer', $c);

        return $next($request);
    }
}
