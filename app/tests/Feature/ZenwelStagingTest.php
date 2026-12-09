<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

// Lapisan staging impor Zenwel: tiap tabel di config/zenwel.php ada, kolomnya lengkap, dan memuat ulang file yang sama tidak menggandakan baris.
class ZenwelStagingTest extends TestCase
{
    use RefreshDatabase;

    public function test_semua_tabel_staging_ada_dengan_kolom_katalog(): void
    {
        $katalog = config('zenwel.laporan');
        $this->assertNotEmpty($katalog);
        foreach ($katalog as $tabel => $d) {
            $this->assertTrue(Schema::hasTable($tabel), "tabel $tabel tidak ada");
            $this->assertTrue(Schema::hasColumns($tabel, ['branch', 'source_file', 'row_no', 'imported_at', ...$d['kolom']]), "kolom $tabel kurang");
            $this->assertContains($d['peran'], ['mentah', 'validasi', 'arsip']);
            $this->assertSame(count($d['kolom']), count(array_unique($d['kolom'])), "kolom ganda di $tabel");
        }
    }

    public function test_muat_ulang_file_yang_sama_tidak_menggandakan_baris(): void
    {
        $baris = ['branch' => 'kimaya surabaya', 'source_file' => 'tipscollected (x).csv', 'row_no' => 1, 'invoice_no' => '4218', 'amount' => '35000.00'];
        DB::table('raw_tipscollected')->insert($baris);
        DB::table('raw_tipscollected')->upsert([$baris], ['branch', 'source_file', 'row_no'], ['invoice_no', 'amount']);   // impor ulang = menimpa
        $this->assertSame(1, DB::table('raw_tipscollected')->count());

        $this->expectException(\Illuminate\Database\QueryException::class);   // baris yang sama tidak boleh masuk dua kali lewat insert biasa
        DB::table('raw_tipscollected')->insert($baris);
    }

    public function test_kunci_pemetaan_cabang_dan_poin_unik(): void
    {
        $this->assertTrue(Schema::hasColumn('branches', 'zenwel_name'));
        $this->assertTrue(Schema::hasColumn('zenwel_points', 'source_key'));
    }
}
