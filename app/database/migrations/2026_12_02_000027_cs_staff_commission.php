<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Komisi CS seperti Kimaya Reserve: staf punya kategori terapis/cs, kasir memilih "CS bertugas" per transaksi (sales.cs_id),
// dan CS mendapat komisi dari penjualan voucher dan Magic Card (snapshot di sale_items.cs_commission_*).
// Komisi CS voucher diatur per template (voucher_templates.cs_commission_*, NULL = tanpa komisi). Aturan Magic Card tetap di
// commission_rules (scope membership) tapi kini dibayarkan ke CS bertugas, bukan terapis. Aturan tidak dihapus lagi, hanya dinonaktifkan (+ catatan).
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('therapists', function (Blueprint $t) {
            $t->enum('category', ['terapis', 'cs'])->default('terapis')->after('branch_id');
        });
        Schema::table('sales', function (Blueprint $t) {
            $t->foreignId('cs_id')->nullable()->after('cashier_id')->constrained('therapists');
        });
        Schema::table('sale_items', function (Blueprint $t) {
            $t->unsignedBigInteger('cs_commission_amount')->default(0)->after('commission_corrected');
            $t->string('cs_commission_label', 40)->nullable()->after('cs_commission_amount');
        });
        Schema::table('voucher_templates', function (Blueprint $t) {
            $t->enum('cs_commission_type', ['percent', 'fixed'])->nullable()->after('sell_price');   // NULL = tanpa komisi CS
            $t->unsignedBigInteger('cs_commission_value')->nullable()->after('cs_commission_type');
        });
        Schema::table('commission_rules', function (Blueprint $t) {
            $t->string('note')->nullable()->after('value');
        });
    }

    public function down(): void
    {
        Schema::table('commission_rules', fn (Blueprint $t) => $t->dropColumn('note'));
        Schema::table('voucher_templates', fn (Blueprint $t) => $t->dropColumn(['cs_commission_type', 'cs_commission_value']));
        Schema::table('sale_items', fn (Blueprint $t) => $t->dropColumn(['cs_commission_amount', 'cs_commission_label']));
        Schema::table('sales', fn (Blueprint $t) => $t->dropConstrainedForeignId('cs_id'));
        Schema::table('therapists', fn (Blueprint $t) => $t->dropColumn('category'));
    }
};
