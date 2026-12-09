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
                WHERE s.branch_id = ? AND v.id = ? AND v.is_active = 1 AND s.is_active = 1', [$cabang, $it['variant_id']]);
            if (! $v) {
                throw ValidationException::withMessages(["items.$i.variant_id" => 'Layanan tidak tersedia di cabang ini.']);
            }
            if (! DB::selectOne("SELECT id FROM therapists WHERE id = ? AND branch_id = ? AND is_active = 1 AND category = 'terapis'", [$it['therapist_id'], $cabang])) {
                throw ValidationException::withMessages(["items.$i.therapist_id" => 'Terapis tidak ditemukan di cabang ini.']);
            }

            // isi paket (dari kasir) dibawa supaya saat dibayar harganya tetap harga paket
            $pk = (int) ($it['package_item_id'] ?? 0) ?: null;
            if ($pk && ! DB::table('service_package_items')->where(['id' => $pk, 'variant_id' => $v->id])->exists()) {
                throw ValidationException::withMessages(["items.$i.package_item_id" => 'Paket ini sudah tidak tersedia.']);
            }
            $mulai = $t->toDateTimeString();
            $t = $t->copy()->addMinutes($v->duration_min);
            $out[] = [
                'variant_id' => (int) $it['variant_id'], 'package_item_id' => $pk, 'therapist_id' => (int) $it['therapist_id'], 'options' => self::opsi((int) $v->service_id, $it['options'] ?? [], $i),
                'start' => $mulai, 'end' => $t->toDateTimeString(), 'status' => Jadwal::status((int) $it['therapist_id'], $mulai, $t->toDateTimeString(), $kecuali),
            ];
        }

        return $out;
    }

    // Jam selesai sebenarnya (WIB H:i) bila treatment molor / lebih cepat: hanya layanan terakhir yang berubah, statusnya (bentrok) dihitung ulang.
    // ponytail: tanggalnya = tanggal mulai layanan terakhir; treatment lewat tengah malam belum didukung.
    public static function selesai(array $rows, ?string $hm, ?int $kecuali = null): array
    {
        if (! $hm || ! $rows) {
            return $rows;
        }
        $n = count($rows) - 1;
        $awal = Jadwal::wib($rows[$n]['start']);
        $akhir = Jadwal::utc($awal->toDateString(), $hm);
        if ($akhir <= $rows[$n]['start']) {
            throw ValidationException::withMessages(['selesai' => 'Jam selesai harus setelah layanan terakhir mulai ('.$awal->format('H.i').').']);
        }
        $rows[$n]['end'] = $akhir;
        $rows[$n]['status'] = Jadwal::status($rows[$n]['therapist_id'], $rows[$n]['start'], $akhir, $kecuali);

        return $rows;
    }

    // Layanan (lewat durasinya) punya 2+ bahan pilihan = bahan wajib dipilih di Agenda sebelum Mulai dikerjakan
    public static function perluBahan(int $variantId): bool
    {
        return DB::selectOne('SELECT COUNT(*) AS n FROM service_materials m JOIN service_variants v ON v.service_id = m.service_id WHERE v.id = ? AND m.is_choice = 1', [$variantId])->n >= 2;
    }

    // Pilihan bahan (tidak wajib saat simpan; wajib sebelum Mulai dikerjakan) hanya untuk layanan dengan 2+ bahan pilihan, dan harus salah satunya
    public static function opsi(int $service, array $pilihan, int $i): array
    {
        $pid = (int) ($pilihan[0]['product_id'] ?? 0);
        if (! $pid) {
            return [];
        }
        $resep = array_map('intval', array_column(DB::select('SELECT product_id FROM service_materials WHERE service_id = ? AND is_choice = 1', [$service]), 'product_id'));
        if (count($resep) < 2 || ! in_array($pid, $resep, true)) {
            throw ValidationException::withMessages(["items.$i.options" => 'Pilihan bahan tidak valid untuk layanan ini.']);
        }

        return [['product_id' => $pid]];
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
            DB::insert('INSERT INTO appointment_items (appointment_id, variant_id, package_item_id, therapist_id, options, start_at, end_at) VALUES (?, ?, ?, ?, ?, ?, ?)', [
                $id, $r['variant_id'], $r['package_item_id'] ?? null, $r['therapist_id'], $r['options'] ? json_encode($r['options']) : null, $r['start'], $r['end'],
            ]);
        }
    }

    public static function catat(int $id, string $status, int $user): void
    {
        DB::insert('INSERT INTO appointment_logs (appointment_id, status, user_id, created_at) VALUES (?, ?, ?, NOW())', [$id, $status, $user]);
    }

    // "Bayar nanti" di kasir: walk-in yang langsung hadir, layanan dicatat sebagai agenda berstatus arrived TANPA faktur.
    // Mulai = sekarang (dibulatkan ke menit); bentrok terapis tetap memblokir. $items: variant_id, therapist_id, options[]. Mengembalikan id agenda.
    public static function walkIn(User $user, int $cabang, int $customer, array $items): int
    {
        return DB::transaction(function () use ($user, $cabang, $customer, $items) {
            Jadwal::kunci(array_column($items, 'therapist_id'));
            $rows = self::susun($cabang, now()->startOfMinute()->toDateTimeString(), $items);
            self::tolakSibuk($rows);

            $kode = DB::selectOne('SELECT code FROM branches WHERE id = ?', [$cabang])->code;
            DB::insert("INSERT INTO appointments (number, branch_id, customer_id, start_at, status, source, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, 'arrived', 'walk_in', ?, NOW(), NOW())", [
                Nomor::buat('AG-'.$kode.'-'.now(Jadwal::TZ)->format('ymd')), $cabang, $customer, $rows[0]['start'], $user->id,
            ]);
            $id = (int) DB::getPdo()->lastInsertId();
            Cabang::daftar($customer, $cabang);
            self::simpanItems($id, $rows);
            self::catat($id, 'booked', $user->id);
            self::catat($id, 'arrived', $user->id);

            return $id;
        });
    }
}
