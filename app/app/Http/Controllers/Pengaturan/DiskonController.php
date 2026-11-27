<?php

namespace App\Http\Controllers\Pengaturan;

use App\Http\Controllers\Controller;
use App\Support\Page;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

// Tipe diskon preset yang dipilih CS di kasir. Tidak dihapus, hanya dinonaktifkan.
class DiskonController extends Controller
{
    public function index(Request $request)
    {
        $status = in_array($request->query('status'), ['aktif', 'nonaktif'], true) ? $request->query('status') : null;
        $q = trim((string) $request->query('q', ''));

        $where = ['1=1'];
        $bind = [];
        if ($status) { $where[] = 'is_active = ?'; $bind[] = $status === 'aktif' ? 1 : 0; }
        if ($q !== '') { $where[] = 'name LIKE ?'; $bind[] = "%$q%"; }

        $data = Page::of('id, name, type, value, all_branches, is_active', 'FROM discount_types WHERE '.implode(' AND ', $where), $bind, 'id', (int) $request->query('page', 1), 6);
        $batas = DB::table('discount_type_branches')->get()->groupBy('discount_type_id');
        $data['rows'] = array_map(fn ($d) => (object) [...(array) $d, 'branch_ids' => $d->all_branches ? null : ($batas[$d->id] ?? collect())->pluck('branch_id')->all()], $data['rows']);

        $n = collect(DB::select('SELECT is_active, COUNT(*) AS n FROM discount_types GROUP BY is_active'))->pluck('n', 'is_active');

        return Inertia::render('Pengaturan/Diskon', [
            'discounts' => $data,
            'counts' => ['semua' => $n->sum(), 'aktif' => $n[1] ?? 0, 'nonaktif' => $n[0] ?? 0],
            'filter' => ['status' => $status, 'q' => $q],
            'branches' => DB::select('SELECT id, name FROM branches WHERE kind = \'outlet\' ORDER BY name'),
        ]);
    }

    public function store(Request $request)
    {
        $d = $this->validated($request);
        DB::transaction(function () use ($d) {
            DB::insert('INSERT INTO discount_types (name, type, value, all_branches, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())',
                [$d['name'], $d['type'], $d['value'], $d['all_branches'], $d['is_active']]);
            $this->simpanCabang((int) DB::getPdo()->lastInsertId(), $d['branch_ids']);
        });

        return back();
    }

    public function update(Request $request, int $id)
    {
        $d = $this->validated($request, $id);
        abort_unless(DB::table('discount_types')->where('id', $id)->exists(), 404);
        DB::transaction(function () use ($d, $id) {
            DB::update('UPDATE discount_types SET name=?, type=?, value=?, all_branches=?, is_active=?, updated_at=NOW() WHERE id=?',
                [$d['name'], $d['type'], $d['value'], $d['all_branches'], $d['is_active'], $id]);
            $this->simpanCabang($id, $d['branch_ids']);
        });

        return back();
    }

    private function simpanCabang(int $id, array $branchIds): void
    {
        DB::delete('DELETE FROM discount_type_branches WHERE discount_type_id = ?', [$id]);
        foreach ($branchIds as $b) {
            DB::insert('INSERT INTO discount_type_branches (discount_type_id, branch_id) VALUES (?, ?)', [$id, $b]);
        }
    }

    private function validated(Request $request, ?int $id = null): array
    {
        $d = $request->validate([
            'name' => ['required', 'string', 'max:255', Rule::unique('discount_types', 'name')->ignore($id)],
            'type' => 'required|in:percent,nominal',
            'value' => ['required', 'integer', 'min:1', $request->input('type') === 'percent' ? 'max:100' : 'max:100000000'],
            'scope' => 'required|in:all,some',
            'branch_ids' => 'required_if:scope,some|array',
            'branch_ids.*' => 'exists:branches,id',
            'is_active' => 'boolean',
        ]);

        return [
            'name' => $d['name'], 'type' => $d['type'], 'value' => (int) $d['value'],
            'all_branches' => (int) ($d['scope'] === 'all'),
            'branch_ids' => $d['scope'] === 'some' ? array_values(array_unique($d['branch_ids'])) : [],
            'is_active' => (int) ($d['is_active'] ?? 0),
        ];
    }
}
