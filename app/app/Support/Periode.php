<?php

namespace App\Support;

use Carbon\Carbon;
use Illuminate\Http\Request;

// Rentang tanggal laporan dari ?dari= dan ?sampai= (tanggal WIB). Bawaan: tanggal 1 bulan ini s.d. hari ini; tanggal terbalik ditukar.
class Periode
{
    public static function baca(Request $request): array
    {
        $ok = fn ($v) => is_string($v) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $v) && Carbon::hasFormat($v, 'Y-m-d');
        $hari = Jadwal::hariIni();
        $dari = $ok($request->query('dari')) ? $request->query('dari') : substr($hari, 0, 8).'01';
        $sampai = $ok($request->query('sampai')) ? $request->query('sampai') : $hari;

        return $dari <= $sampai ? [$dari, $sampai] : [$sampai, $dari];
    }

    // Satu tanggal WIB dari ?tgl= (bawaan hari ini)
    public static function hari(Request $request): string
    {
        $v = $request->query('tgl');

        return is_string($v) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $v) && Carbon::hasFormat($v, 'Y-m-d') ? $v : Jadwal::hariIni();
    }

    // [awal UTC, akhir UTC (eksklusif)] untuk rentang tanggal WIB
    public static function utc(string $dari, string $sampai): array
    {
        return [Jadwal::rentang($dari)[0], Jadwal::rentang($sampai)[1]];
    }
}
