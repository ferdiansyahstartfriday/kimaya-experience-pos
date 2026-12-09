<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class ZenwelMasterTest extends TestCase
{
    use RefreshDatabase;

    private function csv(array $baris): string
    {
        $f = tempnam(sys_get_temp_dir(), 'zw');
        $h = fopen($f, 'w');
        foreach ($baris as $b) {
            fputcsv($h, $b);
        }
        fclose($h);

        return $f;
    }

    private function pelanggan(array $rows): string
    {
        $kepala = ['ID', 'Name', 'Membership ID', 'Appointments', 'No Shows', 'Total Sales', 'Gender', 'Mobile Number', 'Telephone', 'Email', 'Adress', 'Date of Birth', 'Added', 'Last Visit', 'Note', 'Loyalty Point'];

        return $this->csv([$kepala, ...$rows]);
    }

    public function test_pelanggan_baru_lama_poin_selisih_dan_ulang_aman(): void
    {
        $lama = $this->pelanggan([['1', 'Dede', '0020', '2', '0', '300000', 'F', '6281111111111', '', 'd@x.id', 'Batoh', '1990-01-02', '2025-08-15 11:20:41', '2025-08-15 11:20:41', 'member', '100']]);
        $baru = $this->pelanggan([
            ['1', 'Dede', '0020', '3', '0', '400000', 'F', '6281111111111', '', 'd@x.id', 'Batoh', '1990-01-02', '2025-08-15 11:20:41', '2026-12-08 10:00:00', 'member', '130'],
            ['2', 'Sari', '', '1', '0', '0', 'F', '6282222222222', '', '', '', '', '2026-12-01 09:00:00', '2026-12-01 09:00:00', '', '50'],
            ['3', 'Kembar', '', '0', '0', '0', 'F', '6282222222222', '', '', '', '', '2026-12-01 09:00:00', '2026-12-01 09:00:00', '', '0'],   // HP sama dengan Sari
        ]);

        $this->artisan('zenwel:master', ['--pelanggan' => $lama])->assertSuccessful();
        $this->artisan('zenwel:master', ['--pelanggan' => $baru, '--lama' => $lama])->assertSuccessful();
        $this->artisan('zenwel:master', ['--pelanggan' => $baru, '--lama' => $lama])->assertSuccessful();   // ulang

        $saldo = fn (string $z) => (int) DB::table('point_ledger')->where('customer_id', DB::table('customers')->where('zenwel_id', $z)->value('id'))->sum('points');
        $this->assertSame(3, DB::table('customers')->count());
        $this->assertSame([130, 50, 0], [$saldo('1'), $saldo('2'), $saldo('3')]);   // 100 awal + 30 selisih, satu kali saja
        $this->assertSame(1, DB::table('point_ledger')->where('type', 'adjust')->count());
        $d = DB::table('customers')->where('zenwel_id', '1')->first();
        $this->assertSame([3, 400000, null, 'member. Membership Zenwel 0020', null], [$d->zenwel_visits, $d->zenwel_total_sales, $d->member_id, $d->notes, $d->branch_id]);   // semua cabang, bukan member Reserve
        $this->assertNull(DB::table('customers')->where('zenwel_id', '3')->value('phone'));   // HP bentrok dikosongkan
        $this->assertStringContainsString('dipakai pelanggan lain', DB::table('customers')->where('zenwel_id', '3')->value('notes'));   // nomor aslinya tercatat di catatan
    }

    public function test_staf_dicocokkan_nama_yang_baru_dibuat_dan_status_lama_tidak_diubah(): void
    {
        $cab = DB::table('branches')->insertGetId(['code' => 'SBY', 'name' => 'Kimaya Surabaya', 'created_at' => now(), 'updated_at' => now()]);
        DB::table('therapists')->insert(['branch_id' => $cab, 'category' => 'terapis', 'name' => 'Laila', 'phone' => null, 'is_active' => 0, 'created_at' => now(), 'updated_at' => now()]);
        $f = $this->csv([
            ['Name', 'Mobile Number', 'Appointments', 'Employment End Date'],
            ['laila', '6281234567890', 'enabled', ''],
            ['Dinda', '6285850982496', 'enabled', ''],
            ['Cecille', '6283185003147', 'disabled', ''],
            ['Kimaya Spa', '', 'enabled', ''],
        ]);
        $this->artisan('zenwel:master', ['--staf' => $f, '--cabang' => 'SBY'])->assertSuccessful();
        $this->artisan('zenwel:master', ['--staf' => $f, '--cabang' => 'SBY'])->assertSuccessful();

        $t = fn (string $n) => DB::table('therapists')->where('name', $n)->get();
        $this->assertSame(4 - 1, DB::table('therapists')->count());   // Kimaya Spa dilewati, tidak ada ganda
        $this->assertSame(['6281234567890', 0], [$t('Laila')[0]->phone, (int) $t('Laila')[0]->is_active]);   // HP dilengkapi, status tetap nonaktif
        $this->assertSame([1, 0], [(int) $t('Dinda')[0]->is_active, (int) $t('Cecille')[0]->is_active]);
    }
}
