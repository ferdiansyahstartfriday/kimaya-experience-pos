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
        // banyak bahan sekaligus ke satu kelompok (Tetap / Bahan N); satu product_id+qty = format lama, tetap diterima
        if (! $request->has('items')) {
            $b = $this->bahan($request, $serviceId);
            DB::insert('INSERT INTO service_materials (service_id, product_id, qty, is_choice, choice_group) VALUES (?, ?, ?, ?, ?)', [$serviceId, $b['product_id'], $b['qty'], $b['is_choice'], $b['choice_group']]);

            return back();
        }
        $d = $request->validate([
            'items' => 'required|array|min:1|max:50',
            'items.*.product_id' => ['required', 'distinct', Rule::exists('products', 'id')->where('is_active', 1), Rule::unique('service_materials', 'product_id')->where('service_id', $serviceId)],
            'items.*.qty' => 'required|integer|min:1|max:10000000',
            'is_choice' => 'boolean',
            'choice_group' => 'required_if:is_choice,1|nullable|integer|min:1|max:20',
        ], ['items.*.product_id.unique' => 'Bahan ini sudah ada di layanan ini, ubah qty-nya saja.', 'items.*.qty.required' => 'Isi qty bahan yang dicentang.']);
        $pilihan = (int) ($d['is_choice'] ?? false);
        DB::transaction(function () use ($d, $serviceId, $pilihan) {
            foreach ($d['items'] as $i) {
                DB::insert('INSERT INTO service_materials (service_id, product_id, qty, is_choice, choice_group) VALUES (?, ?, ?, ?, ?)', [$serviceId, $i['product_id'], $i['qty'], $pilihan, $pilihan ? (int) $d['choice_group'] : 1]);
            }
        });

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
