<?php

namespace App\Http\Controllers;

use App\Support\Audit;
use App\Support\Jadwal;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

// Kas masuk/keluar laci di luar penjualan (Zenwel: Kas Masuk/Keluar), dicatat CS dari Kasir untuk cabangnya, hari ini (WIB).
// Ikut total sistem Tunai di Settlement tanggal itu; setelah tanggal itu di-settle, catatannya terkunci.
class KasController extends Controller
{
    public function index(Request $request)
    {
        $cabang = (int) $request->user()->branch_id;
        $tgl = Jadwal::hariIni();
        [$a, $b] = Jadwal::rentang($tgl);
        $rows = DB::select("SELECT k.id, k.type, k.amount, k.description, k.occurred_at, u.name AS oleh FROM cash_movements k LEFT JOIN users u ON u.id = k.user_id
            WHERE k.branch_id = ? AND k.origin = 'pos' AND k.occurred_at >= ? AND k.occurred_at < ? ORDER BY k.occurred_at DESC, k.id DESC", [$cabang, $a, $b]);

        return response()->json([
            'tgl' => $tgl, 'terkunci' => $this->terkunci($cabang, $tgl),
            'masuk' => (int) array_sum(array_map(fn ($r) => $r->type === 'in' ? $r->amount : 0, $rows)),
            'keluar' => (int) array_sum(array_map(fn ($r) => $r->type === 'out' ? $r->amount : 0, $rows)),
            'rows' => array_map(fn ($r) => ['id' => (int) $r->id, 'type' => $r->type, 'amount' => (int) $r->amount, 'description' => $r->description, 'jam' => Jadwal::wib($r->occurred_at)->format('H.i'), 'oleh' => $r->oleh], $rows),
        ]);
    }

    public function store(Request $request)
    {
        $d = $request->validate(['type' => 'required|in:in,out', 'amount' => 'required|integer|min:1|max:1000000000', 'description' => 'required|string|min:3|max:255'], [
            'description.required' => 'Isi keterangan, mis. "Beli galon" atau "Tambah uang kembalian".', 'description.min' => 'Keterangan minimal 3 huruf.', 'amount.min' => 'Nominal harus lebih dari 0.',
        ]);
        $u = $request->user();
        $cabang = (int) $u->branch_id;

        DB::transaction(function () use ($d, $u, $cabang) {
            DB::selectOne('SELECT id FROM branches WHERE id = ? FOR UPDATE', [$cabang]);   // berurutan dengan simpan settlement
            if ($this->terkunci($cabang, Jadwal::hariIni())) {
                throw ValidationException::withMessages(['amount' => 'Hari ini sudah di-settle, kas tidak bisa ditambah lagi.']);
            }
            DB::insert('INSERT INTO cash_movements (branch_id, type, amount, description, occurred_at, user_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())',
                [$cabang, $d['type'], $d['amount'], trim($d['description']), now()->toDateTimeString(), $u->id]);
            Audit::catat($u->id, 'kas.'.$d['type'], 'cash_movements', (int) DB::getPdo()->lastInsertId(), null, ['amount' => $d['amount'], 'description' => trim($d['description'])]);
        });

        return response()->json(['ok' => true]);
    }

    // Hapus catatan salah input: hanya hari ini, cabangnya sendiri, dan belum di-settle
    public function destroy(Request $request, int $id)
    {
        $u = $request->user();
        $cabang = (int) $u->branch_id;

        DB::transaction(function () use ($id, $u, $cabang) {
            DB::selectOne('SELECT id FROM branches WHERE id = ? FOR UPDATE', [$cabang]);
            [$a, $b] = Jadwal::rentang(Jadwal::hariIni());
            $k = DB::selectOne("SELECT * FROM cash_movements WHERE id = ? AND branch_id = ? AND origin = 'pos' AND occurred_at >= ? AND occurred_at < ?", [$id, $cabang, $a, $b]);
            abort_unless($k, 404);
            if ($this->terkunci($cabang, Jadwal::hariIni())) {
                throw ValidationException::withMessages(['amount' => 'Hari ini sudah di-settle, catatan kas terkunci.']);
            }
            DB::delete('DELETE FROM cash_movements WHERE id = ?', [$id]);
            Audit::catat($u->id, 'kas.hapus', 'cash_movements', $id, ['type' => $k->type, 'amount' => (int) $k->amount, 'description' => $k->description], null);
        });

        return response()->json(['ok' => true]);
    }

    private function terkunci(int $cabang, string $tgl): bool
    {
        return (bool) DB::selectOne('SELECT 1 AS x FROM settlements WHERE branch_id = ? AND business_date = ?', [$cabang, $tgl]);
    }
}
