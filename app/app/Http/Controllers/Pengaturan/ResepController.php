<?php

namespace App\Http\Controllers\Pengaturan;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

// Sisi tulis resep bahan per durasi + cabang: baris tetap (selalu terpotong) dan baris pilihan (CS memilih satu di kasir). Data bacanya ada di LayananController::index.
class ResepController extends Controller
{
    private function layanan(int $id): void
    {
        abort_unless(DB::table('services')->where('id', $id)->exists(), 404);
    }

    private function produkAktif(): \Illuminate\Validation\Rules\Exists
    {
        return Rule::exists('products', 'id')->where('is_active', 1);
    }

    public function storeBahan(Request $request, int $serviceId)
    {
        $this->layanan($serviceId);
        $cabang = $request->validate(['branch_id' => 'required|exists:branches,id'])['branch_id'];
        $d = $this->bahan($request, $serviceId, (int) $cabang);
        DB::insert('INSERT INTO service_materials (variant_id, branch_id, product_id, qty, is_choice) VALUES (?, ?, ?, ?, ?)', [$d['variant_id'], $d['branch_id'], $d['product_id'], $d['qty'], $d['is_choice']]);

        return back();
    }

    public function updateBahan(Request $request, int $id)
    {
        $m = DB::table('service_materials')->where('id', $id)->first();
        abort_unless($m, 404);
        $serviceId = (int) DB::table('service_variants')->where('id', $m->variant_id)->value('service_id');
        $d = $this->bahan($request, $serviceId, (int) $m->branch_id, $id); // cabang tidak bisa dipindah
        DB::update('UPDATE service_materials SET variant_id = ?, product_id = ?, qty = ?, is_choice = ? WHERE id = ?', [$d['variant_id'], $d['product_id'], $d['qty'], $d['is_choice'], $id]);

        return back();
    }

    public function destroyBahan(int $id)
    {
        DB::delete('DELETE FROM service_materials WHERE id = ?', [$id]);

        return back();
    }

    // Salin seluruh resep layanan ini dari satu cabang ke cabang lain; resep lama di cabang tujuan diganti.
    public function salin(Request $request, int $serviceId)
    {
        $this->layanan($serviceId);
        $d = $request->validate([
            'from' => 'required|exists:branches,id',
            'to' => 'required|array|min:1',
            'to.*' => ['exists:branches,id', 'distinct', Rule::notIn([$request->input('from')])],
        ]);
        $varian = 'SELECT id FROM service_variants WHERE service_id = ?';
        if (! DB::selectOne("SELECT 1 AS ada FROM service_materials WHERE branch_id = ? AND variant_id IN ($varian) LIMIT 1", [$d['from'], $serviceId])) {
            throw ValidationException::withMessages(['from' => 'Resep di cabang asal masih kosong, tidak ada yang bisa disalin.']);
        }

        DB::transaction(function () use ($d, $serviceId, $varian) {
            foreach ($d['to'] as $cabang) {
                DB::delete("DELETE FROM service_materials WHERE branch_id = ? AND variant_id IN ($varian)", [$cabang, $serviceId]);
                DB::insert("INSERT INTO service_materials (variant_id, branch_id, product_id, qty, is_choice) SELECT variant_id, ?, product_id, qty, is_choice FROM service_materials WHERE branch_id = ? AND variant_id IN ($varian)", [$cabang, $d['from'], $serviceId]);
            }
        });

        return back();
    }

    private function bahan(Request $request, int $serviceId, int $branchId, ?int $id = null): array
    {
        $d = $request->validate([
            'variant_id' => ['required', Rule::exists('service_variants', 'id')->where('service_id', $serviceId)],
            'product_id' => ['required', $this->produkAktif()],
            'qty' => 'required|integer|min:1|max:10000000',
            'jenis' => 'nullable|in:tetap,pilihan',
        ]);
        // satu bahan hanya satu baris per varian per cabang
        $ada = DB::table('service_materials')->where(['variant_id' => $d['variant_id'], 'branch_id' => $branchId, 'product_id' => $d['product_id']])->when($id, fn ($q) => $q->where('id', '!=', $id))->exists();
        if ($ada) {
            throw ValidationException::withMessages(['product_id' => 'Bahan ini sudah ada di resep durasi tersebut, ubah takarannya saja.']);
        }

        return ['variant_id' => (int) $d['variant_id'], 'branch_id' => $branchId, 'product_id' => (int) $d['product_id'], 'qty' => (int) $d['qty'], 'is_choice' => (int) (($d['jenis'] ?? 'tetap') === 'pilihan')];
    }
}
