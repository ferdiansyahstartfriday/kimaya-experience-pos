<?php

namespace App\Http\Controllers\Pengaturan;

use App\Http\Controllers\Controller;
use App\Support\Audit;
use App\Support\Cabang;
use App\Support\Jadwal;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

// Kehadiran staf (Zenwel: Kehadiran staf). Staf tidak punya akun, jadi CS mencatat jam masuk/pulang dari menu Staff, tab Kehadiran.
// Jadwal hari itu (per tanggal menimpa mingguan) di-snapshot saat dicatat, untuk menghitung telat, pulang awal, dan lembur di laporan.
// CS hanya cabangnya; Admin semua cabang. Masuk/Pulang = jam sekarang (hari ini saja); Ubah = koreksi jam tanggal mana pun s/d hari ini.
class KehadiranController extends Controller
{
    public function index(Request $request)
    {
        [$branches, $cabang] = Cabang::pilih($request);
        $today = Jadwal::hariIni();
        $tgl = preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) $request->query('tgl')) && $request->query('tgl') <= $today ? $request->query('tgl') : $today;
        $d = CarbonImmutable::parse($tgl);

        $rows = array_map(function ($r) {
            [$mulai, $selesai] = $this->jadwal($r);
            $masuk = $r->clock_in ? Jadwal::wib($r->clock_in) : null;
            $pulang = $r->clock_out ? Jadwal::wib($r->clock_out) : null;
            $acuanMulai = $r->shift_start ?? $mulai;
            $acuanSelesai = $r->shift_end ?? $selesai;

            return [
                'id' => (int) $r->id, 'name' => $r->name, 'category' => $r->category, 'aktif' => (bool) $r->is_active,
                'status' => $r->kind && $r->kind !== 'kerja' ? $r->kind : ($mulai ? 'kerja' : 'libur'),
                'jadwal' => $acuanMulai ? substr($acuanMulai, 0, 5).'-'.substr($acuanSelesai, 0, 5) : null,
                'masuk' => $masuk?->format('H:i'), 'pulang' => $pulang?->format('H:i'),
                'durasi' => $masuk && $pulang ? (int) $masuk->diffInMinutes($pulang) : null,
                'telat' => $masuk && $acuanMulai ? max(0, $this->menit($masuk->format('H:i')) - $this->menit($acuanMulai)) : null,
                'note' => $r->note,
            ];
        }, DB::select("SELECT t.id, t.name, t.category, t.is_active, l.kind, l.start_time AS l_start, l.end_time AS l_end, s.start_time AS s_start, s.end_time AS s_end,
                a.clock_in, a.clock_out, a.shift_start, a.shift_end, a.note
            FROM therapists t
            LEFT JOIN therapist_leaves l ON l.therapist_id = t.id AND l.date = ?
            LEFT JOIN therapist_schedules s ON s.therapist_id = t.id AND s.weekday = ?
            LEFT JOIN staff_attendances a ON a.therapist_id = t.id AND a.work_date = ?
            WHERE t.branch_id = ? AND (t.is_active = 1 OR a.id IS NOT NULL)
            ORDER BY FIELD(t.category, 'terapis', 'cs'), t.name", [$tgl, $d->isoWeekday(), $tgl, $cabang]));

        return Inertia::render('Pengaturan/Kehadiran', [
            'rows' => $rows, 'branches' => $branches, 'cabang' => $cabang, 'tgl' => $tgl, 'today' => $today,
            'prev' => $d->subDay()->toDateString(), 'next' => $tgl < $today ? $d->addDay()->toDateString() : null,
            'jumlah' => collect(DB::select('SELECT category, COUNT(*) AS n FROM therapists WHERE branch_id = ? GROUP BY category', [$cabang]))->pluck('n', 'category'),
        ]);
    }

    // Masuk / Pulang sekarang (hari ini)
    public function catat(Request $request, int $id)
    {
        $jenis = $request->validate(['jenis' => 'required|in:masuk,pulang'])['jenis'];
        $t = $this->staf($request, $id);
        $tgl = Jadwal::hariIni();

        DB::transaction(function () use ($t, $tgl, $jenis, $request) {
            $a = DB::selectOne('SELECT * FROM staff_attendances WHERE therapist_id = ? AND work_date = ? FOR UPDATE', [$t->id, $tgl]);
            $now = now()->toDateTimeString();
            if ($jenis === 'masuk') {
                if ($a?->clock_in) {
                    throw ValidationException::withMessages(['jenis' => "{$t->name} sudah tercatat masuk."]);
                }
                [$mulai, $selesai] = $this->jadwalTanggal((int) $t->id, $tgl);
                DB::insert('INSERT INTO staff_attendances (therapist_id, branch_id, work_date, shift_start, shift_end, clock_in, updated_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
                    ON DUPLICATE KEY UPDATE clock_in = VALUES(clock_in), updated_by = VALUES(updated_by), updated_at = NOW()', [$t->id, $t->branch_id, $tgl, $mulai, $selesai, $now, $request->user()->id]);
            } else {
                if (! $a?->clock_in) {
                    throw ValidationException::withMessages(['jenis' => "{$t->name} belum tercatat masuk."]);
                }
                if ($a->clock_out) {
                    throw ValidationException::withMessages(['jenis' => "{$t->name} sudah tercatat pulang."]);
                }
                DB::update('UPDATE staff_attendances SET clock_out = ?, updated_by = ?, updated_at = NOW() WHERE id = ?', [$now, $request->user()->id, $a->id]);
            }
        });

        return back();
    }

    // Koreksi jam masuk/pulang dan catatan (tanggal s/d hari ini). Jam kosong = hapus catatan jam itu.
    public function ubah(Request $request, int $id)
    {
        $d = $request->validate([
            'tgl' => 'required|date_format:Y-m-d|before_or_equal:'.Jadwal::hariIni(), 'masuk' => 'nullable|date_format:H:i', 'pulang' => 'nullable|date_format:H:i|after:masuk', 'note' => 'nullable|string|max:255',
        ], ['pulang.after' => 'Jam pulang harus sesudah jam masuk.', 'tgl.before_or_equal' => 'Tanggal belum terjadi.']);
        if (! empty($d['pulang']) && empty($d['masuk'])) {
            throw ValidationException::withMessages(['masuk' => 'Isi jam masuk dulu.']);
        }
        $t = $this->staf($request, $id);

        DB::transaction(function () use ($t, $d, $request) {
            $lama = DB::selectOne('SELECT * FROM staff_attendances WHERE therapist_id = ? AND work_date = ? FOR UPDATE', [$t->id, $d['tgl']]);
            $in = empty($d['masuk']) ? null : Jadwal::utc($d['tgl'], $d['masuk']);
            $out = empty($d['pulang']) ? null : Jadwal::utc($d['tgl'], $d['pulang']);
            $note = trim((string) ($d['note'] ?? '')) ?: null;
            if ($lama) {
                DB::update('UPDATE staff_attendances SET clock_in = ?, clock_out = ?, note = ?, updated_by = ?, updated_at = NOW() WHERE id = ?', [$in, $out, $note, $request->user()->id, $lama->id]);
            } else {
                [$mulai, $selesai] = $this->jadwalTanggal((int) $t->id, $d['tgl']);
                DB::insert('INSERT INTO staff_attendances (therapist_id, branch_id, work_date, shift_start, shift_end, clock_in, clock_out, note, updated_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())',
                    [$t->id, $t->branch_id, $d['tgl'], $mulai, $selesai, $in, $out, $note, $request->user()->id]);
            }
            Audit::catat($request->user()->id, 'kehadiran.ubah', 'staff_attendances', $lama->id ?? (int) DB::getPdo()->lastInsertId(),
                $lama ? ['masuk' => $lama->clock_in, 'pulang' => $lama->clock_out] : null, ['staf' => $t->name, 'tanggal' => $d['tgl'], 'masuk' => $in, 'pulang' => $out]);
        });

        return back();
    }

    // ---------------------------------------------------------------- bantuan

    private function staf(Request $request, int $id): object
    {
        $t = DB::selectOne('SELECT id, name, branch_id FROM therapists WHERE id = ?', [$id]);
        abort_unless($t && ($request->user()->role !== 'cs' || (int) $t->branch_id === (int) $request->user()->branch_id), 404);

        return $t;
    }

    // [mulai, selesai] dari baris gabungan index(): jadwal per tanggal menimpa mingguan; libur/cuti = tidak terjadwal
    private function jadwal(object $r): array
    {
        if ($r->kind) {
            return $r->kind === 'kerja' ? [$r->l_start, $r->l_end] : [null, null];
        }

        return [$r->s_start, $r->s_end];
    }

    private function jadwalTanggal(int $id, string $tgl): array
    {
        $r = DB::selectOne('SELECT l.kind, l.start_time AS l_start, l.end_time AS l_end, s.start_time AS s_start, s.end_time AS s_end FROM therapists t
            LEFT JOIN therapist_leaves l ON l.therapist_id = t.id AND l.date = ? LEFT JOIN therapist_schedules s ON s.therapist_id = t.id AND s.weekday = ? WHERE t.id = ?', [$tgl, CarbonImmutable::parse($tgl)->isoWeekday(), $id]);

        return $this->jadwal($r);
    }

    private function menit(string $hm): int
    {
        return (int) substr($hm, 0, 2) * 60 + (int) substr($hm, 3, 2);
    }
}
