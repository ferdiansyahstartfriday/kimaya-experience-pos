<?php

namespace App\Http\Controllers\Pengaturan;

use App\Http\Controllers\Controller;
use App\Support\Page;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class CabangController extends Controller
{
    public function index(Request $request)
    {
        return Inertia::render('Pengaturan/Cabang', [
            'branches' => Page::of('*', 'FROM branches', [], 'name', (int) $request->query('page', 1)),
        ]);
    }

    public function store(Request $request)
    {
        DB::insert('INSERT INTO branches (code, name, address, phone, opening_hours, tax_enabled, tax_percent, service_enabled, service_percent, price_mode, is_active, created_at, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())', $this->validated($request));

        return back();
    }

    public function update(Request $request, int $id)
    {
        DB::update('UPDATE branches SET code=?, name=?, address=?, phone=?, opening_hours=?, tax_enabled=?, tax_percent=?, service_enabled=?, service_percent=?, price_mode=?, is_active=?, updated_at=NOW() WHERE id=?', [...$this->validated($request, $id), $id]);

        return back();
    }

    public function destroy(int $id)
    {
        // Cabang yang sudah dipakai (akun, transaksi, dst) ditolak oleh foreign key: sarankan nonaktifkan.
        try {
            DB::delete('DELETE FROM branches WHERE id = ?', [$id]);
        } catch (QueryException) {
            return back()->withErrors(['hapus' => 'Cabang ini sudah dipakai (akun atau transaksi), nonaktifkan saja.']);
        }

        return back();
    }

    // Urutan kunci = urutan kolom di INSERT/UPDATE di atas.
    private function validated(Request $request, ?int $id = null): array
    {
        $d = $request->validate([
            'code' => ['required', 'string', 'alpha_num:ascii', 'max:10', Rule::unique('branches', 'code')->ignore($id)],
            'name' => 'required|string|max:255',
            'address' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:20',
            'opening_hours' => 'nullable|string|max:50',
            'tax_enabled' => 'boolean',
            'tax_percent' => 'required_if:tax_enabled,true|nullable|numeric|between:0,100',
            'service_enabled' => 'boolean',
            'service_percent' => 'required_if:service_enabled,true|nullable|numeric|between:0,100',
            'price_mode' => 'required|in:exclusive,inclusive',
            'is_active' => 'boolean',
        ]);

        return [
            strtoupper($d['code']), $d['name'], $d['address'] ?? null, $d['phone'] ?? null, $d['opening_hours'] ?? null,
            (int) ($d['tax_enabled'] ?? 0), $d['tax_percent'] ?? 0,
            (int) ($d['service_enabled'] ?? 0), $d['service_percent'] ?? 0,
            $d['price_mode'], (int) ($d['is_active'] ?? 0),
        ];
    }
}
