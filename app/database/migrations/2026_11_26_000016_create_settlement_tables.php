<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Satu settlement per cabang per tanggal transaksi (WIB), mencakup semua metode bayar.
        Schema::create('settlements', function (Blueprint $t) {
            $t->id();
            $t->foreignId('branch_id')->constrained('branches');
            $t->date('business_date');
            $t->foreignId('settled_by')->constrained('users');
            $t->dateTime('settled_at');
            $t->text('note')->nullable();
            $t->unique(['branch_id', 'business_date']);
        });

        // Satu baris per metode. Voucher dan Poin hanya info (actual_total NULL, tidak dicocokkan).
        Schema::create('settlement_lines', function (Blueprint $t) {
            $t->id();
            $t->foreignId('settlement_id')->constrained('settlements')->cascadeOnDelete();
            $t->foreignId('payment_method_id')->constrained('payment_methods');
            $t->unsignedInteger('tx_count');
            $t->unsignedBigInteger('system_total');
            $t->unsignedBigInteger('actual_total')->nullable();
            $t->string('note')->nullable();
        });

        Schema::table('sale_payments', fn (Blueprint $t) => $t->foreign('settlement_id')->references('id')->on('settlements'));
    }

    public function down(): void
    {
        Schema::table('sale_payments', fn (Blueprint $t) => $t->dropForeign(['settlement_id']));
        Schema::dropIfExists('settlement_lines');
        Schema::dropIfExists('settlements');
    }
};
