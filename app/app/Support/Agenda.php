<?php

namespace App\Support;

use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

// Penyusunan dan penyimpanan layanan agenda. Dipakai Agenda (buat, tambah layanan) dan Kasir ("Bayar nanti" membuat agenda walk-in).
// Layanan dalam satu agenda berurutan: mulai layanan berikutnya = selesai sebelumnya.
class Agenda
{
    // Menyusun layanan berurutan mulai $startUtc: validasi varian/terapis/pilihan, hitung jam, dan status ketersediaan terapis.
    public static function susun(int $cabang, string $startUtc, array $items, ?int $kecuali = null): array
    {
        $t = Carbon::parse($startUtc, 'UTC');
        $out = [];
        foreach (array_values($items) as $i => $it) {
            $v = DB::selectOne('SELECT v.id, v.duration_min, v.service_id FROM service_variants v JOIN services s ON s.id = v.service_id
                LEFT JOIN variant_branch_prices p ON p.variant_id = v.id AND p.branch_id = ?
                WHERE v.id = ? AND v.is_active = 1 AND s.is_active = 1 AND COALESCE(p.is_available, 1) = 1', [$cabang, $it['variant_id']]);
            if (! $v) {
                throw ValidationException::withMessages(["items.$i.variant_id" => 'Layanan tidak tersedia di cabang ini.']);
            }
            if (! DB::selectOne('SELECT id FROM therapists WHERE id = ? AND branch_id = ? AND is_active = 1', [$it['therapist_id'], $cabang])) {
                throw ValidationException::withMessages(["items.$i.therapist_id" => 'Terapis tidak ditemukan di cabang ini.']);
            }

            $mulai = $t->toDateTimeString();
            $t = $t->copy()->addMinutes($v->duration_min);
            $out[] = [
                'variant_id' => (int) $it['variant_id'], 'therapist_id' => (int) $it['therapist_id'], 'options' => self::opsi($v->service_id, $it['options'] ?? [], $i),
                'start' => $mulai, 'end' => $t->toDateTimeString(), 'status' => Jadwal::status((int) $it['therapist_id'], $mulai, $t->toDateTimeString(), $kecuali),
            ];
        }

        return $out;
    }

    // Pilihan produk harus milik grup layanan itu; satu produk per grup
    private static function opsi(int $service, array $pilihan, int $i): array
    {
        $out = [];
        foreach ($pilihan as $o) {
            if (! DB::selectOne('SELECT 1 AS x FROM service_option_groups g JOIN service_option_products p ON p.group_id = g.id WHERE g.id = ? AND g.service_id = ? AND p.product_id = ?', [$o['group_id'], $service, $o['product_id']])) {
                throw ValidationException::withMessages(["items.$i.options" => 'Pilihan produk tidak valid untuk layanan ini.']);
            }
            $out[(int) $o['group_id']] = ['group_id' => (int) $o['group_id'], 'product_id' => (int) $o['product_id']];
        }

        return array_values($out);
    }

    // Bentrok jam = memblokir. Libur / cuti / luar jam hanya peringatan di form (CS boleh tetap simpan).
    public static function tolakSibuk(array $rows): void
    {
        foreach ($rows as $i => $r) {
            if ($r['status'] === 'sibuk') {
                $nama = DB::selectOne('SELECT name FROM therapists WHERE id = ?', [$r['therapist_id']])->name;
                throw ValidationException::withMessages(["items.$i.therapist_id" => "$nama sudah punya agenda pada jam itu. Pilih terapis atau jam lain."]);
            }
        }
    }

    public static function simpanItems(int $id, array $rows): void
    {
        foreach ($rows as $r) {
            DB::insert('INSERT INTO appointment_items (appointment_id, variant_id, therapist_id, options, start_at, end_at) VALUES (?, ?, ?, ?, ?, ?)', [
                $id, $r['variant_id'], $r['therapist_id'], $r['options'] ? json_encode($r['options']) : null, $r['start'], $r['end'],
            ]);
        }
    }

    public static function catat(int $id, string $status, int $user): void
    {
        DB::insert('INSERT INTO appointment_logs (appointment_id, status, user_id, created_at) VALUES (?, ?, ?, NOW())', [$id, $status, $user]);
    }

    // "Bayar nanti" di kasir: walk-in yang langsung hadir, layanan dicatat sebagai agenda berstatus arrived TANPA faktur.
    // Mulai = sekarang (dibulatkan ke menit); bentrok terapis tetap memblokir. $items: variant_id, therapist_id, options[]. Mengembalikan id agenda.
    public static function walkIn(User $user, int $customer, array $items): int
    {
        return DB::transaction(function () use ($user, $customer, $items) {
            $cabang = (int) $user->branch_id;
            Jadwal::kunci(array_column($items, 'therapist_id'));
            $rows = self::susun($cabang, now()->startOfMinute()->toDateTimeString(), $items);
            self::tolakSibuk($rows);

            $kode = DB::selectOne('SELECT code FROM branches WHERE id = ?', [$cabang])->code;
            DB::insert("INSERT INTO appointments (number, branch_id, customer_id, start_at, status, source, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, 'arrived', 'walk_in', ?, NOW(), NOW())", [
                Nomor::buat('AG-'.$kode.'-'.now(Jadwal::TZ)->format('ymd')), $cabang, $customer, $rows[0]['start'], $user->id,
            ]);
            $id = (int) DB::getPdo()->lastInsertId();
            self::simpanItems($id, $rows);
            self::catat($id, 'booked', $user->id);
            self::catat($id, 'arrived', $user->id);

            return $id;
        });
    }
}
