<?php

namespace App\Http\Controllers\Pengaturan;

use App\Http\Controllers\Controller;
use App\Support\Cabang;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

// Bahan layanan: produk + qty per layanan, berlaku di semua cabang (stok dipotong di cabang transaksi).
// Bahan tetap = selalu terpotong saat dibayar; bahan pilihan (2+) = CS memilih satu di Agenda saat Mulai dikerjakan. Data bacanya ada di LayananController::index.
class ResepController extends Controller
{
    public function storeBahan(Request $request, int $serviceId)
    {
        Cabang::izinkanLayanan($request, $serviceId);
        $d = $this->bahan($request, $serviceId);
        DB::insert('INSERT INTO service_materials (service_id, product_id, qty, is_choice, choice_group) VALUES (?, ?, ?, ?, ?)', [$serviceId, $d['product_id'], $d['qty'], $d['is_choice'], $d['choice_group']]);

        return back();
    }

    public function updateBahan(Request $request, int $id)
    {
        $m = DB::table('service_materials')->where('id', $id)->first();
        abort_unless($m, 404);
        Cabang::izinkanLayanan($request, (int) $m->service_id);
        $d = $this->bahan($request, (int) $m->service_id, $id);
        DB::update('UPDATE service_materials SET product_id = ?, qty = ?, is_choice = ?, choice_group = ? WHERE id = ?', [$d['product_id'], $d['qty'], $d['is_choice'], $d['choice_group'], $id]);

        return back();
    }

    public function destroyBahan(Request $request, int $id)
    {
        Cabang::izinkanLayanan($request, (int) DB::table('service_materials')->where('id', $id)->value('service_id'));
        DB::delete('DELETE FROM service_materials WHERE id = ?', [$id]);

        return back();
    }

    private function bahan(Request $request, int $serviceId, ?int $id = null): array
    {
        $d = $request->validate([
            'product_id' => ['required', Rule::exists('products', 'id')->where('is_active', 1), Rule::unique('service_materials', 'product_id')->where('service_id', $serviceId)->ignore($id)],
            'qty' => 'required|integer|min:1|max:10000000',
            'is_choice' => 'boolean',
            'choice_group' => 'required_if:is_choice,1|nullable|integer|min:1|max:20',
        ], ['product_id.unique' => 'Bahan ini sudah ada di layanan ini, ubah qty-nya saja.']);

        return ['product_id' => (int) $d['product_id'], 'qty' => (int) $d['qty'], 'is_choice' => (int) ($d['is_choice'] ?? false), 'choice_group' => ($d['is_choice'] ?? false) ? (int) $d['choice_group'] : 1];
    }
}
