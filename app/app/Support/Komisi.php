<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;

// Komisi satu baris transaksi, dihitung saat transaksi disimpan lalu di-snapshot di sale_items.commission_amount.
// Prioritas (paling spesifik menang): terapis + item > terapis > item > umum. Persen dihitung dari nilai baris setelah diskon;
// nominal tetap dikali qty. Tanpa terapis hanya aturan item/umum yang berlaku.
class Komisi
{
    // $scope: service | product | membership. $item = variant_id / product_id (NULL untuk membership).
    public static function hitung(string $scope, ?int $item, ?int $terapis, int $qty, int $net): int
    {
        $aturan = DB::select('SELECT therapist_id, item_id, type, value FROM commission_rules WHERE scope = ? AND is_active = 1 AND (therapist_id IS NULL OR therapist_id = ?) AND (item_id IS NULL OR item_id = ?)',
            [$scope, (int) $terapis, (int) $item]);

        // skor: terapis cocok = 2, item cocok = 1 (terapis lebih menentukan dari item hanya bila item tidak cocok)
        usort($aturan, fn ($a, $b) => self::skor($b) <=> self::skor($a));
        $r = $aturan[0] ?? null;
        if (! $r) {
            return 0;
        }

        return $r->type === 'percent' ? (int) round($net * $r->value / 100) : (int) $r->value * $qty;
    }

    // terapis+item (3) > terapis (2) > item (1) > umum (0)
    private static function skor(object $r): int
    {
        return ($r->therapist_id ? 2 : 0) + ($r->item_id ? 1 : 0);
    }
}
