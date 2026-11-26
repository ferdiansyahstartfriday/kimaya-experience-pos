<?php

namespace App\Http\Controllers;

use App\Support\Agenda;
use App\Support\Jadwal;
use App\Support\Member;
use App\Support\Penjualan;
use App\Support\Poin;
use App\Support\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

// Kasir (hanya CS, selalu di cabangnya). Semua angka dihitung ulang oleh App\Support\Penjualan; controller ini hanya
// memvalidasi bentuk kiriman, memanggil mesin, dan menyajikan katalog serta shift.
class KasirController extends Controller
{
    public function index(Request $request)
    {
        $u = $request->user();
        $cabang = $this->cabang($u);
        $b = DB::selectOne('SELECT id, code, name, tax_enabled, tax_percent, service_enabled, service_percent, price_mode FROM branches WHERE id = ?', [$cabang]);

        $grup = collect(DB::select('SELECT g.id, g.service_id, g.name, p.id AS pid, p.name AS pname, p.unit, COALESCE(ps.qty, 0) AS stok FROM service_option_groups g JOIN service_option_products op ON op.group_id = g.id JOIN products p ON p.id = op.product_id LEFT JOIN product_stocks ps ON ps.product_id = p.id AND ps.branch_id = ? ORDER BY g.name, p.name', [$cabang]))->groupBy('service_id');
        $layanan = collect(DB::select('SELECT s.id, s.name, k.name AS kategori, v.id AS vid, v.duration_min, COALESCE(p.price, v.base_price) AS price
            FROM services s JOIN service_categories k ON k.id = s.category_id JOIN service_variants v ON v.service_id = s.id
            LEFT JOIN variant_branch_prices p ON p.variant_id = v.id AND p.branch_id = ?
            WHERE s.is_active = 1 AND v.is_active = 1 AND COALESCE(p.is_available, 1) = 1 ORDER BY k.sort_order, s.name, v.duration_min', [$cabang]))
            ->groupBy('id')->map(fn ($rows) => [
                'id' => $rows[0]->id, 'name' => $rows[0]->name, 'kategori' => $rows[0]->kategori,
                'variants' => $rows->map(fn ($v) => ['id' => $v->vid, 'durasi' => (int) $v->duration_min, 'price' => (int) $v->price])->values(),
                'grup' => ($grup[$rows[0]->id] ?? collect())->groupBy('id')->map(fn ($g) => ['id' => $g[0]->id, 'name' => $g[0]->name, 'produk' => $g->map(fn ($p) => ['id' => $p->pid, 'name' => $p->pname, 'stok' => (int) $p->stok, 'unit' => $p->unit])->values()])->values(),
            ])->values();

        $membership = Setting::get('membership');
        $prefill = $this->prefill($request, $cabang);

        return Inertia::render('Kasir/Index', [
            'cabang' => $b, 'shift' => $this->shiftAktif($u->id),
            'branches' => $u->role === 'cs' ? [] : DB::select('SELECT id, name FROM branches WHERE is_active = 1 ORDER BY name'),
            'layanan' => $layanan,
            'produk' => DB::select('SELECT p.id, p.name, p.sku, p.price, p.unit, COALESCE(ps.qty, 0) AS stok FROM products p LEFT JOIN product_stocks ps ON ps.product_id = p.id AND ps.branch_id = ? WHERE p.is_active = 1 AND p.is_sellable = 1 AND p.price IS NOT NULL ORDER BY p.name', [$cabang]),
            'terapis' => DB::select('SELECT id, name FROM therapists WHERE branch_id = ? AND is_active = 1 ORDER BY name', [$cabang]),
            'metode' => DB::select("SELECT id, name, type FROM payment_methods WHERE is_active = 1 AND type <> 'voucher' AND (NOT EXISTS (SELECT 1 FROM payment_method_branches x WHERE x.payment_method_id = payment_methods.id) OR EXISTS (SELECT 1 FROM payment_method_branches x WHERE x.payment_method_id = payment_methods.id AND x.branch_id = ?)) ORDER BY FIELD(type, 'cash', 'qris', 'edc', 'transfer', 'point'), name", [$cabang]),
            'diskon' => DB::select('SELECT id, name, type, value FROM discount_types WHERE is_active = 1 AND (all_branches = 1 OR EXISTS (SELECT 1 FROM discount_type_branches x WHERE x.discount_type_id = discount_types.id AND x.branch_id = ?)) ORDER BY name', [$cabang]),
            'member' => [
                'price' => (int) $membership['price'], 'percent' => (int) $membership['discount_percent'], 'birthdayVariant' => $membership['birthday_variant_id'] ? (int) $membership['birthday_variant_id'] : null,
                'varian' => array_column(DB::select('SELECT v.id FROM service_variants v WHERE EXISTS (SELECT 1 FROM member_benefit_services m WHERE m.service_id = v.service_id AND (m.variant_id IS NULL OR m.variant_id = v.id))'), 'id'),
            ],
            'poin' => Setting::get('poin'),
            'prefill' => $prefill,
        ]);
    }

    // Pratinjau: browser mengirim keranjang, server membalas baris, total, poin, dan daftar "kenapa belum bisa bayar".
    public function hitung(Request $request)
    {
        $d = $this->bentuk($request);

        return $this->hasil(Penjualan::hitung($this->cabang($request->user()), $d['customer_id'], $d['items'], $d['trx'], $d['payments']));
    }

    public function bayar(Request $request)
    {
        $d = $this->bentuk($request, true);
        $id = Penjualan::simpan($request->user(), $d);

        return redirect("/customer/faktur/$id");
    }

    // Walk-in bayar nanti: hanya layanan, customer wajib, masuk Agenda berstatus Hadir
    public function bayarNanti(Request $request)
    {
        $d = $this->bentuk($request);
        if (! $d['customer_id']) {
            throw ValidationException::withMessages(['customer_id' => 'Pilih customer dulu.']);
        }
        $items = array_values(array_filter($d['items'], fn ($i) => $i['type'] === 'service'));
        if (! $items || count($items) !== count($d['items'])) {
            throw ValidationException::withMessages(['items' => 'Bayar nanti hanya untuk layanan; produk ditambahkan saat checkout.']);
        }
        foreach ($items as $n => $i) {
            if (empty($i['therapist_id'])) {
                throw ValidationException::withMessages(["items.$n.therapist_id" => 'Pilih terapis untuk setiap layanan.']);
            }
        }
        $id = Agenda::walkIn($request->user(), $this->cabang($request->user()), $d['customer_id'], $items);

        return redirect("/agenda?buka=$id");
    }

    // JSON ringkas untuk panel customer di kasir: poin, benefit ulang tahun, kelengkapan data Magic Card
    public function customer(Request $request, int $id)
    {
        $c = DB::selectOne('SELECT id, name, phone, birth_date, member_id FROM customers WHERE id = ?', [$id]);
        abort_unless($c, 404);
        $bday = null;
        if ($c->member_id && ($j = Member::jendela($c->birth_date))) {
            $mem = Setting::get('membership');
            $v = DB::selectOne('SELECT s.name AS service, v.duration_min FROM service_variants v JOIN services s ON s.id = v.service_id WHERE v.id = ?', [$mem['birthday_variant_id']]);
            $bday = ['variantId' => (int) $mem['birthday_variant_id'], 'treatment' => $v ? "{$v->service} {$v->duration_min} menit" : null, 'until' => $j['until'],
                'claimed' => DB::table('birthday_claims')->where(['customer_id' => $id, 'year' => $j['year']])->exists()];
        }

        return response()->json([
            'id' => $c->id, 'name' => $c->name, 'phone' => $c->phone, 'memberId' => $c->member_id, 'points' => $c->member_id ? Poin::saldo($id) : 0,
            'lengkap' => (bool) ($c->phone && $c->birth_date), 'birthday' => $bday,
        ]);
    }

    // ---------------------------------------------------------------- shift

    public function shift(Request $request)
    {
        $s = $this->shiftAktif($request->user()->id);
        abort_unless($s, 404, 'Belum ada shift terbuka.');

        return response()->json($s);
    }

    public function bukaShift(Request $request)
    {
        $u = $request->user();
        $d = $request->validate(['opening_cash' => 'required|integer|min:0|max:1000000000', 'branch_id' => $u->role === 'cs' ? 'nullable' : 'required|integer|exists:branches,id']);
        try {
            // CS selalu di cabangnya; Admin memilih cabang saat membuka shift
            DB::insert('INSERT INTO shifts (branch_id, user_id, open_user, opened_at, opening_cash) VALUES (?, ?, ?, ?, ?)', [$u->role === 'cs' ? $u->branch_id : $d['branch_id'], $u->id, $u->id, now()->toDateTimeString(), $d['opening_cash']]);
        } catch (\Illuminate\Database\QueryException) {
            throw ValidationException::withMessages(['opening_cash' => 'Shift sudah terbuka.']);   // UNIQUE open_user
        }

        return back();
    }

    public function catatKas(Request $request)
    {
        $d = $request->validate(['type' => 'required|in:in,out', 'amount' => 'required|integer|min:1|max:1000000000', 'note' => 'required|string|max:255']);
        $s = DB::selectOne('SELECT id FROM shifts WHERE user_id = ? AND closed_at IS NULL', [$request->user()->id]);
        abort_unless($s, 422, 'Buka shift dulu.');
        DB::insert('INSERT INTO cash_movements (shift_id, type, amount, note, created_at) VALUES (?, ?, ?, ?, ?)', [$s->id, $d['type'], $d['amount'], trim($d['note']), now()->toDateTimeString()]);

        return back();
    }

    public function tutupShift(Request $request)
    {
        $d = $request->validate(['actual_cash' => 'required|integer|min:0|max:1000000000', 'note' => 'nullable|string|max:500']);
        DB::transaction(function () use ($request, $d) {
            $s = DB::selectOne('SELECT id FROM shifts WHERE user_id = ? AND closed_at IS NULL FOR UPDATE', [$request->user()->id]);
            abort_unless($s, 422, 'Tidak ada shift terbuka.');
            $r = $this->ringkasShift((int) $s->id);
            if ((int) $d['actual_cash'] !== $r['expected'] && trim((string) ($d['note'] ?? '')) === '') {
                throw ValidationException::withMessages(['note' => 'Selisih kas wajib diberi catatan.']);
            }
            DB::update('UPDATE shifts SET closed_at = ?, open_user = NULL, expected_cash = ?, actual_cash = ?, note = ? WHERE id = ?', [now()->toDateTimeString(), $r['expected'], $d['actual_cash'], trim((string) ($d['note'] ?? '')) ?: null, $s->id]);
        });

        return redirect('/kasir');
    }

    // ---------------------------------------------------------------- bagian dalam

    // Cabang kerja = cabang shift yang sedang terbuka; tanpa shift CS memakai cabangnya, Admin 0 (belum memilih)
    private function cabang(object $u): int
    {
        $s = DB::selectOne('SELECT branch_id FROM shifts WHERE user_id = ? AND closed_at IS NULL', [$u->id]);

        return (int) ($s->branch_id ?? $u->branch_id ?? 0);
    }

    // Bentuk kiriman keranjang. Isi dan aturan bisnis diperiksa Penjualan; di sini hanya tipe datanya.
    private function bentuk(Request $request, bool $simpan = false): array
    {
        $d = $request->validate([
            'customer_id' => 'nullable|integer', 'appointment_id' => 'nullable|integer', 'note' => 'nullable|string|max:500',
            'items' => 'nullable|array|max:40', 'items.*.type' => 'required|in:service,product,membership,voucher',
            'items.*.variant_id' => 'nullable|integer', 'items.*.product_id' => 'nullable|integer', 'items.*.qty' => 'nullable|integer',
            'items.*.therapist_id' => 'nullable|integer', 'items.*.options' => 'nullable|array', 'items.*.options.*.group_id' => 'required|integer', 'items.*.options.*.product_id' => 'required|integer',
            'items.*.discount' => 'nullable|array', 'items.*.discount.kind' => 'nullable|in:none,member,birthday,preset,manual',
            'items.*.discount.type_id' => 'nullable|integer', 'items.*.discount.mode' => 'nullable|in:percent,nominal', 'items.*.discount.value' => 'nullable|integer|min:0|max:1000000000', 'items.*.discount.reason' => 'nullable|string|max:255',
            'trx' => 'nullable|array', 'trx.kind' => 'nullable|in:none,preset,manual', 'trx.type_id' => 'nullable|integer', 'trx.mode' => 'nullable|in:percent,nominal', 'trx.value' => 'nullable|integer|min:0|max:1000000000', 'trx.reason' => 'nullable|string|max:255',
            'payments' => 'nullable|array|max:10', 'payments.*.method_id' => 'required|integer', 'payments.*.amount' => 'nullable|integer|min:0|max:1000000000',
            'payments.*.tendered' => 'nullable|integer|min:0|max:1000000000', 'payments.*.points' => 'nullable|integer|min:0|max:10000000', 'payments.*.reference' => 'nullable|string|max:100',
        ]);
        $d['items'] = $d['items'] ?? [];
        $d['payments'] = $d['payments'] ?? [];
        $d['trx'] = $d['trx'] ?? null;
        $d['customer_id'] = $d['customer_id'] ?? null;

        return $d;
    }

    // Hasil pratinjau tanpa field internal; baris cukup yang dibutuhkan layar
    private function hasil(array $r): array
    {
        $r['lines'] = array_map(fn ($l) => [
            'type' => $l['type'], 'name' => $l['name'], 'qty' => $l['qty'], 'price' => $l['price'], 'gross' => $l['gross'],
            'discount' => $l['discount'], 'kind' => $l['kind'], 'net' => $l['net'],
        ], $r['lines']);

        return $r;
    }

    private function shiftAktif(int $userId): ?array
    {
        $s = DB::selectOne('SELECT id, opened_at, opening_cash FROM shifts WHERE user_id = ? AND closed_at IS NULL', [$userId]);

        return $s ? ['id' => $s->id, 'opened_at' => $s->opened_at, ...$this->ringkasShift((int) $s->id)] : null;
    }

    // Uang seharusnya = modal awal + penjualan tunai + kas masuk - kas keluar. Penjualan void tidak dihitung.
    private function ringkasShift(int $id): array
    {
        $s = DB::selectOne('SELECT opening_cash, branch_id FROM shifts WHERE id = ?', [$id]);
        $tunai = DB::selectOne("SELECT COUNT(DISTINCT sp.sale_id) AS n, CAST(COALESCE(SUM(sp.amount), 0) AS SIGNED) AS total FROM sale_payments sp JOIN sales sa ON sa.id = sp.sale_id JOIN payment_methods m ON m.id = sp.payment_method_id
            WHERE sa.shift_id = ? AND sa.status = 'completed' AND m.type = 'cash'", [$id]);
        $kas = DB::select('SELECT type, amount, note, created_at FROM cash_movements WHERE shift_id = ? ORDER BY id', [$id]);
        $masuk = array_sum(array_map(fn ($k) => $k->type === 'in' ? $k->amount : 0, $kas));
        $keluar = array_sum(array_map(fn ($k) => $k->type === 'out' ? $k->amount : 0, $kas));

        // agenda hadir yang belum dibayar di cabang ini hari ini: peringatan saat tutup shift
        [$dari, $sampai] = Jadwal::rentang(Jadwal::hariIni());
        $belum = DB::select("SELECT c.name AS customer, CAST(SUM(COALESCE(p.price, v.base_price)) AS SIGNED) AS total FROM appointments a JOIN customers c ON c.id = a.customer_id
            JOIN appointment_items i ON i.appointment_id = a.id JOIN service_variants v ON v.id = i.variant_id LEFT JOIN variant_branch_prices p ON p.variant_id = v.id AND p.branch_id = a.branch_id
            WHERE a.branch_id = ? AND a.start_at >= ? AND a.start_at < ? AND a.status IN ('arrived', 'in_progress') GROUP BY a.id, c.name", [$s->branch_id, $dari, $sampai]);

        return [
            'opening' => (int) $s->opening_cash, 'cash_sales' => (int) $tunai->total, 'cash_count' => (int) $tunai->n, 'cash_in' => (int) $masuk, 'cash_out' => (int) $keluar,
            'expected' => (int) $s->opening_cash + (int) $tunai->total + $masuk - $keluar, 'movements' => $kas, 'unpaid' => $belum,
        ];
    }

    // Agenda yang dibayar (?agenda=) atau customer terpilih (?customer=) mengisi keranjang saat Kasir dibuka
    private function prefill(Request $request, int $cabang): ?array
    {
        if ($aid = (int) $request->query('agenda')) {
            $a = DB::selectOne("SELECT id, customer_id FROM appointments WHERE id = ? AND branch_id = ? AND status IN ('arrived', 'in_progress')", [$aid, $cabang]);
            abort_unless($a, 404);
            $items = array_map(fn ($i) => ['type' => 'service', 'variant_id' => (int) $i->variant_id, 'therapist_id' => (int) $i->therapist_id, 'qty' => 1, 'options' => json_decode($i->options ?? '[]', true)],
                DB::select('SELECT variant_id, therapist_id, options FROM appointment_items WHERE appointment_id = ? ORDER BY start_at, id', [$aid]));

            return ['customer_id' => (int) $a->customer_id, 'appointment_id' => (int) $a->id, 'items' => $items];
        }

        return ($cid = (int) $request->query('customer')) ? ['customer_id' => $cid, 'appointment_id' => null, 'items' => []] : null;
    }
}
