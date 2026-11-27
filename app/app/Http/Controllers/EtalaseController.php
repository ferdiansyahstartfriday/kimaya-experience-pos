<?php

namespace App\Http\Controllers;

use App\Support\Phone;
use App\Support\Toko;
use App\Support\Voucher;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

// Halaman publik pembeli (tanpa login): katalog, produk, checkout, halaman bayar dan status pesanan.
// Satu-satunya "kunci" pembeli adalah token acak di alamat halaman status, jadi pesanan orang lain tidak bisa ditebak.
class EtalaseController extends Controller
{
    public function katalog()
    {
        return Inertia::render('Etalase/Katalog', [
            'products' => DB::select("SELECT p.id, p.name, p.category, p.images, (SELECT MIN(v.price) FROM shop_variants v WHERE v.product_id = p.id AND v.is_active = 1) AS dari
                FROM shop_products p WHERE p.is_active = 1 AND EXISTS (SELECT 1 FROM shop_variants v WHERE v.product_id = p.id AND v.is_active = 1) ORDER BY p.sort_order, p.id DESC"),
        ]);
    }

    public function produk(int $id)
    {
        $p = DB::selectOne('SELECT id, name, category, description, terms, images FROM shop_products WHERE id = ? AND is_active = 1', [$id]);
        abort_unless($p, 404);
        $v = DB::select('SELECT v.id, v.kind, v.duration_min, v.price, v.normal_price, v.stock, t.validity_mode, t.validity_days, t.valid_until FROM shop_variants v
            LEFT JOIN voucher_templates t ON t.id = v.voucher_template_id WHERE v.product_id = ? AND v.is_active = 1 ORDER BY v.duration_min, v.price', [$id]);

        return Inertia::render('Etalase/Produk', ['p' => $p, 'variants' => array_map(fn ($x) => [...(array) $x, 'masa' => $this->masa($x), 'habis' => $x->stock !== null && $x->stock < 1], $v)]);
    }

    // "Berlaku sampai 31 Des 2026" / "Berlaku 90 hari sejak dibayar" / Magic Card seumur hidup
    private function masa(object $v): string
    {
        if ($v->kind === 'membership') {
            return 'Berlaku seumur hidup';
        }

        return $v->validity_mode === 'date' ? 'Berlaku sampai '.Voucher::tgl($v->valid_until) : "Berlaku {$v->validity_days} hari sejak dibayar";
    }

    // ?i=12:2,15:1 -> rincian keranjang dari harga di database (harga dari browser tidak pernah dipercaya)
    public function checkout(Request $request)
    {
        $baris = [];
        foreach (explode(',', (string) $request->query('i', '')) as $pasang) {
            [$id, $qty] = array_pad(explode(':', $pasang), 2, 0);
            $v = DB::selectOne('SELECT v.id, v.kind, v.duration_min, v.price, p.name FROM shop_variants v JOIN shop_products p ON p.id = v.product_id WHERE v.id = ? AND v.is_active = 1 AND p.is_active = 1', [(int) $id]);
            if ($v && (int) $qty > 0) {
                $baris[] = ['variant_id' => (int) $v->id, 'name' => $v->name.($v->duration_min ? " {$v->duration_min} menit" : ''), 'price' => (int) $v->price, 'qty' => min((int) $qty, 20), 'kind' => $v->kind];
            }
        }

        return Inertia::render('Etalase/Checkout', ['items' => $baris, 'adaMember' => (bool) array_filter($baris, fn ($b) => $b['kind'] === 'membership')]);
    }

    // Dipanggil dari halaman checkout saat nama dan HP sudah terisi: keranjang tertinggal untuk tab "Belum selesai"
    public function keranjang(Request $request)
    {
        $d = $request->validate(['name' => 'required|string|max:100', 'phone' => 'required|string|max:20', 'items' => 'required|array|min:1|max:20', 'items.*.name' => 'required|string|max:200', 'items.*.qty' => 'required|integer|min:1|max:20', 'items.*.price' => 'required|integer|min:0']);
        $hp = Phone::normalize($d['phone']);
        if ($hp) {
            $total = array_sum(array_map(fn ($i) => $i['price'] * $i['qty'], $d['items']));
            DB::statement('INSERT INTO shop_carts (phone, name, items, total, last_active_at) VALUES (?, ?, ?, ?, NOW()) ON DUPLICATE KEY UPDATE name = VALUES(name), items = VALUES(items), total = VALUES(total), last_active_at = NOW(), contacted_at = NULL, contacted_by = NULL',
                [$hp, trim($d['name']), json_encode($d['items']), $total]);
        }

        return response()->noContent();
    }

    public function pesan(Request $request)
    {
        $d = $request->validate(['name' => 'required|string|max:100', 'phone' => 'required|string|max:20', 'birth_date' => 'nullable|date_format:Y-m-d', 'coupon' => 'nullable|string|max:32',
            'items' => 'required|array|min:1|max:20', 'items.*.variant_id' => 'required|integer', 'items.*.qty' => 'required|integer|min:1|max:20']);
        $o = Toko::pesan($d);

        return redirect("/etalase/pesanan/{$o->token}");
    }

    public function pesanan(string $token)
    {
        $o = DB::selectOne('SELECT id, order_no, buyer_name, status, subtotal, discount_total, unique_code, payable_total, expires_at, sale_id, customer_id FROM shop_orders WHERE token = ?', [$token]);
        abort_unless($o, 404);
        $selesai = $o->status === 'completed';

        return Inertia::render('Etalase/Pesanan', [
            'o' => collect((array) $o)->except(['sale_id', 'customer_id', 'id'])->all(),
            'items' => DB::select('SELECT item_name, qty, price, discount, kind FROM shop_order_items WHERE order_id = ? ORDER BY id', [$o->id]),
            // kode voucher hanya tampil di halaman bertoken ini, setelah pesanan selesai
            'kode' => $selesai && $o->sale_id ? DB::select("SELECT code, name, expires_on FROM voucher_codes WHERE sale_id = ? AND status <> 'cancelled' ORDER BY id", [$o->sale_id]) : [],
            'memberId' => $selesai && $o->customer_id ? DB::table('customers')->where('id', $o->customer_id)->value('member_id') : null,
            'toko' => Toko::atur(),
            'sekarang' => now()->toDateTimeString(),
        ]);
    }
}
