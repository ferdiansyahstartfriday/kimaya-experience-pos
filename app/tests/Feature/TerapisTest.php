<?php

namespace Tests\Feature;

use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class TerapisTest extends TestCase
{
    use RefreshDatabase;

    private int $a;
    private int $b;

    protected function setUp(): void
    {
        parent::setUp();
        foreach (['a' => 'AAA', 'b' => 'BBB'] as $k => $code) {
            $this->$k = DB::table('branches')->insertGetId(['code' => $code, 'name' => "Kimaya Experience $code", 'created_at' => now(), 'updated_at' => now()]);
        }
    }

    private function as(string $role): static
    {
        return $this->actingAs(User::factory()->create(['role' => $role]));
    }

    private function hari(int $tambah = 0): string
    {
        return CarbonImmutable::now('Asia/Jakarta')->addDays($tambah)->toDateString();
    }

    // Senin-Jumat 10-18, Sabtu-Minggu libur rutin
    private function jadwal(array $ubah = []): array
    {
        $j = array_map(fn ($i) => ['weekday' => $i, 'aktif' => $i <= 5, 'start' => '10:00', 'end' => '18:00'], range(1, 7));
        foreach ($ubah as $i => $patch) {
            $j[$i] = array_merge($j[$i], $patch);
        }

        return $j;
    }

    private function body(array $o = []): array
    {
        return array_merge(['name' => 'Laila', 'phone' => '0812', 'branch_id' => $this->a, 'is_active' => true, 'jadwal' => $this->jadwal(), 'tanggal' => []], $o);
    }

    public function test_terapis_baru_menyimpan_jadwal_hanya_hari_aktif_dan_libur(): void
    {
        $this->as('admin')->post('/terapis', $this->body(['tanggal' => [['date' => $this->hari(3), 'kind' => 'cuti', 'reason' => 'Acara']]]))->assertSessionHasNoErrors();
        $id = DB::table('therapists')->value('id');
        $this->assertSame([1, 2, 3, 4, 5], DB::table('therapist_schedules')->where('therapist_id', $id)->orderBy('weekday')->pluck('weekday')->map(fn ($w) => (int) $w)->all());
        $this->assertSame('cuti', DB::table('therapist_leaves')->where('therapist_id', $id)->value('kind'));
    }

    public function test_jam_selesai_harus_setelah_mulai_dan_hari_aktif_wajib_berjam(): void
    {
        $this->as('admin')->post('/terapis', $this->body(['jadwal' => $this->jadwal([0 => ['end' => '09:00']])]))->assertSessionHasErrors('jadwal.0.end');
        $this->post('/terapis', $this->body(['jadwal' => $this->jadwal([1 => ['start' => '10:00', 'end' => '10:00']])]))->assertSessionHasErrors('jadwal.1.end');
        $this->post('/terapis', $this->body(['jadwal' => $this->jadwal([2 => ['start' => null]])]))->assertSessionHasErrors('jadwal.2.end');
        $this->post('/terapis', $this->body(['jadwal' => $this->jadwal([5 => ['aktif' => false, 'start' => null, 'end' => null]])]))->assertSessionHasNoErrors(); // hari libur tidak butuh jam
        $this->assertSame(1, DB::table('therapists')->count()); // yang gagal tidak menyisakan baris
    }

    public function test_validasi_libur_tanggal_lampau_ganda_jenis_dan_cabang(): void
    {
        $this->as('admin')->post('/terapis', $this->body(['tanggal' => [['date' => $this->hari(-1), 'kind' => 'cuti']]]))->assertSessionHasErrors('tanggal.0.date');
        $this->post('/terapis', $this->body(['tanggal' => [['date' => $this->hari(2), 'kind' => 'cuti'], ['date' => $this->hari(2), 'kind' => 'libur']]]))->assertSessionHasErrors('tanggal.0.date');
        $this->post('/terapis', $this->body(['tanggal' => [['date' => $this->hari(2), 'kind' => 'sakit']]]))->assertSessionHasErrors('tanggal.0.kind');
        $this->post('/terapis', $this->body(['branch_id' => 9999]))->assertSessionHasErrors('branch_id');
        $this->assertSame(0, DB::table('therapists')->count());
    }

    public function test_ubah_mengganti_jadwal_dan_libur_mendatang_tapi_riwayat_libur_tetap(): void
    {
        $this->as('admin')->post('/terapis', $this->body());
        $id = DB::table('therapists')->value('id');
        DB::table('therapist_leaves')->insert(['therapist_id' => $id, 'date' => $this->hari(-5), 'kind' => 'cuti', 'reason' => 'lama']);
        DB::table('therapist_leaves')->insert(['therapist_id' => $id, 'date' => $this->hari(4), 'kind' => 'libur', 'reason' => 'akan dihapus']);

        $this->put("/terapis/$id", $this->body(['name' => 'Laila B', 'branch_id' => $this->b, 'is_active' => false, 'jadwal' => $this->jadwal([5 => ['aktif' => true, 'start' => '12:00', 'end' => '21:00']]), 'tanggal' => [['date' => $this->hari(6), 'kind' => 'cuti', 'reason' => '']]]))->assertSessionHasNoErrors();

        $t = DB::table('therapists')->find($id);
        $this->assertSame(['Laila B', $this->b, 0], [$t->name, (int) $t->branch_id, (int) $t->is_active]);
        $this->assertSame(6, DB::table('therapist_schedules')->where('therapist_id', $id)->count());
        $this->assertSame([$this->hari(-5), $this->hari(6)], DB::table('therapist_leaves')->where('therapist_id', $id)->orderBy('date')->pluck('date')->all());
        $this->put('/terapis/9999', $this->body())->assertNotFound();
    }

    public function test_sel_minggu_kerja_libur_rutin_dan_cuti_menimpa_jadwal(): void
    {
        $this->as('admin');
        // Rabu 25 Nov 2026 dibaca sebagai bagian minggu Senin 23 - Minggu 29
        $this->post('/terapis', $this->body(['tanggal' => []]));
        $id = DB::table('therapists')->value('id');
        DB::table('therapist_leaves')->insert(['therapist_id' => $id, 'date' => '2026-11-26', 'kind' => 'cuti', 'reason' => null]);

        $this->get('/terapis?cabang='.$this->a.'&minggu=2026-11-25')->assertInertia(fn ($p) => $p
            ->where('days.0', '2026-11-23')->where('days.6', '2026-11-29')
            ->where('therapists.rows.0.cells.0', ['tipe' => 'kerja', 'jam' => '10:00-18:00'])
            ->where('therapists.rows.0.cells.3', ['tipe' => 'cuti', 'jam' => null]) // Kamis 26 cuti menimpa jadwal
            ->where('therapists.rows.0.cells.5', ['tipe' => 'libur', 'jam' => null]) // Sabtu libur rutin
            ->where('prev', '2026-11-16')->where('next', '2026-11-30'));
        $this->get('/terapis?minggu=bukan-tanggal')->assertOk(); // tidak valid: jatuh ke minggu ini
    }

    public function test_daftar_per_cabang_nonaktif_di_bawah_dan_pilihan_jumlah_baris(): void
    {
        $this->as('admin');
        foreach (range(1, 12) as $i) {
            $this->post('/terapis', $this->body(['name' => "T$i", 'is_active' => $i !== 1]));
        }
        $this->post('/terapis', $this->body(['name' => 'Cabang lain', 'branch_id' => $this->b]));
        // urutan: aktif dulu menurut nama (T10, T11, T12, T2..T9), yang nonaktif (T1) paling akhir
        $this->get('/terapis?cabang='.$this->a)->assertInertia(fn ($p) => $p->where('therapists.total', 12)->where('therapists.per', 10)->where('therapists.rows.9.name', 'T8'));
        $this->get('/terapis?cabang='.$this->a.'&page=2')->assertInertia(fn ($p) => $p->where('therapists.rows.1.name', 'T1'));
        $this->get('/terapis?cabang='.$this->b)->assertInertia(fn ($p) => $p->where('therapists.total', 1));
        // pilihan jumlah baris: 50 dan Semua muat sekaligus; nilai di luar 10/50/all jatuh ke 10
        $this->get('/terapis?cabang='.$this->a.'&per=50')->assertInertia(fn ($p) => $p->where('therapists.per', 50)->has('therapists.rows', 12));
        $this->get('/terapis?cabang='.$this->a.'&per=all&page=2')->assertInertia(fn ($p) => $p->where('therapists.per', 1000)->where('therapists.page', 1)->has('therapists.rows', 12));
        $this->get('/terapis?cabang='.$this->a.'&per=7')->assertInertia(fn ($p) => $p->where('therapists.per', 10));
    }

    // 8 Des: jadwal per tanggal (Bulanan/Rentang) bisa "kerja" dengan jam sendiri, menimpa mingguan di tabel, agenda, dan kasir
    public function test_jadwal_per_tanggal_kerja_menimpa_mingguan(): void
    {
        $this->as('admin');
        $sabtu = CarbonImmutable::now('Asia/Jakarta')->next(CarbonImmutable::SATURDAY)->toDateString();   // Sabtu = libur rutin di jadwal()
        $selasa = CarbonImmutable::now('Asia/Jakarta')->next(CarbonImmutable::TUESDAY)->toDateString();

        $this->post('/terapis', $this->body(['tanggal' => [['date' => $sabtu, 'kind' => 'kerja', 'start' => '12:00', 'end' => null]]]))->assertSessionHasErrors('tanggal.0.end');   // kerja wajib berjam
        $this->post('/terapis', $this->body(['jadwal' => array_slice($this->jadwal(), 0, 3), 'tanggal' => [
            ['date' => $sabtu, 'kind' => 'kerja', 'start' => '12:00', 'end' => '21:00', 'reason' => 'Tukar shift'],
            ['date' => $selasa, 'kind' => 'libur', 'start' => '10:00', 'end' => '18:00', 'reason' => ''],   // jam libur diabaikan
        ]]))->assertSessionHasNoErrors();
        $id = DB::table('therapists')->value('id');
        $this->assertSame(3, DB::table('therapist_schedules')->where('therapist_id', $id)->count());   // mingguan boleh kurang dari 7 hari
        $r = DB::table('therapist_leaves')->where('date', $sabtu)->first();
        $this->assertSame(['kerja', '12:00:00', '21:00:00', 'Tukar shift'], [$r->kind, $r->start_time, $r->end_time, $r->reason]);
        $this->assertNull(DB::table('therapist_leaves')->where('date', $selasa)->value('start_time'));

        $this->assertSame('tersedia', \App\Support\Jadwal::status($id, \App\Support\Jadwal::utc($sabtu, '19:00'), \App\Support\Jadwal::utc($sabtu, '20:00')));   // Sabtu libur rutin tapi tukar shift
        $this->assertSame('luar_jam', \App\Support\Jadwal::status($id, \App\Support\Jadwal::utc($sabtu, '10:00'), \App\Support\Jadwal::utc($sabtu, '11:00')));
        $this->assertSame('libur', \App\Support\Jadwal::status($id, \App\Support\Jadwal::utc($selasa, '11:00'), \App\Support\Jadwal::utc($selasa, '12:00')));
        $this->get('/terapis?cabang='.$this->a.'&minggu='.$sabtu)->assertInertia(fn ($p) => $p
            ->where('therapists.rows.0.cells.5', ['tipe' => 'kerja', 'jam' => '12:00-21:00'])
            ->where('therapists.rows.0.tanggal', fn ($t) => collect($t)->firstWhere('date', $sabtu) == ['date' => $sabtu, 'kind' => 'kerja', 'start' => '12:00', 'end' => '21:00', 'reason' => 'Tukar shift']));
    }

    public function test_cs_bertugas_di_kasir_ikut_jadwal_per_tanggal(): void
    {
        $hariIni = $this->hari();
        $cs = DB::table('therapists')->insertGetId(['branch_id' => $this->a, 'category' => 'cs', 'name' => 'Nadia', 'is_active' => 1, 'created_at' => now(), 'updated_at' => now()]);   // tanpa jadwal mingguan
        $lain = DB::table('therapists')->insertGetId(['branch_id' => $this->a, 'category' => 'cs', 'name' => 'Rani', 'is_active' => 1, 'created_at' => now(), 'updated_at' => now()]);
        DB::table('therapist_schedules')->insert(['therapist_id' => $lain, 'weekday' => CarbonImmutable::now('Asia/Jakarta')->isoWeekday(), 'start_time' => '00:00', 'end_time' => '23:59']);
        DB::table('therapist_leaves')->insert([
            ['therapist_id' => $cs, 'date' => $hariIni, 'kind' => 'kerja', 'start_time' => '00:00', 'end_time' => '23:59', 'reason' => null],
            ['therapist_id' => $lain, 'date' => $hariIni, 'kind' => 'cuti', 'start_time' => null, 'end_time' => null, 'reason' => null],
        ]);
        $this->actingAs(User::factory()->create(['role' => 'cs', 'branch_id' => $this->a]))->get('/kasir')
            ->assertInertia(fn ($p) => $p->where('cs', [['id' => $cs, 'name' => 'Nadia', 'bertugas' => true], ['id' => $lain, 'name' => 'Rani', 'bertugas' => false]]));
    }

    public function test_owner_ditolak(): void
    {
        $this->as('owner')->get('/terapis')->assertForbidden();
        $this->post('/terapis', $this->body())->assertForbidden();
        $this->put('/terapis/1', $this->body())->assertForbidden();
        $this->assertSame(0, DB::table('therapists')->count());
    }

    // 5 Des: CS mengelola staf cabangnya sendiri (tambah, ubah data, jadwal, libur), tidak bisa melihat/mengubah cabang lain atau memindah cabang
    public function test_cs_kelola_staf_hanya_cabangnya(): void
    {
        $cs = User::factory()->create(['role' => 'cs', 'branch_id' => $this->a]);
        $lain = DB::table('therapists')->insertGetId(['branch_id' => $this->b, 'name' => 'Di B', 'is_active' => 1, 'created_at' => now(), 'updated_at' => now()]);

        $this->actingAs($cs)->get("/terapis?cabang={$this->b}")->assertOk()
            ->assertInertia(fn ($p) => $p->where('cabang', $this->a)->has('branches', 1)->where('can.stafUbah', true));

        $this->post('/terapis', $this->body())->assertSessionHasNoErrors();
        $id = DB::table('therapists')->where('name', 'Laila')->value('id');
        $this->put("/terapis/$id", $this->body(['name' => 'Laila S', 'jadwal' => $this->jadwal([5 => ['aktif' => true]])]))->assertSessionHasNoErrors();
        $this->assertSame('Laila S', DB::table('therapists')->where('id', $id)->value('name'));
        $this->assertSame(6, DB::table('therapist_schedules')->where('therapist_id', $id)->count());

        $this->post('/terapis', $this->body(['name' => 'Ke B', 'branch_id' => $this->b]))->assertSessionHasErrors('branch_id');
        $this->put("/terapis/$id", $this->body(['branch_id' => $this->b]))->assertSessionHasErrors('branch_id');
        $this->put("/terapis/$lain", $this->body(['branch_id' => $this->a]))->assertNotFound();
        $this->assertSame($this->b, (int) DB::table('therapists')->where('id', $lain)->value('branch_id'));
        $this->assertSame($this->a, (int) DB::table('therapists')->where('id', $id)->value('branch_id'));

        $this->as('owner')->post('/terapis', $this->body(['name' => 'Owner']))->assertForbidden();
    }

    public function test_tampilan_bulan_memuat_semua_tanggal_dan_navigasi_bulan(): void
    {
        $this->as('admin')->post('/terapis', $this->body());
        $id = DB::table('therapists')->value('id');
        DB::table('therapist_leaves')->insert(['therapist_id' => $id, 'date' => '2026-12-16', 'kind' => 'cuti', 'reason' => 'Acara keluarga']);

        $this->get('/terapis?cabang='.$this->a.'&tampilan=bulan&bulan=2026-12')->assertInertia(fn ($p) => $p
            ->where('tampilan', 'bulan')->where('bulan', '2026-12')->has('days', 31)
            ->where('days.0', '2026-12-01')->where('days.30', '2026-12-31')
            ->where('therapists.rows.0.cells.15', ['tipe' => 'cuti', 'jam' => null])   // 16 Des
            ->where('therapists.rows.0.alasan.15', 'Acara keluarga')
            ->where('prev', '2026-11')->where('next', '2027-01'));
        $this->get('/terapis?tampilan=bulan&bulan=ngawur')->assertOk();   // tidak valid: bulan ini
    }

    public function test_ubah_dan_kembalikan_satu_sel_jadwal_tanggal(): void
    {
        $this->as('admin')->post('/terapis', $this->body());
        $id = DB::table('therapists')->value('id');
        $besok = $this->hari(1);

        $this->put("/terapis/$id/jadwal-tanggal", ['date' => $besok, 'kind' => 'kerja', 'start' => '13:00', 'end' => '22:00'])->assertSessionHasNoErrors();
        $this->assertSame('13:00:00', DB::table('therapist_leaves')->where(['therapist_id' => $id, 'date' => $besok])->value('start_time'));

        $this->put("/terapis/$id/jadwal-tanggal", ['date' => $besok, 'kind' => 'cuti', 'reason' => 'Sakit']);   // timpa: jam dikosongkan
        $baris = DB::table('therapist_leaves')->where(['therapist_id' => $id, 'date' => $besok])->first();
        $this->assertSame(['cuti', null, 'Sakit'], [$baris->kind, $baris->start_time, $baris->reason]);

        $this->put("/terapis/$id/jadwal-tanggal", ['date' => $besok, 'kind' => 'kerja', 'start' => '18:00', 'end' => '10:00'])->assertSessionHasErrors('end');
        $this->put("/terapis/$id/jadwal-tanggal", ['date' => $this->hari(-1), 'kind' => 'libur'])->assertSessionHasErrors('date');   // lampau ditolak

        $this->delete("/terapis/$id/jadwal-tanggal", ['date' => $besok]);
        $this->assertSame(0, DB::table('therapist_leaves')->where('therapist_id', $id)->count());
    }

    public function test_cs_ubah_sel_hanya_staf_cabangnya_dan_owner_ditolak(): void
    {
        $this->as('admin')->post('/terapis', $this->body());
        $this->post('/terapis', $this->body(['name' => 'Cabang B', 'branch_id' => $this->b]));
        [$sendiri, $lain] = [DB::table('therapists')->where('branch_id', $this->a)->value('id'), DB::table('therapists')->where('branch_id', $this->b)->value('id')];
        $isi = ['date' => $this->hari(1), 'kind' => 'libur'];

        $this->actingAs(User::factory()->create(['role' => 'cs', 'branch_id' => $this->a]));
        $this->put("/terapis/$sendiri/jadwal-tanggal", $isi)->assertSessionHasNoErrors();
        $this->put("/terapis/$lain/jadwal-tanggal", $isi)->assertNotFound();
        $this->delete("/terapis/$lain/jadwal-tanggal", ['date' => $this->hari(1)])->assertNotFound();

        $this->as('owner')->put("/terapis/$sendiri/jadwal-tanggal", $isi)->assertForbidden();
    }
}
