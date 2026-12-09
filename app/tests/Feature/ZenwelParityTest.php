<?php

namespace Tests\Feature;

use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

// Fondasi paritas Zenwel: tip terapis, kas masuk/keluar laci, kehadiran staf, dan penguncian riwayat impor (origin = zenwel).
class ZenwelParityTest extends TestCase
{
    use RefreshDatabase;

    protected int $a;
    protected int $b;
    protected int $aya;
    protected int $budi;     // terapis cabang A tanpa jadwal mingguan
    protected int $cici;     // terapis cabang B
    protected int $v;
    protected int $cash;
    protected int $cust;
    protected User $cs;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow('2026-11-26 03:00:00');   // Kamis 10.00 WIB
        $this->a = DB::table('branches')->insertGetId(['code' => 'AAA', 'name' => 'Kimaya A', 'created_at' => now(), 'updated_at' => now()]);
        $this->b = DB::table('branches')->insertGetId(['code' => 'BBB', 'name' => 'Kimaya B', 'created_at' => now(), 'updated_at' => now()]);
        $t = fn ($b, $n) => DB::table('therapists')->insertGetId(['branch_id' => $b, 'name' => $n, 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
        [$this->aya, $this->budi, $this->cici] = [$t($this->a, 'Aya'), $t($this->a, 'Budi'), $t($this->b, 'Cici')];
        foreach (range(1, 7) as $w) {
            DB::table('therapist_schedules')->insert(['therapist_id' => $this->aya, 'weekday' => $w, 'start_time' => '09:00', 'end_time' => '23:59']);
        }
        $cat = DB::table('service_categories')->insertGetId(['name' => 'Massage', 'created_at' => now(), 'updated_at' => now()]);
        $svc = DB::table('services')->insertGetId(['branch_id' => $this->a, 'category_id' => $cat, 'name' => 'Balinese', 'created_at' => now(), 'updated_at' => now()]);
        $this->v = DB::table('service_variants')->insertGetId(['service_id' => $svc, 'name' => 'Balinese 60', 'duration_min' => 60, 'base_price' => 200000, 'created_at' => now(), 'updated_at' => now()]);
        $this->cash = (int) DB::table('payment_methods')->where('type', 'cash')->value('id');
        $this->cust = DB::table('customers')->insertGetId(['name' => 'Sari', 'phone' => '6281234567890', 'created_at' => now(), 'updated_at' => now()]);
        $this->cs = User::factory()->create(['role' => 'cs', 'branch_id' => $this->a]);
        $this->actingAs($this->cs);
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    protected function bayar(array $tips, int $amount)
    {
        return $this->post('/kasir/bayar', ['jadwal' => '2026-11-26T12:00', 'customer_id' => $this->cust, 'items' => [['type' => 'service', 'variant_id' => $this->v, 'therapist_id' => $this->aya, 'qty' => 1]],
            'tips' => $tips, 'payments' => [['method_id' => $this->cash, 'amount' => $amount, 'tendered' => $amount]]]);
    }

    // ---------- tip

    public function test_tip_ditagih_di_atas_total_dan_tersimpan_per_terapis(): void
    {
        $r = $this->postJson('/kasir/hitung', ['customer_id' => $this->cust, 'items' => [['type' => 'service', 'variant_id' => $this->v, 'therapist_id' => $this->aya, 'qty' => 1]], 'tips' => [['therapist_id' => $this->aya, 'amount' => 20000]]])->assertOk()->json();
        $this->assertSame([200000, 20000, 220000], [$r['grand_total'], $r['tip_total'], $r['remaining']]);

        $this->bayar([['therapist_id' => $this->aya, 'amount' => 20000]], 200000)->assertSessionHasErrors();   // kurang bayar tip
        $this->bayar([['therapist_id' => $this->aya, 'amount' => 20000]], 220000)->assertRedirect()->assertSessionDoesntHaveErrors();
        $s = DB::table('sales')->first();
        $this->assertSame([200000, 20000], [(int) $s->grand_total, (int) $s->tip_total]);
        $this->assertSame([$this->aya, 20000], [(int) DB::table('sale_tips')->value('therapist_id'), (int) DB::table('sale_tips')->value('amount')]);
        $this->get("/customer/faktur/{$s->id}")->assertInertia(fn (Assert $p) => $p->where('tips.0.name', 'Aya')->where('tips.0.amount', 20000));
    }

    public function test_tip_hanya_untuk_terapis_aktif_cabang_ini_dan_tidak_dobel(): void
    {
        $this->bayar([['therapist_id' => $this->cici, 'amount' => 10000]], 210000)->assertSessionHasErrors();
        $this->bayar([['therapist_id' => $this->aya, 'amount' => 5000], ['therapist_id' => $this->aya, 'amount' => 5000]], 210000)->assertSessionHasErrors();
        $this->assertSame(0, DB::table('sales')->count());
    }

    // ---------- kas masuk/keluar

    public function test_kas_ikut_total_tunai_settlement_dan_terkunci_setelah_settle(): void
    {
        $this->bayar([], 200000)->assertSessionDoesntHaveErrors();
        $this->postJson('/kasir/kas', ['type' => 'in', 'amount' => 100000, 'description' => 'Tambah kembalian'])->assertOk();
        $this->postJson('/kasir/kas', ['type' => 'out', 'amount' => 30000, 'description' => 'Beli galon'])->assertOk();
        $this->postJson('/kasir/kas', ['type' => 'out', 'amount' => 0, 'description' => 'x'])->assertUnprocessable();
        $this->getJson('/kasir/kas')->assertJson(['masuk' => 100000, 'keluar' => 30000, 'terkunci' => false]);

        $this->get('/analitik/settlement')->assertInertia(fn (Assert $p) => $p
            ->where('rekap.uang.0.total', 270000)->where('rekap.ringkasan.kas_masuk', 100000)->where('rekap.ringkasan.kas_keluar', 30000)->where('rekap.ringkasan.total', 200000));

        $ids = DB::table('payment_methods')->where('is_active', true)->whereNotIn('type', ['voucher', 'point'])->pluck('id');
        $lines = $ids->mapWithKeys(fn ($id) => [$id => ['actual' => $id === $this->cash ? 270000 : 0, 'note' => null]])->all();
        $this->post('/analitik/settlement', ['tgl' => '2026-11-26', 'lines' => $lines])->assertSessionDoesntHaveErrors();
        $this->assertSame(270000, (int) DB::table('settlement_lines')->where('payment_method_id', $this->cash)->value('system_total'));

        $this->postJson('/kasir/kas', ['type' => 'out', 'amount' => 5000, 'description' => 'Parkir'])->assertUnprocessable();
        $this->postJson('/kasir/kas/'.DB::table('cash_movements')->value('id').'/hapus')->assertUnprocessable();
        $this->assertSame(2, DB::table('cash_movements')->count());
    }

    public function test_kas_keluar_boleh_melebihi_tunai_dan_hapus_hanya_cabang_sendiri(): void
    {
        $this->postJson('/kasir/kas', ['type' => 'out', 'amount' => 50000, 'description' => 'Beli handuk'])->assertOk();
        $id = (int) DB::table('cash_movements')->value('id');
        $this->actingAs(User::factory()->create(['role' => 'cs', 'branch_id' => $this->b]))->postJson("/kasir/kas/{$id}/hapus")->assertNotFound();
        $this->actingAs($this->cs)->postJson("/kasir/kas/{$id}/hapus")->assertOk();
        $this->assertSame(0, DB::table('cash_movements')->count());
        $this->assertSame(1, DB::table('audit_logs')->where('action', 'kas.hapus')->count());
    }

    // ---------- kehadiran staf

    public function test_masuk_pulang_mencatat_jam_dan_telat_dari_jadwal(): void
    {
        $this->post("/terapis/{$this->aya}/kehadiran", ['jenis' => 'pulang'])->assertSessionHasErrors('jenis');   // belum masuk
        $this->post("/terapis/{$this->aya}/kehadiran", ['jenis' => 'masuk'])->assertSessionDoesntHaveErrors();
        $this->post("/terapis/{$this->aya}/kehadiran", ['jenis' => 'masuk'])->assertSessionHasErrors('jenis');    // dobel
        Carbon::setTestNow('2026-11-26 11:30:00');   // 18.30 WIB
        $this->post("/terapis/{$this->aya}/kehadiran", ['jenis' => 'pulang'])->assertSessionDoesntHaveErrors();

        $a = DB::table('staff_attendances')->first();
        $this->assertSame(['2026-11-26', '09:00:00', '2026-11-26 03:00:00', '2026-11-26 11:30:00'], [$a->work_date, $a->shift_start, $a->clock_in, $a->clock_out]);
        $this->get('/terapis/kehadiran')->assertInertia(fn (Assert $p) => $p->component('Pengaturan/Kehadiran')
            ->where('rows.0.name', 'Aya')->where('rows.0.masuk', '10:00')->where('rows.0.pulang', '18:30')->where('rows.0.telat', 60)->where('rows.0.durasi', 510)
            ->where('rows.1.name', 'Budi')->where('rows.1.status', 'libur'));
    }

    public function test_ubah_jam_kemarin_dan_batas_akses(): void
    {
        $this->put("/terapis/{$this->budi}/kehadiran", ['tgl' => '2026-11-25', 'masuk' => '10:00', 'pulang' => '09:00'])->assertSessionHasErrors('pulang');
        $this->put("/terapis/{$this->budi}/kehadiran", ['tgl' => '2026-11-27', 'masuk' => '10:00'])->assertSessionHasErrors('tgl');
        $this->put("/terapis/{$this->budi}/kehadiran", ['tgl' => '2026-11-25', 'masuk' => '10:00', 'pulang' => '17:00', 'note' => 'Lupa absen'])->assertSessionDoesntHaveErrors();
        $this->assertSame(['2026-11-25 03:00:00', '2026-11-25 10:00:00', 'Lupa absen'], [DB::table('staff_attendances')->value('clock_in'), DB::table('staff_attendances')->value('clock_out'), DB::table('staff_attendances')->value('note')]);

        $this->post("/terapis/{$this->cici}/kehadiran", ['jenis' => 'masuk'])->assertNotFound();               // staf cabang lain
        $this->actingAs(User::factory()->create(['role' => 'owner']))->post("/terapis/{$this->aya}/kehadiran", ['jenis' => 'masuk'])->assertForbidden();
    }

    // ---------- riwayat Zenwel terkunci

    public function test_faktur_zenwel_tidak_bisa_void_koreksi_dan_tidak_ikut_settlement(): void
    {
        $this->bayar([], 200000)->assertSessionDoesntHaveErrors();
        $s = DB::table('sales')->first();
        DB::table('sales')->where('id', $s->id)->update(['origin' => 'zenwel']);

        $this->post("/customer/faktur/{$s->id}/ajukan", ['type' => 'void', 'reason' => 'Salah input'])->assertSessionHasErrors();
        $this->assertSame(0, DB::table('sale_requests')->count());
        $this->get('/analitik/settlement')->assertInertia(fn (Assert $p) => $p->where('belum', []));
    }
}
