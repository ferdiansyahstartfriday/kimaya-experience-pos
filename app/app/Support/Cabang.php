<?php

namespace App\Support;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

// Cabang yang boleh dilihat user + cabang terpilih (?cabang=). CS selalu hanya cabangnya sendiri, ditentukan server.
class Cabang
{
    // $online true hanya untuk Analitik/Settlement: cabang Online bukan tempat operasional (kasir, agenda, komisi, pengaturan).
    public static function pilih(Request $request, bool $online = false): array
    {
        $u = $request->user();
        $branches = $u->role === 'cs'
            ? DB::select('SELECT id, name FROM branches WHERE id = ?', [$u->branch_id])
            : DB::select('SELECT id, name FROM branches'.($online ? '' : " WHERE kind = 'outlet'").' ORDER BY name');
        $dipilih = collect($branches)->firstWhere('id', (int) $request->query('cabang'))->id ?? ($branches[0]->id ?? 0);

        return [$branches, (int) $dipilih];
    }

    // Cabang untuk laporan/beranda: CS terkunci ke cabangnya; Admin/Owner boleh ?cabang=id, kosong = semua cabang (null)
    public static function filter(Request $request): ?int
    {
        $u = $request->user();
        if ($u->role === 'cs') {
            return (int) $u->branch_id;
        }
        $id = (int) $request->query('cabang');

        return $id && DB::table('branches')->where('id', $id)->exists() ? $id : null;
    }

    // Cabang daftar customer yang belum punya (dibuat Admin / app member) = cabang transaksi atau agenda pertamanya
    public static function daftar(?int $customer, int $cabang): void
    {
        if ($customer) {
            DB::update('UPDATE customers SET branch_id = ? WHERE id = ? AND branch_id IS NULL', [$cabang, $customer]);
        }
    }
}
