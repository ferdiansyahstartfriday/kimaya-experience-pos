<?php

namespace App\Http\Controllers\Pengaturan;

use App\Http\Controllers\Controller;
use App\Support\Audit;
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
        $bulanan = $request->query('tampilan') === 'bulan';   // Jam Kerja: Minggu (7 hari) atau Bulan (semua tanggal sebulan), seperti Zenwel
        $minggu = $this->senin((string) $request->query('minggu'), $today);
        $bulan = $this->awalBulan((string) $request->query('bulan'), $today);
        $hari = $bulanan ? array_map(fn ($i) => $bulan->addDays($i)->toDateString(), range(0, $bulan->daysInMonth - 1)) : array_map(fn ($i) => $minggu->addDays($i)->toDateString(), range(0, 6));

        [$branches, $cabang] = Cabang::pilih($request);   // CS: hanya cabangnya

        $kategori = $request->query('kategori') === 'cs' ? 'cs' : 'terapis';
        $data = Page::of('id, name, phone, is_active, branch_id, category', 'FROM therapists WHERE branch_id = ? AND category = ?', [$cabang, $kategori], 'is_active DESC, name', (int) $request->query('page', 1));
        $ids = array_column($data['rows'], 'id');

        $jadwal = $libur = collect();
        if ($ids) {
            $in = implode(',', array_map('intval', $ids));
            $jadwal = collect(DB::select("SELECT therapist_id, weekday, start_time, end_time FROM therapist_schedules WHERE therapist_id IN ($in)"))->groupBy('therapist_id');
            // dari yang paling awal antara hari ini dan awal tampilan: cukup untuk sel tampilan ini dan daftar libur mendatang di form
            $dari = min($today->toDateString(), $hari[0]);
            $libur = collect(DB::select("SELECT therapist_id, date, kind, start_time, end_time, reason FROM therapist_leaves WHERE therapist_id IN ($in) AND date >= ? ORDER BY date", [$dari]))->groupBy('therapist_id');
        }

        $data['rows'] = array_map(function ($t) use ($jadwal, $libur, $hari, $today) {
            $jd = ($jadwal[$t->id] ?? collect())->keyBy('weekday');
            $lb = ($libur[$t->id] ?? collect())->keyBy('date');

            $cells = array_map(function ($tgl) use ($jd, $lb) {
                $l = $lb[$tgl] ?? null;   // jadwal per tanggal menimpa mingguan
                if ($l && $l->kind !== 'kerja') {
                    return ['tipe' => $l->kind, 'jam' => null];
                }
                $j = $l ?: ($jd[CarbonImmutable::parse($tgl)->isoWeekday()] ?? null);

                return $j ? ['tipe' => 'kerja', 'jam' => substr($j->start_time, 0, 5).'-'.substr($j->end_time, 0, 5)] : ['tipe' => 'libur', 'jam' => null];
            }, $hari);

            return (object) [
                ...(array) $t,
                'cells' => $cells,
                'alasan' => array_map(fn ($tgl) => $lb[$tgl]->reason ?? null, $hari),
                'jadwal' => $jd->map(fn ($j) => ['weekday' => (int) $j->weekday, 'start' => substr($j->start_time, 0, 5), 'end' => substr($j->end_time, 0, 5)])->values(),
                'tanggal' => ($libur[$t->id] ?? collect())->filter(fn ($l) => $l->date >= $today->toDateString())->map(fn ($l) => [
                    'date' => $l->date, 'kind' => $l->kind, 'start' => $l->start_time ? substr($l->start_time, 0, 5) : null, 'end' => $l->end_time ? substr($l->end_time, 0, 5) : null, 'reason' => $l->reason,
                ])->values(),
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
            'tab' => $request->query('tab') === 'staf' ? 'staf' : 'jam',   // Jam Kerja (grid ala Zenwel) atau Anggota Staf (daftar)
            'tampilan' => $bulanan ? 'bulan' : 'minggu',
            'bulan' => $bulan->format('Y-m'),
            'prev' => $bulanan ? $bulan->subMonth()->format('Y-m') : $minggu->subWeek()->toDateString(),
            'next' => $bulanan ? $bulan->addMonth()->format('Y-m') : $minggu->addWeek()->toDateString(),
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

    // Ubah satu sel di grid Jam Kerja: jadwal satu tanggal (kerja berjam / libur / cuti) menimpa pola mingguan. Hanya hari ini dan mendatang.
    public function jadwalTanggal(Request $request, int $id)
    {
        $this->stafBoleh($request, $id);
        $d = $request->validate([
            'date' => 'required|date_format:Y-m-d|after_or_equal:'.CarbonImmutable::now(self::TZ)->toDateString(), 'kind' => 'required|in:kerja,libur,cuti',
            'start' => 'nullable|date_format:H:i', 'end' => 'nullable|date_format:H:i', 'reason' => 'nullable|string|max:255',
        ]);
        $kerja = $d['kind'] === 'kerja';
        if ($kerja && (empty($d['start']) || empty($d['end']) || $d['end'] <= $d['start'])) {
            throw ValidationException::withMessages(['end' => 'Jam selesai harus setelah jam mulai.']);
        }
        DB::insert('INSERT INTO therapist_leaves (therapist_id, date, kind, start_time, end_time, reason) VALUES (?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE kind = VALUES(kind), start_time = VALUES(start_time), end_time = VALUES(end_time), reason = VALUES(reason)',
            [$id, $d['date'], $d['kind'], $kerja ? $d['start'] : null, $kerja ? $d['end'] : null, trim((string) ($d['reason'] ?? '')) ?: null]);
        Audit::catat($request->user()->id, 'terapis.jadwal_tanggal', 'therapist_leaves', $id, null, $d);

        return back();
    }

    // Kembalikan satu tanggal ke pola mingguan
    public function hapusJadwalTanggal(Request $request, int $id)
    {
        $this->stafBoleh($request, $id);
        $d = $request->validate(['date' => 'required|date_format:Y-m-d|after_or_equal:'.CarbonImmutable::now(self::TZ)->toDateString()]);
        DB::delete('DELETE FROM therapist_leaves WHERE therapist_id = ? AND date = ?', [$id, $d['date']]);
        Audit::catat($request->user()->id, 'terapis.jadwal_tanggal_hapus', 'therapist_leaves', $id, $d, null);

        return back();
    }

    // CS hanya boleh mengatur staf cabangnya sendiri
    private function stafBoleh(Request $request, int $id): void
    {
        $q = DB::table('therapists')->where('id', $id);
        $request->user()->role === 'cs' && $q->where('branch_id', $request->user()->branch_id);
        abort_unless($q->exists(), 404);
    }

    // Jadwal mingguan diganti utuh. Jadwal per tanggal: hanya yang mendatang (>= hari ini) diganti, riwayat lama tetap utuh.
    private function simpanJadwal(int $id, array $d): void
    {
        DB::delete('DELETE FROM therapist_schedules WHERE therapist_id = ?', [$id]);
        foreach ($d['jadwal'] as $j) {
            DB::insert('INSERT INTO therapist_schedules (therapist_id, weekday, start_time, end_time) VALUES (?, ?, ?, ?)', [$id, $j['weekday'], $j['start'], $j['end']]);
        }
        DB::delete('DELETE FROM therapist_leaves WHERE therapist_id = ? AND date >= ?', [$id, CarbonImmutable::now(self::TZ)->toDateString()]);
        foreach ($d['tanggal'] as $l) {
            DB::insert('INSERT INTO therapist_leaves (therapist_id, date, kind, start_time, end_time, reason) VALUES (?, ?, ?, ?, ?, ?)', [$id, $l['date'], $l['kind'], $l['start'], $l['end'], $l['reason']]);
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
            'jadwal' => 'present|array|max:7',   // hari yang tidak dikirim / tidak aktif = libur rutin
            'jadwal.*.weekday' => 'required|integer|between:1,7|distinct',
            'jadwal.*.aktif' => 'boolean',
            'jadwal.*.start' => 'nullable|date_format:H:i',
            'jadwal.*.end' => 'nullable|date_format:H:i',
            'tanggal' => 'array',   // jadwal per tanggal (Bulanan/Rentang), menimpa mingguan
            'tanggal.*.date' => "required|date_format:Y-m-d|after_or_equal:$hariIni|distinct",
            'tanggal.*.kind' => 'required|in:kerja,libur,cuti',
            'tanggal.*.start' => 'nullable|date_format:H:i',
            'tanggal.*.end' => 'nullable|date_format:H:i',
            'tanggal.*.reason' => 'nullable|string|max:255',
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

        // kerja wajib berjam; libur/cuti tanpa jam
        $tanggal = [];
        foreach ($d['tanggal'] ?? [] as $i => $l) {
            $kerja = $l['kind'] === 'kerja';
            if ($kerja && (empty($l['start']) || empty($l['end']) || $l['end'] <= $l['start'])) {
                throw ValidationException::withMessages(["tanggal.$i.end" => 'Jam selesai harus setelah jam mulai.']);
            }
            $tanggal[] = ['date' => $l['date'], 'kind' => $l['kind'], 'start' => $kerja ? $l['start'] : null, 'end' => $kerja ? $l['end'] : null, 'reason' => trim((string) ($l['reason'] ?? '')) ?: null];
        }

        return [
            'name' => trim($d['name']), 'phone' => trim((string) ($d['phone'] ?? '')) ?: null, 'branch_id' => (int) $d['branch_id'], 'category' => $d['category'] ?? 'terapis',
            'is_active' => (int) ($d['is_active'] ?? 1), 'jadwal' => $jadwal, 'tanggal' => $tanggal,
        ];
    }

    // ?bulan=YYYY-MM -> tanggal 1 bulan itu; tidak valid -> bulan ini
    private function awalBulan(string $param, CarbonImmutable $today): CarbonImmutable
    {
        try {
            return CarbonImmutable::createFromFormat('!Y-m', $param, self::TZ)->startOfMonth();
        } catch (\Throwable) {
            return $today->startOfMonth();
        }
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
