<?php

namespace App\Http\Controllers\Pengaturan;

use App\Http\Controllers\Controller;
use App\Support\MetodeBayar;
use App\Support\Page;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

// Metode bayar dicatat manual (tanpa integrasi mesin). Tidak ada hapus: yang sudah dipakai transaksi hanya dinonaktifkan.
class MetodeController extends Controller
{
    public function index(Request $request)
    {
        $data = Page::of('id, name, type, is_active', 'FROM payment_methods', [], 'id', (int) $request->query('page', 1));

        // cabang berlaku per metode (kosong = semua cabang)
        $batas = DB::table('payment_method_branches')->get()->groupBy('payment_method_id');
        $data['rows'] = array_map(fn ($m) => (object) [...(array) $m, 'branch_ids' => $batas->has($m->id) ? $batas[$m->id]->pluck('branch_id')->all() : null], $data['rows']);

        return Inertia::render('Pengaturan/Metode', [
            'methods' => $data,
            'branches' => DB::select('SELECT id, name FROM branches WHERE kind = \'outlet\' ORDER BY name'),
        ]);
    }

    public function store(Request $request)
    {
        $d = $this->validated($request, null, ['type' => 'required|in:cash,qris,edc,transfer']); // voucher & poin bawaan sistem
        $id = DB::table('payment_methods')->insertGetId(['name' => $d['name'], 'type' => $d['type'], 'is_active' => $d['is_active'], 'created_at' => now(), 'updated_at' => now()]);
        MetodeBayar::simpan($id, $d['branch_ids']);

        return back();
    }

    public function update(Request $request, int $id)
    {
        $d = $this->validated($request, $id);
        abort_unless(DB::table('payment_methods')->where('id', $id)->exists(), 404);
        DB::update('UPDATE payment_methods SET name = ?, is_active = ?, updated_at = NOW() WHERE id = ?', [$d['name'], $d['is_active'], $id]); // tipe tidak bisa diubah
        MetodeBayar::simpan($id, $d['branch_ids']);

        return back();
    }

    private function validated(Request $request, ?int $id, array $extra = []): array
    {
        $d = $request->validate([
            'name' => ['required', 'string', 'max:255', Rule::unique('payment_methods', 'name')->ignore($id)],
            'scope' => 'required|in:all,some',
            'branch_ids' => 'required_if:scope,some|array',
            'branch_ids.*' => 'exists:branches,id',
            'is_active' => 'boolean',
        ] + $extra);
        $d['branch_ids'] = $d['scope'] === 'some' ? array_values(array_unique($d['branch_ids'])) : null;
        $d['is_active'] = (int) ($d['is_active'] ?? 0);

        return $d;
    }
}
