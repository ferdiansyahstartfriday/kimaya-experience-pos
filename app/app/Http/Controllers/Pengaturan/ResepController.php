<?php

namespace App\Http\Controllers\Pengaturan;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

// Bahan layanan: produk + qty per layanan, berlaku di semua cabang (stok dipotong di cabang transaksi).
// 1 bahan = terpotong otomatis saat dibayar; 2+ bahan = CS memilih satu di kasir. Data bacanya ada di LayananController::index.
class ResepController extends Controller
{
    public function storeBahan(Request $request, int $serviceId)
    {
        abort_unless(DB::table('services')->where('id', $serviceId)->exists(), 404);
        $d = $this->bahan($request, $serviceId);
        DB::insert('INSERT INTO service_materials (service_id, product_id, qty) VALUES (?, ?, ?)', [$serviceId, $d['product_id'], $d['qty']]);

        return back();
    }

    public function updateBahan(Request $request, int $id)
    {
        $m = DB::table('service_materials')->where('id', $id)->first();
        abort_unless($m, 404);
        $d = $this->bahan($request, (int) $m->service_id, $id);
        DB::update('UPDATE service_materials SET product_id = ?, qty = ? WHERE id = ?', [$d['product_id'], $d['qty'], $id]);

        return back();
    }

    public function destroyBahan(int $id)
    {
        DB::delete('DELETE FROM service_materials WHERE id = ?', [$id]);

        return back();
    }

    private function bahan(Request $request, int $serviceId, ?int $id = null): array
    {
        $d = $request->validate([
            'product_id' => ['required', Rule::exists('products', 'id')->where('is_active', 1), Rule::unique('service_materials', 'product_id')->where('service_id', $serviceId)->ignore($id)],
            'qty' => 'required|integer|min:1|max:10000000',
        ], ['product_id.unique' => 'Bahan ini sudah ada di layanan ini, ubah qty-nya saja.']);

        return ['product_id' => (int) $d['product_id'], 'qty' => (int) $d['qty']];
    }
}
