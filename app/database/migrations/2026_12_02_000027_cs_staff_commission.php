<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Komisi CS seperti Kimaya Reserve: staf punya kategori terapis/cs, kasir memilih "CS bertugas" per transaksi (sales.cs_id),
// dan CS mendapat komisi dari penjualan voucher dan Magic Card (snapshot di sale_items.cs_commission_*).
// Aturan CS global per jenis di cs_commission_rules; voucher boleh punya nilai sendiri (voucher_templates.cs_commission_*).
// Komisi Magic Card pindah dari terapis (commission_rules scope membership) ke CS. Aturan komisi terapis tidak dihapus lagi, hanya dinonaktifkan (+ catatan).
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
            $t->enum('cs_commission_type', ['percent', 'fixed'])->nullable()->after('sell_price');   // NULL = ikut aturan global
            $t->unsignedBigInteger('cs_commission_value')->nullable()->after('cs_commission_type');
        });
        Schema::table('commission_rules', function (Blueprint $t) {
            $t->string('note')->nullable()->after('value');
        });

        Schema::create('cs_commission_rules', function (Blueprint $t) {
            $t->enum('kind', ['voucher', 'membership'])->primary();
            $t->enum('type', ['percent', 'fixed']);
            $t->unsignedBigInteger('value');   // persen (0-100) atau rupiah per unit; 0 = tanpa komisi
            $t->timestamps();
        });
        // Magic Card: pakai nilai aturan umum yang sekarang (bawaan Rp20.000); voucher mati (0) sampai Admin mengisi
        $mc = DB::selectOne("SELECT type, value FROM commission_rules WHERE scope = 'membership' AND therapist_id IS NULL AND is_active = 1 ORDER BY id LIMIT 1");
        DB::table('cs_commission_rules')->insert([
            ['kind' => 'voucher', 'type' => 'fixed', 'value' => 0, 'created_at' => now(), 'updated_at' => now()],
            ['kind' => 'membership', 'type' => $mc->type ?? 'fixed', 'value' => $mc->value ?? 20000, 'created_at' => now(), 'updated_at' => now()],
        ]);
        DB::delete("DELETE FROM commission_rules WHERE scope = 'membership'");
        DB::statement("ALTER TABLE commission_rules MODIFY scope ENUM('service', 'product') NOT NULL");
    }

    public function down(): void
    {
        DB::statement("ALTER TABLE commission_rules MODIFY scope ENUM('service', 'product', 'membership') NOT NULL");
        $mc = DB::table('cs_commission_rules')->where('kind', 'membership')->first();
        if ($mc && $mc->value > 0) {
            DB::table('commission_rules')->insert(['scope' => 'membership', 'type' => $mc->type, 'value' => $mc->value, 'is_active' => 1, 'created_at' => now(), 'updated_at' => now()]);
        }
        Schema::dropIfExists('cs_commission_rules');
        Schema::table('commission_rules', fn (Blueprint $t) => $t->dropColumn('note'));
        Schema::table('voucher_templates', fn (Blueprint $t) => $t->dropColumn(['cs_commission_type', 'cs_commission_value']));
        Schema::table('sale_items', fn (Blueprint $t) => $t->dropColumn(['cs_commission_amount', 'cs_commission_label']));
        Schema::table('sales', fn (Blueprint $t) => $t->dropConstrainedForeignId('cs_id'));
        Schema::table('therapists', fn (Blueprint $t) => $t->dropColumn('category'));
    }
};
