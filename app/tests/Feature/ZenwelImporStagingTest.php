<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

// Pemuat lapisan 1 (zenwel:impor): BOM, file berblok, dry-run, idempotent, file yang tidak dikenal.
class ZenwelImporStagingTest extends TestCase
{
    use RefreshDatabase;

    private string $dir;

    protected function setUp(): void
    {
        parent::setUp();
        $this->dir = sys_get_temp_dir().'/zenwel-tes-'.uniqid().'/kimaya surabaya';
        mkdir($this->dir, 0777, true);
        // reguler, ber-BOM, ada baris Total
        file_put_contents("$this->dir/tipscollected (2026-01-01 2026-12-31).csv", "\xEF\xBB\xBF".implode("\n", ['Date,Invoice No,Location,Staff Name,Amount', 'Total,,,,50000.00', '2026-01-05,4218,Kimaya SPA Surabaya,Nabila,35000.00', '2026-01-05,4218,Kimaya SPA Surabaya,Zulfa,15000.00'])."\n");
        // berblok: judul staf di baris 1, header di baris 2, baris "\n" di akhir
        file_put_contents("$this->dir/staff attendance (2026-01-01 2026-12-31).csv", implode("\n", ['Intan,,,,,,,,,', 'Date,Staff,Shift,Clock in,Clcok out,Duration,Early Min,Late Min,Overtime Min,Location', '2026-01-01,Intan,12:00 - 22:00,11:59:00,,0,1,-,-,Kimaya SPA Surabaya', '', ''])."\n");
    }

    protected function tearDown(): void
    {
        array_map('unlink', glob("$this->dir/*.csv"));
        @rmdir($this->dir);
        @rmdir(dirname($this->dir));
        parent::tearDown();
    }

    public function test_muat_file_reguler_dan_berblok_lalu_idempotent(): void
    {
        $this->artisan('zenwel:impor', ['root' => dirname($this->dir), '--tahap' => 'staging'])->assertSuccessful();
        $this->assertSame(3, DB::table('raw_tipscollected')->count());   // baris Total ikut diarsip
        $this->assertSame('Nabila', DB::table('raw_tipscollected')->where('row_no', 2)->value('staff_name'));
        $this->assertSame('kimaya surabaya', DB::table('raw_tipscollected')->value('branch'));
        $this->assertSame(1, DB::table('raw_staff_attendance')->count());     // judul blok dan baris kosong tidak ikut
        $this->assertNull(DB::table('raw_staff_attendance')->value('clcok_out'));   // sel kosong = NULL

        $this->artisan('zenwel:impor', ['root' => dirname($this->dir), '--tahap' => 'staging'])->assertSuccessful();
        $this->assertSame(3, DB::table('raw_tipscollected')->count());   // impor ulang tidak menggandakan
    }

    public function test_file_menyusut_tidak_meninggalkan_baris_lama(): void
    {
        $this->artisan('zenwel:impor', ['root' => dirname($this->dir), '--tahap' => 'staging'])->assertSuccessful();
        file_put_contents("$this->dir/tipscollected (2026-01-01 2026-12-31).csv", "Date,Invoice No,Location,Staff Name,Amount\n2026-01-05,4218,Kimaya SPA Surabaya,Nabila,35000.00\n");
        $this->artisan('zenwel:impor', ['root' => dirname($this->dir), '--tahap' => 'staging'])->assertSuccessful();
        $this->assertSame(1, DB::table('raw_tipscollected')->count());
    }

    public function test_dry_run_tidak_menulis_dan_file_tak_dikenal_gagal(): void
    {
        $this->artisan('zenwel:impor', ['root' => dirname($this->dir), '--tahap' => 'staging', '--dry-run' => true])->assertSuccessful();
        $this->assertSame(0, DB::table('raw_tipscollected')->count());

        file_put_contents("$this->dir/laporanbaru (2026-01-01 2026-12-31).csv", "A,B\n1,2\n");
        $this->artisan('zenwel:impor', ['root' => dirname($this->dir), '--tahap' => 'staging', '--branch' => 'surabaya'])->assertFailed();
        $this->assertSame(3, DB::table('raw_tipscollected')->count());   // file lain tetap termuat
    }
}
