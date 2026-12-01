<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

// Treatment gratis ulang tahun kini per cabang (layanan milik cabang): birthday_variant_id -> birthday_variants {branch_id: variant_id}.
return new class extends Migration
{
    public function up(): void
    {
        $this->ubah(function (array $m) {
            $id = $m['birthday_variant_id'] ?? null;
            $cabang = $id ? DB::selectOne('SELECT s.branch_id FROM service_variants v JOIN services s ON s.id = v.service_id WHERE v.id = ?', [$id])?->branch_id : null;
            unset($m['birthday_variant_id']);
            $m['birthday_variants'] = $cabang ? [(string) $cabang => (int) $id] : (object) [];

            return $m;
        });
    }

    // kembali ke satu treatment: ambil yang pertama
    public function down(): void
    {
        $this->ubah(function (array $m) {
            $m['birthday_variant_id'] = ($v = array_values((array) ($m['birthday_variants'] ?? []))) ? (int) $v[0] : null;
            unset($m['birthday_variants']);

            return $m;
        });
    }

    private function ubah(callable $fn): void
    {
        $json = DB::table('settings')->where('key', 'membership')->value('value');
        if ($json) {
            DB::table('settings')->where('key', 'membership')->update(['value' => json_encode($fn(json_decode($json, true)))]);
        }
    }
};
