<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;

// Rekap pembayaran satu cabang pada satu tanggal transaksi (WIB). Faktur void tidak dihitung.
class Settlement
{
    // Per metode: metode uang yang berlaku di cabang selalu tampil (walau 0); Voucher dan Poin hanya info.
    // Hasil: ['uang' => [...], 'info' => [...], 'ringkasan' => [...]]
    public static function rekap(int $cabang, string $ymd): array
    {
        [$a, $b] = Jadwal::rentang($ymd);
        $dasar = "FROM sale_payments p JOIN sales s ON s.id = p.sale_id WHERE s.status = 'completed' AND s.origin = 'pos' AND s.branch_id = ? AND s.sold_at >= ? AND s.sold_at < ?";
        $pakai = DB::select("SELECT p.payment_method_id AS id, COUNT(*) AS n, CAST(SUM(p.amount) AS SIGNED) AS total $dasar GROUP BY p.payment_method_id", [$cabang, $a, $b]);
        $pakai = array_column($pakai, null, 'id');
        $berlaku = MetodeBayar::cabangPerMetode();

        $uang = $info = [];
        foreach (DB::select('SELECT id, name, type, is_active FROM payment_methods ORDER BY FIELD(type, \'cash\', \'qris\', \'edc\', \'transfer\', \'voucher\', \'point\'), name') as $m) {
            $p = $pakai[$m->id] ?? null;
            $tampil = $p || ($m->is_active && in_array($cabang, $berlaku[$m->id] ?? [], true));
            if (! $tampil) {
                continue;
            }
            $row = ['id' => (int) $m->id, 'name' => $m->name, 'type' => $m->type, 'n' => (int) ($p->n ?? 0), 'total' => (int) ($p->total ?? 0)];
            in_array($m->type, ['voucher', 'point'], true) ? $info[] = $row : $uang[] = $row;
        }

        $r = DB::selectOne("SELECT COUNT(*) AS faktur, CAST(COALESCE(SUM(subtotal), 0) AS SIGNED) AS subtotal, CAST(COALESCE(SUM(discount_total), 0) AS SIGNED) AS diskon,
                CAST(COALESCE(SUM(tax_total + service_total), 0) AS SIGNED) AS pajak_sc, CAST(COALESCE(SUM(unique_code), 0) AS SIGNED) AS kode_unik,
                CAST(COALESCE(SUM(grand_total), 0) AS SIGNED) AS total
            FROM sales WHERE status = 'completed' AND origin = 'pos' AND branch_id = ? AND sold_at >= ? AND sold_at < ?", [$cabang, $a, $b]);

        // semua transaksi tiap metode uang (jam WIB, no. faktur, referensi, jumlah) untuk dibuka di layar, sama seperti Kimaya Reserve
        $rincian = [];
        foreach (DB::select("SELECT p.payment_method_id AS mid, s.sold_at, s.invoice_no, p.reference, p.amount $dasar ORDER BY s.sold_at, s.id, p.id", [$cabang, $a, $b]) as $t) {
            $rincian[$t->mid][] = ['jam' => Jadwal::wib($t->sold_at)->format('H.i'), 'faktur' => $t->invoice_no, 'ref' => $t->reference, 'jumlah' => (int) $t->amount];
        }

        return ['uang' => $uang, 'info' => $info, 'ringkasan' => array_map('intval', (array) $r), 'rincian' => (object) $rincian];
    }

    // Tanggal (WIB) yang punya faktur selesai tapi belum di-settle, terbaru dulu
    public static function belum(int $cabang): array
    {
        return DB::select("SELECT DATE(DATE_ADD(s.sold_at, INTERVAL 7 HOUR)) AS tgl, COUNT(*) AS faktur, CAST(SUM(s.grand_total) AS SIGNED) AS total
            FROM sales s WHERE s.status = 'completed' AND s.origin = 'pos' AND s.branch_id = ?
              AND NOT EXISTS (SELECT 1 FROM settlements t WHERE t.branch_id = s.branch_id AND t.business_date = DATE(DATE_ADD(s.sold_at, INTERVAL 7 HOUR)))
            GROUP BY tgl ORDER BY tgl DESC", [$cabang]);
    }
}
