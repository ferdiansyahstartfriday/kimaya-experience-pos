<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\Komisi;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

// Modul Komisi: aturan (prioritas, CRUD), snapshot saat transaksi, laporan per terapis, ekspor, koreksi per faktur.
// Cabang A: tanpa pajak/service supaya nilai gampang dihitung. Layanan 60 menit Rp200.000, produk Rp50.000.
class KomisiTest extends TestCase
{
    use RefreshDatabase;

    protected int $a;
    protected int $b;
    protected int $aya;
    protected int $bimo;
    protected int $cici;
    protected int $svc;
    protected int $v60;
    protected int $v90;
    protected int $produk;
    protected int $cust;
    protected User $cs;
    protected User $admin;
    protected User $owner;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-11-26 03:00:00');   // 10.00 WIB
        $this->a = DB::table('branches')->insertGetId(['code' => 'AAA', 'name' => 'Kimaya A', 'created_at' => now(), 'updated_at' => now()]);
        $this->b = DB::table('branches')->insertGetId(['code' => 'BBB', 'name' => 'Kimaya B', 'created_at' => now(), 'updated_at' => now()]);
        foreach ([['aya', $this->a], ['bimo', $this->a], ['cici', $this->b]] as [$n, $br]) {
            $this->$n = DB::table('therapists')->insertGetId(['branch_id' => $br, 'name' => ucfirst($n), 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
            foreach (range(1, 7) as $w) {
                DB::table('therapist_schedules')->insert(['therapist_id' => $this->$n, 'weekday' => $w, 'start_time' => '00:00', 'end_time' => '23:59']);
            }
        }
        $cat = DB::table('service_categories')->insertGetId(['name' => 'Massage', 'created_at' => now(), 'updated_at' => now()]);
        $this->svc = DB::table('services')->insertGetId(['branch_id' => $this->a, 'category_id' => $cat, 'name' => 'Balinese Massage', 'created_at' => now(), 'updated_at' => now()]);
        $this->v60 = DB::table('service_variants')->insertGetId(['service_id' => $this->svc, 'name' => 'Balinese 60', 'duration_min' => 60, 'base_price' => 200000, 'created_at' => now(), 'updated_at' => now()]);
        $this->v90 = DB::table('service_variants')->insertGetId(['service_id' => $this->svc, 'name' => 'Balinese 90', 'duration_min' => 90, 'base_price' => 300000, 'created_at' => now(), 'updated_at' => now()]);
        $this->produk = DB::table('products')->insertGetId(['sku' => 'P-1', 'name' => 'Body Lotion', 'unit' => 'pcs', 'price' => 50000, 'is_sellable' => true, 'created_at' => now(), 'updated_at' => now()]);
        DB::table('product_stocks')->insert(['product_id' => $this->produk, 'branch_id' => $this->a, 'qty' => 50]);
        $this->cust = DB::table('customers')->insertGetId(['name' => 'Sari Test', 'phone' => '6281234567890', 'birth_date' => '1990-01-01', 'created_at' => now(), 'updated_at' => now()]);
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

    // Jual satu baris tunai pas; kembalikan id faktur
    // tiap penjualan layanan masuk Agenda; jam mulai digeser 2 jam supaya terapis yang sama tidak bentrok antar penjualan
    private int $urutJual = 0;

    protected function jual(array $baris, int $harga): int
    {
        $this->post('/kasir/bayar', ['jadwal' => now()->timezone('Asia/Jakarta')->addHours(2 * ++$this->urutJual)->format('Y-m-d\TH:i'), 'customer_id' => $this->cust, 'items' => [$baris], 'payments' => [['method_id' => (int) DB::table('payment_methods')->where('type', 'cash')->value('id'), 'amount' => $harga, 'tendered' => $harga]]])
            ->assertRedirect()->assertSessionDoesntHaveErrors();

        return (int) DB::table('sales')->max('id');
    }

    protected function layanan(int $terapis, ?int $varian = null, int $qty = 1): array
    {
        return ['type' => 'service', 'variant_id' => $varian ?? $this->v60, 'therapist_id' => $terapis, 'qty' => $qty];
    }

    protected function aturan(array $o): int
    {
        return DB::table('commission_rules')->insertGetId(array_merge(['scope' => 'service', 'type' => 'percent', 'value' => 5, 'is_active' => true, 'created_at' => now(), 'updated_at' => now()], $o));
    }

    // ---------- akses

    public function test_akses_per_role(): void
    {
        $this->get('/komisi')->assertForbidden();
        $this->get('/komisi/aturan')->assertForbidden();
        $this->get('/komisi/ekspor')->assertForbidden();

        $this->actingAs($this->owner);                                      // Owner hanya memantau lewat Analitik (Laporan komisi), bukan menu Komisi
        $this->get('/komisi')->assertForbidden();
        $this->get('/komisi/aturan')->assertForbidden();
        $this->get('/komisi/ekspor')->assertForbidden();
        $this->post('/komisi/aturan', [])->assertForbidden();
        $this->delete('/komisi/aturan/1')->assertForbidden();

        $this->actingAs($this->admin);
        $this->get('/komisi')->assertOk();
        $this->post('/komisi/aturan', [])->assertSessionHasErrors('scope');
    }

    // ---------- aturan dan prioritas

    public function test_prioritas_paling_spesifik_menang(): void
    {
        DB::table('commission_rules')->delete();
        $this->aturan(['value' => 5]);
        $this->assertSame([10000, '5%'], Komisi::hitung('service', $this->v60, $this->aya, 1, 200000));

        $this->aturan(['item_id' => $this->v60, 'value' => 8]);            // item
        $this->assertSame([16000, '8%'], Komisi::hitung('service', $this->v60, $this->aya, 1, 200000));
        $this->assertSame([15000, '5%'], Komisi::hitung('service', $this->v90, $this->aya, 1, 300000));   // varian lain tetap umum

        $this->aturan(['therapist_id' => $this->aya, 'value' => 6]);       // terapis mengalahkan item
        $this->assertSame([12000, '6%'], Komisi::hitung('service', $this->v60, $this->aya, 1, 200000));
        $this->assertSame([16000, '8%'], Komisi::hitung('service', $this->v60, $this->bimo, 1, 200000));   // terapis lain tidak terpengaruh

        $this->aturan(['therapist_id' => $this->aya, 'item_id' => $this->v60, 'value' => 10]);   // terapis + item paling kuat
        $this->assertSame([20000, '10%'], Komisi::hitung('service', $this->v60, $this->aya, 1, 200000));
    }

    public function test_nominal_dikali_qty_dan_tanpa_aturan_nol(): void
    {
        DB::table('commission_rules')->delete();
        $this->assertSame([0, null], Komisi::hitung('service', $this->v60, $this->aya, 1, 200000));
        $this->aturan(['scope' => 'product', 'type' => 'fixed', 'value' => 5000]);
        $this->assertSame([10000, 'Rp 5.000/unit'], Komisi::hitung('product', $this->produk, $this->aya, 2, 100000));
        $this->aturan(['therapist_id' => $this->aya, 'value' => 0]);       // nilai 0 sengaja: terapis ini tanpa komisi
        $this->assertSame([0, '0%'], Komisi::hitung('service', $this->v60, $this->aya, 1, 200000));
    }

    public function test_snapshot_tidak_berubah_saat_aturan_diubah(): void
    {
        $sale = $this->jual($this->layanan($this->aya), 200000);
        $i = DB::table('sale_items')->where('sale_id', $sale)->first();
        $this->assertSame([10000, '5%'], [(int) $i->commission_amount, $i->commission_label]);

        DB::table('commission_rules')->where('scope', 'service')->update(['value' => 20]);
        $this->assertSame(10000, (int) DB::table('sale_items')->where('sale_id', $sale)->value('commission_amount'));
        $this->assertSame(40000, Komisi::hitung('service', $this->v60, $this->aya, 1, 200000)[0]);
    }

    public function test_crud_aturan_dan_audit(): void
    {
        $this->actingAs($this->admin);
        $this->post('/komisi/aturan', ['scope' => 'service', 'therapist_id' => $this->aya, 'item_id' => $this->v60, 'type' => 'percent', 'value' => 10])->assertSessionDoesntHaveErrors();
        $id = (int) DB::table('commission_rules')->max('id');
        $this->assertSame(1, DB::table('audit_logs')->where('action', 'komisi.aturan_tambah')->count());

        // kombinasi yang sama ditolak, kombinasi lain boleh
        $this->post('/komisi/aturan', ['scope' => 'service', 'therapist_id' => $this->aya, 'item_id' => $this->v60, 'type' => 'fixed', 'value' => 1000])->assertSessionHasErrors('item_id');
        $this->post('/komisi/aturan', ['scope' => 'service', 'therapist_id' => $this->bimo, 'item_id' => $this->v60, 'type' => 'fixed', 'value' => 1000])->assertSessionDoesntHaveErrors();

        $this->put("/komisi/aturan/$id", ['scope' => 'service', 'therapist_id' => $this->aya, 'item_id' => $this->v60, 'type' => 'percent', 'value' => 12])->assertSessionDoesntHaveErrors();
        $this->assertSame(12, (int) DB::table('commission_rules')->where('id', $id)->value('value'));
        $this->assertSame(1, DB::table('audit_logs')->where('action', 'komisi.aturan_ubah')->count());

        $this->delete("/komisi/aturan/$id")->assertRedirect();
        $this->assertNull(DB::table('commission_rules')->find($id));
        $this->assertSame(1, DB::table('audit_logs')->where('action', 'komisi.aturan_hapus')->count());
        $this->delete('/komisi/aturan/99999')->assertNotFound();
    }

    public function test_validasi_aturan(): void
    {
        $this->actingAs($this->admin);
        $this->post('/komisi/aturan', ['scope' => 'service', 'type' => 'percent', 'value' => 101])->assertSessionHasErrors('value');
        $this->post('/komisi/aturan', ['scope' => 'service', 'type' => 'fixed', 'value' => -1])->assertSessionHasErrors('value');
        $this->post('/komisi/aturan', ['scope' => 'service', 'type' => 'fixed', 'value' => 5000, 'item_id' => 99999])->assertSessionHasErrors('item_id');
        $this->post('/komisi/aturan', ['scope' => 'service', 'therapist_id' => 99999, 'type' => 'fixed', 'value' => 5000])->assertSessionHasErrors('therapist_id');
        $this->post('/komisi/aturan', ['scope' => 'xx', 'type' => 'fixed', 'value' => 5000])->assertSessionHasErrors('scope');

        // membership tidak punya item: item_id dibuang, jadi bentrok dengan aturan umum membership bawaan
        $this->post('/komisi/aturan', ['scope' => 'membership', 'item_id' => $this->v60, 'type' => 'fixed', 'value' => 1000])->assertSessionHasErrors('item_id');
    }

    public function test_daftar_aturan_prioritas_dan_cari(): void
    {
        $this->aturan(['therapist_id' => $this->aya, 'item_id' => $this->v60, 'value' => 10]);
        $this->actingAs($this->admin);
        $this->get('/komisi/aturan')->assertInertia(fn (Assert $p) => $p->where('rules.total', 3)->where('rules.rows.2.skor', 3)->where('rules.rows.2.therapist', 'Aya')->where('rules.rows.2.item_name', 'Balinese 60 - Kimaya A')->where('rules.rows.0.skor', 0));
        $this->get('/komisi/aturan?q=aya')->assertInertia(fn (Assert $p) => $p->where('rules.total', 1));
        $this->get('/komisi/aturan?q=balinese 60')->assertInertia(fn (Assert $p) => $p->where('rules.total', 1));
    }

    // ---------- laporan

    public function test_laporan_per_terapis_tanpa_faktur_void_dan_di_luar_periode(): void
    {
        $this->jual($this->layanan($this->aya), 200000);                 // Aya 10.000
        $this->jual($this->layanan($this->aya, $this->v90), 300000);     // Aya 15.000
        $this->jual($this->layanan($this->bimo), 200000);                // Bimo 10.000
        $void = $this->jual($this->layanan($this->bimo), 200000);        // dibatalkan di bawah
        DB::table('sales')->where('id', $void)->update(['status' => 'void']);
        $lama = $this->jual($this->layanan($this->bimo), 200000);        // bulan lalu
        DB::table('sales')->where('id', $lama)->update(['sold_at' => '2026-10-15 03:00:00']);

        $this->actingAs($this->admin);
        $this->get("/komisi?cabang={$this->a}&dari=2026-11-01&sampai=2026-11-26")->assertInertia(fn (Assert $p) => $p
            ->where('kpi', ['komisi' => 35000, 'omzet' => 700000, 'treatment' => 3, 'aktif' => 2])
            ->where('terapis.rows.0.name', 'Aya')->where('terapis.rows.0.komisi', 25000)->where('terapis.rows.0.treatment', 2)->where('terapis.rows.0.omzet', 500000)
            ->where('terapis.rows.1.name', 'Bimo')->where('terapis.rows.1.komisi', 10000)
            ->where('terpilih.name', 'Aya')->where('rincian.total', 2)->where('maks', 25000));

        // rincian terapis lain dan periode lain
        $this->get("/komisi?cabang={$this->a}&dari=2026-11-01&sampai=2026-11-26&terapis={$this->bimo}")->assertInertia(fn (Assert $p) => $p->where('terpilih.name', 'Bimo')->where('rincian.total', 1));
        $this->get("/komisi?cabang={$this->a}&dari=2026-10-01&sampai=2026-10-31")->assertInertia(fn (Assert $p) => $p->where('kpi.komisi', 10000));
        // cabang lain hanya terapisnya sendiri; tanggal terbalik ditukar
        $this->get("/komisi?cabang={$this->b}&dari=2026-11-26&sampai=2026-11-01")->assertInertia(fn (Assert $p) => $p->where('dari', '2026-11-01')->where('kpi.komisi', 0)->where('terapis.total', 1));
    }

    public function test_laporan_zona_wib_batas_hari(): void
    {
        // 25 Nov 18.00 UTC = 26 Nov 01.00 WIB: masuk periode 26 Nov saja
        $s = $this->jual($this->layanan($this->aya), 200000);
        DB::table('sales')->where('id', $s)->update(['sold_at' => '2026-11-25 18:00:00']);
        $this->actingAs($this->admin);
        $this->get("/komisi?cabang={$this->a}&dari=2026-11-26&sampai=2026-11-26")->assertInertia(fn (Assert $p) => $p->where('kpi.komisi', 10000));
        $this->get("/komisi?cabang={$this->a}&dari=2026-11-25&sampai=2026-11-25")->assertInertia(fn (Assert $p) => $p->where('kpi.komisi', 0));
    }

    public function test_produk_ikut_laporan_dan_bukan_treatment(): void
    {
        DB::table('commission_rules')->insert(['scope' => 'product', 'type' => 'fixed', 'value' => 5000, 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
        $this->jual(['type' => 'product', 'product_id' => $this->produk, 'therapist_id' => $this->aya, 'qty' => 2], 100000);
        $this->actingAs($this->admin);
        $this->get("/komisi?cabang={$this->a}")->assertInertia(fn (Assert $p) => $p->where('kpi.komisi', 10000)->where('kpi.treatment', 0)->where('rincian.rows.0.item_type', 'product')->where('rincian.rows.0.commission_label', 'Rp 5.000/unit'));
    }

    public function test_ekspor_csv(): void
    {
        $sale = $this->jual($this->layanan($this->aya), 200000);
        $inv = DB::table('sales')->where('id', $sale)->value('invoice_no');
        $this->actingAs($this->admin);
        $r = $this->get("/komisi/ekspor?cabang={$this->a}&dari=2026-11-01&sampai=2026-11-30");
        $r->assertOk()->assertDownload('komisi-AAA-2026-11-01-2026-11-30.csv');
        $csv = str_replace('"', '', $r->streamedContent());   // fputcsv memberi kutip pada isi yang berspasi
        $this->assertStringStartsWith("\xEF\xBB\xBFTanggal (WIB);Invoice;Terapis", $csv);
        $this->assertStringContainsString("2026-11-26 10:00;$inv;Aya;Balinese Massage 60 menit;service;1;200000;5%;10000;", $csv);
    }

    // ---------- koreksi per faktur

    protected function koreksi(int $sale, array $body, ?int $item = null)
    {
        $item ??= (int) DB::table('sale_items')->where('sale_id', $sale)->value('id');

        return $this->put("/customer/faktur/$sale/komisi/$item", $body);
    }

    public function test_koreksi_ganti_terapis_dan_nilai_tercatat_audit(): void
    {
        $sale = $this->jual($this->layanan($this->aya), 200000);
        $this->actingAs($this->admin);
        $this->koreksi($sale, ['therapist_id' => $this->bimo, 'commission_amount' => 12000, 'reason' => 'Salah pilih terapis'])->assertSessionDoesntHaveErrors();

        $i = DB::table('sale_items')->where('sale_id', $sale)->first();
        $this->assertSame([$this->bimo, 12000, 1], [(int) $i->therapist_id, (int) $i->commission_amount, (int) $i->commission_corrected]);
        $a = DB::table('audit_logs')->where('action', 'komisi.koreksi')->first();
        $this->assertEquals(['terapis' => $this->aya, 'komisi' => 10000], json_decode($a->old_values, true));
        $this->assertSame('Salah pilih terapis', json_decode($a->new_values, true)['alasan']);

        // laporan memakai nilai koreksi dan menandainya
        $this->actingAs($this->admin);
        $this->get("/komisi?cabang={$this->a}")->assertInertia(fn (Assert $p) => $p->where('terpilih.name', 'Bimo')->where('terpilih.komisi', 12000)->where('rincian.rows.0.commission_corrected', 1));
    }

    public function test_koreksi_validasi(): void
    {
        $sale = $this->jual($this->layanan($this->aya), 200000);
        $this->actingAs($this->admin);
        $this->koreksi($sale, ['therapist_id' => $this->aya, 'commission_amount' => 10000, 'reason' => 'sama saja'])->assertSessionHasErrors('commission_amount');   // tidak berubah
        $this->koreksi($sale, ['therapist_id' => $this->cici, 'commission_amount' => 5000, 'reason' => 'cabang lain'])->assertSessionHasErrors('therapist_id');
        $this->koreksi($sale, ['therapist_id' => null, 'commission_amount' => 5000, 'reason' => 'tanpa terapis'])->assertSessionHasErrors('therapist_id');
        $this->koreksi($sale, ['therapist_id' => $this->aya, 'commission_amount' => 5000])->assertSessionHasErrors('reason');
        $this->koreksi($sale, ['therapist_id' => $this->aya, 'commission_amount' => -5, 'reason' => 'negatif'])->assertSessionHasErrors('commission_amount');
        $this->koreksi($sale, ['therapist_id' => null, 'commission_amount' => 0, 'reason' => 'tanpa komisi'])->assertSessionDoesntHaveErrors();   // boleh dikosongkan
        $this->assertSame(0, (int) DB::table('sale_items')->where('sale_id', $sale)->value('commission_amount'));
    }

    public function test_koreksi_hanya_faktur_selesai_cabang_sendiri_dan_bukan_owner(): void
    {
        $sale = $this->jual($this->layanan($this->aya), 200000);
        $item = (int) DB::table('sale_items')->where('sale_id', $sale)->value('id');

        $this->actingAs($this->owner);
        $this->koreksi($sale, ['therapist_id' => $this->bimo, 'commission_amount' => 1, 'reason' => 'owner'], $item)->assertForbidden();

        $this->actingAs(User::factory()->create(['role' => 'cs', 'branch_id' => $this->b]));
        $this->koreksi($sale, ['therapist_id' => $this->cici, 'commission_amount' => 1, 'reason' => 'cabang lain'], $item)->assertForbidden();   // CS tidak boleh koreksi komisi sama sekali

        $this->actingAs($this->admin);
        $this->koreksi($sale, ['therapist_id' => $this->aya, 'commission_amount' => 1, 'reason' => 'item bukan milik faktur'], $item + 999)->assertNotFound();
        DB::table('sales')->where('id', $sale)->update(['status' => 'void']);
        $this->koreksi($sale, ['therapist_id' => $this->aya, 'commission_amount' => 1, 'reason' => 'faktur void'], $item)->assertSessionHasErrors('commission_amount');
        $this->assertSame(10000, (int) DB::table('sale_items')->where('id', $item)->value('commission_amount'));
    }

    public function test_faktur_menyediakan_terapis_cabang_untuk_koreksi(): void
    {
        $sale = $this->jual($this->layanan($this->aya), 200000);
        $this->actingAs($this->admin);
        $this->get("/customer/faktur/$sale")->assertInertia(fn (Assert $p) => $p->where('terapisCabang', fn ($t) => collect($t)->pluck('name')->all() === ['Aya', 'Bimo']));
    }

    // Keputusan 27 Nov: CS tidak boleh melihat nilai, persen, atau aturan komisi. Dibuang di server, bukan hanya disembunyikan di layar.
    public function test_cs_tidak_menerima_data_komisi_di_faktur(): void
    {
        $sale = $this->jual($this->layanan($this->aya), 200000);
        $this->actingAs($this->cs);
        $this->get("/customer/faktur/$sale")->assertOk()->assertInertia(fn (Assert $p) => $p
            ->where('komisi', [])->where('terapisCabang', [])
            ->missing('items.0.commission_amount')->missing('items.0.commission_label')->missing('items.0.commission_corrected'));

        $this->actingAs($this->admin);
        $this->get("/customer/faktur/$sale")->assertInertia(fn (Assert $p) => $p->where('items.0.commission_amount', 10000));
    }
}
