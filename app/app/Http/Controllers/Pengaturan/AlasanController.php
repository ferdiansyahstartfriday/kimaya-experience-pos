<?php

namespace App\Http\Controllers\Pengaturan;

use App\Http\Controllers\Controller;
use App\Support\Page;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

// Alasan yang wajib dipilih CS saat agenda dibatalkan / no-show. Tidak dihapus, hanya dinonaktifkan.
class AlasanController extends Controller
{
    public function index(Request $request)
    {
        return Inertia::render('Pengaturan/Alasan', [
            'reasons' => Page::of('id, name, is_active', 'FROM cancellation_reasons', [], 'id', (int) $request->query('page', 1)),
        ]);
    }

    public function store(Request $request)
    {
        $d = $this->validated($request);
        DB::insert('INSERT INTO cancellation_reasons (name, is_active, created_at, updated_at) VALUES (?, ?, NOW(), NOW())', [$d['name'], $d['is_active']]);

        return back();
    }

    public function update(Request $request, int $id)
    {
        $d = $this->validated($request, $id);
        abort_unless(DB::table('cancellation_reasons')->where('id', $id)->exists(), 404);
        DB::update('UPDATE cancellation_reasons SET name = ?, is_active = ?, updated_at = NOW() WHERE id = ?', [$d['name'], $d['is_active'], $id]);

        return back();
    }

    private function validated(Request $request, ?int $id = null): array
    {
        $d = $request->validate([
            'name' => ['required', 'string', 'max:255', Rule::unique('cancellation_reasons', 'name')->ignore($id)],
            'is_active' => 'boolean',
        ]);

        return ['name' => trim($d['name']), 'is_active' => (int) ($d['is_active'] ?? 1)]; // tambah cepat: aktif secara default
    }
}
