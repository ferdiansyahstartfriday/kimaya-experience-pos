<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    // Cabang outlet untuk data Toko Online (produk dan pesanan wajib punya cabang). Aman dipanggil berulang.
    protected function outlet(string $kode = 'KE1'): int
    {
        return (int) (\Illuminate\Support\Facades\DB::table('branches')->where('code', $kode)->value('id')
            ?? \Illuminate\Support\Facades\DB::table('branches')->insertGetId(['code' => $kode, 'name' => "Kimaya $kode", 'created_at' => now(), 'updated_at' => now()]));
    }
}
