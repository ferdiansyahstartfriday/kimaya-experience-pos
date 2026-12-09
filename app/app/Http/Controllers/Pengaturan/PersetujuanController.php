<?php

namespace App\Http\Controllers\Pengaturan;

use App\Http\Controllers\Controller;
use App\Support\Audit;
use App\Support\Page;
use App\Support\Penjualan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

// Persetujuan void & refund (09d). CS mengajukan dari detail faktur; Admin atau Owner memutuskan di sini.
// Menyetujui = menjalankan Penjualan::batalkan; refund lalu menunggu uang dikembalikan (pending -> refunded) dengan metode dicatat manual.
class PersetujuanController extends Controller
{
    private const TAB = ['menunggu' => 'pending', 'disetujui' => 'approved', 'ditolak' => 'rejected'];

    public function index(Request $request)
    {
        $tab = array_key_exists($request->query('tab'), self::TAB) ? $request->query('tab') : 'menunggu';
        $list = Page::of(
            'r.id, r.sale_id, r.type, r.reason, r.status, r.requested_at, r.decided_at, r.decision_note, r.refund_method_id, r.refunded_at, s.invoice_no, s.sold_at, s.grand_total, s.refund_status, b.name AS branch, c.name AS customer, c.phone, u.name AS requester, u.role AS requester_role',
            'FROM sale_requests r JOIN sales s ON s.id = r.sale_id JOIN branches b ON b.id = s.branch_id LEFT JOIN customers c ON c.id = s.customer_id JOIN users u ON u.id = r.requested_by WHERE r.status = ?',
            [self::TAB[$tab]], $tab === 'menunggu' ? 'r.requested_at' : 'r.decided_at DESC, r.id DESC', (int) $request->query('page', 1),
        );
        $id = (int) $request->query('id');
        $dipilih = collect($list['rows'])->firstWhere('id', $id) ?? ($list['rows'][0] ?? null);

        return Inertia::render('Pengaturan/Persetujuan', [
            'requests' => $list, 'tab' => $tab, 'selected' => $dipilih ? $this->detail($dipilih) : null,
            'jumlah' => ['menunggu' => DB::table('sale_requests')->where('status', 'pending')->count(), 'disetujui' => DB::table('sale_requests')->where('status', 'approved')->count(), 'ditolak' => DB::table('sale_requests')->where('status', 'rejected')->count()],
            'metode' => DB::select('SELECT id, name FROM payment_methods WHERE is_active = 1 ORDER BY name'),
        ]);
    }

    public function putuskan(Request $request, int $id)
    {
        $d = $request->validate(['keputusan' => 'required|in:setuju,tolak', 'catatan' => 'nullable|string|max:500']);
        $setuju = $d['keputusan'] === 'setuju';
        if (! $setuju && trim((string) ($d['catatan'] ?? '')) === '') {
            throw ValidationException::withMessages(['catatan' => 'Catatan keputusan wajib diisi bila menolak.']);
        }
        $u = $request->user();

        DB::transaction(function () use ($id, $d, $setuju, $u) {
            $r = DB::selectOne("SELECT * FROM sale_requests WHERE id = ? AND status = 'pending' FOR UPDATE", [$id]);
            if (! $r) {
                throw ValidationException::withMessages(['keputusan' => 'Pengajuan ini sudah diputuskan atau tidak ditemukan.']);
            }
            if ($setuju) {
                Penjualan::batalkan((int) $r->sale_id, $u->id);
                if ($r->type === 'refund') {
                    DB::update("UPDATE sales SET refund_status = 'pending' WHERE id = ?", [$r->sale_id]);
                }
            }
            DB::update('UPDATE sale_requests SET status = ?, decided_by = ?, decided_at = ?, decision_note = ? WHERE id = ?',
                [$setuju ? 'approved' : 'rejected', $u->id, now()->toDateTimeString(), trim((string) ($d['catatan'] ?? '')) ?: null, $id]);
            Audit::catat($u->id, $setuju ? 'penjualan.setujui_'.$r->type : 'penjualan.tolak_'.$r->type, 'sale_requests', $id, ['status' => 'pending'], ['status' => $setuju ? 'approved' : 'rejected', 'sale_id' => (int) $r->sale_id, 'catatan' => $d['catatan'] ?? null]);
        });

        return redirect('/void?tab='.($setuju ? 'disetujui' : 'ditolak'));
    }

    // Uang refund sudah dikembalikan ke customer: catat metode dan tutup status refund
    public function refund(Request $request, int $id)
    {
        $d = $request->validate(['method_id' => 'required|integer|exists:payment_methods,id']);
        $u = $request->user();

        DB::transaction(function () use ($id, $d, $u) {
            $r = DB::selectOne("SELECT r.*, s.refund_status FROM sale_requests r JOIN sales s ON s.id = r.sale_id WHERE r.id = ? AND r.type = 'refund' AND r.status = 'approved' FOR UPDATE", [$id]);
            if (! $r || $r->refund_status !== 'pending') {
                throw ValidationException::withMessages(['method_id' => 'Refund ini tidak menunggu pengembalian uang.']);
            }
            DB::update('UPDATE sale_requests SET refund_method_id = ?, refunded_at = ? WHERE id = ?', [$d['method_id'], now()->toDateTimeString(), $id]);
            DB::update("UPDATE sales SET refund_status = 'refunded' WHERE id = ?", [$r->sale_id]);
            Audit::catat($u->id, 'penjualan.refund_selesai', 'sale_requests', $id, ['refund_status' => 'pending'], ['refund_status' => 'refunded', 'method_id' => (int) $d['method_id']]);
        });

        return back();
    }

    // Isi panel detail: ringkasan faktur, pembayaran, dan dampak void (hanya dihitung selagi menunggu)
    private function detail(object $r): array
    {
        $items = DB::select('SELECT item_name FROM sale_items WHERE sale_id = ? ORDER BY id', [$r->sale_id]);
        $bayar = DB::select('SELECT m.name, p.amount FROM sale_payments p JOIN payment_methods m ON m.id = p.payment_method_id WHERE p.sale_id = ? ORDER BY p.id', [$r->sale_id]);

        return [
            'id' => (int) $r->id, 'invoice_no' => $r->invoice_no, 'sale_id' => (int) $r->sale_id, 'type' => $r->type, 'status' => $r->status, 'reason' => $r->reason,
            'customer' => $r->customer, 'phone' => $r->phone, 'items' => array_column($items, 'item_name'), 'payments' => $bayar,
            'decision_note' => $r->decision_note, 'refund_status' => $r->refund_status, 'refunded_at' => $r->refunded_at,
            'refund_method' => $r->refund_method_id ? DB::table('payment_methods')->where('id', $r->refund_method_id)->value('name') : null,
            'dampak' => $r->status === 'pending' ? Penjualan::dampakVoid((int) $r->sale_id) : [],
        ];
    }
}
