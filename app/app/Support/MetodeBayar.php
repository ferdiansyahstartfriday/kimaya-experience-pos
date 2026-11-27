<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

// Aturan: tidak ada baris di payment_method_branches = metode berlaku di semua cabang outlet (bukan cabang Online).
class MetodeBayar
{
    /** @return array<int, int[]> metode_id => id cabang tempat berlaku, untuk metode aktif */
    public static function cabangPerMetode(): array
    {
        $semua = DB::table('branches')->where('kind', 'outlet')->pluck('id')->all();   // "semua cabang" = semua outlet; cabang Online hanya punya metode yang menyebutnya (Transfer Moota)
        $batas = DB::table('payment_method_branches')->get()->groupBy('payment_method_id');
        $out = [];
        foreach (DB::table('payment_methods')->where('is_active', 1)->pluck('id') as $id) {
            $out[$id] = isset($batas[$id]) ? $batas[$id]->pluck('branch_id')->all() : $semua;
        }

        return $out;
    }

    /**
     * Atur metode aktif apa saja yang berlaku di satu cabang (form Cabang). Metode nonaktif tidak disentuh.
     * Bila semua cabang akhirnya terpilih, pembatasan dihapus (kembali "Semua cabang").
     */
    public static function syncCabang(int $branchId, array $metodeIds): void
    {
        $semua = DB::table('branches')->where('kind', 'outlet')->pluck('id')->all();   // "semua cabang" = semua outlet; cabang Online hanya punya metode yang menyebutnya (Transfer Moota)
        DB::transaction(function () use ($branchId, $metodeIds, $semua) {
            foreach (self::cabangPerMetode() as $id => $berlaku) {
                $baru = in_array($id, $metodeIds, true)
                    ? array_values(array_unique([...$berlaku, $branchId]))
                    : array_values(array_diff($berlaku, [$branchId]));
                if (! $baru) {
                    throw ValidationException::withMessages(['method_ids' => 'Tiap metode bayar harus berlaku di minimal 1 cabang. Nonaktifkan lewat menu Metode bayar bila tidak dipakai.']);
                }
                self::simpan($id, count($baru) === count($semua) ? null : $baru);
            }
        });
    }

    /** $cabangIds null = semua cabang */
    public static function simpan(int $metodeId, ?array $cabangIds): void
    {
        DB::delete('DELETE FROM payment_method_branches WHERE payment_method_id = ?', [$metodeId]);
        foreach ($cabangIds ?? [] as $b) {
            DB::insert('INSERT INTO payment_method_branches (payment_method_id, branch_id) VALUES (?, ?)', [$metodeId, $b]);
        }
    }
}
