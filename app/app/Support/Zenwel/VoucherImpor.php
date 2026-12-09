<?php

namespace App\Support\Zenwel;

use Illuminate\Support\Facades\DB;

// Voucher Zenwel yang MASIH VALID (raw_voucheroutstandingbalance) -> voucher_codes, supaya kode lama tetap bisa dipakai di Kasir.
// Kode Zenwel dipakai apa adanya. Service Voucher = free_treatment dengan uses_left = sisa "Nx"; Gift Voucher = gift dengan balance = sisa saldo.
// Idempotent per kode; kode yang sudah dipakai di POS tidak pernah dinaikkan lagi (sisa hanya boleh turun).
class VoucherImpor
{
    public array $stat = [];

    private array $layanan = [];   // kunci nama layanan POS => id
    private const TANPA_EXPIRY = '2030-12-31';

    public function __construct(private string $cab, private int $cabangId, private int $sistem) {}

    private function tambah(string $k, mixed $n = 1): void
    {
        is_array($n) ? ($this->stat[$k][] = $n[0]) : ($this->stat[$k] = ($this->stat[$k] ?? 0) + $n);
    }

    public function jalankan(): array
    {
        foreach (DB::select('SELECT id, name FROM services WHERE branch_id = ?', [$this->cabangId]) as $s) {
            $this->layanan[Norm::kunci($s->name)] ??= (int) $s->id;
        }
        $harga = DB::table('raw_vouchersales')->where('branch', $this->cab)->where('date', '<>', 'Total Amount')->pluck('total_sales', 'code')->all();
        $rows = DB::table('raw_voucheroutstandingbalance')->where('branch', $this->cab)->where('date', '<>', 'Total Amount')->where('status', 'Valid')->orderBy('row_no')->get();
        DB::transaction(function () use ($rows, $harga) {
            foreach ($rows as $r) {
                $this->satu($r, Norm::uang($harga[$r->code] ?? null));
            }
        });

        return $this->stat;
    }

    // "Service Voucher (Flash Sale TM 60")" -> "Flash Sale TM 60""
    private function nama(string $display): string
    {
        $t = Norm::teks($display);

        return preg_match('/^[^(]*\((.*)\)$/u', $t, $m) ? trim($m[1]) : $t;
    }

    // Satu layanan POS yang jelas, atau null bila nama voucher paket/campuran atau tak ada padanan (voucher diimpor tanpa batas layanan, dilaporkan)
    private function layananDari(string $nama): ?array
    {
        $n = mb_strtolower($nama);
        if (preg_match('/\+|\bpjb\b|\d+x$|manicure-pedicure|package/u', $n)) {
            return null;
        }
        $n = preg_replace('/\s*-\s*\d+k$/u', '', $n);
        $n = preg_replace('/^\((new customer|olympia)\)\s*/u', '', $n);
        do {
            $n = preg_replace('/^(voucher|flash sale|kimaya spa free|free|sr|birthday treat|black friday)\s+/u', '', $n, 1, $ganti);
        } while ($ganti);
        $n = preg_replace('/\btm\b/u', 'traditional massage', $n);
        $id = $this->layanan[Norm::kunci($n)] ?? null;

        return $id ? [['service_id' => $id, 'variant_ids' => null]] : null;
    }

    private function template(string $nama, string $tipe, ?int $total, string $berlaku): int
    {
        $nama = mb_substr('Zenwel: '.$nama, 0, 255);   // nama template unik di POS; awalan mencegah bentrok dengan template asli
        $ada = DB::table('voucher_templates')->where('name', $nama)->value('id');

        return (int) ($ada ?? DB::table('voucher_templates')->insertGetId([
            'name' => $nama, 'description' => 'Riwayat Zenwel (nonaktif, hanya penampung kode lama)', 'type' => $tipe, 'value' => null,
            'min_amount' => $tipe === 'gift' ? 0 : null, 'max_amount' => $tipe === 'gift' ? ($total ?? 0) : null, 'cs_commission' => 0, 'validity_mode' => 'date', 'valid_until' => $berlaku,
            'all_branches' => 1, 'is_active' => 0, 'created_at' => now(), 'updated_at' => now(),
        ]));
    }

    private function satu(object $r, int $harga): void
    {
        $kode = strtoupper(trim($r->code));
        $gift = $r->type === 'Gift Voucher';
        $nama = $this->nama($r->display_name);
        $berlaku = Norm::tanggal($r->expiry) ?? self::TANPA_EXPIRY;
        $total = $gift ? Norm::uang($r->total) : null;
        $sisa = $gift ? Norm::uang($r->remaining) : (int) preg_replace('/\D/', '', (string) $r->remaining);

        $syarat = null;
        if (! $gift) {
            $syarat = $this->layananDari($nama);
            $syarat === null && $this->tambah('voucher_tanpa_layanan', [$nama]);
        }
        $terms = json_encode(['type' => $gift ? 'gift' : 'free_treatment', 'value' => $gift ? $total : null, 'max_discount' => null, 'min_transaction' => null, 'branch_ids' => null,
            'services' => $syarat, 'description' => 'Riwayat Zenwel: '.Norm::teks($r->display_name)]);
        $sale = DB::table('sales')->where('invoice_no', "ZW-".$this->kodeCabang()."-{$r->invoice_no}")->first(['id', 'customer_id']);
        $hp = $sale?->customer_id ? DB::table('customers')->where('id', $sale->customer_id)->value('phone') : null;
        $sale?->customer_id || $this->tambah('voucher_tanpa_pelanggan');
        $reason = 'Riwayat Zenwel: '.$this->cab;

        $ada = DB::table('voucher_codes')->where('code', $kode)->first(['id', 'status', 'balance', 'uses_left']);
        if ($ada) {
            if ($ada->status !== 'active') {
                $this->tambah('voucher_dilewati');   // sudah dipakai/dibatalkan di POS: jangan dihidupkan lagi

                return;
            }
            DB::table('voucher_codes')->where('id', $ada->id)->update([
                'terms' => $terms, 'expires_on' => $berlaku, 'balance' => $gift ? min((int) $ada->balance, $sisa) : null, 'uses_left' => $gift ? null : min((int) $ada->uses_left, $sisa), 'updated_at' => now(),
            ]);
            $this->tambah('voucher_diperbarui');

            return;
        }
        $tpl = $this->template($nama, $gift ? 'gift' : 'free_treatment', $total, $berlaku);
        DB::table('voucher_codes')->insert([
            'template_id' => $tpl, 'code' => $kode, 'name' => mb_substr($nama, 0, 255), 'terms' => $terms, 'price' => $harga > 0 ? $harga : ($gift ? (int) $total : 0), 'balance' => $gift ? $sisa : null,
            'uses_left' => $gift ? null : $sisa, 'expires_on' => $berlaku, 'status' => 'active', 'source' => $harga > 0 || $gift ? 'sold' : 'free', 'sale_id' => $sale?->id, 'customer_id' => $sale?->customer_id,
            'recipient_name' => mb_substr(Norm::teks($r->customer), 0, 255) ?: null, 'recipient_phone' => $hp, 'reason' => $reason, 'issued_by' => $this->sistem, 'issued_at' => Norm::utc($r->date) ?? now(),
            'created_at' => now(), 'updated_at' => now(),
        ]);
        $this->tambah('voucher_baru');
        $this->tambah($gift ? 'voucher_gift_saldo' : 'voucher_sisa_pakai', $sisa);
    }

    private function kodeCabang(): string
    {
        return (string) DB::table('branches')->where('id', $this->cabangId)->value('code');
    }
}
