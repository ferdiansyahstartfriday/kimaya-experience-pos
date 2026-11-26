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

    // Seperti of(), tapi $from boleh berisi GROUP BY/HAVING: jumlah baris dihitung dari hasil akhirnya. $maks membatasi total (mis. 200 teratas).
    public static function grup(string $select, string $from, array $bind, string $order, int $page, int $per = 10, ?int $maks = null): array
    {
        $page = max(1, $page);
        $total = (int) DB::selectOne("SELECT COUNT(*) AS n FROM (SELECT 1 $from) t", $bind)->n;
        $total = $maks ? min($total, $maks) : $total;
        $limit = max(0, min($per, $total - ($page - 1) * $per));
        $rows = $limit ? DB::select("SELECT $select $from ORDER BY $order LIMIT $limit OFFSET ".(($page - 1) * $per), $bind) : [];

        return ['rows' => $rows, 'total' => $total, 'page' => $page, 'per' => $per];
    }
}
