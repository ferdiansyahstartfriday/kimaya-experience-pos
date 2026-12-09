<?php

namespace App\Support\Zenwel;

use Carbon\Carbon;

// Normalisasi nilai mentah CSV Zenwel (lapisan 1 menyimpan teks apa adanya, lapisan 2 memakai ini).
class Norm
{
    private const BULAN = ['jan' => 1, 'feb' => 2, 'peb' => 2, 'mar' => 3, 'apr' => 4, 'mei' => 5, 'jun' => 6, 'jul' => 7, 'agu' => 8, 'ags' => 8, 'sep' => 9, 'okt' => 10, 'nov' => 11, 'des' => 12];

    // Teks bersih: entitas HTML (&quot; &ldquo; ...) di-decode, kutip melengkung jadi lurus, spasi ganda dirapikan
    public static function teks(?string $s): string
    {
        $s = html_entity_decode((string) $s, ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $s = strtr($s, ['“' => '"', '”' => '"', '″' => '"', '‘' => "'", '’' => "'", "\u{00A0}" => ' ']);

        return trim(preg_replace('/\s+/u', ' ', $s));
    }

    // Kunci pencocokan nama (tak peka huruf besar/kecil dan spasi)
    public static function kunci(?string $s): string
    {
        return mb_strtolower(self::teks($s));
    }

    // Rupiah bulat dari "290000.00", "290.000,00", "0,00", "-", "" (negatif tetap negatif)
    public static function uang(?string $s): int
    {
        $s = trim((string) $s);
        if ($s === '' || $s === '-') {
            return 0;
        }
        if (str_contains($s, ',')) {   // format Indonesia: titik ribuan, koma desimal
            $s = str_replace(',', '.', str_replace('.', '', $s));
        } elseif (preg_match('/^-?\d{1,3}(\.\d{3})+$/', $s)) {   // "290.000" tanpa desimal
            $s = str_replace('.', '', $s);
        }

        return (int) round((float) $s);
    }

    // 'YYYY-MM-DD' dari "2026-12-09", "09 Des 2026", "09 Des 2026 14:55", "2026-12-09 14:55:00". Tidak dikenali = null.
    public static function tanggal(?string $s): ?string
    {
        $s = trim((string) $s);
        if (preg_match('/^(\d{4})-(\d{2})-(\d{2})/', $s, $m)) {
            return "$m[1]-$m[2]-$m[3]";
        }
        if (preg_match('/^(\d{1,2}) ([A-Za-z]{3,}) (\d{4})/', $s, $m) && isset(self::BULAN[strtolower(substr($m[2], 0, 3))])) {
            return sprintf('%04d-%02d-%02d', $m[3], self::BULAN[strtolower(substr($m[2], 0, 3))], $m[1]);
        }

        return null;
    }

    // Jam 'HH:MM' dari "14:55", "14:55:09", atau bagian jam di "09 Des 2026 14:55"
    public static function jam(?string $s): ?string
    {
        return preg_match('/(\d{2}:\d{2})(:\d{2})?\s*$/', trim((string) $s), $m) ? $m[1] : null;
    }

    // Waktu Zenwel (WIB) -> 'Y-m-d H:i:s' UTC untuk database. $jam kosong = ambil dari $tgl bila ada, selain itu 00:00.
    public static function utc(?string $tgl, ?string $jam = null): ?string
    {
        $d = self::tanggal($tgl);
        if (! $d) {
            return null;
        }

        return Carbon::parse("$d ".($jam ?: self::jam($tgl) ?: '00:00'), 'Asia/Jakarta')->utc()->format('Y-m-d H:i:s');
    }

    // Telepon 62xxxxxxxxxx: "+6285...", "085...", "6285..." -> 6285...; nomor luar negeri (+886...) dipertahankan; kosong/terlalu pendek = null
    public static function telp(?string $s): ?string
    {
        $d = preg_replace('/\D/', '', (string) $s);
        if (strlen($d) < 8) {
            return null;
        }
        if (str_starts_with($d, '0')) {
            $d = '62'.substr($d, 1);
        }

        return substr($d, 0, 20);
    }

    // "created" agenda Zenwel berformat YYYY-DD-MM HH:MM:SS (hari dan bulan tertukar) -> 'Y-m-d H:i:s' (WIB dianggap, hasil UTC)
    public static function createdAgenda(?string $s): ?string
    {
        if (! preg_match('/^(\d{4})-(\d{2})-(\d{2}) (\d{2}:\d{2}:\d{2})$/', trim((string) $s), $m)) {
            return null;
        }

        return self::utc("$m[1]-$m[3]-$m[2]", $m[4]);
    }
}
