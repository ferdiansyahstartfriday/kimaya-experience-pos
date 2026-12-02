<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;

// Paginasi raw SQL untuk semua tabel daftar. $from = "FROM ... WHERE ..." tanpa SELECT/ORDER/LIMIT.
// Jumlah baris per halaman dipilih user lewat ?per=10|50|all (tabel kedua di halaman yang sama: ?per_<param halaman>, mis. per_vpage).
// $per diisi = jumlah tetap (daftar ringkas yang tidak punya pilihan); null = ikut pilihan user.
class Page
{
    public const BAWAAN = 10;
    public const PILIHAN = [10, 50];
    public const MAKS_SEMUA = 1000;   // "Semua" dibatasi supaya tabel besar (customer, pergerakan stok) tidak membebani server dan HP

    // [baris per halaman, halaman]. "all" = satu halaman berisi sampai MAKS_SEMUA baris. Nilai ?per= selain 10/50/all dianggap 10.
    public static function ukuran(?int $tetap, int $page, string $param = 'page'): array
    {
        if ($tetap !== null) {
            return [$tetap, max(1, $page)];
        }
        $pilih = request()->query($param === 'page' ? 'per' : "per_$param");
        if ($pilih === 'all') {
            return [self::MAKS_SEMUA, 1];
        }

        return [in_array((int) $pilih, self::PILIHAN, true) ? (int) $pilih : self::BAWAAN, max(1, $page)];
    }

    public static function of(string $select, string $from, array $bind, string $order, int $page, ?int $per = null, string $param = 'page'): array
    {
        [$per, $page] = self::ukuran($per, $page, $param);
        $total = (int) DB::selectOne("SELECT COUNT(*) AS n $from", $bind)->n;
        $rows = DB::select("SELECT $select $from ORDER BY $order LIMIT $per OFFSET ".(($page - 1) * $per), $bind);

        return ['rows' => $rows, 'total' => $total, 'page' => $page, 'per' => $per];
    }

    // Seperti of(), tapi $from boleh berisi GROUP BY/HAVING: jumlah baris dihitung dari hasil akhirnya. $maks membatasi total (mis. 200 teratas).
    public static function grup(string $select, string $from, array $bind, string $order, int $page, ?int $per = null, ?int $maks = null, string $param = 'page'): array
    {
        [$per, $page] = self::ukuran($per, $page, $param);
        $total = (int) DB::selectOne("SELECT COUNT(*) AS n FROM (SELECT 1 $from) t", $bind)->n;
        $total = $maks ? min($total, $maks) : $total;
        $limit = max(0, min($per, $total - ($page - 1) * $per));
        $rows = $limit ? DB::select("SELECT $select $from ORDER BY $order LIMIT $limit OFFSET ".(($page - 1) * $per), $bind) : [];

        return ['rows' => $rows, 'total' => $total, 'page' => $page, 'per' => $per];
    }
}
