<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Aturan yang dipakai saat transaksi ("5%", "Rp 10.000/unit") disalin supaya laporan tetap benar walau aturan diubah.
        Schema::table('sale_items', function (Blueprint $t) {
            $t->string('commission_label', 40)->nullable()->after('commission_amount');
            $t->boolean('commission_corrected')->default(false)->after('commission_label');   // diubah lewat Koreksi komisi
        });
    }

    public function down(): void
    {
        Schema::table('sale_items', fn (Blueprint $t) => $t->dropColumn(['commission_label', 'commission_corrected']));
    }
};
