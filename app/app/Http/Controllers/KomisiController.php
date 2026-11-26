<?php

namespace App\Http\Controllers;

use App\Support\Audit;
use App\Support\Cabang;
use App\Support\Jadwal;
use App\Support\Komisi;
use App\Support\Page;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

// Menu Komisi (Admin kelola, Owner lihat): laporan per terapis per periode + rincian per transaksi + ekspor, dan aturan komisi.
// Angka laporan diambil dari snapshot sale_items.commission_amount, jadi mengubah aturan tidak mengubah transaksi lama.
// Faktur void tidak dihitung. Koreksi per baris faktur ada di FakturController::koreksiKomisi.
class KomisiController extends Controller
{
    private const PER = 10;

    public function index(Request $request)
    {
        [$branches, $cabang] = Cabang::pilih($request);
        [$dari, $sampai] = $this->periode($request);
        $bind = $this->bind($cabang, $dari, $sampai);

        // satu baris per terapis aktif di cabang ini + terapis lain (mis. sudah nonaktif) yang punya komisi di periode ini
        $semua = DB::select("SELECT t.id, t.name, t.is_active, b.name AS branch,
                CAST(COALESCE(x.treatment, 0) AS SIGNED) AS treatment, CAST(COALESCE(x.omzet, 0) AS SIGNED) AS omzet, CAST(COALESCE(x.komisi, 0) AS SIGNED) AS komisi
            FROM therapists t JOIN branches b ON b.id = t.branch_id
            LEFT JOIN (SELECT i.therapist_id, SUM(CASE WHEN i.item_type = 'service' THEN i.qty ELSE 0 END) AS treatment,
                    SUM(CASE WHEN i.commission_amount > 0 THEN i.net_amount ELSE 0 END) AS omzet, SUM(i.commission_amount) AS komisi {$this->dasar()} GROUP BY i.therapist_id) x ON x.therapist_id = t.id
            WHERE (t.branch_id = ? AND t.is_active = 1) OR x.therapist_id IS NOT NULL
            ORDER BY komisi DESC, t.name", [...$bind, $cabang]);

        $terpilih = collect($semua)->firstWhere('id', (int) $request->query('terapis')) ?? ($semua[0] ?? null);
        $halaman = max(1, (int) $request->query('page', 1));

        return Inertia::render('Komisi/Index', [
            'branches' => $branches, 'cabang' => $cabang, 'dari' => $dari, 'sampai' => $sampai,
            'kpi' => [
                'komisi' => (int) array_sum(array_column($semua, 'komisi')),
                'omzet' => (int) array_sum(array_column($semua, 'omzet')),
                'treatment' => (int) array_sum(array_column($semua, 'treatment')),
                'aktif' => count(array_filter($semua, fn ($t) => $t->is_active)),
            ],
            'terapis' => ['rows' => array_slice($semua, ($halaman - 1) * self::PER, self::PER), 'total' => count($semua), 'page' => $halaman, 'per' => self::PER],
            'maks' => max([1, ...array_column($semua, 'komisi')]),   // panjang batang terpanjang = 100%
            'terpilih' => $terpilih,
            'rincian' => $terpilih ? Page::of(
                'i.id, i.item_name, i.item_type, i.qty, i.net_amount, i.commission_amount, i.commission_label, i.commission_corrected, s.id AS sale_id, s.invoice_no, s.sold_at, c.name AS customer',
                $this->dasar().' AND i.therapist_id = ?', [...$bind, $terpilih->id], 's.sold_at DESC, i.id DESC', (int) $request->query('dpage', 1), 6,
            ) : ['rows' => [], 'total' => 0, 'page' => 1, 'per' => 6],
        ]);
    }

    // CSV rincian per baris transaksi (pemisah titik koma + BOM supaya langsung terbaca di Excel Indonesia)
    public function ekspor(Request $request)
    {
        [, $cabang] = Cabang::pilih($request);
        [$dari, $sampai] = $this->periode($request);
        $baris = DB::select("SELECT s.sold_at, s.invoice_no, t.name AS terapis, i.item_name, i.item_type, i.qty, i.net_amount, i.commission_label, i.commission_amount, i.commission_corrected
            {$this->dasar()} AND i.commission_amount > 0 ORDER BY t.name, s.sold_at, i.id", $this->bind($cabang, $dari, $sampai));
        $kode = DB::table('branches')->where('id', $cabang)->value('code');

        return response()->streamDownload(function () use ($baris) {
            $f = fopen('php://output', 'w');
            fwrite($f, "\xEF\xBB\xBF");
            fputcsv($f, ['Tanggal (WIB)', 'Invoice', 'Terapis', 'Item', 'Jenis', 'Qty', 'Dasar', 'Aturan', 'Komisi', 'Dikoreksi'], ';');
            foreach ($baris as $r) {
                fputcsv($f, [Jadwal::wib($r->sold_at)->format('Y-m-d H:i'), $r->invoice_no, $r->terapis, $r->item_name, $r->item_type, $r->qty, $r->net_amount, $r->commission_label ?? '', $r->commission_amount, $r->commission_corrected ? 'ya' : ''], ';');
            }
            fclose($f);
        }, "komisi-$kode-$dari-$sampai.csv", ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    public function aturan(Request $request)
    {
        $cari = trim((string) $request->query('q'));
        $q = "%$cari%";
        $dasar = "FROM (SELECT r.id, r.scope, r.therapist_id, r.item_id, r.type, r.value, t.name AS therapist,
                CASE r.scope WHEN 'service' THEN (SELECT v.name FROM service_variants v WHERE v.id = r.item_id) WHEN 'product' THEN (SELECT p.name FROM products p WHERE p.id = r.item_id) END AS item_name
            FROM commission_rules r LEFT JOIN therapists t ON t.id = r.therapist_id WHERE r.is_active = 1) r WHERE (? = '' OR r.therapist LIKE ? OR r.item_name LIKE ?)";

        $rules = Page::of('r.*', $dasar, [$cari, $q, $q], 'r.id', (int) $request->query('page', 1));
        foreach ($rules['rows'] as $r) {
            $r->skor = Komisi::skor($r);   // 3 terapis+item, 2 terapis, 1 item, 0 umum (badge Prioritas)
        }

        return Inertia::render('Komisi/Aturan', [
            'rules' => $rules, 'q' => (string) $request->query('q'),
            'total' => (int) DB::table('commission_rules')->where('is_active', 1)->count(),
            'terapis' => DB::select('SELECT t.id, t.name, b.name AS branch FROM therapists t JOIN branches b ON b.id = t.branch_id WHERE t.is_active = 1 ORDER BY b.name, t.name'),
            'varian' => DB::select('SELECT v.id, v.name, s.name AS service FROM service_variants v JOIN services s ON s.id = v.service_id ORDER BY s.name, v.duration_min'),
            'produk' => DB::select('SELECT id, name FROM products WHERE is_sellable = 1 ORDER BY name'),
        ]);
    }

    public function store(Request $request)
    {
        $d = $this->validated($request);
        DB::insert('INSERT INTO commission_rules (scope, therapist_id, item_id, type, value, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 1, NOW(), NOW())', [$d['scope'], $d['therapist_id'], $d['item_id'], $d['type'], $d['value']]);
        Audit::catat($request->user()->id, 'komisi.aturan_tambah', 'commission_rules', (int) DB::getPdo()->lastInsertId(), null, $d);

        return back();
    }

    public function update(Request $request, int $id)
    {
        $lama = DB::table('commission_rules')->where('id', $id)->where('is_active', 1)->first();
        abort_unless($lama, 404);
        $d = $this->validated($request, $id);
        DB::update('UPDATE commission_rules SET scope = ?, therapist_id = ?, item_id = ?, type = ?, value = ?, updated_at = NOW() WHERE id = ?', [$d['scope'], $d['therapist_id'], $d['item_id'], $d['type'], $d['value'], $id]);
        Audit::catat($request->user()->id, 'komisi.aturan_ubah', 'commission_rules', $id, (array) $lama, $d);

        return back();
    }

    // Aman dihapus: transaksi lama memakai snapshot, bukan aturan ini.
    public function destroy(Request $request, int $id)
    {
        $lama = DB::table('commission_rules')->where('id', $id)->first();
        abort_unless($lama, 404);
        DB::delete('DELETE FROM commission_rules WHERE id = ?', [$id]);
        Audit::catat($request->user()->id, 'komisi.aturan_hapus', 'commission_rules', $id, (array) $lama, null);

        return back();
    }

    private function validated(Request $request, ?int $id = null): array
    {
        $in = $request->validate([
            'scope' => 'required|in:service,product,membership',
            'therapist_id' => 'nullable|integer|exists:therapists,id',
            'item_id' => 'nullable|integer',
            'type' => 'required|in:percent,fixed',
            'value' => 'required|integer|min:0|max:'.($request->input('type') === 'percent' ? 100 : 100000000),
        ]);
        // item_id = varian layanan atau produk; membership tidak punya item
        $item = $in['scope'] === 'membership' ? null : ($in['item_id'] ?? null);
        if ($item && ! DB::table($in['scope'] === 'service' ? 'service_variants' : 'products')->where('id', $item)->exists()) {
            throw ValidationException::withMessages(['item_id' => 'Item tidak ditemukan.']);
        }
        $terapis = $in['therapist_id'] ?? null;
        // dua aturan dengan cakupan, terapis, dan item sama akan rebutan, jadi ditolak
        if (DB::selectOne('SELECT 1 AS x FROM commission_rules WHERE scope = ? AND therapist_id <=> ? AND item_id <=> ? AND id <> ?', [$in['scope'], $terapis, $item, (int) $id])) {
            throw ValidationException::withMessages(['item_id' => 'Aturan untuk kombinasi cakupan, terapis, dan item ini sudah ada. Ubah aturan yang lama.']);
        }

        return ['scope' => $in['scope'], 'therapist_id' => $terapis, 'item_id' => $item, 'type' => $in['type'], 'value' => (int) $in['value']];
    }

    // 1 Nov 2026 s.d. hari ini (WIB) bila tidak dipilih; tanggal terbalik ditukar
    private function periode(Request $request): array
    {
        $ok = fn ($v) => is_string($v) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $v) && Carbon::hasFormat($v, 'Y-m-d');
        $hari = Jadwal::hariIni();
        $dari = $ok($request->query('dari')) ? $request->query('dari') : substr($hari, 0, 8).'01';
        $sampai = $ok($request->query('sampai')) ? $request->query('sampai') : $hari;

        return $dari <= $sampai ? [$dari, $sampai] : [$sampai, $dari];
    }

    // [cabang, awal UTC, akhir UTC (eksklusif)]
    private function bind(int $cabang, string $dari, string $sampai): array
    {
        return [$cabang, Jadwal::rentang($dari)[0], Jadwal::rentang($sampai)[1]];
    }

    // Baris transaksi berkomisi: faktur selesai (bukan void) di satu cabang dan periode, ada terapisnya, bukan penjualan voucher
    private function dasar(): string
    {
        return "FROM sale_items i JOIN sales s ON s.id = i.sale_id JOIN therapists t ON t.id = i.therapist_id LEFT JOIN customers c ON c.id = s.customer_id
            WHERE s.status = 'completed' AND s.branch_id = ? AND s.sold_at >= ? AND s.sold_at < ? AND i.item_type <> 'voucher'";
    }
}
