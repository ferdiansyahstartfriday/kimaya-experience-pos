<?php

namespace App\Http\Controllers;

use App\Support\Audit;
use App\Support\Page;
use App\Support\Setting;
use App\Support\Toko;
use App\Support\Voucher;
use App\Support\Wa;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

// Menu Toko Online (hanya Admin): kelola etalase dan lihat pesanan masuk. Settlement dan laporan ada di Analitik, bukan di sini.
class TokoController extends Controller
{
    private const STATUS = ['unpaid', 'paid', 'completed', 'expired', 'review', 'cancelled', 'refunded'];

    // ---------------------------------------------------------------- pesanan

    public function pesanan(Request $request)
    {
        $status = in_array($request->query('status'), self::STATUS, true) ? $request->query('status') : null;
        $q = trim((string) $request->query('q', ''));
        $where = ['1=1'];
        $bind = [];
        if ($status) {
            $where[] = 'o.status = ?';
            $bind[] = $status;
        }
        if ($q !== '') {
            $where[] = '(o.order_no LIKE ? OR o.buyer_name LIKE ? OR o.buyer_phone LIKE ?)';
            array_push($bind, "%$q%", "%$q%", '%'.preg_replace('/\D/', '', $q).'%');
        }
        $hitung = collect(DB::select('SELECT status, COUNT(*) AS n FROM shop_orders GROUP BY status'))->pluck('n', 'status');

        return Inertia::render('Toko/Pesanan', [
            'orders' => Page::of(
                "o.id, o.order_no, o.buyer_name, o.buyer_phone, o.payable_total, o.status, o.created_at, (SELECT GROUP_CONCAT(CONCAT(i.qty, 'x ', i.item_name) SEPARATOR ', ') FROM shop_order_items i WHERE i.order_id = o.id) AS items",
                'FROM shop_orders o WHERE '.implode(' AND ', $where), $bind, 'o.id DESC', (int) $request->query('page', 1),
            ),
            'status' => $status, 'q' => $q,
            'counts' => array_merge(['all' => $hitung->sum()], $hitung->all()),
            // perlu dicek: uang masuk tanpa pesanan, pesanan review, dan pesanan lunas yang tidak punya pembayaran Transfer Moota (harusnya tidak pernah terjadi)
            'cek' => [
                'mutasi' => (int) DB::table('moota_mutations')->where('status', 'unmatched')->count(),
                'review' => (int) ($hitung['review'] ?? 0),
                'tidakCocok' => (int) DB::selectOne("SELECT COUNT(*) AS n FROM shop_orders o WHERE o.sale_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM sale_payments p WHERE p.sale_id = o.sale_id AND p.payment_method_id = ?)", [Toko::metode()])->n,
            ],
            'mutasi' => DB::select("SELECT id, amount, mutated_at, description FROM moota_mutations WHERE status = 'unmatched' ORDER BY id DESC LIMIT 20"),
        ]);
    }

    public function pesananShow(int $id)
    {
        $o = DB::selectOne('SELECT o.*, c.code AS coupon_code FROM shop_orders o LEFT JOIN shop_coupons c ON c.id = o.coupon_id WHERE o.id = ?', [$id]);
        abort_unless($o, 404);
        $kode = $o->sale_id ? DB::select('SELECT code, expires_on, status, name FROM voucher_codes WHERE sale_id = ? ORDER BY id', [$o->sale_id]) : [];
        $punyaMember = (bool) DB::selectOne("SELECT 1 AS x FROM shop_order_items WHERE order_id = ? AND kind = 'membership'", [$id]);
        $cocok = $o->buyer_phone ? DB::selectOne('SELECT id, name, member_id FROM customers WHERE phone = ?', [$o->buyer_phone]) : null;
        $pesanWa = fn ($c) => Wa::url($o->buyer_phone, Wa::pesan('voucher', ['nama' => $o->buyer_name, 'kode' => $c->code, 'berlaku' => Voucher::tgl($c->expires_on), 'cabang' => 'semua cabang Kimaya']));

        return Inertia::render('Toko/PesananShow', [
            'o' => $o,
            'items' => DB::select('SELECT item_name, qty, price, discount, kind FROM shop_order_items WHERE order_id = ? ORDER BY id', [$id]),
            'kode' => array_map(fn ($c) => [...(array) $c, 'wa' => $pesanWa($c)], $kode),
            'mutasi' => DB::selectOne('SELECT bank_id, moota_id, amount, mutated_at, description FROM moota_mutations WHERE order_id = ?', [$id]),
            'menungguAktivasi' => $punyaMember && $o->status === 'paid',
            'customerCocok' => $cocok,
            'mutasiBebas' => DB::select("SELECT id, amount, mutated_at, description FROM moota_mutations WHERE status = 'unmatched' ORDER BY id DESC LIMIT 20"),
            'waMember' => $o->status === 'completed' && $punyaMember && $o->customer_id
                ? Wa::url($o->buyer_phone, 'Halo '.$o->buyer_name.', Magic Card Kimaya Experience Anda sudah aktif. Member ID: '.DB::table('customers')->where('id', $o->customer_id)->value('member_id').'. Terima kasih.') : null,
        ]);
    }

    public function lunas(Request $request, int $id)
    {
        $d = $request->validate(['note' => 'required|string|min:3|max:255', 'mutation_id' => 'nullable|integer']);
        Toko::lunas($id, ['via' => 'manual', 'user_id' => $request->user()->id, 'note' => $d['note'], 'mutation_id' => $d['mutation_id'] ?? null, 'reference' => 'Lunas manual: '.$d['note']]);

        return back();
    }

    public function aktifkan(Request $request, int $id)
    {
        $d = $request->validate(['customer_id' => 'nullable|integer', 'new_phone' => 'nullable|string|max:20']);
        Toko::aktifkan($id, $request->user()->id, $d);

        return back();
    }

    public function batal(Request $request, int $id)
    {
        Toko::batal($id, $request->user()->id);

        return back();
    }

    // Mutasi yang memang bukan pembayaran pesanan (mis. setoran lain): ditandai diabaikan supaya tidak terus muncul
    public function abaikan(Request $request, int $id)
    {
        DB::update("UPDATE moota_mutations SET status = 'ignored', decided_by = ?, decision_note = 'Bukan pembayaran pesanan', updated_at = NOW() WHERE id = ? AND status = 'unmatched'", [$request->user()->id, $id]);

        return back();
    }

    // ---------------------------------------------------------------- produk

    public function produk(Request $request)
    {
        $q = trim((string) $request->query('q', ''));

        return Inertia::render('Toko/Produk', [
            'products' => Page::of(
                "p.id, p.name, p.category, p.is_active, (SELECT COUNT(*) FROM shop_variants v WHERE v.product_id = p.id) AS variants, (SELECT MIN(v.price) FROM shop_variants v WHERE v.product_id = p.id AND v.is_active = 1) AS dari",
                'FROM shop_products p WHERE p.name LIKE ?', ["%$q%"], 'p.sort_order, p.id DESC', (int) $request->query('page', 1),
            ),
            'q' => $q,
        ]);
    }

    public function produkForm(?int $id = null)
    {
        $p = $id ? DB::selectOne('SELECT * FROM shop_products WHERE id = ?', [$id]) : null;
        abort_if($id && ! $p, 404);
        $items = $id ? DB::select('SELECT v.*, (SELECT COUNT(*) FROM shop_order_items i WHERE i.variant_id = v.id) AS terjual FROM shop_variants v WHERE v.product_id = ? ORDER BY v.id', [$id]) : [];

        return Inertia::render('Toko/ProdukForm', [
            'p' => $p, 'variants' => $items,
            'templates' => DB::select("SELECT id, name, type, sell_price, validity_mode, validity_days, valid_until FROM voucher_templates WHERE is_active = 1 ORDER BY name"),
        ]);
    }

    public function produkSimpan(Request $request, ?int $id = null)
    {
        $d = $request->validate([
            'name' => 'required|string|max:255', 'category' => 'nullable|string|max:60', 'description' => 'nullable|string|max:5000', 'terms' => 'nullable|string|max:5000',
            'is_active' => 'boolean', 'image' => 'nullable|image|max:3072',
            'variants' => 'required|array|min:1|max:20',
            'variants.*.id' => 'nullable|integer',
            'variants.*.kind' => ['required', Rule::in(['voucher', 'membership'])],
            'variants.*.voucher_template_id' => 'nullable|integer|exists:voucher_templates,id',
            'variants.*.duration_min' => 'nullable|integer|min:1|max:1440',
            'variants.*.price' => 'required|integer|min:1|max:100000000',          // tanpa pilihan tanpa harga (keputusan PIC)
            'variants.*.normal_price' => 'nullable|integer|min:1|max:100000000',
            'variants.*.stock' => 'nullable|integer|min:0|max:100000',
            'variants.*.is_active' => 'boolean',
        ]);
        foreach ($d['variants'] as $i => $v) {
            if ($v['kind'] === 'voucher' && empty($v['voucher_template_id'])) {
                throw ValidationException::withMessages(["variants.$i.voucher_template_id" => 'Pilih template voucher.']);
            }
            if ($v['kind'] === 'voucher' && ! DB::selectOne("SELECT 1 AS x FROM voucher_templates WHERE id = ? AND is_active = 1", [$v['voucher_template_id']])) {
                throw ValidationException::withMessages(["variants.$i.voucher_template_id" => 'Template voucher tidak aktif.']);
            }
        }

        DB::transaction(function () use ($request, $d, &$id) {
            $gambar = $id ? DB::table('shop_products')->where('id', $id)->value('images') : null;
            if ($f = $request->file('image')) {
                $nama = uniqid('p').'.'.$f->extension();
                $f->move(public_path('uploads/toko'), $nama);
                $gambar = json_encode(["/uploads/toko/$nama"]);
            }
            $kolom = [$d['name'], $d['category'] ?? null, $d['description'] ?? null, $d['terms'] ?? null, $gambar, (int) ($d['is_active'] ?? 1)];
            if ($id) {
                DB::update('UPDATE shop_products SET name = ?, category = ?, description = ?, terms = ?, images = ?, is_active = ?, updated_at = NOW() WHERE id = ?', [...$kolom, $id]);
            } else {
                DB::insert('INSERT INTO shop_products (name, category, description, terms, images, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())', $kolom);
                $id = (int) DB::getPdo()->lastInsertId();
            }

            $ada = array_column(DB::select('SELECT id FROM shop_variants WHERE product_id = ? FOR UPDATE', [$id]), 'id');
            $dikirim = [];
            foreach ($d['variants'] as $v) {
                $baris = [$v['kind'], $v['kind'] === 'voucher' ? $v['voucher_template_id'] : null, $v['duration_min'] ?? null, $v['price'], $v['normal_price'] ?? null, $v['stock'] ?? null, (int) ($v['is_active'] ?? 1)];
                if (! empty($v['id']) && in_array((int) $v['id'], $ada, true)) {
                    DB::update('UPDATE shop_variants SET kind = ?, voucher_template_id = ?, duration_min = ?, price = ?, normal_price = ?, stock = ?, is_active = ?, updated_at = NOW() WHERE id = ?', [...$baris, $v['id']]);
                    $dikirim[] = (int) $v['id'];
                } else {
                    DB::insert('INSERT INTO shop_variants (product_id, kind, voucher_template_id, duration_min, price, normal_price, stock, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())', [$id, ...$baris]);
                }
            }
            // varian yang dihapus dari form: hapus bila belum pernah terjual, bila sudah pernah jadi nonaktif (FK RESTRICT menjaga riwayat)
            foreach (array_diff($ada, $dikirim) as $vid) {
                DB::selectOne('SELECT 1 AS x FROM shop_order_items WHERE variant_id = ? LIMIT 1', [$vid])
                    ? DB::update('UPDATE shop_variants SET is_active = 0, updated_at = NOW() WHERE id = ?', [$vid])
                    : DB::delete('DELETE FROM shop_variants WHERE id = ?', [$vid]);
            }
        });

        return redirect('/toko/produk');
    }

    // ---------------------------------------------------------------- kupon

    public function kupon(Request $request)
    {
        return Inertia::render('Toko/Kupon', [
            'coupons' => Page::of('id, code, type, value, max_discount, min_order, max_uses, used_count, valid_until, is_active', 'FROM shop_coupons', [], 'id DESC', (int) $request->query('page', 1)),
        ]);
    }

    public function kuponSimpan(Request $request, ?int $id = null)
    {
        $d = $request->validate([
            'code' => ['required', 'string', 'max:32', 'regex:/^[A-Za-z0-9_-]+$/', Rule::unique('shop_coupons', 'code')->ignore($id)],
            'type' => ['required', Rule::in(['percent', 'nominal'])],
            'value' => 'required|integer|min:1|max:100000000',
            'max_discount' => 'nullable|integer|min:1', 'min_order' => 'nullable|integer|min:1', 'max_uses' => 'nullable|integer|min:1',
            'valid_until' => 'nullable|date_format:Y-m-d', 'is_active' => 'boolean',
        ]);
        if ($d['type'] === 'percent' && $d['value'] > 100) {
            throw ValidationException::withMessages(['value' => 'Persen maksimal 100.']);
        }
        $kolom = [strtoupper($d['code']), $d['type'], $d['value'], $d['type'] === 'percent' ? ($d['max_discount'] ?? null) : null, $d['min_order'] ?? null, $d['max_uses'] ?? null, $d['valid_until'] ?? null, (int) ($d['is_active'] ?? 1)];
        if ($id) {
            abort_unless(DB::table('shop_coupons')->where('id', $id)->exists(), 404);
            DB::update('UPDATE shop_coupons SET code = ?, type = ?, value = ?, max_discount = ?, min_order = ?, max_uses = ?, valid_until = ?, is_active = ?, updated_at = NOW() WHERE id = ?', [...$kolom, $id]);
        } else {
            DB::insert('INSERT INTO shop_coupons (code, type, value, max_discount, min_order, max_uses, valid_until, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())', $kolom);
        }

        return back();
    }

    // ---------------------------------------------------------------- belum selesai (keranjang tertinggal)

    public function belum(Request $request)
    {
        return Inertia::render('Toko/Belum', [
            'carts' => Page::of('c.id, c.name, c.phone, c.items, c.total, c.last_active_at, c.contacted_at', 'FROM shop_carts c', [], 'c.last_active_at DESC', (int) $request->query('page', 1)),
            'wa' => Setting::get('toko')['wa_cs'],
        ]);
    }

    public function dihubungi(Request $request, int $id)
    {
        DB::update('UPDATE shop_carts SET contacted_at = NOW(), contacted_by = ? WHERE id = ?', [$request->user()->id, $id]);

        return back();
    }

    // ---------------------------------------------------------------- pengaturan toko

    public function pengaturan()
    {
        return Inertia::render('Toko/Pengaturan', ['s' => Toko::atur()]);
    }

    public function pengaturanSimpan(Request $request)
    {
        $d = $request->validate([
            'expire_hours' => 'required|integer|min:1|max:72', 'bank' => 'required|string|max:60', 'account_no' => 'required|string|max:40',
            'account_name' => 'required|string|max:100', 'wa_cs' => 'nullable|string|max:20',
        ]);
        Setting::put('toko', $d);
        Audit::catat($request->user()->id, 'toko.pengaturan', 'settings', null, null, $d);

        return back();
    }
}
