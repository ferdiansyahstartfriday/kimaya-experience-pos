<?php

namespace App\Support;

use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

// Webhook Moota: tiap mutasi bank disimpan lebih dulu (kunci unik bank_id + moota_id, jadi kiriman ganda tidak jadi dua baris),
// lalu dicocokkan ke pesanan lewat total bayar (kode unik). Pencocokan dan pelunasan satu transaksi DB dengan penyimpanan mutasi.
class Moota
{
    // Tanda tangan Moota = HMAC-SHA256 dari badan permintaan dengan secret token (header Signature)
    public static function sahkan(string $mentah, ?string $tanda): bool
    {
        $secret = (string) config('services.moota.secret');

        return $secret !== '' && $tanda !== null && hash_equals(hash_hmac('sha256', $mentah, $secret), $tanda);
    }

    /** @return array{0: int, 1: int, 2: int} [mutasi baru, cocok, perlu dicek] untuk daftar mutasi dari satu webhook */
    public static function terimaSemua(array $daftar): array
    {
        $r = [0, 0, 0];
        foreach ($daftar as $m) {
            $hasil = self::terima((array) $m);
            $r[0] += $hasil !== 'duplikat';
            $r[1] += $hasil === 'matched';
            $r[2] += $hasil === 'review';
        }

        return $r;
    }

    // Mengembalikan status akhir: duplikat | ignored | matched | review | unmatched
    public static function terima(array $m): string
    {
        $mootaId = (string) ($m['mutation_id'] ?? $m['id'] ?? '');
        $bankId = (string) ($m['bank_id'] ?? '');
        if ($mootaId === '' || $bankId === '' || ! isset($m['amount'])) {
            throw ValidationException::withMessages(['mutasi' => 'Data mutasi tidak lengkap.']);
        }
        $jumlah = (int) round((float) $m['amount']);
        $waktu = Carbon::parse((string) ($m['date'] ?? 'now'), Jadwal::TZ)->utc()->toDateTimeString();   // Moota mengirim waktu WIB

        // Bank yang hanya mengirim tanggal (BCA) datang berjam 00:00 WIB. Jam faktur jangan 00.00: pakai waktu terima bila masih di tanggal itu,
        // kalau terlambat pakai ujung hari mutasi supaya tanggal settlement tetap sama dengan mutasi bank.
        $bayar = $waktu;
        if (Jadwal::wib($waktu)->format('H:i:s') === '00:00:00') {
            $bayar = Jadwal::wib($waktu)->toDateString() === Jadwal::hariIni() ? now()->toDateTimeString() : Jadwal::wib($waktu)->setTime(23, 59)->utc()->toDateTimeString();
        }

        return DB::transaction(function () use ($m, $mootaId, $bankId, $jumlah, $waktu, $bayar) {
            $baru = DB::table('moota_mutations')->insertOrIgnore([
                'bank_id' => $bankId, 'moota_id' => $mootaId, 'amount' => $jumlah, 'mutated_at' => $waktu, 'business_date' => Jadwal::wib($waktu)->toDateString(),
                'description' => mb_substr((string) ($m['description'] ?? ''), 0, 255), 'raw_payload' => json_encode($m),
                'status' => 'unmatched', 'created_at' => now(), 'updated_at' => now(),
            ]);
            if (! $baru) {
                return 'duplikat';
            }
            $id = (int) DB::table('moota_mutations')->where('bank_id', $bankId)->where('moota_id', $mootaId)->value('id');

            // hanya uang masuk (CR) yang bisa melunasi pesanan
            if (strtoupper((string) ($m['type'] ?? 'CR')) !== 'CR') {
                return self::tandai($id, 'ignored');
            }
            // pesanan terbuka dengan total bayar sama: paling banyak satu (indeks unik open_payable)
            $p = DB::selectOne("SELECT id FROM shop_orders WHERE open_payable = ? FOR UPDATE", [$jumlah]);
            // terlambat: pesanan expired dengan total sama dalam 3 hari terakhir (kode unik bisa terpakai pesanan lain, ambil yang terbaru)
            $p ??= DB::selectOne("SELECT id FROM shop_orders WHERE status = 'expired' AND payable_total = ? AND expires_at > ? ORDER BY id DESC LIMIT 1 FOR UPDATE", [$jumlah, now()->subDays(3)->toDateTimeString()]);
            if (! $p) {
                return self::tandai($id, 'unmatched');
            }
            try {
                Toko::lunas($p->id, ['via' => 'moota', 'mutation_id' => $id, 'reference' => 'MT-'.$mootaId, 'paid_at' => $bayar]);

                return 'matched';
            } catch (ValidationException) {
                // uang masuk tapi pesanan tidak bisa dilunasi (stok habis, masa berlaku lewat): staf memutuskan, biasanya refund
                DB::update("UPDATE shop_orders SET status = 'review', updated_at = NOW() WHERE id = ? AND status IN ('unpaid', 'expired')", [$p->id]);
                Toko::lepas(DB::selectOne('SELECT * FROM shop_orders WHERE id = ?', [$p->id]));   // pesanan review tidak menahan stok

                return self::tandai($id, 'review', $p->id);
            }
        });
    }

    private static function tandai(int $id, string $status, ?int $order = null): string
    {
        DB::update('UPDATE moota_mutations SET status = ?, order_id = ?, updated_at = NOW() WHERE id = ?', [$status, $order, $id]);

        return $status;
    }
}
