<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;

// Satu-satunya pintu mengubah stok: update stok cabang + catat pergerakan dalam satu transaksi.
// Restock, opname, penjualan, pemakaian bahan, dan void nanti semua lewat sini.
class Stok
{
    // Ekspresi status stok untuk SQL; butuh alias products = p dan product_stocks = ps (LEFT JOIN, tanpa baris = 0).
    // min_stock NULL = tidak dipantau, jadi tidak pernah "menipis".
    public const STATUS = "CASE WHEN COALESCE(ps.qty, 0) < 0 THEN 'minus' WHEN COALESCE(ps.qty, 0) = 0 THEN 'habis' WHEN p.min_stock IS NOT NULL AND COALESCE(ps.qty, 0) <= p.min_stock THEN 'menipis' ELSE 'aman' END";

    // $qty bertanda. Mengembalikan stok sesudah perubahan. $when = waktu UTC 'Y-m-d H:i:s' (default sekarang).
    public static function ubah(int $product, int $branch, string $type, int $qty, ?int $user, ?string $note = null, ?string $when = null, ?int $sale = null): int
    {
        return DB::transaction(function () use ($product, $branch, $type, $qty, $user, $note, $when, $sale) {
            // upsert menahan kunci baris sampai transaksi selesai, jadi dua kasir tidak saling menimpa
            DB::insert('INSERT INTO product_stocks (product_id, branch_id, qty) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE qty = qty + ?', [$product, $branch, $qty, $qty]);
            $saldo = (int) DB::selectOne('SELECT qty FROM product_stocks WHERE product_id = ? AND branch_id = ?', [$product, $branch])->qty;
            DB::insert('INSERT INTO stock_movements (product_id, branch_id, type, qty, balance, sale_id, user_id, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [$product, $branch, $type, $qty, $saldo, $sale, $user, $note, $when ?? now()->toDateTimeString()]);

            return $saldo;
        });
    }
}
