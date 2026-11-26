<?php

namespace App\Http\Controllers;

use App\Support\Audit;
use App\Support\Cabang;
use App\Support\Jadwal;
use App\Support\Nomor;
use App\Support\Wa;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

// Agenda (reservasi) per cabang. Waktu di DB UTC; layar dan input WIB (lihat App\Support\Jadwal).
// Layanan dalam satu agenda berurutan (mulai berikutnya = selesai sebelumnya), terapis per layanan.
// ponytail: tidak ada "ubah jadwal"; geser jam = batalkan lalu buat ulang. Tambah bila CS memintanya.
class AgendaController extends Controller
{
    // Status berikutnya pada tombol maju (Hadir -> Dikerjakan -> Selesai). "Selesai" juga diset Kasir saat pembayaran.
    private const LANJUT = ['booked' => 'arrived', 'arrived' => 'in_progress', 'in_progress' => 'done'];

    // Agenda yang sudah hadir tetapi belum dibayar. TODO Kasir: tambahkan 'done' dan "AND NOT EXISTS (faktur lunas)" di sini dan di belumBayar().
    private const BELUM_BAYAR = "a.status IN ('arrived','in_progress')";

    public function index(Request $request)
    {
        [$branches, $cabang] = Cabang::pilih($request);
        $tgl = $this->tanggal((string) $request->query('tgl'));
        [$dari, $sampai] = Jadwal::rentang($tgl);
        $besok = Carbon::parse($tgl)->addDay()->toDateString();
        $hari = Carbon::parse($tgl, Jadwal::TZ);
        $namaCabang = collect($branches)->firstWhere('id', $cabang)->name ?? '';

        $terapis = array_map(fn ($t) => [
            'id' => $t->id, 'name' => $t->name, 'aktif' => (bool) $t->is_active,
            'tipe' => $t->kind ?? ($t->start_time ? 'kerja' : 'libur'), 'alasan' => $t->reason,
            'mulai' => $t->kind || ! $t->start_time ? null : $this->menit($t->start_time), 'selesai' => $t->kind || ! $t->start_time ? null : $this->menit($t->end_time),
        ], DB::select('SELECT t.id, t.name, t.is_active, s.start_time, s.end_time, l.kind, l.reason FROM therapists t
            LEFT JOIN therapist_schedules s ON s.therapist_id = t.id AND s.weekday = ?
            LEFT JOIN therapist_leaves l ON l.therapist_id = t.id AND l.date = ?
            WHERE t.branch_id = ? AND (t.is_active = 1 OR EXISTS (SELECT 1 FROM appointment_items i WHERE i.therapist_id = t.id AND i.start_at >= ? AND i.start_at < ?))
            ORDER BY t.name', [$hari->isoWeekday(), $tgl, $cabang, $dari, $sampai]));

        $blok = array_map(fn ($i) => [
            'id' => $i->id, 'agenda' => $i->appointment_id, 'terapis' => $i->therapist_id, 'status' => $i->status, 'customer' => $i->customer,
            'layanan' => $i->service.' '.$i->duration_min, 'bayar' => $this->belumBayar($i->status),
            's' => $this->menitUtc($i->start_at), 'e' => $this->menitUtc($i->end_at),
        ], DB::select('SELECT i.id, i.appointment_id, i.therapist_id, i.start_at, i.end_at, a.status, c.name AS customer, s.name AS service, v.duration_min
            FROM appointment_items i JOIN appointments a ON a.id = i.appointment_id JOIN customers c ON c.id = a.customer_id
            JOIN service_variants v ON v.id = i.variant_id JOIN services s ON s.id = v.service_id
            WHERE a.branch_id = ? AND i.start_at >= ? AND i.start_at < ? ORDER BY i.start_at', [$cabang, $dari, $sampai]));

        $awal = array_filter([...array_column($terapis, 'mulai'), ...array_column($blok, 's')], 'is_int');
        $akhir = array_filter([...array_column($terapis, 'selesai'), ...array_column($blok, 'e')], 'is_int');

        [$bDari, $bSampai] = Jadwal::rentang($besok);

        $selected = ($id = (int) $request->query('buka')) ? $this->detail($id, $cabang, $namaCabang) : null;
        $ubah = in_array($request->user()->role, config('permissions.abilities.agenda_ubah'), true);

        return Inertia::render('Agenda/Index', [
            'branches' => $branches, 'cabang' => $cabang, 'cabangNama' => $namaCabang, 'tgl' => $tgl, 'today' => Jadwal::hariIni(),
            'terapis' => $terapis, 'blok' => $blok,
            'rentang' => ['dari' => $awal ? intdiv(min($awal), 60) * 60 : 9 * 60, 'sampai' => $akhir ? (int) ceil(max($akhir) / 60) * 60 : 18 * 60],
            'jumlah' => (int) DB::selectOne("SELECT COUNT(*) AS n FROM appointments WHERE branch_id = ? AND start_at >= ? AND start_at < ? AND status NOT IN ('cancelled','no_show')", [$cabang, $dari, $sampai])->n,
            'belumBayar' => array_map(fn ($a) => $this->baris($a), $this->ringkas('a.branch_id = ? AND a.start_at >= ? AND a.start_at < ? AND '.self::BELUM_BAYAR, [$cabang, $dari, $sampai])),
            'besok' => ['tgl' => $besok, 'rows' => array_map(fn ($a) => $this->baris($a, 'pengingat', $namaCabang), $this->ringkas("a.branch_id = ? AND a.start_at >= ? AND a.start_at < ? AND a.status = 'booked'", [$cabang, $bDari, $bSampai]))],
            'selected' => $selected,
            'form' => $ubah ? $this->formData($cabang, $request) : null,
        ]);
    }

    // JSON: status tiap layanan (tersedia / sibuk / libur / cuti / luar_jam) + jam hasil susunan, dipakai form agenda baru.
    public function cek(Request $request)
    {
        [, $cabang] = Cabang::pilih($request);
        $d = $request->validate([
            'tgl' => 'required|date_format:Y-m-d', 'jam' => 'required|date_format:H:i', 'kecuali' => 'nullable|integer',
            'items' => 'required|array|max:8', 'items.*.variant_id' => 'required|integer', 'items.*.therapist_id' => 'required|integer',
        ]);

        return array_map(fn ($r) => ['status' => $r['status'], 'start' => $this->jam($r['start']), 'end' => $this->jam($r['end'])],
            $this->susun($cabang, Jadwal::utc($d['tgl'], $d['jam']), $d['items'], $d['kecuali'] ?? null));
    }

    public function store(Request $request)
    {
        $cs = $request->user()->role === 'cs';
        $d = $request->validate([
            'customer_id' => 'required|exists:customers,id',
            'branch_id' => $cs ? 'nullable' : 'required|exists:branches,id',
            'tgl' => 'required|date_format:Y-m-d', 'jam' => 'required|date_format:H:i',
            'source' => 'required|in:walk_in,phone,wa,other', 'notes' => 'nullable|string|max:500',
            ...$this->aturanItems(),
        ]);
        $cabang = $cs ? (int) $request->user()->branch_id : (int) $d['branch_id'];

        $id = DB::transaction(function () use ($d, $cabang, $request) {
            Jadwal::kunci(array_column($d['items'], 'therapist_id'));
            $rows = $this->susun($cabang, Jadwal::utc($d['tgl'], $d['jam']), $d['items']);
            $this->tolakSibuk($rows);

            $kode = DB::selectOne('SELECT code FROM branches WHERE id = ?', [$cabang])->code;
            DB::insert('INSERT INTO appointments (number, branch_id, customer_id, start_at, status, source, notes, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())', [
                Nomor::buat('AG-'.$kode.'-'.now(Jadwal::TZ)->format('ymd')), $cabang, $d['customer_id'], $rows[0]['start'], 'booked', $d['source'], trim((string) ($d['notes'] ?? '')) ?: null, $request->user()->id,
            ]);
            $id = (int) DB::getPdo()->lastInsertId();
            $this->simpanItems($id, $rows);
            $this->catat($id, 'booked', $request->user()->id);

            return $id;
        });

        return redirect("/agenda?cabang=$cabang&tgl={$d['tgl']}&buka=$id");
    }

    // Tombol maju: Dipesan -> Hadir -> Dikerjakan -> Selesai
    public function maju(Request $request, int $id)
    {
        $a = $this->milik($request, $id);
        $next = self::LANJUT[$a->status] ?? null;
        abort_unless($next, 422, 'Status agenda ini tidak bisa dimajukan.');

        // WHERE status = lama: klik ganda atau dua CS sekaligus tidak melompati status
        if (DB::update('UPDATE appointments SET status = ?, updated_at = NOW() WHERE id = ? AND status = ?', [$next, $id, $a->status])) {
            $this->catat($id, $next, $request->user()->id);
        }

        return back();
    }

    // Batal (booked/arrived) atau no-show (booked): wajib alasan dari daftar Alasan Pembatalan yang aktif
    public function batal(Request $request, int $id)
    {
        $a = $this->milik($request, $id);
        $d = $request->validate([
            'status' => 'required|in:cancelled,no_show',
            'reason_id' => 'required|exists:cancellation_reasons,id,is_active,1',
        ], ['reason_id.required' => 'Pilih alasan pembatalan.']);

        $boleh = $d['status'] === 'no_show' ? ['booked'] : ['booked', 'arrived'];
        abort_unless(in_array($a->status, $boleh, true), 422, 'Agenda dengan status ini tidak bisa dibatalkan.');

        DB::transaction(function () use ($d, $a, $id, $request) {
            if (DB::update('UPDATE appointments SET status = ?, cancel_reason_id = ?, cancelled_by = ?, updated_at = NOW() WHERE id = ? AND status = ?', [$d['status'], $d['reason_id'], $request->user()->id, $id, $a->status])) {
                $this->catat($id, $d['status'], $request->user()->id);
                Audit::catat($request->user()->id, 'agenda.'.$d['status'], 'appointments', $id, ['status' => $a->status], ['status' => $d['status'], 'reason_id' => (int) $d['reason_id']]);
            }
        });

        return back();
    }

    // Tambah satu layanan di ujung agenda (menyambung selesai layanan terakhir)
    public function layanan(Request $request, int $id)
    {
        $a = $this->milik($request, $id);
        abort_unless(in_array($a->status, ['booked', 'arrived', 'in_progress'], true), 422, 'Agenda ini sudah ditutup.');
        $d = $request->validate(['items' => 'required|array|size:1', ...$this->aturanItems()]);

        DB::transaction(function () use ($d, $a, $id) {
            Jadwal::kunci(array_column($d['items'], 'therapist_id'));
            $akhir = DB::selectOne('SELECT MAX(end_at) AS t FROM appointment_items WHERE appointment_id = ?', [$id])->t;
            $rows = $this->susun((int) $a->branch_id, $akhir, $d['items'], $id);
            $this->tolakSibuk($rows);
            $this->simpanItems($id, $rows);
        });

        return back();
    }

    // Dipanggil saat CS menekan tombol WA: mencatat pesan terkirim. Isi pesan sudah ada di tautan wa.me pada props.
    public function wa(Request $request, int $id)
    {
        $this->milik($request, $id);
        $kolom = $request->validate(['jenis' => 'required|in:konfirmasi,pengingat'])['jenis'] === 'konfirmasi' ? 'confirmation_sent_at' : 'reminder_sent_at';
        DB::update("UPDATE appointments SET $kolom = NOW() WHERE id = ?", [$id]);

        return back();
    }

    // CS/Admin mengatur libur atau cuti terapis pada satu tanggal (menimpa jadwal mingguan)
    public function libur(Request $request)
    {
        $d = $request->validate([
            'therapist_id' => 'required|integer', 'date' => 'required|date_format:Y-m-d|after_or_equal:'.Jadwal::hariIni(),
            'kind' => 'required|in:libur,cuti', 'reason' => 'nullable|string|max:255',
        ]);
        $this->terapisCabang($request, (int) $d['therapist_id']);

        DB::insert('INSERT INTO therapist_leaves (therapist_id, date, kind, reason) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE kind = VALUES(kind), reason = VALUES(reason)', [$d['therapist_id'], $d['date'], $d['kind'], trim((string) ($d['reason'] ?? '')) ?: null]);
        Audit::catat($request->user()->id, 'terapis.libur', 'therapist_leaves', (int) $d['therapist_id'], null, $d);

        return back();
    }

    public function hapusLibur(Request $request)
    {
        $d = $request->validate(['therapist_id' => 'required|integer', 'date' => 'required|date_format:Y-m-d|after_or_equal:'.Jadwal::hariIni()]);
        $this->terapisCabang($request, (int) $d['therapist_id']);

        DB::delete('DELETE FROM therapist_leaves WHERE therapist_id = ? AND date = ?', [$d['therapist_id'], $d['date']]);
        Audit::catat($request->user()->id, 'terapis.libur_hapus', 'therapist_leaves', (int) $d['therapist_id'], $d, null);

        return back();
    }

    // ---------------------------------------------------------------- bagian dalam

    private function aturanItems(): array
    {
        return [
            'items' => 'required|array|min:1|max:8',
            'items.*.variant_id' => 'required|integer', 'items.*.therapist_id' => 'required|integer',
            'items.*.options' => 'nullable|array', 'items.*.options.*.group_id' => 'required|integer', 'items.*.options.*.product_id' => 'required|integer',
        ];
    }

    // Menyusun layanan berurutan mulai $startUtc: validasi varian/terapis/pilihan, hitung jam, dan status ketersediaan terapis.
    private function susun(int $cabang, string $startUtc, array $items, ?int $kecuali = null): array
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
                'variant_id' => (int) $it['variant_id'], 'therapist_id' => (int) $it['therapist_id'], 'options' => $this->opsi($v->service_id, $it['options'] ?? [], $i),
                'start' => $mulai, 'end' => $t->toDateTimeString(), 'status' => Jadwal::status((int) $it['therapist_id'], $mulai, $t->toDateTimeString(), $kecuali),
            ];
        }

        return $out;
    }

    // Pilihan produk harus milik grup layanan itu; satu produk per grup
    private function opsi(int $service, array $pilihan, int $i): array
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
    private function tolakSibuk(array $rows): void
    {
        foreach ($rows as $i => $r) {
            if ($r['status'] === 'sibuk') {
                $nama = DB::selectOne('SELECT name FROM therapists WHERE id = ?', [$r['therapist_id']])->name;
                throw ValidationException::withMessages(["items.$i.therapist_id" => "$nama sudah punya agenda pada jam itu. Pilih terapis atau jam lain."]);
            }
        }
    }

    private function simpanItems(int $id, array $rows): void
    {
        foreach ($rows as $r) {
            DB::insert('INSERT INTO appointment_items (appointment_id, variant_id, therapist_id, options, start_at, end_at) VALUES (?, ?, ?, ?, ?, ?)', [
                $id, $r['variant_id'], $r['therapist_id'], $r['options'] ? json_encode($r['options']) : null, $r['start'], $r['end'],
            ]);
        }
    }

    private function catat(int $id, string $status, int $user): void
    {
        DB::insert('INSERT INTO appointment_logs (appointment_id, status, user_id, created_at) VALUES (?, ?, ?, NOW())', [$id, $status, $user]);
    }

    // CS hanya boleh menyentuh agenda cabangnya sendiri
    private function milik(Request $request, int $id): object
    {
        $a = DB::selectOne('SELECT * FROM appointments WHERE id = ?', [$id]);
        abort_unless($a && ($request->user()->role !== 'cs' || (int) $a->branch_id === (int) $request->user()->branch_id), 404);

        return $a;
    }

    private function terapisCabang(Request $request, int $id): void
    {
        $t = DB::selectOne('SELECT branch_id FROM therapists WHERE id = ?', [$id]);
        abort_unless($t && ($request->user()->role !== 'cs' || (int) $t->branch_id === (int) $request->user()->branch_id), 404);
    }

    // Satu query ringkasan agenda (layanan digabung, terapis digabung, total harga cabang saat ini)
    private function ringkas(string $where, array $bind): array
    {
        return DB::select("SELECT a.id, a.number, a.start_at, a.status, a.source, a.notes, a.branch_id, a.confirmation_sent_at, a.reminder_sent_at,
                c.id AS customer_id, c.name AS customer, c.phone,
                GROUP_CONCAT(CONCAT(s.name, ' ', v.duration_min, ' menit') ORDER BY i.start_at, i.id SEPARATOR ' + ') AS layanan,
                GROUP_CONCAT(DISTINCT t.name ORDER BY t.name SEPARATOR ', ') AS terapis,
                CAST(SUM(COALESCE(p.price, v.base_price)) AS SIGNED) AS total
            FROM appointments a JOIN customers c ON c.id = a.customer_id
            JOIN appointment_items i ON i.appointment_id = a.id JOIN service_variants v ON v.id = i.variant_id
            JOIN services s ON s.id = v.service_id JOIN therapists t ON t.id = i.therapist_id
            LEFT JOIN variant_branch_prices p ON p.variant_id = v.id AND p.branch_id = a.branch_id
            WHERE $where GROUP BY a.id ORDER BY a.start_at", $bind);
    }

    // Baris panel samping (Belum dibayar / Reservasi besok); $jenisWa terisi = sertakan tautan WhatsApp
    private function baris(object $a, ?string $jenisWa = null, string $cabang = ''): array
    {
        $r = ['id' => $a->id, 'customer' => $a->customer, 'jam' => $this->jam($a->start_at), 'layanan' => $a->layanan, 'terapis' => $a->terapis, 'total' => (int) $a->total];
        if ($jenisWa) {
            $kirim = $jenisWa === 'konfirmasi' ? $a->confirmation_sent_at : $a->reminder_sent_at;
            $r += ['wa' => $this->urlWa($a, $jenisWa, $cabang), 'jenis' => $jenisWa, 'terkirim' => $kirim ? $this->jam($kirim) : null];
        }

        return $r;
    }

    private function urlWa(object $a, string $jenis, string $cabang): ?string
    {
        $w = Jadwal::wib($a->start_at);

        return Wa::url($a->phone, Wa::pesan($jenis, [
            'nama' => $a->customer, 'cabang' => $cabang, 'tanggal' => $w->locale('id')->translatedFormat('D, j M Y'),
            'jam' => $w->format('H.i'), 'layanan' => $a->layanan, 'terapis' => $a->terapis,
        ]));
    }

    private function detail(int $id, int $cabang, string $namaCabang): ?array
    {
        $a = $this->ringkas('a.id = ? AND a.branch_id = ?', [$id, $cabang])[0] ?? null;
        if (! $a) {
            return null;
        }
        $c = DB::selectOne('SELECT notes, member_id, zenwel_visits FROM customers WHERE id = ?', [$a->customer_id]);
        $selesai = (int) DB::selectOne("SELECT COUNT(*) AS n FROM appointments WHERE customer_id = ? AND status = 'done' AND id <> ?", [$a->customer_id, $id])->n;

        $items = DB::select('SELECT i.id, i.options, i.start_at, i.end_at, s.name AS service, v.duration_min, t.name AS terapis, COALESCE(p.price, v.base_price) AS price
            FROM appointment_items i JOIN service_variants v ON v.id = i.variant_id JOIN services s ON s.id = v.service_id JOIN therapists t ON t.id = i.therapist_id
            LEFT JOIN variant_branch_prices p ON p.variant_id = v.id AND p.branch_id = ? WHERE i.appointment_id = ? ORDER BY i.start_at, i.id', [$cabang, $id]);
        $produk = DB::table('products')->whereIn('id', collect($items)->flatMap(fn ($i) => array_column(json_decode($i->options ?? '[]', true), 'product_id'))->all())->pluck('name', 'id');

        $konfirmasi = ! $a->confirmation_sent_at;
        $alasan = DB::table('appointments as a')->join('cancellation_reasons as r', 'r.id', '=', 'a.cancel_reason_id')->where('a.id', $id)->value('r.name');

        return [
            'id' => $a->id, 'number' => $a->number, 'status' => $a->status, 'source' => $a->source, 'notes' => $a->notes, 'total' => (int) $a->total,
            'bayar' => $this->belumBayar($a->status), 'alasan' => $alasan,
            'customer' => ['id' => $a->customer_id, 'name' => $a->customer, 'phone' => $a->phone, 'member' => (bool) $c->member_id, 'notes' => $c->notes, 'kunjungan' => (int) $c->zenwel_visits + $selesai + 1],
            'items' => array_map(fn ($i) => [
                'id' => $i->id, 'service' => $i->service, 'durasi' => (int) $i->duration_min, 'terapis' => $i->terapis, 'price' => (int) $i->price,
                'jam' => $this->jam($i->start_at).' - '.$this->jam($i->end_at),
                'opsi' => array_map(fn ($o) => $produk[$o['product_id']] ?? '?', json_decode($i->options ?? '[]', true)),
            ], $items),
            'logs' => array_map(fn ($l) => ['status' => $l->status, 'jam' => $this->jam($l->created_at), 'oleh' => $l->oleh],
                DB::select('SELECT l.status, l.created_at, u.name AS oleh FROM appointment_logs l LEFT JOIN users u ON u.id = l.user_id WHERE l.appointment_id = ? ORDER BY l.id', [$id])),
            'wa' => $a->status === 'booked' || $a->status === 'arrived' ? $this->urlWa($a, $konfirmasi ? 'konfirmasi' : 'pengingat', $namaCabang) : null,
            'waJenis' => $konfirmasi ? 'konfirmasi' : 'pengingat',
        ];
    }

    // Data form agenda baru: layanan yang dijual di cabang (harga cabang) + grup pilihan produk, terapis aktif, alasan batal
    private function formData(int $cabang, Request $request): array
    {
        $grup = collect(DB::select('SELECT g.id, g.service_id, g.name, p.id AS pid, p.name AS pname FROM service_option_groups g
            JOIN service_option_products op ON op.group_id = g.id JOIN products p ON p.id = op.product_id ORDER BY g.name, p.name'))->groupBy('service_id');

        $variants = array_map(fn ($v) => [
            'id' => $v->id, 'service' => $v->service, 'variant' => $v->variant, 'durasi' => (int) $v->duration_min, 'harga' => (int) $v->price,
            'grup' => ($grup[$v->service_id] ?? collect())->groupBy('id')->map(fn ($g) => ['id' => $g[0]->id, 'name' => $g[0]->name, 'produk' => $g->map(fn ($p) => ['id' => $p->pid, 'name' => $p->pname])->values()])->values(),
        ], DB::select('SELECT v.id, v.service_id, s.name AS service, v.name AS variant, v.duration_min, COALESCE(p.price, v.base_price) AS price
            FROM service_variants v JOIN services s ON s.id = v.service_id JOIN service_categories k ON k.id = s.category_id
            LEFT JOIN variant_branch_prices p ON p.variant_id = v.id AND p.branch_id = ?
            WHERE v.is_active = 1 AND s.is_active = 1 AND COALESCE(p.is_available, 1) = 1 ORDER BY k.sort_order, s.name, v.duration_min', [$cabang]));

        return [
            'variants' => $variants,
            'terapis' => DB::select('SELECT id, name FROM therapists WHERE branch_id = ? AND is_active = 1 ORDER BY name', [$cabang]),
            'alasan' => DB::select('SELECT id, name FROM cancellation_reasons WHERE is_active = 1 ORDER BY name'),
            'customer' => ($id = (int) $request->query('customer')) ? DB::selectOne('SELECT id, name, phone, member_id IS NOT NULL AS member, zenwel_visits FROM customers WHERE id = ?', [$id]) : null,
        ];
    }

    private function belumBayar(string $status): bool
    {
        return in_array($status, ['arrived', 'in_progress'], true);
    }

    private function tanggal(string $s): string
    {
        try {
            $d = Carbon::createFromFormat('Y-m-d', $s, Jadwal::TZ);

            return $d && $d->format('Y-m-d') === $s ? $s : Jadwal::hariIni();
        } catch (\Throwable) {
            return Jadwal::hariIni();
        }
    }

    private function jam(string $utc): string
    {
        return Jadwal::wib($utc)->format('H.i');
    }

    private function menit(string $hms): int
    {
        return (int) substr($hms, 0, 2) * 60 + (int) substr($hms, 3, 2);
    }

    private function menitUtc(string $utc): int
    {
        $w = Jadwal::wib($utc);

        return $w->hour * 60 + $w->minute;
    }
}
