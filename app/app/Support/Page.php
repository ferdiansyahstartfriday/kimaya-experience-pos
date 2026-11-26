<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;

// Paginasi raw SQL untuk semua tabel daftar. $from = "FROM ... WHERE ..." tanpa SELECT/ORDER/LIMIT.
class Page
{
    public static function of(string $select, string $from, array $bind, string $order, int $page, int $per = 10): array
    {
        $page = max(1, $page);
        $total = (int) DB::selectOne("SELECT COUNT(*) AS n $from", $bind)->n;
        $rows = DB::select("SELECT $select $from ORDER BY $order LIMIT $per OFFSET ".(($page - 1) * $per), $bind);

        return ['rows' => $rows, 'total' => $total, 'page' => $page, 'per' => $per];
    }
}
