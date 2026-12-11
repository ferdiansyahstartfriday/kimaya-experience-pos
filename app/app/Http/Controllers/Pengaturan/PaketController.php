<?php

namespace App\Http\Controllers\Pengaturan;

use App\Http\Controllers\Controller;
use App\Support\Cabang;
use App\Support\Page;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

// Paket layanan milik satu cabang: beberapa durasi layanan cabang itu dijual bersama. Tiap isi punya diskonnya sendiri dari harga
// normal variannya (bukan satu harga flat untuk seluruh paket); harga final tiap isi = base_price - discount, dan harga paket yang
// ditampilkan cuma jumlah dari situ. Tiap isi tetap punya harga, terapis, bahan, agenda, dan komisinya sendiri.
// Di kasir semua isi masuk keranjang sekaligus.
class PaketController extends Controller
{
    public function index(Request $request)
    {
        [$branches, $cabang] = Cabang::pilih($request);
        $q = trim((string) $request->query('q', ''));
        $data = Page::of('p.id, p.name, p.is_active', 'FROM service_packages p WHERE p.branch_id = ?'.($q !== '' ? ' AND p.name LIKE ?' : ''), $q !== '' ? [$cabang, "%$q%"] : [$cabang], 'p.is_active DESC, p.name', (int) $request->query('page', 1));
        $ids = array_column($data['rows'], 'id') ?: [0];
        $isi = collect(DB::select('SELECT i.id, i.package_id, i.variant_id, i.product_id, i.price, s.name AS service, v.duration_min, v.base_price, pr.name AS bahan
            FROM service_package_items i JOIN service_variants v ON v.id = i.variant_id JOIN services s ON s.id = v.service_id LEFT JOIN products pr ON pr.id = i.product_id
            WHERE i.package_id IN ('.implode(',', array_fill(0, count($ids), '?')).') ORDER BY i.id', $ids))->groupBy('package_id');
        $data['rows'] = array_map(fn ($p) => (object) [...(array) $p, 'items' => ($isi[$p->id] ?? collect())->values()], $data['rows']);

        // pilihan di form: durasi aktif layanan cabang ini + bahan pilihan layanannya
        $pilihan = collect(DB::select('SELECT m.service_id, p.id, p.name FROM service_materials m JOIN products p ON p.id = m.product_id WHERE m.is_choice = 1 ORDER BY p.name'))->groupBy('service_id');
        $varian = array_map(fn ($v) => [...(array) $v, 'bahan' => ($pilihan[$v->service_id] ?? collect())->map(fn ($p) => ['id' => $p->id, 'name' => $p->name])->values()],
            DB::select('SELECT v.id, v.service_id, s.name AS service, v.duration_min, v.base_price FROM service_variants v JOIN services s ON s.id = v.service_id WHERE s.branch_id = ? AND v.is_active = 1 AND s.is_active = 1 ORDER BY s.name, v.duration_min', [$cabang]));

        return Inertia::render('Pengaturan/Paket', ['packages' => $data, 'varian' => $varian, 'branches' => $branches, 'cabang' => $cabang, 'filter' => ['q' => $q]]);
    }

    public function store(Request $request)
    {
        $cabang = (int) $request->validate(['branch_id' => ['required', 'integer', Rule::exists('branches', 'id')->where('kind', 'outlet')]])['branch_id'];
        Cabang::izinkan($request, $cabang);
        $d = $this->validated($request, $cabang);
        DB::transaction(function () use ($d, $cabang) {
            $id = DB::table('service_packages')->insertGetId(['branch_id' => $cabang, 'name' => $d['name'], 'is_active' => $d['is_active'], 'created_at' => now(), 'updated_at' => now()]);
            $this->simpanIsi($id, $d['items']);
        });

        return back();
    }

    public function update(Request $request, int $id)
    {
        $cabang = DB::table('service_packages')->where('id', $id)->value('branch_id');
        abort_unless($cabang, 404);
        Cabang::izinkan($request, (int) $cabang);
        $d = $this->validated($request, (int) $cabang, $id);
        DB::transaction(function () use ($d, $id) {
            DB::table('service_packages')->where('id', $id)->update(['name' => $d['name'], 'is_active' => $d['is_active'], 'updated_at' => now()]);
            // isi lama dihapus; agenda yang sudah memakai isi lama kehilangan harga paket (nullOnDelete) dan kembali ke harga normal
            DB::table('service_package_items')->where('package_id', $id)->delete();
            $this->simpanIsi($id, $d['items']);
        });

        return back();
    }

    public function destroy(Request $request, int $id)
    {
        $cabang = DB::table('service_packages')->where('id', $id)->value('branch_id');
        abort_unless($cabang, 404);
        Cabang::izinkan($request, (int) $cabang);
        DB::table('service_packages')->where('id', $id)->delete();

        return back();
    }

    private function simpanIsi(int $id, array $items): void
    {
        foreach ($items as $i) {
            DB::table('service_package_items')->insert(['package_id' => $id, 'variant_id' => $i['variant_id'], 'product_id' => $i['product_id'] ?? null, 'price' => $i['price']]);
        }
    }

    private function validated(Request $request, int $cabang, ?int $id = null): array
    {
        $d = $request->validate([
            'name' => ['required', 'string', 'max:150', Rule::unique('service_packages', 'name')->where('branch_id', $cabang)->ignore($id)],
            'is_active' => 'boolean',
            'items' => 'required|array|min:2|max:10',
            'items.*.variant_id' => 'required|integer|exists:service_variants,id',
            'items.*.product_id' => 'nullable|integer',
            'items.*.discount_mode' => 'required|in:nominal,percent',
            'items.*.discount' => 'required|integer|min:0',
        ], ['items.min' => 'Paket berisi minimal 2 layanan.', 'name.unique' => 'Nama paket ini sudah ada di cabang ini.']);
        foreach ($d['items'] as $n => $i) {
            // isi paket harus layanan cabang paket itu sendiri; harga finalnya = harga normal - diskon isi itu (nominal atau persen)
            $v = DB::selectOne('SELECT v.base_price FROM service_variants v JOIN services s ON s.id = v.service_id WHERE v.id = ? AND s.branch_id = ?', [$i['variant_id'], $cabang]);
            if (! $v) {
                throw ValidationException::withMessages(["items.$n.variant_id" => 'Layanan ini bukan milik cabang paket.']);
            }
            if ($i['discount_mode'] === 'percent') {
                if ($i['discount'] > 100) {
                    throw ValidationException::withMessages(["items.$n.discount" => 'Diskon persen maksimal 100%.']);
                }
                $potongan = (int) round($v->base_price * $i['discount'] / 100);
            } else {
                if ($i['discount'] > $v->base_price) {
                    throw ValidationException::withMessages(["items.$n.discount" => 'Diskon tidak boleh melebihi harga normal.']);
                }
                $potongan = $i['discount'];
            }
            // bahan bawaan harus salah satu bahan pilihan layanan itu
            if (! empty($i['product_id']) && ! DB::selectOne('SELECT 1 AS x FROM service_variants v JOIN service_materials m ON m.service_id = v.service_id AND m.is_choice = 1 WHERE v.id = ? AND m.product_id = ?', [$i['variant_id'], $i['product_id']])) {
                throw ValidationException::withMessages(["items.$n.product_id" => 'Bahan ini bukan pilihan layanan tersebut.']);
            }
            $d['items'][$n]['price'] = $v->base_price - $potongan;
        }
        $d['is_active'] = (int) ($d['is_active'] ?? true);

        return $d;
    }
}
