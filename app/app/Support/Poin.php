<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

// Satu-satunya pintu mutasi poin (seperti Stok untuk stok): catat ke ledger, saldo = SUM(points).
// Kasir (earn, redeem), void, penyesuaian manual, dan migrasi Zenwel semua lewat sini.
class Poin
{
    public static function saldo(int $customer): int
    {
        return (int) DB::selectOne('SELECT COALESCE(SUM(points), 0) AS s FROM point_ledger WHERE customer_id = ?', [$customer])->s;
    }

    // $points bertanda. Baris customer dikunci dulu supaya dua kasir tidak menukar poin yang sama.
    // $boleh_minus hanya untuk void (menarik poin yang sudah terpakai); selain itu saldo tidak boleh jatuh di bawah 0.
    public static function ubah(int $customer, string $type, int $points, ?int $user, ?string $note = null, ?int $sale = null, bool $bolehMinus = false): int
    {
        return DB::transaction(function () use ($customer, $type, $points, $user, $note, $sale, $bolehMinus) {
            DB::selectOne('SELECT id FROM customers WHERE id = ? FOR UPDATE', [$customer]);
            $baru = self::saldo($customer) + $points;
            if ($baru < 0 && ! $bolehMinus) {
                throw ValidationException::withMessages(['points' => 'Saldo poin tidak cukup, saldo sekarang '.self::saldo($customer).'.']);
            }
            DB::insert('INSERT INTO point_ledger (customer_id, type, points, sale_id, user_id, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [$customer, $type, $points, $sale, $user, $note, now()->toDateTimeString()]);

            return $baru;
        });
    }
}
