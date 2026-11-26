<?php

namespace App\Support;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

// Cabang yang boleh dilihat user + cabang terpilih (?cabang=). CS selalu hanya cabangnya sendiri, ditentukan server.
class Cabang
{
    public static function pilih(Request $request): array
    {
        $u = $request->user();
        $branches = $u->role === 'cs'
            ? DB::select('SELECT id, name FROM branches WHERE id = ?', [$u->branch_id])
            : DB::select('SELECT id, name FROM branches ORDER BY name');
        $dipilih = collect($branches)->firstWhere('id', (int) $request->query('cabang'))->id ?? ($branches[0]->id ?? 0);

        return [$branches, (int) $dipilih];
    }
}
