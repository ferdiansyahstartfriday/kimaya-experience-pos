<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Komisi CS seperti Kimaya Reserve: staf punya kategori terapis/cs, kasir memilih "CS bertugas" per transaksi (sales.cs_id),
// dan CS mendapat komisi dari penjualan voucher dan Magic Card (snapshot di sale_items.cs_commission_*).
// Nilai komisi CS diatur di menu Komisi: cakupan Voucher (scope voucher) dan Magic Card (scope membership), dibayarkan ke CS bertugas.
// Voucher hanya berkomisi bila templatenya dicentang (voucher_templates.cs_commission). Aturan tidak dihapus lagi, hanya dinonaktifkan (+ catatan).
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
            $t->boolean('cs_commission')->default(false)->after('sell_price');   // centang: komisi CS sesuai aturan cakupan Voucher
        });
        Schema::table('commission_rules', function (Blueprint $t) {
            $t->string('note')->nullable()->after('value');
        });
        DB::statement("ALTER TABLE commission_rules MODIFY scope ENUM('service', 'product', 'membership', 'voucher') NOT NULL");
    }

    public function down(): void
    {
        DB::delete("DELETE FROM commission_rules WHERE scope = 'voucher'");
        DB::statement("ALTER TABLE commission_rules MODIFY scope ENUM('service', 'product', 'membership') NOT NULL");
        Schema::table('commission_rules', fn (Blueprint $t) => $t->dropColumn('note'));
        Schema::table('voucher_templates', fn (Blueprint $t) => $t->dropColumn('cs_commission'));
        Schema::table('sale_items', fn (Blueprint $t) => $t->dropColumn(['cs_commission_amount', 'cs_commission_label']));
        Schema::table('sales', fn (Blueprint $t) => $t->dropConstrainedForeignId('cs_id'));
        Schema::table('therapists', fn (Blueprint $t) => $t->dropColumn('category'));
    }
};
