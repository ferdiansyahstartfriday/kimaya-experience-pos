<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Gift Voucher: saldo nominal yang bisa dipakai bertahap. Nominal ditentukan saat dijual/diterbitkan (dalam batas template),
// disalin ke voucher_codes.terms.value; sisa saldo di voucher_codes.balance. Riwayat pemakaian = sale_payments (sudah ada).
return new class extends Migration
{
    public function up(): void
    {
        DB::statement("ALTER TABLE voucher_templates MODIFY type ENUM('nominal', 'percent', 'free_treatment', 'gift') NOT NULL");
        Schema::table('voucher_templates', function (Blueprint $t) {
            $t->unsignedBigInteger('min_amount')->nullable()->after('value');   // khusus gift: batas nominal saat jual/terbit
            $t->unsignedBigInteger('max_amount')->nullable()->after('min_amount');
        });
        // NULL untuk tipe lain (sekali pakai); gift: sisa saldo, 0 = habis (status used)
        Schema::table('voucher_codes', fn (Blueprint $t) => $t->unsignedBigInteger('balance')->nullable()->after('price'));
    }

    public function down(): void
    {
        Schema::table('voucher_codes', fn (Blueprint $t) => $t->dropColumn('balance'));
        Schema::table('voucher_templates', fn (Blueprint $t) => $t->dropColumn(['min_amount', 'max_amount']));
        DB::statement("ALTER TABLE voucher_templates MODIFY type ENUM('nominal', 'percent', 'free_treatment') NOT NULL");
    }
};
