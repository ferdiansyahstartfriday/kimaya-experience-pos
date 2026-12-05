<?php

namespace Tests\Feature;

use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

// Analitik, tab Settlement: rekap per metode, simpan (CS), kunci pembayaran, selisih wajib catatan, detail dan ekspor.
// Cabang A tanpa pajak/service. Layanan Rp200.000. Hari ini 26 Nov 2026 10.00 WIB.
class SettlementTest extends TestCase
{
    use RefreshDatabase;

    protected int $a;
    protected int $b;
    protected int $aya;
    protected int $v60;
    protected int $cust;
    protected int $cash;
    protected int $qris;
    protected int $edc;
    protected User $cs;
    protected User $admin;
    protected User $owner;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-11-26 03:00:00');
        $this->a = DB::table('branches')->insertGetId(['code' => 'AAA', 'name' => 'Kimaya A', 'created_at' => now(), 'updated_at' => now()]);
        $this->b = DB::table('branches')->insertGetId(['code' => 'BBB', 'name' => 'Kimaya B', 'created_at' => now(), 'updated_at' => now()]);
        $this->aya = DB::table('therapists')->insertGetId(['branch_id' => $this->a, 'name' => 'Aya', 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
        foreach (range(1, 7) as $w) {
            DB::table('therapist_schedules')->insert(['therapist_id' => $this->aya, 'weekday' => $w, 'start_time' => '00:00', 'end_time' => '23:59']);
        }
        $cat = DB::table('service_categories')->insertGetId(['name' => 'Massage', 'created_at' => now(), 'updated_at' => now()]);
        $svc = DB::table('services')->insertGetId(['branch_id' => $this->a, 'category_id' => $cat, 'name' => 'Balinese Massage', 'created_at' => now(), 'updated_at' => now()]);
        $this->v60 = DB::table('service_variants')->insertGetId(['service_id' => $svc, 'name' => 'Balinese 60', 'duration_min' => 60, 'base_price' => 200000, 'created_at' => now(), 'updated_at' => now()]);
        $this->cust = DB::table('customers')->insertGetId(['name' => 'Sari Test', 'phone' => '6281234567890', 'birth_date' => '1990-01-01', 'created_at' => now(), 'updated_at' => now()]);
        $this->cash = (int) DB::table('payment_methods')->where('type', 'cash')->value('id');
        $this->qris = (int) DB::table('payment_methods')->where('type', 'qris')->value('id');
        $this->edc = DB::table('payment_methods')->insertGetId(['name' => 'EDC BCA', 'type' => 'edc', 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
        $this->cs = User::factory()->create(['role' => 'cs', 'branch_id' => $this->a]);
        $this->admin = User::factory()->create(['role' => 'admin']);
        $this->owner = User::factory()->create(['role' => 'owner']);
        $this->actingAs($this->cs);
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    // Jual satu layanan Rp200.000 dengan metode $metode; kembalikan id faktur
    // tiap penjualan layanan masuk Agenda; jam mulai digeser 2 jam supaya terapis yang sama tidak bentrok antar penjualan
    private int $urutJual = 0;

    protected function jual(?int $metode = null): int
    {
        $this->post('/kasir/bayar', ['jadwal' => now()->timezone('Asia/Jakarta')->addHours(2 * ++$this->urutJual)->format('Y-m-d\TH:i'), 'customer_id' => $this->cust, 'items' => [['type' => 'service', 'variant_id' => $this->v60, 'therapist_id' => $this->aya, 'qty' => 1]],
            'payments' => [['method_id' => $metode ?? $this->cash, 'amount' => 200000, 'tendered' => 200000]]])->assertRedirect()->assertSessionDoesntHaveErrors();

        return (int) DB::table('sales')->max('id');
    }

    protected function simpan(array $aktual, string $tgl = '2026-11-26', array $catatan = [])
    {
        $lines = [];
        foreach ($aktual as $id => $v) {
            $lines[$id] = ['actual' => $v, 'note' => $catatan[$id] ?? null];
        }

        return $this->post('/analitik/settlement', ['tgl' => $tgl, 'lines' => $lines]);
    }

    public function test_akses_per_role(): void
    {
        $this->get('/analitik/settlement')->assertOk();
        $this->actingAs($this->owner)->get('/analitik/settlement')->assertOk();
        $this->actingAs($this->admin)->get('/analitik/settlement')->assertOk();
        $this->simpan([])->assertForbidden();                                  // Admin hanya memantau; menyimpan settlement hanya CS cabang
        $this->actingAs($this->owner);
        $this->simpan([])->assertForbidden();                                  // Owner juga
    }

    public function test_rekap_per_metode_tanpa_void_dan_metode_kosong_tetap_tampil(): void
    {
        $this->jual();
        $this->jual();
        $this->jual($this->qris);
        $void = $this->jual();
        DB::table('sales')->where('id', $void)->update(['status' => 'void']);

        $this->get('/analitik/settlement')->assertInertia(fn (Assert $p) => $p
            ->where('tgl', '2026-11-26')->where('belum.0.faktur', 3)->where('belum.0.total', 600000)
            ->where('rekap.uang', fn ($u) => collect($u)->map(fn ($m) => [$m['name'], $m['n'], $m['total']])->all() === [['Tunai', 2, 400000], ['QRIS', 1, 200000], ['EDC BCA', 0, 0]])
            ->where('rekap.info', fn ($i) => collect($i)->pluck('name')->all() === ['Voucher', 'Poin'])
            ->where('rekap.ringkasan.faktur', 3)->where('rekap.ringkasan.subtotal', 600000)->where('rekap.ringkasan.total', 600000));
    }

    public function test_tanggal_memakai_zona_wib(): void
    {
        $s = $this->jual();
        DB::table('sales')->where('id', $s)->update(['sold_at' => '2026-11-25 18:00:00']);   // 26 Nov 01.00 WIB
        $s2 = $this->jual();
        DB::table('sales')->where('id', $s2)->update(['sold_at' => '2026-11-25 16:59:00']);  // 25 Nov 23.59 WIB
        $this->get('/analitik/settlement')->assertInertia(fn (Assert $p) => $p->where('belum', fn ($b) => collect($b)->map(fn ($r) => [$r["tgl"], $r["faktur"]])->all() === [['2026-11-26', 1], ['2026-11-25', 1]]));
        $this->get('/analitik/settlement?tgl=2026-11-25')->assertInertia(fn (Assert $p) => $p->where('tgl', '2026-11-25')->where('rekap.ringkasan.faktur', 1));
        $this->get('/analitik/settlement?tgl=2020-01-01')->assertInertia(fn (Assert $p) => $p->where('tgl', '2026-11-26'));   // tanggal yang tidak ada di daftar diabaikan
    }

    public function test_simpan_mengunci_pembayaran_dan_mencatat_audit(): void
    {
        $this->jual();
        $this->jual($this->qris);
        $this->simpan([$this->cash => 200000, $this->qris => 200000, $this->edc => 0])->assertRedirect('/analitik/settlement')->assertSessionDoesntHaveErrors();

        $st = DB::table('settlements')->first();
        $this->assertSame([$this->a, '2026-11-26', $this->cs->id], [(int) $st->branch_id, $st->business_date, (int) $st->settled_by]);
        $this->assertSame(2, DB::table('sale_payments')->where('settlement_id', $st->id)->count());
        $l = DB::table('settlement_lines')->where('settlement_id', $st->id)->get()->keyBy('payment_method_id');
        $this->assertSame([1, 200000, 200000], [(int) $l[$this->cash]->tx_count, (int) $l[$this->cash]->system_total, (int) $l[$this->cash]->actual_total]);
        $this->assertSame(5, $l->count());                                     // 3 metode uang + voucher + poin
        $this->assertNull($l[(int) DB::table('payment_methods')->where('type', 'voucher')->value('id')]->actual_total);   // info saja
        $this->assertSame(1, DB::table('audit_logs')->where('action', 'settlement.simpan')->count());

        // tanggal itu hilang dari daftar belum, dan tidak bisa di-settle dua kali
        $this->get('/analitik/settlement')->assertInertia(fn (Assert $p) => $p->where('belum', [])->where('tgl', null)->where('rekap', null)->where('sudah.0.business_date', '2026-11-26'));
        $this->simpan([$this->cash => 200000, $this->qris => 200000, $this->edc => 0])->assertSessionHasErrors('tgl');
        $this->assertSame(1, DB::table('settlements')->count());
    }

    public function test_selisih_wajib_catatan_dan_total_sistem_dari_server(): void
    {
        $this->jual();
        // total aktual berbeda tanpa catatan ditolak
        $this->simpan([$this->cash => 190000, $this->qris => 0, $this->edc => 0])->assertSessionHasErrors("lines.{$this->cash}.note");
        $this->assertSame(0, DB::table('settlements')->count());
        // dengan catatan: tersimpan, total sistem tetap dari DB
        $this->simpan([$this->cash => 190000, $this->qris => 0, $this->edc => 0], '2026-11-26', [$this->cash => 'Uang laci kurang'])->assertSessionDoesntHaveErrors();
        $l = DB::table('settlement_lines')->where('payment_method_id', $this->cash)->first();
        $this->assertSame([200000, 190000, 'Uang laci kurang'], [(int) $l->system_total, (int) $l->actual_total, $l->note]);
        $this->assertSame(-10000, (int) json_decode(DB::table('audit_logs')->where('action', 'settlement.simpan')->value('new_values'))->selisih);
    }

    public function test_validasi_simpan(): void
    {
        $this->jual();
        $this->simpan([$this->cash => 200000, $this->qris => 0])->assertSessionHasErrors('lines');        // EDC BCA belum diisi
        $this->simpan([$this->cash => -1, $this->qris => 0, $this->edc => 0])->assertSessionHasErrors("lines.{$this->cash}.actual");
        $this->simpan([$this->cash => 200000, $this->qris => 0, $this->edc => 0], '2026-11-27')->assertSessionHasErrors('tgl');   // besok
        $this->simpan([$this->cash => 0, $this->qris => 0, $this->edc => 0], '2026-11-20')->assertSessionHasErrors('tgl');        // tanpa transaksi
        $this->simpan([$this->cash => 0], 'ngawur')->assertSessionHasErrors('tgl');
        $this->assertSame(0, DB::table('settlements')->count());
    }

    public function test_cs_hanya_cabangnya_dan_cabang_lain_tidak_terkunci(): void
    {
        $this->jual();
        $lain = User::factory()->create(['role' => 'cs', 'branch_id' => $this->b]);
        $this->actingAs($lain)->get('/analitik/settlement')->assertInertia(fn (Assert $p) => $p->where('belum', []));   // transaksi cabang A tidak terlihat
        $this->actingAs($this->cs);
        $this->simpan([$this->cash => 200000, $this->qris => 0, $this->edc => 0])->assertSessionDoesntHaveErrors();
        $id = (int) DB::table('settlements')->value('id');
        $this->actingAs($lain)->get("/analitik/settlement/$id")->assertNotFound();
        $this->get("/analitik/settlement/$id/ekspor")->assertNotFound();
        $this->actingAs($this->admin)->get("/analitik/settlement?cabang={$this->a}")->assertInertia(fn (Assert $p) => $p->where('sudah.0.id', $id));
    }

    public function test_detail_ekspor_dan_pembayaran_susulan(): void
    {
        $this->jual();
        $this->simpan([$this->cash => 150000, $this->qris => 0, $this->edc => 0], '2026-11-26', [$this->cash => 'Kurang 50 ribu'])->assertSessionDoesntHaveErrors();
        $id = (int) DB::table('settlements')->value('id');

        $this->jual($this->qris);   // masuk setelah settlement: tidak terkunci
        $this->get("/analitik/settlement/$id")->assertInertia(fn (Assert $p) => $p->where('s.branch', 'Kimaya A')->where('s.by_name', $this->cs->name)
            ->where('ringkasan.faktur', 2)->where('susulan.n', 1)->where('susulan.total', 200000)->has('lines', 5));

        $csv = str_replace('"', '', $this->actingAs($this->owner)->get("/analitik/settlement/$id/ekspor")->assertOk()->assertDownload('settlement-AAA-2026-11-26.csv')->streamedContent());
        $this->assertStringContainsString("Tunai;1;200000;150000;-50000;Kurang 50 ribu", $csv);
        $this->assertStringContainsString("Voucher;0;0;;;", $csv);
    }

    // Unduh CSV semua riwayat settlement cabang (seperti Kimaya Reserve): satu baris per metode, CS hanya cabangnya
    public function test_unduh_semua_riwayat_settlement_cabang(): void
    {
        $this->jual();
        $this->simpan([$this->cash => 150000, $this->qris => 0, $this->edc => 0], '2026-11-26', [$this->cash => 'Kurang 50 ribu'])->assertSessionDoesntHaveErrors();

        $csv = str_replace('"', '', $this->get("/analitik/settlement/ekspor?cabang={$this->b}")->assertOk()->streamedContent());   // ?cabang= cabang lain diabaikan untuk CS
        $this->assertStringContainsString('Disimpan;CS;Cabang;Tanggal transaksi;Metode;Jumlah transaksi;Total sistem;Total aktual;Selisih;Catatan', $csv);
        $this->assertStringContainsString(";{$this->cs->name};Kimaya A;2026-11-26;Tunai;1;200000;150000;-50000;Kurang 50 ribu", $csv);
        $this->assertStringContainsString(';Voucher Redemption;0;0;;;', $csv);
        $this->assertSame(1 + 5, substr_count(trim($csv), "\n") + 1);   // judul + 5 metode

        $lain = User::factory()->create(['role' => 'cs', 'branch_id' => $this->b]);
        $this->assertSame(1, substr_count(trim($this->actingAs($lain)->get("/analitik/settlement/ekspor?cabang={$this->a}")->streamedContent()), "\n") + 1);   // cabang B: judul saja
        $this->actingAs($this->admin)->get("/analitik/settlement/ekspor?cabang={$this->a}")->assertOk()->assertDownload('settlement-AAA-2026-11-26.csv');
    }
}
