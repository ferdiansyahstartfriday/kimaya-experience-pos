<?php

namespace App\Console\Commands;

use App\Support\Audit;
use App\Support\Penjualan;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

// Hapus PERMANEN data uji: faktur + agenda cabang uji (default TEST) dan faktur/agenda uji di cabang lain yang ditunjuk manual.
// Faktur aktif di-void dulu lewat Penjualan::batalkan (stok, poin, voucher, member, agenda dibalik), baru barisnya dibuang,
// jadi saldo poin dan stok tetap konsisten. Cabang, akun, terapis, layanan, produk, dan stok cabang uji TIDAK disentuh.
// Pelanggan cabang uji tidak dihapus, hanya dilepas dari cabang itu (branch_id NULL).
// Seluruh proses satu transaksi: --dry-run menjalankan semuanya lalu rollback, jadi relasi yang terlewat ketahuan di dry-run.
class DataHapusUji extends Command
{
    protected $signature = 'data:hapus-uji {--cabang=TEST : kode cabang uji} {--faktur= : id faktur tambahan (koma)} {--agenda= : id agenda tambahan (koma)} {--user= : id admin pencatat audit} {--dry-run} {--ya : wajib untuk benar-benar menghapus}';

    protected $description = 'Hapus permanen faktur dan agenda uji (void dulu agar poin/stok/voucher konsisten)';

    public function handle(): int
    {
        $dry = (bool) $this->option('dry-run');
        if (! $dry && ! $this->option('ya')) {
            $this->error('Tambahkan --dry-run untuk simulasi, atau --ya untuk benar-benar menghapus.');

            return self::FAILURE;
        }
        $cab = DB::selectOne('SELECT id, code FROM branches WHERE code = ?', [$this->option('cabang')]);
        if (! $cab) {
            $this->error('Cabang tidak ditemukan.');

            return self::FAILURE;
        }
        $user = (int) ($this->option('user') ?: DB::selectOne("SELECT id FROM users WHERE role = 'admin' ORDER BY id LIMIT 1")?->id);
        $ekstra = fn (string $o) => array_values(array_filter(array_map('intval', explode(',', (string) $this->option($o)))));

        DB::beginTransaction();
        try {
            $this->jalankan($cab, $user, $ekstra('faktur'), $ekstra('agenda'));
        } catch (\Throwable $e) {
            DB::rollBack();
            $this->error('DIBATALKAN, tidak ada yang berubah: '.$e->getMessage());

            return self::FAILURE;
        }
        $dry ? DB::rollBack() : DB::commit();
        $this->info($dry ? 'DRY-RUN selesai: semua langkah berhasil dan sudah dibatalkan (tidak ada yang tersimpan).' : 'SELESAI: tersimpan permanen.');

        return self::SUCCESS;
    }

    private function in(array $ids): string
    {
        return implode(',', array_fill(0, count($ids), '?'));
    }

    private function jalankan(object $cab, int $user, array $fakturEkstra, array $agendaEkstra): void
    {
        $sales = array_unique([...array_column(DB::select('SELECT id FROM sales WHERE branch_id = ?', [$cab->id]), 'id'), ...$fakturEkstra]);
        $sales = array_map('intval', $sales);
        $bar = [];
        if ($sales) {
            $bar = DB::select("SELECT s.id, s.invoice_no, b.code, s.status, s.origin, s.grand_total, s.sold_at, COALESCE(c.name, '-') AS pelanggan FROM sales s JOIN branches b ON b.id = s.branch_id LEFT JOIN customers c ON c.id = s.customer_id WHERE s.id IN ({$this->in($sales)}) ORDER BY s.id", $sales);
        }
        if (count($bar) !== count($sales)) {
            throw new \RuntimeException('Ada id faktur yang tidak ditemukan.');
        }
        foreach ($bar as $s) {
            if ($s->origin === 'zenwel') {
                throw new \RuntimeException("Faktur {$s->invoice_no} adalah riwayat Zenwel (data nyata), tidak boleh dihapus.");
            }
        }
        $this->line('FAKTUR YANG DIHAPUS ('.count($bar).'):');
        $this->table(['id', 'invoice', 'cabang', 'status', 'total', 'tanggal', 'pelanggan'], array_map(fn ($s) => [$s->id, $s->invoice_no, $s->code, $s->status, $s->grand_total, $s->sold_at, $s->pelanggan], $bar));

        $agenda = array_map('intval', array_unique([
            ...array_column(DB::select('SELECT id FROM appointments WHERE branch_id = ?', [$cab->id]), 'id'),
            ...$agendaEkstra,
            ...($sales ? array_column(DB::select("SELECT DISTINCT appointment_id AS id FROM sales WHERE appointment_id IS NOT NULL AND id IN ({$this->in($sales)})", $sales), 'id') : []),
        ]));
        if ($agenda) {
            $a = DB::select("SELECT a.id, b.code, a.start_at, a.status, c.name AS pelanggan FROM appointments a JOIN branches b ON b.id = a.branch_id JOIN customers c ON c.id = a.customer_id WHERE a.id IN ({$this->in($agenda)}) ORDER BY a.id", $agenda);
            $this->line('AGENDA YANG DIHAPUS ('.count($a).'):');
            $this->table(['id', 'cabang', 'mulai', 'status', 'pelanggan'], array_map(fn ($x) => [$x->id, $x->code, $x->start_at, $x->status, $x->pelanggan], $a));
        }
        $set = array_column(DB::select('SELECT id FROM settlements WHERE branch_id = ?', [$cab->id]), 'id');
        $ord = array_column(DB::select('SELECT id FROM shop_orders WHERE branch_id = ?', [$cab->id]), 'id');
        $cus = DB::select('SELECT id, name FROM customers WHERE branch_id = ?', [$cab->id]);
        $this->line('Settlement: '.count($set).' | Pesanan toko: '.count($ord).' | Pelanggan dilepas dari cabang (tidak dihapus): '.implode(', ', array_map(fn ($c) => "{$c->id} {$c->name}", $cus)));

        // 1. void faktur yang masih aktif: membalik stok, poin, voucher, member, agenda
        foreach ($bar as $s) {
            if ($s->status === 'completed') {
                Penjualan::batalkan((int) $s->id, $user);
            }
        }

        $n = [];
        $hapus = function (string $tabel, string $sql, array $b = []) use (&$n) {
            $n[$tabel] = ($n[$tabel] ?? 0) + DB::delete($sql, $b);
        };
        // 2. turunan faktur, lalu fakturnya
        if ($sales) {
            $in = $this->in($sales);
            DB::update("UPDATE voucher_codes SET used_sale_id = NULL WHERE used_sale_id IN ($in)", $sales);
            foreach (['sale_tips', 'sale_requests', 'sale_payments', 'sale_items', 'point_ledger', 'birthday_claims', 'zenwel_points', 'stock_movements'] as $t) {
                $hapus($t, "DELETE FROM $t WHERE sale_id IN ($in)", $sales);
            }
            $hapus('voucher_codes (dijual di faktur uji)', "DELETE FROM voucher_codes WHERE sale_id IN ($in)", $sales);
            $hapus('sales', "DELETE FROM sales WHERE id IN ($in)", $sales);
        }
        // 3. agenda (item dan log ikut terhapus lewat cascade)
        if ($agenda) {
            $hapus('appointments', "DELETE FROM appointments WHERE id IN ({$this->in($agenda)})", $agenda);
        }
        // 4. settlement cabang uji
        if ($set) {
            DB::update("UPDATE sale_payments SET settlement_id = NULL WHERE settlement_id IN ({$this->in($set)})", $set);
            $hapus('settlements', "DELETE FROM settlements WHERE id IN ({$this->in($set)})", $set);
        }
        // 5. pesanan toko cabang uji
        if ($ord) {
            $in = $this->in($ord);
            DB::update("UPDATE moota_mutations SET order_id = NULL WHERE order_id IN ($in)", $ord);
            DB::update("UPDATE voucher_codes SET shop_order_item_id = NULL WHERE shop_order_item_id IN (SELECT id FROM shop_order_items WHERE order_id IN ($in))", $ord);
            $hapus('shop_order_items', "DELETE FROM shop_order_items WHERE order_id IN ($in)", $ord);
            $hapus('shop_orders', "DELETE FROM shop_orders WHERE id IN ($in)", $ord);
        }
        // 6. pelanggan cabang uji dilepas, bukan dihapus (bisa dipakai cabang lain)
        $n['customers (dilepas dari cabang)'] = DB::update('UPDATE customers SET branch_id = NULL, updated_at = NOW() WHERE branch_id = ?', [$cab->id]);

        Audit::catat($user, 'data.hapus_uji', 'branches', (int) $cab->id, null, ['faktur' => array_column($bar, 'invoice_no'), 'agenda' => $agenda, 'settlement' => count($set), 'pesanan_toko' => count($ord)]);

        $this->line('BARIS YANG DIHAPUS PER TABEL:');
        $this->table(['tabel', 'baris'], array_map(fn ($k, $v) => [$k, $v], array_keys($n), $n));
    }
}
