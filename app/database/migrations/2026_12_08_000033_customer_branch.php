<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Cabang daftar customer (8 Des). Customer lama: cabang faktur/agenda pertama; impor Zenwel tanpa transaksi = cabang Surabaya.
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('customers', function (Blueprint $t) {
            $t->foreignId('branch_id')->nullable()->after('member_id')->constrained('branches');
        });

        // transaksi paling awal (faktur atau agenda, mana yang lebih dulu)
        DB::update("UPDATE customers c SET c.branch_id = (
            SELECT x.branch_id FROM (
                SELECT customer_id, branch_id, sold_at AS t FROM sales WHERE customer_id IS NOT NULL
                UNION ALL SELECT customer_id, branch_id, created_at FROM appointments WHERE customer_id IS NOT NULL
            ) x WHERE x.customer_id = c.id ORDER BY x.t LIMIT 1)");

        $sby = DB::selectOne("SELECT id FROM branches WHERE kind = 'outlet' AND name LIKE '%Surabaya%' ORDER BY id LIMIT 1");
        if ($sby) {
            DB::update('UPDATE customers SET branch_id = ? WHERE branch_id IS NULL AND zenwel_id IS NOT NULL', [$sby->id]);
        }
    }

    public function down(): void
    {
        Schema::table('customers', fn (Blueprint $t) => $t->dropConstrainedForeignId('branch_id'));
    }
};
