<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Voucher layanan multi-pakai (hasil impor Zenwel, contoh "5x, sisa 4x"): sisa pemakaian per kode. NULL = perilaku lama (sekali pakai, atau gift berbasis saldo).
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('voucher_codes', function (Blueprint $t) {
            $t->unsignedSmallInteger('uses_left')->nullable()->after('balance');
        });
    }

    public function down(): void
    {
        Schema::table('voucher_codes', fn (Blueprint $t) => $t->dropColumn('uses_left'));
    }
};
