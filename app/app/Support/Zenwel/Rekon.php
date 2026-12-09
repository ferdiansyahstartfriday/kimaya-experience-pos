<?php

namespace App\Support\Zenwel;

use Illuminate\Support\Facades\DB;

// Rekonsiliasi satu cabang setelah lapisan 2: angka dari file Zenwel (staging raw_*) dibandingkan dengan tabel POS.
// Selisih TIDAK dipaksa sama; hanya dilaporkan, karena file ringkasan Zenwel bisa sedikit beda waktu ekspor.
class Rekon
{
    private array $baris = [];

    public function __construct(private string $cab, private int $cabangId, private array $stat) {}

    private function s(string $sql, array $b = []): float
    {
        return (float) array_values((array) DB::selectOne($sql, $b))[0];
    }

    private function raw(string $kolom, string $tabel, string $syarat = '1=1'): float
    {
        return $this->s("SELECT COALESCE(SUM(CAST($kolom AS DECIMAL(20,2))), 0) FROM raw_$tabel WHERE branch = ? AND $syarat", [$this->cab]);
    }

    private function tambah(string $nama, float $zenwel, float $pos, string $ket = ''): void
    {
        $this->baris[] = [$nama, $zenwel, $pos, $pos - $zenwel, $ket];
    }

    public function hitung(): array
    {
        $c = $this->cabangId;
        $kredit = "s.origin = 'zenwel' AND s.branch_id = $c AND s.status = 'void' AND s.refund_status <> 'none'";
        $ok = "s.origin = 'zenwel' AND s.branch_id = $c AND s.status = 'completed'";
        $item = fn (string $kolom, string $w) => $this->s("SELECT COALESCE(SUM($kolom), 0) FROM sale_items i JOIN sales s ON s.id = i.sale_id WHERE $w");
        $nonTotal = "receipt_no <> 'Total'";

        $this->tambah('Pelanggan (daftar pelanggan Zenwel)', $this->raw('1', 'clientlist'), $this->s('SELECT COUNT(*) FROM customers WHERE branch_id = ? AND zenwel_id IS NOT NULL', [$c]));
        $this->tambah('Faktur terjual + refund', $this->s("SELECT COUNT(DISTINCT invoice_no) FROM raw_salesitembydate WHERE branch = ? AND $nonTotal", [$this->cab]), $this->s("SELECT COUNT(*) FROM sales s WHERE ($ok) OR ($kredit)"));
        $this->tambah('Baris item penjualan', $this->s("SELECT COUNT(*) FROM raw_salesitembydate WHERE branch = ? AND $nonTotal", [$this->cab]), $item('1', "($ok) OR ($kredit)"));
        $this->tambah('Penjualan kotor', $this->raw('gross_sales', 'salesitembydate', "$nonTotal AND sales_status = 'PAID'"), $item('i.price * i.qty', $ok));
        $this->tambah('Diskon item', $this->raw('discount', 'salesitembydate', "$nonTotal AND sales_status = 'PAID'"), $item('i.discount', $ok));
        $this->tambah('Refund', -$this->raw('total_sales', 'salesitembydate', "$nonTotal AND sales_status = 'REFUNDED'"), $item('i.net_amount', $kredit), 'Zenwel mencatat minus; POS menyimpan positif');
        $this->tambah('Penukaran voucher (item)', abs($this->raw('sales_by_voucher_redemption', 'salesitembydate', "$nonTotal AND sales_status = 'PAID'")), $item('i.voucher_amount', $ok));
        $this->tambah('Tip', $this->raw('amount', 'tipscollected', "invoice_no <> 'Total'"), $this->s('SELECT COALESCE(SUM(t.amount), 0) FROM sale_tips t JOIN sales s ON s.id = t.sale_id WHERE s.origin = ? AND s.branch_id = ?', ['zenwel', $c]));
        $this->tambah('Komisi (terapis + CS, refund mengurangi)', $this->raw('commission_amount', 'staffcommissidetailed', "invoice_no <> 'Total'"), $item('i.commission_amount + i.cs_commission_amount', $ok) - $item('i.commission_amount + i.cs_commission_amount', $kredit), 'selisih kecil = pembulatan Rp per baris');
        $this->tambah('Pembayaran faktur selesai (kecuali voucher)', $this->raw('net_amount', 'paymentlog', "transaction = 'Sales' AND invoice_no <> 'Total' AND payment_method <> 'VOUCHER (Redemption)'"), $this->s("SELECT COALESCE(SUM(p.amount), 0) FROM sale_payments p JOIN sales s ON s.id = p.sale_id JOIN payment_methods m ON m.id = p.payment_method_id WHERE ($ok) AND m.type <> 'voucher'"));
        $this->tambah('Faktur belum lunas (jumlah)', $this->raw('gross_total', 'outstandinginvoice', "invoice <> 'Total'"), $this->s("SELECT COALESCE(SUM(grand_total), 0) FROM sales WHERE origin = 'zenwel' AND branch_id = ? AND status = 'unpaid'", [$c]));
        $this->tambah('Faktur void bernilai (jumlah)', $this->raw('amount', 'salesvoided', "invoice_number <> 'Total'"), $this->s("SELECT COALESCE(SUM(grand_total), 0) FROM sales WHERE origin = 'zenwel' AND branch_id = ? AND status = 'void' AND refund_status = 'none'", [$c]), 'void bernilai 0 memang tidak diimpor');
        $this->tambah('Agenda (rinci + batal)', $this->raw('1', 'appointmentdetail') + $this->raw('1', 'appointmentcancellation'), $this->s("SELECT COUNT(*) FROM appointments WHERE origin = 'zenwel' AND branch_id = ?", [$c]));
        $this->tambah('Riwayat poin (didapat + refund)', $this->raw('point', 'pointredemable', "date <> 'Total'"), $this->s('SELECT COALESCE(SUM(z.points), 0) FROM zenwel_points z JOIN customers cu ON cu.id = z.customer_id WHERE cu.branch_id = ?', [$c]));

        $rk = 'Riwayat Zenwel: '.$this->cab;
        $jual = "branch = ? AND date <> 'Total Amount'";
        $adaDiJual = "code NOT IN (SELECT code FROM raw_vouchersales WHERE $jual)";
        $this->tambah('Voucher semua status (jumlah kode)', $this->s("SELECT COUNT(*) FROM raw_vouchersales WHERE $jual", [$this->cab]) + $this->s("SELECT COUNT(DISTINCT code) FROM raw_voucherredemption WHERE branch = ? AND $adaDiJual", [$this->cab, $this->cab]), $this->s('SELECT COUNT(*) FROM voucher_codes WHERE reason = ?', [$rk]), 'termasuk kode yang hanya muncul di penukaran');
        $this->tambah('Voucher masih bisa dipakai (Valid + Expired, sisa lebih dari 0)', $this->s("SELECT COUNT(*) FROM raw_vouchersales WHERE $jual AND status IN ('Valid', 'Expired') AND remaining NOT IN ('0x', '0.00', '0')", [$this->cab]) + ($this->stat['voucher_penukaran_aktif'] ?? 0), $this->s("SELECT COUNT(*) FROM voucher_codes WHERE reason = ? AND status = 'active'", [$rk]), 'Expired dengan sisa tetap aktif, kedaluwarsa dibaca dari tanggal');
        $this->tambah('Voucher layanan: sisa pemakaian', $this->s("SELECT COALESCE(SUM(CAST(REPLACE(remaining, 'x', '') AS UNSIGNED)), 0) FROM raw_vouchersales WHERE $jual AND type = 'Service Voucher' AND status IN ('Valid', 'Expired')", [$this->cab]) + ($this->stat['voucher_penukaran_pakai'] ?? 0), $this->s("SELECT COALESCE(SUM(uses_left), 0) FROM voucher_codes WHERE reason = ? AND status = 'active'", [$rk]), 'selisih berarti ada kode yang sudah dipakai di POS');
        $this->tambah('Gift voucher: saldo sisa', $this->s("SELECT COALESCE(SUM(CAST(remaining AS DECIMAL(20,2))), 0) FROM raw_vouchersales WHERE $jual AND type = 'Gift Voucher' AND status IN ('Valid', 'Expired')", [$this->cab]) + ($this->stat['voucher_penukaran_saldo'] ?? 0), $this->s("SELECT COALESCE(SUM(balance), 0) FROM voucher_codes WHERE reason = ? AND status = 'active'", [$rk]));
        $this->tambah('Penukaran voucher tertaut ke kode', $this->s('SELECT COUNT(DISTINCT invoice_no) FROM raw_voucherredemption WHERE branch = ?', [$this->cab]), ($this->stat['voucher_pakai_tertaut'] ?? 0), 'faktur dengan beberapa kode tak bisa dipasangkan dan tidak ditautkan');

        return $this->baris;
    }

    // Isi laporan Markdown: tabel angka, lalu catatan hal yang perlu dilihat manusia (tidak ada yang dipaksa cocok)
    public function markdown(): string
    {
        $fmt = fn ($n) => number_format($n, 0, ',', '.');
        $m = "# Rekonsiliasi impor Zenwel: {$this->cab}\n\nDibuat: ".now()->format('Y-m-d H:i')." (cabang POS id {$this->cabangId})\n\n| Pos | Zenwel (file) | POS (database) | Selisih | Catatan |\n|---|---:|---:|---:|---|\n";
        foreach ($this->hitung() as [$nama, $z, $p, $d, $ket]) {
            $m .= sprintf("| %s | %s | %s | %s | %s |\n", $nama, $fmt($z), $fmt($p), abs($d) < 0.5 ? 'sama' : '**'.$fmt($d).'**', $ket);
        }
        $m .= "\n## Perlu dilihat manusia\n\n";
        $s = $this->stat;
        $daftar = [
            'komisi_nama_beda' => 'baris komisi yang namanya tidak cocok dengan item faktur (ditempel ke item milik stafnya)',
            'komisi_tak_cocok' => 'baris komisi yang tidak bisa ditempel sama sekali (faktur tanpa item)',
            'telepon_bentrok' => 'pelanggan yang teleponnya dikosongkan karena nomor sama dipakai pelanggan lain',
            'faktur_tanpa_pelanggan' => 'faktur tanpa telepon (pelanggan Umum)',
            'pelanggan_dari_agenda' => 'pelanggan dibuat dari nama di agenda/poin (tanpa telepon)',
            'layanan_riwayat' => 'layanan riwayat nonaktif dibuat untuk nama layanan yang tidak ada di katalog POS',
            'harga_tidak_bulat' => 'baris item dengan harga kotor tidak habis dibagi qty',
            'baris_total_beda' => 'baris item yang rumus (kotor - diskon + pajak - voucher) tidak sama dengan Total Sales',
            'status_tak_dikenal' => 'faktur dengan status selain PAID/REFUNDED',
            'agenda_status_tak_dikenal' => 'agenda dengan status tak dikenal (dianggap booked)',
            'voucher_cocok_nama' => 'voucher yang pemiliknya dicocokkan lewat nama persis (faktur penjualannya tanpa telepon)',
            'voucher_pemilik_dibuat' => 'pelanggan (tanpa telepon) dibuat dari nama pemilik voucher aktif yang tidak ada di daftar pelanggan/agenda',
            'voucher_nama_ambigu' => 'voucher aktif yang namanya cocok ke beberapa pelanggan berbeda (tidak ditebak)',
            'voucher_tanpa_pelanggan' => 'voucher aktif yang pemiliknya tetap tidak bisa dihubungkan ke pelanggan (hanya nama tercatat)',
            'voucher_dari_penukaran' => 'kode voucher yang hanya muncul di penukaran (dibeli sebelum rentang ekspor), diimpor dari baris penukaran terakhir',
            'voucher_pakai_tak_tertaut' => 'faktur penukaran voucher yang tidak bisa dipasangkan ke satu kode (beberapa kode atau pembayaran voucher)',
            'voucher_cancelled' => 'voucher berstatus Refunded di Zenwel (diimpor dibatalkan)',
        ];
        foreach ($daftar as $k => $ket) {
            ($s[$k] ?? 0) && $m .= "- {$fmt($s[$k])} $ket\n";
        }
        foreach (['staf_baru' => 'staf dibuat nonaktif (belum ada di POS)', 'metode_baru' => 'metode bayar dibuat nonaktif', 'voucher_tanpa_layanan' => 'nama voucher layanan diimpor TANPA batas layanan (paket/campuran/tak ada padanan), CS perlu membatasi manual'] as $k => $ket) {
            ! empty($s[$k]) && $m .= '- '.count($s[$k])." $ket: ".implode(', ', array_slice($s[$k], 0, 40))."\n";
        }
        $m .= "\nSelisih TIDAK dipaksa sama. Angka file ringkasan Zenwel yang berbeda tipis bisa berasal dari waktu ekspor yang tidak sama.\n";

        return $m;
    }

    public function tulis(): string
    {
        $dir = storage_path('app/zenwel');
        @mkdir($dir, 0775, true);
        $path = $dir.'/reconciliation_'.preg_replace('/[^a-z0-9]+/i', '-', strtolower($this->cab)).'_'.date('Ymd-His').'.md';
        file_put_contents($path, $this->markdown());

        return $path;
    }
}
