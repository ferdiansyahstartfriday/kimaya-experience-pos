<?php

namespace App\Http\Controllers\Pengaturan;

use App\Http\Controllers\Controller;
use App\Support\Cabang;
use App\Support\Page;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

// Staf (terapis dan CS) + jam kerja mingguan + libur/cuti per tanggal. Admin semua cabang; akun CS hanya staf cabangnya sendiri (5 Des).
// CS = staf kategori cs: dipilih sebagai "CS bertugas" di kasir dan mendapat komisi penjualan voucher dan Magic Card (seperti Kimaya Reserve).
class TerapisController extends Controller
{
    private const TZ = 'Asia/Jakarta';

    public function index(Request $request)
    {
        $today = CarbonImmutable::now(self::TZ)->startOfDay();
        $minggu = $this->senin((string) $request->query('minggu'), $today);

        [$branches, $cabang] = Cabang::pilih($request);   // CS: hanya cabangnya

        $kategori = $request->query('kategori') === 'cs' ? 'cs' : 'terapis';
        $data = Page::of('id, name, phone, is_active, branch_id, category', 'FROM therapists WHERE branch_id = ? AND category = ?', [$cabang, $kategori], 'is_active DESC, name', (int) $request->query('page', 1));
        $ids = array_column($data['rows'], 'id');

        $jadwal = $libur = collect();
        if ($ids) {
            $in = implode(',', array_map('intval', $ids));
            $jadwal = collect(DB::select("SELECT therapist_id, weekday, start_time, end_time FROM therapist_schedules WHERE therapist_id IN ($in)"))->groupBy('therapist_id');
            // dari yang paling awal antara hari ini dan awal minggu: cukup untuk sel minggu ini dan daftar libur mendatang di form
            $dari = min($today, $minggu)->toDateString();
            $libur = collect(DB::select("SELECT therapist_id, date, kind, reason FROM therapist_leaves WHERE therapist_id IN ($in) AND date >= ? ORDER BY date", [$dari]))->groupBy('therapist_id');
        }

        $hari = array_map(fn ($i) => $minggu->addDays($i)->toDateString(), range(0, 6));
        $data['rows'] = array_map(function ($t) use ($jadwal, $libur, $hari, $today) {
            $jd = ($jadwal[$t->id] ?? collect())->keyBy('weekday');
            $lb = ($libur[$t->id] ?? collect())->keyBy('date');

            $cells = array_map(function ($tgl) use ($jd, $lb) {
                if ($l = $lb[$tgl] ?? null) {
                    return ['tipe' => $l->kind, 'jam' => null];
                }
                $j = $jd[CarbonImmutable::parse($tgl)->isoWeekday()] ?? null;

                return $j ? ['tipe' => 'kerja', 'jam' => substr($j->start_time, 0, 5).'-'.substr($j->end_time, 0, 5)] : ['tipe' => 'libur', 'jam' => null];
            }, $hari);

            return (object) [
                ...(array) $t,
                'cells' => $cells,
                'jadwal' => $jd->map(fn ($j) => ['weekday' => (int) $j->weekday, 'start' => substr($j->start_time, 0, 5), 'end' => substr($j->end_time, 0, 5)])->values(),
                'libur' => ($libur[$t->id] ?? collect())->filter(fn ($l) => $l->date >= $today->toDateString())->map(fn ($l) => ['date' => $l->date, 'kind' => $l->kind, 'reason' => $l->reason])->values(),
            ];
        }, $data['rows']);

        return Inertia::render('Pengaturan/Terapis', [
            'therapists' => $data,
            'branches' => $branches,
            'cabang' => $cabang,
            'kategori' => $kategori,
            'jumlah' => collect(DB::select('SELECT category, COUNT(*) AS n FROM therapists WHERE branch_id = ? GROUP BY category', [$cabang]))->pluck('n', 'category'),
            'days' => $hari,
            'today' => $today->toDateString(),
            'prev' => $minggu->subWeek()->toDateString(),
            'next' => $minggu->addWeek()->toDateString(),
        ]);
    }

    public function store(Request $request)
    {
        $d = $this->validated($request);
        DB::transaction(function () use ($d) {
            DB::insert('INSERT INTO therapists (branch_id, category, name, phone, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())', [$d['branch_id'], $d['category'], $d['name'], $d['phone'], $d['is_active']]);
            $this->simpanJadwal((int) DB::getPdo()->lastInsertId(), $d);
        });

        return redirect('/terapis?cabang='.$d['branch_id'].($d['category'] === 'cs' ? '&kategori=cs' : ''));
    }

    public function update(Request $request, int $id)
    {
        $d = $this->validated($request);
        $q = DB::table('therapists')->where('id', $id);
        $request->user()->role === 'cs' && $q->where('branch_id', $request->user()->branch_id);   // CS tidak bisa mengubah staf cabang lain
        abort_unless($q->exists(), 404);
        DB::transaction(function () use ($d, $id) {
            DB::update('UPDATE therapists SET branch_id=?, category=?, name=?, phone=?, is_active=?, updated_at=NOW() WHERE id=?', [$d['branch_id'], $d['category'], $d['name'], $d['phone'], $d['is_active'], $id]);
            $this->simpanJadwal($id, $d);
        });

        return back();
    }

    // Jadwal diganti utuh. Libur: hanya yang mendatang (>= hari ini) diganti, riwayat lama tetap utuh.
    private function simpanJadwal(int $id, array $d): void
    {
        DB::delete('DELETE FROM therapist_schedules WHERE therapist_id = ?', [$id]);
        foreach ($d['jadwal'] as $j) {
            DB::insert('INSERT INTO therapist_schedules (therapist_id, weekday, start_time, end_time) VALUES (?, ?, ?, ?)', [$id, $j['weekday'], $j['start'], $j['end']]);
        }
        DB::delete('DELETE FROM therapist_leaves WHERE therapist_id = ? AND date >= ?', [$id, CarbonImmutable::now(self::TZ)->toDateString()]);
        foreach ($d['libur'] as $l) {
            DB::insert('INSERT INTO therapist_leaves (therapist_id, date, kind, reason) VALUES (?, ?, ?, ?)', [$id, $l['date'], $l['kind'], $l['reason'] ?: null]);
        }
    }

    private function validated(Request $request): array
    {
        $hariIni = CarbonImmutable::now(self::TZ)->toDateString();
        $d = $request->validate([
            'name' => 'required|string|max:255',
            'phone' => 'nullable|string|max:30',
            'branch_id' => 'required|exists:branches,id',
            'category' => 'nullable|in:terapis,cs',   // kosong = terapis
            'is_active' => 'boolean',
            'jadwal' => 'required|array|size:7',
            'jadwal.*.weekday' => 'required|integer|between:1,7|distinct',
            'jadwal.*.aktif' => 'boolean',
            'jadwal.*.start' => 'nullable|date_format:H:i',
            'jadwal.*.end' => 'nullable|date_format:H:i',
            'libur' => 'array',
            'libur.*.date' => "required|date_format:Y-m-d|after_or_equal:$hariIni|distinct",
            'libur.*.kind' => 'required|in:libur,cuti',
            'libur.*.reason' => 'nullable|string|max:255',
        ]);

        $u = $request->user();
        if ($u->role === 'cs' && (int) $d['branch_id'] !== (int) $u->branch_id) {
            throw ValidationException::withMessages(['branch_id' => 'CS hanya bisa mengatur staf cabangnya sendiri.']);
        }

        $jadwal = [];
        foreach ($d['jadwal'] as $i => $j) {
            if (empty($j['aktif'])) {
                continue; // hari libur rutin: tanpa baris
            }
            if (empty($j['start']) || empty($j['end']) || $j['end'] <= $j['start']) {
                throw ValidationException::withMessages(["jadwal.$i.end" => 'Jam selesai harus setelah jam mulai.']);
            }
            $jadwal[] = ['weekday' => (int) $j['weekday'], 'start' => $j['start'], 'end' => $j['end']];
        }

        return [
            'name' => trim($d['name']), 'phone' => trim((string) ($d['phone'] ?? '')) ?: null, 'branch_id' => (int) $d['branch_id'], 'category' => $d['category'] ?? 'terapis',
            'is_active' => (int) ($d['is_active'] ?? 1), 'jadwal' => $jadwal, 'libur' => $d['libur'] ?? [],
        ];
    }

    // ?minggu= tanggal apa saja -> Senin pada minggu itu; tidak valid -> minggu ini
    private function senin(string $param, CarbonImmutable $today): CarbonImmutable
    {
        try {
            return ($param === '' ? $today : CarbonImmutable::createFromFormat('Y-m-d', $param, self::TZ)->startOfDay())->startOfWeek();
        } catch (\Throwable) {
            return $today->startOfWeek();
        }
    }
}
