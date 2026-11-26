<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;

// Nomor dokumen berurutan per awalan, mis. Nomor::buat('AG-SBY-261124') => "AG-SBY-261124-0018".
// Dipanggil DI DALAM transaksi pembuat dokumen: baris sequences terkunci sampai commit, jadi dua kasir tidak dapat nomor sama
// dan nomor tidak terlompat bila transaksi dibatalkan.
class Nomor
{
    public static function buat(string $awalan, int $lebar = 4): string
    {
        DB::insert('INSERT INTO sequences (name, value) VALUES (?, 1) ON DUPLICATE KEY UPDATE value = value + 1', [$awalan]);
        $n = (int) DB::selectOne('SELECT value FROM sequences WHERE name = ?', [$awalan])->value;

        return $awalan.'-'.str_pad((string) $n, $lebar, '0', STR_PAD_LEFT);
    }
}
