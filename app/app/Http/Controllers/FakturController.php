<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

// Detail faktur (06b) dan data struk. CS hanya melihat faktur cabangnya (404 selain itu); Admin dan Owner semua cabang.
class FakturController extends Controller
{
    public function show(Request $request, int $id)
    {
        $u = $request->user();
        $s = DB::selectOne('SELECT s.*, b.name AS branch, u.name AS cashier FROM sales s JOIN branches b ON b.id = s.branch_id JOIN users u ON u.id = s.cashier_id WHERE s.id = ?', [$id]);
        abort_unless($s && ($u->role !== 'cs' || (int) $s->branch_id === (int) $u->branch_id), 404);

        $items = DB::select('SELECT i.*, t.name AS therapist FROM sale_items i LEFT JOIN therapists t ON t.id = i.therapist_id WHERE i.sale_id = ? ORDER BY i.id', [$id]);
        foreach ($items as $i) {
            $i->options = $i->options ? json_decode($i->options, true) : [];
        }
        $bayar = DB::select('SELECT p.amount, p.tendered, p.points_used, p.reference, m.name, m.type FROM sale_payments p JOIN payment_methods m ON m.id = p.payment_method_id WHERE p.sale_id = ? ORDER BY p.id', [$id]);
        $cust = $s->customer_id ? DB::selectOne('SELECT id, name, member_id, member_sale_id FROM customers WHERE id = ?', [$s->customer_id]) : null;
        $ledger = DB::select('SELECT type, points, created_at FROM point_ledger WHERE sale_id = ? ORDER BY id', [$id]);

        // Riwayat: dibuat, poin masuk/keluar, member baru, agenda selesai (void dan refund menyusul di Persetujuan)
        $riwayat = [['at' => $s->sold_at, 'text' => "Faktur dibuat oleh {$s->cashier}"]];
        foreach ($ledger as $l) {
            $riwayat[] = ['at' => $l->created_at, 'text' => ($l->points > 0 ? '+' : '').number_format($l->points, 0, ',', '.').' poin '.($l->points > 0 ? 'masuk ke ' : 'dipakai oleh ').($cust->name ?? '')];
        }
        if ($cust && (int) $cust->member_sale_id === $id) {
            $riwayat[] = ['at' => $s->sold_at, 'text' => "{$cust->name} menjadi member ({$cust->member_id})"];
        }
        if ($s->appointment_id) {
            $riwayat[] = ['at' => $s->sold_at, 'text' => 'Agenda '.DB::table('appointments')->where('id', $s->appointment_id)->value('number').' selesai'];
        }
        usort($riwayat, fn ($a, $b) => strcmp($a['at'], $b['at']));

        return Inertia::render('Faktur/Show', [
            'sale' => $s, 'items' => $items, 'payments' => $bayar, 'customer' => $cust,
            'poin' => $cust ? ['earned' => (int) array_sum(array_map(fn ($l) => $l->type === 'earn' ? $l->points : 0, $ledger)), 'balance' => (int) DB::selectOne('SELECT COALESCE(SUM(points), 0) AS s FROM point_ledger WHERE customer_id = ?', [$cust->id])->s] : null,
            'komisi' => array_values(array_filter($items, fn ($i) => $i->therapist && $i->commission_amount > 0)),
            'riwayat' => $riwayat,
        ]);
    }
}
