<?php

namespace App\Http\Controllers\Pengaturan;

use App\Http\Controllers\Controller;
use App\Support\Page;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

// Layanan + varian + harga per cabang. Resep bahan & grup pilihan produk menyusul setelah Produk dibangun.
class LayananController extends Controller
{
    public function index(Request $request)
    {
        $q = trim((string) $request->query('q', ''));
        $where = $q === '' ? '1=1' : 's.name LIKE ?';
        $list = Page::of(
            's.id, s.name, s.is_active, c.name AS category, (SELECT COUNT(*) FROM service_variants v WHERE v.service_id = s.id) AS variants, (SELECT g.name FROM service_option_groups g WHERE g.service_id = s.id ORDER BY g.id LIMIT 1) AS option_group',
            "FROM services s JOIN service_categories c ON c.id = s.category_id WHERE $where",
            $q === '' ? [] : ["%$q%"], 's.is_active DESC, s.name', (int) $request->query('page', 1), 8,
        );

        // layanan terpilih: ?id= bila valid, kalau tidak yang pertama di daftar
        $id = (int) $request->query('id');
        if (! DB::table('services')->where('id', $id)->exists()) {
            $id = $list['rows'][0]->id ?? 0;
        }
        $service = DB::selectOne('SELECT s.id, s.name, s.is_active, c.name AS category FROM services s JOIN service_categories c ON c.id = s.category_id WHERE s.id = ?', [$id]);

        $branches = DB::select('SELECT id, name FROM branches WHERE kind = \'outlet\' ORDER BY name');
        $cabang = collect($branches)->firstWhere('id', (int) $request->query('cabang'))->id ?? ($branches[0]->id ?? 0);

        $variants = ['rows' => [], 'total' => 0, 'page' => 1, 'per' => 5];
        $prices = [];
        $materials = ['rows' => [], 'total' => 0, 'page' => 1, 'per' => 5];
        $groups = [];
        $variantList = [];
        if ($service) {
            // price_here = harga di cabang terpilih (null = ikut harga dasar), available_here = 0 bila dimatikan di cabang itu
            $variants = Page::of(
                'v.id, v.name, v.duration_min, v.base_price, v.is_active, p.price AS price_here, COALESCE(p.is_available, 1) AS available_here',
                'FROM service_variants v LEFT JOIN variant_branch_prices p ON p.variant_id = v.id AND p.branch_id = ? WHERE v.service_id = ?',
                [$cabang, $id], 'v.duration_min, v.id', (int) $request->query('vpage', 1), 5,
            );
            $ids = array_column($variants['rows'], 'id');
            if ($ids) {
                $prices = collect(DB::select('SELECT variant_id, branch_id, price, is_available FROM variant_branch_prices WHERE variant_id IN ('.implode(',', array_map('intval', $ids)).')'))->groupBy('variant_id');
            }

            // resep bahan di cabang terpilih + grup pilihan produk (grup tidak per cabang)
            $variantList = DB::select('SELECT id, name FROM service_variants WHERE service_id = ? ORDER BY duration_min, id', [$id]);
            $materials = Page::of(
                'm.id, m.variant_id, v.name AS variant, m.product_id, p.name AS product, p.sku, p.unit, m.qty',
                'FROM service_materials m JOIN service_variants v ON v.id = m.variant_id JOIN products p ON p.id = m.product_id WHERE v.service_id = ? AND m.branch_id = ?',
                [$id, $cabang], 'v.duration_min, v.id, p.name', (int) $request->query('rpage', 1), 5,
            );
            $pilihan = collect(DB::select('SELECT o.group_id, o.product_id, o.qty, p.name, p.unit FROM service_option_products o JOIN products p ON p.id = o.product_id JOIN service_option_groups g ON g.id = o.group_id WHERE g.service_id = ? ORDER BY p.name', [$id]))->groupBy('group_id');
            $groups = array_map(fn ($g) => (object) [...(array) $g, 'items' => ($pilihan[$g->id] ?? collect())->values()], DB::select('SELECT id, name FROM service_option_groups WHERE service_id = ? ORDER BY id', [$id]));
        }

        return Inertia::render('Pengaturan/Layanan', [
            'services' => $list,
            'service' => $service,
            'variants' => $variants,
            'prices' => $prices,
            'materials' => $materials,
            'groups' => $groups,
            'variantList' => $variantList,
            'products' => DB::select('SELECT id, sku, name, unit FROM products WHERE is_active = 1 ORDER BY name'),
            'branches' => $branches,
            'cabang' => $cabang,
            'categories' => DB::select('SELECT id, name FROM service_categories ORDER BY sort_order, name'),
            'filter' => ['q' => $q],
        ]);
    }

    public function store(Request $request)
    {
        $d = $this->validatedService($request);
        $id = DB::transaction(function () use ($d) {
            DB::insert('INSERT INTO services (category_id, name, is_active, created_at, updated_at) VALUES (?, ?, ?, NOW(), NOW())', [$this->kategori($d['category']), $d['name'], $d['is_active']]);

            return (int) DB::getPdo()->lastInsertId();
        });

        return redirect("/layanan?id=$id");
    }

    public function update(Request $request, int $id)
    {
        $d = $this->validatedService($request, $id);
        abort_unless(DB::table('services')->where('id', $id)->exists(), 404);
        DB::transaction(fn () => DB::update('UPDATE services SET category_id=?, name=?, is_active=?, updated_at=NOW() WHERE id=?', [$this->kategori($d['category']), $d['name'], $d['is_active'], $id]));

        return back();
    }

    public function storeVarian(Request $request, int $serviceId)
    {
        abort_unless(DB::table('services')->where('id', $serviceId)->exists(), 404);
        $d = $this->validatedVarian($request, $serviceId);
        DB::transaction(function () use ($d, $serviceId) {
            DB::insert('INSERT INTO service_variants (service_id, name, duration_min, base_price, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())', [$serviceId, $d['name'], $d['duration_min'], $d['base_price'], $d['is_active']]);
            $this->simpanHarga((int) DB::getPdo()->lastInsertId(), $d['prices']);
        });

        return back();
    }

    public function updateVarian(Request $request, int $id)
    {
        $serviceId = DB::table('service_variants')->where('id', $id)->value('service_id');
        abort_unless($serviceId, 404);
        $d = $this->validatedVarian($request, $serviceId, $id);
        DB::transaction(function () use ($d, $id) {
            DB::update('UPDATE service_variants SET name=?, duration_min=?, base_price=?, is_active=?, updated_at=NOW() WHERE id=?', [$d['name'], $d['duration_min'], $d['base_price'], $d['is_active'], $id]);
            $this->simpanHarga($id, $d['prices']);
        });

        return back();
    }

    public function destroyVarian(int $id)
    {
        // Varian yang sudah dipakai agenda/transaksi ditolak foreign key: sarankan nonaktifkan.
        try {
            DB::delete('DELETE FROM service_variants WHERE id = ?', [$id]);
        } catch (QueryException) {
            return back()->withErrors(['hapus' => 'Durasi ini sudah dipakai (agenda atau transaksi), nonaktifkan saja.']);
        }

        return back();
    }

    // Kategori diketik bebas: pakai yang sudah ada (nama sama), kalau belum ada dibuat di urutan terakhir.
    private function kategori(string $name): int
    {
        $id = DB::table('service_categories')->where('name', $name)->value('id');
        if ($id) {
            return $id;
        }
        DB::insert('INSERT INTO service_categories (name, sort_order, created_at, updated_at) VALUES (?, (SELECT COALESCE(MAX(o.sort_order), 0) + 1 FROM service_categories o), NOW(), NOW())', [$name]);

        return (int) DB::getPdo()->lastInsertId();
    }

    // Hanya simpan baris yang menyimpang dari default (harga dasar & tersedia).
    private function simpanHarga(int $variantId, array $prices): void
    {
        DB::delete('DELETE FROM variant_branch_prices WHERE variant_id = ?', [$variantId]);
        foreach ($prices as $p) {
            $price = ($p['price'] ?? '') === '' ? null : (int) $p['price'];
            $ada = (int) ($p['is_available'] ?? 1);
            if ($price !== null || ! $ada) {
                DB::insert('INSERT INTO variant_branch_prices (variant_id, branch_id, price, is_available) VALUES (?, ?, ?, ?)', [$variantId, $p['branch_id'], $price, $ada]);
            }
        }
    }

    private function validatedService(Request $request, ?int $id = null): array
    {
        $d = $request->validate([
            'name' => ['required', 'string', 'max:255', Rule::unique('services', 'name')->ignore($id)],
            'category' => 'required|string|max:255',
            'is_active' => 'boolean',
        ]);

        return ['name' => trim($d['name']), 'category' => trim($d['category']), 'is_active' => (int) ($d['is_active'] ?? 1)];
    }

    private function validatedVarian(Request $request, int $serviceId, ?int $id = null): array
    {
        $d = $request->validate([
            'name' => ['required', 'string', 'max:255', Rule::unique('service_variants', 'name')->where('service_id', $serviceId)->ignore($id)],
            'duration_min' => 'required|integer|min:5|max:600',
            'base_price' => 'required|integer|min:0|max:100000000',
            'is_active' => 'boolean',
            'prices' => 'array',
            'prices.*.branch_id' => 'required|exists:branches,id|distinct',
            'prices.*.price' => 'nullable|integer|min:0|max:100000000',
            'prices.*.is_available' => 'boolean',
        ]);

        return [
            'name' => trim($d['name']), 'duration_min' => (int) $d['duration_min'], 'base_price' => (int) $d['base_price'],
            'is_active' => (int) ($d['is_active'] ?? 1), 'prices' => $d['prices'] ?? [],
        ];
    }
}
