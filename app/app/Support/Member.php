<?php

namespace App\Support;

use Carbon\Carbon;

// Jendela benefit ulang tahun member: dari tanggal ulang tahun sampai +N bulan (Setting membership.birthday_months).
// Tanggal 29 Feb di tahun non-kabisat dianggap 28 Feb. Klaim dicatat per "tahun ulang tahun" (tahun tanggal mulai jendela).
class Member
{
    public static function hariIni(): Carbon
    {
        return now('Asia/Jakarta')->startOfDay();
    }

    // Treatment gratis ulang tahun cabang ini (id durasi layanan cabang itu); null = cabang belum mengatur
    public static function hadiahUltah(?int $cabang): ?int
    {
        $v = $cabang ? (Setting::get('membership')['birthday_variants'][$cabang] ?? null) : null;

        return $v ? (int) $v : null;
    }

    // ['start', 'until', 'year'] bila hari ini masih di dalam jendela, selain itu null. Jendela bisa menyeberang tahun (lahir 2 Des).
    public static function jendela(?string $lahir, ?int $bulan = null, ?Carbon $hariIni = null): ?array
    {
        if (! $lahir) {
            return null;
        }
        $bulan ??= (int) Setting::get('membership')['birthday_months'];
        $hariIni ??= self::hariIni();
        [, $m, $d] = array_map('intval', explode('-', $lahir));

        foreach ([$hariIni->year, $hariIni->year - 1] as $y) {
            $start = Carbon::create($y, $m, 1, 0, 0, 0, 'Asia/Jakarta'); // zona sama dengan $hariIni, kalau tidak hari pertama jendela meleset
            $start->day(min($d, $start->daysInMonth));
            $until = $start->copy()->addMonthsNoOverflow($bulan);
            if ($hariIni->betweenIncluded($start, $until)) {
                return ['start' => $start->toDateString(), 'until' => $until->toDateString(), 'year' => $y];
            }
        }

        return null;
    }

    // Versi SQL untuk filter daftar: member yang jendelanya aktif hari ini. Mengembalikan [potongan SQL, binding].
    public static function sqlJendela(string $kolomLahir, ?int $bulan = null): array
    {
        $bulan ??= (int) Setting::get('membership')['birthday_months'];
        $hari = self::hariIni()->toDateString();
        $atau = [];
        $bind = [];
        foreach ([self::hariIni()->year, self::hariIni()->year - 1] as $y) {
            $bln = "LPAD(MONTH($kolomLahir), 2, '0')";
            $mulai = "DATE(CONCAT($y, '-', $bln, '-', LPAD(LEAST(DAY($kolomLahir), DAY(LAST_DAY(CONCAT($y, '-', $bln, '-01')))), 2, '0')))";
            $atau[] = "(? BETWEEN $mulai AND DATE_ADD($mulai, INTERVAL $bulan MONTH))";
            $bind[] = $hari;
        }

        return ['('.implode(' OR ', $atau).')', $bind];
    }
}
