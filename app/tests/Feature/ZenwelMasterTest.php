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
        $this->assertSame([3, 400000, '0020', 'member. Membership Zenwel 0020', null], [$d->zenwel_visits, $d->zenwel_total_sales, $d->member_id, $d->notes, $d->branch_id]);   // semua cabang, bukan member Reserve
        $this->assertNull(DB::table('customers')->where('zenwel_id', '3')->value('phone'));   // HP bentrok dikosongkan
        $this->assertStringContainsString('dipakai pelanggan lain', DB::table('customers')->where('zenwel_id', '3')->value('notes'));   // nomor aslinya tercatat di catatan
    }

    public function test_membership_id_jadi_member_id_dan_saldo_awal_pelanggan_hasil_impor_transaksi(): void
    {
        // pelanggan yang sudah dibuat impor transaksi (belum punya poin) dan member lama yang ID-nya sama dengan pelanggan lain
        DB::table('customers')->insert(['name' => 'Ada', 'phone' => '6281100000001', 'zenwel_id' => '10', 'created_at' => now(), 'updated_at' => now()]);
        DB::table('customers')->insert(['name' => 'Pemegang', 'phone' => '6281100000009', 'zenwel_id' => '99', 'member_id' => 'KIMAYA0020200908', 'created_at' => now(), 'updated_at' => now()]);
        $f = $this->pelanggan([
            ['10', 'Ada', 'kimaya0020200001', '1', '0', '0', 'F', '6281100000001', '', '', '', '', '2025-03-04 10:00:00', '', '', '70'],
            ['11', 'Rusak', '000', '0', '0', '0', 'F', '6281100000002', '', '', '', '', '2025-03-04 10:00:00', '', '', '0'],
            ['12', 'Kembar ID', 'kimaya0020200908', '0', '0', '0', 'F', '6281100000003', '', '', '', '', '2025-03-04 10:00:00', '', '', '0'],   // ID sama dengan Pemegang (beda huruf besar-kecil)
        ]);

        $this->artisan('zenwel:master', ['--pelanggan' => $f])->assertSuccessful();
        $this->artisan('zenwel:master', ['--pelanggan' => $f])->assertSuccessful();   // ulang: saldo awal tidak dobel

        $c = fn (string $z) => DB::table('customers')->where('zenwel_id', $z)->first();
        $this->assertSame(['kimaya0020200001', '2025-03-04 03:00:00'], [$c('10')->member_id, $c('10')->member_since]);   // 10:00 WIB tersimpan UTC
        $this->assertSame([null, null, 'KIMAYA0020200908'], [$c('11')->member_id, $c('12')->member_id, $c('99')->member_id]);   // "000" dan ID bentrok tidak jadi member
        $this->assertSame([70], DB::table('point_ledger')->where('customer_id', $c('10')->id)->pluck('points')->map(fn ($p) => (int) $p)->all());
    }

    public function test_staf_senior_tanpa_jadwal_jadi_cs_aktif_termasuk_yang_dibuat_impor_transaksi_sebagai_terapis(): void
    {
        $cab = DB::table('branches')->insertGetId(['code' => 'GDS', 'name' => 'Kimaya Gading Serpong', 'created_at' => now(), 'updated_at' => now()]);
        DB::table('therapists')->insert(['branch_id' => $cab, 'category' => 'terapis', 'name' => 'Adel', 'is_active' => 0, 'created_at' => now(), 'updated_at' => now()]);   // dibuat impor transaksi dari nama "Sales by"
        $f = $this->csv([
            ['Name', 'Mobile Number', 'Appointments', 'User Permission', 'Employment End Date'],
            ['Adel', '6281234567890', 'disabled', 'Senior', ''],
            ['Husnul', '', 'disabled', 'Senior', ''],
            ['Rina', '', 'enabled', 'Basic', ''],
            ['Lama', '', 'disabled', 'Senior', '2026-01-01'],   // CS yang sudah keluar
        ]);
        $this->artisan('zenwel:master', ['--staf' => $f, '--cabang' => 'GDS', '--aktifkan' => true])->assertSuccessful();

        $t = fn (string $n) => DB::table('therapists')->where('name', $n)->first();
        $this->assertSame(['cs', 1], [$t('Adel')->category, (int) $t('Adel')->is_active]);   // dikoreksi jadi CS dan diaktifkan
        $this->assertSame(['cs', 1], [$t('Husnul')->category, (int) $t('Husnul')->is_active]);
        $this->assertSame(['terapis', 1], [$t('Rina')->category, (int) $t('Rina')->is_active]);
        $this->assertSame(['cs', 0], [$t('Lama')->category, (int) $t('Lama')->is_active]);
        $this->assertSame(4, DB::table('therapists')->where('branch_id', $cab)->count());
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
